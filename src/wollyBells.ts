// A quiet, synthesized Westminster chime, followed by the Great Bell.
const notes = { B: 246.94, E: 329.63, Fs: 369.99, Gs: 415.30 };
const melody = ["Gs", "Fs", "E", "B", "E", "Gs", "Fs", "B", "Gs", "E", "Fs", "B", "B", "Fs", "Gs", "E"] as const;

function bell(ctx: AudioContext, output: AudioNode, hz: number, at: number, length: number, level: number): void {
  // Inharmonic partials give the attack and the longer metallic tail.
  for (const [ratio, strength, decay] of [[1,1,1], [2.01,.46,.72], [2.98,.25,.48], [4.16,.14,.32], [5.43,.07,.2]]) {
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.frequency.value = hz * ratio;
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(level * strength, at + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + length * decay);
    oscillator.connect(envelope).connect(output);
    oscillator.start(at);
    oscillator.stop(at + length * decay + .02);
  }
}

export function ringWestminster(ctx: AudioContext, output: AudioNode, hour: number, preview = false): () => void {
  const channel = ctx.createGain();
  channel.connect(output);
  const start = ctx.currentTime + .06;
  melody.forEach((note, i) => bell(ctx, channel, notes[note], start + i * .38, 1.9, .024));
  const strikes = preview ? 1 : (hour % 12 || 12);
  for (let i = 0; i < strikes; i++) bell(ctx, channel, 164.81, start + 6.7 + i * 2.1, 4.6, .065);
  const disconnect = window.setTimeout(() => channel.disconnect(), (12 + strikes * 2.1) * 1000);
  return () => {
    clearTimeout(disconnect);
    channel.gain.setTargetAtTime(.0001, ctx.currentTime, .025);
    window.setTimeout(() => channel.disconnect(), 150);
  };
}

export function ringChurch(ctx: AudioContext, output: AudioNode, delay: number): () => void {
  const channel = ctx.createGain();
  const position = ctx.createStereoPanner();
  position.pan.value = -.05;
  channel.connect(position).connect(output);
  for (let i = 0; i < 3; i++) bell(ctx, channel, [220, 261.63, 196][i], ctx.currentTime + delay + i * 1.6, 4.2, .012);
  const disconnect = window.setTimeout(() => { channel.disconnect(); position.disconnect(); }, (delay + 9) * 1000);
  return () => {
    clearTimeout(disconnect);
    channel.gain.setTargetAtTime(.0001, ctx.currentTime, .025);
    window.setTimeout(() => { channel.disconnect(); position.disconnect(); }, 150);
  };
}

export function watchLondonHour(onHour: (hour: number) => void): void {
  const london = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", minute: "numeric", hourCycle: "h23" });
  let previous = Math.floor(Date.now() / 3600000);
  window.setInterval(() => {
    const now = Date.now(), current = Math.floor(now / 3600000);
    if (current === previous) return;
    previous = current;
    // Do not replay missed hours after a suspended or background tab wakes.
    if (document.hidden || now % 3600000 > 8000) return;
    const parts = london.formatToParts(new Date(now));
    const hour = Number(parts.find(p => p.type === "hour")?.value);
    const minute = Number(parts.find(p => p.type === "minute")?.value);
    if (minute === 0) onHour(hour);
  }, 1000);
}
