// 예시 곡의 임시 음원을 만든다. 3단계까지는 실제 곡 대신 박이 분명한 드럼과 베이스를 합성해 쓴다.
// - 무브 차트와 같은 48박(인트로 8, 벌스 16, 후렴 16, 아웃트로 8)에 끝 박 2개를 더한다
// - 첫 박은 파일의 0초에 둔다. 플레이 박 시계가 재생 위치를 박으로 바꾸므로 앞에 빈 소리가 있으면 안 된다
// - 결과: assets/audio/song-{a,b,c}.mp3 (ffmpeg 필요). 다시 만들 때만 돌린다: node tools/build-audio.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RATE = 44100;
const SONGS = [
  // id, BPM, 근음(Hz), 진행(근음에서 반음 수)
  { id: 'a', bpm: 118, root: 110, prog: [0, -4, 3, -2] }, // A 단조: Am F C G
  { id: 'b', bpm: 96, root: 73.42, prog: [0, 5, -2, 3] }, // D 단조: Dm Gm C F
  { id: 'c', bpm: 140, root: 82.41, prog: [0, -4, -2, 3] }, // E 단조: Em C D G
];
const BEATS = 48;
const TAIL = 2;

let seed = 7;
const noise = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return (seed / 0x7fffffff) * 2 - 1;
};

function render({ bpm, root, prog }) {
  const beat = 60 / bpm;
  const n = Math.ceil((BEATS + TAIL) * beat * RATE);
  const out = new Float32Array(n);
  const add = (start, dur, fn) => {
    const s0 = Math.round(start * RATE);
    const len = Math.min(n - s0, Math.round(dur * RATE));
    for (let i = 0; i < len; i++) out[s0 + i] += fn(i / RATE);
  };
  const kick = (t0, g = 1) => add(t0, 0.45, (t) => g * 0.9 * Math.exp(-t * 8) * Math.sin(2 * Math.PI * (48 * t + (95 * (1 - Math.exp(-t * 32))) / 32)));
  const snare = (t0, g = 1) => {
    let last = 0;
    add(t0, 0.25, (t) => {
      const w = noise();
      const hp = w - last * 0.6;
      last = w;
      return g * (0.42 * hp * Math.exp(-t * 20) + 0.3 * Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 28));
    });
  };
  const hat = (t0, open = false, g = 1) => {
    let last = 0;
    add(t0, open ? 0.3 : 0.06, (t) => {
      const w = noise();
      const hp = w - last;
      last = w;
      return g * 0.16 * hp * Math.exp(-t * (open ? 11 : 70));
    });
  };
  const semis = (f, s) => f * Math.pow(2, s / 12);
  const bass = (t0, f, dur, g = 1) =>
    add(t0, dur, (t) => {
      const env = Math.min(1, t * 200) * Math.exp(-t * 3.2) * (t > dur - 0.02 ? Math.max(0, (dur - t) / 0.02) : 1);
      const ph = 2 * Math.PI * f * t;
      return g * 0.34 * env * (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph));
    });
  const chord = (t0, f, dur, g = 1, stab = false) => {
    const notes = [semis(f, 12), semis(f, 15), semis(f, 19), semis(f, 24)];
    add(t0, dur, (t) => {
      const env = stab ? Math.min(1, t * 300) * Math.exp(-t * 9) : Math.min(1, t * 3) * Math.min(1, Math.max(0, (dur - t) / 0.3));
      let v = 0;
      for (const x of notes) {
        const p = (x * t) % 1;
        v += stab ? (p < 0.5 ? 1 : -1) * 0.5 + Math.sin(2 * Math.PI * x * t) * 0.5 : 1 - 4 * Math.abs(p - 0.5);
      }
      return g * (stab ? 0.045 : 0.035) * env * v;
    });
  };

  for (let b = 0; b < BEATS; b++) {
    const t = b * beat;
    const bar = Math.floor(b / 4);
    const inBar = b % 4;
    const f = semis(root, prog[bar % 4]);
    const sec = b < 8 ? 0 : b < 24 ? 1 : b < 40 ? 2 : 3;
    if (sec === 0 || sec === 3) {
      if (inBar % 2 === 0) kick(t, 0.8);
      hat(t, false, 0.7);
      hat(t + beat / 2, false, 0.5);
      if (inBar === 0) chord(t, f, beat * 4, 1);
      if (inBar === 0 || inBar === 2) bass(t, f, beat * 1.8, 0.7);
    } else if (sec === 1) {
      if (inBar % 2 === 0) kick(t);
      if (inBar === 3) kick(t + beat / 2, 0.6);
      if (inBar % 2 === 1) snare(t);
      hat(t, false, 0.9);
      hat(t + beat / 2, false, 0.6);
      if (inBar === 0) chord(t, f, beat * 4, 0.8);
      bass(t, f, beat * 0.9, 0.9);
    } else {
      kick(t, 1.05);
      if (inBar % 2 === 1) snare(t, 1.1);
      hat(t, false, 0.8);
      hat(t + beat / 2, true, 0.8);
      chord(t + beat / 2, f, beat * 0.45, 1, true);
      bass(t, f, beat * 0.45, 1);
      bass(t + beat / 2, semis(f, 12), beat * 0.45, 0.7);
    }
  }
  // 끝 박: 한 번 크게 치고 울림을 남긴다
  const end = BEATS * beat;
  kick(end, 1);
  hat(end, true, 1);
  chord(end, root, beat * TAIL, 1.2);
  bass(end, root, beat * TAIL, 0.9);

  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const k = 0.89 / peak;
  for (let i = 0; i < n; i++) out[i] *= k;
  return out;
}

function wav(samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) => buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), 44 + i * 2));
  return buf;
}

const dir = path.join(import.meta.dirname, '..', 'assets', 'audio');
fs.mkdirSync(dir, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'movestack-audio-'));
for (const s of SONGS) {
  const w = path.join(tmp, `song-${s.id}.wav`);
  fs.writeFileSync(w, wav(render(s)));
  const out = path.join(dir, `song-${s.id}.mp3`);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', w, '-codec:a', 'libmp3lame', '-b:a', '96k', '-ac', '1', out], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg 실패: ${s.id}`);
  console.log(`${out}: ${s.bpm} BPM, ${(((BEATS + TAIL) * 60) / s.bpm).toFixed(1)}초, ${fs.statSync(out).size} 바이트`);
}
fs.rmSync(tmp, { recursive: true, force: true });
