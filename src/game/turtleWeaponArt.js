/* 심해 무기 각자의 예고와 타격. 다른 월드보스나 레비아탄 연출과 분리한다. */
import {bloom,ring,sparks} from './combatFx.js';
import {TURTLE_TONE as T} from './turtleBossArt.js';
const TAU=Math.PI*2;

function anchor(ctx,f,p,sq){
  const strike=f.impact?p:0,x=f.len*(f.impact?.76:.78),y=f.impact?-8:-180*(1-p)-12;
  ctx.globalAlpha=f.impact?1-p:.35+.5*p;
  ctx.scale(1,sq);ctx.rotate(f.a);
  if(f.impact){
    ctx.fillStyle='rgba(50,167,178,.23)';ctx.fillRect(0,-f.w,f.len,f.w*2);
    ring(ctx,x,0,28+strike*160,.45,T[2],(1-strike)*.85,4);
  }
  ctx.translate(x,y);ctx.rotate(f.impact?-.21:.28*(1-p));
  ctx.lineWidth=10;ctx.strokeStyle='#2a2927';ctx.beginPath();
  ctx.moveTo(0,-56);ctx.lineTo(0,29);ctx.moveTo(-30,-23);ctx.lineTo(30,-23);
  ctx.moveTo(-53,2);ctx.quadraticCurveTo(-47,49,0,34);ctx.quadraticCurveTo(49,49,53,2);ctx.stroke();
  ctx.lineWidth=4;ctx.strokeStyle='#c29e83';ctx.stroke();
  ctx.beginPath();ctx.arc(0,-64,9,0,TAU);ctx.stroke();
}

function column(ctx,r,p,q){
  const h=Math.sin(Math.PI*p)*r*2.4;
  ring(ctx,0,0,r*(.3+.7*p),.58,T[2],1-p,3);
  const water=ctx.createLinearGradient(0,0,0,-Math.max(1,h));
  water.addColorStop(0,'rgba(57,197,211,0)');water.addColorStop(.65,'rgba(63,179,207,.63)');
  water.addColorStop(1,'rgba(227,255,250,.85)');ctx.fillStyle=water;
  ctx.beginPath();ctx.moveTo(-r*.52,0);ctx.bezierCurveTo(-r*.45,-h*.23,-r*.2,-h*.64,-10,-h);
  ctx.bezierCurveTo(r*.32,-h*.7,r*.27,-h*.3,r*.57,0);ctx.closePath();ctx.fill();
  sparks(ctx,0,-h*.6,r,p,T,q,14,3);
}

function pressure(ctx,f,p,sq,q){
  const r=f.r,bubble=f.final?r*(.26+p*.74):r*(.85-p*.56);
  const y=-bubble*.46;
  ring(ctx,0,0,r,sq,T[1],(1-p)*.53,2);
  bloom(ctx,0,y,bubble,T[1],f.final?.65*(1-p):.28);
  ctx.strokeStyle=T[2];ctx.lineWidth=f.final?4:2;ctx.globalAlpha=(1-p)*.85;
  ctx.beginPath();ctx.ellipse(0,y,bubble,bubble*.68,0,0,TAU);ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,y,bubble*.34,bubble*.68,.5-p,0,TAU);ctx.stroke();
  if(f.final)sparks(ctx,0,y,r,p,T,q,22,4);
}

function arrow(ctx,f,p,sq){
  ctx.scale(1,sq);ctx.rotate(f.a);
  const x=f.len*(.08+.92*Math.min(1,p*1.6)),tail=Math.max(0,x-195);
  ctx.globalAlpha=1-p;ctx.strokeStyle=T[1];ctx.lineWidth=12;
  ctx.beginPath();ctx.moveTo(tail,0);ctx.lineTo(x,0);ctx.stroke();
  ctx.strokeStyle=T[2];ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(tail,0);ctx.lineTo(x,0);ctx.lineTo(x-37,-25);
  ctx.moveTo(x,0);ctx.lineTo(x-37,25);ctx.stroke();
}

function split(ctx,f,p,sq,q){
  ctx.scale(1,sq);ctx.rotate(f.a);
  ctx.globalAlpha=1-p;
  const count=q<.7?2:3;
  for(const side of [-1,1]){
    ctx.save();ctx.rotate(f.spread*side);
    for(let i=0;i<count;i++){
      ctx.strokeStyle=T[i?1:2];ctx.lineWidth=i?3:6;
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(f.len*.36,side*f.w*.28,f.len*(.5+.5*p),side*f.w*.4);
      ctx.stroke();ctx.translate(0,side*12);
    }
    ctx.restore();
  }
}

export function drawTurtleWeaponFx(ctx,f,p,sq,g,q){
  if(!f.kind.startsWith('sk_wb_turtle_'))return false;
  const hero=f.kind==='sk_wb_turtle_guard'?g?.heroes?.[f.pi]:null;
  ctx.save();ctx.translate(hero?.x??f.x,hero?hero.y-22:f.y);ctx.lineCap='round';
  switch(f.kind){
    case 'sk_wb_turtle_anchor':anchor(ctx,f,p,sq);break;
    case 'sk_wb_turtle_column':column(ctx,f.r,p,q);break;
    case 'sk_wb_turtle_pressure':pressure(ctx,f,p,sq,q);break;
    case 'sk_wb_turtle_arrow':arrow(ctx,f,p,sq);break;
    case 'sk_wb_turtle_split':split(ctx,f,p,sq,q);break;
    case 'sk_wb_turtle_guard':
      ring(ctx,0,0,f.r*(.7+.4*p),.9,T[2],1-p,3);
      ring(ctx,0,0,f.r*(.55+.45*p),.62,T[1],1-p,2);
      break;
  }
  ctx.restore();return true;
}
