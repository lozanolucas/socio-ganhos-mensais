import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/visao-geral" });
  },
  head: () => ({
    meta: [
      { title: "Painel do Sócio | Gestão financeira pessoal" },
      { name: "description", content: "Controle sua participação no faturamento, comissões e recebimentos em um só lugar." },
      { property: "og:title", content: "Painel do Sócio" },
      { property: "og:description", content: "Gestão financeira pessoal para sócios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
