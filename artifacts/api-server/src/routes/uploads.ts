import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, analysisSessionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authMiddleware } from "../lib/auth.js";

const UPLOADS_DIR = process.env["UPLOADS_DIR"] ?? path.join(process.cwd(), "uploads");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `audio-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["audio/wav", "audio/mpeg", "audio/mp3", "audio/ogg", "audio/webm", "audio/mp4"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Недопустимый формат файла. Разрешены: WAV, MP3, OGG, WebM, MP4"));
    }
  },
});

const router: IRouter = Router();

router.post("/uploads/audio", authMiddleware, upload.single("file"), async (req, res): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ error: "Файл не загружен" });
    return;
  }

  const analysisIdRaw = req.body.analysisId;
  const analysisId = analysisIdRaw ? parseInt(String(analysisIdRaw), 10) : null;

  if (analysisId && !isNaN(analysisId)) {
    const userId = req.user!.userId;

    const [session] = await db
      .select()
      .from(analysisSessionsTable)
      .where(
        and(
          eq(analysisSessionsTable.id, analysisId),
          eq(analysisSessionsTable.userId, userId),
        ),
      );

    if (session) {
      await db
        .update(analysisSessionsTable)
        .set({ audioPath: req.file.filename })
        .where(eq(analysisSessionsTable.id, analysisId));
    }
  }

  res.json({
    path: req.file.filename,
    filename: req.file.originalname,
    analysisId: analysisId ?? 0,
  });
});

export default router;
