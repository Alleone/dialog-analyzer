import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Mail, Phone, Calendar, Shield } from "lucide-react";

export default function Profile() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">Профиль пользователя</h1>

        <div className="grid gap-8 md:grid-cols-3">
          <Card className="md:col-span-1 border-0 shadow-sm flex flex-col items-center p-6 text-center">
            <Avatar className="h-32 w-32 mb-4 border-4 border-white shadow-sm">
              <AvatarFallback className="text-3xl bg-primary/10 text-primary font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
            <p className="text-sm text-gray-500 mb-6 flex items-center justify-center mt-1">
              <Shield className="w-3.5 h-3.5 mr-1" />
              Активный аккаунт
            </p>
            <Button variant="outline" className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={() => logout()}>
              Выйти из системы
            </Button>
          </Card>

          <Card className="md:col-span-2 border-0 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-gray-50/50">
              <CardTitle>Личные данные</CardTitle>
              <CardDescription>Информация о вашем аккаунте в системе</CardDescription>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-gray-100">
              <div className="p-6 flex flex-col sm:flex-row sm:items-center py-5">
                <div className="w-1/3 flex items-center text-gray-500 text-sm font-medium mb-1 sm:mb-0">
                  <User className="h-4 w-4 mr-2" />
                  Полное имя
                </div>
                <div className="w-2/3 text-gray-900 font-medium">{user.name}</div>
              </div>
              
              <div className="p-6 flex flex-col sm:flex-row sm:items-center py-5">
                <div className="w-1/3 flex items-center text-gray-500 text-sm font-medium mb-1 sm:mb-0">
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </div>
                <div className="w-2/3 text-gray-900">{user.email}</div>
              </div>
              
              <div className="p-6 flex flex-col sm:flex-row sm:items-center py-5">
                <div className="w-1/3 flex items-center text-gray-500 text-sm font-medium mb-1 sm:mb-0">
                  <Phone className="h-4 w-4 mr-2" />
                  Телефон
                </div>
                <div className="w-2/3 text-gray-900">{user.phone || "Не указан"}</div>
              </div>
              
              <div className="p-6 flex flex-col sm:flex-row sm:items-center py-5">
                <div className="w-1/3 flex items-center text-gray-500 text-sm font-medium mb-1 sm:mb-0">
                  <Calendar className="h-4 w-4 mr-2" />
                  Дата регистрации
                </div>
                <div className="w-2/3 text-gray-900">
                  {format(new Date(user.createdAt), "d MMMM yyyy", { locale: ru })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
