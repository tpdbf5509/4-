// 히든 직업 크리스마스 스킨(12월 14일) — 양말로 사기 · 그 직업만 · 여성만 · 황금 진열장에서는 안 판다
import test from 'node:test';
import assert from 'node:assert/strict';
import {xmasInput} from '../src/game/christmas.js';
import {XMAS_SKIN_PRICE} from '../src/game/xmasGearData.js';
import {SKINS,SKIN_BY_ID,skinOwned,skinWornIdx} from '../src/game/skinData.js';
import {whyOxBuy} from '../src/game/shop.js';
const hero=(o={})=>({gender:'f',titles:[],bag:{v:0,xs:XMAS_SKIN_PRICE,...o}});
test('히든 직업 아홉 모두 크리스마스 스킨이 있다(도박꾼은 둘)',()=>{
  const xs=SKINS.filter(s=>s.xs);
  assert.equal(xs.length,10);
  for(const j of ['blood','gambler','engineer','necromancer','illusionist','wyvern','leviathan','weaponmaster','kitsune'])assert(xs.some(s=>s.job===j),j);
  assert(xs.every(s=>s.g==='f'&&!s.ox));
});
test('양말로 사면 바로 입고 양말이 준다',()=>{
  const h=hero();
  assert(xmasInput(h,{act:'skinBuy',id:'ks_xmas'},Math.random,null,'kitsune').ok);
  assert.equal(h.bag.xs,0);assert(skinOwned(h,'ks_xmas'));assert.equal(skinWornIdx(h),SKIN_BY_ID.ks_xmas.i+1);
  assert.equal(xmasInput(h,{act:'skinBuy',id:'ks_xmas'},Math.random,null,'kitsune').ok,false,'두 번은 못 산다');
});
test('다른 히든 직업 · 남성 · 양말 모자람 · 일반 스킨은 거절',()=>{
  assert.equal(xmasInput(hero(),{act:'skinBuy',id:'ks_xmas'},Math.random,null,'blood').ok,false);
  assert.equal(xmasInput(hero({}),{act:'skinBuy',id:'ks_xmas'},Math.random,null,'').ok,false);
  assert.equal(xmasInput({...hero(),gender:'m'},{act:'skinBuy',id:'bl_xmas'},Math.random,null,'blood').ok,false);
  assert.equal(xmasInput(hero({xs:XMAS_SKIN_PRICE-1}),{act:'skinBuy',id:'bl_xmas'},Math.random,null,'blood').ok,false);
  assert.equal(xmasInput(hero(),{act:'skinBuy',id:'bl_angel'},Math.random,null,'blood').ok,false,'오닉스 스킨은 양말로 못 산다');
});
test('관리자는 사지 않아도 모두 가진다',()=>{
  const h={...hero({xs:0}),admin:true};
  assert(skinOwned(h,'lv_xmas'));assert.equal(xmasInput(h,{act:'skinBuy',id:'lv_xmas'},Math.random,null,'').ok,false);
});
test('황금 진열장 오닉스로는 못 산다',()=>{
  assert(whyOxBuy({...hero({ox:9999}),loaded:true},'skin','bl_xmas').length>0);
});
