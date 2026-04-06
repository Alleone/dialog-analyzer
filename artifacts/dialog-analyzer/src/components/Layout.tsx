import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { MessageSquare, LayoutDashboard, Plus, User as UserIcon, LogOut, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const navigation = [
    { name: "Дашборд", href: "/dashboard", icon: LayoutDashboard },
    { name: "Новый анализ", href: "/analyses/new", icon: Plus },
    { name: "Профиль", href: "/profile", icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2">
                  <MessageSquare className="h-6 w-6 text-primary" />
                  <span className="font-bold text-xl tracking-tight text-gray-900">Анализатор диалогов</span>
                </Link>
              </div>
              {user && (
                <nav className="hidden sm:ml-8 sm:flex sm:space-x-8">
                  {navigation.map((item) => {
                    const isActive = location === item.href;
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                          isActive
                            ? "border-primary text-gray-900"
                            : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                        }`}
                      >
                        <item.icon className="mr-2 h-4 w-4" />
                        {item.name}
                      </Link>
                    );
                  })}
                </nav>
              )}
            </div>
            
            <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-700">{user.name}</span>
                  <Button variant="ghost" size="sm" onClick={() => logout()} className="text-gray-500 hover:text-gray-700">
                    <LogOut className="h-4 w-4 mr-2" />
                    Выйти
                  </Button>
                </div>
              ) : (
                <div className="flex space-x-2">
                  <Link href="/login" className="text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2">
                    Войти
                  </Link>
                  <Button asChild>
                    <Link href="/register">Регистрация</Link>
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center sm:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-gray-500">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[250px] sm:w-[300px]">
                  <div className="pt-6 pb-2">
                    <div className="flex items-center gap-2 mb-6 px-2">
                      <MessageSquare className="h-5 w-5 text-primary" />
                      <span className="font-bold text-lg text-gray-900">Анализатор диалогов</span>
                    </div>
                    {user ? (
                      <div className="space-y-4">
                        <div className="px-2 pb-4 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                        <nav className="space-y-1">
                          {navigation.map((item) => {
                            const isActive = location === item.href;
                            return (
                              <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center px-2 py-2 text-base font-medium rounded-md ${
                                  isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                }`}
                              >
                                <item.icon className="mr-3 h-5 w-5" />
                                {item.name}
                              </Link>
                            );
                          })}
                        </nav>
                        <div className="pt-4 border-t border-gray-200">
                          <Button variant="ghost" className="w-full justify-start text-gray-600" onClick={() => logout()}>
                            <LogOut className="mr-3 h-5 w-5" />
                            Выйти
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Button asChild variant="outline" className="w-full justify-start">
                          <Link href="/login">Войти</Link>
                        </Button>
                        <Button asChild className="w-full justify-start">
                          <Link href="/register">Регистрация</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
