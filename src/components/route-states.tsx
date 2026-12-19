import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinanceRouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="max-w-md text-center">
        <AlertCircle className="mx-auto size-8 text-warning" />
        <h2 className="mt-4 text-xl font-semibold">Não foi possível carregar os dados</h2>
        <p className="mt-2 text-sm text-muted-foreground">Verifique sua conexão e tente novamente.</p>
        <Button className="mt-5" onClick={() => { router.invalidate(); reset(); }}>Tentar novamente</Button>
      </div>
    </div>
  );
}

export function FinanceNotFound() {
  return <div className="py-16 text-center text-sm text-muted-foreground">Registro não encontrado.</div>;
}
