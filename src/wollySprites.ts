/** Same runtime catalog as native-pet/PetCatalog.swift. Artwork credited to LiL_Stenly. */
const catalog = "./wolly/animations.xml";
const clips = new Map<number, number[]>();
export async function loadSheep(): Promise<void> {
  const response = await fetch(catalog, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error("Catalog unavailable");
  const xml = new DOMParser().parseFromString(
    await response.text(),
    "application/xml",
  );
  const data = xml.querySelector("image png")?.textContent?.trim();
  if (!data || !/^iVBOR[\w+/=\s]+$/.test(data))
    throw Error("Invalid sprite sheet");
  const image = new Image();
  image.src = "data:image/png;base64," + data;
  await image.decode();
  if (image.width !== 640 || image.height !== 440)
    throw Error("Unexpected tile grid");
  for (const clip of xml.querySelectorAll("animation")) {
    const frames = Array.from(
      clip.querySelectorAll("sequence frame"),
      (frame) => Number(frame.textContent),
    );
    if (frames.length) clips.set(Number(clip.id), frames);
  }
  if (clips.size !== 57) throw Error("Incomplete catalog");
  document.documentElement.style.setProperty(
    "--sheep",
    'url("' + image.src + '")',
  );
  document.documentElement.classList.add("original");
}
export function pose(
  node: HTMLElement,
  sequence: number[],
  time: number,
  rate: number,
  loop = false,
  repeatFrom = 0,
): void {
  if (!clips.size) {
    // The lightweight 4×2 fallback sheet starts with an exact original walk
    // frame. Until the full XML atlas is ready, keep that frame aligned.
    node.style.backgroundPosition = "0% 0%";
    return;
  }
  const tiles = sequence.flatMap((id) => clips.get(id) ?? [2]);
  const tick = Math.floor(time * rate);
  const frame =
    tiles[loop && tick >= tiles.length
      ? repeatFrom + (tick - repeatFrom) % (tiles.length - repeatFrom)
      : Math.min(tiles.length - 1, tick)];
  node.style.backgroundPosition =
    ((frame % 16) * 100) / 15 + "% " + Math.floor(frame / 16) * 10 + "%";
}
export function animateSheep(
  node: HTMLElement,
  state: string,
  age: number,
  d: number,
  vy: number,
  variant: number,
): void {
  const sprite = node.querySelector<HTMLElement>(".sprite")!,
    prop = node.querySelector<HTMLElement>(".prop")!;
  if (state === "Black sheep") {
    blackSheepGreeting(sprite, prop, age, d);
    return;
  }
  prop.style.opacity = "";
  // Native 37 starts with two turning frames. Only 15 and 16 repeat.
  // Clip 38 rounds the corner once, then 39 keeps the feet on the ceiling.
  const corner = state === "Ceiling" && age < 0.6;
  const stride = state === "Ceiling" && !corner ? age - 0.6 : age;
  const sequences: Record<string, number[]> = {
    Curious: [2, 14, 3],
    "Happy hop": [14, 2],
    Walk: [1],
    Run: age < 1.25 ? [35] : [7],
    Turn: [2, 3],
    Drag: [4],
    Fall: vy > 530 ? [6] : [5],
    Land: [9],
    Crash: [10],
    Pee: [11, 12],
    Remove: [13],
    Sync: [14],
    Sleep: [variant],
    Wake: [variant + 1],
    Bath: [21, 22, 47, 48],
    Jump: [25],
    Snack: [26],

    Climb: [37],
    Ceiling: corner ? [38] : [39],
    Descend: [41],
    Over: [42],
    Peek: [43],
    Drop: [44, 45, 46],
    Slip: [51, 52, 53, 54],
    Toss: [55],
    Flip: [8],
    Sit: [14],
    Sing: [14],
    Talk: [14],
    Through: [57],
    Brake: [36],
  };
  const rates: Record<string, number> = {
    Walk: 5,
    Run: age < 1.25 ? 6.4 : 10,
    Jump: 10,
    Flip: 10,
    Drag: 20,
    Turn: 5,
    Land: 7,
    Crash: 3,
    Sleep: 5,
    Bath: 17,
    Snack: 3.33,
    Climb: 6.67,
    Ceiling: corner ? 5 : 1 / 0.15,
    Descend: 6.67,
    Toss: 33,
    Drop: 17,
    Slip: 16,
    Brake: 6.9,
  };
  pose(
    sprite,
    sequences[state] ?? [1],
    stride,
    rates[state] ?? 8,
    [
      "Walk",
      "Run",
      "Climb",
      "Ceiling",
      "Descend",
      "Drag",
      "Sing",
      "Talk",
      "Through",
    ].includes(state),
    state === "Climb" ? 2 : 0,
  );
  // The original eSheep side-facing frames point left. Flip them for rightward
  // travel; wall clips have their own orientation and keep the native mapping.
  const wall = state === "Climb" || state === "Descend" || corner;
  sprite.style.transform = "scaleX(" + (wall ? d : -d) + ")";
  prop.textContent = "";
  const props: Record<string, number[]> = {
    Bath: [23, 24],
    Snack: [27],
  };
  const ids = props[state];
  prop.hidden = !ids;
  if (ids) {
    pose(prop, ids, age, 12);
    prop.style.left = state === "Bath" ? "0" : d * 84 + "%";
    prop.style.transform = "scaleX(" + -d + ")";
  }
}
export const greetingLength = 6.8;
function blackSheepGreeting(
  sprite: HTMLElement,
  prop: HTMLElement,
  age: number,
  d: number,
): void {
  // The catalogue already draws the two sheep facing each other.
  const direction = Math.sign(d) || 1;
  const arrive = 1.85;
  const leave = 5.35;
  const ease = (u: number): number => u * u * (3 - 2 * u);
  const progress = ease(
    Math.min(
      1,
      age / arrive,
      Math.max(0, (greetingLength - age) / (greetingLength - leave)),
    ),
  );
  const gap = Number(sprite.parentElement!.dataset.room);
  const step = Math.min(0.23, (gap - 1) * 0.24);
  const contact = age >= arrive && age < leave;
  if (contact) {
    pose(sprite, [30], age - arrive, 4.2);
    pose(prop, [33], 0, 1);
  } else {
    pose(sprite, [29], age, 5, true);
    pose(prop, [32], age, 7, true);
  }
  // Walk toward the black sheep, turn together for the greeting, then face
  // back toward the original path as the two sprites separate.
  const facing = age < arrive ? direction : -direction;
  sprite.style.transform = `translateX(${d * progress * step * 100}%) scaleX(${facing})`;
  prop.style.transform = `scaleX(${-direction})`;
  const distance =
    direction * Math.max(1, gap * (1 - progress) + (1 + step) * progress) * 100;
  prop.style.left = distance + "%";
  prop.style.opacity = String(
    Math.min(1, age / 0.24, (greetingLength - age) / 0.42),
  );
  prop.hidden = false;
}
