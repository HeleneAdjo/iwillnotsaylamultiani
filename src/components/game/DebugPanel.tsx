import { STAGES, type Action, type GameState, type Stage } from "@/game/logic";

/** Organiser-only controls, shown with ?debug=1. */
export function DebugPanel({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const btn = "rounded-sm border border-border px-2 py-1";
  return (
    <div
      data-testid="debug-panel"
      className="font-hud fixed inset-x-0 bottom-0 z-50 flex flex-wrap items-center gap-2 border-t border-border bg-card/90 p-2 text-xs text-muted-foreground"
    >
      <select
        aria-label="Stage"
        className="rounded-sm border border-border bg-background px-1 py-1 text-foreground"
        value={state.stage}
        onChange={(e) => dispatch({ type: "go", stage: e.target.value as Stage, at: Date.now() })}
      >
        {STAGES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <button type="button" className={btn} onClick={() => dispatch({ type: "shift", ms: 10_000 })}>
        +10s
      </button>
      <button type="button" className={btn} onClick={() => dispatch({ type: "shift", ms: 60_000 })}>
        +60s
      </button>
      <button type="button" className={btn} onClick={() => dispatch({ type: "reset", at: Date.now() })}>
        Reset
      </button>
    </div>
  );
}
