"use client";

import { useId } from "react";

export type Scene = "mountain" | "city" | "abstract";
export type Mood = "sunset" | "night" | "day";

export default function PreviewArt({ scene, mood, car, seed }: {
  scene: Scene; mood: Mood; car: boolean; seed: number;
}) {
  const id = "art" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const fill = (name: string) => "url(#" + id + name + ")";
  const colors = mood === "night"
    ? ["#101535", "#605091", "#ee74a1", "#26304d", "#171e33"]
    : mood === "day"
      ? ["#5d9bc7", "#c4e4eb", "#fff0c0", "#638b98", "#34556a"]
      : ["#553b62", "#e99072", "#ffda91", "#836d83", "#413e59"];
  const noise = (n: number) => {
    const x = Math.sin((n + 1) * 127.1 + seed * 0.013) * 43758.5453;
    return x - Math.floor(x);
  };
  const mountain = (layer: number) => {
    const base = 220 + layer * 52;
    const points = Array.from({ length: 21 }, (_, i) =>
      [i * 48, base - 28 - noise(i + layer * 37) * (85 - layer * 11)]);
    return "M 0 540 L " + points.map(p => p.join(" ")).join(" L ") + " L 960 540 Z";
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" role="img"
      aria-label={scene + " illustration in " + mood + " colors"} style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id={id + "sky"} x2="0.25" y2="1">
          <stop stopColor={colors[0]} /><stop offset=".6" stopColor={colors[1]} />
          <stop offset="1" stopColor={colors[2]} />
        </linearGradient>
        <radialGradient id={id + "glow"}>
          <stop stopColor={colors[2]} stopOpacity=".9" />
          <stop offset="1" stopColor={colors[2]} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "road"} x2="0.3" y2="1">
          <stop stopColor={colors[3]} /><stop offset="1" stopColor="#22283b" />
        </linearGradient>
        <linearGradient id={id + "car"} x2=".2" y2="1">
          <stop stopColor="#ff9181" /><stop offset=".4" stopColor="#d92f34" />
          <stop offset="1" stopColor="#741a31" />
        </linearGradient>
        <linearGradient id={id + "glass"} x2="1" y2="1">
          <stop stopColor="#94c0cf" /><stop offset="1" stopColor="#283452" />
        </linearGradient>
      </defs>
      <rect width="960" height="540" fill={fill("sky")} />
      <circle cx="690" cy="155" r="165" fill={fill("glow")} />
      <circle cx="690" cy="155" r={mood === "night" ? 26 : 39} fill={colors[2]} opacity=".95" />
      {mood === "night" && Array.from({ length: 65 }, (_, i) =>
        <circle key={i} cx={noise(i + 500) * 960} cy={noise(i + 600) * 210}
          r={1 + noise(i + 700) * 1.2} fill="#fff0d9" opacity=".75" />)}
      {scene === "mountain" && <>
        {[0, 1, 2].map(layer => <path key={layer} d={mountain(layer)}
          fill={[colors[3], colors[4], "#303447"][layer]} opacity={.8 + layer * .08} />)}
        <path d="M0 540 Q250 375 510 389 Q690 389 960 460 L960 540Z" fill="#313b48" />
      </>}
      {scene === "city" && <>
        {[0, 1].map(layer => <g key={layer}>
          {Array.from({ length: 25 }, (_, i) => {
            const x = i * 40 - 10 + layer * 12;
            const h = 45 + noise(i + layer * 81) * (layer ? 140 : 190);
            const y = 365 - h + layer * 20;
            return <g key={i}>
              <rect x={x} y={y} width={29 + noise(i + 4) * 12} height={h} fill={layer ? "#292940" : colors[4]} />
              {Array.from({ length: Math.floor(h / 16) }, (_, j) =>
                <rect key={j} x={x + 6} y={y + 8 + j * 14} width="15" height="3"
                  fill={i % 3 ? colors[2] : "#77dce0"} opacity={.25 + noise(i + j) * .6} />)}
            </g>;
          })}
        </g>)}
      </>}
      {scene === "abstract" && <>
        {Array.from({ length: 14 }, (_, i) =>
          <ellipse key={i} cx={160 + noise(i + 20) * 650} cy={110 + noise(i + 40) * 340}
            rx={25 + noise(i + 60) * 115} ry={18 + noise(i + 80) * 78}
            transform={"rotate(" + (noise(i + 100) * 90 - 45) + " 480 270)"}
            fill={colors[i % 3 + 1]} opacity=".38" />)}
      </>}
      {scene !== "abstract" && <>
        <path d="M0 450 Q330 361 580 390 Q760 408 960 436 L960 540 L0 540Z" fill={fill("road")} />
        <path d="M0 506 Q350 385 620 403 Q800 422 960 452" fill="none" stroke="#f5d9aa" strokeWidth="3" opacity=".75" />
        <path d="M120 540 Q430 418 680 422 Q820 435 960 477" fill="none" stroke="#edc88d" strokeWidth="3" strokeDasharray="20 17" opacity=".7" />
      </>}
      {car && <g transform={scene === "abstract" ? "translate(250 270)" : "translate(302 306)"}>
        <ellipse cx="185" cy="132" rx="195" ry="18" fill="#14182a" opacity=".6" />
        <path d="M5 101 Q19 78 70 70 L115 31 Q148 11 210 25 L263 64 Q320 66 356 88 L369 108 Q350 122 319 121 L42 121 Q10 117 5 101Z" fill={fill("car")} />
        <path d="M82 68 L123 36 Q157 23 199 32 L244 64Z" fill={fill("glass")} stroke="#ed6961" strokeWidth="3" />
        <path d="M173 31 L188 64 M75 74 Q156 82 256 69 L288 84" fill="none" stroke="#9c2632" strokeWidth="3" />
        <path d="M25 91 Q106 76 194 79 Q266 73 326 86" fill="none" stroke="#ffafa0" strokeWidth="3" opacity=".8" />
        <path d="M327 91 L357 94 L345 101 L326 99Z" fill="#ffe9ad" />
        {[67, 293].map(x => <g key={x}>
          <circle cx={x} cy="112" r="23" fill="#171a29" />
          <circle cx={x} cy="112" r="14" fill="#778397" />
          <circle cx={x} cy="112" r="7" fill="#333b50" />
          {[0, 60, 120].map(a => <path key={a} d={"M" + (x - 11) + " 112 h22"} stroke="#bac2ca" strokeWidth="2" transform={"rotate(" + a + " " + x + " 112)"} />)}
        </g>)}
      </g>}
    </svg>
  );
}

