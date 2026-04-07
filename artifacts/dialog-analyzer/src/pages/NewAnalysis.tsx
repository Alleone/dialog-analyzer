import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, Link } from "wouter";
import {
  useCreateAnalysis,
  useUploadAudio,
  CreateAnalysisBodyConversationType,
} from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { AudioRecorder } from "@/components/AudioRecorder";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  UploadCloud,
  MessageSquareText,
  FileAudio,
  Mic,
} from "lucide-react";
import { useState } from "react";

const createSchema = z.object({
  conversationType: z.nativeEnum(CreateAnalysisBodyConversationType),
  rawText: z.string().optional(),
});

type CreateFormValues = z.infer<typeof createSchema>;

type AudioSource = "upload" | "record";

export default function NewAnalysis() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createMutation = useCreateAnalysis();
  const uploadMutation = useUploadAudio();

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [recordedFile, setRecordedFile] = useState<File | null>(null);
  const [audioSource, setAudioSource] = useState<AudioSource>("upload");

  const form = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      conversationType: CreateAnalysisBodyConversationType.professional_dispute,
      rawText: "",
    },
  });

  const activeAudioFile = audioSource === "record" ? recordedFile : audioFile;

  const onSubmit = async (data: CreateFormValues) => {
    if (!data.rawText && !activeAudioFile) {
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: "Введите текст диалога, загрузите аудиофайл или запишите звук с микрофона",
      });
      return;
    }

    try {
      const session = await createMutation.mutateAsync({ data });

      if (activeAudioFile) {
        await uploadMutation.mutateAsync({
          data: {
            file: activeAudioFile,
            analysisId: session.id,
          },
        });
      }

      toast({
        title: "Анализ создан",
        description: "Сессия успешно создана. Теперь вы можете запустить анализ.",
      });

      setLocation(`/analyses/${session.id}`);
    } catch (error: unknown) {
      const err = error as { data?: { error?: string } };
      toast({
        variant: "destructive",
        title: "Ошибка при создании",
        description: err?.data?.error || "Произошла неизвестная ошибка",
      });
    }
  };

  const isPending = createMutation.isPending || uploadMutation.isPending;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Breadcrumb / Back link */}
        <div className="mb-5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
            Вернуться на дашборд
          </Link>
        </div>

        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Новый анализ</h1>
            <p className="text-gray-500 mt-1">
              Введите текст разговора или предоставьте аудиозапись для анализа
            </p>
          </div>
          {/* Secondary back button — visible on mobile as well */}
          <Button
            asChild
            variant="outline"
            size="sm"
            className="shrink-0 hidden sm:inline-flex"
          >
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Дашборд
            </Link>
          </Button>
        </div>

        <Card className="border-0 shadow-md bg-white">
          <CardHeader className="bg-gray-50/50 border-b border-gray-100">
            <CardTitle className="text-xl font-semibold">Детали диалога</CardTitle>
            <CardDescription>Укажите контекст и данные для анализа</CardDescription>
          </CardHeader>
          <CardContent className="p-6 sm:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Conversation type */}
                <FormField
                  control={form.control}
                  name="conversationType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium text-gray-900">
                        Тип разговора
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-gray-200">
                            <SelectValue placeholder="Выберите тип разговора" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem
                            value={CreateAnalysisBodyConversationType.professional_dispute}
                          >
                            Профессиональный спор
                          </SelectItem>
                          <SelectItem
                            value={CreateAnalysisBodyConversationType.corrective_feedback}
                          >
                            Корректирующая обратная связь
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-sm text-gray-500 mt-2">
                        Анализ будет адаптирован под специфику выбранного типа коммуникации.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Text input */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <MessageSquareText className="h-5 w-5 text-gray-500" />
                    <span className="text-base font-medium text-gray-900">Текст диалога</span>
                  </div>
                  <FormField
                    control={form.control}
                    name="rawText"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder="Вставьте расшифровку разговора здесь..."
                            className="min-h-[200px] resize-y border-gray-200 text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Divider */}
                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-3 bg-white text-sm font-medium text-gray-500">ИЛИ</span>
                  </div>
                </div>

                {/* Audio section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <FileAudio className="h-5 w-5 text-gray-500" />
                    <span className="text-base font-medium text-gray-900">Аудиозапись</span>
                  </div>

                  {/* Source tabs */}
                  <div className="flex rounded-lg border border-gray-200 overflow-hidden w-fit">
                    <button
                      type="button"
                      onClick={() => setAudioSource("upload")}
                      className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors ${
                        audioSource === "upload"
                          ? "bg-primary text-white"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <UploadCloud className="h-3.5 w-3.5" />
                      Загрузить файл
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudioSource("record")}
                      className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors border-l border-gray-200 ${
                        audioSource === "record"
                          ? "bg-primary text-white"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <Mic className="h-3.5 w-3.5" />
                      Записать с микрофона
                    </button>
                  </div>

                  {/* Upload panel */}
                  {audioSource === "upload" && (
                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-8 bg-gray-50/50 hover:bg-gray-50 transition-colors">
                      <UploadCloud className="h-10 w-10 text-gray-400 mb-4" />
                      <p className="text-sm text-gray-600 text-center mb-4">
                        Поддерживаются форматы MP3, WAV, M4A, OGG, WebM
                      </p>
                      {audioFile && (
                        <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded px-3 py-1.5 mb-3">
                          Выбран файл: {audioFile.name}
                        </p>
                      )}
                      <div className="flex items-center gap-4 w-full max-w-sm">
                        <Input
                          id="audio-upload"
                          type="file"
                          accept="audio/*"
                          className="cursor-pointer bg-white"
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            setAudioFile(file);
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Record panel */}
                  {audioSource === "record" && (
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 sm:p-8 bg-gray-50/50">
                      <AudioRecorder
                        onRecordingReady={(file) => {
                          setRecordedFile(file);
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Submit row */}
                <div className="pt-4 flex flex-col-reverse sm:flex-row justify-between items-center gap-3">
                  <Button
                    asChild
                    type="button"
                    variant="ghost"
                    className="w-full sm:w-auto text-gray-500"
                  >
                    <Link href="/dashboard">Отмена</Link>
                  </Button>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                    disabled={isPending}
                    data-testid="button-create-analysis"
                  >
                    {isPending ? "Создание..." : "Создать анализ"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
