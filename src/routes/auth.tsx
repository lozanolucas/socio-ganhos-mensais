import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, BarChart3, Check, Eye, EyeOff, LockKeyhole, ShieldCheck, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const credentialsSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido.").max(255, "O e-mail deve ter no máximo 255 caracteres."),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres.").max(72, "A senha deve ter no máximo 72 caracteres."),
});

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/visao-geral" });
  },
  head: () => ({
    meta: [
      { title: "Entrar | Painel do Sócio" },
      { name: "description", content: "Acesse sua área privada de gestão financeira." },
      { property: "og:title", content: "Entrar no Painel do Sócio" },
      { property: "og:description", content: "Sua gestão financeira pessoal, com privacidade." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function translateAuthError(message: string) {
  if (message.includes("Invalid login credentials")) return "E-mail ou senha incorretos.";
  if (message.includes("User already registered")) return "Este e-mail já possui uma conta. Entre com sua senha.";
  if (message.includes("Password should contain")) return "Use uma senha mais segura, com letras e números.";
  return "Não foi possível continuar. Verifique os dados e tente novamente.";
}

function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const navigate = useNavigate();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const validation = credentialsSchema.safeParse({ email, password });
    if (!validation.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of validation.error.issues) {
        if (issue.path[0] === "email") nextErrors.email = issue.message;
        if (issue.path[0] === "password") nextErrors.password = issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email: validation.data.email, password: validation.data.password });
      setLoading(false);
      if (error) {
        toast.error(translateAuthError(error.message));
        return;
      }
      await navigate({ to: "/visao-geral" });
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: validation.data.email,
        password: validation.data.password,
        options: { emailRedirectTo: window.location.origin },
      });
      setLoading(false);
      if (error) {
        toast.error(translateAuthError(error.message));
        return;
      }
      if (!data.session) {
        setConfirmationEmail(validation.data.email);
      } else {
        await navigate({ to: "/visao-geral" });
      }
    }
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden border-r border-border bg-sidebar p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-40 top-1/3 size-96 rounded-full bg-primary/5 blur-3xl" />
        <Link to="/auth" className="relative flex w-fit items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">P</span>
          <span className="font-semibold tracking-tight">Painel do Sócio</span>
        </Link>
        <div className="relative max-w-xl">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary"><WalletCards className="size-4" />Finanças de sócio, simplificadas</p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Clareza sobre cada valor que você tem a receber.</h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground">Participação no faturamento, comissões e recebimentos reunidos em uma visão mensal simples e precisa.</p>
          <div className="mt-10 grid max-w-lg grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card/70 p-4"><BarChart3 className="size-5 text-primary" /><p className="mt-3 text-sm font-medium">Resultados em tempo real</p></div>
            <div className="rounded-xl border border-border bg-card/70 p-4"><ShieldCheck className="size-5 text-primary" /><p className="mt-3 text-sm font-medium">Dados somente seus</p></div>
          </div>
        </div>
        <p className="relative text-xs text-muted-foreground">Controle financeiro pessoal, mês a mês.</p>
      </section>
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground">P</span>
            <span className="font-semibold">Painel do Sócio</span>
          </div>
          {confirmationEmail ? (
            <div className="rounded-2xl border border-primary/20 bg-card p-7 text-center shadow-2xl">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"><Check className="size-6" /></span>
              <h2 className="mt-5 text-2xl font-semibold">Confirme seu e-mail</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Enviamos um link de confirmação para <strong className="font-medium text-foreground">{confirmationEmail}</strong>. Abra o link para ativar sua conta e depois entre no painel.</p>
              <Button className="mt-6 w-full" onClick={() => { setConfirmationEmail(""); setMode("login"); }}>Voltar para entrar</Button>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-primary">{mode === "login" ? "Bem-vindo de volta" : "Comece agora"}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">{mode === "login" ? "Entre no seu painel" : "Crie sua conta privada"}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{mode === "login" ? "Use seu e-mail e senha para acessar seus dados." : "Seus registros financeiros ficam vinculados somente à sua conta."}</p>
              <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@exemplo.com.br" autoComplete="email" maxLength={255} aria-invalid={Boolean(errors.email)} />
                  {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Senha</Label>
                    {mode === "login" && <Link to="/recuperar-senha" className="text-xs text-primary hover:underline">Esqueci minha senha</Link>}
                  </div>
                  <div className="relative">
                    <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mínimo de 8 caracteres" autoComplete={mode === "login" ? "current-password" : "new-password"} maxLength={72} className="pr-11" aria-invalid={Boolean(errors.password)} />
                    <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}>{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                  </div>
                  {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? "Aguarde..." : mode === "login" ? "Entrar no painel" : "Criar minha conta"}<ArrowRight className="size-4" />
                </Button>
              </form>
              <p className="mt-7 text-center text-sm text-muted-foreground">
                {mode === "login" ? "Ainda não tem uma conta?" : "Já possui uma conta?"}{" "}
                <button className="font-medium text-primary hover:underline" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setErrors({}); }}>{mode === "login" ? "Criar conta" : "Entrar"}</button>
              </p>
              <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-3.5" />Conexão segura e dados privados</p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
