// Match the landmark coordinates to the London wallpaper's original pixels.
function landmarks(world: HTMLElement, reduced: MediaQueryList): SVGSVGElement {
  const face = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  face.setAttribute("viewBox", "0 0 1672 941");
  face.setAttribute("preserveAspectRatio", "none");
  face.setAttribute("aria-hidden", "true");
  face.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  const ticks = Array.from(
    { length: 12 },
    (_, i) =>
      `<path transform="rotate(${30 * i})" d="M0 -25v5" stroke="#552335" stroke-width="2.5"/>`,
  );
  const bulbs = Array.from(
    { length: 48 },
    (_, i) =>
      `<circle transform="rotate(${7.5 * i})" cy="-84" r="${i % 4 ? 2 : 4}" fill="${["#fff5a2", "#fc77bf", "#86fcff", "#ffa059"][Math.floor(i / 5) % 4]}"/>`,
  );
  face.innerHTML = `<g transform="translate(167 464)" stroke-linecap="round">
  <circle r="26" fill="#ffefaa"/>${ticks.join("")}
  <path class="hand" d="M0 0V-13" stroke="#291538" stroke-width="5"/>
  <path class="hand" d="M0 0V-20" stroke="#291538" stroke-width="3.5"/>
  <path class="hand" d="M0 5V-23" stroke="#dc142d" stroke-width="2.4"/>
  <circle r="3" fill="#8b2131"/></g>
  ${londonEye(bulbs.join(""))}${cityLights()}${riverBoat()}${snowTrees()}`;
  world.prepend(face);
  const hands = face.querySelectorAll(".hand");
  const london = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  function tick(): void {
    const [h, m, s] = london.format().split(":").map(Number);
    [h * 30 + m * 0.5, m * 6 + s * 0.1, s * 6].forEach((a, i) =>
      hands[i].setAttribute("transform", `rotate(${a})`),
    );
  }
  tick();
  setInterval(tick, 1000);
  illuminate(face, reduced);
  varyShadows(world);
  return face;
}
type Brush = CanvasRenderingContext2D;
type Burst = { x: number; y: number; start: number; hue: number };
const { sin, cos, PI, round } = Math;
const tau = 2 * PI;

function ribbon(): HTMLCanvasElement {
  const strip = document.createElement("canvas");
  strip.width = 64;
  strip.height = 96;
  const c = strip.getContext("2d")!;
  for (let i = 0; i < 64; i++) {
    const g = c.createLinearGradient(0, 0, 0, 96);
    const hue = 166 + i * 2;
    g.addColorStop(0, "transparent");
    g.addColorStop(0.64, `hsla(${hue + 20},90%,62%,.18)`);
    g.addColorStop(0.86, `hsla(${hue},100%,70%,.54)`);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(i, 0, 1, 96);
  }
  return strip;
}

