import { holidayArtwork } from "./wollyHolidayArt";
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
export function visitLondon(world: HTMLElement, visit: Visit, reduced: boolean): () => void {
  const host = document.createElement("div");
  host.className = "holiday-visitor";
  host.setAttribute("aria-hidden","true");
  const art = holidayArtwork(visit.figures, !!visit.sleigh);
  host.title = visit.title;
  host.innerHTML = `<svg viewBox="0 0 ${art.width} ${art.height}">${art.html}</svg>`;
  world.append(host);
  const w = Math.min(world.clientWidth * (visit.route === "sky" ? .47 : .38), visit.route === "sky" ? 440 : 235);
  host.style.width = w + "px";
  const h = w * art.height / art.width;
  const y = visit.route === "sky" ? world.clientHeight * (visit.figures.includes("king") ? .32 : .18 + Math.random()*.19) :
    visit.route === "bridge" ? world.clientHeight * .755 - h : world.clientHeight * .83 - h;
  host.style.top = Math.max(0,y) + "px";
  if (reduced) {
    host.style.left = Math.max(0, (world.clientWidth - w) / 2) + "px";
    if (visit.figures.includes("king")) { host.classList.add("king-procession"); starHint(); }
    const timer = window.setTimeout(() => host.remove(), 9000);
    return () => { clearTimeout(timer); host.remove(); };
  }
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
  return () => { animation.cancel(); host.remove(); };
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
// The official Codex atlases use eight columns and nine rows of 192 × 208 cells.
const codexFriends = [
  ["codex","Codex"], ["dewey","Dewey"], ["fireball","Fireball"], ["rocky","Rocky"],
  ["seedy","Seedy"], ["stacky","Stacky"], ["bsod","BSOD"], ["null-signal","Null Signal"],
];
export function flyCodexFriend(world: HTMLElement, reduced: boolean, index?: number): () => void {
  const [id,name] = codexFriends[index ?? Math.floor(Math.random()*codexFriends.length)];
  const host = document.createElement("div"); host.className = "codex-flyby";
  host.setAttribute("aria-hidden","true");
  const sprite = document.createElement("div"); sprite.className = "codex-sprite";
  sprite.style.backgroundImage = 'url("' + new URL("./wolly/codex/" + id + ".webp", document.baseURI).href + '")';
  const label = document.createElement("span"); label.textContent = name;
  host.append(sprite,label); world.append(host);
  const w = world.clientWidth, y = world.clientHeight * (.14 + Math.random()*.20);
  if (reduced) {
    host.style.left = (w - host.offsetWidth) / 2 + "px";
    host.style.top = y + "px";
    const timer = window.setTimeout(() => host.remove(), 10500);
    return () => { clearTimeout(timer); host.remove(); };
  }
  const a = host.animate([
    {transform:`translate(-120px,${y}px)`,opacity:0},
    {transform:`translate(${w*.12}px,${y-5}px)`,opacity:1,offset:.12},
    {transform:`translate(${w*.50}px,${y+10}px)`,opacity:1,offset:.48},
    {transform:`translate(${w*.86}px,${y-5}px)`,opacity:1,offset:.87},
    {transform:`translate(${w+120}px,${y}px)`,opacity:0}
  ],{duration:10500,easing:"linear"});
  a.onfinish = () => host.remove();
  return () => { a.cancel(); host.remove(); };
}
