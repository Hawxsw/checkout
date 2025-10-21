'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { useForm, type FieldErrors } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from '@/components/ui/separator';

const loginSchema = z.object({
  email: z.string().email({ message: 'E-mail inválido' }),
  password: z.string().min(6, { message: 'Mínimo de 6 caracteres' }),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, { message: 'Nome muito curto' }),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      <div className="hidden md:block relative">
        <picture>
          <source srcSet="/checkout-white.png" media="(min-width: 768px)" />
          <img
            src="/checkout-white.png"
            alt="Checkout"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        </picture>
      </div>

      <div className="flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold tracking-tight">
              {isRegister ? "Criar conta" : "Entrar"}
            </CardTitle>
            <Separator />
          </CardHeader>
          <CardContent>
            <Suspense fallback={null}>
              <FormImpl key={isRegister ? 'register' : 'login'} isRegister={isRegister} />
            </Suspense>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsRegister(v => !v)}
              className="w-full"
            >
              {isRegister ? "Já tenho conta" : "Criar conta"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

function FormImpl({ isRegister }: { isRegister: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams?.get('next') || '/catalog';
  const { login, register: signup } = useAuth();

  const form = useForm<LoginValues | RegisterValues>({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    defaultValues: { email: '', password: '', ...(isRegister ? { name: '' } : {}) },
    mode: 'onSubmit',
  });

  const { formState: { errors, isSubmitting } } = form;
  const hasNameError = isRegister && Boolean((errors as FieldErrors<RegisterValues>).name);

  const onInvalid = (errs: typeof errors) => {
    const firstKey = Object.keys(errs)[0] as keyof (LoginValues & RegisterValues) | undefined;
    if (!firstKey) return;
    const el = document.querySelector(`[name="${firstKey}"]`) as HTMLElement | null;
    el?.focus();
  };

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      if (isRegister) {
        const d = data as RegisterValues;
        await signup({ name: d.name, email: d.email, password: d.password });
      } else {
        const d = data as LoginValues;
        await login({ email: d.email, password: d.password });
      }
      router.replace(nextUrl.startsWith('/') ? nextUrl : '/catalog');
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Erro ao autenticar';
      form.setError('root', { message });
    }
  }, onInvalid);

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-6">
        {isRegister && (
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm">Nome</FormLabel>
              <FormControl>
                <Input className="bg-background" placeholder="Seu nome" {...field} autoComplete="name" aria-required={true} aria-invalid={hasNameError} aria-describedby={hasNameError ? 'name-error' : undefined} name="name"/>
              </FormControl>
                <FormMessage id="name-error" />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">E-mail</FormLabel>
              <FormControl>
                <Input className="bg-background" placeholder="nome@email.com" {...field} autoComplete="email" inputMode="email" aria-required={true} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} name="email"/>
              </FormControl>
              <FormMessage id="email-error" />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">Senha</FormLabel>
              <FormControl>
                <Input className="bg-background" type="password" placeholder="Sua senha" {...field} autoComplete="current-password" aria-required={true} aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined} name="password"/>
              </FormControl>
              <FormMessage id="password-error" />
            </FormItem>
          )}
        />
        {errors.root?.message &&
          <div className="text-sm text-destructive text-center">{errors.root.message}</div>
        }
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Enviando..." : isRegister ? "Cadastrar" : "Entrar"}
        </Button>
      </form>
    </Form>
  );
}
