import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Screen({ children, className }: { children?: ReactNode; className?: string }) {
  return <main className={cn("screen", className)}>{children}</main>;
}

const hudButton = cva(
  "font-hud min-h-14 w-full rounded-sm border-2 px-4 py-3 text-base font-bold uppercase tracking-[0.18em] transition-transform active:scale-[0.97] disabled:opacity-40",
  {
    variants: {
      variant: {
        default: "border-foreground text-foreground active:bg-foreground active:text-background",
        passed: "border-primary text-primary active:bg-primary active:text-primary-foreground",
        failed:
          "border-destructive text-destructive active:bg-destructive active:text-destructive-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function HudButton({
  className,
  variant,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof hudButton>) {
  return <button type="button" className={cn(hudButton({ variant }), className)} {...props} />;
}

export function Banner({
  outcome,
  title,
  sub,
}: {
  outcome: "passed" | "failed" | "info";
  title: string;
  sub?: string;
}) {
  return (
    <div className="anim-rise text-center">
      <h1
        className={cn(
          "font-display text-glow text-[3.25rem] leading-none uppercase",
          outcome === "passed" && "text-primary",
          outcome === "failed" && "text-destructive",
          outcome === "info" && "text-hud",
        )}
      >
        {title}
      </h1>
      {sub ? <p className="font-hud mt-4 text-lg leading-snug text-foreground">{sub}</p> : null}
    </div>
  );
}

export function Clock({ value, urgent }: { value: string; urgent?: boolean }) {
  return (
    <div
      role="timer"
      className={cn(
        "font-hud text-glow text-center text-[5.5rem] leading-none font-bold tabular-nums",
        urgent ? "text-destructive" : "text-foreground",
      )}
    >
      {value}
    </div>
  );
}

export function Prompt({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("font-hud text-sm font-semibold tracking-[0.2em] text-hud uppercase", className)}>
      {children}
    </p>
  );
}
