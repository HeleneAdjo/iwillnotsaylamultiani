import { describe, expect, it } from "vitest";
import { T } from "@/game/config";
import {
  autoAdvance,
  checkCode,
  danceResultCopy,
  desiredTrack,
  formatClock,
  initialState,
  reduce,
  remaining,
  type GameState,
} from "@/game/logic";

const at = (stage: GameState["stage"], extra: Partial<GameState> = {}): GameState => ({
  ...initialState(0),
  stage,
  ...extra,
});

describe("park code", () => {
  it("unlocks only with 1992", () => {
    expect(checkCode("1992")).toBe(true);
    expect(checkCode("2013")).toBe(false);
    expect(checkCode("199")).toBe(false);
  });
});

describe("countdowns", () => {
  it("first phone countdown runs from 5:00 down to 0:00", () => {
    expect(formatClock(remaining(0, T.phoneCountdown, 0))).toBe("5:00");
    expect(formatClock(remaining(0, T.phoneCountdown, 1000))).toBe("4:59");
    expect(formatClock(remaining(0, T.phoneCountdown, 400_000))).toBe("0:00");
  });
  it("park is 02:00, dance 01:30, return 15:00", () => {
    expect(formatClock(T.park, true)).toBe("02:00");
    expect(formatClock(T.dance, true)).toBe("01:30");
    expect(formatClock(T.returnHome, true)).toBe("15:00");
  });
});

describe("music", () => {
  it("ambush music starts 10 seconds after the ambush message", () => {
    expect(desiredTrack(at("ambush"), 9_900)).not.toBe("mission1");
    expect(desiredTrack(at("ambush"), 10_000)).toBe("mission1");
  });
  it("park music stops when the 2:00 runs out", () => {
    expect(desiredTrack(at("park"), 119_000)).toBe("mission2");
    expect(desiredTrack(at("park"), 120_000)).toBeNull();
  });
  it("dance music plays only once started, for 1:30", () => {
    expect(desiredTrack(at("dance"), 5_000)).toBeNull();
    expect(desiredTrack(at("dance", { danceStartAt: 5_000 }), 94_000)).toBe("dance");
    expect(desiredTrack(at("dance", { danceStartAt: 5_000 }), 95_000)).toBeNull();
  });
});

describe("opponent pick", () => {
  it("The Truth steps in when 20 seconds pass without a pick", () => {
    expect(autoAdvance(at("pick"), 19_000)).toBeNull();
    const action = autoAdvance(at("pick"), 20_000);
    expect(action).toEqual({ type: "pick", rival: "truth", timedOut: true, at: 20_000 });
    const next = reduce(at("pick"), action!);
    expect(next.stage).toBe("dance");
    expect(next.rivalTimedOut).toBe(true);
  });
});

describe("crew verdict lines", () => {
  it("depends on both results", () => {
    expect(danceResultCopy("passed", "passed").quote).toMatch(/^Back-to-back dubs/);
    expect(danceResultCopy("failed", "passed").quote).toMatch(/Redemption secured/);
    expect(danceResultCopy("passed", "failed").quote).toMatch(/trip over your own shoes/);
    expect(danceResultCopy("failed", "failed").quote).toMatch(/^Two strikes in a row/);
  });
});