function aurora(c: Brush, strip: HTMLCanvasElement, t: number): void {
  const { width: w, height: h } = c.canvas;
  c.globalCompositeOperation = "lighter";
  for (let x = 0; x < w; x += 2) {
    const u = x / w;
    const wave = sin(u * 10 + t * 0.48) + 0.42 * sin(u * 22 - t * 0.38);
    const y = h * (0.085 + 0.063 * wave + 0.045 * sin(t * 0.26 + u * 5));
    c.globalAlpha =
      (0.35 + 0.38 * sin(PI * u)) * (0.87 + 0.13 * cos(x * 1.6 + t));
    c.drawImage(
      strip,
      round(31 + 30 * sin(6 * u + t * 0.31)),
      0,
      1,
      96,
      x,
      round(y - h * 0.19),
      2,
      round(h * 0.29),
    );
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
}

function sparkle(c: Brush, x: number, y: number, r: number): void {
  x = round(x);
  y = round(y);
  c.fillRect(x - r, y, 2 * r + 1, 1);
  c.fillRect(x, y - r, 1, 2 * r + 1);
}

function meteor(c: Brush, t: number): void {
  const phase = (t + 1) % 6;
  if (phase > 1.8) return;
  const { width: w, height: h } = c.canvas;
  const x = w * (0.96 - 0.21 * phase - 0.33 * (Math.floor((t + 1) / 6) % 2)),
    y = h * (0.015 + 0.115 * phase);
  c.fillStyle = "#ffe299";
  for (let i = 0; i < 32; i++) {
    c.globalAlpha = sin((PI * phase) / 1.8) * (1 - i / 32);
    c.fillRect(round(x + i * w * 0.003), round(y - i * h * 0.00165), 3, 1);
  }
  c.globalAlpha = 1;
  c.fillStyle = "#fff7cf";
  sparkle(c, x, y, 2);
}

function nightBus(c: Brush, t: number): void {
  const { width: w, height: h } = c.canvas;
  const u = ((t + 4) % 22) / 16,
    x = round((w + 110) * u) - 50;
  if (x > w + 55) return;
  c.save();
  c.translate(x, round(h * (0.105 + 0.029 * sin(u * 13)) + 3 * sin(t * 3)));
  for (let i = 0; i < 35; i++) {
    c.globalAlpha = 1 - i / 35;
    c.fillStyle = i % 2 ? "#ffba68" : "#fffad2";
    sparkle(
      c,
      -i * 2,
      14 + sin(i * 0.3 + t * 4) * (2 + i * 0.17),
      i % 9 === 0 ? 1 : 0,
    );
  }
  c.globalAlpha = 1;
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
  ): void => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  box(0, 1, 36, 18, "#480f36");
  box(1, 0, 33, 17, "#ea3445");
  box(2, 0, 31, 1, "#ffab9c");
  box(1, 8, 33, 2, "#ffcd63");
  box(26, 9, 10, 8, "#c02038");
  for (let i = 0; i < 6; i++) {
    box(2 + i * 5, 2, 4, 5, "#501641");
    box(3 + i * 5, 3, 3, 3, "#ffeb92");
    if (i < 5) box(2 + i * 5, 11, 3, 4, "#ffe481");
  }
  box(30, 10, 6, 4, "#8dd8ff");
  box(35, 15, 2, 2, "#fffabb");
  for (const i of [5, 25]) {
    box(i, 16, 6, 5, "#171337");
    box(i + 2, 17, 2, 2, "#c8b6eb");
  }
  box(9, -5, 8, 5, "#2bbaa6");
  box(12, -6, 2, 6, "#ffe286");
  box(10, -7, 2, 2, "#ffe286");
  box(14, -7, 2, 2, "#ffe286");
  c.restore();
}

function firework(c: Brush, b: Burst, t: number): void {
  const age = (t - b.start) / 1.55;
  const radius = Math.min(58, c.canvas.width * 0.19) * (1 - (1 - age) ** 3);
  for (let i = 0; i < 46; i++) {
    const angle = (tau * i) / 46,
      distance = radius * (i % 2 ? 0.65 : 1);
    c.fillStyle = `hsl(${b.hue + (i % 3) * 22},100%,${i % 4 ? 73 : 92}%)`;
    for (let j = 0; j < 4; j++) {
      const d = distance * (1 - j * 0.045);
      c.globalAlpha = (1 - age) * (1 - j * 0.23);
      sparkle(
        c,
        b.x * c.canvas.width + d * cos(angle),
        b.y * c.canvas.height + d * sin(angle) + age * age * 30,
        j === 0 && i % 6 === 0 ? 1 : 0,
      );
    }
  }
  c.globalAlpha = 1;
}

