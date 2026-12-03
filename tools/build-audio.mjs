// 예시 곡의 임시 음원을 만든다. 3단계까지는 실제 곡 대신 박이 분명한 드럼과 베이스를 합성해 쓴다.
// - 무브 차트와 같은 48박(인트로 8, 벌스 16, 후렴 16, 아웃트로 8)에 끝 박 2개를 더한다
// - 첫 박은 파일의 0초에 둔다. 플레이 박 시계가 재생 위치를 박으로 바꾸므로 앞에 빈 소리가 있으면 안 된다
// - 폰 스피커에 맞춘 섞기: 폰은 300Hz 아래를 거의 못 내므로 베이스 배음, 킥 몸통, 한 옥타브 올린 화음으로 가운데 소리를 채우고,
//   하이햇과 스네어의 6kHz 위 쉿소리는 걸러 낮춘다 (전에는 폰에서 들리는 소리의 70~88%가 쉿소리였다). 구간마다 크기 차이도 줄였다
// - 결과: assets/audio/song-{a,b,c}.mp3 (lame 또는 ffmpeg 필요, brew install lame). 다시 만들 때만 돌린다: node tools/build-audio.mjs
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
const BEATS = 48, TAIL = 2;
let seed = 7;
const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed / 0x7fffffff) * 2 - 1; };
function render({ bpm, root, prog }) {
  seed = 7;
  const beat = 60 / bpm;
  const n = Math.ceil((BEATS + TAIL) * beat * RATE);
  const out = new Float32Array(n);
  const add = (start, dur, fn) => { const s0 = Math.round(start * RATE); const len = Math.min(n - s0, Math.round(dur * RATE)); for (let i = 0; i < len; i++) out[s0 + i] += fn(i / RATE); };
  // 한 극 저역 통과 (소리를 둥글게)
  const lp = (hz) => { const k = 1 - Math.exp((-2 * Math.PI * hz) / RATE); let y = 0; return (x) => (y += k * (x - y)); };
  const semis = (f, s) => f * Math.pow(2, s / 12);
  // 킥: 낮은 울림 + 폰에서도 들리는 짧은 몸통(180~120Hz)과 부드러운 두드림
  const kick = (t0, g = 1) => { const f = lp(2500);
    add(t0, 0.45, (t) => g * (0.8 * Math.exp(-t * 8) * Math.sin(2 * Math.PI * (48 * t + (95 * (1 - Math.exp(-t * 32))) / 32))
      + 0.22 * Math.exp(-t * 30) * Math.sin(2 * Math.PI * (120 * t + (60 * (1 - Math.exp(-t * 40))) / 40))
      + 0.06 * f(noise()) * Math.exp(-t * 120))); };
  // 스네어: 몸통(200Hz)을 키우고 쉿소리는 걸러 줄인다
  const snare = (t0, g = 1) => { const f = lp(5000); let last = 0;
    add(t0, 0.22, (t) => { const w = f(noise()); const hp = w - last * 0.5; last = w;
      return g * (0.3 * hp * Math.exp(-t * 22) + 0.32 * Math.sin(2 * Math.PI * 200 * t) * Math.exp(-t * 25) + 0.12 * Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t * 35)); }); };
  // 하이햇: 위쪽을 걸러 날카로움을 덜고, 시작을 1.5ms 부드럽게, 크기는 낮게
  const hat = (t0, open = false, g = 1) => { const f = lp(7000); let last = 0;
    add(t0, open ? 0.16 : 0.05, (t) => { const w = f(noise()); const hp = w - last; last = w;
      return g * 0.09 * Math.min(1, t / 0.0015) * hp * Math.exp(-t * (open ? 22 : 75)); }); };
  // 베이스: 배음을 더해 작은 스피커에서도 음이 들리게 (톱니 꼴, 6배음까지)
  const bass = (t0, f, dur, g = 1) => add(t0, dur, (t) => {
    const env = Math.min(1, t * 200) * Math.exp(-t * 3.2) * (t > dur - 0.02 ? Math.max(0, (dur - t) / 0.02) : 1);
    const ph = 2 * Math.PI * f * t; let v = 0; for (let k = 1; k <= 6; k++) v += Math.sin(k * ph) / (k === 1 ? 1 : k * 1.3);
    return g * 0.27 * env * v; });
  // 화음: 한 옥타브 올려 가운데 소리를 채운다. 찌르는 화음은 홀수 배음 셋만 (네모파의 거친 소리 대신)
  const chord = (t0, f, dur, g = 1, stab = false) => {
    const notes = [semis(f, 24), semis(f, 27), semis(f, 31), semis(f, 36)];
    add(t0, dur, (t) => {
      const env = stab ? Math.min(1, t * 300) * Math.exp(-t * 9) : Math.min(1, t * 3) * Math.min(1, Math.max(0, (dur - t) / 0.3));
      let v = 0; for (const x of notes) { const ph = 2 * Math.PI * x * t; v += stab ? Math.sin(ph) + Math.sin(3 * ph) / 6 + Math.sin(5 * ph) / 15 : Math.sin(ph) + 0.2 * Math.sin(2 * ph); }
      return g * (stab ? 0.07 : 0.05) * env * v; }); };
  for (let b = 0; b < BEATS; b++) {
    const t = b * beat, bar = Math.floor(b / 4), inBar = b % 4, f = semis(root, prog[bar % 4]);
    const sec = b < 8 ? 0 : b < 24 ? 1 : b < 40 ? 2 : 3;
    if (sec === 0 || sec === 3) {
      if (inBar % 2 === 0) kick(t, 0.85);
      hat(t, false, 0.6); hat(t + beat / 2, false, 0.4);
      if (inBar === 0) chord(t, f, beat * 4, 1.1);
      if (inBar === 0 || inBar === 2) bass(t, f, beat * 1.8, 0.75);
    } else if (sec === 1) {
      if (inBar % 2 === 0) kick(t); if (inBar === 3) kick(t + beat / 2, 0.6);
      if (inBar % 2 === 1) snare(t);
      hat(t, false, 0.7); hat(t + beat / 2, false, 0.45);
      if (inBar === 0) chord(t, f, beat * 4, 0.9);
      bass(t, f, beat * 0.9, 0.9);
    } else {
      kick(t, 1.05); if (inBar % 2 === 1) snare(t, 1.1);
      hat(t, false, 0.6); hat(t + beat / 2, true, 0.5);
      chord(t + beat / 2, f, beat * 0.45, 1, true);
      bass(t, f, beat * 0.45, 1); bass(t + beat / 2, semis(f, 12), beat * 0.45, 0.6);
    }
  }
  const end = BEATS * beat;
  kick(end, 1); hat(end, true, 0.6); chord(end, root, beat * TAIL, 1.2); bass(end, root, beat * TAIL, 0.9);
  // 크기 맞추기: 후렴 rms를 목표로 올리고, 넘치는 봉우리는 부드럽게 눌러 -1dBFS 안에 둔다
  const a = Math.round(24 * beat * RATE), z = Math.round(40 * beat * RATE); let sum = 0; for (let i = a; i < z; i++) sum += out[i] ** 2;
  const gain = Math.pow(10, -14 / 20) / Math.sqrt(sum / (z - a));
  const ceil = 0.89; for (let i = 0; i < n; i++) { const v = out[i] * gain; out[i] = Math.abs(v) < 0.6 ? v : Math.sign(v) * (0.6 + (ceil - 0.6) * Math.tanh((Math.abs(v) - 0.6) / (ceil - 0.6))); }
  // 끝 0.3초 줄여 끝내기
  const fade = Math.round(0.3 * RATE); for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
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
const hasLame = spawnSync('lame', ['--version']).status === 0;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'movestack-audio-'));
for (const s of SONGS) {
  const w = path.join(tmp, `song-${s.id}.wav`);
  fs.writeFileSync(w, wav(render(s)));
  const out = path.join(dir, `song-${s.id}.mp3`);
  const r = hasLame
    ? spawnSync('lame', ['--quiet', '-b', '96', '-m', 'm', w, out], { stdio: 'inherit' })
    : spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', w, '-codec:a', 'libmp3lame', '-b:a', '96k', '-ac', '1', out], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`mp3 만들기 실패: ${s.id}`);
  console.log(`${out}: ${s.bpm} BPM, ${(((BEATS + TAIL) * 60) / s.bpm).toFixed(1)}초, ${fs.statSync(out).size} 바이트`);
}
fs.rmSync(tmp, { recursive: true, force: true });
