export const cathedralX = 792;
const cathedral = `<g class="cathedral" transform="translate(${cathedralX} 593)" opacity="0">
  <ellipse cy="58" rx="42" ry="29" fill="url(#lamplight)" opacity=".62"/>
  <g class="hymn" fill="#ffe596" stroke="#673d54" stroke-width=".8">
    <path d="M-4 0v-15l12-3v15q0 5-5 5t-2-5q2-2 5-1v-10l-8 2v13q0 5-5 5t-2-5q2-2 5-1Z"/>
    <path d="M0 0v-16l7 5v3l-5-3V1q0 5-5 5t-2-5q2-2 5-1Z"/>
  </g>
</g>`;

type Horn = "bus" | "ferry";
function hornWaves(vehicle: Horn): string {
  const ferry = vehicle === "ferry";
  const arc = "M22 -16 Q34 0 22 16";
  return `<g class="${vehicle}-horn" fill="none" stroke-linecap="round">
    ${Array.from({ length: ferry ? 4 : 2 }, () =>
      `<g class="horn-wave" opacity="0">
        <path d="${arc}" stroke="#16183f" stroke-opacity=".64" stroke-width="5" vector-effect="non-scaling-stroke"/>
        <path d="${arc}" stroke="${ferry ? "#a6f5ff" : "#ffe18c"}" stroke-width="2.3" vector-effect="non-scaling-stroke"/>
      </g>`).join("")}
  </g>`;
}

export function soundWaves(world: HTMLElement, vehicle: Horn, beat: number): void {
  const ferry = vehicle === "ferry";
  const waves = world.querySelectorAll<SVGGElement>("." + vehicle + "-horn .horn-wave");
  waves.forEach((wave, i) => {
    wave.animate([
      { transform: "scale(.25)", opacity: 0 },
      { opacity: 1, offset: .14 },
      { opacity: .85, offset: .52 },
      { transform: ferry ? "scale(3.1)" : "scale(1.85)", opacity: 0 },
    ], {
      duration: ferry ? 1120 : 540,
      delay: Math.round(i * beat * 1000),
      easing: "ease-out",
    });
  });
}

