import { Router, type IRouter } from "express";
import { db, analysisSessionsTable, analysisResultsTable } from "@workspace/db";
import { eq, and, desc, avg, count } from "drizzle-orm";
import { authMiddleware } from "../lib/auth.js";
import { analyzerService } from "../services/analyzer/index.js";
import { CreateAnalysisBody, GetAnalysisParams, RunMockAnalysisParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analyses/stats", authMiddleware, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const allSessions = await db
    .select()
    .from(analysisSessionsTable)
    .where(eq(analysisSessionsTable.userId, userId))
    .orderBy(desc(analysisSessionsTable.createdAt));

  const total = allSessions.length;
  const completed = allSessions.filter((s) => s.analysisStatus === "completed").length;
  const pending = allSessions.filter((s) => s.analysisStatus === "pending").length;

  const completedIds = allSessions
    .filter((s) => s.analysisStatus === "completed")
    .map((s) => s.id);

  let avgScore: number | null = null;
  let tensionBreakdown = { tense: 0, neutral: 0, deescalating: 0 };

  if (completedIds.length > 0) {
    const results = await db
      .select()
      .from(analysisResultsTable)
      .where(
        eq(
          analysisResultsTable.sessionId,
          completedIds[0],
        ),
      );

    const allResults = await db.select().from(analysisResultsTable);
    const myResults = allResults.filter((r) => completedIds.includes(r.sessionId));

    if (myResults.length > 0) {
      const sum = myResults.reduce((acc, r) => acc + r.constructivenessScore, 0);
      avgScore = Math.round(sum / myResults.length);

      for (const r of myResults) {
        tensionBreakdown[r.tensionClass]++;
      }
    }
  }

  const recentActivity = allSessions.slice(0, 5);

  res.json({
    total,
    completed,
    pending,
    tensionBreakdown,
    avgConstructivenessScore: avgScore,
    recentActivity,
  });
});

router.get("/analyses", authMiddleware, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const sessions = await db
    .select()
    .from(analysisSessionsTable)
    .where(eq(analysisSessionsTable.userId, userId))
    .orderBy(desc(analysisSessionsTable.createdAt));

  res.json(sessions);
});

router.post("/analyses", authMiddleware, async (req, res): Promise<void> => {
  const parsed = CreateAnalysisBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.user!.userId;
  const { conversationType, rawText } = parsed.data;

  const [session] = await db
    .insert(analysisSessionsTable)
    .values({
      userId,
      conversationType,
      rawText: rawText ?? null,
      analysisStatus: "pending",
    })
    .returning();

  res.status(201).json(session);
});

router.get("/analyses/:id", authMiddleware, async (req, res): Promise<void> => {
  const params = GetAnalysisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const userId = req.user!.userId;

  const [session] = await db
    .select()
    .from(analysisSessionsTable)
    .where(
      and(
        eq(analysisSessionsTable.id, params.data.id),
        eq(analysisSessionsTable.userId, userId),
      ),
    );

  if (!session) {
    res.status(404).json({ error: "Анализ не найден" });
    return;
  }

  const [result] = await db
    .select()
    .from(analysisResultsTable)
    .where(eq(analysisResultsTable.sessionId, session.id));

  res.json({
    session,
    result: result ?? null,
  });
});

router.post("/analyses/:id/run-mock-analysis", authMiddleware, async (req, res): Promise<void> => {
  const params = RunMockAnalysisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const userId = req.user!.userId;

  const [session] = await db
    .select()
    .from(analysisSessionsTable)
    .where(
      and(
        eq(analysisSessionsTable.id, params.data.id),
        eq(analysisSessionsTable.userId, userId),
      ),
    );

  if (!session) {
    res.status(404).json({ error: "Анализ не найден" });
    return;
  }

  await db
    .update(analysisSessionsTable)
    .set({ analysisStatus: "processing" })
    .where(eq(analysisSessionsTable.id, session.id));

  try {
    const output = await analyzerService.analyze({
      conversationType: session.conversationType,
      rawText: session.rawText,
      transcriptText: session.transcriptText,
    });

    await db
      .delete(analysisResultsTable)
      .where(eq(analysisResultsTable.sessionId, session.id));

    const [result] = await db
      .insert(analysisResultsTable)
      .values({
        sessionId: session.id,
        tensionClass: output.tensionClass,
        constructivenessScore: output.constructivenessScore,
        triggerPhrases: output.triggerPhrases,
        deescalatingPhrases: output.deescalatingPhrases,
        recommendations: output.recommendations,
        rawJson: JSON.stringify(output),
      })
      .returning();

    const [updatedSession] = await db
      .update(analysisSessionsTable)
      .set({ analysisStatus: "completed" })
      .where(eq(analysisSessionsTable.id, session.id))
      .returning();

    res.json({
      session: updatedSession,
      result,
    });
  } catch (err) {
    await db
      .update(analysisSessionsTable)
      .set({ analysisStatus: "failed" })
      .where(eq(analysisSessionsTable.id, session.id));

    req.log.error({ err }, "Analysis failed");
    res.status(500).json({ error: "Ошибка при выполнении анализа" });
  }
});

export default router;
