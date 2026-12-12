import { useEffect, useState } from "react";
import { MEETING_POINT } from "@/game/config";
import { distanceMeters } from "@/game/logic";

const ZOOM = 16;
const TILE = 256;
const SIZE = 280;

function project(lat: number, lng: number) {
  const world = TILE * 2 ** ZOOM;
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * world,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world,
  };
}

type Fix = { lat: number; lng: number } | "pending" | "off";

export function Radar() {
  const [fix, setFix] = useState<Fix>("pending");

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setFix("off");
      return;
    }
    const id = navigator.geolocation.watchPosition(
      (p) => setFix({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setFix((f) => (typeof f === "object" ? f : "off")),
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  const c = project(MEETING_POINT.lat, MEETING_POINT.lng);
  const half = SIZE / 2;
  const tiles: { key: string; src: string; left: number; top: number }[] = [];
  for (let tx = Math.floor((c.x - half) / TILE); tx <= Math.floor((c.x + half) / TILE); tx++) {
    for (let ty = Math.floor((c.y - half) / TILE); ty <= Math.floor((c.y + half) / TILE); ty++) {
      tiles.push({
        key: `${tx}-${ty}`,
        src: `https://a.basemaps.cartocdn.com/dark_nolabels/${ZOOM}/${tx}/${ty}@2x.png`,
        left: tx * TILE - c.x + half,
        top: ty * TILE - c.y + half,
      });
    }
  }

  let blip: { x: number; y: number } | null = null;
  let status = "LOCATING…";
  if (fix === "off") status = "GPS OFFLINE";
  if (typeof fix === "object") {
    const p = project(fix.lat, fix.lng);
    let dx = p.x - c.x;
    let dy = p.y - c.y;
    const r = Math.hypot(dx, dy);
    const max = half - 18;
    if (r > max) {
      dx = (dx / r) * max;
      dy = (dy / r) * max;
    }
    blip = { x: half + dx, y: half + dy };
    const d = distanceMeters(fix, MEETING_POINT);
    status = d >= 1000 ? `${(d / 1000).toFixed(1)} KM` : `${Math.round(d)} M`;
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="radar-frame relative overflow-hidden rounded-full"
        style={{ width: SIZE, height: SIZE }}
        data-testid="radar"
      >
        <div className="radar-grid absolute inset-0" />
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.src}
            alt=""
            draggable={false}
            width={TILE}
            height={TILE}
            className="radar-tile absolute max-w-none"
            style={{ left: t.left, top: t.top }}
          />
        ))}
        <span className="absolute top-1 left-1/2 -translate-x-1/2 font-hud text-xs font-bold text-foreground">
          N
        </span>
        <span
          className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-background bg-primary anim-blink"
          style={{ left: half, top: half }}
        />
        {blip ? (
          <span
            data-testid="player-blip"
            className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground"
            style={{ left: blip.x, top: blip.y }}
          />
        ) : null}
      </div>
      <div className="font-hud flex w-full max-w-[280px] justify-between text-xs tracking-[0.15em] text-muted-foreground">
        <span>{MEETING_POINT.label}</span>
        <span className="tabular-nums">{status}</span>
      </div>
      <p className="text-[9px] text-muted-foreground/60">© OpenStreetMap contributors © CARTO</p>
    </div>
  );
}
