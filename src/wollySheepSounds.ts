// Action recordings embedded in the original desktopPet yellow_sheep definition.
import recordings from "./data/sheepRecordings.json";
type Recording = { file: string; probability: number };
const original: Record<string, Recording> = recordings;
const actions: Record<string, string[]> = {
  "Happy hop":["jump","jump_down"], Jump:["jump"], Flip:["king_jump"],
  Snack:["eat","eat 1","eat 2","eat 3","eat 4","eat 5"],
  Bath:["bath_start","bath1c","bath_startC"], Walk:["walk_task6"],
  Climb:["wall_kickjump"], Crash:["fall_die","king_fall_ded"],
  Curious:["sneeze"], Sing:["tongue_flick2"],
};
export function createSheepSounds() {
  const playing = new Set<HTMLAudioElement>();
  let last = 0;
  const stop = () => { for (const a of playing) { a.pause(); a.src = ""; } playing.clear(); };
  const play = (state: string, ctx: AudioContext | undefined, force: boolean, duck: () => void) => {
    if (!ctx || document.hidden || (!force && performance.now() - last < 1800)) return;
    const names = actions[state];
    const vocal = ["Talk","Sing","Curious","Happy hop","Greet","Sleep"].includes(state);
    if (vocal && (force || Math.random() < .55)) {
      last = performance.now(); duck();
      const t = ctx.currentTime, o = ctx.createOscillator(), lfo = ctx.createOscillator();
      const wobble = ctx.createGain(), mouth = ctx.createBiquadFilter(), gain = ctx.createGain();
      const duration = state === "Sleep" ? .65 : .47;
      o.type = "sawtooth"; o.frequency.setValueAtTime(215, t);
      o.frequency.linearRampToValueAtTime(285, t+.1);
      o.frequency.exponentialRampToValueAtTime(165, t+duration);
      lfo.frequency.value = 24; wobble.gain.value = 13;
      lfo.connect(wobble).connect(o.frequency);
      mouth.type = "bandpass"; mouth.frequency.setValueAtTime(850,t);
      mouth.frequency.linearRampToValueAtTime(570,t+duration); mouth.Q.value = 1.2;
      gain.gain.setValueAtTime(.0001,t); gain.gain.exponentialRampToValueAtTime(.045,t+.045);
      gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
      o.connect(mouth).connect(gain).connect(ctx.destination);
      o.start(t); lfo.start(t); o.stop(t+duration); lfo.stop(t+duration);
      o.onended = () => { o.disconnect(); lfo.disconnect(); wobble.disconnect(); mouth.disconnect(); gain.disconnect(); };
      return;
    }
    if (!names) return;
    const rec = original[names[Math.floor(Math.random()*names.length)]];
    if (!rec || (!force && Math.random() > rec.probability)) return;
    last = performance.now(); duck();
    const a = new Audio("/audio/sheep/" + rec.file); a.volume = .32;
    playing.add(a);
    const finish = () => { playing.delete(a); };
    a.onended = finish; a.onerror = finish;
    void a.play().catch(finish);
  };
  return { play, stop };
}
