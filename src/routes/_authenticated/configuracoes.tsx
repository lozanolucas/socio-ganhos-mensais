import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Download, KeyRound, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { FinanceNotFound, FinanceRouteError } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { downloadHistoryCsv, monthlySummariesQuery } from "@/lib/finance-data";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/configuracoes")({
  loader: ({ context }) => context.queryClient.ensureQueryData(monthlySummariesQuery(context.auth.user.id)),
  errorComponent: FinanceRouteError,
  notFoundComponent: FinanceNotFound,
  head: () => ({ meta: [
    { title: "Configurações | Painel do Sócio" },
    { name: "description", content: "Gerencie sua conta, segurança e exportação de dados." },
    { property: "og:title", content: "Configurações | Painel do Sócio" },
    { property: "og:description", content: "Conta, segurança e dados do painel." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { auth } = Route.useRouteContext();
  const { data: summaries } = useSuspenseQuery(monthlySummariesQuery(auth.user.id));
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);

  async function handlePasswordChange(event: React.FormEvent) {
    event.preventDefault();
    if (!currentPassword) { toast.error("Informe sua senha atual."); return; }
    if (newPassword.length < 8 || newPassword.length > 72) { toast.error("A nova senha deve ter entre 8 e 72 caracteres."); return; }
    if (newPassword !== confirmation) { toast.error("As novas senhas não coincidem."); return; }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword, current_password: currentPassword });
    setSaving(false);
    if (error) { toast.error("Não foi possível alterar a senha. Confira a senha atual."); return; }
    setCurrentPassword(""); setNewPassword(""); setConfirmation("");
    toast.success("Senha alterada com sucesso.");
  }

  return (
    <>
      <PageHeader title="Configurações" description="Gerencie sua conta, a segurança de acesso e seus dados." />
      <div className="grid max-w-5xl items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Mail className="size-4 text-primary" />Sua conta</CardTitle><CardDescription>Informações do acesso individual.</CardDescription></CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border bg-secondary/50 p-4"><p className="text-xs text-muted-foreground">E-mail de acesso</p><p className="mt-1.5 break-all text-sm font-medium">{auth.user.email}</p></div>
            <div className="mt-5 flex items-start gap-3"><LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" /><div><p className="text-sm font-medium">Privacidade por conta</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Somente o usuário autenticado nesta conta pode visualizar e alterar seus registros financeiros.</p></div></div>
            <Separator className="my-5" />
            <div className="flex items-center justify-between gap-4 text-sm"><span className="text-muted-foreground">Participação inicial</span><span className="font-medium">4%</span></div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">Novos meses começam com 4%, e você pode ajustar o percentual individualmente nos lançamentos.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><KeyRound className="size-4 text-primary" />Alterar senha</CardTitle><CardDescription>Confirme a senha atual para definir uma nova.</CardDescription></CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="current-password">Senha atual</Label><Input id="current-password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" maxLength={72} /></div>
              <div className="space-y-2"><Label htmlFor="settings-new-password">Nova senha</Label><Input id="settings-new-password" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={72} /></div>
              <div className="space-y-2"><Label htmlFor="settings-confirm-password">Confirme a nova senha</Label><Input id="settings-confirm-password" type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" minLength={8} maxLength={72} /></div>
              <Button type="submit" className="w-full" disabled={saving}>{saving ? "Alterando..." : "Alterar senha"}</Button>
            </form>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="size-4 text-primary" />Seus dados</CardTitle><CardDescription className="mt-1.5">Baixe uma cópia do histórico consolidado em CSV.</CardDescription></div><Button variant="outline" onClick={() => { downloadHistoryCsv(summaries); toast.success("Histórico exportado em CSV."); }} disabled={summaries.length === 0}><Download className="size-4" />Exportar histórico</Button></CardHeader>
          <CardContent><p className="text-xs leading-5 text-muted-foreground">O arquivo inclui mês, faturamento, participação, comissões, total a receber, valores recebidos, saldo e status. Valores usam formato brasileiro e colunas separadas por ponto e vírgula.</p></CardContent>
        </Card>
      </div>
    </>
  );
}
