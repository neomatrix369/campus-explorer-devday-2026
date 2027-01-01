import { newYearCities, type NewYearCity } from "./wollyNewYearData";
import { updateNewYearFlag } from "./wollyNewYearFlag";

const firstMidnight = Date.UTC(2026, 11, 31, 10);
// Pago Pago and Alofi are the last inhabited places at UTC−11 (11:00 UTC).
// Leave the following hour as their finale; UTC−12 is uninhabited Baker/Howland.
const lastMidnight = Date.UTC(2027, 0, 1, 12);
const hourMs = 3_600_000;

export interface FireworkBeat {
  city: NewYearCity;
  startsAt: number;
  endsAt: number;
}

export function createNewYearRelay(
  world: HTMLElement,
  pets: () => readonly HTMLElement[],
  burst: (x: number, y: number, playSound?: boolean) => void,
  now: () => number = Date.now,
  onCityChange: (city: NewYearCity) => void = () => {},
): { tick: () => void; stop: () => void } {
  const beats = scheduleBeats();
  let activeCity = "";
  let shots = 0;
  const update = (): void => {
    const time = now();
    const beat = beats.find((item) => time >= item.startsAt && time < item.endsAt);
    const nextBeat = beats.find((item) => item.startsAt > time && item.startsAt - time <= 10_000);
    if (!beat) {
      if (nextBeat) {
        showCountdown(world, nextBeat.city, Math.floor((nextBeat.startsAt - time) / 1000));
        return;
      }
      if (activeCity) {
        pets().forEach((pet) => updateNewYearFlag(pet, null));
        delete world.dataset.newYearCity;
        delete world.dataset.newYearCountry;
      }
      world.querySelector(".new-year-label")?.remove();
      activeCity = "";
      return;
    }
    // Refresh flags continuously so a sheep spawned during a city segment gets one too.
    pets().forEach((pet) => updateNewYearFlag(pet, { country: beat.city.country, flag: beat.city.flag, city: beat.city.name }));
    if (beat.city.name !== activeCity) {
      activeCity = beat.city.name;
      world.dataset.newYearCity = beat.city.name;
      world.dataset.newYearCountry = beat.city.country;
      let label = world.querySelector<HTMLElement>(".new-year-label");
      if (!label) {
        label = document.createElement("div");
        label.className = "new-year-label";
        label.setAttribute("aria-live", "polite");
        world.append(label);
      }
      delete label.dataset.countdown;
      label.textContent = `🎆 ${beat.city.flag} ${beat.city.name} · ${beat.city.country} · New Year!`;
      label.classList.remove("new-year-arrival");
      void label.offsetWidth;
      label.classList.add("new-year-arrival");
      shots = time;
      for (const [x, y] of [
        [0.12, 0.23], [0.27, 0.12], [0.43, 0.3],
        [0.59, 0.14], [0.75, 0.27], [0.89, 0.11],
      ]) burst(world.clientWidth * x, world.clientHeight * y, false);
      onCityChange(beat.city);
    }
    // Keep the current country's flag until its midnight. The countdown previews
    // the next handoff, then the normal arrival banner and pennant switch at zero.
    if (nextBeat) showCountdown(world, nextBeat.city, Math.floor((nextBeat.startsAt - time) / 1000));
    // Keep the sky alive for the whole city's celebration, not only at the hand-off.
    // A new burst arrives before the previous one fades, so the relay reads as continuous.
    if (time - shots >= 420) {
      shots = time;
      const x = world.clientWidth * (.12 + Math.random() * .76);
      const y = world.clientHeight * (.1 + Math.random() * .32);
      burst(x, y);
      burst(world.clientWidth * (.12 + Math.random() * .76), world.clientHeight * (.1 + Math.random() * .32), false);
      if (Math.random() > .45)
        burst(world.clientWidth * (.12 + Math.random() * .76), world.clientHeight * (.1 + Math.random() * .32), false);
    }
  };
  return { tick: update, stop: () => { pets().forEach((pet) => updateNewYearFlag(pet, null)); world.querySelector(".new-year-label")?.remove(); delete world.dataset.newYearCity; delete world.dataset.newYearCountry; } };
}

function showCountdown(world: HTMLElement, city: NewYearCity, seconds: number): void {
  let label = world.querySelector<HTMLElement>(".new-year-label");
  if (!label) {
    label = document.createElement("div");
    label.className = "new-year-label";
    label.setAttribute("aria-live", "polite");
    world.append(label);
  }
  label.dataset.countdown = "true";
  const text = `⏳ ${city.flag} ${city.name} · ${city.country} in ${seconds}`;
  if (label.textContent !== text) label.textContent = text;
}

export function scheduleBeats(cities: readonly NewYearCity[] = newYearCities): FireworkBeat[] {
  const ordered = [...cities].sort((a, b) => b.utcOffsetMinutes - a.utcOffsetMinutes);
  const midnightUtc = Date.UTC(2027, 0, 1);
  const starts = ordered.map((city) => midnightUtc - city.utcOffsetMinutes * 60_000);
  return ordered.map((city, index) => ({
    city,
    startsAt: Math.max(firstMidnight, starts[index]),
    endsAt: Math.min(lastMidnight, starts[index + 1] ?? lastMidnight),
  })).filter((beat) => beat.startsAt < beat.endsAt);
}

export function utcWindow(): { startsAt: number; endsAt: number; lengthHours: number } {
  return { startsAt: firstMidnight, endsAt: lastMidnight, lengthHours: (lastMidnight - firstMidnight) / hourMs };
}
