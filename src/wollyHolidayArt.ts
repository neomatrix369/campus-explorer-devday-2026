// Side-on, shaded holiday illustrations. Each visitor shares the same lighting.
let serial = 0;
function defs(id: string): string {
  const gradients = [
    ["red","#ff7864","#9b1731"], ["fur","#fffbea","#bdbad2"],
    ["gold","#fff1a1","#a96520"], ["skin","#ffd1a1","#c57956"],
    ["deer","#dca264","#774329"], ["green","#74c491","#175b48"],
  ];
  return `<defs>${gradients.map(([n,a,b]) => `<linearGradient id="${id}-${n}" x2=".75" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join("")}</defs>`;
}
const fill = (id: string, n: string) => `url(#${id}-${n})`;
function santa(id: string): string {
  const f = (n: string) => fill(id,n);
  return `<g stroke="#633b39" stroke-width="1.2" stroke-linejoin="round">
    <path fill="#53323a" d="M18 70q-1 6-5 9l2 3h20l3-5-6-9zm19 0-1 10 4 3h17l2-4-12-5z"/>
    <path fill="${f("red")}" d="M20 38q15-8 28 0 8 11 8 32-18 9-39 0-3-16 3-32z"/>
    <path fill="${f("fur")}" d="M16 66q19 8 40 0l1 7q-23 8-42 0z"/>
    <path fill="#583a36" d="M17 57q19 5 37-1l2 6q-23 7-40 1z"/>
    <rect x="36" y="58" width="8" height="7" rx="1" fill="${f("gold")}"/>
    <path fill="${f("red")}" d="M43 40q8-2 13 5l10 9-5 6-13-7-8-7z"/>
    <path fill="${f("fur")}" d="m59 50 7 4-4 7-7-4z"/>
    <path fill="#a72b39" d="M65 54q8-2 9 3t-7 5l-5-3z"/>
    <path fill="${f("skin")}" d="M23 16q16-8 24 5l3 8 6 4-6 3q-2 13-15 14-16-3-18-17z"/>
    <path fill="${f("fur")}" d="M20 26q-7 6-3 15l5-2q-1 10 6 13l3-4q3 11 12 14 8-8 8-20l-3-8q-6 5-10 1-9 3-18-9z"/>
    <path fill="#fff9e9" d="M37 34q6-5 13 1l-2 4q-5-3-11 0z"/>
    <path fill="none" stroke="#a59eaf" d="M25 38q0 8 6 11m5-9q-1 11 6 17m3-16q2 6 0 10"/>
    <path fill="${f("red")}" d="M16 21q2-13 16-18 12-4 20 8l5 4-8 3-9-7q-2 8-4 13z"/>
    <path fill="${f("fur")}" d="M16 19q12-5 25-1l-1 7q-13-3-24 3z"/>
    <circle cx="55" cy="16" r="4.5" fill="${f("fur")}"/>
    <ellipse cx="44" cy="28" rx="1.7" ry="2.3" fill="#382734" stroke="none"/>
    <path d="m40 24 5-1" stroke="#eee3d7" stroke-width="2"/>
    <ellipse cx="39" cy="32" rx="4" ry="2.5" fill="#ef8c7f" stroke="none"/>
  </g>`;
}
function elf(id: string): string {
  const f = (n: string) => fill(id,n);
  return `<g stroke="#35453d" stroke-width="1.1" stroke-linejoin="round">
    <path fill="#d3a75c" d="M22 63l-2 13-8 3 2 3h14l5-18zm17 0 3 14 11 2-2 4H38l-7-18z"/>
    <path fill="${f("green")}" d="M19 35q13-6 24 0l8 32q-17 7-35 0z"/>
    <path fill="${f("gold")}" d="M17 57q17 5 32-1l2 5q-18 7-35 1z"/>
    <path fill="${f("green")}" d="M41 38q9 1 12 12l7 6-4 5-12-9-5-9z"/>
    <circle cx="59" cy="58" r="4" fill="${f("skin")}"/>
    <path fill="${f("skin")}" d="M19 15q15-9 24 3l3 9 7 4-8 3q-3 10-14 11-15-3-17-18l-9-7 12 2z"/>
    <path fill="#9d6633" d="M15 20q-3-13 10-15 14-4 20 11l-7-3-4 7-9-3-4 9z"/>
    <path fill="${f("green")}" d="M12 16Q14 4 28 2q13-3 21 3-10 0-15 11z"/>
    <path fill="${f("gold")}" d="M12 14q15-5 25-1l-1 5q-14-2-24 2z"/>
    <circle cx="40" cy="24" r="1.8" fill="#2d2632" stroke="none"/>
    <path d="M38 34q3 3 7 0" fill="none" stroke="#a35c4a"/>
  </g>`;
}
function deer(id: string): string {
  const f = (n: string) => fill(id,n);
  return `<g stroke="#65412f" stroke-width="1.4" stroke-linejoin="round">
    <g class="deer-legs" fill="#9c633e">
      <path d="m27 51 1 17-9 12 5 3 13-13 2-18zm27 0 8 17-4 12 6 2 7-16-7-17z"/>
      <path fill="#53372c" d="m18 79 7 1-1 5-8-1zm39 1 8 1-1 4-9-1z"/>
    </g>
    <path fill="${f("deer")}" d="M13 38q12-12 36-8l17 2q4-10 9-16l13 1 4 10-8 9-10 16q-12 10-37 7-20 0-26-9l-6-9z"/>
    <path fill="#edc496" d="M18 47q12 9 38 6l12-8q-5 13-24 16-17 1-26-7z"/>
    <path fill="${f("deer")}" d="M73 18q-4-10 3-15l5 10 6 2 7-5 7 3-5 11 6 5q2 7-7 9l-15-4-8-5z"/>
    <path fill="#c18753" d="M76 18 66 14l3-6 9 7zm14-2 5-9 6 1-5 10z"/>
    <g fill="none" stroke="#e6b77b" stroke-width="3.1" stroke-linecap="round">
      <path d="M79 16 72 5 72 0m3 9-8-3m9 7 6-8m6 10 5-11 0-4m-1 9 7-5m-9 10 9-3"/>
    </g>
    <circle cx="91" cy="23" r="2" fill="#29222b" stroke="none"/>
    <ellipse cx="100" cy="30" rx="3" ry="2.5" fill="#bc393c" stroke="none"/>
    <path fill="${f("red")}" d="m68 32 9 5-3 8-11-6z"/>
    <circle cx="70" cy="43" r="3" fill="${f("gold")}"/>
    <g class="deer-legs other" fill="${f("deer")}">
      <path d="m23 51 7 16-6 13 5 3 10-16-5-16zm30 3 1 14-8 12 6 3 12-15-2-17z"/>
      <path fill="#55382b" d="m23 79 7 2-2 4-8-1zm22 1 8 1-2 5-9-2z"/>
    </g>
  </g>`;
}
function sleigh(id: string): string {
  const f = (n: string) => fill(id,n);
  return `<g stroke-linejoin="round">
    <path fill="#9b673e" stroke="#69412b" d="M8 42q-5-21 7-28l9 3 3-8 9 3-2 12q15 13 7 28z"/>
    <path fill="${f("gold")}" d="m18 20 17 1-1 4-16-1z"/>
    <g transform="translate(38 0) scale(.82) rotate(5 38 43)">${santa(id)}</g>
    <path fill="${f("red")}" stroke="#703329" stroke-width="2" d="M5 43q12 12 42 13 46 4 72-18 5-5 3-13 9 8 4 23-8 27-35 29H31Q10 70 5 43z"/>
    <path fill="none" stroke="${f("gold")}" stroke-width="3" d="M7 45q16 17 48 17 43 1 66-27M27 74q25 7 64 0"/>
    <path fill="none" stroke="#f1c46c" stroke-width="2.5" d="M31 74v9m59-9 6 9M10 85h95q18 0 22-15"/>
    <path fill="none" stroke="#edba69" stroke-width="1.6" d="M34 67q8-9 15 0t15 0 15-1 15-3"/>
  </g>`;
}
export function holidayArtwork(figures: string[], flyingSleigh: boolean): { html: string; width: number; height: number } {
  const id = "holiday-" + (++serial);
  const art = (f: string, i: number) => f === "santa" ? santa(id) : f === "elf" ? elf(id) : f === "deer" ? deer(id) : king(id,i);
  function king(id: string, i: number): string {
    const colors = ["#7754ad","#2476a1","#b33d4b"];
    return `<g stroke="#51403e" stroke-width="1.2">
      <path fill="#634033" d="M20 72l-3 10h16l3-8zm20 0 4 11h15l-2-5-11-5z"/>
      <path fill="${colors[i%3]}" d="M21 34q15-7 25 0l16 40q-25 10-49 0z"/>
      <path fill="${fill(id,"gold")}" d="M21 35l7 4-7 35-6-2zm9 35 28-2 2 5-31 3z"/>
      <path fill="${fill(id,"skin")}" d="M23 13q16-8 24 7l3 6 6 3-8 4q-4 11-15 12-13-5-14-19z"/>
      <path fill="#544037" d="M19 24q-4 14 10 24 16 1 21-16-7 6-14 2-9-1-12-11z"/>
      <path fill="${fill(id,"gold")}" d="m19 17-3-13 9 6 7-9 8 8 10-6-3 15z"/>
      <circle cx="44" cy="22" r="1.8" fill="#292433"/>
      <path fill="${colors[i%3]}" d="M42 37q8 0 12 12l9 6-5 6-15-10z"/>
      <rect x="56" y="49" width="14" height="13" rx="2" fill="${fill(id,"gold")}"/>
      <path stroke="#a94847" stroke-width="2" d="M63 49v13m-7-7h14"/>
    </g>`;
  }
  if (flyingSleigh) {
    const width = 130+figures.filter(f=>f==="deer").length*100+12;
    const deerCount = figures.filter(f=>f==="deer").length;
    const team = Array.from({length:deerCount},(_,i) => `<g transform="translate(${130+i*100} 0)">${deer(id)}</g>`).join("");
    return {width,height:94,html:defs(id)+sleigh(id)+team+`<path d="M93 44Q125 51 160 35m-64 12q45 15 ${deerCount*90} -5" fill="none" stroke="#d4a85c" stroke-width="1.6"/>`};
  }
  let x = 0;
  const html = figures.map((f,i) => {
    const at = x; x += f === "deer" ? 106 : 74;
    return `<g transform="translate(${at} 0)"><g class="visitor-bob" style="animation-delay:-${i*.17}s">${art(f,i)}</g></g>`;
  }).join("");
  return {width: x+5,height:94,html:defs(id)+html};
}
