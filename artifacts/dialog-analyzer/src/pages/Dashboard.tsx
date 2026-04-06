import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { 
  useGetAnalysisStats, 
  getGetAnalysisStatsQueryKey,
  useListAnalyses,
  getListAnalysesQueryKey
} from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  FileText, 
  Clock, 
  Plus, 
  AlertCircle,
  Activity,
  CheckCircle2
} from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetAnalysisStats({
    query: { queryKey: getGetAnalysisStatsQueryKey() }
  });
  
  const { data: analyses, isLoading: analysesLoading } = useListAnalyses({
    query: { queryKey: getListAnalysesQueryKey() }
  });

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

  const getTypeColor = (type: string) => {
    return type === "professional_dispute" 
      ? "bg-purple-100 text-purple-800" 
      : "bg-indigo-100 text-indigo-800";
  };

  const getTypeText = (type: string) => {
    return type === "professional_dispute" 
      ? "Профессиональный спор" 
      : "Корректирующая обратная связь";
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Дашборд</h1>
          <p className="text-gray-500 mt-1">Обзор вашей аналитики диалогов</p>
        </div>
        <Button asChild className="shrink-0">
          <Link href="/analyses/new">
            <Plus className="mr-2 h-4 w-4" />
            Новый анализ
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-2">
              <h3 className="text-sm font-medium text-gray-500">Всего анализов</h3>
              <FileText className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mt-4 flex items-baseline text-3xl font-bold text-gray-900">
              {statsLoading ? <Skeleton className="h-9 w-16" /> : stats?.total || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-2">
              <h3 className="text-sm font-medium text-gray-500">Завершено</h3>
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            </div>
            <div className="mt-4 flex items-baseline text-3xl font-bold text-gray-900">
              {statsLoading ? <Skeleton className="h-9 w-16" /> : stats?.completed || 0}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-2">
              <h3 className="text-sm font-medium text-gray-500">В ожидании / В работе</h3>
              <Clock className="h-5 w-5 text-blue-500" />
            </div>
            <div className="mt-4 flex items-baseline text-3xl font-bold text-gray-900">
              {statsLoading ? <Skeleton className="h-9 w-16" /> : stats?.pending || 0}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-2">
              <h3 className="text-sm font-medium text-gray-500">Ср. конструктивность</h3>
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
            <div className="mt-4 flex items-baseline text-3xl font-bold text-gray-900">
              {statsLoading ? <Skeleton className="h-9 w-16" /> : stats?.avgConstructivenessScore ? Math.round(stats.avgConstructivenessScore) : "—"}
            </div>
            {stats?.avgConstructivenessScore != null && (
              <Progress value={stats.avgConstructivenessScore} className="h-2 mt-3" />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm h-full">
            <CardHeader className="border-b border-gray-100 pb-4">
              <CardTitle className="text-lg font-semibold text-gray-900">Недавние анализы</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {analysesLoading ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex justify-between items-center">
                      <div className="space-y-2">
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                      <Skeleton className="h-8 w-24 rounded-full" />
                    </div>
                  ))}
                </div>
              ) : analyses && analyses.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {analyses.map(analysis => (
                    <Link key={analysis.id} href={`/analyses/${analysis.id}`} className="block hover:bg-gray-50 transition-colors p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-gray-900 truncate">Анализ #{analysis.id}</span>
                            <Badge variant="outline" className={`font-normal ${getTypeColor(analysis.conversationType)} border-0`}>
                              {getTypeText(analysis.conversationType)}
                            </Badge>
                          </div>
                          <div className="flex items-center text-sm text-gray-500 gap-4">
                            <span className="flex items-center">
                              <Clock className="mr-1.5 h-3.5 w-3.5" />
                              {format(new Date(analysis.createdAt), "d MMM yyyy, HH:mm", { locale: ru })}
                            </span>
                            {analysis.audioPath && (
                              <span className="flex items-center">
                                <Activity className="mr-1.5 h-3.5 w-3.5" />
                                Аудио загружено
                              </span>
                            )}
                          </div>
                        </div>
                        <Badge className={`${getStatusColor(analysis.analysisStatus)} w-fit`}>
                          {getStatusText(analysis.analysisStatus)}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
                    <FileText className="h-6 w-6 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">Нет данных</h3>
                  <p className="text-gray-500 mb-6">Вы еще не создали ни одного анализа.</p>
                  <Button asChild>
                    <Link href="/analyses/new">Создать первый анализ</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="border-0 shadow-sm h-full">
            <CardHeader className="border-b border-gray-100 pb-4">
              <CardTitle className="text-lg font-semibold text-gray-900">Уровень напряженности</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {statsLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : stats?.tensionBreakdown && (stats.tensionBreakdown.tense > 0 || stats.tensionBreakdown.neutral > 0 || stats.tensionBreakdown.deescalating > 0) ? (
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700 flex items-center">
                        <span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span>
                        Напряжённые
                      </span>
                      <span className="text-sm font-semibold text-gray-900">{stats.tensionBreakdown.tense}</span>
                    </div>
                    <Progress value={(stats.tensionBreakdown.tense / stats.completed) * 100} className="h-2 bg-gray-100 [&>div]:bg-red-500" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700 flex items-center">
                        <span className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></span>
                        Нейтральные
                      </span>
                      <span className="text-sm font-semibold text-gray-900">{stats.tensionBreakdown.neutral}</span>
                    </div>
                    <Progress value={(stats.tensionBreakdown.neutral / stats.completed) * 100} className="h-2 bg-gray-100 [&>div]:bg-yellow-500" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700 flex items-center">
                        <span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                        Снижают напряжённость
                      </span>
                      <span className="text-sm font-semibold text-gray-900">{stats.tensionBreakdown.deescalating}</span>
                    </div>
                    <Progress value={(stats.tensionBreakdown.deescalating / stats.completed) * 100} className="h-2 bg-gray-100 [&>div]:bg-green-500" />
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500 flex flex-col items-center">
                  <AlertCircle className="h-8 w-8 text-gray-300 mb-3" />
                  <p className="text-sm">Недостаточно данных для статистики.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
