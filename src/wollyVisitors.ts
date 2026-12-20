// Pixel-art visitors travel through the same London scene as the ferry and bus.
const santa = `<path fill="#65332b" d="M8 40h13v5H7zm19 0h12v5H26z"/>
<path fill="#b72b37" d="M10 21h24l5 18H7z"/><path fill="#fff1d2" d="M7 36h32v5H7zm4-15h5v15h-5z"/>
<path fill="#d9a443" d="M9 32h28v4H9z"/><path fill="#563126" d="M20 32h7v4h-7z"/>
<path fill="#e9a77c" d="M13 9h22v14H13z"/><path fill="#fff4e4" d="M12 18h6v5h12v-5h6v9l-7 6H17l-5-7z"/>
<path fill="#28203b" d="M16 14h3v3h-3zm12 0h3v3h-3z"/>
<path fill="#c82f42" d="M10 9l5-8h15l10 9-10-3-5 5z"/><path fill="#fff3de" d="M10 9h24v5H10zm25-1h6v6h-6z"/>
<path fill="#d83c45" d="M5 23h6v12H5zm29 0h6v12h-6z"/>`;
const elf = `<path fill="#70452a" d="M6 38h13v5H5zm20 0h11v5H25z"/>
<path fill="#32805e" d="M10 20h22l5 18H7z"/><path fill="#e4b447" d="M9 31h26v3H9z"/>
<path fill="#e8aa80" d="M11 9h22v14H11zm-5 3 7 2v6zm27 2 7-2-7 8z"/>
<path fill="#1e2436" d="M15 14h3v3h-3zm12 0h3v3h-3z"/>
<path fill="#49a76e" d="M8 10 22 0l13 9z"/><path fill="#f5d66f" d="M8 9h27v4H8z"/>`;
const deer = `<path fill="#77472d" d="M9 26h5v17H9zm17 0h5v17h-5zm12-2h5v18h-5z"/>
<path fill="#a96339" d="M5 19h32l6-8 9 2-2 12-12 6H9z"/>
<path fill="#ddaa6d" d="M9 23h25v5H9z"/><path fill="#643a25" d="M38 13 35 3h3l4 8 3-9h3l-3 13z"/>
<path fill="#1d2337" d="M45 15h3v3h-3z"/><path fill="#e75446" d="M49 19h5v5h-5z"/>
<path fill="#db3945" d="M33 19h7v4h-7z"/>`;
const king = (color: string, gold: string): string => `<path fill="#55332d" d="M8 39h13v5H7zm20 0h12v5H27z"/>
<path fill="${color}" d="M10 19h24l8 21H5z"/><path fill="${gold}" d="M11 21h5l-2 17H8zm5 14h20v3H16z"/>
<g class="king-look"><path fill="#d99a72" d="M13 8h22v15H13z"/><path fill="#453044" d="M12 16h5v6l8 5 10-8v-3h3v8l-13 8-13-9z"/>
<path fill="#22243b" d="M17 13h3v3h-3zm12 0h3v3h-3z"/>
<path fill="${gold}" d="M10 9 8 1l8 5 6-6 6 6 9-5-3 10H10z"/></g>
<path fill="#eac36c" d="M34 25h10v10H34z"/><path fill="#a43e45" d="M38 25h2v10h-2z"/>`;
type Figure = "santa" | "elf" | "deer" | "king";
type Visit = { figures: Figure[]; route: "sky" | "bridge" | "boat"; sleigh?: boolean; title: string };
export const visits: Visit[] = [
  {figures:["santa"],route:"sky",sleigh:true,title:"Santa’s solo sleigh ride"},
  {figures:["deer","deer","santa"],route:"sky",sleigh:true,title:"Reindeer take Santa flying"},
  {figures:["elf","elf"],route:"bridge",title:"Two elves cross the bridge"},
  {figures:["santa","elf"],route:"bridge",title:"Santa and an elf take a stroll"},
  {figures:["santa","elf","elf"],route:"boat",title:"Santa’s elves ride the ferry"},
  {figures:["deer","deer"],route:"sky",title:"Reindeer practice flying"},
  {figures:["deer","elf"],route:"bridge",title:"An elf leads a reindeer"},
  {figures:["santa","deer"],route:"boat",title:"Santa and a reindeer sail past"},
  {figures:["king","king","king"],route:"sky",title:"The Three Kings follow Orion’s Belt"},
  {figures:["king","king","king"],route:"bridge",title:"The Three Kings cross the bridge"},
];
export function visitLondon(world: HTMLElement, visit: Visit, reduced: boolean): void {
  if (reduced) return;
  const host = document.createElement("div");
  host.className = "holiday-visitor";
  host.setAttribute("aria-hidden","true");
  const parts = visit.figures.map((figure, i) => {
    const art = figure === "king" ? king(["#704596","#276c91","#a63e48"][i%3], "#eac36c") : {santa,elf,deer}[figure];
    return `<g transform="translate(${i * 51} 0)"><g class="visitor-bob" style="animation-delay:-${i*.17}s">${art}</g></g>`;
  }).join("");
  const sleigh = visit.sleigh ? `<g transform="translate(${visit.figures.length * 51} 0)">${santa}
    <path fill="#a72c3e" d="M-4 28h48l-6 10H4z"/><path fill="#f2c766" d="M-8 39h49l6-5v5l-6 4H-8z"/></g>` : "";
  const span = (visit.figures.length + (visit.sleigh ? 1 : 0)) * 51 + 8;
  host.innerHTML = `<svg viewBox="-8 -3 ${span} 52" shape-rendering="crispEdges">${parts}${sleigh}</svg>`;
  world.append(host);
  const w = Math.min(world.clientWidth * .31, visit.route === "sky" ? 300 : 165);
  host.style.width = w + "px";
  const h = w * 52 / span;
  const y = visit.route === "sky" ? world.clientHeight * (visit.figures.includes("king") ? .32 : .18 + Math.random()*.19) :
    visit.route === "bridge" ? world.clientHeight * .755 - h : world.clientHeight * .83 - h;
  host.style.top = Math.max(0,y) + "px";
  const start = visit.route === "bridge" ? world.clientWidth * .42 : -w;
  const end = visit.route === "bridge" ? world.clientWidth * .96 : world.clientWidth + w;
  // Ferry passengers travel on the river in a small festive launch.
  if (visit.route === "boat") host.classList.add("visitor-boat");
  const frames: Keyframe[] = [
    { transform: `translate(${start}px,0)`, opacity: 0 },
    { transform: `translate(${start + (end-start)*.06}px,0)`, opacity: 1, offset:.06 },
    { transform: `translate(${end - (end-start)*.06}px,${visit.route === "sky" ? -12 : 0}px)`, opacity: 1, offset:.94 },
    { transform: `translate(${end}px,0)`, opacity: 0 },
  ];
  if (visit.figures.includes("king")) {
    const middle = (start + end) / 2 - w / 2;
    frames.splice(2, 0,
      { transform: `translate(${middle}px,0)`, opacity: 1, offset: .4 },
      { transform: `translate(${middle}px,0)`, opacity: 1, offset: .6 });
  }
  const animation = host.animate(frames, {duration: visit.route === "bridge" ? 11000 : 9000, easing:"linear"});
  if (visit.figures.includes("king")) {
    host.classList.add("king-procession");
    window.setTimeout(() => { if (host.isConnected) starHint(); }, 4000);
  }
  if (visit.route === "sky" && visit.sleigh) {
    window.setTimeout(() => { if (host.isConnected) starHint(); }, 4000);
  }
  animation.onfinish = () => host.remove();
}
const starPositions = [[.40,.26],[.49,.24],[.58,.22]];
let starLayer: HTMLElement | undefined;
export function nightStars(world: HTMLElement): void {
  const layer = document.createElement("div");
  layer.className = "three-stars"; layer.setAttribute("aria-hidden","true");
  layer.innerHTML = `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
    <polyline points="${starPositions.map(([x,y]) => `${x*1000},${y*1000}`).join(" ")}" />
    </svg>` + starPositions.map(([x,y],i) => `<span style="left:${x*100}%;top:${y*100}%;animation-delay:-${i*1.4}s" title="${["Alnitak","Alnilam","Mintaka"][i]}">✦</span>`).join("");
  world.append(layer); starLayer = layer;
}
function starHint(): void {
  if (!starLayer?.isConnected) return;
  starLayer.classList.remove("star-hint");
  void starLayer.offsetWidth;
  starLayer.classList.add("star-hint");
  window.setTimeout(() => starLayer?.classList.remove("star-hint"), 3200);
}
// Small original cameos inspired by community Codex pet characters.
const codexFriends = [
  {name:"Clawd", art:`<path fill="#db895c" d="M8 12h30v20H8zM3 18h7v9H3zm34 0h7v9h-7zM12 30h5v9h-5zm15 0h5v9h-5z"/><path fill="#30213c" d="M14 17h4v5h-4zm15 0h4v5h-4z"/>`},
  {name:"TARS", art:`<path fill="#79849d" d="M6 7h9v31H6zm11-3h10v35H17zm12 4h9v30h-9z"/><path fill="#b9c5d5" d="M7 8h3v28H7zm12-3h3v33h-3zm12 4h3v27h-3z"/><path fill="#52d5e4" d="M18 12h8v3h-8z"/>`},
  {name:"Lil Finder Guy", art:`<path fill="#68b8ef" d="M6 5h34v32H6z"/><path fill="#e9f2ff" d="M24 5h16v32H21z"/><path fill="#25365d" d="M13 14h3v5h-3zm18 0h3v5h-3zm-12 0h3v9h-5v-3h2zM13 26h4v3h14v-3h4v4l-5 3H18l-5-3z"/>`},
  {name:"Chiikawa", art:`<path fill="#fff3ed" stroke="#564566" stroke-width="1.5" d="M9 15 7 5l7-2 5 9 9-1 5-9 7 4-3 11 3 9-4 9-10 5H15l-8-8-2-9z"/><path fill="#403553" d="M14 19h4v5h-4zm15 0h4v5h-4z"/><path fill="#f29cad" d="M8 25h7v3H8zm23 0h7v3h-7z"/>`},
];
export function flyCodexFriend(world: HTMLElement, reduced: boolean, index?: number): void {
  if (reduced) return;
  const friend = codexFriends[index ?? Math.floor(Math.random()*codexFriends.length)];
  const host = document.createElement("div"); host.className = "codex-flyby";
  host.setAttribute("aria-hidden","true");
  host.innerHTML = `<svg viewBox="0 0 46 42" shape-rendering="crispEdges">
    <path fill="#a5dbff" opacity=".8" d="M7 21 0 12v12l9 6zm30 0 9-9v12l-9 6z"/>${friend.art}</svg><span>${friend.name}</span>`;
  world.append(host);
  const w = world.clientWidth, y = world.clientHeight * (.14 + Math.random()*.24);
  const a = host.animate([
    {transform:`translate(-100px,${y}px)`,opacity:0},
    {transform:`translate(${w*.12}px,${y-5}px)`,opacity:1,offset:.12},
    {transform:`translate(${w*.50}px,${y+10}px)`,opacity:1,offset:.48},
    {transform:`translate(${w*.86}px,${y-5}px)`,opacity:1,offset:.87},
    {transform:`translate(${w+100}px,${y}px)`,opacity:0}
  ],{duration:8500,easing:"linear"});
  a.onfinish = () => host.remove();
}
