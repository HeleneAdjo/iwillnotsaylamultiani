import { useState } from "react";
import { Delete, Lock, LockOpen } from "lucide-react";
import { checkCode } from "@/game/logic";
import { cn } from "@/lib/utils";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function Keypad({ onUnlock }: { onUnlock: () => void }) {
  const [digits, setDigits] = useState("");
  const [status, setStatus] = useState<"locked" | "wrong" | "unlocked">("locked");

  const press = (d: string) => {
    if (status !== "locked" || digits.length >= 4) return;
    const next = digits + d;
    setDigits(next);
    if (next.length < 4) return;
    if (checkCode(next)) {
      setStatus("unlocked");
      setTimeout(onUnlock, 1200);
    } else {
      setStatus("wrong");
      setTimeout(() => {
        setDigits("");
        setStatus("locked");
      }, 600);
    }
  };

  const key =
    "font-hud h-14 rounded-sm border border-border text-2xl font-semibold text-foreground active:bg-foreground active:text-background";

  return (
    <div className="w-full">
      <div
        data-testid="lock-state"
        className={cn(
          "font-hud mb-4 flex items-center justify-center gap-2 text-sm font-bold tracking-[0.25em]",
          status === "unlocked" ? "text-hud" : "text-destructive",
        )}
      >
        {status === "unlocked" ? <LockOpen className="size-4" /> : <Lock className="size-4" />}
        {status === "unlocked" ? "UNLOCKED" : "LOCKED"}
      </div>
      <div className={cn("mb-5 flex justify-center gap-3", status === "wrong" && "anim-shake")}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              "font-hud flex h-16 w-13 items-center justify-center rounded-sm border-2 text-3xl font-bold tabular-nums",
              status === "unlocked"
                ? "border-hud text-hud"
                : status === "wrong"
                  ? "border-destructive text-destructive"
                  : "border-foreground text-foreground",
            )}
          >
            {digits[i] ?? ""}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((k) => (
          <button key={k} type="button" className={key} onClick={() => press(k)}>
            {k}
          </button>
        ))}
        <span />
        <button type="button" className={key} onClick={() => press("0")}>
          0
        </button>
        <button
          type="button"
          aria-label="Delete"
          className={cn(key, "flex items-center justify-center")}
          onClick={() => status === "locked" && setDigits((d) => d.slice(0, -1))}
        >
          <Delete className="size-6" />
        </button>
      </div>
    </div>
  );
}
