import { cathedralX, soundWaves, londonNight, skylineHeight, streetWindows } from "./wollyNight";
import { constellation, snowSpiral } from "./wollyMagic";
import "./wolly.css";
import { loadSheep, animateSheep, greetingLength } from "./wollySprites";
import { createDesktopTour, type TourStep } from "./wollyTour";
import { ringChurch, ringWestminster, watchLondonHour } from "./wollyBells";
import { createNewYearRelay } from "./wollyNewYear";
import { createSheepSounds } from "./wollySheepSounds";
import { visits, visitLondon, nightStars, flyCodexFriend } from "./wollyVisitors";
import { createSoundscape } from "./utils/soundscape";
const el = (s: string) => document.querySelector<HTMLElement>(s)!;
const world = el("main"),
  menu = el("nav"),
  status = el("footer span");
const width = () => world.clientWidth,
  height = () => world.clientHeight;
const clamp = (x: number, max: number, min = 0) =>
  Math.max(min, Math.min(x, max));
const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const voice = createSoundscape();
const sheepSounds = createSheepSounds();
let newYearRelay: { tick: () => void; stop: () => void } | undefined;
let duckUntil = 0, narrating = false;
function duckChoir(): void {
  duckUntil = performance.now() + 1800;
  syncChoirLevel();
}
function syncChoirLevel(): void {
  if (!audio || !musicGain) return;
  const level = volume.valueAsNumber / 100 * (narrating ? .35 : performance.now() < duckUntil ? .55 : 1);
  musicGain.gain.setTargetAtTime(level, audio.currentTime, .15);
}
let audio: AudioContext | undefined,
  enabled = true,
  z = 1;
