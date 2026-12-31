import { newYearCities, weightedPlaybackMinutes, type NewYearCity } from "./wollyNewYearData";
import { updateNewYearFlag } from "./wollyNewYearFlag";

const firstMidnight = Date.UTC(2026, 11, 31, 10);
const lastMidnight = Date.UTC(2027, 0, 1, 11);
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
    if (!beat) {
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
      label.textContent = `🎆 ${beat.city.flag} ${beat.city.name} · ${beat.city.country} · New Year!`;
      label.classList.remove("new-year-arrival");
      void label.offsetWidth;
      label.classList.add("new-year-arrival");
      shots = time;
      burst(world.clientWidth * 0.25, world.clientHeight * 0.19, false);
      burst(world.clientWidth * 0.5, world.clientHeight * 0.12, false);
      burst(world.clientWidth * 0.75, world.clientHeight * 0.22, false);
      onCityChange(beat.city);
    }
    // Keep the sky alive for the whole city's celebration, not only at the hand-off.
    // A new burst arrives before the previous one fades, so the relay reads as continuous.
    if (time - shots >= 900) {
      shots = time;
      burst(world.clientWidth * (.2 + Math.random() * .6), world.clientHeight * (.12 + Math.random() * .36));
    }
  };
  return { tick: update, stop: () => { pets().forEach((pet) => updateNewYearFlag(pet, null)); world.querySelector(".new-year-label")?.remove(); delete world.dataset.newYearCity; delete world.dataset.newYearCountry; } };
}

export function scheduleBeats(cities: readonly NewYearCity[] = newYearCities): FireworkBeat[] {
  const ordered = [...cities].sort((a, b) => b.utcOffsetMinutes - a.utcOffsetMinutes);
  const totalMinutes = (lastMidnight - firstMidnight) / 60_000;
  const shares = weightedPlaybackMinutes(ordered, totalMinutes);
  const span = lastMidnight - firstMidnight;
  let cursor = firstMidnight;
  return shares.map(({ city, playbackMinutes }, index) => {
    const start = index === 0 ? firstMidnight : cursor;
    const end = index === shares.length - 1 ? lastMidnight : start + playbackMinutes * 60_000;
    cursor = end;
    return { city, startsAt: start, endsAt: end };
  });
}

export function utcWindow(): { startsAt: number; endsAt: number; lengthHours: number } {
  return { startsAt: firstMidnight, endsAt: lastMidnight, lengthHours: (lastMidnight - firstMidnight) / hourMs };
}
