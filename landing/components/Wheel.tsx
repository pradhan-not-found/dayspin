'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * The Dayspin wheel in SVG, matching the app: black lacquer rim, silver trim,
 * chrome studs, a monochrome print face, a domed hub and a pearl pointer.
 * Each spin lands on a chosen segment, like the app's scored pick.
 */
const SEGMENTS: [label: string, bg: string, fg: string, bold: boolean][] = [
  ['Study', '#121214', '#F5F5F5', false],
  ['SHIP IT', '#F4F4F2', '#121214', true],
  ['Gym', '#3A3A3E', '#F5F5F5', false],
  ['SIDE PROJECT', '#D8D8DA', '#121214', true],
  ['Life admin', '#232326', '#F5F5F5', false],
  ['READ', '#E9E9E7', '#121214', true],
];

const C = 500;
const R = 416;
const N = SEGMENTS.length;
const SEG = 360 / N;
const rad = Math.PI / 180;
const pt = (a: number, r: number) => [C + r * Math.sin(a * rad), C - r * Math.cos(a * rad)] as const;
const f = (n: number) => n.toFixed(2);

export function Wheel({ autoSpin = true, label = 'SPIN' }: { autoSpin?: boolean; label?: string }) {
  const [rot, setRot] = useState(0);
  const spinning = useRef(false);

  const spin = useCallback(() => {
    if (spinning.current) return;
    spinning.current = true;
    setRot((cur) => {
      const target = Math.floor(Math.random() * N);
      const mod = (a: number) => ((a % 360) + 360) % 360;
      return cur + 360 * 5 + mod(-target * SEG + (Math.random() - 0.5) * SEG * 0.5 - cur);
    });
    setTimeout(() => (spinning.current = false), 3300);
  }, []);

  useEffect(() => {
    if (!autoSpin || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(spin, 900);
    return () => clearTimeout(t);
  }, [autoSpin, spin]);

  return (
    <button className="wheel" onClick={spin} aria-label="Spin the wheel">
      <svg viewBox="-10 -80 1020 1090" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="w-rim" x1=".3" y1="0" x2=".7" y2="1">
            <stop offset="0" stopColor="#4A4A4F" />
            <stop offset=".18" stopColor="#1C1C1F" />
            <stop offset=".55" stopColor="#0B0B0C" />
            <stop offset=".85" stopColor="#151517" />
            <stop offset="1" stopColor="#2C2C30" />
          </linearGradient>
          <linearGradient id="w-spec" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset=".35" stopColor="#fff" stopOpacity=".06" />
            <stop offset=".75" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity=".14" />
          </linearGradient>
          <linearGradient id="w-silver" x1=".2" y1="0" x2=".8" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".3" stopColor="#BDBDC2" />
            <stop offset=".6" stopColor="#6A6A70" />
            <stop offset=".85" stopColor="#E4E4E8" />
            <stop offset="1" stopColor="#8C8C92" />
          </linearGradient>
          <radialGradient id="w-stud" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".18" stopColor="#F1F1F3" />
            <stop offset=".45" stopColor="#A8A8AE" />
            <stop offset=".8" stopColor="#5A5A60" />
            <stop offset="1" stopColor="#25252A" />
          </radialGradient>
          <radialGradient id="w-edge" cx="500" cy="500" r={R} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopOpacity="0" />
            <stop offset=".72" stopOpacity=".03" />
            <stop offset=".93" stopOpacity=".16" />
            <stop offset="1" stopOpacity=".42" />
          </radialGradient>
          <radialGradient id="w-sheen" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#fff" stopOpacity=".28" />
            <stop offset=".6" stopColor="#fff" stopOpacity=".07" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="w-cap" cx=".5" cy=".32" r=".75">
            <stop offset="0" stopColor="#3A3A3E" />
            <stop offset=".55" stopColor="#141416" />
            <stop offset="1" stopColor="#050506" />
          </radialGradient>
          <linearGradient id="w-pearl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#D6D6D8" />
            <stop offset=".22" stopColor="#fff" />
            <stop offset=".55" stopColor="#F0F0F1" />
            <stop offset="1" stopColor="#A6A6AA" />
          </linearGradient>
          <radialGradient id="w-ball" cx=".38" cy=".32" r=".7">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".3" stopColor="#D5D5D9" />
            <stop offset=".7" stopColor="#6E6E74" />
            <stop offset="1" stopColor="#2A2A2E" />
          </radialGradient>
          <clipPath id="w-face">
            <circle cx={C} cy={C} r={R} />
          </clipPath>
        </defs>

        {/* Body */}
        <circle cx={C} cy={C} r={494} fill="url(#w-rim)" />
        <circle cx={C} cy={C} r={488} fill="none" stroke="url(#w-spec)" strokeWidth={5} />
        <circle cx={C} cy={C} r={458} fill="none" stroke="#060607" strokeWidth={40} />
        <circle cx={C} cy={C} r={436} fill="none" stroke="url(#w-spec)" strokeOpacity={0.5} strokeWidth={2} />
        <circle cx={C} cy={C} r={427} fill="none" stroke="url(#w-silver)" strokeWidth={6} />
        <circle cx={C} cy={C} r={424} fill="#050505" />

        {/* Rotor */}
        <g className="rotor" style={{ transform: `rotate(${rot}deg)` }}>
          {SEGMENTS.map(([labelText, bg, fg, bold], i) => {
            const [x0, y0] = pt(i * SEG - SEG / 2, R);
            const [x1, y1] = pt(i * SEG + SEG / 2, R);
            const words = labelText.split(' ');
            const lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : [labelText];
            const fs = bold ? 46 : 54;
            return (
              <g key={labelText}>
                <path d={`M${C} ${C}L${f(x0)} ${f(y0)}A${R} ${R} 0 0 1 ${f(x1)} ${f(y1)}Z`} fill={bg} />
                <g transform={`rotate(${i * SEG - 90} ${C} ${C})`}>
                  {lines.map((l, j) => (
                    <text
                      key={j}
                      x={C + 320}
                      y={C + (j - (lines.length - 1) / 2) * fs * 0.95 + fs * 0.34}
                      fill={fg}
                      textAnchor="end"
                      fontWeight={bold ? 700 : 600}
                      fontStyle={bold ? 'normal' : 'italic'}
                      fontSize={fs}
                      letterSpacing={bold ? 0.5 : -1}
                    >
                      {l}
                    </text>
                  ))}
                  <circle cx={C + 364} cy={C} r={8} fill={fg} opacity={0.9} />
                </g>
              </g>
            );
          })}
          {SEGMENTS.map((_, i) => {
            const [x0, y0] = pt(i * SEG + SEG / 2, 104);
            const [x1, y1] = pt(i * SEG + SEG / 2, R);
            const d = `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`;
            return (
              <g key={i}>
                <path d={d} stroke="#000" strokeOpacity={0.28} strokeWidth={4} />
                <path d={d} stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} />
              </g>
            );
          })}
          {Array.from({ length: 12 }, (_, j) => {
            const [x, y] = pt(j * 30 + SEG / 2, 458);
            return (
              <g key={j}>
                <circle cx={f(x)} cy={f(y)} r={22} fill="#000" opacity={0.35} />
                <circle cx={f(x)} cy={f(y)} r={14} fill="url(#w-stud)" />
              </g>
            );
          })}
        </g>

        {/* Static light */}
        <circle cx={C} cy={C} r={R} fill="url(#w-edge)" />
        <ellipse cx={380} cy={250} rx={380} ry={210} fill="url(#w-sheen)" transform="rotate(-24 380 250)" clipPath="url(#w-face)" />

        {/* Hub */}
        <circle cx={C} cy={C + 5} r={132} fill="#000" opacity={0.3} />
        <circle cx={C} cy={C} r={120} fill="url(#w-silver)" />
        <circle cx={C} cy={C} r={109} fill="#0A0A0B" />
        <circle cx={C} cy={C} r={106} fill="url(#w-cap)" />
        <circle cx={C} cy={C} r={90} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={1.5} />
        <ellipse cx={C} cy={C - 54} rx={70} ry={36} fill="#fff" opacity={0.14} />
        <text x={C} y={C + 15} textAnchor="middle" fontWeight={700} fontSize={42} fill="#F5F5F5" letterSpacing={1.2}>
          {label}
        </text>

        {/* Pointer */}
        <g transform="translate(445 -64) scale(1.57)">
          <path d="M35 108C24 84 6 62 6 35A29 29 0 1 1 64 35C64 62 46 84 35 108Z" fill="#000" opacity={0.25} transform="translate(3 5)" />
          <path d="M35 108C24 84 6 62 6 35A29 29 0 1 1 64 35C64 62 46 84 35 108Z" fill="url(#w-pearl)" stroke="#8A8A8F" strokeWidth={0.9} />
          <path d="M14 30C14 52 22 70 31 92" stroke="#fff" strokeOpacity={0.85} strokeWidth={2.2} strokeLinecap="round" fill="none" />
          <circle cx={35} cy={35} r={14.5} fill="#3A3A3F" />
          <circle cx={35} cy={35} r={13.5} fill="none" stroke="#E6E6EA" strokeWidth={1.4} />
          <circle cx={35} cy={35} r={11} fill="url(#w-ball)" />
          <circle cx={31.5} cy={31} r={2.6} fill="#fff" opacity={0.9} />
        </g>
      </svg>
    </button>
  );
}
