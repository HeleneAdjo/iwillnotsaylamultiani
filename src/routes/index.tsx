import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/game/Game";

export const Route = createFileRoute("/")({
  // ?debug=1 shows the organiser's stage controls.
  validateSearch: (search: Record<string, unknown>): { debug?: boolean } =>
    search["debug"] ? { debug: true } : {},
  head: () => ({
    meta: [
      { title: "Tomas" },
      { name: "description", content: "Keep this page open." },
      { property: "og:title", content: "Tomas" },
      { property: "og:description", content: "Keep this page open." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const { debug } = Route.useSearch();
  return <Game debug={debug === true} />;
}