function winter(c: Brush, t: number): void {
  const { width: w, height: h } = c.canvas;
  for (let i = 0; i < Math.min(175, w * 0.42); i++) {
    const glow = 0.5 + 0.5 * sin(t * 2 + i * 31);
    c.globalAlpha = 0.27 + 0.65 * glow;
    c.fillStyle = i % 4 ? "#effaff" : "#ffe592";
    if (i % 3 === 0)
      sparkle(
        c,
        w * ((1 + i * 0.618 - ((t / 220) % 1)) % 1),
        h * ((i * 0.119) % 0.48),
        glow > 0.88 ? 2 : 0,
      );
    const size = i % 5 === 0 ? 2 : 1;
    c.fillStyle = "#e5faff";
    c.fillRect(
      round(w * ((i * 0.75487) % 1) + 10 * sin(t * 0.8 + i)),
      round((i * 113 + t * (7 + (i % 13))) % h),
      size,
      size,
    );
  }
  c.globalAlpha = 1;
}

export function londonNight(
  world: HTMLElement,
  reduced: MediaQueryList,
  cue: (name: "bus" | "ferry" | "sleigh" | "firework") => void,
): (dt: number) => void {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated";
  const scene = new Image();
  scene.src = getComputedStyle(world).backgroundImage.slice(5, -2);
  const sky = skyMotion(scene);
  const face = landmarks(world, reduced);
  const boat = face.querySelector<SVGElement>(".ferry")!;
  let scaleY = 1;
  world.prepend(canvas);
  const c = canvas.getContext("2d")!,
    strip = ribbon();
  let t = 0,
    next = 3,
    bursts: Burst[] = [];
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    scaleY = skylineHeight(width, height) / Math.max(1, height);
    world.style.backgroundSize = "100% " + scaleY * 100 + "%";
    world.style.backgroundRepeat = "no-repeat";
    world.style.backgroundColor = "#04073e";
    face.style.top = "auto";
    face.style.height = scaleY * 100 + "%";
    canvas.width = round(entry.contentRect.width / 2);
    canvas.height = round(entry.contentRect.height / 2);
    c.imageSmoothingEnabled = false;
  }).observe(world);
  world.addEventListener("pointerdown", (e) => {
    if (e.target !== world || reduced.matches || e.button !== 0) return;
    const r = world.getBoundingClientRect();
    cue("firework");
    bursts.push({
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
      start: t,
      hue: Math.random() * 360,
    });
    bursts = bursts.slice(-5);
  });
  reduced.addEventListener("change", () => {
    canvas.hidden = reduced.matches;
    bursts = [];
  });
  return (dt) => {
    if (reduced.matches || !canvas.width || !canvas.height) return;
    const previous = t;
    t += dt;
    // One cue per crossing, even when the frame skips the midpoint.
    for (const [name, cycle, first] of [
      ["ferry", 14, 2],
      ["bus", 14, 5.5],
      ["sleigh", 22, 8],
    ] as const) {
      if (
        Math.floor((previous - first) / cycle) !==
        Math.floor((t - first) / cycle)
      )
        cue(name);
    }
    sail(boat, t);
    if (t >= next) {
      cue("firework");
      bursts.push({
        x: 0.18 + Math.random() * 0.64,
        y: 0.14 + Math.random() * 0.11,
        start: t,
        hue: Math.random() * 360,
      });
      next = t + 7 + Math.random() * 5;
    }
    c.clearRect(0, 0, canvas.width, canvas.height);
    sky(c, t, scaleY);
    aurora(c, strip, t);
    meteor(c, t);
    c.save();
    c.translate(0, canvas.height * (1 - scaleY));
    c.scale(1, scaleY);
    thames(c, scene, t);
    c.restore();
    winter(c, t);
    bursts = bursts.filter((b) => t - b.start < 1.55);
    for (const b of bursts) firework(c, b, t);
    nightBus(c, t);
  };
}
function bridge(c: Brush, scene: HTMLImageElement, t: number): void {
  // The bus and lampposts share the same wallpaper. Restore the road behind the bus.
  c.drawImage(scene, 1070, 674, 82, 45, 1152, 674, 82, 45);
  const phase = ((t + 4) % 28) / 14;
  const left = phase < 1;
  const x = left ? 1430 - phase * 720 : 710 + (phase - 1) * 720;
  c.save();
  c.globalAlpha = Math.min(1, (x - 710) / 46, (1430 - x) / 46);
  c.translate(x, 715 + 3 * ((x - 1090) / 360) ** 2);
  if (!left) c.scale(-1, 1);
  c.beginPath();
  c.roundRect(-39, -38, 78, 39, 6);
  c.clip();
  c.drawImage(scene, 1154, 677, 78, 39, -39, -38, 78, 39);
  c.restore();
  for (const lamp of [806, 907, 1031, 1100, 1276, 1381, 1443]) {
    if (Math.abs(x - lamp) < 54)
      c.drawImage(scene, lamp - 5, 674, 10, 46, lamp - 5, 674, 10, 46);
  }
}

