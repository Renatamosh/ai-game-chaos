// Small rewards for a tap: a few notes and a little confetti. Both are optional extras, so
// anything a browser refuses is skipped.
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let audio: AudioContext | undefined;
export function chime() {
  try {
    audio ??= new AudioContext();
    const ctx = audio;
    [440, 587, 740].forEach((pitch, i) => {
      const at = ctx.currentTime + i * 0.08;
      const note = ctx.createOscillator();
      const volume = ctx.createGain();
      note.type = "triangle";
      note.frequency.value = pitch;
      volume.gain.setValueAtTime(0.0001, at);
      volume.gain.linearRampToValueAtTime(0.07, at + 0.01);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
      note.connect(volume).connect(ctx.destination);
      note.start(at);
      note.stop(at + 0.18);
    });
  } catch {
    // No sound then.
  }
}

const COLORS = ["#ff2f6d", "#ffd23f", "#1f4fff", "#3fdc9b", "#7a3cf0"];
let running = false;
export function confetti() {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!pen || running || calm()) return;
  running = true;
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:60";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  let bits = Array.from({ length: 60 }, (_, i) => ({
    x: innerWidth * (i % 2),
    y: innerHeight * 0.75,
    vx: (i % 2 ? -1 : 1) * (4 + Math.random() * 13),
    vy: -9 - Math.random() * 14,
    turn: Math.random() * 6,
    size: 6 + Math.random() * 9,
    color: COLORS[i % COLORS.length],
  }));
  const frame = () => {
    pen.clearRect(0, 0, canvas.width, canvas.height);
    bits = bits.filter((b) => b.y < canvas.height + 20);
    for (const b of bits) {
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.42;
      b.vx *= 0.985;
      b.turn += 0.2;
      pen.save();
      pen.translate(b.x, b.y);
      pen.rotate(b.turn);
      pen.scale(1, Math.cos(b.turn * 2));
      pen.fillStyle = b.color;
      pen.fillRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.66);
      pen.restore();
    }
    if (bits.length) requestAnimationFrame(frame);
    else {
      canvas.remove();
      running = false;
    }
  };
  requestAnimationFrame(frame);
}
