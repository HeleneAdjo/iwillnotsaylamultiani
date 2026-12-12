import { useCallback, useEffect, useState } from "react";
import { initAudio, syncTrack } from "./audio";
import { autoAdvance, desiredTrack, initialState, reduce, STAGES, type Action, type GameState } from "./logic";

const KEY = "mission-state-v1";

function load(): GameState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      if (STAGES.includes(parsed.stage) && typeof parsed.stageAt === "number") return parsed;
    }
  } catch {
    // corrupted or unavailable storage: start fresh
  }
  return initialState(Date.now());
}

export function useGame() {
  // null until the browser has loaded any saved progress (keeps server and client output equal).
  const [state, setState] = useState<GameState | null>(null);
  const [now, setNow] = useState(0);

  const dispatch = useCallback((action: Action) => {
    setState((s) => (s ? reduce(s, action) : s));
  }, []);
  const introDone = useCallback(() => dispatch({ type: "introDone" }), [dispatch]);

  useEffect(() => {
    setNow(Date.now());
    setState(load());
    const tick = setInterval(() => setNow(Date.now()), 200);
    const stopAudio = initAudio(introDone);

    // "Phone always unlocked on this page": keep the screen awake where supported.
    const keepAwake = () => {
      if ("wakeLock" in navigator && document.visibilityState === "visible") {
        navigator.wakeLock.request("screen").catch(() => {});
      }
    };
    document.addEventListener("pointerdown", keepAwake);
    document.addEventListener("visibilitychange", keepAwake);

    return () => {
      clearInterval(tick);
      stopAudio();
      document.removeEventListener("pointerdown", keepAwake);
      document.removeEventListener("visibilitychange", keepAwake);
    };
  }, [introDone]);

  useEffect(() => {
    if (!state) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // private mode: progress just won't survive a reload
    }
  }, [state]);

  useEffect(() => {
    if (!state || now === 0) return;
    const next = autoAdvance(state, now);
    if (next) dispatch(next);
    else syncTrack(desiredTrack(state, now), introDone);
  }, [state, now, dispatch, introDone]);

  return { state, now, dispatch };
}
