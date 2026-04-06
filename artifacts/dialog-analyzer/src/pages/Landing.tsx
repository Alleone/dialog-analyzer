import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/Layout";
import { ShieldCheck, Target, Zap, MessageSquare } from "lucide-react";

export default function Landing() {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center py-16 sm:py-24 text-center space-y-8">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4">
          <MessageSquare className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-gray-900 max-w-3xl">
          Профессиональный анализ рабочих диалогов
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl leading-relaxed">
          Превратите сложные переговоры в управляемый процесс. Наш инструмент выявляет напряженность, 
          оценивает конструктивность и дает рекомендации по улучшению коммуникации.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mt-8">
          <Button asChild size="lg" className="text-lg px-8 py-6 rounded-xl">
            <Link href="/register">Начать работу</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 rounded-xl bg-white">
            <Link href="/login">Уже есть аккаунт</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 text-left w-full max-w-5xl">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="h-12 w-12 bg-blue-50 rounded-lg flex items-center justify-center mb-6">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Точная оценка</h3>
            <p className="text-gray-600">
              Определяйте уровень конструктивности и напряженности в каждом разговоре с клиентами или сотрудниками.
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="h-12 w-12 bg-green-50 rounded-lg flex items-center justify-center mb-6">
              <ShieldCheck className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Безопасность</h3>
            <p className="text-gray-600">
              Конфиденциальный анализ конфликтных ситуаций и выявление триггерных фраз для деэскалации.
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="h-12 w-12 bg-amber-50 rounded-lg flex items-center justify-center mb-6">
              <Zap className="h-6 w-6 text-amber-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Быстрые результаты</h3>
            <p className="text-gray-600">
              Мгновенные рекомендации по улучшению диалога и конкретные деэскалирующие фразы для будущих бесед.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
