import React, { useId } from "react";

// Original scenery for the learner's passport, drawn as a series of cut-paper planes.
export function Harbor() {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 390 218"
      className="hf-harbor"
      preserveAspectRatio="xMaxYMax slice"
    >
      <defs>
        <linearGradient id={id + "sky"} x2=".85" y2=".5">
          <stop stopColor="#fff6e9" />
          <stop offset="1" stopColor="#ffdeba" />
        </linearGradient>
        <linearGradient id={id + "fog"}>
          <stop stopColor="#fff6e9" />
          <stop offset=".5" stopColor="#fff6e9" stopOpacity=".75" />
          <stop offset="1" stopColor="#fff6e9" stopOpacity="0" />
        </linearGradient>
        <g id={id + "roof"}>
          <rect x="-24" y="0" width="48" height="24" fill="#bc473d" />
          <path
            fill="#ff9762"
            d="M-19 2h9v17h-9zm14 0h10v17H-5zm15 0h9v17h-9z"
          />
          <path fill="#763c47" d="M-39 1Q-16 0 0-19Q16 0 39 1L30 7H-30Z" />
          <path fill="#dd5341" d="M-40 -2Q-18 0 0-21Q18 0 40-2L34 2H-34Z" />
          <path stroke="#ffac70" strokeWidth="2" d="M-31 5H31" />
        </g>
        <g id={id + "flower"} fill="#ff947b">
          <circle r="6" cx="-6" />
          <circle r="6" cy="-6" />
          <circle r="6" cx="6" />
          <circle r="6" cy="6" />
          <circle r="3" fill="#fff1bc" />
        </g>
      </defs>
      <rect width="390" height="218" fill={"url(#" + id + "sky)"} />
      <circle cx="293" cy="79" r="52" fill="#ffaf7e" />
      <circle
        cx="293"
        cy="79"
        r="58"
        fill="none"
        stroke="#fff2cf"
        strokeWidth="1.25"
      />
      <g fill="none" stroke="#fff8ea" strokeLinecap="round" strokeWidth="4">
        <path d="M190 51h62m-34 8h55m34 32h57m-42-7h18M360 53h50M131 92h64" />
      </g>
      <g fill="none" stroke="#8b4d48" strokeLinecap="round" strokeWidth="1.6">
        <path d="M247 29q5-1 8 4q2-6 7-7M268 42q3-1 6 3q2-6 5-6M232 38q3-1 5 3q2-4 5-5" />
      </g>
      <path
        fill="#ffbe8c"
        d="M0 158Q55 122 110 127T212 102Q233 87 260 110T313 97Q340 58 390 50V218H0Z"
      />
      <path
        fill="#f8a07c"
        d="M0 167Q109 116 167 147Q197 151 238 122T336 110Q364 108 390 76V218H0Z"
      />
      <g transform="translate(356 62) scale(.80)">
        <path d="M0-18v-17" stroke="#753f39" strokeWidth="2" />
        <circle cy="-31" r="2.6" fill="#904139" />
        <use href={"#" + id + "roof"} transform="scale(.63)" />
        <use href={"#" + id + "roof"} transform="translate(0 21) scale(.8)" />
        <use href={"#" + id + "roof"} transform="translate(0 44)" />
        <use href={"#" + id + "roof"} transform="translate(0 71) scale(1.2)" />
      </g>
      <path
        fill="#cf6253"
        d="M115 164q30-34 65-10q50 12 77-13q24-25 40-10q11-16 30 0q15-14 26-2q20-8 37-20v69H98"
      />
      <path
        fill="#944455"
        d="M236 165q39-33 69-11q10-23 38-11q20-17 47-10v29z"
      />
      <path fill="#ffd3a9" d="M0 162h390v56H0z" />
      <path
        d="M201 174h72m-58 9h24m70-12h62m-24 10h60m-182 21h91m-61 9h26"
        stroke="#fff5dc"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M193 184Q236 146 287 172"
        stroke="#a94438"
        strokeWidth="8"
        fill="none"
      />
      <path
        d="M193 174Q236 136 287 162m-86 6v11m13-20v11m16-16v11m17-12v11m20-9v11"
        stroke="#c34837"
        strokeWidth="2"
        fill="none"
      />
      <path fill="#e9765d" d="M0 174q78 4 124 29q30 13 138 15H0z" />
      <rect width="260" height="218" fill={"url(#" + id + "fog)"} />
      <path
        d="M400 153Q354 174 335 211l-7 10h70m-15-40q-35 0-64 24"
        fill="#a74447"
        stroke="#8c3740"
        strokeWidth="4"
      />
      <g>
        <use href={"#" + id + "flower"} x="340" y="205" />
        <use href={"#" + id + "flower"} x="355" y="191" />
        <use href={"#" + id + "flower"} x="372" y="171" />
        <use href={"#" + id + "flower"} x="370" y="211" />
        <use href={"#" + id + "flower"} x="391" y="158" />
      </g>
      <path
        d="M403-5Q373 22 319 8M365 12Q364 30 350 39"
        stroke="#8d4241"
        strokeWidth="4"
        fill="none"
      />
      <g>
        <use
          href={"#" + id + "flower"}
          transform="translate(348 11) scale(.8)"
        />
        <use href={"#" + id + "flower"} x="372" y="8" />
        <use
          href={"#" + id + "flower"}
          transform="translate(353 34) scale(.65)"
        />
        <use href={"#" + id + "flower"} x="328" y="5" />
        <use href={"#" + id + "flower"} x="390" y="21" />
      </g>
    </svg>
  );
}
const palettes = [
  ["#ffecde", "#fe7459", "#a0362e", "#ffbc47"],
  ["#d8f4ed", "#27ada0", "#147975", "#ffc252"],
  ["#e4edff", "#5c91ed", "#385187", "#ff9e63"],
  ["#fff0cf", "#f2ab34", "#ab570f", "#f46a52"],
  ["#eee8ff", "#9580ef", "#5743ae", "#ff9973"],
  ["#ffe7ec", "#ec7187", "#ae435f", "#ffc556"],
];
export function TileArt({ index }: { index: number }) {
  const [bg, a, d, f] = palettes[index % 6];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 88"
      className="tile-art"
      style={{ background: bg }}
    >
      <ellipse cx="45" cy="72" rx="26" ry="4" fill={d} opacity=".13" />
      <g strokeLinecap="round" strokeLinejoin="round">
        {
          [
            <g key="0" transform="rotate(-8 44 40)">
              <path d="M44 8v68" stroke={d} strokeWidth="3" />
              <rect x="32" y="14" width="24" height="52" rx="5" fill={d} />
              <ellipse cx="44" cy="40" rx="27" ry="21.5" fill={a} />
              <ellipse
                cx="44"
                cy="40"
                rx="16"
                ry="21.5"
                fill="none"
                stroke={d}
                strokeWidth="1.5"
                opacity=".45"
              />
              <ellipse
                cx="44"
                cy="40"
                rx="6"
                ry="21.5"
                fill="none"
                stroke={d}
                strokeWidth="1.5"
                opacity=".45"
              />
              <path
                d="M33 19h22M33 61h22M44 68v10"
                stroke={f}
                strokeWidth="4"
              />
              <path
                d="M23 39q1-6 7-11"
                stroke="white"
                strokeWidth="3"
                fill="none"
              />
            </g>,
            <g key="1">
              <path d="m52 44 17-30m-9 32 19-27" stroke={d} strokeWidth="3" />
              <ellipse cx="43" cy="45" rx="30" ry="10" fill="#fff" />
              <ellipse cx="43" cy="45" rx="27" ry="7" fill={f} />
              <circle cx="32" cy="42" r="7" fill="white" />
              <circle cx="32" cy="42" r="4" fill="#ff963e" />
              <path d="M13 45Q18 71 43 71T73 45Q46 62 13 45" fill={a} />
              <path
                d="M20 56q24 14 46 0"
                fill="none"
                stroke={d}
                strokeWidth="3"
              />
              <path
                d="M29 29q-6-4 0-10m12 10q-6-6 0-14"
                stroke={a}
                strokeWidth="3"
                fill="none"
              />
            </g>,
            <g key="2">
              <path d="M32 63 19 76m37-13 13 13" stroke={d} strokeWidth="4" />
              <rect x="20" y="15" width="48" height="51" rx="14" fill={a} />
              <rect x="25" y="25" width="38" height="21" rx="6" fill="#fff" />
              <path d="M44 25v19m-14 35h28" stroke={a} strokeWidth="3" />
              <path d="M36 20h16" stroke={d} strokeWidth="3" />
              <circle cx="31" cy="55" r="4" fill={f} />
              <circle cx="57" cy="55" r="4" fill={f} />
            </g>,
            <g key="3">
              <path d="M18 29h44l-4 41H12z" fill={a} />
              <path
                d="M29 34v-9a10 10 0 0120 0v9"
                fill="none"
                stroke={d}
                strokeWidth="4"
              />
              <path d="M46 41h26l5 31H42Z" fill={f} />
              <path
                d="M51 46q4 16 15 0"
                stroke="#fff"
                strokeWidth="3"
                fill="none"
              />
              <path
                d="m30 44 3 7 7 1-6 4 2 7-6-5-6 5 2-7-6-4 7-1z"
                fill="#ffecb4"
              />
            </g>,
            <g key="4">
              <rect x="14" y="20" width="55" height="49" rx="10" fill={a} />
              <rect x="14" y="31" width="55" height="36" rx="8" fill="white" />
              <path
                d="M28 15v10m27-10v10M24 43h3m9 0h3M24 55h3m9 0h3"
                stroke={d}
                strokeWidth="4"
              />
              <circle cx="60" cy="57" r="17" fill={f} />
              <path
                d="M60 48v10l8 3"
                fill="none"
                stroke="white"
                strokeWidth="3"
              />
            </g>,
            <g key="5">
              <path
                d="M15 30h32a10 10 0 0110 10v13a10 10 0 01-10 10H31l-10 9v-9H15a9 9 0 01-9-9V40q0-10 9-10"
                fill={d}
              />
              <path
                d="M37 17h32q11 0 11 11v17q0 11-11 11v10L57 56H37q-11 0-11-11V28q0-11 11-11"
                fill={a}
              />
              <path d="M40 36h1m11 0h1m11 0h1" stroke="white" strokeWidth="6" />
            </g>,
          ][index % 6]
        }
      </g>
    </svg>
  );
}
