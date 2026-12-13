import { useId } from "react";

export const stickers = [
  {
    label: "React UI", project: "kind", width: 40, tilt: -7, angle: 0, start: 79,
    view: "0 0 190 162",
    path: "M40 6H150V23H170V42H185V88H168V106H154V121H170V156H20V121H36V106H22V88H5V42H20V23H40Z",
  },
  {
    label: "Next.js apps", project: "aevi", width: 49, tilt: -1, angle: -4, start: 82,
    view: "0 0 224 122",
    path: "M18 6H205V31H218V80H202V94H156V109H70V99L18 116V90H6V31H18Z",
  },
  {
    label: "TypeScript", project: "portfolio", width: 46, tilt: -3, angle: 4, start: 81,
    view: "0 0 224 126",
    path: "M6 6H61V22H80V6H218V59H206V76H218V97H198V119H6V79H19V62H6Z",
  },
  {
    label: "Supabase", project: "aevi", width: 49, tilt: 1, angle: -8, start: 83,
    view: "0 0 224 103",
    path: "M6 6H150V21H168V6H201V21H218V80H196V97H169V81H151V97H6Z",
  },
  {
    label: "GSAP motion", project: "vyoma", width: 49, tilt: -1, angle: 5, start: 81,
    view: "0 0 224 126",
    path: "M6 6H165V21H183V40H198V68H218V102H186V120H141V102H6Z",
  },
  {
    label: "Storefronts", project: "kind", width: 41, tilt: -4, angle: 0, start: 80,
    view: "0 0 198 152",
    path: "M6 109V51H23V34H39V19H60V6H138V19H159V34H175V51H192V145H113V129H96V104H110V87H123V69H90V87H74V127H56V145H22V129H6Z",
  },
] as const;

function Print({ index, id }: { index: number; id: string }) {
  const foil = "url(#" + id + "foil)";
  switch (index) {
    case 0:
      return <>
        <path d="M38 85Q95 -25 152 85" id={id + "arch"} fill="none" />
        <text fontSize="20"><textPath href={"#" + id + "arch"} startOffset="50%">REACT</textPath></text>
        <g transform="translate(95 84)" stroke={foil} strokeWidth="5" fill="none">
          {[0, 60, 120].map(a => <ellipse key={a} rx="44" ry="15" transform={"rotate(" + a + ")"} />)}
          <circle r="7" fill="#171717" stroke="none" />
        </g>
        <text x="95" y="145" fontSize="17">UI DEV</text>
      </>;
    case 1:
      return <>
        <text x="113" y="45" fontSize="24">NEXT.JS</text>
        <text x="138" y="82" fontSize="24">APPS</text>
        <g transform="translate(54 68) rotate(-13)">
          <circle r="27" fill={foil} /><path d="M-10 11V-12L12 15M10 -11V3" stroke="white" strokeWidth="4" fill="none" />
        </g>
      </>;
    case 2:
      return <>
        <text x="143" y="51" fontSize="24">TYPE</text>
        <text x="84" y="100" fontSize="24">SCRIPT</text>
        <g transform="translate(43 42) rotate(-16)"><rect x="-22" y="-22" width="44" height="44" rx="6" fill={foil} /><text fontSize="14" y="12" fill="white">TS</text></g>
        <path d="M140 78h24v-12l27 20-27 21V95h-24Z" fill={foil} />
      </>;
    case 3:
      return <>
        <text x="79" y="46" fontSize="25">SUPA</text>
        <text x="79" y="84" fontSize="25">BASE</text>
        <path d="M181 14L136 59H163L160 91L207 43H178Z" fill={foil} stroke="#333" strokeWidth="1.3" />
      </>;
    case 4:
      return <>
        <text x="77" y="45" fontSize="26">GSAP</text>
        <text x="76" y="88" fontSize="22">MOTION</text>
        <g transform="translate(169 77) rotate(-24)" fill="none" stroke={foil} strokeWidth="8">
          <path d="M-18 -24L-1 0 -18 24M2 -24L19 0 2 24" />
        </g>
      </>;
    default:
      return <>
        <path d="M48 121Q33 25 101 34Q159 35 158 96" fill="none" id={id + "arch"} />
        <text fontSize="18" letterSpacing="1"><textPath href={"#" + id + "arch"} startOffset="50%">STOREFRONTS</textPath></text>
        <g transform="translate(151 110) rotate(9)">
          <path d="M-20 -9H20L25 22H-25Z" fill={foil} />
          <path d="M-11 -5V-13A11 11 0 0 1 11 -13V-5" fill="none" stroke="#222" strokeWidth="4" />
        </g>
      </>;
  }
}

