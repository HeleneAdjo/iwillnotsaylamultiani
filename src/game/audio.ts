// One shared <audio> element for all music: iOS only lets an element play from a
// timer once that same element has been started by a tap, so we never create a second one.
import { MEDIA, type TrackId } from "./config";

const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

let el: HTMLAudioElement | null = null;
let current: TrackId | null = null;
let pending = false;
let unlocked = false;
let fade: ReturnType<typeof setInterval> | null = null;

function clearFade() {
  if (fade) clearInterval(fade);
  fade = null;
}

function tryPlay() {
  if (!el) return;
  el.play().then(
    () => {
      pending = false;
    },
    () => {
      pending = true;
    },
  );
}

/** Call once in the browser. Returns a cleanup function. */
export function initAudio(onIntroEnd: () => void): () => void {
  const audio = new Audio();
  audio.preload = "auto";
  el = audio;

  const introOver = () => {
    if (current === "intro") onIntroEnd();
  };
  // First tap anywhere unlocks the element; later taps retry a blocked track.
  const onGesture = () => {
    if (!unlocked) {
      unlocked = true;
      if (current === null) {
        audio.src = SILENCE;
        audio.play().then(
          () => {
            if (current === null) audio.pause();
          },
          () => {},
        );
      }
    }
    if (pending && current !== null) tryPlay();
  };

  audio.addEventListener("ended", introOver);
  audio.addEventListener("error", introOver);
  document.addEventListener("pointerdown", onGesture, true);
  document.addEventListener("click", onGesture, true);

  return () => {
    clearFade();
    audio.pause();
    audio.removeEventListener("ended", introOver);
    audio.removeEventListener("error", introOver);
    document.removeEventListener("pointerdown", onGesture, true);
    document.removeEventListener("click", onGesture, true);
    el = null;
    current = null;
    pending = false;
  };
}

/** Idempotent: make the given track the only thing playing (null = fade out). */
export function syncTrack(track: TrackId | null, onIntroEnd: () => void): void {
  const audio = el;
  if (!audio || track === current) return;
  current = track;
  pending = false;
  clearFade();

  const url = track === null ? null : MEDIA[track];
  if (track === null || url === null) {
    if (track === "intro") onIntroEnd();
    // Volume is read-only on iOS, so the fade is a desktop nicety; pause always lands.
    let steps = 8;
    fade = setInterval(() => {
      steps -= 1;
      audio.volume = Math.max(0, steps / 8);
      if (steps <= 0) {
        clearFade();
        audio.pause();
        audio.volume = 1;
      }
    }, 60);
    return;
  }

  audio.volume = 1;
  audio.loop = track !== "intro";
  audio.src = url;
  tryPlay();
}
