import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Mail } from "lucide-react";
import {
  GUIDE_PORTRAIT,
  RIVAL_ORDER,
  RIVALS,
  T,
  TIMEOUT_COPY,
  VIDEO_URL,
} from "@/game/config";
import { danceResultCopy, formatClock, remaining, type Action, type GameState } from "@/game/logic";
import { cn } from "@/lib/utils";
import { Keypad } from "./Keypad";
import { OldPhone } from "./OldPhone";
import { Radar } from "./Radar";
import { Banner, Clock, HudButton, Prompt, Screen } from "./ui";

export interface ScreenProps {
  state: GameState;
  now: number;
  dispatch: (a: Action) => void;
}

const NON_NEGOTIABLES = [
  "White tank top",
  "Jeans",
  "Sneakers",
  "Go-pro (recording)",
  "Speakers (paired to your phone)",
  "Phone always unlocked on this page",
];

export function PhoneScreen({ state, now, dispatch }: ScreenProps) {
  const elapsed = now - state.stageAt;
  const shown = T.phoneMessages.filter((at) => elapsed >= at).length;
  const clock = formatClock(remaining(state.stageAt + T.phoneCountdownAt, T.phoneCountdown, now));
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [shown]);

  const msg = "anim-rise border-b-2 border-dashed border-lcd-ink/30 pb-2";
  return (
    <Screen className="gap-4">
      <OldPhone>
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-2 text-[1.6rem] leading-[1.05]">
          {shown >= 1 && <p className={msg}>Hey Tomas.</p>}
          {shown >= 2 && <p className={msg}>Looks like you've got some catching up to do.</p>}
          {shown >= 3 && (
            <p className={msg}>
              You've got <span data-testid="phone-clock">{clock}</span> to get ready and meet me
              downstairs.
            </p>
          )}
          {shown >= 4 && (
            <div className={msg}>
              <p>Non-negociables:</p>
              <ul>
                {NON_NEGOTIABLES.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </div>
          )}
          {shown >= 5 && <p className={msg}>See you there.</p>}
          <div ref={end} />
        </div>
      </OldPhone>
      <div className="h-14">
        {elapsed >= T.phoneButtonAt && (
          <HudButton
            className="anim-rise"
            onClick={() => dispatch({ type: "go", stage: "arrival", at: Date.now() })}
          >
            I'm at the location
          </HudButton>
        )}
      </div>
    </Screen>
  );
}

export function ArrivalScreen({ state, now, dispatch }: ScreenProps) {
  const ambush = state.stage === "ambush";
  const elapsed = now - state.stageAt;
  return (
    <Screen className="justify-between gap-6">
      <div className="flex min-h-24 items-start">
        {ambush ? (
          <p className="anim-rise font-hud text-lg leading-snug text-foreground">
            Yo, where you at? Whole block just went dead quiet. Streets look way too clean right
            now. Something's off...
          </p>
        ) : (
          <div className="flex w-full items-center justify-center gap-3 pt-6">
            <LoaderCircle className="size-6 animate-spin text-hud" />
            <Prompt>Uploading meeting location</Prompt>
          </div>
        )}
      </div>
      <Radar />
      <div className="h-14">
        {!ambush && (
          <HudButton onClick={() => dispatch({ type: "go", stage: "ambush", at: Date.now() })}>
            I'm at the location
          </HudButton>
        )}
        {ambush && elapsed >= T.ambushButtonDelay && (
          <HudButton
            className="anim-rise"
            variant="passed"
            onClick={() => dispatch({ type: "go", stage: "ambushPassed", at: Date.now() })}
          >
            All Ballas taken down
          </HudButton>
        )}
      </div>
    </Screen>
  );
}

export function AmbushPassedScreen() {
  return (
    <Screen className="justify-center">
      <Banner outcome="passed" title="Mission passed" sub="Ballas cleared out. Park's quiet—for now." />
    </Screen>
  );
}

export function ChaseScreen({ dispatch }: ScreenProps) {
  return (
    <Screen className="justify-between gap-6">
      <div className="flex items-center gap-4 pt-2">
        <img
          src={GUIDE_PORTRAIT}
          alt="Ryder"
          width={80}
          height={80}
          className="size-20 rounded-sm border-2 border-border object-cover"
        />
        <h1 className="font-display text-glow text-4xl leading-none text-hud uppercase">
          Follow Ryder
        </h1>
      </div>
      <Keypad onUnlock={() => dispatch({ type: "go", stage: "park", at: Date.now() })} />
    </Screen>
  );
}

export function ParkScreen({ state, now, dispatch }: ScreenProps) {
  const left = remaining(state.stageAt, T.park, now);
  const done = left === 0;
  return (
    <Screen className="justify-center gap-12">
      <Clock value={formatClock(left, true)} urgent={left <= 10_000} />
      <div className="min-h-32 space-y-3">
        {done && (
          <>
            <HudButton
              variant="passed"
              onClick={() => dispatch({ type: "parkOutcome", outcome: "passed", at: Date.now() })}
            >
              Mission passed
            </HudButton>
            <HudButton
              variant="failed"
              onClick={() => dispatch({ type: "parkOutcome", outcome: "failed", at: Date.now() })}
            >
              Mission failed
            </HudButton>
          </>
        )}
      </div>
    </Screen>
  );
}

export function ParkResultScreen({ state }: ScreenProps) {
  const passed = state.park !== "failed";
  const line = "anim-rise font-hud text-lg leading-snug text-foreground";
  return (
    <Screen className="justify-center gap-8 text-center">
      {passed ? (
        <>
          <Banner outcome="passed" title="Mission passed" sub="Full set done before the heat caught up" />
          <p className={line} style={{ animationDelay: "1.5s" }}>
            Alright, alright, you actually survived the set without folding.
          </p>
        </>
      ) : (
        <Banner
          outcome="failed"
          title="Mission failed"
          sub="Did you pull a muscle just looking at the bars, Tomas? Even Ryder’s crew is embarrassed for you."
        />
      )}
      <div className="anim-rise space-y-3" style={{ animationDelay: "3.5s" }}>
        <h2 className="font-display text-3xl leading-tight text-hud uppercase">
          {passed ? "Bonus mission unlocked: Dance challenge" : "Second chance: Dance challenge"}
        </h2>
        <p className="font-hud text-lg leading-snug text-foreground">
          {passed
            ? "Time to see if your footwork holds up better than your stamina."
            : "You flopped the workout, so don't embarrass yourself on the dance floor too."}
        </p>
        <Prompt className="text-primary">20 seconds to choose your opponent.</Prompt>
      </div>
    </Screen>
  );
}

export function PickScreen({ state, now, dispatch }: ScreenProps) {
  const secs = Math.ceil(remaining(state.stageAt, T.pick, now) / 1000);
  const passed = state.park !== "failed";
  return (
    <Screen className="gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Prompt>{passed ? `Select opponent [${secs}s]` : "Redemption round"}</Prompt>
          <p className="font-hud mt-1 text-base text-foreground">
            {passed
              ? "Pick your rival before the beat drops."
              : `Choose your opponent in ${secs}s or take the L.`}
          </p>
        </div>
        <span
          role="timer"
          className={cn(
            "font-hud text-5xl leading-none font-bold tabular-nums",
            secs <= 5 ? "text-destructive" : "text-foreground",
          )}
        >
          {secs}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3">
        {RIVAL_ORDER.map((id) => {
          const r = RIVALS[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => dispatch({ type: "pick", rival: id, timedOut: false, at: Date.now() })}
              className="grid flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-sm border-2 border-border p-2 text-left active:border-primary"
            >
              <img
                src={r.portrait}
                alt=""
                width={88}
                height={88}
                className="size-22 rounded-sm object-cover"
              />
              <span className="min-w-0">
                <span className="font-display block text-2xl leading-none text-primary">{r.name}</span>
                <span className="font-hud mt-1 block text-sm leading-snug text-foreground">
                  "{r.quote}"
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

export function DanceScreen({ state, now, dispatch }: ScreenProps) {
  const rival = RIVALS[state.rival ?? "truth"];
  const started = state.danceStartAt !== null;
  const left = started ? remaining(state.danceStartAt ?? now, T.dance, now) : T.dance;
  return (
    <Screen className="justify-between gap-6 text-center">
      <div className="anim-rise space-y-3">
        {state.rivalTimedOut && <Prompt className="text-destructive">{TIMEOUT_COPY.prompt}</Prompt>}
        <img
          src={rival.portrait}
          alt=""
          width={176}
          height={176}
          className="mx-auto size-44 rounded-sm border-2 border-border object-cover"
        />
        <h1 className="font-display text-4xl leading-none text-primary">{rival.name}</h1>
        <p className="font-hud text-base leading-snug text-foreground">
          "{state.rivalTimedOut ? TIMEOUT_COPY.quote : rival.quote}"
        </p>
      </div>
      <Clock value={formatClock(left, true)} urgent={started && left <= 10_000} />
      <div className="h-14">
        {!started && (
          <HudButton variant="passed" onClick={() => dispatch({ type: "startDance", at: Date.now() })}>
            Start
          </HudButton>
        )}
      </div>
    </Screen>
  );
}

export function VerdictScreen({ dispatch }: ScreenProps) {
  return (
    <Screen className="justify-center gap-10 text-center">
      <Banner
        outcome="info"
        title="Crew verdict in"
        sub="The crew watched every move. Who actually took the floor?"
      />
      <div className="space-y-3">
        <Prompt>The crew has spoken — Select Tomas's result:</Prompt>
        <HudButton
          variant="passed"
          onClick={() => dispatch({ type: "danceOutcome", outcome: "passed", at: Date.now() })}
        >
          [ Mission passed ]
        </HudButton>
        <HudButton
          variant="failed"
          onClick={() => dispatch({ type: "danceOutcome", outcome: "failed", at: Date.now() })}
        >
          [ Mission failed ]
        </HudButton>
      </div>
    </Screen>
  );
}

export function DanceResultScreen({ state }: ScreenProps) {
  const dance = state.dance ?? "passed";
  const copy = danceResultCopy(state.park ?? "passed", dance);
  return (
    <Screen className="justify-center gap-8 text-center">
      <Banner outcome={dance} title={dance === "passed" ? "Mission passed" : "Mission failed"} sub={copy.sub} />
      <p className="anim-rise font-hud text-lg leading-snug text-muted-foreground" style={{ animationDelay: "2s" }}>
        "{copy.quote}"
      </p>
    </Screen>
  );
}

export function FinalPhoneScreen({ dispatch }: ScreenProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const finish = () => dispatch({ type: "go", stage: "return", at: Date.now() });

  // play() is called inside the tap itself so iOS allows sound.
  const open = () => {
    setPlaying(true);
    video.current?.play().catch(() => {});
  };

  return (
    <Screen className={cn(playing && "justify-center px-0")}>
      {!playing && (
        <OldPhone>
          <button
            type="button"
            onClick={open}
            className="flex flex-1 flex-col items-center justify-center gap-3 text-4xl"
          >
            <Mail className="anim-blink size-16" strokeWidth={2} />
            New message
          </button>
        </OldPhone>
      )}
      <video
        ref={video}
        src={VIDEO_URL}
        playsInline
        preload="auto"
        onEnded={finish}
        onError={() => playing && finish()}
        onClick={() => video.current?.play().catch(() => {})}
        className={cn("w-full", !playing && "hidden")}
      />
    </Screen>
  );
}

export function ReturnScreen({ state, now }: ScreenProps) {
  const left = remaining(state.stageAt, T.returnHome, now);
  return (
    <Screen className="justify-center gap-10 text-center">
      <p className="anim-rise font-hud text-2xl leading-snug font-semibold text-foreground">
        Get back to the house before it's too late.
      </p>
      <Clock value={formatClock(left, true)} urgent={left <= 60_000} />
      <p className="anim-rise font-hud rounded-sm border-2 border-destructive p-4 text-lg leading-snug font-bold tracking-wide text-destructive uppercase">
        20 push ups to do for the whole crew if they arrive late.
      </p>
    </Screen>
  );
}
