/* 바다거북 괴수 — 서버가 확정한 범위를 예고와 타격에 함께 쓴다. */
import {WORLD_BOSS as C,WORLD_BOSS_PATTERNS as PATTERNS} from './worldBossData.js';

const aim = (m,h) => Math.atan2((h.y-m.y)/C.squash,h.x-m.x);
const corridor = (x,width) => [x-width/2,x+width/2];

export function turtleBossAreas(kind,step,m,heroes,angle,attack){
  const P=PATTERNS[kind];
  if(kind==='turtle_bite')return [{shape:'cone',x:m.x,y:m.y,a:angle,len:P.lengths[step],arc:P.arcs[step]}];
  if(kind==='turtle_chain'){
    const target=step ? heroes.find(h=>h.pi!==attack.turtleTarget)||heroes[0] : null;
    return [{shape:'line',x:m.x,y:m.y,a:target?aim(m,target):angle,len:P.len,width:P.width,back:0}];
  }
  if(kind==='turtle_current'){
    const middle=(P.lanes-1)/2;
    const offset=attack.turtleLane+step*attack.turtleLaneDir-middle;
    return [{shape:'corridors',x:m.x,y:m.y,safes:[corridor(C.w/2+offset*P.laneStep,P.safeWidth)]}];
  }
  if(kind==='turtle_doom')return [{shape:'corridors',x:m.x,y:m.y,safes:P.centers.map(f=>corridor(C.w*f,P.safeWidth))}];
  return null;
}

export function turtleBossBegin(kind,target,heroes=[target]){
  if(kind==='turtle_chain')return {turtleTarget:target.pi};
  if(kind!=='turtle_current')return {};
  const P=PATTERNS[kind],middle=(P.lanes-1)/2;
  const positions=heroes.map(h=>h.x);
  const focus=(Math.min(...positions)+Math.max(...positions))/2;
  const lane=Math.max(0,Math.min(P.lanes-1,Math.round((focus-C.w/2)/P.laneStep+middle)));
  return {turtleLane:lane,turtleLaneDir:lane<middle?1:-1};
}
