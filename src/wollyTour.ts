// A guided walkthrough of the live desktop. Targets are resolved after each action.
export interface TourStep {
  title: string;
  text: string;
  target: () => Element | null;
  enter?: () => void | (() => void);
}
interface TourOptions {
  steps: TourStep[];
  voiceEnabled: () => boolean;
  onNarrating: (speaking: boolean) => void;
  onExit: () => void;
}
export function createDesktopTour(options: TourOptions) {
  let index = 0, active = false, paused = false, voice = true;
  let timer = 0, frame = 0, deadline = 0, remaining = 0, token = 0;
  let spoken = false, elapsed = false;
  let positioned = false, lastWidth = 0, lastHeight = 0;
  let leave: (() => void) | undefined;
  let root: HTMLDivElement | undefined, card: HTMLDivElement, spot: HTMLDivElement;
  let pause: HTMLButtonElement, mute: HTMLButtonElement, next: HTMLButtonElement;
  const clear = () => { clearTimeout(timer); cancelAnimationFrame(frame); };
  const silence = () => {
    token++;
    if ("speechSynthesis" in window) { speechSynthesis.cancel(); speechSynthesis.resume(); }
    options.onNarrating(false);
  };
  const button = (label: string, fn: () => void) => {
    const b = document.createElement("button"); b.textContent = label; b.onclick = fn; return b;
  };
  const close = () => {
    if (active || root) { active = false; clear(); leave?.(); leave = undefined; silence(); root?.remove(); root = undefined; }
  };
  const exit = () => { close(); options.onExit(); };
  const place = () => {
    if (!active || !root) return;
    const target = options.steps[index].target();
    const r = target?.getBoundingClientRect();
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const reposition = !positioned || vw !== lastWidth || vh !== lastHeight;
    if (reposition) { positioned = true; lastWidth = vw; lastHeight = vh; }
    if (r && r.width && r.height && r.bottom > 0 && r.top < vh) {
      const x = Math.max(0,r.left-5), y = Math.max(0,r.top-5);
      const w = Math.max(0,Math.min(vw,r.right+5)-x), h = Math.max(0,Math.min(vh,r.bottom+5)-y);
      spot.hidden = false;
      Object.assign(spot.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});
      if (reposition) root.classList.remove("tour-centered");
      if (reposition && vw > 600) {
        const cw = card.offsetWidth, ch = card.offsetHeight, gap = 14;
        const left = Math.max(12,Math.min(x,vw-cw-12));
        const below = y+h+gap, above = y-ch-gap;
        const top = below+ch <= vh-12 ? below : above >= 12 ? above : Math.max(12,vh-ch-12);
        Object.assign(card.style,{left:left+"px",top:top+"px",bottom:"auto",right:"auto"});
      } else if (reposition) Object.assign(card.style,{left:"12px",right:"12px",bottom:"12px",top:"auto"});
    } else {
      spot.hidden = true;
      if (reposition) { root.classList.add("tour-centered"); Object.assign(card.style,{left:"50%",top:"50%",bottom:"auto",right:"auto"}); }
    }
    frame = requestAnimationFrame(place);
  };
  const advanceWhenReady = () => {
    if (!active || paused || !elapsed || !spoken) return;
    if (index === options.steps.length-1) return;
    show(index+1);
  };
  const startTimer = (ms: number) => {
    remaining = ms; deadline = performance.now()+ms;
    timer = window.setTimeout(() => { elapsed = true; advanceWhenReady(); },ms);
  };
  const narrate = () => {
    silence(); spoken = true;
    if (!voice || !options.voiceEnabled() || !("speechSynthesis" in window)) return;
    const id = token;
    const utterance = new SpeechSynthesisUtterance(options.steps[index].text);
    utterance.rate = .95; utterance.volume = .85;
    spoken = false;
    const done = () => {
      if (id !== token || !active) return;
      spoken = true; options.onNarrating(false); advanceWhenReady();
    };
    utterance.onstart = () => { if (id === token) options.onNarrating(true); };
    utterance.onend = done; utterance.onerror = done;
    // Some browsers never deliver speech events when no voice is installed.
    window.setTimeout(done,30000);
    speechSynthesis.speak(utterance);
  };
  const show = (n: number) => {
    clearTimeout(timer); silence();
    index = Math.max(0,Math.min(n,options.steps.length-1)); elapsed = false; paused = false; positioned = false;
    leave?.(); leave = undefined;
    const s = options.steps[index]; const cleanup = s.enter?.(); if (typeof cleanup === "function") leave = cleanup;
    card.querySelector(".tour-count")!.textContent = `Tour · ${index+1} / ${options.steps.length}`;
    card.querySelector("h2")!.textContent = s.title;
    card.querySelector("p")!.textContent = s.text;
    (card.querySelector(".tour-progress-fill") as HTMLElement).style.width = (index+1)/options.steps.length*100+"%";
    (card.querySelector(".tour-back") as HTMLButtonElement).disabled = index === 0;
    pause.textContent = "Pause"; pause.disabled = index === options.steps.length-1;
    next.textContent = index === options.steps.length-1 ? "Replay" : "Next";
    narrate();
    startTimer(Math.max(8500, Math.min(18000,3500+s.text.length*55)));
  };
  const togglePause = () => {
    if (!active) return;
    paused = !paused;
    if (paused) {
      clearTimeout(timer); remaining = Math.max(0,deadline-performance.now());
      if ("speechSynthesis" in window) speechSynthesis.pause();
      pause.textContent = "Resume";
    } else {
      if ("speechSynthesis" in window) speechSynthesis.resume();
      pause.textContent = "Pause";
      if (elapsed) advanceWhenReady(); else startTimer(remaining);
    }
  };
  const key = (e: KeyboardEvent) => {
    if (!active || (e.target instanceof HTMLElement && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
    if (e.key === "Escape") { e.preventDefault(); exit(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(index+1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); show(index-1); }
    else if (e.key === " " && !(e.target instanceof HTMLButtonElement) && index < options.steps.length-1) { e.preventDefault(); togglePause(); }
  };
  const start = () => {
    close(); active = true; index = 0; paused = false;
    root = document.createElement("div"); root.className = "tour-root";
    spot = document.createElement("div"); spot.className = "tour-spot"; spot.ariaHidden = "true";
    card = document.createElement("div"); card.className = "tour-card";
    card.setAttribute("role","dialog"); card.setAttribute("aria-label","Wolly guided tour");
    card.innerHTML = '<small class="tour-count"></small><h2></h2><p aria-live="polite"></p><div class="tour-progress"><i class="tour-progress-fill"></i></div><div class="tour-controls"></div><small class="tour-help">← → navigate · Space pause · Esc exit</small>';
    const controls = card.querySelector(".tour-controls")!;
    const back = button("Back",()=>show(index-1)); back.className = "tour-back";
    pause = button("Pause",togglePause);
    next = button("Next",()=>show(index === options.steps.length-1 ? 0 : index+1));
    mute = button(voice ? "Voice on" : "Voice off",()=>{
      voice = !voice; mute.textContent = voice ? "Voice on" : "Voice off";
      mute.ariaPressed = String(voice);
      if (voice) narrate(); else { silence(); spoken = true; advanceWhenReady(); }
    });
    voice = voice && options.voiceEnabled();
    mute.textContent = voice ? "Voice on" : "Voice off";
    mute.ariaPressed = String(voice);
    mute.disabled = !options.voiceEnabled();
    if (!("speechSynthesis" in window)) mute.hidden = true;
    controls.append(back,pause,next,mute,button("Exit",exit));
    root.append(spot,card); document.body.append(root);
    window.addEventListener("keydown",key);
    show(0); place(); next.focus();
  };
  const destroy = () => { close(); window.removeEventListener("keydown",key); };
  const syncVoice = () => {
    if (!active) return;
    voice = options.voiceEnabled();
    mute.disabled = !voice; mute.textContent = voice ? "Voice on" : "Voice off";
    mute.ariaPressed = String(voice);
    if (voice && !paused) narrate(); else { silence(); spoken = true; advanceWhenReady(); }
  };
  return { start, close: destroy, syncVoice, get active() { return active; }, togglePause };
}
