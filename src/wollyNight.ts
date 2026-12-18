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
  ${londonEye(bulbs.join(""))}${cityLights()}`;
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
        w * ((i * 0.618) % 1),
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
): (dt: number) => void {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated";
  const scene = new Image();
  scene.src = getComputedStyle(world).backgroundImage.slice(5, -2);
  const face = landmarks(world, reduced);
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
    t += dt;
    if (t >= next) {
      bursts.push({
        x: 0.18 + Math.random() * 0.64,
        y: 0.14 + Math.random() * 0.11,
        start: t,
        hue: Math.random() * 360,
      });
      next = t + 7 + Math.random() * 5;
    }
    c.clearRect(0, 0, canvas.width, canvas.height);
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

function cityLights(): string {
  const windows = [
    [98, 482],
    [185, 472],
    [196, 472],
    [185, 492],
    [196, 492],
    [284, 514],
    [376, 507],
    [435, 511],
    [450, 511],
    [539, 516],
    [549, 516],
  ];
  const homes = windows.map(
    ([x, y], i) =>
      `<rect class="lamp" x="${x * 1.74}" y="${y * 1.742}" width="${i === 0 ? 11 : 9}" height="12" fill="${i % 3 ? "#fffb99" : "#451936"}"/>`,
  );
  const distant = Array.from({ length: 65 }, (_, i) => {
    const x = 505 + i * 14.3,
      y = 682 + sin(i * 6.6) * 12;
    return `<g class="lamp" transform="translate(${x} ${y})"><circle r="8" fill="#ff9a40" opacity=".23"/><circle r="2.4" fill="${i % 5 ? "#fff6aa" : "#b6fdff"}"/></g>`;
  });
  return homes.join("") + distant.join("");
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
  const lamps = [...face.querySelectorAll(".lamp")].map((node, i) =>
    node.animate(
      [
        { opacity: 0.06 },
        { opacity: 0.92 },
        { opacity: 0.54 },
        { opacity: 0.85 },
        { opacity: 0.06 },
      ],
      {
        duration: 1800 + ((i * 563) % 3200),
        delay: -i * 877,
        iterations: Infinity,
        easing: "ease-in-out",
      },
    ),
  );
  const motion = (): void => {
    for (const a of [...spin, ...lamps])
      if (reduced.matches) a.pause();
      else a.play();
  };
  reduced.addEventListener("change", motion);
  motion();
}