const volume = document.querySelector<HTMLInputElement>("#volume")!;
let musicGain: GainNode | undefined;
let updateChoir = (): void => {};
function cathedralChoir(ctx: AudioContext, gain: GainNode): () => void {
  const distance = ctx.createBiquadFilter();
  distance.type = "highshelf";
  distance.frequency.value = 3200;
  distance.gain.value = -3;
  const direction = ctx.createStereoPanner();
  direction.pan.value = 2 * cathedralX / 1672 - 1;
  const meter = ctx.createAnalyser();
  meter.fftSize = 512;
  gain.connect(distance).connect(direction).connect(meter).connect(ctx.destination);
  const samples = new Float32Array(meter.fftSize);
  const dome = el(".cathedral");
  let brightness = 0;
  let next = 0;
  return () => {
    if (ctx.currentTime < next) return;
    next = ctx.currentTime + 0.05;
    const playing = !soundtrack.paused && !soundtrack.muted && volume.valueAsNumber > 0;
    let target = 0;
    if (playing) {
      meter.getFloatTimeDomainData(samples);
      let peak = 0;
      for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
      target = Math.min(1, peak * 24);
    }
    brightness = playing ? brightness * .78 + target * .22 : 0;
    dome.setAttribute("opacity", String(reduced.matches ? (playing ? .4 : 0) : brightness));
  };
}
function unlockAudio(): void {
  if (!audio) {
    audio = new AudioContext();
    effectsGain = riverAudio(audio);
    syncEffects();
    musicGain = audio.createGain();
    musicGain.gain.value = volume.valueAsNumber / 100;
    audio.createMediaElementSource(soundtrack).connect(musicGain);
    updateChoir = cathedralChoir(audio, musicGain);
  }
  if (audio.state !== "running") void audio.resume();
}
document.addEventListener("pointerdown", unlockAudio, true);
document.addEventListener("keydown", unlockAudio, true);
volume.oninput = () => {
  unlockAudio();
  const level = volume.valueAsNumber;
  syncChoirLevel();
  volume.title = "Choir volume " + level + "%";
  volume.setAttribute("aria-valuetext", level + "%");
  if (level > 0 && musicButton.ariaPressed !== "true") playMusic(true);
};
type Tone = [number, number, number, number, number];
const sounds = {
  ferry: [
    [145, 147, 0, 1.48, 0.09],
    [218, 220, 0.03, 1.43, 0.056],
    [291, 294, 0.04, 1.42, 0.031],
    [437, 441, 0.02, 1.38, 0.016],
    [582, 588, 0.05, 1.34, 0.009],
    [147, 145, 0.44, 1.53, 0.018],
    [220, 217, 0.46, 1.48, 0.012],
  ],
  bus: [
    [392, 360, 0, 0.16, 0.052],
    [494, 452, 0.19, 0.21, 0.045],
  ],
  sleigh: [
    [1175, 1175, 0, 0.44, 0.032],
    [1568, 1568, 0.15, 0.45, 0.023],
    [1976, 1976, 0.29, 0.56, 0.015],
  ],
  firework: [
    [160, 45, 0, 0.4, 0.11],
    [1460, 870, 0.16, 0.16, 0.019],
    [1830, 1020, 0.24, 0.24, 0.015],
    [1270, 960, 0.33, 0.17, 0.014],
  ],
} satisfies Record<string, Tone[]>;
function tone(ctx: AudioContext, [from, to, delay, length, level]: Tone): void {
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    at = ctx.currentTime + delay;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + length);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(level, at + Math.min(0.035, length * 0.08));
  if (length > 1)
    g.gain.linearRampToValueAtTime(level * 0.79, at + length * 0.72);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  o.connect(g).connect(effectsGain ?? ctx.destination);
  o.start(at);
  o.stop(at + length);
}
function citySound(name: keyof typeof sounds): void {
  if (!enabled || !audio || document.hidden) return;
  for (const note of sounds[name]) tone(audio, note);
  if ((name === "bus" || name === "ferry") && audio.state === "running" && !reduced.matches)
    soundWaves(world, name, name === "bus" ? sounds.bus[1][2] : 0.218);
}
function bigBen(hour: number, preview = false): void | (() => void) {
  if (!enabled || !audio || audio.state !== "running" || document.hidden) return;
  const stopRing = ringWestminster(audio, effectsGain ?? audio.destination, hour, preview);
  const strikes = preview ? 1 : (hour % 12 || 12);
  const stopChurch = ringChurch(audio, effectsGain ?? audio.destination, 9 + (strikes - 1) * 2.1);
  duckUntil = performance.now() + (19 + strikes * 2.1) * 1000;
  syncChoirLevel();
  if (reduced.matches) return () => { stopRing(); stopChurch(); };
  const pulse = document.createElement("i");
  pulse.className = "big-ben-pulse";
  pulse.ariaHidden = "true";
  world.append(pulse);
  const animation = pulse.animate([
    { transform: "translate(-50%, -50%) scale(.7)", opacity: 0 },
    { opacity: .75, offset: .12 },
    { transform: "translate(-50%, -50%) scale(2.2)", opacity: 0 },
  ], { duration: 1400, iterations: strikes + 5, easing: "ease-out" });
  animation.onfinish = () => pulse.remove();
  return () => { stopRing(); stopChurch(); animation.cancel(); pulse.remove(); };
}
watchLondonHour(hour => bigBen(hour));
function ding(hz = 640): void {
  if (enabled && audio) tone(audio, [hz, hz * 1.6, 0, 0.25, 0.055]);
}
function toggle(id: string, change: (on: boolean) => void): void {
  const b = el(id);
  b.onclick = () => {
    const on = b.ariaPressed !== "true";
    b.ariaPressed = String(on);
    change(on);
  };
}
const carols = [
  ["Silent Night", "/audio/winter.mp3?v=full-choir-1"],
  ["Hark! The Herald Angels Sing", "/audio/hark.mp3"],
  ["Joy to the World", "/audio/joy.mp3"],
  ["Good King Wenceslas", "/audio/king.mp3"],
  ["Here We Come A-Wassailing", "/audio/wassail.mp3"],
];
let carol = 0;
const soundtrack = new Audio();
soundtrack.src = carols[carol][1];
soundtrack.preload = "none";
function nextCarol(): void {
  carol = (carol + 1) % carols.length;
  soundtrack.src = carols[carol][1];
  playMusic(true);
}
soundtrack.onended = nextCarol;
el("#next-carol").onclick = nextCarol;
document.body.append(soundtrack);
const musicButton = el("#music");
musicButton.title = "Choir · starts when you interact";
function playMusic(on: boolean): void {
  if (on) unlockAudio();
  musicButton.ariaPressed = String(on);
  const title = carols[carol][0];
  el("#carol").textContent = on ? title : "";
  musicButton.title = (on ? "Pause " : "Play ") + title;
  el("#next-carol").title = "Next carol · " + carols[(carol + 1) % carols.length][0];
  if (!on) {
    soundtrack.pause();

    return;
  }
  void soundtrack.play().catch((error: DOMException) => {
    if (musicButton.ariaPressed !== "true" || error.name === "AbortError")
      return;
    playMusic(false);
  });
}
toggle("#music", playMusic);
function startMusic(event: Event): void {
  if (
    event instanceof KeyboardEvent &&
    (event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      !["Enter", " "].includes(event.key))
  )
    return;
  document.removeEventListener("click", startMusic, true);
  document.removeEventListener("keydown", startMusic, true);
  if (
    event.target instanceof Element &&
    event.target.closest("#music,#next-carol,#sound,#volume,a,video")
  )
    return;
  playMusic(true);
}
document.addEventListener("click", startMusic, true);
document.addEventListener("keydown", startMusic, true);
toggle("#sound", (on) => {
  enabled = on;
  syncEffects();
  tour.syncVoice();
  if (!on) {
    sheepSounds.stop();
    voice.dispose();
    speechSynthesis.cancel();
  }
  ding();
});
function effect(x: number, y: number, mark = "✦"): void {
  if (reduced.matches) return;
  for (let i = 0; i < 7; i++) {
    const s = document.createElement("div");
    s.className = "star";
    s.textContent = mark;
    if (mark === "♥") s.style.color = "#ff8cb9";
    s.style.left = x + "px";
    s.style.top = y - 15 + "px";
    world.append(s);
    s.animate(
      [
        { transform: "scale(.6)" },
        {
          transform:
            "translate(" +
            (Math.random() * 140 - 70) +
            "px,-" +
            (30 + Math.random() * 65) +
            "px)",
          opacity: 0,
        },
      ],
      550,
    ).onfinish = () => s.remove();
  }
}
function fireworks(x: number, y: number, playSound = true): void {
  effect(x, y, "✦");
  const burst = document.createElement("i");
  burst.className = "new-year-burst";
  burst.style.left = x + "px";
  burst.style.top = y + "px";
  world.append(burst);
  burst.animate(
    [{ transform: "translate(-50%,-50%) scale(.12) rotate(-12deg)", opacity: 0 }, { opacity: 1, offset: .18 }, { transform: "translate(-50%,-50%) scale(2.35) rotate(12deg)", opacity: 0 }],
    { duration: reduced.matches ? 1400 : 2200, easing: "cubic-bezier(.16,.68,.28,1)" },
  ).onfinish = () => burst.remove();
  if (playSound) citySound("firework");
}
newYearRelay = createNewYearRelay(
  world,
  () => pets.map((p) => p.node),
  fireworks,
  Date.now,
  (city) => {
    citySound("firework");
    const pet = pets[0];
    if (pet) {
      delight(pet);
      say(pet, `${city.flag} ${city.name.split(" · ")[0]}!`);
    }
  },
);
for (let i = 0; i < 85; i++) {
  const f = document.createElement("div");
  f.className = "flake";
  f.textContent = i % 10 ? "·" : "❄";
  f.style.cssText =
    "left:" +
    Math.random() * 100 +
    "%;animation-duration:" +
    (6 + Math.random() * 14) +
    "s;animation-delay:-" +
    Math.random() * 24 +
    "s;opacity:" +
    Math.random();
  world.append(f);
}
const countdownPanel: [string, string, string] = [
  "Countdown",
  "clock",
  "★ CHRISTMAS IN ★<em></em>DAYS · HRS · MIN · SEC",
];
const panels: [string, string, string][] = [
  ["London.png", "bus", streetWindows()],
  [
    "Wish list",
    "note",
    '<label><input type="checkbox" checked> Hang the lights</label><label><input type="checkbox"> Wrap presents</label><label><input type="checkbox"> Feed Wolly</label>',
  ],
  ["North Pole", "post", "<b>✉</b>Letters to Santa<br>Express delivery"],
  ["Snow report", "weather", "<b>❄ −2°C</b>London · Snow showers"],
  ["Night bus", "ticket", "<b>№ 05</b>Westminster → Home"],
];
function christmasCountdownVisible(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "numeric",
  }).formatToParts(now);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  return (month === 10 && day >= 25) || (month === 11 && day < 25);
}
function availablePanels(now = new Date()): [string, string, string][] {
  return christmasCountdownVisible(now)
    ? [...panels.slice(0, 2), countdownPanel, ...panels.slice(2)]
    : panels;
}
// London is on GMT throughout December and January.
function festiveOpacity(now: Date): number {
  const month = now.getUTCMonth();
  if (month === 11) return 1;
  if (month !== 0) return 0;
  const end = Date.UTC(now.getUTCFullYear(), 0, 6);
  return clamp((end - now.getTime()) / (5 * 86400000), 1);
}
function clock(): void {
  const now = new Date(),
    date = new Date(now.getFullYear(), 11, 25);
  if (!christmasCountdownVisible(now)) {
    const countdown = world.querySelector<HTMLElement>("section .clock")?.closest("section");
    if (countdown) retire(countdown);
  }
  const opacity = festiveOpacity(now).toFixed(4);
  if (world.style.getPropertyValue("--festive") !== opacity)
    world.style.setProperty("--festive", opacity);
  if (now.getTime() >= date.getTime() + 86400000)
    date.setFullYear(date.getFullYear() + 1);
  const t = Math.max(0, Math.floor((+date - +now) / 1000));
  el("time").textContent = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  document
    .querySelectorAll(".clock em")
    .forEach(
      (e) =>
        (e.textContent = [
          Math.floor(t / 86400),
          Math.floor(t / 3600) % 24,
          Math.floor(t / 60) % 60,
          t % 60,
        ]
          .map((v) => String(v).padStart(2, "0"))
          .join(":")),
    );
}
clock();
setInterval(clock, 1000);
const windows = () => Array.from(world.querySelectorAll("section"));
function place(
  w: HTMLElement,
  x: number,
  y: number,
  a = w.offsetWidth,
  b = w.offsetHeight,
): void {
  const cinema = !!w.querySelector(".film");
  a = clamp(a, width() - 12, cinema ? Math.min(272, width() - 12) : 200);
  b = clamp(b, height() - 12, cinema ? Math.min(205, height() - 12) : 110);
  Object.assign(w.style, {
    left: clamp(x, width() - a - 6, 6) + "px",
    top: clamp(y, height() - b - 6, 6) + "px",
    width: a + "px",
    height: b + "px",
  });
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const glide = new Map<
  HTMLElement,
  { x: number; y: number; dx: number; dy: number; elapsed: number }
>();
function moveWindow(w: HTMLElement, x: number, y: number): void {
  release(w);
  const left = w.offsetLeft,
    top = w.offsetTop;
  glide.set(w, { x: left, y: top, dx: x - left, dy: y - top, elapsed: 0 });
}
function advanceWindows(dt: number): void {
  for (const [w, m] of glide) {
    if (!w.isConnected) {
      glide.delete(w);
      continue;
    }
    m.elapsed += dt;
    const t = Math.min(1, m.elapsed / 1.4);
    const ease = t * t * (3 - 2 * t);
    place(w, m.x + m.dx * ease, m.y + m.dy * ease);
    if (t === 1) glide.delete(w);
  }
}
function retire(w: HTMLElement): void {
  glide.delete(w);
  release(w);
  w.dataset.closing = "yes";
  w.inert = true;
  w.animate(
    [{ opacity: 1 }, { opacity: 0, transform: "translateY(12px) scale(.96)" }],
    reduced.matches ? 0 : 350,
  ).onfinish = () => w.remove();
}
function freePosition(w: HTMLElement): [number, number] {
  const xMax = width() - w.offsetWidth - 6,
    yMax = height() - w.offsetHeight - 6;
  const others = windows().filter((v) => v !== w);
  let best: [number, number] = [6, 6],
    score = -Infinity;
  for (let i = 0; i < 18; i++) {
    const x = 6 + Math.random() * Math.max(0, xMax - 6);
    const y = clamp(75 + Math.random() * Math.max(0, yMax - 75), yMax, 6);
    const overlap = others.reduce((area, v) => {
      const dx =
        Math.min(x + w.offsetWidth, v.offsetLeft + v.offsetWidth) -
        Math.max(x, v.offsetLeft);
      const dy =
        Math.min(y + w.offsetHeight, v.offsetTop + v.offsetHeight) -
        Math.max(y, v.offsetTop);
      return area + Math.max(dx, 0) * Math.max(dy, 0);
    }, 0);
    const value =
      Math.min(240, Math.hypot(x - w.offsetLeft, y - w.offsetTop)) -
      overlap / 150;
    if (value > score) {
      score = value;
      best = [x, y];
    }
  }
  return best;
}
let nextChange = 6;
function freePlay(dt: number): void {
  if (
    demo ||
    reduced.matches ||
    !menu.hidden ||
    pets.some((p) => p.state === "Drag")
  )
    return;
  nextChange -= dt;
  if (nextChange > 0) return;
  nextChange = 6 + Math.random() * 5;
  if (Math.random() < .22) { visitLondon(world, pick(visits), reduced.matches); }
  else if (Math.random() < .20) { flyCodexFriend(world, reduced.matches); }
  const all = windows();
  const available = all.filter(
    (w) =>
      !w.dataset.keep &&
      !w.dataset.closing &&
      !w.classList.contains("min") &&
      !w.matches(":focus-within,:hover") &&
      !pets.some((p) => p.base === w),
  );
  const temporary = available.filter((w) => w.dataset.temporary);
  if (temporary.length && (temporary.length >= 2 || Math.random() < 0.46)) {
    retire(pick(temporary));
    return;
  }
  if (
    all.filter((w) => !w.classList.contains("pinned")).length < 5 &&
    (!available.length || Math.random() < 0.5)
  ) {
    const w = panel(pick([3, 4, 5]));
    w.dataset.temporary = "yes";
    place(w, 6, 6, Math.min(264, width() * 0.61), 142);
    place(w, ...freePosition(w));
    w.animate(
      [
        { opacity: 0, transform: "translateY(16px) scale(.95)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 480, easing: "ease-out" },
    );
    return;
  }
  if (available.length) {
    const w = pick(available);
    moveWindow(w, ...freePosition(w));
  }
}
function gesture(
  target: HTMLElement,
  start: (e: PointerEvent) => void,
  move: (e: PointerEvent) => void,
  end: () => void,
): void {
  target.onpointerdown = (e) => {
    if (
      e.button ||
      !e.isPrimary ||
      (e.target as Element).closest("article button")
    )
      return;
    target.setPointerCapture(e.pointerId);
    start(e);
    target.onpointermove = (ev) => {
      if (ev.pointerId === e.pointerId) move(ev);
    };
    target.onlostpointercapture = () => {
      target.onpointermove = null;
      end();
    };
  };
}

const credits = [
  [
    "https://x.com/bargues_sofia/status/2116955898455228644",
    "@bargues_sofia · London",
    "“Huge thanks for making it such a special experience!”",
  ],
  ["codex-ldn-3", "July meetup", "Andy Tyler & Vaibhav Srivastav"],
  [
    "https://x.com/franmoretti_/status/2117323114011037726",
    "@franmoretti_ · London",
    "“Huge thanks to @Andy_AJT @paw_lean for organizing!”",
  ],
  [
    "codex-hack-ldn",
    "OpenAI Build Week",
    "Andy Tyler, Oscar Falemara & Vaibhav Srivastav",
  ],
  [
    "https://x.com/lukadadiani/status/2117337991156822047",
    "@lukadadiani · London",
    "“Huge thanks to @andy_ajt @oscarfalll @paw_lean for hosting.”",
  ],
  [
    "dde-ldn-hack",
    "DevDay London",
    "Andy Tyler, Oscar Falemara, Pauline P. Narvas & Boris",
  ],
  [
    "https://x.com/borvibe/status/2132532791858389149",
    "@borvibe · Paris",
    "“Thanks @OpenAIDevs for supporting these amazing Paris Builders!!!”",
  ],
  [
    "pempc3z0",
    "December Build & Showcase",
    "Alexandra Tran, Pauline P. Narvas & Rhiannon Payne",
  ],
  [
    "dde-ldn-hack",
    "Codex London 2026",
    "Everyone who travelled from across Europe to build with us",
  ],
];
const creditsPanel = [
  "Community ♥",
  "credits",
  '<a target="_blank" rel="noopener noreferrer"><span></span><strong></strong></a><div><button aria-label="Previous shout-out">‹</button><small></small><button aria-label="Next shout-out">›</button></div>',
];
const making = [
  ["Built with OpenAI Codex", "GPT-6.3 Astra · Medium reasoning effort"],
  ["A sheep escapes the desktop", "We took a Swift pet from macOS into a browser tab."],
  ["Same sheep, same pace", "Wolly uses LiL_Stenly’s original eSheep sheet and 57 clips."],
  ["The windows are the playground", "Drag a ledge away and gravity takes over. Catch Wolly mid-fall!"],
  ["One step at a time", "We fixed a loop so Wolly can walk upside down without stumbling."],
  ["A desktop with a life of its own", "Windows drift, open and close quietly while Wolly explores."],
  ["Show me what you can do", "A 31-step demo hands the stage back to free play."],
  ["Nose to nose", "The black sheep leans in. Golden Wolly blushes."],
  ["A little Shipmas magic", "Andy Tyler’s penguin film inspired Wolly’s costume change."],
  ["Snowy London in pixels", "ImageGen helped create the winter artwork and penguin sprites."],
  ["Make London feel alive", "The Eye turns, Big Ben ticks and a red bus crosses the bridge."],
  ["Watch the Thames", "A passenger boat sounds its horn and leaves ripples in its wake."],
  ["Someone’s home", "Shadows pass behind warm glass. Tiny lights wink on the bus."],
  ["Slow down the sky", "The moon and stars drift at one fifth of their first speed."],
  ["A choir in the distance", "Five US Army Chorus carols play softly over faint waves."],
  ["Tap the sky", "Fireworks, constellations and swirling snow light up the night."],
  ["Christmas comes and goes", "Wolly’s festive lights fade as January arrives."],
  ["Built together in London", "The Community window shares thanks from builders in London and Paris."],
  ["Under the wool", "TypeScript moves the sheep. SVG lights London. Web Audio makes waves."],
  ["Check every little detail", "We used Playwright and Chrome to check motion, sound and screen sizes."],
  ["One build, two homes", "We ship the same esbuild bundle to GitHub Pages and ChatGPT Sites."],
  ["Ready for the big screen", "We captured Wolly’s greeting as a GIF and an MP4 for sharing."],
  ["Follow the guide", "Tour demonstrates real window actions, sheep tricks and London sights with narration, a spotlight and playback controls."],
  ["Cute things", "A little show of hops, naps, snacks, singing and penguin magic."],
  ["Hear the original sheep", "Yogurt’s desktop recordings play with jumps, meals, baths and other actions."],
  ["Baa from Wolly", "Browser-made bleats join the sheep’s greetings and curious moments."],
  ["St Paul’s, softly", "The choir recedes during sheep sounds. The volume slider sets the level."],
  ["Hear the horns", "Ripples follow the bus and ferry horns as they move through London."],
  ["A visit from Santa", "Santa, elves and reindeer cross the bridge, ride the ferry and fly overhead."],
  ["Orion’s Belt", "Alnitak, Alnilam and Mintaka shine as the Three Kings look up and pass by."],
  ["Codex friends fly by", "Official Codex pet sprite sheets bring Codex, Dewey, Fireball, Rocky and their friends to life."],
  ["A bigger penguin", "Wolly’s penguin costume now fills more of the scene while keeping its landing position."],
  ["Hear Big Ben", "Westminster’s quarter bells lead into the hour strikes on London time. The Tour offers a short preview."],
  ["Room for surprises", "Free play mixes moving windows, holiday visitors and sheep actions."],
];
const makingPanel = [
  "Making Wolly",
  "credits making",
  '<div class="story"><span></span><strong></strong></div><div><button aria-label="Previous build detail">‹</button><small></small><button aria-label="Next build detail">›</button><a href="https://github.com/neomatrix369/neomatrix369.github.io/tree/main/pet-wolly/source" target="_blank" rel="noopener noreferrer">View code ↗</a></div>',
];
function rotateCredits(w: HTMLElement): void {
  const body = w.querySelector("aside")!;
  const story = body.classList.contains("making");
  const count = story ? making.length : credits.length;
  const card = body.firstElementChild as HTMLElement;
  const [prev, next] = body.querySelectorAll("button");
  let index = 0;
  function show(delta: number): void {
    index = (index + delta + count) % count;
    let heading: string, text: string;
    let prefix = "";
    if (card instanceof HTMLAnchorElement) {
      const [event, title, names] = credits[index];
      const quote = event.startsWith("https://x.com/");
      card.href = quote ? event : "https://luma.com/" + event;
      card.classList.toggle("kudos", quote);
      prefix = quote ? "👏 KUDOS • " : "THANK YOU • ";
      heading = title + " ↗";
      text = names;
    } else [heading, text] = making[index];
    card.querySelector("span")!.textContent = heading;
    card.querySelector("strong")!.textContent = text;
    body.querySelector("small")!.textContent = prefix + (index + 1) + " / " + count;
    if (!reduced.matches)
      card.animate(
        [
          { opacity: 0.1, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        440,
      );
  }
  prev.onclick = () => show(-1);
  next.onclick = () => show(1);
  show(0);
  setInterval(() => {
    if (!document.hidden && !w.matches(".min") && !body.querySelector("a:focus")) show(1);
  }, story ? 8500 : 7000);
}
function pinWindows(): void {
  const small = width() < 720,
    W = width(),
    H = height();
  const film =
    world.querySelector<HTMLElement>(".film")?.parentElement ?? panel(-1);
  const thanks =
    world.querySelector<HTMLElement>(".credits")?.parentElement ?? panel(-2);
  const build = world.querySelector<HTMLElement>(".making")?.parentElement ?? panel(-3);
  const a = Math.min(
    W - 20,
    small ? Math.min(342, W * 0.72) : Math.max(288, Math.min(410, W * 0.315)),
  );
  const b = Math.min(H - 12, Math.max(205, a / 2 + (small ? 74 : 86)));
  const c = small ? Math.min(320, W * 0.74) : Math.min(362, W * 0.36);
  const h = small ? Math.min(145, H * 0.23) : 187;
  const bottom =
    H - Math.min(skylineHeight(W, H) * 0.35, Math.max(9, H - b - h - 125));
  place(
    film,
    small ? (W - a) / 2 : W - a - 10,
    small ? bottom - b : Math.max(9, H * 0.47 - b),
    a,
    b,
  );
  place(
    thanks,
    small ? (W - c) / 2 : W * 0.18,
    small ? bottom - b - h - 9 : H - h - 24,
    c,
    h,
  );
  const buildWidth = small ? Math.min(W - 16, 330) : Math.min(346, W * 0.37);
  const buildHeight = small ? 155 : 178;
  place(build, small ? (W - buildWidth) / 2 : W - buildWidth - 10,
    small ? Math.max(6, thanks.offsetTop - buildHeight - 10) : film.offsetTop + b + 14,
    buildWidth, buildHeight);
  if (W >= 700 && H < 470) {
    const filmWidth = Math.max(272, Math.min(410, W * 0.35));
    const side = (W - filmWidth - 48) / 2;
    place(film, W - filmWidth - 8, 8, filmWidth, filmWidth / 2 + 86);
    place(thanks, 8, 8, side, 198);
    place(build, side + 24, 8, side, 198);
  }
  build.classList.add("build-window");
  for (const w of [film, thanks, build]) {
    if (w.classList.contains("pinned")) continue;
    w.dataset.keep = "yes";
    w.classList.add("pinned");
    if (w === film) setupScreening(w);
    else rotateCredits(w);
  }
}
const filmPanel = [
  "Shipmas · Andy T",
  "film",
  '<div class="film-controls"><a href="https://x.com/Andy_AJT/status/2133216579362209933" target="_blank" rel="noopener noreferrer">Andy’s post on X ↗</a><button type="button" title="Choose a local film to play on repeat">↻ Loop MP4</button><input type="file" accept="video/mp4,video/webm" hidden></div><video muted loop controls playsinline hidden></video><div class="player"><a href="https://x.com/Andy_AJT/status/2132931214642483390" target="_blank" rel="noopener noreferrer">Watch the film on X ↗</a></div>',
];

function setupScreening(w: HTMLElement): void {
  const picker = w.querySelector("input")!;
  const button = w.querySelector<HTMLButtonElement>(".film-controls button")!;
  const video = w.querySelector("video")!;
  const player = w.querySelector<HTMLElement>(".player")!;
  const stage = document.createElement("div");
  stage.className = "tweet-stage";
  const fit = new ResizeObserver(() => {
    if (!stage.offsetHeight || player.hidden) return;
    const scale = Math.min(
      player.clientWidth / stage.offsetWidth,
      player.clientHeight / stage.offsetHeight,
    );
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  });
  fit.observe(player);
  fit.observe(stage);
  function showPost(): void {
    video.pause();
    if (video.src) URL.revokeObjectURL(video.src);
    video.removeAttribute("src");
    video.hidden = true;
    player.hidden = false;
    button.textContent = "↻ Loop MP4";
    button.title = "Choose a local film to play on repeat";
    picker.value = "";
    embedFilm(player, stage);
  }
  function repeat(file: File): void {
    if (!["video/mp4", "video/webm"].includes(file.type)) {
      button.textContent = "Choose MP4";
      return;
    }
    stage.replaceChildren();
    stage.remove();
    player.hidden = true;
    if (video.src) URL.revokeObjectURL(video.src);
    video.src = URL.createObjectURL(file);
    video.hidden = false;
    video.muted = true;
    video.loop = true;
    button.textContent = "Show tweet";
    button.title = "Stop the loop and return to X";
    void video.play().catch(() => {
      if (video.error) {
        showPost();
        button.textContent = "Retry MP4";
      }
    });
  }
  button.onclick = () => {
    if (video.hidden) picker.click();
    else showPost();
  };
  picker.onchange = () => {
    const file = picker.files?.[0];
    if (file) repeat(file);
  };
  w.ondragover = (e) => e.preventDefault();
  w.ondrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    if (file) repeat(file);
  };
  embedFilm(player, stage);
}
type TweetWidget = {
  widgets: {
    createTweet: (
      id: string,
      node: HTMLElement,
      settings: Record<string, unknown>,
    ) => Promise<HTMLElement | undefined>;
  };
};
function embedFilm(player: HTMLElement, stage: HTMLElement): void {
  const display = (): void => {
    const api = (window as Window & { twttr?: TweetWidget }).twttr;
    if (
      !api?.widgets ||
      !player.isConnected ||
      player.hidden ||
      stage.childElementCount
    )
      return;
    const container = document.createElement("div");
    stage.append(container);
    player.prepend(stage);
    const fallback = player.querySelector("a")!;
    fallback.hidden = false;
    void api.widgets
      .createTweet("2132931214642483390", container, {
        theme: "dark",
        dnt: true,
        conversation: "none",
        width: 400,
        mediaMaxWidth: 400,
      })
      .then((widget) => {
        if (!container.isConnected) return;
        if (widget) fallback.hidden = true;
        else container.remove();
      })
      .catch(() => container.remove());
  };
  const script = document.createElement("script");
  script.src = "https://platform.twitter.com/widgets.js";
  script.onload = display;
  if (
    document.querySelector(
      'script[src="https://platform.twitter.com/widgets.js"]',
    )
  )
    display();
  else document.head.append(script);
}
el("#film").onclick = () => {
  world.querySelector<HTMLButtonElement>(".build-window.min article button")?.click();
  pinWindows();
  el(".film").parentElement!.animate([{ opacity: 0.6 }, { opacity: 1 }], 380);
};
function panel(index: number): HTMLElement {
  const choices = availablePanels();
  const [title, style, body] =
      index === -3 ? makingPanel : index === -2
        ? creditsPanel
        : index === -1
          ? filmPanel
          : choices[index % choices.length],
    w = document.createElement("section");
  w.innerHTML =
    "<article><b>" +
    title +
    '</b><button aria-label="Minimise ' +
    title +
    '">−</button><button aria-label="Close ' +
    title +
    '">×</button></article><aside class="' +
    style +
    '">' +
    body +
    "</aside><u></u>";
  world.append(w);
  w.dataset.panel = String(index % choices.length);
  w.addEventListener(
    "pointerdown",
    () => {
      glide.delete(w);
      w.dataset.keep = "yes";
    },
    true,
  );
  w.onchange = () => (w.dataset.keep = "yes");
  clock();
  const mobile = width() < 720,
    W = width(),
    H = height();
  const [x, y, a, b] =
    index < 0 || index > 2
      ? [W * 0.13 + (index % 8) * 10, H * 0.17 + (index % 8) * 17, 300, 190]
      : mobile
        ? [
            [
              0.05 * W,
              Math.max(8, H * 0.115),
              W * 0.8,
              Math.max(110, H * 0.165),
            ],
            [W * 0.39, H * 0.69, W * 0.56, 143],
            [0.1 * W, H * 0.49, W * 0.68, H * 0.17],
          ][index]
        : [
            [W * 0.13, H * 0.19, W * 0.3, Math.min(H * 0.36, W * 0.16 + 40)],
            [W * 0.51, H * 0.43, W * 0.155, 158],
            [W * 0.45, H * 0.17, W * 0.2, 145],
          ][index];
  place(w, x, y, a, b);
  const focus = () => (w.style.zIndex = String(++z));
  focus();
  w.addEventListener("pointerdown", focus, true);
  const [min, close] = w.querySelectorAll("button");
  min.onclick = () => {
    release(w);
    const small = w.classList.toggle("min");
    min.textContent = small ? "□" : "−";
    min.ariaLabel =
      (small ? "Restore " : "Minimise ") + w.querySelector("b")!.textContent;
  };
  close.onclick = () => {
    release(w);
    w.remove();
  };
  for (const handle of ["article", "u"]) {
    let dx = 0,
      dy = 0;
    const resize = handle === "u";
    gesture(
      w.querySelector(handle)!,
      (e) => {
        dx = e.clientX - (resize ? w.offsetWidth : w.offsetLeft);
        dy = e.clientY - (resize ? w.offsetHeight : w.offsetTop);
      },
      (e) => {
        release(w);
        if (resize)
          place(
            w,
            w.offsetLeft,
            w.offsetTop,
            Math.min(width() - w.offsetLeft - 6, e.clientX - dx),
            Math.min(height() - w.offsetTop - 6, e.clientY - dy),
          );
        else
          place(
            w,
            e.clientX - dx,
            e.clientY - dy,
            w.offsetWidth,
            parseFloat(w.style.height),
          );
      },
      () => {},
    );
  }
  return w;
}
function shuffle(manual = false): void {
  const choices = availablePanels(),
    all = windows(),
    available = all.filter(
      (w) =>
        !w.classList.contains("min") &&
        !w.dataset.keep &&
        !w.querySelector(".bus") &&
        !pets.some((p) => p.base === w),
    );
  if (!available.length) {
    if (manual) panel(next++).dataset.keep = "yes";
    return;
  }
  const w = pick(available),
    options = choices
      .map((_, i) => i)
      .filter((i) => i > 0 && !all.some((v) => Number(v.dataset.panel) === i));
  const index = pick(options.length ? options : choices.map((_, i) => i).filter((i) => i > 0));
  const [title, style, body] = choices[index];
  w.dataset.panel = String(index);
  w.querySelector("b")!.textContent = title;
  const content = w.querySelector("aside")!;
  content.className = style;
  content.innerHTML = body;
  w.querySelectorAll("button").forEach(
    (b, i) => (b.ariaLabel = (i ? "Close " : "Minimise ") + title),
  );
  content.animate(
    [
      { opacity: 0, transform: "translateY(12px)" },
      { opacity: 1, transform: "none" },
    ],
    400,
  );
  clock();
}
el("#shuffle").onclick = () => shuffle(true);
setInterval(() => {
  if (!document.hidden && !demo) shuffle();
}, 18000);
let next = 3;
el("#add").onclick = () => {
  panel(next++).dataset.keep = "yes";
};
function createPet(): Pet {
  const node = document.createElement("button");
  node.className = "pet";
  node.ariaLabel = "Wolly";
  node.innerHTML =
    '<div class="sprite"><svg class="garland" aria-hidden="true" viewBox="0 0 40 40" shape-rendering="crispEdges"><path d="M12 23Q21 35 35 20" fill="none" stroke="#164935" stroke-width="3"/><path d="M12 22Q21 34 35 19" fill="none" stroke="#db2543" stroke-width="2"/><circle cx="14" cy="25" r="1.6" fill="#ffef76"/><circle cx="20" cy="28" r="1.6" fill="#3afef1"/><circle cx="27" cy="27" r="1.6" fill="#ff7994"/><circle cx="33" cy="23" r="1.6" fill="#fff476"/><path d="M18 29h4v3h1v2h-6v-2h1Z" stroke="#78381c" fill="#ffcb32"/><path d="M19 30v2" stroke="white"/></svg></div><small></small><div class="prop"></div>';
  world.append(node);
  const p = {
    node,
    x: width() / 2,
    y: 0,
    vx: 0,
    vy: 0,
    d: 1,
    penguin: 0,
    variant: 15,
    size: width() < 720 ? 60 : 80,
    state: "Fall",
    age: 0,
    limit: 0,
    base: null as HTMLElement | null,
    ignore: null as HTMLElement | null,
    bubble: 0,
    cool: 0,
  };
  let dx = 0,
    dy = 0,
    last = 0,
    travel = 0;
  const samples: { x: number; y: number; t: number }[] = [];
  node.oncontextmenu = (e) => {
    e.preventDefault();
    selected = p;
    menu.hidden = false;
  };
  node.onclick = (e) => {
    if (!e.detail) {
      selected = p;
      menu.hidden = false;
    }
  };
  gesture(
    node,
    (e) => {
      selected = p;
      stop();
      travel = 0;
      dx = e.clientX - p.x;
      dy = e.clientY - p.y;
      last = performance.now();
      samples.splice(0, samples.length, { x: p.x, y: p.y, t: last });
      action(p, "Drag");
      p.vx = p.vy = 0;
    },
    (e) => {
      const now = performance.now();
      last = now;
      const x = e.clientX - dx,
        y = e.clientY - dy;
      travel += Math.hypot(x - p.x, y - p.y);
      samples.push({ x, y, t: now });
      while (samples.length > 2 && samples[1].t <= now - 80) samples.shift();
      const first = samples[0],
        elapsed = now - first.t;
      if (elapsed >= 8) {
        p.vx = ((x - first.x) * 1000) / (3 * elapsed);
        p.vy = ((y - first.y) * 1000) / (3 * elapsed);
      }
      p.x = x;
      p.y = y;
    },
    () => {
      if (travel < 5) {
        delight(p);
        return;
      }
      if (performance.now() - last > 80) p.vx = p.vy = 0;
      action(p, "Toss");
      effect(p.x, p.y, "♥");
    },
  );
  pets.push(p);
  return p;
}
interface Pet {
  node: HTMLButtonElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  d: number;
  penguin: number;
  variant: number;
  size: number;
  state: string;
  age: number;
  limit: number;
  base: HTMLElement | null;
  ignore: HTMLElement | null;
  bubble: number;
  cool: number;
}
const pets: Pet[] = [];
let selected: Pet;
function say(p: Pet, msg: string): void {
  p.node.querySelector("small")!.textContent = msg;
  p.bubble = 2;
}
function release(w: HTMLElement): void {
  for (const p of pets)
    if (p.base === w) {
      p.ignore = w;
      action(p, "Slip");
    }
}
function perch(p: Pet, w: HTMLElement | null): void {
  p.base = w;
  p.ignore = null;
  p.x = w ? w.offsetLeft + w.offsetWidth / 2 : width() / 2;
  p.y = w ? w.offsetTop : height();
  p.d = 1;
  action(p, "Walk");
}
const airborne = [
  "Happy hop",
  "Fall",
  "Jump",
  "Toss",
  "Flip",
  "Drop",
  "Slip",
  "Through",
];
const tricks = [
  "Happy hop",
  "Walk",
  "Run",
  "Sit",
  "Sleep",
  "Jump",
  "Flip",
  "Climb",
  "Sing",
  "Talk",
  "Snack",
  "Bath",
  "Black sheep",
  "Pee",
  "Drop",
  "Through",
];
function delight(p: Pet): void {
  p.cool = 4;
  action(p, "Happy hop");
  p.vx = 0;
  p.vy = (-90 * p.size) / 40;
  say(
    p,
    pick(
      p.penguin
        ? ["Waddle!", "Ice to meet you!"]
        : ["Baaa!", "Ewe found me!", "Whee!"],
    ),
  );
  effect(p.x, p.y - p.size * 0.4, "♥");
  ding(820);
}
function separateFlock(): void {
  const stationary = ["Climb", "Ceiling", "Descend", "Drag"];
  for (let i = 0; i < pets.length; i++) {
    const p = pets[i];
    for (let j = i + 1; j < pets.length; j++) {
      const q = pets[j];
      if (
        p.base !== q.base ||
        Math.abs(p.y - q.y) >= 2 ||
        airborne.includes(p.state) ||
        airborne.includes(q.state) ||
        stationary.includes(p.state) ||
        stationary.includes(q.state)
      )
        continue;
      // Leave a visible gap between the artwork, not only the hit boxes.
      const separation = (p.size + q.size) * 0.75;
      if (Math.abs(q.x - p.x) >= separation) continue;
      const baseLeft = p.base?.offsetLeft ?? 0;
      const baseRight = baseLeft + (p.base?.offsetWidth ?? width());
      const radius = Math.max(p.size, q.size) * 0.5;
      const centerMin = baseLeft + radius + separation * 0.5;
      const centerMax = baseRight - radius - separation * 0.5;
      if (centerMin > centerMax) continue;
      const direction = p.x <= q.x ? 1 : -1;
      const center = clamp((p.x + q.x) * 0.5, centerMax, centerMin);
      p.x = center - direction * separation * 0.5;
      q.x = center + direction * separation * 0.5;
      for (const sheep of [p, q]) {
        transfers.get(sheep)?.cancel();
        positions.delete(sheep);
        render(sheep);
      }
    }
  }
}
function greetFlock(): void {
  if (pets.length < 2) return;
  separateFlock();
  if (demo) return;
  for (const p of pets) {
    if (!["Walk", "Run", "Brake"].includes(p.state)) continue;
    const q = pets.find(
      (other) =>
        other !== p &&
        other.base === p.base &&
        Math.abs(other.y - p.y) < 2 &&
        [
          "Walk",
          "Run",
          "Brake",
          "Sit",
          "Sleep",
          "Meet",
          "Turn",
          "Curious",
        ].includes(other.state) &&
        (other.x - p.x) * p.d >= 0 &&
        Math.abs(other.x - p.x) < (p.size + other.size) * 0.48,
    );
    if (!q) continue;
    const facing = p.x <= q.x ? 1 : -1;
    if (q.state === "Sleep" && p.cool <= 0) {
      action(p, "Sleep");
      p.variant = q.variant;
      continue;
    }
    if (p.cool > 0 || q.cool > 0 || q.state === "Meet" || q.state === "Sleep") {
      p.d = -facing;
      action(p, "Turn");
      p.limit = 0.6;
      continue;
    }
    for (const sheep of [p, q]) {
      sheep.d = sheep === p ? facing : -facing;
      sheep.cool = 6;
      action(sheep, "Meet");
      sheep.limit = sheep === p ? 1.65 : 2.05;
      sheep.bubble = 0;
    }
    effect((p.x + q.x) / 2, p.y - Math.max(p.size, q.size) * 0.93, "♥");
    ding(520);
  }
}

function addFriend(p: Pet): Pet {
  const friend = createPet();
  if (
    demo ||
    airborne.includes(p.state) ||
    !["Walk", "Run", "Sit", "Sleep", "Turn", "Curious"].includes(p.state)
  )
    return friend;
  const left = (p.base?.offsetLeft ?? 0) + friend.size / 2;
  const right = left + (p.base?.offsetWidth ?? width()) - friend.size;
  const gap = (p.size + friend.size) * 0.52;
  for (const side of [p.d, -p.d]) {
    const x = p.x + side * (gap + friend.size * 0.55);
    if (
      x < left ||
      x > right ||
      pets.some(
        (q) =>
          q !== friend &&
          q.base === p.base &&
          Math.abs(q.x - x) < (q.size + friend.size) * 0.5,
      )
    )
      continue;
    perch(friend, p.base);
    friend.x = x;
    friend.d = -side;
    if (p.state !== "Sleep") {
      p.d = side;
      action(p, "Walk");
      p.cool = 0;
    }
    break;
  }
  return friend;
}
function transform(p: Pet, seconds: number): void {
  if (!reduced.matches)
    snowSpiral(world, { x: p.x, y: p.y - p.size * 0.5 }, p.size * 1.18);
  p.penguin = seconds;
  p.node.classList.toggle("penguin", seconds > 0);
  effect(p.x, p.y, "❄");
  ding(seconds ? 760 : 510);
}
function action(p: Pet, s: string): void {
  if (enabled) sheepSounds.play(s, audio, mode === "cute", duckChoir);
  if (s === "Penguin") {
    transform(p, p.penguin ? 0 : 14);
    return;
  }
  if (s === "Black sheep") {
    if (p.penguin) transform(p, 0);
    const left = p.base?.offsetLeft ?? 0;
    const right = left + (p.base?.offsetWidth ?? width());
    if (right - left < p.size * 2.1) perch(p, null);
    const start = p.base?.offsetLeft ?? 0;
    const end = start + (p.base?.offsetWidth ?? width());
    p.d = p.x - start > end - p.x ? -1 : 1;
    const prop = p.node.querySelector<HTMLElement>(".prop")!;
    prop.style.left = p.d * 125 + "%";
    prop.style.transform = `scaleX(${-p.d})`;
    const room = Math.min(2.48, (end - start) / p.size - 1);
    p.x = clamp(
      p.x,
      end - p.size * (p.d > 0 ? 1.5 : 0.5),
      start + p.size * (p.d < 0 ? 1.5 : 0.5),
    );
    p.node.dataset.room = String(
      Math.max(
        1,
        Math.min(room, (p.d > 0 ? end - p.x : p.x - start) / p.size - 0.5),
      ),
    );
  }
  if (s === "Sleep") p.variant = pick([15, 17, 19]);
  p.state = s;
  p.age = 0;
  p.limit =
    (
      {
        Over: 0.6,
        Walk: 8.4,
        Run: 3.05,
        Sleep: 9 + Math.random() * 7,
        Snack: 5.1,
        Bath: 4,
        Peek: 1.44,
        "Black sheep": greetingLength,
      } as Record<string, number>
    )[s] ?? 3;
  if (airborne.includes(s) || s === "Drag") {
    if (s === "Drop" || s === "Through") p.ignore = p.base;
    p.base = null;
    if (s !== "Toss") {
      p.vy = s === "Jump" || s === "Flip" ? (-150 * p.size) / 40 : 0;
      p.vx = ["Fall", "Slip", "Through"].includes(s)
        ? 0
        : (p.d * 100 * p.size) / 40;
    }
    if (s === "Jump" || s === "Flip") {
      effect(p.x, p.y);
      ding(470);
    }
  }
  if (s === "Sing") {
    say(p, "♫ Baa baa ♪");
    if (enabled) voice.sing();
  }
  if (s === "Talk") {
    const msg = pick(["Fleece Navidad!", "Baa humbug!", "Wool you play?"]);
    say(p, msg);
    if (enabled && window.speechSynthesis)
      speechSynthesis.speak(new SpeechSynthesisUtterance(msg));
  }
  if (s === "Climb") {
    const w = windows()
      .filter(
        (w) => !w.classList.contains("min") && w.offsetLeft > p.size * 0.4,
      )
      .sort(
        (a, b) => Math.abs(a.offsetLeft - p.x) - Math.abs(b.offsetLeft - p.x),
      )[0];
    p.base = w || null;
    p.d = w ? -1 : 1;
    p.x = w ? w.offsetLeft - p.size * 0.49 : p.size * 0.5;
    p.y = w ? w.offsetTop + w.offsetHeight : height();
  }
}
function fly(p: Pet, dt: number): void {
  const old = p.y,
    r = p.size / 2;
  const gravity = p.state === "Toss" ? 1.5 / 0.03 ** 2 : (200 * p.size) / 40;
  p.y += p.vy * dt + 0.5 * gravity * dt * dt;
  p.vy += gravity * dt;
  p.x += p.vx * dt;
  if (p.x < r || p.x > width() - r) {
    const edge = p.x < r ? r : width() - r;
    p.x = edge - (p.x - edge) * 0.3;
    p.vx *= -0.3;
    p.d = Math.sign(p.vx) || 1;
  }
  if (p.y < r * 2 && p.vy < 0) {
    p.vy *= -0.35;
  }
  const w = windows()
    .filter(
      (w) =>
        p.state !== "Through" &&
        !w.dataset.closing &&
        !glide.has(w) &&
        w !== p.ignore &&
        !w.classList.contains("min") &&
        old <= w.offsetTop &&
        p.y >= w.offsetTop &&
        p.x >= w.offsetLeft &&
        p.x <= w.offsetLeft + w.offsetWidth,
    )
    .sort(
      (a, b) => a.offsetTop - b.offsetTop || +b.style.zIndex - +a.style.zIndex,
    )[0];
  if (!w && p.y < height()) return;
  p.y = w ? w.offsetTop : height();
  p.ignore = null;
  if (p.vy > 260) {
    effect(p.x, p.y);
    ding(p.vy > 660 ? 140 : 280);
  }
  if (p.state === "Toss" && p.vx) p.d = Math.sign(p.vx);
  const hard = p.vy > (p.state === "Toss" ? 40 / 0.03 : 510);
  p.base = w || null;
  action(p, hard ? "Crash" : "Land");
  p.limit = hard ? 1.6 : 1.15;
}
function step(p: Pet, dt: number): void {
  p.age += dt;
  p.cool -= dt;
  p.bubble -= dt;
  if (p.penguin > 0 && (p.penguin -= dt) <= 0) transform(p, 0);
  const r = p.size * 0.5,
    s = p.state,
    scale = p.size / 40,
    climb = (2 * scale) / 0.15;
  if (airborne.includes(s)) fly(p, dt);
  else if (s === "Climb") {
    p.y -= dt * climb;
    if (p.y <= (p.base?.offsetTop ?? 2 * r)) {
      if (p.base) {
        p.y = p.base.offsetTop;
        p.x = p.base.offsetLeft + r;
        p.d = 1;
        action(p, "Walk");
      } else {
        p.d = p.x < width() / 2 ? 1 : -1;
        action(p, "Ceiling");
      }
    }
  } else if (s === "Ceiling") {
    p.x += p.d * dt * climb;
    if (p.d > 0 ? p.x >= width() - r : p.x <= r) action(p, "Descend");
  } else if (s === "Descend") {
    p.y += dt * climb;
    if (p.y >= height()) {
      p.d = p.x < width() / 2 ? 1 : -1;
      action(p, "Over");
    }
  } else if (s === "Walk" || s === "Run" || s === "Brake") {
    const left = (p.base?.offsetLeft ?? 0) + r,
      right = left + (p.base?.offsetWidth ?? width()) - 2 * r;
    const phase =
      s === "Run"
        ? Math.min(1, p.age / 1.25)
        : s === "Brake"
          ? Math.max(0, 1 - p.age / 1.45)
          : 0;
    p.x += (dt * p.d * scale * (2 + 8 * phase)) / (0.2 - 0.1 * phase);
    if (p.x < left || p.x > right) {
      p.x = clamp(p.x, right, left);
      if (!demo && !p.base && Math.random() < 0.55) {
        const side = p.x < width() / 2 ? 1 : -1;
        action(p, "Climb");
        p.d = side;
        p.y = height();
        p.base = null;
        p.x = p.d > 0 ? r : width() - r;
      } else if (!demo && p.base && Math.random() < 0.28) action(p, "Peek");
      else {
        p.d *= -1;
        action(p, "Turn");
        p.limit = 1.2;
      }
    }
  }
  if (
    !airborne.includes(p.state) &&
    !["Climb", "Drag", "Ceiling", "Descend"].includes(p.state) &&
    p.age > p.limit
  ) {
    if (p.state === "Meet") {
      p.d *= -1;
      action(p, "Turn");
      p.limit = 0.62;
    } else if (p.state === "Peek") action(p, "Drop");
    else if (p.state === "Sit") action(p, "Sleep");
    else if (p.state === "Sleep") {
      action(p, "Wake");
      p.limit = 1.1;
    } else if (p.state === "Run") {
      action(p, "Brake");
      p.limit = 1.45;
    } else if (p.state === "Walk") {
      if (!demo && !p.penguin && Math.random() < 0.12) transform(p, 14);
      action(
        p,
        pick([
          "Walk",
          "Walk",
          "Walk",
          "Walk",
          "Run",
          "Sit",
          "Sleep",
          "Jump",
          "Climb",
          "Snack",
          "Bath",
          "Black sheep",
          "Flip",
          "Pee",
        ]),
      );
    } else action(p, "Walk");
  }
  p.x = clamp(p.x, width() - r, r);
  p.y = clamp(p.y, height(), 2 * r);
  render(p);
}

type Position = { x: number; y: number };
const positions = new WeakMap<Pet, Position>();
const transfers = new WeakMap<Pet, Animation>();
function position(p: Pet, feet: number): void {
  const node = p.node;
  const x = p.x - p.size / 2,
    y = p.y - feet;
  const previous = positions.get(p);
  const dragging = p.state === "Drag";
  if (dragging) transfers.get(p)?.cancel();
  if (previous && !dragging && !reduced.matches) {
    const dx = previous.x - x,
      dy = previous.y - y,
      distance = Math.hypot(dx, dy);
    if (distance > Math.max(32, p.size * 0.48)) {
      const active = transfers.get(p);
      const offset =
        active?.playState === "running"
          ? new DOMMatrix(getComputedStyle(node).transform)
          : new DOMMatrix();
      active?.cancel();
      const animation = node.animate(
        [
          {
            transform:
              "translate3d(" +
              (dx + offset.m41) +
              "px," +
              (dy + offset.m42) +
              "px,0)",
          },
          { transform: "translate3d(0,0,0)" },
        ],
        {
          duration: Math.min(680, 260 + distance * 0.5),
          easing: "cubic-bezier(.32,0,.22,1)",
        },
      );
      transfers.set(p, animation);
    }
  }
  positions.set(p, { x, y });
  if (node.style.width !== p.size + "px")
    node.style.width = node.style.height = p.size + "px";
  node.style.translate = x + "px " + y + "px";
}
const trails = new WeakMap<Pet, ReturnType<typeof constellation>>();
function traceFlight(p: Pet): void {
  const active = trails.get(p);
  if (
    !reduced.matches &&
    ["Jump", "Flip", "Happy hop", "Toss"].includes(p.state)
  ) {
    const trace = active ?? constellation(world);
    if (!active) trails.set(p, trace);
    trace({ x: p.x, y: p.y - p.size * 0.45 });
  } else if (active) {
    active(null);
    trails.delete(p);
  }
}
function render(p: Pet): void {
  traceFlight(p);
  const meeting = p.state === "Meet";
  const phase = meeting
    ? clamp((p.age - (p.limit > 1.8 ? 0.61 : 0.1)) / 0.72, 1)
    : 0;
  const nod = reduced.matches ? 0 : Math.sin(Math.PI * phase);
  if (meeting || p.node.style.getPropertyValue("--greeting")) {
    if (meeting)
      p.node.style.setProperty(
        "--greeting",
        p.d * nod * p.size * 0.03 + "px " + nod * p.size * 0.055 + "px",
      );
    else p.node.style.removeProperty("--greeting");
  }
  const { state: s, size: n, age: a, d } = p;
  const outfit = p.node.firstElementChild as HTMLElement;
  const style = ["Walk", "Run", "Turn", "Brake", "Meet"].includes(s)
    ? "side"
    : ["Sit", "Sing", "Talk", "Happy hop", "Curious", "Jump"].includes(s)
      ? "front"
      : "hidden";
  if (outfit.dataset.trim !== style) outfit.dataset.trim = style;
  if (p.penguin) {
    p.node.querySelector<HTMLElement>(".prop")!.hidden = true;
    const beat = Math.floor(a * 5) % 2;
    const frame =
      s === "Drag"
        ? 7
        : s === "Sleep"
          ? 5
          : s === "Run"
            ? 2
            : s === "Walk" || s === "Turn"
              ? beat
              : airborne.includes(s)
                ? p.vy > 0
                  ? 6
                  : 3
                : 4;
    const sprite = p.node.firstElementChild as HTMLElement;
    position(p, n * [0.84, 0.84, 0.8, 0.8, 0.88, 0.88, 0.8, 0.74][frame]);
    sprite.style.backgroundPosition =
      ((frame % 4) * 100) / 3 + "% " + (frame > 3 ? 100 : 0) + "%";
    sprite.style.transform =
      "scaleX(" +
      -d +
      ") rotate(" +
      (s === "Walk" ? (beat ? 4 : -4) : 0) +
      "deg)";
    if (p.bubble <= 0) p.node.querySelector("small")!.textContent = "";
    return;
  }
  if (document.documentElement.classList.contains("original")) {
    const lift = s === "Sing" ? Math.abs(Math.sin(a * 10)) * 9 : 0;
    position(p, n + lift);
    animateSheep(
      p.node,
      meeting ? "Walk" : s,
      meeting ? 0 : a,
      d,
      p.vy,
      p.variant,
    );
    if (p.bubble <= 0)
      p.node.querySelector("small")!.textContent =
        s === "Sleep" ? "z".repeat(1 + (Math.floor(a * 2) % 3)) : "";
    return;
  }
  const moving = ["Walk", "Run", "Climb", "Ceiling", "Descend"].includes(s);
  const beat = Math.floor(a * (s === "Run" ? 10 : 6)) % 2;
  const frame = moving
    ? s === "Run"
      ? 2 + beat
      : beat
    : s === "Drag"
      ? 7
      : s === "Sleep"
        ? 5
        : airborne.includes(s)
          ? p.vy > 0
            ? 6
            : 3
          : 4;
  const angle =
    s === "Flip"
      ? a * 390 * d
      : s === "Climb"
        ? -90 * d
        : s === "Ceiling"
          ? 180
          : s === "Descend"
            ? 90 * d
            : s === "Peek"
              ? 25 * d
              : s === "Toss"
                ? Math.sin(a * 8) * 22
                : 0;
  const bounce = moving
    ? beat * 3
    : s === "Sing"
      ? Math.abs(Math.sin(a * 10)) * 10
      : 0;
  position(
    p,
    n * [0.83, 0.83, 0.78, 0.72, 0.81, 0.79, 0.78, 0.87][frame] + bounce,
  );
  const sprite = p.node.firstElementChild as HTMLElement;
  sprite.style.backgroundPosition =
    ((frame % 4) * 100) / 3 + "% " + (frame > 3 ? 100 : 0) + "%";
  sprite.style.transform =
    "rotate(" +
    angle +
    "deg) scale(" +
    d * (s === "Turn" ? Math.cos(a * 10) : 1) +
    "," +
    (s === "Land" ? 0.8 : s === "Sleep" ? 1 + 0.04 * Math.sin(a * 3) : 1) +
    ")";
  if (p.bubble <= 0)
    p.node.querySelector("small")!.textContent =
      s === "Sleep" ? "z".repeat(1 + (Math.floor(a * 2) % 3)) : "";
  const prop = p.node.querySelector<HTMLElement>(".prop")!;
  prop.textContent =
    s === "Bath"
      ? "🛁"
      : s === "Snack"
        ? a < 1.6
          ? "🌼"
          : "🌱"
        : s === "Black sheep"
          ? "🐏"
          : s === "Pee"
            ? "💦"
            : "";
  prop.style.left =
    (s === "Bath" ? 50 : s === "Pee" ? 50 - d * 40 : 50 + d * 45) + "%";
  prop.style.filter = s === "Black sheep" ? "brightness(.3)" : "";
  prop.style.transform = "translateY(" + Math.sin(a * 7) * 4 + "px)";
}
const hint = "Tap Wolly for a hop or drag to toss";
let mode: "demo" | "tour" | "cute" | null = null;
let tourWindow: HTMLElement | undefined;
function clearGuide(): void {
  tour.close();
  if (tourWindow?.isConnected) retire(tourWindow);
  tourWindow = undefined;
}
let demo = 0,
  stage = 0,
  platform: HTMLElement | undefined;
function stop(): void {
  clearTimeout(demo);
  clearGuide();
  mode = null;
  el("#tour").ariaPressed = "false"; el("#cute").ariaPressed = "false";
  if (platform?.isConnected) {
    release(platform);
    platform.remove();
  }
  platform = undefined;
  demo = 0;
  stage = 0;
  status.textContent = hint;
  el("#demo").textContent = "▶ Demo";
}
function reset(): void {
  stop();
  windows()
    .filter((w) => !w.classList.contains("pinned"))
    .forEach((w) => w.remove());
  pets.splice(0).forEach((p) => {
    trails.get(p)?.(null);
    p.node.remove();
  });
  nextChange = 6;
  glide.clear();
  next = 3;
  const w = panel(0);
  if (width() >= 720) panel(1);
  if (width() >= 960) panel(2);
  pinWindows();
  windows()
    .filter((window) => !window.classList.contains("pinned"))
    .forEach((window) => window.classList.add("min"));
  world.querySelector<HTMLElement>(".making")?.parentElement?.classList.add("min");
  selected = createPet();
  perch(selected, width() < 720 ? el(".making").parentElement : w);
  selected.d = -1;
  menu.hidden = true;
}
function doTrick(s: string): void {
  const p = selected;
  if (s === "Happy hop") {
    delight(p);
    return;
  }
  if (s === "Add sheep") {
    selected = addFriend(p);
    return;
  }
  if (s === "Remove") {
    action(p, "Remove");
    render(p);
    p.node.animate(
      [{ opacity: 1 }, { opacity: 0, transform: "translateY(-48px)" }],
      440,
    ).onfinish = () => p.node.remove();
    pets.splice(pets.indexOf(p), 1);
    selected = pets[0] ?? createPet();
    return;
  }
  if (s === "Sync") {
    pets.forEach((q, i) => {
      perch(q, null);
      q.x = ((i + 1) * width()) / (pets.length + 1);
      action(q, "Jump");
    });
    return;
  }
  if (s === "Size") {
    p.size = p.size >= 120 ? 40 : p.size + 40;
    return;
  }
  if (!airborne.includes(s) && !p.base && p.y < height()) perch(p, null);
  action(p, s);
}
for (const s of ["Penguin", ...tricks, "Add sheep", "Sync", "Size", "Remove"]) {
  const b = document.createElement("button");
  b.textContent = s;
  b.onclick = () => {
    stop();
    doTrick(s);
    menu.hidden = true;
  };
  menu.append(b);
}
el("#tricks").onclick = () => (menu.hidden = !menu.hidden);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    menu.hidden = true;
    stop();
  }
});
el("#call").onclick = () => {
  stop();
  perch(selected, windows().find((w) => !w.matches(".min,.pinned")) ?? null);
  say(selected, "Baa!");
  ding();
};
el("#reset").onclick = reset;
const target = (selector: string): (() => Element | null) => () => document.querySelector(selector);
const latestTarget = (selector: string): (() => Element | null) => () => {
  const matches = document.querySelectorAll(selector);
  return matches[matches.length - 1] ?? null;
};
const tourPet = () => selected?.node ?? null;
const tourLedged = () => tourWindow?.isConnected ? tourWindow : null;
const tourTitle = () => tourWindow?.querySelector("article") ?? null;
function tourPanel(): HTMLElement {
  if (!tourWindow?.isConnected) {
    tourWindow = panel(3);
    tourWindow.dataset.keep = "yes";
  }
  return tourWindow;
}
const guide: TourStep[] = [
  { title: "Welcome to Wolly", text: "Welcome to snowy London. I’ll show you how Wolly explores this little desktop. You can pause, go back, or skip ahead at any time.", target: target("main") },
  { title: "Create a window", text: "These windows are real platforms for Wolly. The New window button adds one to the desktop. I’ve opened a temporary North Pole window for our tour.", target: tourLedged, enter: () => { tourPanel(); } },
  { title: "Move the title bar", text: "Drag a title bar to move a window. Watch our tour window slide across the desktop. Wolly can fall when the edge moves away.", target: tourTitle, enter: () => { const w = tourPanel(); perch(selected,w); moveWindow(w, width()*.52, height()*.38); } },
  { title: "Resize a window", text: "Drag the striped corner to resize. A wider window gives Wolly more room to walk. Watch this one grow.", target: tourLedged, enter: () => { const w = tourPanel(); place(w,w.offsetLeft,w.offsetTop,Math.min(width()*.85,420),Math.min(height()*.4,230)); } },
  { title: "Minimise and restore", text: "The minus button folds a window up. Its square button restores it. I’ll fold and reopen our tour window so you can see both states.", target: tourTitle, enter: () => { const w = tourPanel(); const b = w.querySelector("button")!; if (!w.classList.contains("min")) b.click(); const t = window.setTimeout(() => { if (w.isConnected && w.classList.contains("min")) b.click(); },1600); return () => { clearTimeout(t); if (w.isConnected && w.classList.contains("min")) b.click(); }; } },
  { title: "Walking and climbing", text: "Wolly follows window edges and climbs their sides. Here’s a climb onto our window. Tap Wolly yourself later to give them a happy hop.", target: tourPet, enter: () => { const w = tourPanel(); selected.base = null; selected.x = w.offsetLeft-30; selected.y = w.offsetTop+w.offsetHeight; action(selected,"Climb"); } },
  { title: "Gravity takes over", text: "When a platform moves away, Wolly falls and lands on the next surface. Watch the window move out from underneath our sheep.", target: tourPet, enter: () => { const w = tourPanel(); perch(selected,w); const t = window.setTimeout(() => { if (w.isConnected && selected.base === w) moveWindow(w,Math.max(6,w.offsetLeft-150),Math.min(height()-w.offsetHeight-6,w.offsetTop+100)); },900); return () => clearTimeout(t); } },
  { title: "Close a window", text: "The cross closes a window. Wolly can fall when their platform disappears. I’ll close only the temporary window we created for this tour.", target: tourPet, enter: () => { const w = tourPanel(); perch(selected,w); const t = window.setTimeout(() => { if (w.isConnected) retire(w); },1100); return () => clearTimeout(t); } },
  { title: "Call and interact", text: "Call Wolly brings your sheep back. Tap them for a hop, or drag and release to toss them. Try it after the tour.", target: tourPet, enter: () => { perch(selected,null); delight(selected); } },
  { title: "Sheep tricks", text: "The Tricks menu lets you choose a nap, snack, flip, climb, song or another sheep. Wolly is taking a short nap now.", target: target("#tricks"), enter: () => { perch(selected,null); action(selected,"Sleep"); } },
  { title: "A penguin in London", text: "Choose Penguin from Tricks to turn Wolly into a little winter visitor. The costume wears off by itself.", target: tourPet, enter: () => { perch(selected,null); transform(selected,12); action(selected,"Sit"); } },
  { title: "Cute things", text: "Cute things runs a short collection of Wolly’s hops, snacks, naps and songs. Here’s a preview of a happy hop.", target: target("#cute"), enter: () => { if (selected.penguin) transform(selected,0); perch(selected,null); delight(selected); } },
  { title: "London comes alive", text: "The London Eye turns, the moon and stars drift, and lights shimmer in the houses. Watch the bus and ferry travel through the scene.", target: target("main canvas") },
  { title: "Hear Big Ben", text: "On the London hour, Westminster chimes and Big Ben strikes. A distant church bell follows. Here’s a short preview of the bells.", target: target("main"), enter: () => bigBen(1, true) },
  { title: "Santa’s sleigh", text: "Santa, elves and reindeer visit in different groups. Watch this sleigh cross the sky, with its reindeer leading the way.", target: latestTarget(".holiday-visitor"), enter: () => visitLondon(world,visits[1],reduced.matches) },
  { title: "The Three Kings", text: "The kings look for the three bright stars of Orion’s Belt, Alnitak, Alnilam and Mintaka. Watch them pause and look up.", target: latestTarget(".king-procession"), enter: () => visitLondon(world,visits[8],reduced.matches) },
  { title: "Codex friends", text: "Official Codex pets glide past with their names. This is Dewey, one of the companions you may spot during free play.", target: latestTarget(".codex-flyby"), enter: () => flyCodexFriend(world,reduced.matches,1) },
  { title: "Community and credits", text: "The Community window rotates thank-yous from builders. Making Wolly tells the story of the models, artwork and code. Use Panels to bring these windows back.", target: target(".credits") , enter: () => { pinWindows(); } },
  { title: "The film window", text: "The Shipmas panel links to Andy’s film. You can also choose a local MP4 to loop. Panels restores the film and the other pinned windows.", target: target(".film") },
  { title: "The distant choir", text: "Choir plays five carols from the direction of St Paul’s. Use the slider to set the volume and the skip button for the next song.", target: target("#volume"), enter: () => { playMusic(true); } },
  { title: "Sound and special effects", text: "Sound controls Wolly’s bleats, vehicle horns and effects. The ferry’s horn sends visible ripples through the air. Tap the sky for fireworks.", target: target("#sound"), enter: () => { citySound("ferry"); } },
  { title: "Your turn", text: "That’s the desktop. Demo runs a longer show, and free play lets Wolly and the windows wander naturally. Replay this tour whenever you like.", target: target("#demo") },
];
const tour = createDesktopTour({
  steps: guide, voiceEnabled: () => enabled,
  onNarrating: (on) => { narrating = on; syncChoirLevel(); },
  onExit: () => { stop(); el("#tour").focus(); },
});
el("#tour").onclick = () => {
  if (mode === "tour") { stop(); return; }
  stop(); mode = "tour"; demo = -1; el("#tour").ariaPressed = "true"; menu.hidden = true; tour.start();
};
const cuteActions = ["Happy hop","Snack","Sit","Sleep","Sing","Curious","Flip","Bath","Penguin","Happy hop"];
function cuteStep(): void {
  const name = cuteActions[stage++];
  if (!name) { stop(); return; }
  status.textContent = "Cute things · " + name;
  if (!selected.base && !["Happy hop","Flip","Penguin"].includes(name)) perch(selected,null);
  if (name === "Happy hop") delight(selected);
  else if (name === "Penguin") { transform(selected,6); say(selected,"Waddle!"); }
  else { action(selected,name); effect(selected.x,selected.y-selected.size*.5,"♥"); }
  demo = window.setTimeout(cuteStep, name === "Sleep" ? 4800 : 3200);
}
el("#cute").onclick = () => {
  if (mode === "cute") { stop(); return; }
  stop(); mode = "cute"; el("#cute").ariaPressed = "true"; menu.hidden = true; cuteStep();
};
const show = [
  "Walk",
  "Happy hop",
  "Run",
  "Sit",
  "Sleep",
  "Wake up",
  "Jump",
  "Flip",
  "Climb",
  "Move window",
  "Toss",
  "Wall climb",
  "Ceiling",
  "Descend",
  "Snack",
  "Bath",
  "Black sheep",
  "Pee",
  "Talk",
  "Sing",
  "Drop",
  "Through",
  "Add sheep",
  "Sync",
  "Size",
  "Remove",
  "Close window",
  "Shuffle",
  "Penguin",
  "Snowflake",
  "Home for Christmas",
];
function scene(): void {
  const name = show[stage++],
    p = selected;
  if (!name) {
    stop();
    return;
  }
  status.textContent = stage + "/" + show.length + " · " + name;
  const w = windows().find((w) => !w.matches(".min,.pinned")) ?? panel(0);
  if (name === "Happy hop") {
    perch(p, w);
    delight(p);
  } else if (name === "Shuffle") {
    shuffle(true);
  } else if (name === "Penguin") {
    if (!p.base) perch(p, w);
    transform(p, 7);
    say(p, "Missed my ferry…");
  } else if (name === "Snowflake") {
    action(p, "Sit");
    effect(p.x, p.y, "❄");
    say(p, "Is that my bus?");
  } else if (name === "Home for Christmas") {
    const bus =
      windows().find(
        (w) => w.querySelector(".bus") && !w.classList.contains("min"),
      ) ?? panel(0);
    bus.style.zIndex = String(++z);
    bus.classList.add("homecoming");
    bus.onanimationend = () => bus.classList.remove("homecoming");
    perch(p, bus);
    action(p, "Sit");
    say(p, "Home for Christmas!");
    effect(p.x, p.y, "♥");
    if (enabled) voice.sing();
  } else if (name === "Move window" || name === "Close window") {
    platform = platform?.isConnected ? platform : panel(3);
    perch(p, platform);
    const target = platform;
    setTimeout(() => {
      if (demo && target.isConnected) {
        release(target);
        if (name === "Close window") retire(target);
        else moveWindow(target, 6, height() * 0.6);
      }
    }, 750);
  } else if (name === "Wake up") {
    say(p, "Morning!");
    action(p, "Wake");
    p.limit = 1.2;
  } else if (name === "Wall climb") {
    action(p, "Climb");
    p.base = null;
    p.x = p.size * 0.5;
    p.y = p.size * 1.68;
    p.d = 1;
  } else if (name === "Ceiling") {
    p.y = p.size;
    p.d = 1;
    action(p, name);
  } else if (name === "Descend") {
    p.d = 1;
    p.x = width() - p.size * 0.5;
    p.y = Math.max(p.size, height() - p.size * 0.7);
    action(p, name);
  } else if (name === "Toss") {
    p.x = width() * 0.2;
    p.y = height() * 0.45;
    p.vx = width() * 0.68;
    p.vy = -350;
    action(p, name);
  } else {
    if (
      ["Walk", "Run", "Sit", "Snack", "Drop", "Through"].includes(name) &&
      p.base !== w
    )
      perch(p, w);
    doTrick(name);
    if (name === "Climb")
      p.y = Math.min(p.y, (p.base?.offsetTop ?? p.size) + p.size * 0.75);
  }
  demo = window.setTimeout(
    scene,
    name === "Black sheep"
      ? greetingLength * 1000
      : name === "Descend"
        ? 2600
        : name === "Climb"
          ? 3300
          : 2200,
  );
}
el("#demo").onclick = () => {
  if (mode === "demo") { stop(); return; }
  stop(); mode = "demo";
  menu.hidden = true;
  el("#demo").textContent = "■ Stop";
  scene();
};
world.addEventListener("pointermove", (e) => {
  if (e.buttons || demo) return;
  for (const p of pets)
    if (
      ["Walk", "Sleep", "Sit"].includes(p.state) &&
      p.cool <= 0 &&
      Math.hypot(
        p.x - e.clientX,
        p.y - e.clientY + world.offsetTop + p.size / 2,
      ) < 85
    ) {
      p.d = e.clientX < p.x ? -1 : 1;
      p.cool = 5;
      action(p, "Curious");
      p.limit = 1.3;
      say(p, "♥");
      ding(870);
    }
});
window.onresize = () => {
  glide.clear();
  windows().forEach((w) => {
    release(w);
    place(
      w,
      w.offsetLeft,
      w.offsetTop,
      w.offsetWidth,
      parseFloat(w.style.height),
    );
  });
  pinWindows();
  pets.forEach((p) => action(p, "Fall"));
};
reset();
void loadSheep().catch(() => {
  status.textContent = "Offline · using winter artwork";
});
const paintNight = londonNight(world, reduced, citySound);
nightStars(world);
let last = performance.now();
function loop(t: number): void {
  const dt = clamp((t - last) / 1000, 0.05);
  last = t;
  paintNight(dt);
  updateChoir();
  if (duckUntil && performance.now() >= duckUntil) { duckUntil = 0; syncChoirLevel(); }
  freePlay(dt);
  advanceWindows(dt);
  pets.forEach((p) => step(p, dt));
  greetFlock();
  newYearRelay?.tick();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
function riverAudio(ctx: AudioContext): GainNode {
  const master = ctx.createGain();
  master.connect(ctx.destination);
  const buffer = ctx.createBuffer(2, ctx.sampleRate * 12, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    let low = 0,
      foam = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / ctx.sampleRate,
        noise = Math.random() * 2 - 1;
      low += 0.042 * (noise - low);
      foam += 0.28 * (noise - foam);
      const phase = (2 * Math.PI * t) / 12;
      const swell =
        0.5 +
        0.5 * Math.sin(phase * 3 + 0.8 * Math.sin(phase * 2) + channel * 0.32);
      const lap = 0.5 + 0.5 * Math.cos(phase * 11 + channel);
      samples[i] =
        (0.021 + 0.066 * swell) * low +
        0.027 * swell * swell * (0.42 + 0.58 * lap) * (foam - low);
    }
  }
  const surf = ctx.createBufferSource();
  surf.buffer = buffer;
  surf.loop = true;
  const waves = ctx.createGain();
  waves.gain.value = 0.16;
  surf.connect(waves).connect(master);
  surf.start();
  return master;
}
let effectsGain: GainNode | undefined;
function syncEffects(): void {
  if (!enabled || document.hidden || reduced.matches) {
    for (const wave of world.querySelectorAll(".horn-wave"))
      for (const animation of wave.getAnimations()) animation.cancel();
  }
  if (!audio || !effectsGain) return;
  effectsGain.gain.setTargetAtTime(
    enabled && !document.hidden ? 1 : 0,
    audio.currentTime,
    0.03,
  );
}
reduced.addEventListener("change", syncEffects);
document.addEventListener("visibilitychange", syncEffects);
