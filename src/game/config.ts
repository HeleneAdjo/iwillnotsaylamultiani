// Everything the organiser may want to tweak lives here: code, timings, copy, media.
import introAsset from "@/assets/media/intro.mp3.asset.json";
import mission1Asset from "@/assets/media/mission1.mp3.asset.json";
import chaseAsset from "@/assets/media/chase.mp3.asset.json";
import mission2Asset from "@/assets/media/mission2.mp3.asset.json";
import danceAsset from "@/assets/media/dance.mp3.asset.json";
import videoAsset from "@/assets/media/mission3.mp4.asset.json";
import guideAsset from "@/assets/media/guide.jpg.asset.json";
import smokeAsset from "@/assets/media/rival-smoke.jpeg.asset.json";
import cesarAsset from "@/assets/media/rival-cesar.jpg.asset.json";
import sweetAsset from "@/assets/media/rival-sweet.jpg.asset.json";
import truthAsset from "@/assets/media/rival-truth.jpg.asset.json";

export type TrackId = "intro" | "prep" | "mission1" | "chase" | "mission2" | "dance";
export type RivalId = "smoke" | "cesar" | "sweet" | "truth";

/** null = no file yet: the track is skipped silently and timings are unaffected. */
export const MEDIA: Record<TrackId, string | null> = {
  intro: introAsset.url,
  prep: null,
  mission1: mission1Asset.url,
  chase: chaseAsset.url,
  mission2: mission2Asset.url,
  dance: danceAsset.url,
};

export const VIDEO_URL = videoAsset.url;
export const GUIDE_PORTRAIT = guideAsset.url;

export const PARK_CODE = "1992";

export const MEETING_POINT = { lat: 45.5214375, lng: 9.1774375, label: "G5CG+HX MILAN" };

const s = (n: number) => n * 1000;

export const T = {
  phoneMessages: [s(1), s(4), s(8), s(13), s(19)],
  phoneCountdownAt: s(8),
  phoneCountdown: s(300),
  phoneButtonAt: s(22),
  ambushMusicDelay: s(10),
  ambushButtonDelay: s(40),
  ambushPassedHold: s(6),
  park: s(120),
  parkResultHold: s(12),
  pick: s(20),
  dance: s(90),
  danceResultHold: s(10),
  returnHome: s(900),
} as const;

export const RIVALS: Record<RivalId, { name: string; quote: string; portrait: string }> = {
  smoke: {
    name: "BIG SMOKE",
    quote: "I'll take two number nines, a number nine large... and your whole dance routine.",
    portrait: smokeAsset.url,
  },
  cesar: {
    name: "CESAR",
    quote: "Smooth footwork or nothing, ese. Don't blink when the beat drops.",
    portrait: cesarAsset.url,
  },
  sweet: {
    name: "SWEET",
    quote: "Grove Street rhythm runs deep—let's see if you got real soul or just hype.",
    portrait: sweetAsset.url,
  },
  truth: {
    name: "THE TRUTH",
    quote: "Feel the frequency of the floor, man... the groove already knows who's winning.",
    portrait: truthAsset.url,
  },
};
export const RIVAL_ORDER: RivalId[] = ["smoke", "cesar", "sweet", "truth"];

export const TIMEOUT_COPY = {
  prompt: "20s EXPIRED — Too slow to pick? The Truth's stepping up whether you're ready or not.",
  quote: "Time means nothing when the rhythm takes over, man... step in or get left in the dust.",
};
