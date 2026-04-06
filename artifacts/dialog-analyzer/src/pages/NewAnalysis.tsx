import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { 
  useCreateAnalysis, 
  useUploadAudio,
  CreateAnalysisBodyConversationType 
} from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, MessageSquareText, FileAudio } from "lucide-react";
import { useState } from "react";

const createSchema = z.object({
  conversationType: z.nativeEnum(CreateAnalysisBodyConversationType),
  rawText: z.string().optional(),
});

type CreateFormValues = z.infer<typeof createSchema>;

export default function NewAnalysis() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createMutation = useCreateAnalysis();
  const uploadMutation = useUploadAudio();
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const form = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      conversationType: CreateAnalysisBodyConversationType.professional_dispute,
      rawText: "",
    },
  });

  const onSubmit = async (data: CreateFormValues) => {
    if (!data.rawText && !audioFile) {
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: "Укажите текст диалога или загрузите аудиофайл",
      });
      return;
    }

    try {
      // 1. Create analysis session
      const session = await createMutation.mutateAsync({ data });
      
      // 2. Upload audio if exists
      if (audioFile) {
        await uploadMutation.mutateAsync({ 
          data: { 
            file: audioFile, 
            analysisId: session.id 
          } 
        });
      }

      toast({
        title: "Анализ создан",
        description: "Сессия успешно создана. Теперь вы можете запустить анализ.",
      });
      
      // 3. Redirect to analysis detail
      setLocation(`/analyses/${session.id}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Ошибка при создании",
        description: error?.data?.error || "Произошла неизвестная ошибка",
      });
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Новый анализ</h1>
          <p className="text-gray-500 mt-1">Введите текст разговора или загрузите запись для анализа</p>
        </div>

        <Card className="border-0 shadow-md bg-white">
          <CardHeader className="bg-gray-50/50 border-b border-gray-100">
            <CardTitle className="text-xl font-semibold">Детали диалога</CardTitle>
            <CardDescription>Укажите контекст и данные для анализа</CardDescription>
          </CardHeader>
          <CardContent className="p-6 sm:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="conversationType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium text-gray-900">Тип разговора</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 border-gray-200">
                            <SelectValue placeholder="Выберите тип разговора" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={CreateAnalysisBodyConversationType.professional_dispute}>
                            Профессиональный спор
                          </SelectItem>
                          <SelectItem value={CreateAnalysisBodyConversationType.corrective_feedback}>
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

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <MessageSquareText className="h-5 w-5 text-gray-500" />
                    <FormLabel className="text-base font-medium text-gray-900">Текст диалога</FormLabel>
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

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-3 bg-white text-sm font-medium text-gray-500">ИЛИ</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <FileAudio className="h-5 w-5 text-gray-500" />
                    <FormLabel className="text-base font-medium text-gray-900">Аудиозапись</FormLabel>
                  </div>
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-8 bg-gray-50/50 hover:bg-gray-50 transition-colors">
                    <UploadCloud className="h-10 w-10 text-gray-400 mb-4" />
                    <p className="text-sm text-gray-600 text-center mb-4">
                      Поддерживаются форматы MP3, WAV, M4A
                    </p>
                    <div className="flex items-center gap-4 w-full max-w-sm">
                      <Input 
                        id="audio-upload" 
                        type="file" 
                        accept="audio/*" 
                        className="cursor-pointer bg-white"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setAudioFile(e.target.files[0]);
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button 
                    type="submit" 
                    size="lg"
                    className="px-8"
                    disabled={createMutation.isPending || uploadMutation.isPending}
                  >
                    {(createMutation.isPending || uploadMutation.isPending) ? "Создание..." : "Создать анализ"}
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
