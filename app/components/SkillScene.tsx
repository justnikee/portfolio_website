/** Monochrome motion studies behind the six completed stickers. */
export default function SkillScene({ index }: { index: number }) {
  return (
    <svg className="skill-scene" viewBox="0 0 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      {index === 0 && <g className="component-flow">
        {Array.from({ length: 15 }, (_, i) => (
          <g key={i} transform={`translate(${i % 3 * 168 - 48} ${Math.floor(i / 3) * 174 - 174})`}>
            <rect width="154" height="160" rx="22" strokeWidth="2" />
            <rect x="4" y="4" width="146" height="152" rx="18" strokeWidth=".6" />
            <rect x="78" y="119" width="64" height="26" rx="13" fill="#111" />
            <text x="110" y="135" stroke="none" textAnchor="middle" fill="white" fontSize="9">{["Save", "Add", "Open"][i % 3]} →</text>
          </g>
        ))}
      </g>}
      {index === 1 && <g className="phone-flow">
        {[-1,0,1,2].map(i => (
          <g key={i} transform={`translate(${126 + i * 185} 48)`}>
            <rect width="148" height="304" rx="25" strokeWidth="5" />
            <rect x="52" y="10" width="44" height="7" rx="4" fill="currentColor" />
            <rect x="10" y="28" width="128" height="94" rx="12" />
            <rect x="10" y="131" width="70" height="161" rx="10" />
            <rect x="89" y="131" width="49" height="76" rx="10" />
            <rect x="89" y="216" width="49" height="76" rx="10" />
          </g>
        ))}
      </g>}
      {index === 2 && <g>
        <rect x="25" y="24" width="350" height="256" rx="22" strokeWidth="4" />
        {[45,59,73].map(x => <circle key={x} cx={x} cy="44" r="4" fill="currentColor" />)}
        {Array.from({ length: 8 }, (_, i) => <path className="type-line" key={i} style={{ animationDelay: i * 0.14 + "s" }}
          d={`M${50 + (i % 3) * 24} ${72 + i * 25}h${145 + (i % 4) * 28}`} strokeWidth="8" strokeLinecap="round" />)}
        <rect x="25" y="305" width="350" height="49" rx="24" strokeWidth="4" />
        <text x="43" y="334" stroke="none" fill="#111" fontSize="13">tsc --noEmit</text>
        <rect x="300" y="315" width="62" height="28" rx="14" fill="#111" />
        <text x="331" y="333" textAnchor="middle" stroke="none" fill="white" fontSize="10">Run →</text>
      </g>}
      {index === 3 && <g className="database-flow" stroke="#303030" strokeWidth=".8">
        {[0,1,2].map(i => <g key={i} transform={`translate(200 ${118 + i * 78})`}>
          {Array.from({ length: 13 }, (_, j) => <ellipse key={j} cy={j * 5} rx="130" ry="53" />)}
          <ellipse rx="130" ry="53" fill="#ddd" />
          {Array.from({ length: 11 }, (_, j) => <ellipse key={j} rx={j * 11} ry={j * 4.5} />)}
        </g>)}
      </g>}
      {index === 4 && <g className="motion-orbits" stroke="#111" strokeWidth="2">
        {[0,35,70,105,140].map(a => <ellipse key={a} cx="200" cy="200" rx="174" ry="77" transform={`rotate(${a} 200 200)`} />)}
        <circle cx="357" cy="169" r="9" fill="#111" />
      </g>}
      {index === 5 && <g className="shop-flow" stroke="#666">
        <rect x="39" y="44" width="322" height="312" strokeDasharray="5 5" />
        <path d="M39 44H361M39 356H361M200 44V356M39 200H361" strokeDasharray="3 6" />
        <path d="M91 136H309L341 315H59ZM141 170V127A59 59 0 1 1 259 127V170" strokeWidth="2" />
        {[39,361].map(x => [44,356].map(y => <rect key={x+y} x={x-4} y={y-4} width="8" height="8" fill="#151515" />))}
      </g>}
    </svg>
  );
}
