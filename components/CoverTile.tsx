"use client";

/*
 * Designed cover tile, used only for "Mockup Design in Photoshop":
 * the owner un-flagged the other 14 projects on Behance on 2026-12-30 and
 * their genuine covers are embedded; this one was not found in her
 * Behance account, so it keeps a thematic icon tile — never a fake cover.
 */
import {
  Car, Coffee, Dog, Gem, Layers, Megaphone, Plane, Pocket, Scissors,
  Shapes, Shirt, Smile, Sparkles, SprayCan,
} from "lucide-react";

const TILE_TINTS = [
  "linear-gradient(150deg, #57102c, #1a0b14 68%)",
  "linear-gradient(150deg, #43102e, #150a18 68%)",
  "linear-gradient(150deg, #5c1230, #1c0a10 68%)",
  "linear-gradient(150deg, #38102c, #120a1a 68%)",
];

function tileIcon(title: string) {
  const t = title.toLowerCase();
  if (t.includes("atelier")) return Scissors;
  if (t.includes("banner")) return Megaphone;
  if (t.includes("travel")) return Plane;
  if (t.includes("pocket")) return Pocket;
  if (t.includes("cartoon") || t.includes("character")) return Smile;
  if (t.includes("car design")) return Car;
  if (t.includes("dog")) return Dog;
  if (t.includes("luxury") || t.includes("wall logo")) return Gem;
  if (t.includes("coffee")) return Coffee;
  if (t.includes("t-shirt")) return Shirt;
  if (t.includes("spray")) return SprayCan;
  if (t.includes("mockup")) return Layers;
  if (t.includes("vector")) return Shapes;
  return Sparkles;
}

export default function CoverTile({
  title, category, tileIndex = 0, large = false,
}: {
  title: string; category: string; tileIndex?: number; large?: boolean;
}) {
  const Icon = tileIcon(title);
  return (
    <span
      className="tile-cover flex aspect-[4/3] flex-col justify-between p-6"
      style={{ background: TILE_TINTS[tileIndex % TILE_TINTS.length] }}
    >
      <span className="tile-initial font-display" aria-hidden="true">{title.charAt(0)}</span>
      <span className="label relative" style={{ color: "#ffb9d2" }}>{category}</span>
      <span
        className="tile-icon-ring relative mx-auto grid place-items-center rounded-full"
        aria-hidden="true"
        style={{ width: large ? 148 : 118, height: large ? 148 : 118 }}
      >
        <Icon size={large ? 66 : 52} strokeWidth={1.15} style={{ color: "#ffd3e2" }} />
      </span>
      <span className="relative">
        <span className={`font-display block font-black leading-tight ${large ? "text-4xl" : "text-2xl"}`}>{title}</span>
        <span className="mt-2.5 block h-1 w-12 rounded-full" style={{ background: "var(--grad)" }} aria-hidden="true" />
      </span>
    </span>
  );
}
