/* 바다거북 전용 물결과 쇠사슬. 바닥 경고는 서버가 넘긴 안전 통로를 쓴다. */
import {WORLD_BOSS as C} from './worldBossData.js';
import {bloom,ribbon,ring,sparks} from './combatFx.js';

export const TURTLE_TONE=['#113e56','#5cd7d0','#e0fffb'];
const TAU=Math.PI*2;

const DEEP='#09283f',BLUE='#269bc3',FOAM='#d6fbff',METAL=['#4b2e29','#e2a463','#fff0c2'];
const limit=(n,q)=>Math.max(3,Math.round(n*Math.min(1,q)));
const fract=v=>v-Math.floor(v);
const mote=i=>fract(Math.sin(i*127.1+19.7)*43758.5453);

// 흰 거품과 밝은 물방울을 두 번에 묶어 그린다. 같은 시각의 입자 위치는 일정하다.
function spray(ctx,x,y,reach,lift,p,count,seed,sx=1){
  if(p<0||p>=1)return;
  ctx.save();
  ctx.lineCap='round';
  for(let layer=0;layer<2;layer++){
    ctx.globalAlpha=(1-p)**1.3*(layer?.92:.54);
    ctx.strokeStyle=layer?FOAM:BLUE;
    ctx.lineWidth=layer?2.3:4;
    ctx.beginPath();
    for(let i=layer;i<count;i+=2){
      const z=i+seed,j=mote(z),k=mote(z+81);
      const t=Math.min(1,p*(.66+k*.69)),dx=(j-.5)*reach*(.18+.82*t);
      const dy=-Math.sin(t*Math.PI*.92)*lift*(.18+.82*k);
      const width=(1-t)*(4+k*13);
      ctx.moveTo(x+dx,y+dy);
      ctx.lineTo(x+dx+(j-.5)*width*sx,y+dy-width*(.65+k*.35));
    }
    ctx.stroke();
  }
  ctx.restore();
}

const swell=(x,phase)=>
  Math.sin(x*.014+phase)+.47*Math.sin(x*.035-phase*.62)+.16*Math.sin(x*.071+phase*1.5);
function waveLine(ctx,x0,x1,y,amp,phase,step){
  let px=x0,py=y+swell(px,phase)*amp;
  ctx.lineTo(px,py);
  for(let x=x0+step;x<x1;x+=step){
    const yy=y+swell(x,phase)*amp;
    ctx.quadraticCurveTo(px,py,(px+x)/2,(py+yy)/2);
    px=x;py=yy;
  }
  ctx.quadraticCurveTo(px,py,x1,y+swell(x1,phase)*amp);
}