function DropLabel({ index }: { index: number }) {
  switch (index) {
    case 0:
      return <text fontSize="21"><tspan x="95" y="59">DROP</tspan><tspan x="95" y="92">IT</tspan><tspan x="95" y="125">HERE</tspan></text>;
    case 1:
      return <text x="112" y="65" fontSize="16">DROP IT HERE</text>;
    case 2:
      return <text fontSize="23"><tspan x="149" y="45">DROP IT</tspan><tspan x="60" y="108">HERE</tspan></text>;
    case 5:
      return <>
        <text fontSize="21" transform="translate(53 83) rotate(-76)">DROP</text>
        <text fontSize="21" x="99" y="46">IT</text>
        <text fontSize="18" x="152" y="114">HERE</text>
      </>;
    default:
      return <text textAnchor="start" fontSize="23"><tspan x="17" y="43">DROP IT</tspan><tspan x="17" y="81">HERE</tspan></text>;
  }
}

export default function SkillSticker({ index, target = false }: { index: number; target?: boolean }) {
  const id = useId().replace(/:/g, "");
  const { path, view } = stickers[index];
  return (
    <svg className="skill-art" viewBox={view} aria-hidden="true" textAnchor="middle" strokeLinejoin="round">
      {target ? <>
        <defs>
          <pattern id={id + "dots"} width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r=".55" fill="currentColor" opacity=".35" />
          </pattern>
        </defs>
        <path d={path} fill={"url(#" + id + "dots)"} stroke="currentColor" strokeWidth=".85" />
        <g fill="currentColor"><DropLabel index={index} /></g>
      </> : <>
        <defs>
          <linearGradient id={id + "foil"} x1="0" x2=".8" y1="0" y2="1">
            {["#080810","#505560","#08bbb8","#c7fcde","#244b69","#101013"].map((color, i) =>
              <stop key={color} offset={i / 5} stopColor={color} />)}
          </linearGradient>
          <linearGradient id={id + "fold"} x1="0" x2="1" y1="0" y2=".23">
            {["#bbb1","#1111","#fff8","#4443","#fff0","#fff0","#2222","#fff8","#ccc1"].map((color, i) =>
              <stop key={i} offset={[0,.21,.26,.32,.39,.64,.69,.73,1][i]} stopColor={color} />)}
          </linearGradient>
          <linearGradient id={id + "crease"} x1="0" x2=".28" y1="0" y2="1">
            <stop offset=".26" stopColor="#fff" stopOpacity="0" />
            <stop offset=".39" stopColor="#242118" stopOpacity=".13" />
            <stop offset=".44" stopColor="#fff" stopOpacity=".45" />
            <stop offset=".5" stopColor="#fff" stopOpacity="0" />
            <stop offset=".72" stopColor="#111" stopOpacity=".06" />
            <stop offset=".8" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={path} fill="#f8f8f7" stroke="#f8f8f7" strokeWidth="9" />
        <path d={path} fill="none" stroke="#888" strokeWidth="0.7" />
        <g fill="#19191b"><Print id={id} index={index} /></g>
        <path d={path} fill={"url(#" + id + "fold)"} opacity=".7" />
        <path d={path} fill={"url(#" + id + "crease)"} opacity=".68" />
      </>}
    </svg>
  );
}