function thames(c: Brush, scene: HTMLImageElement, t: number): void {
  if (!scene.naturalWidth) return;
  c.save();
  c.scale(c.canvas.width / 1672, c.canvas.height / 941);
  bridge(c, scene, t);
  // Keep the bridge piers and rooftops still while moving bands of reflected light.
  c.beginPath();
  c.moveTo(805, 782);
  c.lineTo(1470, 782);
  c.lineTo(1470, 797);
  c.lineTo(1370, 797);
  c.lineTo(1290, 864);
  c.lineTo(1130, 860);
  c.lineTo(970, 832);
  c.lineTo(805, 804);
  c.closePath();
  for (const [x, y] of [
    [906, 758],
    [1030, 744],
    [1188, 748],
    [1340, 749],
  ]) {
    c.moveTo(x - 44, 781);
    c.lineTo(x - 44, y);
    c.lineTo(x + 44, y);
    c.lineTo(x + 44, 781);
    c.closePath();
  }
  c.clip();
  for (let y = 742; y < 866; y += 3) {
    const flow = sin(y * 0.28 + t * 2) + 0.5 * cos(y * 0.86 - t * 3);
    c.drawImage(scene, 794 + flow * 5, y, 690, 3, 794, y, 690, 3);
    const shimmer = 0.5 + 0.5 * sin(y * 3 + t * 2);
    c.fillStyle = y % 2 ? "#ffcd60" : "#99daff";
    c.globalAlpha = 0.16 + shimmer * 0.48;
    c.fillRect(820 + ((y * 73) % 615) + flow * 9, y, 6 + shimmer * 17, 2);
    c.globalAlpha = 1;
  }
  c.restore();
}

export function skylineHeight(w: number, h: number): number {
  return w < 720 ? Math.min(h, w * 0.66) : h;
}
function londonEye(bulbs: string): string {
  const cars = Array.from(
    { length: 24 },
    (_, i) => `
    <g transform="rotate(${i * 15})">
      <path d="M0 0L-10 -84 M0 0L10 -84" stroke="#ac8fdf" stroke-width="0.85" opacity=".68"/>
      <path d="M0 -89V-98" stroke="#faab77" stroke-width="3"/>
      <g transform="translate(0 -99) rotate(${-i * 15})"><g class="capsule">
        <rect x="-9" y="-5" width="18" height="11" rx="4" fill="#b4446d" stroke="#ffc66b"/>
        <rect x="-7" y="-4" width="14" height="6" rx="2" fill="${i % 4 ? "#ffe599" : "#9eefff"}"/>
        <path d="M-3 -4V2 M3 -4V2" stroke="#702b60" stroke-width="1.6"/>
      </g></g>
    </g>`,
  ).join("");
  return `<clipPath id="eyeSky"><path d="M1425 442H1645V628L1628 642H1560L1537 666V684H1425Z"/></clipPath>
  <g clip-path="url(#eyeSky)"><g transform="translate(1537 574) scale(.94 1.12)">
    <circle r="108" fill="#05083f"/>
    <g class="rim">${cars}
      <circle r="86" fill="none" stroke="#ed6d64" stroke-width="6"/>
      <circle r="89" fill="none" stroke="#ffdf93" stroke-width="1.8"/>
      <circle r="83" fill="none" stroke="#ffbd77" stroke-width="1.8"/>
      ${bulbs}
    </g>
    <path d="M-23 90L0 0L33 80 M0 0L7 88" stroke="#9c5781" fill="none" stroke-width="6"/>
    <path d="M-23 90L0 0L33 80" stroke="#ffd395" fill="none" stroke-width="2"/>
    <circle r="7" fill="#f69688" stroke="#ffeabe" stroke-width="2"/>
  </g></g>`;
}