export function drawTurtleWater(ctx,a,t,q){
  const rage=a.hp/a.max<C.rageAt;
  ctx.save();
  ctx.fillStyle=rage?'rgba(16,101,111,.24)':'rgba(23,71,95,.15)';
  ctx.fillRect(0,0,C.w,C.h);
  // 잔물결은 발밑에 집중하고 성역 가장자리에서는 옅어진다.
  const count=limit(7,q);
  for(let i=0;i<count;i++){
    const p=(t*(rage?.60:.36)+i/count)%1;
    ring(ctx,a.x,a.y,62+p*360,.38,i%3?BLUE:FOAM,(1-p)*.29,1.4+(1-p)*2);
  }
  ctx.lineCap='round';
  for(let layer=0;layer<2;layer++){
    ctx.globalAlpha=layer?.24:.10;ctx.strokeStyle=layer?FOAM:BLUE;ctx.lineWidth=layer?1.4:4;
    ctx.beginPath();
    for(let i=0,n=limit(31,q);i<n;i++){
      const dx=(mote(i+13)-.5)*780,dy=(mote(i+31)-.5)*300;
      const x=a.x+dx+Math.sin(t*1.6+i)*22,y=a.y+dy+Math.sin(t+i)*7;
      const w=16+mote(i+69)*54;
      ctx.moveTo(x-w,y);ctx.quadraticCurveTo(x,y+Math.sin(i+t*2)*13,x+w,y-2);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function dangerClip(ctx,area){
  ctx.beginPath();ctx.rect(0,0,C.w,C.h);
  for(const [left,right] of area.safes)ctx.rect(left,0,right-left,C.h);
  ctx.clip('evenodd');
}

export function drawTurtleCorridors(ctx,area,p,doom,quality){
  // 밀려오는 포말과 물살의 반짝임은 위험 영역 안쪽에 둔다.
  ctx.save();dangerClip(ctx,area);
  const deep=ctx.createLinearGradient(0,100,0,C.h);
  deep.addColorStop(0,'transparent');deep.addColorStop(1,doom?'rgba(72,22,57,.40)':'rgba(70,24,44,.25)');
  ctx.fillStyle=deep;ctx.fillRect(0,0,C.w,C.h);
  const lines=limit(doom?12:7,quality);
  ctx.strokeStyle=doom?'#ffb5c1':'#ffbfc5';ctx.lineWidth=doom?2.4:1.5;ctx.globalAlpha=.15+p*.26;
  ctx.beginPath();
  for(let i=0;i<lines;i++){
    const y=150+fract(i/lines-p*.37)*(C.h-150);
    ctx.moveTo(-28,y);waveLine(ctx,0,C.w,y,(doom?13:8)*(1+p),i*1.3+p*5,quality<.65?95:62);
  }
  ctx.stroke();ctx.restore();
  ctx.save();
  ctx.textAlign='center';ctx.font="20px 'Do Hyeon',sans-serif";
  for(const [left,right] of area.safes){
    ctx.globalAlpha=.12;ctx.fillStyle='#a2f7ef';ctx.fillRect(left,0,right-left,C.h);
    ctx.strokeStyle='#c2fff4';ctx.globalAlpha=.94;ctx.lineWidth=3.5;
    ctx.strokeRect(left,1,right-left,C.h-2);
    for(let y=265;y<C.h;y+=200){
      ctx.globalAlpha=.94;ctx.lineWidth=5;ctx.strokeStyle='#123736';ctx.strokeText('안전지대',(left+right)/2,y);
      ctx.fillStyle='#d2fff5';ctx.fillText('안전지대',(left+right)/2,y);
    }
  }
  ctx.restore();
}

export function drawTurtleCharge(ctx,area,p,t,q){
  ctx.save();ctx.translate(area.x,area.y);ctx.scale(1,C.squash);ctx.rotate(area.a);
  const phase=t*8,pulse=.36+.64*p;
  if(area.shape==='line'){
    // 철편이 순서대로 빛나면서 쇠사슬이 날아올 경로를 보여 준다.
    ctx.globalAlpha=pulse*.9;ctx.strokeStyle=METAL[1];ctx.lineWidth=3;
    ctx.beginPath();
    for(let i=0,n=limit(17,q);i<n;i++){
      const x=(i+.5)*area.len/n,y=Math.sin(i*.75+phase)*area.width*.21;
      ctx.moveTo(x-10,y-6);ctx.lineTo(x+2,y);ctx.lineTo(x-10,y+6);
    }
    ctx.stroke();
  }else{
    ctx.globalAlpha=pulse*.46;ctx.strokeStyle=FOAM;ctx.lineWidth=2.3;
    for(let i=0;i<3;i++){
      const r=area.len*(.35+fract(p+i*.29)*.62);
      ctx.beginPath();ctx.arc(0,0,r,-area.arc*.93,area.arc*.93);ctx.stroke();
    }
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

export function drawTurtleRise(ctx,x,y,p,quality){
  for(let i=0;i<5;i++){
    const e=Math.max(0,p-i*.073);
    ring(ctx,x,y,38+e*(265+i*19),.34, i%2?BLUE:FOAM,(1-e)**2*.8,2+5*(1-e));
  }
  bloom(ctx,x,y-33,210,BLUE,.45*(1-p));
  spray(ctx,x,y+2,590,235,p,limit(94,quality),21);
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

function breaker(ctx,y,h,p,phase,quality){
  const step=quality<.65?64:28;
  const water=ctx.createLinearGradient(0,y-h*1.25,0,y+h*.75);
  water.addColorStop(0,FOAM);water.addColorStop(.28,'#7debe9');
  water.addColorStop(.5,'#218bbd');water.addColorStop(.78,DEEP);water.addColorStop(1,'transparent');
  ctx.fillStyle=water;ctx.globalAlpha=p;
  ctx.beginPath();waveLine(ctx,0,C.w,y-h,h*.23,phase,step);
  ctx.lineTo(C.w,y+h*.66);ctx.lineTo(0,y+h*.66);ctx.closePath();ctx.fill();
  ctx.save();ctx.clip();
  // 물마루에서 아래로 휘어지는 포말을 겹쳐 파도의 깊이와 굽이를 드러낸다.
  for(let layer=0;layer<2;layer++){
    const n=limit(layer?59:27,quality);
    ctx.globalAlpha=p*(layer?.51:.25);ctx.lineWidth=layer?2:4;
    ctx.strokeStyle=layer?'#d0fff6':'#113c74';
    ctx.beginPath();
    for(let i=0;i<n;i++){
      const x=(i+mote(i+77))*C.w/n,y0=y-h+swell(x,phase)*h*.23;
      const drift=(mote(i+8)-.46)*h*.61,drop=h*(.15+mote(i+34)*.58),w=12+mote(i+88)*37;
      ctx.moveTo(x,y0+4);
      ctx.bezierCurveTo(x+drift*.35,y0+drop*.40,x+drift+w,y0+drop*.95,x+drift,y0+drop);
    }
    ctx.stroke();
  }
  ctx.globalAlpha=p*.52;ctx.fillStyle=FOAM;ctx.beginPath();
  for(let i=0,n=limit(86,quality);i<n;i++){
    const x=(i+mote(i+38))*C.w/n,y0=y-h+swell(x,phase)*h*.23+mote(i+21)*h*.62;
    const r=1.2+mote(i+83)*3.1;
    ctx.moveTo(x+r,y0);ctx.ellipse(x,y0,r,r*.58,.7,0,TAU);
  }
  ctx.fill();ctx.restore();
  ctx.strokeStyle='#82e8ed';ctx.lineWidth=Math.max(5,h*.070);ctx.lineJoin='round';
  ctx.beginPath();waveLine(ctx,0,C.w,y-h,h*.23,phase,step);ctx.stroke();
  ctx.strokeStyle=FOAM;ctx.lineWidth=Math.max(2,h*.025);ctx.stroke();
}

function corridorBreakers(ctx,f,p,q){
  ctx.save();dangerClip(ctx,f.area);
  if(f.nextSafe?.shape==='corridors')dangerClip(ctx,f.nextSafe);
  const h=f.doom?260:f.final?182:128,sign=f.seed%2?-1:1;
  const y=f.area.y+sign*(p-.21)*C.h*.62,fade=Math.min(1,(1-p)*2.1),phase=p*8+f.seed;
  breaker(ctx,y+sign*h*.40,h*.61,fade*.63,phase+1.6,q);
  breaker(ctx,y,h,fade*.85,phase,q);
  breaker(ctx,y-sign*h*.46,h*.51,fade*.57,phase+3.1,q);
  const bursts=limit(f.doom?9:7,q);
  for(let i=0;i<bursts;i++){
    const x=(i+.5)*C.w/bursts,lift=h*(.72+mote(i+8)*.75);
    const crest=y-h+swell(x,phase)*h*.23;
    spray(ctx,x,crest,C.w/bursts*1.8,lift,p,limit(f.doom?37:27,q),i*37+f.seed);
  }
  ctx.restore();
}

function chainImpact(ctx,a,f,p,q){
  ctx.save();ctx.translate(a.x,a.y);ctx.scale(1,C.squash);ctx.rotate(a.a);
  ctx.beginPath();ctx.rect(0,-a.width,a.len,a.width*2);ctx.clip();
  const fade=1-p,reach=a.len*Math.min(1,.42+p*2.7),links=limit(29,q);
  const tail=x=>Math.sin(x*.021+p*10)*a.width*.34;
  ctx.globalAlpha=fade*.65;ctx.fillStyle='rgba(63,172,193,.48)';ctx.fillRect(0,-a.width,reach,a.width*2);
  ctx.globalAlpha=fade;
  ctx.strokeStyle=METAL[0];ctx.lineWidth=13;ctx.beginPath();
  for(let i=0;i<=links;i++){const x=i*reach/links;ctx.lineTo(x,tail(x));}
  ctx.stroke();
  for(let i=0;i<links;i++){
    const x=(i+.5)*reach/links,y=tail(x),r=reach/links*.72;
    ctx.beginPath();ctx.ellipse(x,y,r,i%2?5:11,.26*Math.cos(i),0,TAU);
    ctx.strokeStyle='#231d20';ctx.lineWidth=6;ctx.stroke();
    ctx.strokeStyle=i%2?'#b27451':'#f0c68f';ctx.lineWidth=3;ctx.stroke();
  }
  ctx.restore();
  for(let i=1,n=limit(6,q);i<n;i++){
    const d=reach*i/n,x=a.x+Math.cos(a.a)*d,y=a.y+Math.sin(a.a)*d*C.squash;
    sparks(ctx,x,y,55+14*i,p,i%2?METAL:TURTLE_TONE,q,20,f.seed+i*5);
    spray(ctx,x,y,142,95,p,limit(18,q),i*19+f.seed);
  }
}

function biteImpact(ctx,a,f,p,q){
  const fade=1-p,r=a.len*(.30+p*.65),wide=f.final?88:67;
  ctx.save();ctx.translate(a.x,a.y);ctx.scale(1,C.squash);ctx.rotate(a.a);
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,a.len,-a.arc,a.arc);ctx.closePath();ctx.clip();
  for(let i=0;i<4;i++){
    ctx.globalAlpha=fade*(i===0?.92:.56-i*.09);
    ribbon(ctx,r*(1-i*.17),-a.arc*1.06,a.arc*2.12,wide*(1-i*.18),[DEEP,BLUE,FOAM],q);
  }
  ctx.restore();
  const n=limit(f.final?8:6,q);
  for(let i=0;i<n;i++){
    const a0=a.a+a.arc*(2*(i+.5)/n-1),x=a.x+Math.cos(a0)*r,y=a.y+Math.sin(a0)*r*C.squash;
    spray(ctx,x,y,145,96+i*8,p,limit(23,q),i*29+f.seed);
  }
  bloom(ctx,a.x+Math.cos(a.a)*r*.62,a.y+Math.sin(a.a)*r*C.squash*.62,111,BLUE,fade*.56);
}

export function drawTurtleImpact(ctx,f,p,q){
  const a=f.area;
  if(!a)return;
  if(a.shape==='corridors')corridorBreakers(ctx,f,p,q);
  else if(a.shape==='line')chainImpact(ctx,a,f,p,q);
  else biteImpact(ctx,a,f,p,q);
}
