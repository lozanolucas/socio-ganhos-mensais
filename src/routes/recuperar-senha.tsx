import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, MailCheck } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/recuperar-senha")({
  head: () => ({ meta: [
    { title: "Recuperar senha | Painel do Sócio" },
    { name: "description", content: "Recupere o acesso à sua conta do Painel do Sócio." },
    { property: "og:title", content: "Recuperar senha" },
    { property: "og:description", content: "Receba um link seguro para redefinir sua senha." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = z.string().trim().email("Informe um e-mail válido.").max(255).safeParse(email);
    if (!parsed.success) {
      toast.error("Informe um e-mail válido.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${window.location.origin}/redefinir-senha` });
    setLoading(false);
    if (error) {
      toast.error("Não foi possível enviar o link. Tente novamente.");
      return;
    }
    setSent(true);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-2xl sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><MailCheck className="size-5" /></span>
        <h1 className="mt-6 text-2xl font-semibold">Recuperar senha</h1>
        {sent ? (
          <>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Se houver uma conta para <strong className="text-foreground">{email}</strong>, você receberá um link para criar uma nova senha.</p>
            <Link to="/auth" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary"><ArrowLeft className="size-4" />Voltar para entrar</Link>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Informe seu e-mail para receber um link seguro de redefinição.</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="space-y-2"><Label htmlFor="recovery-email">E-mail</Label><Input id="recovery-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={255} placeholder="voce@exemplo.com.br" /></div>
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Enviando..." : "Enviar link de recuperação"}</Button>
            </form>
            <Link to="/auth" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Voltar para entrar</Link>
          </>
        )}
      </div>
    </main>
  );
}