function illuminate(face: SVGSVGElement, reduced: MediaQueryList): void {
  const spin = [...face.querySelectorAll(".rim,.capsule")].map((node, i) =>
    node.animate(
      [
        { transform: "rotate(0deg)" },
        { transform: `rotate(${i ? -360 : 360}deg)` },
      ],
      { duration: 34000, iterations: Infinity },
    ),
  );
  const motion = (): void => {
    for (const a of spin)
      if (reduced.matches) a.pause();
      else a.play();
  };
  reduced.addEventListener("change", motion);
  motion();
}
type Pane = [number, number, number, number];
function panes(rooms: Pane[]): string {
  return rooms
    .map(
      (
        [x, y, w, h],
        i,
      ) => `<g transform="translate(${x} ${y})" style="--period:${2.65 + (i % 5) * 0.46}s;--offset:-${i * 2.32 + 0.7}s">
    <ellipse class="warm-halo" cx="${w / 2}" cy="${h / 2}" rx="${w * 1.5}" ry="${h * 1.25}" fill="url(#lamplight)"/>
    <rect class="room-light" width="${w}" height="${h}" rx="1.5"/>
    <ellipse class="candle" cx="${w * 0.45}" cy="${h * 0.65}" rx="${w * 0.58}" ry="${h * 0.48}" fill="url(#lamplight)" style="animation-duration:${1.45 + (i % 6) * 0.15}s"/>
    ${passerby(w, h)}
    <path d="M0 ${h * 0.45}h${w} M${w / 2} 0v${h}" stroke="#4a2132" stroke-width="${Math.max(1, w * 0.073)}"/>
  </g>`,
    )
    .join("");
}

export function streetWindows(): string {
  const homes: Pane[] = [
    [6, 32, 15, 40],
    [41, 27, 16, 22],
    [136, 25, 13, 46],
    [207, 58, 18, 42],
    [235, 62, 17, 43],
    [292, 86, 13, 22],
    [135, 117, 14, 31],
    [17, 187, 38, 37],
    [77, 193, 29, 33],
    [555, 160, 10, 24],
    [572, 159, 9, 25],
  ];
  const tree = [
    [178, 104],
    [184, 121],
    [169, 135],
    [190, 143],
    [162, 160],
    [181, 167],
    [198, 179],
    [151, 185],
    [172, 197],
    [189, 211],
    [148, 215],
    [162, 234],
    [177, 230],
    [194, 241],
    [139, 252],
    [158, 262],
    [184, 265],
    [73, 135],
    [51, 153],
    [89, 165],
    [30, 168],
  ];
  const lights = [
    [66, 76],
    [180, 85],
    [456, 293],
    [543, 290],
    [624, 192],
    [692, 187],
  ];
  return `<svg viewBox="0 0 700 394" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${panes(homes)}${glints(lights, 1.25)}${fairyLights(tree, 3.3)}</svg>`;
}
function glints(points: number[][], scale: number): string {
  return points
    .map(
      ([x, y], i) => `<g transform="translate(${x} ${y}) scale(${scale})">
   <g class="glint" style="--period:${4.3 + (i % 7) * 0.53}s;--offset:-${i * 1.37}s">
     <circle r="26" fill="url(#lamplight)"/>
     <path d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="${i % 4 ? "#fff6ae" : "#a7faff"}"/>
     <circle r="3.6" fill="white"/>
   </g></g>`,
    )
    .join("");
}

