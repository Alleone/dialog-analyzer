import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { 
  useGetAnalysis, 
  getGetAnalysisQueryKey,
  useRunMockAnalysis
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft,
  Clock, 
  Play,
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
  ShieldCheck,
  FileText,
  AlertCircle
} from "lucide-react";

export default function AnalysisDetail() {
  const params = useParams();
  const id = Number(params.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const runMutation = useRunMockAnalysis();

  const { data, isLoading, isError } = useGetAnalysis(id, { 
    query: { 
      enabled: !!id, 
      queryKey: getGetAnalysisQueryKey(id) 
    } 
  });

  const onRunAnalysis = () => {
    runMutation.mutate(
      { id },
      {
        onSuccess: (updatedData) => {
          queryClient.setQueryData(getGetAnalysisQueryKey(id), updatedData);
          toast({
            title: "Анализ завершен",
            description: "Результаты успешно получены.",
          });
        },
        onError: (error: any) => {
          toast({
            variant: "destructive",
            title: "Ошибка",
            description: error?.data?.error || "Не удалось запустить анализ",
          });
        }
      }
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800 border-green-200";
      case "processing": return "bg-blue-100 text-blue-800 border-blue-200";
      case "pending": return "bg-gray-100 text-gray-800 border-gray-200";
      case "failed": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed": return "Завершён";
      case "processing": return "Обрабатывается";
      case "pending": return "Ожидает";
      case "failed": return "Ошибка";
      default: return status;
    }
  };

  const getTensionColor = (tension: string) => {
    switch (tension) {
      case "tense": return "text-red-600 bg-red-50 border-red-200";
      case "neutral": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "deescalating": return "text-green-600 bg-green-50 border-green-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getTensionText = (tension: string) => {
    switch (tension) {
      case "tense": return "Напряжённый";
      case "neutral": return "Нейтральный";
      case "deescalating": return "Снижает напряжённость";
      default: return tension;
    }
  };

  const getTensionIcon = (tension: string) => {
    switch (tension) {
      case "tense": return <ShieldAlert className="h-5 w-5 mr-2" />;
      case "neutral": return <AlertCircle className="h-5 w-5 mr-2" />;
      case "deescalating": return <ShieldCheck className="h-5 w-5 mr-2" />;
      default: return null;
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-8 w-64" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-[400px] w-full rounded-xl" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-[200px] w-full rounded-xl" />
              <Skeleton className="h-[300px] w-full rounded-xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (isError || !data) {
    return (
      <Layout>
        <div className="py-12 text-center flex flex-col items-center">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Анализ не найден</h2>
          <p className="text-gray-500 mb-6">Запрашиваемый анализ не существует или у вас нет к нему доступа.</p>
          <Button asChild>
            <Link href="/dashboard">Вернуться на дашборд</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const { session, result } = data;
  const isPending = session.analysisStatus === "pending" || session.analysisStatus === "failed";
  const isCompleted = session.analysisStatus === "completed" && result;

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild className="rounded-full">
            <Link href="/dashboard"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">Анализ #{session.id}</h1>
              <Badge className={`${getStatusColor(session.analysisStatus)} border`}>
                {getStatusText(session.analysisStatus)}
              </Badge>
            </div>
            <div className="text-sm text-gray-500 flex items-center mt-1">
              <Clock className="h-3.5 w-3.5 mr-1" />
              {format(new Date(session.createdAt), "d MMMM yyyy, HH:mm", { locale: ru })}
            </div>
          </div>
        </div>
        
        {isPending && (
          <Button 
            onClick={onRunAnalysis} 
            disabled={runMutation.isPending}
            className="shadow-sm"
          >
            <Play className="h-4 w-4 mr-2" />
            {runMutation.isPending ? "Выполнение..." : "Запустить анализ"}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Input Data */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-0 shadow-sm bg-white overflow-hidden">
            <CardHeader className="bg-gray-50 border-b border-gray-100 pb-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-gray-400" />
                  Расшифровка диалога
                </CardTitle>
                <Badge variant="outline" className="font-normal bg-white">
                  {session.conversationType === "professional_dispute" ? "Профессиональный спор" : "Обратная связь"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-6 bg-white whitespace-pre-wrap text-gray-700 leading-relaxed font-medium">
                {session.rawText || session.transcriptText || "Нет текстовых данных"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Results */}
        <div className="space-y-6">
          {!isCompleted ? (
            <Card className="border border-dashed border-gray-200 shadow-none bg-gray-50/50">
              <CardContent className="p-12 text-center flex flex-col items-center">
                <Activity className="h-10 w-10 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Ожидание результатов</h3>
                <p className="text-sm text-gray-500 mb-6 text-balance">
                  {isPending 
                    ? "Запустите анализ, чтобы получить оценку коммуникации и рекомендации."
                    : "Анализ в процессе обработки. Пожалуйста, подождите."}
                </p>
                {isPending && (
                  <Button onClick={onRunAnalysis} disabled={runMutation.isPending} variant="outline">
                    {runMutation.isPending ? "Выполнение..." : "Запустить сейчас"}
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="border-0 shadow-sm overflow-hidden">
                <div className={`px-6 py-4 flex items-center border-b ${getTensionColor(result.tensionClass)} bg-opacity-50`}>
                  {getTensionIcon(result.tensionClass)}
                  <h3 className="font-semibold text-lg">{getTensionText(result.tensionClass)}</h3>
                </div>
                <CardContent className="p-6">
                  <div className="mb-2 flex justify-between items-end">
                    <span className="text-sm font-medium text-gray-500">Конструктивность</span>
                    <span className="text-2xl font-bold text-gray-900">{result.constructivenessScore}/100</span>
                  </div>
                  <Progress 
                    value={result.constructivenessScore} 
                    className={`h-2.5 ${
                      result.constructivenessScore >= 70 ? "[&>div]:bg-green-500" :
                      result.constructivenessScore >= 40 ? "[&>div]:bg-yellow-500" :
                      "[&>div]:bg-red-500"
                    }`}
                  />
                </CardContent>
              </Card>

              {result.triggerPhrases.length > 0 && (
                <Card className="border-0 shadow-sm border-l-4 border-l-red-500">
                  <CardHeader className="pb-3 pt-5 px-6">
                    <CardTitle className="text-base flex items-center text-gray-900">
                      <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />
                      Триггерные фразы
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-6 pb-5">
                    <ul className="space-y-2">
                      {result.triggerPhrases.map((phrase, i) => (
                        <li key={i} className="text-sm text-gray-700 bg-red-50 px-3 py-2 rounded-md">
                          "{phrase}"
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {result.deescalatingPhrases.length > 0 && (
                <Card className="border-0 shadow-sm border-l-4 border-l-green-500">
                  <CardHeader className="pb-3 pt-5 px-6">
                    <CardTitle className="text-base flex items-center text-gray-900">
                      <ShieldCheck className="h-4 w-4 mr-2 text-green-500" />
                      Деэскалирующие фразы
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-6 pb-5">
                    <ul className="space-y-2">
                      {result.deescalatingPhrases.map((phrase, i) => (
                        <li key={i} className="text-sm text-gray-700 bg-green-50 px-3 py-2 rounded-md">
                          "{phrase}"
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {result.recommendations.length > 0 && (
                <Card className="border-0 shadow-sm bg-blue-50/50">
                  <CardHeader className="pb-3 pt-5 px-6">
                    <CardTitle className="text-base flex items-center text-blue-900">
                      <Lightbulb className="h-4 w-4 mr-2 text-blue-600" />
                      Рекомендации
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-6 pb-5">
                    <ul className="space-y-3">
                      {result.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-gray-800 flex items-start">
                          <span className="bg-blue-200 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0 mr-2 mt-0.5">
                            {i + 1}
                          </span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}

function Activity(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}
