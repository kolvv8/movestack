// Transition checker for MOVE STACK move charts.
// Reads CORE from the build tool, then checks every move-to-move join for direction, height, floor/stand and beat count.
import fs from 'fs';
const tool=process.argv[2], extra=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):null;
const CORE=new Function(fs.readFileSync(tool,'utf8')+'\nreturn CORE;')();const K=CORE();
const {POSE,INFO}=K;
const FLOOR=new Set(['floor','kickout','sixstep','windmill','freeze','hstand','hspin','knee']);
const LOW=new Set(['down','lunge']);
const TURN=new Set(['spin','tback','dturn','jturn','windmill','hspin','sixstep']);
const DROP=new Set(['floor','knee','kickout','sixstep']); // moves that start standing and end on the floor
const UP=new Set(['toprock','wide','high','down','lunge','tap']); // moves that are natural to stand up into
export function state(k){const p=POSE[k];const yaw=((Math.round(p[12])%360)+360)%360;
  return {k,lvl:FLOOR.has(k)?2:LOW.has(k)?1:0,air:(p[10]||0)>0,face:yaw>135&&yaw<225?'back':yaw>45&&yaw<315?'side':'front',inv:Math.abs(p[14]||0)>=90,diff:INFO[k][1]};}
export function check(a,b,len){
  const A=state(a),B=state(b),out=[];
  if(a===b)out.push('같은 무브 연속');
  if(A.lvl===0&&B.lvl===2&&!DROP.has(b)&&!(A.k==='down'))out.push('서기에서 바로 바닥 파워 무브');
  if(A.lvl===0&&B.lvl===2&&len<2)out.push('바닥으로 내려가는데 1박');
  if(A.lvl===2&&B.lvl===0&&len<2)out.push('바닥에서 일어나는데 1박');
  if(A.lvl===2&&B.air)out.push('바닥에서 바로 점프');
  if(A.air&&B.lvl===2&&len<2)out.push('착지 직후 바닥 무브 1박');
  if(A.air&&B.air)out.push('점프 연속');
  if(A.face==='back'&&B.face==='front'&&!TURN.has(b)&&len<2)out.push('뒤에서 정면으로 1박');
  if(A.inv&&B.lvl===0)out.push('뒤집힌 자세에서 바로 서기');
  if(A.inv&&B.air)out.push('뒤집힌 자세에서 점프');
  return out;}
const chart=lv=>{const src=extra&&extra[lv]?extra[lv]:K.CH[lv];if(!src)return null;const r=[];src.split('|').forEach((s,si)=>s.split(' ').forEach(t=>{const m=t.match(/^([a-zA-Z]+)(\d)$/);r.push({k:m[1],len:+m[2],sec:si});}));return r;};
const SL=[8,16,16,8];
for(const lv of [1,2,3,4,5]){const c=chart(lv);if(!c)continue;
  const secs=[0,0,0,0];c.forEach(b=>secs[b.sec]+=b.len);
  const bad=[];for(let i=1;i<c.length;i++){const v=check(c[i-1].k,c[i].k,c[i].len);if(v.length)bad.push(`${INFO[c[i-1].k][0]} → ${INFO[c[i].k][0]}(${c[i].len}박): ${v.join(', ')}`);}
  const d=[0,0,0,0,0];c.forEach(b=>d[INFO[b.k][1]]++);
  const flip=c.filter(b=>['tback','dturn','jturn','freeze','hstand','windmill','hspin'].includes(b.k)).length;
  console.log(`Lv ${lv}: 무브 ${c.length}개, 구간 박 ${secs.join('/')}${secs.join()!==SL.join()?' (박 수 틀림)':''}, 난이도 1~4 = ${d.slice(1).join('/')}, 뒤를 보거나 뒤집히는 무브 ${flip}개, 무리한 연결 ${bad.length}곳`);
  bad.forEach(x=>console.log('   '+x));}
