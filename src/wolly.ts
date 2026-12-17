import "./wolly.css";
import { loadSheep, animateSheep } from "./wollySprites";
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
const music = createSoundscape(),
  voice = createSoundscape();
let audio: AudioContext | undefined,
  enabled = true,
  z = 1;
document.addEventListener("pointerdown", () => {
  audio ??= new AudioContext();
  void audio.resume();
});
function ding(hz = 640): void {
  if (!enabled || !audio) return;
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(hz * 1.6, t + 0.13);
  g.gain.value = 0.055;
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(t + 0.26);
}
function toggle(id: string, change: (on: boolean) => void): void {
  const b = el(id);
  b.onclick = () => {
    const on = b.ariaPressed !== "true";
    b.ariaPressed = String(on);
    change(on);
  };
}
toggle("#music", (on) => music.setMode(on ? "lofi" : "off"));
toggle("#sound", (on) => {
  enabled = on;
  if (!on) {
    voice.dispose();
    speechSynthesis.cancel();
  }
  ding();
});
function effect(x: number, y: number, mark = "✦"): void {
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
const panels = [
  ["London.png", "bus", ""],
  [
    "Wish list",
    "note",
    '<label><input type="checkbox" checked> Hang the lights</label><label><input type="checkbox"> Wrap presents</label><label><input type="checkbox"> Feed Wolly</label>',
  ],
  ["Countdown", "clock", "★ CHRISTMAS IN ★<em></em>DAYS · HRS · MIN · SEC"],
  ["North Pole", "post", "<b>✉</b>Letters to Santa<br>Express delivery"],
  ["Snow report", "weather", "<b>❄ −2°C</b>London · Snow showers"],
  ["Night bus", "ticket", "<b>№ 05</b>Westminster → Home"],
];
function clock(): void {
  const now = new Date(),
    date = new Date(now.getFullYear(), 11, 25);
  if (now.getTime() >= date.getTime() + 86400000)
    date.setFullYear(date.getFullYear() + 1);
  const t = Math.max(0, Math.floor((+date - +now) / 1000));
  el("time").textContent = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  document
    .querySelectorAll("em")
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
setInterval(clock, 1000);
const windows = () => Array.from(world.querySelectorAll("section"));
function place(
  w: HTMLElement,
  x: number,
  y: number,
  a = w.offsetWidth,
  b = w.offsetHeight,
): void {
  a = clamp(a, width() - 12, 200);
  b = clamp(b, height() - 12, 110);
  Object.assign(w.style, {
    left: clamp(x, width() - a - 6, 6) + "px",
    top: clamp(y, height() - b - 6, 6) + "px",
    width: a + "px",
    height: b + "px",
  });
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
function panel(index: number): HTMLElement {
  const [title, style, body] = panels[index % panels.length],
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
  w.dataset.panel = String(index % panels.length);
  w.addEventListener("pointerdown", () => (w.dataset.keep = "yes"));
  w.onchange = () => (w.dataset.keep = "yes");
  clock();
  const mobile = width() < 720,
    W = width(),
    H = height();
  const [x, y, a, b] =
    index > 2
      ? [W * 0.13 + (index % 8) * 10, H * 0.17 + (index % 8) * 17, 300, 190]
      : mobile
        ? [
            [0.05 * W, H * 0.17, W * 0.77, H * 0.29],
            [W * 0.39, H * 0.69, W * 0.56, 143],
            [0.1 * W, H * 0.49, W * 0.68, H * 0.17],
          ][index]
        : [
            [W * 0.19, H * 0.26, W * 0.33, W * 0.175 + 40],
            [W * 0.58, H * 0.43, W * 0.2, 158],
            [W * 0.56, H * 0.13, W * 0.25, 145],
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
    ding(390);
  };
  close.onclick = () => {
    release(w);
    w.remove();
    ding(220);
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
      () => ding(),
    );
  }
  return w;
}
function shuffle(manual = false): void {
  const all = windows(),
    available = all.filter(
      (w) =>
        !w.classList.contains("min") &&
        !w.dataset.keep &&
        !w.querySelector(".bus") &&
        !pets.some((p) => p.base === w),
    );
  if (!available.length) {
    if (manual) panel(next++);
    return;
  }
  const w = pick(available),
    options = panels
      .map((_, i) => i)
      .filter((i) => i > 0 && !all.some((v) => Number(v.dataset.panel) === i));
  const index = pick(options.length ? options : [1, 2, 3, 4, 5]);
  const [title, style, body] = panels[index];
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
  if (manual) ding();
}
el("#shuffle").onclick = () => shuffle(true);
setInterval(() => {
  if (!document.hidden && !demo) shuffle();
}, 18000);
let next = 3;
el("#add").onclick = () => {
  panel(next++);
  ding();
};
function createPet(): Pet {
  const node = document.createElement("button");
  node.className = "pet";
  node.ariaLabel = "Wolly";
  node.innerHTML =
    '<div class="sprite"></div><small></small><div class="prop"></div>';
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
function greetFlock(): void {
  if (demo || pets.length < 2) return;
  for (const p of pets) {
    if (p.cool > 0 || p.state !== "Walk") continue;
    const friend = pets.find(
      (q) =>
        q !== p &&
        q.base === p.base &&
        q.cool <= 0 &&
        ["Walk", "Sleep", "Sit"].includes(q.state) &&
        Math.abs(q.x - p.x) < (p.size + q.size) * 0.54,
    );
    if (!friend) continue;
    p.cool = friend.cool = 6;
    if (friend.state === "Sleep") {
      action(p, "Sleep");
      p.variant = friend.variant;
      continue;
    }
    p.d = p.x < friend.x ? -1 : 1;
    friend.d = -p.d;
    delight(p);
    delight(friend);
    say(p, "♥");
    say(friend, "♥");
  }
}
function transform(p: Pet, seconds: number): void {
  p.penguin = seconds;
  p.node.classList.toggle("penguin", seconds > 0);
  effect(p.x, p.y, "❄");
  ding(seconds ? 760 : 510);
}
function action(p: Pet, s: string): void {
  if (s === "Penguin") {
    transform(p, p.penguin ? 0 : 14);
    return;
  }
  if (s === "Sleep") p.variant = pick([15, 17, 19]);
  p.state = s;
  p.age = 0;
  p.limit =
    (
      {
        Walk: 8.4,
        Run: 3.05,
        Sleep: 9 + Math.random() * 7,
        Snack: 5.1,
        Bath: 4,
        Peek: 1.44,
        "Black sheep": 10,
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
    if (p.x >= width() - r || p.x <= r) action(p, "Descend");
  } else if (s === "Descend") {
    p.y += dt * climb;
    if (p.y >= height()) {
      p.d = -1;
      action(p, "Walk");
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
        p.d = p.x < width() / 2 ? 1 : -1;
        action(p, "Climb");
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
    if (p.state === "Peek") action(p, "Drop");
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
function render(p: Pet): void {
  const { state: s, size: n, age: a, d } = p;
  if (p.penguin) {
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
    Object.assign(p.node.style, {
      width: n + "px",
      height: n + "px",
      left: p.x - n / 2 + "px",
      top:
        p.y - n * [0.84, 0.84, 0.8, 0.8, 0.88, 0.88, 0.8, 0.74][frame] + "px",
    });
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
    Object.assign(p.node.style, {
      width: n + "px",
      height: n + "px",
      left: Math.round(p.x - n / 2) + "px",
      top: Math.round(p.y - n - lift) + "px",
    });
    animateSheep(p.node, s, a, d, p.vy, p.variant);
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
  Object.assign(p.node.style, {
    width: n + "px",
    height: n + "px",
    left: p.x - n / 2 + "px",
    top:
      p.y -
      n * [0.83, 0.83, 0.78, 0.72, 0.81, 0.79, 0.78, 0.87][frame] -
      bounce +
      "px",
  });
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
  const prop = p.node.lastElementChild as HTMLElement;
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
let demo = 0,
  stage = 0,
  platform: HTMLElement | undefined;
function stop(): void {
  clearTimeout(demo);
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
  windows().forEach((w) => w.remove());
  pets.splice(0).forEach((p) => p.node.remove());
  next = 3;
  const w = panel(0);
  panel(1);
  panel(2);
  selected = createPet();
  perch(selected, w);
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
    selected = createPet();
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
  perch(selected, windows().find((w) => !w.classList.contains("min")) ?? null);
  say(selected, "Baa!");
  ding();
};
el("#reset").onclick = reset;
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
  const w = windows().find((w) => !w.classList.contains("min")) ?? panel(0);
  if (name === "Happy hop") {
    perch(p, w);
    delight(p);
  } else if (name === "Shuffle") {
    shuffle(true);
  } else if (name === "Penguin") {
    perch(p, w);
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
        if (name === "Close window") target.remove();
        else place(target, 6, height() * 0.6);
        ding();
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
    if (["Walk", "Run", "Sit", "Snack", "Drop", "Through"].includes(name))
      perch(p, w);
    doTrick(name);
    if (name === "Climb")
      p.y = Math.min(p.y, (p.base?.offsetTop ?? p.size) + p.size * 0.75);
  }
  demo = window.setTimeout(
    scene,
    name === "Descend" ? 2600 : name === "Climb" ? 3300 : 2200,
  );
}
el("#demo").onclick = () => {
  if (demo) {
    stop();
    return;
  }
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
      Math.hypot(p.x - e.clientX, p.y - e.clientY + 100) < 85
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
  pets.forEach((p) => action(p, "Fall"));
};
reset();
void loadSheep().catch(() => {
  status.textContent = "Offline · using winter artwork";
});
let last = performance.now();
function loop(t: number): void {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  pets.forEach((p) => step(p, dt));
  greetFlock();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
