/* 바다거북 전용 물결과 쇠사슬. 바닥 경고는 서버가 넘긴 안전 통로를 쓴다. */
import {WORLD_BOSS as C} from './worldBossData.js';
import {bloom,ring,sparks} from './combatFx.js';

export const TURTLE_TONE=['#113e56','#5cd7d0','#e0fffb'];
const TAU=Math.PI*2;

export function drawTurtleWater(ctx,a,t,q){
  const rage=a.hp/a.max<C.rageAt;
  ctx.save();
  ctx.fillStyle=rage?'rgba(16,101,111,.18)':'rgba(23,71,95,.13)';
  ctx.fillRect(0,0,C.w,C.h);
  const count=q<.7?2:4;
  for(let i=0;i<count;i++){
    const p=(t*(rage?.58:.37)+i/count)%1;
    ring(ctx,a.x,a.y,90+p*290,.35,TURTLE_TONE[1],(1-p)*.24,1.5);
  }
  ctx.restore();
}

export function drawTurtleCorridors(ctx,area,p,doom){
  ctx.save();
  ctx.fillStyle='#a2f7ef';ctx.strokeStyle='#a2f7ef';ctx.lineWidth=3;
  for(const [left,right] of area.safes){
    ctx.globalAlpha=.10;ctx.fillRect(left,0,right-left,C.h);
    ctx.globalAlpha=.85;ctx.strokeRect(left,1,right-left,C.h-2);
    ctx.textAlign='center';ctx.font="20px 'Do Hyeon',sans-serif";ctx.lineWidth=4;
    for(let y=265;y<C.h;y+=200){
      ctx.strokeStyle='#123736';ctx.strokeText('안전지대',(left+right)/2,y);
      ctx.fillText('안전지대',(left+right)/2,y);
    }
    ctx.strokeStyle='#a2f7ef';ctx.lineWidth=3;
  }
  if(doom){
    const rise=12+p*100;
    const water=ctx.createLinearGradient(0,C.h-rise,0,C.h);
    water.addColorStop(0,'rgba(33,160,185,0)');water.addColorStop(1,'rgba(33,160,185,.45)');
    ctx.globalAlpha=.6;ctx.fillStyle=water;ctx.fillRect(0,C.h-rise,C.w,rise);
  }
  ctx.restore();
}

export function drawTurtleFallback(ctx,attack){
  ctx.fillStyle='#416671';ctx.strokeStyle='#1b343d';ctx.lineWidth=5;
  for(const x of [-158,-66,72,168]){
    ctx.beginPath();ctx.ellipse(x,-39,57,19,-x/380,0,TAU);ctx.fill();ctx.stroke();
  }
  ctx.beginPath();ctx.ellipse(40,-112,185,88,.07,0,TAU);ctx.fill();ctx.stroke();
  ctx.fillStyle='#778c79';ctx.beginPath();ctx.moveTo(-130,-130);ctx.lineTo(-45,-213);
  ctx.lineTo(74,-221);ctx.lineTo(190,-166);ctx.lineTo(211,-118);ctx.closePath();ctx.fill();ctx.stroke();
  const head=attack?-250:-206;
  ctx.fillStyle='#416671';ctx.beginPath();ctx.ellipse(head,-99,62,36,.12,0,TAU);ctx.fill();ctx.stroke();
  ctx.fillStyle='#a3fff2';ctx.fillRect(head-34,-117,15,5);
}

export function drawTurtleRise(ctx,x,y,progress,quality){
  const q=Math.max(4,Math.round(18*quality));
  for(let j=0;j<3;j++){
    const p=Math.max(0,progress-j*.11);
    ring(ctx,x,y,35+p*(240+j*26),.42,TURTLE_TONE[j?1:2],(1-p)*.6,2+j);
  }
  sparks(ctx,x,y-12,250,progress,TURTLE_TONE,quality,q,12);
}

export function drawTurtleDoomMark(ctx,x,y,p,t){
  const yy=y-450,r=31+p*10;
  bloom(ctx,x,yy,r*2,'#6dccdb',.4);
  ring(ctx,x,yy,r,1,'#a2f7ef',.95,3);
  ctx.save();ctx.strokeStyle='#ffe1d7';ctx.lineWidth=3;ctx.translate(x,yy);
  for(let i=0;i<3;i++){
    ctx.beginPath();ctx.moveTo(-21,i*9-9);
    ctx.bezierCurveTo(-12,i*9-17,6,i*9-2,21,i*9-9+Math.sin(t*6)*2);ctx.stroke();
  }
  ctx.restore();
}

export function drawTurtleImpact(ctx,f,p,q){
  const a=f.area;if(!a)return;
  const fade=1-p;
  if(a.shape==='corridors'){
    // 물결도 판정과 같은 통로에서 비켜간다. 경고 선을 살리도록 물빛을 낮게 둔다.
    ctx.save();ctx.beginPath();ctx.rect(0,0,C.w,C.h);
    for(const [left,right] of a.safes)ctx.rect(left,0,right-left,C.h);
    ctx.clip('evenodd');
    const y=(f.seed%2?1-p:p)*C.h,h=f.doom?175:f.final?116:77;
    const water=ctx.createLinearGradient(0,y-h,0,y+h*.3);
    water.addColorStop(0,'rgba(18,58,86,0)');water.addColorStop(.72,'rgba(37,129,167,.8)');
    water.addColorStop(.88,'rgba(150,237,242,.88)');water.addColorStop(1,'rgba(255,255,255,0)');
    ctx.globalAlpha=(.38+.38*fade);ctx.fillStyle=water;
    ctx.beginPath();
    for(let x=0;x<=C.w;x+=22)ctx.lineTo(x,y+Math.sin(x*.014+p*8)*h*.16);
    ctx.lineTo(C.w,y-h);ctx.lineTo(0,y-h);ctx.closePath();ctx.fill();
    ctx.restore();return;
  }
  if(a.shape==='line'){
    ctx.save();ctx.translate(a.x,a.y);ctx.scale(1,C.squash);ctx.rotate(a.a);
    ctx.globalAlpha=fade;ctx.strokeStyle='#523f32';ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(a.len,0);ctx.stroke();
    const links=q<.7?15:23;
    for(let i=0;i<=links;i++){
      const x=(.03+.94*i/links)*a.len,y=Math.sin(i*.63+p*9)*a.width*.30;
      ctx.beginPath();ctx.ellipse(x,y,a.len/links*.64,i%2?5:10,.16*Math.sin(i*.8),0,TAU);
      ctx.strokeStyle='#322a25';ctx.lineWidth=6;ctx.stroke();
      ctx.strokeStyle=i%2?'#ad8062':'#bea28a';ctx.lineWidth=2.5;ctx.stroke();
    }
    ctx.restore();return;
  }
  ctx.save();ctx.translate(a.x,a.y);ctx.scale(1,C.squash);ctx.rotate(a.a);
  ctx.globalAlpha=fade*.85;ctx.strokeStyle=TURTLE_TONE[2];ctx.lineWidth=3+fade*7;
  for(let i=0;i<3;i++){
    const r=a.len*Math.max(.05,.25+p*.75-i*.13);
    ctx.beginPath();ctx.arc(0,0,r,-a.arc,a.arc);ctx.stroke();
  }
  ctx.restore();
  sparks(ctx,a.x+Math.cos(a.a)*a.len*.6,a.y+Math.sin(a.a)*a.len*C.squash*.6,105,p,TURTLE_TONE,q,15,f.seed);
}
