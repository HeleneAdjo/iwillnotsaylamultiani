import type { ReactNode } from "react";
import { BatteryMedium, Signal } from "lucide-react";

/** A chunky early-2000s handset. Children render on the LCD. */
export function OldPhone({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-[2.25rem] border-2 border-border bg-phone p-4 pb-5">
      <div className="mx-auto mb-3 flex gap-1.5" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="h-1 w-3 rounded-full bg-background" />
        ))}
      </div>
      <div className="font-lcd flex min-h-0 flex-1 flex-col rounded-md border-4 border-background bg-lcd text-lcd-ink">
        <div className="flex items-center justify-between border-b-2 border-lcd-ink/30 px-3 py-1" aria-hidden>
          <Signal className="size-4" strokeWidth={3} />
          <BatteryMedium className="size-5" strokeWidth={2.5} />
        </div>
        {children}
      </div>
      <div className="mt-4 flex items-center justify-between px-6" aria-hidden>
        <span className="h-2.5 w-12 rounded-full bg-background" />
        <span className="size-9 rounded-full border-4 border-background" />
        <span className="h-2.5 w-12 rounded-full bg-background" />
      </div>
    </div>
  );
}
