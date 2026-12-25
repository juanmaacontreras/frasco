// Every drawing of the talk, as SVG text. `reset()` before drawing the slides, so that they come out the same each time.
import { PANUELO } from './panuelo.js'

export const C=['#81A1C1','#D08770','#EBCB8B','#88C0D0','#BF616A','#A3BE8C','#B48EAD'];
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
export const reset=()=>{sd=7};
export const candy=(x,y,c,a=0,k=1,cl='',st='')=>`<g class="${cl}" style="${st}"><g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><ellipse rx="17" ry="13" fill="${c}"/><ellipse cx="-5" cy="-5" rx="6" ry="3" fill="#fff" opacity=".38"/></g></g>`;
// a person: a smooth one-colour figure, no face, with the San Jorge scarf. Everyone shares one colour: the scarf is
// what stands out. (0,0) is the neck; the head reaches y=-62 and the feet y=128.
export const who=(x,y,k=1)=>{const head='<circle cy="-32" r="31"/>',body='<path d="M0 -8 C24 -8 34 2 37 22 C42 52 45 86 45 106 C45 122 37 128 24 128 H-24 C-37 128 -45 122 -45 106 C-45 86 -42 52 -37 22 C-34 2 -24 -8 0 -8 Z"/>',f='var(--one)';
 return `<g transform="translate(${x} ${y}) scale(${k})"><g fill="var(--paper)" stroke="var(--paper)" stroke-width="9" stroke-linejoin="round">${head+body}</g><g fill="${f}">${body}<rect x="-17" y="-14" width="34" height="30"/></g>${PANUELO}<g fill="${f}">${head}</g></g>`};
export const glass=(inside)=>`<rect x="26" y="66" width="308" height="384" rx="58" fill="var(--glass)"/>${inside}<rect x="26" y="66" width="308" height="384" rx="58" fill="none" stroke="var(--rim)" stroke-width="6"/><path d="M56 150 V330" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".28"/><rect x="62" y="14" width="236" height="50" rx="14" fill="var(--acc)"/>`;
export const full=(anim)=>{let o='',i=0;for(let r=0;r<17;r++)for(let q=0;q<9;q++){const x=58+q*30.5+(r%2?0:-6)+rnd()*7-3,y=432-r*19+rnd()*5,edge=r<2?(2-r)*13:0;if(x<48+edge||x>312-edge)continue;o+=candy(x,y,C[Math.floor(rnd()*7)],rnd()*90-45,1,anim?'drop':'',anim?`animation-delay:${(r*.05+rnd()*.1).toFixed(2)}s`:'')}return o};
export const jar=(w,inside,x,y)=>`<svg class="abs" style="left:${x}px;top:${y}px" width="${w}" viewBox="0 0 360 460">${glass(inside)}</svg>`;
export const ox=`<path d="M62 120 C34 130 30 180 34 226" fill="none" stroke="var(--ox)" stroke-width="10" stroke-linecap="round"/><ellipse cx="34" cy="238" rx="10" ry="20" fill="#4C566A"/>
<g fill="var(--ox)"><rect x="126" y="200" width="36" height="112" rx="10" opacity=".75"/><rect x="322" y="200" width="36" height="112" rx="10" opacity=".75"/><rect x="82" y="200" width="38" height="118" rx="10"/><rect x="364" y="200" width="38" height="118" rx="10"/><path d="M58 128 C58 88 92 78 140 80 L300 76 C340 44 400 48 424 86 L428 178 C424 226 392 240 340 240 L120 240 C78 240 58 214 58 180 Z"/></g>
<g fill="#E8D8C6"><path d="M120 80 L226 78 C240 118 214 156 176 152 C134 150 112 116 120 80 Z"/><path d="M270 240 C262 204 300 184 330 200 C350 212 352 232 346 240 Z"/></g><g fill="#4C566A"><rect x="82" y="302" width="38" height="18" rx="6"/><rect x="364" y="302" width="38" height="18" rx="6"/></g>
<path d="M420 84 C404 62 404 38 420 24" fill="none" stroke="#EBCB8B" stroke-width="13" stroke-linecap="round"/><path d="M478 84 C498 66 502 42 490 26" fill="none" stroke="#EBCB8B" stroke-width="13" stroke-linecap="round"/>
<ellipse cx="398" cy="104" rx="26" ry="12" transform="rotate(-14 398 104)" fill="#8F5F45"/><path d="M408 100 C408 76 428 74 450 74 C474 74 492 78 492 102 L502 150 C506 186 476 196 456 196 C432 196 408 184 410 150 Z" fill="var(--ox)"/><ellipse cx="464" cy="168" rx="38" ry="26" fill="#EBCDB6"/><circle cx="452" cy="166" r="5" fill="#2E3440"/><circle cx="480" cy="166" r="5" fill="#2E3440"/><circle cx="436" cy="120" r="7" fill="#2E3440"/><circle cx="476" cy="120" r="7" fill="#2E3440"/>`;
export const crowd=()=>{let o='';for(let i=0;i<787;i++){const r=Math.floor(i/72),q=i%72;o+=`<circle cx="${10+q*19.4+(r%2)*9}" cy="${12+r*19}" r="7" fill="${C[Math.floor(rnd()*7)]}"/>`}return o};
export const bubble=(x,y,t,f,c,cls)=>`<g class="${cls}"><rect x="${x-62}" y="${y-44}" width="124" height="66" rx="26" fill="${f}"/><path d="M${x-10} ${y+20} L${x} ${y+38} L${x+12} ${y+20} Z" fill="${f}"/><text x="${x}" y="${y+5}" font-size="38" text-anchor="middle" fill="${c}">${t}</text></g>`;
// each jar needs its own clip id: one inside a hidden slide clips everything away
export const kids=id=>{let o=`<clipPath id="${id}"><rect x="29" y="69" width="302" height="378" rx="55"/></clipPath><g clip-path="url(#${id})">`;
 [[[92,196],[154,184],[214,198],[272,188]],[[66,268],[128,282],[190,266],[248,280],[302,268]],[[92,364],[152,352],[212,366],[272,354]]].flat().forEach(([x,y])=>o+=who(x,y,.66));return o+'</g>'};
