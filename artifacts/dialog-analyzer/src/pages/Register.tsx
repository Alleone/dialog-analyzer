import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, "Имя должно содержать минимум 2 символа"),
  email: z.string().email("Введите корректный email"),
  phone: z.string().min(5, "Введите номер телефона"),
  password: z.string().min(6, "Пароль должен содержать минимум 6 символов"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate(
      { data },
      {
        onSuccess: (response) => {
          login(response.token, response.user);
          toast({
            title: "Регистрация успешна",
            description: "Добро пожаловать в Анализатор диалогов",
          });
          setLocation("/dashboard");
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Ошибка регистрации",
            description: error.data?.error || "Проверьте введенные данные",
          });
        },
      }
    );
  };

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[70vh] py-8">
        <div className="mb-6 flex flex-col items-center">
          <MessageSquare className="h-10 w-10 text-primary mb-4" />
          <h1 className="text-3xl font-bold text-gray-900">Создать аккаунт</h1>
        </div>
        
        <Card className="w-full max-w-md shadow-lg border-0 bg-white">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl font-semibold text-center">Регистрация</CardTitle>
            <CardDescription className="text-center text-gray-500">
              Заполните форму для начала работы
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700">Имя и фамилия</FormLabel>
                      <FormControl>
                        <Input placeholder="Иван Иванов" className="h-11" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700">Электронная почта</FormLabel>
                      <FormControl>
                        <Input placeholder="name@example.com" type="email" className="h-11" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700">Телефон</FormLabel>
                      <FormControl>
                        <Input placeholder="+7 (999) 000-00-00" type="tel" className="h-11" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700">Пароль</FormLabel>
                      <FormControl>
                        <Input placeholder="••••••••" type="password" className="h-11" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-medium mt-6" 
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? "Создание аккаунта..." : "Зарегистрироваться"}
                </Button>
              </form>
            </Form>
            
            <div className="mt-8 text-center text-sm text-gray-600">
              Уже есть аккаунт?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Войти
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
