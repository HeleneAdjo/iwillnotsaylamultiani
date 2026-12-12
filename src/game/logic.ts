// Pure game rules: no DOM, no timers. Everything is derived from timestamps so a
// reload or a backgrounded tab never drifts a countdown.
import { PARK_CODE, T, type RivalId, type TrackId } from "./config";

export type Stage =
  | "phone"
  | "arrival"
  | "ambush"
  | "ambushPassed"
  | "chase"
  | "park"
  | "parkResult"
  | "pick"
  | "dance"
  | "verdict"
  | "danceResult"
  | "finalPhone"
  | "return";

export const STAGES: Stage[] = [
  "phone",
  "arrival",
  "ambush",
  "ambushPassed",
  "chase",
  "park",
  "parkResult",
  "pick",
  "dance",
  "verdict",
  "danceResult",
  "finalPhone",
  "return",
];

export type Outcome = "passed" | "failed";

export interface GameState {
  stage: Stage;
  stageAt: number;
  introDone: boolean;
  park: Outcome | null;
  dance: Outcome | null;
  rival: RivalId | null;
  rivalTimedOut: boolean;
  danceStartAt: number | null;
}

export type Action =
  | { type: "go"; stage: Stage; at: number }
  | { type: "introDone" }
  | { type: "parkOutcome"; outcome: Outcome; at: number }
  | { type: "pick"; rival: RivalId; timedOut: boolean; at: number }
  | { type: "startDance"; at: number }
  | { type: "danceOutcome"; outcome: Outcome; at: number }
  | { type: "shift"; ms: number }
  | { type: "reset"; at: number };

export function initialState(at: number): GameState {
  return {
    stage: "phone",
    stageAt: at,
    introDone: false,
    park: null,
    dance: null,
    rival: null,
    rivalTimedOut: false,
    danceStartAt: null,
  };
}

export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "go":
      return {
        ...state,
        stage: action.stage,
        stageAt: action.at,
        danceStartAt: action.stage === "dance" ? null : state.danceStartAt,
      };
    case "introDone":
      return { ...state, introDone: true };
    case "parkOutcome":
      return { ...state, park: action.outcome, stage: "parkResult", stageAt: action.at };
    case "pick":
      return {
        ...state,
        rival: action.rival,
        rivalTimedOut: action.timedOut,
        danceStartAt: null,
        stage: "dance",
        stageAt: action.at,
      };
    case "startDance":
      return state.danceStartAt === null ? { ...state, danceStartAt: action.at } : state;
    case "danceOutcome":
      return { ...state, dance: action.outcome, stage: "danceResult", stageAt: action.at };
    case "shift":
      return {
        ...state,
        stageAt: state.stageAt - action.ms,
        danceStartAt: state.danceStartAt === null ? null : state.danceStartAt - action.ms,
      };
    case "reset":
      return initialState(action.at);
  }
}

/** Stage changes that happen on their own when a clock runs out. */
export function autoAdvance(state: GameState, now: number): Action | null {
  const elapsed = now - state.stageAt;
  switch (state.stage) {
    case "ambushPassed":
      return elapsed >= T.ambushPassedHold ? { type: "go", stage: "chase", at: now } : null;
    case "parkResult":
      return elapsed >= T.parkResultHold ? { type: "go", stage: "pick", at: now } : null;
    case "pick":
      return elapsed >= T.pick ? { type: "pick", rival: "truth", timedOut: true, at: now } : null;
    case "dance":
      return state.danceStartAt !== null && now - state.danceStartAt >= T.dance
        ? { type: "go", stage: "verdict", at: now }
        : null;
    case "danceResult":
      return elapsed >= T.danceResultHold ? { type: "go", stage: "finalPhone", at: now } : null;
    default:
      return null;
  }
}

/** The single music track that should be playing right now, if any. */
export function desiredTrack(state: GameState, now: number): TrackId | null {
  const elapsed = now - state.stageAt;
  switch (state.stage) {
    case "arrival":
      return state.introDone ? "prep" : "intro";
    case "ambush":
      return elapsed < T.ambushMusicDelay ? "prep" : "mission1";
    case "chase":
      return "chase";
    case "park":
      return elapsed < T.park ? "mission2" : null;
    case "dance":
      return state.danceStartAt !== null && now - state.danceStartAt < T.dance ? "dance" : null;
    default:
      return null;
  }
}

export function checkCode(input: string): boolean {
  return input === PARK_CODE;
}

export function remaining(start: number, duration: number, now: number): number {
  return Math.max(0, Math.min(duration, start + duration - now));
}

/** 300000 -> "5:00"; with pad -> "05:00". Rounds up so a clock shows 0:00 only when done. */
export function formatClock(ms: number, pad = false): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const sec = String(total % 60).padStart(2, "0");
  return `${pad ? String(m).padStart(2, "0") : m}:${sec}`;
}

export function danceResultCopy(park: Outcome, dance: Outcome): { sub: string; quote: string } {
  if (dance === "passed") {
    return {
      sub: "Crew's unanimous: Tomas didn't just keep up, he owned the floor.",
      quote:
        park === "passed"
          ? "Back-to-back dubs—stamina and footwork both checked off. Ready for the next move."
          : "Rough start at the bars, clean recovery on the dance floor. Redemption secured.",
    };
  }
  return {
    sub: "Even the crew couldn't fake that one—off-beat, stiff, and straight-up cooked.",
    quote:
      park === "passed"
        ? "Cleared the workout just to trip over your own shoes in front of everybody."
        : "Two strikes in a row—the crew's calling it a night before Tomas hurts himself.",
  };
}

export function distanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}
