/* 10월 30일 전투·성장 개편 수치. 사용자가 확정한 기준이다. */
export const COMBAT_RULES = {
  bossDamage: 1.05, defendedBossDamage: .55,
  dungeonScaleLevel: 300, lowAreaXp: .01,
  highStatLevel: 400, highStatPoints: 3,
  circle: { radius: 180, duration: 20, cooldown: 25, attack: .2, healing: .2 },
  duelPotions: 5,                         // 제작 레벨 60부터는 10개(alchemyData.js ALCH.duel)
};
export const duelAllies=(a,b)=>!!a&&!!b&&a.map===b.map&&a.ring===b.ring&&a.duelTeam!==undefined&&a.duelTeam===b.duelTeam&&a.dvs>=0&&b.dvs>=0;
export const circleAlly=(a,b)=>a===b||(a.map===b.map&&(a.dvs>=0||b.dvs>=0?duelAllies(a,b):!(a.pvpOn||b.pvpOn)||(a.pty&&a.pty===b.pty)));
/* 혈형 군단 분신(bloodJob.js, 12월 28일 사용자) — 상대가 때릴 수 있는 "사람" 표적. g.heroes 에는 넣지 않고 자리 번호 pi 를 음수로 준다.
   legionOf 살아 있는 분신(판정 쪽 h.bd · 손님 h.bdv) · foeAt 자리 번호로 사람이나 분신을 찾는다 */
export const clonePi=(own,i)=>-(own*10+i+1);
export const legionOf=h=>(h?.bd?.lg||h?.bdv?.lg)?.c||[];
export const foeAt=(g,pi)=>pi<0?legionOf(g.heroes[Math.floor((-pi-1)/10)]).find(c=>c.pi===pi):g.heroes[pi];
export function refreshPowerCircles(g,dt=0){
  g.powerCircles=(g.powerCircles||[]).filter(c=>{c.t-=dt;const h=g.heroes[c.by];return c.t>0&&h?.who===c.owner&&h.map===c.map&&h.down<=0;});
  for(const h of g.heroes){if(!h)continue;h.empower=0;
    for(const c of g.powerCircles){const by=g.heroes[c.by];if(h.map===c.map&&h.down<=0&&circleAlly(by,h)&&Math.hypot(h.x-c.x,(h.y-c.y)/.78)<=c.r)h.empower=1;}
  }
}
export const empowerAttack=h=>1+(h.empower?COMBAT_RULES.circle.attack:0);
export const empowerHealing=h=>1+(h?.empower?COMBAT_RULES.circle.healing:0);

// 뚫고 들어갈 몫은 타격당 한 번 정한다. 보호막을 여러 겹 지나도 같은 몫만 통과한다.
export function shieldAbsorption(shield,dmg,pierce){
  if(!pierce||!(dmg>0))return Math.min(shield,dmg);
  const passed=dmg*pierce.share;
  const blockable=Math.max(0,dmg-passed);
  const used=Math.min(shield,blockable);
  pierce.share=used===blockable?1:passed/(dmg-used);
  return used;
}
