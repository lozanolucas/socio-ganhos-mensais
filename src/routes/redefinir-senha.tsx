import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/redefinir-senha")({
  head: () => ({ meta: [
    { title: "Redefinir senha | Painel do Sócio" },
    { name: "description", content: "Defina uma nova senha para sua conta." },
    { property: "og:title", content: "Redefinir senha" },
    { property: "og:description", content: "Crie uma nova senha de acesso ao painel." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [validLink, setValidLink] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setValidLink(new URLSearchParams(window.location.hash.replace(/^#/, "")).get("type") === "recovery");
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8 || password.length > 72) {
      toast.error("A senha deve ter entre 8 e 72 caracteres.");
      return;
    }
    if (password !== confirmation) {
      toast.error("As senhas não coincidem.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error("Não foi possível alterar a senha. Abra novamente o link recebido.");
      return;
    }
    toast.success("Senha alterada com sucesso.");
    await navigate({ to: "/visao-geral" });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-2xl sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><KeyRound className="size-5" /></span>
        <h1 className="mt-6 text-2xl font-semibold">Criar nova senha</h1>
        {validLink ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-2"><Label htmlFor="new-password">Nova senha</Label><Input id="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={72} autoComplete="new-password" /></div>
            <div className="space-y-2"><Label htmlFor="confirm-password">Confirme a nova senha</Label><Input id="confirm-password" type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength={8} maxLength={72} autoComplete="new-password" /></div>
            <Button type="submit" className="w-full" disabled={loading}>{loading ? "Salvando..." : "Salvar nova senha"}</Button>
          </form>
        ) : (
          <p className="mt-4 text-sm leading-6 text-muted-foreground">Este link de recuperação é inválido ou já foi utilizado. Solicite um novo link na página de recuperação de senha.</p>
        )}
      </div>
    </main>
  );
}