function cityLights(): string {
  const homes: Pane[] = [
    [169, 838, 23, 41],
    [322, 822, 45, 66],
    [491, 888, 21, 28],
    [652, 882, 19, 21],
    [756, 898, 37, 28],
    [934, 902, 29, 27],
    [1209, 916, 27, 23],
    [1350, 867, 31, 49],

    [1565, 680, 9, 14],
    [1591, 669, 10, 18],
    [1313, 658, 10, 15],
    [1353, 653, 9, 16],
    [1402, 650, 10, 18],
    [241, 664, 9, 18],
    [310, 673, 10, 19],
    [438, 669, 12, 21],
  ];
  const lamps = [
    [236, 703],
    [295, 717],
    [378, 700],
    [480, 697],
    [555, 690],
    [609, 682],
    [682, 698],
    [747, 650],
    [782, 610],
    [834, 671],
    [900, 659],
    [963, 651],
    [1031, 679],
    [1074, 646],
    [1122, 659],
    [1217, 667],
    [1276, 678],
    [1332, 674],
    [1380, 686],
    [1435, 671],
    [1582, 688],
    [1612, 676],
  ];
  return `<defs><radialGradient id="lamplight"><stop stop-color="#fff9ac"/><stop offset=".35" stop-color="#ffb02f" stop-opacity=".68"/><stop offset="1" stop-color="#ff7900" stop-opacity="0"/></radialGradient></defs>${panes(homes)}${glints(lamps, 1)}`;
}

function riverBoat(): string {
  return `<g class="ferry">
    <path d="M-48 0L-132 6M-41 3L-110 14M-42 6L-82 17" stroke="#a8e7ff" stroke-width="3" fill="none" stroke-dasharray="12 6 4 7" class="wake"/>
    <path d="M-38 9H34M-28 15H16M-9 21H26" stroke="#ffc75b" opacity=".72" stroke-width="3" class="wake"/>
    <g stroke="#16153e" stroke-width="2">
      <path d="M-50 -10H56L42 4H-43Z" fill="#df324a"/>
      <path d="M-39 -11V-29H31L43 -11Z" fill="#fff0cd"/>
      <path d="M4 -29V-40H23L29 -29Z" fill="#ffc659"/>
      <path d="M-24 -29V-44H-13V-29" fill="#e1334c"/>
      <path d="M-29 -20H29" stroke="#49376d" stroke-width="12"/>
      <path d="M-28 -20H30" stroke="#ffdf65" stroke-width="8" stroke-dasharray="8 4"/>
      <path d="M-46 -6H49" stroke="#ffedb3" stroke-width="3"/>
      <circle cx="-33" cy="-6" r="5" fill="#ed3936" stroke="white"/>
    </g>
    <circle cx="49" cy="-11" r="12" fill="url(#lamplight)"/><circle cx="49" cy="-11" r="3" fill="white"/>
    <path d="M-56 4H46" stroke="#ceffff" stroke-width="2"/>
  </g>`;
}

function sail(boat: SVGElement, t: number): void {
  const phase = (t + 5) % 28;
  const u = phase < 14 ? phase / 14 : 2 - phase / 14;
  boat.setAttribute(
    "transform",
    `translate(${825 + u * 606} ${794 + 17 * sin(PI * u) + 2 * sin(t * 3)}) scale(${phase < 14 ? 1 : -1} 1)`,
  );
  boat.style.opacity = String(Math.min(1, u * 9, (1 - u) * 9));
}
function passerby(w: number, h: number): string {
  const duration = 6 + Math.random() * 7;
  const delay = -duration * Math.random();
  return `<svg width="${w}" height="${h}" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="hidden">
  <g class="passerby" style="animation-duration:${duration}s;animation-delay:${delay}s" fill="#21132d" opacity=".9">
    <ellipse cx="0" cy="41" rx="${Math.min(31, (16 * h) / w)}" ry="16"/>
    <path d="M-10 51H10L12 57Q39 61 41 74L48 107H-46L-41 76Q-38 61 -11 57Z"/>
  </g></svg>`;
}

