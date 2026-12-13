import { useId } from "react";

export default function PlaySticker({ scattered }: { scattered: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 240 240" aria-hidden="true" className="play-disc">
      <defs>
        <radialGradient id={id + "paper"} cx=".34" cy=".24" r=".83">
          <stop stopColor="#cee65b" />
          <stop offset=".68" stopColor="#d6eb67" />
          <stop offset=".88" stopColor="#def079" />
          <stop offset="1" stopColor="#efff9b" />
        </radialGradient>
        <linearGradient id={id + "foil"} x1="0" y1="0" x2=".05" y2="1">
          {["#939893","#fafcf5","#bfc7c4","#666d68","#e6eae2","#fcfff5","#9da29c"].map((color, i) =>
            <stop key={color} offset={i / 6} stopColor={color} />)}
        </linearGradient>
        <filter id={id + "soft"} x="-20%" width="140%" y="-100%" height="300%">
          <feGaussianBlur stdDeviation="2.3" />
        </filter>
        <path id={id + "ring"} d="M 40,120 A 80,80 0 1,1 200,120 A 80,80 0 0,1 40,120" />
        <clipPath id={id + "circle"}><circle cx="120" cy="120" r="119" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}circle)`}>
        <circle cx="120" cy="120" r="119" fill={`url(#${id}paper)`} />
        <g filter={`url(#${id}soft)`} fill="none" strokeWidth="5">
          <path d="M4 200 Q85 164 136 153 M58 179 Q70 144 91 139 M75 223 Q123 184 248 147" stroke="#a7b555" opacity=".29" />
          <path d="M4 196 Q85 160 136 149 M58 175 Q70 140 91 135 M75 219 Q123 180 248 143" stroke="#f6ffb0" opacity=".49" />
        </g>
        <text fontSize="20" letterSpacing="1" fill="#121212">
          <textPath href={`#${id}ring`} startOffset={scattered ? "0%" : "7%"}>{scattered ? "Back in formation ...." : "Let’s play with type ...."}</textPath>
        </text>
        <text x="120" y="115" textAnchor="middle" fontSize="18" fill="#121212">
          {scattered ? "Reset" : "Click"}<tspan x="120" dy="24">me</tspan>
        </text>
        <g transform="rotate(13 120 120)">
          <g className="disc-fold">
            <path d="M32 201 Q120 124 208 201Z" fill="#788137" opacity=".45" filter={`url(#${id}soft)`} />
            <path d="M32 201 Q120 126 208 201Z" fill={`url(#${id}foil)`} />
          </g>
        </g>
      </g>
    </svg>
  );
}