// Match the landmark coordinates to the London wallpaper’s original pixels.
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
  ${londonEye(bulbs.join(""))}${cityLights()}${cathedral}${hornWaves("bus")}${riverBoat()}${snowTrees()}`;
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

const skySpeed = 1 / 5;
function winter(c: Brush, t: number): void {
  const { width: w, height: h } = c.canvas;
  for (let i = 0; i < Math.min(175, w * 0.42); i++) {
    const glow = 0.5 + 0.5 * sin(t * 2 + i * 31);
    c.globalAlpha = 0.27 + 0.65 * glow;
    c.fillStyle = i % 4 ? "#effaff" : "#ffe592";
    if (i % 3 === 0)
      sparkle(
        c,
        w * ((1 + i * 0.618 - (((t * skySpeed) / 220) % 1)) % 1),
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
  const busHorn = face.querySelector<SVGGElement>(".bus-horn")!;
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
    // One cue per crossing, even when the frame skips the cue time.
    for (const [name, cycle, first] of [
      ["ferry", crossingSeconds, departure],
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
    sky(c, t * skySpeed, scaleY);
    aurora(c, strip, t * skySpeed);
    meteor(c, t);
    c.save();
    c.translate(0, canvas.height * (1 - scaleY));
    c.scale(1, scaleY);
    thames(c, scene, t, busHorn);
    c.restore();
    winter(c, t);
    bursts = bursts.filter((b) => t - b.start < 1.55);
    for (const b of bursts) firework(c, b, t);
    nightBus(c, t);
  };
}
function bridge(c: Brush, scene: HTMLImageElement, t: number, horn: SVGGElement): void {
  // The bus and lampposts share the same wallpaper. Restore the road behind the bus.
  c.drawImage(scene, 1070, 674, 82, 45, 1152, 674, 82, 45);
  const phase = ((t + 4) % 28) / 14;
  const left = phase < 1;
  const x = left ? 1430 - phase * 720 : 710 + (phase - 1) * 720;
  const y = 715 + 3 * ((x - 1090) / 360) ** 2;
  const dir = left ? -1 : 1;
  horn.setAttribute("transform", `translate(${x + dir * 38} ${y - 13}) scale(${dir} 1)`);
  c.save();
  c.globalAlpha = Math.min(1, (x - 710) / 46, (1430 - x) / 46);
  c.translate(x, y);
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

function thames(c: Brush, scene: HTMLImageElement, t: number, horn: SVGGElement): void {
  if (!scene.naturalWidth) return;
  c.save();
  c.scale(c.canvas.width / 1672, c.canvas.height / 941);
  bridge(c, scene, t, horn);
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
// Native artwork coordinates. The last values locate the crossbar and its slope.
type Pane = [number, number, number, number, number, number?];
function panes(rooms: Pane[]): string {
  return rooms
    .map(([x, y, w, h, rail, slope = 0], i) => {
      // Cut out the existing sash instead of painting a second frame over the glass.
      const id = `glass-${x}-${y}`;
      const bar = Math.max(1, w * 0.075);
      const sash = w >= 12 ? `<path d="M0 ${rail}l${w} ${slope} M${w / 2} 0v${h}" stroke="black" stroke-width="${bar}"/>` : "";

      const shade = h >= 32 && w < 60 && h / w < 2.6 ? passerby(w, h) : "";
      return `<g transform="translate(${x} ${y})" style="--period:${4.9 + (i % 7) * 0.39}s;--offset:-${i * 2.32 + 0.7}s">
    <ellipse class="warm-halo" cx="${w / 2}" cy="${h / 2}" rx="${w * 0.94}" ry="${h * 0.81}" fill="url(#lamplight)"/>
    <svg class="pane" width="${w}" height="${h}" overflow="hidden">
      <mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
        <rect width="${w}" height="${h}" rx="${w * 0.08}" fill="white"/>${sash}
      </mask>
      <g mask="url(#${id})">
      <rect class="room-light" width="${w}" height="${h}" fill="url(#dusk)"/>
      <ellipse class="candle" cx="${w * 0.45}" cy="${h * 0.65}" rx="${w * 0.58}" ry="${h * 0.48}" fill="url(#lamplight)" style="animation-duration:${1.45 + (i % 6) * 0.15}s"/>
      ${shade}
      </g>
    </svg>
  </g>`;
    })
    .join("");
}
// Coordinates follow the bus photograph at 650 units wide. Each pane is
// clipped to its own glass so the original passengers and red pillars show.
function busGlass(): string {
  const rows = [
    [[201,144,226,136,171],[231,135,264,128,166],[269,127,303,121,161],
     [308,120,347,113,156],[353,111,400,104,150]],
    [[200,209,226,206,244],[230,205,260,202,244],[264,202,301,199,243],
     [306,198,347,195,242],[414,191,456,190,232]],
  ];
  const glass = rows.flatMap((row, deck) => row.map(([x,y,right,top,bottom], i) => {
    const w = right - x;
    const h = bottom - top;
    const id = `passenger-${deck}-${i}`;
    const rise = deck ? 1 : w * 0.14;
    return `<g transform="translate(${x} ${top})" style="--period:${4.8+i*.64+deck*.35}s;--offset:-${i*1.71+deck*3.7}s">
      <clipPath id="${id}"><path d="M0 ${y-top+4} Q0 ${y-top} 5 ${y-top} L${w-4} 0 Q${w} 0 ${w} 4 V${h-rise} L0 ${h}Z"/></clipPath>
      <g clip-path="url(#${id})">
        <rect class="room-light" width="${w}" height="${h}" fill="url(#dusk)"/>
        <ellipse class="candle" cx="${w*.5}" cy="${h*.26}" rx="${w*.62}" ry="${h*.43}" fill="url(#lamplight)"/>
        ${i===4 ? "" : `<g opacity=".49">${passerby(w,h)}</g>`}
      </g></g>`;
  })).join("");
  const lamps = [[424,272,16],[505,272,14],[414,244,6],[424,292,5],[504,291,5],[470,256,4],[453,263,4],[488,264,4]];
  return `<g transform="scale(${1672/650})">${glass}${lamps.map(([x,y,r],i) =>
    `<g transform="translate(${x} ${y})" style="--period:${3.6+i*.31}s;--offset:-${i*.83}s">
      <circle class="glint" r="${r*1.7}" fill="url(#lamplight)"/>
      <circle class="candle" r="${r*.38}" fill="#fffbd5"/>
    </g>`).join("")}</g>`;
}

export function streetWindows(): string {
  const homes: Pane[] = [
    [14, 57, 35, 111, 31, 10],
    [101, 76, 20, 27, 19, 4],
    [323, 53, 29, 123, 52, 9],
    [495, 151, 42, 80, 37, 7],
    [562, 167, 36, 77, 36, 7],
    [697, 207, 34, 50, 36, 4],
    [323, 279, 28, 70, 39, 6],
    [29, 455, 102, 70, 22, 9],
    [186, 470, 67, 74, 25, 5],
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
  return `<svg viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${panes(homes)}${busGlass()}<g transform="scale(2.38857)">${glints(lights, 1.25)}${fairyLights(tree, 3.3)}</g></svg>`;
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
    [170, 840, 34, 43, 19],
    [323, 821, 43, 58, 26],
    [493, 893, 22, 34, 15],
    [652, 882, 20, 23, 11],
    [947, 897, 20, 25, 11],
    [1135, 924, 15, 16, 8],
    [1359, 892, 40, 45, 22],
    [1566, 675, 6, 11, 5],
    [1602, 674, 4, 12, 4],
    [1327, 663, 3, 7, 5],
    [1348, 663, 3, 7, 4],
    [1399, 658, 3, 8, 4],
    [240, 672, 8, 16, 9],
    [311, 671, 8, 17, 9],
    [445, 676, 5, 15, 7],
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
  return `<defs><radialGradient id="dusk" r="72%"><stop stop-color="#46142a"/><stop offset=".62" stop-color="#5d1c14" stop-opacity=".78"/><stop offset="1" stop-color="#602114" stop-opacity="0"/></radialGradient><radialGradient id="lamplight"><stop stop-color="#fff9ac"/><stop offset=".35" stop-color="#ffb02f" stop-opacity=".68"/><stop offset="1" stop-color="#ff7900" stop-opacity="0"/></radialGradient></defs>${panes(homes)}${glints(lamps, 1)}`;
}

const crossingSeconds = 16;
const departure = 1.25;
function ferryWindows(): string {
  return Array.from(
    { length: 10 },
    (_, i) => `<g transform="translate(${-53 + 10 * i} -26)">
   <rect width="8" height="10" fill="#372140"/>
   <rect x="1" y="1" width="6" height="7" fill="${i % 4 === 2 ? "#da8138" : "#ffda73"}"/>
   <path d="M1 2h6" stroke="#fff9cc" stroke-width="2"/>
   ${i % 3 === 1 ? '<path d="M2 9v-3h4v3" fill="#643342"/>' : ""}
   <rect x="1" y="22" width="6" height="2" fill="#c2a67f"/>
 </g>`,
  ).join("");
}

function riverBoat(): string {
  return `<g class="ferry">
  <defs>
   <linearGradient id="hullPaint" x2="0" y2="1"><stop stop-color="#485182"/><stop offset=".55" stop-color="#192442"/><stop offset="1" stop-color="#070d2a"/></linearGradient>
   <linearGradient id="deckPaint" x2="0" y2="1"><stop stop-color="#fffbe5"/><stop offset="1" stop-color="#c79d79"/></linearGradient>
  </defs>
  <g class="wash" fill="none" stroke-linecap="round">
    <path d="M-55 -2L-160 7M-58 2L-135 13M-45 4L-108 16" stroke="#86d9fd" stroke-width="2.5" stroke-dasharray="12 6 4 7" class="wake"/>
    <path d="M-46 7h88M-37 12h62M-19 18h35" stroke="#ffbd54" stroke-dasharray="9 5 2 3" opacity=".8" stroke-width="3" class="wake"/>
  </g>
  <g class="vessel" shape-rendering="crispEdges">
   <path d="M-64 -15v-23M25 -40v-19M17 -51h16" stroke="#dfd3bf" stroke-width="2"/>
   <path d="M-64 -37l-15 3 2 6 13 -2Z" fill="#e62e45"/><path d="M-65 -35l-11 2" stroke="#ffdd91"/>
   <path d="M-40 -29l-4 -17h14l4 17Z" fill="#bd2139"/><path d="M-44 -43h15" stroke="#19213a" stroke-width="6"/>
   <path d="M-57 -14v-15H7v-13h31l9 13 8 16Z" fill="url(#deckPaint)" stroke="#351c3a" stroke-width="2"/>
   <path d="M-61 -30H48M4 -43h36" stroke="#be2039" stroke-width="4"/>
   <path d="M-60 -32H47M5 -45h34" stroke="#fff9de" stroke-width="2"/>
   <path d="M11 -34v-6h24l5 6Z" fill="#253756"/><path d="M18 -40v6M26 -40v6M34 -40l2 6" stroke="#ffcb6c" stroke-width="2"/>
   <path d="M-56 -32v-8h60M-49 -40v8M-34 -40v8M-19 -40v8M-4 -40v8M49 -12v-9h19v9M59 -21v9" fill="none" stroke="#fff4d5" stroke-width="1.5"/>
   <path d="M-70 -15H41L77 -20L65 -4L54 2H-60Z" fill="url(#hullPaint)" stroke="#110f2b" stroke-width="2"/>
   ${ferryWindows()}
   <path d="M-70 -13H42L73 -18" stroke="#fff4cb" fill="none" stroke-width="3"/>
   <path d="M-64 -2H56L66 -6" stroke="#e43445" fill="none" stroke-width="4"/>
   <circle cx="-40" cy="-14" r="5.5" fill="none" stroke="#e64334" stroke-width="3"/>
   <circle cx="-40" cy="-14" r="5.5" fill="none" stroke="#fff5ca" stroke-width="3" stroke-dasharray="4 5"/>
   <g transform="translate(40 -45)" shape-rendering="geometricPrecision">${hornWaves("ferry")}</g>
   <circle cx="25" cy="-59" r="2" fill="#ff6b64"/>
   <circle cx="67" cy="-20" r="13" fill="url(#lamplight)"/><circle cx="67" cy="-20" r="2.5" fill="white"/>
  </g>
  <path d="M-73 2L-52 0H46L64 -4L75 -2" stroke="#b0ecff" stroke-width="2.2" fill="none"/>
 </g>`;
}

function sail(boat: SVGElement, t: number): void {
  const phase = t % (crossingSeconds * 2);
  const east = phase < crossingSeconds;
  const u = (east ? phase : 2 * crossingSeconds - phase) / crossingSeconds;
  // Brief acceleration leaving each landing, steady cruising through the centre.
  const edge = Math.min(u, 1 - u);
  const travelled = edge < 0.12 ? (edge * edge) / 0.24 : edge - 0.06;
  const progress = travelled / 0.88;
  const x = 893 + 467 * (u < 0.5 ? progress : 1 - progress);
  const y = 791 + 19 * sin(PI * u) + 1.65 * sin(2.4 * t) + 0.55 * sin(4.7 * t);
  boat.setAttribute(
    "transform",
    `translate(${x} ${y}) scale(${east ? 1 : -1} 1)`,
  );
  boat
    .querySelector(".vessel")!
    .setAttribute("transform", `rotate(${1.25 * sin(t * 2.4 + 0.6)})`);
  boat.style.opacity = String(Math.min(1, edge * 14));
}
function passerby(w: number, h: number): string {
  const duration = 7 + Math.random() * 6;
  const scale = Math.min(1.25, Math.max(0.57, (h / w) * 0.57));
  const delay = -duration * Math.random();
  return `<svg width="${w}" height="${h}" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="hidden">
  <g class="passerby" style="animation-duration:${duration}s;animation-delay:${delay}s" fill="#21132d" opacity=".75">
    <g transform="translate(0 34) scale(${scale * .78} .67)"><ellipse cx="0" cy="40" rx="17" ry="14"/>
    <path d="M-10 51H10L12 57Q39 61 41 74L48 107H-46L-41 76Q-38 61 -11 57Z"/></g>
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