function varyShadows(world: HTMLElement): void {
  world.addEventListener("animationiteration", (event) => {
    const person = event.target;
    if (event.animationName !== "walk-past" || !(person instanceof SVGElement))
      return;
    person.style.animationPlayState = "paused";
    setTimeout(() => {
      if (person.isConnected) person.style.animationPlayState = "running";
    }, Math.random() * 4800);
  });
}

function fairyLights(points: number[][], r: number): string {
  return points
    .map(
      ([x, y], i) => `<g class="bulb" transform="translate(${x} ${y})">
    <circle r="${r * 1.44}" fill="#20153a"/>
    <g class="fairy" style="animation-duration:${1.9 + (i % 5) * 0.36}s;animation-delay:-${i * 0.79}s" fill="${["#ff4141", "#ffc735", "#25ffd1", "#fff89a"][i % 4]}">
      <circle r="${r * 4.2}" fill="url(#lamplight)" opacity=".88"/>
      <circle r="${r * 2.55}" opacity=".4"/>
      <circle r="${r * 1.68}"/>
      <path d="M0 -3.7L.57 -.6L3.1 0L.57 .6L0 3.7L-.57 .6L-3.1 0L-.57 -.6Z" transform="scale(${r})" fill="#fffde5"/>
    </g>
  </g>`,
    )
    .join("");
}
function snowTrees(): string {
  const lights = [
    [39, 628],
    [27, 653],
    [48, 669],
    [15, 684],
    [54, 702],
    [24, 716],
    [76, 733],
    [10, 748],
    [38, 771],
    [86, 791],
    [56, 811],
    [14, 826],
    [94, 845],
    [31, 861],
    [109, 882],
    [62, 900],
    [19, 913],
    [167, 930],
    [1652, 622],
    [1640, 654],
    [1662, 677],
    [1629, 707],
    [1657, 737],
    [1616, 759],
    [1640, 785],
    [1594, 804],
    [1662, 827],
    [1617, 856],
    [1554, 889],
    [1655, 893],
    [1622, 929],
  ];
  return fairyLights(lights, 4.4);
}
// The original crescent occupies the top-right of the London wallpaper.
function moonSprite(scene: HTMLImageElement): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 168;
  const ctx = sprite.getContext("2d")!;
  ctx.drawImage(scene, 1496, 0, 168, 168, 0, 0, 168, 168);
  const mask = ctx.createRadialGradient(84, 84, 56, 84, 84, 84);
  mask.addColorStop(0, "black");
  mask.addColorStop(1, "transparent");
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 168, 168);
  return sprite;
}

function skyMotion(
  scene: HTMLImageElement,
): (c: Brush, t: number, ratio: number) => void {
  let moon: HTMLCanvasElement | undefined;
  return (c, t, ratio) => {
    const { width: w, height: h } = c.canvas;
    const end = h * (1 - ratio * 0.75);
    const gradient = c.createLinearGradient(0, 0, 0, end);
    gradient.addColorStop(0, "#030637");
    gradient.addColorStop(1 - (h * ratio * 0.06) / end, "#05083f");
    gradient.addColorStop(1, "rgba(5,8,63,0)");
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, end);
    if (!scene.naturalWidth) return;
    moon ??= moonSprite(scene);
    const size = Math.min(w * 0.16, h * 0.145);
    const u = 1 - ((0.39 + t / 340) % 1);
    const x = u * (w + size) - size;
    const y = h * (0.012 + 0.009 * cos(t * 0.035));
    c.drawImage(
      moon,
      round(x),
      round(Math.max(0, y)),
      round(size),
      round(size),
    );
  };
}
