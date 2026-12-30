export interface NewYearCelebration {
  country: string;
  flag: string;
  city: string;
}

/** Keeps a small, readable country pennant attached to Wolly's moving body. */
export function updateNewYearFlag(
  pet: HTMLElement,
  celebration: NewYearCelebration | null,
): void {
  let mount = pet.querySelector<HTMLSpanElement>(".new-year-flag");
  if (!celebration) {
    mount?.remove();
    return;
  }
  if (!mount) {
    mount = document.createElement("span");
    mount.className = "new-year-flag";
    mount.setAttribute("role", "img");
    pet.append(mount);
  }
  // Rebuild the tiny decoration if another sprite update cleared its children.
  if (!mount.querySelector(".new-year-flag-cloth")) {
    mount.replaceChildren();
    const pole = document.createElement("span");
    pole.className = "new-year-flag-pole";
    pole.setAttribute("aria-hidden", "true");
    const cloth = document.createElement("span");
    cloth.className = "new-year-flag-cloth";
    cloth.setAttribute("aria-hidden", "true");
    mount.append(pole, cloth);
  }
  const label = `${celebration.country} flag · ${celebration.city} New Year fireworks`;
  mount.setAttribute("aria-label", label);
  mount.title = label;
  mount.dataset.country = celebration.country;
  mount.dataset.city = celebration.city;
  mount.querySelector<HTMLElement>(".new-year-flag-cloth")!.textContent = celebration.flag;
}

export function clearNewYearFlag(pet: HTMLElement): void {
  updateNewYearFlag(pet, null);
}
