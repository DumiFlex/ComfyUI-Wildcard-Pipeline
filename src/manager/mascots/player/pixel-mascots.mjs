/* From github.com/DumiFlex/pixel-mascots (scripts/sync-mascots.mjs). Change it there, not here. */
/* Built by tools/build.mjs from player/ and mascots/. Change those, not this file. */
var style_default=`/* The page sets the --pxm- colours; without them these stand. */
.pxm-layer {
  position: absolute;
  inset: 0;
  isolation: isolate;
  overflow: hidden;
  pointer-events: none !important;
  font: 13px/1.45 var(--pxm-font, system-ui, sans-serif);
}
.pxm-layer > *,
.pxm-pet > * {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
}
.pxm-pet {
  width: 0;
  height: 0;
  z-index: 1;
  transition: opacity 0.12s;
}
.pxm-pet .pxm-art {
  transition: opacity 0.12s;
}
.pxm-layer .pxm-yield .pxm-art {
  opacity: 0.3;
}
.pxm-layer .pxm-yield .pxm-hit {
  pointer-events: none;
}
.pxm-layer canvas {
  display: block;
  image-rendering: pixelated;
  pointer-events: none;
}
.pxm-layer button {
  appearance: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  min-width: 0;
  min-height: 0;
}
.pxm-layer .pxm-hit {
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  border-radius: 10px;
}
.pxm-layer .pxm-held .pxm-hit {
  cursor: grabbing;
}
.pxm-layer button:focus-visible {
  outline: 2px solid var(--pxm-accent, #4d6bfe);
  outline-offset: 2px;
}
.pxm-layer .pxm-more {
  width: 32px;
  height: 32px;
  pointer-events: none;
  cursor: pointer;
  opacity: 0;
  color: var(--pxm-text-soft, #555);
  transition: opacity 0.12s;
}
/* the round part is smaller than what can be pressed */
.pxm-layer .pxm-more i {
  display: block;
  margin: 4px;
  width: 24px;
  height: 24px;
  box-sizing: border-box;
  border-radius: 50%;
  font-style: normal;
  line-height: 20px;
  text-align: center;
  background: var(--pxm-bg, #fff);
  border: 1px solid var(--pxm-line, #ddd);
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.18);
}
.pxm-layer .pxm-more:hover i {
  color: var(--pxm-text, #222);
  border-color: var(--pxm-text-soft, #555);
}
/* only while the pointer is near, and never in your hand */
.pxm-layer .pxm-near .pxm-more {
  opacity: 1;
  pointer-events: auto;
}
.pxm-layer .pxm-thing,
.pxm-layer .pxm-ball {
  pointer-events: auto;
  cursor: pointer;
  z-index: 2;
}
.pxm-layer div.pxm-thing {
  pointer-events: none;
}
.pxm-layer .pxm-ball {
  cursor: grab;
  touch-action: none;
}
.pxm-layer .pxm-ball canvas {
  transform-origin: 50% 50%;
}
.pxm-layer canvas.pxm-little,
.pxm-layer canvas.pxm-press {
  pointer-events: auto;
  cursor: pointer;
}
.pxm-layer .pxm-little {
  z-index: 2;
}
.pxm-layer .pxm-extra {
  z-index: 2;
  pointer-events: none;
}
.pxm-layer .pxm-front {
  z-index: 3;
}
.pxm-layer .pxm-back,
.pxm-layer .pxm-little.pxm-back {
  z-index: 0;
}
.pxm-layer .pxm-shade {
  inset: 0;
  z-index: 0;
  background: #07060f;
  opacity: 0;
  transition: opacity 0.7s;
}
.pxm-layer .pxm-shout {
  font: 700 16px/1 var(--pxm-font, system-ui, sans-serif);
  text-shadow: 2px 2px 0 #2a2145;
  white-space: nowrap;
}
.pxm-layer .pxm-fade {
  opacity: 0;
  transition: opacity 0.2s;
}
.pxm-layer .pxm-picked {
  pointer-events: none;
}
.pxm-picked canvas {
  animation: pxm-picked 0.7s ease-out forwards;
}
.pxm-picked::after {
  content: '+1';
  position: absolute;
  left: 50%;
  top: -4px;
  font:
    700 14px/1 system-ui,
    sans-serif;
  color: #ffd34d;
  -webkit-text-stroke: 3px #3b2210;
  paint-order: stroke fill;
  animation: pxm-plus 0.7s ease-out forwards;
}
@keyframes pxm-picked {
  40% {
    transform: translateY(-14px);
  }
  100% {
    transform: translateY(-22px);
    opacity: 0;
  }
}
@keyframes pxm-plus {
  0% {
    transform: translate(-50%, 0);
  }
  70% {
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -30px);
    opacity: 0;
  }
}
.pxm-layer .pxm-say {
  z-index: 4;
  max-width: 240px;
  padding: 6px 11px;
  border-radius: 12px;
  white-space: normal;
  text-align: left;
  background: var(--pxm-bg, #fff);
  color: var(--pxm-text, #222);
  border: 1px solid var(--pxm-line, #ddd);
  box-shadow: 0 4px 14px rgb(0 0 0 / 0.14);
  animation: pxm-in 0.16s ease-out;
}
.pxm-say .pxm-pic {
  width: 24px;
  height: 24px;
  margin: -3px 8px -3px -3px;
  vertical-align: middle;
  image-rendering: pixelated;
}
.pxm-layer button.pxm-say {
  pointer-events: auto;
  cursor: pointer;
}
@keyframes pxm-in {
  from {
    opacity: 0;
  }
}
.pxm-layer.pxm-through .pxm-hit,
.pxm-layer.pxm-through .pxm-more,
.pxm-layer.pxm-through .pxm-thing,
.pxm-layer.pxm-through canvas,
.pxm-layer.pxm-through .pxm-ball {
  pointer-events: none !important;
}
.pxm-layer.pxm-hidden > * {
  display: none !important;
}
@media (prefers-reduced-motion: reduce) {
  .pxm-layer * {
    animation: none !important;
    transition: none !important;
  }
}
/* what somebody leaves behind who slid over it */
.pxm-layer .pxm-ice {
  background: linear-gradient(#f4fbff 0 34%, #bfe4f8 34% 72%, #8fc3e6 72%);
}
`;var MAX_THINGS=8,MAX_HELPERS=8,MAX_VOLUME=10,MAX_LEVEL=20;var DEFAULTS={pets:[],muted:[],places:[],size:"medium",wander:"some",side:"auto",things:3,tidy:5,helpers:4,surprises:"sometimes",sleep:5,quiet:"off",panel:"side",quietTyping:!0,quietFrom:"",
quietTo:"",bubbles:!0,eyes:!0,through:!1,shake:!1,snacks:!0,hunger:!0,unlocked:!1,season:!0,sound:!1,volume:5},CHOICES={size:["small","medium","large","huge"],wander:["none","littl\
e","some","lots"],side:["auto","left","middle","right"],tidy:[1,5,15,0],surprises:["never","rarely","sometimes","often"],sleep:[1,5,15,0],quiet:["off","calm","peek","hidden"],panel:[
"side","window"]},SWITCHES=["bubbles","quietTyping","eyes","through","shake","snacks","hunger","season","unlocked","sound"],clamp=(n,a2,b)=>Math.max(a2,Math.min(b,n)),one=list=>list[Math.
floor(Math.random()*list.length)],isTime=t=>typeof t=="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t),text=(v,n)=>typeof v=="string"?v.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(
0,n):"",count=v=>Number.isFinite(v)?clamp(Math.floor(v),0,1e7):0,only=(list,known)=>known.filter(x=>Array.isArray(list)&&list.includes(x));function cleanSettings(raw,{ids,places,defaults={},
fresh=[]}){let s=raw&&typeof raw=="object"?raw:{},out={...DEFAULTS,pets:ids.slice(0,1),places:places.slice(0,1),...defaults};for(let k in CHOICES)CHOICES[k].includes(s[k])&&(out[k]=
s[k]);for(let k of SWITCHES)typeof s[k]=="boolean"&&(out[k]=s[k]);Number.isFinite(s.things)&&(out.things=clamp(Math.round(s.things),0,8)),Number.isFinite(s.helpers)&&(out.helpers=clamp(
Math.round(s.helpers),0,8)),Number.isFinite(s.volume)&&(out.volume=clamp(Math.round(s.volume),0,10));for(let k of["quietFrom","quietTo"])isTime(s[k])&&(out[k]=s[k]);Array.isArray(s.
pets)&&(out.pets=only(s.pets,ids)),Array.isArray(s.muted)&&(out.muted=[...new Set(s.muted)].filter(k=>typeof k=="string"&&/^[\w-]{1,40}:[\w-]{1,40}$/.test(k)).slice(0,2e3));let saved=only(
s.places,places),later=places.filter(p=>(Array.isArray(s.knows)?!s.knows.includes(p):fresh.includes(p))&&defaults.places?.includes(p));return saved.length&&(out.places=only([...saved,
...later],places)),out.knows=places,out}function along(x,was,is,half=0){let a2=was.x0+half,b=was.x1-half,a22=is.x0+half,b2=is.x1-half;return x<=a2||b<=a2?x+is.x0-was.x0:x>=b?x+is.x1-
was.x1:b2>a22?a22+(x-a2)/(b-a2)*(b2-a22):(a22+b2)/2}var TOOLS=4,XP={done:6,tool:1,helper:2,fed:3,play:2,secret:5,thing:2,badge:8},levelXp=level=>15*(level-1)**2,levelOf=xp=>Math.min(
20,1+Math.floor(Math.sqrt(Math.max(0,xp)/15))),progress=xp=>{let l=levelOf(xp);return l>=20?1:(xp-levelXp(l))/(levelXp(l+1)-levelXp(l))},ROOMS=[3,7,12,18],STEP=7,roomAt=n=>ROOMS[n-
1]??ROOMS[ROOMS.length-1]+STEP*(n-ROOMS.length),levelsOf=save=>save.met.reduce((n,id)=>n+levelOf(save.pets[id].xp),0);function roomFor(save){let sum=levelsOf(save),n=1;for(;sum>=roomAt(
n);)n++;return n}var allowed=(thing,level)=>(thing.level||1)<=level,RARITY={common:{price:1,colour:"#667085",ink:"#ffffff",from:2},uncommon:{price:2,colour:"#2e7d4f",ink:"#ffffff",
from:4},rare:{price:3,colour:"#2b6cb0",ink:"#ffffff",from:6},epic:{price:5,colour:"#7c3fc4",ink:"#ffffff",from:8},legendary:{price:8,colour:"#f2b632",ink:"#2a1c04",from:9}},TIERS=Object.
keys(RARITY),MASCOT_PRICE=5,LUCKY=1,KINDS=["wear","colours","foods"],levelCoins=level=>level-1+2*Math.floor(level/5),rarityOf=thing=>Object.hasOwn(RARITY,thing.rarity||"")?thing.rarity:
"common",priceOf=thing=>thing.rarity?RARITY[rarityOf(thing)].price:0,byRarity=list=>[...list].sort((a2,b)=>!!priceOf(a2)-!!priceOf(b)||TIERS.indexOf(rarityOf(a2))-TIERS.indexOf(rarityOf(
b))),keyOf=(kind,id)=>`${kind}:${id}`,bought=(kind,thing,own2,settings)=>settings.unlocked||!priceOf(thing)||keyOf(kind,thing.id)in own2.bought,purse=save=>[...Object.values(save.pets),
...Object.values(save.away)].reduce((n,p)=>n+levelCoins(levelOf(p.xp))-Object.values(p.bought||{}).reduce((a2,b)=>a2+b,0),save.purse.found+save.purse.made-Object.values(save.purse.
rooms).reduce((a2,b)=>a2+b,0)),coinsOf=save=>Math.max(0,purse(save)),isChristmas=d=>d.getMonth()===11||d.getMonth()===0&&d.getDate()<=6,minutes=t=>+t.slice(0,2)*60+ +t.slice(3);function inQuietHours(s,d){
if(!s.quietFrom||!s.quietTo||s.quietFrom===s.quietTo)return!1;let n=d.getHours()*60+d.getMinutes(),a2=minutes(s.quietFrom),b=minutes(s.quietTo);return a2<b?n>=a2&&n<b:n>=a2||n<b}var isWinter=d=>[
11,0,1].includes(d.getMonth());function easter(year){let a2=year%19,b=Math.floor(year/100),c=year%100,h=(19*a2+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+
2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a2+11*h+22*l)/451),n=h+l-7*m+114;return new Date(year,Math.floor(n/31)-1,n%31+1)}var day=d=>(d.getMonth()+1)*100+d.getDate(),sinceEaster=d=>Math.
round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-easter(d.getFullYear()))/864e5),SEASONS={newyear:{on:!0,is:d=>day(d)>=1231||day(d)<=102,big:()=>!0},valentine:{on:!0,is:d=>day(
d)>=207&&day(d)<=215,big:d=>day(d)===214},easter:{on:!0,is:d=>{let n=sinceEaster(d);return n>=-14&&n<=1},big:d=>sinceEaster(d)>=0},halloween:{on:!0,is:d=>day(d)>=1015&&day(d)<=1031,
big:d=>day(d)>=1030},christmas:{on:!0,is:isChristmas,big:d=>day(d)>=1224&&day(d)<=1226},winter:{on:!0,is:isWinter},spring:{is:d=>[2,3,4].includes(d.getMonth())},summer:{is:d=>[5,6,
7].includes(d.getMonth())},autumn:{is:d=>[8,9,10].includes(d.getMonth())}},isNow=(x,now2=new Date)=>!!SEASONS[x.season]?.is(now2);function gifts(pack,own2,now2=new Date){let l=KINDS.
flatMap(k=>pack[k].filter(x=>priceOf(x)&&isNow(x,now2)&&!(keyOf(k,x.id)in own2.bought)).map(x=>[k,x]));for(let[k,x]of l)own2.bought[keyOf(k,x.id)]=0;return l.map(x=>x[1])}function festive(pack,settings,now2=new Date){
let other;for(let s of settings.season?Object.keys(SEASONS):[]){let{on,is,big}=SEASONS[s];if(!on||!is(now2))continue;let all=pack.wear.filter(x=>x.season===s&&x.auto!==!1),l=all.filter(
x=>!!pack.slots?.full?.includes(x.id)==!!big?.(now2));if(l.length)return l[now2.getDate()%l.length];big&&(other||=all[now2.getDate()%all.length])}return other}var SLOTS=["neck","he\
ad","hand"],pieces=wear=>String(wear||"").split("+"),has=(wear,list)=>list.includes(wear)||pieces(wear).some(x=>list.includes(x)),slotOf=(pack,id)=>SLOTS.findIndex(k=>pack.slots?.[k]?.
includes(id));function fits(pack,wear){let l=pieces(wear);if(!l.every(x=>pack.wear.some(w=>w.id===x)))return!1;if(l.length===1)return!0;let at=l.map(x=>slotOf(pack,x));return!l.includes(
pack.wear[0].id)&&at.every((n,i)=>n>=0&&(!i||n>at[i-1]))}function putOn(pack,now2,id){let bare=pack.wear[0].id,slot=slotOf(pack,id);if(slot<0)return id;let on=SLOTS.map((_,n)=>pieces(
now2).find(x=>x!==bare&&slotOf(pack,x)===n));return on[slot]=id===bare||on[slot]===id?void 0:id,on.filter(Boolean).join("+")||bare}function isOn(pack,now2,id){let l=pieces(now2),slot=slotOf(
pack,id);return l.includes(id)?!0:id===pack.wear[0].id&&slot>=0&&l.every(x=>slotOf(pack,x)>=0&&slotOf(pack,x)!==slot)}function wearing(pack,own2,settings,now2=new Date){let auto=festive(
pack,settings,now2),open=id=>{let x=pack.wear.find(w=>w.id===id);return!!x&&(x===auto||bought("wear",x,own2,settings))};return own2.wear&&fits(pack,own2.wear)&&pieces(own2.wear).every(
open)?own2.wear:(auto||pack.wear[0]).id}var coloured=(pack,own2,settings)=>pack.colours.find(x=>x.id===own2.colour&&bought("colours",x,own2,settings))?.id||pack.colours[0]?.id||"",
dayOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;function greet(own2,now2=new Date){let today=dayOf(now2),y=new Date(now2);
return y.setDate(y.getDate()-1),own2.day===today?!1:(own2.days=own2.day===dayOf(y)?own2.days+1:1,own2.day=today,!0)}var HUNGRY=90,hungry=(own2,settings)=>settings.hunger&&own2.empty>=
HUNGRY,counters=raw=>Object.fromEntries(Object.entries(raw&&typeof raw=="object"?raw:{}).filter(([k,v])=>/^[a-z][\w:-]{0,40}$/.test(k)&&count(v)>0).slice(0,200).map(([k,v])=>[k,count(
v)])),BOND=12,FRIENDS=5,RIVALS=-5,pair=(a2,b)=>[a2,b].sort().join("|"),bonds=(raw,packs2)=>{let ids=packs2.map(p=>p.id),out={};for(let a2 of ids)for(let b of ids){let n=raw?.[pair(
a2,b)];a2<b&&Number.isFinite(n)&&n&&(out[pair(a2,b)]=clamp(Math.round(n),-BOND,BOND))}return out},paid=(raw,ok)=>Object.fromEntries(Object.entries(raw&&typeof raw=="object"?raw:{}).
filter(([k])=>ok(k)).map(([k,v])=>[k,Math.min(5,count(v))])),isDay=d=>/^\d{4}-\d\d-\d\d$/.test(d),cleanPurse=raw=>{let p=raw&&typeof raw=="object"?raw:{};return{found:count(p.found),
made:count(p.made),rooms:paid(p.rooms,k=>/^[a-z][\w-]{0,40}$/i.test(k)),day:isDay(p.day)?p.day:"",lucky:count(p.lucky)}};function cleanSave(raw,packs2){let s=raw&&typeof raw=="obje\
ct"?raw:{},out={v:1,met:[],anew:count(s.anew),pets:{},away:{},purse:cleanPurse(s.purse),bonds:bonds(s.bonds,packs2)};for(let p of packs2){let q=s.pets?.[p.id]||s.away?.[p.id]||{};out.
pets[p.id]={name:text(q.name,24),xp:count(q.xp),wear:q.wear&&fits(p,q.wear)?q.wear:"",colour:p.colours.some(c=>c.id===q.colour)?q.colour:"",snacks:Object.fromEntries(p.foods.map((f,i)=>[
f.id,q.snacks?Math.min(99,count(q.snacks[f.id])):i===0?3:0])),empty:Math.min(HUNGRY,count(q.empty)),place:text(q.place,24),at:Number.isFinite(q.at)?clamp(q.at,0,1):null,secrets:only(
q.secrets,p.secrets.map(x=>x.id)),badges:only(q.badges,p.achievements.map(x=>x.id)),n:counters(q.n),again:count(q.again),day:isDay(q.day)?q.day:"",days:count(q.days)};let own2=out.
pets[p.id],all=Object.fromEntries(KINDS.flatMap(k=>p[k].map(x=>[keyOf(k,x.id),x])));own2.bought=q.bought?paid(q.bought,k=>k in all):Object.fromEntries(Object.entries(all).filter(([
,x])=>priceOf(x)&&levelOf(own2.xp)>=(x.level||RARITY[rarityOf(x)].from)).map(([k])=>[k,0]))}for(let[id,q]of Object.entries({...s.away,...s.pets}).slice(0,60))!out.pets[id]&&/^[a-z][\w-]{0,40}$/i.
test(id)&&q&&typeof q=="object"&&(out.away[id]={...q,xp:count(q.xp),bought:q.bought&&paid(q.bought,()=>!0),here:q.here??!!s.met?.includes?.(id)});let ids=packs2.map(p=>p.id);return out.
met=Array.isArray(s.met)?[...new Set([...s.met,...ids.filter(id=>s.away?.[id]?.here)])].filter(x=>ids.includes(x)):ids.some(id=>out.pets[id].xp>0)?ids:[],out}function mergeSaves(a2,b,packs2){
let out=cleanSave(a2,packs2),other=cleanSave(b,packs2);out.met=out.anew===other.anew?[...new Set([...out.met,...other.met])]:out.anew>other.anew?out.met:other.met;let known=s=>Object.
values(s.pets).reduce((n,p)=>n+p.xp,0),again=(s,k)=>k.split("|").reduce((n,id)=>n+s.pets[id].again,s.anew*1e6),ahead=known(other)>known(out),[mine,theirs]=[out.bonds,other.bonds];out.
bonds={};for(let k of new Set([...Object.keys(mine),...Object.keys(theirs)])){let later=again(other,k)-again(out,k),n=later>0?theirs[k]:later<0?mine[k]:ahead?theirs[k]??mine[k]:mine[k]??
theirs[k];n&&(out.bonds[k]=n)}if(other.anew>out.anew)out.away=other.away;else if(other.anew===out.anew)for(let[id,q]of Object.entries(other.away))out.away[id]?.xp>=q.xp||(out.away[id]=
q);let[c,d]=[out.purse,other.purse];if(other.anew>out.anew)out.purse=d;else if(other.anew===out.anew){let late=c.day>=d.day?c:d;out.purse={found:Math.max(c.found,d.found),made:Math.
max(c.made,d.made),rooms:{...d.rooms,...c.rooms},day:late.day,lucky:c.day===d.day?Math.max(c.lucky,d.lucky):late.lucky}}out.anew=Math.max(out.anew,other.anew);for(let p of packs2){
let x=out.pets[p.id],y=other.pets[p.id],z=out.pets[p.id]=y.xp>x.xp?y:x;if(x.again!==y.again){out.pets[p.id]=x.again>y.again?x:y;continue}z.n=Object.fromEntries([...new Set([...Object.
keys(x.n),...Object.keys(y.n)])].map(k=>[k,Math.max(x.n[k]||0,y.n[k]||0)]));for(let k of["secrets","badges"])z[k]=p[k==="badges"?"achievements":k].map(s=>s.id).filter(s=>x[k].includes(
s)||y[k].includes(s));z.bought={...y.bought,...x.bought};let late=x.day>y.day?x:x.day<y.day?y:x.days>y.days?x:y;[z.day,z.days]=[late.day,late.days]}return out}var NEVER=new Promise(()=>{});var now=()=>performance.now(),lerp=(a2,b,t)=>a2+(b-a2)*t,ease=t=>t*t*(3-2*t),hill=t=>4*t*(1-t),row=(pets,x,d,space=1/0,k=.92)=>{let need=pets.reduce((n,p,i)=>n+(i?p.half+pets[i-1].
half:0),0)*k,tight=need>space?Math.max(0,space/need):1,places=new Map;return pets.forEach((p,i)=>{i&&(x+=d*(p.half+pets[i-1].half)*k*tight),places.set(p,x)}),places},el=(tag,cls,parent)=>{
let e2=document.createElement(tag);return e2.className=cls,tag==="button"&&(e2.type="button"),parent?.append(e2),e2},crisp=v=>{let dpr=devicePixelRatio||1;return Math.round(v*dpr)/
dpr},SIZES={small:1,medium:1.5,large:2,huge:3};function unitOf(size2){let dpr=devicePixelRatio||1,n=0;for(let k in SIZES)if(n=Math.max(n+1,Math.round(SIZES[k]*dpr)),k===size2)break;
return n/dpr}var cellOf=k=>{let dpr=devicePixelRatio||1;return Math.max(1,Math.round(k*dpr))/dpr};function cutAt({left,wide,side,edge:edge2,flip,low=0}){if(!side)return low?`inset(\
-40px -40px ${low}px)`:"";let out=Math.max(0,side>0?left+wide-edge2:edge2-left),right=side>0!=!!flip;return`inset(-40px ${right?out:-40}px ${low}px ${right?-40:out}px)`}var ROWS=["..kkkkk..",".khhhyyk.","khyyyyydk","khydydydk","khyyyyydk","kyydddydk","kyyyyyydk",".kyyyddk.","..kkkkk.."],INK={k:"#6d3f17",h:"#fff1a8",y:"#ffd34d",d:"#d99526"},N=ROWS.
length,COIN={w:N,h:N,px:[...ROWS.join("")].map(c=>INK[c]||null)},coinIcon=`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" v\
iewBox="-1 -1 ${N+2} ${N+2}" shape-rendering="crispEdges">${COIN.px.map((c,i)=>c?`<path fill="${c}" d="M${i%N} ${Math.floor(i/N)}h1v1h-1z"/>`:"").join("")}</svg>`)}`;var common=pack=>[{id:"first-secret",name:"First secret",how:"Find one secret",when:{secrets:1}},{id:"half-secrets",name:"Halfway there",how:"Find half of the secrets",when:{secrets:"\
half"}},{id:"all-secrets",name:"Nothing left to hide",how:"Find every secret",when:{secrets:"all"}},{id:"fed-1",name:"First meal",how:"Give one snack",when:{count:"feed",of:1}},{id:"\
fed-50",name:"Good cook",how:"Give 50 snacks",when:{count:"feed",of:50}},{id:"menu",name:"Tried everything",how:"Give every kind of snack",when:{each:pack.foods.map(f=>"feed:"+f.id)}},
{id:"things",name:"Show and tell",how:"Use every kind of thing it brings",when:{each:pack.things.map(t=>"item:"+t.id)}},{id:"tap-100",name:"Tickle fight",how:"Click it 100 times",when:{
count:"tap",of:100}},{id:"play-10",name:"Good throw",how:"Pass the ball 10 times",when:{count:"play",of:10}},{id:"wake-10",name:"Rude awakening",how:"Wake it up 10 times",when:{count:"\
wake",of:10}},{id:"crew-5",name:"Full house",how:"See five little helpers at once",when:{count:"crew",of:5}},{id:"answers-100",name:"A hundred answers",how:"Finish 100 answers toge\
ther",when:{count:"done",of:100}},{id:"party-5",name:"Party animal",how:"Be at 5 parties with the others",when:{count:"party",of:5}},{id:"friend",name:"Best friends",how:"Become fr\
iends with one of the others",when:{count:"friend",of:1}},{id:"stage",name:"Thank you, thank you",how:"Steal the show in somebody else's secret",when:{count:"stage",of:1}},{id:"pho\
to",name:"Everybody say cheese",how:"Be in 3 group photos",when:{count:"photo",of:3}},{id:"hidden",name:"Ready or not",how:"Be the last one found at hide and seek",when:{count:"hid\
den",of:1}},{id:"goals",name:"Top scorer",how:"Score 5 goals",when:{count:"goals",of:5}},{id:"bowled",name:"Did not see it coming",how:"Get bowled over by something big",when:{count:"\
bowled",of:1}},{id:"days-7",name:"Good company",how:"Meet on 7 days in a row",when:{days:7}},{id:"wardrobe",name:"Dressed for everything",how:"Try on every outfit that is there all\
 year",when:{each:pack.wear.map(w=>"wear:"+w.id)}},{id:"coins",name:"Finders keepers",how:"Bring you 10 coins",when:{count:"coin",of:10}},{id:"grown",name:"All grown up",how:`Reach\
 level ${20}`,when:{level:"max"}}],achievementsFor=pack=>{let later=pack.wear.filter(w=>w.season).map(w=>"wear:"+w.id);return[...common(pack),...pack.achievements||[]].map(a2=>a2.when.
each?{...a2,when:{...a2.when,each:a2.when.each.filter(k=>!later.includes(k))}}:a2)};function reach(pack,own2,when){let all=pack.secrets.length;if(when.count)return[Math.min(own2.n[when.
count]||0,when.of),when.of];if(when.each)return[when.each.filter(k=>own2.n[k]>0).length,when.each.length];if(when.secretsOf)return[when.secretsOf.filter(k=>own2.secrets.includes(k)).
length,when.secretsOf.length];if(when.secrets){let of=when.secrets==="all"?all:when.secrets==="half"?Math.ceil(all/2):when.secrets;return[Math.min(own2.secrets.length,of),of]}if(when.
level){let of=when.level==="max"?20:when.level;return[Math.min(levelOf(own2.xp),of),of]}return when.days?[Math.min(own2.days,when.days),when.days]:[0,1]}function collect(pack,own2){
let fresh=pack.achievements.filter(a2=>{if(own2.badges.includes(a2.id))return!1;let[n,of]=reach(pack,own2,a2.when);return n>=of});return own2.badges.push(...fresh.map(a2=>a2.id)),fresh}
var secretsOf=(pack,own2)=>pack.secrets.map(s=>({...s,found:own2.secrets.includes(s.id),locked:(s.level||1)>levelOf(own2.xp)})),achievementsOf=(pack,own2)=>pack.achievements.map(a2=>{
let[n,of]=reach(pack,own2,a2.when),got=own2.badges.includes(a2.id);return{...a2,got,n:got?of:n,of}}),watched=pack=>new Set(pack.achievements.flatMap(a2=>[a2.when.count,...a2.when.each||
[]]).filter(k=>k?.startsWith("anim:")).map(k=>k.slice(5)));var COLOURS={k:"#17131f",w:"#ffffff",W:"#c9d1e8",h:"#8f97b5",H:"#5d6385",j:"#3a3d58",r:"#e8494f",R:"#a82a42",q:"#ff9db0",Q:"#d9668a",o:"#ff9238",O:"#c65a24",y:"#ffd34d",Y:"#d99526",
c:"#fff1c2",n:"#56c06a",N:"#2c8050",l:"#b0e86f",b:"#4a9df0",B:"#2a60b8",a:"#a6e2ff",v:"#9b74f0",V:"#5f3fae",u:"#d3bfff",m:"#a9683a",M:"#6d3f28",t:"#e3b277"},TILES={shared:["#46568c",
"#6b7db8","#303c66"],cobble:["#6a4f96","#9174c4","#49346c"],rollo:["#33784f","#56a673","#215338"],bruno:["#9a6540","#c78e5f","#6d4328"],gus:["#a04a60","#cf7487","#713043"],moby:["#\
23749a","#4aa3c8","#17506d"]},GOLD=["#ffd34d","#ffe48a","#d99526"],ICONS={shared:{"first-secret":"106.4k19.k4qk17.kw5qk15.k3w5qk13.k2qw7qk12.k4qw5qk12.kwq5w2qwk11.k12wk10.k12wk10.k\
5wq6wk11.kqw5q2wqk12.k10qk12.k10bk13.k8bk15.k6qk17.k4qk19.4k","half-secrets":"106.4k19.k2nkWk17.kw2nk2Wk15.k3wnk3Wk13.k2nw2nk4Wk12.k4nyk2WhWk12.kyn3yk4Wk11.k6yk5Wk10.k6yk5Wk10.k5yn\
k2Wh2Wk11.kny3nk4Wk12.k5nk4Wk12.k5rkWh2Wk13.k4rk3Wk15.k3nk2Wk17.k2nkWk19.4k","all-secrets":"*31.k3.k3.k14.krk.krk.krk13.k2yk3yk2yk13.k9yk13.k9Yk10.c3.9k10.cwc3.k6yk11.c3.ky2c5yk14.\
ky2c5yk13.k2y2c4yYyk12.k2y2c5yYk12.k5yo3yYk12.k2oy5oyok12.k10ok12.k5oy4ok2.c9.k2yo5yoYk.cwc9.k7yYk3.c10.k6y2Yk15.k3y3Yk17.k3yYk19.4k","fed-1":"105.5k7.t9.2k5tk3.t11.k7tk14.kt3c5tk1\
2.kt5c4t2k3.t7.k2t3c3tM3t3k7.k2tM6tM5tmk6.k2tM2t2M8tmk6.k5t2M6tMtmk6.k15tmk6.k10t2M2t2mk6.k2t2M6t2M2t2mk7.k12t2mk8.k4t3M5t2mk9.k9t3mk11.ktm4t4mk13.2k6m2k16.6k","fed-50":"59.3k19.2k\
3w2k16.k7wk13.2k9w2k10.k13wk8.k15wk6.k17wk5.k11w3W3wk5.k6wW2wWw3W3wk6.k5wW2wWw3W2wk8.k4wW2wWw3Wwk10.k3wW2wWw3Wk11.k8w3Wk11.k11Wk11.k8w3Wk11.k8w3Wk11.k11rk11.k11rk12.11k",menu:"107.\
2k21.k2yk20.k2yk18.2k4h2k15.kw4W3hk13.k3w5W2hk11.kW4w5W2hk9.khW4w5W3hk8.k2W4w6W2hk8.k2W4w6W2hk7.kh2W3w7W3hk6.kh3W2w7W3hk5.20k3.ky7c4y8Yk2.k12y8Yk3.20k",things:"53.5k4.2k12.k5rk2.k2\
yk10.k2rq4r3k2y3k8.k2rq3rk8yk7.k7rk6yk8.k7r2k4yk10.k5r2k2y2Y2yk10.2kW2k.kyY2kYyk11.kWk3.2k2.2k8.20k3.k3ck12Mk3ck2.k4ck11Mk3ck2.5ck7t3mk5c2.3c2k8t4m2k3c2.3k4t4M2t6m3k4.k4t4M2t6mk6.k\
10t6mk6.k10t6mk6.k10t6mk7.16k","tap-100":"34.y23.y4.y13.y8.y15.y26.2k21.k2wk20.k2wk15.3y2.k2w2k2.3y14.k4w2k16.2k2wW3w2k13.k2wkwWwW3wk12.k4wWwWwW2wk12.k3wWwWwW2wk13.k7w2Wk13.k7wWk15\
.k5w2Wk15.k5wWk17.6k","play-10":"107.7k16.k7rk14.krq5r2wk12.k2r2q4r2wWk11.k2rq4r2wWRk10.k7r2wWr2Rk9.k5r3wW2r2Rk9.k4r2w2W3r2Rk6.2c.k2r3wW5r2Rk4.2c4.k3wW5r2Rk11.kw2W5r3Rk10.c.k6r3Rk9\
.2c3.k7Rk8.2c6.7k17.c21.2c20.2c","wake-10":"59.2k16.6k2y6k9.k5y4k5yk7.k5y6k5yk6.k4yk6rk4yk6.k3yk8rk3yk7.kyk2r2w2h2w2rkyk9.k2r3wk4w2rk9.k2r4wk5w2rk8.k2r4wk6wrk8.k2rh3wk4whwrk8.k2rh3\
w4kwh2wk8.k2r12wk8.k2r12wk9.k2r10wk11.k2r2w2h4wk12.2k2r6w2k11.kh2k3r3w2khk9.khk2.6k2.khk9.k12.k","crew-5":"103.k8.2k11.2ky2k5.k2bk9.k5yk3.k4bk7.k7yk.k6bk6.kyk2yk2yk.kbk2bkbk6.kyk2y\
k2yk.kbk2bkbk6.k7y3k6bk7.3k2y2k3rk2b3k8.k2n2k6r2k3vk6.k4nk6rk5vk4.k5nkrk2rk2rk4vk4.knk2nk2rk2rk2r2k2vkvk3.knk2nk8r2k2vkvk3.k5nk7rk5vk3.k5nk6rk5vk5.k4n2k5rk5vk6.k2nk2.k2r2k.k3vk8.2k\
4.2k4.3k","answers-100":"76.16k7.k16wk5.k18wk4.k18wk4.k2w2n2w3nw3n2wN2wk4.k3wn2wnwnwnwn2wN2wk4.k3wn2wnwnwnwn2wN2wk4.k3wn2wnwnwnwn2wN2wk4.k3wn2wnwnwnwnwN3wk4.k2w3nw3nw3n2wN2wk4.k18w\
k4.k18wk4.k18wk5.k16Wk7.2k5w9k9.k4wk18.k2w2k19.kwk22.k","party-5":"58.4k17.a.k4yk18.k4yk18.k4yk3.2l8.2q3.6k3.2l8.2q3.k4vk17.ky5vk16.k3y3vkw15.k5yvk15.k7yvk2.2o6.2a2.k2v5yvk2.2o9.k2\
r3v4yvk12.k4r3v2yvk12.k7r3vk11.kv9r2vk10.k3v9rk9.k5v8rvk8.k7v7rk9.14k",friend:"60.2k3.2k16.k2qk.k2qk14.k4qk4qk12.k2qw8qk11.k11qk11.k10qQk7.2k3.2k7qQk7.k2rk.k2rk5qQk7.k4rk4rk3qQk7.k\
2rw8rkqQk8.krw9rkQk9.k10rR2k10.k10rRk12.k8rRk14.k6rRk16.k4rRk18.k2rRk20.kRk22.k",stage:"51.18k5.k18rk4.k18rk4.k18Rk4.k2rRyjy2j2y2jyjyR2rk4.k2rRr3j4H3jrR2rk4.k2rRr3j4H3jrR2rk4.k2rRr\
2j2H2y2H2jrR2rk4.k2rRr2j2H2y2H2jrR2rk4.k2rRrj8yjrR2rk4.k2rRrjH6yHjrR2rk4.k2rRrj2H4y2HjrR2rk4.k2rRr2H2y2Y2y2HrR2rk4.k4r2HyY2HYy2H4rk4.k2rj12Hj2rk4.k2rj12Hj2rk4.k2r14y2rk4.k2j14y2jk5\
.18k",photo:"90.c13.8k.cwc11.k8hk.c12.k8hk10.18k5.k7h4k7hk4.k6hk4Wk6hk4.k2H2rHk2W2B2WkH2y2Hk4.k4Hk2W2a2B2Wk2y2Hk4.k4HkWB2ak2BWk4Hk4.k4HkWB4kBWk4Hk4.k4HkW2B2k2BWk4Hk4.k4Hk2W4B2Wk4Hk\
4.k5Hk2W2B2Wk5Hk4.k6jk4Wk6jk4.k7j4k7jk5.18k",hidden:"81.6k17.kn2l3nk3.2q9.3kl6n2kqyq8.k12nk2q7.knl7n2l3nk7.knl14nk6.k16nk6.k3n10k3nk6.k3nk3w2k3wknlnk5.k2nlnkw4kw3k2nlnk4.knl2nkw4kw\
3k5nk2.k5n10k5nk2.k20nk2.kN5nN6nN6nk3.knN2nNnN4nNnN2nNnk4.k18Nk5.k16Nk7.16k",goals:"81.6k16.2kw4kw2k13.k4w2h4wk11.k5w2h5wk9.k6w2h6wk7.k7w2h7wk6.3k4w4k4w3k6.3kh2w6k2wh3k5.4kw2h6k2hw\
4k4.4k2w8k2w4k4.3k4w6k3wW3k5.k5wh4kh3w2Wk6.k5wh5whw3Wk6.k3wkh6whk3Wk7.5k6w5k9.5k3wW5k11.4k5W3k13.2k2w4W2k16.6k",bowled:"63.2k17.y3.k2w2k15.y3.k4wk9.y5.y2.k4wk10.y4.y2.k4wk11.y6.k2r\
2wk12.y5.k2w2rk7.2y.5k3.k3wWwk8.k3b2Bk.k4w2Wk7.k2bk3bB2k4w3Wk5.k3bkbkb2Bk4w3Wk4.k6bk2b2Bk3w3Wk4.k3bk5b2Bk2w3Wk5.k9b2Bk2w3Wk5.kB7b3Bk2w3Wk5.kB7b3Bk2w2Wk7.k2B3b4B3kw2Wk8.k7Bk3.3k10.k\
5Bk18.5k","days-7":"55.2k6.2k13.k2hk4.k2hk10.3k2h6k2h3k7.k2rk2hk4rk2hk2rk6.k2rk2hk4rk2hk2rk6.k3r2k6r2k3rk6.k16rk6.k16wk6.k4w7B5wk6.k4w7B5wk6.k8w3B5wk6.k7w3B6wk6.k6w3B7wk6.k6w3B7wk6\
.k6w3B7wk6.k16wk6.k16Wk6.k16Wk7.16k",wardrobe:"35.3k20.k3wk18.kw2kwk19.3kwk19.k2wk18.8k14.2kbB4aBb2k11.k4bB2aB4bk8.2k5bB2aB5b2k5.k8b2B8bk3.k13b3B4bk3.k12b3B3bk5.k11b3B3bk5.k2b12w2b\
k7.kb12wbk9.k9b3Bk10.k9b3Bk10.k9b3Bk10.k9b3Bk10.k9b3Bk11.12k",coins:"57.6k17.k6yk15.ky2c5yk.c11.ky2c3Y2yYycwc10.k2y2c2Y3yYkc10.ck4y2Y3yYk12.k4y2Y2y2Yk12.k4y2Y2y2Yk12.k4y2Yy3Yk13.ky\
Y2y4Yk11.9k2Yk11.k3c6y2k12.k9y8k6.k8Yk3c5yk4.kc9k8Yk4.k3c6yk8yk4.k9Yk8Yk4.k9Yk8Yk5.9k.8k",grown:"*55.10k13.k7y3Yk10.3ky2c4y3Y3k7.k4y2c2y2w3Y3yk6.k4y2cy4w2Y3yk6.k2yky2cy4w2Yk2yk6.k2\
yky2c2y2w3Yk2yk6.k2yky2c4y3Yk2yk7.k9y3Y2yk8.k9y3Y2yk9.3k6y2Y3k12.k6y2Yk15.2k4y2k17.k4yk18.k4yk16.3k4y3k13.k10yk12.k10Yk12.k10Yk13.10k"},cobble:{movies:"66.3k15.6k3jk8.6k3j2w3jwk5.3\
k3j2w3j2w4jwk4.k2w3j2w4j2w3j2wk4.kw4j2w3j2w3j3k5.kw3j2w3j6k8.k3j15k5.4k15jk4.k18jk4.k18jk4.k3j8h4y3jk4.k11j4y3jk4.k3j5h3j4y3jk4.k11j4y3jk4.k18jk4.20k4.20k5.18k","lava-10":"84.o18.y\
3.3o16.3r2.oyo16.3r2.oyo16.3r3.o39.13k10.ko8y4o4k6.k13ok3hk5.k13o2k2hk5.k2h2o3h2oh3H2Vkhk5.k2h2o6h3H2Vkhk5.k2h2o6h3H2Vkhk5.k10h3H2k2hk5.k5h2o3h3Hk3hk5.k5h2o3h3H4k6.k10h3Hk9.k10h3Hk\
10.13k","marsh-5":"37.k5.2kmk12.2kWk3.k2mk11.2k4W3km2k11.k3w3Wk2mk12.k4w4W2k14.k4w3Wtk14.kt4wW2tk14.2k2tw5tk11.2k2mk3tm2tk11.k2m3k3mt2k11.km2k3.kt2k14.k5.2k17.k3.kok3.k12.kok2.k2ok\
.kok11.k2o2k4ok3ok9.k4ok8ok9.k5o4y5ok9.k3o6y3ok10.k3o6y3ok11.k3o4y3ok13.10k","pebble-5":"64.4w22.w22.w22.4w16.3w22.w22.3w17.7k15.2k5W2h2k12.k9W2hk10.k11W2hk8.k5W5h2W3hk6.khWhkhk3hk\
hk5hk5.k4hk5hk6hk5.k2hq9hq4hk6.k14hHk8.kH11hHk10.k2H7h2Hk12.2k7H2k15.7k","cairn-3":"82.4k19.k4Wk17.k6Wk16.k6Wk17.k4h2k16.kh4k2hk14.k9hk14.k7hk14.3k5H2k13.k3W5k2Wk11.k12Wk10.k2W8h2W\
k11.k10hk11.5k4h5k9.k5h4k5hk7.k16hk6.k16hk7.k14Hk9.4k6h4k14.6k",thrown:"44.2k19.3k2rk15.3k2r2ork4.w8.2k3r3ork13.k3r2o2york8.u3.k2r2o3yo2rk10.2k2ro4y2ork10.k2ro6yo2rk9.5k5y2o2rk8.k3\
W2hk3y2o2rk8.k6Whky2o3rk7.k7W2hk2o2rk7.k3WH2WhHW2hk3rk7.k4W4hH2hk2rk8.k3W8hkrk9.kh2W8hkrk9.kh2W2H5hH2k11.k8hH2k5.w7.k2H3h2Hk16.kh3Hhk6.u11.5k"},rollo:{hats:"51.8k2.8k5.k8a2y8qk4.k8\
a2y8qk5.8k2H8k13.k2Hk18.2ky2ky2k14.2kq6yr2k11.krqr6yr2bk10.krqr6yr2bk9.krq2r6yr3bk8.k3r8y3bk7.k4r8y4bk6.k4r8y4bk6.k4r8y4bk6.2k3r8y3b2k5.k18Bk4.k18Bk5.18k",hat:"39.k15.3k3.2kwk3.k9.\
k3wk.k3wk.2kvk8.k3wk.kwqw2k2vk9.kwqwk.kwqwk.kvk9.kwqwk.kwqwk.kvk9.kwq2w2kwqwk.kvk9.kw2qwkw2qw2kvk7.18k5.k3H12k3Hk4.k3H12k3Hk5.3k12j3k8.k12rk10.k12rk10.k12rk10.kj2H9jk10.kj2H9jk10.k\
j2H9jk10.kj2H9jk10.kj2H9jk11.12k","coffee-10":"79.w4.w19.w4.w18.w4.w17.w4.w39.13k10.kw11MW3k7.k10w3Wk2wk6.k10w3Wk2wk6.k5w3n2w3WNkwk6.k4w5nw3WNkwk6.k4w5nw3WNkwk6.k4w5nw3Wk2wk6.k5w3n\
2w3Wk2wk6.k10w3W3k7.k10w3Wk10.k9w2Wk12.11k","fish-1":"28.w23.w23.w23.w23.w8.2k13.w5.3k2bk12.w4.k5bk5.k6.w4.3k3bk4.kBk5.w3.k4bB2bk2.k2Bk5.w2.k5aBa2b2k3Bk5.w.kb2w4aB3b4Bk5.wk2bkw4bB3\
b4Bk5.wkh7bB3b4Bk5.hkhb6aB3b4Bk6.hk7aB2ab4Bk8.k5aB3a2k3Bk9.k4aB2ak2.k2Bk10.7k4.kBk22.k","fish-huff-5":"35.khk21.khk21.khk21.khk14.r.r4.khk4.r.r8.r5.khk5.r8.r.r4.kWk4.r.r9.2k3.kWk15\
.k2w2k.kW3k5.k6.k5wk2wk2w2k2.kwk4.k6wk2wk2wkw2k2wk3.k2w2k3wk2wk2wkwk3wk3.k2w2k15wk3.k19wk3.k7wk2Wk2WkW2k2Wk3.k7Wk2Wk2WkW2k2Wk4.k6Wk2Wk2W2k2.kWk5.2k2W2k.2k.2k5.k8.2k",colours:"105.6\
k16.2k6t2k13.k4t3b3tk11.k5tbwb4tk9.k2tn3t3b5tk7.k2tw2n7t3vmk6.k2t2n8tvwvtk5.k13t3vtmk4.k17tmk4.k2t3r12tmk5.ktrwr11tmk6.kt3r2t3yt3k2tmk7.k5tywyt3ktmk9.km3t3y3t2mk11.k2m5t3mk13.2k6m2\
k16.6k"},bruno:{"baths-10":"78.a10.wa10.awa9.2a10.3a2.5k2.2a11.a2.k5wk13.4k7w3k9.k14wk7.k16wk6.k5w9a2wk5.kmk4wak3ak3a2w2k4.k2t5kt3kt5ktk4.k4tm3tm3tm5tk4.k18hk4.k4tm3tm3tm5tk4.k4tm3\
tm3tm5tk4.k18hk4.k4tm3tm3tm5tk4.k4tm3tm3tm5tk5.18k","tea-10":"81.w5.w16.w5.w18.w5.w17.w5.w16.w5.w36.18k5.k2w14l2wk4.k18wk5.k12b4Bk6.k12b4Bk6.k2bwbw2bwbw2b4Bk7.k2bw4bw3b3Bk8.k11b3Bk\
9.k10b2Bk11.k9bBk13.k8Bk14.k8Bk15.8k","pups-5":"81.6k16.2k6M2k13.k10Mk11.k4M4k4Mk9.kMkM2k.k.3k3Mk8.2km4kmkM4kMk7.kMk5tk6mkMk6.kMk2tk2tk3mk2mkMk6.2k2m4tk5m2M2k6.18k5.k18ck4.k18tk5.k\
16tk6.k2t2m2t2m2t2m2tmtk6.k16tk6.k2m2t2m2t2m2t2m2tk6.k16tk6.k16tk7.16k","sit-5":"111.2k21.k2Mk11.9k2MqMk9.k9m4Mk8.km8t6mk6.k16mk5.k3M15mk4.k4M14mk4.kMk3M2m5k6mk4.kMk3M3mw2k6mMk4.k5\
M3mw2k6mMk4.k5M12mMk4.k6M6m2q3mMk4.kM6k5m2q2m2Mk4.k6M9m3Mk5.k4M7m5Mk7.k3M3m8Mk9.14k",thrown:"57.6k16.2k6W2k13.k3W4B3Wk11.k2Ww3B2M2B2Wk9.kWBw4B2M4BWk7.k2Ww9m2B2Wk6.kWw3m5t3m2BWk5.k2\
WwM10m2B2Wk4.kWBMjM10m2BWk4.kWBMjM2m3k5m2BWk4.kWB3M2mw2k4mM2BWk4.k2W3M9mMB2Wk5.kW4M4m2q2mMBWk6.kW5k3m2qm2M2Wk7.k4M6m2MBWk9.k3M4m3M2Wk11.12k11.k12Wk10.k3h2rh3n3hk10.k12hk11.12k",movies:"\
35.2k21.k2yk20.kcyk19.k4yk18.kc3yk12.6kyc4y6k5.k18yk5.18k7.2k2a3k2yk2a4k9.ka4k2yka4k10.6k2y6k11.k10yk11.k4y4k4yk10.k4yY2yY4yk9.k3y2Yy2ky2Y3yk8.k2yYy2k2.2kyY2yk8.k2Y2k6.2k2Yk9.2k10.\
2k",furs:"45.k11.5k6.ktk8.2k5h2k2.2k2tk7.k2h5k2h2khk2tk6.kh2k5.3k2h2tk7.khk7.k5hk5.3kh8k2q3hk5.k2q8wk4qhk6.k9qk5q2k6.k10qk3qkqk7.kW2q2W2q2Wqkqkhk8.kW2q2W2q2W2qk2hk8.kW2q2W2q2W2qQ2h\
k8.kW2q6W2qQ2hk8.kW2q6W2qQ2hk8.kW2q6W2qQ2hk8.k9W2qQ2hk8.k9h5Hk8.k9h5Hk8.k9h5Hk9.14k",hats:"85.k20.3ky3k16.k6yYk14.k7y2Yk13.k7y2Yk12.k8y3Yk11.k8y3Yk11.k11rk8.4k11r3k5.k18yk4.k18Yk5.\
18k8.k2yk19.k4yk16.2k6r2k13.k10yk12.k10Yk13.10k"},gus:{"honk-25":"46.y20.k.y12.2k5.2kok10.3k2w2k.2k3ok9.k6w2k5ok9.k5wk6ok9.k4wk2wk3o2y.2y7.k4wk2wko2k11.k7wkO2k12.k5w2Wk3O2k10.k5wWk\
6O2k9.k4w2W2k6Ok8.k4w2Wk.3k2Ok9.k4w2Wk4.2k2.y7.k4w2Wk9.y6.k4w2Wk15.k8rk14.k8rk15.k4w2Wk16.k4w2Wk16.k4w2Wk17.6k","shoes-5":"172.6k17.k6wk16.k6wrk15.k7rk15.k6rwrk14.k7rwr4k10.k8rw4r2\
k8.k14rwk7.k6R7r3wk6.k6R6r5wk5.k6R6r5wk4.k18wk4.k18wk4.k18Wk5.18k","eggs-5":"84.k22.kyk19.2k2y2k17.k6yk15.k8yk14.k8yk13.k2yk4yk2yk12.k2yk4yk2yk12.ko3y2o3yok11.k.ky2k3y3k11.kwk.k2wk\
yk2wk11.kwk.k2wkyk2wk.k9.k2wk4wk3wWkwk9.k8wqw2Wk10.k2wq6w3Wk11.k8w2Wk13.k3wq2w2Wk15.k2w4Wk17.6k","keys-5":"58.4k19.k4yk14.c2.k6yk15.k8yk.c12.k2y4kyYk13.k3yk2.ky2Yk13.k2y4k2Yk14.k6y\
2Yk15.k3y3Yk17.kY2yY2k18.k5yk12.c4.k5yk17.k2y3k2.c15.k2y2Yk16.8k13.3k8m3k9.k3m8M3mk7.k8Mt7Mk5.k4Mt8Mt4Mk3.k8Mt11Mk3.20k",thrown:"26.9kh10k3.k7hHhk4hH5hk2.k7hHkyk3hH5hk2.k3hk3hHkyk3\
hH2hk2hk2.k2hky2khHk2yk2hH2kykhk2.k3hk2y2k3ykh2k3ykhk2.k3Hk6y3k4yk2Hk2.k3hHk2y3k3wk3yk2hk2.k3hHkyk4w2Wk2ykH2hk2.k3h2kyk2wkw3WkykH2hk2.kh2ky2k2o3k3Wk2y2khk2.2k2yk4owkw3Wk4y2k2.kH2ky\
2k2o3w2Wk6yk2.k3h2kyk4w2Wk3y4k2.k5h2k4wWk2y2k3hk2.k5hky5k3yk4hk2.k5hk10yk3hk2.k4hk5yk5yk3hk2.k4Hk3y2kH2k3yk3Hk2.k4hky2k5h2kyk3hk2.k5hk9hk4hk3.20k",trouble:"28.2k21.k2Wk5.5k10.k2Wk4\
.k5wk8.kw3Wk2.k7wk2.k4.kw3Wk.k9w4k3.kw3W15k4.kw3W4kbw9k4.kw3W4kbw9k4.kw3W16k3.4kW2k2ok8w2k4.k3mk4ok4w3Wk6.kmtmk4ok4w3Wk6.k3m5k5w2Wk7.k3mk3.k5w2Wk7.k3mk3.k5w2Wk8.3k4.k5w2Wk15.k5w2Wk\
15.k5w2Wk15.k5w2Wk15.k5w2Wk15.k5w2Wk16.7k",feathers:"35.k22.kvk15.2k3.kvuvk5.2k6.kWw2k.kvu2vk2.2koyk5.kW3wk2vu3v2k2oyok5.kwW2wk2vu3v2k2oyok5.kwW2wk2vu3vk2oy2ok5.kwW2wk2vu3vk2oyok6.\
k2wWwk2vu2vk2oy2ok6.k2wWwk2vu2vk2oy2ok6.k3wWk2vuvk2oy3ok7.k2wWwkvuvk2oy2ok9.kwWwkvu2vky2ok11.kwW2kuv2kyok13.2kW5kok14.kW2kuky2k16.kWkukyk17.kWkukyk18.kWuyk19.kWuyk20.kuyk21.2k",hats:"\
105.6k15.3k2wk3w3k11.k4wkyk2w3Wk9.k4wk3ykw4Wk7.k5w2ky2kw5Wk6.k4wkykykyk5Wk5.k6wk3ykw6Wk5.k6w3k2w5Wk6.k11w5Wk7.k14wk8.k14Bk8.k14Bk8.k13y2k8.k12BkBk9.12kBkBk19.kBkBk20.kBkBk19.kB2k21\
.k"},moby:{"spout-25":"53.2k2.2k2.2k13.kwa2k2w2kawk12.kak2a2w2akak12.ka3k2w3kak11.kak2.k2ak2.kak10.kak2.kwak2.kak11.k3.k2ak3.k4.2k10.k2ak6.2k2bk9.k2ak5.k4bk8.7k3.k4bk6.2kb6a3k5bk5.\
k3b7abk5bk4.k17bk4.k3bk14bk4.k3bk5W8bk5.kb11W5bk5.5k10Wkbk7.2k11Wk.k10.2k7W2k15.7k","krill-10":"51.k6.5k11.krk3.2kqr3q2k10.krk.k3qr3qrqk8.k.kr2k3qr3qr2qk6.kr2k2qk3qr2qr3qrk6.k2r9qr\
2qr2qk6.2k4qkr2k3qr3qk8.3kr2k2.kqr4qk11.k4.kq5rk16.k5qk8.16k7.k16ck6.k16ck6.k12y4Yk6.k12r4Yk7.k11y3Yk9.k10y2Yk11.k9yYk13.k8Yk15.8k","bottles-5":"42.kmk20.k3mk18.k5mk16.knk5m15.k3nk\
3mk13.2k5nkmk12.2kn2k5nk12.knlcn2k3nk11.2knl3cN2knk11.k2nl3c3N2k10.2kn2l4c4Nk9.k2nl2cm2c4Nk9.k2nl4cmc4Nk9.knl3cm2c4Nk10.k2ncm2cmc3Nk11.k2n2cm2c4Nk11.k3n2cmc3Nk13.k3nc4Nk15.k7Nk16.k\
5Nk18.5k","clams-5":"56.k.4k.k14.2kuku2vuku2k11.kv4u2v4uvk9.k2uv3u2v3uv2uk8.k2uv3u2v3uv2uk7.k4uv2u2v2uv4uk5.kv4uv2u2v2uv4uvk4.kuv4uv4kv4uvuk4.ku6k4w6kuk5.k5jk4wk5jk6.k4jk3w2Wwk4jk6\
.kj4Qk2w2Wk4Qjk6.7k2w2W7k5.k3uv3u4k3uv3uk4.k4uv3u2v4uv3uk5.k3uv3u2v3uv3uk7.k3uv2u2v3uv2uk9.k2uv2u2v2uv2uk11.3k2u2v2u3k15.6k",hats:"83.2k21.k2yk20.k2yk19.ky2jyk14.2k2.ky2jyk2.2k9.k2\
y2ky3wjy2k2yk8.kyj2y5w3yjyk7.ky4jwkwkw5jyk6.ky4j5w5jyk6.ky5j3w6jyk5.ky6jwjw7jyk4.ky16jyk4.k18jk3.k20yk2.k20yk3.20k",bath:"103.4k19.k4yk17.ky2c3yk15.k2y3k3yk12.4ky3k3yk11.k4okyk4yk7\
.k3.k4ok6yk6.kyk3.k3Ok6y4k.2k2yk4.4k10yk4yk6.k16yk5.k8y5Y3yk5.k8y6Y3yk5.k9y5Y3yk5.k5y9Y3yk6.ky14Yk8.k13Yk10.2k9Y2k13.9k",thrown:"37.2k21.k2y2k18.u.k3y2kw8.w9.6k18.k4b2k10.5k2.k4b2k\
8.2k5b2k5bkyk6.k13bk2yk5.k2bk11bk3yk4.k2bk10bk4yk4.k2b7W3bk5yk5.k9Wbk6yk6.2k5W3k7yk8.6k8yk12.2k8yYk7.5k9yYk7.k13y2Yk6.w.k11y2Yk10.2k4y5Y2k13.2k3y2Y2k3.u13.5k",inside:"26.20k3.2k9wk\
9wk2.kRk4wk2wkRk2w2k4wk2.kRk3w2kwkR2kwkRk3w2k2.k2Rk2wkRkRkw2k3Rk2w2k2.k2Rkwk3RkM2wk3RkwkRk2.k3Rk3RkWM3wk3Rk2Rk2.k6Rk2WM4wk5Rk2.k5Rk3WM4wk5Rk2.k4Rk4WM5wk4Rk2.k3Rk5WM6wk3Rk2.k3R6kM7k\
3Rk2.k2Rk14tk2Rk2.kR2Qk13mkQRk2.kR2Qk12mk2QRk2.kR3Qk11mk2QRk2.kRQkqk10mkqkQRk2.kRkwkq10kqkwkRk2.kRk2wk10qk3w2k2.2k3wk10qk3w2k2.2k4wk8qk5wk3.20k",kinds:"129.6k16.2k6r2k13.k3r4o3rk11\
.k2r8o2rk9.k2r3o4y3o2rk7.k2r2o8y2o2rk6.kr2o2y6n2y2ork5.k2r2oy3n2v3ny2o2rk4.6kn6vny5k4.k5w9k4wk3.k10wk9wk2.k7bw4bw7bk2.k3ba3ba3ba3b2a3bk2.kb2ab3ab3ab3a2b2abk2.k20Bk2.k20Bk3.20k"},unknown:{
unknown:"129.6k17.k6wk15.k8wk14.k3w2k3wk15.3k.k3wk18.k3wk18.k3wk19.k2wk21.2k21.k2wk20.k2wk21.2k"}};var LATER=["#5c6173","#787d8f","#424656"],LATER_GOLD=["#969bac","#b4b9c8","#6e7384"],N2=24,own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:void 0,find=(pack,id)=>own(own(ICONS,pack),id)||own(
ICONS.shared,id),hasIcon=(pack,id)=>!!find(pack,id),grey=hex=>{let[r2,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),l=.16+(r2*.3+g*.59+b*.11)/255*.62;return"#"+[235,240,255].map(
v=>Math.round(l*v).toString(16).padStart(2,"0")).join("")};function badge(pack,id,got=!0){let runs2=find(pack,id)||ICONS.unknown.unknown,gold=runs2[0]==="*",px=[],tile=got?own(TILES,
own(own(ICONS,pack),id)?pack:"shared")||TILES.shared:LATER,rim=got?GOLD:LATER_GOLD;gold&&(runs2=runs2.slice(1));for(let[,n,c]of runs2.matchAll(/(\d*)(\D)/g))for(let i=0;i<(+n||1);i++)
px.push(c);let at=(x,y)=>{let c=px[y*N2+x]||".",corner=Math.min(x,N2-1-x)+Math.min(y,N2-1-y);return corner<2?"":c!=="."?got?COLOURS[c]:grey(COLOURS[c]):x&&y&&x<N2-1&&y<N2-1&&corner>
2?tile[0]:gold?x+y<14?rim[1]:x+y<30?rim[0]:rim[2]:x+y<N2-1?tile[1]:tile[2]};return{w:N2,h:N2,px:Array.from({length:N2*N2},(_,i)=>at(i%N2,i/N2|0))}}function draw(pack,id,got){let{px}=badge(
pack,id,got),paths=new Map;for(let y=0;y<N2;y++)for(let x=0,w;x<N2;x+=w){let c=px[y*N2+x];for(w=1;x+w<N2&&px[y*N2+x+w]===c;)w++;c&&paths.set(c,`${paths.get(c)||""}M${x} ${y}h${w}v1\
h-${w}z`)}let body=[...paths].map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join("");return`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="4\
8" height="48" viewBox="0 0 ${N2} ${N2}" shape-rendering="crispEdges">${body}</svg>`)}`}var made=new Map;function icon(pack,id,got=!0){let key=`${pack}:${id}:${got?1:0}`;return made.
has(key)||made.set(key,draw(pack,id,!!got)),made.get(key)}var inks=new Map,ink=c=>{let v=inks.get(c);if(v===void 0){let h=c.length<6?"#"+[...c.slice(1)].map(x=>x+x).join(""):c,at=i=>parseInt(h.slice(i,i+2)||"ff",16);inks.set(c,v=(at(7)<<24|
at(5)<<16|at(3)<<8|at(1))>>>0)}return v};function paint(canvas,w,h,px){(canvas.width!==w||canvas.height!==h)&&(canvas.width=w,canvas.height=h);let x=canvas.getContext("2d"),img=x.createImageData(
w,h),q=new Uint32Array(img.data.buffer);for(let i=0;i<q.length;i++)px[i]&&(q[i]=ink(px[i]));x.putImageData(img,0,0)}var STEPS=5,ON_AND_ON=1e6,Animator=class{constructor(pack,canvas,still=()=>!1){
Object.assign(this,{pack,canvas,holds:still,dress:{},id:"",opts:{},cycles:0,rate:1,f:-1,t0:0,mix:1,pic:null,from:null,done:null})}get still(){return this.holds()}play(id,{cycles=1,
rate=1,skip=!1,on=!1,...opts}={},now2=performance.now()){return this.settle(!1),this.pack.anims[id]||(id=this.pack.states.idle[0]),this.from=this.pic,this.mix=this.pic&&!this.still?
0:1,Object.assign(this,{id,opts,on,rate,cycles:cycles||ON_AND_ON,f:-1,t0:now2-(skip?this.pack.intro(id)/this.pack.fps(id)/rate*1e3:0)}),this.begun?.(),new Promise(ok=>{this.done=ok})}forget(){
this.pic=this.from=null,this.mix=1}settle(ok){let d=this.done;this.done=null,d?.(ok)}get length(){return this.pack.total(this.id,this.cycles)-(this.on?this.pack.outro(this.id):0)}finish(rate=2,now2=performance.
now()){if(!this.id)return!1;let p=this.pack,out=this.on?0:p.outro(this.id),f=Math.max(0,this.f),end=this.length-out;if(!out||this.still||f>=end)return!1;let into=p.intro(this.id)||
out,k=Math.min(1,f/into),loop=p.total(this.id)-p.intro(this.id)-out;return f>=into&&loop>0&&(this.opts={...this.opts,cut:(f-p.intro(this.id))%loop}),this.cycles=1,this.f=this.length-
Math.max(1,Math.round(out*k))-1,this.rate=Math.max(this.rate,rate),this.t0=now2-(this.f+1)/p.fps(this.id)/this.rate*1e3,!0}step(now2,look){let f=Math.floor((now2-this.t0)/1e3*this.
pack.fps(this.id)*this.rate);if(f<=this.f&&!this.redraw)return 0;this.redraw=!1;let n=this.f<0?1:Math.max(0,f-this.f),len=this.length;if(f>this.f&&this.heard?.(this.f+1,Math.min(f,
len-1)),this.f=f,f>=len){let id=this.id;if(this.settle(!0),this.id!==id||this.f!==f)return 0}return this.draw(this.still?Math.min(len-1,this.pack.intro(this.id)+20):f<len?f:this.pack.
anims[this.id].once||this.pack.outro(this.id)?len-1:f%len,look),n}draw(f,look){let o={...this.dress,...this.opts,...look,cycles:this.cycles};this.mix<1&&(this.mix=Math.min(1,this.mix+
1/STEPS),o.from=this.from,o.mix=this.mix),this.pic=this.pack.draw(this.id,f,o),paint(this.canvas,this.pack.W,this.pack.H,this.pic)}};var Little=class{constructor(world,pet,{look=0,x=pet.x,surface=pet.key,sink=1,below=!1}={}){Object.assign(this,{world,pet,pack:pet.pack.little,look,x,surface,sink,below,side:0,pace:1,
lift:0,dir:-1,state:"resting",opts:{},left:1/0,f:0,seen:-1,start:now(),moves:[],alive:!0,done:null}),this.canvas=el("canvas","pxm-little",world.layer),this.canvas.onclick=()=>{world.
touched=now(),this.onclick?this.onclick():this.lift===0&&!this.leaving&&this.hop()},world.littles.add(this)}get cell(){return cellOf(this.world.unit*this.pack.scale)}get ground(){return this.
world.surface(this.surface)}set(state,opts={},loops=1/0){return this.done?.(),this.done=null,Object.assign(this,{state,opts,start:now(),seen:-1,left:loops===1/0?1/0:loops*this.pack.
total(this.look,state)}),this}play(state,loops=1,opts){return this.set(state,opts,loops),new Promise(ok=>{this.done=ok})}over(ms,fn){return new Promise(ok=>{this.moves.push({t0:now(),
ms:this.world.still?1:ms,fn,ok})})}get aside(){return!this.below&&!this.lift&&!!this.ground&&!this.world.still}get nearer(){let s=this.ground;return this.x-s.x0<s.x1-this.x?-1:1}past(side){
let s=this.ground,p=this.pack;return side>0?s.x1+p.w*this.cell:s.x0-p.w*this.cell}async scurry(x){let a2=this.x,ms=Math.abs(x-a2)/(this.pack.speed*this.cell)*1e3;this.dir=x>a2?1:-1,
this.pace=clamp(ms/1500,1,4),this.set("walking"),this.canvas.classList.add("pxm-back"),this.way=[a2,x],await this.over(Math.min(1500,ms),t=>{this.x=lerp(...this.way,t)}),this.canvas.
classList.remove("pxm-back"),this.pace=1}ledge(side){let s=this.ground;return s.key!=="floor"&&(side>0?s.x1<this.world.layer.clientWidth-12:s.x0>12)}async leap(side,out){let s=this.
ground,p=this.pack,a2=side>0?s.x1-6:s.x0+6,b=a2+side*46*this.world.unit,deep=this.world.layer.clientHeight-s.y+p.h*this.cell,ms=clamp(260+Math.sqrt(deep)*26,420,1e3);this.dir=out?side:
-side,this.set("jumping"),this.sink=0,await this.over(ms,k=>{let t=out?k:1-k;this.x=lerp(a2,b,t),this.lift=26*this.world.unit*hill(Math.min(1,t*1.6))-deep*Math.max(0,t*1.25-.25)**2}),
out||(this.lift=0)}async rise(){if(!this.aside||this.sink!==1)return this.up();let x=this.x,side=this.nearer;if(this.ledge(side)){await this.leap(side,!1),await this.scurry(x),this.
set("resting");return}this.x=this.past(side),this.side=side,this.sink=0,await this.scurry(x),this.side=0,this.set("resting")}async duck(){if(!this.aside||this.sink)return this.under();
let side=this.side||this.nearer;if(!this.side&&this.ledge(side)){await this.scurry(side>0?this.ground.x1-6:this.ground.x0+6),this.ground&&await this.leap(side,!0),this.lift=0,this.
sink=1;return}this.side=side,await this.scurry(this.past(side)),this.sink=1,this.side=0}up(){let a2=this.sink;return this.over(300,t=>{this.sink=lerp(a2,0,t)})}under(){let a2=this.
sink;return this.over(300,t=>{this.sink=lerp(a2,1,t)})}async walk(x,state="walking",opts){let a2=this.x,far=Math.abs(x-a2);far<3||(this.dir=x>a2?1:-1,this.set(state,opts),this.way=
[a2,x],await this.over(far/(this.pack.speed*this.cell)*1e3,t=>{this.x=lerp(...this.way,t)}),this.set("resting"))}async jump(x,lift=0,high=30){let a2=this.x,b=this.lift;Math.abs(x-a2)>
4&&(this.dir=x>a2?1:-1),this.set("jumping"),this.way=[a2,x],await this.over(420,t=>{this.x=lerp(...this.way,t),this.lift=lerp(b,lift,t)+high*hill(t)}),this.set("resting")}async hop(high=22){
let was=this.state,o=this.opts,b=this.lift;this.set("happy"),await this.over(420,t=>{this.lift=b+high*hill(t)}),this.state==="happy"&&this.set(was,o)}async leave(){if(this.leaving)
return;this.leaving=!0,this.moves=[];let b=this.lift;b&&await this.over(260,t=>{this.lift=b*(1-t*t)}),await this.duck(),this.remove()}remove(){this.alive=!1,this.world.littles.delete(
this),this.canvas.remove()}step(t){if(this.moves.length){let l=this.moves;this.moves=[];for(let m of l){let k2=Math.min(1,(t-m.t0)/m.ms);m.fn(k2),k2<1?this.moves.push(m):m.ok()}}if(!this.
alive)return;let p=this.pack,f=this.world.still?20:Math.floor((t-this.start)/1e3*p.fps*this.pace),k=this.cell,s=this.ground,c=this.canvas.style;if(f>=this.left){let d=this.done;this.
done=null,this.left=1/0,this.set("resting"),d?.();return}if(f!==this.seen){this.seen=f;let pic2=p.draw(this.look,this.state,f,{dir:this.dir,...this.opts});paint(this.canvas,pic2.w,
pic2.h,pic2.px),c.width=pic2.w*k+"px",this.flip=pic2.flip}if(!s){c.visibility="hidden";return}let low=ease(this.sink)*p.feet.y*k;c.visibility=this.sink>=1?"hidden":"",c.transform=`\
translate(${crisp(this.x-p.feet.x*k)}px,${crisp(s.y-p.feet.y*k-this.lift+low)}px)${this.flip?` translateX(${2*p.feet.x*k}px) scaleX(-1)`:""}`,c.clipPath=cutAt({left:this.x-(this.flip?
p.w-p.feet.x:p.feet.x)*k,wide:p.w*k,side:this.side,edge:this.side>0?s.x1:s.x0,flip:this.flip,low:low&&Math.max(0,(p.h-p.feet.y)*k+low)})}},Crew=class{constructor(world){this.world=
world,this.jobs=new Map}sync(ids){let w=this.world,pet=w.pets[0];for(let[id,l]of this.jobs)(!pet||!ids.includes(id)||l.pet!==pet)&&(this.jobs.delete(id),this.home(l));if(pet){for(let id of ids)
if(!this.jobs.has(id)){let slots=[...this.jobs.values()].map(l2=>l2.slot),slot=0;for(;slots.includes(slot);)slot++;let l=new Little(w,pet,{look:w.nextLook()});l.slot=slot,l.x=this.
spot(l),this.jobs.set(id,l),l.rise()}this.jobs.size&&w.most(pet,"crew",this.jobs.size)}}async home(l){l.busy=!0,await l.play("done"),await new Promise(ok=>setTimeout(ok,(l.slot||0)*
160)),await l.leave()}friend(pet,x){let l=new Little(this.world,pet,{look:this.world.nextLook(),x,below:!0});return l.slot=this.jobs.size,l.friend=now()+6e4,l.rise(),this.jobs.set(
"friend"+l.friend,l),l}spot(l){let p=l.pet,s=p.ground,gap=l.pack.gap*l.cell,side=l.slot%2?-1:1,n=l.slot>>1,a2=s.x0+gap/2,b=s.x1-gap/2,x=p.x+side*(p.half+gap*(n+.7)),other=p.x-side*
(p.half+gap*(n+1.2));return Math.max(a2,Math.min(b,x<a2||x>b?other:x))}step(t){for(let[id,l]of this.jobs){if(l.friend&&t>l.friend){this.jobs.delete(id),this.home(l);continue}if(l.busy||
l.moves.length)continue;if(l.surface!==l.pet.key&&l.pet.on&&!l.pet.roof){l.busy=!0,l.duck().then(()=>(l.surface=l.pet.key,l.x=this.spot(l),l.rise())).then(()=>{l.busy=!1});continue}
let x=this.spot(l);if(Math.abs(x-l.x)>(l.friend?24:10)){l.walk(x);continue}l.dir=l.pet.x>l.x?1:-1;let want=l.friend?"resting":"working";l.state!==want&&l.state!=="happy"&&l.set(want)}}};var rnd=(a2,b)=>a2+Math.random()*(b-a2),has2=(p,state)=>!!p.pack.states[state],quick=p=>p.pack.moves.chase||p.pack.moves.flee||p.pack.moves.run||p.pack.moves.walk,away=p=>p.pack.moves.
flee||p.pack.moves.run||p.pack.moves.walk,secs=(p,id)=>p.pack.total(id)/p.pack.fps(id),beside=(p,q,k=.95)=>(p.half+q.half)*k,face=(p,q)=>{p.dir=q.x<p.x?-1:1},until=(p,ok,most=8e3)=>{
let t0=now();return p.every(()=>ok()||now()-t0>most)},shout=p=>p.act(has2(p,"shout")?"shout":"hello",{rate:1.3}),after=(p,q,m,stop=()=>!1,k=.95)=>(p.loop(m.id,{rate:m.rate}),p.each(
n=>{let d=q.x-p.x,gap=beside(p,q,k);return stop()||Math.abs(d)<=gap+1?!0:(p.dir=Math.sign(d),p.x=clamp(p.x+p.dir*Math.min(Math.abs(d)-gap,m.speed*p.cell*Math.min(n,4)),...p.range()),
p.x===p.range()[p.dir>0?1:0])})),flung=async(p,dir,force=1)=>{await p.fall(dir*240*force,-520*force)},aside=(s,a2,b)=>{let[x0,x1]=[s.ground.x0,s.ground.x1],ends={"-1":a2,1:b},left=a2-
x0>60*s.u,right=x1-b>60*s.u;for(let g of s.invite(!1).sort((p,q)=>Math.abs(p.pet.x-(a2+b)/2)-Math.abs(q.pet.x-(a2+b)/2))){let p=g.pet,near2=p.x<(a2+b)/2?-1:1,d=near2<0?left?-1:right?
1:-1:right?1:left?-1:1,to=clamp(ends[d]+d*p.half,...p.range());ends[d]=to+d*p.half*1.05,g.do(async x=>{await x.walk(to,"run"),x.dir=-d,x.loop(x.idle())})}},TAKES={unmoved:async(s,p,g)=>{
let q=g.pet;g.do(async x=>{face(x,p),x.loop(x.pick("unmoved")),await x.wait(2e4)},100),await s._(after(p,q,quick(p))),await s._(shout(p)),await s.wait(700),await s._(p.walk(p.x+(Math.
sign(p.x-q.x)||1)*26*s.u)),face(p,q),await s._(p.act(has2(p,"snubbed")?"snubbed":"failed"))},hide:async(s,p,g)=>{let q=g.pet,d=Math.sign(q.x-p.x)||1,id=q.pick("hide"),there=!1,gone=g.
do(async x=>{there=!0,await x.play(id),await x.act("tickle")},14e3);await until(p,()=>there,1500),await s.wait(500);let m=quick(p),[a2,b]=p.range(),far=d>0?b:a2;await s._(p.stride(
clamp(q.x+d*beside(p,q,1.6),Math.min(a2,far),Math.max(b,far)),m)),p.loop(p.pick("thinking")),await s.wait(1100),p.dir=-d,await s.wait(900),await s._(gone),await s._(p.act("scared",
{rate:1.4}))},stomp:async(s,p,g)=>{let q=g.pet;await flight(s,p,g,1);let id=q.pick("stomp"),hit=!1;g.do(async x=>{face(x,p),x.loop(id),await x.wait(secs(x,id)*400),hit=!0,x.world.quake(
x,Math.max(.5,x.pack.heavy||0)),await x.wait(secs(x,id)*600),await x.act("tickle")},100),p.loop(p.pick("scared")),await s._(until(p,()=>hit,2500)),await s._(flung(p,Math.sign(p.x-q.
x)||1)),await s._(p.act("failed"))},run:async(s,p,g)=>{await flight(s,p,g,2+Math.round(Math.random())),g.here&&(face(p,g.pet),g.do(x=>x.act("scared",{rate:1.3})),await s._(p.act("k\
ick",{rate:1.4})),await s._(p.act("done")))}};async function flight(s,p,g,legs){let q=g.pet,u=s.u,run=!0,d=Math.sign(q.x-p.x)||1;g.do(async x=>{let[a2,b]=x.range();(d>0?b-x.x<60*u:
x.x-a2<60*u)&&(d=-d,x.loop(x.pick("scared")),await x.wait(350),await x.jump(x.ground,x.x+d*beside(x,p,2.4),{high:p.high+14*u}));for(let i=0;i<legs;i++){let[c,e2]=x.range(),to=(d>0?
e2:c)-d*rnd(0,40)*u;if(await x.stride(clamp(to,c,e2),away(x)),i===legs-1)break;face(x,p),x.loop(x.pick("scared")),await until(x,()=>Math.abs(p.x-x.x)<beside(x,p,1.5),2500),d=-d,await x.
jump(x.ground,x.x+d*beside(x,p,2.6),{high:p.high+14*u})}face(x,p),x.loop(x.pick("scared"))},16e3).then(()=>run=!1);let m=quick(p);for(;run&&g.here&&(await s._(after(p,q,m,()=>!run||
q.air,1.15)),!!run);)p.loop(p.idle()),await s._(until(p,()=>!run||!q.air&&Math.abs(q.x-p.x)>beside(p,q,1.3),1500));g.here&&await s._(after(p,q,m))}var take=q=>{let l=["unmoved","hi\
de","stomp"].filter(k=>has2(q,k));return l.length&&(l[0]==="unmoved"||Math.random()<.6)?one(l):"run"},PRANKS={chase:{lead:p=>!!p.pack.pranks?.chase,play:async(s,q)=>{let p=s.pet,[g]=s.
invite(!0,q);g&&(q.key!==p.key&&await s._(g.do(x=>x.jump(p.ground,x.x))),face(p,q),g.do(async x=>{x.loop(x.idle()),await x.wait(700),face(x,p)}),await s._(shout(p)),await s._(TAKES[take(
q)](s,p,g)),s.world.count(p,"chased"))}},wake:{lead:p=>!!p.pack.pranks?.wake,sleepers:!0,play:async(s,q)=>{let p=s.pet;if(!q.asleep){if(await s._(until(p,()=>!q.air,3e3)),q.key!==p.
key){let here=!1;if(q.go(async()=>{await q.jump(p.ground,q.x),here=!0},"group"),await s._(until(p,()=>here,4e3)),!here)return}q.sleep(),await s.wait(2200)}let d=Math.sign(p.x-q.x)||
1,[a2,b]=p.range(),side=q.x+d*beside(p,q)>b?-1:q.x+d*beside(p,q)<a2?1:d,there=q.x+side*beside(p,q,1.05),far=q.x+side*(q.half+p.half*2+50*s.u);if(aside(s,Math.min(q.x-side*q.half,far),
Math.max(q.x-side*q.half,far)),await s._(p.walk(there+side*45*s.u)),await s._(p.walk(there,"sneak")),face(p,q),p.loop(p.idle()),await s.wait(900),!q.asleep)return;let id=p.pick(has2(
p,"shout")?"shout":"hello"),call=s.play(id);await s.wait(secs(p,id)*350);let[g]=q.asleep?s.invite(!0,q):[];if(!g)return;let own2=take(q),up=g.do(async x=>{if(own2==="unmoved")return face(
x,p),x.act("unmoved");if(await x.fall(-side*40,-560),await x.act("waking",{rate:1.3}),face(x,p),own2!=="stomp")return x.act("scared",{rate:1.3})},12e3);await s._(call),own2!=="unmo\
ved"&&p.loop(p.pick("tickle")),await s._(up),own2==="unmoved"?await s._(p.act(has2(p,"snubbed")?"snubbed":"failed")):own2==="stomp"?await s._(TAKES.stomp(s,p,g)):await s._(p.stride(
p.x+side*60*s.u,away(p))),s.world.count(p,"honked")}},fish:{lead:p=>!!p.pack.pranks?.fish,with:p=>!!p.pack.fishes,play:async(s,q)=>{let p=s.pet,u=s.u,F=q.pack.fishes,[g]=s.invite(!0,
q),[a2,b]=q.range();if(!g)return;let turns=q.pack.turn!=="dir",dir=turns&&q.x>(a2+b)/2?-1:1,side=Math.sign(F.at)*(turns?dir:1),reach2=Math.abs(F.at)*u,room=reach2+p.half*2+70*u,x0=clamp(
side>0?Math.min(q.x,b-room):Math.max(q.x,a2+room),a2,b);aside(s,Math.min(x0-side*q.half,x0+side*room),Math.max(x0-side*q.half,x0+side*room));let caught=!1,gone=!1,fishing=g.do(async x=>{
x.key!==p.key&&await x.jump(p.ground,x0),await x.walk(x0),x.dir=dir;for(let id of F.first)await x.play(id,{on:!!x.pack.chains?.[id]});caught=!0,x.loop(x.pick("catch")),await until(
x,()=>gone,9e3),gone?await x.act("robbed"):await x.act("done")},3e4),lurk=clamp(x0+side*(reach2+66*u),...p.range());await s._(p.walk(lurk)),p.dir=side,p.loop(p.idle());let t0=now();
for(;!caught&&g.here&&now()-t0<24e3&&(await s.wait(1300),!caught);)p.dir=Math.random()<.5?side:-side;if(!caught)return;await s.wait(500);let spot=x0+side*(reach2+p.reach*.8);p.dir=
-side;let creep=p.pack.moves.sneak||p.pack.moves.walk;await s._(p.stride(spot+side*14*u,creep)),await s._(p.stride(spot,quick(p))),p.dir=-side;let own2=has2(p,"snatch"),item=own2?F.
item:"fish",grab=own2?p.pick("snatch"):p.pick("take"),got=s.play(grab,{item});await s.wait(secs(p,grab)*1e3*(p.pack.grabs??.45)),gone=!0,await s._(got),p.item=item,await s._(p.stride(
p.room(clamp(p.x+side*80*u,...p.range())),{...p.pack.moves.carry,rate:2})),p.item=null,p.dir=-side,await s._(own2?p.act("gobble",{item}):p.act("full")),s.world.count(p,"fishes"),F.
item!=="fish"?(g.do(x=>(face(x,p),x.act("tickle"))),await s._(p.act(own2?"burn":"failed"))):await s._(p.act("done")),await s._(fishing)}},ice:{lead:p=>!!slider(p),several:!0,play:async(s,l)=>{
let p=s.pet,m=slider(p),[a2,b]=p.range(),left=p.x-a2<b-p.x,from=left?a2:b,wide=Math.min(b-a2,320*s.u),d=left?1:-1,to=from+d*wide,all=l.map(g=>g.pet),waits=row(all,from,d,wide*.6),ends=row(
[p,...all],to,-d,wide*.85);for(let g of l)g.pet.clumsy=!1;l.forEach(g=>g.do(async x=>{x.key!==p.key&&await x.jump(p.ground,from),await x.walk(clamp(waits.get(x),...x.range()),"run"),
x.dir=d,x.loop(x.idle())})),await s._(p.walk(from,"run")),await s.wait(500),await s._(p.stride(to,m)),face(p,l[0].pet),p.loop(p.pick("party"));let falls=Math.floor(Math.random()*l.
length);await s.all(l.map(async(g,i)=>{await s.wait(300+i*900),g.pet.clumsy=i===falls||Math.random()<.5,await g.do(async x=>{await x.stride(clamp(ends.get(x),...x.range()),x.pack.moves.
run||x.pack.moves.walk),x.clumsy=!1,face(x,p),x.loop(x.idle())},14e3)})),await s._(p.act("tickle"))}},lullaby:{lead:p=>!!p.pack.pranks?.lullaby,several:!0,play:async(s,l)=>{let p=s.
pet;await s.gather(l),p.loop("song");let all=l.map((g,i)=>g.do(async x=>{face(x,p),x.loop(x.idle()),await x.wait(rnd(1800,2600)+i*1100),x.loop(x.pick("asleep"))}));await s.all(all),
await s.wait(2600),await s._(p.act("done")),p.loop(p.idle()),await s.wait(1300);let id=p.pick(has2(p,"shout")?"shout":"hello"),call=s.play(id);await s.wait(secs(p,id)*400),await s.
all(l.map(g=>g.do(async x=>{await x.fall(0,-rnd(380,520)),await x.act("waking",{rate:1.3}),await x.act("party",{rate:1.1})}))),await s._(call),s.world.count(p,"sung")}},tower:{lead:p=>!!p.
pack.pranks?.tower,several:!0,play:async(s,l)=>{let guest=p=>l.find(g=>g.pet===p),size2=p=>(p.pack.heavy||0)*1e4+p.pack.body.w*p.pack.body.h,all=[s.pet,...l.map(g=>g.pet)].sort((a3,b2)=>size2(
b2)-size2(a3)),tell=(p,fn,most)=>p===s.pet?s._(fn(p)):guest(p).do(fn,most),[base]=all,[a2,b]=s.pet.range(),room=Math.min(150*s.u,(b-a2)/2);await s.walk(clamp(s.pet.x,a2+room,b-room),
"run"),await s.gather(l),base!==s.pet&&await s._(tell(base,x=>x.walk(clamp(x.x,a2+room,b-room)))),face(base,all[1]);let mid=base.x,tops=[0];for(let p of all)tops.push(tops.at(-1)+(p.
pack.body.h-(p.pack.body.over||0))*p.cell*.86);let floor=base.y,sway=0,t0=now(),down=!1,lean=i=>Math.sin((now()-t0)/230)*sway*i*i*2.2*s.u,holding=[];for(let i=1;i<all.length;i++){let p=all[i];
if(floor-tops[i+1]<10||p!==s.pet&&!guest(p).here)break;let on=!1,stays=async x=>{let xa=x.x,ya=x.y;face(x,base),x.air=!0,x.on="",x.loop(x.pick("leap")),await x.over(620,t2=>{x.x=lerp(
xa,mid+lean(i),t2),x.y=lerp(ya,floor-tops[i],t2)-40*s.u*hill(t2)}),x.dir=base.dir,x.loop(i===all.length-1?x.pick("party"):x.idle()),on=!0,await x.every(()=>(x.x=mid+lean(i),down)),
await x.wait((all.length-i)*40);let d=(i%2?1:-1)*base.dir;await x.fall(d*(90+70*i),-160-60*i)};holding.push(tell(p,stays,2e4));let t=now();for(;!on&&now()-t<1500;)await s.wait(60);
await s.wait(260)}let top=all[holding.length];s.burst(mid,floor-tops[holding.length+1],["#ffd45e","#ff5f6d","#6cc4ec"],18,70,s.u*2),has2(top,"shout")&&top.loop(top.pick("shout")),await s.
wait(1500),base!==s.pet?guest(base).do(async x=>x.loop(x.pick("scared"))):base.loop(base.pick("scared")),t0=now(),s.carry(1700,t=>sway=ease(t)),await s.wait(1750),down=!0,await s.all(
holding);for(let p of all)s.world.count(p,"tower");await s.wait(400),await s.all(all.map(p=>tell(p,async x=>{x!==base&&await x.walk(x.room()),await x.act("tickle",{rate:1.2})},9e3)))}},
campfire:{lead:p=>!!p.pack.pranks?.campfire,several:!0,play:async(s,l)=>{let p=s.pet,{x1}=s.ground;await s.walk(Math.min(p.x,x1-p.half-56*s.u),"run"),await s.gather(l,52*s.u),p.dir=
1,s.shade(.4);let dim=s.glow(p.x+13*s.u,s.ground.y,.8);l.forEach((g,i)=>g.do(async x=>{face(x,p),x.loop(x.pick("quiet")),await x.wait(5200+i*1500),x.loop(x.pick("asleep"))})),s.little(
{x:s.inside(p.x+42*s.u)}).rise(),await s.play("marshmallow"),p.loop("campfire"),await s.wait(6500),s.shade(0),dim(),await s.wait(900),await s.all(l.map(g=>g.do(x=>x.act("waking",{rate:1.2}))));
for(let x of[p,...l.map(g=>g.pet)])s.world.count(x,"campfire")}}};function slider(p){return Object.values(p.pack.moves).find(m=>m.ice)}var MELTS=14e3,Ice=class{constructor(world){this.
world=world,this.list=new Set}lay(p){if(this.world.still||p.roof||!p.on)return;let s=p.ground,i=[...this.list].find(q=>q.by===p&&q.key===s.key&&!q.shut),x=p.x-s.x0;i||(i={by:p,key:s.
key,a:x,b:x,seen:new Map,el:el("div","pxm-extra pxm-ice",this.world.layer)},this.list.add(i)),i.a=clamp(Math.min(i.a,x-p.half*.7),0,s.x1-s.x0),i.b=clamp(Math.max(i.b,x+p.half*.7),0,
s.x1-s.x0),i.t=now()}under(p){if(p.roof||p.item||!p.on||p.side||p.asleep)return!1;for(let i of this.list){let x=p.x-p.ground.x0;if(i.by===p||i.key!==p.key||p.clumsy===!1||x<i.a+6||
x>i.b-6)continue;i.seen.has(p)||i.seen.set(p,p.clumsy||Math.random()<.45?x+p.dir*rnd(8,Math.min(140*this.world.unit,(i.b-i.a)*.5)):null);let at=i.seen.get(p);if(!(at===null||(at-x)*
p.dir>0))return i.seen.set(p,null),!0}return!1}async slip(p){let own2=has2(p,"slip"),x0=p.x,far=40*this.world.unit*p.dir;p.over(1e3,t=>{p.x=clamp(x0+far*ease(t),...p.range())}),await p.
act(own2?"slip":has2(p,"faint")?"faint":"failed",{rate:1.1}),!own2&&has2(p,"faint")&&await p.act("revive",{rate:1.3}),this.world.count(p,"slipped")}step(t){let u=this.world.unit;for(let i of this.
list){let s=this.world.surface(i.key),age=t-i.t;if(age>400&&(i.shut=!0),!s||age>MELTS){i.el.remove(),this.list.delete(i);continue}let st=i.el.style;st.width=Math.max(0,i.b-i.a)+"px",
st.height=2*u+"px",st.transform=`translate(${Math.round(s.x0+i.a)}px,${Math.round(s.y-u)}px)`,st.opacity=String(clamp((MELTS-age)/3e3,0,1))}}};var GRAVITY=2600,Things=class{constructor(world){this.world=world,this.set=new Set,this.meal=null,this.coins=new Set}get size(){return this.set.size}room(x,s){let edge2=14*this.world.
unit;return clamp(x,s.x0+edge2,Math.max(s.x0+edge2,s.x1-edge2))}drop(pet,thing,{x=pet.x+pet.dir*pet.lays,falls=!1,meal=!1,on=pet.key,alt=falls&&!this.world.still?130:0}={}){let w=this.
world,pic2=pet.pack.thing(thing.id);meal||this.trim(Math.max(1,w.settings.things)-1);let b=el(meal?"div":"button","pxm-thing",w.layer),c=el("canvas","pxm-art",b),t={el:b,c,pet,thing,
x,surface:on,live:!0,born:now(),alt,v:0,w:pic2.w,h:pic2.h};return!meal&&pet.flip&&(c.style.transform="scaleX(-1)"),paint(c,pic2.w,pic2.h,pic2.px),meal?(this.lift(this.meal),this.meal=
t):(b.title=b.ariaLabel=thing.name,b.onclick=()=>{w.touched=now(),this.press(t)},b.oncontextmenu=e2=>{e2.preventDefault(),this.lift(t,!0)},this.set.add(t)),this.place(t),t}coin(pet,x,{
on=pet.key,alt=0}={}){let w=this.world,b=el("button","pxm-thing pxm-coin",w.layer),t={el:b,c:el("canvas","pxm-art",b),pet,x,surface:on,live:!0,born:now(),alt,v:0,w:COIN.w,h:COIN.h+
1};return paint(t.c,COIN.w,COIN.h,COIN.px),b.title=b.ariaLabel=w.t("coin"),b.onclick=()=>{w.touched=now(),this.pick(t)},this.coins.add(t),this.place(t),t}pick(t){t.live&&(t.live=!1,
this.coins.delete(t),t.el.classList.add("pxm-picked"),setTimeout(()=>t.el.remove(),700))}press(t){let w=this.world,near2=w.pets.filter(p=>p!==t.pet&&p.key===t.surface&&!p.held&&!p.
air&&!p.silent&&p.busy!=="secret"),busy=t.pet.silent||t.pet.held||t.pet.key!==t.surface;if(t.by){let thief=t.by;w.together.put(t),thief.go(()=>thief.act("scared"))}else(near2.length&&
Math.random()<(busy?.85:.35)?one(near2):t.pet).use(t)}kick(t,vx,up){t.alt=Math.max(1,t.alt),t.v=-up,t.vx=vx}lift(t,fade){t?.live&&(t.live=!1,this.set.delete(t),this.coins.delete(t),
this.meal===t&&(this.meal=null),fade&&!this.world.still?(t.el.classList.add("pxm-fade"),setTimeout(()=>t.el.remove(),300)):t.el.remove())}trim(n){for(let t of[...this.set].slice(0,
Math.max(0,this.set.size-n)))this.lift(t,!0)}old(ms){for(let t of[...this.set])now()-t.born>ms&&this.lift(t,!0)}place(t){let w=this.world,s=w.surface(t.surface),k=w.unit;if(t.by){let p=t.
by;t.el.style.visibility=p.silent?"hidden":"",t.c.style.width=t.w*k+"px",t.el.style.transform=`translate(${crisp(p.x+p.dir*p.reach*.75-t.w*k/2)}px,${crisp(p.y-p.pack.body.h*p.cell*
.38-t.h*k/2)}px)`;return}if(s&&(w.settings.places.includes(s.place)||s.place!==t.place))t.lost=0,t.on=s,t.place=w.settings.places.includes(s.place)?s.place:"";else if(t.lost||=w.last,
w.last-t.lost>300&&(s||!t.on?.el?.getClientRects().length))return this.loose(t);t.el.style.visibility=s?"":"hidden",s&&(t.x=this.room(t.x,s),t.c.style.width=t.w*k+"px",t.el.style.transform=
`translate(${crisp(t.x-t.w*k/2)}px,${crisp(s.y-(t.h-1)*k-t.alt)}px)`)}loose(t){let w=this.world,was=t.on,open=w.surfaces().filter(s=>!s.hang&&s.key!==t.surface&&w.settings.places.includes(
s.place)),twin=was&&open.filter(s=>s.place===was.place),same2=twin?.length===1&&!twin[0].high&&twin[0],to=same2||was&&open.filter(s=>s.y>=was.y-2&&t.x>s.x0&&t.x<s.x1).sort((a2,b)=>a2.
y-b.y)[0];if(!to)return this.lift(t,!0);same2?t.x=along(t.x,was,to,t.w*w.unit/2):w.still||(t.alt+=to.y-was.y,t.v=0),t.surface=to.key,t.lost=0,this.place(t)}step(dt){for(let t of this.
coins)now()-t.born>9e3&&this.pick(t);for(let t of[...this.set,...this.coins,...this.meal?[this.meal]:[]]){if(t.by&&(t.by.dead||t.by.run!==t.held)&&(t.held===void 0&&!t.by.dead?t.held=
t.by.run:this.world.together.put(t)),t.by||(t.held=void 0),t.vx){let s=this.world.surface(t.surface);t.x+=t.vx*dt,s&&this.room(t.x,s)!==t.x&&(t.vx*=-.5),t.alt||(t.vx=0)}if(t.alt>0&&
(t.v+=GRAVITY*dt,t.alt-=t.v*dt,t.alt<=0)){let hard=t.v>300;t.alt=hard?1:0,t.v=hard?-t.v*.3:0}this.place(t)}}clear(){this.trim(0),this.lift(this.meal);for(let t of[...this.coins])this.
lift(t)}},N3=9,BALL=Array.from({length:N3*N3},(_,i)=>{let x=i%N3,y=Math.floor(i/N3),d=Math.hypot(x-4,y-4);return d>4.4?null:d>3.5?"#1d1420":x<3&&y<4?"#ffffff":(x+y)%6<3?"#ff5f6d":"\
#ffe08a"});var Ball=class{constructor(world,pet){let s=pet.shelf(),[a2,b]=pet.range(s);Object.assign(this,{world,x:clamp(pet.x+(pet.x>(a2+b)/2?-1:1)*90,a2,b),y:s.y-160,vx:(Math.random()-.5)*200,
vy:0,surface:s.key,until:now()+9e4,kicked:0,turn:0}),this.el=el("button","pxm-ball",world.layer),this.el.ariaLabel=world.t("ball"),this.c=el("canvas","pxm-art",this.el),paint(this.
c,N3,N3,BALL),this.grab()}get r(){return N3/2*this.world.unit}grab(){let b=this.el,L=this.world.layer,path=null;b.onpointerdown=e2=>{b.setPointerCapture(e2.pointerId),path=[[e2.clientX,
e2.clientY,now()]],this.held=!0},b.onpointermove=e2=>{if(!path)return;let q=L.getBoundingClientRect(),t=now();this.x=e2.clientX-q.left,this.y=e2.clientY-q.top+this.r,path=[...path.
filter(p=>t-p[2]<90),[e2.clientX,e2.clientY,t]]},b.onpointerup=b.onpointercancel=()=>{if(!path)return;let[a2,z]=[path[0],path[path.length-1]],k=Math.max(.016,(z[2]-a2[2])/1e3);this.
held=!1,this.vx=clamp((z[0]-a2[0])/k,-1300,1300)||(Math.random()-.5)*500,this.vy=clamp((z[1]-a2[1])/k,-1300,900)||-420,this.until=now()+9e4,path=null}}step(dt,t){let w=this.world,s=w.
surface(this.surface)||w.surface("floor"),r2=this.r;if(!this.held){if(this.vy+=1500*dt,this.x+=this.vx*dt,this.y+=this.vy*dt,this.turn+=this.vx*dt/r2,this.y>s.y&&(this.y=s.y,this.vy=
Math.abs(this.vy)>90?-this.vy*.62:0,this.vx*=.86),(this.x<s.x0+r2||this.x>s.x1-r2)&&(this.x=clamp(this.x,s.x0+r2,Math.max(s.x0+r2,s.x1-r2)),this.vx*=-.7),t>this.until){w.ball();return}
this.chase(s,t)}this.c.style.width=N3*w.unit+"px",this.el.style.transform=`translate(${crisp(this.x-r2)}px,${crisp(this.y-r2*2)}px)`,this.c.style.transform=`rotate(${Math.round(this.
turn*4)/4}rad)`}chase(s,t){let w=this.world,free=w.pets.filter(p=>p.key===this.surface&&!p.held&&!p.air&&(!p.busy||p.busy==="play")&&(!p.status||p.status==="idle")),pet=free.sort((a2,b)=>Math.
abs(a2.x-this.x)-Math.abs(b.x-this.x))[0];if(!pet)return;let far=Math.abs(pet.x-this.x),reach2=pet.half+this.r;if(far>reach2){pet.busy||pet.go(()=>pet.walk(this.x,"run"),"play");return}
if(this.y<s.y-26*w.unit||t-this.kicked<700)return;let other=free.find(p=>p!==pet),dir=other?Math.sign(other.x-pet.x)||1:pet.x>(s.x0+s.x1)/2?-1:1;this.kicked=t,this.vx=dir*(180+Math.
random()*260),this.vy=-480-Math.random()*160,pet.dir=dir,w.count(pet,"play"),w.earn(pet,"play"),pet.go(()=>pet.act("kick",{rate:1.6}),"play")}remove(){this.el.remove()}};var rnd2=(a2,b)=>a2+Math.random()*(b-a2),has3=(p,state)=>!!p.pack.states[state],anybody=()=>!0,heavy=p=>p.pack.heavy||0,tough=p=>heavy(p)>=1,size=p=>heavy(p)*1e4+p.pack.body.w*p.pack.
body.h,back=p=>(p.pack.body.h-(p.pack.body.over||0))*p.cell*.86,runs=p=>p.pack.moves.flee||p.pack.moves.run||p.pack.moves.walk,face2=(p,x)=>{p.dir=x<p.x?-1:1},mix=l=>l.map(x=>[Math.
random(),x]).sort((a2,b)=>a2[0]-b[0]).map(x=>x[1]),until2=(p,ok,most=8e3)=>{let t0=now();return p.every(()=>ok()||now()-t0>most)},teller=(s,l)=>{let line2=Promise.resolve();return(p,fn,most)=>p===
s.pet?line2=line2.then(()=>s._(fn(p))):l.find(g=>g.pet===p)?.do(fn,most)??Promise.resolve()},everyone=(s,l)=>[s.pet,...l.map(g=>g.pet)],come=async(x,s,to,kind="run")=>{x.key!==s.pet.
key?await x.jump(s.ground,to):await x.walk(to,kind)},hop=async(x,to,y,high,ms=620)=>{let x0=x.x,y0=x.y;face2(x,to),x.air=!0,x.on="",x.loop(x.pick("leap")),await x.over(ms,t=>{x.x=lerp(
x0,to,t),x.y=lerp(y0,typeof y=="function"?y():y,t)-high*hill(t)})},pic=(w,h,fn)=>({w,h,px:Array.from({length:w*h},(_,i)=>fn(i%w,Math.floor(i/w))||null)}),sketch=(key,...rows)=>{let w=Math.
max(...rows.map(r2=>r2.length));return pic(w,rows.length,(x,y)=>key[rows[y][x]])},INK2="#2a1a22",WOOD=["#c08a4e","#a06a3a","#8a562f","#6e4226"],TUB=17,tub=w=>pic(w,TUB,(x,y)=>{let e2=Math.
min(x,w-1-x);return e2<Math.floor(y/6)?null:e2===Math.floor(y/6)||y===TUB-1||y===0&&e2>0?INK2:y<3?y===1?WOOD[0]:WOOD[1]:y===6||y===12?"#d9a441":x%9===4||y>12?WOOD[3]:WOOD[x%9<4?1:2]}),
BUSH=pic(46,25,(x,y)=>{let blobs=[[10,16,10],[23,12,12],[36,16,10]],near2=9;for(let[a2,b,r2]of blobs)near2=Math.min(near2,Math.hypot(x-a2,(y-b)*1.05)-r2);return y>14&&(near2=Math.min(
near2,x<1||x>44?9:-1)),near2>0?null:near2>-1.2||y===24?"#173a24":(x*7+y*13)%53===0?"#ff6b6b":y<8||(x+y*3)%11<2?"#7fd46a":(x*5+y*7)%13<3?"#2f7a3c":"#49a653"}),CRATE=pic(42,25,(x,y)=>{
let e2=Math.min(x,41-x,y,24-y);return e2?e2<4?e2===1?WOOD[0]:WOOD[1]:e2===4?WOOD[3]:Math.abs((y-4)*2-(x-4))<4?WOOD[0]:y%6===2?WOOD[3]:WOOD[2]:INK2}),SNOWY=pic(44,23,(x,y)=>{let top=3+
5*Math.abs(Math.sin(x/7.2))*(x/44)+Math.max(0,7-x)*1.6+Math.max(0,x-36)*1.6;return y<top?null:y<top+1?"#7d9cc4":y<top+4?"#ffffff":(x+y)%9===0?"#c9dcf0":y>18?"#b9cfe8":"#e8f1fb"}),BUCKET=sketch(
{k:INK2,a:"#c3ccd8",b:"#8b97a8",c:"#667184",w:"#6cc4ec",l:"#c8ecff"},"..kkkkkkkkk..",".k.........k.","k...........k","kkkkkkkkkkkkk","kwlwwwwwlwwwk","kaabbbbbbbcck","kaabbbbbbbcck",
".kabbbbbbcck.",".kaabbbbbcck.","..kabbbbcck..","..kkkkkkkkk.."),CAMERA=sketch({k:INK2,a:"#4a4560",b:"#6b6588",l:"#9fdcff",w:"#ffffff",r:"#ff5f6d",o:WOOD[1]},"....kkkkk......","..k\
kkaaakkkkkk.",".kaabbbbbbbbark",".kabbkkkkbbbbak",".kabkllwkkbbbak",".kabklllkkbbbak",".kabbkkkkbbbbak",".kaaaaaaaaaaaak","..kkkkkkkkkkkk.","......kok......","......kok......","...\
..kookk.....",".....kokok.....","....kok.kok....","....kok.kok....","...kok...kok...","...kok...kok...","..kok.....kok..","..kok.....kok..",".kok.......kok.",".kkk.......kkk."),GOAL=pic(
26,48,(x,y)=>y<3||x<3?y===0||x===0||y===2&&x>2||x===2&&y>2?"#8e93b5":"#ffffff":x>24-(47-y)*.12?x<26-(47-y)*.12?"#c9cde4":null:(x+y)%5===0||(x-y+60)%5===0?"#c9cde488":null),put=async(s,l,up=!0)=>{
if(await s.carry(380,t=>{let k=up?1-ease(t):ease(t);for(let p of l)p.at(p.x,p.y,k*p.h)}),!up)for(let p of l)p.away(0)},stand=(s,picture2,x,cls)=>{let p=s.prop(picture2,x,s.ground.y,
cls);return Object.assign(p,{x,y:s.ground.y}),p.at(x,p.y,p.h),p},held=(s,picture2,first,lift=.38)=>{let p=s.prop(picture2,-999,-999,"pxm-front"),it={by:first,away:()=>(it.by=null,p.
away(0)),el:p.el,at:p.at,h:p.h,tilt:0};return s.tick(()=>{let q=it.by;if(!q)return!1;let{x0,x1}=s.ground,w=picture2.w*s.u,a2=q.x+(it.dx?it.dx(q):q.dir*q.reach*.75)-w/2,b=q.y-(it.dy?
it.dy(q):q.pack.body.h*q.cell*lift+p.h/2);return p.el.style.visibility=q.gone?"hidden":"",p.el.style.transformOrigin="50% 100%",p.el.style.transform=`translate(${crisp(a2)}px,${crisp(
b)}px) rotate(${it.tilt}rad) scaleX(${it.flip?-1:1})`,p.el.style.clipPath=`inset(-40px ${Math.max(0,a2+w-x1)}px -40px ${Math.max(0,x0-a2)}px)`,!0}),it},toss=(s,it,from,to,ms=520,high=60)=>(it.
by=null,s.carry(ms,t=>{it.at(lerp(from[0],to[0],t),lerp(from[1],to[1],t)-high*s.u*hill(t))})),splash=(s,x,y,n=14,far=40)=>s.burst(x,y,["#6cc4ec","#c8ecff","#4a8fe0"],n,far*s.u,2*s.
u),steam=(s,x,y)=>s.bit(x,y,{color:one(["#ffffffcc","#dfe6f0cc"]),size:rnd2(3,6)*s.u,ms:rnd2(900,1500),to:[[rnd2(-6,6)*s.u,-18*s.u,.8],[rnd2(-12,12)*s.u,-38*s.u,0]]}),NOTES=["#ffd4\
5e","#6cc4ec","#ff7f8f","#8fe07a","#c39bff"],note=(s,p)=>s.bit(p.x+rnd2(-.6,.6)*p.half,p.y-p.high-4*s.u,{text:one(["♪","♫"]),color:one(NOTES),size:12+4*s.u,ms:1300,to:[[rnd2(-8,
8)*s.u,-14*s.u,1],[rnd2(-18,18)*s.u,-34*s.u,0]]}),headOf=p=>pieces(p.wears).find(x=>p.pack.slots?.head?.includes(x))||(p.pack.bald?p.pack.wear[0].id:null),single=p=>!p.pack.slots?.
full?.includes(p.wears)||p.wears===p.pack.wear[0].id,without=(p,wears)=>p.pack.bald?putOn(p.pack,wears,p.pack.bald):putOn(p.pack,wears,headOf({pack:p.pack,wears})),biggest=(W,on)=>{
let best=[],seen=new Set;return on.forEach((x,i)=>{if(!x||seen.has(i))return;let l=[i];seen.add(i);for(let k of l)for(let d of[-W-1,-W,1-W,-1,1,W-1,W,W+1])on[k+d]&&!seen.has(k+d)&&
(seen.add(k+d),l.push(k+d));l.length>best.length&&(best=l)}),best},hatPic=(p,on,off)=>{let P=p.pack,id=P.states.idle[0],a2=P.draw(id,0,{...P.dress(on,p.colour),shadow:!1}),b=P.draw(
id,0,{...P.dress(off,p.colour),shadow:!1}),hits=biggest(P.W,a2.map((c,i)=>!!c&&c!==b[i])).map(i=>[i%P.W,Math.floor(i/P.W)]);if(!hits.length)return null;let all=new Set(hits.map(([x,
y])=>y*P.W+x)),xs=hits.map(q=>q[0]),ys=hits.map(q=>q[1]),[x0,x1,y0,y1]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],w=x1-x0+1;return{...pic(w,y1-y0+1,(x,y)=>{let i=(y0+
y)*P.W+x0+x;return all.has(i)?a2[i]:null}),dx:x0+w/2-P.feet.x,dy:P.feet.y-y1-1}},facing=p=>p.pack.turn==="flip"?p.dir*p.pack.faces:1,crown=p=>{let id=p.pack.slots?.head?.find(x=>x!==
p.pack.bald&&x!==p.pack.wear[0].id),bare=p.pack.bald||p.pack.wear[0].id,h=id&&hatPic(p,id,bare);return h?{x:h.dx,y:h.dy}:{x:0,y:p.pack.body.h}},PLAYS={fountain:{lead:p=>!!p.pack.pranks?.
fountain,several:!0,mood:2,play:async(s,l)=>{let p=s.pet,u=s.u,big=l.find(g=>tough(g.pet)),riders=[...mix(l.filter(g=>g!==big)).slice(0,big?2:3),...big?[big]:[]],[a2,b]=p.range(),room=Math.
min(110*u,(b-a2)/2);await s.walk(clamp(p.x,a2+room,b-room),"run"),await s.gather(l);let H=Math.round(Math.min(62,(s.ground.y-p.high)/u-44)),W=18,frame=0,water=()=>pic(W,80,(x,y)=>{
let e2=Math.min(x,W-1-x);return y<5?e2>=3-y?y===0||e2===3-y?"#ffffff":(x+frame)%4?"#c8ecff":"#ffffff":null:e2<4?y<9&&e2>y-6?"#8fd4f5":null:e2===4?"#4a8fe0":(y+frame*3+x*2)%9<3?"#c8\
ecff":"#6cc4ec"}),col2=s.prop(water(),p.x,p.y,"pxm-front"),level=0,foot=()=>p.y-back(p)*.92,top=()=>foot()-level*H*u;s.every(90,()=>{frame++,paint(col2.el,W,80,water().px)}),s.tick(
()=>{let low=80*u-level*H*u;return col2.at(p.x,foot(),low),!0}),s.every(160,()=>{if(level<.05)return;let d=one([-1,1]);s.bit(p.x+d*7*u,top()+3*u,{color:one(["#6cc4ec","#c8ecff"]),size:2*
u,ms:620,to:[[d*10*u,-5*u],[d*18*u,(level*H+14)*u,.2]]})});for(let g of riders){if(!g.here)continue;let q=g.pet,cheer=state=>{for(let o of l)o!==g&&o.do(x=>(face2(x,p.x),x.loop(x.pick(
state))))};cheer("quiet"),p.loop(p.pack.anims.shower?"shower":p.pick("party"));let up=!1,off=!1,ride=g.do(async x=>{await hop(x,p.x,()=>top()+u,46*u),up=!0,tough(x)&&splash(s,p.x,foot(),
10),x.loop(x.pick("scared")),await x.every(()=>(x.x=p.x+Math.sin(now()/260)*3*u*level,x.y=top()+u+Math.sin(now()/130)*1.5*u*level,off)),await x.fall(one([-1,1])*rnd2(170,260),-240),
tough(x)||await x.walk(x.room()),face2(x,p.x),await x.act(tough(x)?"failed":"tap",{rate:1.3}),tough(x)&&await x.walk(x.room()),x.loop(x.pick("quiet"))},2e4);await until2(p,()=>up||
!g.here,2500),g.here&&(tough(q)?(await s.carry(900,t=>level=.14*Math.abs(Math.sin(t*9))),p.loop(p.pick("scared")),s.every(110,()=>level&&steam(s,p.x+rnd2(-1,1)*q.half,top())),await s.
carry(1500,t=>level=.1+.05*Math.sin(t*40)),s.burst(p.x,foot(),["#ffffff","#c8ecff","#6cc4ec"],26,90*u,3*u),off=!0,level=0,p.loop(p.pick("tickle"))):(await s.carry(900,t=>level=ease(
t)),q.loop(q.pick("party")),cheer("party"),await s.wait(1900),off=!0,await s.carry(420,t=>level=1-ease(t))),await s._(ride))}level=0,col2.away(0);for(let g of l)g.do(x=>x.act("tick\
le",{rate:1.2}));await s._(p.act("done"));for(let x of everyone(s,l))s.world.count(x,"fountain")}},bath:{lead:p=>!!p.pack.pranks?.bath,several:!0,mood:2,play:async(s,l)=>{let p=s.pet,
u=s.u,tell=teller(s,l),{x0,x1,y}=s.ground,gap=.72,in_=[p],wide=p.half*2,queue=l.map(g=>g.pet).sort((a2,b)=>(a2.pack.hot?1:0)-(b.pack.hot?1:0)||size(b)-size(a2));for(let q of queue)
(wide+q.half*2*gap<x1-x0-30*u||q.pack.hot)&&(in_.push(q),wide+=q.half*2*gap);wide=Math.min(wide,x1-x0-16*u);let mid=clamp(p.x,x0+wide/2+8*u,x1-wide/2-8*u),seats=new Map,at=mid-wide/
2,row2=[...in_].sort((a2,b)=>a2.x-b.x),k=wide/row2.reduce((n,q)=>n+q.half*2,0);for(let q of row2)seats.set(q,at+q.half*k),at+=q.half*2*k;let edge2=q=>q.x<mid?mid-wide/2-q.half*1.1:
mid+wide/2+q.half*1.1;await s.all(row2.map(q=>tell(q,x=>come(x,s,clamp(edge2(x),...x.range())).then(()=>face2(x,mid)))));let box=stand(s,tub(Math.round(wide/u)+8),mid,"pxm-front");
await put(s,[box]);let hot=0,brim=y-TUB*u;s.every(260,()=>steam(s,mid+rnd2(-.45,.45)*wide,brim)),s.every(70,()=>{hot&&s.bit(mid+rnd2(-.47,.47)*wide,brim+u,{color:one(["#ffb35c","#f\
f7a33","#ffffff"]),size:rnd2(2,4)*u,ms:420,to:[[rnd2(-3,3)*u,-rnd2(6,16)*u,0]]})});let enter=async x=>{let to=seats.get(x);await x.jump(s.ground,to,{high:44*u}),splash(s,x.x,brim,12,
26),face2(x,mid),x.loop(x.pick(has3(x,"bathing")?"bathing":"quiet"))},warm=in_.filter(q=>q.pack.hot);for(let q of in_.filter(x=>!x.pack.hot))await tell(q,enter),await s.wait(350);await s.
wait(warm.length?1200:3e3);for(let q of warm){await tell(q,enter),await s.wait(900),hot=1,box.el.animate([0,1,-1,1,0].map(n=>({marginLeft:n*u+"px"})),{duration:160,iterations:16});
for(let x of in_)x!==q&&!has3(x,"unmoved")&&(x===p?p.loop(p.pick("scared")):tell(x,z=>z.loop(z.pick("scared"))));await s.wait(1300);let jump=x=>async z=>{splash(s,z.x,brim,10,34);let d=z.
x<mid?-1:1,to=z.room(clamp(mid+d*(wide/2+rnd2(.9,1.6)*z.half),...z.range()));await z.jump(s.ground,to,{high:90*u}),await z.act("scared",{rate:1.3}),face2(z,mid),z.loop(z.idle())};await s.
all(in_.filter(x=>x!==q&&!has3(x,"unmoved")).map(x=>tell(x,jump(x)))),await tell(q,x=>x.act("done")),hot=0}await s.wait(warm.length?700:1500),await put(s,[box],!1);for(let x of in_)
s.world.count(x,"bath");await s.all(in_.map(x=>tell(x,z=>z.act("tap"),6e3)))}},ride:{lead:p=>!!p.pack.pranks?.ride,with:p=>!tough(p),mood:3,play:async(s,q)=>{let p=s.pet,[g]=s.invite(
!0,q);if(!g)return;let[a2,b]=p.range(),far=p.x-a2>b-p.x?a2:b,near2=far===a2?b:a2;await s.walk(Math.abs(far-p.x)<200*s.u?near2:p.x,"run"),await s._(g.do(x=>come(x,s,clamp(p.x-Math.sign(
far-p.x)*(p.half+x.half),...x.range())))),p.dir=Math.sign(far-p.x)||1,p.loop(p.idle());let up=!1,off=!1,sudden=Math.random()<.5,ride=g.do(async x=>{await hop(x,p.x,p.y-back(p),34*s.
u),x.dir=p.dir,x.loop(x.pick("party")),up=!0,await x.every(()=>(x.x=p.x,x.y=p.y-back(p)+Math.abs(Math.sin(now()/150))*1.5*s.u,off)),await x.fall(p.dir*(sudden?-420:-190),sudden?-420:
-200),face2(x,p.x),await x.act(sudden?"failed":"meet",{rate:1.2}),await x.walk(x.room())},3e4);if(await until2(p,()=>up||!g.here,2500),!g.here)return;await s.wait(500);let m={...p.
pack.moves.walk,rate:1.8};await s._(p.stride(p.x+(far-p.x)*.55,m)),sudden?(off=!0,await s._(p.stride(far,p.pack.moves.run||m)),await s._(p.act("thinking"))):(await s._(p.stride(far,
m)),off=!0),await s._(ride),face2(p,q.x),await s._(p.act("tap")),s.world.count(p,"rides"),s.world.count(q,"rides")}},hat:{lead:p=>!!p.pack.pranks?.hat,with:p=>!!p.pack.slots?.head,
mood:-2,play:async(s,q)=>{let p=s.pet,u=s.u,[g]=s.invite(!0,q);if(!g)return;let on=q.wears;(!single(q)||!headOf(q))&&(on=one(q.pack.slots.head.filter(x=>x!==q.pack.bald&&x!==q.pack.
wear[0].id)));let bare=without(q,on),hat=hatPic(q,on,bare);if(!hat)return;let[a2,b]=p.range(),side=q.x-a2>b-q.x?1:-1,gone=!1,fled=!1,there=!1,again=!1,owner=g.do(async x=>{x.key!==
p.key&&await x.jump(p.ground,x.x),x.dir=-side,on!==x.wears&&x.costume(on),await x.act("done"),x.loop(x.idle()),await until2(x,()=>gone,15e3),x.costume(bare),await x.act("scared",{rate:1.4}),
x.loop(x.pick("thinking")),await until2(x,()=>fled,5e3),face2(x,p.x);let m={...runs(x),rate:(runs(x).rate||1)*1.1};x.loop(m.id,{rate:m.rate}),await x.each(n=>{let d=p.x-x.x,gap=(x.
half+p.half)*.95;if(x.dir=Math.sign(d)||1,Math.abs(d)<=gap+1)return there;x.x=clamp(x.x+x.dir*Math.min(Math.abs(d)-gap,m.speed*x.cell*Math.min(n,4)),...x.range())}),x.loop(x.pick("\
waiting")),await until2(x,()=>again,9e3),x.costume(on===x.wears?void 0:on),await x.act("tap")},4e4),spot=clamp(q.x+side*(q.half+p.half)*.95,a2,b);await s.walk(clamp(spot+side*60*u,
a2,b)),await s.wait(700),await s._(p.stride(spot,p.pack.moves.sneak||p.pack.moves.walk)),face2(p,q.x);let grab=p.pick(has3(p,"snatch")?"snatch":"take"),got=s.play(grab,{item:null});
if(await s.wait(p.pack.total(grab)/p.pack.fps(grab)*1e3*(p.pack.grabs??.45)),!g.here)return;q.costume(bare),gone=!0;let it=held(s,hat,p,.6);it.flip=facing(q)<0,await s._(got);let end=side>
0?a2:b;await s.jump(s.ground,clamp(q.x-side*(q.half+p.half)*1.3,a2,b),{high:q.high+12*u}),fled=!0,await s._(p.stride(end,p.pack.moves.run||p.pack.moves.walk)),there=!0,p.dir=side;let seat=crown(
p);if(it.dx=z=>facing(z)*seat.x*z.cell,it.dy=z=>seat.y*z.cell+it.h,p.loop(p.pick("quiet")),s.burst(p.x,p.y-p.high,["#ffd45e","#ffffff"],10,30*u,2*u),await until2(p,()=>Math.abs(q.x-
p.x)<(q.half+p.half)*1.1||!g.here,9e3),!g.here)return;await s.wait(900),p.loop(p.pick("scared"));let own2=[q.x+facing(q)*hat.dx*q.cell,q.y-hat.dy*q.cell];it.flip=!1,it.el.style.clipPath=
"",await toss(s,it,[p.x+facing(p)*seat.x*p.cell,p.y-seat.y*p.cell],own2,520,30),again=!0,it.el.remove(),await s._(p.act(has3(p,"snubbed")?"snubbed":"failed")),await s._(owner),s.world.
count(p,"hats")}},tongue:{lead:p=>!!p.pack.pranks?.tongue&&!!p.pack.tongue,mood:-1,play:async(s,q)=>{let p=s.pet,u=s.u,T=p.pack.tongue,[g]=s.invite(!0,q);if(!g)return;let[a2,b]=p.range(),
side=q.x-a2>b-q.x?-1:1,food=one(q.pack.foods),picture2=q.pack.thing(food.id);q.key!==p.key&&await s._(g.do(x=>x.jump(p.ground,x.x)));let x0=clamp(q.x+side*(q.half+(picture2.w/2+4)*
u),a2,b),y0=s.ground.y,free=p.room(clamp(x0+side*rnd2(120,190)*u,a2,b)),from=(free-x0)*side>80*u?free:clamp(x0+side*150*u,a2,b);g.do(x=>{x.dir=side,x.loop(x.idle())}),await s.walk(
from,"run"),p.dir=-side;let it=s.prop(picture2,x0,y0-90*u,"pxm-front");await s.carry(420,t=>it.at(x0,y0-90*u*(1-t*t))),g.do(async x=>{await x.act("tap",{rate:1.3}),x.loop(x.pick("q\
uiet"))}),p.loop(p.pick("quiet")),await s.wait(1700),p.loop(T.open),await s.wait(420);let mouth2=()=>[p.x+p.dir*T.at[0]*p.cell,p.y-T.at[1]*p.cell],goal=[x0,y0-picture2.h/2*u],out=0,
full=!1;s.line(T.colour,3*u,()=>{if(out<0)return null;let[mx,my]=mouth2();return[mx,my,lerp(mx,goal[0],out),lerp(my,goal[1],out)]}),await s.carry(170,t=>out=t),full=!0,await s.carry(
300,t=>{out=1-t;let[mx,my]=mouth2();it.at(lerp(mx,goal[0],out),lerp(my,goal[1],out)+picture2.h/2*u)}),out=-1,it.away(0);let wonders=g.do(async x=>{await x.act("scared",{rate:1.4});
for(let d of[-side,side,-side])x.dir=d,x.loop(x.pick("thinking")),await x.wait(700);x.dir=side,x.loop(x.pick("waiting")),await x.wait(900)},12e3);await s._(p.act("tap",{rate:1.2})),
full&&has3(p,"hide")?await s._(p.act("hide")):await s._(p.act("tickle")),await s._(wonders),await s._(g.do(x=>x.act("failed",{rate:1.2}))),s.world.count(p,"tongue")}},revenge:{lead:p=>!p.
pack.pranks?.chase,with:p=>!!p.pack.pranks?.chase,several:!0,mood:1,play:async(s,l)=>{let p=s.pet,u=s.u,T=s.world.together,bad=l.find(g=>g.pet.pack.pranks?.chase);if(!bad)return;let q=bad.
pet,rest=l.filter(g=>g!==bad),[a2,b]=p.range(),side=p.x<q.x?-1:1,x0=clamp(q.x,a2+70*u,Math.max(a2+70*u,b-70*u)),near2=p.nearer<0?-1:1,sits=row([q,...rest.map(g=>g.pet)],x0,-near2,near2<
0?b-x0:x0-a2),wet=!1,done=!1,victim=bad.do(async x=>{await come(x,s,x0,"walk"),x.dir=-side,x.loop(x.pick("asleep")),await until2(x,()=>wet,4e4),await x.fall(0,-620);for(let i=0,d2=-side;i<
2;i++,d2=-d2){let[c,e2]=x.range();await x.stride(d2>0?Math.min(e2,x.x+190*u):Math.max(c,x.x-190*u),runs(x))}await x.walk(x.room()),face2(x,p.x),await x.act("snubbed"in x.pack.states?
"snubbed":"failed"),done=!0},6e4);rest.forEach(g=>g.do(async x=>{await come(x,s,clamp(sits.get(x),...x.range()),"run"),face2(x,x0),x.loop(x.idle())})),await s.walk(near2<0?a2:b,"ru\
n"),await s.duck(),await s.wait(600);let it=held(s,BUCKET,p,.5);await s.rise();let at=clamp(x0+(p.x<x0?-1:1)*(q.half+p.half+8*u),a2,b),d=Math.sign(x0-at)||1;await s.walk(clamp(at-d*
40*u,a2,b)),await s._(p.stride(at,p.pack.moves.sneak||{...p.pack.moves.walk,rate:.6})),p.dir=d,p.loop(p.idle()),await s.wait(900),it.dy=z=>z.high*.9+it.h*.4,await s.carry(260,t=>{it.
tilt=d*1.9*ease(t)});let[bx,by]=[p.x+d*p.reach*.9,p.y-p.high];for(let i=0;i<34;i++)s.bit(bx+rnd2(-3,3)*u,by,{color:one(["#6cc4ec","#c8ecff","#4a8fe0"]),size:rnd2(2,4)*u,delay:i*8,ms:460,
to:[[q.x-bx+rnd2(-16,16)*u,s.ground.y-by-rnd2(0,24)*u,.8]]});await s.wait(330),wet=!0,splash(s,q.x,s.ground.y-q.high*.5,26,60),s.every(140,()=>{!done&&!q.gone&&s.bit(q.x+rnd2(-1,1)*
q.half,q.y-rnd2(.2,.9)*q.high,{color:"#8fd4f5",size:2*u,ms:480,to:[[0,26*u,0]]})});for(let g of rest)g.do(x=>x.act("tickle").then(()=>x.loop(x.pick("party"))));await s.wait(500),await s.
carry(240,t=>it.tilt=d*1.9*(1-ease(t))),it.dy=null,p.loop(p.pick("party")),await s.wait(2600),it.away(),s.burst(p.x+p.dir*p.reach*.75,p.y-p.high*.4,["#ffffff","#cfc8d4"],8,24*u,3*u),
await s._(victim),T.even(q);for(let x of[p,...rest.map(g=>g.pet)])s.world.count(x,"revenge")}},hide:{lead:anybody,several:!0,mood:1,play:async(s,l)=>{let p=s.pet,u=s.u,{x0,x1}=s.ground,
[a2,b]=p.range(),left=p.x-a2<b-p.x,d=left?1:-1,need=Math.max(...l.map(g=>g.pet.half*2))+26*u,n=Math.min(l.length,Math.max(1,Math.floor((x1-x0-p.half*4)/need))),hiders=mix(l).slice(
0,n),step=(x1-x0-p.half*3)/n,winter=s.world.settings.season&&[11,0,1].includes(new Date().getMonth()),spots=hiders.map((g,i)=>(left?x0+p.half*3:x1-p.half*3)+d*step*(i+.5));await s.
walk(left?a2:b,"run"),p.dir=-d,p.loop(p.pick("quiet"));let kinds=mix([BUSH,CRATE,winter?SNOWY:BUSH,BUSH,CRATE]),bare=g=>has3(g.pet,"hide"),props=hiders.map((g,i)=>bare(g)?null:stand(
s,kinds[i%kinds.length],spots[i],"pxm-front"));await put(s,props.filter(Boolean));let found=new Set;hiders.forEach((g,i)=>g.do(async x=>{if(await x.wait(i*200),await come(x,s,spots[i],
"run"),x.dir=-d,bare(g)){for(await until2(x,()=>p.dir===d,9e3);!found.has(g);)await x.act("hide",{rate:.6});return}x.loop(x.pick("quiet")),await x.over(260,t=>x.sink=.42*t),await until2(
x,()=>found.has(g),6e4),await x.over(160,t=>x.sink=.42*(1-t)),x.sink=0,await x.fall(0,-520),await x.act("tickle",{rate:1.2}),x.loop(x.idle())},7e4));for(let g of l)hiders.includes(
g)||g.do(x=>(face2(x,p.x),x.loop(x.pick("quiet"))));for(let text2 of l.length>2?["1","2","3"]:["1","2","3","4","5"])s.bit(p.x,p.y-p.high-6*u,{text:text2,color:"#ffd45e",size:26,ms:800,
to:[[0,-8*u,1],[0,-18*u,0]]}),await s.wait(700);p.dir=d,l.length<3&&await s._(p.act("meet",{rate:1.3}));let best=null;for(let[i,g]of hiders.entries()){if(!g.here)continue;let beside3=clamp(
spots[i]-d*(g.pet.half+p.half*.7),a2,b);if(await s.walk(beside3,n>2&&!i?"run":"walk"),p.dir=d,p.loop(p.pick("thinking")),await s.wait(n>2?700:1100),bare(g)){best=g,await s.jump(s.ground,
clamp(spots[i]+d*(g.pet.half+p.half),a2,b),{high:g.pet.high+14*u});continue}found.add(g),props[i].el.animate([0,2,-2,2,0].map(k=>({marginLeft:k*u+"px"})),{duration:200}),await s._(
p.act(has3(p,"shout")?"shout":"meet",{rate:1.5})),s.world.count(p,"found")}if(await put(s,props.filter(Boolean),!1),best?.here){for(let k of[-d,d,-d])p.dir=k,p.loop(p.pick("thinkin\
g")),await s.wait(700);found.add(best),await s.wait(900),s.burst(best.pet.x,best.pet.y-best.pet.high,NOTES,20,70*u,2*u);for(let g of l)g.do(x=>x.act(g===best?"party":"tickle"));s.world.
count(best.pet,"hidden"),await s._(p.act("failed",{rate:1.2}))}else{for(let g of l)g.do(x=>x.act("party"));await s._(p.act("done"))}}},goal:{lead:anybody,several:!0,mood:1,play:async(s,l)=>{
let p=s.pet,u=s.u,tell=teller(s,l),all=everyone(s,l),{x0,x1,y}=s.ground,mid=(x0+x1)/2,right=p.x<mid,d=right?1:-1,keeper=one(l).pet,line2=(right?x1:x0)-d*(30*u+keeper.half),team=all.
filter(q=>q!==keeper),most=Math.max(...team.map(q=>q.half)),queue=team.reduce((n,q)=>n+q.half*1.8,0),free=x1-x0-60*u-keeper.half*2-most*2.2-26*u,spot=line2-d*clamp(free-queue,90*u,
240*u),k=Math.min(1,Math.max(.4,(free-Math.abs(line2-spot))/queue)),places=new Map,at=spot-d*(most*2.2+26*u);for(let q of team)places.set(q,at-d*q.half*.9*k),at-=d*q.half*1.8*k;let net={
...GOAL};right?net.px=GOAL.px.map((_,i)=>GOAL.px[i]):net.px=GOAL.px.map((_,i)=>GOAL.px[Math.floor(i/26)*26+25-i%26]);let goal=stand(s,net,(right?x1:x0)-d*15*u,"pxm-back");tell(keeper,
async x=>{await come(x,s,line2),x.dir=-d,x.loop(x.pick("waiting"))}),await put(s,[goal]),await s.all(team.map(q=>tell(q,async x=>{await come(x,s,clamp(places.get(x),...x.range())),
x.dir=d,x.loop(x.idle())})));let kid=s.little({x:s.inside((line2+spot)/2)});kid.rise();let ball=s.prop({w:N3,h:N3,px:BALL},spot,y,"pxm-front");ball.el.style.transformOrigin="50% 50\
%";let goals=0;for(let q of team.slice(0,3)){if(q!==p&&!l.find(g=>g.pet===q)?.here)continue;ball.at(spot,y);let save=Math.random()<.42,high=rnd2(4,26)*u,into=(right?x1:x0)-d*12*u,hands=line2-
d*keeper.half*.6;await tell(q,async x=>{await x.walk(clamp(spot-d*(x.half+26*u),...x.range())),x.dir=d,x.loop(x.idle()),await x.wait(400),await x.stride(spot-d*x.half*.95,x.pack.moves.
run||x.pack.moves.walk)}),tell(q,x=>x.act("kick",{rate:1.6})),tell(keeper,async x=>{await x.wait(120),save||Math.random()<.5?await x.jump(s.ground,x.x-d*4*u,{high:24*u}):await x.act(
"scared",{rate:1.6}),x.dir=-d,x.loop(x.pick("waiting"))});let to=save?hands:into;await s.carry(430,t=>ball.at(lerp(spot,to,t),y-high*t-16*u*hill(t))),save?(s.burst(hands,y-high,["#\
ffffff","#ffd45e"],8,24*u,2*u),tell(q,x=>x.act("failed",{rate:1.6})),await s.carry(700,t=>ball.at(lerp(hands,spot+d*40*u,t),y-high*(1-t)-50*u*Math.abs(Math.sin(t*7))*(1-t))),s.world.
count(keeper,"saves")):(goals++,s.bit(mid,y-96*u,{text:"GOAL!",color:"#ffd45e",size:30,ms:1300,to:[[0,-10,1],[0,-22,0]]}),s.burst(q.x,q.y-q.high,NOTES,16,60*u,2*u),tell(q,x=>x.act(
"party",{rate:1.2})),await s.carry(420,t=>ball.at(into,y-high*(1-t)*(1-t))),s.world.count(q,"goals")),await s.wait(900),tell(q,async x=>{await x.walk(clamp(places.get(x),...x.range())),
x.dir=d,x.loop(x.idle())})}ball.away();let won=goals*2>=Math.min(3,team.length);kid.alive&&kid.hop(),await s.all(all.map(q=>tell(q,x=>x.act(q===keeper!==won?"party":"failed")))),await put(
s,[goal],!1)}},copy:{lead:anybody,several:!0,mood:1,play:async(s,l)=>{let p=s.pet;await s.gather(l);let mid=(s.ground.x0+s.ground.x1)/2,same2=async(state,o,stay)=>{let rest=l.map((g,i)=>g.
do(async x=>{await x.wait(260+i*170),x.dir=p.dir,await x.act(has3(x,state)?state:"failed",o),!stay&&(x.dir=p.dir,x.loop(x.idle()))}));await s._(p.act(state,o)),stay||p.loop(p.idle()),
await s.all(rest)};p.dir=p.x<mid?1:-1,await same2("hello",{rate:1.3}),p.dir=-p.dir,p.loop(p.idle()),await s.wait(500),await same2("kick",{rate:1.2});for(let g of l)g.do(x=>(x.dir=-x.
dir,x.loop(x.idle())));p.dir=-p.dir,p.loop(p.pick("thinking")),await s.wait(1700),await same2("tickle",{rate:1.2}),await same2(has3(p,"faint")?"faint":"failed",{rate:1.1},!0),has3(
p,"revive")&&await s._(p.act("revive",{rate:1.4})),await s._(p.act("done")),await s.all(l.map(g=>g.do(x=>x.act(has3(x,"revive")?"revive":"tap"))))}},band:{lead:p=>has3(p,"music"),several:!0,
mood:2,play:async(s,l)=>{let p=s.pet,u=s.u,tell=teller(s,l),all=everyone(s,l),bad=l.find(g=>has3(g.pet,"shout")&&g.pet.pack.pranks?.wake)?.pet;await s.gather(l),s.shade(.45);let playing=new Set;
s.every(380,()=>{for(let q of playing)Math.random()<.7&&note(s,q)});let start=q=>(playing.add(q),tell(q,x=>{x.dir=q===p?x.dir:p.x>x.x?1:-1,x.loop(x.pick(has3(x,"music")?"music":"pa\
rty"))}));start(p),await s.wait(2e3);for(let g of mix(l))g.pet!==bad&&(start(g.pet),await s.wait(1500));if(bad){for(let i=0;i<2;i++){await s.wait(900);let call=tell(bad,x=>x.act("s\
hout",{rate:1.1}));if(await s.wait(500),i)break;let quiet=[...playing];playing.clear();for(let q of quiet)tell(q,x=>(face2(x,bad.x),x.loop(x.pick("quiet"))));await s._(call),tell(bad,
x=>x.loop(x.pick("quiet"))),await s.wait(1300);for(let q of quiet)start(q);await s.wait(900)}start(bad)}s.every(520,()=>s.burst(one(all).x+rnd2(-30,30)*u,s.ground.y-rnd2(60,110)*u,
NOTES,10,40*u,2*u)),await s.wait(3600),playing.clear(),s.shade(0);for(let q of all)s.world.count(q,"band");await s.all(all.map(q=>tell(q,x=>x.act("done"),7e3)))}},story:{lead:p=>!!p.
pack.pranks?.story&&!!p.pack.anims.campfire,several:!0,mood:2,play:async(s,l)=>{let p=s.pet,u=s.u,{x1,y}=s.ground;await s.walk(Math.min(p.x,x1-p.half-56*u),"run"),await s.gather(l,
52*u),p.dir=1;let watch=g=>g.do(x=>(face2(x,p.x),x.loop(x.pick("quiet"))));l.forEach(watch),s.shade(.62);let dim=s.glow(p.x+8*u,y);await s.play("marshmallow",{rate:1.8}),p.loop(p.pick(
has3(p,"tale")?"tale":"asleep"));let P=p.pack,shape={w:P.W,h:P.H,px:P.draw(P.states.scared?.[0]||P.states.idle[0],6,{...P.dress(p.wears,p.colour),shadow:!1}).map(c=>c?"#05030c":null)},
dark=s.prop(shape,p.x,y,"pxm-back"),big=.2,st=dark.el.style;st.transformOrigin=`${P.feet.x/P.W*100}% ${P.feet.y/P.H*100}%`,st.opacity=0;let eyes=[-1,1].map(k=>s.box(0,0,4*u,3*u,"ba\
ckground:#ff4a2a;opacity:0"));s.tick(()=>{let z=big+.03*Math.sin(now()/160);return st.transform=`translate(${p.x-P.feet.x*u}px,${y-P.feet.y*u}px) scale(${z})`,eyes.forEach((e2,i)=>e2.
at(p.x+(i?5:-9)*u*z,y-P.body.h*.42*z*u)),!0}),st.transition="opacity .8s",st.opacity=.85;let max=Math.min(3,(y-10)/(P.body.h*1.25*u));for(let[k,g]of[[.45,null],[.75,one(l)],[1,one(
l)]]){let from2=big,to=.4+(max-.4)*k;g?.do(async x=>{await x.act("scared",{rate:1.2}),x.loop(x.pick("quiet"))}),await s.carry(1500,t=>big=lerp(from2,to,ease(t))),await s.wait(500)}
for(let e2 of eyes)e2.el.style.opacity=1;for(let g of l)g.do(x=>x.loop(x.pick("scared")));await s.wait(1100),s.bit(p.x,y-P.body.h*u*1.9,{text:"BOO!",color:"#ff6b3d",size:44,ms:1200,
to:[[0,-10,1],[0,-20,0]]});let brave=l.find(g=>has3(g.pet,"unmoved"))||l.reduce((m,g)=>size(g.pet)>size(m.pet)?g:m),rest=l.filter(g=>g!==brave);brave.do(x=>(face2(x,p.x),x.loop(x.pick(
has3(x,"unmoved")?"unmoved":"scared"))));let pile=rest.map((g,i)=>g.do(async x=>{await x.fall(0,-rnd2(420,560));let q=brave.pet,top=q.y-back(q);!i&&!tough(x)?(await hop(x,q.x,top,40*
u,480),x.loop(x.pick("scared")),await x.wait(2600),await x.fall(-(q.dir||1)*130,-220),await x.walk(x.room())):(await x.jump(s.ground,clamp(q.x+(i%2?1:-1)*(q.half+x.half)*.62,...x.range()),
{high:50*u}),face2(x,p.x),x.loop(x.pick("scared")),await x.wait(2e3),await x.walk(x.room()))},14e3));await s.wait(1600);let from=big;s.shade(.25);for(let e2 of eyes)e2.el.style.opacity=
0;dim(),await s.carry(700,t=>big=lerp(from,.3,ease(t))),st.opacity=0;let kid=s.little({x:s.inside(p.x-(p.half+14*u))});kid.rise().then(()=>kid.alive&&kid.set("happy")),await s._(p.
act("tickle")),s.shade(0),await s.all(pile);for(let x of everyone(s,l))s.world.count(x,"story");await s.all(l.map(g=>g.do(x=>x.act("tickle",{rate:1.3}))))}},photo:{lead:anybody,several:!0,
mood:2,play:async(s,l)=>{let p=s.pet,u=s.u,tell=teller(s,l),all=everyone(s,l),[a2,b]=p.range(),d=p.x-a2<b-p.x?-1:1;await s.gather(l);let own2=p.x,x=clamp(d<0?Math.min(...all.map(q=>q.
x-q.half))-34*u:Math.max(...all.map(q=>q.x+q.half))+34*u,s.ground.x0+10*u,s.ground.x1-10*u),cam={...CAMERA};d<0&&(cam.px=CAMERA.px.map((_,i)=>CAMERA.px[Math.floor(i/15)*15+14-i%15]));
let box=stand(s,cam,x,"pxm-front");await put(s,[box]),await s.walk(clamp(x-d*(p.half+8*u),a2,b),"run"),p.dir=d,await s._(p.act("take",{rate:1.3}));for(let g of l)g.do(z=>(z.dir=d,z.
loop(z.pick("party"))));s.every(500,()=>s.bit(x,box.y-23*u,{color:"#ff5f6d",size:3*u,ms:240,to:[[0,0,1]]})),await s.walk(own2,"run"),p.dir=d,p.loop(p.pick("party"));let away2=l.length>
1&&Math.random()<.6?one(l):null;away2?.do(z=>(z.dir=-d,z.loop(z.pick("moment")))),await s.wait(1500);let flash=s.box(0,0,s.w,s.h,"background:#fff;opacity:0;z-index:4;transition:opa\
city .08s");flash.el.offsetWidth,flash.el.style.opacity=.9;let shot=picture(s,all);await s.wait(110),flash.away(500),await s.wait(500);for(let q of all)tell(q,z=>z.loop(z.idle()));
let W=shot.w*shot.k,H=shot.h*shot.k,cx2=clamp((Math.min(...all.map(q=>q.x))+Math.max(...all.map(q=>q.x)))/2,W/2+8,s.w-W/2-8),cy2=Math.max(H/2+10,s.ground.y-Math.max(...all.map(q=>q.
high))-H/2-26*u),at=(px,py,z,turn)=>{shot.el.style.transform=`translate(${crisp(px-W/2)}px,${crisp(py-H/2)}px) rotate(${turn}deg) scale(${z})`};await s.carry(760,t=>at(lerp(x,cx2,ease(
t)),lerp(box.y-18*u,cy2,ease(t)),.08+.92*ease(t),-14+11*t)),s.burst(cx2,cy2,NOTES,18,W*.5,2*u),await s.wait(3400);let laugh=s.all(all.map(q=>tell(q,z=>z.act(z===away2?.pet?"failed":
"tickle"),7e3)));await s.wait(1500),await s.carry(520,t=>{at(cx2,cy2-20*u*ease(t),1-.2*t,-3),shot.el.style.opacity=1-t}),await laugh,await put(s,[box],!1);for(let q of all)s.world.
count(q,"photo")}},yawn:{lead:p=>!!p.pack.anims.yawn,several:!0,mood:1,play:async(s,l)=>{let p=s.pet,line2=[...l].sort((a2,b)=>Math.abs(a2.pet.x-p.x)-Math.abs(b.pet.x-p.x)),yawn=x=>x.
play(x.pack.anims.yawn?"yawn":x.pick("moment"),{rate:1.1}),dawn=!1;line2.forEach((g,i)=>g.do(async x=>{x.loop(x.idle()),await x.wait(1500+i*1300),await yawn(x),x.loop(x.pick("aslee\
p")),await until2(x,()=>dawn,4e4),await x.wait(i*250),await x.act("waking",{rate:1.2})},1)),await s._(yawn(p)),p.loop(p.idle()),await s.wait(1500+line2.length*1300+2200);for(let g of[
line2[0],line2.at(-1)])face2(p,g.pet.x),p.loop(p.pick("thinking")),await s.wait(1e3);await s._(yawn(p)),p.loop(p.pick("asleep")),await s.wait(6e3),dawn=!0,await s._(p.act("waking",
{rate:1.2})),await s.wait(line2.length*250+600)}},share:{lead:anybody,mood:4,play:async(s,q)=>{let p=s.pet,u=s.u,[g]=s.invite(!0,q);if(!g)return;let sour=s.world.together.mood(p,q)<
-2,d=q.x>p.x?1:-1,food=one(p.pack.foods),thing=p.pack.thing(food.id);g.do(async x=>{x.key!==p.key&&await x.jump(p.ground,x.x),sour?(x.dir=d,await x.act(has3(x,"snubbed")?"snubbed":
"failed"),x.dir=d):face2(x,p.x),x.loop(x.idle())}),await s.walk(p.nearer<0?p.range()[0]:p.range()[1],"run"),await s.duck(),await s.wait(500);let it=held(s,thing,p,.42);await s.rise();
let side=p.x<q.x?-1:1,mid=clamp(q.x+side*(q.half+(thing.w/2+5)*u),s.ground.x0,s.ground.x1);await s.walk(clamp(mid+side*(p.half+(thing.w/2+5)*u),...p.range())),face2(p,q.x),p.loop(p.
idle()),await toss(s,it,[p.x+p.dir*p.reach*.75,p.y-p.high*.3],[mid,s.ground.y],360,12),await s._(g.do(async x=>{face2(x,p.x),await x.act(sour?"thinking":"tap",{rate:1.3}),x.loop(x.
idle())})),it.el.remove();let w=Math.ceil(thing.w/2),halves=[0,1].map(k=>({pet:k===(side>0?1:0)?p:q,prop:s.prop(pic(w,thing.h,(x,y)=>x+k*(thing.w-w)<thing.w?thing.px[y*thing.w+x+k*
(thing.w-w)]:null),mid+(k?1:-1)*(w/2)*u,s.ground.y,"pxm-front")}));await s.carry(300,t=>halves.forEach((h,k)=>h.prop.at(mid+(k?1:-1)*(w/2+3*t)*u,s.ground.y-8*u*hill(t))));let bite=async(x,h)=>{
await x.wait(250),h.prop.away(120);for(let i=0;i<6;i++)s.bit(x.x+x.dir*x.half*.8,x.y-x.high*.4,{color:one(thing.px.filter(Boolean)),size:2*u,delay:i*130,ms:420,to:[[rnd2(-6,6)*u,14*
u,0]]});await x.act("take",{rate:1.2}),await x.act("tap",{rate:1.1})};await s.all(halves.map(h=>h.pet===p?s._(bite(p,h)):g.do(x=>bite(x,h))));for(let x of[p,q])s.world.count(x,"sha\
red")}},sit:{lead:anybody,mood:1,play:async(s,q)=>{let p=s.pet,[g]=s.invite(!0,q);if(!g)return;let side=p.x<q.x?-1:1;q.key!==p.key&&await s.jump(q.ground),g.do(x=>(face2(x,p.x),x.loop(
x.idle()))),await s.walk(clamp(q.x+side*(q.half+p.half)*.86,...p.range())),face2(p,q.x),await s._(p.act("meet")),await s._(g.do(x=>x.act("tap")));let d=p.x<(s.ground.x0+s.ground.x1)/
2?1:-1;g.do(x=>(x.dir=d,x.loop(x.pick("quiet")))),p.dir=d,p.loop(p.pick("quiet")),s.every(1500,()=>s.bit((p.x+q.x)/2+rnd2(-8,8)*s.u,p.y-Math.max(p.high,q.high)-2*s.u,{text:"♥",color:"\
#ff7f9f",size:10+4*s.u,ms:1500,to:[[rnd2(-6,6)*s.u,-14*s.u,1],[rnd2(-10,10)*s.u,-30*s.u,0]]})),await s.wait(rnd2(7e3,11e3))}},huff:{lead:anybody,mood:0,play:async(s,q)=>{let p=s.pet,
[g]=s.invite(!0,q);if(!g)return;let side=p.x<q.x?-1:1;q.key!==p.key&&await s._(g.do(x=>x.jump(p.ground,x.x))),g.do(x=>x.loop(x.idle())),await s.walk(clamp(q.x+side*(q.half+p.half)*
1.25,...p.range())),face2(p,q.x),p.loop(p.pick("scared")),g.do(x=>(face2(x,p.x),x.loop(x.pick("scared")))),await s.wait(900),p.dir=side,p.loop(p.idle()),g.do(x=>(x.dir=-side,x.loop(
x.idle()))),await s.wait(1100);let sulk2=x=>x.act(has3(x,"snubbed")?"snubbed":"waiting",{rate:1.2});await s.all([s._(sulk2(p)),g.do(sulk2)]),g.do(x=>x.walk(x.x-side*rnd2(50,110)*s.
u)),await s.walk(p.x+side*rnd2(60,130)*s.u)}}};function picture(s,all){let u=s.u,edge2=4,x0=Math.min(...all.map(p=>p.x-p.half))-10*u,x1=Math.max(...all.map(p=>p.x+p.half))+10*u,y1=s.
ground.y,w=Math.round((x1-x0)/u),tall=Math.round(Math.max(...all.map(p=>p.high))/u)+16,W=w+edge2*2,H=tall+8+edge2+12,c=document.createElement("canvas"),k=Math.max(1,Math.min(u*.8,s.
w*.6/W,y1*.55/H));c.className="pxm-extra pxm-front",c.width=W,c.height=H;let g=c.getContext("2d");g.imageSmoothingEnabled=!1;let fill=(col2,...r2)=>{g.fillStyle=col2,g.fillRect(...r2)};
fill("#fffdf4",0,0,W,H),["#5b6fb8","#8a86cf","#c99bc4","#f2b8a0"].forEach((col2,i)=>fill(col2,edge2,edge2+Math.floor(tall*i/4),w,Math.ceil(tall/4))),fill("#4f7a55",edge2,edge2+tall,
w,8),g.save(),g.beginPath(),g.rect(edge2,edge2,w,tall+8),g.clip();for(let p of all){let flip=p.mirrored,P=p.pack,fx=edge2+Math.round((p.x-x0)/u),fy=edge2+tall+3;g.save(),g.translate(
fx,fy),g.scale(flip?-1:1,1),g.drawImage(p.canvas,-P.feet.x,-P.feet.y),g.restore()}return g.restore(),s.world.layer.append(c),s.parts.add(c),Object.assign(c.style,{width:W*k+"px",filter:"\
drop-shadow(0 4px 10px #0008)",zIndex:4}),{el:c,w:W,h:H,k}}var rnd3=(a2,b)=>a2+Math.random()*(b-a2),has4=(p,state)=>!!p.pack.states[state],can=(p,anim)=>!!p.pack.anims[anim],shout2=p=>p.act(has4(p,"shout")?"shout":"hello",{rate:1.3}),sulk=p=>p.
act(has4(p,"snubbed")?"snubbed":"failed"),quick2=p=>p.pack.moves.flee||p.pack.moves.run||p.pack.moves.walk,face3=(p,q)=>{p.dir=q.x<p.x?-1:1},near=(p,q,k=1)=>(p.half+q.half)*k,secs2=(p,id)=>p.
pack.total(id)/p.pack.fps(id),mouth=p=>{let[x,y]=p.pack.mouth||[p.pack.body.w*.4,p.pack.body.h*.5];return[p.x+p.dir*x*p.cell,p.y-y*p.cell]},beside2=(p,q,far)=>{let[a2,b]=p.range(),
d=q.x<p.x?-1:1;return(d>0?p.x+far>b:p.x-far<a2)&&(d=-d),[d,clamp(p.x+d*far,...q.range())]},over=async(x,s,to,kind="run")=>x.key!==s.pet.key?x.jump(s.ground,to):Math.sign(to-s.pet.x)!==
Math.sign(x.x-s.pet.x)?x.jump(s.ground,to,{high:s.pet.high+14*s.u}):x.walk(to,kind),spray=(s,from,to,ms,colours=["#8fd8ff","#5bb6f2","#d8f3ff"])=>{let t0=now(),last=0;s.tick(t=>{if(t-
last<34)return t-t0<ms;last=t;let[x,y]=from(),[a2,b]=to(),dx=a2-x+rnd3(-14,14)*s.u,dy=b-y;return s.bit(x,y,{color:one(colours),size:2*s.u,ms:620,to:[[dx*.3,Math.min(0,dy)-16*s.u],[
dx*.7,Math.min(0,dy)-14*s.u],[dx,dy,.8]]}),t-t0<ms})},steam2=(s,p,n=16)=>{for(let i=0;i<n;i++)s.bit(p.x+rnd3(-1,1)*p.half,p.y-rnd3(0,.5)*p.high,{color:one(["#ffffff","#dfe6ee","#c3\
ccd6"]),size:rnd3(3,6)*s.u,delay:rnd3(0,900),ms:rnd3(700,1300),to:[[rnd3(-10,10)*s.u,-rnd3(20,44)*s.u,0]]})},K={o:"#241822",s:"#dfe6ef",S:"#a9b6c6",g:"#f2b03a",r:"#c8433c"},SWORD=sketch(
K,"..o..",".ogo.",".oro.","ogggo",".oso.",".osSo",".osSo",".osSo",".osSo",".osSo",".osSo",".osSo"),DRAWN=sketch(K,"..o..",".oso.",".osSo",".osSo",".osSo",".osSo",".osSo",".osSo",".\
osSo",".osSo",".osSo",".osSo",".osSo",".osSo","ogggo",".oro.",".ogo.","..o.."),PLATE=sketch({o:"#241822",w:"#f4f1ea",d:"#c9c2b6",y:"#f2c14e",Y:"#d99a2b",r:"#d8483f"},"......rryyrr.\
.....","....yyYyyyYyyy....","...yyyyYyyyYyyy...","owwwwwwwwwwwwwwwwo",".oddddddddddddddo.","...oooooooooooo..."),GLOVE=sketch({o:"#5a3411",g:"#ffc53d",G:"#d98f1f",r:"#ff5f6d",b:"#5\
bb6f2",v:"#b58cff"},".oooo.","ogrgbo","ogggvo","ogGggo",".oooo."),TWISTS={spotlight:{nice:!0,play:async(s,g,id)=>{let p=s.pet,q=g.pet,u=s.u,W=Math.max(p.half,q.half)*3,H=Math.min(s.
ground.y,Math.max(p.high,q.high)*2.6),y=s.ground.y;s.shade(.4);let cone=s.box(0,0,W,H,"background:linear-gradient(#fff6c800,#fff6c84d);clip-path:polygon(42% 0,58% 0,100% 96%,92% 10\
0%,8% 100%,0 96%);transform-origin:50% 0"),light={x:p.x},on=()=>p.x;s.tick(()=>(light.x+=(on()-light.x)*.14,cone.at(light.x-W/2,y-H),!0)),s.set(id),await s.wait(Math.min(3200,secs2(
p,id)*450));let[d,to]=beside2(p,q,near(p,q,1.5));await s._(g.do(async x=>{await over(x,s,to,"walk"),x.dir=-d,await x.act("hello",{rate:1.3})})),on=()=>q.x,await s.wait(350),g.do(x=>x.
loop(x.pick("party"))),await s.wait(900),p.dir=d,await s.play(p.pick("scared"),{rate:1.3});for(let i=0;i<2;i++){let was=q.x;await s.walk(clamp(was-(i%2?-d:d)*near(p,q,.75),...p.range()),
"run"),s.set(p.pick("done")),await s.wait(420);let e3=i%2?d:-d,[a2,b]=q.range(),far=clamp(p.x+e3*near(p,q,1.5),a2,b);await s._(g.do(async x=>{await x.jump(s.ground,far,{high:p.high+
16*u}),x.dir=-e3,x.loop(x.pick("party"))})),s.set(p.idle()),await s.wait(650),face3(p,q)}let e2=Math.sign(q.x-p.x)||1;if(s.world.together.mood(p,q)>-3&&Math.random()<.6){await s.walk(
clamp(q.x-e2*near(p,q,.9),...p.range()),"run"),on=()=>(p.x+q.x)/2,p.dir=-e2,await s.wait(300),s.burst(light.x,y-H*.6,["#ffd45e","#ffffff","#ff9ec4"],24,100,2*u),await s.all([s._(p.
act("done")),g.do(x=>x.act("done"))]),s.world.together.bond(p,q,2);return}s.world.together.bond(p,q,-1),await s.walk(clamp(q.x-e2*near(p,q,.6),...p.range()),"run");let off=g.do(async x=>{
x.dir=-e2,await x.fall(e2*320,-320),await sulk(x)});await s.walk(q.x-e2*near(p,q,.7),"run"),on=()=>p.x,await s.all([s._(p.act("done")),off])}},sword:{for:["cobble:sword"],play:async(s,g)=>{
let p=s.pet,q=g.pet,u=s.u,y0=()=>p.y-(p.pack.body.h-(p.pack.body.over||0))*p.cell*.92;s.set("sword",{rate:1.1}),await s.wait(secs2(p,"sword")*1e3*.3/1.1),p.costume(p.pack.bald),s.set(
p.idle());let sword=s.prop(SWORD,p.x,y0(),"pxm-front"),hold2=()=>[p.x,y0()];s.tick(()=>(hold2&&sword.at(...hold2()),!!hold2));for(let i=0;i<2;i++)s.set(p.pick("failed")),await s.carry(
500,t=>{let[x,y]=[p.x,y0()];hold2=()=>[x+Math.sin(t*25)*u,y]}),hold2=()=>[p.x,y0()],s.set(p.idle()),await s.wait(400);let[d,to]=beside2(p,q,near(p,q,1.25));await s._(g.do(async x=>{
await over(x,s,to,"walk"),x.dir=-d,await x.act("thinking"),await hop(x,p.x+d*near(p,q,.72),s.ground.y-p.high*.35,14*u,420)},14e3)),s.set(p.pick("scared")),sword.away(0);let mine=s.
prop(DRAWN,...mouth(q),"pxm-front");s.tick(()=>{if(!mine.el.isConnected)return!1;let[x,y]=mouth(q);return mine.at(x+q.dir*2*u,y+5*u),!0}),s.burst(p.x,y0()-8*u,["#ffe08a","#ffffff",
"#ffc53d"],26,110,2*u),p.costume();let lands=g.do(async x=>{await hop(x,clamp(to,...x.range()),s.ground.y,26*u,520),x.land(s.ground,x.x),x.dir=-d,await x.act("done")});await s._(lands),
p.dir=d,await s.play(p.pick("scared"),{rate:1.2});let[a2,b]=q.range(),end=d>0?b:a2,gone=g.do(async x=>{x.dir=d,await x.stride(end,quick2(x)),x.dir=-d,await x.act("tickle")});Math.abs(
end-q.x)>60*u&&await s.walk(clamp(end-d*near(p,q,1.3),...p.range()),"run"),await s._(gone),mine.away(500),await s._(p.act("failed"))}},hat:{for:["rollo:magic"],by:q=>(q.pack.heavy||
0)<1,play:async(s,g,id)=>{let p=s.pet,q=g.pet,u=s.u;await s.walk(s.inside(p.x,150)),p.dir=-1;let hat=p.x-24.5*u,lip=s.ground.y-9*u;s.set("egg-magic"),await s.wait(1500);let into=g.
do(async x=>{await over(x,s,clamp(hat-x.half-26*u,...x.range())),face3(x,p),await x.act("thinking",{rate:1.6}),x.dir=1,x.air=!0,x.on="";let x0=x.x;x.loop(x.pick("leap")),await x.over(
620,t=>{x.x=lerp(x0,hat,t),x.y=lerp(s.ground.y,lip,t)-46*u*hill(t),x.size=1-.85*ease(Math.max(0,t*2-1))}),x.gone=!0},14e3);if(await s._(into),!q.gone)return;for(let i=0;i<8;i++)s.bit(
hat,lip,{color:"#ffffff",size:2*u,delay:i*30,to:[[rnd3(-14,14)*u,-rnd3(8,24)*u,0]]});await s.wait(1700);let out=g.do(async x=>{x.gone=!1,x.dir=-1,x.loop(x.pick("party")),await x.over(
900,t=>{x.x=hat,x.size=.15+.85*ease(t),x.y=lip-6*u*ease(t)}),await x.over(1300,()=>{});let x1=clamp(hat-x.half*1.3-14*u,...x.range());await hop(x,x1,s.ground.y,22*u,480),x.land(s.ground,
x1),x.size=1,await x.act("done")},12e3);s.burst(hat,lip-10*u,["#ffd45e","#ff9ec4","#7fd46a","#ffffff"],30,120,2*u),await s.play(p.pick("scared")),await s._(out),await s.play("stuck\
-shrug")}},zen:{for:["bruno:zen"],by:q=>has4(q,"shout"),play:async(s,g,id)=>{let p=s.pet,q=g.pet,[d,to]=beside2(p,q,near(p,q,1.5));s.set(id);let comes=g.do(async x=>{await over(x,s,
to,"walk"),x.dir=-d,x.loop(x.pick("quiet"))});await s.wait(secs2(p,id)*1e3*.5),await s._(comes),await s.wait(500);let honk=g.do(shout2);await s.wait(420),p.dir=d,await s._(p.fall(0,
-260)),s.quake(.35),await s._(honk),has4(p,"unmoved")?await s.play(p.pick("unmoved")):await s.play(p.pick("waking")),await s._(g.do(async x=>{await x.act("scared"),x.dir=d,await x.
walk(clamp(x.x+d*90*s.u,...x.range()),"run")}))}},ballet:{for:["gus:ballet"],by:q=>can(q,"steal-ballet"),play:async(s,g,id)=>{let p=s.pet,q=g.pet,u=s.u,[d,to]=beside2(p,q,near(p,q,
1.35));s.set(id),await s.wait(1700);let ms=secs2(q,"steal-ballet")*1e3,dance=g.do(async x=>{await over(x,s,to,"walk"),x.dir=-d,await x.act("hello",{rate:1.4}),await x.play("steal-b\
allet")},24e3);await s.wait(3600),p.dir=d,s.set(id),await s.wait(ms*.55);let c=(p.x+q.x)/2,r2=Math.abs(p.x-q.x)/2;s.carry(1800,t=>{p.x=clamp(c-d*r2*Math.cos(Math.PI*ease(t)),...p.range()),
q.x=clamp(c+d*r2*Math.cos(Math.PI*ease(t)),...q.range())}),await s._(dance),face3(p,q),s.set(p.pick("done")),await s._(g.do(async x=>{let back2=Math.sign(x.x-p.x)||1;await x.walk(clamp(
p.x+back2*near(p,q,2),...x.range())),await hop(x,p.x,s.ground.y,60*u,760),x.land(s.ground,x.x)})),s.quake(.6);let up=s.play(p.pick(has4(p,"flat")?"flat":"faint"));await s._(g.do(async x=>{
await x.act("scared");let back2=x.x>(x.range()[0]+x.range()[1])/2?-1:1;await x.walk(clamp(p.x+back2*near(p,q,1.2),...x.range())),face3(x,p)})),await up,has4(p,"revive")&&await s.play(
p.pick("revive"))}},mirror:{for:["gus:mirror"],by:q=>can(q,"steal-mirror"),play:async(s,g,id)=>{let p=s.pet,q=g.pet,u=s.u,far=near(p,q,1)+30*u,[a2,b]=p.range();p.x-far<a2&&await s.
walk(clamp(a2+far,a2,b)),p.dir=-1,s.set(id),await s._(g.do(async x=>{await over(x,s,clamp(p.x-far,...x.range()),"walk"),x.dir=1,x.loop(x.pick("quiet"))})),await s.wait(900);for(let i=0;i<
2;i++)await s._(p.player.finish()?p.away():null),s.set(p.pick(i?"party":"hello")),await s.wait(450),g.do(x=>x.act(i?"party":"hello",{rate:1.2})),await s.wait(1700),s.set(p.pick("th\
inking")),await s.wait(350),g.do(x=>x.loop(x.pick("thinking"))),await s.wait(1100);g.do(x=>x.act("tickle")),await s.wait(500),await s.play(p.pick("scared")),await s._(p.fall(90,-300)),
await s.play(p.pick(has4(p,"shout")?"shout":"failed"))}},fire:{nice:!0,for:["bruno:fine","cobble:melt"],by:q=>can(q,"spout")||can(q,"steal-fine"),play:async(s,g,id)=>{let p=s.pet,q=g.
pet,u=s.u,[d,to]=beside2(p,q,near(p,q,can(q,"spout")?1.7:1.3));if(s.set(id),await s.wait(2600),can(q,"spout")){let wet=g.do(async x=>{await over(x,s,to),x.dir=-d,await x.act("scare\
d"),await x.play("spout")},2e4);await s._(until2(p,()=>q.player.id==="spout",9e3)),await s.wait(900),spray(s,()=>[q.x-d*2*u,q.y-q.high*1.1],()=>[p.x,p.y-p.high*.5],1700),await s.wait(
700),steam2(s,p,30),s.set(has4(p,"unmoved")?p.pick("unmoved"):p.pick("failed")),await s._(wet),await s.wait(700),await s._(g.do(x=>x.act("done"))),p.dir=d,await s._(p.act("thanks")),
s.world.together.bond(p,q,2);return}let sits=g.do(async x=>{await over(x,s,to,"walk"),x.dir=-d,await x.play("steal-fine")},24e3);await s.wait(6e3),s.set(id),await s._(sits),await s.
all([s._(p.act("tickle")),g.do(x=>x.act("tickle"))]),s.world.together.bond(p,q,2)}},duel:{nice:!0,for:["cobble:saber"],by:q=>can(q,"steal-saber"),play:async(s,g,id)=>{let p=s.pet,q=g.
pet,u=s.u,far=near(p,q,1)+14*u,d=-1;p.x-far<q.range()[0]&&await s.walk(clamp(q.range()[0]+far,...p.range()));let to=p.x-far;p.dir=d;let mine=s.play(id),his=g.do(async x=>{await over(
x,s,to),x.dir=-d,await x.play("steal-saber")},2e4);await s._(until2(p,()=>q.player.id==="steal-saber",6e3)),await s.wait(1300);let x0=p.x,x1=q.x;for(let i=0;i<6;i++){let k=i%2?1:-1;
await s.carry(260,t=>{p.x=clamp(x0+d*k*5*u*hill(t),...p.range()),q.x=clamp(x1+d*k*5*u*hill(t),...q.range())}),s.burst((p.x+q.x)/2,s.ground.y-rnd3(18,30)*u,["#ffffff","#8fe3ff","#ff\
9ec4","#ffe08a"],9,46,1.5*u),await s.wait(170)}await s._(Promise.all([mine,his])),await s.all([s._(p.act("thanks")),g.do(x=>x.act("done"))])}},noodle:{nice:!0,for:["bruno:noodle","\
moby:noodle"],play:async(s,g)=>{let p=s.pet,q=g.pet,u=s.u,far=near(p,q,1)+26*u,[d,to]=beside2(p,q,far);p.dir=d;let mid=(p.x+to)/2,y=s.ground.y,plate=s.prop(PLATE,mid,y,"pxm-front");
s.set(p.idle()),await s.carry(420,t=>plate.at(mid,y,(1-ease(t))*plate.h)),await s.wait(500),await s.walk(clamp(mid-d*(p.half+10*u),...p.range())),p.dir=d,s.set(p.pick("quiet")),await s.
wait(500),await s._(g.do(async x=>{await over(x,s,clamp(mid+d*(x.half+10*u),...x.range()),"walk"),x.dir=-d,x.loop(x.pick("quiet"))})),p.dir=d,s.set(p.pick("quiet"));let sag=()=>{let[
a2,b]=mouth(p),[c,e2]=mouth(q);return[a2,b,c,e2]},whole=!0,low=[.25,.5,.75],at=k=>{let[a2,b,c,e2]=sag(),len=Math.abs(c-a2);return[lerp(a2,c,k),lerp(b,e2,k)+hill(k)*Math.min(12*u,len*
.22)]};[0,...low].forEach((k,i)=>s.line("#f2c14e",1.5*u,()=>whole?[...at(k),...at([...low,1][i])]:null)),await s.wait(700),plate.away(300);let x0=p.x,x1=q.x,meet=Math.max(0,Math.abs(
mouth(q)[0]-mouth(p)[0])/2-1.5*u);if(s.world.together.mood(p,q)>-3&&Math.random()<.65){for(let i=1;i<=4;i++)await s.carry(420,t=>{let k=(i-1+ease(t))/4*meet;p.x=clamp(x0+d*k,...p.range()),
q.x=clamp(x1-d*k,...q.range())}),await s.wait(240);whole=!1;for(let i=0;i<7;i++)s.bit((p.x+q.x)/2+rnd3(-10,10)*u,s.ground.y-p.high*.8,{text:"♥",color:one(["#ff5f8a","#ff9ec4"]),size:rnd3(
8,14)*u*.7,delay:i*120,ms:1300,to:[[rnd3(-12,12)*u,-rnd3(22,46)*u,0]]});await s.wait(700),await s.all([s._(p.act("tickle")),g.do(x=>x.act("tickle"))]),s.world.together.bond(p,q,3);
return}let pulls=g.do(async x=>{x.loop(x.pick("quiet"),{rate:2}),await x.wait(520)});s.set(p.pick("scared")),await s.carry(520,t=>{p.x=clamp(x0+d*meet*1.7*ease(t),...p.range())}),whole=
!1,await s._(pulls),s.burst((p.x+q.x)/2,s.ground.y-p.high*.5,["#ffffff","#ffe08a"],12,60,2*u);let full=g.do(x=>x.act(has4(x,"full")?"full":"done"));await s._(p.fall(-d*160,-240)),await s.
_(p.act("failed")),await s._(full)}},bow:{nice:!0,for:["bruno:bow"],by:q=>(q.pack.heavy||0)>=.4&&(q.pack.heavy||0)<1,play:async(s,g,id)=>{let p=s.pet,q=g.pet,u=s.u,[d,to]=beside2(p,
q,near(p,q,1.1));p.dir=d,s.set(id),await s.wait(2600),await s._(g.do(async x=>{await over(x,s,to),x.dir=d}));let high=(q.pack.body.h-(q.pack.body.over||0))*q.cell*.86;p.air=!0,p.on=
"",s.set(p.pick("scared"));let x0=p.x;await s.carry(560,t=>{p.x=lerp(x0,q.x,ease(t)),p.y=s.ground.y-high*ease(t)-18*u*hill(t)}),p.dir=d,s.set(p.pick("party"));let[a2,b]=q.range(),rides=g.
do(async x=>{let e2=d>0?b:a2;Math.abs(e2-x.x)<120*u&&(e2=e2===b?a2:b),await x.stride(e2,x.pack.moves.run||x.pack.moves.walk),x.dir*=-1,await x.stride(clamp((a2+b)/2,a2,b),x.pack.moves.
run||x.pack.moves.walk),x.loop(x.idle())},2e4),on=!0;s.tick(t=>on?(p.x=q.x,p.dir=q.dir,p.y=s.ground.y-high-Math.abs(Math.sin(t/130))*2*u,!0):!1),await s._(rides),on=!1;let side=q.x>
(a2+b)/2?-1:1;await s._(hop(p,clamp(q.x+side*near(p,q,1.1),...p.range()),s.ground.y,16*u,460)),p.land(s.ground,p.x),face3(p,q),await s.all([s._(p.act("thanks")),g.do(x=>x.act("done"))]),
s.world.together.bond(p,q,3)}},catch:{for:["moby:caught"],by:q=>has4(q,"snatch")&&has4(q,"gobble"),play:async(s,g,id)=>{let p=s.pet,q=g.pet,u=s.u,reach2=40*u,[a2,b]=p.range(),d=p.x+
reach2+q.half*2>b?-1:p.x-reach2-q.half*2<a2?1:p.dir;p.dir=d,s.set(id);let lurks=g.do(async x=>{await over(x,s,clamp(p.x+d*(reach2+x.half*2.2),...x.range()),"walk"),x.dir=-d,x.loop(
x.pick("quiet"))});await s.wait(secs2(p,id)*1e3*.52),await s._(lurks);let eats=g.do(async x=>{await x.walk(clamp(p.x+d*(reach2+x.reach*.6),...x.range()),"sneak"),x.dir=-d,await x.act(
"snatch",{item:"fish"}),x.dir=d,x.item="fish",await x.stride(d>0?x.range()[1]:x.range()[0],{...x.pack.moves.carry,rate:1.8}),x.item=null,await x.act("gobble",{item:"fish"})},2e4);await s.
wait(1500),await s.play(p.pick("robbed"in p.pack.states?"robbed":"scared")),await s.play(can(p,"tantrum")?"tantrum":p.pick("failed")),await s._(eats)}},snap:{for:["cobble:snap"],by:q=>can(
q,"steal-snap")&&!!q.pack.tongue,play:async(s,g,id)=>{let p=s.pet,q=g.pet,u=s.u,T=q.pack.tongue,[a2,b]=p.range(),far=near(p,q,1)+34*u;p.x+far>b&&await s.walk(clamp(b-far,a2,b)),p.dir=
1,s.set(id);let stands=g.do(async x=>{await over(x,s,clamp(p.x+far,...x.range()),"walk"),x.dir=-1});await s._(stands),await s.wait(500);let glove=[p.x+24*p.cell,p.y-25*p.cell],k=0,
out=!0,tip=()=>[q.x+q.dir*T.at[0]*q.cell,q.y-T.at[1]*q.cell];g.do(x=>x.loop(T.open)),s.line(T.colour,3*u,()=>{if(!out)return null;let[x,y]=tip();return[x,y,lerp(x,glove[0],k),lerp(
y,glove[1],k)]}),await s.carry(150,t=>k=t);let prize=s.prop(GLOVE,glove[0],glove[1]+3*u,"pxm-front");s.set(p.pick("scared")),await s.carry(230,t=>{k=1-t;let[x,y]=tip();prize.at(lerp(
glove[0],x,t),lerp(glove[1],y,t)+3*u)}),out=!1,prize.away(60);let his=g.do(x=>x.play("steal-snap"),2e4);await s.wait(1e3),p.dir=1,s.set(p.pick("thinking")),await s._(his),await s._(
p.act("tickle"))}}};var COLOURS2=["#ff5f6d","#ffd45e","#5fd0c0","#c39bff","#7fd46a","#6cc4ec"],rnd4=(a2,b)=>a2+Math.random()*(b-a2),poof=(s,p)=>{if(p.pack.costume)for(let i=0;i<12;i++)s.bit(p.x+rnd4(-1,
1)*p.half,p.y-rnd4(.1,1)*p.high,{color:one(["#ffffff","#cfc8d4","#a59fae"]),size:rnd4(4,8)*s.u,to:[[rnd4(-14,14)*s.u,rnd4(-16,-4)*s.u,0]],ms:rnd4(350,650)})},BUSY=["held","drop","t\
hrown","secret","moment","group","danger","play"],Guest=class{constructor(pet,lead){this.pet=pet,this.list=[],pet.go(async()=>{for(pet.cast=lead,this.run=pet.run,this.ready?.();!this.
over;){let fn=this.list.shift();fn?await fn(pet):await pet.wait(60)}await pet.back(),await pet.settle()},"group")}get here(){return!this.pet.dead&&(this.run===void 0||this.run===this.
pet.run)}do(fn,most=9e3){let t0=now(),done=!1;return this.list.push(async p=>{await fn(p),done=!0}),new Promise(ok=>{let look=()=>done||!this.here||now()-t0>most?ok():setTimeout(look,
50);look()})}free(){this.over=!0}},GROUP={party:async(s,l)=>{let all=[s.pet,...l.map(g=>g.pet)];s.every(430,()=>{let p=one(all);s.burst(p.x+rnd4(-60,60),p.y-p.high-rnd4(10,90),COLOURS2,
14,60,s.u*2)});let kids=[-1,1].map(k=>{let at=k<0?Math.min(...all.map(p=>p.x-p.half)):Math.max(...all.map(p=>p.x+p.half));return s.little({x:s.inside(at+k*14*s.u)})});for(let k of kids)
k.rise().then(()=>k.alive&&k.set("happy"));s.every(700,()=>{let k=one(kids);k.alive&&!k.moves.length&&k.hop()});for(let g of l)g.do(p=>p.loop(p.pick("party")));s.set(s.pet.pick("pa\
rty")),await s.wait(7500);for(let p of all)s.world.count(p,"party")},heroes:async(s,l)=>{let all=[s.pet,...l.map(g=>g.pet)].sort((a2,b)=>a2.x-b.x),mid=s.pet.x;for(let p of all)p.dir=
p.x>mid?-1:1;s.shade(.35);let each=all.map(async(p,i)=>{await s.wait(i*260);let g=l.find(q=>q.pet===p),show=async q=>{poof(s,q),q.costume(q.pack.costume),await q.act("hero"),poof(s,
q),q.costume()};await(g?g.do(show,12e3):s._(show(p)))});await s.all(each),s.shade(0);for(let p of all)s.world.count(p,"heroes")},race:async(s,l)=>{let p0=s.pet,{x0,x1}=s.ground,left=p0.
x-x0>x1-p0.x,all=[p0,...l.map(g=>g.pet)],d=left?-1:1,start=row(all,p0.range()[left?1:0],d,(x1-x0)*.42,.8),tell=(p,fn)=>{let g=l.find(q=>q.pet===p);return g?g.do(fn,15e3):s._(fn(p))};
await s.all(all.map(p=>tell(p,async q=>{await q.walk(start.get(q),"run"),q.dir=d,q.loop(q.idle())})));for(let n of["3","2","1"])s.bit((x0+x1)/2,s.ground.y-p0.high*1.4,{text:n,color:"\
#ffd45e",size:34,to:[[0,-8,1],[0,-26,0]],ms:700}),await s.wait(600);let first=null,last=null,behind=0;await s.all(all.map(p=>tell(p,async q=>{let m=q.pack.moves.run||q.pack.moves.walk,
speed=m.speed*q.pack.fps(m.id)*(m.rate||1);await q.stride(q.range()[left?0:1],{...m,rate:(m.rate||1)*rnd4(62,82)/speed}),last&&(behind+=(last.half+q.half)*.85),last=q;let mine=clamp(
(left?x0:x1)-d*(first?first.half+behind:q.half),...q.range());first&&await q.stride(mine,q.pack.moves.run||q.pack.moves.walk),q.dir=-d,first?q.loop(q.idle()):(first=q,s.burst(q.x,q.
y-q.high,COLOURS2,22,80,s.u*2),q.loop(q.pick("party")))}))),await s.wait(1300),first&&s.world.count(first,"won")},snow:async(s,l)=>{let all=[s.pet,...l.map(g=>g.pet)],tell=(p,fn)=>{
let g=l.find(q=>q.pet===p);g?g.do(fn):fn(p)};for(let i=0;i<9;i++){let p=all[i%all.length],q=one(all.filter(x=>x!==p)),d=Math.sign(q.x-p.x)||1,a2=[p.x+d*p.half*.7,p.y-p.high*.55],b=[
q.x+rnd4(-8,8),q.y-q.pack.body.h*q.cell*rnd4(.4,.8)];tell(p,x=>{x.dir=d,x.loop(x.pick("kick"))}),await s.wait(260),s.bit(...a2,{color:"#f3f6ff",size:5*s.u,ms:460,to:Array.from({length:8},
(_,k)=>{let t=(k+1)/8;return[(b[0]-a2[0])*t,(b[1]-a2[1])*t-60*hill(t)]})}),await s.wait(460),s.burst(...b,["#fff","#dbe8f4"],9,36,2*s.u);let x0=q.x;tell(q,x=>{x.dir=-d,x.loop(x.pick(
i>5?"tickle":"scared")),x.over(160,t=>{x.x=clamp(x0+d*5*s.u*t,...x.range())})}),await s.wait(320)}for(let g of l)g.do(p=>p.loop(p.pick("tickle")));await s.play(s.pet.pick("tickle"))}},
SCENES={...PRANKS,...PLAYS},MOODS={party:1,heroes:1,snow:1,campfire:2,tower:1,lullaby:1,chase:-2,wake:-2,fish:-2},LONGEST=75e3,NEAR=380,TRY=.4,pickBy=(l,weight)=>{let n=Math.random()*
l.reduce((sum,x)=>sum+weight(x),0);return l.find(x=>(n-=weight(x))<0)??l[0]},Together=class{constructor(world){this.world=world,this.dangers=new Set,this.ice=new Ice(world),this.score=
new Map}others(lead,asked=!1){let w=this.world;return w.pets.filter(p=>p!==lead&&!p.held&&!p.air&&!p.silent&&p.status==="idle"&&w.standing(p).some(s=>s.key===lead.key)&&(asked?!["h\
eld","drop","thrown"].includes(p.busy):!BUSY.includes(p.busy)&&!p.asleep&&p.key===lead.key))}get choices(){let s=this.world.settings;return Object.keys(GROUP).filter(k=>k!=="snow"||
s.season&&isWinter(new Date))}scenes(ids=this.world.pets.map(p=>p.id)){return ids.length<2?[]:[...this.choices,...Object.keys(SCENES),"steal"].filter(id=>GROUP[id]||this.possible(id,
ids))}tie(a2,b){let n=this.world.save.bonds[pair(a2,b)]||0;return n>=FRIENDS?"friends":n<=RIVALS?"rivals":""}mood(p,q){return this.world.save.bonds[pair(p.id,q.id)]||0}bond(p,q,n){
if(!n||p===q)return;let w=this.world,k=pair(p.id,q.id),was=w.save.bonds[k]||0,is=clamp(was+n,-BOND,BOND);if(is?w.save.bonds[k]=is:delete w.save.bonds[k],is>=FRIENDS&&was<FRIENDS)for(let x of[
p,q])w.count(x,"friend");w.store()}after(id,lead,pets){let n=SCENES[id]?.mood??MOODS[id]??0;for(let q of pets)this.bond(lead,q,n),n<0&&(MOODS[id]||SCENES[id])&&this.score.set(lead.
id,(this.score.get(lead.id)||0)+1)}even(q){this.score.delete(q.id)}any(lead){let l=this.others(lead);if(!l.length)return;let can2=id2=>this.ready(id2,lead),close=l.some(q=>this.mood(
lead,q)>=FRIENDS),sour=l.some(q=>this.mood(lead,q)<=RIVALS),fed=l.some(q=>(this.score.get(q.id)||0)>=3),wish=[...Object.entries(lead.pack.pranks||{}).map(([id2,k])=>[id2,id2==="wak\
e"?0:k*4]),["revenge",fed?30:0],["share",close?8:sour?5:2],["sit",close?8:0],["huff",sour?8:0],...["hide","goal","copy","band","photo","yawn"].map(id2=>[id2,3]),["ice",3]].filter(([
id2,k])=>k>0&&can2(id2));wish.push(["",5],...this.choices.map(id2=>[id2,2]));let[id]=pickBy(wish,x=>x[1]);id?this.play(id,lead):this.world.meet()}rouse(lead){return!lead.pack.pranks?.
wake||now()-(this.roused||-1e9)<2e5||!this.ready("wake",lead)?!1:(this.roused=now(),Math.random()<.6&&this.play("wake",lead),lead.busy==="group")}ready(id,lead,asked=!1){if(id==="s\
teal")return this.world.pets.length>1;let make=SCENES[id];return make?(lead?[lead]:this.world.pets).some(p=>!p.held&&make.lead(p)&&this.partners(id,p,asked).length>0):!!GROUP[id]&&
!!lead&&this.others(lead,asked).length>0}possible(id,ids){if(id==="steal")return ids.length>1;let make=SCENES[id],l=this.world.packs.filter(p=>ids.includes(p.id)).map(pack=>({pack}));
return l.some(p=>make.lead(p)&&l.some(q=>q!==p&&(!make.with||make.with(q))))}partners(id,lead,asked){let make=SCENES[id];return(make.sleepers&&!asked?this.asleep(lead):this.others(
lead,asked)).filter(p=>!make.with||make.with(p))}asleep(lead){return this.world.pets.filter(p=>p!==lead&&p.asleep&&!p.roof&&!p.held&&p.key===lead.key)}play(id,lead,asked=!1){if(asked&&
this.world.sounds.next(),id==="steal")return this.steal(lead,asked);if(SCENES[id])return this.prank(id,lead,asked);!GROUP[id]||this.world.still||!lead||lead.go(async()=>{await lead.
down(),lead.cast=lead;let s=lead.scene=new Scene(lead),l=s.invite(asked);l.length&&(await s.gather(l),await s._(Promise.race([GROUP[id](s,l),s.wait(LONGEST)])),this.after(id,lead,l.
map(g=>g.pet)),lead.scene.close(),await lead.settle())},"group")}start(id,lead){this.play(id,GROUP[id]||SCENES[id]&&this.ready(id,lead,!0)?lead:null,!0)}prank(id,lead,asked=!1){lead||=
one(this.world.pets.filter(p=>this.ready(id,p,asked))),!(!lead||this.world.still||!this.ready(id,lead,asked))&&lead.go(async()=>{await lead.down(),lead.cast=lead,await this.act(id,
lead.scene=new Scene(lead),asked),lead.scene?.close(),await lead.settle()},"group")}async act(id,s,asked){let make=SCENES[id],l=this.partners(id,s.pet,asked);if(!l.length)return;let n=make.
mood??MOODS[id]??0,who=make.several?s.invite(asked):pickBy(l,q=>Math.max(1,6+Math.sign(n)*this.mood(s.pet,q)));await s._(Promise.race([make.play(s,who),s.wait(LONGEST)])),this.after(
id,s.pet,make.several?who.map(g=>g.pet).filter(q=>!make.with||make.with(q)):[who])}guests(lead,asked,only2){return this.others(lead,asked).filter(p=>!only2||p===only2).map(p=>new Guest(
p,lead))}stage(lead,wide){let here=lead.ground,size2=s=>s.x1-s.x0;if(size2(here)>=wide*.9)return here;let l=this.world.reach(lead).filter(s=>!s.hang&&!s.high&&size2(s)>size2(here));
return l.filter(s=>size2(s)>=wide*.9).sort((a2,b)=>Math.abs(a2.y-here.y)-Math.abs(b.y-here.y))[0]||l.sort((a2,b)=>size2(b)-size2(a2))[0]||here}async gather(stage,guests,free=0){let lead=stage.
pet,all=[lead,...guests.map(g=>g.pet)].sort((a2,b)=>a2.x-b.x),wide=all.reduce((n,p)=>n+p.half*2.7,free),s=this.stage(lead,wide),k=Math.min(1,(s.x1-s.x0)/wide),x=clamp(lead.x-wide*k/
2,s.x0,Math.max(s.x0,s.x1-wide*k)),spots=new Map;for(let p of all)spots.set(p,x+p.half*1.35*k),x+=(p.half*2.7+(p===lead?free:0))*k;let mid=(s.x0+s.x1)/2,go=async p=>{let to=spots.get(
p);p.key!==s.key?await p.jump(s,to):await p.walk(to,"run"),p.dir=p===lead?to>mid?-1:1:to>spots.get(lead)?-1:1,p.loop(p.idle())};await stage.all([go(lead),...guests.map(g=>g.do(go))])}onStage(p,stage){
let w=this.world;w.still||this.others(p).filter(q=>Math.abs(q.x-p.x)<NEAR*w.unit+p.half+q.half).forEach((q,i)=>{Math.random()<.85&&setTimeout(()=>this.watch(q,p,stage),700+i*350+Math.
random()*400)})}gape(p){let w=this.world;if(!w.still)for(let q of w.pets)q===p||q.busy||q.asleep||q.held||q.air||q.silent||q.roof||q.status!=="idle"||Math.abs(q.x-p.x)>NEAR*w.unit+
p.half+q.half||q.go(async()=>{q.dir=p.x<q.x?-1:1,q.loop(q.pick("quiet")),await q.wait(300+Math.random()*500),await q.act(this.mood(q,p)<=RIVALS||Math.random()<.4?"tickle":"scared")},
"watch")}seat(q,p){let room=p.pack.W/2*p.cell*.9+q.half,[a2,b]=q.range(),side=q.x<p.x?-1:1,free=x=>this.world.pets.every(o=>o===q||o===p||o.gone||o.key!==q.key||Math.abs(o.bound-x)>
(o.half+q.half)*.85);return Math.abs(q.x-p.x)>=room-4&&free(q.x)?q.x:[side,-side].flatMap(k=>Array.from({length:12},(_,i)=>p.x+k*(room+i*24*this.world.unit))).filter(x=>x>=a2&&x<=b).
find(free)??q.x}watch(q,p,stage){if(!stage.open||!this.others(p).includes(q))return;let like=p.pack.crowd?.[stage.secret?.id],mood=this.mood(q,p),look=()=>{!p.gone&&Math.abs(p.x-q.
x)>8&&(q.dir=p.x<q.x?-1:1)};q.go(async()=>{let to=this.seat(q,p);Math.abs(to-q.x)>4&&await q.walk(to),look(),q.loop(q.pick(like==="dance"?"party":"quiet"));let t0=now(),there=()=>stage.
open&&now()-t0<2e4,next=t0+1500+Math.random()*1500;for(;there();)await q.wait(200),look(),!(now()<next||like==="dance")&&(next=now()+3500+Math.random()*3e3,await q.act(like==="laug\
h"?"tickle":like==="scared"?"scared":"meet"),q.loop(q.pick("quiet")));look(),!p.gone&&mood<=RIVALS?await q.act(q.pack.states.snubbed?"snubbed":"failed"):await q.act(like==="scared"?
one(["scared","waking"]):like==="laugh"?"tickle":one(["done","tickle","thanks"])),mood>RIVALS&&Math.random()<.3&&this.bond(q,p,1);let own2=q.pack.copies?.[`${p.id}:${stage.secret?.
id}`];own2&&Math.random()<TRY&&await q.play(own2),await q.back()},"watch")}turns(p,egg,asked=!1){if(egg.on||egg.byHand||this.world.still||p.roof)return[];let drawn=!egg.play||typeof egg.
play=="string",l=this.others(p,asked);return Object.entries(TWISTS).flatMap(([id,t])=>(t.for?t.for.includes(`${p.id}:${egg.id}`):drawn)?l.filter(q=>!t.by||t.by(q)).map(q=>({id,egg,
by:q,often:t.for?1:.1})):[])}showing(p){return this.world.pets.some(q=>q!==p&&q.busy==="secret"&&q.key===p.key&&Math.abs(q.x-p.x)<NEAR*1.5*this.world.unit+p.half+q.half)}turn(p,egg){
let l=this.turns(p,egg);return!l.length||Math.random()>TRY*Math.max(...l.map(x=>x.often))?null:pickBy(l,x=>x.often*(2-Math.sign(this.mood(p,x.by))))}async twist(stage,{id,egg,by}){
let p=stage.pet,[g]=stage.invite(!0,by);if(!g)return;p.cast=p;let[a2,b]=p.range(),others=this.world.pets.filter(q=>q!==p&&q!==by&&!q.gone&&q.on===p.key),wide=Math.min(p.half+by.half*
2+34*this.world.unit,(b-a2-others.reduce((n,q)=>n+q.half*2,0))/2);wide>p.half&&aside(stage,p.x-wide,p.x+wide),await stage._(Promise.race([TWISTS[id].play(stage,g,egg.play||egg.id),
stage.wait(LONGEST)])),this.world.count(by,"stage"),TWISTS[id].nice||this.bond(p,by,-1)}steal(star,asked=!0){let l=this.world.pets.filter(p=>(!star||p===star)&&!p.held).flatMap(p=>p.
pack.secrets.filter(egg=>!p.muted(egg.id)).flatMap(egg=>this.turns(p,egg,asked).map(x2=>({...x2,star:p}))));if(!l.length)return;let kinds=[...new Set(l.map(x2=>x2.id))],kind=one(kinds.
filter(k=>k!==this.stole))||kinds[0],x=one(l.filter(y=>y.id===kind));this.stole=kind,x.star.secret(x.egg.id,x)}danger({from,surface,x,half,luck=.35}){let h={from,surface,at:x,half,
luck,x:x(),v:0,dir:0,on:!0,t:now(),seen:new Set};return this.dangers.add(h),()=>{h.on=!1,this.dangers.delete(h)}}step(t){let w=this.world;this.ice.step(t);for(let h of this.dangers){
let x=h.at(),dt=(t-h.t)/1e3;if(!(!Number.isFinite(x)||dt<=0)&&(h.v=h.v*.7+.3*(x-h.x)/dt,h.x=x,h.t=t,!(Math.abs(h.v)<30))){h.dir=Math.sign(h.v);for(let l of w.littles)!l.lift&&!l.leaving&&
!h.seen.has(l)&&Math.abs(l.x-x)<h.half*1.6&&!l.scene&&(h.seen.add(l),l.hop(h.half*2.2));for(let q of w.things.set)q.surface===h.surface&&!h.seen.has(q)&&Math.abs(q.x-x)<h.half&&(h.
seen.add(q),w.things.kick(q,h.dir*rnd4(120,420),rnd4(380,620)));for(let p of w.pets){let far=(p.x-x)*h.dir-h.half-p.half;p===h.from||h.seen.has(p)||p.key!==h.surface||p.roof||p.held||
p.air||p.silent||far<-h.half||["held","drop","thrown","secret","group"].includes(p.busy)||(h.seen.add(p),p.go(async()=>{await this.dodge(p,h),await p.back()},"danger"))}}}}async dodge(p,h){
let u=this.world.unit,P=p.pack,far=()=>(p.x-h.x)*h.dir-h.half-p.half*.8,close=()=>!h.on||far()<Math.max(6*u,Math.abs(h.v)*.12);p.hush(),p.dir=-h.dir,p.loop(p.pick("scared"));let nerve=rnd4(
50,130)*u;if(await p.every(()=>!h.on||far()<nerve),h.on){let m=P.moves.flee||P.moves.run||P.moves.walk,end=()=>p.range()[h.dir>0?1:0];Math.abs(end()-p.x)>12&&(p.dir=h.dir,p.loop(m.
id,{rate:m.rate}),await p.each(n=>{let left=end()-p.x;return p.x+=Math.sign(left)*Math.min(Math.abs(left),m.speed*p.cell*Math.min(n,4)),close()||Math.abs(end()-p.x)<1}),close()||(p.
dir=-h.dir,p.loop(p.pick("scared")))),await p.every(close)}if(h.on){if(Math.random()<h.luck){await this.bowl(p,h.dir);return}await this.over(p,h),p.dir=h.dir,await p.act("meet")}}async over(p,h){
let u=this.world.unit,y=p.y,ms=clamp((h.half+p.half)*2/Math.max(120,Math.abs(h.v))*1e3+200,520,1300),high=h.half*2+16*u,key=p.key;p.air=!0,p.on="",p.loop(p.flies?p.pack.moves.fly.id:
p.pick("air")),await p.over(ms,t=>{p.y=y-high*Math.min(1,hill(t)*1.25)}),p.land(this.world.surface(key)||p.fallback(),p.x),await p.touch()}async bowl(p,dir){let u=this.world.unit,x0=p.
x,flat=p.pack.states.flat&&Math.random()<.5;p.dir=-dir,flat||p.over(520,t=>{p.x=clamp(x0+dir*34*u*ease(t),...p.range())}),await p.act(flat?"flat":p.pack.states.faint?"faint":"faile\
d"),this.world.count(p,"bowled"),!(flat||!p.pack.states.faint)&&(await p.wait(rnd4(700,1800)),await p.act("revive"))}fiddle(p,t){if(!t.live||t.by)return;let w=this.world,owner=t.pet,
free=q=>!q.dead&&!BUSY.includes(q.busy)&&!q.asleep&&!q.held&&!q.air&&!q.roof&&q.status==="idle"&&q.key===t.surface;p.go(async()=>{let s=w.surface(t.surface);await p.down(),s&&p.key!==
s.key&&await p.jump(s);let side=p.x<t.x?-1:1;if(await p.walk(t.x+side*(p.half+4*w.unit)),!(!t.live||t.by))if(p.dir=t.x>p.x?1:-1,Math.random()<(p.pack.steals??.3))await this.grab(p,
t,owner,free);else{let to=free(owner)&&owner!==p&&Math.sign(owner.x-t.x)||p.dir;if(to!==p.dir&&(await p.walk(t.x-to*(p.half+4*w.unit)),p.dir=to),!t.live)return;let kick=p.act("kick",
{rate:1.4});await p.wait(220);let far=owner!==p&&owner.key===t.surface?Math.abs(owner.x-t.x):rnd4(80,200);w.things.kick(t,to*clamp(far*1.5,120,620),rnd4(380,520)),await kick,owner!==
p&&free(owner)&&t.live&&owner.use(t)}})}async grab(p,t,owner,free){this.bond(p,owner,-1);let w=this.world,[a2,b]=p.range(),to=p.x-a2>b-p.x?a2:b,chased=owner!==p&&free(owner);t.by=p,
w.things.set.delete(t),w.things.set.add(t),p.hush();let caught=!1;chased&&owner.go(async()=>{owner.dir=Math.sign(p.x-owner.x)||1,await owner.act("scared",{rate:1.5});let m2=owner.pack.
moves.run||owner.pack.moves.walk;owner.loop(m2.id,{rate:(m2.rate||1)*1.25}),await owner.each(n=>{let d=p.x-owner.x,gap=(owner.half+p.half)*.9;return owner.dir=Math.sign(d)||1,Math.
abs(d)<=gap+1||t.by!==p?!0:(owner.x=clamp(owner.x+owner.dir*Math.min(Math.abs(d)-gap,m2.speed*owner.cell*1.25*Math.min(n,4)),...owner.range()),owner.x===owner.range()[owner.dir>0?1:
0])}),caught=!0,await owner.wait(500),t.live&&owner.use(t)});let m=p.pack.moves.sneak||p.pack.moves.walk;await p.stride(to,chased&&p.pack.moves.run||m);for(let i=0;chased&&i<40&&!caught;i++)
await p.wait(100);this.put(t),await p.act(caught?"scared":"tickle")}put(t){let p=t.by;p&&(t.by=null,t.surface=p.shelf().key,t.x=p.x+p.dir*p.reach*.75,t.alt=Math.max(1,p.pack.body.h*
p.cell*.38-t.h*this.world.unit/2),t.v=0)}};var RISE=150,LONG=48,hump=(x,high)=>Math.round(high*(.5+.5*Math.sin(x/LONG*2*Math.PI)*.7+.15*Math.sin(x/LONG*6*Math.PI))),DEPTHS=["#7cc4ee6e","#5aa6e472","#3f86d478","#2f6bbe80","#\
25549f88"],Water=class{constructor(world,star){Object.assign(this,{world,star,swims:new Map,line:world.layer.clientHeight,open:!0,t:0,way:null}),this.parts=["pxm-back","pxm-front"].
map(c=>el("canvas",`pxm-extra ${c}`,world.layer)),this.bits=new Set,this.draw()}get high(){return this.world.layer.clientHeight}get top(){let u=this.world.unit;return this.high-clamp(
this.high*.28,24*u,74*u)}draw(){let u=this.world.unit,w=Math.ceil(this.world.layer.clientWidth/u)+LONG*2,h=Math.ceil((this.high-this.top)/u)+10;this.size=[this.world.layer.clientWidth,
this.high,u].join(),this.parts.forEach((c,back2)=>{let front=back2===1;c.width=w,c.height=front?h:8,c.style.width=w*u+"px";let g=c.getContext("2d"),dot=(x,y,color,a2=1,b=1)=>{g.fillStyle=
color,g.fillRect(x,y,a2,b)};for(let x=0;x<w;x++){let y=5-hump(front?x:x+LONG/2,front?4:5);if(!front){dot(x,y,"#c9ecfb99"),dot(x,y+1,"#6fb3e688",1,7-y);continue}dot(x,y,"#e9f9ffee"),
dot(x,y+1,"#a5dcf6b0");for(let q=y+2;q<h;q++){let at=(q-y)/(h-8)*DEPTHS.length,fray=[0,.5,.75,.25][x%2+2*(q%2)];dot(x,q,DEPTHS[clamp(Math.floor(at+(fray-.4)*.45),0,DEPTHS.length-1)])}
[9,10,11,30,31].includes(x%LONG)&&dot(x,y+5+(x%LONG>20?4:0),"#d6f3ff66")}})}to(line2,ms){return new Promise(ok=>{this.way?.ok(),this.way={from:this.line,to:line2,t0:now(),ms:this.world.
still?1:ms,ok}})}rise(ms=2800){return this.to(this.top,ms)}async drain(ms=2400){this.ebbs=!0,await this.to(this.high+8*this.world.unit,ms),this.end()}end(){if(this.open){this.open=
!1,this.way?.ok();for(let e2 of[...this.parts,...this.bits])e2.remove();this.world.water===this&&(this.world.water=null);for(let p of[...this.swims.keys()])this.dry(p)}}has(p){return this.
swims.has(p)}holds(p){return this.open&&!!this.swims.get(p)?.up}how(p){return{id:p.pack.swim?.sinks?"":p.pack.moves.walk.id,deep:p.pack.body.h*.2,...p.pack.swim}}floor(p,at){let w=this.
world;return w.surface(at.key)||w.surface("floor")}join(p){let how=this.how(p),at={key:p.key,how,up:!how.sinks,bob:Math.random()*6,way:Math.random()<.5?-1:1,next:0};this.swims.set(
p,at),p!==this.star&&this.swim(p,at,!0),at.up&&(p.air=!0,p.on="")}swim(p,at,first){p.go(async()=>{first&&at.how.say&&p.say(at.how.say,null,3200),p.loop(at.how.sinks?at.how.id||p.pick(
"quiet"):at.how.id,{shadow:!!at.how.sinks}),await p.every(()=>!this.swims.has(p));let after2=at.how.after||"tickle";await(p.pack.states[after2]?p.act(after2):p.play(after2)),await p.
back()},"swim")}dry(p){let at=this.swims.get(p);this.swims.delete(p),at?.up&&p.air&&!p.held&&p.land(this.floor(p,at),p.x)}step(dt){let w=this.world,u=w.unit;if(this.t+=dt,this.size!==
[w.layer.clientWidth,this.high,u].join()&&(this.draw(),this.way&&!this.ebbs?this.way.to=this.top:this.way||(this.line=this.top)),this.way){let{from,to,t0,ms,ok}=this.way,k=Math.min(
1,(now()-t0)/ms);this.line=lerp(from,to,ease(k)),k===1&&(this.way=null,ok())}if(this.open){this.parts.forEach((c,front)=>{let run=this.t*(front?11:-7)%LONG-LONG;c.style.transform=`\
translate(${crisp((front?run:run+LONG/2-LONG/2)*u)}px,${crisp(this.line-(front?5:7)*u)}px)`});for(let p of[...w.pets])this.carry(p,dt,u);for(let p of this.swims.keys())w.pets.includes(
p)||this.swims.delete(p);for(let t of w.things.set){let s=!t.by&&w.surface(t.surface);s&&s.y-this.line>5*u&&(t.alt=Math.max(t.alt>0&&t.alt<1?1:t.alt,Math.min(s.y-this.line-5*u,t.alt+
RISE*u*dt)),t.v=0)}for(let l of w.littles){let s=w.surface(l.surface),up=s?s.y-this.line-6*u:0;l.leaving||up<=0&&!l.wet||(l.wet=up>0,l.lift=Math.max(0,Math.min(up+Math.sin(this.t*3+
l.x)*u,l.lift+RISE*u*dt)),l.wet||(l.lift=0))}}}carry(p,dt,u){let at=this.swims.get(p);if(!at){if(p.held||p.air||p.gone||p.silent||p.sink||p.side||p.roof||!p.on)return;let{sinks,deep}=this.
how(p);p.y-this.line>(sinks?p.pack.body.h*.6:deep)*p.cell&&this.join(p);return}if(p.held||p.gone||p.side){this.swims.delete(p);return}let s=this.floor(p,at);if(at.how.sinks){if(p.y-
this.line<p.pack.body.h*.5*p.cell)return this.dry(p);this.t>at.next&&(at.next=this.t+.25+Math.random()*.9,this.bubble(p.x+(Math.random()-.5)*p.half,p.y-p.pack.body.h*p.cell*.55,u))}else{
let bob=Math.sin(this.t*2.6+at.bob)*1.4*u,want=this.line+at.how.deep*p.cell+bob;if(p.y=p.y>want?Math.max(want,p.y-RISE*u*dt):Math.min(want,s.y),this.line+at.how.deep*p.cell>=s.y)return this.
dry(p);if(p.busy==="swim"&&p.player.id===at.how.id){let[a2,b]=p.range(s);(p.x<=a2+2||p.x>=b-2)&&(at.way=p.x<=a2+2?1:-1);for(let q of this.swims.keys())q!==p&&this.swims.get(q).up&&
Math.abs(q.x-p.x)<(p.half+q.half)*1.15&&(at.way=Math.sign(p.x-q.x)||at.way);p.dir=at.way,p.x=clamp(p.x+at.way*13*u*dt,a2,b)}}!p.busy&&p!==this.star&&this.swim(p,at)}bubble(x,y,u){let e2=el(
"div","pxm-extra",this.world.layer),size2=(Math.random()<.4?3:2)*u,far=Math.max(0,y-this.line-3*u);e2.style.cssText=`width:${size2}px;height:${size2}px;box-sizing:border-box;border\
:${u}px solid #e6f8ff;background:#9fd8f566`,this.bits.add(e2),e2.animate([0,.25,.5,.75,1].map((k,i)=>({transform:`translate(${crisp(x+(i%2?2:-2)*u)}px,${crisp(y-far*k)}px)`})),{duration:500+
far*7,easing:"linear"}).onfinish=()=>{this.bits.delete(e2),e2.remove()}}};var Scene=class{constructor(pet){this.pet=pet,this.world=pet.world,this.run=pet.run,this.open=!0,this.parts=new Set,this.extras=new Set,this.guests=[],this.risks=[],this.steps=new Set,
this.timers=new Set}get still(){return this.world.still}get u(){return this.world.unit}get w(){return this.world.layer.clientWidth}get h(){return this.world.layer.clientHeight}get ground(){
return this.pet.ground}get busy(){return!!(this.parts.size||this.extras.size||this.guests.length||this.steps.size||this.risks.length)}found(){}_(p){return Promise.resolve(p).then(v=>this.
open?v:NEVER)}all(list){return this._(Promise.all(list))}wait(ms){return this._(new Promise(ok=>setTimeout(ok,this.still?Math.min(ms,300):ms)))}every(ms,fn){this.still||this.timers.
add(setInterval(fn,ms))}play(id,o){return this._(this.pet.play(id,o))}set(id,o){this.pet.loop(id,o)}walk(x,move){return this._(this.pet.walk(x,move))}jump(surface,x,o){return this.
_(this.pet.jump(surface,x,o))}duck(){return this._(this.pet.duck())}rise(){return this._(this.pet.rise())}fly(x,y){return this.pet.air=!0,this.pet.on="",this._(this.pet.flap(x,y))}quake(force=1){
this.world.quake(this.pet,force,!0)}stand(){return this._(this.pet.down())}say(text2,ms){this.pet.say(text2,null,ms)}hide(){this.pet.gone=!0}show(x,y){let p=this.pet;p.gone&&p.player.
forget(),p.gone=!1,p.sink=0,p.side=0,x!==void 0&&(p.x=x),y!==void 0&&(p.y=y,p.air=!0,p.on="")}land(surface,x){this.pet.land(surface,x)}carry(ms,fn){return this._(this.pet.over(ms,fn))}async sizes(list,ms=110){
for(let k of list)this.pet.size=k,await this.wait(this.still?0:ms)}side(room=90){let s=this.ground;return this.pet.x+room>s.x1?-1:this.pet.x-room<s.x0?1:this.pet.x>(s.x0+s.x1)/2?-1:
1}inside(x,room=20){let s=this.ground;return clamp(x,s.x0+room,Math.max(s.x0+room,s.x1-room))}over(){return this.world.above(this.pet.x)}little(o={}){let l=new Little(this.world,this.
pet,{surface:this.pet.key,look:this.world.nextLook(),...o});return this.extras.add(l),l.onclick=()=>l.set("happy",{},1),l}invite(asked,only2){let l=this.world.together.guests(this.
pet,asked,only2);return this.guests.push(...l),l}gather(guests,free){return this._(this.world.together.gather(this,guests,free))}async prank(id){let w=this.world.together;return this.
still||!w.ready(id,this.pet,!0)?!1:(this.pet.cast=this.pet,await this._(w.act(id,this,!0)),!0)}async everybody(id){let l=this.still?[]:this.invite();l.length&&(await this.gather(l),
await this._(GROUP[id](this,l)))}danger(x,half){if(this.still)return()=>{};let off=this.world.together.danger({from:this.pet,surface:this.pet.key,x,half});return this.risks.push(off),
off}water(){return this.world.water?.end(),this.sea=this.world.water=new Water(this.world,this.pet)}swim(x,speed=30){let p=this.pet,a2=p.x,b=clamp(x,p.half,this.w-p.half);return p.
dir=b<a2?-1:1,this.set(p.pack.swim?.id||p.pack.moves.walk.id,{shadow:!1}),this.carry(Math.abs(b-a2)/(speed*this.u)*1e3,t=>{p.x=lerp(a2,b,t)})}actor(id,ms,path,{onclick,...o}={},scale=1){
if(this.still)return this.wait(200);let pack=this.pet.pack,c=el("canvas","pxm-extra",this.world.layer),k=cellOf(this.u*scale),W=pack.W*k,H=pack.H*k,t0=now(),last="";c.style.width=W+
"px",this.parts.add(c);let hit=!1,at=null;return onclick&&(c.classList.add("pxm-press"),c.onclick=()=>{hit=onclick(at)}),this._(new Promise(ok=>{this.steps.add(t=>{let q=Math.min(1,
(t-t0)/ms),p=at=path(q),f=Math.floor((t-t0)/1e3*pack.fps(id)),key=f+JSON.stringify(p.o||0),z=p.size||1,s=c.style;if(key!==last&&(last=key,paint(c,pack.W,pack.H,pack.draw(id,f,{shadow:!1,
cycles:1e6,...o,...p.o}))),s.transformOrigin="50% 50%",s.transform=`translate(${crisp(p.x-W/2)}px,${crisp(p.y-H/2)}px) rotate(${p.turn||0}rad) scale(${p.flip?-z:z},${z})`,s.opacity=
p.fade??1,p.cut){let a2=Math.max(0,p.cut[0]-p.x+W/2),b=Math.max(0,p.x+W/2-p.cut[1]);p.flip&&([a2,b]=[b,a2]),s.clipPath=`inset(0 ${b}px 0 ${a2}px)`}return q<1&&!hit?!0:(this.drop(c,
0),ok(),!1)})}))}prop(pic2,x,y,cls=""){let c=el("canvas","pxm-extra "+cls,this.world.layer),k=this.u;paint(c,pic2.w,pic2.h,pic2.px),c.style.width=pic2.w*k+"px",this.parts.add(c);let at=(a2,b,low=0)=>{
c.style.transform=`translate(${crisp(a2-pic2.w*k/2)}px,${crisp(b-pic2.h*k+low)}px)`,c.style.clipPath=low?`inset(0 0 ${low}px)`:""};return at(x,y),{el:c,at,h:pic2.h*k,away:(ms=200)=>this.
drop(c,ms)}}box(x,y,w,h,css){let e2=el("div","pxm-extra",this.world.layer);e2.style.cssText=`width:${w}px;height:${h}px;${css}`,this.parts.add(e2);let at=(a2,b)=>{e2.style.transform=
`translate(${crisp(a2)}px,${crisp(b)}px)`};return at(x,y),{el:e2,at,away:(ms=200)=>this.drop(e2,ms)}}glow(x,y,k=1){let u=this.u*k,e2=this.box(x-210*u,y-190*u,420*u,200*u,"").el;return e2.
classList.add("pxm-back"),e2.style.background="radial-gradient(ellipse 50% 95% at 50% 96%, #ffb05c70, #ff8a3d38 45%, #ff7a3000 72%)",e2.style.opacity=0,e2.style.transition="opacity\
 .9s",e2.offsetWidth,e2.style.opacity=1,()=>{e2.style.opacity=0}}line(color,thick,ends){let e2=el("div","pxm-extra",this.world.layer);e2.style.cssText=`height:${thick}px;background\
:${color};transform-origin:0 50%`,this.parts.add(e2);let step=()=>{let p=ends();if(!p)return this.drop(e2,0),!1;let[a2,b,c,d]=p;return e2.style.width=Math.hypot(c-a2,d-b)+"px",e2.style.
transform=`translate(${a2}px,${b-thick/2}px) rotate(${Math.atan2(d-b,c-a2)}rad)`,!0};step()&&this.steps.add(step)}bit(x,y,{color="#fff",size:size2=6,to=[[0,40,0]],ms=700,delay=0,text:text2,
easing="linear"}={}){if(this.still)return;let e2=el("div",text2?"pxm-extra pxm-shout":"pxm-extra",this.world.layer);text2?(e2.textContent=text2,e2.style.color=color,e2.style.fontSize=
size2+"px"):(e2.style.width=e2.style.height=size2+"px",e2.style.background=color);let at=(dx,dy)=>`translate(${crisp(x+dx-(text2?0:size2/2))}px,${crisp(y+dy-(text2?0:size2/2))}px)${text2?
" translateX(-50%)":""}`;this.parts.add(e2),delay&&(e2.style.opacity=0),e2.animate([{transform:at(0,0),opacity:1},...to.map(([dx,dy,o=1])=>({transform:at(dx,dy),opacity:o}))],{duration:ms,
delay,easing,fill:"both"}).onfinish=()=>this.drop(e2,0)}burst(x,y,colors,n=20,far=90,size2=6){for(let i=0;i<n;i++){let a2=Math.random()*7,v=far*(.4+Math.random()*.6);this.bit(x,y,{
color:one(colors),size:size2,to:[[Math.cos(a2)*v,Math.sin(a2)*v-far*.4],[Math.cos(a2)*v*1.2,Math.sin(a2)*v+far*.7,0]],ms:700+Math.random()*500})}}shade(k=.4){this.dark||(this.dark=
el("div","pxm-extra pxm-shade",this.world.layer),this.parts.add(this.dark),this.dark.offsetWidth),this.dark.style.opacity=k}shake(px=5){this.still||this.world.layer.animate([0,px,-px/
2,px/3,0].map(y=>({transform:`translateY(${y}px)`})),{duration:240})}tick(fn){this.steps.add(fn)}drop(e2,ms=200){if(this.parts.delete(e2),!ms||this.still){e2.remove();return}e2.style.
transition=`opacity ${ms}ms`,e2.style.opacity=0,setTimeout(()=>e2.remove(),ms)}step(t){for(let f of[...this.steps])f(t)||this.steps.delete(f)}close(){if(this.open){this.open=!1,this.
sea?.open&&!this.sea.ebbs&&this.sea.drain(900);for(let t of this.timers)clearInterval(t);this.steps.clear();for(let e2 of[...this.parts])this.drop(e2,e2===this.dark?600:180);for(let g of this.
guests)g.free();for(let off of this.risks)off();for(let l of this.extras)l.alive&&l.leave()}}};var SWING=14,QUICK=330,STARTS=3,DIZZY=7,LOOSE=[9,24],rnd5=(a2,b)=>a2+Math.random()*(b-a2),Shake=class{constructor(pet){this.pet=pet,this.row=0,this.n=0,this.on=!1,this.last=0}move(x,y){
let p=this.far||={x,y},d=[x-p.x,y-p.y],long=Math.hypot(...d);if(long<(this.way?6:SWING))return;let to=[d[0]/long,d[1]/long];if((this.way?to[0]*this.way[0]+to[1]*this.way[1]:1)>-.4)
this.far={x,y};else if(long>SWING)this.far={x,y},this.turn();else return;this.way=to}turn(){let t=now();if(this.row=t-this.last<QUICK?this.row+1:1,this.last=t,this.row<STARTS)return;
let{pet}=this,how=pet.pack.shake||{};this.n++,this.on||(this.on=!0,pet.loop(pet.pick(pet.has("shaken")?"shaken":"drag"),pet.has("shaken")?{}:{rate:1.8}),this.n===1&&(this.loot=pet.
world.lucky(1/8)?"coin":"",pet.world.count(pet,"shaken"),pet.world.together.gape(pet))),how.flicker&&pet.pack.colours.length>1&&(this.colour=one(pet.pack.colours.filter(c=>c.id!==this.
colour)).id,pet.player.dress=pet.pack.dress(pet.wears,this.colour),pet.player.redraw=!0),how.bits&&this.crumbs(how.bits,how.from),LOOSE.includes(this.n)&&this.spill(how)}step(){this.
on&&now()-this.last>QUICK&&(this.on=!1,this.calm(),this.pet.loop(this.pet.pick("drag")))}calm(){this.colour&&(this.colour="",this.pet.player.dress=this.pet.pack.dress(this.pet.wears,
this.pet.colour),this.pet.player.redraw=!0)}get dizzy(){return this.n>=DIZZY}spot(from){let p=this.pet,{mouth:mouth2,feet,body}=p.pack;return from==="mouth"&&mouth2?[p.x+(mouth2[0]-
feet.x)*p.cell*(p.mirrored?-1:1),p.y-(feet.y-mouth2[1])*p.cell]:[p.x+rnd5(-.4,.4)*body.w*p.cell,p.y-rnd5(.2,.8)*body.h*p.cell]}crumbs(colours,from){let stage=this.pet.scene,u=this.
pet.world.unit;if(stage)for(let i=0;i<3;i++){let side=rnd5(-1,1)*26*u;stage.bit(...this.spot(from),{color:one(colours),size:Math.round(rnd5(1,2.4))*u,to:[[side*.6,-rnd5(4,14)*u],[side,
rnd5(8,20)*u],[side*1.2,rnd5(50,80)*u,0]],ms:rnd5(500,800)})}}spill({out,from}){let p=this.pet,w=p.world,[x,y]=this.spot(from),s=w.standing(p).filter(q=>!q.hang&&x>=q.x0&&x<=q.x1&&
q.y>=p.y-4).sort((a2,b)=>a2.y-b.y)[0];if(!s)return;let fall={on:s.key,x,alt:w.still?0:Math.max(1,s.y-y)},t;if(this.loot==="coin")this.loot="",w.save.purse.found++,w.store(),w.count(
p,"coin"),t=w.things.coin(p,x,fall);else{let l=p.pack.things.filter(q=>out?out.includes(q.id):!0);if(!w.settings.things||!l.length||!out&&this.n>LOOSE[0])return;t=w.things.drop(p,one(
l),fall)}w.still||([t.v,t.vx]=[-260,rnd5(-90,90)])}async after(){let p=this.pet,how=p.pack.shake||{};await p.act(p.has("woozy")?"woozy":"failed"),how.after&&await p.play(one(how.after))}},
hold=async pet=>{pet.scene=new Scene(pet),await NEVER};var RUNUP=1.4,GRAVITY2=2600,THROW=1500,ROAM={none:0,little:.16,some:.45,lots:1},OFTEN={never:0,rarely:.05,sometimes:.13,often:.3},PAUSE={none:11e3,little:11e3,some:7e3,lots:3500},BRIEF=[
"done","tap","tickle","failed","thanks","thinking","full","meet"],COIN_AT=34.5,Pet=class{constructor(world,pack){Object.assign(this,{world,pack,id:pack.id,x:0,y:0,dir:1,sink:0,side:0,
size:1,on:"",run:0,busy:"",status:"idle",asleep:!1,air:!1,gone:!1,held:!1,fresh:!0,taps:0,meals:0,moves:[],bubble:null,scene:null,asking:null}),this.root=el("div","pxm-pet",world.layer),
this.canvas=el("canvas","pxm-art",this.root),this.canvas.ariaHidden="true",this.hit=el("button","pxm-hit",this.root),this.more=el("button","pxm-more",this.root),this.more.tabIndex=
-1,el("i","",this.more).textContent="⋯",this.player=new Animator(pack,this.canvas,()=>world.still),this.player.begun=()=>world.sounds.prepare(pack,this.player.id),this.player.heard=
(from,to)=>world.sounds.frames(this,from,to),this.nextAt=now()+4e3,this.dressUp(),this.pointer(),this.arrive()}get own(){return this.world.save.pets[this.id]}get name(){return this.
own.name||this.pack.name}get peckish(){return hungry(this.own,this.world.settings)}get level(){return levelOf(this.own.xp)}get cell(){return this.world.unit*this.size}get high(){return(this.
roof?this.pack.body.h:this.tall)*this.cell}get reach(){return(this.pack.body.reach??this.pack.body.w*.625)*this.cell}get lays(){return this.pack.body.lays?this.pack.body.lays*this.
cell:this.reach}get half(){return this.pack.body.w/2*this.cell}get ground(){return this.world.surface(this.on)||this.fallback()}get key(){return this.ground.key}get roof(){return!this.
air&&!!this.ground.hang}fallback(){let l=this.world.reach(this).filter(s=>!s.hang),free=l.filter(s=>this.world.roomy(this,s));for(let q of[free,l]){let s=q.find(x=>x.place===this.own.
place)||q.find(x=>!x.high);if(s)return s}return this.world.surface("floor")}shelf(){let s=this.ground;return s.hang||s.high?this.world.reach(this).find(q=>!q.hang&&!q.high)||this.world.
surface("floor"):s}range(s=this.ground){let a2=s.x0+this.half,b=s.x1-this.half;return a2<b?[a2,b]:[(s.x0+s.x1)/2,(s.x0+s.x1)/2]}homeX(s=this.ground){let[a2,b]=this.range(s),mine=this.
world.pets.indexOf(this),along2=this.world.pets.slice(0,Math.max(0,mine)).reduce((sum,p)=>sum+p.half+this.half+14*this.world.unit,0),side=this.world.settings.side,at=this.own.at;return at!==
null&&s.place===this.own.place?a2+(b-a2)*at:side==="middle"?clamp((a2+b)/2+along2,a2,b):(side==="auto"?this.world.homeSide(s.place):side)==="left"?Math.min(b,a2+18+along2):Math.max(
a2,b-18-along2)}free(x,s=this.ground){let w=this.world;return w.covers(this,x,s)||w.crowded(this,x,s)?w.clear(this,s,x)??(s.key===this.key?this.room(x):x):x}get bound(){return this.
way?.key===(this.heading||this.on)?this.way.x:this.x}room(x=this.x){let[a2,b]=this.range(),l=this.world.pets.filter(q=>q!==this&&!q.gone&&(q.heading||q.on)===this.key),gap=at=>l.reduce(
(n,q)=>Math.min(n,Math.abs(q.bound-at)/(q.half+this.half)),.95),best=clamp(x,a2,b),most=gap(best);for(let d=8;most<.95&&d<b-a2;d+=8)for(let at of[x-d,x+d])at>=a2&&at<=b&&gap(at)>most+
.02&&(best=at,most=gap(at));return best}async settle(){if(this.status!=="idle"||this.roof||this.air)return;let x=this.room(ROAM[this.world.settings.wander]>.2?this.x:this.homeX());
Math.abs(x-this.x)>8&&await this.walk(x)}arrive(){let s=this.fallback();this.on=s.key,this.heading="",this.x=this.free(this.homeX(s),s),this.y=s.y,this.go(async()=>{this.world.still||
(this.y=s.y-120,this.air=!0,await this.fall(0,0,s.key)),await this.act("hello")},"hello")}stay(){let s=this.ground,[a2,b]=this.range(s);this.stray=0,this.own.place=s.place,this.perched=
now()+(s.high||s.hang?6e5:0),this.own.at=b>a2?clamp((this.x-a2)/(b-a2),0,1):0,this.world.store()}get answers(){return this.asked||!!this.held||["tap","drop"].includes(this.busy)||this.
pack.foods.some(f=>f.eat===this.player.id)}async go(fn,busy="act"){this.heading="";let r2=++this.run,dozing=this.asleep;if(this.moves=[],this.way=null,this.scene?.close(),this.scene=
null,this.busy=busy,this.asked=!1,this.clumsy=void 0,this.cast=null,this.item=null,this.played&&this.costume(),this.asleep=!1,this.leaving=!1,this.root.classList.remove("pxm-asleep"),
busy!=="held"){if(await this.recover(),r2!==this.run)return;dozing&&!["tap","sleep","thrown"].includes(busy)&&await this.act("waking",{rate:1.5})}try{await fn()}catch(e2){console.error(
"pixel mascots:",e2)}r2!==this.run||this.world.gone||(this.scene?.close(),this.scene=null,await this.recover(),this.busy="",this.nextAt=now()+PAUSE[this.world.settings.wander]*(.6+
Math.random()*.9),this.status!=="idle"&&busy!=="work"?this.go(()=>this.work(),"work"):this.rest())}async recover(){this.size=1,this.air&&!this.world.water?.holds(this)&&await this.
fall(),this.gone&&(this.gone=!1,this.sink=1),this.side?await this.enter(this.side):this.sink&&(this.loop(this.idle()),await this.rise())}_(p){let r2=this.run;return Promise.resolve(
p).then(v=>r2===this.run&&!this.world.gone?v:NEVER)}wait(ms){return this._(new Promise(ok=>setTimeout(ok,ms)))}over(ms,fn){return this._(new Promise(ok=>{this.moves.push({t0:now(),
ms:this.world.still?1:ms,fn,ok})}))}every(tick){return this._(new Promise(ok=>{this.moves.push({tick,ok})}))}each(frames){return this._(new Promise(ok=>{this.moves.push({frames,ok})}))}has(state){
return!!(this.roof?this.pack.hang?.states[state]:this.pack.states[state])}pick(state){return one(this.roof&&this.pack.hang?.states[state]||this.pack.states[state]||this.pack.states.
idle)}idle(){return this.pick(this.world.calm()?"quiet":"idle")}rest(){this.world.gone||this.loop(this.idle())}loop(id,o={}){this.player.play(id,{dir:this.dir,...o,cycles:0})}async play(id,o={}){
this.pack.chains?.[this.player.id]?.includes(id)||await this.away(),this.seen(id),await this._(this.player.play(id,{dir:this.dir,...o}))}away(){return this.player.finish()?this._(new Promise(
ok=>{this.player.done=ok})):this._()}act(state,o){let id=this.pick(state);return this.cast&&BRIEF.includes(state)&&(o={rate:clamp(this.pack.total(id)/this.pack.fps(id)/3.2,1,1.8),...o}),
this.play(id,o)}seen(id){this.world.watched[this.id].has(id)&&this.world.count(this,"anim:"+id)}async walk(x,kind){let s=this.ground,[a2,b]=this.range(s);x=clamp(x,a2,b);let far=Math.
abs(x-this.x);if(far<5)return;if(this.world.still){this.x=x;return}this.way={key:s.key,x};let P=this.pack,m=this.roof?P.hang.walk:P.moves[kind]||far>260&&!kind&&P.moves.run||P.moves.
walk;await this.away(),await this.stride(x,m)}slide(key,to){if(this.way?.key===key&&(this.way.x=to(this.way.x,this.half)),this.held||this.air||this.on!==key)return;let x=this.x;this.
x=to(x,this.half),this.scene?.busy?(this.moved=(this.moved||0)+Math.abs(this.x-x),this.moved>24&&this.go(()=>this.back())):this.moved=0}async stride(x,m){if(Math.abs(x-this.x)<1)return;
this.dir=x>this.x?1:-1;let way=this.way={key:this.on,x},goal=()=>this.side||this.leaving||this.air?way.x:clamp(way.x,...this.range()),ice=this.world.together.ice;for(let slips=!0;slips;)
this.loop(m.id,{rate:m.rate,item:this.item}),slips=!1,await this.each(n=>{let left=goal()-this.x,d=Math.min(Math.abs(left),m.speed*this.cell*Math.min(n,4));return this.x+=Math.sign(
left)*d,m.ice?ice.lay(this):slips=ice.under(this),slips||Math.abs(goal()-this.x)<1}),slips&&await ice.slip(this);this.way===way&&(this.way=null);let r2=this.run,at=this.x;setTimeout(
()=>{r2===this.run&&this.player.id===m.id&&!this.item&&!this.air&&!this.side&&!this.gone&&!this.leaving&&Math.abs(this.x-at)<1&&this.rest()},150)}get aside(){return!this.world.still&&
!this.roof&&!this.air&&!!this.world.surface(this.on)&&this.world.mode()==="off"}get nearer(){let s=this.ground;return this.x-s.x0<s.x1-this.x?-1:1}past(side){let s=this.ground;return side>
0?s.x1+this.half+10*this.cell:s.x0-this.half-10*this.cell}ledge(side){let s=this.ground;return s.key!=="floor"&&(side>0?s.x1<this.world.layer.clientWidth-12:s.x0>12)}loopLeap(){this.
loop(this.item?this.pack.moves.carry.id:this.pack.states.leap?this.pick("leap"):this.pick("air"),{item:this.item})}async exit(){let side=this.nearer,m=this.pack.moves;if(await this.
away(),this.ledge(side)){await this.leapOut(side);return}this.side=side,await this.stride(this.past(side),this.item&&m.carry||Math.abs(this.past(side)-this.x)>260&&m.run||m.walk),this.
gone=!0,this.sink=1,this.side=0,this.x=clamp(this.x,...this.range())}async leapOut(side){let s=this.ground,w=this.world.layer,P=this.pack,edge2=side>0?s.x1:s.x0;this.leaving=!0;let wings=this.
flies&&!this.item,to=edge2-side*(this.half*.5+(wings?this.runup:0));if((to-this.x)*side>0&&await this.stride(to,P.moves.run&&Math.abs(edge2-this.x)>200?P.moves.run:P.moves.walk),this.
dir=side,wings)await this.flap(side>0?w.clientWidth+this.half*2:-this.half*2,Math.max(this.high*1.2,s.y-180));else{let vy=-560;this.loopLeap(),!this.item&&this.pack.states.leap&&await this.
wait(420),this.leaving=!1,this.air=!0,this.on="";let end=w.clientHeight+this.high*1.3;await this.every(dt=>(vy+=GRAVITY2*dt,this.y+=vy*dt,this.x+=side*210*dt,this.y>end))}this.gone=
!0,this.sink=1,this.land(s,this.x)}async leapIn(side){let s=this.ground,w=this.world.layer,[a2,b]=this.range(s),x1=side>0?b-6:a2+6,x0=clamp(x1+side*(this.half+70),this.half,Math.max(
this.half,w.clientWidth-this.half)),y0=w.clientHeight+this.high*1.2,item=this.item;if(this.sink=0,this.gone=!1,this.player.forget(),this.air=!0,this.on="",this.dir=-side,this.flies&&
!item)this.x=side>0?w.clientWidth+this.half*2:-this.half*2,this.y=Math.max(this.high*1.2,s.y-180),await this.flap(x1,s.y);else{this.x=x0,this.y=y0,this.loop(item?this.pack.moves.carry.
id:this.pick("air"),{item});let up=34*this.world.unit;await this.over(clamp(300+Math.sqrt(y0-s.y)*24,460,1e3),t=>{let k=1-t;this.x=lerp(x0,x1,t),this.y=s.y-up*hill(Math.min(1,k*1.6))+
(y0-s.y)*Math.max(0,k*1.25-.25)**2})}this.land(s,x1),item||await this.touch()}get flies(){return!!this.pack.moves.fly&&!this.world.still}get runup(){let l=this.pack.lifts;return l?.
run===void 0?0:(l.at-l.run)*this.pack.moves.run.speed*this.cell}async flap(to,y){let way=typeof to=="object"?to:{x:to},m=this.pack.moves.fly,l=this.pack.lifts,s=this.air?null:this.
ground;Math.abs(way.x-this.x)>4&&(this.dir=way.x>this.x?1:-1);let ahead=s&&(this.dir>0?s.x1-this.x:this.x-s.x0);await this.away(),this.leaving=!1,this.air=!0,this.on="";let up=!1,pace=0;
l&&s&&this.has("takeoff")&&ahead>=this.runup?(this.act("takeoff",{rate:RUNUP}).then(()=>up&&this.loop(m.id)),await this.each(n=>{let f=this.player.f;return l.run!==void 0&&f>l.run&&
(this.x+=this.dir*this.pack.moves.run.speed*this.cell*Math.min(n,4)),f>=l.at}),up=!0,pace=this.runup?this.pack.moves.run.speed*this.cell*this.pack.fps("takeoff")*RUNUP:0):this.loop(
m.id);let x0=this.x,y0=this.y,far=Math.hypot(way.x-x0,y-y0),high=Math.min(60*this.world.unit,far*.25),time=clamp(far/(m.speed*this.cell*this.pack.fps(m.id)*1.6),up?1.3:.5,5),push=Math.
min(2.5,pace*time/Math.max(1,Math.abs(way.x-x0)));await this.over(1e3*time,t=>{let k=ease(t);this.x=lerp(x0,way.x,t*t*(3-2*t)+push*t*(1-t)**2),this.y=Math.max(this.high*1.05,lerp(y0,
y,k)-high*hill(k)+3*this.cell*Math.sin(t*far*.03)*hill(t))}),up=!1}async enter(side=0){let[a2,b]=this.range(),to=clamp(this.x,a2,b),m=this.pack.moves;if(!side&&this.ledge(this.nearer)){
side=this.nearer,await this.leapIn(side);let near2=110+this.half;await this.stride(side>0?Math.max(to,b-near2):Math.min(to,a2+near2),this.item?m.carry:m.walk),this.item||this.loop(
this.idle());return}side||(side=this.nearer,this.x=this.past(side)),this.side=side,this.sink=0,this.gone=!1;let far=150;await this.stride(side>0?Math.max(to,b-far):Math.min(to,a2+far),
this.item?m.carry:m.walk),this.side=0,this.item||this.loop(this.idle())}duck(){if(this.aside&&!this.sink)return this.exit();let a2=this.sink;return this.air=!1,this.over(340*(1-a2),
t=>{this.sink=lerp(a2,1,t)}).then(v=>(this.gone=!0,v))}rise(){if(this.aside&&this.sink===1)return this.enter();let a2=this.sink;return this.gone=!1,this.over(340*a2,t=>{this.sink=lerp(
a2,0,t)})}async fall(vx=0,vy=0,onto=null,wings=1/0){let w=this.world,was=this.on;if(onto===!1?onto="":onto||=this.air?this.hopped:this.on&&!this.ground.hang?this.on:"",this.hopped=
onto,this.air=!0,this.side=0,this.on="",w.still){this.land(this.fallback(),this.x);return}this.loop(this.pick("air"));let bounced=!1,flies=!1,s=null;if(await this.every(dt=>{let before=this.
y,wide=w.layer.clientWidth,low=w.layer.clientHeight;vy+=GRAVITY2*dt,this.y+=vy*dt,this.x+=vx*dt,(this.x<this.half||this.x>wide-this.half)&&(Math.abs(vx)>900&&this.meet("wall"),this.
x=clamp(this.x,this.half,wide-this.half),vx*=-.45);let home=onto&&w.surface(onto);if(home){let[a2,b]=this.range(home);(this.x<a2||this.x>b)&&(this.x=clamp(this.x,a2,b),vx*=-.45)}return this.
y<-this.pack.body.h*this.cell*1.5&&vy<-200&&this.meet("space"),s=w.standing(this).filter(q=>!q.hang&&(!home||q.key===onto)&&this.x>=q.x0-4&&this.x<=q.x1+4&&before<=q.y+3&&this.y>=q.
y).sort((a2,b)=>a2.y-b.y)[0]||null,!s&&this.y<low?flies=vy>wings&&!this.met&&this.y>this.high*1.3&&this.above()>this.high*.8:(this.y=s?s.y:low,vy<900||bounced?!0:(bounced=!0,vy*=-.22,
vx*=.4,this.pack.heavy&&w.quake(this,this.pack.heavy,!1,s?.key||"floor"),!1))}),flies){await this.remember(vx,vy);return}s?this.land(s,this.x):this.land(w.surface("floor"),this.x),
was&&was!==this.on&&(this.stray=now()+5e3+Math.random()*9e3),await this.touch(),!s&&!w.standing(this).includes(this.ground)&&await this.jump(this.fallback())}above(){let l=this.world.
standing(this).filter(s=>!s.hang&&this.x>=s.x0&&this.x<=s.x1&&s.y>=this.y);return Math.min(this.world.layer.clientHeight,...l.map(s=>s.y))-this.y}async remember(vx,vy){let w=this.world,
m=this.pack.moves.fly,{lines}=this.pack.recalls,t0=now();Math.abs(vx)>60&&(this.dir=Math.sign(vx)),this.loop(m.id,{rate:1.8}),await this.every(dt=>(vy+=(-110*w.unit-vy)*Math.min(1,
dt*9),vx*=Math.exp(-dt*3),this.y+=vy*dt,this.x=clamp(this.x+vx*dt,this.half,w.layer.clientWidth-this.half),now()-t0>650)),lines&&this.say(one(lines),null,2200),this.loop(m.id);let l=w.
standing(this).filter(s2=>!s2.hang),stays=w.settings.wander==="none",below=l.filter(s2=>this.x>=s2.x0&&this.x<=s2.x1&&s2.y>=this.y).sort((a2,b)=>a2.y-b.y)[0],s=stays&&below||one(l)||
this.fallback();await this.wing(s,this.free(this.x+this.dir*(stays?40:90+Math.random()*260),s))}async wing(s,x){let way=this.way={key:s.key,x:clamp(x,...this.range(s))};this.heading=
s.key,await this.flap(way,s.y),this.land(this.world.surface(s.key)||s,way.x),this.way=null,await this.touch(this.pack.states.touchdown?"touchdown":"land")}async drop(){if(this.world.
still){let to=this.fallback();this.land(to,this.free(this.homeX(to),to));return}await this.fall(),this.world.standing(this).some(q=>q.key===this.key)||await this.jump(this.fallback())}touch(state="\
land"){return this._(Promise.race([this.act(state,{rate:1.5}),this.wait(1200)]))}land(s,x=this.x){let[a2,b]=this.range(s);this.on!==s.key&&(this.since=now()),this.on=s.key,this.hopped=
"",this.stray=0,this.heading="",this.air=!1,this.side=0,this.x=clamp(x,a2,b),this.y=s.y}async jump(s,x,{anim,high}={}){if(!s)return;let[a2,b]=this.range(s),x0=this.x,y0=this.roof?this.
y+this.pack.body.h*this.cell:this.y,hang=!!s.hang;if(x=clamp(x??this.x,a2,b),this.world.still){this.land(s,x);return}let way=this.way={key:s.key,x};if(this.heading=s.key,await this.
away(),Math.abs(x-x0)>4&&(this.dir=x>x0?1:-1),this.flies&&!anim&&!hang&&(Math.abs(x-x0)>220||y0-s.y>90)){await this.wing(s,x);return}this.air=!0,this.on="",this.loop(anim||(hang?this.
pack.hang.up:this.pick("air")));let y1=hang?s.y+this.pack.body.h*this.cell:s.y,up=hang?10:high??Math.max(46,(y0-y1)*.25+46);await this.over(1e3*clamp(Math.hypot(x-x0,y1-y0)/700,.42,
1),t=>{this.x=lerp(x0,way.x,t),this.y=lerp(y0,y1,t)-up*hill(t)}),this.land(this.world.surface(s.key)||s,way.x),this.way=null,hang?await this.act("tap"):anim||(this.pack.heavy&&this.
world.quake(this,this.pack.heavy*.5),await this.touch())}async down(){this.roof&&await this.fall()}react(status){let was=this.status;if(status!==was&&(this.status=status,!(this.held||
(this.busy==="moment"||this.busy==="secret")&&status!=="waiting"))){if(status==="idle"){this.busy==="work"&&this.go(async()=>{was==="subagents"&&await this.act("thanks")});return}(this.
busy!=="work"||status==="waiting"||was==="waiting")&&this.go(()=>this.work(),"work")}}async work(){for(let last="";this.status!=="idle";){let now_=this.status;this.has(now_)||await this.
down(),now_==="subagents"&&last!==now_&&await this.act("calling"),last=now_;let id=this.pick(now_),P=this.pack,once=P.total(id)/P.fps(id),each=(P.total(id)-P.intro(id)-P.outro(id))/
P.fps(id);await this.play(id,{cycles:P.anims[id].once?1:Math.max(1,Math.round((5-once)/each)+1)})}}async back(){this.status!=="idle"&&(this.busy="work",await this.work())}moment(kind,news){
this.held||this.air||!this.pack.states[kind]||this.go(async()=>{this.has(kind)||await this.down(),await this.act(kind),news&&(this.say(news),await this.wait(600)),await this.back()},
"moment")}think(t){let w=this.world,s=w.settings;if(this.held||this.air||w.water?.has(this))return;let there=w.surface(this.on),story=["secret","moment"].includes(this.busy);if(this.
lostAt=this.on&&!there?this.lostAt||t:0,this.on&&!w.standing(this).some(q=>q.key===this.on)&&(!story||!there&&t-this.lostAt>250)){let to=this.fallback();if(!there&&(this.gone||this.
sink||this.side)){this.on=to.key,this.x=clamp(this.x,...this.range(to)),this.go(()=>this.back());return}if(to.key!==this.on){this.go(async()=>{w.surface(this.on)?await this.jump(to):
await this.drop()});return}}if(!this.asleep&&t-(this.ate??=t)>=6e4&&(this.ate=t,this.own.empty<HUNGRY&&(this.own.empty++,w.store())),this.makeWay(t)||this.busy||this.status!=="idle"||
t<this.nextAt)return;if(s.sleep&&t-w.touched>s.sleep*6e4){if(!w.calm()&&!w.still&&w.together.rouse(this))return;this.sleep();return}if(this.nextAt=t+2e3,w.calm()||w.still)return;let roam=ROAM[s.
wander],lost=this.stray&&t>this.stray,old=one([...w.things.set].filter(q=>!q.by&&q.surface===this.key&&t-q.born>15e3));if(lost){let l=w.reach(this).filter(q=>q.key!==this.on&&!q.hang),
to=roam>0?one(l.filter(q=>w.roomy(this,q)))||one(l):this.fallback();if(this.stray=0,to&&to.key!==this.on){this.go(()=>this.jump(to,roam>0?this.x:this.free(this.homeX(to),to)));return}}
let due=this.due(t);if(due){due.tried=t,this.use(due);return}let p=Math.random(),may=(chance,ok=!0)=>ok?(p-=chance,p<0):!1;may(.2,this.peckish&&this.has("hungry"))?this.go(()=>this.
act("hungry")):may(OFTEN[s.surprises],!w.together.showing(this))?this.secret():may(.2,w.things.size<s.things)?this.fetch():may(.12,w.pets.length>1&&roam>0)?w.together.any(this):may(
.14,!!old)?this.use(old):may(.3,roam>0)?this.stroll(roam):this.idly()}due(t){let w=this.world,wait=Math.min(75e3,(w.settings.tidy||5)*3e4);return[...w.things.set].find(q=>{let age=t-
q.born,here=q.surface===this.key;return q.by||age<wait||t-(q.tried||0)<15e3||!w.surface(q.surface)?!1:q.pet===this?here||w.reach(this).some(s=>s.key===q.surface):here&&age>wait*1.5})}makeWay(t){
if(this.busy&&!["work","sleep","hello"].includes(this.busy)||this.gone)return this.inWay=0,!1;if(t-(this.lookedAt||0)<600)return!1;this.lookedAt=t;let w=this.world,s=this.ground;if(!w.
covers(this,this.x,s)&&!(this!==w.pets[0]&&w.crowded(this,this.x,s)))return this.inWay=0,!1;if(this.inWay||=t,t-this.inWay<600)return!1;let x=w.clear(this,s),full=this!==w.pets[0]&&
!w.roomy(this,s);if(this.inWay=x===void 0?t+8e3:0,(x===void 0||full)&&!s.hang){let to=w.reach(this).find(q=>q.key!==s.key&&!q.hang&&w.roomy(this,q)&&w.clear(this,q,this.x)!==void 0);
if(to)return this.go(async()=>{await this.jump(to,w.clear(this,to,this.x)),await this.back()}),!0}return x===void 0||Math.abs(x-this.x)<5?!1:(this.go(async()=>{await this.walk(x),await this.
back()}),!0)}idly(){let l=Object.values(this.pack.moments||{});!l.length||this.roof||Math.random()<.85?this.go(()=>this.act("moment")):this.go(async()=>{let stage=this.scene=new Scene(
this);await stage._(one(l)(stage))})}sleep(){this.go(async()=>{this.asleep=!0,this.root.classList.add("pxm-asleep"),this.loop(this.pick("asleep")),await NEVER},"sleep")}stroll(k){this.
go(async()=>{let w=this.world,others=now()<this.perched?[]:w.reach(this).filter(s2=>s2.key!==this.on&&(s2.hang||w.roomy(this,s2))),up=others.filter(s2=>s2.high||s2.hang),far=this.flies||
this.pack.hang?.3:.15;if(others.length&&Math.random()<(k===1?.4:k>.4?Math.max(.24,far):.08)+(now()-this.since>6e4?k*.8:0)){let s2=one(up.length&&Math.random()<.6?up:others);await this.
jump(s2,clamp(this.x,s2.x0,s2.x1)),(s2.high||s2.hang)&&(this.perched=now()+9e4+Math.random()*18e4)}let s=this.ground,[a2,b]=this.range(s),home=this.homeX(s),x=home;for(let i=0;i<8&&
(Math.abs(x-this.x)<60||w.covers(this,x,s));i++)x=clamp(home+(Math.random()-.5)*2*(b-a2)*k,a2,b);let odd=Object.keys(this.pack.moves).filter(m=>{let q=this.pack.moves[m];return!["w\
alk","run","carry"].includes(m)&&!q.hidden&&allowed(q,this.level)&&(!q.wear||has(this.wears,q.wear))});await this.walk(this.free(x),this.roof||!odd.length||Math.random()<.7?void 0:
one(odd))})}muted(id){return this.own.secrets.includes(id)&&this.world.settings.muted.includes(`${this.id}:${id}`)}secrets(){let w=this.world;return this.pack.secrets.filter(s=>!s.
on&&!this.muted(s.id)&&allowed(s,this.level)&&(!s.wear||has(this.wears,s.wear))&&(!s.needs||s.needs!=="ceiling"||w.above(this.x)))}secret(id,turn){let w=this.world,l=this.secrets(),
fresh=l.filter(s2=>!this.own.secrets.includes(s2.id)),s=id?this.pack.secrets.find(x=>x.id===id):fresh.length&&Math.random()<.7?one(fresh):one(l);s&&(this.go(async()=>{this.roof&&!s.
anywhere&&await this.down(),!s.byHand&&!this.roof&&w.crowded(this,this.x,this.ground)&&await this.walk(this.free(this.x));let stage=this.scene=new Scene(this),found=()=>{stage.open&&
this.world.found(this,s)},soon=s.byHand?0:setTimeout(found,5e3);stage.found=found,stage.secret=s,turn||=w.together.turn(this,s),turn||w.together.onStage(this,stage),turn?await stage.
_(w.together.twist(stage,turn)):typeof s.play=="function"?await stage._(s.play(stage)):await this.play(s.play||s.id),clearTimeout(soon),s.byHand||found()},"secret"),this.asked=!!id&&
!turn)}special(id){let a2=this.pack.acts?.find(x=>x.id===id);a2&&(this.go(async()=>{await this.down();let stage=this.scene=new Scene(this);typeof a2.play=="function"?await stage._(
a2.play(stage)):await this.play(a2.play)}),this.asked=!0)}meet(what){let s=this.pack.secrets.find(x=>x.on===what);s&&allowed(s,this.level)&&!this.muted(s.id)&&(this.met=s,this.world.
found(this,s))}trick(){let l=this.own.secrets.filter(id=>!this.muted(id)&&!this.pack.secrets.find(s=>s.id===id).on);l.length&&Math.random()<.5?this.secret(one(l)):this.idly()}coin(text2){
this.go(async()=>{await this.down();let w=this.world,far=(this.pack.coinAt??COIN_AT)*this.cell,[a2,b]=this.range();this.pack.turn!=="dir"?await this.walk(clamp(this.x,a2,Math.max(a2,
b-far))):(this.x+this.dir*far>b||this.x+this.dir*far<a2)&&(this.dir*=-1);let side=this.pack.turn==="dir"?this.dir:1;this.dir=side,await this.act(this.has("coin")?"coin":"give"),this.
dir=side,w.things.coin(this,this.x+this.dir*far),this.say(text2,()=>w.onPanel(this.id,"looks"),5e3,null,coinIcon),await this.act("done")},"moment")}fetch(id){if(!id&&this.world.lucky())
return this.world.coin(this,this.world.t("coinFound"));this.go(async()=>{await this.down();let w=this.world,t=this.pack.things.find(x=>x.id===id)||one(this.pack.things),[a2,b]=this.
range(),from=this.x,left=from-a2<b-from,room=(b-a2)*Math.max(.12,ROAM[w.settings.wander]*.5),side=this.pack.turn==="dir"||left?1:-1,fits2=x=>w.things.room(x+side*this.lays,this.ground)-
side*this.lays;await this.walk(left?a2:b,"run"),await this.duck(),await this.wait(700),this.dir=left?1:-1,this.item=t.id,this.loop(this.pack.moves.carry.id,{item:t.id}),await this.
rise(),await this.walk(clamp(fits2(this.free(clamp(from+(left?1:-1)*Math.random()*room,a2+20,b-20))),a2,b),"carry"),this.dir=side,this.item=null,await this._(this.player.play(this.
pick("give"),{item:t.id,dir:this.dir})),w.things.drop(this,t)})}use(t){if(!t.live)return;let own2=this.pack.things.find(x=>x.id===t.thing.id);if(!own2){this.world.together.fiddle(this,
t);return}this.go(async()=>{let w=this.world,k=own2,s=w.surface(t.surface);await this.down(),s&&this.key!==s.key&&await this.jump(s);let[a2,b]=this.range(),far=this.pack.body.reach?
this.reach:this.half+6,fits2=k2=>t.x+k2*far>=a2-4&&t.x+k2*far<=b+4,back2=this.pack.turn==="dir"||this.x<t.x?-1:1;if(!fits2(back2)&&fits2(-back2)&&(back2=-back2),await this.walk(t.x+
back2*far),!t.live||t.by)return;if(this.dir=t.x>this.x?1:-1,w.count(this,"item:"+k.id),w.earn(this,"thing"),w.things.lift(t),k.gives==="friend"){w.crew.friend(this,t.x),await this.
act("tap");return}let grab=this.pack.states.take;if(grab&&!k.quick&&await this._(this.player.play(one(grab),{item:k.id,dir:this.dir})),typeof k.use=="function"){let stage=this.scene=
new Scene(this);await stage._(k.use(stage,t.x))}else await this._(this.player.play(k.use,{skip:!0,item:k.id,dir:this.dir}));k.gives==="snack"?this.say(w.snack(this)):k.says&&this.say(
one(this.pack.sayings),null,6e3)})}feed(id){let f=this.pack.foods.find(x=>x.id===id),own2=this.own;if(!f||!own2.snacks[id]||this.held)return!1;let wanted=this.peckish;return own2.snacks[id]--,
own2.empty=0,this.meals++,this.world.store(),this.go(async()=>{await this.down();let w=this.world,[a2,b]=this.range(),side=this.pack.turn==="dir"&&this.x+this.half*2.2<b?1:this.x+this.
half*2.2>b?-1:1,t=w.things.drop(this,f,{x:clamp(this.x+side*this.half*1.6,a2,b),falls:!0,meal:!0});await this.wait(w.still?0:650),await this.walk(t.x-side*(this.pack.body.reach?this.
reach:this.half*.9)),this.dir=side,w.things.lift(t),await this._(this.player.play(f.eat,{item:f.id,dir:side,skip:f.skip})),w.count(this,"feed"),w.count(this,"feed:"+f.id),w.earn(this,
"fed"),f.after&&await this.play(f.after),(wanted||this.meals%3===0)&&await this.act("full")}),!0}growUp(level,coins){this.go(async()=>{this.has("growing")||await this.down(),await this.
act("growing");for(let k of[1.12,1,1.18,1])this.size=this.world.still?1:k,await this.wait(90);this.say(this.world.t(coins?"levelCoins":"level",{n:level,coins}),()=>this.world.onPanel(
this.id,coins?"looks":"care"),9e3,null,coins?coinIcon:""),await this.act("done"),await this.back()},"moment")}dressUp(){this.hit.ariaLabel=this.more.ariaLabel=this.world.t("open",{
name:this.name});let s=this.world.settings,wear=wearing(this.pack,this.own,s),colour=coloured(this.pack,this.own,s);wear===this.wears&&colour===this.colour||(this.wears=wear,this.colour=
colour,this.player.dress=this.pack.dress(wear,colour),this.measure(),this.player.redraw=!0)}costume(wear){this.played=!!wear,this.player.dress=this.pack.dress(wear||this.wears,this.
colour),this.player.redraw=!0}measure(){let p=this.pack,id=p.states.idle[0],px=p.draw(id,Math.min(6,p.total(id)-1),this.player.dress),half=Math.round(p.body.w*.35),top=0;scan:for(;top<
p.feet.y;top++)for(let x=p.feet.x-half;x<=p.feet.x+half;x++)if(px[top*p.W+x])break scan;this.tall=clamp(p.feet.y-top,p.body.h*.6,p.body.h+16)}renew(){this.meals=0,this.dressUp(),this.
go(()=>this.act("hello"),"hello")}say(text2,act,ms=4500,about=null,pic2=""){if(this.dead||this.asking&&!about||(this.hush(),!this.world.settings.bubbles&&!act))return;this.asking=about;
let b=el(act?"button":"div","pxm-say",this.world.layer);act?b.onclick=()=>{act(),this.hush()}:b.setAttribute("role","status"),b.textContent=text2,pic2&&b.prepend(Object.assign(el("\
img","pxm-pic"),{src:pic2,alt:""})),this.bubble=b,ms&&setTimeout(()=>{this.bubble===b&&(about&&(this.world.answered=about),this.hush())},ms),this.placeBubble()}hush(){let b=this.bubble;
this.bubble=null,this.asking=null,b&&(b.classList.add("pxm-fade"),setTimeout(()=>b.remove(),200))}get silent(){return this.gone||this.held||!!this.side||this.sink>.5}bubbleAt(x,s){
let b=this.bubble,w=this.world.layer.clientWidth,wide=b.offsetWidth,high=b.offsetHeight,body=this.high*(1-this.sink),hang=!!s?.hang,top=s?s.y:this.y,fit=v=>clamp(v,6,Math.max(6,w-wide-
6)),free=l2=>l2>=6&&l2+wide<=w-6&&!this.world.pets.some(p=>p!==this&&p.x+p.half>l2&&p.x-p.half<l2+wide&&Math.abs(p.y-this.y)<body);if(this.asking){let gap2=this.half+10,l2=[x+gap2,
x-gap2-wide].find(free);if(l2!==void 0)return{x:l2,y:hang?top+body*.3:top-body*.5-high/2}}let y=hang?top+body+8:top-body-5*this.world.unit-high;if(y>=6)return{x:fit(x-wide/2),y};let gap=this.
half+10,l=x+gap+wide<=w-6?x+gap:x-gap-wide;return{x:fit(l),y:Math.max(6,top-body)}}placeBubble(){let p=this.bubbleAt(this.x,this.roof?this.ground:null),b=this.bubble;for(let q of this.
world.pets){if(q===this)break;let o=q.bubble&&q.said;o&&p.x<o.x+o.w+4&&p.x+b.offsetWidth+4>o.x&&p.y<o.y+o.h+4&&p.y+b.offsetHeight+4>o.y&&(p.y=o.y-b.offsetHeight-4>=6?o.y-b.offsetHeight-
4:o.y+o.h+4)}this.said={x:p.x,y:p.y,w:b.offsetWidth,h:b.offsetHeight},this.bubble.style.transform=`translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`}pointer(){let h=this.hit,w=this.
world,d=null;h.onpointerdown=e2=>{e2.button||(d={x:e2.clientX,y:e2.clientY,ox:this.x,oy:this.roof?this.y+this.pack.body.h*this.cell:this.y,path:[]},h.setPointerCapture(e2.pointerId))},
h.onpointermove=e2=>{if(!d)return;let x=e2.clientX-d.x,y=e2.clientY-d.y,t=now();!d.go&&Math.hypot(x,y)>6&&(d.go=this.held=!0,this.hush(),this.go(async()=>{this.air=!0,this.on="",this.
hopped="",this.gone=!1,this.sink=0,this.side=0,this.size=1,this.root.classList.add("pxm-held"),this.loop(this.pick("drag")),d.shake=new Shake(this),this.shake=d.shake,await hold(this)},
"held")),d.go&&(this.x=d.ox+x,this.y=d.oy+y,d.shake?.move(e2.clientX,e2.clientY),d.path=[...d.path.filter(p=>t-p[2]<90),[e2.clientX,e2.clientY,t]])};let drop=()=>{let q=d;if(d=null,
!q)return;if(w.touched=now(),!q.go){this.tap();return}let a2=q.path[0],z=q.path[q.path.length-1],dt=a2&&z&&now()-z[2]<60?(z[2]-a2[2])/1e3:0,v=i=>dt>.01?clamp((z[i]-a2[i])/dt,-THROW,
THROW):0;this.held=!1,this.shake=null,q.shake?.calm(),this.root.classList.remove("pxm-held"),this.air=!1;let up=this.pack.hang&&w.standing(this).find(s=>s.hang&&this.x>=s.x0&&this.
x<=s.x1&&Math.abs(this.y-this.pack.body.h*this.cell-s.y)<50),y=this.y,x=this.x;this.go(async()=>{if(this.met=null,up)await this.jump(up,x);else{this.y=y;let r2=this.flies&&!q.shake?.
dizzy&&this.pack.recalls;await this.fall(v(0),v(1),null,r2&&Math.random()<r2.odds?150+Math.random()*350:1/0)}this.stay();let s=this.met;s?.play&&(this.scene=new Scene(this),await this.
scene._(s.play(this.scene))),q.shake?.dizzy&&!up&&await q.shake.after(),await this.back()},"drop")};h.onpointerup=drop,h.onpointercancel=drop,h.onkeydown=e2=>{(e2.key==="Enter"||e2.
key===" ")&&(e2.preventDefault(),w.onPanel(this.id))},h.oncontextmenu=e2=>{e2.preventDefault(),w.onPanel(this.id)},this.more.onclick=()=>w.onPanel(this.id)}tap(){let w=this.world;if(this.
asking){w.answer();return}if(clearTimeout(this.tapT),this.taps++,this.tapT=setTimeout(()=>{this.taps=0},900),w.count(this,"tap"),this.air||this.busy==="secret"||this.busy==="moment"||
this.busy==="tap"&&this.taps<4)return;let woke=this.asleep;woke&&w.count(this,"wake"),this.go(async()=>{await this.act(woke?"waking":this.taps>=4?"tickle":"tap"),await this.back()},
"tap")}step(t,dt,look){let gaze=look&&!this.asleep?{lx:clamp((look.x-this.x)/160,-1.4,1.4)*(this.pack.turn==="flip"&&this.flip?-1:1),ly:clamp((look.y-this.y+this.pack.body.h*this.cell*
.6)/160,-1,1)}:void 0,flip=this.mirrored;flip!==this.flip&&(this.player.redraw=!0),this.flip=flip;let n=this.player.step(t,{...gaze,flip});if(this.moves.length){let l=this.moves,r2=this.
run;this.moves=[];let keep=[];for(let m of l){let over2;if(m.fn){let k=Math.min(1,(t-m.t0)/Math.max(1,m.ms));m.fn(k),over2=k>=1}else over2=m.tick?m.tick(dt):n>0&&m.frames(n);over2?
m.ok():keep.push(m)}r2===this.run&&(this.moves=[...keep,...this.moves])}if(!this.held&&!this.air){let s=this.world.surface(this.on);if(s){this.y=s.y;let[a2,b]=this.range(s);this.stood===
s.key&&Math.abs(s.y-this.wasY)>70&&!this.gone&&!this.side&&!this.world.still&&!s.hang?(this.y=this.wasY,this.stood="",this.go(async()=>{s.y>this.y?await this.fall():(this.air=!0,await this.
jump(s,this.x)),await this.back()},"drop")):this.stood=s.key,this.wasY=s.y,!this.side&&!this.leaving&&(this.x<a2||this.x>b)&&(this.x=clamp(this.x,a2,b))}}this.shake?.step(),this.scene?.
step(t),this.put(dt)}get mirrored(){return this.pack.turn==="flip"&&this.dir*this.pack.faces<0}put(dt){let p=this.pack,w=this.world,c=this.cell,roof=this.roof,feet=roof?p.hang.feet:
p.feet,peek=w.mode()==="peek"&&this.status!=="waiting"&&!this.held&&!this.air?.55:0;this.low=(this.low??peek)+(peek-(this.low??peek))*Math.min(1,dt*6),Math.abs(peek-this.low)<.01&&
(this.low=peek);let sink=Math.max(ease(this.sink),this.low),off=sink*(roof?p.H-feet.y:feet.y)*c*(this.low===sink&&sink?p.body.h/feet.y:1),flip=this.mirrored,side=this.side,edge2=side&&
(side>0?this.ground.x1:this.ground.x0),hide=this.gone||w.mode()==="hidden";this.flip=flip;let key=[crisp(this.x),crisp(this.y),c,this.high,hide,flip,off,roof,side,edge2].join();if(key!==
this.drawn){this.drawn=key;let s=this.canvas.style,h=this.hit.style,bw=p.body.w*c,bh=Math.max(0,this.high-off),top=roof?this.y:this.y-bh;this.root.style.visibility=hide?"hidden":"",
s.width=p.W*c+"px",s.height=p.H*c+"px",s.transform=`translate(${crisp(this.x-feet.x*c)}px,${crisp(this.y-feet.y*c+(roof?-off:off))}px)${flip?` translateX(${2*feet.x*c}px) scaleX(-1\
)`:""}`,s.clipPath=roof&&off>=1?`inset(${feet.y*c+off}px -40px -40px)`:cutAt({left:this.x-(flip?p.W-feet.x:feet.x)*c,wide:p.W*c,side,edge:edge2,flip,low:off<1?0:Math.max(0,(p.H-feet.
y)*c+off)});let x0=side<0?Math.max(this.x-bw/2,edge2):this.x-bw/2,x1=side>0?Math.min(this.x+bw/2,edge2):this.x+bw/2;h.width=Math.max(0,x1-x0)+"px",h.height=Math.max(14,bh)+"px",h.transform=
`translate(${crisp(x0)}px,${crisp(top)}px)`;let W=w.layer.clientWidth,mx=x1+24>W?x0-26:x1-6;this.more.style.transform=`translate(${crisp(clamp(mx,0,Math.max(0,W-32)))}px,${crisp(roof?
top+bh-16:Math.max(0,top-14))}px)`}this.bubble&&this.silent?this.hush():this.bubble&&this.placeBubble()}remove(){this.dead=!0,this.run++,this.moves=[],this.scene?.close(),this.hush(),
this.root.remove()}};var RATE=44100,TAU=Math.PI*2,line=(p,t,log)=>{if(!Array.isArray(p))return p;let i=0;for(;i<p.length-1&&p[i+1][0]<=t;)i++;let a2=p[i],b=p[i+1];if(!b||t<=a2[0])return a2[1];let k=(t-
a2[0])/(b[0]-a2[0]);return log?a2[1]*(b[1]/a2[1])**k:a2[1]+(b[1]-a2[1])*k},edge=(n,N4,a2,r2)=>Math.min(1,n/(a2*RATE+1),(N4-n)/(r2*RATE+1)),FRAME=1/60,LEVELS=15,WIDE=32,table=fn=>{let l=Array.
from({length:WIDE},(_,i)=>fn(i/WIDE)),top=Math.max(...l.map(Math.abs));return l.map(v=>Math.round((v/top+1)/2*LEVELS)/LEVELS*2-1)},TRI=table(t=>1-4*Math.abs(t-.5)),throat=(f,form,roll=.6)=>{
let amp=Array.from({length:15},(_,i)=>form.reduce((m,[c,wide,k])=>m+k/(1+(((i+1)*f-c)/wide)**2),.03)/(i+1)**roll);return table(t=>amp.reduce((v,k,i)=>v+k*Math.sin(TAU*(i+1)*t+i*i*.35),
0))},soft=(p,w)=>p<w?2*(p/w)-(p/w)**2-1:p>1-w?((p-1)/w)**2+2*(p-1)/w+1:0;function chip(at,d,f,{w="pulse",duty=.5,arp=[1],pace=1,vib=[0,0],env,g=1}={}){let N4=Math.round(d*RATE),x=new Float32Array(
N4),duties=[duty].flat(),span=Math.round(FRAME*RATE),noise=w==="noise"||w==="metal",p=0,bits=32767,turn=0,up=0,half=.5,amp=0,still=0;for(let n=0;n<N4;n++){if(n%span===0){let i=n/span,
t=Math.min(1,n/N4);turn=line(f,t,!0)*arp[Math.floor(i/pace)%arp.length]*2**(vib[1]*Math.sin(TAU*vib[0]*i*FRAME)/12)/RATE,half=duties[Math.min(i,duties.length-1)],amp=Math.round(clamp(
env?line(env,t):1,0,1)*LEVELS)/LEVELS}if(still+=(amp-still)*.02,p+=turn,noise)for(;p>=1;){p-=1;let b=(bits^bits>>1)&1;bits=bits>>1|b<<14,w==="metal"&&(bits=bits&-65|b<<6),up=bits&1?
1:-1}else p-=Math.floor(p);let v=noise?up:w==="pulse"?(p<half?1:-1)+soft(p,turn)-soft((p+1-half)%1,turn)+1-2*half:w[Math.floor(p*WIDE)];x[n]=v*g*still*Math.min(1,(N4-n)/90)}return{
at,x}}var tune=(at,notes,o={})=>{let t=at;return notes.flatMap(([n,long])=>{let from=t;return t+=long*FRAME,n==null?[]:[chip(from,long*FRAME,note2(n),{env:DOWN,...o})]})},note2=n=>440*
2**((n-69)/12),DOWN=[[0,1],[1,.35]],FADE=[[0,1],[1,0]],SWELL=[[0,.2],[.4,1],[1,0]];function mix2(parts,{loud=1,echo}={}){parts=[parts].flat(3);let N4=Math.max(...parts.map(p=>Math.
round(p.at*RATE)+p.x.length)),gap=echo?Math.round(echo[0]*RATE):0,out=new Float32Array(N4+2*gap);for(let{at,x}of parts)for(let i=0,o=Math.round(at*RATE);i<x.length;i++)out[o+i]+=x[i];
for(let i=gap;gap&&i<out.length;i++)out[i]+=out[i-gap]*echo[1];let W=RATE/20,e2=new Float32Array(out.length),dull=0,flat=0,last=0,sum=0,top=1e-6,peak=1e-6;for(let i=0;i<out.length;i++){
let was=flat;dull+=(out[i]-dull)*.68,flat=dull-last+.995*flat,last=dull,out[i]=flat,e2[i]=3*(flat-.86*was)**2,sum+=e2[i]-(i>=W?e2[i-W]:0),top=Math.max(top,sum/W),peak=Math.max(peak,
Math.abs(flat))}let k=Math.min(.1*loud/Math.sqrt(top),1.5/peak);for(let i=0;i<out.length;i++)out[i]=Math.tanh(out[i]*k*1.1)*.82*edge(i,out.length,0,.01);return out}var KIT={chip,tune,
mix:mix2,throat,table,note:note2,TRI,DOWN,FADE,SWELL},SHARED={coin:()=>mix2([tune(0,[[83,5],[88,18]],{env:FADE,duty:.5})],{loud:.7}),hop:()=>mix2([chip(0,.17,[[0,210],[.3,260],[1,620]],
{duty:.25,env:DOWN})],{loud:.65}),thump:()=>mix2([chip(0,.17,[[0,190],[1,45]],{w:TRI,g:1.6,env:DOWN}),chip(0,.1,[[0,2400],[1,500]],{w:"noise",env:FADE})],{loud:.85}),knock:()=>mix2(
[chip(0,.06,[[0,420],[1,210]],{w:TRI,g:1.5,env:FADE}),chip(0,.02,5200,{w:"metal",g:.5})],{loud:.75}),pop:()=>mix2([chip(0,.03,9e3,{w:"noise"}),chip(.02,.09,[[0,900],[1,260]],{duty:.5,
env:FADE,g:.7})],{loud:.75}),gulp:()=>mix2([chip(0,.1,[[0,300],[1,130]],{w:TRI}),chip(.12,.1,[[0,150],[1,420]],{w:TRI,env:DOWN})],{loud:.75}),splash:()=>mix2([chip(0,.34,[[0,9e3],[
.25,4200],[1,1300]],{w:"noise",env:FADE}),[0,1,2].map(i=>chip(.1+i*.07,.05,[[0,500+170*i],[1,1e3+260*i]],{w:TRI,g:.7}))],{loud:.7}),flap:()=>mix2([0,1,2].map(i=>chip(i*.13,.09,[[0,
900],[.5,2600],[1,1e3]],{w:"noise",env:SWELL})),{loud:.5}),whoosh:()=>mix2([chip(0,.36,[[0,700],[.6,5200],[1,1500]],{w:"noise",env:SWELL})],{loud:.5}),tummy:()=>mix2([chip(0,.7,[[0,
70],[.25,104],[.5,66],[.75,116],[1,72]],{w:TRI,arp:[1,1.19],pace:2,env:[[0,.5],[.3,1],[.8,.9],[1,.1]]})],{loud:.75}),levelup:()=>mix2([tune(0,[[67,5],[71,5],[74,5],[79,5],[83,5],[86,
22]],{duty:.25}),tune(0,[[55,15],[62,10],[67,22]],{w:TRI,g:1.2})],{loud:.85}),fanfare:()=>mix2([tune(0,[[72,6],[null,1],[72,4],[null,1],[72,4],[76,9],[79,24]],{duty:.25}),tune(0,[[
60,7],[null,9],[64,9],[60,24]],{w:TRI,g:1.2})],{loud:.8})},GAP=6e3,REST=4e4,LATE=300,IDLE=15e3,FULL=.8,gainOf=volume=>FULL*(clamp(volume,0,10)/10)**1.6;function cuesIn(pack,id,from,to){
let cues=pack.sounds?.cues[id];if(!cues)return[];let a2=pack.intro(id),len=pack.total(id)-a2-pack.outro(id),out=[];for(let f=Math.max(a2,from);f<=to&&f<a2+len;f++)cues[f-a2]&&out.push(
cues[f-a2]);return out}var recipe=(pack,name)=>pack.sounds?.make?.[name]||SHARED[name],Sounds=class{constructor(world,{Context=globalThis.AudioContext||globalThis.webkitAudioContext,
time=()=>performance.now()}={}){Object.assign(this,{world,Context,time,ready:new Map,rests:new Map,free:0,turn:null,now:null,out:null})}get on(){return!!this.Context&&this.world.settings.
sound&&this.world.settings.volume>0}get may(){return this.touched||!!globalThis.navigator?.userActivation?.hasBeenActive}next(){this.free=0,this.rests.clear()}touch(e2){e2?.isTrusted!==
!1&&(this.touched=!0)}get quiet(){return this.world.calm()||document.hidden||!document.hasFocus()}frames(pet,from,to){if(this.on)for(let name of cuesIn(pet.pack,pet.player.id,Math.
max(from,to-4),to))this.cue(pet,name)}cue(pet,name){if(!this.may||this.quiet)return;let t=this.time(),{player}=pet,turn=`${pet.id} ${player.t0}`,what=`${pet.id} ${player.id}`;if(this.
turn!==turn){if(!pet.answers&&(t<this.free||t<(this.rests.get(what)||0)))return;this.turn=turn,this.rests.set(what,t+REST)}let s=this.play(pet.pack,name,this.side(pet));s&&(this.free=
t+s*1e3+GAP)}side(pet){let w=this.world.layer?.clientWidth;return w?clamp(pet.x/w*2-1,-1,1)*.5:0}play(pack,name,side=0){let x=this.samples(pack,name),c=x&&this.context();if(!c)return 0;
this.stop();let from=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner?.(),asked=this.time();from.buffer=x,from.playbackRate.value=.96+Math.random()*.08,gain.gain.
value=gainOf(this.world.settings.volume),pan&&(pan.pan.value=side),from.connect(gain),(pan?gain.connect(pan):gain).connect(c.destination),this.now={from,gain};let long=x.duration/from.
playbackRate.value;return c.state==="running"?from.start():c.resume().then(()=>this.time()-asked<LATE&&this.now?.from===from&&from.start(),()=>{}),clearTimeout(this.nap),this.nap=setTimeout(
()=>c.suspend?.().catch(()=>{}),long*1e3+IDLE),long}stop(){let s=this.now,c=this.out;if(this.now=null,!(!s||!c)){s.gain.gain.setTargetAtTime(0,c.currentTime,.02);try{s.from.stop(c.
currentTime+.12)}catch{}}}context(){if(!this.out&&this.may)try{this.out=new this.Context}catch{this.Context=null}return this.out}samples(pack,name){let k=`${pack.id} ${name}`,make=recipe(
pack,name);if(!this.ready.has(k)&&make&&this.context()){let x=make(KIT),b=this.out.createBuffer(1,x.length,RATE);b.copyToChannel(x,0),this.ready.set(k,b)}return this.ready.get(k)}prepare(pack,id){
if(!this.on||!this.may||this.quiet)return;let l=[...new Set(Object.values(pack.sounds?.cues[id]||{}))].filter(n=>!this.ready.has(`${pack.id} ${n}`));if(!l.length)return;let later=globalThis.
requestIdleCallback||(fn=>setTimeout(fn,30)),next=()=>{let n=l.shift();!n||!this.on||this.world.gone||(this.samples(pack,n),l.length&&later(next,{timeout:200}))};later(next,{timeout:200})}sample(){
clearTimeout(this.soon),this.on&&(this.touch(),this.context(),this.soon=setTimeout(()=>{let pack=(one(this.world.pets.filter(p=>p.pack.sounds))||{}).pack||this.world.packs.find(p=>p.
sounds);this.on&&pack&&this.play(pack,pack.sounds.hello)},150))}close(){clearTimeout(this.nap),clearTimeout(this.soon),this.stop(),this.out?.close?.().catch(()=>{}),this.out=null,this.
ready.clear()}};var STEP2=28,CONTROLS="button, input, select, textarea, [role=button], [role=radio], [role=checkbox], [role=option], [role=menuitem], [role=tab], [contenteditable=true]",World=class{constructor({
layer,packs:packs2,places,settings,save,t,onSave=()=>{},onLevel=()=>{},onPanel=()=>{},onOpen=()=>{},homeSide=()=>"right",still,quakes=()=>layer}){Object.assign(this,{layer,packs:packs2,
places,settings,save,t,onSave,onLevel,onPanel,onOpen,homeSide,quakes,pets:[],littles:new Set,toy:null,gone:!1,touched:now(),typed:-1e9,last:now(),thought:0,looks:Math.floor(Math.random()*
60),state:{state:"idle",helpers:[],waiting:null},ids:new WeakMap,seen:new WeakMap,count_:0,steps:0,ends:new Map,tops:{}});let less=typeof matchMedia=="function"?matchMedia("(prefer\
s-reduced-motion: reduce)"):null;this.holds=still||(()=>!!less?.matches),this.watched=Object.fromEntries(packs2.map(p=>[p.id,watched(p)])),this.things=new Things(this),this.crew=new Crew(
this),this.together=new Together(this),this.sounds=new Sounds(this),this.offs=[];let on=(name,fn,o)=>{addEventListener(name,fn,o),this.offs.push(()=>removeEventListener(name,fn,o))},
touch=()=>{this.touched=now()};layer.onmousedown=e2=>e2.preventDefault(),on("pointermove",e2=>{touch();let b=layer.getBoundingClientRect();this.look={x:e2.clientX-b.left,y:e2.clientY-
b.top},this.pointer={x:e2.clientX,y:e2.clientY,down:e2.buttons>0,touch:e2.pointerType==="touch"},this.yield()},{passive:!0}),on("pointerdown",e2=>{touch();let b=layer.getBoundingClientRect();
for(let p of this.pets){let s=p.bubble&&!p.asking&&p.said;s&&e2.clientX-b.left>s.x&&e2.clientX-b.left<s.x+s.w&&e2.clientY-b.top>s.y&&e2.clientY-b.top<s.y+s.h&&(p.bubble.contains(e2.
target)||p.hush())}},{passive:!0});let up=e2=>{this.pointer&&(this.pointer.down=!1),this.yield(),e2.pointerType==="touch"&&(this.pointer=null)};on("pointerup",up,{passive:!0}),on("\
pointercancel",up,{passive:!0}),on("blur",()=>{this.pointer=null,this.yield()}),on("pointerout",e2=>{!e2.relatedTarget&&e2.pointerType!=="touch"&&(this.pointer=null)},{passive:!0}),
on("keydown",touch,!0);for(let e2 of["pointerup","click","keydown"])on(e2,q=>this.sounds.touch(q),{passive:!0,capture:!0});on("input",()=>{touch(),this.typed=now()},!0);let tick=t2=>{
this.raf=requestAnimationFrame(tick),this.step(t2)};this.apply(settings),this.raf=requestAnimationFrame(tick)}get still(){return this.holds()}apply(s){this.settings=s,this.unit=unitOf(
s.size),this.layer.classList.toggle("pxm-through",s.through),this.layer.classList.toggle("pxm-hidden",this.mode()==="hidden"),this.measured=0;for(let p of[...this.pets])s.pets.includes(
p.id)||(this.things.set.forEach(t=>t.by===p&&this.together.put(t)),p.remove(),this.pets.splice(this.pets.indexOf(p),1),this.things.set.forEach(t=>{t.pet===p&&this.things.lift(t,!0)}));
for(let pack of this.packs)if(s.pets.includes(pack.id)&&!this.pets.some(p=>p.id===pack.id)){let p=new Pet(this,pack);this.pets.push(p),p.x=p.free(p.homeX()),p.react(this.state.state)}
for(let p of this.pets)p.dressUp(),!s.bubbles&&!p.asking&&p.hush();this.things.trim(s.things),this.sounds.on||this.sounds.close(),this.sync()}mode(){let s=this.settings;return s.quiet!==
"off"?s.quiet:inQuietHours(s,new Date)?"peek":"off"}calm(){return this.mode()!=="off"||this.settings.quietTyping&&now()-this.typed<2500}surfaces(){if(this.measured===this.last)return this.
all;this.measured=this.last;let b=this.layer.getBoundingClientRect(),out=[],add=(place,key,x0,x1,y,{hang,high}={},e2=null)=>out.push({place,key,x0,x1,y,hang:!!hang,high:!!high,el:e2});
for(let p of this.places)for(let e2 of p.elements?.()||[]){let r2=e2.isConnected&&this.shown(e2)?e2.getBoundingClientRect():null;if(!r2||r2.width<60||r2.right<b.left+60||r2.left>b.
right-60)continue;let y=(p.at?.(e2)??(p.hang?r2.bottom:r2.top))-b.top;if(y<0||y>b.height+1||!p.hang&&y<40)continue;let n=this.ids.get(e2);n||this.ids.set(e2,n=++this.count_),add(p.
id,`${p.id}#${n}`,Math.max(0,r2.left-b.left),Math.min(b.width,r2.right-b.left),y,p,e2)}return this.join(out),add("floor","floor",0,b.width,b.height),out.some(s=>s.place==="ceiling")||
add("ceiling","ceiling",0,b.width,0,{hang:!0}),this.all=out}join(l){let row2=[...l].filter(s=>!s.hang&&!s.high).sort((p,q)=>p.x0-q.x0);for(let s of row2){let to=row2.find(q=>q!==s&&
!q.gone&&q.place===s.place&&Math.abs(q.y-s.y)<2&&q.x0<=s.x0&&s.x0-q.x1<=STEP2&&s.x0-q.x1>-2);to&&(to.x1=Math.max(to.x1,s.x1),s.gone=!0,l.splice(l.indexOf(s),1))}}slide(){for(let s of this.
surfaces()){let was=this.ends.get(s.key);if(this.ends.set(s.key,s),!was||Math.abs(was.x0-s.x0)<.1&&Math.abs(was.x1-s.x1)<.1)continue;let to=(x,half)=>along(x,was,s,half);for(let p of this.
pets)p.slide(s.key,to);for(let l of this.littles)l.surface===s.key&&(l.x=to(l.x,0),l.way&&(l.way=l.way.map(x=>to(x,0))));for(let q of this.things.meal?[...this.things.set,this.things.
meal]:this.things.set)q.surface===s.key&&!q.by&&(q.x=to(q.x,q.w*this.unit/2));this.toy&&this.toy.surface===s.key&&!this.toy.held&&(this.toy.x=to(this.toy.x,0))}}shown(e2){let was=this.
seen.get(e2);if(was&&this.last-was.at<250)return was.ok;let r2=e2.getBoundingClientRect(),hits=[.1,.35,.65,.9].map(k=>{let l=document.elementsFromPoint?.(r2.left+r2.width*k,r2.top+
Math.min(4,r2.height/2))||[],q=l.find(x=>!this.layer.contains(x));return!q||e2.contains(q)||q.contains(e2)||!this.solid(q,e2)}),ok=e2.checkVisibility?.({opacityProperty:!0,visibilityProperty:!0})!==
!1&&(r2.height<2||hits.some(Boolean));return this.seen.set(e2,{at:this.last,ok}),ok}solid(q,e2){for(let x=q;x&&!x.contains(e2);x=x.parentElement){if(x.matches("dialog, [role=dialog\
], [role=menu], [role=listbox], [aria-modal=true]"))return!1;let c=getComputedStyle(x).backgroundColor;if(!/^(transparent|rgba|.*\/)/.test(c))return!0}return!1}surface(key){return this.
surfaces().find(s=>s.key===key)}reach(pet){return this.standing(pet).filter(s=>s.hang||(!s.high||pet.flies)&&s.y>pet.tall*pet.cell*.9)}roomy(pet,s){return this.pets.filter(p=>p!==pet&&
!p.gone&&(p.heading||p.on)===s.key).reduce((sum,p)=>sum+p.half*1.7,pet.half*1.7)<=s.x1-s.x0}standing(pet){let l=this.surfaces().filter(s=>this.settings.places.includes(s.place)&&(!s.
hang||pet.pack.hang));return l.some(s=>!s.hang)?l:[...l,this.surface("floor")]}control(x,y,links=!1){let b=this.layer.getBoundingClientRect(),e2=document.elementsFromPoint?.(x+b.left,
y+b.top).find(q=>!this.layer.contains(q)),a2=e2?.closest("a[href]");return!e2||a2?links&&a2?a2:null:e2.closest(CONTROLS)||(getComputedStyle(e2).cursor==="pointer"?e2:null)}yield(){
let at=this.pointer,b=at&&this.layer.getBoundingClientRect(),x=at&&at.x-b.left,y=at&&at.y-b.top,t=now();for(let p of this.pets){let up=at&&(p.roof?y-p.y:p.y-y),far=at&&x-p.x,near2=at&&
Math.abs(far)<p.half+6&&up>-2&&up<p.high+6,on=!!near2&&!p.held&&!at.down&&!!this.control(x,y,!0);at&&!at.down&&!p.silent&&!p.air&&Math.abs(far)<p.half+36&&up>-8&&up<p.high+34&&(p.nearTo=
t+(at.touch?3e3:400));let close=!p.held&&!p.silent&&t<(p.nearTo||0);on!==!!p.yields&&p.root.classList.toggle("pxm-yield",p.yields=on),close!==!!p.close&&p.root.classList.toggle("px\
m-near",p.close=close)}}covers(p,x,s,talk=!0){let high=p.pack.body.h*p.cell,wide=p.half+4*this.unit;for(let up of[.12,.5,.92,1+(p.pack.body.over??8)/p.pack.body.h])for(let side of[
-1,0,1])if(this.control(x+side*wide,s.hang?s.y+high*up:s.y-high*up))return!0;let b=p.asking&&p.bubble;if(!b||!talk)return!1;let at=p.bubbleAt(x,s);return[.1,.5,.9].some(k=>[.15,.85].
some(m=>this.control(at.x+k*b.offsetWidth,at.y+m*b.offsetHeight)))}clear(p,s,near2=p.x){let[a2,b]=p.range(s),l=[];for(let x=a2;x<=b;x+=24)l.push(x);l.sort((m,n)=>Math.abs(m-near2)-
Math.abs(n-near2));let free=talk=>l.find(x=>!this.covers(p,x,s,talk)&&!this.crowded(p,x,s));return free(!0)??free(!1)}crowded(p,x,s){return this.pets.some(q=>q!==p&&!q.gone&&(!q.air||
q.busy==="hello")&&q.key===s.key&&Math.abs(q.bound-x)<(q.half+p.half)*.8)}above(x){return this.surfaces().filter(s=>s.hang&&x>s.x0+30&&x<s.x1-30).sort((a2,b)=>b.y-a2.y)[0]}onState(s){
this.state=s;for(let p of this.pets)p.react(s.state);this.sync()}onMoment(kind){let p=this.pets[0];if(this.steps=kind==="tool"||kind==="slip"?this.steps+1:0,!!p){if(kind==="tool"&&
this.steps<=TOOLS&&this.earn(p,"tool"),kind==="failed")for(let q of this.pets)q.moment("failed");if(kind==="done"){let news=this.settings.snacks?this.snack(p):"";for(let q of this.
pets)q.moment("done",q===p?news:""),this.count(q,"done"),this.earn(q,"done")}}}sync(){this.crew.sync(this.mode()==="hidden"?[]:this.state.helpers.slice(0,this.settings.helpers)),this.
ask()}ask(){let p=this.pets[0],{waiting:w,here}=this.state;w!==this.answered&&(this.answered=null);let due=!!w&&!this.answered;for(let q of this.pets)q.asking&&(q!==p||!due||q.asking!==
w)&&q.hush();due&&p&&!p.asking&&!p.silent&&!p.air&&!p.scene&&p.say(this.t("needsYou"),()=>this.answer(),here?5e3:0,w)}answer(){let w=this.state.waiting;this.answered=w,this.ask(),w&&
this.onOpen(w)}nextLook(){return this.looks++}store(){this.onSave(this.save)}snack(p){let f=one(p.pack.foods.filter(x=>bought("foods",x,p.own,this.settings)));return p.own.snacks[f.
id]=Math.min(99,p.own.snacks[f.id]+1),this.store(),this.t("snack",{name:f.name})}coin(p,text2){this.save.purse.found++,this.store(),this.count(p,"coin");let bring=(tries=0)=>{this.
gone||p.dead||(this.still||this.mode()!=="off"||tries>40?this.news(p,text2,"looks",coinIcon):p.held||p.air||p.silent||p.status!=="idle"||p.busy&&p.busy!=="sleep"?setTimeout(()=>bring(
tries+1),1500):p.coin(text2))};bring()}lucky(odds=1/15){let{purse:purse2}=this.save;return this.settings.unlocked||purse2.lucky>=LUCKY||Math.random()>odds?!1:(purse2.lucky++,!0)}count(p,what){
p.own.n[what]=(p.own.n[what]||0)+1,this.check(p)}most(p,what,n){n>(p.own.n[what]||0)&&(p.own.n[what]=n,this.check(p))}found(p,s){p.own.secrets.includes(s.id)||(p.own.secrets.push(s.
id),this.earn(p,"secret"),this.news(p,this.t("found",{name:s.name})),this.check(p))}scene(play,{lead,name}={}){let can2=p2=>p2&&p2.status==="idle"&&!p2.held&&!p2.air&&!p2.silent&&![
"secret","group"].includes(p2.busy),p=lead?can2(lead)&&lead:one(this.pets.filter(can2));return!p||this.mode()!=="off"?!1:(p.go(async()=>{await p.down();let stage=p.scene=new Scene(
p);await stage._(play(stage)),name&&(this.earn(p,"secret"),this.news(p,this.t("found",{name})))},"secret"),!0)}check(p){let l=collect(p.pack,p.own);for(let a2 of l)this.earn(p,"bad\
ge"),this.news(p,this.t("badge",{name:a2.name}),"finds",icon(p.id,a2.id));this.store()}news(p,text2,tab="finds",pic2=""){if((p.queue??=[]).push([text2,tab,pic2]),p.telling)return;p.
telling=!0;let next=()=>{let s=p.queue.shift();if(!s||this.gone||p.dead){p.telling=!1;return}if(p.scene||p.air||p.silent){p.queue.unshift(s),setTimeout(next,400);return}p.asking||p.
say(s[0],()=>this.onPanel(p.id,s[1]),5e3,null,s[2]),setTimeout(next,5300)};setTimeout(next,700)}earn(p,kind){let own2=p.own,a2=levelOf(own2.xp);own2.xp+=XP[kind]||0;let b=levelOf(own2.
xp);if(this.store(),b===a2)return;this.onLevel(p);let coins=this.settings.unlocked?0:levelCoins(b)-levelCoins(a2),up=(tries=0)=>{this.gone||p.dead||tries>40||(p.held||p.air||p.busy===
"secret"||p.busy==="moment"?setTimeout(()=>up(tries+1),1500):p.growUp(b,coins))};setTimeout(up,1500)}ball(pet=this.pets[0]){this.touched=now(),this.toy?(this.toy.remove(),this.toy=
null):pet&&(pet.roof&&pet.go(()=>pet.down()),this.toy=new Ball(this,pet))}quake(from,force=1,asked=!1,on=from.key){if(this.still)return;let px=5+7*force,all=this.settings.shake||asked,
near2=key=>all||key===on;all&&this.quakes()?.animate([0,px,-px*.6,px*.35,-px*.2,0].map(y=>({transform:`translateY(${y}px)`})),{duration:340});for(let t of this.things.set)t.by||!near2(
t.surface)||(t.alt=Math.max(1,t.alt),t.v=-(260+260*force*Math.random()));for(let l of this.littles)!l.lift&&!l.leaving&&near2(l.surface)&&l.hop(16+26*force);this.toy&&!this.toy.held&&
near2(this.toy.surface)&&(this.toy.vy=-500*force);let weight=p=>p.pack.heavy||0;for(let p of this.pets){if(p===from||!near2(p.key)||p.held||p.air||p.silent||p.roof||p.sink||p.side||
weight(p)>weight(from)||from.cast&&p.cast===from.cast)continue;let slept=p.asleep;p.go(async()=>{await p.fall(Math.sign(p.x-from.x||1)*(60+200*force),-380-420*force,!1),slept&&await p.
act("waking",{rate:1.3}),await p.back()},"thrown")}}meet(){let l=this.pets.filter(p=>!p.busy&&!p.roof&&p.status==="idle").slice(0,2).sort((a3,b2)=>a3.x-b2.x),[a2,b]=l;if(!b||a2.key!==
b.key)return;let mid=(a2.x+b.x)/2,gap=(a2.half+b.half)*.6+8,there=0;l.forEach((p,i)=>p.go(async()=>{await p.walk(mid+(i?gap:-gap)),there++;for(let n=0;there<2&&n<80;n++)await p.wait(
100);p.dir=i?-1:1;for(let n=0;n<2;n++)await p.act("meet");await p.walk(p.free(p.homeX()))}))}step(t){let dt=Math.min(.05,Math.max(0,(t-this.last)/1e3));if(this.last=t,document.hidden)
return;let look=this.settings.eyes&&t-this.touched<4e3?this.look:null;this.slide();for(let p of[...this.pets])p.step(t,dt,look);this.crew.step(t),this.together.step(t);for(let l of[
...this.littles])l.step(t);if(this.toy?.step(dt,t),this.things.step(dt),this.water?.step(dt),t-this.thought<300)return;this.thought=t,this.yield();for(let p of this.pets)p.think(t);
this.ask(),this.settings.tidy&&this.things.old(this.settings.tidy*6e4);let hidden=this.mode()==="hidden";hidden!==this.layer.classList.contains("pxm-hidden")&&(this.layer.classList.
toggle("pxm-hidden",hidden),this.sync())}dispose(){this.water?.end(),this.sounds.close(),this.gone=!0,cancelAnimationFrame(this.raf);for(let f of this.offs)f();for(let p of this.pets)
p.remove();this.layer.replaceChildren()}};var SLOW=45e3,same=(a2,b)=>JSON.stringify(a2)===JSON.stringify(b);function createMascots({packs:packs2,places,key="pixel-mascots",defaults={},t,homeSide,onOpen,onPanel,still,quakes,
starter=!1}){let ears=new Set,rules={ids:packs2.map(p=>p.id),places:places.map(p=>p.id),fresh:places.filter(p=>p.fresh).map(p=>p.id),defaults},read=k=>{try{return JSON.parse(localStorage.
getItem(`${key}.${k}`))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(`${key}.${k}`,JSON.stringify(v))}catch{}},remote=null,soon=0,slow=0,dirty=!1,s={packs:packs2,places,
open:null,tab:"care",world:null,writable:!0,settings:null,save:cleanSave(read("save"),packs2),subscribe:fn=>(ears.add(fn),()=>ears.delete(fn)),tell:()=>{for(let fn of[...ears])fn()},
get met(){return starter&&!s.settings.unlocked?s.save.met:rules.ids},get room(){return s.met.length<Math.min(packs2.length,roomFor(s.save))},get roomPrice(){return s.met.length>=packs2.
length?null:s.room?0:MASCOT_PRICE},get coins(){return coinsOf(s.save)},priceOf,owns(id,kind,what){let x=s.pack(id)[kind].find(y=>y.id===what);return!!x&&bought(kind,x,s.save.pets[id],
s.settings)},buy(id,kind,what){let x=KINDS.includes(kind)&&s.pack(id)?.[kind].find(y=>y.id===what);return!x||!s.writable||s.owns(id,kind,what)||priceOf(x)>s.coins?!1:(s.edit(v=>{v.
pets[id].bought[keyOf(kind,what)]=priceOf(x)}),s.push(),!0)},get next(){return s.met.length<packs2.length?{n:levelsOf(s.save),of:roomAt(Math.max(1,s.met.length))}:null},choose(id){
let price=s.roomPrice;price===null||price>s.coins||s.met.includes(id)||!s.pack(id)||(s.edit(v=>{price&&(v.purse.rooms[id]=price),v.met.push(id)}),s.set({pets:[...s.settings.pets,id]}),
today(),s.push())},set(change){wish=cleanSettings({...wish,pets:s.settings.pets,...change},rules),write("settings",wish),remote?.write("settings",wish),fit(),("sound"in change||"vo\
lume"in change)&&s.world?.sounds.sample(),s.open&&!s.settings.pets.includes(s.open)&&(s.open=s.settings.pets[0]||null),s.tell()},mute(pet,secret,off=!0){let k=`${pet}:${secret}`,l=s.
settings.muted.filter(x=>x!==k);s.set({muted:off?[...l,k]:l})},restart(id){let blank=cleanSave(null,packs2);s.edit(v=>{id||(v.away={}),id||(v.purse={...blank.purse,day:v.purse.day,
lucky:v.purse.lucky});for(let p of packs2)(!id||p.id===id)&&(v.pets[p.id]={...blank.pets[p.id],name:v.pets[p.id].name,again:v.pets[p.id].again+1});for(let k of Object.keys(v.bonds))
(!id||k.split("|").includes(id))&&delete v.bonds[k];v.purse.made+=Math.max(0,-purse(v))});for(let p of s.world?.pets||[])(!id||p.id===id)&&p.renew();starter&&!id&&(s.save.met=[],s.
save.anew++,dirty=!0,fit(),s.tell()),s.push()},reset(){s.set({...cleanSettings({},rules),pets:s.settings.pets})},edit(fn){fn(s.save);for(let p of s.world?.pets||[])p.dressUp();s.keep(),
s.tell()},keep(){dirty=!0,soon||=setTimeout(()=>{soon=0,write("save",s.save),s.tell()},400),slow||=setTimeout(()=>{slow=0,s.push()},SLOW)},push(){dirty&&(write("save",s.save),remote&&
(dirty=!1,remote.write("save",s.save)))},pet:id=>s.world?.pets.find(p=>p.id===id),pack:id=>packs2.find(p=>p.id===id),wears:p=>wearing(p,s.save.pets[p.id],s.settings),nameOf:id=>s.save.
pets[id].name||s.pack(id).name,show(id,tab){s.open=id,tab&&(s.tab=tab),s.tell()},putOn(id,piece){let p=s.pack(id);s.wear(id,putOn(p,s.wears(p),piece))},isOn:(id,piece)=>isOn(s.pack(
id),s.wears(s.pack(id)),piece),wear(id,wear){s.edit(v=>{v.pets[id].wear=wear});let p=s.pet(id);if(p)for(let x of pieces(wear))s.world.count(p,"wear:"+x)},colour(id,colour){s.edit(v=>{
v.pets[id].colour=colour});let p=s.pet(id);p&&s.world.count(p,"colour:"+colour)},goHome(){s.edit(v=>{for(let p of Object.values(v.pets))p.at=null,p.place=""});for(let p of s.world?.
pets||[])if(!p.held){let f=p.fallback();p.go(()=>p.jump(f,p.free(p.homeX(f),f)))}},mount(layer){layer.classList.add("pxm-layer");let w=s.world=new World({layer,packs:packs2,places,
settings:s.settings,save:s.save,t,homeSide,still,onOpen,onSave:s.keep,onLevel:p=>{starter&&s.room&&w.news(p,t("room"),"care")},onPanel:(id,tab)=>{onPanel?.(id,tab)||s.show(id,tab)},
quakes});today();let day2=setInterval(today,6e5),leave=()=>{document.visibilityState==="hidden"&&s.push()};return addEventListener("storage",other),addEventListener("pagehide",s.push),
document.addEventListener("visibilitychange",leave),s.tell(),()=>{clearInterval(day2),removeEventListener("storage",other),removeEventListener("pagehide",s.push),document.removeEventListener(
"visibilitychange",leave),clearTimeout(soon),clearTimeout(slow),soon=slow=0,s.push(),w.dispose(),s.world===w&&(s.world=null)}},link(r2){remote=r2},receive(kind,value){if(kind==="se\
ttings"){let next=cleanSettings(value,rules);if(same(next,wish))return;wish=next,write("settings",next),fit()}else{let next=mergeSaves(s.save,value,packs2);if(same(next,s.save))return;
for(let p of packs2)s.save.pets[p.id]=next.pets[p.id];s.save.met=next.met,s.save.anew=next.anew,s.save.bonds=next.bonds,s.save.purse=next.purse,s.save.away=next.away,fit()}s.tell()}},
today=()=>{let w=s.world,date=dayOf(new Date);if(w){for(let p of w.pets)greet(p.own)&&w.check(p);if(!s.settings.unlocked){for(let id of s.met){let l=gifts(s.pack(id),s.save.pets[id]);
if(!l.length)continue;w.store();let p=s.pet(id);p&&w.news(p,t("seasonNew",{what:l.slice(0,3).map(x=>x.name).join(", ")+(l.length>3?" …":"")}),"looks")}for(let p of w.pets)p.dressUp();
s.save.purse.day===date||!w.pets.length||(Object.assign(s.save.purse,{day:date,lucky:0}),w.coin(w.pets[Math.floor(Math.random()*w.pets.length)],t("coinToday")))}}},wish=cleanSettings(
read("settings"),rules),fit=()=>{s.settings=wish,s.settings={...wish,pets:wish.pets.filter(id=>s.met.includes(id))},s.world?.apply(s.settings)};fit();let other=e2=>{for(let k of["s\
ave","settings"])e2.key===`${key}.${k}`&&e2.newValue&&s.receive(k,read(k))};return s}var PIXEL_MASCOTS={},HOME={PIXEL_MASCOTS};(function(globalThis2,module){let INK3="#17131c",WHITE="#ffffff",ROCK=["#2c2b35","#41414c","#5a5b67","#777986","#9da0ab"],HOT=["#5a180c","\
#8a2810","#b84216","#dc6a26","#ffa04a"],L0="#c23a10",L1="#ff6b1c",L2="#ffc04d",COLD="#38343f",HAT=["#7a2412","#a93a17","#d4531f","#f07a35"],BAND="#54180f",RUNE="#ffa53d",RED=["#7d1\
220","#a81b2c","#d62f3f","#f0616a"],WOOD2=["#4d2c1c","#7d4b2b","#ab7343"],GEM=["#ee7f27","#ffb545","#ffe08a","#fffbe6"],PAPER="#f6ead2",EMBER=[L1,L2,"#ffe9b0",L0],ox=25,oy=30,layer=()=>new Array(
8e3).fill(null),put2=(l,x,y,c)=>{x=Math.round(x)+ox,y=Math.round(y)+oy,x>=0&&y>=0&&x<100&&y<80&&(l[y*100+x]=c)},line2=(l,pts,c)=>{for(let i=1;i<pts.length;i++){let[x,y]=pts[i-1].map(
Math.round),[u,v]=pts[i].map(Math.round),dx=Math.abs(u-x),dy=-Math.abs(v-y),sx=x<u?1:-1,sy=y<v?1:-1;for(let e2=dx+dy;put2(l,x,y,c),!(x===u&&y===v);){let t=2*e2;t>=dy&&(e2+=dy,x+=sx),
t<=dx&&(e2+=dx,y+=sy)}}},poly=(l,pts,c)=>{pts=pts.map(p=>p.map(Math.round));let ys=pts.map(p=>p[1]);for(let y=Math.min(...ys);y<=Math.max(...ys);y++){let cut=[];for(let i=0,j=pts.length-
1;i<pts.length;j=i++){let[a2,b]=pts[i],[d,e2]=pts[j];b>y!=e2>y&&cut.push(a2+(y-b)*(d-a2)/(e2-b))}cut.sort((p,q)=>p-q);for(let i=0;i+1<cut.length;i+=2)for(let x=Math.ceil(cut[i]);x<=
cut[i+1];x++)put2(l,x,y,c)}line2(l,[...pts,pts[0]],c)},rect=(l,x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put2(l,Math.round(x)+i,Math.round(y)+j,c)},ell=(l,cx2,cy2,rx,ry,c)=>{
for(let y=Math.ceil(cy2-ry);y<=cy2+ry;y++)for(let x=Math.ceil(cx2-rx);x<=cx2+rx;x++)((x-cx2)/rx)**2+((y-cy2)/ry)**2<=1&&put2(l,x,y,c)},art=(l,x,y,rows,pal)=>rows.forEach((r2,j)=>[...r2].
forEach((k,i)=>{pal[k]&&put2(l,Math.round(x)+i,Math.round(y)+j,pal[k])})),part=(dst,fn,clip)=>{let t=layer();if(fn(t),clip){let m=layer();poly(m,clip,1);for(let i=0;i<t.length;i++)
m[i]||(t[i]=null)}for(let y=0;y<80;y++)for(let x=0;x<100;x++){let i=y*100+x;if(t[i]){dst[i]=t[i];continue}(x&&t[i-1]||x<99&&t[i+1]||y&&t[i-100]||y<79&&t[i+100])&&(dst[i]=INK3)}},hex=c=>[
1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix3=(a2,b,t)=>{if(t=Math.max(0,Math.min(1,t)),!t)return a2;let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(
16).padStart(2,"0")).join("")},TAU2=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU2*(f*n/48+o)),ramp=(f,a2,b)=>Math.max(0,Math.min(1,(f-a2)/(b-a2))),ease2=t=>t*t*(3-2*t),arc=t=>4*t*(1-t),
snap=t=>1+2.3*(t-1)**3+1.3*(t-1)**2,bump=(f,a2,b,c,d)=>snap(ramp(f,a2,b))*(1-ease2(ramp(f,c,d))),flip=(f,n,w=4)=>{let s=Math.floor(f/n)%2?1:-1;return lerp2(-s,s,ease2(ramp(f%n,0,w)))},
hash=n=>{let s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},lerp2=(a2,b,t)=>a2+(b-a2)*t,REST2={dx:0,dy:0,by:0,br:0,tx:0,lx:0,ly:0,hx:0,hy:0,tilt:0,tipx:0,tipy:0,ax:43,ay:39,
bx:8,bz:38,s0x:6,s0y:17,s1x:8,s1y:45,grip:.64,l1x:0,l1y:0,l2x:0,l2y:0,toe:0,crown:0,glow:1,gem:1,heat:0,cold:0,clay:0},staff=(x=0,y=0,lean2=0)=>({s0x:6+x+lean2,s0y:17+y,s1x:8+x,s1y:45+
y}),gemAt=P=>{let flat=Math.abs(P.s0x-P.s1x)>Math.abs(P.s0y-P.s1y),[u,v]=STAFF[P.staff]?.tip||[0,-5];return flat?[P.s0x+P.dx-Math.sign(P.s0x-P.s1x)*v,P.s0y+P.dy+u]:[P.s0x+P.dx+u,P.
s0y+P.dy+(P.s0y>P.s1y?-v:v)]},OPEN=[".kkkk.","k....k","k....k","k....k","k....k","k....k",".wwww."],IRIS=["wwbb","wwkb","bkko","bkko","woow"],EYES={shut:["......","......","......",
"k....k",".kkkk."],happy:["......","......",".kkkk.","k....k"],wide:[".kkkk.","kwwwwk","kwbbwk","kwkkwk","kwbbwk","kwwwwk",".wwww."],dizzy:[".kkkk.","kwwwwk","kwkkwk","kwkwwk","kwk\
kkk","kwwwwk",".wwww."]},MOUTH={smile:[0,0,["k..k",".kk."]],flat:[0,1,["kkkk"]],dot:[1,1,["kk"]],o:[1,0,["kk","kk"]],sad:[0,0,[".kk.","k..k"]],open:[0,0,["kkkk","krrk",".kk."]],grin:[
-1,0,["kkkkkk","kwwwwk",".krrk.","..kk.."]],yawn:[0,-1,[".kk.","krrk","krrk","krrk",".kk."]],wavy:[-1,0,[".k..k.","k.kk.k"]],side:[1,0,["..k","kk."]]};function eye(d,x,y,mode,lx2,ly,right,rock){
let pal={k:INK3,w:WHITE,b:"#b9541a",o:"#ec8a35"};if(EYES[mode])return art(d,x,y,EYES[mode],pal);art(d,x,y,OPEN,pal),lx2=Math.max(-1,Math.min(1,Math.round(lx2))),ly=Math.max(-1,Math.
min(1,Math.round(ly)));for(let j=0;j<5;j++)for(let i=0;i<4;i++)put2(d,x+1+i,y+1+j,pal[IRIS[j-ly]?.[i-lx2]||"w"]);if(mode==="half"&&(rect(d,x,y,6,3,rock),rect(d,x,y+3,6,1,INK3)),mode===
"cross")for(let i=0;i<6;i++){let k=Math.round((right?5-i:i)*.6);for(let j=0;j<k;j++)put2(d,x+i,y+j,rock);put2(d,x+i,y+k,INK3),put2(d,x+i,y+k+1,INK3)}}let CANDY="#d62f3f",ICE=["#2f7\
fb8","#6cc4ec","#b9ecfb","#ffffff"],WOOL=["#174f58","#227783","#3a9da6"],SNOW="#f7fbff",SHADE="#b9cbe0",STAFF={plain:{wood:WOOD2,gem:GEM,top:["..32...",".3221..",".32211.",".32110.",
".22110.","w.110.w","ww.0.ww",".wwwww."]},santa:{wood:["#b9aeb8","#efe6e2","#ffffff"],stripe:CANDY,gem:GEM,tip:[-4,-6],whole:(pl,g)=>{let cane=(u,v,s)=>pl(u,v,((s+60)/2.6|0)%2?CANDY:
u===-1||u===-9?"#d9cdd4":"#fff8f4");for(let v=0;v>-8;v--)for(let u=-1;u<2;u++)cane(u,v,v+u);for(let v=-13;v<-7;v++)for(let u=-10;u<3;u++){let z=Math.hypot(u+4,v+7.5);z>2.7&&z<5.7&&
cane(u,v,-7.5-4.2*Math.atan2(-(v+7.5),u+4))}for(let v=-7;v<-3;v++)for(let u=-9;u<-6;u++)(v<-4||u===-8)&&cane(u,v,v+u+9);[[".3.","322","321","210",".0."]].forEach(a2=>a2.forEach((row2,j)=>[
...row2].forEach((k,i)=>{g[k]&&pl(i-5,j-8,g[k])}))),["gg.gg","gGrGg",".grg.","gg.gg"].forEach((row2,j)=>[...row2].forEach((k,i)=>{k!=="."&&pl(i-2,j-1,{g:"#3f9b57",G:"#2c7040",r:L2}[k])}))}},
frost:{wood:["#34506e","#5f86a8","#a9cfe6"],gem:ICE,join:1,tip:[0,-5],top:["....3....",".2..3..2.","..2.2.2..","...232...","332323233","...232...","..1.2.1..",".1..2..1.","...www..\
."]},woolly:{wood:WOOD2,gem:GEM,tip:[-7,-1],whole:(pl,g)=>{for(let v=0;v>-8;v--)for(let u=-1;u<2;u++)pl(u,v,u<0?WOOD2[2]:WOOD2[1]);for(let v=-12;v<-7;v++)for(let u=-9;u<3;u++){let z=Math.
hypot(u+3.5,v+7.5);z>2.4&&z<4.9&&pl(u,v,v<-10||u<-5?WOOD2[2]:WOOD2[1])}pl(-7,-7,WOOD2[1]),pl(-7,-6,WOOD2[0]),[".ooo.","ooooo","o322o","o322o","o211o","o110o","ooooo"].forEach((row2,j)=>[
...row2].forEach((k,i)=>{k!=="."&&pl(i-9,j-5,k==="o"?"#5a3a22":g[k])}))}}};Object.assign(STAFF,{oak:STAFF.plain,cane:STAFF.santa,flake:STAFF.frost,crook:STAFF.woolly,moon:{wood:["#\
2b2733","#4a4455","#7b7490"],gem:GEM,tip:[0,-7],whole:(pl,g)=>{for(let v=-2;v<2;v++)for(let u=-2;u<3;u++)(v>-2||Math.abs(u)<2)&&pl(u,v,v===1?"#a8721c":u<0?"#ffe08a":"#e0a52a");for(let v=-14;v<
-1;v++)for(let u=-6;u<7;u++)Math.hypot(u,v+7.5)<6&&Math.hypot(u,v+9.6)>4.6&&pl(u,v,u<-2?"#ffe08a":u>3?"#a8721c":"#e0a52a");[".3.","322","321",".1."].forEach((row2,j)=>[...row2].forEach(
(k,i)=>{g[k]&&pl(i-1,j-10,g[k])}))}},amethyst:{wood:["#3a3340","#5d5366","#8a7f94"],gem:["#5b3a9e","#8a5fd6","#b995f5","#efe4ff"],tip:[0,-6],top:["....3....","...322...","...322...",
"3..322..2","32.3211.1","322321.21",".3232111.","..w211w..","..wwwww.."]},sprout:{wood:["#4d3a1c","#7d5f2b","#ab8a43"],gem:["#3f8f3a","#7fd46a","#c9f5a8","#f4ffe6"],tip:[-1,-8],whole:(pl,g)=>{
for(let v=0;v>-6;v--)for(let u=-1;u<2;u++)pl(u,v,u<0?"#ab8a43":"#7d5f2b");for(let v=-12;v<-5;v++){let w=Math.round(3.4*Math.sin((v+13)/7*Math.PI));for(let s of[-1,1])pl(s*w,v,s<0?"\
#ab8a43":"#7d5f2b"),pl(s*w+s,v,s<0?"#ab8a43":"#4d3a1c")}[".3.","322","321",".1."].forEach((row2,j)=>[...row2].forEach((k,i)=>{g[k]&&pl(i-1,j-10,g[k])}));for(let[x,y,s]of[[4,-4,1],[
-4,-13,-1],[3,-13,1]])[".LLd","LLd.","d..."].forEach((row2,j)=>[...row2].forEach((k,i)=>{k!=="."&&pl(x+s*(i-(s<0,0)),y-1+j,k==="L"?"#7cc05a":"#3f8a3a")}))}},heart:{wood:["#7a3550",
"#b05a7c","#e39ab4"],gem:["#a81f4b","#e8456f","#ff8fa8","#fff0f3"],tip:[0,-6],whole:(pl,g)=>{[".11...11.","1322.2221","132222221","122222221",".1222221.","..12220..","...120...",".\
...0...."].forEach((row2,j)=>[...row2].forEach((k,i)=>{g[k]&&pl(i-4,j-10,g[k])}));for(let[u,v,c]of[[-2,-2,1],[-3,-3,2],[2,-2,0],[3,-3,1],[-1,-1,1],[0,-1,1],[1,-1,0],[-1,0,1],[0,0,1],
[1,0,0]])pl(u,v,["#a8721c","#e0a52a","#ffd45e"][c])}},lolly:{wood:["#b98a4e","#dcb377","#f3d9a8"],gem:["#d0456f","#ff6f91","#ffa3b8","#ffe3ea"],tip:[0,-9],whole:(pl,g)=>{for(let v=-15;v<
0;v++)for(let u=-4;u<5;u++){if(v<-13&&Math.abs(u)>2||v<-14&&Math.abs(u)>1||v===-1&&Math.abs(u)>3||u>1&&v<-12||u>2&&v<-10)continue;let c=v<-10?["#c98a1c","#ffc23d","#ffe08a"]:v<-5?[
g[0],g[1],g[2]]:["#2f8fa8","#4fc3d9","#a3e8f2"];pl(u,v,u<-2?c[2]:u>2||u===0&&v>-12&&v<-2?c[0]:c[1])}pl(-2,-12,"#fff6dc"),pl(-2,-9,g[3]),pl(-2,-8,g[3])}}}),Object.assign(STAFF,{lamp:{
wood:["#23262e","#4a505e","#8b93a5"],gem:["#c98a1c","#ffc23d","#ffe08a","#fffbe6"],tip:[0,-6],whole:(pl,g)=>{["....0....","...010...","..01110..",".0111110.",".0gGGGg0.",".0gGWGg0.",
"..0gGg0..","..0ggg0..","..00000..","...010..."].forEach((row2,j)=>[...row2].forEach((k,i)=>{let c={0:"#23262e",1:"#8b93a5",g:g[1],G:g[2],W:g[3]}[k];c&&pl(i-4,j-10,c)}))}},blade:{wood:[
"#1f5fd0","#8fc8ff","#ffffff"],gem:["#2f8fff","#7db8ff","#c4e2ff","#ffffff"],tip:[0,-3],hilt:.58,whole:(pl,g)=>{for(let[u,v,k]of[[0,-4,2],[-1,-3,2],[0,-3,3],[1,-3,1],[-1,-2,2],[0,-2,
3],[1,-2,1],[-1,-1,2],[0,-1,3],[1,-1,1]])pl(u,v,g[k])}}}),Object.assign(STAFF,{mic:{wood:["#23262e","#4a505e","#8b93a5"],gem:["#59607a","#8f99b8","#c9d3ee","#ffffff"],tip:[0,-5],top:[
"..222..",".23212.","2321212","2212121","1121210",".12120.",".wwwww.","..www.."]},egg:{wood:["#7d4b8f","#b07cc6","#e0bdf0"],gem:["#2f9e8f","#5fd0c0","#b9f2e6","#ffffff"],tip:[0,-6],
whole:(pl,g)=>{["..322..",".32221.",".pypyp.","3222221","2w2w2w1","2222221",".ypypy.",".11110.","..000.."].forEach((row2,j)=>[...row2].forEach((k,i)=>{let c={p:"#ff7fa3",y:"#ffd45e",
w:"#ffffff"}[k]||g[k];c&&pl(i-3,j-9,c)}));for(let[u,v]of[[-3,1],[-2,0],[2,0],[3,1],[-3,0],[3,0],[0,0],[-1,0],[1,0]])pl(u,v,"#ff7fa3")}},leaf:{wood:WOOD2,gem:["#a8341f","#dc5a2e","#\
ff9b4a","#ffd67a"],tip:[0,-7],whole:(pl,g)=>{[".....3.....",".2...2...1.",".22.222.11.","..2222211..","32222222110",".222232211.","..2223221..",".22.232.10.",".....3.....",".....w.\
...."].forEach((row2,j)=>[...row2].forEach((k,i)=>{let c=k==="w"?WOOD2[1]:g[k];c&&pl(i-5,j-10,c)}))}},broom:{wood:WOOD2,gem:["#a87a2c","#d9a945","#f0cb6e","#fbe6a4"],tip:[0,-7],whole:(pl,g)=>{
[".3..2..2.","32.32.21.","322322211","322322211",".3223221.",".3222211.","..rrrrr..","..rrrrr..","...www..."].forEach((row2,j)=>[...row2].forEach((k,i)=>{let c=k==="r"?RED[2]:k==="\
w"?WOOD2[1]:g[k];c&&pl(i-4,j-9,c)}))}},ladle:{wood:WOOD2,gem:["#2f8a2c","#57c23a","#9cf062","#e4ffc2"],tip:[0,-4],whole:(pl,g)=>{[".3......","...2..3.",".223222.","w222221w","Wwwww\
wwD","WwwwwwDD",".WwwwDD.","..wwDD.."].forEach((row2,j)=>[...row2].forEach((k,i)=>{let c={w:WOOD2[1],W:WOOD2[2],D:WOOD2[0]}[k]||g[k];c&&pl(i-4,j-8,c)}))}}});let FULL2={moss:{head:"\
moss",hand:"sprout"},hood:{head:"hood",hand:"blade"},clay:{head:"none",hand:"lamp"},disco:{head:"disco",hand:"mic"},quartz:{head:"quartz",hand:"heart"},cactus:{head:"cactus",hand:"\
sprout"},chick:{head:"chick",hand:"egg"},beach:{head:"beach",hand:"lolly"},acorn:{head:"acorn",hand:"leaf"},cauldron:{head:"cauldron",hand:"ladle"},snow:{head:"snow",hand:"broom"},
pudding:{head:"pudding",hand:"cane"}},SKIN={disco:[["#4b5270","#7480a6","#a6b3d6","#cbd6f2","#f4f8ff"],"#7480a6"],quartz:[["#7c2f5c","#b04a82","#e279ac","#f7a8cb","#ffe0ee"],"#ffd3\
e6"],cactus:[["#1f5a3a","#2f8049","#4faa58","#82cf72","#c4f0a4"],"#2f8049"],chick:[["#b8741a","#e6a52a","#ffd34d","#ffe588","#fff6c8"],"#e6a52a"],beach:[["#8f9ac0","#c3cbe6","#f6f8\
ff","#ffffff","#ffffff"],"#c3cbe6"],acorn:[["#6b3d1c","#9a5c2a","#c98544","#e6ad6c","#ffd9a0"],"#9a5c2a"],snow:[["#8fa3c9","#c3d2ee","#f2f7ff","#ffffff","#ffffff"],"#c3d2ee"],pudding:[
["#3a1f1a","#5a3226","#7d4a34","#a56a4a","#cf9a74"],"#5a3226"],cauldron:[["#15161f","#262835","#3a3d4f","#565b73","#8289a6"],"#7be04a"]},SLOTS2={neck:["scarf","bow","amulet","beard"],
head:["plain","woolly","frost","santa","blue","grey","straw","party","tophat","miner","flowers","crown","midnight","meadow","bunny","maple","pumpkin","none"],hand:["oak","crook","c\
ane","flake","sprout","amethyst","moon","heart","lolly"],full:["moss","hood","clay","disco","quartz","cactus","chick","beach","acorn","cauldron","snow","pudding"]},OPEN_TOP=["none",
"party","flowers","crown"],clothes=o=>{let l=String(o.outfit||"plain").split("+"),of=k=>l.find(x=>SLOTS2[k].includes(x)),full=of("full");return full?{full,...FULL2[full]}:{head:of(
"head")||"plain",neck:of("neck"),hand:of("hand")}},OUTFITS=["plain","santa","frost","woolly"],HATS={grey:["#4a4852","#6b6975","#92909c","#bab8c4"],blue:["#1b2a5e","#263d86","#3559b\
5","#6f93e6"],midnight:["#0b0d22","#171b40","#262d63","#5d6cc0"],meadow:["#2b5a2c","#417f38","#5fa848","#a4da78"],bunny:["#7f6299","#a88bc4","#cdb4e4","#efe2fa"],maple:["#6e2412","\
#9c3c1a","#c75f26","#ee9b45"]},SABER=["#2f8fff","#9fd4ff"];function moai(d,look,o){let G=["#4a4944","#6d6b63","#8c8a80","#adaba0"];part(d,t=>{poly(t,[[14,15],[38,15],[39,26],[38,40],
[34,47],[18,47],[14,40],[13,26]],G[2]),poly(t,[[34,15],[38,15],[39,26],[38,40],[34,47],[30,47],[34,38]],G[1]),line2(t,[[14,16],[13,26],[14,40]],G[3]),rect(t,10,25,4,11,G[1]),rect(t,
38,25,4,11,G[0])}),rect(d,15,21,22,3,G[3]),rect(d,15,24,9,4,G[0]),rect(d,28,24,9,4,G[0]);for(let x of[18,31])rect(d,x+look,25,3,2,WHITE),rect(d,x+1+look,25,1,2,INK3);poly(d,[[25,22],
[27,22],[30,35],[22,35]],G[3]),line2(d,[[28,23],[30,35],[22,35]],G[0]),rect(d,19,38,14,2,G[3]),rect(d,19,40,14,1,INK3),rect(d,20,41,12,2,G[1]);for(let[x,y]of[[17,31],[34,33],[18,45],
[24,18],[32,44]])put2(d,x,y,G[0])}let GOLD2=["#a8721c","#e0a52a","#ffd45e","#fff0b8"],NEW_HATS={tophat(d,q,Q){let C=["#17141c","#2b2733","#453f52","#6f6880"],tube=Q([[15,23],[14,3],
[38,3],[37,23]],[0,.25,.25,0]);part(d,t=>{poly(t,Q([[7,22],[45,22],[46,25],[40,27],[12,27],[6,25]]),C[1]),line2(t,Q([[8,22],[14,22]]),C[3]),line2(t,Q([[12,26],[40,26]]),C[0])}),part(
d,t=>{poly(t,tube,C[1]),poly(t,Q([[32,3],[38,3],[37,23],[31,23]],[.25,.25,0,0]),C[0]),poly(t,Q([[16,4],[18,4],[19,18],[17,18]],[.25,.25,0,0]),C[2]),line2(t,Q([[15,3],[37,3]],[.25,.25]),
C[2]),poly(t,Q([[15,18],[37,18],[37,22],[15,22]]),RED[1]),line2(t,Q([[15,18],[30,18]]),RED[2])},tube)},straw(d,q,Q){let C=["#a87a2c","#d9a945","#f0cb6e","#fbe6a4"],dome2=Q([[13,22],
[15,13],[20,9],[32,9],[37,13],[39,22]]);part(d,t=>{poly(t,Q([[2,25],[13,21],[39,21],[50,25],[46,28],[36,26],[16,26],[6,28]]),C[2]),line2(t,Q([[6,28],[16,26],[36,26],[46,28]]),C[0]);
for(let x=6;x<47;x+=4)put2(t,...q([x,24]),C[1]);for(let[x,y]of[[3,26],[49,26]])put2(t,...q([x,y]),C[0])}),part(d,t=>{poly(t,dome2,C[2]),poly(t,Q([[33,9],[37,13],[39,22],[34,22],[34,
14]]),C[1]),line2(t,Q([[16,15],[20,10],[25,10]]),C[3]);for(let y=11;y<18;y+=2)for(let x=17+y%4;x<36;x+=4)put2(t,...q([x,y]),C[1]);poly(t,Q([[14,18],[38,18],[39,21],[13,21]]),"#3a7f\
b8"),line2(t,Q([[14,18],[30,18]]),"#6cb3e0")},dome2)},party(d,q,Q){let cone=Q([[15,23],[26,2],[37,23]],[0,.3,0]);part(d,t=>{poly(t,cone,"#3fa7a0");for(let y2=2;y2<24;y2++)for(let x2=14;x2<
39;x2++){let[u,v]=q([x2,y2],(23-y2)/70).map(Math.round),i=(v+oy)*100+u+ox;t[i]&&(t[i]=(x2+y2*1.4|0)%9<4?x2>28?"#d9992e":"#ffd45e":x2>28?"#8f3f9e":"#c25fd0")}},cone);let[x,y]=q([26,
2],.3);part(d,t=>{ell(t,x,y,3.6,3.2,"#fffaf2"),put2(t,x+2,y+1,"#c6bfd0"),put2(t,x-1,y+2,"#c6bfd0")}),part(d,t=>{for(let i=0;i<6;i++)ell(t,...q([15+i*4.4,23+i%2]),2.4,2,i%2?"#ff8fa3":
"#ff5f6d")})},miner(d,q,Q,P){let C=["#a8721c","#e0a52a","#ffc94a","#ffe9a0"],dome2=Q([[11,22],[12,14],[18,8],[25,6],[33,8],[39,14],[41,22]]),[x,y]=q([26,14]),on=Math.max(0,Math.min(
1,P.gem));part(d,t=>{poly(t,dome2,C[2]),poly(t,Q([[33,8],[39,14],[41,22],[35,22],[35,15]]),C[1]),line2(t,Q([[14,15],[18,10],[23,8]]),C[3]);for(let z of[19,33])line2(t,Q([[z,9],[z+(z<
26?-2:2),20]]),C[1])},dome2),part(d,t=>{poly(t,Q([[7,22],[45,22],[46,25],[43,26],[9,26],[6,25]]),C[2]),line2(t,Q([[9,26],[43,26]]),C[0]),line2(t,Q([[8,22],[20,22]]),C[3])}),part(d,
t=>{ell(t,x,y,5,5,"#6b6675"),ell(t,x,y,3.4,3.4,mix3("#7d7888","#ffd97a",on)),ell(t,x-.5,y-.5,1.8,1.8,mix3("#9a94a5","#fffbe6",on))})},flowers(d,q){let F=[["#ff8fa3","#ffd45e"],["#f\
fffff","#ffb545"],["#b995f5","#ffe08a"],["#ffd45e","#c25a28"]];part(d,t=>{for(let x=11;x<42;x++)rect(t,...q([x,23+Math.round(1.5*Math.sin((x-11)/31*Math.PI))]),1,3,x%3?"#4f9a45":"#\
7cc05a")}),[12,19,26,33,40].forEach((x,i)=>part(d,t=>{let[u,v]=q([x,23.5+1.5*Math.sin((x-11)/31*Math.PI)]).map(Math.round),[c,m]=F[i%4];rect(t,u-1,v-2,3,5,c),rect(t,u-2,v-1,5,3,c),
rect(t,u,v,1,1,m),put2(t,u-1,v,m),put2(t,u,v-1,m)}))},crown(d,q,Q){let rim=Q([[11,26],[10,14],[16,19],[19,12],[23,18],[26,10],[29,18],[33,12],[36,19],[42,14],[41,26]]);part(d,t=>{poly(
t,rim,GOLD2[1]),poly(t,Q([[33,12],[36,19],[42,14],[41,26],[34,26]]),GOLD2[0]),line2(t,Q([[11,16],[12,22]]),GOLD2[3]),line2(t,Q([[19,14],[19,20]]),GOLD2[2]),line2(t,Q([[26,12],[26,18]]),
GOLD2[2]),poly(t,Q([[11,23],[41,23],[41,26],[11,26]]),GOLD2[2]),line2(t,Q([[11,26],[41,26]]),GOLD2[0])},rim);for(let[x,c,l]of[[17,"#3f8fd0","#b9ecfb"],[26,"#d62f3f","#ffb0ba"],[35,
"#3f9b57","#c9f5a8"]]){let[u,v]=q([x,22]).map(Math.round);rect(d,u-1,v-1,3,3,c),put2(d,u-1,v-1,l)}}};NEW_HATS.pumpkin=(d,q,Q,P)=>{let C=["#9c4312","#d46a1a","#f08c2c","#ffbb66"],on=Math.
max(0,Math.min(1,P.glow)),lit=mix3("#3a1a0c","#ffd45e",on),shell=Q([[10,25],[8,17],[12,9],[19,5],[33,5],[40,9],[44,17],[42,25],[36,27],[16,27]],[0,0,.1,.2,.2,.1,0,0,0,0]);part(d,t=>{
poly(t,Q([[24,6],[24,1],[28,-2],[31,-1],[28,2],[29,6]],[.2,.5,1,1,.5,.2]),"#5d8a3a"),line2(t,Q([[25,5],[25,1],[28,-1]],[.2,.5,1]),"#9cc466")}),part(d,t=>{poly(t,shell,C[2]),poly(t,
Q([[34,5],[40,9],[44,17],[42,25],[36,27],[38,17]],[.2,.1,0,0,0,0]),C[1]),line2(t,Q([[11,14],[13,10],[18,7]],[0,.1,.2]),C[3]);for(let[a2,b]of[[20,15],[26,26],[32,37]])line2(t,Q([[a2,
6],[b,16],[a2,26]],[.2,0,0]),C[b>30?0:1])},shell);for(let x of[15,29])poly(d,Q([[x,16],[x+4,11],[x+7,16]]),lit);poly(d,Q([[13,19],[17,21],[35,21],[39,19],[36,24],[16,24]]),lit);for(let[
x,y]of[[20,21],[31,21],[25,23]])rect(d,...q([x,y]).map(Math.round),3,2,C[2])};let TRIMS={midnight:{front(d,q){let[x,y]=q([26,13],.05).map(Math.round);for(let[u,v,n]of[[34,17,0],[18,
16,0],[31,5,0],[38,9,1]])star(d,...q([u,v],v<10?.6:0).map(Math.round),n,"#ffe08a");part(d,t=>{ell(t,x,y,5,5,GOLD2[1]),line2(t,[[x-4,y-2],[x-2,y-4]],GOLD2[3]),ell(t,x,y,3.6,3.6,"#ff\
f6e2");for(let[u,v]of[[0,-3],[3,0],[0,3],[-3,0]])put2(t,x+u,y+v,GOLD2[0])}),line2(d,[[x,y],[x,y-2]],INK3),line2(d,[[x,y],[x-1,y-2]],INK3),put2(d,x,y,"#d62f3f")}},meadow:{front(d,q){
for(let[x2,c,m]of[[13,"#ffffff","#ffd45e"],[20,"#ff8fa3","#ffe08a"],[27,"#ffe08a","#e0752a"],[34,"#ffffff","#ffd45e"],[40,"#c9a3ff","#ffe08a"]]){let[u,v]=q([x2,20]).map(Math.round);
part(d,t=>{rect(t,u-1,v-2,3,5,c),rect(t,u-2,v-1,5,3,c),rect(t,u,v,1,1,m)})}let[x,y]=q([26,10],.15).map(Math.round);part(d,t=>{rect(t,x-2,y-1,5,3,"#e23b32"),rect(t,x-1,y-2,3,1,"#e23\
b32"),rect(t,x+3,y-1,1,3,INK3),put2(t,x-1,y-1,INK3),put2(t,x+1,y-1,"#ffb0a8"),put2(t,x+1,y+1,INK3),put2(t,x-2,y+1,INK3)})}},bunny:{back(d,q,Q){for(let[pts,inn]of[[[[14,21],[10,8],[
9,-4],[12,-9],[16,-6],[19,6],[20,18]],[[14,15],[12,5],[12,-4],[14,-4],[16,6],[17,15]]],[[[33,18],[38,6],[41,-3],[46,-5],[48,0],[45,10],[40,21]],[[37,15],[41,6],[44,-1],[45,1],[43,9],
[39,16]]]]){let w=pts.map(p=>(20-p[1])/55);part(d,t=>{poly(t,Q(pts,w),"#f6f0ea"),poly(t,Q(inn,inn.map(p=>(20-p[1])/55)),"#ffb3c4")})}},front(d,q){[["#ffd45e","#e8a52a"],["#8fe3d6",
"#4fb8a8"],["#ff9fb8","#e8688c"]].forEach(([c,e2],i)=>{let[x,y]=q([17+i*9,20]).map(Math.round);part(d,t=>{rect(t,x-2,y-1,5,4,c),rect(t,x-1,y-3,3,6,c),rect(t,x-2,y,5,1,WHITE),put2(t,
x+2,y+1,e2),put2(t,x+1,y+2,e2)})})}},maple:{front(d,q){let LEAF=["...#...",".#.#.#.","#######",".#####.","##.#.##","...#..."];for(let[x2,y2,c,v]of[[10,23,"#e0a52a","#a8721c"],[42,23,
"#e0a52a","#a8721c"],[17,21,"#d6402a","#8f1f16"],[35,21,"#d6402a","#8f1f16"],[26,21,"#f08c2c","#a8481a"]]){let[a2,b]=q([x2,y2]).map(Math.round);part(d,t=>LEAF.forEach((row2,j)=>[...row2].
forEach((k,i)=>{k==="#"&&put2(t,a2-3+i,b-3+j,i===3&&j>1?v:c)})))}let[x,y]=q([41,14],1).map(Math.round);part(d,t=>{rect(t,x-2,y+1,5,4,"#c98a4a"),rect(t,x-1,y+5,3,1,"#c98a4a"),put2(t,
x-1,y+2,"#f0c080"),rect(t,x-3,y-1,7,2,"#6b4a2a"),rect(t,x-2,y-2,5,1,"#8a6238"),put2(t,x,y-3,"#6b4a2a")})}}},BLOW=["#2f8a2c","#57c23a","#9cf062","#e4ffc2"];Object.assign(NEW_HATS,{disco(d,q,Q,P,f){
part(d,t=>{rect(t,...q([24,12]),5,5,GOLD2[1]),rect(t,...q([24,12]),1,5,GOLD2[3]),rect(t,...q([28,12]),1,5,GOLD2[0])}),part(d,t=>{let[x,y]=q([26,9]).map(Math.round);for(let[i,j]of[[
-1,2],[-2,1],[-2,0],[-1,-1],[0,-1],[1,-1],[2,0],[2,1],[1,2]])put2(t,x+i,y+j,GOLD2[2])}),[[10,14,0],[42,16,16],[14,38,32],[45,33,8]].forEach(([x,y,z])=>{let k=(f+z)%48;k<12&&star(d,
...q([x,y]).map(Math.round),k>3&&k<9?1:0,["#ffffff","#ff9ad0","#8fe8ff","#ffe08a"][z%5%4])})},quartz(d,q,Q,P,f){for(let[x,h,w,l]of[[15,9,2.5,-4],[38,10,2.5,5],[20,14,3,-2],[33,13,3,
3],[26,19,4,0]]){let a2=Q([[x-w,23],[x-w+l*.7,23-h+4],[x+l,23-h],[x+w+l*.7,23-h+4],[x+w,23]]),m=Q([[x,23],[x+l*.7,23-h+5]]);part(d,t=>{poly(t,a2,"#f58fc0"),poly(t,[a2[0],a2[1],a2[2],
m[1],m[0]],"#ffc2de"),poly(t,[m[0],m[1],a2[3],a2[4]],"#d8609c"),line2(t,[a2[1],m[1],a2[3]],"#fff0f7"),line2(t,[m[1],a2[2]],"#fff0f7")},a2)}let k=f%40;k<10&&star(d,...q([[27,7],[15,
14],[39,13]][(f/40|0)%3]).map(Math.round),k>2&&k<8?1:0,"#ffffff")},cactus(d,q){let[x,y]=q([26,14]).map(Math.round);part(d,t=>{for(let[i,j]of[[-5,0],[5,0],[-4,-4],[4,-4],[0,-6]])ell(
t,x+i,y+j,2.6,2.6,i<0?"#ff9cc4":"#f0609a")}),part(d,t=>{for(let[i,j]of[[-3,1],[3,1],[0,-2]])ell(t,x+i,y+j,2.4,2.2,i>0?"#ff85b4":"#ffc4dc")}),part(d,t=>rect(t,x-1,y-1,3,3,"#ffd45e"))},
chick(d,q,Q){let shell=Q([[11,24],[12,15],[17,8],[23,5],[29,5],[35,8],[40,15],[41,24],[37,20],[33,25],[29,20],[25,25],[21,20],[16,25]]);part(d,t=>{poly(t,shell,"#f8f1e4"),poly(t,Q(
[[33,7],[36,9],[40,15],[41,24],[37,20],[36,13]]),"#d9cbb8"),line2(t,Q([[14,14],[18,9],[23,6]]),"#ffffff");for(let[x,y,c]of[[20,13,"#8fd8cf"],[28,10,"#ffb0c4"],[33,15,"#8fd8cf"],[25,
17,"#ffd98a"],[16,18,"#ffb0c4"]]){let[u,v]=q([x,y]).map(Math.round);rect(t,u-1,v-1,3,3,c),rect(t,u,v-1,1,1,c)}},shell)},beach(d,q){part(d,t=>{let[x,y]=q([26,17]).map(Math.round);ell(
t,x,y,4.4,1.8,"#ffffff"),rect(t,x-1,y-2,3,2,"#c3cbe6")})},acorn(d,q,Q){let C=["#4a2f1c","#6e4a2c","#94693f","#c39763"],cup=Q([[8,23],[9,17],[14,11],[21,7],[31,7],[38,11],[43,17],[44,
23],[40,26],[26,27],[12,26]]);part(d,t=>{poly(t,Q([[24,9],[23,3],[25,0],[29,1],[28,9]]),C[1]),line2(t,Q([[24,7],[24,3],[26,1]]),C[3])}),part(d,t=>{poly(t,cup,C[2]),poly(t,Q([[34,9],
[38,11],[43,17],[44,23],[40,26],[33,26],[38,19]]),C[1]);for(let j=0;j<5;j++)for(let i=-1;i<9;i++){let[x,y]=q([9+i*5+j%2*2.5,11+j*4]).map(Math.round);for(let[u,v,k]of[[0,1,0],[1,2,0],
[2,2,0],[3,1,0],[1,0,3],[2,0,3]]){let n=(y+v+oy)*100+x+u+ox;t[n]&&(t[n]=k&&x>34?C[2]:C[k])}}},cup),part(d,t=>{let[x,y]=q([33,4]).map(Math.round);poly(t,[[x-4,y+2],[x,y-3],[x+6,y-4],
[x+5,y+1],[x,y+3]],"#dc5a2e"),line2(t,[[x-4,y+2],[x+4,y-3]],"#ffb070")})},snow(d,q0,Q0){let q=([x,y],t)=>q0([x,y-2],t),Q=p=>Q0(p.map(([x,y])=>[x,y-2])),pail=Q([[14,23],[18,5],[35,5],
[39,23]]);part(d,t=>{for(let[x,y]of[[12,21],[11,24],[12,27],[15,30],[37,30],[40,27],[41,24],[40,21]]){let[u,v]=q([x,y]).map(Math.round);y<27&&rect(t,u,v,1,3,"#aab2c2")}}),part(d,t=>{
poly(t,pail,"#e0505a"),poly(t,Q([[31,5],[35,5],[39,23],[33,23]]),"#a82f40"),poly(t,Q([[18,6],[21,6],[19,22],[16,22]]),"#ff8f8f"),poly(t,Q([[17,10],[36,10],[36,12],[16,12]]),"#fff1e\
6")},pail),part(d,t=>{poly(t,Q([[12,22],[41,22],[42,25],[11,25]]),"#e0505a"),line2(t,Q([[12,22],[40,22]]),"#ff8f8f"),line2(t,Q([[12,25],[41,25]]),"#a82f40")}),part(d,t=>{for(let[x,
y,r2]of[[20,5,2.6],[25,4,3],[31,4.4,2.8]])ell(t,...q([x,y]),r2,r2*.7,"#ffffff")})},pudding(d,q,Q){let ice=Q([[9,23],[11,16],[16,10],[22,7],[31,7],[37,10],[42,16],[44,23],[42,28],[40,
24],[36,23],[34,27],[31,23],[26,22],[22,23],[20,26],[17,23],[14,25],[12,29]]);part(d,t=>{poly(t,ice,"#fff8ee"),poly(t,Q([[34,9],[37,10],[42,16],[44,23],[42,28],[40,23],[38,15]]),"#\
dccfc9"),line2(t,Q([[13,16],[17,11],[21,9]]),"#ffffff")},ice);for(let s of[-1,1])part(d,t=>{let[x,y]=q([26,7]).map(Math.round);[[2,-1,3],[4,-3,4],[6,-2,4],[8,-3,3]].forEach(([i,j,h])=>rect(
t,x+s*i-(s<0?1:0),y+j,2,h,s<0?"#56b05c":"#2f8a45")),line2(t,[[x+s*2,y],[x+s*8,y-2]],"#1f5f32")});part(d,t=>{let[x,y]=q([26,6]).map(Math.round);for(let[i,j]of[[-2,0],[2,0],[0,-3]])ell(
t,x+i,y+j,2,2,"#e23b4e");for(let[i,j]of[[-3,-1],[1,-1],[-1,-4]])put2(t,x+i,y+j,"#ffc0c0")})},cauldron(d,q,Q,P,f){let K2=SKIN.cauldron[0],b=i=>Math.sin(f*TAU2/24+i*2.1);part(d,t=>{poly(
t,Q([[13,20],[14,14+b(0)],[18,11+b(1)],[23,13],[27,9+b(2)],[32,12],[36,11+b(3)],[39,15],[39,20]]),BLOW[1]),poly(t,Q([[33,13],[36,12+b(3)],[39,15],[39,20],[34,20]]),BLOW[0]),line2(t,
Q([[15,15+b(0)],[18,12+b(1)]]),BLOW[3]),line2(t,Q([[25,11+b(2)],[27,10+b(2)]]),BLOW[3])});for(let[x,z,r2]of[[20,0,2.6],[31,17,3.2],[26,32,2]]){let k=(f+z)%48/48;k<.8&&part(d,t=>{let[
u,v]=q([x+Math.sin(k*9)*1.4,11-k*14]);ell(t,u,v,r2*Math.min(1,k*5),r2*Math.min(1,k*5),BLOW[2]),put2(t,u-1,v-1,BLOW[3])})}part(d,t=>{poly(t,Q([[7,19],[45,19],[46,22],[44,25],[8,25],
[6,22]]),K2[2]),line2(t,Q([[8,19],[44,19]]),K2[4]),line2(t,Q([[8,25],[44,25]]),K2[0]),poly(t,Q([[38,20],[45,20],[45,24],[38,24]]),K2[1])}),part(d,t=>{for(let[x,h]of[[13,7],[16,4],[
34,5],[39,9]]){let[u,v]=q([x,18]).map(Math.round);rect(t,u-1,v,3,h,BLOW[1]),rect(t,u-1,v,1,h-1,BLOW[2]),put2(t,u,v+h,BLOW[1])}})}});let TILE=["#8fe8ff","#ff9ad0","#ffe08a","#c4a6ff"],
PAINT={disco:{dome:1,on(d,P,T,g,f){dyed(d,17+T,44+g,(x,y,c)=>{let v=y-T+60,w=Math.max(6,15.5-((y-32-T/2)/12.5)**2*7),u=Math.asin(Math.max(-1,Math.min(1,(x-26)/w)))*5.4+40,face4=Math.
abs(x-26.5-P.tx)<11&&y>26+T&&y<39+g;if(v%4===0)return face4?"#93a0c8":"#5b6488";let i=Math.floor(u/1.9),j=Math.floor(v/4);if(Math.floor((Math.asin(Math.max(-1,Math.min(1,(x-27)/w)))*
5.4+40)/1.9)!==i)return face4?"#93a0c8":"#7480a6";if(face4)return hash(i+j*9+Math.floor(f/16))>.85?"#d3dcf4":c;let n=hash(i*7.3+j*3.1+Math.floor((f+j*5+i*3)/16)*.37);return n>.86?"\
#ffffff":n>.6?mix3(c,TILE[i*3+j&3],.75):n<.2?mix3(c,"#5b6488",.5):c})}},quartz:{dome:1,on(d,P,T,g){for(let l of[[[11,31+T],[17,26+T],[16,38+g],[20,43+g]],[[17,26+T],[26,23+T],[36,26+
T],[41,31+T]],[[36,26+T],[37,38+g],[31,44+g]],[[16,38+g],[11,34+g]],[[37,38+g],[41,35+g]],[[20,43+g],[26,40+g],[31,44+g]]])line2(d,l,"#ffd3e6");dyed(d,24+T,44+g,(x,y,c)=>x>37&&y>28+
T&&c!=="#ffd3e6"?"#c65a92":x<16&&y<36+g&&y>28+T&&c!=="#ffd3e6"?"#ffc4de":null)}},cactus:{dome:1,on(d,P,T,g){for(let x of[-12,-7,0,7,12]){let l=[[26+x*.45,19+T],[26+x*.95,25+T],[26+
x*1.06,33+T],[26+x*.8,41+g]];Math.abs(x)>6&&line2(d,l,"#2f8049")}for(let[x,y]of[[14,27],[13,34],[16,40],[22,22],[30,21],[37,25],[39,31],[38,37],[33,41],[25,42],[19,24],[34,23]]){let v=y+
(y>32?g:T);put2(d,x,v,"#fffbe0"),put2(d,x-1,v-1,"#fffbe0"),put2(d,x+1,v-1,"#fffbe0")}}},chick:{dome:1,on(d,P,T,g){dyed(d,36+g,44+g,(x,y)=>((x-26)/9)**2+((y-43-g)/6)**2<1?"#ffe588":
null);for(let[x,y]of[[14,33],[16,38],[36,40],[38,34],[21,41],[31,42]])line2(d,[[x,y+g],[x+1,y+1+g],[x+2,y+g]],"#e6a52a")}},beach:{dome:1,on(d,P,T,g){dyed(d,17+T,44+g,(x,y,c)=>{let w=Math.
max(4,15.5*Math.sqrt(Math.max(.05,1-((y-31-T/2)/15)**2))),u=Math.asin(Math.max(-1,Math.min(1,(x-26)/w)))/Math.PI,dark=x>37||y>42+g||x>34&&y>39+g,z=Math.max(0,Math.min(1,(y-18-T)/11)),
m=.09+.13*z,k=u<-m-.14?0:u<-m?1:u<m?2:u<m+.13?3:4;return[dark?"#b8323c":"#f0505e","#ffd34d",null,dark?"#2a6fb0":"#3f9be0",dark?"#2f8a56":"#46b874"][k]})}},snow:{dome:1,on(){}},pudding:{
dome:1,on(d,P,T,g){for(let[x,y,k]of[[14,32,0],[16,38,1],[20,42,0],[26,41,1],[32,42,0],[37,37,1],[39,32,0],[35,40,0],[23,38,0]]){let v=y+(y>33?g:T);rect(d,x,v,2,2,k?"#d9992e":"#2b15\
12"),put2(d,x,v,k?"#ffd98a":"#8f5a44")}}},acorn:{on(d,P,T,g,f,o){for(let x of[15,20,33,38])line2(d,[[x,28+T],[x+(x<26?1:-1),36+g],[x+(x<26?4:-4),42+g]],x>26?"#9a5c2a":"#e6ad6c");o.
sit||part(d,t=>poly(t,[[23,43+g],[29,43+g],[26,Math.min(46,46+g)]],"#6b3d1c"))}},cauldron:{on(d,P,T,g){for(let[x,s]of[[10,-1],[42,1]])part(d,t=>{for(let[i,j]of[[0,-3],[s,-3],[2*s,-2],
[3*s,-1],[3*s,0],[2*s,1],[s,2],[0,2]])rect(t,x+i,30+j+T,1,2,"#8289a6")});line2(d,[[13,34+g],[14,39+g],[17,42+g]],"#8289a6")}}};function dome(d,T,R){part(d,t=>{let o=[[12,29+T],[13,
24+T],[16,20+T],[21,17+T],[31,17+T],[36,20+T],[39,24+T],[40,29+T]];poly(t,o,R[2]),poly(t,[[12,29+T],[13,24+T],[16,20+T],[21,17+T],[24,17+T],[18,22+T],[16,29+T]],R[3]),poly(t,[[34,19+
T],[36,20+T],[39,24+T],[40,29+T],[37,29+T],[36,23+T]],R[1])}),rect(d,13,27+T,27,4,R[2]),rect(d,12,27+T,4,4,R[3]),rect(d,37,27+T,4,4,R[1])}let NECK={scarf(d,g,c,P,f){let C=["#1f3a72",
"#3559b5","#5f86dc","#f3e3cf"],w=wave(f,48)-P.dx*.3,e2=Math.min(48+g/2,P.sit?46:48);part(d,t=>{poly(t,[[31+c,41+g],[36+c,41+g],[38+c+w,e2],[33+c+w,e2]],C[1]),line2(t,[[33+c+w,e2-3],
[37+c+w,e2-3]],C[3]),line2(t,[[33+c+w,e2],[38+c+w,e2]],C[3])});let band=[[12,37+g],[18,39+g],[26,40+g],[34,39+g],[41,36+g],[41,40+g],[35,43+g],[26,44+g],[17,43+g],[12,41+g]];part(d,
t=>{poly(t,band,C[1]),line2(t,[[13,38+g],[19,40+g],[26,41+g]],C[2]),line2(t,[[17,43+g],[26,44+g],[35,43+g],[40,40+g]],C[0]);for(let x of[17,23,30,36])line2(t,[[x+c,39+g],[x-1+c,43+
g]],C[3])},band)},bow(d,g,c){let x=26+c,y=41+g;part(d,t=>{poly(t,[[x-1,y],[x-7,y-3],[x-7,y+3]],RED[2]),poly(t,[[x+1,y],[x+7,y-3],[x+7,y+3]],RED[1]),line2(t,[[x-7,y-3],[x-3,y-1]],RED[3]),
rect(t,x-1,y-1,3,3,RED[2]),put2(t,x-1,y-1,RED[3])})},amulet(d,g,c,P){let x=26+c,y=43+g,on=Math.max(.15,Math.min(1,P.glow));[[12,37],[15,39],[18,40],[22,41],[30,41],[34,40],[37,39],
[40,37]].forEach(([u,v],i)=>{rect(d,u+(i>1&&i<6?c:0),v+g,2,1,GOLD2[2]),put2(d,u+1+(i>1&&i<6?c:0),v+1+g,GOLD2[0])}),part(d,t=>{ell(t,x,y,3.4,3.4,GOLD2[1]),line2(t,[[x-2,y-2],[x,y-3]],
GOLD2[3]),ell(t,x,y,1.8,1.8,mix3("#5b5560","#5fd0c0",on)),put2(t,x-1,y-1,mix3("#7d7888","#dffcf5",on))})}},ROBE=["#3b281e","#5c4030","#7a5842"],LINEN=["#a8977a","#d8c9a8","#efe4c8"],
MOSS=["#2f5a2a","#4c8a3a","#6fb04e","#a4da78"],dyed=(d,y0,y1,of)=>{for(let y=y0;y<=y1;y++)for(let x=10;x<43;x++){let i=(y+oy)*100+x+ox,c=d[i];if(c&&c!==INK3&&c.length<8){let n=of(x,
y,c);n&&(d[i]=n)}}},cap=(d,x,y,s=1)=>part(d,t=>{rect(t,x,y-2,s,3,"#f3e3cf"),rect(t,x-2,y-3,4+s,1,"#b3262f"),rect(t,x-1,y-4,2+s,1,"#e23b32"),put2(t,x-1,y-3,"#ffffff"),put2(t,x+s,y-4,
"#ffffff")});function hood(d,P,T,by,melt){let up=Math.abs(P.hy)>2||melt?P.hy:0,at=(x,y)=>[x,Math.min(47,y+up)],low=41+by-(melt?12*melt:0),edge2=Math.min(29+T,low-1);part(d,t=>{poly(
t,[at(9,low),at(9,27+T),at(14,18+T),at(22,12+T),at(27,10+T),at(34,14+T),at(40,20+T),at(43,28+T),at(43,low),at(39,low),at(38,edge2),at(34,25+T),at(18,25+T),at(14,edge2),at(13,low)],
ROBE[1]),poly(t,[at(34,14+T),at(40,20+T),at(43,28+T),at(43,low),at(40,low),at(40,28+T),at(35,21+T)],ROBE[0]),line2(t,[at(10,30+T),at(15,19+T),at(23,13+T)],ROBE[2]),line2(t,[at(14,edge2),
at(18,25+T),at(34,25+T),at(38,edge2)],ROBE[0])})}function mossTop(d,T){let top=[[12,28+T],[13,23+T],[17,19+T],[22,18+T],[30,17+T],[35,19+T],[39,23+T],[40,28+T]];part(d,t=>{poly(t,top,
MOSS[1]),poly(t,[[13,25+T],[14,22+T],[18,19+T],[30,17+T],[34,19+T],[24,21+T],[17,24+T]],MOSS[2]);for(let[x,y]of[[17,21],[22,19],[27,18],[20,23]])put2(t,x,y+T,MOSS[3]);for(let[x,y]of[
[30,22],[35,23],[25,23],[37,26]])put2(t,x,y+T,MOSS[0])}),cap(d,19,20+T),cap(d,33,19+T,2),part(d,t=>{let y=14+T;rect(t,27,y,1,4,MOSS[1]),rect(t,26,y-3,3,3,"#ffffff"),rect(t,25,y-2,5,
1,"#ffffff"),put2(t,27,y-2,"#ffd45e")})}let SUITS={pudding(){},snow:(d,P,T,g,o)=>{let x=26+Math.round(P.tx),y=34+g+Math.round(P.br/2);NECK.scarf(d,g,Math.round(P.tx/2),P,o.f||0),part(
d,t=>{rect(t,x-1,y-2,3,2,"#ff9a2e"),rect(t,x-1,y-1,5,1,"#ff9a2e"),rect(t,x-1,y,3,1,"#e0701c")})},disco(){},quartz(){},cactus(){},beach(){},acorn(){},cauldron(){},chick:(d,P,T,g,o)=>{
let x=26+Math.round(P.tx),y=34+g+Math.round(P.br/2),b=["open","o","yawn","grin"].includes(o.mouth)?2:0;rect(d,x-3,y+1,8,5,"#ffd34d"),b&&part(d,t=>{rect(t,x-1,y+2,4,2,"#8a2f1c"),rect(
t,x-1,y+4,4,1,"#e07a1c")}),part(d,t=>{rect(t,x-1,y-1,4,1,"#ffb84a"),rect(t,x-2,y,6,1,"#ff9a2e"),rect(t,x-1,y+1,4,1,"#e07a1c"),b||rect(t,x,y+2,2,1,"#c96414")})},moss:(d,P,T,g)=>{dyed(
d,24+T,29+T,(x,y)=>{let low=26+T+[0,1,2,1,0,0,1,3,2,0,0,1][x%12];return x>16&&x<37&&y>26+T||y>low?null:x<24?MOSS[2]:MOSS[1]}),dyed(d,37+g,45,(x,y)=>(x<17&&y>38+g||x>34&&y>37+g||(x*
7+y*3)%23<2)&&y<45?x<17?MOSS[2]:MOSS[(x+y)%5?1:0]:null),part(d,t=>{put2(t,37,40+g,"#ffd45e"),rect(t,36,39+g,3,1,"#ffb0c8"),rect(t,36,41+g,3,1,"#ffb0c8"),put2(t,36,40+g,"#ffb0c8"),put2(
t,38,40+g,"#ffb0c8")})},hood:(d,P,T,g)=>{let c=Math.round(P.tx/3);dyed(d,38+g,45,(x,y)=>{let v=y-38-g,z=Math.abs(x-26-c);return y>44?null:v===4?"#8a5a2c":v===5?x===26+c?GOLD2[2]:"#\
5f3b1a":v<4&&z<5-v?LINEN[z===4-v?0:x<26+c?2:1]:x<18?ROBE[2]:x>35?ROBE[0]:ROBE[1]})},clay:(d,P)=>{let Q={...P,dx:0,dy:0};trunks(d,Q),plates(d,Q)}};function slivers(hat,top){let near3=i=>[
i-1,i+1,i-100,i+100,i-100-1,i-100+1,i+100-1,i+100+1].filter(j=>j>=0&&j<hat.length),islands=on=>{let id=new Int32Array(hat.length),size2=[0];for(let s=0;s<hat.length;s++)if(on(s)&&!id[s]){
let n=size2.length,q=[s];id[s]=n;for(let h=0;h<q.length;h++)for(let j of near3(q[h]))on(j)&&!id[j]&&(id[j]=n,q.push(j));size2.push(q.length)}return{id,size:size2}},cloth=i=>hat[i]&&
hat[i]!==INK3,all=islands(cloth),seen=islands(i=>cloth(i)&&!top[i]),gone=[];for(let i=0;i<hat.length;i++)seen.id[i]&&seen.size[seen.id[i]]<18&&seen.size[seen.id[i]]<.6*all.size[all.
id[i]]&&gone.push(i);for(let i of gone)hat[i]=null;for(let i of gone)for(let j of near3(i))hat[j]===INK3&&!near3(j).some(k=>cloth(k)&&!top[k])&&(hat[j]=null)}function bareTop(d,T,R,lava,P,f){
let g=Math.max(0,Math.min(1,P.glow)),high=7*g+.8*Math.sin(f*TAU2/12)*g,lean2=1.4*Math.sin(f*TAU2/16)-P.dx*.2;g>.15&&part(d,t=>{let y=19+T;poly(t,[[23,y],[23,y-high*.45],[25+lean2,y-
high*.75],[27+lean2*1.6,y-high-1],[29+lean2,y-high*.6],[31,y-high*.5],[30,y]],L0),poly(t,[[25,y],[25,y-high*.4],[27+lean2,y-high*.65],[29,y-high*.35],[29,y]],L1),line2(t,[[27,y],[27+
lean2*.4,y-high*.3]],L2)});let top=[[13,27+T],[14,23+T],[18,20+T],[22,21+T],[24,18+T],[31,18+T],[34,20+T],[37,22+T],[39,27+T]];part(d,t=>{poly(t,top,R[2]),poly(t,[[13,27+T],[14,23+
T],[18,20+T],[21,21+T],[17,24+T],[16,27+T]],R[3]),poly(t,[[32,18+T],[34,20+T],[37,22+T],[39,27+T],[35,27+T],[34,23+T]],R[1]),line2(t,[[18,20+T],[21,21+T]],R[4]),line2(t,[[24,18+T],
[26,18+T]],R[4])}),rect(d,13,26+T,26,3,R[2]),rect(d,13,26+T,3,3,R[3]),rect(d,36,26+T,3,3,R[1]),rect(d,25,18+T,5,1,INK3),rect(d,26,18+T,3,1,lava),line2(d,[[27,19+T],[28,21+T],[30,22+
T],[30,24+T]],lava)}let ON_TOP=["party","flowers","crown","disco","quartz","cactus","beach","pudding","snow"];function figure(d,P,o){P.hy>1.5&&ON_TOP.includes(P.hat||o.outfit)&&(P=
{...P,hy:1.5}),ox=25+Math.round(P.dx),oy=30+Math.round(P.dy);let skin=SKIN[o.full],tone=i=>mix3(mix3(mix3(skin?skin[0][i]:ROCK[i],HOT[i],P.heat),"#6a6a70",P.cold*.5),CLAY[i],P.clay),
R=[0,1,2,3,4].map(tone),lava=skin?skin[1]:P.glow<=0?COLD:P.glow<1?mix3(COLD,L1,P.glow):mix3(L1,L2,P.glow-1),core=skin?R[4]:P.glow<1?mix3(COLD,L2,P.glow):mix3(L2,WHITE,P.glow-1),r2=Math.
round,by=r2(P.by),br=r2(P.br),tx=r2(P.tx),T=by+br,crack=(...ls)=>{for(let l of ls)line2(d,l,lava);for(let l of ls)put2(d,...l[l.length>>1],core)},S=[[P.s0x,P.s0y],[P.s1x,P.s1y]],flat=Math.
abs(P.s0x-P.s1x)>Math.abs(P.s0y-P.s1y),side=Math.sign(P.s0x-P.s1x)||1,pole=()=>{if(P.rod==="none")return;if(P.rod==="saber"){let[a2,b,c,e2]=[P.s0x,P.s0y,P.s1x,P.s1y],n=Math.hypot(a2-
c,b-e2)||1,u=(a2-c)/n,v=(b-e2)/n;if(P.power>2){let at=[...Array(Math.max(1,Math.round(n-7))).keys()].map(i=>[c+u*(7+i),e2+v*(7+i)]);for(let[z,w,k]of[[1,4,SABER[0]],[0,2,SABER[1]]])
for(let[x,y]of at)rect(d,Math.round(x)-z,Math.round(y)-z,w,w,k);for(let[x,y]of at)put2(d,x,y,WHITE)}part(d,t=>{for(let i of[0,1])line2(t,[[c+i*Math.abs(v),e2+i*Math.abs(u)],[c+u*7+
i*Math.abs(v),e2+v*7+i*Math.abs(u)]],i?"#7b8fa6":"#cfdbe8")});return}let look=STAFF[P.staff]||STAFF.plain,g=look.gem.map(c=>P.gem<1?mix3("#5b5560",c,P.gem):mix3(c,WHITE,(P.gem-1)*.7)),
down=P.s0y>P.s1y?-1:1,pl=t=>(u,v,c)=>{flat?put2(t,r2(P.s0x)-side*v,r2(P.s0y)+u,c):put2(t,r2(P.s0x)+u,r2(P.s0y)+down*v,c)},stick=t=>{let[[a2,b],[c,e2]]=S.map(p=>p.map(r2));if(poly(t,
flat?[[a2,b-1],[a2,b+1],[c,e2+1],[c,e2-1]]:[[a2-1,b],[a2+1,b],[c+1,e2],[c-1,e2]],look.wood[1]),line2(t,flat?[[a2,b-1],[c,e2-1]]:[[a2-1,b],[c-1,e2]],look.wood[2]),look.hilt){for(let i=0,
n=Math.max(Math.abs(c-a2),Math.abs(e2-b));i<=n;i++)if(i>n*look.hilt)for(let w of[-1,0,1])pl2(t,lerp2(a2,c,i/n)+(flat?0:w),lerp2(b,e2,i/n)+(flat?w:0),i<n*look.hilt+1||i>n-2?"#e0a52a":
i%3?w<0?"#aab2c2":"#6b7484":"#23262e")}if(look.stripe){let n=Math.max(Math.abs(c-a2),Math.abs(e2-b));for(let i=0;i<=n;i++)for(let w of[-1,0,1])pl2(t,lerp2(a2,c,i/n)+(flat?0:w),lerp2(
b,e2,i/n)+(flat?w:0),((i+w+60)/2.6|0)%2?look.stripe:w<0?"#d9cdd4":"#fff8f4")}},pl2=put2,head=t=>{let pal={0:g[0],1:g[1],2:g[2],3:g[3],w:look.wood[1]},up=look.top,h=up.length,w=up[0].
length>>1,q2=pl(t);up.forEach((row2,j)=>[...row2].forEach((k,i)=>{pal[k]&&q2(i-w,j-h-1+(look.join||0),pal[k])}))};look.whole?part(d,t=>{stick(t),look.whole(pl(t),g)}):look.join?part(
d,t=>{stick(t),head(t)}):(part(d,stick),part(d,head))};flat&&!o.front&&pole();let legs=()=>{for(let[x,lx2,ly]of[[17,P.l1x,P.l1y],[29,P.l2x,P.l2y]]){if(o.sit){part(d,t=>{ell(t,x+2.5+
lx2,43+ly,3.6,3.6,R[1]),ell(t,x+2+lx2,42.5+ly,2,2,R[2])}),put2(d,x+2+lx2,42+ly,lava);continue}let a2=r2(lx2),b=r2(ly),q2=r2(P.toe);part(d,t=>{poly(t,[[x+r2(a2/2),41+by],[x+5+r2(a2/
2),41+by],[x+6+a2+Math.max(0,q2),46+b],[x-1+a2+Math.min(0,q2),46+b]],R[1]),line2(t,[[x+r2(a2/2),42+by],[x-1+a2+Math.min(0,q2),45+b]],R[3])})}};if(!o.sit&&!o.ball&&!(o.melt>.45)&&!P.
moai&&legs(),o.melt&&o.melt<.7){let g=sag(P,o.f||0),z=ease2(ramp(o.melt,0,.6)),[a2,b]=g.at(40,34),[u,v]=g.at(33,41);part(d,t=>{let x=lerp2(P.ax,u,z),y=lerp2(P.ay,v,z);for(let i of[
-1,0,1])line2(t,[[a2+i,b],[x+i,y]],R[2]);rect(t,x-2,y-1,5,3,R[2]),rect(t,x-1,y-2,3,5,R[2])})}if(P.moai)moai(d,P.look,o);else if(o.melt){molten(d,P,R,lava,core,o.f||0);let g=sag(P,o.
f||0),low=P.melt,n=low>.66||o.eye==="shut";for(let[x,s]of[[21,0],[32,1]]){let[u2,v2]=g.at(x,31),y=lerp2(v2,43,low);n?(rect(d,u2-1,y,3,1,INK3),put2(d,u2-2,y+1,INK3),put2(d,u2+2,y+1,
INK3)):eye(d,r2(u2)-3,r2(y)-3,low>.36?"half":o.eye,P.lx,P.ly,!!s,R[2])}let[u,v]=g.at(27,36);if(n)rect(d,u-1,lerp2(v+1,45,low),3,1,INK3);else{let[mx,my,m]=MOUTH[o.mouth];art(d,r2(u)-
2+mx,r2(v)-1+my,m,{k:INK3,w:WHITE,r:L0})}}else if(o.ball)boulder(d,o.ball[0],R,lava,core,o.full);else{let g=by,body=[[15,24+T],[37,24+T],[41,30+T],[41,36+g],[36,42+g],[28,44+g],[19,
43+g],[12,38+g],[11,30+T]];part(d,t=>{poly(t,body,R[2]),poly(t,[[12,28+T],[16,27+T],[15,36+g],[18,43+g],[12,38+g],[11,31+T]],R[3]),poly(t,[[36,42+g],[41,36+g],[41,29+T],[37,31+T],[
37,37+g],[30,40+g],[24,43+g],[28,44+g]],R[1]),poly(t,[[19,43+g],[24,40+g],[30,41+g],[28,44+g]],R[0])},body);let c=r2(P.tx/3);skin||crack([[41,31+T],[38+c,32+T],[37+c,36+g],[34+c,37+
g],[33+c,41+g]],[[37+c,36+g],[40,38+g]],[[11,34+g],[14+c,35+g],[15+c,38+g],[18+c,39+g]],[[15+c,38+g],[14,40+g]],[[26,43+g],[26,41+g],[24,40+g]]),skin&&PAINT[o.full].dome?dome(d,T,R):
(P.bare||!P.hat&&(P.hy<-3||OPEN_TOP.includes(o.outfit)))&&!o.under&&!o.behindHat&&!P.band&&!(P.crown>.05)&&bareTop(d,T,R,lava,P,o.f||0),skin&&PAINT[o.full].on(d,P,T,by,o.f||0,o),o.
sit&&legs();let fy=by+r2(P.br/2),lx2=P.lx,ly=P.ly;eye(d,18+tx,28+fy,o.eye,lx2,ly,!1,R[2]),eye(d,29+tx,28+fy,o.eye2||o.eye,lx2,ly,!0,R[2]);let[mx,my,m]=MOUTH[o.mouth];art(d,25+tx+mx,
35+fy+my,m,{k:INK3,w:WHITE,r:L0});for(let x of[16,34]){let b=o.blush?3:2;rect(d,x+tx+(x<20?1:3-b),36+fy,b,o.blush||1,o.blush?"#ff8f5a":skin?"#ff8fa8":lava)}}o.full&&!o.ball&&!(o.melt>
.3)&&SUITS[o.full](d,P,T,by,o),NECK[o.neck]&&!o.ball&&!o.melt&&NECK[o.neck](d,by,r2(P.tx/2),P,o.f||0);let arm=(x,y,u,v,light)=>part(d,t=>{u=r2(u),v=r2(v);for(let[i,j]of[[0,0],[1,0],
[0,1],[1,1],[0,2],[1,2]])line2(t,[[x+i-(x<26),y+j-1],[u+i-1,v+j-1]],R[2]);if(rect(t,u-2,v-1,5,3,R[2]),rect(t,u-1,v-2,3,5,R[2]),line2(t,[[u-1,v-2],[u+1,v-2]],light),put2(t,r2((x*2+u)/
3),r2((y*2+v)/3),lava),o.full==="clay"){rect(t,u-3,v-2,7,5,R[2]),rect(t,u-2,v-3,5,7,R[2]),line2(t,[[u-2,v-3],[u+2,v-3]],light);for(let i of[-1,1])rect(t,u+i,v-1,1,3,R[0])}if(o.full===
"hood")for(let j=0;j<80;j++)for(let i=0;i<100;i++)t[j*100+i]&&Math.hypot(i-ox-u,j-oy-v)>3.6&&(t[j*100+i]=j-oy<y?ROBE[2]:ROBE[1])});o.front===1&&pole(),(o.ball||o.melt>.5)&&(o.hold=
2);let holding=()=>{if(o.hold!==2){if(o.hold){let slip=o.melt?ease2(ramp(o.melt,0,.5)):0,u=lerp2(P.s0x,P.s1x,P.grip+(.93-P.grip)*slip)+1,v=lerp2(P.s0y,P.s1y,P.grip+(.93-P.grip)*slip);
arm(...o.melt?sag(P,o.f||0).at(13,34):[13,34+by],u,v,R[4]),line2(d,[[r2(u)-1,r2(v)],[r2(u)+1,r2(v)]],R[0])}else arm(13,33+by,P.bx,P.bz,R[4]);P.gloves&&glove(d,r2(P.bx),r2(P.bz))}};
flat&&o.front!==2&&holding();let raised=(P.ay<30||o.full==="hood")&&!o.behindHat,free=()=>{!o.ball&&!o.melt&&!P.moai&&arm(40,34+by,P.ax,P.ay,R[3]),P.gloves&&glove(d,r2(P.ax),r2(P.ay))};
if(raised||free(),o.under?.(d),P.crown>.05&&hollow(d,t=>{for(let[x,h,w,c]of[[18,6,1,0],[34,7,1,1],[22,11,1,1],[30,10,1,0],[26,15,2,2]]){let z=h*P.crown,y=27;z>2&&part(t,l=>{poly(l,
[[x-w,y],[x-w,y-z+w],[x,y-z],[x+w,y-z+w],[x+w,y]],["#7a4fc0","#9a6be0","#c39bff"][c]),line2(l,[[x-w,y],[x-w,y-z+w]],"#ead9ff")})}}),o.behindHat?.(d),P.beard||o.neck==="beard"&&!o.ball&&
!o.melt){let y=by;part(d,t=>{poly(t,[[14,34+y],[22,33+y],[26,35+y],[30,33+y],[38,34+y],[36,41+y],[30,Math.min(47+y,45)],[26,Math.min(50+y,47)],[22,Math.min(46+y,45)],[16,41+y]],"#c\
9c6d2");for(let x of[19,24,28,33])line2(t,[[x,38+y],[x+(x<26?2:-2),Math.min(45+y,45)]],"#9c99a8")});let[mx,my,m]=MOUTH[o.mouth];art(d,25+tx+mx,35+y+my,m,{k:INK3,w:WHITE,r:L0})}P.band&&
(part(d,t=>{rect(t,13,24+T,27,3,RED[2]),rect(t,13,24+T,27,1,RED[3])}),part(d,t=>{line2(t,[[41,25+T],[45,27+T+wave(o.f||0,4)],[48,26+T]],RED[2]),line2(t,[[41,26+T],[44,30+T],[46,31+
T+wave(o.f||0,4)]],RED[1])}));let under=d;d=layer();let hatY=T+P.hy,q=([x,y],tip=0)=>[x+P.hx+P.tilt*(22-y)/9+P.tipx*tip,y+hatY+P.tilt*(x-26)/14+P.tipy*tip],Q=(pts,w=[])=>pts.map((p,i)=>q(
p,w[i])),hat_=P.hat||o.outfit;if(hat_!=="none"){if(!(skin&&o.ball))if(NEW_HATS[hat_])NEW_HATS[hat_](d,q,Q,P,o.f||0);else if(hat_==="moss")o.ball||mossTop(d,T+Math.round(P.hy)-(o.melt?
1:0));else if(hat_==="hood")o.ball||hood(d,P,T,by,o.melt);else if(hat_==="santa"){let cone=Q([[11,22],[14,14],[19,7],[26,3],[33,3],[40,7],[44,13],[45,18],[41,19],[39,14],[36,12],[38,
17],[41,22]],[0,0,.1,.2,.4,.8,1,1,1,.9,.5,.1,0]);part(d,t=>{poly(t,cone,RED[2]),poly(t,Q([[31,3],[40,7],[44,13],[45,18],[41,19],[39,14],[35,11],[38,17],[41,22],[33,22],[34,14],[31,
9]],[.4,.8,1,1,1,.9,.5,.1,0,0,.1,.2]),RED[1]),line2(t,Q([[14,18],[17,11],[21,7],[26,5]],[0,0,.1,.2]),RED[3]),line2(t,Q([[36,12],[33,10]],[.5,.3]),RED[0])},cone),part(d,t=>{poly(t,Q(
[[9,22],[43,22],[43,26],[9,26]]),"#f6f1ec");for(let i=0;i<7;i++){let[x2,y2]=q([10.5+i*5.2,24+i%2*.8]);ell(t,x2,y2,3.6,3.2,"#f6f1ec")}for(let i=0;i<7;i++){let[x2,y2]=q([10.5+i*5.2,24+
i%2*.8]);line2(t,[[x2-2,y2+2],[x2+2,y2+2]],"#c6bfd0"),put2(t,x2+1,y2,"#e2dbe2")}});let[x,y]=q([44,20],1);part(d,t=>{ell(t,x,y,3.7,3.7,"#fffaf2"),line2(t,[[x-1,y+3],[x+2,y+2]],"#c6b\
fd0"),put2(t,x+3,y+1,"#c6bfd0"),put2(t,x+1,y-1,"#e2dbe2")})}else if(hat_==="woolly"){let[px]=q([27,3],1),up=Math.max(-3,Math.min(3,P.tipy)),py=q([27,3])[1]+up/2;part(d,t=>{ell(t,px,
py,4.6+up/8,4.2-up/5,"#f3e3cf");for(let[a2,b]of[[-2,1],[1,2],[2,-1],[-1,-2],[3,1]])put2(t,px+a2,py+b,"#cfb798")});for(let[x,s]of[[11,-1],[41,1]]){let[u,v]=q([x,28]);part(d,t=>{ell(
t,u,v,3,4,WOOL[1]),line2(t,[[u,v+4],[u+s,v+8]],"#f3e3cf")})}let dome2=Q([[11,22],[12,14],[17,8],[23,6],[31,6],[37,8],[41,14],[42,22]]);part(d,t=>{poly(t,dome2,WOOL[1]);for(let[y,c]of[
[10,"#f3e3cf"],[11,"#f3e3cf"],[14,HAT[2]],[15,HAT[2]],[16,HAT[2]]])for(let x=10;x<43;x++)put2(t,...q([x,y+(y===14?x%2:0)]),c);for(let y=0;y<80;y++)for(let x=0;x<100;x++)t[y*100+x]&&
x-ox-P.hx>34+(y-oy-hatY)*.12&&(t[y*100+x]=mix3(t[y*100+x],"#0b2a30",.32))},dome2),part(d,t=>{poly(t,Q([[9,20],[26,19],[44,20],[44,26],[26,25],[9,26]]),WOOL[2]);for(let x=10;x<44;x+=
3){let[u,v]=q([x,20]).map(Math.round);rect(t,u,v,1,6,WOOL[0])}})}else{let HAT_=HATS[hat_]||HAT,BAND_=HATS[hat_]?HAT_[0]:BAND,cold=hat_==="frost",brim=Q([[6,25],[14,21],[38,21],[46,
25],[45,28],[36,26],[16,26],[8,28]]);cold&&part(d,t=>{for(let[x,h]of[[11,4],[15,2],[21,3],[33,2],[38,4],[42,3]])line2(t,[q([x,27]),q([x,27+h])],h>3?ICE[1]:ICE[2])}),TRIMS[hat_]?.back?.(
d,q,Q),part(d,t=>{poly(t,brim,HAT_[2]),poly(t,Q([[8,27],[16,25],[36,25],[45,27],[45,28],[36,27],[16,27],[8,28]]),HAT_[0]),line2(t,Q([[8,24],[14,22]]),HAT_[3])});let cone=Q([[12,21],
[17,13],[22,6],[28,3],[33,3],[37,5],[41,8],[42,13],[39,14],[37,10],[34,10],[36,15],[40,21]],[0,0,.1,.3,.45,.7,1,1,1,.8,.5,0,0]);part(d,t=>{poly(t,cone,HAT_[2]),poly(t,Q([[29,3],[37,
5],[41,8],[42,13],[39,14],[37,9],[32,9],[33,15],[36,21],[39,21],[36,10]],[.3,.7,1,1,1,.8,.4,0,0,0,.5]),HAT_[1]),line2(t,Q([[15,18],[18,12],[23,6],[28,4]],[0,0,.1,.3]),HAT_[3]),poly(
t,Q([[13,18],[39,18],[40,21],[12,21]]),cold?"#234a6b":BAND_)},cone);let base=cold?"#234a6b":BAND,lit=hat_==="grey"?HAT_[1]:cold?ICE[2]:RUNE,rune=P.glow<1?mix3(base,lit,Math.max(.25,
P.glow)):mix3(lit,"#fff0c0",P.glow-1);if([[16,19],[17,20],[20,20],[21,19],[24,19],[25,20],[28,20],[29,19],[32,19],[33,20]].forEach(p=>put2(d,...q(p),rune)),hat_==="blue")for(let[x,
y,n]of[[21,13,1],[32,16,1],[27,8,1],[18,16,0],[36,12,0]])star(d,...q([x,y]).map(Math.round),n,"#ffe08a");if(TRIMS[hat_]?.front?.(d,q,Q),cold){let lay=(pts,w)=>part(d,t=>{for(let i=0;i<
pts.length;i++){let[x,y,a2]=pts[i],[u,v]=q([x,y],w[i]);ell(t,u,v,a2,a2*.62,SNOW)}for(let i=0;i<pts.length;i++){let[x,y,a2]=pts[i],[u,v]=q([x,y],w[i]);line2(t,[[u-a2/2,v+a2*.5],[u+a2/
2,v+a2*.5]],SHADE)}});lay([[22,7,2.4],[26,4,3.2],[31,3,3.4],[36,4,2.6]],[.1,.2,.4,.7]),lay([[9,24,2.6],[13,22,3]],[0,0]),lay([[38,22,3],[43,24,2.6]],[0,0])}}}let hat=d;d=layer(),raised&&
free(),(o.front===2||!flat&&!o.front)&&pole(),(!flat||o.front===2)&&holding(),slivers(hat,d);for(let i=0;i<d.length;i++){let c=d[i]||hat[i];c&&(under[i]=c)}ox=25,oy=30}function boulder(d,a2,R,lava,core,full){
let at=(z,b)=>[26+Math.cos(a2+b)*z,34.5+Math.sin(a2+b)*z];if(part(d,t=>{ell(t,26,34.5,13,12.5,R[1]),ell(t,25,34.5-1,11.5,11,R[2]);for(let b of[0,1.7,3.3,4.9]){let[x,y]=at(11,b);rect(
t,x-1,y-1,3,3,R[1])}line2(t,[[17,34.5+1],[18,34.5-5],[21,34.5-8]],R[4])}),full==="moss")for(let[b,z]of[[-1.57,7.5],[-.7,4],[-2.5,4.5],[1.2,3.5]]){let[x,y]=at(12-z/2,b);ell(d,x,y,z,
z*.62,MOSS[1]),ell(d,x-1,y-1,z*.6,z*.35,MOSS[2])}if(full==="disco"||full==="beach")for(let y=-12;y<13;y++)for(let x=-13;x<14;x++){let i=(Math.round(34.5)+y+oy)*100+26+x+ox,c=d[i],z=Math.
hypot(x,y);if(!c||c===INK3||z>12.6)continue;let b=Math.atan2(y,x)-a2+TAU2*4,k=Math.floor(b/TAU2*6)%6;if(full==="beach")d[i]=z<3?"#ffffff":["#f0505e","#ffffff","#3f9be0","#ffd34d","\
#ffffff","#46b874"][k];else{let u=x*Math.cos(a2)+y*Math.sin(a2)+60,v=y*Math.cos(a2)-x*Math.sin(a2)+60,n=hash(Math.floor(u/4)*7.3+Math.floor(v/4)*3.1);d[i]=u%4<1||v%4<1?"#7480a6":n>
.8?"#ffffff":n>.5?mix3(c,TILE[Math.floor(n*40)&3],.7):c}}else for(let b of[.5,2.4,4.1])line2(d,[at(12,b),at(9,b+.15),at(8,b-.2),at(5,b)],lava),put2(d,...at(8,b-.2),core);for(let s of[
-.42,.42]){let[x,y]=at(6.5,-1.57+s);rect(d,x-1,y,4,1,INK3),put2(d,x-1,y-1,INK3),put2(d,x+2,y-1,INK3)}}let EDGE=[[0,15,37],[.3,11,41],[.6,11.6,41],[.7,12,40],[.9,16,36],[1,19,28]],sag=(P,f)=>{
let k=P.melt,soft2=v=>ease2(ramp(k*1.35-(P.rise?v:1-v)*.35,0,1)),top=lerp2(24,37,k),foot=lerp2(44,47,ramp(k,0,.3)),wob=arc(k)*1.3+(k>.9?.4:0),side=v=>{let i=0;for(;i<EDGE.length-2&&
v>EDGE[i+1][0];)i++;let[a2,l,r2]=EDGE[i],[b,l2,r22]=EDGE[i+1],t=ramp(v,a2,b),m=soft2(v),h=Math.sqrt(Math.max(0,1-(1-v)**2))*(v>.94?23.6:25);return[lerp2(lerp2(l,l2,t),26-h-1,m)+wob*
Math.sin(v*9+f*.45),lerp2(lerp2(r2,r22,t),26+h+1,m)+wob*Math.sin(v*8+2-f*.4)]};return{k,top,foot,side,at:(x,y)=>{let v=Math.max(0,Math.min(1,(y-24)/20)),i=0;for(;i<EDGE.length-2&&v>
EDGE[i+1][0];)i++;let[a2,l,r2]=EDGE[i],[b,l2,r22]=EDGE[i+1],t=ramp(v,a2,b),L=lerp2(l,l2,t),Z=lerp2(r2,r22,t),[q,w]=side(v);return[q+Math.max(0,Math.min(1,(x-L)/(Z-L)))*(w-q),lerp2(
top,foot,v)]},soft:soft2}};function molten(d,P,R,lava,core,f){let{k,top,foot,side,at,soft:soft2}=sag(P,f),a2=Math.round(top),b=Math.round(foot);part(d,t=>{for(let y=a2;y<=b;y++){let v=(y-
top)/(foot-top),[l,r2]=side(Math.max(0,Math.min(1,v))),m=soft2(Math.max(0,v)),n=r2-l;for(let x=Math.round(l);x<=Math.round(r2);x++){let u=(x-l)/n;put2(t,x,y,mix3(u<.16+.1*m?R[3]:u>
.84-.06*m||v>.92?R[1]:R[2],v<.5&&u>.2&&u<.75?L2:L1,m*.95))}}});for(let c of[[[41,31],[38,32],[37,36],[34,37],[33,41]],[[11,34],[14,35],[15,38],[18,39]],[[26,43],[26,41],[24,40]]])if(k<
.75){let q=c.map(p=>at(...p));line2(d,q,lava),put2(d,...q[2],core)}for(let i=0;i<4;i++){let u=[17,23,30,35][i],q=(f*.7+i*5)%14/14;if(k>.08&&k<.85){let[x,y]=at(u,26+q*17);rect(d,x,y,
2,2,L2),put2(d,x,y-1,L1)}}}let grow=(d,k,x,y,fn)=>{let[a2,b]=Array.isArray(k)?k:[k,k];if(a2>=1&&b>=1)return fn(d);if(a2<.08||b<.08)return;let t=layer();fn(t);let cx2=Math.round(x)+
ox,cy2=Math.round(y)+oy;for(let v=0;v<80;v++)for(let u=0;u<100;u++){let p=Math.round(cx2+(u-cx2)/Math.min(1,a2)),q=Math.round(cy2+(v-cy2)/Math.min(1,b)),c=p>=0&&q>=0&&p<100&&q<80&&
t[q*100+p];c&&(d[v*100+u]=c)}},pieces2=(d,t,k,free)=>{let seen=new Uint8Array(8e3);for(let s=0;s<t.length;s++)if(t[s]&&!seen[s]){let q=[s];seen[s]=1;let l=100,r2=0,b=0;for(let h=0;h<
q.length;h++){let x=q[h]%100,y=q[h]/100|0;l=Math.min(l,x),r2=Math.max(r2,x),b=Math.max(b,y);for(let v=y-1;v<y+2;v++)for(let u=x-1;u<x+2;u++){let i=v*100+u;u>=0&&v>=0&&u<100&&v<80&&
t[i]&&!seen[i]&&(seen[i]=1,q.push(i))}}let mine=new Set(q),m=(l+r2)/2,w=Math.ceil((r2-l)/2*k),top=Math.min(...q)/100|0;for(let y=b-Math.ceil((b-top)*k);y<=b;y++)for(let x=Math.round(
m-w);x<=m+w;x++){let i=Math.round(b+(y-b)/k)*100+Math.round(m+(x-m)/k),j=y*100+x;mine.has(i)&&!(free&&d[j])&&(d[j]=t[i])}}},ground=(d,fn,y=77)=>{let t=layer();fn(t);for(let i=0;i<100*
(y+1);i++)t[i]&&(d[i]=t[i])},star=(d,x,y,n,c=GEM[2])=>{for(let i=-n;i<=n;i++)put2(d,x+i,y,c),put2(d,x,y+i,c);put2(d,x,y,WHITE)},heart=(d,x,y,c)=>art(d,x-2,y-2,["#.#.","###.","###.",
".#.."].map(s=>s),{"#":c}),bigHeart=(d,x,y,c)=>art(d,x-3,y-3,[".##.##.","#######","#######",".#####.","..###..","...#..."],{"#":c}),embers=(d,f,x,y,n=5,up=18,w=5,every=24,a2=-1e9,b=1e9)=>{
for(let i=0;i<n;i++){let p=(f+i*every/n)%every,k=p/every;f-p<a2||f-p>b||put2(d,x+(hash(i)-.5)*w*2+Math.sin(k*5+i*2)*2,y-k*up,k>.75?L0:EMBER[i%3])}},smoke=(d,f,x,y,n=3,a2=-1e9,b=1e9)=>{
for(let i=0;i<n;i++){let p=(f+i*24/n)%24,k=p/24;if(f-p<a2||f-p>b)continue;let z=k<.55?1+k*3:.4+2.3*(1-k)/.45;ell(d,x+Math.sin(k*4+i)*2,y-k*15,z,z,k>.6?"#3a3742":"#5d5967")}},flare=(d,P,f,n=1)=>{
let[x,y]=gemAt(P);for(let i=0;i<6;i++){let a2=i*TAU2/6+.5,k=6+(f+i*2)%6*n;put2(d,x+Math.cos(a2)*k,y+Math.sin(a2)*k,i%2?L2:GEM[2])}},zz=(d,f,x,y)=>{for(let o of[0,24]){let k=(f+o)%48;
k<42&&art(d,x+k/7+Math.sin(k/6)*1.5,y-k/4,k>20?["####","..#.",".#..","####"]:["###",".#.","###"],{"#":k>32?"#7a5a4a":"#ffd9a0"})}},dust=(d,k,x,y=47)=>{if(k>=0&&k<6)for(let s of[-1,
1])put2(d,x+s*(8+k*2),y-k/2,"#8a8494"),put2(d,x+s*(6+k*2),y-1-k/3,"#6b6675")},bubble=(d,x,y,w,h,draw3,k=1)=>grow(d,k,x+2,y+h+2,d2=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(t,x,y+
1,w,h-2,PAPER),rect(t,x+2,y+h,3,1,PAPER),put2(t,x+2,y+h+1,PAPER)}),draw3?.(x,y,d2)}),bubbleR=(d,x,y,w,h,draw3,k=1)=>grow(d,k,x+w-3,y+h+2,d2=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),
rect(t,x,y+1,w,h-2,PAPER),rect(t,x+w-5,y+h,3,1,PAPER),put2(t,x+w-3,y+h+1,PAPER)}),draw3?.(x,y,d2)}),confetti=(d,f,x,y,k0,c)=>{let k=f-k0;if(!(k<0||k>16)){for(let i=0;i<12;i++){let a2=i*
TAU2/12,z=Math.sqrt(k)*3.4;put2(d,x+Math.cos(a2)*z,y+Math.sin(a2)*z*.85+k*k*.025,k>12?L0:i%2?c:GEM[2]),k<12&&put2(d,x+Math.cos(a2)*z*.6,y+Math.sin(a2)*z*.5,k<6?GEM[3]:c)}k<2&&star(
d,x,y,2)}},hexRock=(d,x,y,w=3,top=ROCK[3],h=5,hot=0)=>part(d,t=>{if(rect(t,x-w,y-h,w*2+1,h+1,ROCK[1]),rect(t,x-w,y-h,w,h+1,ROCK[2]),rect(t,x-w+1,y-h-1,w*2-1,2,top),hot)for(let j=1;j<
h;j+=2)put2(t,x+(j%4>1?1:0),y-j,L1)}),bowl=(d,deep)=>{part(d,t=>{ell(t,26,24.4,12,3.6,ROCK[3]),line2(t,[[15,24],[18,22],[26,21],[33,22]],ROCK[4])}),ell(d,26,24.6,9.6,2.3,"#1d1418"),
ell(d,26,25.4,7,1.2,deep)},hollow=(d,fn)=>{let t=layer();fn(t);for(let v=0;v<80;v++)for(let u=0;u<100;u++){let c=t[v*100+u],g=u-ox-26,lip=Math.abs(g)<9.6?24.6+2.3*Math.sqrt(1-(g/9.6)**
2):22;c&&v-oy<=lip&&(d[v*100+u]=c)}},ITEMS={book:(d,x,y)=>part(d,t=>{rect(t,x-4,y-9,8,10,"#8a3b22"),rect(t,x+3,y-8,1,8,PAPER),rect(t,x-4,y-9,1,10,"#c8683a"),put2(t,x-1,y-6,L2),put2(
t,x,y-5,L2),put2(t,x+1,y-4,L2),put2(t,x-1,y-4,L2),put2(t,x+1,y-6,L2)}),glass:(d,x,y)=>part(d,t=>{line2(t,[[x,y-4],[x,y]],WOOD2[1]),line2(t,[[x+1,y-4],[x+1,y]],WOOD2[1]),ell(t,x+.5,
y-9,4.5,4.5,GEM[1]),ell(t,x+.5,y-9,3,3,"#a8dcea"),put2(t,x-1,y-11,WHITE),put2(t,x-1,y-10,WHITE)}),scroll:(d,x,y)=>part(d,t=>{rect(t,x-2,y-9,5,10,PAPER),rect(t,x-3,y-9,7,2,"#c9ad7f"),
rect(t,x-3,y-1,7,2,"#c9ad7f"),put2(t,x,y-5,L0),put2(t,x+1,y-5,L0)}),mug:(d,x,y,f=0)=>{part(d,t=>{rect(t,x-3,y-6,6,7,"#7b8fa6"),rect(t,x-3,y-6,1,7,"#a9bccf"),rect(t,x+3,y-4,2,1,"#7b\
8fa6"),rect(t,x+4,y-4,1,3,"#7b8fa6"),rect(t,x+3,y-2,2,1,"#7b8fa6"),rect(t,x-2,y-6,4,1,L1)}),put2(d,x-1+(f%12<6),y-9,L2),put2(d,x+1-(f%12<6),y-11,L1)},marsh:(d,x,y,f=0,brown=0)=>part(
d,t=>{line2(t,[[x,y-5],[x,y]],WOOD2[2]),rect(t,x-1,y-10,4,5,mix3("#fff6ea","#a8642c",brown)),put2(t,x-1,y-10,WHITE)}),stick:(d,x,y)=>part(d,t=>line2(t,[[x,y-9],[x,y]],WOOD2[2])),cake:(d,x,y,f=0,bites=0,lit=1)=>{
part(d,t=>{rect(t,x-6,y,13,1,"#a9bccf");let w=11-bites*3;if(w>0){rect(t,x-5,y-6,w,6,"#8a4a2c"),rect(t,x-5,y-6,w,2,"#ffd9e0"),rect(t,x-5,y-3,w,1,L2);for(let i=1;i<w;i+=3)put2(t,x-5+
i,y-4,"#ffd9e0")}bites||rect(t,x,y-10,1,4,"#8fe3d6")}),lit&&!bites&&(put2(d,x,y-12,L2),put2(d,x+(f%6<3?0:1),y-13,L1),put2(d,x,y-11,GEM[3]))},plate:(d,x,y)=>ITEMS.cake(d,x,y,0,4),star:(d,x,y)=>part(
d,t=>art(t,x-4,y-8,["....#....","....#....","...###...","#########",".#######.","..#####..","..##.##..",".##...##."],{"#":L2})),gift:(d,x,y)=>part(d,t=>{rect(t,x-4,y-7,9,8,"#d4531f"),
rect(t,x,y-7,1,8,GEM[2]),rect(t,x-4,y-5,9,1,GEM[2]);for(let i of[-2,-1,1,2])put2(t,x+i,y-8-(Math.abs(i)>1),GEM[2])}),shroom:(d,x,y)=>part(d,t=>{rect(t,x-1,y-3,3,4,PAPER),ell(t,x,y-
5,5,3.4,"#5fd0c0"),put2(t,x-2,y-6,WHITE),put2(t,x+2,y-5,WHITE),put2(t,x,y-7,WHITE)}),pebble:(d,x,y,f=0,awake=0)=>{part(d,t=>{poly(t,[[x-3,y-6],[x+3,y-6],[x+5,y-3],[x+4,y],[x-4,y],[
x-5,y-3]],ROCK[2]),line2(t,[[x-3,y-6],[x-5,y-3]],ROCK[4]),line2(t,[[x+4,y],[x+5,y-3]],ROCK[1])}),put2(d,x+3,y-1,L1),put2(d,x+2,y,L1);for(let i of[-2,1])awake?(rect(d,x+i,y-4,2,2,INK3),
put2(d,x+i,y-4,WHITE)):rect(d,x+i,y-3,2,1,INK3)}},FINDS=["shroom","mug","gift","pebble","scroll","marsh","cake","star"],KIDS={chip:{c:ROCK,w:5,h:7,top:(t,x,y)=>{rect(t,x-4,y,8,1,HAT[2]),
rect(t,x-2,y-3,4,3,HAT[2]),rect(t,x,y-5,2,2,HAT[1])}},moss:{c:["#2f3a33","#46544a","#5f7163","#7d9180","#9db39f"],w:5,h:6,top:(t,x,y)=>{rect(t,x-4,y,9,2,"#5fae4a"),put2(t,x-3,y+2,"\
#5fae4a"),put2(t,x+3,y+2,"#5fae4a"),line2(t,[[x,y-1],[x,y-3]],"#3f8038"),put2(t,x-1,y-4,"#8fd86a"),put2(t,x+1,y-3,"#8fd86a")}},spark:{c:["#1c1a22","#2b2832","#3a3643","#514c5c","#6\
b6578"],w:4,h:6,hot:1,top:(t,x,y,f)=>{let k=f%6<3;rect(t,x-1,y-2,3,2,L1),put2(t,x+(k?0:1),y-3,L2),put2(t,x+(k?1:0),y-4,L0)}},geode:{c:["#3b3150","#544872","#6f6194","#8f82b4","#b0a\
4d0"],w:5,h:6,top:(t,x,y)=>{for(let[i,h,c]of[[-3,2,"#9a6be0"],[-1,4,"#c39bff"],[1,3,"#9a6be0"],[3,2,"#c39bff"]])line2(t,[[x+i,y],[x+i,y-h]],c)}},sandy:{c:["#6e4f34","#94704a","#bd9\
463","#dab684","#f0d4a8"],w:4,h:8,top:(t,x,y)=>{rect(t,x-3,y-1,7,2,L2),rect(t,x-4,y+1,9,1,"#ee9a27")}},slate:{c:["#26384a","#38536b","#4d7190","#6e95b3","#97bcd6"],w:6,h:5,top:(t,x,y)=>{
rect(t,x-2,y-1,4,1,"#4d7190")}}},CREW=Object.keys(KIDS);function kid(d,x,y,kind,f=0,{job,hop:hop2=0,face:face4=0,mood,gear}={}){let{c,w,h,top,hot}=KIDS[kind];x=Math.round(x),y=Math.
round(y-hop2);let step=job==="walk"||job==="carry"||job==="star"?f%6<3:0,busy=job==="hammer"&&f%8<3?1:0,b=y-1+busy,up=Math.round(b-h);part(d,t=>{rect(t,x-3,y-(step?1:0)-(hop2?-1:0),
2,1,c[1]),rect(t,x+2,y-(step?0:1)+(hop2?1:0),2,1,c[1]),poly(t,[[x-w+2,up],[x+w-2,up],[x+w,up+3],[x+w-1,b],[x-w+1,b],[x-w,up+3]],c[2]),line2(t,[[x-w+2,up],[x-w,up+3]],c[4]),line2(t,
[[x+w,up+3],[x+w-1,b]],c[1]),top(t,x,up,f)}),hot&&(put2(d,x-3,b-1,L1),put2(d,x+3,b-2,L1),put2(d,x+2,b-1,L2));let ey=up+(h>6?4:3),blink=f%41<2;for(let i of[-2,1])mood==="happy"?(put2(
d,x+i+face4,ey,INK3),put2(d,x+i+1+face4,ey,INK3),put2(d,x+i+face4+(i<0?-1:2),ey+1,INK3)):blink?rect(d,x+i+face4,ey+1,2,1,INK3):(rect(d,x+i+face4,ey,2,2,INK3),put2(d,x+i+face4+(face4>
0?1:0),ey,WHITE));let lid=up-(kind==="slate"?2:5);if(gear&&part(d,t=>{if(gear==="fedora")rect(t,x-6,up-1,13,1,"#7a5232"),rect(t,x-3,up-5,7,4,"#96683f"),rect(t,x-3,up-2,7,1,"#3b281e"),
put2(t,x,up-5,"#7a5232");else if(gear==="crown"){rect(t,x-3,up-3,7,2,L2);for(let i of[-3,0,3])put2(t,x+i,up-4,L2);put2(t,x,up-3,CANDY)}else gear==="helm"?(rect(t,x-4,up-3,9,4,"#a9b\
ccf"),rect(t,x-4,up-3,9,1,"#e3edf6"),rect(t,x,up-7,2,4,CANDY)):gear==="blanket"&&poly(t,[[x-6,y],[x-6,up+1],[x-2,up-2],[x+2,up-2],[x+6,up+1],[x+6,y],[x+5,y],[x+5,up+1],[x-5,up+1],[
x-5,y]],"#f1ece6")}),job==="star"&&ITEMS.star(d,x,lid-1,f),job==="carry"&&part(d,t=>{rect(t,x-3,lid-4,7,4,L2),rect(t,x-3,lid-4,7,1,"#ffe9b0"),rect(t,x-1,lid-2,3,1,INK3)}),job==="ha\
mmer"){let s=face4<0?-1:1,hit=f%8<3;part(d,t=>{line2(t,hit?[[x+s*w,b-2],[x+s*(w+4),b-2]]:[[x+s*w,b-3],[x+s*(w+2),b-8]],WOOD2[2]),rect(t,x+s*(w+(hit?4:2))-1,hit?b-3:b-10,3,hit?4:3,"\
#a9bccf")}),hit&&(put2(d,x+s*(w+6),b-2,L2),put2(d,x+s*(w+5),b-5-f%8,L1))}if(job==="read"){part(d,t=>{rect(t,x-4,b-2,9,4,PAPER)});for(let i=0;i<2;i++)rect(d,x-3,b-1+i*2,3+(f>>2)%4,1,
i?"#b39a80":L0)}if(job==="think")for(let i=0;i<3;i++)(f>>2)%4>i&&put2(d,x+w+1+i*2,up-1-i,GEM[2])}let pull=(a2,k,P)=>{let lift=bump(k,.1,.42,.62,.86),up=bump(k,.02,.4,.6,.95),out=ease2(
ramp(k,.3,.95)),[tx,ty]=a2.at;Object.assign(P,{hy:P.hy-8*lift,tilt:P.tilt-1.2*lift,ax:lerp2(P.ax,42,up),ay:lerp2(P.ay,23,up)});let x=lerp2(33,tx,out),y=lerp2(29,ty,out)-2*arc(out);
if(a2.fist){let on=ease2(ramp(k,.36,.6));P.ax=lerp2(P.ax,x+MUG,on),P.ay=lerp2(P.ay,y-3,on)}return{x,y,under:k<.62,k}},walkFeet=(f,v,n,lift)=>{let foot=k=>{k=(k%n+n)%n;let h=n/2;return k<
h?[v*(h/2-k),0]:[v*(-h/2+(k-h)*1),-lift*arc((k-h+.5)/h)]},[a2,b]=foot(f),[c,e2]=foot(f+n/2);return[a2,b,c,e2]},gait=(f,dir,v,n,lift)=>{let[a2,b,c,e2]=walkFeet(f,v,n,lift),up=f%(n/2)/
(n/2),swing=Math.sin(TAU2*f/n),left=dir<0;return{l1x:a2*dir,l1y:b,l2x:c*dir,l2y:e2,toe:2*dir,tx:left?-2:4,lx:1.4*dir,br:up<.3?1:0,dy:up>.35&&up<.85?-1:0,tilt:-dir*.8,tipx:-2*dir,tipy:up<
.5?0:1,ax:43-a2*dir*.5,ay:38,grip:.72,...left?staff(-6+swing,up<.4?0:-2,-2):staff(-3+swing,up<.4?0:-2,1)}},A={},add=(id,group,name,def)=>{A[id]={group,name,len:48,...def}},open=P=>ease2(
Math.min(ramp(P._.age,0,7),ramp(P._.left,0,7)));add("idle","Waiting","Breathes",{pose:f=>({track:1,br:wave(f,2)>.2?1:0,tipy:wave(f,2,-.1)>.2?1:0,glow:1+.35*wave(f,1),gem:1+.2*wave(
f,1,.3)})}),add("sway","Waiting","Hums a tune",{pose:f=>({track:1,tilt:wave(f),tipx:2.4*wave(f,1,-.1),hx:wave(f),br:wave(f,2)>0?1:0,l2y:f%12<4?-1:0,mouth:"dot",eye:f<30?"happy":"op\
en"}),fx:(d,f)=>{let k=f%24;k<20&&art(d,45+k/5+wave(k,4),22-k/1.8,[".##",".#.",".#.","##.","##."],{"#":k>14?L0:f<24?L2:L1})}}),add("stars","Waiting","Watches the stars",{pose:f=>({
lx:-1.4*flip(f,24),ly:-1,tilt:-flip(f,24,7),tipx:-flip(f,24,9),br:wave(f,2)>.2?1:0,mouth:f%24>8?"smile":"o"}),fx:(d,f)=>{for(let[x,y,t]of[[48,2,0],[55,10,14],[-6,-4,26],[14,-12,36],
[-11,8,8]]){let k=(f+t)%48;k<22&&star(d,x,y,k>5&&k<15?2:k>2&&k<19?1:0)}}}),add("hatslip","Small moments","Hat slips down",{once:1,pose:f=>({hy:f<34?7*ease2(ramp(f,4,9))-1.5*arc(ramp(
f,9,13)):7-8*ease2(ramp(f,34,38))+ease2(ramp(f,40,43)),tilt:f>14&&f<28?wave(f,6):0,tipy:f>8&&f<13?2:0,ax:lerp2(43,42,bump(f,26,31,40,46)),ay:39-12*bump(f,26,31,40,46)-3*bump(f,34,38,
40,46),mouth:f>8&&f<36?"o":"smile",eye:f<7?"wide":f>37&&f<45?"happy":"open"})}),add("relight","Small moments","Relights the crystal",{once:1,pose:f=>{let hit=[22,31].map(s=>f>=s&&f<
s+7?f-s:-1).find(k=>k>=0)??-1,on=f>34;return{...staff(0,hit<0?0:hit<4?-2*hit:hit<5?1:0),br:hit>3?1:0,gem:f<3?1:f<10?f%3?.15:.8:on?1.9-.9*ramp(f,38,47):.1,tx:f>6&&f<42?-2:0,lx:f>6&&
f<42?-1:0,ly:f>6&&f<42?-1:0,eye:f>9&&f<16?"wide":f>21&&f<35?"cross":f>37?"happy":"open",mouth:f>9&&f<20?"o":f>19&&f<35?"flat":"smile"}},fx:(d,f,P)=>{let[x,y]=gemAt(P);smoke(d,f,x,y-
3,1,10,13),dust(d,f-26,8),dust(d,f-35,8),f>34&&f<44&&flare(d,P,f-34,1)}}),add("chip","Small moments","Loses a chip",{once:1,pose:f=>({lx:f>8&&f<40?1.6:0,ly:f>8&&f<30?1:0,tx:2*bump(
f,8,12,38,44),ax:43+2*bump(f,16,20,24,30)-3*bump(f,26,31,36,42),ay:39+5*bump(f,16,20,22,28)-4*bump(f,26,31,36,42),by:2*bump(f,15,19,22,27),mouth:f>6&&f<30?"o":f>31&&f<44?"grin":"sm\
ile",eye:f>5&&f<16?"wide":f>33&&f<44?"happy":"open"}),fx:(d,f)=>{if(f<4||f>32)return;let x=43,y;if(f<10?y=32+(f-4)**2*.42:f<13?y=46-3*arc((f-10)/3):y=46,x+=Math.min(4,(f-4)*.7),f>20){
let k=ease2(ramp(f,20,32));x=lerp2(47,41,k),y=lerp2(46,34,k)}part(d,t=>{rect(t,x-1,y-1,3,2,ROCK[3]),put2(t,x,y,L1)}),f>30&&star(d,41,34,2)}}),add("yawn","Small moments","Yawns",{once:1,
pose:f=>{let k=bump(f,6,14,30,40);return{br:-2*k,tipy:-2*k,ax:43+4*k,ay:39-15*k,eye:f>7&&f<38?"shut":"half",mouth:f>9&&f<34?"yawn":"flat",glow:1-.4*k}},fx:(d,f)=>{f>16&&f<34&&put2(
d,38,33+(f-16)/4,"#a8dcea")}}),add("firefly","Small moments","Follows a spark",{once:1,pose:f=>{let a2=TAU2*f/40;return{tx:3*Math.cos(a2)*bump(f,2,6,38,44),lx:1.8*Math.cos(a2),ly:Math.
sin(a2),tilt:Math.cos(a2),mouth:f>38?"smile":"o",eye:f>40?"happy":"open",gem:1+(f>38?.6:0)}},fx:(d,f,P)=>{let a2=TAU2*f/40,[gx,gy]=gemAt(P),k=ease2(ramp(f,32,40)),j=1-ease2(ramp(f,
0,6)),m=Math.max(k,j);if(f<41){let x=lerp2(26+27*Math.cos(a2),gx,m),y=lerp2(18+17*Math.sin(a2),gy,m);star(d,x,y,1,L2),put2(d,x-2*Math.sin(a2)*-1,y-2*Math.cos(a2),L1)}}}),add("load",
"Loading a model","Raises basalt columns",{pose:f=>{let t=f%12,hit=f<36?t<7?-5*ease2(t/6):t<9?1:0:0;return{...staff(0,hit,0),br:t>6&&t<9&&f<36?1:0,dy:0,tx:2,lx:1.6,ly:f>36?0:1,mouth:f>
36?"smile":"flat",gem:1+(f<36&&t>6?.8:0),ay:37,ax:44}},bg:(d,f)=>{[[62,11],[56,17],[50,9]].forEach(([x,h],i)=>{let s=i*12+7,k=f<42?ease2(ramp(f,s,s+5)):1-ease2(ramp(f,42,47));k>.02&&
hexRock(d,x,46,2,f-s<9?L1:ROCK[4],Math.max(1,Math.round(h*k)),1)})},fx:(d,f)=>{f<36&&dust(d,f%12-7,8)}}),add("charge","Loading a model","Warms up",{pose:f=>({glow:f<40?.1+1.7*ramp(
f,2,34):1.8-1.7*ramp(f,40,47),heat:.5*bump(f,14,34,40,47),gem:.2+1.6*bump(f,6,34,40,47),br:f>22&&f<40?f%4<2?0:-1:0,eye:f<38?"shut":"open",mouth:"flat",tipy:-2*bump(f,24,34,40,47),ax:41,
ay:38}),fx:(d,f)=>{embers(d,f,26,46,7,14,17,24,17,30)}}),add("think","Thinking","Sparks go round",{pose:f=>({lx:1.3*Math.cos(TAU2*f/24),ly:-1,mouth:"flat",ax:34,ay:40,br:wave(f,2)>
.2?1:0,gem:1.2,glow:1+.5*wave(f,2),tilt:.5*wave(f),tipx:wave(f)}),fx:(d,f,P)=>{let[x,y]=gemAt(P);for(let i=0;i<3;i++){let a2=TAU2*(f/24+i/3);for(let j=0;j<3;j++)put2(d,x+Math.cos(a2-
j*.28)*9,y+Math.sin(a2-j*.28)*5,[GEM[3],L2,L1][j])}}}),add("ponder","Thinking","Thinks out loud",{pose:f=>({ax:32+wave(f,4),ay:41,lx:f<24?1.6:-1.6,ly:-1,tx:-flip(f,24,6),tilt:-.8*flip(
f,24,7),mouth:"side",eye:"open"}),fx:(d,f)=>bubble(d,45,6,15,8,(x,y,d2)=>{for(let i=0;i<3;i++)rect(d2,x+3+i*4,y+3-(Math.floor(f/6)%4===i?1:0),2,2,Math.floor(f/6)%4===i?L1:"#b39a80")})}),
add("deep","Thinking","Thinks it through",{pose:f=>({sit:1,by:2,eye:"shut",mouth:"flat",dy:-5+1.4*wave(f),...staff(-2,3-1.4*wave(f)),hold:0,bx:15,bz:42,ax:38,ay:42,tipy:wave(f,1,-.15),
glow:1.4+.5*wave(f,2),gem:1.4}),fx:(d,f)=>{for(let i=0;i<4;i++){let a2=TAU2*(f/48+i/4),y=34+Math.sin(a2)*5;Math.sin(a2)>-.2&&part(d,t=>{rect(t,26+Math.cos(a2)*24-1,y-1,3,3,ROCK[3]),
put2(t,26+Math.cos(a2)*24,y,L1)})}},bg:(d,f)=>{for(let i=0;i<4;i++){let a2=TAU2*(f/48+i/4),y=34+Math.sin(a2)*5;Math.sin(a2)<=-.2&&part(d,t=>rect(t,26+Math.cos(a2)*24-1,y-1,3,2,ROCK[2]))}}}),
add("work","Writing the answer","Sends out tokens",{pose:f=>({...staff(-3+2*wave(f,2),-3+wave(f,4),1+2*wave(f,2)),tx:1,lx:1.4,ly:-.6,mouth:"smile",br:f%12<6?1:0,gem:1.5,glow:1+.5*(f%
12<3),tilt:.6*wave(f,2),ax:44,ay:35+wave(f,2)}),fx:(d,f,P)=>{let[x,y]=gemAt(P);for(let i=0;i<6;i++){let k=(f+i*8)%48/48,u=lerp2(x+4,62,k),v=lerp2(y,-8+i%3*6,ease2(Math.min(1,k*1.6)))-
7*arc(Math.min(1,k*1.3));k>.02&&k<.96&&part(d,t=>rect(t,u,v,[4,6,3][i%3],3,[L1,L2,PAPER][i%3]))}}}),add("scribe","Writing the answer","Writes on a scroll",{item:"scroll",at:[47,38],
pose:f=>({tx:2,lx:1.6,ly:1,mouth:"side",ax:43+2*wave(f,6),ay:36+f%24/6,tilt:.8}),fx:(d,f,P)=>{let e2=open(P),w=Math.round(lerp2(5,13,e2)),y=Math.round(lerp2(29,26,e2)),z=Math.round(
lerp2(38,43,e2));if(part(d,t=>{rect(t,45,y+1,w,z-y,PAPER),rect(t,44,y,w+2,2,"#c9ad7f"),rect(t,44,z,w+2,2,"#c9ad7f")}),e2>.95)for(let i=0;i<5;i++){let n=Math.max(0,Math.min([9,8,9,6,
7][i],(f-i*9)*1.2));n&&rect(d,47,30+i*2.6,Math.round(n),1,i%3?"#8d7358":L0)}}}),add("turbo","Writing the answer","Flat out",{pose:f=>({dir:1,...gait(f,1,2,6,3),tipx:-3,tipy:f%2,...staff(
-4,-3+f%2,4),heat:.55,glow:1.9,gem:1.8,eye:"cross",mouth:"grin",tilt:-1}),fx:(d,f)=>{for(let i=0;i<7;i++){let k=(f*5+i*17)%60;k<34&&rect(d,6-k,20+i*4,5,1,i%2?L1:L0)}embers(d,f*2,12,
44,5,12,6)}}),add("juggle","Writing the answer","Four at once",{pose:f=>({hold:0,bx:6+1.5*wave(f,4),bz:30+2*wave(f,4),ax:46-1.5*wave(f,4),ay:30-2*wave(f,4),lx:1.6*wave(f,2),ly:-1,...staff(
-7,0),tilt:.5*wave(f,2),mouth:"open",br:f%12<6?1:0}),fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f+i*12)%48/48,right=k<.5,t=k%.5*2,x=right?lerp2(6,46,t):lerp2(46,6,t),y=26-(right?36:30)*
arc(t);part(d,l=>ell(l,x,y,2,2,[L1,L2,"#5fd0c0",PAPER][i])),put2(d,Math.round(x)-1,Math.round(y)-1,WHITE)}}}),add("read","Using tools","Looks it up",{item:"book",at:[26,47],pose:f=>({
hold:0,bx:15,bz:41,ax:38,ay:41,ly:1,lx:f%24<12?-1:1,mouth:"flat",eye:f>38&&f<41?"shut":"open",...staff(-3,0)}),fx:(d,f,P)=>grow(d,[lerp2(.36,1,open(P)),1],26,47,d2=>{part(d2,t=>{poly(
t,[[15,38],[26,40],[37,38],[37,47],[26,49],[15,47]],"#8a3b22"),poly(t,[[16,37],[26,39],[26,47],[16,45]],PAPER),poly(t,[[27,39],[36,37],[36,45],[27,47]],"#fff8e8")});for(let i=0;i<3;i++)
rect(d2,18,40+i*2,6,1,"#b39a80"),rect(d2,29,40+i*2,5-i,1,i?"#b39a80":L0);let k=f%24;if(k>17){let u=lerp2(35,17,(k-18)/5);part(d2,t=>poly(t,[[26,39],[u,34+Math.abs(u-26)/5],[u,42+Math.
abs(u-26)/5],[26,47]],"#fff8e8"))}})}),add("search","Using tools","Has a closer look",{item:"glass",at:[47,40],pose:f=>({tx:3*wave(f),lx:1.6*wave(f),ax:41+8*(wave(f)+1)/2,ay:36,mouth:"\
flat",tilt:wave(f),eye:"open",by:1}),fx:(d,f,P)=>{let x=P.ax,y=P.ay;ITEMS.glass(d,x,y+1)}}),add("cast","Using tools","Casts a tool call",{pose:f=>{let k=f%48,up=bump(k,2,12,14,18),
out=bump(k,15,18,28,38);return{...staff(2*up-3*out,-6*up,-3*up+-8*out),tx:-3*out,lx:-1.6,eye:k>10&&k<30?"cross":"open",mouth:k>14&&k<28?"open":k>36?"smile":"flat",gem:1+up+.6*out,glow:1+
.8*up,br:up>.5?-1:out>.5?1:0,tipx:3*out,ax:43+3*out,ay:39-8*up,tilt:-out}},fx:(d,f,P)=>{let[x,y]=gemAt(P);if(f<16)for(let i=0;i<5;i++){let r2=(15-f)*1.1,a2=i*TAU2/5+f*.2;put2(d,x+Math.
cos(a2)*r2,y+Math.sin(a2)*r2,i%2?L2:L1)}else if(f<26){let u=x-2-(f-16)*2,v=y-(f-16)*1.2;star(d,u,v,2,L2);for(let i=1;i<5;i++)put2(d,u+i*2,v+i*1.2,i>2?L0:L1)}else if(f>30&&f<44){let k=ease2(
ramp(f,30,42));star(d,lerp2(-14,x,k),lerp2(-10,y,k),1,"#8fe3d6")}f>41&&f<46&&flare(d,P,f-41,.8)}}),add("wave","Needs you","Waves at you",{pose:f=>({ax:47+2.4*wave(f,6),ay:21-Math.abs(
wave(f,6)),tilt:-.8,tipx:wave(f,6),eye:f>24&&f<36?"happy":"open",mouth:"grin",br:f%8<4?1:0})}),add("ask","Needs you","Has a question",{pose:f=>{let p=f<24?f%12/12:0,j=f<24?arc(p):0;
return{dy:-5*j,br:f<24&&(p<.1||p>.85)?1:0,tipy:-2*j,hy:-1.5*j,ly:-.4,mouth:"o",ax:44,ay:38-3*j}},fx:(d,f)=>{let y=f<24?-Math.round(2*arc(f%12/12)):0;bubble(d,45,1+y,11,11,(x,v,d2)=>art(
d2,x+3,v+2,[".###.","#...#","...#.","..#..",".....","..#.."],{"#":L0}))}}),add("tap-foot","Needs you","Taps a foot",{pose:f=>({l2y:f%12<5?-2:0,toe:1,lx:f<30?1.6:0,ax:36,ay:40,mouth:"\
flat",eye:f>34?"half":"open",tilt:.8,tx:f<30?2:0}),fx:(d,f)=>{f%12>4&&f%12<8&&(put2(d,41+f%12-5,46,"#8a8494"),put2(d,42+f%12-5,44,"#6b6675"))}}),add("fireworks","Done","Fireworks",
{once:1,len:60,pose:f=>{let s=[6,18,30].some(t=>f>=t&&f<t+3),k=bump(f,0,5,46,56);return{...staff(k,-5*k-(s?2:0),0),br:s?1:0,lx:f<18?-1:f<30?1:0,ly:-1,eye:f>40&&f<56?"happy":"open",
mouth:"grin",gem:1.3+(s?.7:0),ay:39-12*k,ax:43+3*k}},fx:(d,f,P)=>{let[x,y]=gemAt(P);[[6,-8,-8,L1],[18,50,-8,"#5fd0c0"],[30,24,-10,L2]].forEach(([t,u,v,c])=>{let k=f-t;if(k>=0&&k<6){
let j=k/6;put2(d,lerp2(x,u,j),lerp2(y-5,v,j),GEM[3]),put2(d,lerp2(x,u,j-.12),lerp2(y-5,v,j-.12),L1)}confetti(d,f,u,v,t+6,c)})}});let COIN2=["..kkkkk..",".khhhyyk.","khyyyyydk","khy\
dydydk","khyyyyydk","kyydddydk","kyyyyyydk",".kyyyddk.","..kkkkk.."],COINS={k:"#6d3f17",h:"#fff1a8",y:"#ffd34d",d:"#d99526"},coin=(d,x,y,turn=1)=>{let w=Math.max(1,Math.round(4*Math.
abs(turn)));COIN2.forEach((row2,j)=>{for(let i=-w;i<=w;i++){let k=Math.abs(i)===w&&row2[4+Math.round(i/w*4)]==="."?".":w<4&&Math.abs(i)===w?j&&j<8?"k":".":row2[4+Math.round(i/w*4)];
COINS[k]&&put2(d,Math.round(x)+i,y-8+j,COINS[k])}})};add("coin","Bringing you things","Finds a coin in the hat",{once:1,len:52,pose:f=>{let rattle=f>3&&f<13,up=ease2(ramp(f,13,18))*
(1-ease2(ramp(f,27,31))),after2=ramp(f,31,35);return{hy:-9*up+(f>30&&f<34?1.5:0),hx:rattle?f%4<2?1:-1:-2*up,tilt:rattle?f%4<2?.8:-.8:-2.5*up,ax:lerp2(43,42,up),ay:lerp2(39,21,ease2(
ramp(f,11,16))*(1-ease2(ramp(f,29,34)))),br:f>30&&f<34?2:f>10&&f<14?1:0,tx:f>20?2.5:0,lx:f<18?0:1.6,ly:f<20?-1:f<26?0:1,eye:f>40?"happy":f>17&&f<30?"wide":"open",mouth:f>34?"grin":
f>3&&f<30?"o":"smile",blush:after2?2:0}},always:(d,f)=>{if(f<17)return;let a2=ramp(f,17,27),b=ramp(f,27,32),c=ramp(f,32,35),x=a2<1?lerp2(37,54,a2):b<1?lerp2(54,59,b):lerp2(59,60,c),
y=a2<1?lerp2(27,47,a2)-12*arc(a2):b<1?47-7*arc(b):47-2*arc(c);coin(d,x,Math.round(y),c<1?Math.cos((f-17)*.85):1),f>37&&f<46&&star(d,64,38,f>39&&f<44?1:0,"#fff1a8")}}),add("hattoss",
"Done","Tosses the hat",{once:1,pose:f=>{let t=ramp(f,10,30),up=f>=10&&f<=30;return{hy:up?-19*arc(t):f>30&&f<34?1.5:0,tipy:up?4*(t-.5)*-2:f>30&&f<35?2:0,tilt:up?2*Math.sin(t*TAU2):
0,br:f>5&&f<10||f>29&&f<33?2:0,ay:f>6&&f<34?24:39,ax:f>6&&f<34?46:43,ly:up?-1:0,eye:f>32?"happy":"open",mouth:"grin"}},fx:(d,f)=>{if(f>30&&f<40)for(let s of[-1,1])star(d,26+s*(18+(f-
30)),20-(f-30)/2,1)}}),add("dance","Done","Little dance",{once:1,len:60,pose:f=>{let s=flip(f,6,3),k=bump(f,0,3,54,60);return{dx:2*s*k,tilt:-1.4*s*k,tipx:-3*s*k,l1y:-3*Math.max(0,s)*
k,l2y:-3*Math.max(0,-s)*k,ax:45,ay:39-(9+6*s)*k,...staff(0,-5*Math.max(0,-s)*k),br:f%6<2?1:0,eye:"happy",mouth:"grin",glow:1.5}},fx:(d,f)=>{for(let i=0;i<2;i++){let k=(f+i*15)%30;k<
24&&art(d,(i?48:-4)+wave(k,3)*2,14-k/2,[".##",".#.","##.","##."],{"#":i?L2:L1})}}}),add("cold","Something failed","Fire goes out",{pose:f=>({glow:.05+.12*Math.max(0,wave(f,1)),gem:f%
20<2?.7:.1,cold:.8,by:1,br:1,tipy:3,tilt:1,ly:1,eye:"half",mouth:"sad",ax:42,ay:41}),fx:(d,f,P)=>{let[x,y]=gemAt(P);smoke(d,f,x,y-3)}}),add("dizzy","Something failed","Sees stars",
{pose:f=>({eye:"dizzy",mouth:"wavy",dx:Math.round(1.5*wave(f,2)),tilt:1.5*wave(f,2,.1),tipx:2*wave(f,2),...staff(0,0,-2*wave(f,2)),glow:.5,ax:43+wave(f,2),ay:39}),fx:(d,f)=>{for(let i=0;i<
4;i++){let a2=TAU2*(f/24+i/4);star(d,26+22*Math.cos(a2),1+4*Math.sin(a2),Math.sin(a2)>0?1:0,L2)}}}),add("grumpy","Something failed","Lets off steam",{pose:f=>({eye:"cross",mouth:"f\
lat",heat:.35+.25*wave(f,2),glow:1.6,dx:f%24>16&&f%2?1:0,hy:-(2.4+f%2)*bump(f%24,14,17,20,24),ax:37,ay:41,tilt:f%24>16?.5:0}),bg:(d,f)=>{let k=f%24;if(k>15)for(let s of[-1,1])for(let i=0;i<
3;i++){let j=k-15-i;j>0&&ell(d,26+s*(17+j*2),23-j*1.4-i,(1.6+j/5)*(1-ramp(k,19,25)*.8),(1.4+j/6)*(1-ramp(k,19,25)*.8),j>6?"#6b6675":"#c9c2cf")}}}),add("sleep","Asleep","Hat over th\
e eyes",{pose:f=>({sit:1,by:2,br:wave(f)>0?1:0,hy:6,tipy:2+(wave(f,1,-.1)>0?1:0),eye:"shut",mouth:wave(f)>0?"o":"dot",glow:.45+.25*wave(f),gem:.5,ax:38,ay:43}),fx:(d,f)=>zz(d,f,46,
18)}),add("campfire","Asleep","Dozes by a fire",{len:96,pose:f=>({sit:1,by:2,br:wave(f)>0?1:0,tilt:1.4,tipy:2,eye:"shut",mouth:"dot",glow:.7,gem:.4,ax:40,ay:43}),always:(d,g,P,k)=>{
let h=Math.round(9*k);if(!(h<1)){grow(d,k*3,53,47,d2=>{for(let s of[-1,1])part(d2,t=>line2(t,[[53-s*5,47],[53+s*5,45]],WOOD2[1]))});for(let i=-3;i<=3;i++){let z=Math.max(1,h-Math.abs(
i)*2+Math.round(1.5*Math.sin(g*1.05+i*2)));rect(d,53+i,45-z,1,z,L1),Math.abs(i)<2&&rect(d,53+i,45-Math.ceil(z/2),1,Math.ceil(z/2),L2)}embers(d,g,53,36,3,14,4)}},fx:(d,f,P,o,g)=>{if(g<
10){let[x,y]=gemAt(P),k=g/10;star(d,lerp2(x,53,k),lerp2(y,45,k)-16*arc(k),1,L2)}zz(d,f,32,0)}}),add("wake","Waking up","Pops up",{once:1,pose:f=>f<9?{sit:1,by:2+2*ease2(ramp(f,3,7)),
br:2*ease2(ramp(f,3,7)),hy:6,tipy:2,eye:f>5?"wide":"shut",mouth:"dot",glow:.4,gem:.5,ax:38,ay:43}:f<22?{dy:-9*arc((f-8)/14),hy:6*(1-ramp(f,8,13))-5*arc((f-8)/14),tipy:-3,eye:"wide",
mouth:"o",ay:28,ax:46,glow:1.6}:{br:f<25?2:0,dx:f>26&&f<34&&f%2?1:0,eye:f<38?"open":"happy",mouth:"smile",lx:f<30?-1:1,gem:1.3},fx:(d,f)=>{if(dust(d,f-22,26),f>8&&f<20)for(let s of[
-1,0,1])line2(d,[[26+s*14,-8+Math.abs(s)*4],[26+s*17,-12+Math.abs(s)*5]],L2)}}),add("stretch","Waking up","Has a stretch",{once:1,pose:f=>{let k=bump(f,10,18,32,40),s=1-ramp(f,4,12);
return{sit:f<8,by:2*s,hy:6*s,br:-2*k,tipy:2*s-2*k,ax:43+5*k,ay:39-17*k,...staff(-2*k,-7*k),eye:f<12||k>.3?"shut":f<40?"half":"open",mouth:k>.4?"yawn":"smile",glow:.4+.6*ramp(f,8,40),
gem:.5+.5*ramp(f,20,40),dx:k>.9&&f%2?1:0}}}),add("hearts","You click","Ember hearts",{once:1,pose:f=>({dy:f<12?-4*arc(f/12):0,br:f>11&&f<14?1:0,eye:f<40?"happy":"open",mouth:"smile",
blush:2,gem:1.6,glow:1.5,tipy:f<12?-2*arc(f/12):0,tilt:f>12&&f<40?wave(f,3):0}),fx:(d,f,P)=>{let[x,y]=gemAt(P);[[2,0,L1],[9,14,"#ff8f5a"],[16,5,L2],[22,22,L1]].forEach(([t,u,c])=>{
let k=f-t;k>0&&k<24&&(k<5?heart:bigHeart)(d,x+u*ease2(Math.min(1,k/12))+Math.sin(k/3),y-4-k*.7,k>19?L0:c)})}}),add("bow","You click","Tips the hat",{once:1,pose:f=>{let k=bump(f,5,
12,26,36),g=bump(f,0,6,30,40);return{ax:lerp2(43,43+3*k,g),ay:lerp2(39,25-6*k,g),hy:-7*k,hx:4*k,tilt:-2.4*k,by:k,eye:k>.4?"happy":"open",mouth:"smile",blush:2}},fx:(d,f)=>{f>12&&f<
24&&star(d,22,10-(f-12)/3,f<20?2:1)}}),add("giggle","You keep clicking","Gets the giggles",{once:1,pose:f=>({dx:f<42?f%4<2?1:-1:0,br:f%6<3?1:0,hy:f%6<3?0:-2,tipx:2*wave(f,6),l1y:f%
8<4?-2:0,l2y:f%8<4?0:-2,ax:40,ay:37,eye:"happy",mouth:f%6<3?"grin":"open",blush:2,glow:1.8}),fx:(d,f)=>embers(d,f,26,24,8,26,20)}),add("pop","You keep clicking","Erupts",{once:1,len:56,
pose:f=>{let k=ramp(f,2,18),go=f>18&&f<36;return{heat:f<20?.9*k:.9*(1-ramp(f,24,44)),glow:f<20?1+k:2-ramp(f,24,44),dx:f>6&&f<19&&f%2?1:0,br:f<19?2*k:go?-2:0,hy:go?-20*arc(ramp(f,18,
36)):0,tilt:go?Math.sin(f/3):0,eye:f<19?"shut":go?"wide":"happy",mouth:f<19?"wavy":go?"open":"grin",ax:44,ay:go?26:39}},bg:(d,f)=>{if(f>18&&f<40)for(let i=0;i<22;i++){let k=f-18-i%
5;if(k<0)continue;let v=3.1+hash(i)*1.6,x=26+(hash(i+9)-.5)*3.4*k,y=20-v*k+.16*k*k;y<47&&rect(d,x,y,2,2,EMBER[i%4])}},fx:(d,f)=>{smoke(d,f,26,0,2,39,42)}}),add("drag","You pick it \
up","Kicks both feet",{pose:f=>({dy:-2,l1x:2*wave(f,4),l1y:1+2*wave(f,4),l2x:-2*wave(f,4),l2y:1-2*wave(f,4),hy:-3+wave(f,2),tipy:-3,eye:"wide",mouth:"o",ax:47,ay:27+2*wave(f,4),lx:f%
24<12?-1:1,...staff(-1,-1,wave(f,2)),air:1})}),add("shaken","You pick it up","Gets shaken",{len:24,pose:f=>{let s=f%4<2?1:-1,w=f%8<4?1:-1;return{dy:-2,dx:2*s,br:f%4===0?1:0,tilt:-2.4*
s,hx:-2*s,hy:-4-2*(f%3===0),tipx:-5*s,tipy:-3,l1x:3*s,l1y:2*(w>0),l2x:3*s,l2y:2*(w<0),eye:f%12<8?"dizzy":"shut",mouth:"wavy",ax:47-3*s,ay:28+5*w,...staff(-2*s,-1,-4*s),gem:f%6<3?1.4:
.5,glow:f%6<3?.6:1.3,air:1}}}),add("fall","You pick it up","Drops like a rock",{pose:f=>({dy:-2,hy:-8+wave(f,8),tipy:-5,tilt:.8*wave(f,6),eye:"wide",mouth:"open",ax:47+wave(f,8),ay:22+
2*wave(f,8,.2),l1x:-1,l1y:-1+wave(f,8),l2x:1,l2y:-1-wave(f,8),gem:1.4,...staff(-3,-7),air:1}),fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f*6+i*13)%40;line2(d,[[8+i*12,4-k/2],[8+i*12,-2-
k/2]],"#8a8494")}}}),add("land","You pick it up","Lands with a thud",{once:1,len:20,pose:f=>({by:f<3?3:f<6?1:0,br:f<3?3:f<5?1:f>6&&f<10?-1:0,hy:f<2?-9:f<4?-4:f<7?2:0,tipy:f<3?-4:f<
8?3:0,dy:f>5&&f<10?-2*arc((f-5)/5):0,l1x:f<5?-2:0,l2x:f<5?2:0,glow:2-ramp(f,0,12),eye:f<6?"shut":"open",mouth:f<6?"flat":"smile"}),fx:(d,f)=>{if(dust(d,f/1.6,26),f<12)for(let i=0;i<
6;i++){let s=i%2?1:-1,v=1.4+hash(i)*1.6,y=46-f*(2.6-i*.25)+f*f*.3;y<47&&rect(d,26+s*(14+v*f),y,2,2,i%3?ROCK[3]:L1)}}}),add("walk","Getting around","Strolls",{speed:1.5,pose:(f,o)=>gait(
f,o.dir||1,1.5,12,3)}),add("run","Getting around","Hurries",{speed:3,pose:(f,o)=>({...gait(f,o.dir||1,3,8,4),mouth:"open"}),bg:(d,f,P,o)=>{let s=o.dir||1,k=f%4;for(let j of[0,4]){let z=k+
j;put2(d,26-s*(10+z*3),46-z/2,z<4?"#8a8494":"#5d5967"),put2(d,26-s*(12+z*3),47-z/3,"#6b6675")}}}),add("fly","Getting around","Rides the staff",{pose:(f,o)=>{let s=o.dir||1;return{air:1,
hold:0,dy:-8+1.6*wave(f,2),s0x:26+21*s,s0y:43,s1x:26-19*s,s1y:45,l1x:-s,l1y:2+(f%16<8?0:1),l2x:-s,l2y:2+(f%16<8?1:0),toe:s,tx:3*s,lx:1.4*s,bx:s>0?14:10,bz:42,ax:s>0?42:38,ay:42,tipx:-4*
s,tipy:wave(f,4),tilt:-s,gem:1.7,mouth:"grin"}},bg:(d,f,P,o)=>{let s=o.dir||1;for(let i=0;i<9;i++){let k=(f*2+i*5)%45;k<22&&put2(d,26-20*s-s*k*.8,45+P.dy+(hash(i)-.5)*(3+k/3),k>14?
L0:EMBER[i%3])}}}),add("carry","Bringing you things","Brings you something",{keep:1,speed:3,pose:(f,o)=>({...gait(f,o.dir||1,3,8,3),ax:46,ay:25,mouth:"smile",eye:"open"}),fx:(d,f,P,o)=>ITEMS[o.
item||"gift"](d,46+P.dx,21+P.dy+(f%6<3?0:-1),f)}),add("give","Bringing you things","Puts it down for you",{keep:1,once:1,len:30,pose:f=>{let k=bump(f,2,12,15,24);return{ax:lerp2(46,
44,k),ay:f<15?lerp2(25,43,k):lerp2(39,43,k),by:2*k,tx:2*k,lx:1.4*k,ly:k,eye:f>18?"happy":"open",mouth:"smile"}},fx:(d,f,P,o)=>{let k=ease2(ramp(f,2,12));ITEMS[o.item||"gift"](d,lerp2(
46,50,k),lerp2(21,47,k),f)}}),add("peek","Getting around","Peeks over",{pose:f=>({air:1,tilt:-flip(f,24,7),lx:f<12?-2:f<24?2:f<36?0:1,ly:f<24?0:-.6,eye:f>40&&f<43?"shut":"open",track:1,
mouth:"dot",tipx:wave(f),...staff(-6,0)})}),add("hello","Little stories","Says hello",{once:1,len:60,pose:f=>{let w=bump(f,4,12,44,54);return{ax:43+4*w+(w>.9?2*wave(f,7):0),ay:39-18*
w,dy:f>12&&f<24?-4*arc((f-12)/12):0,tipy:f>12&&f<24?-2:0,tilt:-w,eye:f>26&&f<42?"happy":"open",mouth:w>.4?"grin":"smile"}},fx:(d,f)=>{f>8&&f<53&&bubbleR(d,-11,-9,15,10,(x,y,d2)=>art(
d2,x+3,y+2,["#..#.#..#","#..#....#","####.#..#","#..#.#...","#..#.#..#"],{"#":L0}),bump(f,8,13,46,53))}}),add("fishing","Little stories","Goes lava fishing",{len:144,pose:f=>{let cast=bump(
f,10,18,128,138),t1=bump(f,48,51,56,62),t2=bump(f,100,103,112,122),sad=f>58&&f<80;return{...staff(0,f<6?-3*arc(f/6):0,-10*cast+7*t1+9*t2),tx:-2*cast,lx:-1.6*cast,ly:cast>.5&&t2<.3?
.8:-.4,heat:sad?.4:0,glow:sad?1.8:1+t2*.7,eye:sad?"cross":f>26&&f<46&&f%20>8?"half":f>104&&f<134?"happy":f>94&&f<104?"wide":"open",mouth:sad?"flat":f>102&&f<134?"grin":f>46&&f<56?"\
o":"flat",hy:sad&&f%4<2?-1:0,br:f%24<12?1:0,l2y:sad&&f%8<4?-2:0,ay:39-10*t2,ax:43+2*t2}},bg:(d,f)=>{let k=ease2(ramp(f,4,12))*(1-ease2(ramp(f,134,143)));k>.1&&(ell(d,-8,47,9*k,2.4*
k,INK3),ell(d,-8,47,8*k,1.7*k,L1),k>.8&&(rect(d,-12+(f>>3)%4,47,3,1,L2),rect(d,-5-(f>>3)%3,46,2,1,L2)))},fx:(d,f,P)=>{let[x,y]=gemAt(P);if(f>11&&f<130){let t1=bump(f,48,51,56,64),t2=bump(
f,100,103,122,126),out=ease2(ramp(f,11,18))*(1-ease2(ramp(f,122,130))),e2=lerp2(y+5,46-14*t1-26*t2,out)-10*arc(out),bob=f>92&&f<100?f%2*2:f%12<6?0:1,u=lerp2(x,-8+2*t2,out);line2(d,
[[x,y+3],[u,e2-2+bob]],"#cfc6d6"),f<101?(rect(d,u-1,e2-1+bob,2,2,"#e8374a"),put2(d,u-1,e2-1+bob,WHITE)):grow(d,1-ease2(ramp(f,124,130))*.8,u,e2,d2=>{let w=f%4<2?0:1;part(d2,t=>art(
t,u-3,e2-1,w?["..##...",".#####.#","########",".#####.#","..##...."]:["..##....",".#####.#","#######.",".#####.#","..##...."],{"#":L2})),put2(d2,u-1,e2,INK3)}),embers(d,f,-8,44,5,14,
7,12,100,106)}f>128&&f<134&&star(d,x,y,134-f>3?2:1,L2),smoke(d,f,26,0,2,59,66)}}),add("marshmallow","Little stories","Toasts a marshmallow",{item:"marsh",back:"stick",at:[46,38],len:96,
pose:f=>({sit:1,by:2,tx:2,lx:1.5,ly:.5,ax:44,ay:38+wave(f,2)*.7,mouth:f>72?f%8<4?"open":"dot":"smile",eye:f>72?"happy":"open",...f>60?{ax:lerp2(44,36,ease2(ramp(f,60,70))*(1-ramp(f,
88,95))),ay:lerp2(38,42,ease2(ramp(f,60,70)))}:{},glow:1.2}),always:(d,g,P,k)=>A.campfire.always(d,g,P,k),fx:(d,f,P)=>{let b=ramp(f,14,56),x=P.ax,y=P.ay,up=ease2(ramp(f,60,70));if(f<
88){part(d,t=>line2(t,[[x,y],[x+lerp2(8,-1,up),y-lerp2(5,5,up)]],WOOD2[2]));let u=x+lerp2(8,-2,up),v=y-8;f<78&&part(d,t=>rect(t,u,v,f>72?2:4,4,mix3("#fff6ea","#a8642c",b*.8)))}}}),
add("tale","Little stories","Tells a ghost story",{len:96,pose:f=>{let hush=f>=58&&f<80,k=ramp(f,56,62)*(1-ramp(f,78,84));return{sit:1,by:2,tilt:1.2*wave(f)+1.5*k,tx:2*k,lx:hush?1.5:
wave(f),ly:.3,ax:lerp2(43+3*wave(f,2),41,k),ay:lerp2(31+5*wave(f,2,.25),35,k),mouth:hush?"dot":f%8<4?"open":"smile",eye:"open",glow:1.2,gem:.7}},always:(d,g,P,k)=>A.campfire.always(
d,g,P,k)});let MUG=4.5,mugAt=(d,x,y,a2)=>part(d,t=>{let s=Math.sin(a2),c=Math.cos(a2),cx2=x-MUG*c,cy2=y+MUG*s;for(let v=Math.floor(cy2)-8;v<=cy2+8;v++)for(let u=Math.floor(cx2)-8;u<=
cx2+8;u++){let p=Math.round((u-cx2)*c-(v-cy2)*s+.5),q=Math.round((u-cx2)*s+(v-cy2)*c);p>-4&&p<3&&q>-4&&q<4?put2(t,u,v,q===-3&&p>-3&&p<2?L1:p===-3?"#a9bccf":"#7b8fa6"):p>2&&p<6&&q>-2&&
q<2&&(p===5||q)&&put2(t,u,v,"#7b8fa6")}}),knuckles=(d,x,y,c,ink2)=>{x=Math.round(x),y=Math.round(y),part(d,t=>{rect(t,x-1,y-1,4,3,c[2]),rect(t,x,y-2,2,5,c[2])}),rect(d,x,y-2,2,1,c[3]),
rect(d,x-1,y,2,1,ink2)},SIPS=[16,20,24],sip=f=>Math.max(...SIPS.map(s=>bump(f,s,s+1,s+1,s+4))),lean=f=>.8*ease2(ramp(f,10,15))*(1-ease2(ramp(f,27,32)));add("drink","Little stories",
"Lava break",{item:"mug",at:[44,38],fist:1,pose:f=>{let k=ease2(ramp(f,3,11))*(1-ease2(ramp(f,31,38))),a2=lean(f),warm=ease2(ramp(f,16,26))*(1-ease2(ramp(f,38,47)));return{ax:lerp2(
44+MUG-.1,30.5+MUG*Math.cos(a2),k),ay:lerp2(35,37-MUG*Math.sin(a2),k),eye:f>6&&f<31?"shut":f>30&&f<46?"happy":"open",mouth:f>8&&f<32?"o":f>35&&f<43?"open":"smile",lx:1.4*(1-k),ly:.6*
(1-k),tilt:-1.2*a2,tipx:1.5*a2,br:f>14&&f<29?Math.round(1.4*sip(f)):f>35&&f<42?-1:0,glow:1+.8*warm,heat:.28*warm}},fx:(d,f,P)=>{let a2=lean(f),x=P.ax-MUG,y=P.ay;mugAt(d,P.ax,P.ay,a2),
P.ax>46&&(put2(d,x-1+(f%12<6),y-6,L2),put2(d,x+1-(f%12<6),y-8,L1));for(let[n,z]of[[36,0],[38,-1],[41,1]]){let q=f-n;q>=0&&q<8&&rect(d,24-q*1.2,35+z-q*.6,q>1&&q<6?2:1,q>1&&q<6?2:1,q<
3?L2:"#d9d4dc")}}}),add("glow","Little stories","Lights the runes",{once:1,len:60,pose:f=>{let k=bump(f,8,20,40,54);return{glow:1+k,gem:1+k,dy:-4*k,hold:1,ly:-k,...staff(0,0),ax:43+
5*k,ay:39-10*k,tipy:-3*k,eye:k>.6?"shut":"open",mouth:"smile",l1y:k*1,l2y:k*1,air:k>.5?1:0}},bg:(d,f)=>{let k=bump(f,8,20,40,54);if(k>.1)for(let i=0;i<6;i++){let a2=TAU2*(i/6+f/120),
x=26+Math.cos(a2)*28*k,y=20+Math.sin(a2)*24*k;art(d,x-1,y-2,[["##","#.","##","#."],["#.#",".#.","#.#"],[".#.","###",".#."],["##.",".#.",".##"],["#.#","###","#.."],["###",".#.",".#."]][i],
{"#":i%2?L2:L1})}}});let TEAM=[[-11,"moss","hammer",1],[51,"chip","read",0],[62,"spark","hammer",-1],[-1,"geode","think",0]];add("call","Using subagents","Calls the pebble crew",{once:1,
len:56,pose:f=>{let hit=[8,20].find(s=>f>=s-4&&f<s+4),k=hit===void 0?0:f-hit;return{...staff(0,hit===void 0?0:k<0?-5:k<1?1:0),br:hit!==void 0&&k>=0&&k<3?1:0,lx:f>24?f%16<8?1.4:-1.4:
0,ly:f>24?.6:0,mouth:f>26?"grin":"flat",eye:f>42?"happy":"open",ax:f>24?46:43,ay:f>24?28:39,gem:1+(hit!==void 0&&k>=0?.9:0)}},bg:(d,f)=>TEAM.forEach(([x,n],i)=>{let s=22+i*5,k=snap(
ramp(f,s,s+6)),j=f-s-6;k>.02&&ground(d,t=>kid(t,x,47+14*(1-k),n,f,{hop:j>0&&j<7?5*arc(j/7):0,mood:j>0?"happy":0})),f-s<6&&f>s&&dust(d,f-s,x)}),fx:(d,f)=>{dust(d,f-8,8),dust(d,f-20,
8)}}),add("crew","Using subagents","Runs the crew",{pose:f=>{let s=wave(f,2);return{...staff(-1+2*s,-3-2*Math.abs(s),3*s),lx:f<24?-1.4:1.4,ly:.8,tx:2*flip(f,24,6),ax:44.5+2.5*flip(
f,24,5),ay:34.5-3.5*flip(f,24,5)+(f<24?0:2*wave(f,6)),tilt:.7*flip(f,24,7),br:f%12<5?1:0,gem:1.6,glow:1.3,mouth:f%24<12?"open":"smile"}},bg:(d,f)=>TEAM.forEach(([x,n,job,face4],i)=>kid(
d,x,47,n,f+i*5,{job,face:face4,hop:job==="think"&&f%24<6?3*arc(f%24/6):0}))}),add("thanks","Using subagents","Thanks the crew",{once:1,len:60,pose:f=>({dy:f<40?-3*arc(f%10/10):0,br:f<
40&&f%10>7?1:0,ax:47,ay:f<42?23+2*wave(f,5):39,eye:"happy",mouth:"grin",blush:2,gem:1.5,glow:1.4}),bg:(d,f)=>ground(d,t=>TEAM.forEach(([x,n],i)=>{let k=(f+i*3)%9,away2=ease2(ramp(f,
46+i*2,54+i*2))*16;kid(t,x,47+away2,n,f,{hop:away2?0:6*arc(k/9),mood:"happy"})})),fx:(d,f)=>{TEAM.forEach(([x],i)=>{let k=f-6-i*7;k>0&&k<18&&heart(d,x+1,32-k*.8,i%2?L2:L1)})}}),add(
"take","Bringing you things","Picks it up",{keep:1,once:1,len:22,pose:f=>{let k=bump(f,1,6,9,16),up=ease2(ramp(f,9,17));return{by:2*k,tx:2,lx:1.4,ly:f<10?1:0,ax:lerp2(44+k,45,up),ay:f<
9?lerp2(39,44,k):lerp2(44,38,up),mouth:"smile",eye:f>15?"happy":"open"}},fx:(d,f,P,o)=>{let u=ease2(ramp(f,9,17));ITEMS[o.item||"shroom"](d,lerp2(50,47,u),lerp2(47,38,u),f)}});let PIECE="\
Pieces of stories";add("fish-bite",PIECE,"Something bites",{once:1,hold:1,len:106,pose:f=>A.fishing.pose(f),bg:(...a2)=>A.fishing.bg(...a2),fx:(...a2)=>A.fishing.fx(...a2)}),add("f\
ish-show",PIECE,"Shows his lava fish",{len:24,pose:f=>({...A.fishing.pose(106+f%4),ay:29+(f%12<6?0:1),mouth:"grin",eye:"happy"}),bg:(d,f)=>A.fishing.bg(d,106+f),fx:(d,f,P)=>A.fishing.
fx(d,107+f%4,P)}),add("fish-robbed",PIECE,"His fish is gone",{once:1,len:78,pose:f=>{let cast=1-ease2(ramp(f,58,70)),jerk=arc(ramp(f,0,9)),mad=f>28&&f<62;return{...staff(0,0,-10*cast+
9*(1-ease2(ramp(f,0,8)))-3*jerk),tx:-2*cast,lx:-1.6*cast,ly:f<28?.4:-.4,ax:43,ay:lerp2(29,39,ease2(ramp(f,0,12))),br:jerk>.3?-1:mad&&f%4<2?1:0,hy:f<10?-4*jerk:mad&&f%4<2?-1.6:0,eye:f<
28?f>15&&f<18?"shut":"wide":mad?"cross":"half",mouth:f<28?"o":mad?"yawn":"flat",heat:mad?.35:0,glow:mad?1.8:1,l2y:mad&&f%8<4?-2:0,dx:mad&&f%4<2?1:0}},bg:(d,f)=>A.fishing.bg(d,f<60?
100:134+(f-60)/2),fx:(d,f,P)=>{let[x,y]=gemAt(P),out=1-ease2(ramp(f,48,58)),swing=7*Math.exp(-f/14)*Math.sin(f/2.2),u=lerp2(x,-8+swing,out),e2=lerp2(y+5,40,out);out>.02&&(line2(d,[
[x,y+3],[u,e2]],"#cfc6d6"),rect(d,u-1,e2,2,2,"#e8374a")),f>12&&f<28&&(rect(d,25,-3,2,4,L2),rect(d,25,2,2,2,L2)),f>28&&f<62&&smoke(d,f,26,0,3,28,62)}}),add("eat","Bringing you thing\
s","Eats a mushroom",{held:1,once:1,len:60,pose:f=>{let bite=[12,22,32].some(s=>f>=s&&f<s+4),k=bump(f,2,9,36,42),chew=f>11&&f<48&&!bite;return{ax:lerp2(45,35,k),ay:lerp2(37,41,k),tx:1,
ly:f<40?.6:0,br:chew&&f%4<2?1:0,mouth:f<12||bite?"open":f<48?f%4<2?"flat":"dot":"grin",eye:f>14&&f<58?"happy":"open",blush:f>14?2:0,glow:1+.8*ramp(f,40,56),gem:1+.6*ramp(f,40,56),hy:f>
46&&f<52?-3*arc((f-46)/6):0}},fx:(d,f,P)=>{let n=[12,22,32].filter(s=>f>=s).length,x=P.ax+1,y=P.ay+1;if(n<3){let t=layer();ITEMS.shroom(t,x,y);let cut=x+25-6+n*4;for(let i=0;i<t.length;i++)
t[i]&&i%100>=cut&&(d[i]=t[i])}for(let s of[12,22,32]){let k=f-s;if(k>=0&&k<8)for(let i=0;i<4;i++)put2(d,31+(hash(i+s)-.5)*3*k,39+k*k*.12-k*.6,i%2?"#5fd0c0":PAPER)}if(f>46)for(let i=0;i<
6;i++){let k=(f+i*4)%14;line2(d,[[8+i*7,46-k*2],[8+i*7,43-k*2]],i%2?"#5fd0c0":GEM[2])}}}),add("toss","Bringing you things","Throws a star into the sky",{held:1,once:1,len:40,pose:f=>{
let wind=bump(f,2,10,11,14),up=bump(f,11,14,24,32);return{by:2*wind,br:wind-up,ax:lerp2(lerp2(45,47,wind),46,up),ay:38+5*wind-18*up,dy:-3*up,ly:f>12&&f<34?-1:0,lx:.5,mouth:f>12?"gr\
in":"flat",eye:f>30?"happy":"open"}},fx:(d,f,P)=>{if(f<13)ITEMS.star(d,P.ax+1,P.ay+P.dy-2);else{let k=f-13,y=16-k*5;if(y<-12)y>-40&&star(d,47,-20,y>-30?2:1,L2);else{ITEMS.star(d,47,
y);for(let i=1;i<5;i++)put2(d,47+i%2,y+i*4,i>2?L1:L2)}}}}),add("unwrap","Bringing you things","Opens a present",{held:1,once:1,len:56,pose:f=>({tx:2,lx:1.5,ly:f<24?1:0,ax:f>6&&f<22?
46+(f%4<2?1:0):f>23&&f<48?46:44,ay:f>6&&f<22?40:f>23&&f<48?26:38,by:f>4&&f<22?1:0,br:f>22&&f<26?-2:0,hy:f>22&&f<32?-6*arc((f-22)/10):0,eye:f>21&&f<32?"wide":f>32?"happy":"open",mouth:f>
21&&f<32?"o":f>32?"grin":"smile",blush:f>32?2:0}),fx:(d,f)=>{let gone=ease2(ramp(f,42,52))*11;f<22?ITEMS.gift(d,51+(f>14?f%2:0),47):ground(d,t=>{part(t,l=>{rect(l,47,42+gone,9,6,"#\
d4531f"),rect(l,51,42+gone,1,6,GEM[2])});let k=f-22;k<14&&part(t,l=>{rect(l,46+k*1.2,38-k*3+k*k*.22,11,2,"#f07a35")})}),confetti(d,f,51,32,23,"#5fd0c0"),confetti(d,f,48,22,29,L1)}});
let TREATS=[(d,x,y)=>art(d,x,y,[".aab.","aabbb","aabbb",".abb.",".abb.","..b.."],{a:"#a77ae6",b:"#7a4fc0"}),(d,x,y)=>art(d,x,y,[".r...","ppppp","bbbbb","yyyyy","bbbbb"],{r:CANDY,p:"\
#ffb9c6",b:"#8a4a2c",y:L2}),(d,x,y)=>art(d,x,y,["ooo..","mmmmm","mmm.m","mmmm.","mmm.."],{o:L1,m:"#7b8fa6"})],drool=(d,x,y,k)=>{k<=0||(rect(d,x,y,1,1+3*Math.min(1,k*2),L1),put2(d,x,
y+3*Math.min(1,k*2),L2),k>.6&&put2(d,x,y+4+(k-.6)*14,L1))};add("rumble","Peckish","His tummy rumbles",{once:1,len:60,pose:f=>{let q=[[8,20],[28,38]].some(([a2,b])=>f>=a2&&f<b),pat=bump(
f,14,20,50,57);return{dx:q&&f%2?1:0,by:q&&f%4<2?1:0,ax:lerp2(REST2.ax,31,pat),ay:lerp2(REST2.ay,41,pat),glow:q?.5+(f%4<2?.9:0):1,lx:f>40&&f<54?1.5:0,ly:f>9&&f<40?1.4:0,eye:f>7&&f<14?
"wide":"open",mouth:f<8?"smile":f<14?"o":f<42?"wavy":"side",blush:f>39&&f<56?2:0,hy:q?-(f%3===0):0}},fx:(d,f)=>{for(let[a2,b]of[[8,20],[28,38]]){let k=f-a2;if(k<0||f>=b+3)continue;
let big=Math.min(1,k/3)*Math.min(1,(b+3-f)/3);for(let[x,s]of[[4,-1],[48,1]])for(let j=0;j<2;j++){let u=x+s*(j*4+(f%4<2?0:1));for(let y=0;y<5+j*2;y++)big>.5&&put2(d,u+(y%4<2?0:1),38-
j+y,j?"#8a8494":L1)}}let q=Math.max(...[[8,20],[28,38]].map(([a2,b])=>Math.min(1,ramp(f,a2,a2+3),ramp(b+4-f,0,4))));for(let[x,z]of[[-3,0],[1,3],[53,2],[58,5]])part(d,t=>rect(t,x,46-
Math.abs(Math.sin((f+z)*.8))*5*q,2+z%2,2,ROCK[3]))}}),add("crave","Peckish","Dreams of a snack",{len:72,pose:f=>({lx:1.4,ly:-1,tx:1,tilt:.6*wave(f,2),tipx:wave(f,2),ax:34,ay:41+(f%
24<12?0:1),br:wave(f,2)>.2?1:0,eye:f%24>8&&f%24<19?"happy":"open",mouth:f%24>6&&f%24<20?"open":"smile",glow:.75}),fx:(d,f)=>{drool(d,27,38,(f%24-8)/14);let n=Math.floor(f/24),k=f%24;
bubble(d,46,2,13,11,(x,y,d2)=>grow(d2,Math.min(1,ramp(k,0,5),ramp(24-k,0,4)),x+6,y+8,d3=>TREATS[n](d3,x+4,y+3-(k%12<6?0:1))))}}),add("lowfire","Peckish","Runs low on lava",{once:1,
len:72,pose:f=>{let k=ease2(ramp(f,2,22))*(1-ease2(ramp(f,60,71))),puffed=bump(f,26,32,36,46);return{glow:lerp2(1,0,k),gem:lerp2(1,.15,k),by:2*k,br:2*k-2*puffed*k,hy:k,tilt:-.6*k,tipy:2*
k,tipx:k,ly:k>.5?1:0,ax:lerp2(REST2.ax,42,k),ay:lerp2(REST2.ay,42,k),eye:k>.55?"half":"open",mouth:f>33&&f<44?"o":k>.4?"sad":"flat"}},fx:(d,f)=>{for(let[a2,x]of[[34,0],[38,2],[42,-1]]){
let q=f-a2;if(q>=0&&q<16){let r2=q<10?2:1;rect(d,30+x+q*1.7,37+x*.5-q*.35,r2,r2,q<8?"#a9a4b2":"#7d7888")}}}}),add("plate","Peckish","Finds an empty plate",{once:1,item:"plate",at:[
47,37],len:60,pose:f=>{let t=ease2(ramp(f,14,20))*(1-ease2(ramp(f,36,42)));return{ax:47+(f>20&&f<32?f%4<2?1:-1:0)*.8,ay:39-3*t,tx:2,lx:1.5,ly:f>34?1:.4,br:f>44?1:0,eye:f<8?"happy":
f<14?"wide":f>46?"half":"open",mouth:f<8?"grin":f<14?"o":f>40?"sad":"flat",glow:.8}},fx:(d,f,P)=>{let t=ease2(ramp(f,14,20))*(1-ease2(ramp(f,36,42))),x=P.ax,y=P.ay-2;part(d,l=>line2(
l,[[x-6,y-4*t],[x+6,y+5*t]],"#a9bccf"));let k=f-26;if(k>=0){let q=Math.min(46,y+4+k*k*.12);f<52&&put2(d,54,q,"#d9a066"),f<50&&put2(d,55+Math.min(2,k*.2),q===46?47-2*arc(ramp(k,11,17)):
q,"#8a4a2c")}}}),add("tempted","Peckish","Eyes his own crystal",{once:1,len:84,pose:f=>{let near3=ease2(ramp(f,14,32))*(1-ease2(ramp(f,50,56))),no=f>51&&f<66,w=f>66;return{...staff(
near3,0,5*near3),tx:-2*near3+(no?f%6<3?2:-2:0),tilt:-.8*near3,lx:f>5&&f<50?-1.6:w?1.6:0,ly:f>5&&f<50||w?-1:0,gem:1+(f>36&&f<52?.9*(f%4<2):.5*near3),glow:.8,eye:f>45&&f<52?"wide":no?
"shut":"open",mouth:f>18&&f<46?"open":f>45&&f<52?"o":no?"flat":w?"dot":"smile",blush:f>52?2:0}},fx:(d,f,P)=>{if(f<46&&drool(d,27+P.tx,38,(f-20)/22),f>66)for(let[a2,y]of[[67,0],[74,
-3]]){let q=f-a2;q>=0&&q<10&&art(d,31+q*1.4,28+y-q*.8,[".##",".#.","##."],{"#":L2})}}}),add("stuffed","Peckish","Is full and happy",{once:1,len:64,pose:f=>{let p=f%12<6?0:1,on=bump(
f,2,8,54,62),b=f>33&&f<42;return{ax:lerp2(REST2.ax,31+p*2,on),ay:lerp2(REST2.ay,41-p,on),br:b?-2:-on,tx:b?1:0,eye:b?"wide":f>5?"happy":"open",mouth:b?"yawn":f>41&&f<48?"o":"grin",blush:f>
41?2:0,glow:1+.8*on,gem:1+.5*on,hy:b?-3*arc((f-33)/9):0}},fx:(d,f)=>{let k=f-35;if(k>=0&&k<22){let r2=2+k*.35,x=32+k*1.9,y=36-k*.8;for(let i=0;i<26;i++){if(k>14&&i%3<(k-14)/3)continue;
let a2=TAU2*i/26;put2(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*r2,k<6?L2:k<12?"#d9d4dc":"#a9a4b2")}}}}),add("roll","Being a rock","Rolls along",{curl:1,speed:TAU2*12.5/24,pose:(f,o)=>{let s=o.
dir||1;return{ball:[TAU2*f/24*s],dy:f%6<2?-1:0,hy:-3-(f%12<6?1:0),tilt:-.8*s,tipx:-3*s,tipy:wave(f,4),...staff(s<0?-7:-5,-4+wave(f,2)),gem:1.5}},bg:(d,f,P,o)=>{let s=o.dir||1;for(let i=0;i<
5;i++){let k=(f+i*3)%15;put2(d,26-s*(12+k*2),46-arc(k/15)*5,i%2?"#8a8494":L1)}}}),add("slam","Being a rock","Shakes the ground",{once:1,len:60,pose:f=>{let up=ease2(ramp(f,8,16)),fall=ramp(
f,20,23)**2,hit=f>=23;return{by:f<8?2*ease2(ramp(f,1,6)):hit&&f<28?3:0,br:f<8?2*ease2(ramp(f,1,6)):f<23?-1:f<28?3:f<31?1:0,dy:hit?0:-15*up*(1-fall),air:f>9&&!hit?1:0,hy:f>20&&f<25?
-7:f<30&&hit?2:0,l1x:hit&&f<30?-2:0,l2x:hit&&f<30?2:0,ax:46,ay:f>8&&!hit?24:40,...staff(-2,f>8&&!hit?-4:0),eye:f>6&&f<30?"cross":f>34?"happy":"open",mouth:f>34?"grin":"flat",glow:hit?
2-ramp(f,30,50):1.3,gem:hit?1.8-.8*ramp(f,30,50):1}},bg:(d,f)=>ground(d,t=>[[-3,9],[-10,14],[-15,7],[55,9],[61,15],[67,8]].forEach(([x,h],i)=>{let s=23+i%3*2,k=snap(ramp(f,s,s+4))*
(1-ease2(ramp(f,44,54)));k>.05&&hexRock(t,x,47,2,f<s+10?L1:ROCK[4],Math.round(h*k),1)})),fx:(d,f)=>{dust(d,f-23,26),embers(d,f,26,46,8,20,22,14,23,26)}}),add("sneeze","Being a rock",
"Sneezes sparks",{once:1,len:50,pose:f=>{let w=f<20?ease2(ramp(f,3,18)):0,out=f>=20&&f<26;return{br:out?3:-2*w-(f>9&&f<13?-1:0),by:out?1:0,tilt:1.4*w-(out?1.6:0),hy:-2*w-(f>19&&f<34?
11*arc(ramp(f,19,34)):0),tx:out?2:0,eye:f>4&&f<27?"shut":f<32?"wide":"open",mouth:out?"open":f<20&&f>5?"o":f<36?"dot":"smile",ax:lerp2(43,37,bump(f,5,12,26,32)),ay:39,glow:1+w-(out?
1:0),blush:f>28?2:0}},fx:(d,f)=>{let k=f-20;if(k>=0&&k<14)for(let i=0;i<16;i++){let a2=-.5+hash(i)*1.1,z=k*(1.6+hash(i+40)*1.6),y=38+Math.sin(a2)*z+k*k*.06;y<47&&put2(d,29+Math.cos(
a2)*z,y,k>9?L0:EMBER[i%4])}}}),add("crystals","Being a rock","Shows the crystals inside",{once:1,len:60,pose:f=>{let k=bump(f,5,12,44,52);return{hy:-15*k,hx:3*k,tilt:-1.6*k,ax:lerp2(
43,45,k),ay:lerp2(39,20,k),crown:snap(ramp(f,9,18))*(1-ramp(f,42,46)),eye:f>16&&f<44?"happy":"open",ly:f<16?-1:0,mouth:k>.5?"grin":"smile",gem:1+.6*k}},under:(d,f)=>{f>5&&f<52&&bowl(
d,"#54307e")},fx:(d,f)=>{f>16&&f<44&&[[17,18,0],[31,11,7],[24,9,14]].forEach(([x,y,o])=>{let k=(f+o)%20;k<8&&star(d,x+1,y,k>1&&k<6?2:1,"#ead9ff")})}}),add("cairn","Being a rock","S\
tacks stones",{once:1,len:100,pose:f=>{let lift=[6,20,34].some(s=>f>=s&&f<s+8),oops=f>62;return{tx:2,lx:1.5,ly:f<62?.4:f<76?1:0,...staff(lift?1:0,lift?-4:0),gem:lift?1.8:1,br:[14,28,
42].some(s=>f>=s&&f<s+3)?1:0,ax:f>52&&f<62?45:oops&&f<88?46:42,ay:f>52&&f<62?33:oops&&f<88?30:38,eye:f>44&&f<54?"happy":f>60&&f<76?"wide":f>80?"happy":"open",mouth:lift?"flat":f>60&&
f<78?"o":"smile"}},bg:(d,f)=>ground(d,t=>{let z=[[2,4],[4,5],[6,6]],n=[6,20,34].map(s=>snap(ramp(f,s,s+8))),y=47;for(let i=2;i>=0;i--){let[w,h]=z[i],own2=y+(1-n[i])*(h+2);y-=h*n[i];
let k=Math.max(0,f-60-(2-i)*-1),x=56,fall=i<2&&f>60,u=fall?x+(i?1.2:-1.3)*Math.min(k,6):x,v=fall?Math.min(47,own2+k*k*.35):own2,sink=ease2(ramp(f,82,94))*9;n[i]>.02&&part(t,l=>{rect(
l,u-w,v-h+1+sink,w*2+1,h-1,ROCK[2]),rect(l,u-w+1,v-h+sink,w*2-1,1,ROCK[4]),rect(l,u-w+1,v+sink,w*2-1,1,ROCK[1]),put2(l,u,v-2+sink,L1),put2(l,u+1,v-1+sink,L1)})}}),fx:(d,f)=>{f>67&&
f<74&&dust(d,f-67,56)}}),add("solo","Being a rock","Plays a rock solo",{pose:f=>{let b=f%8,s=Math.floor(f/8)%2;return{front:1,hold:0,s0x:0,s0y:32,s1x:37,s1y:43,bx:7+3*Math.round(wave(
f,4)),bz:35,ax:30,ay:b<4?38:44,br:b<3?1:0,tilt:flip(f,8,4),hy:b<3?-1:-3,l2y:b<4?-2:0,eye:f<32?"happy":"cross",mouth:f<24?"smile":"open",glow:b<3?1.9:1.2,gem:b<3?1.8:1.1}},fx:(d,f,P)=>{
let[x,y]=gemAt(P);for(let i=0;i<3;i++){let k=(f+i*8)%24;k<20&&art(d,42+i*5+wave(k,4),24-k*1.2,i%2?[".##",".#.","##.","##."]:["####","#..#","#..#","#.##"],{"#":k>15?L0:[L1,L2,"#5fd0\
c0"][i]})}f%8<3&&line2(d,[[x-2,y-5],[x,y-9],[x-3,y-10],[x,y-15]],GEM[2])}}),add("quantize","Loading a model","Quantizes itself",{once:1,len:72,pose:f=>({eye:f>6&&f<12?"shut":f>60?"\
happy":"wide",mouth:f>60?"grin":f>10?"o":"flat",ly:0,br:[10,26,44,56].some(s=>f>=s&&f<s+3)?2:0,ax:44,ay:f>60?28:38,gem:1.4}),post:(d,f)=>{let n=f<11?1:f<27?2:f<45?3:f<57?2:1,t=n<2?
d:layer();if(n>1)for(let y=0;y<80;y++)for(let x=0;x<100;x++){let far=x>51,e2=far?102-x:x,w=Math.min(99,Math.floor((e2-1)/n)*n+1+(n>>1)),u=Math.min(99,far?102-w:w),v=Math.min(79,Math.
floor((y-1)/n)*n+1+(n>>1));t[y*100+x]=d[Math.max(0,v)*100+Math.max(0,u)]}if(f>7&&f<66){let g={1:["###..###","#.#..#.#","#.#..###","###..#.#","..#..###"],2:["###..#.#","#.#..#.#","#\
.#..###","###....#","..#....#"],3:["###..###","#.#....#","#.#..###","###..#..","..#..###"]}[n];bubble(t,47,4,14,9,(x,y,d2)=>art(d2,x+3,y+2,g,{"#":L0}),bump(f,7,12,58,66))}return t}}),
add("overload","Something failed","Runs out of memory",{once:1,len:80,pose:f=>{let n=[10,20,30].filter(s=>f>=s).length,hit=[10,20,30].some(s=>f>=s&&f<s+3),gone=f>47;return{by:gone?
0:n,br:gone?f<52?-1:0:n*.6+(hit?2:0),dx:f>34&&f<47?f%4<2?1:-1:0,l1x:gone?0:-n*.7,l2x:gone?0:n*.7,ly:gone?0:-1,eye:gone?f>72?"open":"dizzy":n>2?"shut":n?"wide":"open",mouth:gone?f>72?
"smile":"wavy":n>1?"wavy":"o",ax:46,ay:gone?40:34-n*3,glow:gone?.4+.6*ramp(f,60,78):1+n*.3,tilt:f>34&&f<47?.6*wave(f,6):0}},fx:(d,f,P)=>{[[0,L1],[1,PAPER],[2,L2]].forEach(([i,c])=>{
let s=[10,20,30][i],top=3+P.br+P.by+P.hy-i*7,x=28+P.dx,y;if(!(f<s-9)){if(f<s-6){star(d,x,-22,f-s+9,GEM[2]);return}if(f<s)y=lerp2(-19,top,((f-s+6)/6)**2);else if(f<47)y=top,x+=f>34?
Math.round(wave(f,6)*i):0;else{let k=f-47,v=[-2,1.9,-1.1][i];if(x+=v*k,y=top-k*.8+k*k*.22,y>60)return}ground(d,g=>part(g,t=>{rect(t,x-5,y-6,11,6,c),rect(t,x-5,y-6,11,1,mix3(c,WHITE,
.5));for(let j of[-3,0,3])rect(t,x+j,y-3,2,1,INK3)}))}}),smoke(d,f,26,0,2,55,60)}});let near2=f=>f<30?1-ease2(ramp(f,23,29)):ease2(ramp(f,41,48));add("knock","Needs you","Knocks on\
 the screen",{pose:f=>{let k=f<24?f%12:99,on=k<5;return{ax:43+3*near2(f),ay:39-4*near2(f),br:on?1:0,ly:0,eye:f>30&&f<40?"half":"open",mouth:f<26?"o":"smile",tilt:f>28?1:0,tx:f<28?-1:
0}},fx:(d,f)=>{let k=f%12,g=near2(f),z=(f>23?5:k<5?6.5:k<7||k>10?5:3.6)*(.45+.55*g);if(g>.1&&part(d,t=>{if(ell(t,lerp2(44,48,g),lerp2(38,34,g),z,z,ROCK[2]),ell(t,lerp2(43,47,g),lerp2(
37,33,g),z-1.6,z-1.6,ROCK[3]),z>4)for(let i of[-3,0,3])line2(t,[[48+i,32],[48+i,35]],ROCK[1])}),f<24&&k>0&&k<6)for(let i=0;i<8;i++){let a2=i*TAU2/8+.4;line2(d,[[48+Math.cos(a2)*(8+
k),34+Math.sin(a2)*(8+k)],[48+Math.cos(a2)*(10+k),34+Math.sin(a2)*(10+k)]],L2)}}}),add("twirl","Small moments","Spins the staff",{once:1,len:44,pose:f=>{let k=ease2(ramp(f,8,32)),a2=TAU2*
2*k,out=bump(f,2,8,33,40),cx2=lerp2(7,1,out),cy2=lerp2(31,22,out);return{front:2,s0x:cx2+Math.sin(a2)*(14-out)-(1-out),s0y:cy2-Math.cos(a2)*(14-out),s1x:cx2-Math.sin(a2)*(14-out)+(1-
out),s1y:cy2+Math.cos(a2)*(14-out),grip:.5+.14*(1-out),lx:f>6&&f<34?-1.4:0,eye:f>33?"happy":"open",mouth:f>33?"grin":"smile",br:f>33&&f<37?2:0,ay:f>33?30:39,ax:45,gem:1.7}},fx:(d,f,P)=>{
if(f>9&&f<34){let[x,y]=gemAt(P);for(let j=1;j<5;j++){let q=A.twirl.pose(f-j*.7),[u,v]=[q.s0x+(q.s0x-q.s1x)*.18,q.s0y+(q.s0y-q.s1y)*.18];u<9&&put2(d,u,v,[L2,L2,L1,L0][j-1])}x<9&&star(
d,x,y,1)}f>33&&f<40&&flare(d,P,f-33)}}),add("melt","Surprises","Melts, then sets again",{once:1,len:108,pose:f=>{let k=f<62?ease2(ramp(f,12,48)):1-ease2(ramp(f,62,88)),on=f>12&&f<88,
top=lerp2(24,36.4,k);return{melt:on?Math.max(.01,Math.min(1,k)):0,rise:f>62,heat:f<60?.9*ramp(f,1,13):.9*(1-ramp(f,84,104)),hy:on?top-24+(k>.95?.8*wave(f,3):0):f>87&&f<94?-3*arc((f-
88)/6):0,tilt:on?1.3*Math.sin(f*.3)*arc(Math.min(1,Math.max(0,k))*.5+.15):0,glow:1.6-.6*ramp(f,92,106),eye:f<14?"wide":f>88&&f<94?"shut":f>96?"happy":"open",mouth:f<26?"o":f>90?"gr\
in":"flat",br:f>87&&f<91?-2:f>90&&f<94?1:0,gem:1.4,ax:43,ay:39}},fx:(d,f)=>{if(f<16&&f>3)for(let i=0;i<2;i++){let k=(f+i*5)%9;put2(d,[13,40][i],27+k,"#8fd4ee"),put2(d,[13,40][i],28+
k,"#dff5ff")}if(f>40&&f<70){embers(d,f,26,42,5,14,18);let k=f%14;if(k<9){let x=f%28<14?11:41;k<7?part(d,t=>ell(t,x,45,k/3,k/3,L2)):star(d,x,43,1)}}for(let x of[14,38])smoke(d,f+x,x,
26,2,86+x,92+x)}}),add("dragon","Surprises","Something lives in the hat",{once:1,len:92,pose:f=>{let k=bump(f,14,22,70,78);return{hy:f<14?f%4<2&&f>3?-2:0:-17*k,tilt:1.2*k,ly:-1,eye:f>
14&&f<26?"wide":f>56?"happy":"open",mouth:f<50?"o":"grin",ax:45,ay:f>50&&f<68?28:38,br:f>77&&f<80?2:0}},under:(d,f)=>{let k=snap(ramp(f,16,24))*(1-ease2(ramp(f,66,74)));if(f>13&&f<
79&&bowl(d,k>.05?L0:"#5a180c"),k<.05)return;let y=26-13*k,s=f<36?-1:1,x=26+(f>30&&f<42?0:s),G=["#2f7f62","#49b184","#8fe0b0"];hollow(d,t=>{part(t,l=>{rect(l,x-3,y+5,7,14,G[1]),rect(
l,x-1,y+6,4,12,"#f0e2b0"),ell(l,x,y+2,5,4,G[1]),rect(l,x+(s>0?2:-7),y+2,6,4,G[1]),line2(l,[[x-3,y-2],[x-4,y-5]],"#f0e2b0"),line2(l,[[x+3,y-2],[x+4,y-5]],"#f0e2b0"),rect(l,x-3,y-1,5,
1,G[2])}),rect(t,x+s,y+1,2,2,INK3),put2(t,x+s,y+1,WHITE),put2(t,x+s*7,y+3,G[0])})},fx:(d,f)=>{if(f>46&&f<62){let k=f-46;for(let i=0;i<18;i++){let z=(k*2.2+i*1.7)%22;z>k*3||(put2(d,
35+z,17+(hash(i)-.5)*z*.7-z*.12,z>15?L0:EMBER[i%3]),put2(d,36+z,17+(hash(i+7)-.5)*z*.6-z*.12,z>13?L1:GEM[2]))}}smoke(d,f,48,14,1,62,65)}}),add("scarves","Surprises","The endless sc\
arf trick",{once:1,len:96,pose:f=>{let tug=f>10&&f<62?(f-10)%13/13:0,out=f>10&&f<62,back2=f>72&&f<84;return{hy:out||f<80&&f>9?-4-(out&&tug<.3?2:0):0,tilt:f>9&&f<80?-.8:0,ax:out?lerp2(
43,53,ease2(tug)):f<72&&f>60?52:back2?46:43,ay:out?lerp2(26,38,ease2(tug)):f<72&&f>60||back2?30:39,lx:f>8&&f<84?1.5:0,ly:f<62?0:1,eye:f>62&&f<72?"happy":back2?"wide":f>86?"happy":"\
open",mouth:f>50&&f<72?"grin":back2?"o":"smile",br:f>83&&f<87?2:0}},fx:(d,f)=>{let n=f<12?0:f<62?Math.floor((f-10)/3):f<72?17:Math.max(0,17-(f-72)*1.7),C=[CANDY,L2,"#3f9b57","#6cc4\
ec","#9a6be0"];for(let i=0;i<n;i++){let k=i/6,at=i2=>{let k2=i2/6;if(k2<1)return[40+13*k2,25+9*k2+5*arc(k2)];let m=i2-6;if(m<3)return[53+m*.7,35+m*3.3];let q=m-3,row2=q/4|0,c2=q%4;
return[row2%2?63-c2*4:51+c2*4,44-row2*3]},a2=at(i),b=at(i+1),c=C[(i+(f<62?60-n:0))%5];part(d,t=>{for(let[u,v]of[[0,0],[1,0],[0,1],[1,1],[2,1]])line2(t,[[a2[0]+u,a2[1]+v],[b[0]+u,b[1]+
v]],v?mix3(c,INK3,.18):c)})}}}),add("cake","Surprises","Has cake",{once:1,item:"cake",back:"plate",at:[48,38],len:90,pose:f=>{let blow=f>12&&f<24,bite=[38,50,62].some(s=>f>=s&&f<s+
5);return{ax:48-(bite?6:0),ay:39,tx:2,lx:1.4,ly:.4,br:f<13?-2*ramp(f,4,12):blow||f>36&&f<74&&f%4<2?1:0,eye:f>6&&f<13?"shut":f>26&&f<36||f>40?"happy":"open",mouth:blow?"o":bite?"ope\
n":f>26&&f<36?"grin":f>40&&f<72?f%4<2?"flat":"dot":"smile",blush:f>26?2:0}},fx:(d,f,P)=>{let n=[40,52,64].filter(s=>f>=s).length+(f>64?1:0),x=P.ax+3,y=P.ay-2;if(ITEMS.cake(d,x,y,f,
n,f<18),f>13&&f<19)for(let i=0;i<3;i++)put2(d,36+(f-13)*2+i*2,32-i,"#a9bccf");smoke(d,f,x,y-12,1,19,22),f>25&&confetti(d,f,16,4,26,L1),f>29&&confetti(d,f,42,-4,30,"#5fd0c0")}}),add(
"bubble","Surprises","Blows a lava bubble",{once:1,len:74,pose:f=>{let p=f>47&&f<60;return{eye:f<40?"half":f<48?"wide":p?"shut":f>62?"happy":"open",mouth:f<8&&f%4<2?"flat":"dot",br:f<
48?-1.5*ramp(f,10,46):f<51?3:0,hy:f>47&&f<58?-8*arc((f-47)/11):0,lx:0,ly:f<48?.6:0,ax:f>60&&f<70?36:43,ay:f>60&&f<70?37:39}},fx:(d,f)=>{if(f>9&&f<48){let z=1.5+9*ease2(ramp(f,9,44))+
.5*wave(f,6),y=36+z*.2;part(d,t=>{ell(t,27,y,z,z,L1),ell(t,27-z*.1,y-z*.1,z*.8,z*.8,"#ff8f45"),z>4&&rect(t,27-z*.5,y-z*.55,2,2,GEM[3])})}if(f>47&&f<58){let k=f-47;for(let i=0;i<12;i++){
let a2=i*TAU2/12;rect(d,27+Math.cos(a2)*(8+k*2),Math.min(46,40+Math.sin(a2)*(7+k)+k*k*.1),2,1,i%2?L1:L2)}}if(f>47&&f<66)for(let[x,y,w]of[[19,36,5],[30,34,6],[24,39,7],[34,38,3]])rect(
d,x,y+Math.max(0,f-56)*.5,w*(1-ramp(f,58,66)),2,L1)}}),add("pushups","Being a rock","Does press-ups",{pose:f=>{let k=.5-.5*Math.cos(TAU2*f/16),last=f>32;return{hold:0,by:3-2*k,dy:-4*
k,ax:46,ay:46+4*k,bx:6,bz:46+4*k,l1x:-3,l2x:3,l1y:4*k,l2y:4*k,...staff(-9,4*k),eye:last?"cross":k>.5?"open":"shut",mouth:k>.6?"grin":"flat",heat:.15+f/48*.3,glow:1+k*.8,air:0}},fx:(d,f)=>{
let n=Math.floor(f/16);bubble(d,48,2,9,9,(x,y,d2)=>art(d2,x+3,y+2,[[".#.","##.",".#.",".#.","###"],["###","..#","###","#..","###"],["###","..#",".##","..#","###"]][n],{"#":L0})),f%
16<8&&(put2(d,12,30-f%16,"#8fd4ee"),put2(d,41,29-f%16,"#8fd4ee"))}}),add("guess","Writing the answer","Guesses ahead",{once:1,len:84,pose:f=>{let a2=ease2(ramp(f,24,30)),b=ease2(ramp(
f,72,80));return{dx:18*(a2-b),lx:f<30?1.5:f<62?-1.5:-1,tx:f<30?2:f<62?-2:0,eye:f>30&&f<40||f>80?"happy":f>58&&f<68?"half":"open",mouth:f>18&&f<40?"grin":f>56&&f<70?"side":"smile",br:f>
29&&f<33?2:0,gem:1.6,glow:1.3,...staff(0,f%12<6?-1:0),ay:f>56&&f<68?32:39}},post:(d,f)=>{let ghost=(by,c,n)=>{let t=[...d];for(let y=0;y<80;y++)for(let x=0;x<100;x++){let u=x-by,i=y*
100+x;u<0||u>=100||t[i]||!d[y*100+u]||y>77||(d[y*100+u]===INK3?n>2&&(x+y)%2:(x+y)%2||x%n)||(t[i]=d[y*100+u]===INK3?c:mix3(c,INK3,.45))}return t};if(f>5&&f<26){let t=ghost(18,L2,f<9?
3:2);return f>14&&art(t,56,-4,["......#",".....##","#...##.","##.##..",".###...","..#...."],{"#":"#5fd07a"}),t}if(f>42&&f<62){let t=ghost(-22,f>52?CANDY:L2,f<46||f>56?3:2);return f>
50&&art(t,4,-4,["##..##",".####.","..##..",".####.","##..##"],{"#":CANDY}),t}return d}}),add("gauge","Writing the answer","Counts the tokens",{pose:f=>{let k=f<36?ramp(f,0,30):1-ramp(
f,38,47);return{...staff(-2,-2-(f%4<2?2*k:0),1),lx:1.5,ly:-.5,tx:1,heat:.5*k,glow:1+k,gem:1+k,br:f%6<3?1:0,dx:k>.9&&f%2?1:0,eye:k>.9?"wide":"open",mouth:k>.6?"grin":"smile",ax:45,ay:36}},
fx:(d,f)=>{let k=Math.min(1,(f<36?ramp(f,0,30):1-ramp(f,38,47))+(f>28&&f<38?f%2*.06:0));part(d,t=>{ell(t,62,16,10,10,PAPER),rect(t,52,20,21,8,"#c9ad7f")});for(let i=0;i<=12;i++){let a3=Math.
PI*(1+i/12);rect(d,62+Math.cos(a3)*8,17+Math.sin(a3)*8,1,1,i>9?CANDY:i>6?L1:"#5fae4a")}let a2=Math.PI*(1+k);line2(d,[[62,17],[62+Math.cos(a2)*6,17+Math.sin(a2)*6]],INK3),rect(d,61,
16,3,2,INK3);for(let i=0;i<5;i++)rect(d,54+i*4,22,3,4,i<k*5?L1:"#8d7358")}});let puff=(d,f,at,y=14,big=1)=>{let k=f-at;if(k<-3||k>9)return;let g=k<0?(k+4)/4:1+k*.05,z=k<2?1:1-(k-2)/
8;for(let[u,v,s]of[[-12,8,6],[-5,-2,7],[5,-5,7],[12,3,7],[15,11,5],[0,8,8],[-17,14,4]]){let q=s*z*g*big;q>.7&&(ell(d,26+u*(1+k*.04),y+v-k*.7,q,q,k>4?"#8a8494":"#cfc8d4"),ell(d,25+u*
(1+k*.04),y+v-1-k*.7,q*.6,q*.6,k>4?"#a59fae":"#ece7ef"))}if(k>=0)for(let i=0;i<6;i++){let a2=i*TAU2/6+.4;put2(d,26+Math.cos(a2)*(12+k*2),y+Math.sin(a2)*(10+k*1.6),i%2?L2:GEM[3])}},
worn=(f,a2,b,look)=>f>=a2&&f<b?look:{},EGG="Easter eggs",WORD={N:["#..#","##.#","#.##","#..#","#..#"],O:["###","#.#","#.#","#.#","###"],"!":["#","#","#",".","#"],H:["#.#","#.#","##\
#","#.#","#.#"],M:["#...#","##.##","#.#.#","#...#","#...#"]},word=(d,x,y,t,c=L0)=>{for(let k of t)art(d,x,y,WORD[k],{"#":c}),x+=WORD[k][0].length+1},beast=(d,f,x,y,roar)=>{let F=[L0,
L1,L2];for(let i=0;i<9;i++){let h=5+4*hash(i+(f>>1)*9),u=x-9+i*2.2;for(let j=0;j<h;j++)rect(d,u+(j>h*.6?(f>>1)%2:0),y-27-j+Math.abs(i-4),2,1,F[Math.min(2,j/h*3|0)])}part(d,t=>{poly(
t,[[x-9,y-24],[x-13,y-31],[x-11,y-36],[x-5,y-27]],"#6e5a52"),poly(t,[[x+7,y-24],[x+12,y-31],[x+10,y-36],[x+4,y-27]],"#6e5a52"),ell(t,x,y-9,12,11,"#2b1a1d"),ell(t,x-1,y-21,9,8,"#3a2\
226")});for(let s of[-5,2])rect(d,x+s,y-23,3,2,L2),put2(d,x+s+(s<0?2:0),y-22,WHITE);let m=roar?4:1;rect(d,x-4,y-18,7,m,L1),roar&&(rect(d,x-3,y-17,5,2,L2),put2(d,x-3,y-18,WHITE),put2(
d,x+1,y-18,WHITE)),line2(d,[[x-8,y-8],[x-4,y-5],[x-5,y-1]],L1),line2(d,[[x+3,y-11],[x+7,y-7],[x+5,y-3]],L1)};add("pass",EGG,"You shall not pass",{once:1,len:122,pose:f=>{let up=bump(
f,34,42,47,50),hit=f>48&&f<74;return{...worn(f,9,110,{hat:"grey",beard:1}),...staff(-3*up,-9*up),ax:lerp2(43,47,up),ay:lerp2(39,23,up),dy:-2*up,br:hit&&f<53?3:0,lx:f>14&&f<88?1.5:0,
eye:f>16&&f<30?"wide":f>30&&f<74?"cross":f>80&&f<90?"half":f>110?"happy":"open",mouth:f>34&&f<60?"yawn":f>110?"grin":"flat",gem:up>.2||hit?2:1,glow:hit?1.8:1}},bg:(d,f)=>{if(f<16||
f>78)return;let fall=Math.max(0,f-60);ground(d,t=>beast(t,f,60+(f>50&&f<60?f%2:0),48+40*(1-snap(ramp(f,16,30)))+fall*fall*.22,f>24&&f<60))},fx:(d,f)=>{if(puff(d,f,9),puff(d,f,110),
f>32&&f<60&&bubbleR(d,-22,-4,18,11,(x,y,d2)=>word(d2,x+4,y+3,"NO!"),bump(f,32,37,54,60)),f>48&&f<70){let k=f-49,h=44*snap(ramp(k,0,4))*(1-ease2(ramp(k,12,20)));for(let j=0;j<h;j++){
let x=48+3*Math.sin(j/44*Math.PI)|0;put2(d,x,47-j,WHITE),put2(d,x+1,47-j,GEM[3]),put2(d,x-1,47-j,L2),(j+f)%5===0&&put2(d,x+2+(j+f)%3,47-j,L2)}if(k<5)for(let i=0;i<10;i++){let a2=i*
TAU2/10;line2(d,[[5+Math.cos(a2)*(4+k*2),42+Math.sin(a2)*(3+k)],[5+Math.cos(a2)*(7+k*3),42+Math.sin(a2)*(5+k*2)]],GEM[2])}}if(f>50&&f<88){let w=22*ramp(f,50,56)*(1-ramp(f,80,88));for(let i=0;i<
w;i++)put2(d,50+i,48+(i%5<2?0:1),L1),i%3===0&&put2(d,50+i,47,L2)}embers(d,f,60,46,7,26,9,24,67,72)}});let glove=(d,x,y)=>part(d,t=>{ell(t,x,y,4.4,4,RED[2]),rect(t,x-2,y-3,3,1,RED[3]),
rect(t,x-3,y+3,6,2,"#f6f1ec")});add("champ",EGG,"Goes the distance",{once:1,len:136,pose:f=>{let in_=f>9&&f<126,jab=f>14&&f<46,k=jab?(f-14)%16:0,L=jab&&k<8?arc(k/8):0,Rr=jab&&k>=8?
arc((k-8)/8):0,s=[50,60,70].reduce((n,a2)=>n+ease2(ramp(f,a2,a2+6)),0)*(1-ease2(ramp(f,112,124))),hop2=[50,60,70].reduce((n,a2)=>n+5*arc(ramp(f,a2,a2+6)),0),top=bump(f,78,84,106,114),
b=f>82&&f<108?3*Math.abs(wave(f,4)):0;return{...worn(f,9,126,{hat:"none",rod:"none",band:1,gloves:1,hold:0}),dy:-4*s-hop2-b,dx:jab?Math.round(wave(f,6)):0,ax:lerp2(44+9*Rr,46,top),
ay:lerp2(35-3*Rr,14,top),bx:lerp2(8-9*L,5,top),bz:lerp2(35-3*L,14,top),l1y:hop2>1?-2:0,l2y:hop2>1?-1:0,tx:jab?k<8?-1:1:0,eye:jab?"cross":top>.5?"happy":"open",mouth:jab?"flat":top>
.5?"grin":"smile",heat:in_?.25:0,glow:1.4,air:1}},bg:(d,f)=>{let n=i=>snap(ramp(f,47+i*10,53+i*10))*(1-ease2(ramp(f,112,124)));ground(d,t=>{for(let i=0;i<3;i++){let h=4*n(i);if(h<.5)
continue;let y=48-(n(0)*4*(i>0)+n(1)*4*(i>1))-h;rect(t,0+i*4,y,53-i*8,24,INK3),rect(t,1+i*4,y,51-i*8,24,"#6f6a78"),rect(t,1+i*4,y,51-i*8,1,"#b5b0bd")}})},fx:(d,f,P)=>{if(puff(d,f,9),
puff(d,f,126),f>14&&f<46){let k=(f-14)%16;k>2&&k<6&&star(d,-7,32,2),k>10&&k<14&&star(d,60,32,2),f%8<4&&(put2(d,12,26-f%8,"#8fd4ee"),put2(d,41,25-f%8,"#8fd4ee"))}f>84&&(confetti(d,f,
4,-8,84,L1),confetti(d,f,52,-10,90,"#5fd0c0"),confetti(d,f,26,-14,97,"#c39bff"))}});let shades=(d,y)=>{rect(d,13,y,27,1,INK3);for(let x of[15,27])rect(d,x,y,10,5,INK3),rect(d,x+1,y+
5,8,1,INK3),rect(d,x+1,y+1,3,1,"#7d8fb0"),put2(d,x+1,y+2,"#7d8fb0")};add("moai",EGG,"Actually from an island",{once:1,len:112,pose:f=>({...worn(f,9,100,{moai:1,rod:"none",hold:2}),
hy:f>8&&f<100?-9+(f>9&&f<13?f%2:0):0,look:f>24&&f<38?f<31?-1:1:0,eye:f>102?"happy":"open",mouth:f>102?"grin":"smile"}),fx:(d,f)=>{if(puff(d,f,9,24,1.5),puff(d,f,100,24,1.5),f>44&&f<
98){let y=lerp2(-38,23,ramp(f,45,56)**2);shades(d,y),f>58&&f<66&&star(d,37,23,f<60||f>64?1:3)}if(f>12&&f<26&&dust(d,(f-12)/2,26),f>66&&f<96)for(let i=0;i<3;i++){let k=(f-66+i*10)%30;
art(d,[50,-4,56][i]+wave(k,2)*2,32-k,[".##",".#.","##.","##."],{"#":[L2,"#8fe3d6",L1][i]})}}});let blade=(d,x,y,held2)=>{part(d,t=>{held2?(rect(t,x-1,y-20,3,14,"#cfdbe8"),rect(t,x-
1,y-20,1,14,WHITE),put2(t,x,y-21,WHITE),rect(t,x-4,y-6,9,2,L2),rect(t,x-1,y-4,3,4,WOOD2[1])):(rect(t,x-1,y-9,3,10,"#cfdbe8"),rect(t,x-1,y-9,1,10,WHITE),rect(t,x-4,y-11,9,2,L2),rect(
t,x-1,y-15,3,4,WOOD2[1]),rect(t,x-1,y-17,3,2,L2),put2(t,x,y-17,L0))})};add("sword",EGG,"The sword in the stone",{once:1,len:150,pose:f=>{let tug=f>24&&f<44||f>66&&f<80,out=f>80&&f<
128;return{...worn(f,9,138,{hat:"none"}),br:tug?f%4<2?0:-1:f>80&&f<84?3:f>44&&f<48?1:0,ly:f>10&&f<128?-1:0,lx:f>10&&f<24?-1:f>24&&f<60?1:0,eye:tug?f%8<4?"shut":"wide":f>46&&f<58?"h\
alf":out&&f>90||f>138?"happy":"open",mouth:tug?"wavy":f>46&&f<58?"flat":out?"grin":"smile",gem:out?1.8:1,glow:out?1.5:1,ax:f>94&&f<124?46:43,ay:f>94&&f<124?27-(f%8<4?2:0):39}},fx:(d,f)=>{
let tug=f>24&&f<44||f>66&&f<80,w=tug&&f%4<2?1:0;if(f>80&&f<126){let g=bump(f,81,88,112,124);for(let j=0;j<9;j++){let a2=-Math.PI/2+(j-4)*.3;line2(d,[[33+Math.cos(a2)*13,6+Math.sin(
a2)*11],[33+Math.cos(a2)*(13+11*g),6+Math.sin(a2)*(11+9*g)]],j%2?L2:GEM[2])}}if(f>11&&f<81&&blade(d,26+w,25),f>8&&f<60){let j=ramp(f,15,23),off=Math.max(0,f-45),x=f<24?lerp2(56,33,
j):33+off*2.4,y=f<24?lerp2(47,24,j)-12*arc(j)+14*(1-ease2(ramp(f,9,15))):24-off*2.4+off*off*.52;ground(d,t=>kid(t,x,y,"slate",f,{face:-1,gear:"helm"}))}if(f>50&&f<138){let j=ramp(f,
57,65),up=snap(ramp(f,80,86)),bye=ramp(f,122,137),x=f<66?lerp2(60,33,j):lerp2(33,60,bye),y=f<66?lerp2(47,24,j)-12*arc(j)+14*(1-ease2(ramp(f,51,57))):lerp2(24,80,bye*bye)-10*arc(bye);
ground(d,t=>{f>80&&blade(t,x-4,y-3-4*up,1),kid(t,x,y,"spark",f,{face:f<80?-1:0,mood:f>80?"happy":0,gear:f>88?"crown":null})})}puff(d,f,9),puff(d,f,138),f>88&&(confetti(d,f,6,2,90,L2),
confetti(d,f,56,0,96,L1))}}),add("boulder",EGG,"The temple of the boulder",{curl:1,speed:4.4,pose:(f,o)=>({hat:"none",rod:"none",ball:[f*.34*(o.dir||1)],dy:-2*Math.abs(wave(f,6)),hold:2,
glow:1.4}),bg:(d,f,P,o)=>{let s=o.dir||1;for(let i=0;i<6;i++){let k=(f*2+i*5)%20;put2(d,26-s*(10+k),46-arc(k/20)*(3+i%3*2),i%2?"#8a8494":L1)}let x=26+s*(34+3*wave(f,2));kid(d,x,47,
"sandy",f*2,{job:"walk",hop:3*arc(f%6/6),face:f%24<8?-s:s,gear:"fedora"}),f%12<6&&(put2(d,x-s*6,34-f%12,"#8fd4ee"),put2(d,x-s*8,37-f%12,"#8fd4ee"))}});let broom=(d,x,f,k=1)=>{let s=f%
12<6?1:0,y=47+34*(1-k);ground(d,t=>{part(t,l=>{rect(l,x-1,y-30,2,20,WOOD2[2]),rect(l,x-1,y-30,1,20,WOOD2[1]),poly(l,[[x-3,y-12],[x+2,y-12],[x+4,y-4],[x+4,y-1-s],[x+1,y-1-s],[x,y-4],
[x-2,y-1-(1-s)],[x-5,y-1-(1-s)],[x-5,y-4]],"#d9a94e"),rect(l,x-3,y-12,6,1,RED[2]);for(let q of[-1,1])line2(l,[[x,y-20],[x+q*6,y-17]],WOOD2[1]),rect(l,x+q*7-2,y-15+(q>0?s:1-s),5,5,"\
#7b8fa6"),rect(l,x+q*7-2,y-15+(q>0?s:1-s),5,1,"#6cc4ec")}),k>.9&&f%6<3&&put2(t,x+(s?7:-7),y-18,"#b9ecfb")})};add("broom",EGG,"The apprentice and the brooms",{once:1,len:144,pose:f=>{
let c=f>16&&f<78,oh=f>78&&f<108,fix=bump(f,106,111,114,117);return{...worn(f,9,134,{hat:"blue"}),...staff(-1,(c?-3+3*wave(f,4):0)-8*fix),ax:47,ay:c?29+5*wave(f,4,.5):oh?28+(f%4<2?0:
2):39,tilt:c?wave(f,2):0,hx:c?wave(f,2):0,br:c&&f%12<6?1:f>114&&f<119?3:0,lx:oh?f%12<6?-1.5:1.5:c?1.4*wave(f,2):0,eye:c?f%48<26?"shut":"happy":oh?"wide":f>120?"half":"open",mouth:c?
"smile":oh?"o":f>118&&f<134?"wavy":"smile",gem:c||fix>.1?1.8:1}},bg:(d,f)=>{let gone=1-ease2(ramp(f,114,122));broom(d,62,f,snap(ramp(f,16,28))*gone),f>40&&broom(d,-13,f+6,snap(ramp(
f,40,50))*gone),f>58&&broom(d,50,f+3,snap(ramp(f,58,68))*gone),f>58&&broom(d,-3,f+9,snap(ramp(f,62,72))*gone)},fx:(d,f)=>{puff(d,f,9),puff(d,f,134);let h=9*ease2(ramp(f,66,100))*(1-
ease2(ramp(f,115,126)));if(h>.3)for(let x=-25;x<75;x++){if(Math.abs(x-25)>50*Math.min(1,h/3))continue;let y=48-h+Math.sin(x/5+f/3)*1.2;for(let j=Math.round(y);j<50;j++)(j===Math.round(
y)||(x+j)%2)&&put2(d,x,j,j===Math.round(y)?"#b9ecfb":"#2f7fb8")}if(f>18&&f<76)for(let i=0;i<5;i++){let k=(f+i*5)%24;star(d,6+i*11+wave(k,2)*3,0-arc(k/24)*10,k%6<3?1:0,i%2?"#8fd4ee":
L2)}f>114&&f<122&&star(d,8,44,5)}}),add("saber",EGG,"An elegant staff",{once:1,len:128,pose:f=>{let n=f>70&&f<100?-1.35*(1-Math.cos(TAU2*2*ramp(f,71,99)))/1:0,hit=[32,46,60].some(a3=>f>=
a3-2&&f<a3+5),i=f<42?0:f<56?1:2,a2=n+(hit?[-.75,-1,-.45][i]:-.12),out=bump(f,24,30,98,106),spin=ease2(ramp(f,66,73))*(1-ease2(ramp(f,97,103))),x=lerp2(6,1,out)+1.5*spin,y=34-9*spin-
(hit?[2,-1,5][i]:0)*out,z=f<118?27*ease2(ramp(f,16,22))*(1-ease2(ramp(f,110,115)))-11*spin:27;return{front:f>=9&&f<118?2:0,...worn(f,9,118,{hat:"hood",rod:"saber"}),...f>=9&&f<118?
{s0x:x+Math.sin(a2)*(z+3),s0y:y-Math.cos(a2)*(z+3),s1x:x-Math.sin(a2)*4,s1y:y+Math.cos(a2)*4,grip:.98}:{},power:z,lx:f>26&&f<70?-1.5:0,tx:f>26&&f<70?-1:0,eye:f>26&&f<70?hit?"cross":
"half":f>100?"happy":"open",mouth:f>98?"grin":"flat",br:hit?1:0,ax:f>24&&f<70?47:43,ay:f>24&&f<70?31:39}},fx:(d,f)=>{puff(d,f,9),puff(d,f,118),[[32,20,-14],[46,26,6],[60,14,-18]].forEach(
([a2,y,up])=>{let k=f-a2;if(k>=-7&&k<0)for(let j=0;j<6;j++)put2(d,-4+k*3.4-j,y,"#ff4b5a"),put2(d,-4+k*3.4-j,y+1,"#ff9aa2");if(k>=0&&k<3&&star(d,-4,y,4-k),k>=0&&k<8)for(let j=0;j<5;j++)
put2(d,-5-k*3-j,y+(k*3+j)*up/24,"#ff4b5a")}),f>11&&f<26&&bubble(d,14,-14,23,11,(x,y,d2)=>word(d2,x+4,y+3,"HMM"),bump(f,11,15,21,26))}});let STONES=["#c39bff","#6cc4ec","#ff5f6d","#\
ffb545","#5fd07a","#ffe08a"];add("snap",EGG,"All six stones",{once:1,len:140,pose:f=>{let up=bump(f,10,18,126,134);return{ax:lerp2(43,49,up),ay:lerp2(39,24,up)-(f>58&&f<62?2:0),gauntlet:bump(
f,9,15,126,133),lx:f>14&&f<58?1.5:0,ly:f>14&&f<58?-1:0,eye:f>54&&f<66?"shut":f>66&&f<100?"wide":f>118?"half":"open",mouth:f<58?"grin":f<118?"o":"side",gem:1.4}},fx:(d,f,P)=>{if(P.gauntlet<
.1)return;let x=P.ax,y=P.ay;if(grow(d,P.gauntlet,x,y,d2=>part(d2,t=>{ell(t,x,y,4.6,4.4,"#e0a02c"),rect(t,x-3,y+4,7,4,"#b8791c"),rect(t,x-3,y-3,4,1,"#ffe08a"),rect(t,x-4,y+4,9,1,"#f\
fe08a")})),f<127&&STONES.forEach((c,i)=>{let at=16+i*6,k=ramp(f,at,at+7),[u,v]=i<4?[x-3+i*2,y-2]:i<5?[x,y+1]:[x+3,y+1];if(k>0&&k<1){let p=lerp2(28+(i-3)*6,u,k),q=lerp2(2,v,k)-14*arc(
k);star(d,p,q,1,c)}else k>=1&&(put2(d,u,v,c),f-at<11&&star(d,u,v,2,c))}),f>58&&f<64)for(let i=0;i<12;i++){let a2=i*TAU2/12,z=(f-58)*4;line2(d,[[x+Math.cos(a2)*(5+z),y+Math.sin(a2)*
(4+z)],[x+Math.cos(a2)*(9+z),y+Math.sin(a2)*(8+z)]],STONES[i%6])}},post:(d,f)=>{let k=f<98?ramp(f,68,92):1-ramp(f,100,116);if(k<=0)return d;let t=layer();for(let y=0;y<80;y++)for(let x=0;x<
100;x++){let c=d[y*100+x];if(!c)continue;let i=y*100+x,u=k*1.5-hash(i)*.3-(1-x/100)*.8;if(u<=0){t[i]=c;continue}if(u>.4||c.length>7)continue;let p=Math.round(x+u*34+hash(i+3)*6),q=Math.
round(y-u*26-hash(i+9)*6);p<100&&q>=0&&hash(i+5)>u&&(t[q*100+p]=mix3(c,"#8d7b72",u*2))}return t}}),add("uphill",EGG,"One must imagine it happy",{once:1,len:150,pose:f=>{let k=ease2(
ramp(f,14,74)),go=f>14&&f<74,r2=f>98?1-ease2(ramp(f,116,134)):1,m=11*k*(1-ramp(f,98,103))*r2;return{...staff(-2,0,0),dx:m,tilt:go?.8:0,lx:1.5,ly:f>60&&f<90?-1:0,ax:f>8&&f<78||f>78&&
f<88?45:43,ay:f>8&&f<78?33-3*k:f>78&&f<88?26:39,...go?walkGo(f):{},br:f>97&&f<104?4:f>110&&f<122?2:0,heat:go?.4*k:0,glow:go?1.5:1,eye:go?f%20<10?"cross":"shut":f>76&&f<85?"happy":f>
84&&f<98?"wide":f>97&&f<110?"dizzy":f>110&&f<126?"half":f>136?"happy":"open",mouth:go?"wavy":f>76&&f<85?"grin":f>84&&f<104?"o":f>110&&f<128?"flat":"smile"}},bg:(d,f)=>ground(d,t=>{
let h=ease2(ramp(f,0,13))*(1-ease2(ramp(f,136,148)));part(t,l=>{poly(l,[[46,48+22*(1-h)],[63,32+34*(1-h)],[67,33+34*(1-h)],[73,48+22*(1-h)],[73,70],[46,70]],"#46303a"),line2(l,[[46,
48+22*(1-h)],[63,32+34*(1-h)],[67,33+34*(1-h)]],"#8a6a5e")})}),fx:(d,f)=>{let h=ease2(ramp(f,0,13))*(1-ease2(ramp(f,136,148))),k=f<86?ease2(ramp(f,14,74)):1-ramp(f,86,97)**2,x=52+11*
k+(f>97&&f<106?3*arc((f-97)/9):0),y=38-13*k+34*(1-h),a2=x/5;if(ground(d,t=>{part(t,l=>{ell(l,x,y,7,7,ROCK[2]),ell(l,x-1,y-1,5,5,ROCK[3])}),line2(t,[[x+Math.cos(a2)*5,y+Math.sin(a2)*
5],[x+Math.cos(a2+.5)*2,y+Math.sin(a2+.5)*2]],ROCK[1]),line2(t,[[x+Math.cos(a2+3)*6,y+Math.sin(a2+3)*6],[x+Math.cos(a2+3.6)*3,y+Math.sin(a2+3.6)*3]],ROCK[1])}),f>20&&f<74&&f%10<6&&
(put2(d,12,22-f%10,"#8fd4ee"),put2(d,46,20-f%10,"#8fd4ee")),f>97&&f<101&&star(d,46,34,4),f>99&&f<112)for(let i=0;i<3;i++)star(d,26+14*Math.cos(f/3+i*2.1),-2+3*Math.sin(f/3+i*2.1),1)}});
function walkGo(f){return{l1x:2*wave(f,4),l2x:-2*wave(f,4),l1y:Math.min(0,-2*wave(f,4,.25)),l2y:Math.min(0,2*wave(f,4,.25))}}add("moonride",EGG,"Phones home",{speed:3,pose:(f,o)=>({
...A.fly.pose(f,o)}),fx:(d,f,P,o)=>{let s=o.dir||1,x=26+P.dx+s*22,y=43+P.dy;kid(d,x,y,"moss",f,{face:s,gear:"blanket"}),A.fly.fx?.(d,f,P,o)}});let CREWED="With the others",CLAY=["#\
7c3512","#ad541d","#dc7a2e","#f09a4a","#ffc27c"],drops=(d,f,x,y,s=1)=>{for(let o of[0,8]){let k=(f+o)%16;k<10&&(put2(d,x+s*k*.7,y-3+k*k*.12-k*.5,"#8fd4ee"),put2(d,x+s*k*.7,y-4+k*k*
.12-k*.5,"#d6f2fb"))}};add("scared",CREWED,"Sees what is coming",{pose:(f,o)=>{let s=o.dir||1,t=f%4<2?1:0;return{dx:t,by:1,br:t,hy:-3+t,tipy:-3,tilt:-s,lx:1.5*s,tx:2*s,eye:"wide",mouth:f%
24<14?"wavy":"o",ax:40,ay:34+t,...staff(0,-1,wave(f,12)*.8),glow:.6+.3*t,gem:.7}},fx:(d,f,P,o)=>drops(d,f,26-(o.dir||1)*17,20,-(o.dir||1))}),add("flee",CREWED,"Runs for his life",{
speed:3,pose:(f,o)=>{let s=o.dir||1,back2=bump(f,20,24,36,40);return{...gait(f,s,3,8,5),ax:47+wave(f,6),ay:24+3*wave(f,6,.2),hy:-4+2*wave(f,6),tipx:-5*s,tipy:-2,tx:lerp2(4*s,-3*s,back2),
lx:lerp2(1.5*s,-1.5*s,back2),eye:"wide",mouth:"open",glow:1.5}},bg:(d,f,P,o)=>{let s=o.dir||1;for(let j of[0,4,8]){let k=(f+j)%12,z=2.6-k*.2;z>.5&&ell(d,26-s*(12+k*2.4),46-k*.5,z,z*
.8,k<6?"#8a8494":"#6b6675")}},fx:(d,f,P,o)=>drops(d,f,26-(o.dir||1)*17,19,-(o.dir||1))}),add("ko",CREWED,"Gets bowled over",{len:60,once:1,hold:1,pose:f=>{let t=ramp(f,2,15),up=f>1&&
f<15,k=ease2(ramp(f,12,16)),b=arc(ramp(f,17,22)),h=ramp(f,3,24),out=ease2(ramp(f,20,40));return{bare:f<22,dy:up?-11*arc(t):-2*b,dx:up?f%2?2:-1:0,sit:k>.5?1:0,by:2*k+(f>15&&f<18?2:0),
br:f>14&&f<18?3:out>.5?1:0,hy:f<24?-15*arc(h)+6*ease2(ramp(f,14,24)):6+1.5*arc(ramp(f,24,28)),tilt:f<24?2.4*Math.sin(h*TAU2):1.4*out,tipy:f<24?-4:3,ax:lerp2(47,40,k),ay:lerp2(24,43,
k),l1x:up?-2:0,l2x:up?2:0,...staff(-2*k,up?-4*arc(t):0,-3*out),eye:f<24?"dizzy":"shut",mouth:f<24?"open":"wavy",glow:1-.95*out,gem:1-.85*out,cold:out,air:up?1:0}},fx:(d,f,P)=>{if(f<
3&&star(d,12,30,4),dust(d,f-15,26),dust(d,f-16,26,45),f>24)for(let i=0;i<4;i++){let a2=TAU2*(f/24+i/4);star(d,27+18*Math.cos(a2),6+3.4*Math.sin(a2),Math.sin(a2)>0?1:0,L2)}if(f>32){
let[x,y]=gemAt(P);smoke(d,f,x,y-3,2,32)}}}),add("slip",CREWED,"Slips on the ice",{len:74,once:1,pose:f=>{let run=f<15,w=f*1.9,up=f>=15&&f<27,t=ramp(f,15,27),sat=ease2(ramp(f,23,28))*
(1-ease2(ramp(f,52,60))),hit=f>26&&f<31,s=f>58&&f<66?f%4<2?1:-1:0;return{dy:up?-9*arc(t):0,dx:run?Math.round(1.5*Math.sin(w/2)):s,sit:sat>.5?1:0,by:2*sat+(hit?2:0),br:hit?3:f>51&&f<
57?-1.5:sat>.5?1:0,tilt:run?1.6*Math.sin(w/2):up?-2+3*t:1.2*sat+s,tipx:2*s,tipy:up?-4:2*sat,hy:up?-12*arc(ramp(f,17,30)):f<31&&f>26?-12*arc(ramp(f,17,31)):4*sat,bare:f>16&&f<30,ax:run?
46+Math.sin(w):lerp2(47,41,sat),ay:run?27+3*Math.sin(w):lerp2(25,42,sat),l1x:run?5*Math.sin(w):up?-4:0,l2x:run?-5*Math.sin(w):up?4:0,l1y:run?-2*Math.max(0,Math.cos(w)):up?-4:0,l2y:run?
-2*Math.max(0,-Math.cos(w)):up?-3:0,...staff(run?-2*Math.sin(w):-2*sat,up?-5*arc(t):0,run?3*Math.sin(w/2):-3*sat),eye:f<27?"wide":f<46?"dizzy":s?"shut":f>65?"half":"open",mouth:f<27?
"open":f<48?"wavy":"flat",air:up?1:0}},fx:(d,f)=>{if(dust(d,f-27,26),dust(d,f-28,26,45),f>29&&f<48)for(let i=0;i<3;i++){let a2=TAU2*(f/24+i/3);star(d,27+17*Math.cos(a2),7+3.4*Math.
sin(a2),Math.sin(a2)>0?1:0,L2)}}}),add("getup",CREWED,"Gets back up",{len:52,once:1,pose:f=>{let lit=f<8?0:f<20?f%4<2?.7:.15:1,u=ease2(ramp(f,22,29)),s=f>30&&f<40?f%4<2?1:-1:0;return{
sit:u<.5?1:0,by:2*(1-u),br:f<22?1:f<27?-2*arc(ramp(f,22,27)):0,hy:6*(1-ramp(f,24,30))-3*arc(ramp(f,24,32)),tilt:1.4*(1-u)+s,tipx:2*s,tipy:3*(1-u),dx:s,ax:lerp2(40,43,u),ay:lerp2(43,
39,u),...staff(-2*(1-u),0,-3*(1-u)),glow:.05+.95*lit*ramp(f,6,24),gem:.15+.85*ramp(f,18,30),cold:1-ease2(ramp(f,8,24)),eye:f<10?"shut":f<22?"half":s?"shut":f>42?"cross":"open",mouth:f<
24?"wavy":"flat"}},fx:(d,f)=>{if(f<12)for(let i=0;i<4;i++){let a2=TAU2*(f/24+i/4);star(d,27+18*Math.cos(a2),6+3.4*Math.sin(a2),Math.sin(a2)>0?1:0,L2)}embers(d,f,26,24,6,16,12,18,18,
34)}}),add("leap",CREWED,"Jumps off the edge",{len:28,once:1,pose:f=>{let c=bump(f,0,6,7,10),t=ramp(f,8,24),e2=ease2(ramp(f,16,26)),go=f>8;return{by:3*c,br:3*c-(f>7&&f<12?2:0),dy:go?
-18*arc(t*.62)+9*e2:0,hy:go?-7*ramp(f,10,20):2*c,tipy:go?-5:2*c,ax:lerp2(43,48,ramp(f,7,11)),ay:lerp2(39,23,ramp(f,7,11))+4*c,l1x:go?-2:-c,l2x:go?2:c,l1y:go?-1:0,l2y:go?-2:0,...staff(
-2*e2,go?-5:2*c),eye:f<9?"cross":"wide",mouth:f<9?"flat":f<18?"grin":"open",glow:1.4,air:go?1:0}},fx:(d,f)=>dust(d,f-8,26)}),add("cheer-all",CREWED,"Parties with everybody",{pose:f=>{
let h=Math.abs(Math.sin(TAU2*f/24)),s=flip(f,12,3);return{dy:-5*h,br:h<.2?2:0,hy:-3*h,tilt:s,tipx:-3*s,tipy:-2*h,l1x:-h,l2x:h,ax:46,ay:26-4*h,...staff(0,-6*h),eye:f%24<14?"happy":"\
open",mouth:"grin",glow:1.6,gem:1.6,blush:2}},fx:(d,f,P)=>{let[x,y]=gemAt(P);for(let i=0;i<8;i++){let k=(f+i*3)%24,a2=i*TAU2/8+.4;k<16&&put2(d,x+Math.cos(a2)*k*.9,y+Math.sin(a2)*k*
.8+k*k*.03,[L1,L2,"#5fd0c0","#c39bff"][i%4])}}});let plates=(d,P)=>{let T=Math.round(P.by+P.br),g=Math.round(P.by),c=mix3(ROCK[1],CLAY[0],P.clay);for(let l of[[[14,31],[19,27],[24,
24]],[[28,24],[31,27],[38,27]],[[12,36],[16,40],[22,41]],[[22,41],[27,39],[33,42]],[[37,33],[36,38],[33,42]]])line2(d,l.map(([x,y])=>[x+P.dx,y+P.dy+(y<33?T:g)]),c)},trunks=(d,P)=>{
let g=Math.round(P.by),X=P.dx,Y=P.dy+g;for(let y=39;y<46;y++)for(let x=11;x<42;x++){let i=(y+Y+oy)*100+x+X+ox,c=d[i];c&&c!==INK3&&c.length<8&&put2(d,x+X,y+Y,y===39?"#6f93e6":x>33?"\
#263d86":"#3559b5")}},fist=(d,x,y,P)=>part(d,t=>{let c=i=>mix3(ROCK[i],CLAY[i],P.clay);rect(t,x-4,y-3,9,7,c(2)),rect(t,x-3,y-4,7,9,c(2)),rect(t,x-3,y-4,6,1,c(4)),rect(t,x-4,y-3,1,5,
c(3));for(let i of[-1,2])rect(t,x+i,y-1,1,4,c(0));rect(t,x-3,y+4,7,1,c(1))}),rays=(d,k,x,y,c="#ffe08a")=>{if(k>.05)for(let i=0;i<12;i++){let a2=i*TAU2/12,r2=27+(i%2?4:0),u=Math.cos(
a2),v=Math.sin(a2)*.85;line2(d,[[x+u*r2,y+v*r2],[x+u*(r2+7*k),y+v*(r2+7*k)]],c)}},twinkle=(d,f,spots,c="#ffe08a")=>{for(let[x,y,t]of spots){let k=(f+t)%48;k<20&&star(d,x,y,k>4&&k<14?
2:k>2&&k<18?1:0,c)}};add("hero",CREWED,"Stands with the heroes",{len:84,once:1,pose:f=>{let k=ease2(ramp(f,8,16))*(1-ease2(ramp(f,68,76))),hit=[26,34].some(a2=>f>=a2&&f<a2+3),near3=bump(
f,21,26,36,42),big=f>=9&&f<72;return{...worn(f,9,72,{hat:"none",rod:"none",bare:1}),clay:k,hold:big?0:1,big,bx:lerp2(8,19,near3)-(near3>.5&&!hit?4:0),bz:lerp2(38,38,near3)+(f>44&&f<
68?1:0),ax:lerp2(43,33,near3)+(near3>.5&&!hit?4:0),ay:38+(f>44&&f<68?1:0),l1x:-2*k,l2x:2*k,br:f<9?2*ramp(f,2,7):hit?1:f>8&&f<14?-2:0,glow:lerp2(1,1.3,k),eye:big?"cross":"open",mouth:hit?
"open":f>44&&f<68?"grin":"flat",dx:hit&&f%2?1:0}},bg:(d,f)=>rays(d,bump(f,14,20,60,68),26,30),fx:(d,f,P,o)=>{f>12&&f<70&&twinkle(d,f,[[-3,10,0],[52,2,16]]),P.big&&(o.full!=="clay"&&
(trunks(d,P),plates(d,P)),fist(d,Math.round(P.bx+P.dx),Math.round(P.bz+P.dy),P),fist(d,Math.round(P.ax+P.dx),Math.round(P.ay+P.dy),P)),o.full!=="clay"&&(puff(d,f,9),puff(d,f,72));for(let a2 of[
26,34])f>=a2&&f<a2+4&&star(d,26,36,6-(f-a2))}});let flake=(d,x,y,n)=>{n>0&&art(d,x-3,y-3,n>1?["...#...",".#.#.#.","..###..","###.###","..###..",".#.#.#.","...#..."]:[".......","...\
#...","..#.#..",".#.#.#.","..#.#..","...#...","......."],{"#":"#dff5ff"})};add("flake","In winter","Catches a snowflake",{once:1,len:72,pose:f=>({ax:47,ay:39-7*bump(f,6,14,48,56),lx:f<
30?1.5:1.2,ly:f<24?-1:f<46?.3:0,tx:2*bump(f,2,8,50,58),eye:f>26&&f<34?"happy":f>40&&f<52?"wide":f>58?"happy":"open",mouth:f>40&&f<54?"o":"smile",glow:1+.4*bump(f,30,38,44,54)}),fx:(d,f)=>{
f<28?flake(d,48+Math.sin(f/4)*5*(1-f/28),lerp2(-22,27,f/28),f<3?0:f<6?1:2):f<42&&flake(d,48,27,f<36?2:1),smoke(d,f,48,27,2,39,46),f>41&&f<50&&put2(d,48,30+(f-41)*1.8,ICE[1])}}),add(
"snowman","In winter","Builds a snowman",{once:1,len:132,pose:f=>{let cast=f>4&&f<46,melt=f>74&&f<104;return{tx:2,lx:1.5,ly:melt?1:.3,...staff(cast?2:0,cast?-4+Math.round(wave(f,6)):
0,cast?3:0),gem:cast?1.8:1,glow:cast?.6:melt?1.8:1,ax:f>46&&f<58?47:f>58&&f<74?46:43,ay:f>46&&f<58?30:f>58&&f<74?26:39,eye:f>58&&f<74?"happy":f>76&&f<96?"wide":f>114?"happy":"open",
mouth:cast?"flat":f>58&&f<74?"grin":f>76&&f<110?"o":"smile",br:f>58&&f<74&&f%8<4?1:0,blush:f>114?2:0}},bg:(d,f)=>ground(d,t=>{let a2=snap(ramp(f,12,26)),b=snap(ramp(f,26,40)),m=ease2(
ramp(f,76,106)),pool2=m*(1-ease2(ramp(f,114,128)));pool2>.1&&(ell(t,57,47,8*pool2,1.6,ICE[1]),ell(t,56,47,5*pool2,.8,ICE[2]));let r1=6*a2*(1-m),r2=4.4*b*(1-m),y1=47-r1,y2=47-2*r1-r2+
1;if(r1>.8&&part(t,l=>{ell(l,57,y1,r1,r1,SNOW),ell(l,58.5,y1+1,r1*.6,r1*.6,"#dbe8f4")}),r2>.8){if(part(t,l=>ell(l,57,y2,r2,r2,SNOW)),f>46){let y=Math.round(y2);r2>2&&(put2(t,55,y-1,
INK3),put2(t,58,y-1,INK3)),rect(t,52,y+1,4,1,L1)}if(f>40){let y=y2-r2-70*(1-ramp(f,41,48)**.8);part(t,l=>{rect(l,53,y-1,9,1,HAT[2]),rect(l,55,y-4,5,3,HAT[2]),rect(l,57,y-6,3,2,HAT[1])})}}else
m>.8&&part(t,l=>{let s=7*ease2(ramp(f,116,128));rect(l,53,46+s,9,1,HAT[2]),rect(l,55,43+s,5,3,HAT[2]),rect(l,57,41+s,3,2,HAT[1])})}),fx:(d,f,P)=>{if(f>6&&f<44){let[x,y]=gemAt(P);for(let i=0;i<
6;i++){let k=(f+i*3)%18/18;put2(d,lerp2(x,57,k),lerp2(y,40,k)-14*arc(k),i%2?WHITE:ICE[2])}}f>47&&f<52&&star(d,57,27,f<50?2:1),smoke(d,f,57,34,2,81,90)}}),add("snowball","In winter",
"Throws a snowball at you",{once:1,len:76,pose:f=>{let w=bump(f,14,22,23,26);return{ax:lerp2(45,50,w),ay:f<14?38:f<23?lerp2(38,24,w):f<30?40:f>40&&f<66?36:39,tilt:w-(f>22&&f<30?1:0),
br:f>22&&f<27?2:f>44&&f%6<3?1:0,eye:f>10&&f<23?"half":f>32?"happy":"open",mouth:f>10&&f<23?"side":f>30?"grin":"smile",gem:f<14?1.7:1,blush:f>40?2:0}},fx:(d,f,P)=>{if(f<14){let[x,y]=gemAt(
P);for(let i=0;i<6;i++){let k=(f+i*2.3)%14/14;put2(d,lerp2(x,47,k),lerp2(y,35,k)-12*arc(k),i%2?WHITE:ICE[2])}}let ball=(x,y,z)=>part(d,t=>{ell(t,x,y,z,z,SNOW),ell(t,x+z*.25,y+z*.25,
z*.6,z*.6,"#dbe8f4")});if(f>3&&f<24)ball(P.ax+1,P.ay-3,Math.min(3.4,f/3));else if(f>23&&f<31){let k=(f-23)/7;ball(lerp2(50,27,k),lerp2(24,12,k),3.4+15*k*k)}else if(f>30&&f<66){let s=ease2(
ramp(f,40,66)),y=12+24*s;for(let[u,v,z]of[[0,0,15],[-14,-6,6],[13,-9,7],[-11,10,7],[15,7,5],[2,-16,5],[-20,4,3],[22,-2,3]]){let q=z*(1-s)*(f<33?1.1:1);q>.6&&(ell(d,27+u,y+v,q,q,SNOW),
ell(d,27+u+q*.3,y+v+q*.3,q*.5,q*.5,"#dbe8f4"))}for(let[u,l]of[[-9,14],[3,20],[12,11]])s>.05&&s<.8&&rect(d,27+u,y+6,2,Math.min(40-y,l*s*1.6),"#c9def0")}}}),add("lights","In winter",
"Puts up fairy lights",{once:1,len:100,pose:f=>{let on=f>44&&f<84;return{...staff(-1,f<40?-3-(f%10<5?1:0):0),ax:f<40?lerp2(43,50,ramp(f,4,30)):on?46:43,ay:f<40?lerp2(38,26,ramp(f,4,
20)):on?27:39,lx:f<40?1.4:on?f%20<10?-1:1:0,ly:f<84?-1:0,eye:f>40&&f<48?"wide":f>60&&f<90?"happy":"open",mouth:f>40&&f<50?"o":on?"grin":"smile",gem:f>42&&f<48?2:1.3,glow:1.2}},fx:(d,f,P)=>{
let[gx,gy]=gemAt(P),n=Math.round(30*(f<84?ramp(f,6,40):1-ramp(f,86,97))),at=i=>{let k=i/30,top=4+0*i,hx=P.ax+1,hy=P.ay-1;return k<.3?[lerp2(gx,25,k/.3),lerp2(gy,top,k/.3)+5*arc(k/.3)]:
k<.75?[lerp2(25,hx,(k-.3)/.45),lerp2(top,hy,(k-.3)/.45)+5*arc((k-.3)/.45)]:[hx+7*((k-.75)/.25)+1,lerp2(hy,45,(k-.75)/.25)]};for(let i=1;i<=n;i++)line2(d,[at(i-1),at(i)],"#2c7040");
for(let i=2;i<=n;i+=3){let[x,y]=at(i),c=[CANDY,L2,"#6cc4ec","#5fd07a","#c39bff"][(i/3|0)%5],lit=f>43&&((i/3|0)+(f>>2))%3;rect(d,x,y+1,2,3,lit?c:mix3(c,INK3,.55)),lit&&(put2(d,x,y+1,
WHITE),(i/3|0)%2&&(put2(d,x-2,y+2,mix3(c,INK3,.3)),put2(d,x+3,y+2,mix3(c,INK3,.3))))}}}),add("carols","In winter","Sings carols with the crew",{pose:f=>({tilt:wave(f),hx:wave(f),dx:Math.
round(wave(f)),mouth:f%12<7?"yawn":"dot",eye:"happy",ax:44,ay:34+2*wave(f,2),br:f%12<6?1:0,...staff(-1,f%24<4?-2:0),glow:1.4,gem:1.5,blush:2}),bg:(d,f)=>TEAM.forEach(([x,n],i)=>kid(
d,x,47,n,f+i,{mood:"happy",hop:(f+i*12)%24<8?3*arc((f+i*12)%24/8):0})),fx:(d,f)=>{TEAM.forEach(([x],i)=>{(f+i*6)%12<6&&rect(d,x,44,1,1,INK3)});for(let i=0;i<5;i++){let k=(f+i*9.6)%
48;k<40&&art(d,[-12,0,48,58,64][i]+wave(k,3)*2,28-k*1.1,i%2?[".##",".#.","##.","##."]:["####","#..#","#..#","#.##"],{"#":[L2,"#8fe3d6",L1,"#c39bff",GEM[2]][i]})}}}),add("slide","In\
 winter","Slides over the ice",{speed:3.5,pose:(f,o)=>{let s=o.dir||1,w=wave(f,3),oops=f>26&&f<40;return{tx:s>0?3:-2,lx:1.4*s,tilt:-s*.8+w*(oops?1:.4),tipx:-4*s,tipy:wave(f,4),...staff(
(s<0?-7:-4)+(oops?2*w:0),-2,s<0?-2:1),grip:.72,ax:48,ay:oops?27+3*wave(f,8):32+2*w,l1x:-2*s,l2x:3*s,l1y:s>0?-2:0,l2y:s<0?-2:0,toe:2*s,eye:oops?"wide":"open",mouth:oops?"o":"grin"}},
bg:(d,f,P,o)=>{let s=o.dir||1;rect(d,2,48,48,1,ICE[1]),rect(d,8,49,38,1,ICE[2]);for(let i=0;i<7;i++){let k=(f*2+i*6)%26;put2(d,26-s*(12+k),46-arc(k/26)*(3+i%3*2),i%2?WHITE:ICE[2])}}}),
add("stone","Switched off","Turns back to stone",{once:1,hold:1,pose:f=>{let k=ease2(ramp(f,8,34));return{by:2*k,sit:k>.5?1:0,glow:1-k,gem:1-.95*k,cold:k,hy:3*k,tipy:2*k,ax:lerp2(43,
38,k),ay:lerp2(39,43,k),eye:f>24?"shut":f>14?"half":"open",mouth:f>20?"flat":"smile"}},fx:(d,f,P)=>{if(f>30){let[x,y]=gemAt(P);smoke(d,f,x,y-3,1)}}});let DUCK=["..yyy...",".yykyoo.",
".yyyy...","y.yyyyy.","yyyyyyyy",".yyYYYy."],DUCKY={y:"#ffd23f",Y:"#dd9f1c",k:INK3,o:"#ee7f27"},pool=(d,f,high)=>{if(!(high<.5)){for(let x=-24;x<=74;x++){let h=Math.round(high*Math.
min(1,1.25*(1-Math.abs((x-25)/50)**3))+(high>3?.8*Math.sin(x/5+f/6):0));if(h<1)continue;let top=49-h;rect(d,x,top,1,h,L1),put2(d,x,top,L2),h>3&&put2(d,x,top+1,(x+(f>>3))%9<3?L2:L1),
h>5&&rect(d,x,47,1,3,L0)}if(high>5)for(let i=0;i<4;i++){let k=(f+i*11)%44/10;if(k<1){let x=[-9,50,5,61][i];ell(d,x,41-k,1+1.6*k,1+1.4*k,L2)}else if(k<1.5)for(let s of[-1,1])put2(d,
[-9,50,5,61][i]+s*3,38,L2)}}},tide=f=>6.4*ease2(ramp(f,6,34))*(1-ease2(ramp(f,128,148)));add("lava",EGG,"The floor is lava",{once:1,len:156,pose:f=>{let hop2=[12,20,28].reduce((n,a2)=>n+
9*arc(ramp(f,a2,a2+8)),0),sit=f>=52&&f<132,inn=bump(f,50,56,128,134);return{dy:-hop2,sit:sit?1:0,by:0,br:f>36&&f<39?2:sit&&wave(f)>.3?1:0,l1y:hop2>1?-2:0,l2y:hop2>1?-2:0,ly:f>8&&f<
50?1:0,lx:sit&&f>84&&f<122?lerp2(-1.4,1.4,ramp(f,86,118)):0,hy:hop2/5,ax:lerp2(43,45,inn),ay:f>10&&f<36?22:39+2*inn,tilt:sit?1*inn:0,heat:.35*bump(f,38,60,126,150),glow:1+.8*inn,eye:f>
9&&f<37?"wide":f<50&&f>36?"half":f>55&&f<84||f>122&&f<130||f>134?"happy":"open",mouth:f>9&&f<37?"open":f>36&&f<52?"flat":f>52?"grin":"smile",blush:sit?2:0}},bg:(d,f)=>{let high=tide(
f);if(f>68&&f<134){let x=lerp2(-22,66,ramp(f,68,130)),y=45-high+wave(f,2)*.8,in_=Math.min(1,(f-68)/6,(134-f)/6);grow(d,in_,x+4,47,d2=>part(d2,t=>art(t,x,y,DUCK,DUCKY)))}},fx:(d,f)=>{
if(pool(d,f,tide(f)),f>54)for(let[x,o]of[[4,0],[48,13],[-8,24],[57,31]]){let k=f+o-54,q=k%36;if(k>o&&f-q<122)for(let j=0;j<7;j++)put2(d,x+1.5*Math.sin((q/2+j)/1.7),37-q*.55-j,q>27||
j<1||j>5?"#9b95a6":"#ded9e4")}}});let green=(d,x,step,hot,glad)=>{let c=hot?["#cfe6c6","#e8f5e0","#fbfff8"]:["#4f7a35","#76a848","#a3cf68"],y=24;if(part(d,t=>{for(let i of[0,1,2])rect(
t,x-8+i*6,43-(step>=0&&i%2===step?2:0),4,5,c[0])}),line2(d,[[x,y-1],[x+1,y-4],[x+3,y-6]],WOOD2[2]),hot?star(d,x+4,y-7,1,L2):glad?heart(d,x+4,y-7,"#ff6b8f"):put2(d,x+3,y-7,L1),part(
d,t=>{rect(t,x-9,y,18,19,c[1]),rect(t,x-9,y,18,4,c[2]);for(let u of[-9,-4,1,5])rect(t,x+u,y+4,3,2+(u+9)%3,c[2]);rect(t,x+6,y+7,3,12,c[0]),rect(t,x-9,y+16,18,3,c[0])}),glad){for(let u of[
-6,2])rect(d,x+u,y+8,3,1,INK3),put2(d,x+u-1,y+9,INK3),put2(d,x+u+3,y+9,INK3);put2(d,x-2,y+12,INK3),rect(d,x-1,y+13,3,1,INK3),put2(d,x+2,y+12,INK3)}else{for(let u of[-6,2])rect(d,x+
u,y+7,4,4,WHITE),rect(d,x+u,y+8,2,2,INK3),rect(d,x+u-(u<0?0:1),y+6,5,1,INK3);put2(d,x-2,y+14,INK3),rect(d,x-1,y+13,3,1,INK3),put2(d,x+2,y+14,INK3)}},flower=(d,x,y)=>{rect(d,x,y,1,6,
"#3f9b57"),put2(d,x+1,y+3,"#3f9b57"),part(d,t=>{for(let[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,-2],[0,2],[-2,0],[2,0]])put2(t,x+u,y-2+v,RED[2]);rect(t,x-1,y-3,3,3,RED[3]),put2(t,x,y-
2,L2)})},HISS=f=>f>58&&f<80&&f%6<3;add("green",EGG,"Behind you",{once:1,len:160,pose:f=>{let look=bump(f,62,66,136,142),give=bump(f,80,86,98,104);return{tilt:f<56?.7*wave(f,2):0,br:f<
56&&wave(f,4)>.5?1:f>117&&f<122?2:0,tx:2.4*look,lx:1.5*look,ax:lerp2(43,44,give),ay:lerp2(39,32,give),hy:f>62&&f<66?-4*arc((f-62)/4):f>117&&f<125?-7*arc((f-117)/8):0,eye:f<56?"happ\
y":f>61&&f<78||f>116&&f<130?"wide":f>82&&f<106||f>138?"happy":"open",mouth:f<56?"o":f>61&&f<78?"wavy":f>116&&f<130?"o":"smile",blush:f>86&&f<116?2:0,gem:1+.8*bump(f,116,118,122,136)}},
bg:(d,f)=>{if(f>6&&f<117){let x=lerp2(27,57,ease2(ramp(f,12,54)));green(d,x+(f>106?f%4<2?1:-1:0),f>12&&f<54?(f>>2)%2:-1,HISS(f)||f>108&&f%4<2,f>88)}},fx:(d,f)=>{if(f<54)for(let o of[
0,18,36]){let k=f-o;k>0&&k<18&&art(d,3-k/3,22-k,o===18?[".##",".#.","##."]:[".#",".#","##"],{"#":L2})}if(f>58&&f<80&&word(d,63,10-(f-58)/6,"!",RED[2]),f>=80&&f<112){let k=ease2(ramp(
f,86,92)),x=lerp2(45,51,k),y=lerp2(26,19,k);grow(d,Math.min(1,(f-79)/5),x,y+6,d2=>flower(d2,x,y))}if(f>90&&f<116)for(let o of[0,9]){let k=f-90-o;k>0&&k<16&&heart(d,57+2*Math.sin(k/
3)+o/3,14-k,"#ff6b8f")}if(f>114){let k=f-115;if(k<12)for(let[u,v,r2]of[[0,0,7],[-8,3,5],[8,2,5],[-4,-7,5],[5,-8,4],[0,9,5]]){let z=r2*(k<3?(k+1)/3:1-(k-3)/9);z>.6&&(ell(d,57+u*(1+k*
.06),32+v*(1+k*.06),z,z,"#dfe8d6"),ell(d,56+u*(1+k*.06),31+v*(1+k*.06),z*.6,z*.6,WHITE))}for(let[x,y,c]of[[56,28,"#a3cf68"],[52,20,RED[2]],[62,22,"#8fd3ff"],[57,24,L2]])confetti(d,
f,x,y,117,c)}if(f>116){let k=ramp(f,117,126),x=57,y=lerp2(26,44,k*k)-5*arc(ramp(f,126,132));part(d,t=>{rect(t,x-3,y-3,6,6,"#6fd6e4"),rect(t,x-3,y-3,6,1,WHITE),rect(t,x+2,y-2,1,5,"#\
3aa3b8")}),f>132&&f<150&&star(d,x+3,y-4,f%12<6?1:2,"#dff8ff")}}});let SIGN={scissors:(d,x,y)=>{for(let s of[-1,1])line2(d,[[x-s*5,y-7],[x+s*2,y+1]],"#8b9bb0"),line2(d,[[x-s*5+1,y-7],
[x+s*2+1,y+1]],"#5f6d82"),ell(d,x+s*3.4,y+4,2.6,2.6,RED[2]),ell(d,x+s*3.4,y+4,1,1,PAPER)},rock:(d,x,y)=>part(d,t=>{ell(t,x,y,6,5,ROCK[3]),ell(t,x+1,y+1.4,4.6,3.4,ROCK[2]),line2(t,[
[x-3,y-3],[x,y-4]],ROCK[4])}),paper:(d,x,y)=>part(d,t=>{rect(t,x-5,y-6,10,12,WHITE);for(let v of[-3,0,3])rect(t,x-3,y+v,6,1,"#b9c4d6")})},BEAT=[[8,"scissors"],[44,"rock"],[80,"pape\
r"]];add("rps",EGG,"Always the same",{once:1,len:172,pose:f=>{let at=BEAT.findLast(([a2])=>f>=a2)?.[0]??-99,k=f-at,pump=k<18?9*arc(k%6/6):0,show=f>8&&f<104,under=f>104&&f<140,won=f>
27&&f<42,tie=f>63&&f<78,lost=f>98&&f<106;return{ax:show?45:43,ay:show?35-pump:39,br:show&&k<18&&k%6>4?1:won?f%6<3?1:0:under&&f%14<5?2:0,dy:won?-3*arc(f%6/6):0,tx:show?1.4:0,lx:show?
1.3:0,ly:show&&k>17||lost?-1:0,dx:under&&f>112?wave(f,3):0,eye:won?"happy":tie?"half":lost?"wide":f>146&&f<162?"cross":f>161?"happy":"open",mouth:won?"grin":tie?"flat":lost?"o":f>140&&
f<162?"side":"smile",glow:won?1.5:1}},fx:(d,f)=>{for(let[i,[a2,what]]of BEAT.entries()){let k=f-a2,end=i===2?24:34;if(k<0||k>end)continue;let z=Math.min(1,(k+1)/5,(end-k+1)/4);bubble(
d,50,-14,21,19,(x,y,d2)=>{if(k<18)for(let n=0;n<=Math.floor(k/6);n++)rect(d2,55+n*5,-5,2,2,INK3);else SIGN[what](d2,60.5,-4.5)},z)}if(f>27&&f<42)for(let[x,y]of[[-2,8],[48,12],[3,-4]])
star(d,x,y,f%10<5?1:2);if(f>101){let k=ease2(ramp(f,102,114)),off=ease2(ramp(f,140,152));if(off>=1)return;let x=lerp2(60,26,k)+26*off,y=lerp2(-5,2,k)+45*off*off,w=lerp2(5,23,k)*(1-
.45*off),sway=f>114&&f<140?wave(f,3)*1.5:0,low=lerp2(y+6,46,k)-0;if(off){part(d,t=>poly(t,[[x-w,45-12*(1-off)],[x+w,43-16*(1-off)],[x+w,47],[x-w,47]],WHITE)),line2(d,[[x-w+3,45],[x+
w-4,44]],"#b9c4d6");return}if(part(d,t=>{poly(t,[[x-w*.74+sway,y],[x+w*.74+sway,y],[x+w,low],[x+w*.7,low-2*k],[x+w*.35,low],[x,low-2*k],[x-w*.35,low],[x-w*.7,low-2*k],[x-w,low]],WHITE),
poly(t,[[x+w*.45+sway,y],[x+w*.74+sway,y],[x+w,low],[x+w*.7,low-2*k]],"#d5dcea");for(let v of[.24,.42,.6,.78])(v<.4||v>.7||k<1)&&line2(t,[[x-w*(.35+.3*v),lerp2(y,low,v)],[x+w*(.3+.3*
v),lerp2(y,low,v)]],"#b9c4d6")}),k>=1)for(let u of[-7,6]){let s=f>128&&f<131;rect(d,x+u-1,s?31:28,4,s?1:6,INK3),s||put2(d,x+u,29,WHITE)}}}});let mount=(d,y)=>{part(d,t=>{poly(t,[[-23,
49+y],[-22,12+y],[-17,2+y],[-8,-3+y],[0,-1+y],[6,4+y],[12,23+y],[40,23+y],[45,4+y],[52,-2+y],[60,-3+y],[68,3+y],[72,13+y],[73,49+y]],"#8d8794"),poly(t,[[62,49+y],[64,20+y],[68,3+y],
[72,13+y],[73,49+y]],"#6f6a78"),poly(t,[[12,23+y],[40,23+y],[44,29+y],[8,29+y]],"#b3adb8");for(let[a2,b,c,e2]of[[-19,30,-12,40],[-6,31,0,44],[50,30,56,42],[60,28,66,38],[12,30,16,42],
[36,30,40,41]])line2(t,[[a2,b+y],[(a2+c)/2+2,(b+e2)/2+y],[c,e2+y]],"#6f6a78")}),[[-15,4,0],[1,7,1],[51,6,2],[65,5,3]].forEach(([x,v,kind])=>{v+=y;let c=["#6f6a78","#a9a3b0","#c4bec\
b"];rect(d,x-5,v,11,15,c[1]),rect(d,x-5,v,2,15,c[2]),rect(d,x-3,v+15,7,2,c[1]),rect(d,x+5,v+1,1,14,c[0]),rect(d,x-3,v+5,3,1,c[0]),rect(d,x+2,v+5,3,1,c[0]),rect(d,x-2,v+7,1,1,c[0]),
rect(d,x+3,v+7,1,1,c[0]),rect(d,x,v+6,2,4,c[2]),rect(d,x,v+10,2,1,c[0]),rect(d,x-2,v+12,5,1,c[0]),kind===0&&(rect(d,x-6,v-1,13,4,c[2]),rect(d,x-7,v+2,2,7,c[2])),kind===1&&(rect(d,x-
5,v-2,11,5,c[0]),rect(d,x-5,v-2,11,1,c[1])),kind===2&&(rect(d,x-3,v+10,7,2,c[0]),rect(d,x-5,v-1,11,3,c[0])),kind===3&&(rect(d,x-5,v+11,11,6,c[0]),rect(d,x-1,v+12,3,1,c[1]),rect(d,x-
5,v-2,11,4,c[0]))})};add("mount",EGG,"The fifth one",{once:1,len:164,pose:f=>{let up=ease2(ramp(f,48,60))*(1-ease2(ramp(f,134,144))),hop2=12*(arc(ramp(f,48,60))+.7*arc(ramp(f,134,144))),
still=f>68&&f<128,st=bump(f,64,72,126,132),look=f>24&&f<46;return{dy:-24*up-hop2,air:f>47&&f<145?1:0,br:f>43&&f<48||f>59&&f<63||f>143&&f<148?3:0,by:f>43&&f<48?1:0,cold:st,glow:1-.95*
st,gem:1-.7*st,lx:look?f<35?-1.5:1.5:still&&f>104&&f<118?1.5:0,ly:look||still&&f>104&&f<118?-1:0,tx:look?f<35?-1.4:1.4:0,eye:still?f>104&&f<118?"open":"half":f>144?"happy":"open",mouth:still?
"flat":look?"o":f>144?"grin":"smile"}},bg:(d,f)=>{let y=Math.round(54*(1-ease2(ramp(f,4,26))*(1-ease2(ramp(f,144,160)))));if(ground(d,t=>mount(t,y),79),f>4&&f<26||f>144&&f<160)for(let i=0;i<
9;i++){let k=(f*3+i*7)%12;ell(d,-20+i*11.5,47-k/4,3-k/6,2.4-k/7,"#8a8494")}},fx:(d,f)=>{if(f>60&&f<66&&dust(d,f-60,26,23),f>80&&f<134){let a2=ease2(ramp(f,80,94)),b=ease2(ramp(f,122,
133)),x=lerp2(-20,28,a2)+40*b,y=lerp2(-22,-22,a2)-8*arc(a2)-5*b,sit=a2>=1&&!b,w=f%4<2;part(d,t=>{ell(t,x,y,3,2.2,"#8fd3ff"),ell(t,x+2.6,y-1.8,1.8,1.8,"#8fd3ff"),rect(t,x-5,y-1,2,1,
"#4f9fd6"),sit||line2(t,[[x,y],[x-2,y+(w?-4:3)]],"#4f9fd6")}),put2(d,x+3,y-2,INK3),rect(d,x+5,y-2,1,1,"#ffb02e"),sit&&f>98&&f<112&&art(d,x+7,y-4-(f-98)/4,[".##",".#.","##."],{"#":L2})}}});
let press=(d,y,bend,f,broke)=>{y>-23&&part(d,t=>{rect(t,22,-29,9,y+26,"#8d97a8"),rect(t,22,-29,2,y+26,"#c4ccd8")}),part(d,t=>{for(let x=-4;x<=56;x++){let v=Math.round(y-bend*(1-((x-
26)/30)**2));rect(t,x,v-5,1,6,(x+60>>2)%2?"#e8b33a":"#2b2a33"),rect(t,x,v-5,1,1,"#ffd871"),rect(t,x,v+1,1,2,"#6b7484")}}),broke&&line2(d,[[18,y-bend-5],[21,y-bend-2],[19,y-bend],[23,
y-bend+2]],INK3)};add("press",EGG,"Under pressure",{once:1,len:164,pose:f=>{let down=ease2(ramp(f,14,40))*(1-ease2(ramp(f,92,100))),sq=ease2(ramp(f,32,46))*(1-ease2(ramp(f,84,92))),
strain=f>44&&f<90,push=bump(f,58,64,96,104),show=bump(f,116,122,146,154),q=strain?f%4<2?.6:-.6:0;return{ly:f>10&&f<34?-1:0,br:5*sq+q,by:1.5*sq,hy:5*sq,tilt:strain?q:0,heat:.55*bump(
f,46,80,92,124),glow:1+bump(f,46,80,96,130),ax:lerp2(lerp2(43,42,push),44,show),ay:lerp2(lerp2(39,16,push),29,show),eye:f>13&&f<32?"open":strain?f%16<8?"shut":"cross":f>90&&f<108?"\
wide":f>118?"happy":"open",mouth:f>22&&f<34?"flat":strain?"wavy":f>90&&f<108?"o":f>118?"grin":"smile",shown:down}},bg:(d,f)=>{let k=ease2(ramp(f,2,12))*(1-ease2(ramp(f,150,162))),y=Math.
round(80*(1-k));ground(d,t=>{for(let x of[-9,57])part(t,l=>{rect(l,x,-29+y,5,78,"#565f70"),rect(l,x,-29+y,1,78,"#8d97a8");for(let v=-24;v<46;v+=10)rect(l,x+2,v+y,1,1,"#2b2a33")});part(
t,l=>{rect(l,-13,44+y,13,5,"#434b5a"),rect(l,53,44+y,13,5,"#434b5a")})},79)},fx:(d,f)=>{let k=ease2(ramp(f,2,12))*(1-ease2(ramp(f,150,162))),strain=f>44&&f<90,up=ease2(ramp(f,90,98)),
y=lerp2(-22,2,ease2(ramp(f,14,36)))+6*ease2(ramp(f,32,46))-5*ease2(ramp(f,72,90))-26*up+(strain?f%4<2?.5:-.5:0)-40*(1-k),bend=5*ease2(ramp(f,62,90))*(f>98,1);if(press(d,y,bend,f,f>
76),f>48&&f<92)for(let s of[-1,1]){let g=(f+(s>0?6:0))%12;g<8&&line2(d,[[26+s*(20+g),12-g/2],[26+s*(22+g),11-g/2]],"#8fd3ff")}if(f>88&&f<104)for(let i=0;i<9;i++){let a2=i*TAU2/9,g=(f-
88)*1.9;put2(d,26+Math.cos(a2)*(8+g),2+Math.sin(a2)*(4+g*.6),i%2?L2:L1)}if(f>96&&(smoke(d,f,-6,-14,2,96,146),smoke(d,f,59,-14,2,96,146)),f>116&&f<158){let z=Math.min(1,(f-116)/6,(158-
f)/6);grow(d,z,47,27,d2=>{part(d2,t=>{poly(t,[[42,19],[45,16],[50,16],[53,19],[47.5,26]],"#8fe3f6"),poly(t,[[45,16],[47,19],[42,19]],"#dff8ff"),poly(t,[[50,19],[53,19],[48,26]],"#4\
fb4d2")})}),twinkle(d,f,[[54,12,0],[41,14,24]],"#dff8ff")}}}),Object.entries({idle:12,sway:14,stars:12,yawn:15,charge:18,load:18,ponder:13,deep:12,work:20,turbo:24,juggle:18,cold:10,
sleep:9,campfire:9,tale:14,walk:16,run:20,carry:20,roll:20,crew:18,call:18,fall:20,land:20,drag:18,shaken:24,giggle:20,dance:18,fishing:18,peek:13,slam:20,solo:18,twirl:20,pushups:18,
gauge:20,slide:20,snowball:20,carols:14,melt:14,pass:18,champ:20,sword:18,boulder:22,scared:18,flee:20,ko:20,slip:20,"fish-bite":18,"fish-show":18,"fish-robbed":18,getup:18,leap:20,
"cheer-all":18,hero:18,broom:18,saber:20,snap:18,uphill:18,lava:18,green:18,rps:18,mount:18,press:18}).forEach(([k,v])=>{A[k].fps=v});let SOLO={conduct:"crew",tapcall:"call",cheer:"\
thanks"};for(let k in SOLO)Object.defineProperty(A,k,{value:{...A[SOLO[k]],bg:null,fx:null}});let fpsOf=id=>A[id].fps||16,ANIMS=Object.keys(A),total=(id,cycles=1,inHand)=>(A[id].item?
14*(inHand?1:2):0)+A[id].len*cycles,JOIN={call:["crew","conduct"],crew:["crew","thanks"],carry:["give"],run:["walk","carry"],walk:["run"],take:["eat","toss","unwrap"],fly:["moonrid\
e"]};function poseAt(id,f,o={}){let a2=A[id],L=a2.len,n=o.cycles||1,P={...REST2,eye:void 0,mouth:"smile",hold:1},phase="loop",g=f,it=null,k=1;if(a2.item&&o.inHand&&(f+=14),a2.item&&
(f<14?(phase="in",k=f/14):f>=14+L*n?(phase="out",k=Math.max(0,1-(f-14-L*n+1)/14)):g=f-14),phase==="loop"){if(g=a2.once?Math.min(g,L-1):(g%L+L)%L,Object.assign(P,a2.pose(g,o)),!a2.speed){
let q=a2.pose(a2.once?Math.max(0,g-2):(g-2+L)%L,o),up=z=>(z.dy||0)+(z.hy||0)+(z.br||0)+(z.by||0),on=z=>(z.dx||0)+(z.hx||0);P.tipy=Math.max(-5,Math.min(5,P.tipy+(up(q)-up(P))*.45)),
P.tipx=Math.max(-5,Math.min(5,P.tipx+(on(q)-on(P))*.6));let v=a2.pose(a2.once?Math.max(0,g-1):(g-1+L)%L,o);for(let z of["ax","ay","bx","bz"])P[z]=(P[z]+(v[z]??REST2[z])+(q[z]??REST2[z]))/
3}}else{let q={...REST2,...a2.pose(phase==="in"?0:L-1,o)},m=ease2(ramp(k,.7,1)),s=ease2(ramp(k,0,.3));for(let key in REST2)P[key]=lerp2(P[key],q[key],q.sit&&key==="by"?s:m);P.sit=q.
sit&&k>.15,P.hold=q.hold===0&&k>.9?0:1,P.mouth="o",P.ly=k<.6?-1:P.ly,it=pull(a2,k,P)}P.eye||(P.eye=phase==="loop"&&(g%48===30||g%48===31)?"shut":"open"),P.track&&o.lx!==void 0&&(P.
lx=o.lx,P.ly=o.ly,P.tx=o.lx*.8);let age=f-(a2.item?14:0),left=total(id,n)-1-(a2.item?14:0)-f;return P._={id,g,f,phase,it,k:ease2(k),age,left},a2.curl&&!o.steady&&Math.min(age,left)<
CURL&&curl(P,Math.min(age,left)/CURL),P}let CURL=4,curl=(P,k)=>{P.ball=null,P.sit=k>.4,P.by+=1+3*k,P.br+=1+2*k,P.hy=lerp2(0,P.hy,k),P.eye="shut"},fire=(id,f,o)=>ramp(f,8,20)*(1-ramp(
f,total(id,o.cycles)-10,total(id,o.cycles)));function render(P,o={}){!o.outfit&&o.santa&&(o={...o,outfit:"santa"});let d=layer(),{id,g,f,phase,it,k}=P._,a2=A[id];ox=25,oy=30;let on=clothes(
o),egg=P.hat||P.rod||P.moai;o={...o,outfit:on.head,neck:egg?"":on.neck},P.staff=egg?"plain":on.hand||on.head;let hero=id==="hero"&&on.full==="clay";if(o.full=hero||!egg?on.full:null,
hero&&(P.hat=P.bare=void 0,P.rod="none",P.hold=0,P.big=!0),o.full==="clay"?P.clay=1:egg&&on.full&&(o.outfit="plain"),!P.air&&o.shadow!==!1){let w=15+P.dy*.5;for(let x=Math.round(26-
w);x<=26+w;x++)put2(d,x+P.dx,48,"#0000004d"),Math.abs(x-26)<w-2&&put2(d,x+P.dx,49,"#0000004d")}let size2=a2.item||o.steady||a2.keep&&!o.alone?1:Math.min(1,(P._.left+1)/6,o.joined||
a2.held&&!o.alone?1:(P._.age+1)/6),props=fn=>{if(size2>=1)return fn(d);let t=layer();fn(t),pieces2(d,t,size2)};phase==="loop"&&a2.bg&&props(l=>a2.bg(l,g,P,o)),a2.always?.(d,f,P,a2.
item?k:fire(id,f,o));let thing=()=>{ITEMS[phase==="out"&&a2.back||a2.item](d,it.x,it.y,f)};if(figure(d,P,{...o,sit:P.sit,hold:P.hold,eye:P.eye,mouth:P.mouth,blush:P.blush,ball:P.ball,
melt:P.melt,under:phase==="loop"&&a2.under?l=>{let x=ox,y=oy;a2.under(l,g,P),ox=x,oy=y}:null,front:P.front,f,behindHat:it?.under&&it.k>.28?()=>{let x=ox,y=oy;ox=25,oy=30,thing(),ox=
x,oy=y}:null}),it&&!it.under&&thing(),phase==="loop"&&a2.fx&&props(l=>a2.fx(l,g,P,o,f)),a2.fist&&!it?.under){let c=ROCK.map((c2,i)=>mix3(mix3(c2,HOT[i],P.heat),CLAY[i],P.clay));knuckles(
d,P.ax,P.ay,c,c[0])}let e2=phase==="loop"&&a2.post?a2.post(d,g,P):d;return o.dark?e2.map(c=>c&&(c.length>7?null:"#1b1420")):e2}let around=(P,o)=>{let{id,g,f,phase,it,k}=P._,a2=A[id],
under=layer(),over2=layer();return ox=25,oy=30,phase==="loop"&&a2.bg?.(under,g,P,o),a2.always?.(under,f,P,a2.item?k:fire(id,f,o)),it&&ITEMS[phase==="out"&&a2.back||a2.item](over2,it.
x,it.y,f),phase==="loop"&&a2.fx?.(over2,g,P,o,f),[under,over2]},draw2=(id,f,o)=>render(poseAt(id,f,o),o),paint2=(canvas,d)=>{let x=canvas.getContext("2d"),img=x.createImageData(100,
80);for(let i=0;i<d.length;i++)if(d[i]){let c=d[i],j=i*4;img.data[j]=parseInt(c.slice(1,3),16),img.data[j+1]=parseInt(c.slice(3,5),16),img.data[j+2]=parseInt(c.slice(5,7),16),img.data[j+
3]=c.length>7?parseInt(c.slice(7,9),16):255}x.putImageData(img,0,0)};class Mascot{constructor(canvas,opts={}){this.canvas=canvas,canvas.width=100,canvas.height=80,this.opts=opts,this.
still=opts.still??matchMedia("(prefers-reduced-motion: reduce)").matches,this.onframe=null,this.id="idle",this.t0=performance.now(),this.last=-1,this.o={},this.end=null,this.blend=
0;let tick=now2=>{this.raf=requestAnimationFrame(tick),this.step(now2)};this.raf=requestAnimationFrame(tick)}play(id,o={}){if(!A[id])throw new Error("No animation called "+id);this.
end?.(!1),this.from=this.pose;let p=this.pose?._,was=A[this.id],joined=JOIN[this.id]?.includes(id);p&&p.left>5&&id!==this.id&&!joined&&(this.rest={l:around(this.pose,{...this.opts,
...this.o}),n:5});let next=poseAt(id,0,{...this.opts,...o}),worn2=q=>[q.hat,q.rod,q.moai,q.beard].join();return this.pose&&worn2(this.pose)!==worn2(next)&&(this.smoke=0),this.blend=
this.pose?5:0,this.uncurl=was.curl&&!A[id].curl,this.id=id,this.o={cycles:1,joined,...o},this.forever=o.cycles===0,this.forever&&(this.o.cycles=1e6),this.t0=performance.now(),this.
last=-1,new Promise(r2=>{this.end=ok=>{this.end=null,r2(ok)}})}look(x,y){this.lx=x,this.ly=y}step(now2){let f=Math.floor((now2-this.t0)/1e3*fpsOf(this.id)*(this.opts.speed||1));if(f===
this.last||f<0)return;let n=f-this.last;this.last=f;let a2=A[this.id],len=total(this.id,this.o.cycles,this.o.inHand);if(!this.forever&&f>=len){if(a2.hold)f=len-1;else{let end=this.
end;if(end&&(end(!0),this.end||this.last===-1))return;f=a2.once?len-1:f%len}a2.hold&&this.end?.(!0)}let o={...this.opts,...this.o};this.lx!==void 0&&(o.lx=this.lx,o.ly=this.ly);let P=poseAt(
this.id,this.still?a2.item?34:a2.once?Math.min(20,a2.len-1):20:f,o);if(this.blend>0&&this.from&&!this.still){let t=1-this.blend/6;for(let k in REST2)P[k]=lerp2(this.from[k],P[k],ease2(
t));this.uncurl&&this.blend>1&&curl(P,(this.blend-1)/4),this.blend-=1}this.pose=P;let d=render(P,o);if(this.rest&&!this.still){let{l,n:n2}=this.rest;pieces2(d,l[0],n2/6,!0),pieces2(
d,l[1],n2/6),--this.rest.n<1&&(this.rest=null)}this.smoke>=0&&!this.still&&(puff(d,this.smoke,0,18,1.2),++this.smoke>9&&(this.smoke=-1)),paint2(this.canvas,d),this.onframe?.(n,f)}destroy(){
cancelAnimationFrame(this.raf)}}typeof module<"u"&&(module.exports={OUTFITS,CREW,kid,fpsOf,A,ANIMS,ITEMS,FINDS,W:100,H:80,OX:25,OY:30,FPS:16,total,draw:draw2,layer});let one2=l=>l[Math.
random()*l.length|0],FIRE=[L0,L1,L2,"#ffe9b0"],PARTY=[L1,L2,"#5fd0c0","#c39bff","#ff8fa3"],JOKES=["Why did the magma leave the volcano? It needed to vent.","I would tell you a joke\
 about sediment, but it takes ages to settle.","What does a rock call its best friend? A boulder brother.","My favourite music? Rock. My second favourite? Slower rock.","I am not l\
azy. I am igneously resting."],MOON=(()=>{let spots=[[28,30,8],[58,24,5],[62,56,10],[34,62,6],[20,48,4]];return{w:90,h:90,px:Array.from({length:8100},(_,k)=>{let i=k%90,j=Math.floor(
k/90),q=Math.hypot(i-44.5,j-44.5);return q>44?null:q>42?"#d9c48a":spots.some(([u,v,z])=>Math.hypot(i-u,j-v)<z)?"#e2cf98":"#f7ebc0"})}})(),ends=s=>{let{x0,x1}=s.ground;return s.pet.
x-x0>x1-s.pet.x?[x0,x1]:[x1,x0]},SCENES2={boulder:async s=>{let[far,near3]=ends(s);await s.walk(near3,"run"),await s.wait(300);let off=s.danger(()=>s.pet.x,14*s.u);await s.walk(far,
"boulder"),off(),await s.play("giggle")},moon:async s=>{let p=s.pet,u=s.u,half=60*u,dir=p.x<s.w/2?1:-1,y=Math.max(60*u,s.h*.4),home=p.x,on=s.ground,moon=s.prop(MOON,s.w/2,y+45*u,"p\
xm-back");moon.el.animate([{opacity:0},{opacity:1}],900),await s.duck(),await s.wait(500);let a2=dir>0?-half:s.w+half,b=dir>0?s.w+half:-half;s.show(a2,y),p.dir=dir,s.set("moonride"),
await s.carry(Math.abs(b-a2)/(4*u*16)*1e3,t=>{p.x=lerp2(a2,b,t),p.y=y+27*u-Math.sin(t*14)*4*u,p.player.opts.dark=Math.abs(p.x-s.w/2)<34*u}),moon.away(700),s.hide(),s.land(on,home),
p.sink=1,await s.rise()},chase:async s=>{let p=s.pet,dir=s.side(),k=s.little({x:s.inside(p.x+dir*45*s.u)});await k.rise(),p.dir=dir,k.dir=-dir,k.set("star"),await s.wait(900),await s.
play("grumpy");let ends2=[s.ground.x0+30,s.ground.x1-60];dir>0&&ends2.reverse();for(let x of ends2)k.walk(x,"star"),await s.wait(260),await s.walk(x+(x>p.x?-1:1)*34*s.u,"run");k.set(
"happy"),s.world.things.drop(p,THINGS.find(t=>t.id==="star"),{x:k.x}),await s.play("giggle")},pebbles:async s=>{s.set("tapcall");let n=Math.min(16,Math.round((s.ground.x1-s.ground.
x0)/45)),l=[];for(let i=0;i<n;i++){let k=s.little({x:s.inside(s.ground.x0+Math.random()*(s.ground.x1-s.ground.x0)),sink:0}),high=s.ground.y+40;k.lift=high,k.over(620,t=>{k.lift=high*
(1-t*t)}).then(()=>k.hop(14)),l.push(k),await s.wait(110)}await s.wait(700),await s.play("giggle"),l.forEach((k,i)=>setTimeout(()=>k.alive&&k.hop(),i*60)),await s.play("dance")},party:async s=>{
await s.walk(s.inside(s.pet.x,150*s.u));let crew=[-3,-2,-1,1,2,3].map(i=>s.little({x:s.inside(s.pet.x+i*26*s.u+Math.sign(i)*14*s.u)}));crew.forEach(k=>k.rise()),s.every(520,()=>{let x=s.
w*Math.random(),y=s.ground.y-(.2+Math.random()*.5)*Math.min(300,s.ground.y);s.burst(x,y,PARTY,18,70);let k=one2(crew);k.moves.length||k.hop()}),await s.play("fireworks"),await s.play(
"dance"),await s.play("dance")},giant:async s=>{await s.play("grumpy"),s.set("charge"),await s.sizes([1.2,1.05,1.4,1.25,1.7,1.5,2,1.85,2.2]),s.shake(9),s.say("WHO is small?"),await s.
play("slam"),s.shake(12),await s.play("giggle"),await s.sizes([1.9,1.6,1.4,1.2,1],60),await s.play("land")},joke:async s=>{await s.play("think"),s.say(one2(JOKES),7e3),await s.wait(
3200),await s.play("giggle")},wish:async s=>{let dir=s.pet.x<s.w/2?1:-1,x=s.pet.x+dir*40,y=s.ground.y,got=!1;s.set("stars");let from=[x-dir*Math.min(s.w*.5,420),Math.max(20,y-380)],
to=[x+dir*Math.min(s.w*.4,320),Math.max(60,y-160)];s.actor("star-alone",6e3,t=>({x:lerp2(from[0],to[0],t),y:lerp2(from[1],to[1],t),fade:t>.92?(1-t)*12:1}),{onclick:q=>(got=!0,s.burst(
q.x,q.y,["#fff",L2,L1],30,80),!0)});for(let i=0;i<60&&!got;i++)await s.wait(100);got&&(s.found(),s.world.things.drop(s.pet,THINGS.find(t=>t.id==="star"),{falls:!0}),await s.play("h\
earts"),s.say(one2(["Wish received. I put it at the top of the queue.","Granted. Allow three to five eons for delivery."])))},space:async s=>{s.world.things.drop(s.pet,THINGS.find(
t=>t.id==="star"),{falls:!0}),await s.play("stars")},wall:s=>s.play("dizzy"),shroom:async s=>{await s.play("eat"),s.set("idle"),await s.sizes([1.25,1,1.25,1,1.25,1.6,1.25,1.6,1.25,
1.6],90),s.shake(6),await s.play("slam"),await s.play("dance"),s.set("idle"),await s.sizes([1.25,1.6,1.25,1,1.25,1],90),await s.play("land")},gift:async s=>{await s.play("unwrap"),
await s.play("cheer")}},picture2=(w,h,fn)=>{let l=layer(),a2=ox,b=oy;ox=0,oy=0,fn(l),ox=a2,oy=b;let px=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)px.push(l[y*100+x]);return{w,h,px}},
gemstone=(d,x,y,[a2,b,c])=>part(d,t=>{poly(t,[[x,y-10],[x+4,y-6],[x+2,y],[x-2,y],[x-4,y-6]],b),poly(t,[[x+1,y-8],[x+4,y-6],[x+2,y],[x+1,y]],a2),line2(t,[[x-1,y-8],[x-2,y-5]],c)}),SNACKS={
ember:[L0,L1,L2],frost:[ICE[0],ICE[1],ICE[3]],amethyst:["#7a4fc0","#a77ae6","#e6d3ff"]};for(let k in SNACKS)ITEMS[k]??=(l,x,y)=>gemstone(l,x,y,SNACKS[k]);let GLOW=[...new Set([...HOT,
L0,L1,L2,...GEM,"#ffe9b0"])],LAVA={blue:185,green:95,violet:245},turned=(hex2,deg)=>{let[r2,g,b]=[1,3,5].map(i=>parseInt(hex2.slice(i,i+2),16)/255),M=Math.max(r2,g,b),m=Math.min(r2,
g,b),c=M-m,l=(M+m)/2,s=c?c/(1-Math.abs(2*l-1)):0,h=(c?M===r2?((g-b)/c+6)%6:M===g?(b-r2)/c+2:(r2-g)/c+4:0)*60+deg,k=n=>(n+h/30)%12,v=n=>l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k(n)-
3,9-k(n),1));return"#"+[v(0),v(8),v(4)].map(x=>Math.round(x*255).toString(16).padStart(2,"0")).join("")},LAVAS=Object.fromEntries(Object.entries(LAVA).map(([k,deg])=>[k,new Map(GLOW.
map(c=>[c,turned(c,deg)]))])),worn_=P=>[P.hat,P.rod,P.moai,P.beard].join(),frame=(id,f,o={})=>{if(id==="star-alone"){let d2=layer();return ox=25,oy=30,ITEMS.star(d2,26,14,f),d2}let was=o.
from,k=was?.P?o.mix:1,last=was?.P?._,opts={...o,joined:JOIN[last?.id]?.includes(id)},P=poseAt(id,f,opts);if(k<1){for(let key in REST2)P[key]=lerp2(was.P[key],P[key],ease2(k));A[last.
id].curl&&!A[id].curl&&k<.8&&curl(P,.8-k)}let d=render(P,opts);k<1&&(last.left>5&&last.id!==id&&!opts.joined&&(was.rest??=around(was.P,was.o),pieces2(d,was.rest[0],1-k,!0),pieces2(
d,was.rest[1],1-k)),worn_(was.P)!==worn_(P)&&puff(d,k*5-1,0,18,1.2));let c=LAVAS[o.lava];if(c)for(let i=0;i<d.length;i++)c.has(d[i])&&(d[i]=c.get(d[i]));return d.P=P,d.o=opts,d},THINGS=[
{id:"mug",name:"Mug of lava",use:"drink"},{id:"scroll",name:"Scroll",use:"scribe",says:!0},{id:"marsh",name:"Marshmallow",use:"marshmallow"},{id:"star",name:"Star",use:"toss"},{id:"\
gift",name:"Present",use:SCENES2.gift,gives:"snack"},{id:"book",name:"Book",use:"read"},{id:"shroom",name:"Strange mushroom",use:SCENES2.shroom},{id:"pebble",name:"Sleeping pebble",
gives:"friend"}],JOBS=["hammer","read","think"];PIXEL_MASCOTS.cobble={id:"cobble",name:"Cobble",about:"A small boulder with a big hat",basedOn:{what:"the mascot of Basalt",owner:"t\
he Basalt project"},W:100,H:80,feet:{x:51,y:78},body:{w:34,h:44,over:10,lays:25},turn:"dir",heavy:1,anims:{...Object.fromEntries([...ANIMS,...Object.keys(SOLO)].map(k=>[k,{name:A[k].
name,group:A[k].group,once:!!A[k].once}]))},draw:frame,total:(id,cycles=1)=>id==="star-alone"?48:total(id,cycles),intro:id=>A[id]?.item?14:0,outro:id=>A[id]?.item?14:0,fps:id=>A[id]?
fpsOf(id):16,states:{idle:["idle","idle","sway","stars"],quiet:["idle"],moment:["hatslip","relight","chip","yawn","firefly","twirl","sneeze","glow","cairn","pushups","solo","slam",
"fishing","marshmallow","bubble"],thinking:["think","ponder","deep","guess"],writing:["work","scribe","turbo","juggle","gauge"],tool:["read","search","cast"],subagents:["conduct"],
calling:["tapcall"],thanks:["cheer"],compacting:["quantize","charge","load"],waiting:["wave","ask","knock","tap-foot"],done:["fireworks","hattoss","dance"],failed:["cold","dizzy","\
grumpy","overload"],asleep:["sleep","campfire"],tale:["tale"],waking:["wake","stretch"],tap:["hearts","bow"],tickle:["giggle","pop"],hungry:["rumble","crave","lowfire","plate","tem\
pted"],full:["stuffed","hearts","crystals"],kick:["giggle"],growing:["charge","glow"],hello:["hello"],coin:["coin"],meet:["bow","hearts","wave","dance"],give:["give"],take:["take"],
woozy:["dizzy"],drag:["drag"],shaken:["shaken"],air:["fall"],land:["land"],music:["solo"],scared:["scared"],faint:["ko"],revive:["getup"],leap:["leap"],party:["cheer-all"],hero:["h\
ero"],slip:["slip"],catch:["fish-show"],robbed:["fish-robbed"],stomp:["slam"]},moves:{walk:{id:"walk",speed:1.5},run:{id:"run",speed:3},carry:{id:"carry",speed:3},roll:{id:"roll",speed:A.
roll.speed,level:2},slide:{id:"slide",speed:A.slide.speed||3.5,wear:["santa","frost","woolly"],ice:!0},boulder:{id:"boulder",speed:4.4,hidden:!0},flee:{id:"flee",speed:3,hidden:!0}},
fishes:{first:["fish-bite"],item:"lavafish",at:-34},pranks:{campfire:3,story:3},foods:[{id:"ember",name:"Ember crystal",eat:"eat"},{id:"frost",name:"Frost crystal",eat:"eat"},{id:"\
amethyst",name:"Amethyst",eat:"eat"},{id:"cake",name:"Slice of cake",eat:"cake",skip:!0,rarity:"common"}],things:THINGS,thing:id=>picture2(20,18,l=>ITEMS[id](l,9,16,0)),wear:[{id:"\
plain",name:"Orange hat"},{id:"woolly",name:"Woolly hat",rarity:"common",season:"winter",auto:!1},{id:"frost",name:"Frost hat",rarity:"common",season:"winter",auto:!1},{id:"santa",
name:"Santa hat",rarity:"uncommon",season:"christmas"},{id:"straw",name:"Straw hat",rarity:"uncommon"},{id:"party",name:"Party hat",rarity:"common"},{id:"blue",name:"Apprentice hat",
rarity:"rare"},{id:"tophat",name:"Top hat",rarity:"common"},{id:"miner",name:"Miner helmet",rarity:"rare"},{id:"grey",name:"Pilgrim hat",rarity:"rare"},{id:"flowers",name:"Flowers",
rarity:"rare"},{id:"crown",name:"Crown",rarity:"rare"},{id:"none",name:"No hat",rarity:"rare"},{id:"midnight",name:"Midnight hat",rarity:"rare",season:"newyear"},{id:"meadow",name:"\
Meadow hat",rarity:"uncommon",season:"spring"},{id:"bunny",name:"Hat with ears",rarity:"uncommon",season:"easter"},{id:"maple",name:"Hat of leaves",rarity:"uncommon",season:"autumn"},
{id:"pumpkin",name:"Pumpkin head",rarity:"rare",season:"halloween"},{id:"scarf",name:"Blue scarf",rarity:"common"},{id:"bow",name:"Bow tie",rarity:"common"},{id:"amulet",name:"Amul\
et",rarity:"uncommon"},{id:"beard",name:"Long beard",rarity:"rare"},{id:"oak",name:"Ember staff"},{id:"crook",name:"Lantern staff",rarity:"common"},{id:"flake",name:"Ice staff",rarity:"\
common",season:"winter",auto:!1},{id:"cane",name:"Candy cane",rarity:"uncommon",season:"christmas",auto:!1},{id:"sprout",name:"Living staff",rarity:"uncommon"},{id:"amethyst",name:"\
Amethyst staff",rarity:"rare"},{id:"moon",name:"Moon staff",rarity:"rare"},{id:"heart",name:"Heart staff",rarity:"uncommon",season:"valentine"},{id:"lolly",name:"Ice lolly staff",rarity:"\
uncommon",season:"summer"},{id:"moss",name:"Overgrown",rarity:"epic"},{id:"hood",name:"Hooded knight",rarity:"epic"},{id:"clay",name:"Rock hero",rarity:"legendary"},{id:"disco",name:"\
Disco ball",rarity:"legendary",season:"newyear"},{id:"quartz",name:"Rose crystal",rarity:"epic",season:"valentine"},{id:"cactus",name:"Cactus in bloom",rarity:"epic",season:"spring"},
{id:"chick",name:"Fresh from the egg",rarity:"epic",season:"easter"},{id:"beach",name:"Beach ball",rarity:"epic",season:"summer"},{id:"acorn",name:"Acorn",rarity:"epic",season:"aut\
umn"},{id:"cauldron",name:"Bubbling cauldron",rarity:"legendary",season:"halloween"},{id:"snow",name:"Snowman",rarity:"epic",season:"winter"},{id:"pudding",name:"Christmas pudding",
rarity:"epic",season:"christmas"}],costume:"clay",mouth:[5,15],bald:"none",hot:!0,swim:{sinks:!0,after:"sneeze",say:"Rocks do not float."},crowd:{lava:"scared",green:"scared",rps:"\
laugh",press:"scared",moai:"laugh",space:"scared",dragon:"scared",giant:"scared",melt:"scared",chase:"laugh",party:"dance",joke:"laugh",broom:"laugh",snowball:"laugh"},shake:{bits:[
"#6d6a7a","#8a8494","#4a4756",L1],after:["grumpy","relight"]},slots:SLOTS2,colours:[{id:"lava",name:"Lava",swatch:L1},{id:"blue",name:"Blue flame",swatch:turned(L1,LAVA.blue),rarity:"\
common"},{id:"green",name:"Green flame",swatch:turned(L1,LAVA.green),rarity:"uncommon"},{id:"violet",name:"Violet flame",swatch:turned(L1,LAVA.violet),rarity:"rare"}],dress:(outfit,lava)=>({
outfit,lava}),secrets:[{id:"pass",name:"You shall not pass",hint:"On a bridge, long ago"},{id:"champ",name:"Went the distance",hint:"All those stairs"},{id:"moai",name:"From an isl\
and",hint:"It is, after all, an easter egg"},{id:"sword",name:"The sword in the stone",hint:"Only one can pull it out"},{id:"boulder",name:"The temple of the boulder",hint:"Run",play:SCENES2.
boulder},{id:"broom",name:"The apprentice",hint:"He asked for help with the cleaning"},{id:"saber",name:"An elegant staff",hint:"From a more civilized age"},{id:"snap",name:"All si\
x stones",hint:"Perfectly balanced"},{id:"uphill",name:"One must imagine him happy",hint:"Almost at the top"},{id:"moon",name:"Flew past the moon",hint:"He phones home",play:SCENES2.
moon},{id:"wish",name:"Made a wish",hint:"Catch it before it is gone",play:SCENES2.wish,byHand:!0},{id:"wall",name:"Rock meets wall",hint:"Throw him at the side of the window, hard",
on:"wall",play:SCENES2.wall},{id:"space",name:"Went to space",hint:"Throw him straight up, out of sight",on:"space",play:SCENES2.space},{id:"chase",name:"Stop, thief",hint:"Somebod\
y wants his star",play:SCENES2.chase},{id:"dragon",name:"Met the lodger",hint:"Something lives in the hat"},{id:"melt",name:"Too hot",hint:"It gets warm in there"},{id:"snowball",name:"\
Hit by a snowball",hint:"He needs a winter hat",wear:["santa","frost","woolly"]},{id:"party",name:"Threw a party",hint:"Everybody is invited",play:SCENES2.party},{id:"giant",name:"\
Really big",hint:"He heard you call him small",play:SCENES2.giant},{id:"magic",name:"The scarf trick",hint:"There is always more",play:"scarves"},{id:"joke",name:"Heard a rock joke",
hint:"He has been practising",play:SCENES2.joke},{id:"pebbles",name:"Raining pebbles",hint:"Look up",play:SCENES2.pebbles},{id:"crystals",name:"What is inside",hint:"A crack in the\
 rock"},{id:"lava",name:"The floor is lava",hint:"Everybody else would mind"},{id:"green",name:"Behind you",hint:"Do you hear a fuse?"},{id:"rps",name:"Always the same",hint:"Rock,\
 paper, scissors"},{id:"mount",name:"The fifth one",hint:"There is still room in the mountain"},{id:"press",name:"Under pressure",hint:"What coal turns into"}],achievements:[{id:"m\
ovies",name:"Film night",how:"See all nine famous scenes",when:{secretsOf:["pass","champ","moai","sword","boulder","broom","saber","snap","uphill"]}},{id:"lava-10",name:"Served hot",
how:"Give him 10 mugs of lava",when:{count:"item:mug",of:10}},{id:"marsh-5",name:"Campfire stories",how:"Toast 5 marshmallows",when:{count:"item:marsh",of:5}},{id:"pebble-5",name:"\
Pebble whisperer",how:"Wake 5 sleeping pebbles",when:{count:"item:pebble",of:5}},{id:"cairn-3",name:"Patience of a stone",how:"Watch him stack stones 3 times",when:{count:"anim:cai\
rn",of:3}},{id:"thrown",name:"Rock and throw",how:"Throw him into a wall and into space",when:{secretsOf:["wall","space"]}}],sayings:["Whoever reads this is warm-hearted.","Water t\
he moss one. It gets grumpy.","A smaller model that fits beats a bigger one that swaps.","Good answers cool slowly.","Commit before you experiment.","The bug is in the line you are\
 sure about.","It is a shopping list. Hats, mostly."],little:{names:CREW,w:26,h:28,feet:{x:13,y:26},gap:20,scale:1,speed:26,fps:16,total:(i,state)=>state==="done"?24:32,draw:(i,state,f,o)=>picture2(
26,28,l=>kid(l,13,25,CREW[i%CREW.length],f,{job:{walking:"walk",star:"star",done:"carry",working:JOBS[(i+(f>>7))%3]}[state],hop:state==="walking"||state==="star"?Math.round(2*Math.
abs(Math.sin(f/2))):0,face:o.dir,mood:state==="happy"||state==="done"?"happy":0}))}},PIXEL_MASCOTS.cobble.acts=[{id:"quake",name:"Shake the ground",play:async s=>{let p=s.pet,on=s.
ground,y=p.y,x=p.x,high=Math.min(110*s.u,y-p.high-8);s.show(x,y),s.set("fall"),await s.carry(460,t=>{p.y=y-high*(1-(1-t)**2)}),await s.carry(240,t=>{p.y=y-high*(1-t*t)}),s.land(on,
x),s.quake(1.4),s.burst(x,y-3*s.u,["#8b8c99","#6f707c",L1],18,80,s.u*2),await s.play("land"),await s.play("slam")}},{id:"roll",name:"Roll along",play:async s=>{let g=s.ground,x=s.pet.
x,off=s.danger(()=>s.pet.x,14*s.u);await s.walk(x<(g.x0+g.x1)/2?g.x1:g.x0,"roll"),off(),await s.play("dizzy")}},{id:"boulder",name:"Be the boulder",play:SCENES2.boulder},{id:"load",
name:"Load a model",play:async s=>{await s.play("charge"),await s.play("load"),await s.play("quantize")}},{id:"magic",name:"Juggle sparks",play:"juggle"},{id:"campfire",name:"Light\
 a campfire",play:async s=>{await s.prank("campfire")||await s.play("marshmallow")}}];{let again=(l,what)=>Object.fromEntries(l.map(f=>[f,what])),ROCK2=[[480,200,1],[1150,300,.6],[
2400,500,.3]],word2=(k,at,d,a2,b,o={})=>k.chip(at,d,[[0,a2],[1,b]],{w:k.throat(130,ROCK2,.4),arp:[1,1,.92],env:k.DOWN,...o}),gravel=(k,at,n,g=.3)=>Array.from({length:n},(_,i)=>k.chip(
at+i*.042,.025,[5200,3100,6900,4100][i%4],{w:"metal",env:k.FADE,g:g*(1-i/n/1.4)}));PIXEL_MASCOTS.cobble.sounds={hello:"hello",make:{hello:k=>k.mix([word2(k,0,.13,98,117),word2(k,.16,
.24,147,98),gravel(k,.05,3,.15)]),laugh:k=>k.mix([0,1,2,3].map(i=>[word2(k,i*.125,.08,165-i*8,117),gravel(k,i*.125+.03,1,.2)]).flat(),{loud:.9}),grunt:k=>k.mix([word2(k,0,.17,110,82,
{arp:[1,.84]}),gravel(k,.05,3,.2)],{loud:.85}),wah:k=>k.mix(word2(k,0,.3,262,131,{vib:[14,1.2]}),{loud:.85}),yawn:k=>k.mix([k.chip(0,.9,[[0,87],[.35,139],[1,62]],{w:k.throat(130,ROCK2,
.4),arp:[1,1,.92],env:k.SWELL}),gravel(k,.3,8,.1)],{loud:.75}),thud:k=>k.mix([k.chip(0,.32,[[0,175],[.3,60],[1,30]],{w:k.TRI,g:2,env:k.DOWN}),k.chip(0,.4,[[0,3600],[.2,1200],[1,260]],
{w:"noise",env:k.FADE}),gravel(k,.2,7,.35)],{loud:1.1}),thump:k=>k.mix([k.chip(0,.16,[[0,160],[1,45]],{w:k.TRI,g:1.7,env:k.DOWN}),k.chip(0,.08,1500,{w:"noise",env:k.FADE}),gravel(k,
.06,4)],{loud:.9}),magic:k=>k.mix([k.chip(0,.26,[[0,196],[1,1568]],{duty:.125,arp:[1,1.5],env:[[0,.2],[1,.8]]}),[84,88,91,96,100,103].map((n,i)=>k.chip(.26+i*.05,.1,k.note(n),{duty:.5,
env:k.FADE,g:.7}))],{loud:.75,echo:[.14,.35]}),gem:k=>k.mix([91,98].map((n,i)=>k.chip(i*.06,.16,k.note(n),{duty:.25,env:k.FADE})),{loud:.55,echo:[.12,.3]}),chip:k=>k.mix(gravel(k,0,
6,.7),{loud:.55}),munch:k=>k.mix([gravel(k,0,3,.8),word2(k,0,.05,98,82,{g:.5})],{loud:.6}),steam:k=>k.mix(k.chip(0,.32,[[0,7e3],[1,11e3]],{w:"noise",env:k.FADE}),{loud:.5}),sneeze:k=>k.
mix([word2(k,0,.36,87,196,{env:[[0,.1],[1,.9]]}),k.chip(.42,.26,[[0,9e3],[1,900]],{w:"noise",env:k.FADE,g:1.1}),word2(k,.42,.13,262,110),gravel(k,.55,7,.4)]),rocket:k=>k.mix([[0,523],
[.12,659],[.24,784]].map(([t,f])=>[k.chip(t,.1,[[0,f],[1,f*2.2]],{duty:.25,g:.6}),k.chip(t+.1,.2,[[0,9e3],[1,1500]],{w:"noise",env:k.FADE,g:.6})]).flat(),{loud:.7}),sad:k=>k.mix([word2(
k,0,.2,147,131),word2(k,.24,.42,123,78,{vib:[7,.5]})],{loud:.8}),roar:k=>k.mix([k.chip(0,.8,[[0,110],[.3,165],[1,55]],{duty:.25,arp:[1,.75,1.12],env:k.SWELL}),k.chip(.1,.7,[[0,900],
[.4,2600],[1,500]],{w:"noise",env:k.SWELL,g:.8})],{loud:1})},cues:{hello:{6:"hello"},wave:{4:"hello"},ask:{4:"hello"},bow:{8:"hello"},giggle:{1:"laugh",24:"laugh"},hearts:{1:"gem"},
pop:{8:"pop"},chip:{12:"chip",34:"laugh"},cast:{8:"magic"},twirl:{4:"whoosh"},relight:{12:"gem"},glow:{8:"gem"},crystals:{10:"gem",26:"gem"},quantize:{20:"thump"},gauge:{6:"gem"},bubble:{
58:"pop"},slam:{10:"grunt",23:"thud"},land:{0:"thump"},fall:{1:"wah"},drag:{1:"grunt"},shaken:{1:"wah"},knock:again([1,13],"knock"),"tap-foot":again([4,16],"knock"),pushups:{6:"gru\
nt",30:"grunt"},yawn:{7:"yawn"},stretch:{8:"yawn"},wake:{8:"wah",22:"thump"},sneeze:{1:"sneeze"},grumpy:{15:"steam",39:"steam"},overload:{10:"steam",40:"steam"},dizzy:{2:"sad"},cold:{
2:"sad"},eat:again([12,22,32],"munch"),stuffed:{8:"grunt"},rumble:{10:"tummy"},coin:{38:"coin"},fireworks:{5:"rocket",44:"laugh"},hattoss:{6:"hop"},dance:{2:"laugh"},"cheer-all":{2:"\
laugh"},hero:{4:"fanfare"},scared:{1:"wah"},ko:{2:"wah",20:"thud"},slip:{1:"wah",26:"thump"},leap:{3:"hop"},charge:{4:"magic"},dragon:{40:"roar"},"fish-robbed":{6:"sad"}}}}})(HOME);
(function(globalThis2,module){(root=>{let INK3="#1d1638",CREAM="#fbf5ea",PINK="#ff8fb1",GOLD2="#ffc94d",VIO="#a970ff",IND="#6366f1",TEAL="#33d6c6",KINDS3=["#a78bfa","#22d3ee","#34d\
399","#fbbf24","#f472b6"],layer=()=>new Array(3536).fill(null),get=(l,x,y)=>x<0||y<0||x>=68||y>=52?null:l[y*68+x],put2=(l,x,y,c)=>{x=Math.round(x),y=Math.round(y),x>=0&&y>=0&&x<68&&
y<52&&(l[y*68+x]=c)},rect=(l,x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put2(l,x+i,y+j,c)},from=v=>Math.max(0,Math.floor(v)),till=(v,max)=>Math.min(max-1,Math.ceil(v)),ell=(l,cx2,cy2,rx,ry,c)=>{
let p=Math.abs(rx),q=Math.abs(ry),x1=till(cx2+p,68),y1=till(cy2+q,52);for(let y=from(cy2-q);y<=y1;y++)for(let x=from(cx2-p);x<=x1;x++)((x-cx2)/rx)**2+((y-cy2)/ry)**2<=1&&put2(l,x,y,
c)},poly=(l,pts,c)=>{let xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=from(Math.min(...xs)),x1=till(Math.max(...xs),68),y1=till(Math.max(...ys),52);for(let y=from(Math.min(...ys));y<=
y1;y++)for(let x=x0;x<=x1;x++){let on=!1;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let[a2,b]=pts[i],[d,e2]=pts[j];b>y!=e2>y&&x<(d-a2)*(y-b)/(e2-b)+a2&&(on=!on)}on&&put2(l,x,y,
c)}},line2=(l,x0,y0,x1,y1,c,t=1)=>{let n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)rect(l,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),t,t,c)},art=(l,x,y,rows,pal)=>rows.
forEach((r2,j)=>[...r2].forEach((k,i)=>{pal[k]&&put2(l,x+i,y+j,pal[k])})),hex=h=>{let c=h.length===4?"#"+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h;return[1,3,5].map(i=>parseInt(c.slice(i,i+2),
16))},mix3=(a2,b,t)=>{let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,"0")).join("")},EDGE="#352a6b",TAU2=Math.PI*2,wave=(f,n=1,o=0)=>Math.
sin(TAU2*(f*n/48+o));function stamp(dst,src,o={}){let s=src;if(o.dx||o.dy||o.shear||(o.sx??1)!==1){s=layer();let cx2=o.cx??28,g=o.ground??43;for(let y=0;y<52;y++)for(let x=0;x<68;x++){
let yy=y-Math.round(o.dy||0),xx=x-Math.round(o.dx||0)-Math.round((g-y)*(o.shear||0)),v=get(src,Math.round(cx2+(xx-cx2)/(o.sx??1)),yy);v&&put2(s,x,y,v)}}let out=s.slice();if(o.shade!==
!1)for(let y=0;y<52;y++)for(let x=0;x<68;x++){let c=get(s,x,y);c&&(!get(s,x,y+1)||!get(s,x,y+2)&&!(o.thin&&o.thin[y*68+x])||!get(s,x+1,y)&&!(o.thin&&o.thin[y*68+x])?out[y*68+x]=mix3(
c,"#2a1f66",.3):(!get(s,x,y-1)||!get(s,x-1,y-1))&&(out[y*68+x]=mix3(c,"#ffffff",.42)))}if(o.ink!==!1)for(let y=0;y<52;y++)for(let x=0;x<68;x++)!get(s,x,y)&&(get(s,x-1,y)||get(s,x+1,
y)||get(s,x,y-1)||get(s,x,y+1))&&put2(dst,x,y,o.ink||EDGE);for(let i=0;i<out.length;i++)out[i]&&(dst[i]=out[i])}let shadow=(d,cx2,w)=>{for(let x=Math.round(cx2-w);x<=cx2+w;x++)get(
d,x,45)||put2(d,x,45,"#00000055"),Math.abs(x-cx2)<w-2&&!get(d,x,46)&&put2(d,x,46,"#00000055")};function eyes(d,xl,xr,y,mode,look2=0,ink2=INK3){for(let x of[xl,xr])if(mode==="open")
rect(d,x+look2,y,2,4,ink2),put2(d,x+look2,y,"#fff");else if(mode==="angry"){rect(a,cx-2+Math.round(lx),cy,3,3,INK3),put2(a,cx-2+Math.round(lx),cy,"#fff");for(let j=-5;j<4;j++)for(let i=-5;i<=
5;i++){let m=-1.9-i*.55;get(e,cx+i,cy+j)&&j<m&&put2(a,cx+i,cy+j,j>m-1.1?INK3:mix3(col,"#2a1f66",.12))}}else if(mode==="mask"||mode==="maskR")for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)
Math.hypot(i,j)<=r+.3&&put2(a,cx+i,cy+j,Math.hypot(i+.5,j+.4)>r-1.3||j<-1-(mode==="maskR"?-i:i)*.5?INK3:"#ffffff");else if(mode==="wide")rect(d,x-1,y-1,4,5,"#fff"),rect(d,x+look2,y,
2,3,ink2);else if(mode==="shut")rect(d,x-1,y+2,4,1,ink2);else if(mode==="sleep")put2(d,x-1,y+2,ink2),rect(d,x,y+3,2,1,ink2),put2(d,x+2,y+2,ink2);else if(mode==="happy")put2(d,x-1,y+
2,ink2),rect(d,x,y+1,2,1,ink2),put2(d,x+2,y+2,ink2),put2(d,x-1,y+3,ink2),put2(d,x+2,y+3,ink2);else if(mode==="cross")for(let[i,j]of[[0,0],[2,0],[1,1],[0,2],[2,2]])put2(d,x-1+i,y+j,
ink2)}let blink=f=>f%48===30||f%48===31||f%48===35?"shut":"open",MODE={idle:blink,think:blink,work:blink,done:()=>"happy",stuck:()=>"cross",sleep:()=>"sleep"},star=(d,x,y,r2,c)=>{x=
Math.round(x),y=Math.round(y);for(let i=-r2;i<=r2;i++)put2(d,x+i,y,c),put2(d,x,y+i,c);if(r2>1)for(let i of[-1,1])for(let j of[-1,1])put2(d,x+i,y+j,c);r2>2&&put2(d,x,y,"#fff")},mini=(d,x,y,c,back2)=>{
x=Math.round(x),y=Math.round(y);let l=layer();rect(l,x,y,5,7,back2?c:CREAM),stamp(d,l,{shade:!1}),back2?(rect(d,x+1,y+1,3,5,mix3(c,"#ffffff",.35)),put2(d,x+2,y+3,c)):(put2(d,x+2,y+
2,c),rect(d,x+1,y+3,3,1,c),put2(d,x+2,y+4,c))};function zzz(d,f,x,y){let z=["###","..#",".#.","#..","###"];for(let o of[0,24]){let k=(f+o)%48;k>40||art(d,x+Math.round(k/6+wave(k,2)*
1),y-Math.round(k/4),glyph(k>18?["####","..#.",".#..","####"]:z),{"#":k>32?"#6c6799":"#cfc8ff"})}}let confetti=(d,f,cx2,cy2)=>{let k=f%24;for(let i=0;i<16;i++){let a2=i*2.4,v=9+i*7%
8,t=k/24,x=cx2+Math.cos(a2)*v*Math.sqrt(t)*1.5,y=cy2-8*Math.sqrt(t)+Math.sin(a2)*v*.7*Math.sqrt(t)+20*t*t;if(t<.92)for(let j=0;j<=i%2;j++)get(d,Math.round(x)+j,Math.round(y))||put2(
d,x+j,y,KINDS3[i%5])}},puff=(d,f,x,y)=>{let k=f%24;if(k<16)for(let[a2,b]of[[0,0],[4,1],[-4,1]]){let r2=k/8;rect(d,x+a2,y+b-k/2.5,2-(r2>1.4?1:0),2-(r2>1.4?1:0),"#9a94c4")}},sweat=(d,f,x,y)=>{
let k=f%24;k<18&&(put2(d,x,y+k/5,"#7fdcff"),rect(d,x-1,y+1+k/5,2,2,"#7fdcff"),put2(d,x-1,y+1+k/5,"#fff"))};function santa(d,cx2,y,w,o={}){let cone2=layer(),h=w*(o.tall||.62),s=o.sway||
0;poly(cone2,[[cx2-w/2+1,y],[cx2-w/5,y-h*.8],[cx2+w/6,y-h],[cx2+w/2+1,y-h*.62+s],[cx2+w/2+3,y-h*.3+s],[cx2+w/3,y-h*.5],[cx2+w/2-1,y]],"#e8374a"),stamp(d,cone2);let pom=layer();ell(
pom,Math.round(cx2+w/2+2),Math.round(y-h*.12+s),2.1,2.1,"#ffffff"),stamp(d,pom);let brim=layer();rect(brim,Math.round(cx2-w/2),Math.round(y-1),Math.round(w)+1,2,"#ffffff"),rect(brim,
Math.round(cx2-w/2),Math.round(y+1),Math.round(w)+1,1,"#c9cbe6"),stamp(d,brim,{shade:!1})}let GREEN="#34d399",SUIT=null,GREY="#a7a3b8",PAPER="#fffaf0",FLOOR=48,kind=i=>KINDS3[(Math.
floor(i)%5+5)%5],arc=p=>Math.sin(Math.PI*Math.max(0,Math.min(1,p))),ramp=(f,a2,b)=>Math.max(0,Math.min(1,(f-a2)/(b-a2))),hash=(x,y)=>{let v=Math.sin(x*12.9898+y*78.233)*43758.5453;
return v-Math.floor(v)},bands=f=>(x,y)=>kind((x*.8+y*.5-f*50/48+500)/10),SKIN=(x,y)=>SUIT?SUIT.fill(x,y,AT):GREEN,AT={k:"body",x:0,y:0},part=(k,x=0,y=0,tail2)=>{AT={k,x:Math.round(
x),y:Math.round(y),tail:tail2}},bare=()=>!SUIT||SUIT.bare,tinge=(c,k)=>k>=1?c:(x,y)=>mix3(SKIN(x,y),c(x,y),Math.max(0,k)),block=(d,x,y,w,h,c)=>{let l=layer();rect(l,Math.round(x),Math.
round(y),w,h,c),stamp(d,l)},flat=(d,x,y,w,h,c)=>{let l=layer();rect(l,Math.round(x),Math.round(y),w,h,c),stamp(d,l,{shade:!1})},BACK=!1,glyph=rows=>BACK?rows.map(r2=>[...r2].reverse().
join("")):rows,word=(d,a2,b,draw3)=>{let l=layer();draw3(l),l.forEach((c,i)=>{c&&put2(d,BACK?a2+b-i%68:i%68,Math.floor(i/68),c)})},UP=!1,upright=rows=>UP?[...rows].reverse():rows,heart=(d,x,y,age=9,left=9)=>{
x=Math.round(x),y=Math.round(y);let n=Math.min(age,left);n<=0||(art(d,x,y,upright(n<2?[".....",".....","..#..",".....","....."]:n<3?[".....",".#.#.",".###.","..#..","....."]:[".#.#\
.","#####","#####",".###.","..#.."]),{"#":"#ff6b9d"}),n>=3&&put2(d,x+1,y+(UP?3:1),"#ffd0e0"))},circ=(l,x,y,r2,c)=>{x=Math.round(x),y=Math.round(y);for(let j=-Math.ceil(r2);j<=r2+1;j++)
for(let i=-Math.ceil(r2);i<=r2+1;i++)i*i+j*j<=r2*r2+r2*.9&&put2(l,x+i,y+j,c)},balloon=(d,k,x,y,w,h,c,inside,ax=.8,ay=1)=>{let b=ease2(ramp(k,0,.55));if(b<=0)return;let u=Math.max(3,
Math.round(w*b)),v=Math.max(3,Math.round(h*b));bubble(d,Math.round(x+(w-u)*ax),Math.round(y+(h-v)*ay),u,v,c);let i=ramp(k,.55,1);if(i>0){let l=layer();inside(l),l.forEach((q,n)=>{q&&
Math.hypot(n%68-x-w/2,Math.floor(n/68)-y-h/2)<i*w*.7&&(d[n]=q)})}},bubble=(d,x,y,w,h,c=PAPER)=>{let l=layer();rect(l,x+1,y,w-2,h,c),rect(l,x,y+1,w,h-2,c),stamp(d,l,{shade:!1})};function eye(a2,cx2,cy2,mode,lx2,ly,col2,r2=4.3){
let e2=layer();if(ell(e2,cx2,cy2,r2,r2,mode==="shut"||mode==="sleep"||mode==="happy"?mix3(col2,"#ffffff",.12):PAPER),stamp(a2,e2),cx2=Math.round(cx2),cy2=Math.round(cy2),mode==="op\
en"||mode==="half"){let q=v=>Math.max(-2,Math.min(2,Math.round(v*1.6))),x=cx2-1+q(lx2),y=cy2-1+q(ly);if(rect(a2,x,y,3,3,INK3),put2(a2,x,y,"#fff"),mode==="half")for(let j=-4;j<0;j++)
for(let i=-4;i<=4;i++)get(e2,cx2+i,cy2+j)&&put2(a2,cx2+i,cy2+j,mix3(col2,"#2a1f66",j===-1?.5:.1))}else if(mode==="angry"){rect(a2,cx2-2+Math.round(lx2),cy2,3,3,INK3),put2(a2,cx2-2+
Math.round(lx2),cy2,"#fff");for(let j=-5;j<4;j++)for(let i=-5;i<=5;i++){let m=-1.9-i*.55;get(e2,cx2+i,cy2+j)&&j<m&&put2(a2,cx2+i,cy2+j,j>m-1.1?INK3:mix3(col2,"#2a1f66",.12))}}else if(mode===
"mask"||mode==="maskR")for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)Math.hypot(i,j)<=r2+.3&&put2(a2,cx2+i,cy2+j,Math.hypot(i+.5,j+.4)>r2-1.3||j<-1-(mode==="maskR"?-i:i)*.5?INK3:"#ff\
ffff");else if(mode==="wide")rect(a2,cx2-1+Math.round(lx2),cy2-1,2,3,INK3),put2(a2,cx2-1+Math.round(lx2),cy2-1,"#fff");else if(mode==="happy")for(let[i,j]of[[-3,1],[-2,0],[-1,-1],[
0,-1],[1,-1],[2,0],[3,1]])put2(a2,cx2+i,cy2+j,INK3);else if(mode==="cross")for(let i=-2;i<=2;i++)put2(a2,cx2+i,cy2+i,INK3),put2(a2,cx2+i,cy2-i,INK3);else if(mode==="love")for(let[i,
j]of[[-2,-1],[-1,-2],[0,-1],[1,-2],[2,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[0,2],[-1,-1],[1,-1]])put2(a2,cx2+i,cy2+j,"#ff4f86");else if(mode==="shut")rect(a2,cx2-
3,cy2+1,7,1,INK3);else for(let[i,j]of[[-3,0],[-2,1],[-1,2],[0,2],[1,2],[2,1],[3,0]])put2(a2,cx2+i,cy2+j,INK3)}let disc=(l,x,y,w)=>{let r2=w/2;for(let j=Math.floor(y-r2);j<=y+r2;j++)
for(let i=Math.floor(x-r2);i<=x+r2;i++)(i+.5-x)**2+(j+.5-y)**2<=r2*r2+.15&&put2(l,i,j,1)};function tail(l,P,sx,sy,cx2,cy2,r2=7.4,w0=5,w1=2.6){let u=P.uncurl||0,c=Math.round((P.curl||
0)*3)/3,pts=[],bez=(q,n)=>{for(let i=0;i<=n;i++){let t=i/n,v=1-t;pts.push([0,1].map(k=>v**3*q[0][k]+3*v*v*t*q[1][k]+3*v*t*t*q[2][k]+t**3*q[3][k]))}};if(P.hang){let s=P.swing||0;bez(
[[sx,sy],[sx+7,sy+3],[sx+13,sy-2],[sx+11+s*.3,sy-11]],60),bez([[sx+11+s*.3,sy-11],[sx+9.5+s*.6,sy-18],[sx+10+s,sy-24],[sx+13+s,sy-24]],60),bez([[sx+13+s,sy-24],[sx+17+s,sy-24],[sx+
17+s,sy-19],[sx+13.5+s,sy-20]],48)}else if(P.tail==="sweep"){let s=Math.round(P.swish||0);bez([[sx,sy],[sx+5,sy+5],[sx+8,45],[sx+13+s,45]],60),bez([[sx+13+s,45],[sx+17+s,45],[sx+19+
s,43],[sx+18+s,41]],20)}else{bez([[sx,sy],[sx+5,sy+1.5],[cx2-4,cy2+r2+.3],[cx2,cy2+r2]],50);let turn=Math.PI*(2.15+c*.32-u*1.25),k=(r2-1.7)/(Math.PI*2.3)*(1-u*.7);for(let i=0;i<=120;i++){
let g=turn*i/120;pts.push([cx2+Math.cos(Math.PI/2-g)*(r2-k*g),cy2+Math.sin(Math.PI/2-g)*(r2-k*g)])}}if(P.tailTo){let[tx,ty,k,how]=P.tailTo,n=pts.length-1,q=how==="case"?[[sx,sy],[sx+
8,sy-1],[tx+Math.max(-1,(58-tx)*.7),ty-13],[tx,ty]]:how==="rope"?[[sx,sy],[sx+7,sy+1],[tx-8,ty-2+(P.swing||0)],[tx,ty]]:[[sx,sy],[sx+17,sy+3],[sx+13,Math.min(ty-7,sy-12)],[tx,ty]];
pts.forEach((p,i)=>{let t=i/n,v=1-t;for(let j of[0,1])p[j]+=(v**3*q[0][j]+3*v*v*t*q[1][j]+3*v*t*t*q[2][j]+t**3*q[3][j]-p[j])*k})}return pts.forEach(([x,y],i)=>disc(l,x,y,w0+(w1-w0)*
Math.min(1,1.35*i/(pts.length-1)))),pts}function lights(a2,pts,f){let len=3,n=0;for(let i=30;i<pts.length*.8;i++){let[x,y]=pts[i],[u,v]=pts[i-1],m=Math.hypot(x-u,y-v)||1,q=3.1-i/pts.
length*1.2,ox=x-(y-v)/m*-q*-1,oy=y+(x-u)/m*q;if(len+=m,len>6.5&&n<6){len=0;let c=kind(n),on=(n+Math.floor(f/8))%3!==0;flat(a2,Math.round(ox-.5),Math.round(oy-.5),2,2,on?mix3(c,"#ff\
ffff",.15):mix3(c,"#1d1638",.5)),on&&put2(a2,Math.round(ox-.5),Math.round(oy-.5),"#fff"),n++}}}let armS=(P,sh=SHORT,ox=0,oy=0)=>{let l=layer(),[x,y]=P.paw.map(Math.round),sy=38+sh,
b=x<24?Math.max(0,Math.min(1,(39-y)/4)):0,m=[(31+x+2)/2,(sy+y+1)/2],e2=[m[0]+(Math.min(24,x+9)-m[0])*b,m[1]+(42-m[1])*b];return line2(l,31+ox,sy+oy,Math.round(e2[0])+ox,Math.round(
e2[1])+oy,1,3),line2(l,Math.round(e2[0])+ox,Math.round(e2[1])+oy,x+1+ox,y+1+oy,1,3),rect(l,x+ox,y+oy,5,4,2),l},paintArm=(l,fill)=>(l.forEach((v,i)=>{if(v){let c=fill(i%68,Math.floor(
i/68));l[i]=v===1?mix3(c,"#2a1f66",.2):c}}),l),SHORT=3;function side(a2,P,f,o){let fill=P.fill||SKIN,paint2=(l,m=0)=>(l.forEach((v,i)=>{if(v===1){let c=fill(i%68,Math.floor(i/68));
l[i]=m?mix3(c,"#2a1f66",m):c}}),l),br=P.br||0,hx=26+(P.hx||0),low=P.low||0,sh=Math.max(0,SHORT-low*.6),hy=28+sh+(P.hy||0)+br,bob=P.bob||0,fat=P.fat||0,dn=low+bob+sh,leg=(x,i,far)=>{
part("leg",x,sh);let l=layer(),up=0,dx=0;if(P.walk!==void 0){let p=(P.walk/8+i*.5)%1;dx=Math.round(p<.5?-3.5+14*p:3.5-14*(p-.5)),up=p<.5?0:p<.62||p>.9?1:2}P.paddle&&(dx=Math.round(
2*wave(f,4,i*.27)),up=i?1:0),!i&&!far&&P.tap&&(up+=P.tap),low>2.4?rect(l,x-2,45,7,3,1):(line2(l,x,38+sh+Math.min(bob,1),x+dx*.6,Math.max(38+sh,42-up),1,4),rect(l,x-2+dx,45-up,7,3,1)),
stamp(a2,paint2(l,far?.3:0)),low<=2.4&&(put2(a2,x+1+dx,47-up,EDGE),SUIT?.leg&&SUIT.leg(a2,x,x+dx,38+sh,45-up))};leg(45,0,!0),P.paw?stamp(a2,paintArm(armS(P,sh),fill)):leg(34,1,!0),
SUIT?.back&&!P.onBack&&SUIT.back(a2,40,28+dn,f,!1);let pre=a2.slice(),b=layer();ell(b,38,35+dn,10.4+fat*.7,6.8+fat-low*.2,1),poly(b,[[hx+2,hy],[35,27.5+dn],[41,30+dn],[39,40+dn],[29,
39+dn]],1);for(let[x,y]of[[39,27],[43,28],[46,31]])rect(b,x,y+dn-Math.round(fat),2,3,1);let tl=layer(),pts=tail(tl,P,44,35+dn,56,30+dn+(P.ty||0));tl.forEach((v,i)=>{v&&(b[i]=1)}),part(
"body",0,dn,tl),stamp(a2,paint2(b),{thin:tl}),SUIT?.over?.(a2,0,dn,pts,!1,f),o.lights&&lights(a2,pts,f);for(let[x,y]of[[38,31],[42,31],[45,35],[39,35]])SUIT?.smooth||rect(a2,x,y+dn,
2,2,mix3(fill(x,y),"#2a1f66",.26));if(bare())for(let x=32;x<44;x++)put2(a2,x,39+dn,mix3(fill(x,39),"#fff3c4",.85)),x>32&&x<43&&put2(a2,x,40+dn,mix3(fill(x,40),"#fff3c4",.85));leg(30,
0,!1),leg(41,1,!1);let over2=()=>{P.over=a2.map((c,i)=>c!==pre[i])},neck=NECKS[o.neck];if(neck&&neckOn(a2,neck[P.turn?"f":"s"],hx+(P.turn?1+4*P.turn:0),hy+(P.turn?1:0),P,f),P.turn){
frontHead(a2,P,f,o,Math.round(hx+1+4*P.turn),Math.round(hy+1),fill,paint2,6+2*P.turn),over2();return}part("head",hx,hy);let flatTop=(P.helmet||P.cap||P.phones)&&P.worn||o.hat&&!P.xmas&&
!P.antlers&&!P.onBack||P.xmas&&P.worn,h=layer();if(poly(h,(flatTop?[[-4,-4],[4,-7],[9,-5],[11,-1],[9.5,3],[6,5.6],[0,5]]:[[-4,-3],[1,-7],[7,-12],[9,-11],[10,-6],[11,-1],[9.5,3],[6,
5.6],[0,5]]).map(([x,y])=>[hx+x,hy+y]),1),ell(h,hx,hy,8.6,6.4,1),stamp(a2,paint2(h)),SUIT?.face?.(a2,h,hx,hy,7.6),eye(a2,hx,hy-1,look(P.eye),P.lx,P.ly,fill(hx,hy-1)),!hushed(P.mouth))
if(P.mouth==="smile")rect(a2,Math.round(hx-7),Math.round(hy+4),9,1,INK3);else if(P.mouth==="yawn"){let j=layer();ell(j,hx-3,hy+6.5,5.6,3.2,1),stamp(a2,paint2(j)),rect(a2,Math.round(
hx-7),Math.round(hy+3),8,4,INK3),rect(a2,Math.round(hx-5),Math.round(hy+5),5,2,"#e8507a")}else mouth2(a2,hx-4,hy+4,P.mouth);P.blush!==!1&&!SUIT?.mask&&(rect(a2,Math.round(hx+4),Math.
round(hy+3),3,1,PINK),P.blush===2&&rect(a2,Math.round(hx+5),Math.round(hy+2),2,1,PINK)),specs(a2,o,[[hx,hy-1]],hx+10),over2(),P.head=[hx,hy]}function mouth2(a2,x,y,m){x=Math.round(
x),y=Math.round(y);let p=(i,j,c=INK3)=>put2(a2,x+i,y+j,c);if(m!=="none"){if(m==="grit"){rect(a2,x-3,y-1,7,3,INK3);for(let i=-2;i<3;i+=1)i%2===0?rect(a2,x+i,y,1,1,"#fff"):rect(a2,x+
i,y,1,1,"#cfd3ea");return}if(m==="flat")for(let i=-2;i<3;i++)p(i,0);else if(m==="dot")p(-1,0),p(0,0);else if(m==="sad"){p(-3,1);for(let i=-2;i<3;i++)p(i,0);p(3,1)}else if(m==="open")
rect(a2,x-2,y-1,4,3,INK3),rect(a2,x-1,y,2,1,"#e8507a");else if(m==="yawn")rect(a2,x-3,y-1,6,5,INK3),rect(a2,x-2,y+1,4,2,"#e8507a");else if(m==="grin"){for(let i=-3;i<5;i++)p(i,-1);
for(let i=-2;i<4;i++)p(i,0,"#e8507a");for(let i=-1;i<3;i++)p(i,1)}else if(m==="blep"){for(let i=-3;i<3;i++)p(i,0);p(3,-1),p(-1,1,"#ff6b8f"),p(0,1,"#ff6b8f"),p(-1,2,"#ff6b8f"),p(0,2,
"#ff6b8f")}else{for(let i=-3;i<3;i++)p(i,0);p(3,-1)}}}function front(a2,P,f,o){let fill=P.fill||SKIN,paint2=l=>(l.forEach((v,i)=>{v===1&&(l[i]=fill(i%68,Math.floor(i/68)))}),l),br=P.
br||0,hy=31+(P.hy||0)+br,hx=32+(P.hx||0);if(!P.headOnly){if(!P.notail){let t=layer(),pts=tail(t,P,36,42,46.5,37,6,4.4,2.4);part("body",0,0,t),stamp(a2,paint2(t),{thin:t}),SUIT?.over?.(
a2,0,0,pts,"tail",f),o.lights&&lights(a2,pts,f)}SUIT?.back&&SUIT.back(a2,32,38,f,!0),P.pre=a2.slice(),P.pawR&&P.back&&armF(a2,1,P.pawR,paint2);let b=layer();part("belly"),ell(b,32,
41,8,6,1),stamp(a2,paint2(b)),SUIT?.over?.(a2,0,0,null,"belly");let y=layer();bare()&&(ell(y,32,42.5,4.4,4.2,mix3(fill(32,43),"#fff3c4",.75)),stamp(a2,y,{ink:!1,shade:!1})),part("l\
eg");let l=layer();rect(l,24,46,6,2,1),rect(l,35,46,6,2,1),stamp(a2,paint2(l)),NECKS[o.neck]&&neckOn(a2,NECKS[o.neck].f,hx,hy,P,f)}frontHead(a2,P,f,o,hx,hy,fill,paint2),P.pre&&(P.over=
a2.map((c,i)=>c!==P.pre[i]&&!P.armPix?.[i])),P.pre=void 0}let armF=(a2,s,[x,y],paint2)=>{let l=layer();return line2(l,32+s*6-1,40,x+1,y+1,1,3),rect(l,Math.round(x),Math.round(y),4,
4,1),stamp(a2,paint2(l)),l},restF=s=>[32+s*9-2,44],raised=(s,r2)=>lerp3(restF(s),[32+s*(13+2*r2)-2,37-r2*3],Math.min(1,Math.max(0,r2)/.6));function frontHead(a2,P,f,o,hx,hy,fill,paint2,gap=9){
part("head",hx,hy);let h=layer();o.hat||poly(h,[[hx-7,hy-4],[hx-4,hy-10],[hx-1,hy-14],[hx+2,hy-14],[hx+5,hy-10],[hx+8,hy-4]],1),ell(h,hx,hy,gap+2,7.4,1),stamp(a2,paint2(h)),SUIT?.face?.(
a2,h,hx,hy-2,gap+6),o.hat||line2(a2,hx,hy-11,hx,hy-7,mix3(fill(hx,hy-9),"#ffffff",.4));for(let s of[-1,1]){let e2=look(P.eyes?P.eyes[(s+1)/2]:P.eye);eye(a2,hx+s*gap,hy-3,e2==="mask"&&
s>0?"maskR":e2,P.l2&&s>0?P.l2[0]:P.lx,P.l2&&s>0?P.l2[1]:P.ly,fill(hx+s*9,hy-3),4.4)}if(SUIT?.mask||(put2(a2,hx-2,hy,mix3(fill(hx,hy),INK3,.5)),put2(a2,hx+2,hy,mix3(fill(hx,hy),INK3,
.5))),hushed(P.mouth)||(P.mouth==="smile"||P.mouth==="grin"?rect(a2,hx-2,hy+4,5,1,INK3):mouth2(a2,hx,hy+4,P.mouth)),!SUIT?.mask)for(let s of[-1,1])rect(a2,hx+s*6-(s<0?1:0),Math.round(
hy+3),2,1,PINK);specs(a2,o,[[hx-gap,hy-3],[hx+gap,hy-3]]),part("arm");for(let s of[-1,1]){let r2=s<0?P.armL:P.armR,own2=s<0?P.pawL:P.pawR;if(P.paws){let l2=layer();rect(l2,hx+(s<0?
-9:6),P.paws,4,4,1),stamp(a2,paint2(l2));continue}if(own2){!P.late&&!(s>0&&P.back)&&armF(a2,s,own2,paint2);continue}if(r2!==void 0&&r2>.04){armF(a2,s,raised(s,r2),paint2);continue}
if(P.headOnly)continue;part("sleeve");let l=layer(),x=32+s*9;line2(l,32+s*6,39,x,43,1,3),rect(l,x-2,44,5,4,1),stamp(a2,paint2(l)),put2(a2,x,47,EDGE)}P.head=[hx,hy]}let sheet=(d,x,y,w=7,h=8,n=3)=>{
flat(d,x,y,w,h,PAPER);for(let i=0;i<n;i++)rect(d,Math.round(x)+1,Math.round(y)+1+i*2,w-2-(i===n-1?2:0),1,"#8b86a8")},fly=(d,x,y,f)=>{rect(d,x,y,2,2,"#8f86d8"),put2(d,x-1,Math.round(
y)-1+f%2,"#e6f4ff"),put2(d,x+2,Math.round(y)-1+f%2,"#e6f4ff")},tongue=(d,x,y,n)=>{x=Math.round(x),y=Math.round(y),rect(d,x-n,y,n,1,"#ff6b8f"),rect(d,x-n-1,y-1,3,3,"#ff6b8f"),put2(d,
x-n-1,y-1,"#ffc2d2")},pop=(f,a2,b,n=3)=>Math.min(1,(f-a2)/n,(b-f)/n),bang=(d,x,y,k)=>art(d,x,y+Math.round(6*(1-k)*.5),["##","##","##","##","..","##"].slice(0,Math.max(0,Math.round(
6*k))),{"#":GOLD2}),mark=(d,x,y,ch,c=GOLD2)=>art(d,x,y,ch==="!"?["##","##","##","##","..","##"]:glyph([".###.","#...#","...#.","..#..",".....","..#.."]),{"#":c}),wildcard=(d,x,y,c)=>{
x=Math.round(x),y=Math.round(y),flat(d,x,y,7,9,PAPER),star(d,x+3,y+4,2,c)},cup=(d,x,y,a2)=>{let l=layer(),t=layer(),c=Math.cos(a2),s=Math.sin(a2),hole=[];for(let j=0;j<52;j++)for(let i=0;i<
68;i++){let p=i+.5-x,q=j+.5-y,u=p*c+q*s,v=p*s-q*c,h=Math.hypot(u+4.3,v-5);v>0&&v<10&&Math.abs(u)<(v<1?2.6:3.6)?put2(l,i,j,v>9?Math.abs(u)<2.6?"#6b3f26":"#ffe9dc":v>8?"#ffe9dc":"#ff\
8a5c"):u<=-3.6&&h<3.5&&(h>2.1?put2(l,i,j,"#ff8a5c"):hole.push([i,j]))}stamp(t,l);for(let[i,j]of hole)t[j*68+i]=null;t.forEach((v,i)=>{v&&(d[i]=v)})},COIN2=["..kkkkk..",".khhhyyk.",
"khyyyyydk","khydydydk","khyyyyydk","kyydddydk","kyyyyyydk",".kyyyddk.","..kkkkk.."],COINS={k:"#6d3f17",h:"#fff1a8",y:"#ffd34d",d:"#d99526"},ITEMS={fish:(d,x,y,f)=>{let w=f%6<3?0:1,
l=layer();ell(l,x-2,y-4,4.6,3,"#22d3ee"),poly(l,[[x+6,y-7+w],[x+1,y-4],[x+6,y+w]],"#22d3ee"),stamp(d,l),put2(d,x-5,y-5,INK3)},chilli:(d,x,y)=>{let l=layer();poly(l,[[x-5,y],[x-1,y-
5],[x+3,y-6],[x+5,y-3],[x,y]],"#f0503c"),stamp(d,l),rect(d,x+3,y-8,2,3,"#3f9a3a")},balloon:(d,x,y)=>{let l=layer();ell(l,x,y-11,5,6,"#f472b6"),stamp(d,l),rect(d,x-2,y-14,2,2,"#fff"),
line2(d,x,y-4,x,y,"#e6e2ff")},globe:(d,x,y,f)=>{flat(d,x-4,y-2,9,3,"#c98a3a");let l=layer();ell(l,x,y-7,5,5,"#9fdcf0"),stamp(d,l),poly(d,[[x-2,y-4],[x+.5,y-9],[x+3,y-4]],"#2f9e6e");
for(let i of[0,1,2])put2(d,x-3+i*3,y-10+(f/3+i*2)%6,"#fff")},paint:(d,x,y)=>{flat(d,x-4,y-6,8,7,"#cfd3ea"),rect(d,x-4,y-6,8,2,"#a78bfa"),rect(d,x-2,y-4,2,3,"#a78bfa")},radio:(d,x,y,f)=>{
block(d,x-6,y-7,12,8,"#7c5cff"),rect(d,x-5,y-5,4,4,"#2b2250"),rect(d,x+1,y-5,4,1,GOLD2),put2(d,x+1,y-2,"#fff"),put2(d,x+3,y-2,"#fff"),line2(d,x+3,y-8,x+5,y-12,"#cfd3ea")},apple:(d,x,y)=>{
let l=layer();ell(l,x-1.6,y-3.5,3,3.6,"#f5514a"),ell(l,x+1.6,y-3.5,3,3.6,"#f5514a"),stamp(d,l),rect(d,x,y-9,1,3,"#7a4a2a"),rect(d,x+1,y-9,3,1,"#7ed957"),put2(d,x-3,y-5,"#ffd0c8")},
cookie:(d,x,y)=>{let l=layer();ell(l,x,y-4,4.7,4.7,"#dba45c"),stamp(d,l);for(let[i,j]of[[-2,-6],[1,-7],[2,-4],[-3,-3],[0,-2]])rect(d,x+i,y+j,i?2:1,1,"#5a3420")},berry:(d,x,y)=>{let l=layer();
poly(l,[[x-4,y-7],[x+5,y-7],[x+5,y-4],[x+1,y+1],[x-1,y+1],[x-4,y-4]],"#ff4f6d"),stamp(d,l),rect(d,x-3,y-8,7,1,"#3f9a3a"),rect(d,x-1,y-9,3,1,"#7ed957");for(let[i,j]of[[-2,-5],[1,-5],
[3,-4],[0,-2]])put2(d,x+i,y+j,"#ffe39a")},dice:(d,x,y)=>{block(d,x-4,y-7,8,8,PAPER);for(let[i,j]of[[-3,-6],[1,-6],[-1,-4],[-3,-2],[1,-2]])rect(d,x+i,y+j,2,2,VIO)},card:(d,x,y)=>wildcard(
d,x-3,y-8,VIO),leaf:(d,x,y)=>{let l=layer();ell(l,x,y-3,4,2.6,"#7ed957"),stamp(d,l),line2(d,x-3,y-3,x+3,y-3,"#3f9a3a")},mug:(d,x,y,f)=>{cup(d,x,y+1,0);let s=Math.floor(f/6)%2;for(let[
i,k]of[[-1,0],[2,1]])put2(d,x+i+(s^k),y-11,"#e6e2ff"),put2(d,x+i+(s^k?0:1),y-12,"#b9b2e6")},gift:(d,x,y)=>{block(d,x-4,y-7,8,8,"#e8374a"),rect(d,x-1,y-7,2,8,GOLD2),rect(d,x-4,y-5,8,
1,GOLD2),put2(d,x-2,y-9,GOLD2),put2(d,x+1,y-9,GOLD2),put2(d,x-1,y-8,GOLD2),put2(d,x,y-8,GOLD2)},star:(d,x,y)=>{let l=layer();star(l,x,y-4,4,GOLD2),stamp(d,l,{shade:!1})},shroom:(d,x,y)=>{
flat(d,x-1,y-3,3,4,PAPER);let l=layer();ell(l,x,y-5,5,3.4,"#f05a6e"),stamp(d,l),put2(d,x-2,y-6,"#fff"),rect(d,x+1,y-7,2,1,"#fff"),put2(d,x,y-4,"#fff")},coin:(d,x,y)=>{let l=layer();
art(l,Math.round(x)-4,Math.round(y)-8,COIN2,COINS),l.forEach((c,i)=>{c&&(d[i]=c)})}},lips={},inMouth=(d,id,P,f)=>{let[r2,m]=lips[id]??=(()=>{let l=layer();ITEMS[id](l,34,40,0);let x2=0,
a2=52,b=0;return l.forEach((c,i)=>{c&&(x2=Math.max(x2,i%68),a2=Math.min(a2,Math.floor(i/68)),b=Math.max(b,Math.floor(i/68)))}),[x2-34,40-Math.round((a2+b)/2)]})(),x=P.head[0]-7,y=P.
head[1]+4;if(id==="balloon")return ITEMS[id](d,x-1,y,f),[x-1,y];let at2=[x+1-r2,y+m+(id==="leaf"?0:1)];return ITEMS[id](d,...at2,f),at2},wet=(d,q)=>{let l=layer();stamp(l,q),l.forEach(
(c,i)=>{c&&i<3128&&(d[i]=c)})},pond=(d,f)=>{for(let x=0;x<14;x++)get(d,x,45)||put2(d,x,45+((x+Math.floor(f/4))%4<2?0:1),"#5ec8ff");rect(d,0,46,14,2,"#3a7bd5")},PEN=f=>{let k=f/48*40;
return[Math.round(7+k%10*.85),34+Math.min(3,Math.floor(k/10))*3]},ease2=t=>t*t*(3-2*t),HATBOX=(d,f,P,o,dx=0)=>{let l=layer();rect(l,4+dx,37,11,10,"#3b3470"),stamp(d,l);let b=layer();
rect(b,1+dx,36,17,2,"#4a4386"),stamp(d,b,{shade:!1}),rect(d,4+dx,39,11,2,"#e8374a"),rect(d,4+dx,36,11,1,INK3)},WANDP=(d,f)=>{let[x,y]=WAND(f),l=layer();if(line2(l,x+2,y+1,x-5,y-6,INK3,
2),stamp(d,l,{shade:!1}),rect(d,x-6,y-7,2,2,"#fff"),f>8&&f<40)for(let i=0;i<4;i++){let k=(f+i*4)%16;k<12&&star(d,x-7-k*.4+Math.sin(i*2+k)*3,y-4+k,k<6?1:0,kind(i))}},HIT=k=>k<5?ease2(
k/4):k<7?1:(k<9,0),BRUSH=f=>[16+Math.round(1.5*wave(f,5)),33+Math.round(4*wave(f,3))],WAND=f=>[15+Math.round(2*wave(f,4)),27+Math.round(2*wave(f,4,.25))],REST2=[31,44],lerp3=(a2,b,k)=>a2.
map((v,i)=>v+(b[i]-v)*k);function hammer(d,x,y,a2,len){let l=layer(),c=Math.cos(a2),s=Math.sin(a2);for(let j=0;j<52;j++)for(let i=0;i<68;i++){let p=i-x,r2=j-y,u=p*c+r2*s,v=-p*s+r2*
c;u>len-2.6&&u<len+2.6&&Math.abs(v)<5.1?put2(l,i,j,Math.abs(v)>3.6?"#eef0ff":"#b4b9d8"):u>-3.5&&u<=len-2.6&&Math.abs(v)<1.1&&put2(l,i,j,"#c98a3a")}stamp(d,l)}let HAM=f=>{let r2=HIT(
f%12);return{x:19-4*r2,y:35-3*r2,a:Math.PI+r2*1.2}},BLK=f=>{let i=Math.floor(f/12),p=f%12;if(f>=36){let k=ramp(f,38,46)**1.6;return{n:3,push:-30*k,paw:f<38?lerp3(REST2,[12,38],ramp(
f,35,38)):lerp3([12,38],REST2,k)}}let e2=ease2(ramp(p,3,10)),at2=[2+26*(1-e2),41-i*7*ease2(ramp(p,3,8))];return{n:i,at:at2,paw:p<3?lerp3(REST2,[38,42],p/3):p<11?[at2[0]+8,at2[1]+1]:
lerp3([10,at2[1]+1],REST2,.6)}},STACK=(d,f,P,o)=>{let b=BLK(f),away3=34*ramp(1-(o.t??1),0,.7)**1.6,l=layer(),one3=(x,y,i)=>{block(l,x,y,10,6,KINDS3[[4,1,3][i]]),rect(l,Math.round(x)+
2,Math.round(y)+2,6,1,"#ffffff")};for(let i=0;i<b.n;i++)one3(2-(b.push||0)+away3,41-i*7,i);b.at&&f%12>2&&one3(b.at[0]+away3,b.at[1],b.n),behind(l,P).forEach((c,i)=>{c&&(d[i]=c)})},
behind=(l,P,edge2=27)=>(l.forEach((c,i)=>{c&&(i%68>=edge2||P.over?.[i])&&(l[i]=null)}),l),rot=(l,cx2,cy2,a2)=>{let o=layer(),c=Math.cos(a2),s=Math.sin(a2);for(let y=0;y<52;y++)for(let x=0;x<
68;x++){let p=x-cx2,r2=y-cy2,v=get(l,Math.round(cx2+p*c+r2*s),Math.round(cy2-p*s+r2*c));v&&(o[y*68+x]=v)}return o},BITE=f=>{let n=Math.floor(f/13),c=f%13;return f>38?{n:3,c:0,up:0,
done:f-38}:{n:n+(c>4?1:0),c,up:c<5?ease2(c/4):1-ease2(ramp(c,5,9)),bite:c>1&&c<5,chew:c>5||c<2&&n>0}},eatAt=f=>{let b=BITE(f);return[13+2*b.up,42-3*b.up]},CRUMB={leaf:"#7ed957",chilli:"\
#f0503c",shroom:"#f05a6e",apple:"#f5514a",cookie:"#c98a3a",berry:"#ff5a7a"},CUPAT=u=>lerp3([10,42],[9.2,36.4],u),SIP=f=>{let c=f%16;return c<4?ease2(c/4):c<9?1:1-ease2(ramp(c,9,13))},
eatPose=f=>{let b=BITE(f),[x,y]=eatAt(f),e2=b.done||0;return{hx:b.done?0:-Math.round(b.up),hy:e2?e2<4?-2:e2<6?1:0:b.chew&&f%4<2?1:0,lx:-1.2,ly:b.up>.3?.6:.8,paw:e2>1?void 0:b.n>2?lerp3(
[x-2,y-1],REST2,ease2(ramp(f,31,38))):[x-2,y-1],mouth:b.bite?"yawn":e2?e2<4?"dot":"blep":b.chew?f%4<2?"dot":"flat":"smile",eye:e2>3||b.chew&&b.c>6?"happy":"open",blush:b.chew?2:1,fat:e2>
3?1:0}},food=(d,x,y,item2,n,f=0)=>{if(n>2)return;let l=layer();ITEMS[item2](l,Math.round(x),Math.round(y),f);let x1=0;l.forEach((c,i)=>{c&&(x1=Math.max(x1,i%68))});for(let i=0;i<n;i++)
for(let j of[-1.5,-6])for(let v=0;v<52;v++)for(let u=0;u<68;u++)(u>x1-3.4*i||Math.hypot(u-(x1+.5-3.6*i),v-(y+j))<3.4)&&(l[v*68+u]=null);l.forEach((c,i)=>{c&&(d[i]=c)})},eatProp=item2=>(d,f,P,o)=>{
let it=o.item&&CRUMB[o.item]?o.item:item2,b=BITE(f),[x,y]=eatAt(f);if(food(d,x,y,it,b.n,f),b.c>4&&b.c<12)for(let i=0;i<4;i++){let k=b.c-4;put2(d,17-i*1.6-k*.3*i,Math.min(47,38+k*(1+
i*.35)),CRUMB[it])}},hop2=f=>arc(f%12/12),squash=p=>p<.12||p>.9?.92:1,A={"idle-calm":{group:"idle",name:"Calm",pose:f=>({lx:f<16?-1:f<26?1:-1,ly:f>15&&f<26?-1:0,curl:.15*wave(f),track:!0})},
"idle-sway":{group:"idle",name:"Swaying",pose:f=>({hx:Math.round(1.4*wave(f)),ty:Math.round(wave(f,1,.25)),curl:.5*wave(f,1,.3),eye:f>38&&f<45?"half":void 0,lx:Math.round(-1.3*wave(
f)),track:!0})},"idle-front":{group:"idle",name:"Facing you",pose:f=>({front:!0,lx:f<14?1:f<28?-1:0,ly:f<14?0:-1,l2:f<20?[-1,0]:f<34?[1,1]:[0,-1],curl:.2*wave(f),track:!0})},look:{
group:"moment",name:"Looks around",once:1,pose:f=>({hy:-Math.round(2*ramp(f,4,9)*(1-ramp(f,38,43))),lx:1.6*Math.cos(TAU2*f/24),ly:1.6*Math.sin(TAU2*f/24),eye:"open"})},snack:{group:"\
moment",name:"Catches a fly",once:1,pose:f=>({lx:f<24?-1.4:-1,ly:f<24?-1+.8*wave(f,2):0,eye:f>28&&f<44?"happy":"open",mouth:f>19&&f<27?"open":f>27&&f<40&&f%6<3?"dot":"smile"}),prop:(d,f,P)=>{
let at2=f2=>{let t=Math.min(f2,23)/23;return[-6+13*Math.sin(t*1.5)+2*Math.sin(t*9),6+14*t+4*Math.sin(t*11)]},m=[P.head[0]-7,P.head[1]+4],hit=at2(23),k=f<20?0:f<24?(f-19)/4:Math.max(
0,1-(f-23)/4),e2=[m[0]+(hit[0]-m[0])*k,m[1]+(hit[1]-m[1])*k];k>0&&(line2(d,m[0],m[1],e2[0],e2[1],"#ff6b8f",1),rect(d,Math.round(e2[0])-1,Math.round(e2[1])-1,3,3,"#ff6b8f")),f<24?fly(
d,...at2(f).map(Math.round),f):k>0&&fly(d,Math.round(e2[0]),Math.round(e2[1]),f),f>31&&heart(d,10,22-(f-32)/4,f-31,48-f)}},yawn:{group:"moment",name:"Yawns",once:1,pose:f=>({hy:-Math.
round(3*arc(ramp(f,6,38))),eye:f>9&&f<36?"shut":"half",mouth:f>11&&f<33?"yawn":"smile",uncurl:.5*arc(ramp(f,8,38))})},sneeze:{group:"moment",name:"Sneezes a new colour",once:1,pose:f=>({
hy:f<16?-Math.round(f/5):f<20?3:0,eye:f>6&&f<24?"shut":"open",mouth:f>8&&f<16?"yawn":f<22&&f>=16?"open":"smile",dx:f>=16&&f<22?2:0,fill:x=>f<17?GREEN:f<34?"#f472b6":x<(f-34)*6?GREEN:
"#f472b6"}),prop:(d,f,P)=>{if(f>=16&&f<28)for(let i=0;i<9;i++){let t=(f-15)/12;put2(d,P.head[0]-9-t*(5+i*1.6),P.head[1]+3+(i*5%9-4)*t*1.8,kind(i))}}},tailchase:{group:"moment",name:"\
Tail thump",once:1,pose:f=>({ty:-Math.round(3*arc(f%12/12)),lx:1.5,hx:1,eye:"open",curl:-.3*arc(f%12/12)}),prop:(d,f)=>{let k=f%12;k<4&&(rect(d,57+k,46-k,2,1,"#9a94c4"),rect(d,44-k,
47-k,2,1,"#9a94c4"))}},"think-slots":{group:"think",name:"Slot bubble",pop:9,pose:f=>({lx:-1,ly:-1.4,mouth:"flat",curl:.3*wave(f,2),fill:bands(f)}),prop:(d,f,P,o)=>{let t=o.t??1;t>
.08&&flat(d,17,17,2,2,PAPER),balloon(d,ramp(t,.15,1),2,3,21,10,PAPER,l=>{for(let i=0;i<3;i++){let stop=f>24+i*6,y=6+(stop?0:f%2);rect(l,5+i*6,y,4,4,kind(stop?i*2+1:f/2+i*2)),put2(l,
5+i*6,y,"#fff")}})}},"think-colours":{group:"think",name:"Colour ripple",pose:f=>({eye:"open",lx:1.6*Math.cos(TAU2*f/24),ly:1.6*Math.sin(TAU2*f/24),mouth:"flat",fill:(x,y)=>kind((Math.
hypot(x-26,y-28)-f*50/48+500)/10)}),prop:(d,f)=>{for(let i=0;i<3;i++){let y=12-Math.round(3*Math.max(0,Math.sin(TAU2*(f/16-i*.16))));flat(d,10+i*6,y,3,3,PAPER)}}},"think-eyes":{group:"\
think",name:"Eyes going round",pop:1,pose:f=>({front:!0,eye:"open",lx:1.7*Math.cos(TAU2*f/24),ly:1.7*Math.sin(TAU2*f/24),l2:[-1.7*Math.cos(TAU2*f/24),1.7*Math.sin(TAU2*f/24)],hx:Math.
round(wave(f)),mouth:"flat",armL:f%12<6?0:.3}),prop:(d,f)=>mark(d,47,8-Math.round(1.5*wave(f,2)),"?",kind(f/9.6))},"work-catch":{group:"work",name:"Catching picks",pose:f=>{let n=Math.
floor(f/12),p=14+(f%12-6)*12,o=[1,3,4,2];return{lx:-1.2,ly:f%12<4?1:0,tap:f%6<3?1:0,mouth:f%12>3&&f%12<9?"open":"smile",fill:x=>KINDS3[o[(n+(x<p?0:3))%4]]}},prop:(d,f,P)=>{let k=f%
12,c=KINDS3[[1,3,4,2][Math.floor(f/12)]],m=[P.head[0]-7,P.head[1]+4],up=[49,42,36,32,30,30,31][k],r2=k<5?0:k<7?(k-4)/2:Math.max(0,1-(k-6)/3),e2=[m[0]+(6-m[0])*r2,m[1]+(32-m[1])*r2];
r2>0&&(line2(d,m[0],m[1],e2[0],e2[1],"#ff6b8f"),rect(d,Math.round(e2[0])-1,Math.round(e2[1])-1,3,3,"#ff6b8f")),k<7?block(d,3,up,5,5,c):r2>0&&block(d,e2[0]-3,e2[1]-2,5,5,c)}},"work-\
laptop":{group:"work",name:"At a laptop",stash:1,loose:1,setup:12,grip:[()=>[18,41]],setupPaw:k=>{let a2=Math.PI/2*ease2(k)*.95;return[6+13*Math.cos(a2),41-13*Math.sin(a2)]},pose:f=>({
hx:1,lx:-1,ly:1,hy:f%24<12?0:1,paw:[13+(f%8<4?0:4),f%4<2?43:41],curl:.2*wave(f,2)}),prop:(d,f,P,o)=>{let k=ease2(o.open??1),a2=Math.PI/2*k*1.04,l=layer();if(line2(l,7,43,7+13*Math.
cos(a2),43-13*Math.sin(a2),"#4a4080",2),stamp(d,l,{shade:!1}),flat(d,7,45,16,3,"#6a5fb0"),!(k<1)){rect(d,9,31,1,12,"#8fe3ff");for(let i=0;i<4;i++)(f+i*3)%12<9&&rect(d,11+i*3,46,2,1,
i===Math.floor(f/2)%4?"#fff":"#b9b2e6")}},after:(d,f,P,o)=>{if(!((o.t??1)<1))for(let q of[0,16,32]){let k=(f+q)%48;if(k<30){let s=q===16?[".#","#.","#.",".#"]:q?["###","...","##."]:
["#.",".#",".#","#."];art(d,5+q/5,27-Math.round(k/1.7),s,{"#":kind(q/16+1)})}}}},"work-pencil":{group:"work",name:"Writing it down",stash:1,pose:f=>{let[x,y]=PEN(f);return{glasses:!0,
hx:3,lx:-1+(x-7)/14,ly:1.4,paw:[x+2,Math.min(43,y-3)],mouth:"blep"}},parts:[(d,f)=>{flat(d,5,31,14,17,PAPER);let k=f/48*40;for(let i=0;i<4;i++)rect(d,7,34+i*3,Math.round(Math.max(0,
Math.min(9,(k-i*10)*.9))),1,[IND,"#8b86a8","#f472b6","#8b86a8"][i])},(d,f)=>{let[x,y]=PEN(f),l=layer();line2(l,x+1,y-1,x+5,y-7,GOLD2,2),stamp(d,l,{shade:!1}),rect(d,x,y-1,2,2,INK3),
rect(d,x+5,y-8,2,2,"#ff8fb1")}]},"search-glass":{group:"search",name:"Magnifier",stash:1,pose:f=>({lx:-1+.5*wave(f),ly:1.4,hy:1,paw:[19+Math.round(3*wave(f)),41-Math.round(1.6*arc(
f%24/24))],mouth:"flat"}),prop:(d,f)=>{let x=10+Math.round(3*wave(f)),y=35-Math.round(1.6*arc(f%24/24)),l=layer();ell(l,x,y,5,5,GOLD2),line2(l,x+4,y+4,x+11,y+8,"#c98a3a",2),stamp(d,
l,{shade:!1}),ell(d,x,y,3.5,3.5,"#c9f1ff"),rect(d,x-2,y-1,3,1,"#7b9fc9"),rect(d,x-1,y+1,3,1,"#7b9fc9"),put2(d,x-1,y-3,"#fff")}},"search-book":{group:"search",name:"Flicking through\
 a book",stash:1,loose:1,setup:12,grip:[()=>[17,40]],setupPaw:k=>k<.5?[8+9*Math.cos(Math.PI*ease2(k)),40-4*arc(k)]:[8+9*ease2((k-.5)*2),36+5*ease2((k-.5)*2)],pose:f=>{let k=f%12;return{
glasses:!0,hx:2,lx:-1+(k<6?0:1),ly:1.4,hy:1,mouth:"flat",paw:k<7?[17-8*ease2(k/6>1?1:k/6),41-5*arc(k/7)]:[9+8*ease2((k-6)/5),41]}},prop:(d,f,P,o)=>{let u=o.open??1,text2=x=>{for(let y of[
38,40,42])rect(d,x,y,y===42?3:5,1,"#8b86a8")},page=(x,p,c)=>{let l=layer(),t=3*(1-Math.abs(p));poly(l,[[11,36],[11+x*p,36-t],[11+x*p,47-t],[11,47]],c),stamp(d,l,{shade:!1})};if(u<1){
let q=Math.cos(Math.PI*ease2(u));flat(d,11,38,10,10,"#7c5cff"),flat(d,11,36,9,10,PAPER),text2(13),page(10,Math.abs(q)<.12?.12:q,q>0?"#7c5cff":PAPER),q>.7&&star(d,16,41,1,GOLD2);return}
flat(d,1,38,20,10,"#7c5cff"),flat(d,2,36,9,10,PAPER),text2(4),flat(d,11,36,9,10,PAPER),text2(13);let k=f%12;k>0&&k<7&&page(9,Math.cos(Math.PI*ease2(k/6))||.1,"#efe6d2")}},"build-bl\
ocks":{group:"build",name:"Stacking blocks",stash:1,live:1,pose:f=>{let b=BLK(f);return{helmet:!0,lx:f<36&&f%12<3?1.3:-1.2,ly:f%12<3?.8:.8-b.n*.5,paw:b.paw}},prop:STACK,under:(d,f,P,o)=>{
(o.t??1)<1&&STACK(d,f,P,o)},away:(f,t)=>{let b=BLK(f),k=ramp(1-t,0,.7);return k<1&&(b.n||b.at)&&!(f>40)&&f?[12+34*k**1.6,38]:void 0}},"build-hammer":{group:"build",name:"Hammering",
stash:1,pose:f=>{let k=f%12,h=HAM(f);return{helmet:!0,hx:3,lx:-1,ly:1,paw:[Math.round(h.x)-2,Math.round(h.y)-2],hy:k===7||k===8?1:0}},parts:[(d,f)=>{block(d,1,41,14,7,kind(Math.floor(
f/12)+1)),star(d,8,44,1,"#fff")},(d,f)=>{let k=f%12,h=HAM(f);if(hammer(d,h.x,h.y,h.a,11),k===7||k===8)for(let[i,j]of[[-1,-2],[16,-3],[2,-5],[14,-6]])put2(d,i,40+j,GOLD2)}]},"long-m\
usic":{group:"long",name:"Headphones",stash:1,pose:f=>({phones:!0,eye:"shut",hy:f%12<6?0:1,tap:f%12<6?2:0,curl:f%12<6?.4:-.3}),after:(d,f,P,o)=>{if(!((o.t??1)<1))for(let q of[0,24]){
let k=(f+q)%48;k>2&&k<40&&art(d,9+Math.round(k/6+wave(k,3)),26-Math.round(k/2.4),upright(q?[".##",".#.",".#.","##.","##."]:[".###",".#.#",".#.#","####","#.#."]),{"#":kind(q/24+1)})}}},
"long-coffee":{group:"long",name:"Coffee break",stash:1,pose:f=>({front:!0,eye:f>14&&f<30?"shut":"half",lx:0,ly:1,mouth:"flat",hold:38-Math.round(5*ease2(ramp(f,11,15))*(1-ease2(ramp(
f,29,33)))),br:0}),prop:(d,f,P)=>{let y=P.hold,l=layer();rect(l,26,y,11,9,"#ff8a5c"),rect(l,37,y+1,3,1,"#ff8a5c"),rect(l,39,y+2,1,4,"#ff8a5c"),rect(l,37,y+6,3,1,"#ff8a5c"),stamp(d,
l),rect(d,27,y,9,2,"#5a3420"),rect(d,28,y,4,1,"#8a5a3a"),art(d,29,y+4,[".#.#.","#####",".###.","..#.."],{"#":"#fff3e4"})}},"tidy-eat":{group:"tidy",name:"Eats old notes",pose:f=>({
lx:-1.2,ly:f<14?1:0,mouth:f>4&&f<15?"open":f>15&&f<34?f%6<3?"dot":"flat":"smile",blush:f>15&&f<34?2:1,eye:f>33&&f<42?"happy":"open",fat:f>34&&f<42?1:0,hy:f>15&&f<34&&f%6<3?1:0}),prop:(d,f,P)=>{
let m=[P.head[0]-8,P.head[1]+4],reach3=f<5?0:f<8?(f-4)/3:f<14?1-(f-7)/6:0,x=m[0]-9*reach3,up=f<5?(4-f)*3:0;if(f<14){let t=f<8?0:(f-7)/6,w=Math.round(8-5*t),h=Math.round(10-6*t),px=f<
8?1:1+(m[0]-5)*t,py=f<8?m[1]-5+up:m[1]-h/2;sheet(d,px,py,w,h,t>.5?1:3)}if(reach3>0&&(rect(d,x,m[1],Math.round(m[0]-x),1,"#ff6b8f"),rect(d,x-1,m[1]-1,3,3,"#ff6b8f")),f>15&&f<34)for(let i of[
0,1,2]){let k=(f+i*4)%12;put2(d,m[0]-1-i-k/5,m[1]+2+k,PAPER)}for(let y=48;y<52;y++)for(let q=0;q<16;q++)put2(d,q,y,null)}},"tidy-sweep":{group:"tidy",name:"Sweeps with his tail",pose:f=>({
tail:"sweep",swish:3*wave(f,3),lx:1.4,ly:.6,hx:1,tap:0}),prop:(d,f)=>{for(let i=0;i<6;i++){let p=(f/48+i/6)%1,x=50+p*14,y=46-Math.abs(Math.sin(p*14))*3;p>.06&&p<.94&&rect(d,x,y,p>.8||
p<.15?1:2,1,i%2?PAPER:"#9a94c4")}}},"wait-hop":{group:"wait",name:'Hops with a "!"',pop:8,pose:f=>({dy:f<24?-4*hop2(f):0,lx:0,ly:-1,curl:.3*wave(f,2)}),prop:(d,f,P,o)=>{let t=o.t??
1,y=3-Math.round(f<24?2*hop2(f):0);if(balloon(d,t,5,y,12,12,GOLD2,l=>mark(l,10,y+3,"!",INK3)),t>.4){let l=layer();poly(l,[[12,y+11],[17,y+10],[18,y+16]],GOLD2),stamp(d,l,{shade:!1,
ink:!1})}}},"wait-sign":{group:"wait",name:"Holds up a sign",stash:1,hide:[-16,28],pose:f=>({front:!0,pawR:[45+Math.round(wave(f,4)*.8),31],eye:"open",lx:0,ly:0,hx:-2}),prop:(d,f)=>{
let s=Math.round(wave(f,4)*.8),l=layer();line2(l,46+s,38,47+s,18,"#c98a3a",2),stamp(d,l),bubble(d,39+s,4,17,14),mark(d,45+s,8,"?","#6366f1")}},"wait-wave":{group:"wait",name:"Waves\
 at you",pose:f=>({front:!0,armL:1.5+.5*wave(f,6),eye:f>24&&f<32?"happy":"open",lx:0,ly:0,mouth:"grin",br:f%12<6?0:1})},"done-party":{group:"done",name:"Confetti",once:1,pose:f=>({
dy:f<36?-7*hop2(f):0,eye:"happy",mouth:"grin",curl:.6*wave(f,4),fill:tinge(bands(f*2),pop(f+1,0,48,6))}),after:(d,f)=>confetti(d,f,32,14)},"done-flip":{group:"done",name:"Somersaul\
t",once:1,pose:f=>f<6?{hy:1,bob:1,eye:"open"}:f<24?{ball:Math.floor((f-6)/2),dy:-16*arc((f-6)/18)}:f<27?{hy:2,bob:1,eye:"shut"}:{eye:"happy",dy:f<36?-3*arc((f-27)/9):0},after:(d,f)=>{
if(f>23&&f<30)for(let x of[22,50])rect(d,x+(x>30?1:-1)*(f-23),46-(f-23)/3,2,1,"#9a94c4")}},"done-cheer":{group:"done",name:"Cheers",once:1,pose:f=>{let up=ease2(ramp(f,2,7))*(1-ease2(
ramp(f,36,42)));return{front:!0,armL:1.7*up+(f>7&&f<36?.3*wave(f,8):0),armR:1.7*up+(f>7&&f<36?.3*wave(f,8,.5):0),dy:f>7&&f<31?-5*hop2(f-7):0,eye:f>6&&f<38?"happy":"open",lx:0,ly:0,
curl:.4*wave(f,3)}}},"done-card":{group:"done",name:"Shows a finished card",once:1,stash:1,pose:f=>({front:!0,hold:36,eye:f>12&&f<36?"happy":"open",lx:0,ly:0,dy:f>5&&f<15?-3*arc((f-
5)/10):0}),prop:(d,f,P)=>{let y=P.hold+Math.round(P.dy||0);flat(d,25,y,14,11,PAPER),rect(d,25,y,14,2,"#34d399");for(let[i,j]of[[0,2],[1,3],[2,4],[3,3],[4,2],[5,1],[6,0]])rect(d,28+
i,y+3+j,1,2,"#1f9d6b")}},"stuck-dizzy":{group:"stuck",name:"Dizzy",pose:f=>({eye:"cross",mouth:"sad",blush:!1,hy:2,uncurl:.35,dx:f<10?f%4<2?1:-1:0,fill:()=>GREY}),prop:(d,f,P)=>{for(let i=0;i<
3;i++){let a2=TAU2*(f/24+i/3);star(d,P.head[0]+4+Math.cos(a2)*11,P.head[1]-13+Math.sin(a2)*3,1,GOLD2)}}},"stuck-faint":{group:"stuck",name:"Faints",pose:f=>f<10?{eye:"wide",mouth:"\
open",fill:()=>GREY,blush:!1}:f<15?{ball:Math.floor((f-10)/1.7),air:!0,dy:f<12?-3:1,fill:()=>GREY}:f>41&&f<45?{ball:45-f,air:!0,dy:0,fill:()=>GREY}:f>44?{eye:"half",mouth:"flat",fill:()=>GREY,
blush:!1}:{flipV:!0,onBack:!0,dy:0,hy:9,eye:"cross",mouth:"flat",fill:()=>GREY,blush:!1,uncurl:.3,paddle:f>24&&f<36},prop:(d,f)=>{f>15&&puff(d,f-16,26,40)}},"stuck-shrug":{group:"s\
tuck",name:"Shrugs",pose:f=>{let up=f>7&&f<27,r2=1.1*ease2(ramp(f,6,11))*(1-ease2(ramp(f,25,30)));return{front:!0,armL:r2,armR:r2,hy:up?1:0,eye:up?"half":"open",lx:f<24?-1:1,ly:up?
.7:0,mouth:up?"sad":"flat",fill:()=>GREY}}},"sleep-flat":{group:"sleep",name:"Flat out",pose:f=>({low:5,hy:9,eye:"sleep",mouth:"dot",br:wave(f)>0?1:0,bob:wave(f)>0?1:0,fill:()=>mix3(
GREEN,"#8d93a8",.5)}),prop:(d,f,P)=>{zzz(d,f,40,20);let r2=Math.round(1.6+1.4*wave(f)),x=P.head[0]-11-r2,y=P.head[1]+3,l=layer();circ(l,x,y,r2,1);for(let j=-5;j<6;j++)for(let i=-5;i<
6;i++)get(l,x+i,y+j)&&!(get(l,x+i-1,y+j)&&get(l,x+i+1,y+j)&&get(l,x+i,y+j-1)&&get(l,x+i,y+j+1))&&put2(d,x+i,y+j,"#9fdcf0");r2>1&&put2(d,x-1,y-1,"#e6f8ff")}},"sleep-cap":{group:"sle\
ep",name:"Nightcap",stash:1,live:1,pose:f=>({low:5,hy:9,eye:"sleep",cap:!0,mouth:f%48<24?"dot":"open",br:wave(f)>0?1:0,fill:()=>mix3(GREEN,"#8d93a8",.5)}),prop:(d,f)=>zzz(d,f,12,22)},
"wake-jump":{group:"wake",name:"Jumps up",once:1,pose:f=>f<12?{eye:"wide",mouth:"open",dy:-9*arc((f+1)/13),uncurl:.8}:f<24?{dx:f%4<2?1:-1,eye:"shut"}:{lx:f<36?1:-1},prop:(d,f)=>{bang(
d,12,8,pop(f+1,0,18))}},"wake-stretch":{group:"wake",name:"Slow stretch",once:1,pose:f=>f<24?{hy:3,hx:-3,eye:f<4?"half":"shut",mouth:"yawn",uncurl:arc((f+2)/26),dx:1}:{eye:f<36?"ha\
lf":"open",dx:f<32?f%4<2?1:-1:0}},"tap-hearts":{group:"tap",name:"Hearts",once:1,pose:f=>({dy:f<12?-3*hop2(f):0,eye:f<40?"happy":"open",blush:2,curl:.4*wave(f,3)}),after:(d,f)=>{for(let[
i,t]of[[0,2],[1,8],[2,15]]){let k=f-t;heart(d,9+i*8+wave(k,2),20-i*2-k/2,k,31-k)}}},"tap-nuzzle":{group:"tap",name:"Nuzzles you",once:1,pose:f=>({hx:-Math.round(3*arc(ramp(f,2,40))*
(f%12<6?1:.6)),eye:f>3&&f<40?"sleep":"open",blush:2,curl:f%12<6?.5:0}),after:(d,f)=>{let k=f-16;heart(d,9,26-k/2,k,27-k)}},"tap-blep":{group:"tap",name:"Boop and blep",once:1,pose:f=>({
eye:f<5?"shut":f<34?"open":void 0,hx:f<5?2:0,lx:0,ly:0,mouth:f<5?"dot":f<38?"blep":"smile",blush:2,fill:x=>f<2||f>31?GREEN:x<18+32*Math.min(ease2(ramp(f,1,9)),1-ease2(ramp(f,22,31)))?
"#fbbf24":GREEN}),prop:(d,f,P)=>{if(f<7)for(let[i,j]of[[-5,-4],[-7,0],[-5,4]])line2(d,P.head[0]-8+i,P.head[1]+1+j,P.head[0]-9+i*1.3,P.head[1]+1+j*1.3,GOLD2)}},"tickle-giggle":{group:"\
tickle",name:"Giggles",once:1,pose:f=>({eye:"happy",mouth:f%6<3?"grin":"smile",dx:f%4<2?1:0,bob:f%6<3?1:0,tap:f%6<3?2:0,curl:.6*wave(f,6),fill:tinge((x,y)=>kind((y+f)/5),pop(f+1,0,
48,6))}),after:(d,f)=>{for(let q of[0,16,32]){let k=(f+q)%48;heart(d,8+q/3+2*wave(k,2),20-k/2.4,k+1,35-k)}}},"tickle-roll":{group:"tickle",name:"Rolls over laughing",once:1,pose:f=>f<
6||f>44?{eye:"happy",mouth:"grin"}:f<10||f>40?{ball:Math.floor(f/1.4),air:!0,dy:1}:{flipV:!0,onBack:!0,hy:9,paddle:!0,eye:"happy",mouth:"grin",dx:f%6<3?1:-1,curl:.5*wave(f,5)},after:(d,f)=>{
if(f>8&&f<42){let a2=f%12<6;word(d,a2?8:46,a2?14:52,l=>{art(l,a2?8:46,a2?18:15,["#.#","###","#.#"],{"#":GOLD2}),art(l,a2?12:50,a2?18:15,[".#.","#.#","###"],{"#":GOLD2})})}}},shaken:{
group:"drag",name:"Gets shaken",len:24,about:"Hold him and shake",pose:f=>{let w=Math.sin(TAU2*f/6);return{air:!0,dy:-5,paddle:!0,eye:"wide",lx:1.4*w,l2:-1.4*w,ly:Math.cos(TAU2*f/6),
mouth:f%6<4?"open":"flat",hx:Math.round(2*w),hy:Math.round(Math.abs(w)),uncurl:.5+.4*w,ty:Math.round(-2*w)}},prop:(d,f,P)=>{let k=f%6<3?0:1;for(let[x,y,s]of[[P.head[0]-14,P.head[1]-
6,-1],[P.head[0]+15,P.head[1]-13,1]])for(let j=0;j<7;j++)put2(d,x+s*(k+(j-3)**2*-.25),y+j,"#cfc8ff")}},woozy:{group:"stuck",name:"Sees stars",once:1,len:28,about:"After being shake\
n",pose:f=>{let k=1-ease2(ramp(f,19,25)),w=Math.sin(TAU2*f/12);return{hx:Math.round(3*w*k),hy:Math.round(2*k+Math.abs(w)*k),dx:Math.round(Math.sin(TAU2*f/12-.9)*k),low:2*k,uncurl:.35*
k,eye:f<20?"cross":f<23?"shut":f<25?"half":"open",lx:0,mouth:f<22?"sad":"flat",blush:!1}},prop:(d,f,P)=>{let k=ease2(ramp(f,0,4))*(1-ease2(ramp(f,18,23)));if(k>.1)for(let i=0;i<3;i++){
let g=TAU2*(f/14+i/3);star(d,P.head[0]+4+Math.cos(g)*11*k,P.head[1]-13+Math.sin(g)*3*k,k>.6?1:0,GOLD2)}}},"drag-paddle":{group:"drag",name:"Paddles in the air",pose:f=>({air:!0,dy:-5,
paddle:!0,eye:"wide",lx:f%24<12?-1:1,mouth:"open",uncurl:.7+.2*wave(f,2),fill:()=>"#fbbf24"}),prop:(d,f,P)=>sweat(d,f,P.head[0]-9,P.head[1]-12)},walk:{group:"move",name:"Walks",pose:f=>({
walk:f,bob:f%4<2?0:1,lx:-1,curl:.2*wave(f,4)})},sneak:{group:"move",name:"Tiptoes",pose:f=>({walk:f/2,hy:2,hx:-2,lx:f%24<12?-1.5:1.5,mouth:"flat",low:0})},peek:{group:"move",name:"\
Peeks over the edge",pose:f=>({front:!0,headOnly:!0,paws:36,eye:f%48===30||f%48===31?"shut":"open",lx:f<12?-1.6:f<26?1.6:0,l2:f<18?[-1.6,0]:f<30?[1.6,0]:[0,0],ly:0,track:!0,air:!0})},
hang:{group:"roof",name:"Hangs from the roof",pose:f=>({air:!0,hang:!0,eye:f>30&&f<40?"happy":"open",lx:1.4*wave(f),ly:0,curl:.5*wave(f),track:!0})},"hang-walk":{group:"roof",name:"\
Walks on the roof",pose:f=>({air:!0,hang:!0,walk:f,lx:-1,bob:f%4<2?0:1})},"hang-tap":{group:"roof",name:"Tapped up there",once:1,pose:f=>({air:!0,hang:!0,eye:f<38?"happy":"open",blush:2,
hy:f%12<6?0:1,curl:f%12<6?.4:-.2}),after:(d,f)=>{for(let[i,t]of[[0,1],[1,7],[2,14]]){let k=f-t;heart(d,2+i*7,45-i-k/2.4,k,31-k)}}},"hang-sleep":{group:"roof",name:"Sleeps like a ba\
t",pose:f=>({air:!0,hang:!0,eye:"sleep",mouth:"dot",br:wave(f)>0?1:0,fill:()=>mix3(GREEN,"#8d93a8",.5)}),prop:(d,f)=>zzz(d,f,40,34)},ball:{group:"roof",name:"Curls up and drops",pose:f=>({
air:!0,ball:Math.floor(f/2)})},float:{group:"move",name:"Floats up on a balloon",pose:f=>({air:!0,paddle:f%24<12,eye:"wide",lx:0,ly:1.2,uncurl:.3,hy:-1}),prop:(d,f,P)=>{let x=40+Math.
round(wave(f)),l=layer();ell(l,x,7,5,6,"#f472b6"),stamp(d,l),rect(d,x-2,4,2,2,"#fff")},under:(d,f)=>line2(d,40+Math.round(wave(f)),14,40,30,"#e6e2ff")},jump:{group:"move",name:"Jum\
ps",pose:f=>({air:!0,paddle:!0,eye:"wide",lx:-1,mouth:"open",uncurl:.5})},"off-hide":{group:"off",name:"Camouflage",once:1,pose:f=>({fade:ramp(f,4,32),lid:f>43?3:f>41?2:f>39?1:0,eye:"\
open",lx:f<34?0:-1})},"off-bindle":{group:"off",name:"Packs a suitcase",stash:"back",pose:f=>({walk:f,bob:0,lx:-1,tailTo:[60,36,1,"case"]}),prop:(d,f)=>{for(let x of[56,63])rect(d,
x,38,1,4,"#cfd3ea");rect(d,56,37,8,1,"#cfd3ea");let l=layer();rect(l,52,40,15,7,"#e8507a"),stamp(d,l),rect(d,55,40,1,7,"#a93458"),rect(d,63,40,1,7,"#a93458"),rect(d,58,42,3,3,GOLD2),
rect(d,53,47,2,1,INK3),rect(d,64,47,2,1,INK3),f%8>3&&put2(d,66,46,"#8f8bb8")}},hello:{group:"extra",name:"Says hello",shut:1,about:"The first time you open the assistant each day",
once:1,pose:f=>({front:!0,armL:f>5&&f<42?1.7+.5*wave(f,6):void 0,eye:f>20&&f<34?"happy":"open",lx:0,ly:0,mouth:"grin"}),after:(d,f,P,o)=>{balloon(d,Math.min(pop(f,4,47,6),o.t??1),42,
4,17,11,PAPER,q=>word(q,42,58,l=>{art(l,46,7,["#.#.#","#.#..","###.#","#.#.#","#.#.#"],{"#":"#6366f1"}),rect(l,53,7,1,3,"#6366f1"),put2(l,53,11,"#6366f1")}),.1)}},fishing:{scene:pond,
group:"extra",name:"Goes fishing",about:"Waiting for a slow local model to load",stash:1,pose:f=>({lx:-1.2,ly:1,arm:.5,eye:f%24>16?"half":"open"}),prop:(d,f,P,o)=>{let l=layer();line2(
l,21,40,6,22,"#c98a3a",1),stamp(d,l);let y=42+Math.round(wave(f,2)*.6);line2(d,6,22,6,y,"#e6e2ff"),rect(d,5,y,3,2,"#e8374a"),rect(d,5,y+2,3,1,"#fff")}},"fish-catch":{scene:pond,group:"\
extra",name:"A bite!",about:"The model is ready",once:1,stash:"held",pose:f=>({lx:-1.2,ly:f<16?1:-1,arm:f<16?.5:1,hy:f>4&&f<16?1:0,dx:f>4&&f<16&&f%4<2?1:0,eye:f<18?"wide":"happy",mouth:f<
18?"open":"smile"}),prop:(d,f)=>{let up=ramp(f,14,20),l=layer();line2(l,21,40-up*3,6,Math.round(25-up*8),"#c98a3a",1),stamp(d,l);let y=Math.round(43-up*15);if(line2(d,6,Math.round(
25-up*8),6,y,"#e6e2ff"),up>0){let w=f%6<3?1:0,q=layer();ell(q,6,y+5,3,4.6,"#22d3ee"),poly(q,[[3,y+13],[6,y+8],[10,y+13]],"#22d3ee"),wet(d,q),y<42&&put2(d,5+w,y+3,INK3)}if(f>13&&f<22)
for(let i of[-1,1])put2(d,6+i*(f-12)*.6,44-arc((f-13)/9)*7,"#c9f1ff")}},"fish-boot":{scene:pond,group:"extra",name:"Catches an old boot",about:"The model failed to load",once:1,stash:"\
held",pose:f=>({lx:-1.2,ly:1,arm:f<16?.5:1,eye:f<18?"wide":"half",mouth:f<18?"open":"sad"}),prop:(d,f)=>{let up=ramp(f,14,20),l=layer();line2(l,21,40-up*3,6,Math.round(25-up*8),"#c\
98a3a",1),stamp(d,l);let y=Math.round(43-up*15);if(line2(d,6,Math.round(25-up*8),6,y,"#e6e2ff"),up>0){let q=layer();rect(q,4,y+1,5,7,"#8a5a3a"),rect(q,1,y+6,8,4,"#8a5a3a"),wet(d,q),
y<35&&rect(d,1,y+10,8,1,"#3a2a22"),f%12<6&&put2(d,3,y+12+f%12/2,"#7fdcff")}}},"fish-huff":{scene:pond,group:"extra",name:"Nothing bites, he is furious",about:"It takes far too long",
once:1,stash:"held",pose:f=>{let m=f>11;return{lx:-.6,ly:m?0:1,paw:m&&f<40?[18,38+(f%4<2?-3:0)]:[19,39],eye:m?"angry":"half",mouth:m?"grit":"flat",tap:m?f%6<3?3:0:f%8<4?2:0,dx:m&&f<
40&&f%4<2?1:0,fat:m&&f<40?1:0,uncurl:m?.3+.3*wave(f,6):0,blush:!1,fill:(x,y)=>mix3(GREEN,"#ff4a3d",Math.min(1,Math.max(0,(f*2.4-(47-y))/14)))}},prop:(d,f,P)=>{let m=f>11&&f<40&&f%4<
2?-3:0,l=layer();line2(l,21,40+m,6,22+m,"#c98a3a",1),stamp(d,l),line2(d,6,22+m,6,42+m,"#e6e2ff"),rect(d,5,42+m,3,2,"#e8374a"),rect(d,5,44+m,3,1,"#fff")},after:(d,f,P,o)=>{if(!((o.t??
1)<1)){if(f>13)for(let[s,q]of[[-1,0],[1,5]]){let k=(f+q)%10,x=P.head[0]+(s<0?-5:13)+s*k*.5,y=P.head[1]-11-k;circ(d,x,y,[1,1,2,2,2,2,1,1,1,0][k],k<5?"#fff":"#b9b2e6")}f>15&&f%12<9&&
art(d,50,18,[".#.#.","##.##",".....","##.##",".#.#."],{"#":"#ff4a3d"})}}},gum:{group:"extra",name:"Blows bubble gum",about:"Bored during a long job",once:1,pose:f=>({lx:-1,ly:0,mouth:f<
34?"dot":f<40?"open":"smile",eye:f>28&&f<34?"wide":f>33&&f<40?"shut":"open"}),prop:(d,f,P)=>{let x=P.head[0]-8,y=P.head[1]+4;if(f>3&&f<34){let r2=Math.round(1.2+(f-4)*.19),l=layer();
circ(l,x-r2,y,r2,"#ff8fc4"),stamp(d,l),r2>3&&rect(d,x-r2*1.5,y-r2*.5,2,2,"#fff")}else if(f>33&&f<40)for(let i=0;i<8;i++){let a2=TAU2*i/8,q=6+(f-33)*1.3;rect(d,x-7+Math.cos(a2)*q,y+
Math.sin(a2)*q,2,2,"#ff8fc4")}}},chilli:{group:"extra",name:"Eats a chilli",about:"You give him the chilli he found",once:1,pose:f=>({lx:-1.2,eye:f<10?"open":"wide",mouth:f<8?"dot":
"open",dx:f>9&&f<18&&f%4<2?1:0,fill:(x,y)=>y>48-(f-4)*3?mix3("#f0503c",GREEN,ramp(f,40,47)):GREEN}),after:(d,f,P)=>{if(f>17&&f<42)for(let i=0;i<22;i++){let p=(f*1.7+i*5)%22/22*Math.
max(0,pop(f,17,43,4)),x=P.head[0]-9-p*17,y=P.head[1]+4+(hash(i,3)-.5)*9*p;rect(d,x,y,p<.6?2:1,p<.6?2:1,p<.25?"#fff3a0":p<.55?GOLD2:p<.8?"#ff8a3c":"#e8374a")}}},eat:{group:"eat",name:"\
Eats an apple",about:"Or anything else you give him",once:1,stash:"in",pose:eatPose,prop:eatProp("apple")},"eat-cookie":{group:"eat",name:"Eats a cookie",about:"Crumbs everywhere",
once:1,stash:"in",pose:eatPose,prop:eatProp("cookie")},"eat-berry":{group:"eat",name:"Eats a strawberry",once:1,stash:"in",pose:eatPose,prop:eatProp("berry")},hungry:{group:"care",
name:"Hungry",about:"It is time to feed him",pop:14,pose:f=>{let r2=f%24>13&&f%24<21;return{eye:r2?"half":"open",lx:r2?1:-.4,ly:r2?1.4:-.6,mouth:r2?"sad":"flat",dx:r2&&f%4<2?1:0,hy:2,
curl:-.2,blush:!1}},prop:(d,f,P,o)=>{let t=o.t??1,b=ease2(ramp(t,.2,.6)),i=t<.6?0:t<.75?1:t<.9?2:3;if(t>.08&&flat(d,17,17,2,2,PAPER),b>0){let w=Math.max(3,Math.round(15*b)),h=Math.
max(3,Math.round(13*b));bubble(d,Math.round(2+(15-w)*.8),Math.round(16-h),w,h)}if(i){let l=layer();ITEMS[o.item||"apple"](l,9,14,f),l.forEach((c,n)=>{c&&Math.hypot(n%68-9,Math.floor(
n/68)-10)<i*2.6&&(d[n]=c)})}},after:(d,f)=>{let k=f%24-13;if(k>0&&k<8)for(let s of[0,1])for(let i=0;i<5;i++)put2(d,35+i*2+s*2-2,45+i%2+s*2-1+(k%4<2?0:1),GOLD2)}},full:{group:"care",
name:"Full and happy",once:1,about:"He has had enough",pose:f=>({fat:3,low:2,hy:2,eye:f>21&&f<27?"wide":"happy",mouth:f>21&&f<27?"open":"smile",blush:2,bob:f%16<8?0:1,curl:.3*wave(
f)}),prop:(d,f,P)=>{let k=f-22,x=P.head[0]-11-Math.min(k,16)*.5,y=P.head[1]+2-Math.min(k,16)*.9;if(k>0&&k<16){let l=layer();circ(l,x,y,k<4?1:k<10?2:3,"#c9f1ff"),stamp(d,l,{shade:!1}),
k>9&&put2(d,x-1,y-1,"#fff")}else if(k>15&&k<20)for(let i=0;i<6;i++){let g=TAU2*i/6,q=2+(k-15)*1.2;put2(d,x+Math.cos(g)*q,y+Math.sin(g)*q,k<18?"#c9f1ff":"#7d9fc4")}}},"play-ball":{group:"\
care",name:"Plays with a ball",stash:1,loose:1,grip:[()=>[13,42]],about:"You play with him",pose:f=>{let k=f%12;return{hy:k<2?3:k<4?-2:k>9?1:0,lx:-.8,ly:f<4?1:-1.5+2*Math.abs(k-6)/
6,eye:"open",mouth:k>9||k<3?"smile":"open",curl:.4*wave(f,4),tap:k<3?1:0}},prop:(d,f,P,o)=>{let fall=1-ease2(ramp(1-(o.t??1),0,.3)),up=fall*(f<6?ease2(f/6):f>41?1-ease2((f-41)/6):1),
k=f%12/12,y=43-up*(21+64*k*(1-k)*(f<6||f>41?.4:1)),x=9+7*up,l=layer();circ(l,x,y,4,"#f472b6"),stamp(d,l);let a2=Math.floor(f/2)%4,s=[[0,-2],[2,0],[0,2],[-2,0]][a2];rect(d,Math.round(
x+s[0])-1,Math.round(y+s[1])-1,2,2,"#fff")}},grow:{group:"care",name:"Grows a little",once:1,about:"Scale him up while he glows",pose:f=>({eye:f<10?"wide":f<32?"shut":"happy",mouth:f<
10?"open":f<32?"flat":"smile",dx:f>5&&f<26&&f%4<2?1:0,fat:f>14&&f<32&&f%6<3?2:0,hy:f>31&&f<38?-2:0,dy:f>31&&f<42?-4*arc((f-31)/11):0,fill:()=>mix3(GREEN,"#ffffff",f>5&&f<34?.25+.55*
Math.abs(wave(f,4))*ramp(f,5,12)*(1-ramp(f,30,34)):0)}),after:(d,f)=>{if(f>28)for(let i=0;i<8;i++){let k=(f-28)/18,a2=TAU2*i/8;k<.9&&star(d,34+Math.cos(a2)*(14+18*k),32+Math.sin(a2)*
(8+14*k),k<.5?1:0,i%2?GOLD2:"#fff")}}},quiet:{group:"care",name:"Keeps quiet",about:"Quiet mode: he stays put and hardly moves",pose:f=>({low:5,hy:7,eye:f>26&&f<34?"shut":"half",lx:-.6,
ly:.4,mouth:"smile",br:wave(f)>0?1:0,track:!0})},sip:{group:"eat",name:"Sips his coffee",about:"You give him the coffee he found",once:1,stash:1,pose:f=>{let u=SIP(f),[x,y]=CUPAT(u);
return{lx:-1.2,ly:.6,hy:-Math.round(2*u)-(u>.9&&f%4<2?1:0),paw:[x+2-2*u,y-2+u],eye:u>.6?"shut":f%16>12?"happy":"open",mouth:u>.3?"open":"smile",blush:u<.6&&f>16?2:1}},prop:(d,f,P)=>{
let u=SIP(f),[x,y]=CUPAT(u);if(u<.1)return ITEMS.mug(d,Math.round(x),Math.round(y)-1,f);let l=layer();cup(l,x,y,.95*u),l.forEach((c,i)=>{c&&!(u>.5&&P.over?.[i]&&Math.floor(i/68)<P.
head[1]+3)&&(d[i]=c)})},after:(d,f,P,o)=>{if((o.t??1)===1&&f>43)for(let i of[0,1,2])put2(d,13-(f-43)*1.5-i,33-i%2,"#e6e2ff")}},take:{group:"part",name:"Picks it up",once:1,pose:f=>{
let k=ease2(ramp(f,6,13)),p=f<6?lerp3(REST2,[8,44],ease2(f/5)):lerp3([8,44],[10,36],k);return{lx:-1.2,ly:f<10?1.4:.4,hy:f<9?2:0,paw:p}},prop:(d,f,P,o)=>{let k=ease2(ramp(f,6,13));ITEMS[o.
item||"gift"](d,Math.round(9+3*k),Math.round(47-11*k),f)}},groove:{group:"part",name:"Moves to the music",pose:f=>({hy:f%12<6?0:2,hx:Math.round(1.6*wave(f,2)),tap:f%12<6?2:0,eye:"h\
appy",curl:f%12<6?.4:-.3,fill:bands(f)})},snowman:{group:"extra",name:"Builds a snowman",stash:"melt",about:"Christmas",once:1,pose:f=>({lx:-1.2,ly:.6,hx:2,paw:f<30?lerp3(REST2,[15+
Math.round(1.5*wave(f,6)),43-Math.round(ramp(f,8,26)*13)],ramp(f,0,5)*(1-.5*ramp(f,27,29))):void 0,tailTo:f>28&&f<42?[Math.max(30,48-38*ramp(f,33,40)),16-10*arc(ramp(f,33,40)),ease2(
ramp(f,28,32))*(1-ease2(ramp(f,36,41)))]:void 0,eye:f>36?"happy":"open"}),prop:(d,f)=>{let g=(a2,b2)=>ramp(f,a2,b2),b=(x,y,r2)=>{if(r2<1)return;let l=layer();ell(l,x,y,r2,r2,"#f3f6\
ff"),stamp(d,l)};if(b(8,48-6*g(0,10),6*g(0,10)),b(8,40-4.4*g(10,20),4.4*g(10,20)),b(8,33-3.4*g(20,28),3.4*g(20,28)),f>29&&(put2(d,7,29,INK3),put2(d,10,29,INK3),rect(d,8,30,4,1,"#ff\
8a3c"),put2(d,8,35,INK3),put2(d,8,38,INK3)),f>31){let q=ramp(f,33,40),x=4+Math.round(38*(1-q)),y=Math.round(28-8*(1-q)-14*arc(q));flat(d,x+2,y-5,5,5,"#4a4080"),flat(d,x,y,9,1,"#4a4\
080"),rect(d,x+2,y-1,5,1,"#e8374a")}for(let y=48;y<52;y++)for(let x=0;x<16;x++)put2(d,x,y,null)}},dice:{group:"extra",stash:1,name:"Rolls the dice",about:"You press Reroll or Try a\
gain",once:1,pose:f=>({lx:-1,ly:f<20?1:0,eye:f>32?"happy":"open",arm:f<8?.3+f*.1:void 0,fill:x=>f>28&&x<14+(f-28)*7&&!(f>38&&x<14+(f-38)*7)?KINDS3[1]:GREEN}),prop:(d,f)=>{let p=Math.
min(1,f/26),x=18-12*p,y=40-14*Math.abs(Math.sin(Math.PI*p*2))*(1-p*.6),n=f<26?Math.floor(f/3)%4:3;block(d,x-3,y,8,8,PAPER);let q=[[[3,3]],[[1,1],[5,5]],[[1,1],[3,3],[5,5]],[[1,1],[
5,1],[3,3],[1,5],[5,5]]][n];for(let[i,j]of q)rect(d,Math.round(x-3)+i,Math.round(y)+j,2,2,n===3?VIO:INK3)}},hold:{group:"part",name:"Holds something",stash:1,pose:()=>({lx:-1,ly:.4,
paw:[10,36]}),prop:(d,f,P,o)=>o.bites?food(d,12,36,o.item,o.bites,f):ITEMS[o.item||"gift"](d,12,36,f)},fright:{group:"part",once:1,name:"Gets a fright",pose:f=>f<14?{eye:"wide",mouth:"\
open",dy:-11*arc(f/14),uncurl:.9,paddle:!0,fill:()=>mix3(GREEN,"#ffffff",.45)}:f<34?{eye:"wide",mouth:"open",dx:f%4<2?1:-1,uncurl:.5,lx:-1,fill:()=>mix3(GREEN,"#ffffff",.45*(1-ramp(
f,18,34)))}:{eye:"half",mouth:"flat",lx:-1},prop:(d,f)=>{f<22&&mark(d,12,8,"!")}},"hat-on":{group:"part",name:"Puts the Santa hat on",stash:1,pose:()=>({xmas:!0})},"cap-off":{group:"\
part",name:"Takes the nightcap off",stash:1,pose:()=>({cap:!0,eye:"half",mouth:"flat"})},carry:{group:"extra",name:"Brings you something",about:"After a walk off the screen",pose:f=>({
walk:f,bob:f%4<2?0:1,lx:-1,hy:-1}),prop:(d,f,P,o)=>{inMouth(d,o.item||Object.keys(ITEMS)[Math.floor(f/8)%6],P,f)}},coin:{group:"extra",name:"Finds a coin",about:"Stuck in the groun\
d, but not for long",once:1,keep:1,len:44,pose:f=>{let see=ease2(ramp(f,2,6)),pull=ease2(ramp(f,11,19))*(1-ramp(f,20,23)),down=ease2(ramp(f,32,36))*(1-ease2(ramp(f,38,42)));return{
lx:-1.4,ly:f<24||f>36?1.2:.6,hy:Math.round(2*see*(1-ramp(f,11,14))-2*pull+8*down-(f>21&&f<25?2:0)),hx:Math.round(2*pull-3*down),low:3*down+1.5*pull,dx:f>11&&f<20?(f%4<2?1:0)+Math.round(
pull):0,uncurl:.6*pull,eye:f>3&&f<9?"wide":f>11&&f<20?"angry":f>25&&f<28||f>29&&f<32||f>40?"shut":f>38?"happy":"open",mouth:f>6&&f<24?"open":f>23&&f<37?"none":"smile",blush:f>38?2:
1}},prop:(d,f,P)=>{let m=[P.head[0]-7,P.head[1]+4],rest=[4,46],tug=ramp(f,11,19),out=[4+(f>11&&f<20&&f%4<2?1:0),f<11?57-3*ease2(ramp(f,0,4)):54-Math.round(5*tug*tug)],lips2=[m[0]-3,
m[1]+4],c=out;if(f>19){let k=ease2(ramp(f,19,24));c=[out[0]+(lips2[0]-out[0])*k,49+(lips2[1]-49)*k-9*arc(k)]}f>24&&(c=lips2),f>32&&(c=f>36?rest:lerp3(lips2,rest,ease2(ramp(f,32,36))));
let l=layer();if(ITEMS.coin(l,c[0],c[1]),l.forEach((v,i)=>{v&&i<FLOOR*68&&(d[i]=v)}),f>6&&f<24){let n=ease2(ramp(f,6,9)),to=[c[0]+1,Math.min(45,c[1]-7)],x=m[0]+(to[0]-m[0])*n,y=m[1]+
(to[1]-m[1])*n;line2(d,m[0],m[1],x,y,"#ff6b8f"),rect(d,Math.round(x)-1,Math.round(y)-1,3,3,"#ff6b8f"),put2(d,x-1,y-1,"#ffc2d2")}if(f>2&&f<8&&star(d,7,43,f<4||f>6?0:1,"#fff8d8"),f>12&&
f<21&&f%3)for(let i of[-1,1])put2(d,4+i*(6+f%3),46-f%3,"#9a94c4");if(f>18&&f<24)for(let i of[-1,0,1])put2(d,4+i*(f-17)*1.6,46-(f-18)*(i?1.4:2.4),"#cfc8ff");(f===27||f===28||f===31)&&
star(d,c[0]-5,c[1]-7,f===28?2:1,"#ffffff"),f>37&&f<43&&star(d,8,38,f<39||f>41?0:1,"#fff1a8")}},give:{group:"extra",name:"Puts it down for you",about:"You can tap it to take it",once:1,
pose:f=>({hy:Math.round(-1+9*ease2(ramp(f,1,8))*(1-ease2(ramp(f,10,15)))),hx:-Math.round(3*ease2(ramp(f,1,8))*(1-ease2(ramp(f,10,15)))),low:3*ease2(ramp(f,1,8))*(1-ease2(ramp(f,10,
15))),eye:f>12&&f<40?"happy":"open",dy:f>14&&f<26?-3*arc((f-14)/12):0}),prop:(d,f,P,o)=>{{let id=o.item||"gift",k=ease2(ramp(f,6,10));if(k<1){let l=layer(),[x,y]=inMouth(l,id,P,f);
k>0?ITEMS[id](d,Math.round(x+(11-x)*k),Math.round(Math.min(47,y+(47-y)*k)),f):l.forEach((c,i)=>{c&&(d[i]=c)})}else ITEMS[id](d,11,47,f)}if(f>14&&f<34)for(let[i,j]of[[-7,-8],[0,-14],
[7,-9]])star(d,11+i,47+j-2,f<17||f>31?0:1,"#fff")}},art:{group:"extra",name:"Paints",stash:1,about:"A picture is attached to your message",pose:f=>({paw:BRUSH(f),hx:3,lx:-1,ly:0,mouth:"\
blep",fill:x=>x<24?kind(f/9.6):GREEN}),parts:[(d,f)=>{let l=layer();line2(l,4,47,9,20,"#c98a3a",1),line2(l,17,47,12,20,"#c98a3a",1),stamp(d,l),flat(d,2,22,16,15,PAPER);let k=f/48;k>
.1&&rect(d,3,32,Math.round(14*Math.min(1,k*4)),4,"#34d399"),k>.35&&ell(d,13,26,2,2,GOLD2),k>.55&&poly(d,[[4,33],[8,25],[12,33]],"#a78bfa"),k>.8&&star(d,6,25,1,"#f472b6")},(d,f)=>{let[
x,y]=BRUSH(f),l=layer();line2(l,x+2,y+1,x-6,y-2,"#c98a3a",1),stamp(d,l,{shade:!1}),rect(d,x-8,y-4,3,3,kind(f/9.6))}]}};function slide(dst,src,dx,dy){dx=Math.round(dx),dy=Math.round(
dy);let x0=68,x1=0,y0=52,y1=0;for(let y=0;y<52;y++)for(let x=0;x<68;x++){let c=src[y*68+x],v=y+dy,u=x+dx;c&&(x0=Math.min(x0,u),x1=Math.max(x1,u),y0=Math.min(y0,v),y1=Math.max(y1,v),
v>=0&&u>=0&&u<68&&v<FLOOR&&(dst[v*68+u]=c))}return[x0,x1,y0,y1]}let reach2=(d,x0,y0,x1,y1,c)=>{let l=layer();line2(l,x0,y0,x1,y1,c,3),rect(l,Math.round(x1)-1,Math.round(y1)-1,5,5,c),
stamp(d,l)};function ballOf(a2,turn,fill){let l=layer(),cx2=36,cy2=37,r2=(turn%4+4)%4;ell(l,cx2,cy2,9.7,9.7,1);let c=[[7,-8],[8,7],[-7,8],[-8,-7]][r2];ell(l,cx2+c[0],cy2+c[1],2.6,2.6,
1),l.forEach((v,i)=>{v&&(l[i]=fill(i%68,Math.floor(i/68)))}),stamp(a2,l);for(let i=0;i<=60;i++){let g=i/60*TAU2*1.35+r2*Math.PI/2,q=7.4-i/60*5.6;put2(a2,cx2+Math.cos(g)*q,cy2+Math.
sin(g)*q,mix3(fill(cx2,cy2),"#2a1f66",.5))}}function curlUp(a2,k,turn,fill,way=1){let src=a2.slice(),l=layer(),keep=1-.8*k,R0=9.7;a2.fill(null);for(let y=0;y<52;y++)for(let x=0;x<68;x++){
let u=x-36,v=y-37,r2=Math.hypot(u,v),q=r2<=R0?r2:R0+(r2-R0)/keep,g=Math.atan2(v,u)+way*k*1.5*Math.min(1,Math.max(0,q-5)/14),c=get(src,Math.round(36+Math.cos(g)*q),Math.round(37+Math.
sin(g)*q));c&&c.length<9&&(l[y*68+x]=c)}for(let y=0;y<52;y++)for(let x=0;x<68;x++){let c=get(l,x,y);c?put2(a2,x,y,c):[[-1,0],[1,0],[0,-1],[0,1]].some(([i,j])=>{let n=get(l,x+i,y+j);
return n&&n!==EDGE})&&put2(a2,x,y,EDGE)}if(k>.4){let b=layer(),rr=13*(k-.4)/.6+3;ballOf(b,turn,fill),b.forEach((c,i)=>{c&&Math.hypot(i%68-36,Math.floor(i/68)-37)<rr&&(a2[i]=c)})}}function hatSide(a2,x,y,sway){
let l=layer();poly(l,[[x-4,y-6],[x-1,y-10],[x+3,y-13],[x+8,y-14.5],[x+13,y-12.5],[x+16,y-8],[x+17,y-3+sway],[x+14,y-3+sway],[x+12.5,y-7],[x+11,y-4]],"#e8374a"),stamp(a2,l);let p=layer();
ell(p,x+16,y-1+sway,2.4,2.4,"#ffffff"),stamp(a2,p);let b=layer();line2(b,x-5,y-8,x+10,y-6,"#ffffff",3),stamp(a2,b,{thin:b})}function hatFront(a2,x,y,sway){let l=layer();poly(l,[[x-
6,y-7],[x-4,y-13],[x,y-17],[x+5,y-17.5],[x+10,y-16],[x+13,y-12+sway],[x+10,y-11+sway],[x+7,y-12],[x+7,y-7]],"#e8374a"),stamp(a2,l);let p=layer();ell(p,x+12,y-11+sway,2.4,2.4,"#ffff\
ff"),stamp(a2,p);let b=layer();rect(b,x-6,y-8,13,3,"#ffffff"),stamp(a2,b,{thin:b})}let HATS={santa:{s:hatSide,f:hatFront},beanie:{s:(a2,x,y,w)=>knit(a2,[[-4,-7],[-3,-12],[1,-15],[6,
-15],[10,-12],[11,-6]],[-5,-8,11,-6],[4,-18],x,y,w),f:(a2,x,y,w)=>knit(a2,[[-6,-7],[-6,-12],[-3,-15],[3,-15],[6,-12],[6,-7]],[-7,-8,6,-8],[0,-18],x,y,w)},party:{s:(a2,x,y,w)=>cone(
a2,[[-3,-7],[6,-19],[10,-6]],[6,-20],x,y,w),f:(a2,x,y,w)=>cone(a2,[[-6,-7],[0,-20],[6,-7]],[0,-21],x,y,w)},straw:{s:(a2,x,y)=>{brimmed(a2,x,y,[[-1,-8],[0,-13],[4,-15],[8,-13],[9,-7]],
[-9,-7,16,-5],"#f2cf6b","#e8507a")},f:(a2,x,y)=>{brimmed(a2,x,y,[[-5,-8],[-4,-13],[0,-15],[4,-13],[5,-8]],[-12,-7,12,-7],"#f2cf6b","#e8507a")}},top:{s:(a2,x,y)=>{brimmed(a2,x,y,[[-2,
-8],[-2,-18],[9,-17],[9,-6]],[-6,-8,13,-6],"#4a4470","#fbbf24")},f:(a2,x,y)=>{brimmed(a2,x,y,[[-5,-8],[-5,-18],[5,-18],[5,-8]],[-9,-8,9,-8],"#4a4470","#fbbf24")}},crown:{s:(a2,x,y)=>crown2(
a2,[[-4,-6],[-5,-13],[-1,-10],[2,-15],[5,-10],[9,-13],[9,-5]],[[-5,-14],[2,-16],[9,-14]],[2,-8],x,y),f:(a2,x,y)=>crown2(a2,[[-6,-7],[-7,-14],[-3,-11],[0,-16],[3,-11],[7,-14],[6,-7]],
[[-7,-15],[0,-17],[7,-15]],[0,-9],x,y)},band:{s:(a2,x,y,w,f)=>headband(a2,x,y,[-5,-8,8,-6],[9,-5],f),f:(a2,x,y,w,f)=>headband(a2,x,y,[-7,-7,7,-7],[8,-6],f),sink:4},feelers:{s:(a2,x,y,w,f)=>feelers(
a2,[[x+1,y-7,x-3,y-14],[x+5,y-7,x+5,y-15]],f),f:(a2,x,y,w,f)=>feelers(a2,[[x-3,y-7,x-6,y-14],[x+3,y-7,x+6,y-14]],f)},bugs:{s:(a2,x,y,w,f)=>feelers(a2,[[x+1,y-7,x-3,y-14],[x+5,y-7,x+
5,y-15]],f,"#e8374a"),f:(a2,x,y,w,f)=>feelers(a2,[[x-3,y-7,x-6,y-14],[x+3,y-7,x+6,y-14]],f,"#e8374a")},hearts:{s:(a2,x,y,w,f)=>bopper(a2,[[x+1,y-7,x-3,y-15],[x+5,y-7,x+7,y-15]],[x-
4,y-7,x+9,y-5],f),f:(a2,x,y,w,f)=>bopper(a2,[[x-4,y-7,x-7,y-15],[x+4,y-7,x+7,y-15]],[x-7,y-7,x+7,y-7],f)},bunny:{s:(a2,x,y,w,f)=>bunny(a2,x+1,x+6,y,[x-4,y-7,x+9,y-5],w),f:(a2,x,y,w,f)=>bunny(
a2,x-4,x+4,y,[x-7,y-7,x+7,y-7],w)},toadstool:{s:(a2,x,y)=>toadstool(a2,x+3,y-5,-.12),f:(a2,x,y)=>toadstool(a2,x,y-5,0)},witch:{s:(a2,x,y,w)=>witch(a2,[[-3,-8],[0,-14],[4,-19],[10,-22],
[15,-20+w],[14,-17+w],[10,-17],[9,-12],[10,-6]],[-9,-8,16,-5],x,y),f:(a2,x,y,w)=>witch(a2,[[-6,-8],[-4,-14],[-1,-20],[4,-23],[9,-21+w],[8,-18+w],[4,-18],[5,-13],[6,-8]],[-13,-7,13,
-7],x,y)},wreath:{s:(a2,x,y)=>wreath(a2,[x-5,y-6,x+9,y-4],x,y),f:(a2,x,y)=>wreath(a2,[x-8,y-6,x+8,y-6],x,y)},rocket:{s:(a2,x,y,w,f)=>rocket(a2,x+3,y-6,f),f:(a2,x,y,w,f)=>rocket(a2,
x,y-6,f)},shell:{s:(a2,x,y)=>shell(a2,x+3,y-4,.14),f:(a2,x,y)=>shell(a2,x,y-5,0)},acorn:{s:(a2,x,y)=>acorn(a2,x+3,y-5,.14),f:(a2,x,y)=>acorn(a2,x,y-5,0)},antlers:{s:(a2,x,y,w,f)=>antlers(
a2,[[x+1,y-6,-1],[x+6,y-5,1]],f),f:(a2,x,y,w,f)=>antlers(a2,[[x-4,y-6,-1],[x+4,y-6,1]],f)},prop:{s:(a2,x,y,w,f)=>propeller(a2,x+3,y,7,-4,3,f),f:(a2,x,y,w,f)=>propeller(a2,x,y,6.5,0,
0,f)}},NECKS={bow:{s:(a2,x,y)=>{strap(a2,x,y,"#b3243c",2),ribbon(a2,x+3,y+9)},f:(a2,x,y)=>ribbon(a2,x,y+9)},scarf:{s:(a2,x,y,f,up)=>{if(!up){let l2=layer(),w=Math.round(wave(f));poly(
l2,[[x+5,y+7],[x+10,y+6],[x+11+w,y+14],[x+6+w,y+15]],1),woolly(a2,l2,y)}let l=layer();strapOf(l,x,y,4),woolly(a2,l,y,!0)},f:(a2,x,y,f,up)=>{if(!up){let l2=layer(),w=Math.round(wave(
f));poly(l2,[[x+1,y+9],[x+6,y+9],[x+6+w,y+16],[x+1+w,y+16]],1),woolly(a2,l2,y)}let l=layer();rect(l,Math.round(x-7),Math.round(y+7),15,4,1),woolly(a2,l,y,!0)}},bandana:{s:(a2,x,y)=>kerchief(
a2,[[x+11,y+1],[x+9,y+6],[x+4,y+13],[x-2,y+7]],x,y),f:(a2,x,y)=>kerchief(a2,[[x-8,y+6],[x+9,y+6],[x+.5,y+15]],x,y)},lei:{s:(a2,x,y)=>blossoms(a2,[[x+10,y+3],[x+8,y+6],[x+5,y+8],[x+
2,y+9],[x-1,y+9]]),f:(a2,x,y)=>blossoms(a2,[[x-6,y+8],[x-3,y+10],[x,y+11],[x+3,y+10],[x+6,y+8]])},medal:{s:(a2,x,y,f)=>{strap(a2,x,y,"#4f8df5",2),coin(a2,x+4,y+11,f)},f:(a2,x,y,f)=>{
let l=layer();line2(l,x-5,y+6,x,y+10,"#4f8df5",2),line2(l,x+5,y+6,x,y+10,"#4f8df5",2),stamp(a2,l,{thin:l}),coin(a2,x,y+11,f)}}};function neckOn(a2,draw3,x,y,P,f){let l=layer();draw3(
l,Math.round(x),Math.round(y),f,P.hang2||P.hang),l.forEach((c,i)=>{c&&i<FLOOR*68&&(a2[i]=c)})}let strapOf=(l,x,y,t)=>{line2(l,x+9,y,x+7,y+5,1,t),line2(l,x+7,y+5,x+1,y+7,1,t)};function strap(a2,x,y,c,t){
let l=layer();strapOf(l,x,y+1,t),l.forEach((v,i)=>{v&&(l[i]=c)}),stamp(a2,l,{thin:l})}function ribbon(a2,x,y){let l=layer();for(let s of[-1,1])for(let i=1;i<6;i++)for(let j=-Math.ceil(
i/2);j<=Math.ceil(i/2);j++)put2(l,x+s*i,y+j,"#e8374a");stamp(a2,l);let k=layer();rect(k,x-1,y-1,3,3,"#ff7d8c"),stamp(a2,k,{shade:!1})}function woolly(a2,l,y,thin){l.forEach((v,i)=>{
if(v){let r2=Math.floor(i/68)-y;l[i]=thin?Math.floor(i%68/3)%2?"#ffd166":"#ff7a59":Math.floor(r2/2)%2?"#ffd166":"#ff7a59"}}),stamp(a2,l,thin?{thin:l}:{})}function kerchief(a2,pts,x,y){
let l=layer();poly(l,pts,"#3d6fe0"),l.forEach((v,i)=>{v&&(i%68-x+60)%4===1&&(Math.floor(i/68)-y+60)%4===1&&(l[i]="#fffaf0")}),stamp(a2,l)}function coin(a2,x,y,f){let l=layer();circ(
l,x,y,2.4,"#fbbf24"),stamp(a2,l),put2(a2,x,y,"#fff3c4"),f%48<5&&put2(a2,x-1,y-1,"#ffffff")}function headband(a2,x,y,b,knot,f){let t=layer(),w=Math.round(1.4*wave(f,2));line2(t,x+knot[0],
y+knot[1],x+knot[0]+6,y+knot[1]-2+w,"#c22a40",2),line2(t,x+knot[0],y+knot[1],x+knot[0]+6,y+knot[1]+3+w,"#c22a40",2),stamp(a2,t,{thin:t});let l=layer();line2(l,x+b[0],y+b[1],x+b[2],
y+b[3],"#e8374a",3),stamp(a2,l,{thin:l})}function feelers(a2,two,f,c="#ffd166"){let w=Math.round(wave(f,2));for(let[x0,y0,x1,y1]of two){let l=layer();line2(l,x0,y0,x1+w,y1,"#4a4266",
1),stamp(a2,l,{shade:!1});let b=layer();circ(b,x1+w,y1,2,c),stamp(a2,b)}}let band=(a2,b,c,t=2)=>{let l=layer();line2(l,b[0],b[1],b[2],b[3],c,t),stamp(a2,l,{thin:l})};function bopper(a2,two,b,f){
two.forEach(([x0,y0,x1,y1],n)=>{let w=Math.round(1.3*wave(f,2,n*.2));for(let i=0;i<=6;i++)put2(a2,x0+(x1+w-x0)*i/6+(i%2?1:0),y0+(y1+3-y0)*i/6,"#ffd0e0");let l=layer();art(l,x1+w-3,
y1-3,[".##.##.","#######","#######",".#####.","..###..","...#..."],{"#":"#ff4f86"}),stamp(a2,l),rect(a2,x1+w-2,y1-2,2,1,"#ffd0e0")}),band(a2,b,"#ff8fb1")}function bunny(a2,x1,x2,y,b,w){
let c="#fbf5ea";((x,lean)=>{let l2=layer();for(let j=0;j<14;j++){let r2=j<2?1.6:j>11?1.2:2.6,m=x+lean*j/13;for(let i=-3;i<=3;i++)Math.abs(i)<=r2&&put2(l2,m+i,y-7-j,c)}stamp(a2,l2);
for(let j=2;j<10;j++)rect(a2,Math.round(x+lean*j/13)-(j>7?0:1),Math.round(y-7-j),j>7?1:2,1,"#ff9fbd")})(x1,-2);let l=layer();for(let j=0;j<8;j++)for(let i=-2;i<=2;i++)put2(l,x2+i+j*
.2,y-7-j,c);ell(l,x2+5,y-12.5+w*.6,4.6,2.6,c),stamp(a2,l);for(let j=1;j<6;j++)rect(a2,Math.round(x2+j*.2)-1,Math.round(y-7-j),2,1,"#ff9fbd");rect(a2,Math.round(x2+5),Math.round(y-12+
w*.6),3,1,"#ff9fbd"),band(a2,b,"#a78bfa")}function toadstool(a2,cx2,y,tilt){let l=layer(),g=layer(),low=x=>y+(x-cx2)*-tilt;cx2=Math.round(cx2);for(let x=cx2-13;x<=cx2+13;x++){let u=(x-
cx2)/13.4,h=11.5*Math.sqrt(1-u*u);for(let j=0;j<h;j++)put2(l,x,low(x)-2-j,"#f04a55");Math.abs(x-cx2)<11&&rect(g,x,Math.round(low(x))-1,1,2,(x-cx2)%3?"#fbf5ea":"#d9cdb8")}stamp(a2,g,
{shade:!1}),stamp(a2,l);for(let[i,j,r2]of[[-7,-5,1.6],[-1,-9,2],[6,-6,2],[0,-3,1],[11,-3,.8],[-11,-3,.8]]){let q=layer();circ(q,cx2+i,low(cx2+i)+j-1,r2,"#fffaf0"),q.forEach((c,i2)=>{
c&&l[i2]&&(a2[i2]=c)})}}function witch(a2,top,b,x,y){brimmed(a2,x,y,top,b,"#5a3f9e","#ff9a3c");let k=layer(),m=Math.round(x+(b[0]+b[2])/2),n=Math.round(y+(b[1]+b[3])/2)-4;rect(k,m-
1,n,4,3,"#ffd84d"),k.forEach((c,i)=>{c&&(a2[i]=c)}),put2(a2,m,n+1,"#5a3f9e"),put2(a2,m+1,n+1,"#5a3f9e")}let PETALS=["#ff8fb1","#ffffff","#ffd84d","#b48cff","#ff8a5c"];function blossoms(a2,at2,from2=0){
let l=layer();at2.forEach(([x,y],n)=>{x=Math.round(x),y=Math.round(y);let c=PETALS[(n+from2)%5];for(let[i,j]of[[0,-1],[-1,0],[1,0],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]])put2(l,x+i,y+j,
i&&j?mix3(c,"#7a4a8c",.18):c);put2(l,x,y,c==="#ffd84d"?"#c9722a":"#ffc94d")}),stamp(a2,l,{shade:!1})}function wreath(a2,b){let g=layer();line2(g,b[0],b[1],b[2],b[3],"#3f9e4d",2);for(let n=0;n<
5;n++){let k=(n+.5)/5;put2(g,b[0]+(b[2]-b[0])*k,b[1]+(b[3]-b[1])*k-3,"#6cc95f")}stamp(a2,g,{thin:g}),blossoms(a2,[0,1,2,3].map(n=>[b[0]+(b[2]-b[0])*n/3,b[1]+(b[3]-b[1])*n/3-(n%2?2:
1)]))}function rocket(a2,x,y,f){x=Math.round(x);let u=Math.floor(f/3)%2,fire=layer();poly(fire,[[x-2,y-2],[x+2,y-2],[x+1,y+1+u],[x-1,y+1+u]],"#ff9a3c"),stamp(a2,fire,{shade:!1}),put2(
a2,x,y-1,"#fff3a8");let l=layer();poly(l,[[x-7,y-2],[x-6,y-5],[x-3,y-9],[x+3,y-9],[x+6,y-5],[x+7,y-2],[x+4,y-4],[x-4,y-4]],"#f04a55"),stamp(a2,l);let b=layer();rect(b,x-2,y-13,5,11,
"#fbf5ea"),stamp(a2,b);let t=layer();poly(t,[[x-3,y-13],[x,y-19],[x+3,y-13]],"#f04a55"),stamp(a2,t),rect(a2,x-1,y-11,3,3,"#4f8df5"),put2(a2,x-1,y-11,"#cfe4ff")}function shell(a2,cx2,y,tilt){
let l=layer();cx2=Math.round(cx2);for(let x=cx2-9;x<=cx2+9;x++){let u=(x-cx2)/9.4,h=12*Math.sqrt(1-u*u),low=y+(x-cx2)*tilt-[0,1,2,1][(x-cx2+40)%4];for(let j=Math.round(y-h);j<=low;j++)
put2(l,x,j,"#fffaf0")}for(let[i,j,c]of[[-5,-4,"#ff9fbd"],[0,-8,"#7fd6e8"],[5,-5,"#b48cff"],[0,-3,"#ffd166"]])for(let[p,q]of[[0,0],[1,0],[0,1],[1,1]])get(l,cx2+i+p,Math.round(y)+j+q)&&
put2(l,cx2+i+p,Math.round(y)+j+q,c);stamp(a2,l)}function acorn(a2,cx2,y,tilt){let l=layer();cx2=Math.round(cx2);for(let x=cx2-10;x<=cx2+10;x++){let u=(x-cx2)/10.4,h=8.5*Math.sqrt(1-
u*u),low=Math.round(y+(x-cx2)*tilt);for(let j=Math.round(low-h);j<=low;j++)put2(l,x,j,(x+(low-j)+60)%4===0||(x-(low-j)+60)%4===0?"#7a4a24":"#a8703a")}let s=layer();line2(s,cx2,y-9,
cx2+2,y-13,"#7a4a24",2),stamp(a2,s,{shade:!1}),stamp(a2,l);let v=layer();poly(v,[[cx2+3,y-11],[cx2+7,y-15],[cx2+12,y-14],[cx2+8,y-10]],"#ff9a3c"),stamp(a2,v),line2(a2,cx2+4,y-11,cx2+
9,y-13,"#c9502a")}function antlers(a2,two,f){let l=layer();for(let[x,y,s]of two)line2(l,x,y,x+s*3,y-8,"#d9a566",2),line2(l,x+s*3,y-8,x+s*2,y-14,"#d9a566",2),line2(l,x+s*2,y-6,x+s*7,
y-10,"#d9a566",2),line2(l,x+s*7,y-10,x+s*7,y-13,"#d9a566",1);stamp(a2,l,{thin:l}),two.forEach(([x,y,s],m)=>[[2,-5],[6,-9],[3,-11]].forEach(([i,j],n)=>{let on=(Math.floor(f/8)+n+m)%
3,c=["#ff5a5a","#ffd84d","#5ac8ff"][(n+m)%3];rect(a2,Math.round(x+s*i),Math.round(y+j),2,2,on?c:mix3(c,"#3a2f5c",.5))}))}let RIM={shades:"#ff7a59",stars:"#ffc94d",hearts:"#ff4f86"};
function specs(a2,o,eyes2,ear){let kind2=SUIT?.specs||o.face;if(kind2){if(ear!==void 0){let[x,y]=eyes2[0],l=layer();line2(l,x+5,y-1,ear,y-2,RIM[kind2],1),stamp(a2,l,{shade:!1})}else{
let[p,q]=eyes2,l=layer();line2(l,p[0]+5,p[1]-1,q[0]-5,q[1]-1,RIM[kind2],1),stamp(a2,l,{shade:!1})}for(let[ex,ey]of eyes2){let x=Math.round(ex),y=Math.round(ey);if(kind2==="shades"){
let l=layer();for(let j=-5;j<=5;j++)for(let i=-6;i<=6;i++)Math.abs(i)+Math.max(0,j)<=7&&j<5&&j>-5&&(j===-4||Math.abs(i)===6||Math.abs(i)+Math.max(0,j)===7||j===4?put2(l,x+i,y+j,"#f\
f7a59"):put2(a2,x+i,y+j,mix3(get(a2,x+i,y+j)||INK3,"#2b1f5c",.68)));stamp(a2,l,{shade:!1,ink:!1}),line2(a2,x-3,y,x-1,y-2,"#b9b2e6"),put2(a2,x+1,y-2,"#b9b2e6")}else if(kind2==="hear\
ts"){let l=layer(),inside=(i,j)=>{let u=Math.abs(i)/8.6,v=-(j-1)/8.2,q=u*u+v*v-.62;return q*q*q-u*u*v*v*v*1.5<0};for(let j=-10;j<=10;j++)for(let i=-9;i<=9;i++)inside(i,j)&&Math.hypot(
i,j)>4.4&&put2(l,x+i,y+j,"#ff4f86");stamp(a2,l,{thin:l}),put2(a2,x-5,y-4,"#ffd0e0"),put2(a2,x-4,y-5,"#ffd0e0")}else{let l=layer();for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){let d=Math.
hypot(i,j),g=Math.atan2(i,-j)/TAU2*5,v=Math.abs(g-Math.round(g))*2,r2=9.4-4*v**.8;d<=r2&&d>4.4&&put2(l,x+i,y+j,"#ffc94d")}stamp(a2,l,{thin:l}),put2(a2,x-1,y-7,"#ffffff"),put2(a2,x+
6,y-2,"#fff3cf")}}}}let flower=(x,y,dots,c,m)=>{for(let[i,j]of dots){let u=x-i,v=y-j;if(!u&&!v)return m;if(Math.abs(u)+Math.abs(v)===1)return c}},near2=(x,y,dots,r2=1.6)=>dots.some(
([i,j])=>Math.hypot(x-i,y-j)<=r2),SUITS={spider:{fill:(x,y)=>WEB(x,y),mask:!0,eye:"mask"},ninja:{fill:(x,y)=>y>44?"#453f72":"#625b98",mask:!0,hat:"band",face:(a2,h,x,y,w)=>{for(let j=-4;j<=
3;j++)for(let i=-Math.ceil(w);i<=w;i++)(i/w)**2+(j/4.6)**2<=1&&get(h,Math.round(x+i),Math.round(y+j))&&get(h,Math.round(x+i)+Math.sign(i),Math.round(y+j))&&put2(a2,x+i,y+j,GREEN)}},
bee:{fill:(x,y)=>y>44||x>35&&Math.floor((x-36)/4)%2===0?"#4a4266":"#ffc94d",hat:"feelers",back:(a2,x,y,f,front2)=>{let u=f%4<2?1:0;for(let[i,j]of front2?[[-13,-1],[13,-1]]:[[6,-7],
[1,-8]]){let l=layer();ell(l,x+i,y+j-u,front2?6:3.6,front2?4:6.4,"#d8efff"),stamp(a2,l)}}},cupid:{fill:()=>GREEN,bare:!0,hat:"hearts",back:(a2,x,y,f,front2)=>{let u=wave(f,2)>.2?1:
0;for(let s of front2?[-1,1]:[1]){let l=layer(),m=front2?s*7:1;poly(l,(pts=>pts.map(([i,j])=>[x+m+s*i,y+j-(i>4?u:0)]))([[0,1],[0,-5],[4,-11],[11,-14],[14,-13],[13,-10],[14,-8],[11,
-6],[12,-4],[8,-2],[8,0],[4,2]]),"#ffffff"),stamp(a2,l);for(let[i,j]of[[4,-6],[5,-6],[7,-7],[8,-8],[4,-2],[5,-3],[7,-4]])put2(a2,x+m+s*i,y+j-(i>4?u:0),"#c9d4f5")}}},ladybird:{smooth:!0,
hat:"bugs",fill:(x,y,q={})=>q.k==="head"||q.k==="leg"||q.k==="arm"||q.k==="sleeve"||q.k==="belly"?"#4a4266":q.k==="ball"?near2(x,y,[[31,32],[40,31],[36,38],[29,40],[43,39]],1.9)?"#\
4a4266":"#f04a4a":near2(x,y-q.y,[[36,31],[40.5,33.5],[45,32],[37,37]],1.7)||q.tail&&near2(x,y-q.y,[[51,38],[58,37],[63,31],[58,24.5],[51.5,27]],1.2)?"#4a4266":"#f04a4a",face:(a2,h,x,y,w)=>{
for(let j=-4;j<=4;j++)for(let i=-Math.ceil(w);i<=w;i++)(i/w)**2+(j/5)**2<=1&&get(h,Math.round(x+i),Math.round(y+j))&&get(h,Math.round(x+i)+Math.sign(i),Math.round(y+j))&&put2(a2,x+
i,y+j,GREEN)},back:(a2,x,y,f,front2)=>{if(!front2)return;let l=layer();ell(l,x,y,16,10,"#f04a4a"),stamp(a2,l);for(let s of[-1,1])for(let[i,j]of[[12,-3],[13,3]]){let q=layer();circ(
q,x+s*i,y+j,1.4,"#4a4266"),q.forEach((c,i2)=>{c&&l[i2]&&(a2[i2]=c)})}}},summer:{smooth:!0,specs:"shades",bare:!1,fill:(x,y,q={})=>(q.k==="sleeve"?y>43:q.k==="leg"?q.x>36||y>40+q.y:
q.k!=="sleeve"&&q.k!=="body"&&q.k!=="belly"&&q.k!=="ball"||q.tail?.[Math.floor(y)*68+Math.floor(x)]&&(q.k!=="body"||x>47))?GREEN:flower(Math.floor(x),Math.floor(y)-(q.y||0),[[32,34],
[38,31],[36,38],[43,34],[41,40],[46,30],[27,39],[38,44],[47,39]],"#ffffff","#ffc94d")||"#1fb6d6",over:(a2,x,y,pts,front2)=>{if(front2==="belly"){let l=layer();for(let j=36;j<48;j++)
for(let i=30-(j>42?1:0);i<=34+(j>42?1:0);i++)get(a2,i,j)&&put2(a2,i,j,i===30-(j>42?1:0)||i===34+(j>42?1:0)?"#148aa6":mix3(GREEN,"#fff3c4",.75))}}},fireworks:{smooth:!0,hat:"rocket",
fill:(x,y,q={})=>{let v=y-(q.y||0);for(let[i,j,c]of SKY[q.k==="head"?"head":q.k==="belly"||q.k==="sleeve"?"belly":q.tail&&x>48?"tail":"body"]){let u=Math.round(x-i),w=Math.round(v-
j),n=Math.max(Math.abs(u),Math.abs(w));if(!n)return"#ffffff";if(n===1&&(!u||!w))return mix3(c,"#ffffff",.5);if(n<4&&(!u||!w)&&n>1||n===2&&Math.abs(u)===Math.abs(w))return c}return"\
#3a3a86"},over:(a2,x,y,pts,front2,f)=>{if(front2==="belly"||!pts?.length)return;let[u,v]=pts[pts.length-1].map(Math.round),k=Math.floor(f/2)%4;for(let n=0;n<8;n++){let g=n*TAU2/8+k*
.4,r2=3+(n+k)%3;put2(a2,u+Math.cos(g)*r2,v+Math.sin(g)*r2,["#ffd84d","#ffffff","#ff9a3c"][(n+k)%3])}rect(a2,u-1,v-1,2,2,"#fffbe0")}},hatched:{smooth:!0,bare:!1,hat:"shell",fill:(x,y,q={})=>(q.
k==="leg"||q.k==="sleeve"||q.k==="arm")&&y>44?"#ff9a3c":q.k==="belly"?"#fff0a8":"#ffd84d",face:(a2,h,x,y,w)=>{let l=layer();w>10?poly(l,[[x-3,y+2],[x+3,y+2],[x+2,y+4],[x,y+5],[x-2,
y+4]],"#ff9a3c"):poly(l,[[x-7,y-1],[x-7,y+3],[x-12,y+2]],"#ff9a3c"),stamp(a2,l,{shade:!1})},back:(a2,x,y,f,front2)=>{let u=wave(f,2)>.2?1:0;for(let s of front2?[-1,1]:[1]){let l=layer(),
m=x+(front2?s*9:0);poly(l,[[0,2],[0,-4],[5,-8-u],[9,-7-u],[8,-4-u],[10,-3],[7,0],[8,2],[4,4]].map(([i,j])=>[m+s*i,y+j]),"#ffc233"),stamp(a2,l)}}},autumn:{smooth:!0,bare:!1,hat:"aco\
rn",fill:(x,y,q={})=>{let v=y-(q.y||0),cx2=Math.floor(x/5),cy2=Math.floor(v/5),b=99,b2=99,c=0;for(let j=cy2-1;j<=cy2+1;j++)for(let i=cx2-1;i<=cx2+1;i++){let h=(i*73+j*151+9999)*37%
97,d=Math.hypot(x-(i+.2+h%7/10)*5,v-(j+.2+h%5/7)*5);d<b?(b2=b,b=d,c=h%4):d<b2&&(b2=d)}let leaf=["#e8622e","#f2a63b","#c93f35","#ffcf4a"][c];return b2-b<.7?mix3(leaf,"#6b2f1c",.4):leaf}},
reindeer:{smooth:!0,bare:!1,hat:"antlers",fill:(x,y,q={})=>(q.k==="leg"||q.k==="sleeve"||q.k==="arm")&&y>44?"#5c3a2a":q.k==="belly"||q.k==="body"&&near2(x,y-(q.y||0),[[37,32],[42,30],
[41,35],[46,33]],.8)?"#f0d9b5":"#b5753f",face:(a2,h,x,y,w,f)=>{let l=layer(),[i,j]=w>10?[x,y+1]:[x-8,y-1];circ(l,i,j,2.4,"#ff3b4e"),stamp(a2,l),put2(a2,i-1,j-1,"#ffd0d4")}},bones:{
smooth:!0,mask:!0,fill:(x,y,q={})=>q.k==="head"||q.k==="ball"&&Math.abs(Math.hypot(x-36,y-37)-6.4)<1.6&&Math.floor((Math.atan2(y-37,x-36)/TAU2+1)*14)%2?BONE:"#56509a",leg:(a2,x,x1,y0,y1)=>{
for(let j=0;j<3;j++)put2(a2,x1+1,y1-2+j,BONE);put2(a2,x1-1,y1+1,BONE),put2(a2,x1+1,y1+1,BONE),put2(a2,x1+3,y1+1,BONE)},over:(a2,x,y,pts,front2)=>{if(front2!=="belly")for(let n=0,i=front2?
34:60;i<pts.length-4;i+=front2?13:12,n++){let[u,v]=pts[i];rect(a2,Math.round(u-1),Math.round(v-1),n>7?1:2,n>7?1:2,BONE)}if(front2==="belly"){line2(a2,32,37,32,45,BONE);for(let[j,w]of[
[39,4],[41,5],[43,4]])rect(a2,32-w,j,2*w+1,1,BONE)}if(!front2){line2(a2,34,31+y,47,33+y,BONE);for(let[i,h]of[[36,5],[39,5],[42,4]])line2(a2,i,32+y,i+1,31+y+h,BONE),put2(a2,i,32+y+h,
BONE)}},face:(a2,h,x,y,w)=>{let e2=w>10?[[x-w+6,y-1],[x+w-6,y-1]]:[[x,y-1]];for(let[i,j]of e2){let l=layer();circ(l,i,j,5.6,"#3a3354"),l.forEach((c,n)=>{c&&h[n]&&(a2[n]=c)})}let m=w>
10?[x-4,x+4,y+6]:[x-7,x+3,y+4];w>10&&(put2(a2,x-1,y+2,"#3a3354"),put2(a2,x+1,y+2,"#3a3354"));for(let i=Math.round(m[0]);i<=m[1];i++)put2(a2,i,m[2],"#3a3354"),(i-Math.round(m[0]))%2&&
(put2(a2,i,m[2]+1,"#3a3354"),put2(a2,i,m[2]-1,"#3a3354"))}}},BONE="#f4efe2",SKY={head:[[29,31,"#5fe3c8"]],belly:[[32,41,"#ffd84d"]],tail:[[55,38,"#ffd84d"],[63,28,"#ff7fae"]],body:[
[40,34,"#ff7fae"]]},SPIDER=new Set(["hero","egg-spider","egg-spin","egg-land"]),OWN_SUIT=new Set([...SPIDER,"egg-wire"]),look=e2=>SUIT?.eye&&["open","half","wide","angry"].includes(
e2)?SUIT.eye:e2,hushed=m=>!!SUIT?.mask&&!["open","yawn","blep","grit"].includes(m);function putHat(a2,hat,x,y,sway,f,top,press){x=Math.round(x),y=Math.round(y);let up=Math.max(0,Math.
min(22,Math.floor(44-y))),l=layer();hat(l,x,y+up,sway,f);let t=l.findIndex(Boolean);if(t<0)return;t=Math.floor(t/68)-up;let base=Math.round(y-5),low=Math.max(0,top,press?Math.round(
t+(base-2-t)*press):0);for(let r2=low;r2<52;r2++){let from2=r2>=base||t>=low?r2:Math.round(t+(r2-low)*(base-t)/Math.max(1,base-low));if(from2+up<52)for(let i=0;i<68;i++){let c=get(
l,i,from2+up);c&&put2(a2,i,r2,c)}}}let moved=(pts,x,y)=>pts.map(([i,j])=>[x+i,y+j]);function knit(a2,dome,b,pom,x,y,w){let l=layer();poly(l,moved(dome,x,y),1),l.forEach((v,i)=>{v&&
(l[i]=Math.floor((Math.floor(i/68)-Math.round(y)+60)/2)%2?"#4f8df5":"#ffd166")}),stamp(a2,l);let p=layer();circ(p,x+pom[0]+w*.4,y+pom[1],2,"#fffaf0"),stamp(a2,p);let r2=layer();line2(
r2,x+b[0],y+b[1],x+b[2],y+b[3],"#fffaf0",3),stamp(a2,r2,{thin:r2})}function cone(a2,pts,tip,x,y,w){let l=layer();poly(l,moved(pts,x,y),1),l.forEach((v,i)=>{v&&(l[i]=Math.floor((i%68-
Math.round(x)+Math.floor(i/68)-Math.round(y)+90)/3)%3?"#a78bfa":"#ffd166")}),stamp(a2,l);let p=layer();circ(p,x+tip[0]+w*.4,y+tip[1],1.6,"#ff6b9d"),stamp(a2,p)}function brimmed(a2,x,y,top,b,c,band2){
let l=layer();poly(l,moved(top,x,y),c),stamp(a2,l);for(let j=0;j<52;j++)for(let i=0;i<68;i++)if(get(l,i,j)){let at2=y+b[1]+(b[3]-b[1])*(i-x-b[0])/(b[2]-b[0])-j;at2>=2&&at2<4.5&&put2(
a2,i,j,band2)}let r2=layer();line2(r2,x+b[0],y+b[1],x+b[2],y+b[3],c,2),stamp(a2,r2,{thin:r2})}function crown2(a2,pts,tips,gem,x,y){let l=layer();poly(l,moved(pts,x,y),"#fbbf24"),stamp(
a2,l);for(let[i,j]of tips){let t=layer();rect(t,Math.round(x+i),Math.round(y+j),2,2,"#fff3c4"),stamp(a2,t,{shade:!1})}rect(a2,Math.round(x+gem[0]),Math.round(y+gem[1])-1,2,2,"#e837\
4a")}function propeller(a2,x,y,r2,peak,tilt,f){let l=layer();poly(l,moved([[-r2,-7],[-r2+1,-11],[-3,-14],[3,-14],[r2-1,-11],[r2,-7+tilt/2]],x,y),1),l.forEach((v,i)=>{if(v){let q=(i%
68-x+r2)/(2*r2);l[i]=q<.33?"#ff6b6b":q<.67?"#ffd166":"#4f8df5"}}),stamp(a2,l);let p=layer();peak?line2(p,x-r2-5,y-6,x-r2+5,y-7,"#34a0f0",2):line2(p,x-r2-1,y-7,x+r2,y-7,"#34a0f0",2),
stamp(a2,p,{thin:p});let m=layer(),n=[6,4,1,4][Math.floor((f||0)/3)%4];rect(m,Math.round(x),Math.round(y-17),1,3,"#cfc8ff"),rect(m,Math.round(x-n),Math.round(y-18),2*n+1,1,"#ff6b9d"),
stamp(a2,m,{shade:!1})}let FOLLOW=new Set("idle-calm idle-sway idle-front look walk sneak carry hold peek hang hang-walk hang-tap hang-front hang-wave hang-gum hang-dangle hang-str\
etch wait-sign wait-wave wait-hop hello gum done-card done-cheer long-music stuck-shrug fish-huff drag-paddle float jump tap-hearts tap-nuzzle tickle-giggle snowman munch cap-off".
split(" ")),GLANCE=new Set("work-laptop work-pencil search-glass search-book build-blocks build-hammer long-coffee fishing art tidy-sweep hang-read think-colours".split(" ")),DITHER=[
0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],CLOSED=new Set(["shut","sleep","happy","cross"]);function blend(q,p,k,up){let e2=k*k*(3-2*k),was=q.fill,will=p.fill||SKIN,hang=!!(p.hang||up),
out={...p},fill=(x,y)=>mix3(was(x,y),will(x,y),e2),tuck={lx:0,ly:0,eye:"shut",mouth:"dot",low:5,hy:8,uncurl:0},rolled=n=>({...tuck,ball:n,hang:p.hang,air:!0,dy:p.dy,fill}),turned=!!q.
hang!==hang||!!q.onBack!=!!p.onBack,off=q.hang&&!hang?-20:!q.hang&&hang&&!up?20:0;if(turned&&!up&&!p.turn){let own2=n=>({...q,hang2:q.hang,air:q.air||q.hang,cap:p.cap,helmet:void 0,
phones:void 0,glasses:void 0,paw:void 0,pawL:void 0,pawR:void 0,tailTo:void 0,walk:void 0,eye:n>.3?"shut":q.eye,roll:Math.min(.95,n),rollTo:p.ball||0,fill}),round=(n,dy)=>({...tuck,
ball:n,air:!0,dy,fill});return p.ball!==void 0?k<.55?own2(k/.55):round(p.ball,(p.dy||0)+off*(1-ramp(k,.55,1))):q.ball!==void 0?k<.4?round(q.ball+Math.floor(k*10),(q.dy||0)-off*ramp(
k,0,.4)):{...out,fill,eye:k<.7?"shut":p.eye,roll:.95*(1-ramp(k,.4,1)),rollTo:0}:k<.5?{...own2(k*2),dy:(q.dy||0)-(q.hang?-1:1)*Math.abs(off)/2*ramp(k,.3,.5)}:{...out,fill,eye:k<.75?
"shut":p.eye,dy:(p.dy||0)+off/2*(1-ramp(k,.5,.7)),roll:.95*(1-ramp(k,.5,1)),rollTo:0}}if(p.ball!==void 0)return q.ball!==void 0||k>.5||q.hang!==hang?{...out,fill}:blend({...q,fill:was},
{...tuck,front:q.front,hy:q.front?4:8,hang:p.hang,air:!0,fill:will,roll:.9,rollTo:p.ball},k*2,up);if(q.hang!==hang&&k<.5)return rolled(Math.floor(k*8));if((q.ball!==void 0||q.hang!==
hang)&&(q={...tuck,front:p.front,hy:p.front?4:8,low:p.front?0:5,roll:.9,rollTo:q.ball||0,...q.ball!==void 0&&q.hang===hang&&{dy:q.dy,dx:q.dx}}),!!q.front!=!!p.front){let n=p.front?
k:1-k,now2=k<.5?q:p,v={lx:0,ly:0,mouth:"flat",eye:"half",hang:p.hang,air:p.air||q.air,low:now2.front?0:now2.low,dy:(q.dy||0)+((p.dy||0)-(q.dy||0))*e2,dx:(q.dx||0)+((p.dx||0)-(q.dx||
0))*e2,cap:p.cap,helmet:p.helmet,notail:p.notail&&n>.6,fill};return n>.62?{...v,front:!0,eye:k>.8?p.eye:"half",hx:Math.round((n-1)*6),hy:(now2.front&&now2.hy||0)*(n-.62)/.38}:{...v,
turn:n<.2?0:(n-.2)/.42,hy:(now2.front?0:now2.hy||0)*(1-n)}}for(let f of["hx","hy","dx","dy","ty","low","bob","fat","br","curl","uncurl","lx","ly","swish","fade","tap"])if(q[f]||p[f]){
let v=(q[f]||0)+((p[f]||0)-(q[f]||0))*e2;out[f]=/^(low|curl|uncurl|lx|ly|fade|swish)$/.test(f)?v:Math.round(v)}if(!p.front&&q.paw&&!p.paw&&k<.7)out.paw=lerp3(q.paw,REST2,k/.7);else if(p.
paw){let o=q.paw||REST2;out.paw=p.paw.map((v,i)=>o[i]+(v-o[i])*e2)}for(let f of["armL","armR"])(q[f]!==void 0||p[f]!==void 0)&&(out[f]=(q[f]||0)+((p[f]||0)-(q[f]||0))*e2);if(p.front)
for(let[f,s]of[["pawL",-1],["pawR",1]])(q[f]||p[f])&&(out[f]=lerp3(q[f]||raised(s,q[s<0?"armL":"armR"]||0),p[f]||raised(s,p[s<0?"armL":"armR"]||0),e2));if(q.eye!==p.eye){let shut=CLOSED.
has(q.eye)||CLOSED.has(p.eye);out.eye=k<.3?q.eye:k>.7?p.eye:shut?CLOSED.has(p.eye)?k<.5?"half":"shut":k<.5?"shut":"half":k<.5?q.eye:p.eye}return(q.roll||p.roll)&&(out.roll=(q.roll||
0)+((p.roll||0)-(q.roll||0))*(p.roll?k:Math.min(1,k*1.6)),out.rollTo=p.roll?p.rollTo:q.rollTo),k<.5&&(out.mouth=q.mouth,out.tail=q.tail,p.walk===void 0&&(out.walk=q.walk)),{...out,
fill}}function draw2(id,frame2,o={}){let own2=GREEN,was=UP,back2=BACK,suit=SUIT;SUIT=o.suit&&!o.tint&&!SPIDER.has(id)&&SUITS[o.suit]||null,SUIT?.hat&&!o.hat&&(o={...o,hat:SUIT.hat}),
UP=!!o.up,BACK=!!o.flip,o.tint&&(GREEN=o.tint);try{return paintRollo(id,frame2,o)}finally{SUIT=suit,GREEN=own2,UP=was,BACK=back2}}let poseOf=(a2,f)=>{let p=a2.pose(f);return p.arm!==
void 0&&!p.front&&(p.paw=[22-3*p.arm,Math.min(43,42-5*p.arm)]),p};function paintRollo(id,frame2,o){if(A[id].flip){let u=draw2(A[id].flip,frame2,{...o,shadow:!1,up:!0}),z=layer();z.
P=u.P,z.src={...u.src,id};for(let y=3;y<52;y++)for(let x=0;x<68;x++)z[y*68+x]=u[(54-y)*68+x];return z}let a2=A[id],N4=a2.len||48,f=(Math.floor(frame2)%N4+N4)%N4,d=layer(),rest=o.from&&
o.mix<1?o.mix:1,body=layer(),t=o.t??1,blinking=f===30||f===31||f===36,P={lx:0,ly:0,mouth:"smile"};for(let[k,v]of Object.entries(poseOf(a2,f)))v!==void 0&&(P[k]=v);if(P.ball===void 0&&
!P.fade){let near3=[-2,-1,1].map(i=>a2.once||f+i>=0&&f+i<N4?poseOf(a2,Math.max(0,Math.min(N4-1,f+i))):poseOf(a2,(f+i+N4)%N4)).filter(q=>q.ball===void 0&&!q.front==!P.front);for(let k of[
"hx","hy","low","ty","fat","curl","uncurl"])if(P[k]||near3.some(q=>q[k])){let v=near3.reduce((n,q)=>n+(q[k]||0),P[k]||0)/(near3.length+1);P[k]=/^(low|curl|uncurl)$/.test(k)?v:Math.
round(v)}if(!a2.stash&&[P,...near3].some(q=>q.paw)&&[P,...near3].some(q=>!q.paw)){let all=[P,...near3].map(q=>q.paw||REST2);P.paw=[0,1].map(j=>all.reduce((n,q)=>n+q[j],0)/all.length)}
let m=near3.filter(q=>q.fill).length+(P.fill?1:0),one3=P.fill||near3.find(q=>q.fill)?.fill;m&&m<=near3.length&&(P.fill=(x,y)=>mix3(SKIN(x,y),one3(x,y),m/(near3.length+1)))}if(P.ball===
void 0&&!a2.stash)for(let s of[1,-1])for(let n=1;n<4&&!P.roll;n++){let g=a2.once?f+s*n:(f+s*n+N4)%N4,q=g>=0&&g<N4&&a2.pose(g);q&&q.ball!==void 0&&(P.roll=1-n/4,P.rollTo=q.ball)}o.cap&&
P.ball===void 0&&(P.cap=!0),SUIT&&!OWN_SUIT.has(id)&&(P.fill=void 0),P.eye??=blinking?"shut":"open",P.br??=P.walk===void 0&&!P.air&&!P.low&&wave(f,2)>0?1:0,o.lx!==void 0&&(P.track||
FOLLOW.has(id)||GLANCE.has(id)&&f>30&&f<46)&&(P.lx=o.lx,P.ly=o.ly,P.track!==2&&(P.l2=void 0)),P.fade&&a2.pop&&(P.fade=ease2(ramp(t,.35,1)),t<.35&&f<24&&(P.eye="wide")),(P.hang||o.up)&&
(P.hang2=!0,P.dy=o.up?0:P.dy,P.swing=2.2*Math.sin(TAU2*f/48));let parts=a2.parts||(a2.prop?[a2.prop]:[]),wears=!!(P.cap&&!o.cap||P.helmet||P.phones||P.glasses||P.xmas),going=t<1&&a2.
stash&&a2.stash!=="melt",plan=going?planOf(a2):null,seg=(k,i=0)=>{if(!plan)return 1;let n=0;for(let[q,j,len]of plan){if(q===k&&j===i)return Math.max(0,Math.min(1,(t*plan.total-n)/len));
n+=len}return a2.live&&k==="part"?0:1},wt=wears&&going?seg("wear"):1,pt=i=>seg("part",i),moving=going&&!a2.live?parts.findIndex((_,i)=>pt(i)>0&&pt(i)<1):-1;P.worn=wt>=.8;let opt={...o,
open:seg("setup")},paintParts=()=>parts.map(p=>{let l=layer();return a2.live&&going||p(l,f,P,opt),l}),slides=[],drawn=going?paintParts():null;if(P.hold&&P.front&&(P.pawL=[23,P.hold+
3+Math.round(P.dy||0)],P.pawR=[37,P.hold+3+Math.round(P.dy||0)],P.late=!0),going){let box=l=>{let x0=68,x1=0,y0=52,y1=0;return l.forEach((c,i)=>{if(c){let x=i%68,y=Math.floor(i/68);
x0=Math.min(x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)}}),{x0,x1,y0,y1,none:x1<x0}},last=parts.length-1,work=P.front?P.pawR:P.paw,held2=i=>i===last&&work&&!a2.loose,
grip2=i=>a2.grip?.[i]?a2.grip[i](f):held2(i)?work:(b=>[b.x1-3,Math.max(35,Math.min(43,(b.y0+b.y1)/2))])(box(drawn[i])),paw;if(P.back=!1,a2.stash==="back"){let p=pt(0),e2=ease2(ramp(
p,.3,1)),b=-20*(1-e2);P.tailTo=[Math.max(52,60+b),36+5*(1-ramp(e2,.3,1)),ease2(ramp(p,0,.3)),"case"],P.walk=void 0,P.bob=0,P.lx=1.5,P.ly=1,slides[0]={dx:b,dy:0,tail:!0,none:p<.3}}else if(a2.
live)P.paw=void 0;else{let home=P.front?restF(1):REST2;if(moving>=0){let p=pt(moving),k=ramp(p,0,.3),e2=ease2(ramp(p,.3,1)),b=box(drawn[moving]),g=grip2(moving),from2=moving?grip2(
moving-1):home;if(b.none)paw=home;else if(P.front){let mid=(b.x0+b.x1)/2,via=mid>22&&mid<42,o0=a2.hide||[32-mid,38-(b.y0+b.y1)/2],o1=[51-mid,1],off=via?e2<.5?lerp3(o0,o1,e2*2):lerp3(
o1,[0,0],e2*2-1):lerp3(o0,[0,0],e2);P.back=p<.3||(via?e2<.5:e2<.75),P.late=!P.back&&via&&e2<.62,P.under=via&&e2>=.62,paw=p<.3?lerp3(from2,[36,40],ease2(k)):via?[Math.max(b.x0+off[0]-
1,Math.min(b.x1+off[0]-2,40)),g[1]+off[1]+2*(1-e2)]:[g[0]+off[0],40+(g[1]-40)*e2],slides[moving]={dx:off[0],dy:off[1],under:via?e2<.5:!0,front:!0,none:p<.3},P.lx=p<.3?1.4:.8,P.ly=.8,
P.pawL=void 0}else{let o0=[Math.max(0,Math.min(43-g[0],28-b.x0)),Math.max(-5,Math.min(10,39-g[1]))],off=[o0[0]*(1-e2),o0[1]*(1-e2)-2*arc(e2)];paw=p<.3?lerp3(from2,[g[0]+o0[0],g[1]+
o0[1]],ease2(k)):[g[0]+off[0],g[1]+off[1]],slides[moving]={dx:off[0],dy:off[1],under:!0,edge:27+12*ramp(e2,.75,1),none:p<.3},P.hx=(P.hx||0)+Math.round(arc(ramp(p,0,.7))),P.lx=p<.5?
1.5:-1,P.ly=.8}}else if(parts.length&&pt(last)>=1){let u=seg("setup"),v=seg("settle"),g=a2.setupPaw&&u<1?a2.setupPaw(u):a2.setupPaw?a2.setupPaw(1):grip2(last);paw=u<1?u<.15?lerp3(grip2(
last),g,u/.15):g:lerp3(g,work||home,ease2(v)),P.hold&&(P.pawL=lerp3(restF(-1),P.pawL,ease2(v)),paw=work),P.lx=-1,P.ly=1,P.front&&(P.lx=.4)}P.front?(P.pawR=paw,moving<0&&!P.hold&&!paw&&
(P.pawR=void 0),(seg("settle")===0||moving>=0)&&(P.pawL=void 0)):P.paw=paw}wt<1&&(P.lx=.6,P.ly=-1.4,P.paw=void 0),P.low?P.eye="half":(P.eye="open",P.mouth="flat"),a2.away&&(P.paw=a2.
away(f,t))}rest<1&&(P=blend(o.from,P,rest,o.up)),P.turn>.7&&(P.front=!0,P.turn=void 0),o.turn&&!P.front&&P.ball===void 0&&(P=o.turn>.7?{...P,front:!0,hy:0,hx:0,low:0,arm:void 0}:{...P,
turn:o.turn}),t<1&&inOf(a2)+outOf(a2)&&P.fill&&rest>=1&&(P.fill=tinge(P.fill,ease2(t)));let kept=P.fill||SUIT&&(s=>(x,y)=>s.fill(x,y,AT))(SUIT)||(c=>()=>c)(GREEN),grip,shift,G=P.phones?
[2,-10]:P.glasses?[8,-3]:P.helmet?[3,-12]:[8,-13];if(wt<1&&P.ball===void 0&&!P.front){let hx2=26+(P.hx||0),hy2=31+(P.hy||0)+(P.br||0)-(P.low?P.low*.6:0),g=[hx2+G[0],hy2+G[1]],q=[[40,
40],[42,12],g],u=ease2(ramp(wt,.22,.8)),v=1-u;grip=[0,1].map(j=>v*v*q[0][j]+2*v*u*q[1][j]+u*u*q[2][j]),shift=[grip[0]-g[0],grip[1]-g[1]],P.tailTo=[grip[0],grip[1],ease2(wt<.5?ramp(
wt,0,.2):1-ramp(wt,.82,1))]}P.hang=P.hang2,P.ball!==void 0?(part("ball"),ballOf(body,P.ball,P.fill||SKIN),P.head=[36,30]):((P.front?front:side)(body,P,f,o),P.roll&&curlUp(body,P.roll,
P.rollTo||0,P.fill||SKIN,P.onBack?-1:1)),a2.raw&&body.fill(null);let[hx,hy]=P.head,wear=layer();if(P.helmet){let g=layer();ell(g,hx+3,hy-5,8.4,7,GOLD2),g.forEach((v,i)=>{Math.floor(
i/68)>hy-5&&(g[i]=null)}),stamp(wear,g);let r2=layer();rect(r2,Math.round(hx-7),Math.round(hy-6),20,2,"#ffe39a"),stamp(wear,r2,{shade:!1}),rect(wear,Math.round(hx+2),Math.round(hy-
12),2,6,"#fff3cf")}if(P.phones){let open=1-ease2(ramp(wt,.55,.85)),nx=hx+8.5-1.5*open,w=2.6+4.6*open,mid=nx-w,g=layer(),top=hy-9.5;for(let i=0;i<=60;i++){let q=Math.PI*i/60,x=mid+Math.
cos(q)*w;if(open<.15&&i>38)break;rect(g,Math.round(x),Math.round(hy-2-Math.sin(q)*(hy-2-top)),2,2,"#ece9ff")}stamp(wear,g,{shade:!1});let cup2=(x,near3)=>{let e2=layer();ell(e2,x,hy+
.5,near3?3.2:2.8,4,"#e8507a"),stamp(wear,e2),near3&&rect(wear,Math.round(x-.5),Math.round(hy-1),2,3,"#ffb3c8")};open>.15&&cup2(mid-w,!1),cup2(nx,!0)}if(P.cap){let g=layer();poly(g,
[[hx-5,hy-5],[hx+2,hy-13],[hx+9,hy-14],[hx+17,hy-8],[hx+18,hy-5],[hx+12,hy-8],[hx+11,hy-4]],"#6366f1"),stamp(wear,g);for(let[i,j]of[[1,-8],[6,-10],[6,-6],[11,-10]])put2(wear,hx+i,hy+
j,"#fff");let p=layer();ell(p,hx+18,hy-3,2,2,"#fff"),stamp(wear,p);let r2=layer();rect(r2,Math.round(hx-7),Math.round(hy-5),19,2,"#c9cbff"),stamp(wear,r2,{shade:!1})}if(P.glasses){
let l=layer();for(let i=0;i<40;i++)put2(l,hx+Math.cos(TAU2*i/40)*5.2,hy-1+Math.sin(TAU2*i/40)*5.2,P.shades?INK3:GOLD2);P.shades&&(ell(l,hx,hy-1,5,4,INK3),rect(l,Math.round(hx-3),Math.
round(hy-3),3,1,"#7d74c9")),line2(l,hx+5,hy-2,hx+9,hy-3,P.shades?INK3:GOLD2),line2(l,hx-7,hy-1,hx-5,hy-1,GOLD2),l.forEach((c,i)=>{c&&(wear[i]=c)})}if(P.hang=P.hang2&&!o.up,P.xmas&&
hatSide(wear,hx,hy,P.br||0),!shift)wear.forEach((c,i)=>{c&&(body[i]=c)});else{let u=ramp(wt,.22,.8),l=layer();slide(l,wear,...shift),wt>.1&&l.forEach((c,i)=>{c&&(u>.42||i<2108&&(!body[i]||
i%68>39))&&(body[i]=c)})}let hat=(o.hat||P.santa)&&!a2.raw&&!P.antlers&&!((P.helmet||P.cap||P.xmas)&&P.worn)&&(P.santa?HATS.santa:HATS[o.hat]||HATS.santa),tumbles=P.ball!==void 0||
P.roll||P.flipV&&P.onBack;if(hat&&!tumbles){let bare2=P.bare=body.slice();putHat(body,hat[P.front||P.turn?"f":"s"],hx,hy-(P.front||P.turn?1:0),P.br||0,f,P.hang?Math.round(P.dy||0)+
3:-Math.round(P.dy||0),P.helmet||P.cap||P.xmas?ramp(wt,.4,.8):0),P.over&&body.forEach((c,i)=>{c!==bare2[i]&&(P.over[i]=!0)})}let cx2=36;for(let y=0;y<52;y++)for(let x=0;x<68;x++){let u=x-
Math.round(P.dx||0),v=y-Math.round(P.dy||0);if(P.dangle){let m=u;u=67-v,v=m+4}P.mirror&&(u=2*cx2-u),P.flipV&&(v=(P.onBack?73:66)-v),P.hang&&(v=54-v);let c=get(body,u,v);c&&(d[y*68+
x]=c)}if(hat&&tumbles){let k=P.ball!==void 0?1:P.roll||0,from2=P.onBack?[41,33]:[hx,hy],hop3=P.ball!==void 0?[0,1,2,1][(P.ball%4+4)%4]:0;putHat(d,hat.s,from2[0]+(34-from2[0])*k+(P.
dx||0),from2[1]+(33-from2[1])*k-hop3+(P.dy||0)+(hat.sink||0)*k,0,f,0,0)}if(P.head=[hx+Math.round(P.dx||0),(P.hang?54-hy:hy)+Math.round(P.dy||0)],P.fade){let B=[0,8,2,10,12,4,14,6,3,
11,1,9,15,7,13,5];for(let y=0;y<52;y++)for(let x=0;x<68;x++){let e2=P.front?Math.min(Math.hypot(x-hx-9,y-hy+3),Math.hypot(x-hx+9,y-hy+3))<=5.2:Math.hypot(x-hx,y-hy+1)<=4.4;e2&&P.bare&&
(d[y*68+x]=P.bare[y*68+x]),(e2?P.lid&&y<hy-5+P.lid*3.3:P.fade*1.7-(1-x/68)*.7>(B[y%4*4+x%4]+.5)/16)&&(d[y*68+x]=null)}}let speck=(i,k)=>(DITHER[Math.floor(i/68)%4*4+i%4]+.5)/16<k;if(rest<
.6&&o.src&&!!A[o.src.id].flip==!!o.up){let b=A[A[o.src.id].flip||o.src.id],l=layer(),same2=o.src.item&&o.src.item===o.item&&(a2.prop||a2.parts),shut=b.pop>1||b.shut,was=shut?{...o.
src,t:o.src.t*(1-rest/.6)}:o.src;!same2&&o.src.t>0&&(b.under?.(l,o.src.f,o.from,was),b.stash!==1&&b.stash!=="back"&&(b.parts||[b.prop]).forEach(q=>q?.(l,o.src.f,o.from,was)),b.after?.(
l,o.src.f,o.from,was),l.forEach((c,i)=>{c&&!d[i]&&(shut||speck(i,1-rest/.6))&&(d[i]=c)}))}if(a2.under){let l=layer();a2.under(l,f,P,o),l.forEach((c,i)=>{c&&!d[i]&&(d[i]=c)})}(l=>{if(a2.
scene){let k=t>=1?1:ramp(t,.78,1);if(k>0){let q=layer();a2.scene(q,f,P,o),q.forEach((c,i)=>{c&&Math.abs(i%68-6.5)<=8*k&&(l[i]=c)})}}})(d);let hue=P.fill||SKIN,paintH=l=>(l.forEach(
(v,i)=>{v===1&&(l[i]=hue(i%68,Math.floor(i/68)))}),l),over2=i=>{let x=i%68-Math.round(P.dx||0),y=Math.floor(i/68)-Math.round(P.dy||0);return x>=0&&x<68&&y>=0&&P.over?.[y*68+x]};if(drawn??=
paintParts(),drawn.forEach((l,i)=>{let v=slides[i];if(a2.stash==="melt"&&t<1){let k=Math.round((1-t)*26);l.forEach((c,i2)=>{let y=Math.floor(i2/68)+k;c&&y<FLOOR&&(d[y*68+i2%68]=c)})}else{
if(going&&a2.stash!=="back"&&pt(i)<=0)return;if(v){if(v.none)return;let q=layer();slide(q,l,v.dx,v.dy),q.forEach((c,i2)=>{if(!c)return;let x=i2%68;(v.tail?x<48||body[i2]&&x<50:v.under&&
(over2(i2)||v.edge&&x>=v.edge||v.front&&x<44&&i2>=1632))||(d[i2]=c)})}else if(a2.pop===1&&t<1){let sx=0,sy=0,n=0;l.forEach((c,i2)=>{c&&(sx+=i2%68,sy+=Math.floor(i2/68),n++)}),sx/=n,
sy=sy/n+5;for(let y=0;y<52;y++)for(let x=0;x<68;x++)if(Math.hypot(x-sx,y-sy)<t*13){let c=get(l,x,y);c&&(d[y*68+x]=c)}}else l.forEach((c,i2)=>{c&&(rest>=1||a2.stash||a2.keep||o.src?.
item&&o.src.item===o.item||speck(i2,rest))&&(d[i2]=c)})}}),part("arm"),P.paw&&!P.front&&!P.turn&&!P.hang&&P.ball===void 0&&!P.fade&&(parts.length||a2.stash)){let l=armS(P,Math.max(
0,SHORT-(P.low||0)*.6),Math.round(P.dx||0),Math.round(P.dy||0)),q=layer();paintArm(l,hue),stamp(q,l),q.forEach((c,i)=>{c&&!over2(i)&&(d[i]=c)})}if(P.tailTo?.[3]==="case"&&P.tailTo[2]>=
1){let l=layer();rect(l,Math.round(P.tailTo[0])-1,Math.round(P.tailTo[1]),4,3,1);let q=layer();stamp(q,paintH(l)),q.forEach((c,i)=>{c&&i%68>48&&(d[i]=c)})}if(P.front&&P.late)for(let[
s,p]of[[-1,P.pawL],[1,P.pawR]])p&&armF(d,s,p,paintH);if(P.front&&!P.late&&!P.under&&P.pawR&&parts.length){let l=layer();rect(l,Math.round(P.pawR[0]),Math.round(P.pawR[1]),4,4,1);let q=layer();
stamp(q,paintH(l)),q.forEach((c,i)=>{c&&!(P.back&&over2(i))&&(d[i]=c)})}if(a2.after?.(d,f,P,o),!P.air&&!(P.fade>.5)&&o.shadow!==!1){let w=(P.front?12:18)+(P.dy||0)*.5,m=P.front||P.
ball!==void 0?34:40;for(let x=Math.round(m-w);x<=m+w;x++)get(d,x,48)||put2(d,x,48,"#00000055"),Math.abs(x-m)<w-2&&!get(d,x,49)&&put2(d,x,49,"#00000055")}if(P.press>.02){let q=d.slice(),
sy=1-.72*P.press,sx=1+.35*P.press;d.fill(null);for(let y=0;y<52;y++)for(let x=0;x<68;x++){if(y>=48){q[y*68+x]&&(d[y*68+x]=q[y*68+x]);continue}let c=get(q,Math.round(34+(x-34)/sx),Math.
round(47-(47-y)/sy));c&&(d[y*68+x]=c)}}return d.P={...P,fill:kept,hang:!!(P.hang||o.up),tailTo:void 0,paw:P.paw,noarm:void 0,over:void 0,late:void 0,back:void 0,under:void 0,roll:void 0,
rollTo:void 0,press:void 0,bare:void 0},d.src={id,f,t,item:o.item},d}for(let[k,from2,name]of[["hang-front","idle-front","Looks at you upside down"],["hang-read","search-book","Read\
s upside down"],["hang-music","long-music","Headphones on the roof"],["hang-gum","gum","Bubble gum, downwards"],["hang-snack","snack","Catches a fly from above"],["hang-yawn","yawn",
"Yawns up there"],["hang-sneeze","sneeze","Sneezes upside down"],["hang-wave","wait-wave","Waves from the roof"]])A[k]={...A[from2],group:"roof",name,about:void 0,flip:from2};let rays=(d,k,x,y)=>{
if(k>.05)for(let i=0;i<12;i++){let a2=i*TAU2/12,q=27+(i%2?4:0),u=[Math.cos(a2)*.92,Math.sin(a2)*.85];y+u[1]*q<FLOOR&&line2(d,x+u[0]*q,y+u[1]*q,x+u[0]*(q+7*k),y+u[1]*(q+7*k),"#ffe08\
a")}},twinkle=(d,f,spots)=>{for(let[x,y,t]of spots){let k=f-t;k>=0&&k<20&&star(d,x,y,k>4&&k<14?2:k>2&&k<18?1:0,GOLD2)}},ICE=(d,f)=>{rect(d,6,48,56,1,"#bfe9ff"),rect(d,12,49,44,1,"#\
8fcdf0");for(let x of[14,31,47])rect(d,x,48,4,1,"#ffffff")},ROD=(d,up,m)=>{let l=layer();line2(l,21,40-up*3-m,6,25-up*8-m,"#c98a3a",1),stamp(d,l),m||line2(d,6,17,6,28,"#e6e2ff")};Object.
assign(A,{party:{group:"extra",name:"Joins the party",about:"With a party blower",stash:1,pose:f=>{let b=f%12,dy=b<7?-Math.round(4*arc(b/7)):0;return{dy,paw:[15,37+dy],eye:b>7?"wid\
e":"happy",mouth:"dot",curl:.5*wave(f,4),uncurl:.3*arc((b-6)/6),lx:-1,fill:tinge(bands(f*2),1)}},prop:(d,f,P)=>{let b=f%12,n=Math.round(13*arc((b-6.5)/5.5)),x=18,y=35+(P.dy||0),l=layer();
if(rect(l,x-3,y-1,4,3,GOLD2),n>2)for(let i=0;i<n;i++)rect(l,x-4-i,y-1,1,3,Math.floor(i/2)%2?"#f472b6":"#a78bfa");else rect(l,x-6,y-2,3,4,"#f472b6");stamp(d,l,{shade:!1})}},slide:{group:"\
move",name:"Slides over the ice",about:"On his belly, in winter",pose:f=>({low:5,hy:5+(f%12<6?0:1),hx:-2,eye:f%48<34?"open":"happy",lx:-1,ly:0,uncurl:.55,curl:.3*wave(f,2),paw:[13,
43+(f%12<6?0:1)],mouth:"smile"}),under:(d,f)=>ICE(d,f),after:(d,f)=>{for(let i=0;i<3;i++){let k=(f+i*4)%12;k<8&&put2(d,54+k*1.3,46-arc(k/8)*(2+i*2),"#e8f7ff")}}},slip:{group:"part",
name:"Slips on the ice",about:"And gets up again",once:1,pose:f=>f<13?{walk:f*3,dx:Math.round(2.4*Math.sin(f*1.1)),hy:f%4<2?0:1,hx:Math.round(1.5*Math.sin(f*1.1+2)),eye:"wide",mouth:"\
open",lx:Math.sin(f*1.1),uncurl:.8,curl:.6*wave(f,6),blush:!1}:f<21?{ball:Math.floor((f-13)/1.5),air:!0,dy:-Math.round(10*arc((f-13)/8))}:f<34?{flipV:!0,onBack:!0,hy:9,eye:"cross",
mouth:"flat",blush:!1,uncurl:.3,paddle:f>27}:f<38?{ball:38-f,air:!0,dy:0}:{eye:f<43?"half":"open",mouth:"flat",lx:f<43?0:1,blush:!1},after:(d,f)=>{if(f>20&&f<27&&puff(d,f-20,26,42),
f>22&&f<34)for(let i=0;i<3;i++){let a2=TAU2*(f/24+i/3);star(d,22+Math.cos(a2)*10,23+Math.sin(a2)*3,1,GOLD2)}}},hide:{group:"part",name:"Not here",about:"Only his eyes are left",once:1,
pop:21,pose:f=>({front:!0,fade:1,track:2,lx:1.2*wave(f),ly:0,l2:[f<16?-.8:f<34?0:.8,f<24?-.8:.3],armL:0,armR:0,mouth:"dot",blush:!1})},"fish-show":{scene:pond,group:"part",name:"Sh\
ows his fish",stash:"held",pose:f=>({lx:-1.2,ly:-1,arm:1,eye:f%48<30?"happy":"open",mouth:"smile"}),prop:(d,f)=>{ROD(d,1,0);let w=f%12<6?1:0,q=layer();ell(q,6,33,3,4.6,"#22d3ee"),poly(
q,[[3+w,41],[6,36],[9+w,41]],"#22d3ee"),wet(d,q),put2(d,6,31,INK3),f%16<9&&put2(d,5,42+f%16/3,"#7fdcff")}},"fish-robbed":{scene:pond,group:"part",name:"Somebody took his fish",once:1,
stash:"held",pose:f=>{let m=f>20;return{lx:f<12?-1.2:-.6,ly:f<12?-.6:0,arm:m?void 0:1,paw:m?[19,f<42?37+(f%6<3?-3:0):37]:void 0,dx:f<5?f%2?1:-1:m&&f<40&&f%4<2?1:0,eye:f<12?"wide":f<
16?"shut":m?"angry":"wide",mouth:f<12?"dot":m?"grit":"open",tap:m&&f<42&&f%6<3?3:0,blush:!1,uncurl:m?.3+.2*wave(f,6):0,fill:(x,y)=>mix3(GREEN,"#ff4a3d",.85*Math.min(1,Math.max(0,((f-
16)*2.4-(47-y))/14)))}},prop:(d,f)=>{let m=f>20&&f<42&&f%6<3?3:0;ROD(d,1,m);let s=f<16?Math.round(5*Math.exp(-f/5)*Math.sin(f*1.3)):0;line2(d,6,17-m,6+s,30-m,"#e6e2ff"),put2(d,6+s,
31-m,"#cfd3ea"),put2(d,5+s,32-m,"#cfd3ea"),put2(d,4+s,31-m,"#cfd3ea")},after:(d,f,P,o)=>{(o.t??1)<1||(f>7&&f<18&&mark(d,P.head[0]+17,P.head[1]-14,"?","#ffffff"),f>22&&f%12<9&&art(d,
50,18,[".#.#.","##.##",".....","##.##",".#.#."],{"#":"#ff4a3d"}))}},faint:{group:"part",name:"Knocked over",once:1,pose:f=>f<2?{eye:"wide",mouth:"open",dx:-2,air:!0,dy:-3}:f<13?{ball:Math.
floor(f/1.6),air:!0,dy:-Math.round(15*arc((f-1)/12))}:{flipV:!0,onBack:!0,hy:9,eye:"cross",mouth:"flat",blush:!1,uncurl:.3},after:(d,f)=>{if(f>13&&f<20&&puff(d,f-13,26,42),f>14)for(let i=0;i<
3;i++){let a2=TAU2*(f/24+i/3);star(d,22+Math.cos(a2)*10,23+Math.sin(a2)*3,1,GOLD2)}}},revive:{group:"part",name:"Gets up again",once:1,pose:f=>f<12?{flipV:!0,onBack:!0,hy:9,eye:"cr\
oss",mouth:"flat",blush:!1,uncurl:.3,paddle:f>3}:f<16?{ball:16-f,air:!0,dy:0}:{eye:f<24?"cross":f<30?"half":"open",mouth:"flat",dx:f<26?f%4<2?1:-1:0,lx:f<30?0:f<38?1:-1,blush:!1},after:(d,f)=>{
if(f<8)for(let i=0;i<3;i++){let a2=TAU2*(f/24+i/3);star(d,22+Math.cos(a2)*10,23+Math.sin(a2)*3,1,GOLD2)}}},leap:{group:"part",name:"Jumps off",once:1,pose:f=>{let c=ease2(ramp(f,0,
3));return f<5?{low:5*c,hy:Math.round(5*c),uncurl:.5*c,lx:-1,ly:1.4}:{air:!0,paddle:f%6<3,eye:"wide",mouth:"open",lx:-1,ly:1.4,uncurl:.8,hy:-1}}},flattened:{group:"part",name:"Roll\
ed flat",once:1,pose:f=>({press:f<2?.5*f+.5:f<26?1:f<29?1-(f-25)*.3:f<40?.28*Math.cos((f-29)*1.2)*(1-(f-29)/11)*(Math.cos((f-29)*1.2)>0?1:0):0,eye:f<28?"cross":f<40?"wide":"half",mouth:"\
flat",blush:!1,uncurl:f<28?.6:0,dy:f>28&&f<34?-Math.round(6*arc((f-28)/6)):0})},edge:{group:"part",name:"Looks over the edge",once:1,pose:f=>{let k=ease2(ramp(f,3,10))*(1-ease2(ramp(
f,28,34))),c=ease2(ramp(f,36,42));return{hx:-Math.round(3*k),hy:Math.round(6*k+3*c),low:1.5*k+3.5*c,lx:-1,ly:k>.5?2:0,eye:f>16&&f<26?"wide":"open",mouth:"flat",uncurl:.5*k+.5*c,dx:Math.
round(c*2)}}},landing:{group:"part",name:"Lands",once:1,pose:f=>{let c=f<2?1:1-ease2(ramp(f,2,9));return{low:5*c,hy:Math.round(5*c),uncurl:.5*c,eye:f<4?"shut":"open",lx:-1*ramp(f,8,
14)}},after:(d,f)=>{if(f<8)for(let s of[-1,1])for(let i=0;i<2;i++)rect(d,34+s*(15+f*1.3+i*3),46-i*(f/4),2,2,"#8f8bb8")}},hero:{group:"part",name:"Spider Rollo, ready",pose:f=>({low:4,
hy:f%24<12?4:5,uncurl:.7,curl:.15*wave(f),eye:"mask",mouth:"none",blush:!1,paw:[15,43],lx:-1,fill:WEB}),under:(d,f)=>rays(d,ease2(ramp(f,5,11))*(1-ease2(ramp(f,37,45))),35,33),after:(d,f)=>twinkle(
d,f,[[7,14,6],[61,9,14],[6,30,24]])}});let FIRE=["#e8374a","#ff8a3c","#ffd166"],flames=(d,f,k,top,x0,x1,n=0)=>{for(let x=x0;x<=x1;x++){let h=k*top*Math.min(1,(x-1)/9,(67-x)/9)*(.62+
.38*Math.sin(x*.8+f*.55+n)*Math.sin(x*.31-f*.4+n))*(.8+.2*Math.sin(f*.9+x));for(let y=0;y<h;y++){let q=h-y;put2(d,x,FLOOR-1-y,FIRE[q<top*.22?0:q<top*.55?1:2])}}},burning=f=>(x,y)=>{
let v=Math.sin(x*.7+Math.sin(y*.5+f*.4))+(y-34)/9+.5*Math.sin(y*.6+f*.6);return FIRE[v<-.7?0:v<.6?1:2]},fadeTo=(a2,b,k)=>k<=0?a2:k>=1?b:(x,y)=>mix3(a2(x,y),b(x,y),k),solid=c=>()=>c,
DOTS=(x,y)=>(x+2*(Math.floor(y/4)%2))%4<2&&y%4<2?"#ffffff":"#f472b6",PLAID=(x,y)=>x%6<2&&y%6<2?"#ffd166":x%6<2||y%6<2?"#22d3ee":"#8b5cf6",GLASS=(d,k,f,skin,cool)=>{if(k<=0)return;let l=layer(),
y0=Math.round((1-k)*38),cy2=29,r2=layer();ell(r2,8,cy2,8,16,GOLD2),rect(r2,4,cy2+14,9,5,GOLD2),stamp(l,r2);let inside=(x,y)=>((x-8)/6)**2+((y-cy2)/13.4)**2<=1;for(let y=0;y<52;y++)
for(let x=0;x<18;x++)inside(x,y)&&put2(l,x,y,y-x<14?"#4a6fb0":"#3a5c96");let q=layer(),h=layer();poly(h,[[-1,24],[2,18],[5,17],[8,23],[14,30],[11,35],[6,37],[6,46],[-2,46]],1),ell(
h,6,30,7.4,6,1),h.forEach((v,i)=>{v&&(h[i]=skin(i%68,Math.floor(i/68)))}),stamp(q,h),cool?(rect(q,1,26,11,1,INK3),ell(q,7,28.5,4.2,3,INK3),rect(q,5,27,2,1,"#7d74c9"),rect(q,9,34,4,
1,INK3)):(eye(q,7,28,f%48===30?"shut":"open",1,0,skin(7,29),3.6),rect(q,9,34,5,1,INK3)),q.forEach((c,i)=>{c&&inside(i%68,Math.floor(i/68))&&(l[i]=c)}),l.forEach((c,i)=>{let y=Math.
floor(i/68)+y0;c&&y<FLOOR&&(d[y*68+i%68]=c)})},BLADE=f=>{let on=ease2(ramp(f,14,20))*(1-ease2(ramp(f,58,62))),keys=[[0,2.1],[22,2.1],[27,3.5],[32,3.5],[36,2.3],[42,2.3],[46,3.3],[51,
2],[58,2.6],[90,2.6]],a2=2.1;for(let i=1;i<keys.length;i++)f>=keys[i-1][0]&&(a2=keys[i-1][1]+(keys[i][1]-keys[i-1][1])*ease2(ramp(f,keys[i-1][0],keys[i][0])));return[on,a2]},SHOTS=[
[24,3],[34,2.5],[44,2.9]],GEMS=["#a78bfa","#5b9dff","#e8374a","#fb7a5b","#34d399","#fde047"],GAUNTLET=(d,x,y,f,glow)=>{x=Math.round(x),y=Math.round(y);let l=layer();rect(l,x-4,y+2,
8,5,GOLD2),rect(l,x-5,y-4,10,6,GOLD2),rect(l,x-5,y-7,2,4,GOLD2),rect(l,x-2,y-8,2,4,GOLD2),rect(l,x+1,y-7,2,4,GOLD2),stamp(d,l),GEMS.forEach((c,i)=>rect(d,x-4+i%3*3,y-3+Math.floor(i/
3)*3,2,2,glow&&(f+i*2)%12<6?mix3(c,"#ffffff",.6):c))},SNAP={hand:f=>{let up=ease2(ramp(f,2,12)),back2=ease2(ramp(f,80,90)),pick=ease2(ramp(f,72,78));return f<60?[lerp3([17],[12],up)[0],
lerp3([39],[22],up)[0]-(f>21&&f<24?2:0)]:lerp3(lerp3([17,39],[13,41],pick),[17,39],back2)},glove:f=>{if(f<40){let[x2,y2]=SNAP.hand(f);return[x2,y2-5]}if(f<78){let t=f-40,y2=t<7?17+
24*(t/7)**2:41-Math.round(4*arc(ramp(t,7,13)));return[12,Math.min(41,y2)]}let[x,y]=SNAP.hand(f),k=ease2(ramp(f,78,84));return[12+(x-12)*k,41+(y-5-41)*k]}};Object.assign(A,{"steal-m\
irror":{group:"egg",once:1,len:96,name:"The mirror is better at it",about:"Takes over the mirror of Gus",pose:f=>{let mine=f<40?fadeTo(SKIN,solid("#fbbf24"),ramp(f,22,28)):f<60?fadeTo(
solid("#fbbf24"),solid("#a78bfa"),ramp(f,40,46)):f<74?fadeTo(solid("#a78bfa"),bands(f*2),ramp(f,58,63)):f<84?fadeTo(bands(f*2),solid("#d9d6ea"),ramp(f,74,78)):fadeTo(solid("#d9d6ea"),
SKIN,ramp(f,84,94)),near3=ease2(ramp(f,8,14))*(1-ease2(ramp(f,50,54)));return{fill:mine,hx:Math.round(-1*near3+2*ease2(ramp(f,70,74))*(1-ease2(ramp(f,86,94)))),lx:-1.2,ly:0,eye:f>50&&
f<58||f>69&&f<84?"wide":f>59&&f<68?"angry":f>28&&f<38?"half":"open",mouth:f>71&&f<84?"open":f>58&&f<70?"grit":f>28&&f<40?"smile":"flat",blush:!1,dx:f>60&&f<69&&f%4<2?1:0,curl:f<60?
.3*wave(f):0,uncurl:.7*ease2(ramp(f,70,74))*(1-ease2(ramp(f,86,94)))}},under:(d,f)=>{let g=f<50?fadeTo(SKIN,solid("#fbbf24"),ramp(f,29,33)):f<66?fadeTo(solid("#fbbf24"),DOTS,ramp(f,
49,52)):fadeTo(DOTS,PLAID,ramp(f,66,69));GLASS(d,ease2(ramp(f,0,8))*(1-ease2(ramp(f,88,95))),f,g,f>68)},after:(d,f,P)=>{if(f>68&&f<80)for(let[x,y,t]of[[3,12,68],[15,17,71]]){let k=f-
t;k>=0&&k<8&&star(d,x,y,k>1&&k<6?2:1,"#ffffff")}f>50&&f<58&&mark(d,P.head[0]+16,P.head[1]-13,"?","#ffffff")}},"steal-fine":{group:"egg",once:1,stash:1,len:72,name:"It is a bit warm",
about:"Takes over the burning room of Bruno",pose:f=>{let sip=f>46&&f<60,k=ramp(f,20,40)*(1-ramp(f,62,71));return{front:!0,eye:sip?"shut":f>28&&f<36?"open":"half",lx:f>28&&f<36?f<32?
-1:1:0,ly:f>28&&f<36?0:1,mouth:"flat",hold:38-Math.round(5*ease2(ramp(f,43,47))*(1-ease2(ramp(f,58,62)))),br:0,fill:fadeTo(SKIN,burning(f),k)}},prop:(d,f,P,o)=>A["long-coffee"].prop(
d,f,P,o),under:(d,f,P,o)=>{(o.t??1)<1||flames(d,f,ease2(ramp(f,0,14))*(1-ease2(ramp(f,60,71))),34,3,64)},after:(d,f,P,o)=>{if((o.t??1)<1)return;let k=ease2(ramp(f,4,18))*(1-ease2(ramp(
f,58,69)));flames(d,f,k,15,3,19,2),flames(d,f,k,15,47,64,5);for(let i=0;i<4;i++){let q=(f+i*9)%36;k>.5&&q<24&&put2(d,8+i*17+Math.round(2*Math.sin(q/3)),30-q,i%2?"#ffd166":"#ff8a3c")}}},
"steal-saber":{group:"egg",once:1,len:84,name:"A more civilized tongue",about:"Takes over the elegant staff of Cobble",pose:f=>{let[on,a2]=BLADE(f),back2=ease2(ramp(f,2,10))*(1-ease2(
ramp(f,74,83))),hit=SHOTS.some(([t])=>f>=t+3&&f<t+5),hot=f>62&&f<76;return{dx:Math.round(3*back2)+(hit?1:0)+(hot&&f<70&&f%4<2?1:0),hy:Math.round(on*1.6*Math.sin((a2-2.6)*2)),low:2.2*
back2,lx:-1.2,ly:on>.5?(a2-2.7)*1.2:0,eye:hot?f<70?"wide":"half":f>10&&f<60?"angry":"open",mouth:f>11&&f<63?"open":hot?"blep":"flat",blush:!1,uncurl:.5*back2,curl:.3*wave(f,2)}},after:(d,f,P)=>{
let[on,a2]=BLADE(f),m=[P.head[0]-5,P.head[1]+4],tip=n=>[m[0]+Math.cos(a2)*n,m[1]-Math.sin(a2)*n];if(SHOTS.forEach(([t,dir])=>{let k=f-t;if(k<0||k>12)return;let g=BLADE(t+3)[1],[x1,
y1]=[18+Math.cos(g)*14,35-Math.sin(g)*14],y=y1;if(k<3){let x=-4+k*4;line2(d,x,y,x+5,y,"#ff5a5a")}else{k<5&&star(d,x1,y1,k<4?3:2,"#ffffff");let q=k-3,x=x1+q*6,v=y1-q*(4+dir);line2(d,
x,v,x+4,v-4-dir,"#ff5a5a")}}),on>.05){let[x,y]=tip(19*on),l=layer();line2(l,m[0],m[1],x,y,"#ff6b9d",3),l.forEach((c,i)=>{c&&(d[i]=f%4<2?c:mix3(c,"#ffffff",.15))}),line2(d,m[0],m[1],
x,y,"#fff0f6")}if(f>63&&f<80)for(let i=0;i<3;i++){let q=(f+i*5)%15;f-q>60&&rect(d,m[0]-2+Math.round(1.5*Math.sin(q/2+i))-i,m[1]-3-q,q<10?3:2,q<10?3:2,q<7?"#c9c6de":"#8f8bb8")}}},"s\
teal-snap":{group:"egg",once:1,stash:1,len:96,name:"Half of everything",about:"Takes over the six stones of Cobble",pose:f=>{let gone=ramp(f,28,42)*(1-ramp(f,60,74));return{paw:SNAP.
hand(f),lx:f>44&&f<50?-1:f>50&&f<56?1:-1,ly:f<20?-.6:f>44?1.2:0,eye:f>24&&f<34?"wide":f>48&&f<50?"shut":f>6&&f<22?"half":"open",mouth:f>24&&f<60?"dot":f<20?"smile":"flat",blush:!1,
fade:gone||void 0}},grip:[f=>SNAP.hand(f)],prop:(d,f)=>{let[x,y]=SNAP.glove(f);GAUNTLET(d,x,y,f,f>8&&f<24)},after:(d,f,P,o)=>{if(!((o.t??1)<1)){if(f>22&&f<28){let[x,y]=SNAP.glove(22),
r2=(f-22)*4;for(let i=0;i<12;i++){let a2=i*TAU2/12;line2(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*r2,x+Math.cos(a2)*(r2+3),y+Math.sin(a2)*(r2+3),"#ffffff")}}if(f>30&&f<50)for(let i=0;i<12;i++){
let q=f-30-i;q>0&&q<12&&put2(d,26+i*3+q*1.4,40-i*7%16-q*.8,i%2?mix3(GREEN,"#8f8bb8",.5):"#8f8bb8")}}}}}),A["hang-dangle"]={group:"roof",name:"Dangles by his tail",pose:f=>({front:!0,
hang:!0,air:!0,notail:!0,armL:1+.3*wave(f,2),armR:1-.3*wave(f,2),dx:Math.round(2.4*wave(f)),dy:9,eye:f%48>40&&f%48<44?"shut":"open"}),under:(d,f)=>{let l=layer(),x=34+Math.round(2.4*
wave(f));for(let i=0;i<=30;i++){let t=i/30;ell(l,34+(x-34)*t*t+Math.sin(t*6.2)*1.6,7+16*t,1.5,1.5,GREEN)}ell(l,31,8,3.6,1.6,GREEN),stamp(d,l)}};let CACTUS=(d,x,y)=>{x=Math.round(x);
let l=layer(),c="#c9cbdc";rect(l,x,y-11,3,11,c),rect(l,x-3,y-8,2,4,c),rect(l,x-3,y-5,4,2,c),rect(l,x+4,y-9,2,4,c),rect(l,x+2,y-6,4,2,c),stamp(d,l)},CACTI=(d,f)=>{let x=-8+f%24*3.3;
CACTUS(d,x,48)},DIGIT=Object.fromEntries("###|#.#|#.#|#.#|### .#.|##.|.#.|.#.|### ###|..#|###|#..|### ###|..#|###|..#|### #.#|#.#|###|..#|..# ###|#..|###|..#|### ###|#..|###|#.#|##\
# ###|..#|..#|.#.|.#. ###|#.#|###|#.#|### ###|#.#|###|..#|###".split(" ").map((g,i)=>[i,g.split("|")])),VISITORS={rabbit:(d,f)=>{let l=layer(),t=f%8<4?1:0;rect(l,4,8+t,3,12,"#f3f6f\
f"),rect(l,11,7-t,3,13,"#f3f6ff"),ell(l,9,22,8,7,"#f3f6ff"),rect(l,4,27,11,12,"#f3f6ff"),stamp(d,l),rect(d,5,11+t,1,8,"#ff8fb1"),rect(d,12,10-t,1,9,"#ff8fb1");for(let x of[4,11])rect(
d,x,18,4,4,"#e8374a"),rect(d,x+1,19,2,2,INK3),put2(d,x+1,19,"#fff");line2(d,3,16,7,18,INK3),line2(d,14,16,10,18,INK3),rect(d,3,24,13,5,INK3);for(let i=0;i<6;i++)rect(d,4+i*2,24,1,2,
"#fff"),rect(d,5+i*2,27,1,2,"#fff")},tentacle:(d,f)=>{let l=layer(),p=[];for(let i=0;i<=50;i++){let t=i/50,g=t>.6?(t-.6)*11:0,x=9+Math.sin(t*4+f*.45)*3.4*t+(t>.6?-Math.sin(g)*4:0),
y=38-29*Math.min(t,.66)/.66+(t>.6?4-Math.cos(g)*4:0);p.push([x,y]),disc(l,x,y,7.4-4.6*t)}l.forEach((v,i)=>{v&&(l[i]="#8b5cf6")}),stamp(d,l),p.forEach(([x,y],i)=>{i%6===2&&rect(d,x-
2,y,2,2,"#f7c6ff")})},snake:(d,f)=>{let l=layer();for(let y=14;y<40;y++){let x=9+Math.round(4*Math.sin((y+f*.3)*.75));rect(l,x-2,y,5,1,Math.floor((y+60)/4)%2?"#fbbf24":"#e8507a")}stamp(
d,l);let h=layer();ell(h,8,11,7,5,"#7ed957"),stamp(d,h);for(let x of[4,10])rect(d,x,8,3,3,"#fff"),put2(d,x+1,9,INK3);rect(d,3,13,10,1,INK3),f%8<5&&(rect(d,6,14,1,4,"#ff4f6d"),put2(
d,5,18,"#ff4f6d"),put2(d,7,18,"#ff4f6d"))}},saucer=(d,f,y)=>{let l=layer();ell(l,34,y,25,5,"#8f8bd6"),stamp(d,l);let b=layer();ell(b,34,y+4,11,3,"#6b63c4"),stamp(d,b);for(let i=0;i<
6;i++)rect(d,13+i*8,y,2,2,(i+Math.floor(f/4))%3?"#4a4080":kind(i))},canopy=d=>{let l=layer();for(let y=0;y<11;y++)for(let x=14;x<55;x++)((x-34)/20)**2+((y-10)/10)**2<=1&&put2(l,x,y,
Math.floor((x-14)/8)%2?"#fff":"#e8374a");stamp(d,l)},WEB=(x,y)=>y>36?"#3f63e8":(x+y)%6===0||(x-y+60)%6===0?"#a81c35":"#e8374a";Object.assign(A,{"egg-spider":{group:"egg",name:"Spid\
er Rollo",about:"Swings past on his tail",pose:f=>({air:!0,dangle:!0,paddle:!0,tailTo:[65,38,1,"rope"],lx:-1,ly:.4,fill:WEB,eye:"mask",mouth:"none",blush:!1}),prop:(d,f,P,o)=>{if(!o.
plain)for(let y=0;y<4;y++)put2(d,34,y,"#f3f6ff")}},"egg-spin":{group:"part",name:"Spider roll",pose:f=>({air:!0,ball:Math.floor(f/1.5),fill:WEB})},"hang-shiver":{group:"roof",name:"\
Clings on, terrified",pose:f=>({air:!0,hang:!0,dx:f%4<2?1:0,eye:"wide",lx:-1,ly:-.6,mouth:"open",fill:()=>mix3(GREEN,"#ffffff",.45)}),prop:(d,f,P)=>sweat(d,f,P.head[0]-10,P.head[1]-
8)},"egg-run":{group:"part",name:"Runs for his life",pose:f=>({walk:f*1.5,bob:f%4<2?0:1,eye:"wide",mouth:"open",lx:1,hx:-1,uncurl:.6})},"egg-worry":{group:"part",name:"Worried",pose:f=>({
eye:"wide",mouth:"flat",lx:-1,dx:f%6<3?1:0,curl:.5,hy:1})},"egg-hit":{group:"part",once:1,name:"Hit by a snowball",pose:f=>({eye:f<6?"shut":"open",mouth:f<6?"open":"flat",hx:f<3?2:
0,dx:f<3?1:0,fill:(x,y)=>y<24+4*Math.sin(x)+4?"#f3f6ff":GREEN})},"egg-nose":{group:"part",once:1,name:"Looks at it closely",pose:f=>({hx:-Math.round(3*ramp(f,4,10)*(1-ramp(f,40,46))),
hy:Math.round(3*ramp(f,4,10)*(1-ramp(f,40,46))),lx:-1.4,ly:.8,eye:f>34?"wide":"open",mouth:"flat"})},"egg-lick":{group:"part",name:"Licks your pointer",pose:f=>({mouth:"yawn",eye:"\
wide",hx:-1,track:!0})},"egg-ew":{group:"part",once:1,name:"That was not a fly",pose:f=>({mouth:f<26?"blep":"sad",eye:f<6?"wide":f<26?"shut":"half",dx:f>5&&f<24&&f%4<2?1:0,hy:f<26?
1:0})},"egg-egg":{group:"egg",raw:1,name:"A strange egg",about:"He hatches it by accident",pose:()=>({air:!0}),prop:(d,f,P,o)=>{let l=layer();ell(l,34,38,7.6,9.6,"#fff6e2"),stamp(d,
l);for(let[x,y,r2]of[[30,35,2],[37,40,2.4],[35,32,1.4],[30,43,1.4]])ell(d,x,y,r2,r2,o.tone||"#22d3ee");if(o.crack)for(let[i,j]of[[27,37],[28,36],[29,37],[30,38],[31,37],[32,36],[33,
37],[34,38],[35,37],[36,36],[37,37],[38,38],[39,37],[40,36],[41,37]].slice(0,o.crack*5))put2(d,i,j,INK3)}},"egg-yarn":{group:"part",raw:1,name:"Runaway yarn",pose:()=>({air:!0}),prop:d=>{
let l=layer();ell(l,34,26,23,23,"#e8507a"),stamp(d,l);for(let[cx2,cy2,r2]of[[20,14,14],[20,14,18],[20,14,22],[50,40,15],[50,40,19],[46,8,12],[46,8,16],[16,44,14],[16,44,18]])for(let i=0;i<
160;i++){let x=cx2+Math.cos(TAU2*i/160)*r2,y=cy2+Math.sin(TAU2*i/160)*r2;Math.hypot(x-34,y-26)<21.5&&put2(d,x,y,r2%4?"#ff8fb1":"#b83560")}}},"egg-snowed":{group:"egg",once:1,name:"\
Snowed under",about:"The little ones started it",pose:f=>({eye:f<14?"half":f<32?"shut":"open",mouth:f<32?"flat":"smile",dx:f>15&&f<32?f%4<2?2:-2:0,curl:f>15&&f<32?.6*wave(f,8):0,fill:(x,y)=>{
let k=1-ramp(f,18,30);return k>0&&y<24+15*k+2*Math.sin(x*1.1)?"#f3f6ff":GREEN}}),after:(d,f)=>{if(f>16&&f<36)for(let i=0;i<16;i++){let k=(f-16+i*3)%14,s=i%2?1:-1;f-16>k&&rect(d,32+
s*(10+k*1.6+i%5),26+i%4*3-5*arc(k/9)+k*k*.1,2,2,"#fff")}}},"egg-fin":{group:"egg",name:"Shark?",about:"Look closer",pose:f=>({low:5,hy:9,lx:-1,walk:void 0,eye:"open"}),prop:d=>{let l=layer();
poly(l,[[31,38],[35,18],[45,6],[43,18],[49,38]],"#8d93c4"),stamp(d,l),rect(d,37,24,1,10,"#6d679c"),rect(d,40,20,1,14,"#6d679c")}},"egg-land":{group:"egg",once:1,name:"Hero landing",
about:"After the swing",pose:f=>{let up=ramp(f,14,22),y=60-ramp(f,24,42)*50;return{low:4*(1-up),hy:Math.round(4*(1-up)),uncurl:.8*(1-up),eye:f<34?"mask":f<38?"shut":"open",mouth:f<
34?"none":"flat",blush:f>34,paw:f<18?[15,43]:void 0,lx:-1,fill:(a2,b)=>b<y?WEB(a2,b):SKIN(a2,b)}},prop:(d,f)=>{if(f<10)for(let s of[-1,1])for(let i=0;i<3;i++)rect(d,32+s*(14+f*1.3+
i*3),46-i*(f/5),2,2,"#8f8bb8")}},"egg-rocket":{group:"egg",name:"Rocket Rollo",about:"Late for something",pose:f=>({air:!0,dy:-8+(f%6<3?0:1),lx:-1.4,ly:0,eye:"wide",mouth:"open",glasses:!0}),
prop:(d,f)=>{let o=f%6<3?0:1,l=layer();ell(l,32,43+o,21,4.4,"#ece9ff"),poly(l,[[48,39+o],[57,33+o],[54,44+o]],"#e8374a"),stamp(d,l);let n=layer();ell(n,14,43+o,5,3.6,"#e8374a"),stamp(
d,n);for(let x of[26,34,42])rect(d,x,42+o,3,2,"#22d3ee");let w=f%4<2?12:8;for(let x=0;x<w;x++)for(let y=-2;y<=2;y++)Math.abs(y)<=2.4*(1-x/w)&&put2(d,54+x,43+o+y,x<4?"#fff3cf":x<8?GOLD2:
"#ff7a3d")}},"egg-ufo":{group:"egg",name:"Taken for a ride",about:"They only wanted to say hello",pose:f=>({air:!0,front:!0,dy:-2+Math.round(wave(f)),notail:!0,headOnly:!0,lx:1.4*wave(
f,2),ly:0,eye:"open",mouth:"dot"}),prop:(d,f)=>{let y=40+Math.round(wave(f));saucer(d,f,y);for(let a2=0;a2<90;a2++){let g=Math.PI*(1+a2/89),x=Math.round(34+Math.cos(g)*19),v=Math.round(
y-4+Math.sin(g)*30);get(d,x,v)||put2(d,x,v,"#a9dcff")}for(let[i,j]of[[-12,-22],[-13,-21],[-14,-20],[-14,-19]])put2(d,34+i,y+j,"#fff")}},"egg-saucer":{group:"part",raw:1,name:"Empty\
 saucer",pose:()=>({air:!0,front:!0}),prop:(d,f)=>{let y=40+Math.round(wave(f));saucer(d,f,y);for(let x of[26,42]){let l=layer();ell(l,x,25,5,6,"#b7f35a"),stamp(d,l),rect(d,x-2,24,
4,3,INK3),put2(d,x-2,24,"#fff"),line2(d,x,18,x+(x<34?-1:1),14,"#7fb83a"),rect(d,x-1+(x<34?-1:1),13,2,2,"#b7f35a");let b=layer();ell(b,x,34,4,4,"#b7f35a"),stamp(d,b)}saucer(d,f,y);for(let a2=0;a2<
90;a2++){let g=Math.PI*(1+a2/89),x=Math.round(34+Math.cos(g)*19),v=Math.round(y-4+Math.sin(g)*30);get(d,x,v)||put2(d,x,v,"#a9dcff")}for(let[i,j]of[[-12,-22],[-13,-21],[-14,-20],[-14,
-19]])put2(d,34+i,y+j,"#fff")}},"egg-chute":{group:"egg",name:"Back by parachute",about:"After the rocket",pose:f=>({air:!0,paddle:f%24<12,lx:-1,ly:1.2,eye:"wide",glasses:!0,bob:0}),
under:d=>{for(let x of[18,28,40,50])line2(d,x,9,36,27,"#cfd3ea")},prop:d=>canopy(d)},"egg-canopy":{group:"part",raw:1,name:"Parachute",pose:()=>({air:!0}),prop:d=>canopy(d)},"egg-s\
leigh":{group:"egg",name:"Rollo Claus",about:"Only with the Santa hat on",pose:f=>({air:!0,santa:!0,dy:-7+Math.round(wave(f)),lx:-1.2,ly:0}),prop:(d,f)=>{let y=Math.round(wave(f)),
g=layer();ell(g,49,33+y,7,6.5,"#8a5a3a"),stamp(d,g),rect(d,47,26+y,5,2,GOLD2);let l=layer();poly(l,[[14,34+y],[20,38+y],[54,38+y],[59,31+y],[57,45+y],[20,45+y],[14,40+y]],"#e8374a"),
stamp(d,l),rect(d,20,39+y,35,1,GOLD2);let k=layer();line2(k,13,49+y,57,49+y,GOLD2),line2(k,13,49+y,10,45+y,GOLD2);for(let x of[24,50])line2(k,x,46+y,x,48+y,GOLD2);k.forEach((c,i)=>{
c&&(d[i]=c)})}},"egg-firefly":{group:"egg",once:1,name:"Eats a firefly",about:"It was not a fly",pose:f=>({lx:f<14?-1.4:f<20?-.4:f<40?.2*(f%4-2):0,ly:f<10?-.6:f<20?0:1,eye:f<14?"op\
en":f<19?"happy":f<40?"wide":"half",mouth:f>5&&f<13||f>26&&f<30?"open":f>18&&f<40?"dot":"flat",bob:f===27||f===28?-1:0,fill:(x,y)=>{let on=f<14||f>44?0:(.45+.55*Math.abs(wave(f,3)))*
Math.min(1,(45-f)/4),k=Math.max(0,1-Math.hypot(x-37,y-38)/19)*on;return mix3(GREEN,"#fff27a",Math.round(k*6)/6)}}),prop:(d,f,P)=>{let m=[P.head[0]-7,P.head[1]+4],p=n=>{let t=Math.min(
n,9)/9;return[-3+12*t,12+9*t+3*Math.sin(t*9)]},bug=(x,y)=>{for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)Math.hypot(i,j)<4&&(i+j)%2===0&&!get(d,x+i,y+j)&&put2(d,x+i,y+j,"#b9a93c");rect(
d,x-1,y-1,3,3,"#fff27a"),put2(d,x,y,"#fff")},hit=p(9),k=f<7?0:f<10?(f-6)/3:Math.max(0,1-(f-9)/3),e2=[m[0]+(hit[0]-m[0])*k,m[1]+(hit[1]-m[1])*k].map(Math.round);if(k>0&&line2(d,m[0],
m[1],e2[0],e2[1],"#ff6b8f",1),f<10?bug(...p(f).map(Math.round)):k>0&&bug(...e2),f>26&&f<40)for(let i of[0,1,2]){let n=f-27-i*2;n>=0&&n<9&&(put2(d,m[0]-3-n,m[1]-n*.6-i,"#fff27a"),n<
4&&put2(d,m[0]-2-n,m[1]-n*.6-i,"#fff"))}}},"egg-rein":{group:"part",name:"Reindeer for a night",pose:f=>({air:!0,walk:f*1.5,dy:-Math.round(1.5*Math.abs(wave(f,3))),antlers:!0,lx:-1.2}),
prop:(d,f,P,o)=>{let[x,y]=P.head;for(let[i,j]of[[3,-10],[3,-11],[2,-12],[1,-13],[3,-13],[4,-14],[9,-10],[10,-11],[11,-12],[12,-13],[10,-13],[10,-14]])rect(d,x+i,y+j,2,2,"#b98046");
o.nose&&rect(d,x-10,y,3,3,"#ff3b4e");let l=layer();rect(l,33,34,3,9,"#e8374a"),stamp(d,l,{shade:!1})}},"egg-bubble":{group:"egg",name:"In a soap bubble",about:"Up to the roof, then\
 pop",pose:f=>({air:!0,paddle:f%24<12,eye:"wide",mouth:"open",lx:0,ly:-1,hy:-1,dy:-3,dx:-3,curl:.5}),prop:(d,f)=>{let s=.5*wave(f,2);for(let a2=0;a2<200;a2++){let g=TAU2*a2/200,x=35+
Math.cos(g)*(26+s),y=26+Math.sin(g)*(24-s);put2(d,x,y,g>3.4&&g<4.6?"#ffffff":a2%40<14?"#f7a8d8":a2%40<28?"#8fe3ff":"#c4b5fd")}rect(d,18,12,2,4,"#fff"),rect(d,20,9,3,2,"#fff"),rect(
d,52,38,2,2,"#dff6ff")}},"egg-ghost":{group:"egg",raw:1,name:"A very small ghost",about:"Boo",pose:()=>({air:!0}),prop:(d,f)=>{let y=Math.round(1.5*wave(f,2)),l=layer();ell(l,34,26+
y,13,12,"#f3f6ff"),rect(l,21,26+y,27,15,"#f3f6ff");for(let x=21;x<48;x++){let h=Math.round(1.5+1.5*Math.sin((x+f)*.9));rect(l,x,41+y,1,h,"#f3f6ff")}stamp(d,l);for(let x of[27,37])rect(
d,x,24+y,4,5,INK3),rect(d,x,24+y,2,2,"#22d3ee");rect(d,32,32+y,4,3,INK3)}},"egg-magic":{group:"egg",stash:1,name:"Out of the hat",about:"He does not know how either",pose:f=>({lx:-1,
ly:f<24?.6:1,hx:3,eye:f>38?"happy":"open",paw:WAND(f),mouth:"flat"}),parts:[HATBOX,WANDP]},"egg-hat":{group:"egg",stash:1,name:"That was not a rabbit",about:"Something else lives i\
n the hat",pose:f=>{let s=f>=20&&f<44,k=ease2(ramp(f,19,22))*(1-ease2(ramp(f,41,47)));return{lx:-1,ly:f<20?.6:-.4,hx:3,dx:Math.round(3*k)+(s&&f>27&&f<38&&f%4<2?1:0),dy:-Math.round(
9*arc(ramp(f,19,27))),eye:s?"wide":"open",mouth:s?"open":"flat",uncurl:.3*k,blush:!1,paw:f<20?WAND(f):[16,26],fill:()=>mix3(GREEN,"#ffffff",.5*k)}},parts:[(d,f,P,o)=>{let k=f<19?0:
(f<23?1.12*ease2(ramp(f,19,22)):1+.1*Math.cos((f-23)*1.3)*(1-ramp(f,23,32)))*(1-ease2(ramp(f,41,46))),sh=f>10&&f<20?f%4<2?1:-1:0;if(k>.02){let l=layer(),l2=layer(),y0=Math.round(26*
(1-k));(VISITORS[o.who]||VISITORS.rabbit)(l,f),l.forEach((c,n)=>{let y=Math.floor(n/68)+y0;c&&y<37&&y>=0&&(d[y*68+n%68]=c)})}if(HATBOX(d,f,P,o,sh),k>.02&&rect(d,4,36,11,1,"#4a4386"),
f>19&&f<27)for(let i=0;i<10;i++){let n=f-19,g=-Math.PI*(i+.5)/10;put2(d,9+Math.cos(g)*n*2.4,32+Math.sin(g)*n*3+n*n*.2,kind(i))}},(d,f,P)=>{let q=f<20?f:0,l=layer(),[x,y]=f<20?WAND(
f):[16+(P.dx||0),26+(P.dy||0)];line2(l,x+2,y+1,x-5+(f>=20?6:0),y-6-(f>=20?2:0),INK3,2),stamp(d,l,{shade:!1}),rect(d,x-6+(f>=20?6:0),y-7-(f>=20?2:0),2,2,"#fff")}],after:(d,f,P)=>{f>
20&&f<36&&mark(d,P.head[0]+14,6,"!")}},"egg-dodge":{group:"egg",once:1,stash:1,live:1,name:"Takes his time",about:"Very slow, very cool",pose:f=>{let a2=arc(ramp(f,5,19)),j=arc(ramp(
f,19,33));return{glasses:!0,shades:!0,lx:-1,eye:"open",mouth:f>40&&f<45?"dot":f>34&&f<40?"open":"flat",blush:!1,low:5.4*Math.min(1,a2*1.5),hy:Math.round(10*Math.min(1,a2*1.5)),dy:-Math.
round(17*j),paddle:j>.2,uncurl:.8*Math.max(a2,j),curl:.2*wave(f)}},under:(d,f,P,o)=>{let k=Math.min(1,f/5,(47-f)/5)*((o.t??1)<1?0:1);if(k>0)for(let c=0;c<9;c++){let x=1+c*8,h=(f*(1+
c%3*.35)+c*17)%60;for(let i=0;i<6;i++){let y=Math.round(h-i*5);y>0&&y<45&&hash(c,i)<k+.1&&art(d,x,y,[["#.#",".#.","#.#"],["##.",".#.",".##"],[".#.","###","#.."],["#..","#.#",".#."]][(c+
i+Math.floor(f/6))%4],{"#":i?i<3?"#1f8f5f":"#17513f":"#a8ffd2"})}}},after:(d,f,P,o)=>{if((o.t??1)<1)return;let shot=(a2,b,y)=>{let k=(f-a2)/(b-a2);if(k<0||k>1)return;let x=-6+78*k;
for(let i=0;i<4;i++){let cx2=x-6-i*6,r2=2+i*.6;for(let g=0;g<12;g++)g%3&&put2(d,cx2+Math.cos(TAU2*g/12)*r2*.5,y+Math.sin(TAU2*g/12)*r2,i<2?"#e8f7ff":"#7f8fb8")}flat(d,Math.round(x-
3),y-1,5,3,GOLD2),put2(d,x+2,y,"#fff3cf")};if(o.solo||(shot(4,20,19),shot(18,34,44)),f>30&&f<41){let m=[P.head[0]-8,P.head[1]+4],k=f<36?ramp(f,33,35):1-ramp(f,36,39),bx=f<36?-6+2.4*
(f-30):m[0]-11*k,by=m[1];k>0&&tongue(d,m[0]+1,by,11*k),f<39&&(f>34||!o.solo)&&flat(d,Math.round(bx)-2,by-1,4,3,GOLD2)}}},"egg-bullet":{group:"part",raw:1,name:"In slow motion",pose:()=>({
air:!0}),prop:d=>{for(let i=0;i<5;i++)for(let g=0;g<14;g++)g%3&&put2(d,28-i*6+Math.cos(TAU2*g/14)*(1+i*.3),26+Math.sin(TAU2*g/14)*(2+i*.6),["#ffffff","#e8f7ff","#aebbe0","#7f8fb8",
"#566089"][i]);flat(d,31,25,5,3,GOLD2),put2(d,36,26,"#fff3cf")}},"egg-freeze":{group:"part",name:"Does not move",pose:f=>({eye:"wide",mouth:"flat",lx:f%48<24?1:-1,ly:-1,dy:f%12<2?-2:
0,hy:1,uncurl:.4,blush:!1,fill:()=>mix3(GREEN,"#ffffff",.3)}),prop:(d,f,P)=>sweat(d,f,P.head[0]-10,P.head[1]-9)},"egg-pipe":{group:"part",raw:1,name:"A pipe",pose:()=>({air:!0}),prop:d=>{
let l=layer();rect(l,22,14,25,38,"#3fbf4a"),stamp(d,l),rect(d,26,15,3,37,"#a6f08e"),rect(d,40,15,4,37,"#2a8a3a");let c=layer();rect(c,18,6,33,9,"#3fbf4a"),stamp(d,c),rect(d,22,7,3,
7,"#a6f08e"),rect(d,44,7,4,7,"#2a8a3a")}},"egg-coin":{group:"part",raw:1,name:"A coin",pose:()=>({air:!0}),prop:(d,f)=>{let w=[4,3,1,3][Math.floor(f/2)%4],l=layer();ell(l,34,26,w,5,
GOLD2),stamp(d,l),w>1&&rect(d,34,23,1,6,"#fff3cf")}},"egg-chomp":{group:"egg",raw:1,name:"Eats all the dots",about:"Wakka wakka",pose:()=>({air:!0}),prop:(d,f)=>{let m=[.05,.45,.85,
.45][Math.floor(f)%4],l=layer(),t=layer();for(let y=0;y<52;y++)for(let x=0;x<68;x++){let u=x+.5-34,v=y+.5-30;Math.hypot(u,v)<13.2&&!(u<2&&Math.abs(Math.atan2(v,-u))<m)&&put2(l,x,y,
GREEN)}poly(l,[[31,18],[38,9],[42,10],[43,21]],GREEN);for(let i=0;i<=40;i++){let g=i/40*5.4,r2=5-g*.7;disc(t,50+Math.cos(1.9-g)*r2,33+Math.sin(1.9-g)*r2,2.8)}t.forEach((v,i)=>{v&&(l[i]=
GREEN)}),stamp(d,l),ell(d,33,23,3.4,3.4,PAPER),rect(d,31,22,3,3,INK3),put2(d,31,22,"#fff");for(let[x,y]of[[41,27],[38,34],[43,33]])rect(d,x,y,2,2,mix3(GREEN,"#2a1f66",.26))}},"egg-\
spook":{group:"part",raw:1,name:"Little chaser",pose:()=>({air:!0}),prop:(d,f,P,o)=>{let l=layer(),c=o.scared?"#4a55e8":o.tone||"#f472b6";ell(l,34,26,11,11,c),rect(l,23,26,23,13,c);
for(let x=23;x<46;x++)rect(l,x,39,1,[3,3,2,0,0,2][(x+Math.floor(f/3)*3)%6],c);if(stamp(d,l),o.scared){rect(d,29,23,3,3,"#ffe1d0"),rect(d,37,23,3,3,"#ffe1d0");for(let i=0;i<12;i++)put2(
d,28+i,32+Math.floor(i/2)%2,"#ffe1d0")}else for(let x of[27,37])rect(d,x,21,5,6,"#fff"),rect(d,x,23,3,3,INK3)}},"egg-runner":{group:"egg",name:"No internet",about:"He passes the ti\
me",pose:f=>{let k=f%24;return{walk:f*1.6,dy:-Math.round(15*Math.pow(arc(ramp(k,5,20)),.8)),lx:-1.4,eye:"open",mouth:"flat",blush:!1,fill:()=>"#c9cbdc",air:k>5&&k<20}},prop:(d,f)=>CACTI(
d,f),under:(d,f,P,o)=>{for(let i=0;i<9;i++){let x=(i*8+f*3)%72-2;rect(d,x,49,4+i%3,1,"#8b86a8")}let n=String(Math.floor((o.score||0)+f*2)).padStart(5,"0");word(d,44,62,l=>[...n].forEach(
(c,i)=>art(l,44+i*4,1,DIGIT[c],{"#":"#c9cbdc"})))}},"egg-over":{group:"part",once:1,name:"Game over",pose:f=>({dx:f<5?0:3-Math.round(3*ramp(f,30,40)),eye:f<5?"wide":f<32?"cross":"h\
alf",mouth:f<32?"open":"flat",lx:-1,blush:!1,fill:(x,y)=>f>32&&x<(f-32)*5?SKIN(x,y):"#c9cbdc"}),prop:(d,f)=>{if(CACTUS(d,Math.min(12,-6+f*4),48),f>5&&f<32)for(let i=0;i<3;i++){let g=TAU2*
(f/16+i/3),k=pop(f,5,32,4);star(d,27+Math.cos(g)*12*k,15+Math.sin(g)*3*k,k<.5?0:1,GOLD2)}}},"egg-wire":{group:"egg",name:"Secret agent",about:"Nobody touches the floor",pose:f=>({air:!0,
paddle:f%24<6,low:0,lx:-.4,ly:1.4,eye:"open",mouth:"flat",uncurl:.5,blush:!1,fill:(x,y)=>y>36||x>35?"#4b4870":SKIN(x,y)}),after:(d,f,P,o)=>{if(o.plain)for(let y=0;y<31;y++)put2(d,39,
y,"#f3f6ff");flat(d,35,31,9,3,GOLD2);let m=[P.head[0]-5,P.head[1]+5];if(o.lick){let n=Math.round(o.lick);rect(d,m[0],m[1],1,n,"#ff6b8f"),o.got&&ITEMS.cookie(d,m[0],m[1]+n+4,0),rect(
d,m[0]-1,m[1]+n-1,3,3,"#ff6b8f")}else if(f%48>14&&f%48<40){let k=f%48-14;put2(d,P.head[0]-9,P.head[1]-4+Math.max(0,k-12)*1.2,"#7fdcff")}}},"egg-disco":{group:"part",raw:1,name:"Mir\
ror ball",pose:()=>({air:!0}),prop:(d,f)=>{for(let y=0;y<16;y++)put2(d,34,y,"#cfd3ea");let l=layer();ell(l,34,27,11,11,"#aeb4d8"),stamp(d,l);for(let y=17;y<38;y+=3)for(let x=23;x<46;x+=
3)Math.hypot(x+1-34,y+1-27)<10&&rect(d,x,y,2,2,(x*7+y*5+Math.floor(f/3)*3)%5===0?"#fff":(x+y+Math.floor(f/4))%4===0?kind((x+y+f)/5):"#8d93c4")}},"egg-plane":{group:"part",raw:1,name:"\
Paper plane",pose:()=>({air:!0}),prop:d=>{let l=layer();poly(l,[[6,34],[60,24],[46,40]],"#fffaf0"),stamp(d,l);let b=layer();poly(b,[[8,34],[46,40],[38,47]],"#cfd3ea"),stamp(d,b,{shade:!1}),
line2(d,10,34,56,26,"#b9b2e6")}},"egg-eyes":{group:"egg",raw:1,name:"Eyes in the dark",about:"Someone is watching",pose:()=>({air:!0,front:!0}),prop:(d,f,P,o)=>{let open=f<3||f>45?
0:f<5||f>43?.2:f<7||f===24||f===25||f>41?.5:1;for(let x of[27,41]){if(!open)continue;let l=layer();ell(l,x,34,5.3,5.3*open,"#fff8e8"),stamp(d,l);let px=o.lx!==void 0?o.lx:1.6*wave(
f),py=o.lx!==void 0?o.ly:0;rect(d,Math.round(x-1+px*1.4),Math.round(33+py),3,open<1?1:3,INK3)}}}});let INTRO=14;function planOf(a2){if(a2=a2.flip?A[a2.flip]:a2,a2.plan)return a2.plan;
let p=a2.pose(20),n=a2.live?0:a2.parts?a2.parts.length:a2.prop?1:0,out=[];a2.stash!=="held"&&(p.cap||p.helmet||p.phones||p.glasses||p.xmas)&&out.push(["wear",0,INTRO]);for(let i=0;i<
n;i++)out.push(["part",i,INTRO]);return a2.setup&&out.push(["setup",0,a2.setup]),n&&(a2.loose||p.hold||!p.paw&&!p.pawR&&p.arm===void 0&&a2.stash!=="back")&&out.push(["settle",0,5]),
out.total=out.reduce((n2,q)=>n2+q[2],0)||1,a2.plan=out}let inOf=a2=>a2.stash==="held"||a2.stash==="melt"?0:a2.stash?planOf(a2).total:a2.pop?a2.pop>1?a2.pop:5:0,outOf=a2=>a2.stash===
"in"?0:a2.stash==="melt"?INTRO:a2.stash?planOf(a2).total:a2.pop?a2.pop>1?a2.pop:5:0,loopOf=id=>A[id].len||48,lengthOf=(id,loops=1)=>inOf(A[id])+outOf(A[id])+loopOf(id)*loops,FREEZE=/^(work-|search-|build-|long-|wait-sign|done-card|play-ball|hold$|art$|fishing|sleep-cap|hang-read|hang-music)/;
function at(id,n,loops=1,cut){let s=inOf(A[id]),e2=outOf(A[id]),N4=loopOf(id),end=s+N4*loops;return n<s?{f:0,t:n/s}:n<end?{f:(n-s)%N4,t:1}:{f:cut!==void 0&&FREEZE.test(id)?cut:N4-1,
t:e2?Math.max(0,1-(n-end+1)/e2):1}}let setColour=c=>{GREEN=c},itemBox={},drawItem=(id,f)=>{let d=layer();return ITEMS[id](d,34,34,f),d},item=(id,frame2=0)=>{if(!ITEMS[id])return null;
let f=(Math.floor(frame2)%48+48)%48,b=itemBox[id]??=(()=>{let x0=68,y0=52,x1=0,y1=0;for(let k=0;k<48;k++)drawItem(id,k).forEach((c,i)=>{if(!c)return;let x=i%68,y=(i-x)/68;x0=Math.min(
x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)});return[x0,y0,x1-x0+1,y1-y0+1]})(),d=drawItem(id,f),px=[];for(let y=0;y<b[3];y++)for(let x=0;x<b[2];x++)px.push(d[(b[1]+
y)*68+b[0]+x]||null);return{w:b[2],h:b[3],px}},rollo={id:"rollo",name:"Rollo",W:68,H:52,feet:{x:34,y:48},facing:"left",anims:Object.fromEntries(Object.entries(A).map(([k,a2])=>[k,{
name:a2.name,group:a2.group,once:!!a2.once,about:a2.about}])),draw:(id,frame2,opts={})=>{let n=lengthOf(id),q=at(id,(Math.floor(frame2)%n+n)%n,1,opts.cut);return draw2(id,q.f,{...opts,
t:q.t})},total:id=>lengthOf(id),loop:loopOf,intro:id=>inOf(A[id]),outro:id=>outOf(A[id]),fps:()=>12,states:{idle:"idle-calm",thinking:"think-slots",writing:"work-pencil",tool:"buil\
d-hammer",search:"search-glass",subagents:"wait-wave",waiting:"wait-sign",done:"done-cheer",failed:"stuck-dizzy",asleep:"sleep-cap",hungry:"hungry",eating:"eat",full:"full",playing:"\
play-ball",growing:"grow",quiet:"quiet"},items:Object.keys(ITEMS),item,setColour,little:{scale:.5,tints:["#22d3ee","#fbbf24","#f472b6","#a78bfa","#fb7a5b"],states:{arriving:"walk",
searching:"search-glass",reading:"search-book",writing:"work-pencil",coding:"work-laptop",thinking:"think-slots",result:"hold",done:"done-cheer",waiting:"wait-hop",failed:"stuck-di\
zzy",asleep:"sleep-flat"}}};(root.PIXEL_MASCOTS??={}).rollo=rollo,typeof module<"u"&&(module.exports=rollo)})(typeof globalThis2<"u"?globalThis2:window);let TINTS=["#22d3ee","#fbbf\
24","#f472b6","#a78bfa","#fb7a5b"],rnd6=n=>Math.random()*n,FROM=Math.PI*2,smooth=t=>t*t*(3-2*t),arch=t=>4*t*(1-t),DOWN2=23,away2=async(s,show)=>{let p=s.pet,on=s.ground,x=p.x;await s.
duck(),await s.wait(400),await show(on),await s.wait(400),p.gone&&(s.land(on,x),p.sink=1,await s.rise())},loopFor=(s,id,n)=>s.play(id,{cycles:n}),littles=(s,list)=>list.map(o=>s.little(
o)),SCENES2={spider:s=>away2(s,async on=>{let p=s.pet,u=s.u,dir=rnd6(1)<.5?-1:1,L=Math.min(s.w*.42,330,s.h*.6),ax=p.x-dir*40,ay=Math.max(-60,on.y-L-90*u),lx2=s.inside(ax+dir*L,60),
end=[ax,ay],tip=[ax,ay];s.line("#f3f6ff",u,()=>tip?[ax,ay,...tip]:null),await s.actor("egg-spider",1900,t=>{let a2=-1.5+2.45*(.5-.5*Math.cos(Math.PI*Math.min(1,t*1.02))),x=ax+dir*L*
1.2*Math.sin(a2),y=ay+L*Math.cos(a2),q=Math.atan2(x-ax,y-ay);return tip=[x,y],end=[x+26*u*Math.sin(q),y+26*u*Math.cos(q)],{x:end[0],y:end[1],turn:-q,flip:dir<0}}),tip=null,await s.
actor("egg-spin",560,t=>({x:lerp2(end[0],lx2,t),y:lerp2(end[1],on.y-DOWN2*u,t)-45*arch(t),flip:dir>0})),s.show(),s.land(on,lx2),p.dir=dir,await s.play("egg-land")}).then(()=>s.everybody(
"heroes")),rocket:s=>away2(s,async on=>{let p=s.pet,u=s.u,n=0;await s.actor("egg-rocket",1700,t=>{let x2=s.w+90-(s.w+220)*t,y=s.h*.6-s.h*.38*t*t+8*Math.sin(t*18);return t*34>n&&(n++,
s.bit(x2+26*u,y+17*u,{color:n%3?"#6d679c":"#ffb14a",size:n%2?8:6,to:[[0,-14,0]],ms:900})),{x:x2,y}}),await s.wait(600);let x=s.inside(on.x0+rnd6(on.x1-on.x0),60),fall=Math.max(300,
on.y+20);s.show(x,-10),p.dir=-1,s.set("egg-chute"),await s.carry(fall/(2.6*u*12)*1e3,t=>{p.y=-10+(on.y+10)*t,p.x=x+16*Math.sin(t*fall/60)*Math.min(1,(1-t)*6)});let cx2=p.x,cy2=p.y-
DOWN2*u;s.land(on,cx2),s.actor("egg-canopy",2600,t=>({x:cx2+90*t*t+10*Math.sin(t*12),y:cy2-(cy2+90)*t*t})),await s.play("stuck-dizzy",{rate:1.4})}),ufo:async s=>{let p=s.pet,u=s.u,
on=s.ground,x=p.x,y=Math.max(60,on.y-95*u),hover=t=>({x:x+4*Math.sin(t*11),y:y+4*Math.sin(t*8)});s.set("look"),await s.actor("egg-saucer",1300,t=>{let e2=1-(1-t)**3;return{x:lerp2(
-90,x,e2),y:lerp2(40,y,e2)}});let high=on.y-y-20*u,beam=s.box(x-26*u,y+20*u,52*u,high,`clip-path:polygon(34% 0,66% 0,100% 100%,0 100%);background:repeating-linear-gradient(#d8ff8a6\
6 0 ${4*u}px,#d8ff8a30 ${4*u}px ${8*u}px)`),stay=s.actor("egg-saucer",2100,hover);await s.wait(350),s.show(x,on.y),s.set("drag-paddle"),await s.carry(1300,t=>{p.y=lerp2(on.y,y+34*u,
smooth(t))}),s.hide(),beam.away(150),await stay,await s.actor("egg-ufo",1900,t=>({x:x+(s.w-x+120)*t*t,y:y-70*t*t+5*Math.sin(t*16)})),await s.wait(900),await s.actor("egg-ufo",1500,
t=>{let e2=1-(1-t)**3;return{x:lerp2(s.w+90,x,e2),y:lerp2(30,y,e2)}}),s.show(x,y+36*u),s.actor("egg-saucer",1500,t=>({x:x-(x+120)*t*t,y:y-60*t*t})),await s._(p.fall()),await s.play(
"stuck-dizzy")},little:async s=>{let{x0,x1}=s.ground,a2=x0+30,b=x1-30;s.set("idle-calm"),await s.all(TINTS.map(async(c,i)=>{await s.wait(i*700+(i===4?800:0));let l=s.little({look:i,
x:a2});await l.rise(),i===4&&await l.play("wake-jump"),await l.walk(lerp2(a2,b,.62-i*.09)),i===1&&await l.play("look"),i===2&&await l.jump(l.x+30,0,34),i===3&&(await l.hop(20),await l.
hop(20)),await l.walk(b),await l.leave()}))},tower:async s=>{let p=s.pet,u=s.u,z=u/2;await s.walk(s.inside(p.x,110)),s.set("idle-calm");let x=p.x-p.dir*6*u,crew=[];for(let i=0;i<4;i++){
let l=s.little({look:i,x:s.inside(x+(i%2?90:-90))});crew.push(l),await s._(l.rise()),await s._(l.jump(x,19*u+i*20*z,46)),l.dir=i%2?1:-1,i===1&&s.set("look"),await s.wait(120)}await s.
wait(500),await s.carry(1500,t=>crew.forEach((l,i)=>{l.x=x+Math.sin(t*17)*i*4*t})),crew.forEach((l,i)=>l.jump(s.inside(x+(i%2?1:-1)*(44+i*26)),0,18+i*10).then(()=>l.play("tickle-gi\
ggle"))),await s.play("stuck-shrug"),await s.play("tap-hearts")},ghost:async s=>{let p=s.pet,z=s.u/2,on=s.ground,k=s.side(130),x=s.inside(p.x+k*92),y=on.y-DOWN2*z,from=x+k*170;p.dir=
-k,s.set("idle-calm",{lx:-1,ly:0});let creep=t=>{let q=t*3,i=Math.min(2,Math.floor(q));return(i+smooth(Math.min(1,(q-i)*1.6)))/3};await s.actor("egg-ghost",3e3,t=>({x:lerp2(from,x,
creep(t)),y:y-3*Math.abs(Math.sin(t*14)),fade:Math.min(.9,t*4),flip:k<0}),{},.5),s.bit(x+k*10,y-96,{text:"BOO!",color:"#fff",size:34,to:[[0,-4,1],[0,-6,1],[0,-22,0]],ms:1500}),s.actor(
"egg-ghost",1250,t=>{let g=t<.12?t/.12:t<.75?1:1-(t-.75)/.25;return{x,y:y-DOWN2*z*g,size:1+g,flip:k<0}},{},.5);let roof=p.pack.hang&&s.over();roof&&roof.y<on.y-60*s.u?(await s.jump(
roof,p.x,{anim:"fright"}),s.set("hang-shiver"),await s.wait(900)):await s.play("fright");let l=s.little({look:rnd6(5)|0,x,sink:0,surface:on.key});l.dir=-k,s.actor("egg-ghost",900,t=>({
x:x+40*k*t,y:y-70*t,turn:t*.6,fade:1-t}),{},.5),l.play("tickle-giggle",2),await s.wait(900),p.roof&&await s.jump(on,x-k*70),p.dir=k,await s.play("tap-nuzzle")},lick:async s=>{let p=s.
pet,u=s.u,near2=s.world.look&&performance.now()-s.world.touched<9e3,still={x:p.x+s.side(200)*200,y:p.y-120},aim=()=>{let q2=near2?s.world.look:still,d=Math.hypot(q2.x-p.x,q2.y-p.y),
m=Math.min(1,420/d);return{x:p.x+(q2.x-p.x)*m,y:p.y+(q2.y-p.y)*m}};p.dir=aim().x<p.x?-1:1,s.set("idle-calm"),await s.wait(420),s.set("egg-lick"),await s.wait(260);let k=0,mouth2=()=>[
p.x+p.dir*16*u,p.y-12*u],tip=()=>{let[a2,b]=mouth2(),q2=aim();return[lerp2(a2,q2.x,k),lerp2(b,q2.y,k)]};s.line("#ff6b8f",2*u,()=>k<0?null:[...mouth2(),...tip()]);let end=s.box(0,0,
6*u,6*u,`background:#ff6b8f;border-radius:${2*u}px;box-shadow:inset ${u}px ${u}px 0 #ffc2d2`),put2=()=>{let[a2,b]=tip();end.at(a2-3*u,b-3*u)};await s.carry(130,t=>{k=t,put2()});let q=aim();
for(let i=0;i<6;i++)s.bit(q.x,q.y,{color:"#9fdcf0",size:5,to:[[rnd6(60)-30,20+rnd6(40),0]],ms:600});await s.carry(770,put2),await s.carry(250,t=>{k=1-t,put2()}),k=-1,end.away(0),await s.
play("egg-ew")},egg:async s=>{let p=s.pet,u=s.u,on=s.ground,k=s.side(110),x=s.inside(p.x+k*78),y=on.y-20*u,look=rnd6(5)|0,o={tone:TINTS[look]},from=k<0?on.x0+12:on.x1-12;p.dir=k,s.
set("look"),await s.actor("egg-egg",1500,t=>{let e2=1-(1-t)**2;return{x:lerp2(from,x,e2),y:y-60*Math.max(0,1-t*4)**2,turn:-(1-e2)*(x-from)/(9*u),size:Math.min(1,.3+t*5)}},o);let sit=s.
actor("egg-egg",3600,t=>({x,y,turn:t>.12&&t*6%1<.4?.16*Math.sin(t*90):0,o:{crack:t<.3?0:t<.55?1:t<.8?2:3}}),o);s.play("egg-nose"),await sit,s.burst(x,on.y-10*u,["#fff6e2","#fff6e2",
TINTS[look]],14,70,7);let l=s.little({look,x,sink:0});l.dir=-k,l.play("wake-jump"),await s.play("fright"),await s._(l.play("tap-hearts")),await s.play("tap-nuzzle")},yarn:async s=>{
let p=s.pet,u=s.u,z=u/2,on=s.ground,y=on.y-DOWN2*u;await s.walk(s.inside(on.x1-230,60)),p.dir=1,s.set("look"),await s.wait(600);let a2=on.x1+24*u,b=on.x0-36*u,T=(a2-b)/(1.75*u*12*2.3)*
1e3,cut=[on.x0,on.x1],mid=a2,at=t=>({x:mid=lerp2(a2,b,t),y:y-(t<.16?40*arch(t/.16):0),cut}),ball=s.actor("egg-yarn",T,t=>({...at(t),turn:(b-a2)*t/(23*u),cut:void 0,fade:Math.min(1,
t*14,(1-t)*14)})),kid=s.actor("walk",T,t=>{let q=at(t);return{x:q.x,y:q.y-23*u-DOWN2*z-3*Math.abs(Math.sin(t*40)),fade:Math.min(1,t*14,(1-t)*14)}},{tint:TINTS[rnd6(5)|0]},.5);s.danger(
()=>mid,20*u),await s.wait(300),s.play("wake-jump",{rate:2}),await s.wait(400),await s.walk(on.x0,"flee"),await s.duck(),await s.all([ball,kid]),await s.wait(500),s.set("peek"),await s.
rise(),await s.play("look")},snowballs:async s=>{let p=s.pet,u=s.u,z=u/2,on=s.ground;await s.walk((on.x0+on.x1)/2),s.set("look");let far=Math.min(190,(on.x1-on.x0)/2-30),up=[],crew=[
-1,1].map(k=>{let l=s.little({look:k>0?2:0,x:p.x+k*far});return up.push(l.rise().then(()=>{l.dir=-k})),l});await s.all(up),await s.wait(300);for(let i=0;i<6;i++){let l=crew[i%2],x=l.
x,y=on.y-16*z,tx=p.x+rnd6(30)-15,ty=on.y-(14+rnd6(16))*u;l.hop(12),s.bit(x,y,{color:"#f3f6ff",size:12,ms:520,to:Array.from({length:8},(_,k)=>{let t=(k+1)/8;return[(tx-x)*t,(ty-y)*t-
80*arch(t)]})}),await s.wait(480),s.burst(tx,ty,["#fff"],7,34,5),p.dir=i%2?1:-1,i<5&&s.play("egg-hit")}crew.forEach(l=>l.play("tickle-giggle")),await s.play("egg-snowed")},shark:async s=>{
let p=s.pet,on=s.ground,l=s.little({look:0,x:on.x0+40}),slide=async(x,ms)=>{let a2=l.x;l.dir=x>a2?1:-1,await s._(l.over(ms,t=>{l.x=lerp2(a2,x,.5-.5*Math.cos(Math.PI*t)),l.sink=.42+
.03*Math.sin(t*20),p.dir=l.x<p.x?-1:1}))};await s.walk((on.x0+on.x1)/2),s.set("idle-calm"),l.set("egg-fin"),await s._(l.over(320,t=>{l.sink=lerp2(1,.42,t)})),await slide(on.x1-40,2100),
s.set("egg-worry"),await slide(on.x0+50,1900),await slide(p.x-60,1100),await s.play("fright"),s.set("egg-worry"),await s._(l.over(450,t=>{l.sink=.42*(1-t)})),await s.wait(900),l.play(
"tickle-giggle"),await s.play("stuck-shrug")},magic:async s=>{let p=s.pet,u=s.u;await s.walk(s.inside(p.x,150)),p.dir=-1;let act=s.play("egg-magic",{cycles:2});await s.wait(2400);let x=p.
x-24.5*u,room=x-s.ground.x0;for(let i=0;i<4;i++){let l=s.little({look:i,x});l.lift=9*u,await s._(l.rise()),await s._(l.jump(s.inside(x-34-i*Math.min(40,room/5)),0,26)),l.dir=1,l.play(
"done-cheer",2),await s.wait(250)}await act,await s.play("stuck-shrug")},disco:async s=>{let p=s.pet,u=s.u,on=s.ground;await s.walk((on.x0+on.x1)/2),s.shade(.42);let x=p.x,y=Math.max(
0,on.y-105*u),T=9e3,ball=s.actor("egg-disco",T,t=>({x,y:y-50*u+60*u*Math.min(1,t*9,(1-t)*9),fade:Math.min(1,t*20,(1-t)*20)}));s.every(90,()=>{let a2=rnd6(FROM);s.bit(x,y+12*u,{color:one2(
KINDS2),size:7,to:[[Math.cos(a2)*420,Math.sin(a2)*420,.1]],ms:2200})}),[-120,-76,76,120].forEach((d,i)=>{let l=s.little({look:i,x:p.x+d});if(l.x<on.x0+16||l.x>on.x1-16){l.remove();
return}l.dir=-Math.sign(d),l.rise().then(()=>l.set("groove"))}),await loopFor(s,"groove",2),await s.play("done-flip"),await ball},plane:async s=>{s.set(s.pet.roof?"hang":"look");let z=s.
u/2,T=4200,at=t=>({x:s.w+110-(s.w+260)*t,y:s.h*.34+Math.sin(t*8.5)*70}),ride=(i,dx)=>s.actor("jump",T,t=>{let q=at(t);return{x:q.x+dx*z,y:q.y-6*s.u}},{tint:TINTS[i]},.5);await s.all(
[ride(0,2),ride(2,34),s.actor("egg-plane",T,at)])},bubble:async s=>{let p=s.pet,u=s.u,roof=s.over(),x=p.x,y0=p.y,top=roof.y+50*u;await s.play("gum"),s.show(x,y0),s.set("egg-bubble"),
await s.carry(Math.max(900,(y0-top)/(2*u*12)*1e3),t=>{p.y=lerp2(y0,top,t),p.x=x+18*Math.sin(t*9)*Math.min(1,t*4)});let cx2=p.x,cy2=p.y-24*u;for(let i=0;i<22;i++){let a2=FROM*i/22;s.
bit(cx2+Math.cos(a2)*25*u,cy2+Math.sin(a2)*23*u,{color:["#8fe3ff","#f7a8d8","#fff"][i%3],size:5,to:[[Math.cos(a2)*46,Math.sin(a2)*46+30,0]],ms:520})}s.land(roof,cx2),await s.play("\
hang-front")},sleigh:s=>away2(s,async on=>{let u=s.u,z=u/2,gap=62*z,T=5200,y0=Math.max(110,on.y*.3),line2=(t,i)=>{let x=s.w+60-(s.w+420)*t+i*gap;return{x,y:y0+22*Math.sin(x/90)}},at=t=>{
let p=line2(t,3.55);return{x:p.x,y:p.y-6}},n=0,now_=0;s.line("#c98a3a",u,()=>{let p=at(now_),q=line2(now_,0);return now_>.99?null:[q.x,q.y+4*z,p.x-22*u,p.y+12*u]}),await s.all([...[
1,0,2].map((c,i)=>s.actor("egg-rein",T,t=>line2(t,i),{tint:TINTS[c],nose:i===0},.5)),s.actor("egg-sleigh",T,t=>{now_=t;let p=at(t);return t*46>n&&(n++,s.bit(p.x+26*u+rnd6(20),p.y+18*
u+rnd6(12),{color:n%3?"#ffc94d":"#fff",size:4,to:[[rnd6(30),50+rnd6(60),0]],ms:1300})),p})])}),eyes:s=>away2(s,async on=>{s.shade(.3);for(let i=0;i<3;i++){let x=s.inside(on.x0+rnd6(
on.x1-on.x0),50),y=i<2?Math.max(60,on.y-60-rnd6(Math.min(260,on.y*.5))):on.y-DOWN2*s.u;await s.actor("egg-eyes",2400,()=>{let q=s.world.look;return{x,y,o:q?{lx:clamp2((q.x-x)/120,-1.4,
1.4),ly:clamp2((q.y-y)/120,-1,1)}:{}}}),await s.wait(500)}s.shade(0)}),gold:async s=>{let p=s.pet,u=s.u;s.play("done-cheer"),await s.wait(500),s.burst(p.x,p.y-20*u,["#ffc94d","#fff\
3c4"],24,90),p.player.dress={...p.player.dress,suit:"",colour:"gold"},s.every(260,()=>s.bit(p.x+(rnd6(36)-18)*u,p.y-rnd6(30)*u,{color:"#fff3c4",size:5,to:[[0,-16,0]],ms:600})),await s.
play("idle-front",{cycles:2}),p.colour=null,p.dressUp(),await s.play("look")},dodge:async s=>{let p=s.pet,u=s.u,on=s.ground;await s.walk(lerp2(on.x0,on.x1,.6)),p.dir=-1;let n=p.pack.
intro("egg-dodge"),t0=performance.now(),frame2=()=>(performance.now()-t0)/1e3*12-n;[[19,4,4.9],[44,18,4.9],[35.5,30,2.4,34.5]].forEach(async([row2,at,v,end=1e9])=>{await s.wait(Math.
max(0,(n+at-60/v)/12*1e3)),s.actor("egg-bullet",(s.w/u/v+60)/12*1e3,()=>{let f=frame2();return{x:p.x+((f-at)*v-36)*u,y:on.y+(row2-49)*u,cut:[on.x0,on.x1],fade:f>end?0:1}})}),await s.
play("egg-dodge",{solo:1})},giant:async s=>{let p=s.pet,u=s.u,on=s.ground,k=6,half=34*u*k;await s.walk((on.x0+on.x1)/2),p.dir=1,s.every(1e3,()=>s.shake(5)),s.set("look"),await s.wait(
1e3),s.shade(.4),s.set("egg-freeze");let T=5e3,g=s.actor("walk",T,t=>({x:s.w+half-(s.w+half*2)*t,y:on.y-DOWN2*u*k,fade:Math.min(.8,t*6,(1-t)*6)}),{tint:"#0d0a1c"},k);await s.wait(T/
2),p.dir=-1,await g,s.shade(0),await s.wait(500),p.dir=1;let l=s.little({x:on.x1-40});await s._(l.rise()),await s._(l.walk(p.x+66)),await s._(l.play("tap-hearts")),await s.play("ta\
p-nuzzle")},pipe:async s=>{let p=s.pet,u=s.u,on=s.ground,full=R.draw("egg-pipe",0,{shadow:!1}),pic2=crop(full),H_=pic2.h*u,up=async(q,x3,from,to)=>{await s.carry(420,t=>q.at(x3,on.
y,H_*(1-lerp2(from,to,t))))},k=s.side(130),x=s.inside(p.x+k*96),a2=s.prop(pic2,x,on.y,"pxm-front");a2.at(x,on.y,H_),p.dir=k,s.set("look"),await up(a2,x,0,1),await s.wait(400);let top=on.
y-H_,hop2=async(x1,y0,y1)=>{let x0=p.x;s.show(x0,y0),s.set("jump"),await s.carry(480,t=>{p.x=lerp2(x0,x1,t),p.y=lerp2(y0,y1,t)-50*arch(t)})};await hop2(x,on.y,top),s.set("idle-fron\
t"),await s.wait(900),await s.carry(500,t=>{p.sink=t}),s.hide(),await up(a2,x,1,0),a2.away(0);let x2=x;for(let i=0;i<9&&Math.abs(x2-x)<130;i++)x2=s.inside(on.x0+rnd6(on.x1-on.x0),70);
let b=s.prop(pic2,x2,on.y,"pxm-front");await up(b,x2,0,1),s.show(x2,top),p.sink=1,s.set("idle-front"),[0,1,2].forEach(i=>setTimeout(()=>s.open&&s.actor("egg-coin",620,t=>({x:x2+(i-
1)*26*t,y:top-20*u-60*arch(t),fade:t>.85?0:1})),i*170)),await s.carry(500,t=>{p.sink=1-t}),await s.wait(400),await hop2(s.inside(x2+s.side(90)*90),top,on.y),s.land(on,p.x),up(b,x2,
1,0).then(()=>b.away(0)),s.set("idle-front"),await s.sizes([.75,1,.6,.8,.5],130),await s.play("fright"),s.set("grow"),await s.sizes([.7,.5,.8,.6,1],300)},chomp:async s=>{let p=s.pet,
u=s.u,on=s.ground;await s.walk(on.x1-40),p.dir=-1;let a2=p.x,b=on.x0+50,D=a2-b,y=on.y-17*u,dots=[],T=Math.max(5200,D*9),h=.52,pos=t=>t<h?a2-D*t/h:b+D*(t-h)/(1-h),hit=new Set;s.set(
"ball"),await s.wait(560),s.hide();for(let x=a2-60;x>b+20;x-=34)dots.push([x,s.box(x-3,y+4*u,6,6,"background:#ffe1d0")]);dots.push([b+6,s.box(b-8,y+4*u-5,16,16,"background:#ffe1d0;\
border-radius:8px")]),await s.all([s.actor("egg-chomp",T,t=>{let x=pos(t);if(t<h+.02)for(let q of dots)q[1]&&q[0]>x-6*u&&(q[1].away(0),q[1]=null);return{x,y,flip:t>h}}),...[.12,.21,
.3].map((k,i)=>s.actor("egg-spook",T,t=>{let me=t<h?pos(t)+D*k:b+D*k+.5*D*(t-h)/(1-h);return t>h&&pos(t)>=me-4&&!hit.has(i)&&(hit.add(i),s.bit(me,y-20,{text:String(200*2**i),color:"\
#8fe3ff",size:16,to:[[0,-34,0]],ms:1100})),{x:me,y:y+3*u-2*Math.abs(Math.sin(t*50)),flip:t>h,fade:hit.has(i)?0:1,o:{scared:t>h},cut:[on.x0,on.x1]}},{tone:["#fb7a5b","#f472b6","#22d\
3ee"][i]},.5))]),s.show(),s.land(on,a2),p.dir=1,await s.play("full")},runner:async s=>{s.pet.dir=-1,s.set("look"),s.say("No internet",1500),await s.wait(1500);for(let i=0;i<3;i++)await s.
play("egg-runner",{score:i*96});s.say("Game over. 00288",3e3),await s.play("egg-over")},wire:s=>{let u=s.u,on=s.ground,roof=s.over(),cookie=R.item("cookie"),x=s.inside(s.pet.x,40*u),
c=s.prop(cookie,x-13*u,on.y);return away2(s,async()=>{let low=on.y-34*u,top=roof.y-26*u,y=top,go=!0;s.line("#f3f6ff",u,()=>go?[x+5.5*u,roof.y,x+5.5*u,y+5*u]:null),await s.actor("eg\
g-wire",5600,t=>(y=t<.2?lerp2(top,low,.55*smooth(t/.2)):t<.32?lerp2(top,low,.55):t<.45?lerp2(top,low,.55+.45*smooth((t-.32)/.13)):t<.8?low:lerp2(low,top,smooth((t-.8)/.2)),t>.68&&c.
away(0),{x,y,o:{lick:t<.62?0:t<.68?18*(t-.62)/.06:t<.76?18*(1-(t-.68)/.08):0,got:t>.68}})),go=!1}).then(()=>s.play("eat",{item:"cookie"}))},radio:async s=>{await s.play("long-music",
{cycles:3})},dice:async s=>{await s.play("dice",{skip:!0}),s.say("A five!",1800),await s.wait(900)},balloon:async s=>{let p=s.pet,u=s.u,roof=s.over(),y=p.y;if(!roof||y-roof.y<80*u){
await s.play("tap-hearts");return}let top=roof.y+48*u;s.show(p.x,y),s.set("float"),await s.carry((y-top)/(3*u*12)*1e3,t=>{p.y=lerp2(y,top,t)}),s.burst(p.x,roof.y+10,["#f472b6"],10,
40),s.land(roof,p.x),await s.play("hang-front"),await s.wait(1200)},shroom:async s=>{await s.play("eat",{item:"shroom"}),s.play("wake-jump"),await s.sizes([1.5,1,1.5,2],180),await s.
play("idle-front",{cycles:2}),await s.sizes([1.5,2,1.25,1.5,1],130)},leaf:async s=>{await s.play("eat",{item:"leaf"}),await s.play("sneeze")},globe:async s=>{for(let i=0;i<60;i++)s.
bit(rnd6(s.w),-10,{color:"#f3f6ff",size:i%3?4:6,to:[[rnd6(80)-40,s.h+20]],ms:5e3+rnd6(3500),delay:rnd6(5e3)});await s.play("hold",{item:"globe",skip:!0,cycles:1}),await s.play("sno\
wman")},star:async s=>{for(let i=0;i<30;i++)s.bit(rnd6(s.w),-10,{color:i%2?"#ffc94d":"#fff",size:5,to:[[-60,200+rnd6(400),0]],ms:1200+rnd6(1200),delay:rnd6(1400)});await s.play("do\
ne-party")},card:async s=>{let l=["a fox in a red raincoat, foggy harbour at dawn","a librarian robot, warm lamp light, snow outside","a tiny dragon asleep in a teacup"];s.set("hol\
d",{item:"card",skip:!0});for(let i=0;i<3;i++)s.say(l[i],i<2?900:3600),await s.wait(i<2?900:2600);await s.play("done-cheer")},fishing:async s=>{await s.play("fishing",{cycles:2,on:!0});
let k=rnd6(1);await s.play(k<.4?"fish-catch":k<.68?"fish-boot":"fish-huff"),k<.4&&await s.play("done-cheer")}},R=PIXEL_MASCOTS.rollo,OWN={...R},GREEN_ONE="#7ed957",KINDS2=["#a78bfa",
"#22d3ee","#34d399","#fbbf24","#f472b6"],one2=l=>l[Math.random()*l.length|0],lerp2=(a2,b,t)=>a2+(b-a2)*t,clamp2=(n,a2,b)=>Math.max(a2,Math.min(b,n)),COLOURS3={teal:"#33d6c6",amber:"\
#fbbf24",pink:"#f472b6",violet:"#a78bfa",coral:"#fb7a5b",blue:"#5b9dff",gold:"#ffd24a"},tinted=(c,fn)=>{OWN.setColour(c||GREEN_ONE);try{return fn()}finally{OWN.setColour(GREEN_ONE)}},
crop=px=>{let x0=R.W,y0=R.H,x1=0,y1=0;px.forEach((c,i)=>{if(!c)return;let x=i%R.W,y=i/R.W|0;x0=Math.min(x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)});let out=[];for(let y=y0;y<=
y1;y++)for(let x=x0;x<=x1;x++)out.push(px[y*R.W+x]);return{w:x1-x0+1,h:y1-y0+1,px:out}},once=(id,f,n=1)=>{let a2=OWN.intro(id),b=OWN.outro(id),m=OWN.loop(id),end=a2+m*n;return f<a2?
f:f<end?a2+(f-a2)%m:a2+m+Math.min(b-1,f-end)},frame=(id,f,o={})=>{let from=o.from;return tinted(COLOURS3[o.colour],()=>OWN.draw(id,once(id,f,o.cycles),{...o,from:from?.P,src:from?.
src}))},SLOTS2={head:["beanie","party","santa","straw","prop","top","crown","bunny","toadstool","wreath","witch"],neck:["bow","scarf","bandana","medal","lei"],hand:["stars","hearts"],
full:["bee","ninja","spider","cupid","ladybird","summer","bones","fireworks","hatched","autumn","reindeer"]},TINT_OF=R.little.tints,STATES={resting:"idle-calm",walking:"walk",jumping:"\
jump",done:"hold",happy:"done-cheer",working:["work-laptop","search-glass","work-pencil","think-slots","search-book"]},stateOf=(i,state)=>{let s=STATES[state]||state;return Array.isArray(
s)?s[i%s.length]:s};Object.assign(R,{about:"The Wildcard Pipeline chameleon",body:{w:40,h:32,over:6,lays:23},turn:"flip",faces:-1,draw:frame,total:(id,n=1)=>OWN.intro(id)+OWN.outro(
id)+OWN.loop(id)*n,states:{idle:["idle-calm","idle-sway","idle-front"],quiet:["quiet"],moment:["look","snack","yawn","sneeze","tailchase","gum","dice","art","long-music"],thinking:[
"think-slots","think-colours","think-eyes"],writing:["work-pencil","work-laptop","work-catch"],tool:["build-hammer","build-blocks","search-glass","search-book"],subagents:["long-mu\
sic","search-book"],calling:["wait-wave"],thanks:["done-cheer"],compacting:["tidy-sweep","tidy-eat"],waiting:["wait-sign","wait-hop","wait-wave"],done:["done-party","done-flip","do\
ne-cheer","done-card"],failed:["stuck-dizzy","stuck-dizzy","stuck-faint","stuck-faint","egg-worry","egg-worry","stuck-shrug"],asleep:["sleep-cap","sleep-flat"],waking:["wake-stretc\
h","wake-jump"],tap:["tap-hearts","tap-nuzzle","tap-blep"],tickle:["tickle-giggle","tickle-roll"],hungry:["hungry"],full:["full"],kick:["wake-jump"],growing:["grow"],hello:["hello"],
meet:["wait-wave","tap-hearts","done-cheer"],coin:["coin"],give:["give"],take:["take"],shaken:["shaken"],woozy:["woozy"],drag:["drag-paddle"],air:["jump"],land:["landing"],music:["\
groove"],scared:["egg-worry"],faint:["faint"],revive:["revive"],flat:["flattened"],party:["party"],edge:["edge"],leap:["leap"],hero:["hero"],slip:["slip"],hide:["hide"],catch:["fis\
h-show"],robbed:["fish-robbed"]},hang:{feet:{x:34,y:6},up:"ball",walk:{id:"hang-walk",speed:1.75,rate:2},states:{idle:["hang","hang-front","hang-dangle"],quiet:["hang"],moment:["ha\
ng-read","hang-music","hang-gum","hang-snack","hang-yawn","hang-sneeze","hang-wave"],tap:["hang-tap"],tickle:["hang-tap"],waking:["hang-tap"],asleep:["hang-sleep"],thinking:["hang-\
dangle"],tool:["hang-read"],waiting:["hang-wave"]}},fishes:{first:["fishing","fish-catch"],item:"fish",at:28},chains:{fishing:["fish-catch","fish-boot","fish-huff"],"fish-catch":["\
fish-show"],"fish-show":["fish-robbed"]},moves:{walk:{id:"walk",speed:1.75,rate:2},carry:{id:"carry",speed:1.75,rate:2},sneak:{id:"sneak",speed:.875},flee:{id:"egg-run",speed:1.75,
rate:2.7,hidden:!0},slide:{id:"slide",speed:3,wear:["beanie","santa","scarf"],ice:!0}},foods:[{id:"apple",name:"Apple",eat:"eat"},{id:"cookie",name:"Cookie",eat:"eat-cookie"},{id:"\
berry",name:"Strawberry",eat:"eat-berry"},{id:"chilli",name:"Chilli",eat:"eat",after:"chilli",rarity:"common"}],things:[{id:"mug",name:"Mug of coffee",use:"sip"},{id:"paint",name:"\
Pot of paint",use:"art"},{id:"radio",name:"Radio",use:SCENES2.radio},{id:"dice",name:"Dice",use:SCENES2.dice},{id:"card",name:"Wildcard",use:SCENES2.card},{id:"gift",name:"Present",
use:"done-party",gives:"snack"},{id:"globe",name:"Snow globe",use:SCENES2.globe},{id:"star",name:"Star",use:SCENES2.star},{id:"balloon",name:"Balloon",use:SCENES2.balloon},{id:"shr\
oom",name:"Mushroom",use:SCENES2.shroom},{id:"leaf",name:"Leaf",use:SCENES2.leaf}],coinAt:30,thing:id=>R.item(id,0),costume:"spider",wear:[{id:"plain",name:"Just scales"},{id:"bean\
ie",name:"Woolly hat",rarity:"common",season:"winter",auto:!1},{id:"bow",name:"Bow tie",rarity:"common"},{id:"party",name:"Party hat",rarity:"common"},{id:"santa",name:"Santa hat",
rarity:"uncommon",season:"christmas"},{id:"scarf",name:"Striped scarf",rarity:"common",season:"winter"},{id:"bandana",name:"Bandana",rarity:"uncommon"},{id:"straw",name:"Straw hat",
rarity:"uncommon"},{id:"bee",name:"Bumblebee",rarity:"epic",level:4},{id:"prop",name:"Propeller cap",rarity:"rare"},{id:"medal",name:"Gold medal",rarity:"rare"},{id:"top",name:"Top\
 hat",rarity:"common"},{id:"ninja",name:"Ninja",rarity:"epic",level:6},{id:"crown",name:"Crown",rarity:"rare"},{id:"spider",name:"Spider suit",rarity:"legendary"},{id:"stars",name:"\
Star glasses",rarity:"uncommon",season:"newyear"},{id:"cupid",name:"Cupid",rarity:"epic",season:"valentine"},{id:"ladybird",name:"Ladybird",rarity:"epic",season:"spring"},{id:"bunn\
y",name:"Bunny ears",rarity:"uncommon",season:"easter"},{id:"summer",name:"On holiday",rarity:"epic",season:"summer"},{id:"toadstool",name:"Toadstool",rarity:"rare",season:"autumn"},
{id:"bones",name:"Bare bones",rarity:"legendary",season:"halloween"},{id:"fireworks",name:"Fireworks",rarity:"epic",season:"newyear"},{id:"hearts",name:"Heart glasses",rarity:"unco\
mmon",season:"valentine"},{id:"wreath",name:"Flower wreath",rarity:"uncommon",season:"spring"},{id:"hatched",name:"Freshly hatched",rarity:"epic",season:"easter"},{id:"lei",name:"F\
lower necklace",rarity:"common",season:"summer"},{id:"autumn",name:"Autumn leaves",rarity:"epic",season:"autumn"},{id:"witch",name:"Witch hat",rarity:"rare",season:"halloween"},{id:"\
reindeer",name:"Reindeer",rarity:"legendary",season:"christmas"}],mouth:[15,12],tongue:{open:"egg-lick",at:[15,12],colour:"#ff6f91"},pranks:{tongue:3},swim:{id:"drag-paddle",deep:7},
crowd:{ghost:"scared",shark:"scared",giant:"scared","hat-tentacle":"scared","hat-snake":"scared",disco:"dance",yarn:"laugh",snowballs:"laugh",lick:"laugh",pipe:"laugh",eyes:"scared"},
shake:{flicker:!0,after:["stuck-shrug"]},slots:SLOTS2,slotNames:{hand:"Glasses"},colours:[{id:"green",name:"Green",swatch:GREEN_ONE},{id:"teal",name:"Teal",rarity:"common"},{id:"am\
ber",name:"Amber",rarity:"common"},{id:"pink",name:"Pink",rarity:"uncommon"},{id:"violet",name:"Violet",rarity:"uncommon"},{id:"coral",name:"Coral",rarity:"rare"},{id:"blue",name:"\
Blue",rarity:"rare"}].map(c=>({swatch:COLOURS3[c.id],...c})),dress:(wear,colour)=>{let on=l=>String(wear).split("+").find(x=>l.includes(x))||"";return{hat:on(SLOTS2.head),neck:on(SLOTS2.
neck),suit:on(SLOTS2.full),face:on(SLOTS2.hand),colour}},secrets:[{id:"spider",name:"Swings by",hint:"Someone has been practising on his tail"},{id:"rocket",name:"Late for somethin\
g",hint:"He was in a hurry"},{id:"ufo",name:"Taken for a ride",hint:"They only wanted to say hello"},{id:"little",name:"A family outing",hint:"The last one is always late"},{id:"to\
wer",name:"Built on his back",hint:"It was never going to hold"},{id:"ghost",name:"Boo",hint:"Something creeps up behind him"},{id:"lick",name:"Not a fly",hint:"Keep your pointer c\
lose to him"},{id:"egg",name:"A strange egg",hint:"Who is in there?"},{id:"yarn",name:"Runaway yarn",hint:"It is much bigger than he is"},{id:"snowballs",name:"Snowed under",hint:"\
Give him the Santa hat first",wear:["santa"]},{id:"shark",name:"Shark?",hint:"Look closer"},{id:"magic",name:"Out of the hat",hint:"He does not know how either"},{id:"disco",name:"\
Lights out",hint:"Something shiny comes down"},{id:"plane",name:"Paper plane",hint:"Two of them found your notes"},{id:"bubble",name:"In a soap bubble",hint:"Up he goes",needs:"cei\
ling"},{id:"sleigh",name:"Rollo Claus",hint:"Give him the Santa hat first",wear:["santa"]},{id:"eyes",name:"Eyes in the dark",hint:"Someone is watching you"},{id:"gold",name:"Solid\
 gold",hint:"He is worth more today"},{id:"firefly",name:"That was not a fly",hint:"He should look before he eats",play:"egg-firefly"},{id:"hat-rabbit",name:"That was not a rabbit",
hint:"Never trust the hat (1 of 3)",play:s=>s.play("egg-hat",{who:"rabbit"})},{id:"hat-tentacle",name:"It has arms",hint:"Never trust the hat (2 of 3)",play:s=>s.play("egg-hat",{who:"\
tentacle"})},{id:"hat-snake",name:"On a spring",hint:"Never trust the hat (3 of 3)",play:s=>s.play("egg-hat",{who:"snake"})},{id:"dodge",name:"Takes his time",hint:"Everything gets\
 very slow"},{id:"giant",name:"Something enormous",hint:"The ground shakes"},{id:"pipe",name:"Through the pipe",hint:"It comes out somewhere else"},{id:"chomp",name:"Eats all the d\
ots",hint:"Round and hungry"},{id:"runner",name:"No internet",hint:"What he does when the connection is gone"},{id:"wire",name:"Secret agent",hint:"Nobody touches the floor",needs:"\
ceiling"}].map(s=>({play:SCENES2[s.id],...s})),achievements:[{id:"hats",name:"Well dressed",how:"Try on every hat",when:{each:SLOTS2.head.filter(x=>!["bunny","toadstool","wreath","\
witch"].includes(x)).map(x=>"wear:"+x)}},{id:"hat",name:"Never trust the hat",how:"See all three things that live in it",when:{secretsOf:["hat-rabbit","hat-tentacle","hat-snake"]}},
{id:"coffee-10",name:"Coffee break",how:"Give him 10 coffees",when:{count:"item:mug",of:10}},{id:"fish-1",name:"Something bit",how:"See him catch a fish",when:{count:"anim:fish-cat\
ch",of:1}},{id:"fish-huff-5",name:"Not his day",how:"See him catch nothing 5 times",when:{count:"anim:fish-huff",of:5}},{id:"colours",name:"Every colour",how:"Try on all of his col\
ours",when:{each:["green","teal","amber","pink","violet","coral","blue"].map(c=>"colour:"+c)}}],copies:{"gus:mirror":"steal-mirror","bruno:fine":"steal-fine","cobble:saber":"steal-\
saber","cobble:snap":"steal-snap"},moments:{fishing:SCENES2.fishing},sayings:["Every wildcard is a small surprise.","If in doubt, change colour.","Patience catches the fly."],little:{
names:TINT_OF,w:R.W,h:R.H,feet:{x:34,y:48},gap:46,scale:.5,speed:1.75*12*2.5,fps:12,total:(i,state)=>R.total(stateOf(i,state)),draw:(i,state,f,{dir,...o})=>{let id=stateOf(i,state),
n=R.total(id);return{w:R.W,h:R.H,px:tinted(null,()=>OWN.draw(id,f%n,{shadow:!1,tint:TINT_OF[i%TINT_OF.length],...o})),flip:dir>0}}}}),PIXEL_MASCOTS.rollo.acts=[{id:"up",name:"Hang \
from the top",play:async s=>{let roof=s.over();roof?await s.jump(roof,s.pet.x):await s.play("wait-hop")}},{id:"yarn",name:"Lose the yarn",play:SCENES2.yarn},{id:"gum",name:"Blow a \
bubble",play:"gum"},{id:"paint",name:"Paint something",play:"art"},{id:"fish",name:"Go fishing",play:"fishing"},{id:"party",name:"Party blower",play:async s=>{await s.play(s.pet.pick(
"party"),{cycles:2})}}];{let again=(l,what)=>Object.fromEntries(l.map(f=>[f,what])),eep=(k,at,d,a2,b,c=a2,o={})=>k.chip(at,d,[[0,a2],[.5,b],[1,c]],{duty:.25,env:k.DOWN,...o}),munch=again(
[3,16,29],"munch");PIXEL_MASCOTS.rollo.sounds={hello:"glad",make:{hello:k=>k.mix([eep(k,0,.09,659,880,784),eep(k,.12,.17,784,1175,988)],{echo:[.1,.2]}),tongue:k=>k.mix([k.chip(0,.11,
[[0,240],[1,1760]],{duty:.25}),k.chip(.11,.03,7e3,{w:"metal"}),k.chip(.14,.11,[[0,1760],[1,220]],{duty:.25,env:k.DOWN}),k.chip(.27,.05,[[0,330],[1,660]],{w:k.TRI})],{loud:.75}),colours:k=>k.
mix([72,76,79,84,88,91,96].map((n,i)=>k.chip(i*.067,.11,k.note(n),{duty:[.5,.25,.125],arp:[1,1.26,1.5],env:k.FADE,g:1-i*.07})),{loud:.6,echo:[.13,.35]}),glad:k=>k.mix([eep(k,0,.08,
784,1047),eep(k,.1,.08,988,1319),eep(k,.2,.2,1175,1760,1568,{vib:[12,.6]})],{loud:.85,echo:[.1,.2]}),giggle:k=>k.mix([0,1,2,3,4].map(i=>eep(k,i*.09,.06,1047-i*60,1480-i*70)),{loud:.75}),
coo:k=>k.mix([eep(k,0,.3,523,659,587,{duty:.5,vib:[14,.7],g:.8})],{loud:.6}),eek:k=>k.mix(eep(k,0,.22,880,2093,1568,{duty:.125,arp:[1,1.06]}),{loud:.85}),yawn:k=>k.mix(eep(k,0,.7,440,
830,330,{duty:.5,env:k.SWELL}),{loud:.6}),sneeze:k=>k.mix([eep(k,0,.15,587,784,880,{env:[[0,.2],[1,.8]]}),k.chip(.2,.12,[[0,14e3],[1,4e3]],{w:"noise",env:k.FADE}),eep(k,.2,.1,1568,
880,523),[84,91,96].map((n,i)=>k.chip(.36+i*.05,.06,k.note(n),{duty:.5,g:.4,env:k.FADE}))]),munch:k=>k.mix([0,.08].map((t,i)=>k.chip(t,.045,4600-i*1400,{w:"noise",env:k.FADE})),{loud:.55}),
hammer:k=>k.mix([k.chip(0,.05,2600,{w:"metal",env:k.FADE}),k.chip(0,.09,[[0,330],[1,130]],{w:k.TRI,env:k.FADE})],{loud:.7}),sad:k=>k.mix([eep(k,0,.16,659,622,587,{duty:.5}),eep(k,.19,
.34,523,494,349,{duty:.5,vib:[8,.5]})],{loud:.7}),fire:k=>k.mix([eep(k,0,.12,880,1760),k.chip(.12,.75,[[0,900],[.2,2600],[1,1e3]],{w:"noise",vib:[9,2],env:[[0,1],[.7,.7],[1,0]]})],
{loud:.75}),toot:k=>k.mix(k.chip(0,.5,[[0,392],[.1,466],[.9,466],[1,370]],{duty:.125,arp:[1,.97]}),{loud:.75}),roll:k=>k.mix([0,.05,.11,.18,.27,.38].map((t,i)=>k.chip(t,.03,3e3-i%3*
700,{w:"metal",env:k.FADE})),{loud:.55})},cues:{"tap-blep":{0:"tongue"},"tap-hearts":{1:"coo"},"tap-nuzzle":{3:"coo"},"tickle-giggle":{1:"giggle",22:"giggle"},"tickle-roll":{6:"gig\
gle",24:"giggle"},"think-colours":{2:"colours"},"done-cheer":{6:"glad"},"done-party":{1:"glad"},"done-flip":{6:"whoosh",25:"glad"},"done-card":{8:"fanfare"},party:{10:"toot"},snack:{
20:"tongue",30:"munch"},"hang-snack":{20:"tongue"},yawn:{8:"yawn"},"hang-yawn":{8:"yawn"},sneeze:{7:"sneeze"},"hang-sneeze":{7:"sneeze"},"hang-tap":{1:"coo"},"wait-hop":{1:"hop",13:"\
hop"},"wait-wave":{4:"hello"},"wait-sign":{4:"hello"},hello:{5:"hello"},"build-hammer":again([7,19,31],"hammer"),dice:{6:"roll"},gum:{34:"pop"},"hang-gum":{34:"pop"},eat:munch,"eat\
-cookie":munch,"eat-berry":munch,sip:again([4,20],"gulp"),chilli:{2:"munch",12:"fire"},hungry:{13:"tummy"},full:{4:"coo"},"tidy-eat":{8:"gulp"},"stuck-dizzy":{2:"sad"},"stuck-shrug":{
6:"sad"},"stuck-faint":{1:"eek",14:"thump"},"wake-jump":{0:"eek"},"wake-stretch":{6:"yawn"},fright:{0:"eek"},faint:{0:"eek",13:"thump"},flattened:{0:"thump"},"drag-paddle":{1:"eek"},
landing:{0:"thump"},leap:{3:"hop"},slip:{1:"eek",21:"thump"},"egg-worry":{1:"eek"},"fish-catch":{4:"eek",18:"glad"},"fish-robbed":{4:"sad"},coin:{34:"coin"},grow:{32:"levelup"},hero:{
2:"fanfare"}}}}})(HOME);(function(globalThis2,module){(root=>{let INK3="#17131f",WHITE="#ffffff",PAPER="#fbf5ea",layer=()=>new Array(8320).fill(null),M=[1,0,0,1,0,0],at=(x,y)=>[M[0]*
x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]],inFrame=(dx,dy,a2,cx2,cy2,fn)=>{let o=M,c=Math.cos(a2),s=Math.sin(a2),e2=cx2+dx-c*cx2+s*cy2,f=cy2+dy-s*cx2-c*cy2;M=[o[0]*c+o[2]*s,o[1]*c+o[3]*s,-o[0]*
s+o[2]*c,-o[1]*s+o[3]*c,o[0]*e2+o[2]*f+o[4],o[1]*e2+o[3]*f+o[5]],fn(),M=o},still=fn=>{let o=M;M=[1,0,0,1,0,0],fn(),M=o},raw=(l,x,y,c)=>{x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&
y>=0&&x<104&&y<80&&(l[y*104+x]=c)},put2=(l,x,y,c)=>{let[u,v]=at(x,y);raw(l,u,v,c)},cell=(l,x,y)=>(x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80?l[y*104+x]:null),rect=(l,x,y,w,h,c=1)=>{
if(h===1&&w>3&&Math.abs(M[1])>.3)return line2(l,x,y,x+w-1,y,c);let[u,v]=at(x,y);M[0]<-.7&&(u-=w-1,v-=h-1);for(let j=0;j<h;j++)for(let i=0;i<w;i++)raw(l,Math.round(u)+i,Math.round(v)+
j,c)},art=(l,x,y,rows,pal,flip2)=>{if(M[0]<.85){let w=rows[0].length,h=rows.length,[u2,v2]=at(x+w/2,y+h/2),r2=Math.ceil(Math.hypot(w,h)/2)+1;for(let q=Math.round(v2)-r2;q<=v2+r2;q++)
for(let p=Math.round(u2)-r2;p<=u2+r2;p++){let a2=p-u2,b=q-v2,i=Math.floor(a2*M[0]+b*M[1]+w/2),j=Math.floor(a2*M[2]+b*M[3]+h/2),k=rows[j]?.[flip2?w-1-i:i];pal[k]&&raw(l,p,q,pal[k])}
return}let[u,v]=at(x,y).map(Math.round);rows.forEach((r2,j)=>[...r2].forEach((k,i)=>{pal[k]&&raw(l,u+(flip2?r2.length-1-i:i),v+j,pal[k])}))},fill=(l,p,c)=>{let a2=1e9,b=-1e9;for(let[
,y]of p)a2=Math.min(a2,y),b=Math.max(b,y);for(let y=Math.floor(a2);y<=b;y++){let v=y+.01,cut=[];for(let i=0,j=p.length-1;i<p.length;j=i++){let[m,n]=p[i],[q,r2]=p[j];n>v!=r2>v&&cut.
push((q-m)*(v-n)/(r2-n)+m)}cut.sort((m,n)=>m-n);for(let i=0;i+1<cut.length;i+=2)for(let x=Math.ceil(cut[i]-.01);x<cut[i+1]-.01;x++)raw(l,x,y,c)}},poly=(l,p,c=1)=>fill(l,p.map(([x,y])=>at(
x,y)),c),blob=(l,p,c=1)=>{let o=[],n=p.length;for(let i=0;i<n;i++){let[a2,b,d,e2]=[-1,0,1,2].map(k=>p[(i+k+n)%n]);for(let t=0;t<.95;t+=.1)o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a2[k])*
t+(2*a2[k]-5*b[k]+4*d[k]-e2[k])*t*t+(3*b[k]-a2[k]-3*d[k]+e2[k])*t**3)))}poly(l,o,c)},ell=(l,cx2,cy2,rx,ry,c=1)=>{let[u,v]=at(cx2,cy2);if(Math.abs(M[1])>.3&&Math.abs(rx-ry)>.5){let o=[];
for(let i=0;i<28;i++)o.push([cx2+rx*Math.cos(i*TAU2/28),cy2+ry*Math.sin(i*TAU2/28)]);return poly(l,o,c)}for(let y=Math.ceil(v-ry);y<=v+ry;y++)for(let x=Math.ceil(u-rx);x<=u+rx;x++)
((x-u)/rx)**2+((y-v)/ry)**2<=1&&raw(l,x,y,c)},curve=(l,p,w0,w1,col2=1)=>{let[a2,b,c,d]=p.map(q=>at(...q));for(let i=0;i<=60;i++){let t=i/60,v=1-t,q=k=>v**3*a2[k]+3*v*v*t*b[k]+3*v*t*
t*c[k]+t**3*d[k],r2=(w0+(w1-w0)*t)/2,x=q(0),y=q(1);if(r2<.8){raw(l,x,y,col2);continue}for(let Y=Math.floor(y-r2);Y<=y+r2;Y++)for(let X=Math.floor(x-r2);X<=x+r2;X++)(X+.5-x)**2+(Y+.5-
y)**2<=r2*r2+.2&&raw(l,X,Y,col2)}},line2=(l,x0,y0,x1,y1,c=1,w=1)=>{let a2=at(x0,y0),b=at(x1,y1),n=Math.max(1,Math.ceil(Math.max(Math.abs(a2[0]-b[0]),Math.abs(a2[1]-b[1]))));for(let i=0;i<=
n;i++)for(let j=0;j<w;j++)raw(l,a2[0]+(b[0]-a2[0])*i/n+j,a2[1]+(b[1]-a2[1])*i/n,c)},tidy=(s,a2,b,c,d)=>{for(let k=0;k<2;k++){let o=s.slice();for(let y=b;y<=d;y++)for(let x=a2;x<=c;x++){
let i=y*104+x,m=(x&&o[i-1]?1:0)+(x<103&&o[i+1]?1:0)+(y&&o[i-104]?1:0)+(y<79&&o[i+104]?1:0);o[i]&&m<2?s[i]=null:!o[i]&&m>2&&(s[i]=o[i-1]||o[i+1])}}};function part(d,fn,ramp2,o={}){let s=layer();
fn(s);let a2=104,b=80,c=-1,e2=-1;for(let i=0;i<s.length;i++)if(s[i]){let x=i%104,y=(i-x)/104;x<a2&&(a2=x),x>c&&(c=x),y<b&&(b=y),y>e2&&(e2=y)}if(c<0)return s;a2=Math.max(0,a2-1),b=Math.
max(0,b-1),c=Math.min(103,c+1),e2=Math.min(79,e2+1),o.tidy!==!1&&tidy(s,a2,b,c,e2);let g=(x,y)=>x<0||y<0||x>=104||y>=80?null:s[y*104+x],[dk,base,hi]=ramp2.length>2?ramp2:ramp2.length>
1?[ramp2[0],ramp2[1],ramp2[1]]:[ramp2[0],ramp2[0],ramp2[0]],n=o.n??1,q=Math.ceil(n*.7),h=Math.max(1,n-1);for(let y=b;y<=e2;y++)for(let x=a2;x<=c;x++)g(x,y)?d[y*104+x]=s[y*104+x]!==
1?s[y*104+x]:!g(x,y+n)||!g(x+h,y)||!g(x+q,y+q)?dk:!g(x,y-1)||!g(x-1,y-1)?hi:base:o.ink!==null&&(g(x-1,y)||g(x+1,y)||g(x,y-1)||g(x,y+1))&&(d[y*104+x]=o.ink||INK3);return s}let inked=(d,x,y,rows,pal,flip2)=>part(
d,l=>art(l,x,y,rows,pal,flip2),[WHITE],{tidy:!1}),shadow=(d,cx2,w,k=1)=>{for(let i=0;i<2;i++)for(let x=Math.round(cx2-w);x<=cx2+w;x++){let j=Math.round(56+i+20)*104+x+16;x+16>=0&&x+
16<104&&!d[j]&&Math.abs(x-cx2)<=w-i*3&&(d[j]=k>.6?"#00000070":"#00000048")}},TAU2=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU2*(f*n/48+o)),DEG=Math.PI/180,lerp3=(a2,b,t)=>a2+(b-a2)*t,
clamp2=(v,a2=0,b=1)=>Math.max(a2,Math.min(b,v)),ramp=(f,a2,b)=>clamp2((f-a2)/(b-a2)),ease2=t=>t*t*(3-2*t),arc=t=>4*t*(1-t),snap=t=>1+2.3*(t-1)**3+1.3*(t-1)**2,go=(f,a2,b)=>ease2(ramp(
f,a2,b)),bump=(f,a2,b,c,d)=>go(f,a2,b)*(1-go(f,c,d)),hash=n=>{let s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},keys=(f,...k)=>{if(f<=k[0][0])return k[0][1];for(let i=1;i<
k.length;i++)if(f<=k[i][0])return lerp3(k[i-1][1],k[i][1],go(f,k[i-1][0],k[i][0]));return k[k.length-1][1]},flip=(f,n,w=5)=>{let s=Math.floor(f/n)%2?1:-1;return lerp3(-s,s,go(f%n,0,
w))},hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix3=(a2,b,t)=>{let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(lerp3(v,q[i],clamp2(t))).toString(16).padStart(2,"0")).
join("")},grow=(d,k,x,y,fn)=>{if(k>=1)return fn(d);if(k<.1)return;let t=layer();fn(t);let cx2=Math.round(x)+16,cy2=Math.round(y)+20,s=layer(),side=(l,i)=>!l[i-1]||!l[i+1]||!l[i-104]||
!l[i+104],edge2=0,ink2=0,n=0;for(let i=104;i<8216;i++)t[i]&&side(t,i)&&(edge2++,t[i]===INK3&&ink2++);for(let v=0;v<80;v++)for(let u=0;u<104;u++){let p=Math.round(cx2+(u-cx2)/k),q=Math.
round(cy2+(v-cy2)/k),c=p>=0&&q>=0&&p<104&&q<80&&t[q*104+p];c&&(s[v*104+u]=c,n++)}if(ink2>edge2*.6){if(n<14)return;let o=s.slice();for(let i=104;i<8216;i++)!s[i]&&[i-1,i+1,i-104,i+104].
some(j=>s[j]&&s[j]!==INK3)&&(o[i]=INK3);for(let i=0;i<o.length;i++)s[i]=o[i]}s.forEach((c,i)=>{c&&(d[i]=c)})},pieces2=(d,t,k,free)=>{if(k<=0)return;let seen=new Uint8Array(8320);for(let s=0;s<
t.length;s++)if(t[s]&&!seen[s]){let q=[s];seen[s]=1;let l=104,r2=0,b=0;for(let h=0;h<q.length;h++){let x=q[h]%104,y=q[h]/104|0;l=Math.min(l,x),r2=Math.max(r2,x),b=Math.max(b,y);for(let v=y-
1;v<y+2;v++)for(let u=x-1;u<x+2;u++){let i=v*104+u;u>=0&&v>=0&&u<104&&v<80&&t[i]&&!seen[i]&&(seen[i]=1,q.push(i))}}let mine=new Set(q),m=(l+r2)/2,w=Math.ceil((r2-l)/2*k),top=Math.min(
...q)/104|0;for(let y=b-Math.ceil((b-top)*k);y<=b;y++)for(let x=Math.round(m-w);x<=m+w;x++){let i=Math.round(b+(y-b)/k)*104+Math.round(m+(x-m)/k),j=y*104+x;mine.has(i)&&!(free&&d[j])&&
(d[j]=t[i])}}},ground=(d,fn,y=55)=>{let t=layer();fn(t);for(let i=0;i<104*(y+20+1);i++)t[i]&&(d[i]=t[i])},GOLD2=["#c98a1b","#ffc94d","#ffe9a0"],REDS=["#a81b2c","#d62f3f","#f0616a"],
FUR=["#c9cbe6","#ffffff","#ffffff"],WOOD2=["#5b3a29","#8a5a3b","#b98154"],GREEN=["#2c7a4b","#46b06a","#8fdc95"],BLUE=["#3568b8","#5b9bec","#a9d1ff"],GREY=["#5a5b67","#8a8c9c","#c3c\
6d4"],DUSTY="#a09ab0",star=(d,x,y,n,c=GOLD2[1])=>{for(let i=-n;i<=n;i++)raw(d,x+i,y,c),raw(d,x,y+i,c);raw(d,x,y,WHITE)},twinkle=(d,f,spots,c)=>{for(let[x,y,t]of spots){let k=(f+t)%
48;k<20&&star(d,x,y,k>4&&k<14?2:k>2&&k<18?1:0,c)}},heart=(d,x,y,c,big)=>art(d,x,y,big?[".##.##.","#######","#######",".#####.","..###..","...#..."]:["#.#","###",".#."],{"#":c}),hearts=(d,f,x,y,n=3,a2=4,step2=8)=>{
for(let i=0;i<n;i++){let k=f-a2-i*step2;k<0||k>24||heart(d,x+(i%2?7:-5)*(.4+k/40)+Math.sin(k/4+i)*1.5,y-k*.8,["#ff6b8a","#ff9db0","#ff4d6d"][i%3],k>4&&k<18)}},zz=(d,f,x,y)=>{for(let o of[
0,24]){let k=(f+o)%48;k<40&&art(d,x-k/7+Math.sin(k/6)*1.5,y-k/4,k>18?["####","..#.",".#..","####"]:["###",".#.","###"],{"#":k>32?"#6d6a94":"#cfc8ff"},MIRROR)}},dust=(d,k,x,w=12,y=55)=>{
if(k>=0&&k<8)for(let s of[-1,1]){let z=1.8-k*.2;ell(d,x+s*(w+k*1.4),y-k*.5,z,z,DUSTY),k<6&&ell(d,x+s*(w-4+k),y-1-k*.8,z*.7,z*.7,"#7d788f")}},smoke=(d,f,x,y,a2=-1e9,b=1e9,c=["#5d596\
7","#3a3742"])=>{for(let i=0;i<3;i++){let p=(f+i*8)%24,k=p/24;if(f-p<a2||f-p>b)continue;let z=1+k*1.8;ell(d,x+Math.sin(k*4+i)*2,y-k*14,z,z,k>.6?c[1]:c[0])}},steam3=(d,f,x,y,n=3,w=5)=>{
for(let i=0;i<n;i++){let p=(f+i*48/n)%48,k=p/48;for(let j=0;j<4;j++)k>.05&&k<.9&&raw(d,x+(i-(n-1)/2)*w+Math.sin((y-k*16-j)*.7+i)*1.4,y-k*16-j,k>.65?"#8f8bab88":"#dcd8f0")}},confetti=(d,f,x,y,k0)=>{
let k=f-k0;if(!(k<0||k>20)){for(let i=0;i<14;i++){let a2=i*TAU2/14+.2,z=Math.sqrt(k)*4.2;raw(d,x+Math.cos(a2)*z,y+Math.sin(a2)*z*.85+k*k*.03,["#ff6b7d","#ffd166","#4fd18b","#6cc4ec",
"#b496f5"][i%5]),k<15&&raw(d,x+Math.cos(a2+.2)*z*.6,y+Math.sin(a2+.2)*z*.5+k*k*.02,["#ffd166","#b496f5","#ff6b7d"][i%3])}k<2&&star(d,x,y,2)}},bubble=(d,x,y,w,h,draw3,k=1,tail=1)=>grow(
d,k,tail>0?x+w-3:x+3,y+h+2,d2=>still(()=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(t,x,y+1,w,h-2,PAPER),rect(t,tail>0?x+w-6:x+3,y+h,3,1,PAPER),put2(t,tail>0?x+w-4:x+3,y+h+1,PAPER)},
[PAPER],{tidy:!1}),k>=1&&draw3?.(x,y,d2)})),LETTERS={H:["#.#","#.#","###","#.#","#.#"],O:["###","#.#","#.#","#.#","###"],N:["#..#","##.#","#.##","#..#","#..#"],K:["#.#","#.#","##.",
"#.#","#.#"],"!":["#","#","#",".","#"],"?":["##.","..#",".#.","...",".#."],Z:["###","..#",".#.","#..","###"],F:["###","#..","##.","#..","#.."],I:["#","#","#","#","#"],E:["###","#..",
"##.","#..","###"],".":[".",".",".",".","#"],Y:["#.#","#.#",".#.",".#.",".#."],B:["##.","#.#","##.","#.#","##."],A:[".#.","#.#","###","#.#","#.#"],G:[".##","#..","#.#","#.#",".##"],
" ":[".."]},MIRROR=!1,word=(d,x,y,t,c=INK3)=>{for(let k of MIRROR?[...t].reverse():t)still(()=>art(d,x,y,LETTERS[k],{"#":c},MIRROR)),x+=LETTERS[k][0].length+1},drop=(d,x,y,c="#7cc7\
ff")=>{raw(d,x,y-1,c),raw(d,x,y,c),raw(d,x-1,y,c)},stars3=(d,f,x,y,r2=8)=>{for(let i=0;i<3;i++){let a2=TAU2*(f/24+i/3);Math.sin(a2)>-.95&&star(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*2.4,
1)}},COIN2=["..kkkkk..",".khhhyyk.","khyyyyydk","khydydydk","khyyyyydk","kyydddydk","kyyyyyydk",".kyyyddk.","..kkkkk.."],COINS={k:"#6d3f17",h:"#fff1a8",y:"#ffd34d",d:"#d99526"},ITEMS={
coin:(d,x,y)=>still(()=>art(d,Math.round(x)-4,Math.round(y)-8,COIN2,COINS)),bread:(d,x,y)=>part(d,l=>{rect(l,x-4,y-4,9,5),rect(l,x-3,y-6,7,2)},["#b9783a","#e6b06a","#f8d9a2"]),crumb:(d,x,y)=>part(
d,l=>{rect(l,x-1,y-2,3,2),rect(l,x,y-1,3,2)},["#b9783a","#e6b06a","#f8d9a2"],{tidy:!1}),grass:(d,x,y)=>part(d,l=>{for(let[i,h]of[[-3,5],[-1,8],[1,7],[3,4]])line2(l,x+i*.4,y,x+i,y-h,
1,2)},GREEN,{tidy:!1}),corn:(d,x,y)=>{part(d,l=>ell(l,x,y-5,2.6,5),GOLD2);for(let i=0;i<4;i++)put2(d,x-1+i%2*2,y-8+i*2,GOLD2[0]);part(d,l=>blob(l,[[x-4,y-5],[x-1,y-2],[x+1,y-2],[x+
4,y-5],[x+2,y+1],[x-2,y+1]]),GREEN)},melon:(d,x,y,k=3)=>{part(d,l=>poly(l,[[x-7,y-7],[x+8,y-7],[x+5,y-2],[x+2,y+.9],[x-2,y+.9],[x-5,y-2]]),["#2c7a4b","#46b06a","#46b06a"]),poly(d,[
[x-5,y-7],[x+6,y-7],[x+3,y-2],[x+1,y-.9],[x-1,y-.9],[x-3,y-2]],"#ff5f6d");for(let[i,j]of[[-2,-5],[1,-4],[3,-6],[0,-2]])put2(d,x+i,y+j,INK3)},yuzu:(d,x,y)=>{part(d,l=>ell(l,x,y-3,3.4,
3.2),["#d9821e","#ffb02e","#ffd98a"]),rect(d,x,y-7,2,1,"#46b06a")},mug:(d,x,y)=>{part(d,l=>{rect(l,x+3,y-5,3,1),rect(l,x+5,y-5,1,4),rect(l,x+3,y-2,3,1)},BLUE,{tidy:!1}),part(d,l=>rect(
l,x-3,y-7,7,8),BLUE,{tidy:!1}),rect(d,x-2,y-7,5,1,"#7a4a2a")},fish:(d,x,y)=>{part(d,l=>{ell(l,x,y-2,4,2.2),poly(l,[[x+3,y-2],[x+7,y-5],[x+7,y+1]])},BLUE,{tidy:!1}),put2(d,x-2,y-2,INK3)},
gift:(d,x,y)=>{part(d,l=>rect(l,x-5,y-8,11,9),REDS,{tidy:!1}),rect(d,x-5,y-9,11,2,REDS[2]),rect(d,x,y-9,2,10,GOLD2[1]),part(d,l=>{rect(l,x-3,y-12,3,2),rect(l,x+2,y-12,3,2)},GOLD2,{
tidy:!1})},egg:(d,x,y,gold)=>part(d,l=>ell(l,x,y-3.4,3.4,4.2),gold?GOLD2:["#c9b79a","#f4e7d0","#ffffff"]),ball:(d,x,y,a2=0)=>part(d,l=>{let[u,v]=at(x,y-4);for(let j=-5;j<=5;j++)for(let i=-5;i<=
5;i++)i*i+j*j<=20&&raw(l,u+i,v+j,i*i+j*j<2?GOLD2[1]:["#d62f3f","#ffffff"][Math.floor(((Math.atan2(j,i)-a2)/TAU2%1+2)*6)%2])},REDS,{tidy:!1}),note:(d,x,y)=>{part(d,l=>rect(l,x-4,y-9,
9,10),["#d9cfae",PAPER,WHITE],{tidy:!1});for(let i=0;i<3;i++)rect(d,x-2,y-7+i*2,i===2?3:5,1,"#8f8bb8")},sock:(d,x,y)=>{part(d,l=>{rect(l,x-1,y-9,4,7),rect(l,x-4,y-3,7,4)},BLUE,{tidy:!1}),
rect(d,x-1,y-9,4,2,WHITE),rect(d,x-1,y-6,4,1,WHITE)},key:(d,x,y)=>part(d,l=>{ell(l,x,y-7,2.6,2.6),rect(l,x,y-5,2,6),rect(l,x+2,y-1,2,1),rect(l,x+2,y-3,1,1)},GOLD2,{tidy:!1}),shoe:(d,x,y)=>{
part(d,l=>{rect(l,x,y-7,5,6),rect(l,x-5,y-3,10,3)},["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),rect(d,x-5,y,10,1,WHITE)}},laptop=(d,x,y,k,f,glow)=>{part(d,l=>rect(l,x,y-1,16,2),GREY,
{tidy:!1});let a2=lerp3(0,104,k)*DEG,c=Math.cos(a2),s=-Math.sin(a2),n=12;if(part(d,l=>{for(let i=0;i<=n;i++)rect(l,x+1+c*i,y-2+s*i,2,1)},["#3c3e4c","#5a5b67","#8a8c9c"],{tidy:!1}),
glow&&k>.9)for(let i=2;i<11;i++)put2(d,x+3+c*i,y-2+s*i,(f+i)%12<6?"#8fd6ff":"#5b9bec")},book=(d,x,y,k,f)=>{if(k<1){let a2=Math.PI*ease2(k),u=Math.cos(a2)*12,v=Math.sin(a2)*8,C=["#5\
a3fa8","#8b62e0","#b496f5"];part(d,l=>rect(l,x-1,y-7+3,13,5),C,{tidy:!1}),rect(d,x+1,y-7+2,10,5,PAPER);for(let i=0;i<2;i++)rect(d,x+3,y-7+3+i*2,6,1,"#a9a3c9");Math.abs(u)<1.5?part(
d,l=>line2(l,x,y-1,x,y-7-v+3,1,2),C,{tidy:!1}):(part(d,l=>poly(l,[[x,y-7+3],[x+u,y-7+3-v],[x+u,y+.9-v],[x,y+.9]]),C,{tidy:!1}),u<0?poly(d,[[x-1,y-7+2],[x+u+2,y-7+2-v],[x+u+2,y-.1-v],
[x-1,y-.1]],PAPER):k<.3&&rect(d,x+4,y-7+5-v,5,1,GOLD2[1]));return}part(d,l=>{poly(l,[[x-11-1,y-7+3],[x+11+2,y-7+3],[x+11+1,y+.9],[x-11,y+.9]])},["#5a3fa8","#8b62e0","#8b62e0"],{tidy:!1});
for(let s of[-1,1]){let a2=x+(s<0?-10:1);rect(d,a2,y-7+2-(k>.8?1:0),10,5,PAPER);for(let i=0;i<2;i++)rect(d,a2+2,y-7+3+i*2,6,1,"#a9a3c9")}line2(d,x,y-7+2,x,y,"#5a3fa8");let p=f%24/9;
if(k>.95&&p<1){let a2=Math.PI*p,u=Math.cos(a2)*9,v=Math.sin(a2)*6;poly(d,[[x,y-7+1],[x+u,y-7+1-v],[x+u,y-1-v],[x,y-1]],WHITE),line2(d,x+u,y-7+1-v,x+u,y-2-v,INK3)}},flame=(d,f,x,y,h=9,w=4)=>{
let s=(n,o)=>Math.sin(TAU2*(f*n/24+o));part(d,l=>blob(l,[[x-w,y-2],[x-w*.8,y-h*.5],[x-1+s(3,.2),y-h-s(2,0)],[x+w*.7,y-h*.55],[x+w,y-2],[x,y+.9]]),["#dc3a1a","#ff7a1f","#ffb545"],{ink:null}),
blob(d,[[x-w*.5,y-1],[x+s(2,.4)*.6,y-h*.6-s(3,.1)],[x+w*.5,y-1],[x,y+.9]],"#ffe08a")},bitten=(d,item,x,y,left)=>{if(left<=0)return;if(left>=1)return ITEMS[item](d,x,y);let t=layer();
ITEMS[item](t,x,y);let a2=104,b=0;for(let i=0;i<t.length;i++)t[i]&&(a2=Math.min(a2,i%104),b=Math.max(b,i%104));let lim=v=>Math.round(lerp3(a2,b+1,left))-[0,1,2,1,0][v%5];for(let i=0;i<
t.length;i++){let u=i%104,v=i/104|0,l=lim(v);t[i]&&u<=l&&(d[i]=u===l?INK3:t[i])}},ID="bruno",NAME="Bruno",SHADE=38,WIDE2=22,PULL=36,SLOTS2={head:["yuzu","winter","santa","straw","t\
owel","flowers","party","tophat","cowboy","crown","rose","nest","basket","horns"],neck:["bow","scarf","lei","bandana","bell","goldbow","ring","leaves"],full:["iron","frog","mummy",
"pig","gift","butterfly","bunny","melon","hedgehog","sheep","deer"]},OUTFITS=["plain",...SLOTS2.neck,...SLOTS2.head,...SLOTS2.full],wears=o=>(o?.outfit||"plain").split("+"),hatOf=o=>wears(
o).find(k=>SLOTS2.head.includes(k)),COLOURS3={brown:[["#96593a","#bf8049","#e3b173"],["#6b3d33","#885038"],["#54302f","#6d4038","#865444"],["#e09a2b","#ffd04f","#fff0a0"]],sand:[["\
#b08a5a","#dcb985","#f6dfb4"],["#8a6844","#b08a5a"],["#6b4c3a","#8a6650","#a88068"],["#3f87c4","#6cbcf0","#c3e6ff"]],cocoa:[["#4b2e2a","#6e463b","#976655"],["#38211f","#4b2e2a"],["\
#2b1a1c","#3d2627","#573838"],["#c4c9dc","#ffffff","#ffffff"]],slate:[["#565c74","#7d859e","#adb5c9"],["#40455a","#565c74"],["#33374a","#474c62","#62687f"],["#b8344a","#f0616a","#f\
fb0ac"]],mint:[["#5f9c86","#93cbb1","#cdeedd"],["#467a69","#5f9c86"],["#37604f","#4d7f6b","#6fa38d"],["#d27a2b","#ff9f4a","#ffd0a0"]],snow:[["#b9c0d6","#eef1f9","#ffffff"],["#939bb\
8","#b9c0d6"],["#6f7794","#98a0bc","#c0c7dc"],["#8c5bd0","#b98af0","#e2ccff"]],rose:[["#b8687c","#e594a2","#ffc6cb"],["#8f4c62","#b8687c"],["#74394f","#934f65","#b0697c"],["#4a9a62",
"#7fd08c","#cdf5c9"]]},SUIT=[[["#8e1f2d","#cf3344","#f07a78"],["#6e1a2a","#8e1f2d"],["#b57614","#f2b436","#ffe08a"],["#a81b2c","#e04a50","#ff9a8c"]]][0],FROG=[["#3f8a4c","#66bd62",
"#b0e694"],["#2f6a3d","#3f8a4c"]],HATTER=["#211f33","#3a3856","#66638c"],LINEN=[["#a8966c","#ece3ca","#fffdf4"],["#7f7355","#b8aa86"]],SHEET=["#aab4d2","#f4f6fd","#ffffff"],GLITTER=[
"#b57614","#ffc531","#fff1b8"],RUBBER=["#e08a1c","#ffc93c","#fff0a0"],PINK=["#ff9db8","#ffd3df"],LEAFY=[["#a8341f","#dc5a2e","#ff9b62"],["#b86a14","#f0a02c","#ffd67a"],["#7d2a2a","\
#b43a34","#e8776a"]],heartAt=(d,x,y,c)=>{for(let[i,j,w]of[[0,0,1],[2,0,1],[0,1,3],[1,2,1]])rect(d,x+i,y+j,w,1,c)},inside=(d,shape,fn,col2)=>{let t=layer();fn(t),shape.forEach((c,i)=>{
c&&t[i]&&d[i]&&d[i]!==INK3&&(d[i]=t[i]===1?col2:t[i])})},flutter=(d,o,far)=>{let k=.84+.16*Math.sin((o.f||0)*TAU2/24),w=(x,y)=>[43+(x-43)*k-(far?7:0),33+(y-33)*(1.05-.1*k)+(far?1:0)],
V=l=>l.map(p=>w(...p)),C=far?["#8a3a12","#c2621c","#e08a34"]:["#c2561a","#ff9a2e","#ffd06a"],K2="#3a2436";if(part(d,l=>blob(l,V([[42,35],[40,25],[42,13],[50,5],[61,2],[67,6],[66,17],
[60,26],[52,33]])),C,{n:1}),part(d,l=>blob(l,V([[45,35],[57,27],[66,27],[69.6,33],[67,41],[58,44],[49,41]])),C,{n:1}),!far){for(let[a2,b,c,e2]of[[45,31,46,12],[46,31,54,7],[47,31,63,
12],[49,35,66,30],[49,36,64,40]])line2(d,...w(a2,b),...w(c,e2),K2);for(let[x,y]of[[48,8.6],[54.6,5.4],[61,4.4],[64.6,8],[64,14],[61,21],[66.6,30.4],[67,35.4],[63,40.4]]){let[u,v]=w(
x,y);ell(d,u,v,1.6,1.6,K2),put2(d,u,v,WHITE)}}},SUITS={pig:{c:[["#c96a86","#f7a3b8","#ffd3dd"],["#a8506e","#c96a86"],["#b85575","#e27d9b","#f7a3b8"],["#30364a","#565e7a","#8d97b5"]],
mini:"tophat",ears:"pig",snout(d,X,front){let c=front?26.5:12.4,y=front?33.6:32.4,w=front?5.4:4;part(d,l=>ell(l,X(c),y,w,4),["#c96a86","#ffb9c9","#ffe3ea"],{n:1});for(let k of front?
[-2.4,1.4]:[-1.8,1.2])rect(d,X(c+k),y-1,front?2:1,3,"#8f3f5c")},back(d,P){let t=-P.vx*.6;for(let[a2,b,c,e2]of[[58,36,62,35],[62,35,63.6,32],[63.6,32,61,30.4],[61,30.4,60,33],[60,33,
64.6,34.4]])line2(d,a2,b,c+t,e2,"#17131f",3);for(let[a2,b,c,e2]of[[58,36,62,35],[62,35,63.6,32],[63.6,32,61,30.4],[61,30.4,60,33],[60,33,64.6,34.4]])line2(d,a2+1,b,c+1+t,e2,"#f7a3b\
8")},over(d,P){let x=30+P.hx*.3,y=Math.min(49,47.4+Math.max(0,P.hy)*.5);part(d,l=>blob(l,[[37,41],[41,41],[39,45.6],[33,48.6],[29,48.4],[32,45.6]]),REDS,{n:1}),part(d,l=>ell(l,x-P.
vx*.4,y+.4,3.6,3.6),GOLD2,{n:1});for(let[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])rect(d,x-P.vx*.4+i-.4,y+.4+j-.4,1,1,"#2f8a45")},top(d,X,front,P){let e2=Math.round(P.ear);for(let[a2,b]of front?
[[19,14.6],[34,38.4]]:[[25,22.4],[34,37.6]])part(d,l=>blob(l,[[X(a2-3),23],[X(a2-2+(b-a2)*.4),17.6+e2],[X(b),15+3*(1-FLAT)+e2],[X(a2+3+(b-a2)*.3),18.6+e2],[X(a2+3.4),23.6]]),["#c96\
a86","#f7a3b8","#ffd3dd"],{n:1});if(front)return;let x=X(39.4),y=19;line2(d,x,y+5,x-1,y+2,"#2f8a45"),part(d,l=>{for(let[i,j]of[[-2,-1.6],[2,-1.6],[-2,2],[2,2]])ell(l,x+i,y+j,2.1,1.9)},
["#2f8a45","#56c06a","#b0f0a8"],{tidy:!1}),put2(d,x,y,"#2f8a45")}},gift:{c:[["#c3cbe4","#fbfaff","#ffffff"],["#98a2c4","#c3cbe4"],null,null],face:1,on(d,P,q,torso,legs){inside(d,torso,
l=>inBody(P,()=>{for(let[x,y]of[[33,30],[33,45],[38,35],[51,30],[54,36],[51,42],[54,47],[39,48],[31,38]])heartAt(l,x,y+q*.5,REDS[1])}),1),inBody(P,()=>{let low=v=>P.rot||P.dy?v:Math.
min(v,52.6-P.by);part(d,l=>blob(l,[[42.6,25+q],[48.6,25+q],[49.6,34],[48.6,44],[46.6,low(52.4)],[40.6,low(52.4)],[42.6,44],[43.6,34]]),REDS,{n:1});for(let k of[-1,1])part(d,l=>blob(
l,[[46,25.6+q],[46+k*4,28+q],[46+k*8,32.6+q],[46+k*9.6,29+q],[46+k*6,25+q]]),REDS,{tidy:!1}),part(d,l=>blob(l,[[46,25+q],[46+k*5,17+q],[46+k*10,17.4+q],[46+k*10.6,22+q],[46+k*7,26+
q]]),REDS,{n:2}),line2(d,46+k*3,23.6+q,46+k*7,20.6+q,REDS[0]);part(d,l=>ell(l,46,24.6+q,2.8,2.8),REDS,{tidy:!1})})},tag(d,X){part(d,l=>poly(l,[[X(31),21],[X(37),22],[X(37),27],[X(31),
26]]),["#d9b25a","#ffe08a","#fff4c4"],{tidy:!1}),heartAt(d,Math.min(X(33),X(35)),23,REDS[1])}},butterfly:{bird:1,wings:1,back(d,P,o){flutter(d,o,1)},on(d,P,q,torso,o){inBody(P,()=>flutter(
d,o,0))},top(d,X,front){for(let[a2,b,c]of front?[[21,13,1],[32,40,1]]:[[19,11,1],[24,17,0]]){let p=[[X(a2),23],[X((a2*2+b)/3),16],[X(b),13]];for(let i=1;i<3;i++)line2(d,...p[i-1],...p[i],
INK3);part(d,l=>ell(l,X(b),12.4,1.7,1.7),["#c2561a","#ff9a2e","#ffd06a"],{tidy:!1})}}},bunny:{c:[["#b9bfd8","#f7f5fb","#ffffff"],["#949bb8","#b9bfd8"],null,null],hood:1,mini:"egg",
back(d,P){part(d,l=>{for(let[x,y,r2]of[[60,36,4],[62.4,38.6,3.6],[59.6,40.4,3.6]])ell(l,x-P.vx*.4,y,r2,r2)},FUR,{n:1})},on(d,P,q,torso){inside(d,torso,l=>inBody(P,()=>ell(l,40,49,9,
4.6,1)),PINK[1])},top(d,X,front,P){let b=clamp2(P.vx,-3,3)*.7,u=FLAT,e2=Math.round(P.ear),ears=front?[[20.4,17,-1],[33.6,36,1]]:[[24,22,0],[33,38,1]];for(let[x,tx,k]of ears){let T=22-
20*u,p=l=>l.map(([i,j])=>[X(x+(tx-x)*j+i+b*j*j),22-(22-T)*j+(j>.5?e2:0)]);part(d,l=>blob(l,p([[-2.6,0],[-3.6,.5],[-2.4,.92],[0,1.06],[2.4,.92],[3.6,.5],[2.6,0]])),FUR,{n:1}),blob(d,
p([[-.8,.2],[-1.4,.5],[-.7,.84],[.8,.84],[1.4,.5],[.8,.2]]),PINK[0])}}},melon:{c:[["#2f7a3c","#6cc458","#b8ec8a"],["#235c2f","#2f7a3c"],null,["#2f8a45","#f0505e","#ff9a94"]],face:1,
mini:"pip",on(d,P,q,torso){inside(d,torso,l=>inBody(P,()=>{for(let x of[30,37,52,58])for(let y=24;y<54;y++)rect(l,x+1.6*Math.sin(y*.9)-(y-38)**2*.012*Math.sign(44-x)*-1,y,2+(y%5<2),
1,1)}),"#2f7a3c"),inBody(P,()=>{let low=v=>P.rot||P.dy?v:Math.min(v,51.6-P.by);part(d,l=>blob(l,[[38,31+q],[47,29.6+q],[55,33+q],[54,low(41)],[47,low(49)],[40,low(42)]]),["#d8efb8",
"#f6ffe0","#ffffff"],{tidy:!1,ink:"#2f7a3c"}),blob(d,[[40,33+q],[47,31.8+q],[53,34.4+q],[52,low(40)],[47,low(46.6)],[41.6,low(41)]],"#f0505e");for(let[x,y]of[[43,35],[47,34],[50,37],
[45,39],[48,42]])rect(d,x,low(y+q*.5),1,2,INK3)})},cap:1,top(d,X,front){let c=front?26.5:27;part(d,l=>blob(l,[[c-11,25],[c-9,20.6],[c-1,18],[c+7,19.4],[c+10.6,24],[c+4,23.4],[c-4,24]].
map(([x,y])=>[X(x),y])),["#2f7a3c","#6cc458","#b8ec8a"],{n:1});for(let x of[-6,0,6])line2(d,X(c+x),20,X(c+x*1.2),23,"#2f7a3c",2);for(let[a2,b,u,v]of[[0,18,1,14],[1,14,4,12.6]])line2(
d,X(c+a2),b,X(c+u),v,INK3,3);for(let[a2,b,u,v]of[[0,18,1,14],[1,14,4,12.6]])line2(d,X(c+a2)+1,b,X(c+u)+1,v,"#8fbf4a")}},sheep:{legs:1,c:[["#c4bccb","#fbf5ec","#ffffff"],null,null,null],
face:1,on(d,P,q){inBody(P,()=>{let low=v=>P.rot||P.dy?v:Math.min(v,50.4-P.by);part(d,l=>{for(let[x,y,r2]of[[34,31,5],[39,27,5],[45.6,25.4,5],[52,27,5],[57.4,31,4.8],[60,37,4.8],[59,
43.4,4.6],[54,47,4.6],[48,48.4,4.4],[41.6,48.6,4.4],[35.4,47.4,4.6],[32,40,6]])ell(l,x,low(y+(y<40?q:0)),r2,r2);ell(l,46,low(38+q*.5),13,11)},["#c4bccb","#fbf5ec","#ffffff"],{tidy:!1,
n:1});for(let[x,y]of[[39,32],[46,30],[53,33],[42.6,38],[50,37.4],[56,40],[38.6,43.6],[46,44],[52.6,44.6]]){let v=low(y+q*.5-1);for(let[i,j]of[[-2,0],[-1,1],[0,1],[1,0],[1,-1],[0,-2]])
put2(d,x+i,v+j,"#d3cad8")}})},top(d,X,front){let c=front?26.5:28,u=FLAT;part(d,l=>{for(let[x,y,r2]of[[-8,23,3.4],[-4,20.6,3.8],[1,19.6,4],[6,20.8,3.8],[front?9:9.6,24,3.4]])ell(l,X(
c+x),24-(24-y)*u,r2,r2)},["#c4bccb","#fbf5ec","#ffffff"],{tidy:!1,n:1});for(let x of[-4,2,7])for(let[i,j]of[[-1,0],[0,1],[1,0]])put2(d,X(c+x)+i,21+j,"#d3cad8")}},deer:{c:[["#6e4128",
"#9c623a","#cf9560"],["#4f2f22","#6e4128"],["#4a2d28","#67403a","#865a50"],null],mini:"santa",back(d,P){part(d,l=>blob(l,[[57,33],[62,29-P.vx*.3],[64,31],[61,36]]),FUR,{tidy:!1})},
on(d,P,q,torso){inside(d,torso,l=>inBody(P,()=>{for(let[x,y]of[[44,29],[49,28],[54,31],[47,33],[52,35],[57,37]])rect(l,x,y+q,2,2,1)}),"#f3dfc4"),inBody(P,()=>{let low=v=>P.rot||P.dy?
v:Math.min(v,52.6-P.by);part(d,l=>blob(l,[[38.4,26+q],[41.8,26+q],[43.4,34],[42.6,43],[40,low(51.4)],[36.6,low(51.4)],[39.4,43],[40,34]]),REDS,{n:1});for(let y of[30,36.4,43])part(
d,l=>ell(l,41.4,y+(y<38?q:0),1.9,1.9),GOLD2,{tidy:!1})})},snout(d,X,front){let[x,y]=front?[26.5,32]:[11,30.4];front&&rect(d,22,33,1,1,INK3),part(d,l=>ell(l,X(x),y,3.1,3),["#b3182c",
"#ff3b46","#ffb0a8"],{tidy:!1}),put2(d,X(x)-1,y-1,WHITE),front||rect(d,X(16),31,1,2,INK3)},top(d,X,front){let u=FLAT;for(let[a2,k]of front?[[21,-1],[32,1]]:[[23.4,-1],[33,1]])part(
d,l=>{let Z=(i,j)=>[X(a2+k*i),22-j*u];for(let[p,r2]of[[[0,0],[2,6]],[[2,6],[2.4,12]],[[2.4,12],[5.4,16]],[[2,6],[6.6,8.4]],[[6.6,8.4],[8,12]],[[2.4,11],[-.6,14.6]]])line2(l,...Z(...p),
...Z(...r2),1,2)},["#8a5f3a","#cf9f66","#f3d6a4"],{tidy:!1})}},hedgehog:{mini:"acorn",spikes:1,on(d,P,q){inBody(P,()=>{let low=v=>P.rot||P.dy?v:Math.min(v,52-P.by),S=["#3f2c2d","#6\
b4d44","#8d6a59"],e2=(a2,r2)=>[46+Math.cos(a2)*(15+r2),low(40+q+Math.sin(a2)*(13.6+r2*.9))];part(d,l=>{let p=[[33,46]];for(let i=0;i<=13;i++){let a2=lerp3(-175,40,i/13)*DEG;p.push(
e2(a2,0)),i<13&&p.push(e2(a2+17*DEG,5.4))}p.push([50,49],[40,48]),poly(l,p)},S,{tidy:!1,n:1});for(let j=0;j<4;j++)for(let i=0;i<7-j;i++){let a2=lerp3(-165,32,(i+j%2*.5)/(6.4-j))*DEG,
r2=11.4-j*3.1,c=Math.cos(a2),z=Math.sin(a2),x=46+c*r2,y=low(40+q+z*r2*.9);line2(d,x-1.4,y+1,x+1.2+c*1.6,y-1+z*1.6,"#c9a27f"),put2(d,x-1.4,y+2,S[0]),put2(d,x-.4,y+1.4,S[0])}for(let[
i,[x,y]]of[[37,26.6],[55,31],[47,39]].entries())part(d,l=>poly(l,[[x-1,y-4],[x+3,y-3],[x+4,y+1],[x,y+4],[x-4,y+1],[x-3,y-2]].map(([a2,b])=>[a2,b+q])),LEAFY[i],{tidy:!1}),line2(d,x,
y-1+q,x,y+3+q,LEAFY[i][0]);part(d,l=>ell(l,46,20.6+q,4.2,4),REDS,{n:1}),line2(d,46,17+q,47,14.6+q,"#5b3a29"),part(d,l=>blob(l,[[47,16+q],[50,13.6+q],[51.4,15.6+q],[48.6,17+q]]),GREEN,
{tidy:!1})})},top(d,X,front){let c=front?26.5:29,w=front?10.4:10;part(d,l=>{let p=[];for(let i=0;i<=7;i++){let a2=lerp3(-172,front?-8:24,i/7)*DEG,b=a2+(front?12:17)*DEG;p.push([X(c+
Math.cos(a2)*w),26+Math.sin(a2)*6.6*(a2<0?FLAT:1)]),i<7&&p.push([X(c+Math.cos(b)*(w+3.4)),26+Math.sin(b)*11*(b<0?FLAT:1)])}front||p.push([X(35),27]),p.push([X(c+4),23.6],[X(c-5),23.8]),
poly(l,p)},["#3f2c2d","#6b4d44","#8d6a59"],{tidy:!1,n:1});for(let x of[-6,-2,2,6])line2(d,X(c+x),22,X(c+x+1.4),22-2.4*FLAT,"#c9a27f")}}},suitOf=o=>SUITS[wears(o).find(k=>SUITS[k])],
REST2={dx:0,dy:0,rot:0,zoom:1,by:0,lean:0,sq:0,hx:0,hy:0,ha:0,face:1,open:0,chew:0,ear:0,lx:0,ly:0,f1x:0,f1y:0,f2x:0,f2y:0,f3x:0,f3y:0,f4x:0,f4y:0,back:0,free:0,bx:27,by2:20,up:0,bf:1,
ba:0,flap:0,bo:0},HIP=[50,47],hips=(P,x,y)=>{let c=Math.cos(P.lean*DEG),s=Math.sin(P.lean*DEG),u=x-HIP[0],v=y-HIP[1];return[HIP[0]+u*c-v*s,HIP[1]+u*s+v*c+P.by]},inAll=(P,fn)=>inFrame(
P.dx,P.dy,P.rot,38,43,fn),inBody=(P,fn)=>inFrame(0,P.by,P.lean*DEG,...HIP,fn),inHead=(P,fn)=>{let[x,y]=hips(P,32,32);inFrame(P.hx+x-32,P.hy+y-32,P.ha*DEG,30,34,fn)},spot=(P,x,y)=>{
let r2;return still(()=>inAll(P,()=>inHead(P,()=>{r2=at(x,y)}))),r2},tip=P=>spot(P,Math.abs(P.face)<.45?26:28-18*Math.sign(P.face),38),SUITLOW=["gift","pig","melon","hedgehog","she\
ep"],hatted=o=>!!hatOf(o)&&hatOf(o)!=="nest"||wears(o).includes("frog")||!!suitOf(o)&&!suitOf(o).bird&&!SUITLOW.includes(wears(o).find(k=>SUITS[k])),perch=(P,o)=>{let h=spot(P,27,hatOf(
o)==="nest"?18.4:20),k=hatted(o)?1:P.back,b;return still(()=>inAll(P,()=>inBody(P,()=>{b=at(50,27+P.sq)}))),[lerp3(h[0],b[0],k),lerp3(h[1],b[1],k)]},birdAt=(P,o)=>{let[x,y]=perch(P,
o);return[lerp3(x,P.bx,P.free),lerp3(y,P.by2,P.free)-P.up-(hatted(o)&&P.free>0&&P.free<1&&P.bx<34?24*Math.sin(Math.PI*P.free):0)]},MINI={pig:[[".kkkk.",".kkkk.",".kkkk.","kkkkkk"],
{k:HATTER[1]}],bunny:[[".p.p.p.","wwwwwww","pwpwpwp","w.w.w.w"],{w:"#8fdcd6",p:"#ffe08a"}],melon:[["...g..","..gg.."],{g:"#2f8a45"}],hedgehog:[["...k..",".bbbb.","bdbdbb","dbdbdb"],
{k:"#5b3a29",b:"#94643a",d:"#5b3a29"}],gift:[["rr.rr","rrRrr","r.R.r"],{r:"#ffd34d",R:"#c98a1b"}],butterfly:[["o...o",".k.k.",".k.k."],{o:"#ff9a2e",k:INK3}],horns:[["r....r","rr..r\
r"],{r:REDS[1]}],rose:[[".rr..","rdrr.","rrdrg",".rrg."],{r:REDS[1],d:REDS[0],g:"#46b06a"}],basket:[["..pp..",".pppp.","wywywy","pppppp",".bbbb."],{p:"#ff8fab",w:WHITE,y:"#ffe08a",
b:"#5fb8e8"}],santa:[["..hrr.",".hrrrw","wwwww."],{h:REDS[2],r:REDS[1],w:WHITE}],winter:[["..ww..",".pppp.","vvvvvv"],{w:WHITE,p:"#8b62e0",v:"#b496f5"}],yuzu:[["..g..",".ooo.","ooo\
oo",".ooo."],{g:"#46b06a",o:"#ffb02e"}],straw:[["..sss..","..rrr..","lssssss"],{l:"#ffe9a8",s:"#f0c869",r:"#e8505b"}],towel:[[".wwww.","wbwwww"],{w:WHITE,b:"#6fa0ea"}],flowers:[[".\
p..y.","pwpyoy",".pggy."],{p:"#ff9db0",w:WHITE,y:"#ffe08a",o:"#f78f35",g:"#46b06a"}],tophat:[[".kkkk.",".kkkk.",".rrrr.","kkkkkk"],{k:HATTER[1],r:REDS[1]}],cowboy:[["..bb.b..","..b\
bbb..","b.rrrr.b",".bbbbbb."],{b:"#a8693e",r:REDS[1]}],crown:[["y.y.y","yyyyy","yryby"],{y:GOLD2[1],r:"#e8505b",b:"#4aa3e8"}],frog:[["ww..ww","wk..wk","gggggg","gggggg"],{w:WHITE,k:INK3,
g:FROG[0][1]}],party:[["..w..","..p..",".yyy.","ppppp"],{w:WHITE,p:"#5fb8e8",y:GOLD2[1]}]},birdie=(to,x,y,ramp2,o={})=>still(()=>inFrame(x,y,o.a||0,0,-4,()=>{let d=layer(),rim=mix3(
ramp2[0],INK3,.4),s=(o.f??1)<0?-1:1,X=i=>s>0?i:2-i,p=l=>l.map(([i,j])=>[X(i),j]),w=clamp2(o.flap||0,0,1.2),e2=o.eye||"open",ex=s>0?-3:3,b=clamp2(o.open||0),ghost=wears(o).includes(
"mummy"),horn=wears(o).includes("goldbow")&&b<.3&&e2!=="shut";ghost&&(ramp2=SHEET),o.air&&part(d,l=>{rect(l,X(1),0,1,3),rect(l,X(4),0,1,3)},["#f0703a"],{tidy:!1});let open=w>.15||o.
air&&w>0,lift=clamp2((w-.15)/.85),turn=(o.air?lerp3(58,-58,lift):lerp3(0,-58,lift))*DEG,wing=(l,x2,y2,len,wide)=>{let c=Math.cos(turn),z=Math.sin(turn),q=(u,v)=>[x2+u*c-v*z,y2+u*z+
v*c];blob(l,p([q(-1,-wide/2),q(len*.55,-wide/2-.3),q(len,-.4),q(len*.7,wide/2),q(0,wide/2)]))};if(open&&turn<-.35&&part(d,l=>wing(l,3,-7,5,2.4),[ramp2[0],mix3(ramp2[0],ramp2[1],.5)],
{n:1}),ghost?part(d,l=>poly(l,p([[-5,-7],[-3,-10],[0,-11],[3,-10],[6,-7],[8,-2],[9,1],[6.6,-.4],[4.6,1],[2.4,-.4],[0,1],[-2,-.4],[-4,1],[-5,-2]])),ramp2,{n:2}):part(d,l=>blob(l,p([
[-5,-7],[-1,-10],[3,-8],[7,-7],[9,-8],[8,-3],[3,0],[-3,-1]])),ramp2,{n:2}),b>.3?(poly(d,p([[-9,-8],[-5,-8],[-5,-5.6]]),"#f0703a"),poly(d,p([[-8,-3],[-5,-5],[-4.6,-3]]),"#d2502a")):
poly(d,p([[-9,-5.6],[-5,-7],[-5,-4]]),"#f0703a"),wears(o).includes("iron"))part(d,l=>rect(l,Math.min(X(-5),X(-1)),-8,5,4),[GOLD2[1]],{ink:null}),rect(d,ex,-7,2,e2==="shut"||e2==="h\
appy"?1:2,"#dffaff");else if(e2==="shut")rect(d,ex,-6,2,1,INK3);else if(e2==="happy")rect(d,ex-1,-6,1,1,INK3),rect(d,ex,-7,2,1,INK3),rect(d,ex+2,-6,1,1,INK3);else if(e2==="mad")rect(
d,ex,-6,2,2,INK3),line2(d,ex-1+(s<0?3:0),-7,ex+2-(s<0?3:0),-9,INK3);else if(e2==="x")for(let[i,j]of[[-1,-8],[1,-8],[0,-7],[-1,-6],[1,-6]])put2(d,ex+i,j,INK3);else e2==="wide"&&part(
d,l=>ell(l,ex+.5,-6.5,2.2,2.2),[WHITE],{tidy:!1}),rect(d,ex,-7,2,2,INK3),e2!=="wide"&&put2(d,ex,-7,WHITE);if(o.shades&&(line2(d,X(-6),-8,X(4),-8,INK3),rect(d,Math.min(X(-5),X(-1)),
-8,5,3,INK3)),part(d,l=>open?wing(l,3.6,-4.8,6.6,3.6):blob(l,p([[1,-6],[6,-5.6],[5,-2.4],[1,-2.6]])),[ramp2[0],mix3(ramp2[0],ramp2[1],.6)],{n:1,ink:rim}),horn){let long=(o.beat||0)%
48>36?8:3;line2(d,X(-9),-5,X(-10-long),-5,"#e85fa0"),line2(d,X(-9),-6,X(-10-long),-6,"#ffd166");for(let i=1;i<long;i+=3)put2(d,X(-10-i),-5,"#5fb8e8");long<5&&(put2(d,X(-13),-7,"#e8\
5fa0"),put2(d,X(-12),-8,"#ffd166"),put2(d,X(-11),-7,"#5fb8e8"))}let m=MINI[wears(o).includes("frog")?"frog":hatOf(o)||(wears(o).includes("deer")?"santa":wears(o).includes("sheep")?
"winter":wears(o).find(k=>SUITS[k]))];m&&inked(d,X(-4)-(s<0?m[0][0].length-1:0),-9-m[0].length+1,m[0],m[1],s<0),d.forEach((c,i)=>{c&&(to[i]=c===rim&&[1,-1,104,-104].some(k=>!d[i+k])?
INK3:c)})})),foot=(d,P,x,w,u,v,ramp2,dk,iron)=>{let[tx,ty]=hips(P,x+w/2,47.4),X=x+u,Y=v,t=Math.min(52.4+Math.min(0,v),ty),a2=tx-w/2;if(part(d,l=>blob(l,[[a2,t],[a2+w,t],[X+w,53+Y],
[X+w-1,55.9+Y],[X-2,55.9+Y],[X-2,53.4+Y]]),iron?ramp2.length>2?["#b57614","#f2b436","#ffe08a"]:["#8a5a12","#b57614"]:ramp2,{n:2}),iron)part(d,l=>blob(l,[[X-1.6,52.4+Y],[X+w,52+Y],[
X+w,53.4+Y],[X+w-1,55.9+Y],[X-2,55.9+Y],[X-2.4,54+Y]]),ramp2,{tidy:!1});else for(let i of[-1,1])line2(d,X+i,54+Y,X+i,55+Y,dk)};function figure(d,P,o={}){for(let k of["dx","dy","hx",
"hy","by","sq"])P[k]=Math.round(P[k]);P.rot===0&&P.dy===0&&(P.hy=Math.min(P.hy,12-Math.max(0,P.by)));let suit=suitOf(o),on=wears(o),iron=on.includes("iron"),linen=on.includes("mumm\
y"),own3=COLOURS3[o.colour]||COLOURS3.brown,frog2=on.includes("frog"),C=iron?SUIT:frog2?[...FROG,own3[2],own3[3]]:linen?[...LINEN,own3[2],own3[3]]:suit?.c?[0,1,2,3].map(i=>suit.c[i]||
own3[i]):own3,[B,N4,MZ,BIRD]=C,DK=suit?.c?N4[0]:frog2?FROG[1][0]:linen?LINEN[1][0]:MZ[0],flying=P.free>.1||P.up>1,bird=()=>{if(P.nobird)return;let[x,y]=birdAt(P,o);birdie(d,x,y,BIRD,
{a:P.ba*DEG+(P.free>.5?0:P.rot),f:P.bf,flap:P.flap,open:P.bo,eye:P.beye||(P.eye==="shut"&&!flying?"shut":"open"),outfit:o.outfit,air:flying,beat:o.f,shades:P.birdshades})};P.bz==="\
under"&&bird(),inAll(P,()=>{foot(d,P,33,5,P.f3x,P.f3y,N4,DK,iron),foot(d,P,52,5,P.f4x,P.f4y,N4,DK,iron),o.behind?.(d);let q=P.sq;suit?.back&&inBody(P,()=>suit.back(d,P,o)),linen&&inBody(
P,()=>{let v=-P.vx,low=z=>P.rot||P.dy?z:Math.min(z,54.4-P.by);part(d,l=>poly(l,[[57,36],[62+v,low(40-P.vy)],[65+v*2,low(47-P.vy)],[62+v*2,low(48-P.vy)],[59+v,low(43)],[56,40]]),LINEN[0],
{tidy:!1})});let torso=inBodyGet(P,()=>part(d,l=>blob(l,[[26,31+q],[37,26+q],[50,26+q],[59,33+q],[60+q*.5,43],[56,50],[44,52],[31,51],[27,44]]),B,{n:3}));linen&&wrap(d,torso,l=>inBody(
P,()=>{for(let[a2,b,c,e2]of[[36,25,40,52],[42,25,48,52],[48,25,57,50],[54,27,62,44],[28,47,46,30],[46,52,62,38],[40,46,60,28]])line2(l,a2,b+q,c,e2)})),linen&&inBody(P,()=>{for(let[
x,y,u,v]of[[44,32,46,38],[53,40,56,44],[51,28.4,53,31]])part(d,l=>line2(l,x,y+q*.6,u,v,1,2),[own3[0][0],own3[0][1],own3[0][1]],{ink:LINEN[0][0],tidy:!1})}),suit?.on?.(d,P,q,torso,o),
foot(d,P,27,6,P.f1x,P.f1y,suit?.legs?own3[0]:B,DK,iron),foot(d,P,46,6,P.f2x,P.f2y,suit?.legs?own3[0]:B,DK,iron),iron?inBody(P,()=>{line2(d,47,27+q,45,33+q,B[0]),line2(d,45,33+q,45,
41,B[0]),line2(d,45,41,41,45,B[0]);for(let[x,y,n]of[[50,33,5],[51,36,4],[52,39,3]])rect(d,x,y+q,n,1,GOLD2[1])}):!linen&&(!suit||suit.wings)&&inBody(P,()=>{for(let[x,y]of[[49,36+q],
[53,42],[45,43]]){let[u,v]=[x,y];rect(d,u,v,2,1,B[0]),rect(d,u+1,v+1,2,1,B[0])}}),inBody(P,()=>{if(on.includes("ring")&&ring(d,P,q),on.includes("leaves")&&leaves(d,P,q),on.includes(
"scarf")&&scarf(d,P,q),(on.includes("bell")||on.includes("bandana"))&&part(d,l=>blob(l,[[37,24+q],[41,26+q],[43,33],[41,41],[36,46],[30,48.6],[29,46],[36,42]]),REDS,{n:1}),frog2)for(let[
x,y,n]of[[49,32+q,3],[54,38,2],[47,41,2]])ell(d,x,y,n*.8,n*.6,FROG[0][0]);if(on.includes("lei"))for(let[i,[x,y]]of[[39,25],[41.4,29.4],[42,34.4],[41,39.4],[38,43.6],[33.6,46.4],[29,
47.4]].entries())part(d,l=>ell(l,x,y+q*(i<3),2.6,2.6),[["#d9557c","#ff8fab","#ffd0dc"],["#c98a1b","#ffd95e","#fff2ad"],["#b9c0d6","#ffffff","#ffffff"]][i%3],{tidy:!1}),put2(d,x,y+q*
(i<3),i%3===1?"#d2601f":GOLD2[1]);iron&&(part(d,l=>ell(l,31.4,46.4,3.6,3.4),GOLD2,{tidy:!1}),part(d,l=>ell(l,31.4,46.4,2,2),["#6fd3f2","#dffaff","#ffffff"],{ink:null,tidy:!1}))}),P.
over?.(d),inHead(P,()=>head(d,P,o,frog2||suit?.hood||suit?.face?own3:C,suit&&!suit.c?own3:suit?.ears?C:own3)),suit?.over&&inBody(P,()=>suit.over(d,P)),on.includes("bandana")&&inBody(
P,()=>{let x=31+P.hx*.3,y=Math.min(47,43.6+Math.max(0,P.hy)*.4),v=-P.vx,low=z=>P.rot||P.dy?z:Math.min(z,54.8-P.by);part(d,l=>poly(l,[[x-6,y+1],[x,y],[x+8,y-2],[x+5,y+4],[x+v,low(y+
9)],[x-3+v*.5,low(y+5.6)]]),REDS,{n:2});for(let[a2,b]of[[-2,3],[2,2],[0,6],[5,0]])low(y+b+1)===y+b+1&&put2(d,x+a2+v*b/9,y+b,WHITE)}),on.includes("bell")&&inBody(P,()=>{let x=30+P.hx*
.3,y=Math.min(50,47.4+Math.max(0,P.hy)*.5);part(d,l=>ell(l,x-P.vx*.4,y,3.4,3.4),GOLD2,{n:2}),line2(d,x-2-P.vx*.4,y,x+2-P.vx*.4,y,GOLD2[0]),rect(d,x-P.vx*.4,y+1,1,2,INK3)}),on.includes(
"leaves")&&inBody(P,()=>{let x=30+P.hx*.3,y=Math.min(50,47+Math.max(0,P.hy)*.5);part(d,l=>ell(l,x,y+1,2.6,3),WOOD2.map((c,i)=>mix3(c,GOLD2[i],.5)),{tidy:!1}),part(d,l=>rect(l,x-3,y-
3,6,2),WOOD2,{tidy:!1})}),on.includes("goldbow")&&inBody(P,()=>{let x=29+P.hx*.3,y=Math.min(48.6,46.4+Math.max(0,P.hy)*.5),g=Math.floor((o.f||0)/6)%4;for(let k of[-1,1]){part(d,l=>blob(
l,[[x,y],[x+k*7,y-5.4],[x+k*8.8,y],[x+k*7,y+5]]),GLITTER,{n:2});for(let[i,[u,v]]of[[4,-1],[6,2],[7,-3],[5,1]].entries())put2(d,x+k*u,y+v,i===g?WHITE:i===(g+2)%4?"#fff1b8":GLITTER[1])}
part(d,l=>ell(l,x,y,2.4,2.6),GLITTER,{tidy:!1})}),on.includes("bow")&&inBody(P,()=>{let x=29+P.hx*.3,y=Math.min(49,46.6+Math.max(0,P.hy)*.5);for(let k of[-1,1])part(d,l=>blob(l,[[x,
y],[x+k*6,y-3.8],[x+k*7,y],[x+k*6,y+3.8]]),GREEN);part(d,l=>ell(l,x,y,2,2.2),GREEN,{tidy:!1})})}),P.bz!=="under"&&bird()}let inBodyGet=(P,fn)=>{let r2;return inBody(P,()=>{r2=fn()}),
r2},wrap=(d,shape,fn)=>{let t=layer();fn(t),shape.forEach((c,i)=>{c&&t[i]&&d[i]&&d[i]!==INK3&&(d[i]=LINEN[0][0])})},ring=(d,P,q)=>{let low=v=>P.rot||P.dy?v:Math.min(v,54.4-P.by),s=part(
d,l=>blob(l,[[40,21+q],[45,20.4+q],[49.4,25+q],[51,34],[50.4,44],[47,low(52)],[42,low(54)],[37.6,low(52)],[37,44],[38.4,34],[37.6,26+q]]),RUBBER,{n:2}),t=layer();for(let y of[24,34,
44])poly(t,[[34,y+q*.5+1],[54,y+q*.5-1],[54,y+3.4],[34,y+5.4]]);s.forEach((c,i)=>{c&&t[i]&&d[i]!==INK3&&(d[i]=d[i]===RUBBER[0]?"#c9cbe6":WHITE)}),part(d,l=>blob(l,[[43,21+q],[47,16.6+
q],[50,18+q],[47,21.4+q]]),GREEN,{tidy:!1})},FALL=[["#a8341f","#dc5a2e","#ff9b62"],["#b86a14","#f0a02c","#ffd67a"],["#7d2a2a","#b43a34","#e8776a"],["#8f7a1e","#cdb13a","#f0e08a"]],
leaves=(d,P,q)=>{let low=v=>P.rot||P.dy?v:Math.min(v,53-P.by);part(d,l=>blob(l,[[33,24+q],[44,23.6+q],[54,28+q],[57,36],[54,42],[44,44],[35,46],[31,46],[35,34]]),FALL[2],{n:2});for(let[
i,[x,y]]of[[56,40],[50.4,43],[44.4,44.6],[38.4,46],[33,47],[54,33],[47.6,36],[41.6,38],[37,40],[50,27],[44,29.6],[39.6,32]].entries()){let Y=Math.min(y+(y<40?q:0),low(48)),v=y>39?-P.
vx*.5:0;part(d,l=>poly(l,[[x-1,Y-4],[x+3,Y-3],[x+4,Y+1],[x+1.6,Y+2],[x+v,Y+6],[x-2,Y+2],[x-4,Y+1],[x-3,Y-2]]),FALL[(i*3+(i>4))%4],{tidy:!1}),line2(d,x,Y-1,x+v*.5,Y+3,FALL[(i*3+(i>4))%
4][0])}},FLAT=1,crown2=l=>l.map(([x,y])=>[x,y>18?y:18-(18-y)*FLAT]),HAY=["#c08f3a","#f0c869","#ffe9a8"],scarf=(d,P,q)=>{let c=["#2f7f8c","#4fb3bf","#a4e4e6"],low=v=>P.rot||P.dy?v:Math.
min(v,54.8-P.by);part(d,l=>blob(l,[[37,40],[43,39],[45-P.vx,low(50)],[44-P.vx,low(54)],[38-P.vx,low(54)],[38,46]]),c,{n:2}),line2(d,39-P.vx,low(52),44-P.vx,low(52),WHITE),part(d,l=>blob(
l,[[33,23+q],[40,24+q],[44,30+q],[44,38],[39,45],[31,49],[25,47],[30,36]]),c,{n:2});for(let[a2,b]of[[41,28],[42,36],[37,44]])line2(d,a2-2,b,a2+2,b+(b>40?2:-1),WHITE)},HAT={santa:(d,X)=>{
part(d,l=>blob(l,crown2([[19,20],[20,13],[26,8],[32,9.4],[36,13],[37,16],[33,14.6],[32,19]]).map(([x,y])=>[X(x),y])),REDS,{n:2}),part(d,l=>blob(l,[[17,19.6],[25,17],[32,17.6],[32.6,
21.4],[25,21.6],[18,23.6]].map(([x,y])=>[X(x),y])),FUR),part(d,l=>ell(l,X(36.5),17.5,2.8,2.8),FUR,{tidy:!1})},winter:(d,X,front)=>{let a2=front?0:-9*DEG,c=Math.cos(a2),z=Math.sin(a2),
w=front?.9:1,p=l=>l.map(([u,v])=>[X(24.6+u*w*c-v*z),22.6+u*w*z+v*c]),up=v=>v*FLAT,[px,py]=p([[1,up(-11.8)]])[0];if(part(d,l=>ell(l,px,py,3,2.8),FUR,{tidy:!1}),part(d,l=>blob(l,p([[
-8.4,1],[-8.2,up(-5)],[-5.6,up(-8.8)],[.6,up(-10.2)],[6.2,up(-8.6)],[8.8,up(-4.6)],[9,1]])),["#5a3fa8","#8b62e0","#b496f5"],{n:2}),FLAT>.8)for(let u=-6;u<7;u++){let[x,y]=p([[u,-5.6-
(u%2+2)%2]])[0];put2(d,x,y,GOLD2[1])}part(d,l=>blob(l,p([[-9,-2.2],[-4,-3],[4,-3],[9.4,-2.2],[9.6,1.6],[4,2],[-4,2],[-9,2]])),["#8b62e0","#b496f5","#d6c6ff"],{tidy:!1});for(let u=-6.5;u<
9;u+=3){let[x,y]=p([[u,-1]])[0];rect(d,x,y,1,2,"#8b62e0")}},straw:(d,X)=>{part(d,l=>ell(l,X(26),14+(1-FLAT)*4,7,5.6*FLAT),HAY,{n:2}),rect(d,Math.min(X(19.6),X(32.4)),16,14,2,REDS[1]),
part(d,l=>blob(l,[[12,19],[19,17.4],[27,17],[34,17.4],[41,18.6],[38,21],[27,21.4],[15,21.6]].map(([x,y])=>[X(x),y])),HAY)},towel:(d,X)=>{part(d,l=>poly(l,[[17.6,17],[34,14.6],[35,20.6],
[18.6,23]].map(([x,y])=>[X(x),y])),["#b9c0d6","#f4f6fc","#ffffff"]),line2(d,X(18.6),19.6,X(33.6),17.4,"#b9c0d6");for(let x of[21,23])line2(d,X(x),17.4-(x-21)*.1,X(x+.8),21.4,"#6fa0\
ea")},flowers:(d,X)=>{line2(d,X(17),23,X(35),19.6,GREEN[1],2);for(let[i,[x,y]]of[[17.6,22.4],[22.4,20.2],[27.4,18.8],[32.6,19]].entries())part(d,l=>ell(l,X(x),y,2.7,2.6),[["#d9557c",
"#ff8fab","#ffd0dc"],["#b9c0d6","#ffffff","#ffffff"],["#c98a1b","#ffd95e","#fff2ad"],["#7a55c8","#b496f5","#dccbff"]][i],{tidy:!1}),rect(d,X(x),y,1,1,i===2?"#d2601f":GOLD2[1])},party:(d,X)=>{
let t=20-15*FLAT;part(d,l=>poly(l,[[20,21.6],[33,19.6],[26.6,t]].map(([x,y])=>[X(x),y])),["#c23f80","#e85fa0","#ff9cc8"],{n:2}),line2(d,X(22),17.4,X(31),16,GOLD2[1]),line2(d,X(24),
13,X(29),12.4,"#5fb8e8"),part(d,l=>ell(l,X(26.6),t,2.4,2.4),[GOLD2[0],GOLD2[1],GOLD2[2]],{tidy:!1})},tophat:(d,X)=>{let t=y=>17-(17-y)*FLAT,p=l=>l.map(([x,y])=>[X(x),y]);part(d,l=>poly(
l,p([[19.6,18.6],[18.4,t(6)],[32.4,t(4.4)],[32.6,17.2]])),HATTER,{n:2}),part(d,l=>poly(l,p([[19.4,18.6],[19,t(14.4)],[32.6,t(13)],[32.6,17.2]])),REDS,{ink:null,tidy:!1}),part(d,l=>blob(
l,p([[12.6,19],[19,18.4],[27,17.4],[34,16.4],[40,16.4],[38,19.6],[27,21],[15,22]])),HATTER)},cowboy:(d,X)=>{let t=y=>18-(18-y)*FLAT,c=["#7a4a2e","#a8693e","#d79a62"],p=l=>l.map(([x,
y])=>[X(x),y]);part(d,l=>blob(l,p([[19,20],[19.4,t(12)],[22.4,t(8.4)],[26,t(10.4)],[29.6,t(7.4)],[33,t(10.4)],[33.6,18.6]])),c,{n:2}),part(d,l=>poly(l,p([[19,19.6],[19,16.4],[33.4,
14.8],[33.6,18]])),REDS,{ink:null,tidy:!1}),part(d,l=>blob(l,p([[9.6,16],[14,19],[20,19.6],[27,19],[34,18],[39,16.4],[42.6,12.6],[41,18],[35,21.4],[27,22.6],[16,23],[11,20.4]])),c)},
crown:(d,X)=>{let t=y=>20-(20-y)*FLAT,p=l=>l.map(([x,y])=>[X(x),y]);part(d,l=>poly(l,p([[18.4,22.6],[17,t(12.6)],[21.6,t(16.4)],[25.4,t(9.6)],[29.4,t(15.4)],[35,t(10.4)],[34.6,20.4]])),
GOLD2,{n:2});for(let[x,y,c]of[[21,19.6,"#e8505b"],[26,19,"#4aa3e8"],[31,18.4,"#e8505b"]])rect(d,X(x),y,2,2,c)},horns:(d,X)=>{for(let[a2,b,s]of[[20.6,17,-1],[31.6,35.4,1]])part(d,l=>blob(
l,[[X(a2-2.6),22],[X(a2-2.4+s),18],[X(b),21-9.6*FLAT],[X(a2+2.6+s*.4),17.4],[X(a2+2.8),21.4]]),REDS,{n:1})},rose:(d,X)=>{part(d,l=>{blob(l,[[X(33),21],[X(38.6),17.4],[X(41),21],[X(
37),24]]),blob(l,[[X(30),20],[X(25),21],[X(26),24.6],[X(31),23.4]])},GREEN,{tidy:!1}),part(d,l=>ell(l,X(32.6),18,5,4.7),REDS,{n:2});for(let[x,y]of[[31,16],[32,15],[33,15],[34,16],[
34,17],[33,18],[32,18],[29,18],[30,20],[31,21],[32,21],[35,20],[36,19]])put2(d,X(x),y,REDS[0]);put2(d,X(30),15,REDS[2])},nest:(d,X)=>{for(let[i,x]of[22.6,28,32.6].entries())part(d,
l=>ell(l,X(x),16.6+(1-FLAT)*3-i*.4,2.8,3.4),["#5b9fc0","#9fdcf0","#dff6ff"],{tidy:!1});let T=["#5b3a29","#94643a","#c99a5c"],twig=(c,l)=>{for(let[a2,b,u,v]of l)line2(d,X(a2),b,X(u),
v,c)};twig(INK3,[[17,17,13,13.6],[16,19,11.6,18],[37,15,41,11.6],[37,18,42,17]]),part(d,l=>blob(l,[[14.4,16.4],[19,17.8],[26,17.6],[33,16.6],[38.6,14.6],[38,20],[34,23.6],[26,25],[
19,24.4],[15.4,21]].map(([x,y])=>[X(x),y])),T,{n:2}),twig(T[2],[[16,18,21,20],[20,19,27,21],[26,19,32,22],[31,18,37,20],[18,22,24,21],[28,23,35,19]]),twig(T[0],[[17,20,22,23],[23,19,
25,23],[29,18,27,23],[34,17,30,22],[33,22,37,17]]),twig(T[1],[[17,17.6,14,14.6],[37,15.6,40,12.6]])},basket:(d,X)=>{let t=y=>20-(20-y)*FLAT,p=l=>l.map(([x,y])=>[X(x),y]);part(d,l=>{
let h=p([[18.6,t(13)],[19.4,t(7)],[23,t(2.6)],[28.6,t(1.8)],[32.6,t(5.4)],[34.4,t(12)]]);for(let i=1;i<h.length;i++)line2(l,...h[i-1],...h[i],1,2)},HAY,{tidy:!1});for(let[x,y,c,m]of[
[21.4,11.6,["#d9557c","#ff8fab","#ffd0dc"],WHITE],[31.6,10.4,["#7a55c8","#b496f5","#dccbff"],GOLD2[1]],[26.6,9.6,["#3f87c4","#6cbcf0","#c3e6ff"],WHITE]]){part(d,l=>ell(l,X(x),t(y),
3.2,4.2*FLAT),c,{tidy:!1});for(let i of[-2,0,2])put2(d,X(x+i),t(y-1+(i?0:1)),m)}part(d,l=>poly(l,p([[16.4,t(13.4)],[35.6,t(11.6)],[34,19.6],[18.6,21.8]])),HAY,{n:2});for(let[y,o]of[
[15,0],[17,1.5],[19,0]])for(let x=19+o;x<34;x+=3.4)line2(d,X(x),t(y)-(x-26)*.1,X(x+1.4),t(y)-(x-26)*.1,HAY[0]);line2(d,X(16.6),t(13.4),X(35),t(11.8),HAY[2])},yuzu:(d,X)=>{part(d,l=>ell(
l,X(25),15.6,5.2,4.8),["#d9821e","#ffb02e","#ffd98a"],{n:2}),part(d,l=>blob(l,[[X(25),11],[X(29),7.6],[X(31),10],[X(27),11.6]]),GREEN,{tidy:!1})}};function head(d,P,o,[B,N4,MZ],[F]=[
B]){let fc=P.face,front=Math.abs(fc)<.45,s=fc<0?-1:1,X=x=>s>0?x:56-x,b=clamp2(P.open),e2=P.eye||"calm",DK=MZ[0],skin=mix3(F[0],F[1],.45),T=l=>l.map(([x,y])=>[X(x),y]),R=(x,y,w,h,c)=>rect(
d,s>0?x:X(x)-w+1,y,w,h,c),ear=Math.round(P.ear),lx2=clamp2(Math.round(P.lx),-1,1)*s,ly=clamp2(Math.round(P.ly),-1,1),hat=P.nohat?null:HAT[hatOf(o)],iron=wears(o).includes("iron");if(front){
let linen=B===LINEN[0];for(let x of[18.4,34.6])part(d,l=>ell(l,x,21+(x>30?ear:0),2.8,3.2),F);b>.1&&part(d,l=>blob(l,[[20,37],[33,37],[32.6,42+b*3],[30,44+b*4],[26.5,44.6+b*4],[23,44+
b*4],[20.4,42+b*3]]),B,{n:2});let face4=part(d,l=>blob(l,[[15.6,27],[20,21.4],[26.5,20],[33,21.4],[37.4,27],[38,36],[34,43-(b>.1)],[26.5,44.6-(b>.1)*4],[19,43-(b>.1)],[15,36]]),B,{
n:3});if(linen&&(wrap(d,face4,l=>{for(let q of[[15,25,38,21],[14,24,38,27],[14,35,22,45],[38,35,31,45],[20,42,38,39]])line2(l,...q)}),part(d,l=>blob(l,[[16,27],[26.5,26],[37,27],[36.6,
31.6],[26.5,32],[16.4,31.6]]),F,{ink:LINEN[0][0]})),part(d,l=>blob(l,[[19,30.6],[26.5,28.4],[34,30.6],[35,36],[31,39.4],[26.5,40],[22,39.4],[18,36]]),MZ,{ink:null}),rect(d,22,32,2,
2,INK3),rect(d,29,32,2,2,INK3),suitOf(o)?.snout?.(d,X,1),b>.1){let y=41+b*4;part(d,l=>blob(l,[[22.6,39],[30.4,39],[30,y-1],[28,y],[25,y],[23,y-1]]),["#5c1f2e"],{tidy:!1}),b>.4&&(rect(
d,25,y-2,4,2,"#f08a92"),rect(d,25,39,2,2,WHITE),rect(d,27,39,2,2,WHITE),rect(d,27,40,1,1,"#c9cbe6"))}else rect(d,26,35,1,3,INK3),rect(d,22+Math.round(P.chew),38,9,1,INK3);for(let[x,
k]of[[17,1],[31,-1]])eye(d,x,28,e2,lx2*s,ly,1,skin,4);iron&&visor(d,e2,b,P),P.shades&&shades(d,P.shades,15,38,27)}else{!wears(o).includes("frog")&&!suitOf(o)?.hood&&part(d,l=>ell(l,
X(25.5),20.5+(ear<0?1:0),2.6,3),[N4[0],N4[1]]),b>.1&&part(d,l=>blob(l,T([[26,38],[28,42],[23,44+b*2.4],[16,43.6+b*4],[12.6,42.6+b*4],[12,40.4+b*4],[18,39+b*2]])),B,{n:2});let linen=B===
LINEN[0],face4=part(d,l=>blob(l,T([[13,26],[20,22],[29,20],[37,23],[39.6,31],[37.6,40],[30,44],[b>.1?22:19,44-(b>.1?3:0)],[11,42-(b>.1?3:0)],[9,34]])),B,{n:3});if(linen&&(wrap(d,face4,
l=>{for(let[a2,b2,c,e3]of[[14,24,38,20],[18,27,40,24],[30,20,41,34],[32,33,41,38],[18,35,34,45],[26,44,41,33]])line2(l,X(a2),b2,X(c),e3)}),part(d,l=>blob(l,T([[16,27.4],[24,26.4],[
32.6,27],[33,31],[28,34],[18,34]])),F,{ink:LINEN[0][0]})),part(d,l=>ell(l,X(34.5),21.5+ear,3,3.3),F),R(34,21+ear,1,2,DK),part(d,l=>blob(l,T([[10,29],[14,26],[18,28],[19,34],[16,40-
(b>.1?2:0)],[11,40-(b>.1?2:0)],[9,35]])),MZ,{ink:null}),suitOf(o)?.snout?suitOf(o).snout(d,X):(R(11,30,2,2,INK3),R(16,30,2,2,INK3)),b>.1)part(d,l=>poly(l,T([[11,39],[24.6,39],[21,40+
b*2.4],[13.4,40+b*4]])),["#5c1f2e"],{tidy:!1}),b>.4&&(line2(d,X(14.6),39.4+b*3.4,X(20),39+b*2.6,"#f08a92",1),R(11,39,2,2,WHITE)),o.held?.(d);else{o.held?.(d);let c=Math.round(P.chew);
R(10+c,38+(c>0?1:0),12,1,INK3),P.cheek&&(ell(d,X(24.5),40,2.8,2.2,B[0]),ell(d,X(24),39.4,2.6,2,B[1]))}iron?mask(d,T,R,e2,b,P):(eye(d,24,30,e2,lx2,ly,s,skin,6,X),R(25,36,4,1,"#e8907\
a")),P.shades&&shades(d,P.shades,X(s>0?18:36),X(s>0?36:18),29)}let suit=suitOf(o);wears(o).includes("frog")&&hood(d,X,front,e2,ear),suit?.hood&&hood(d,X,front,e2,ear,suit.c[0]),FLAT=
Math.max(.35,1-.65*Math.max(clamp2(-M[0]),P.wig?1:0)),hat?.(d,front?x=>x+1.5:X,front),P.nohat||(suit?.top?.(d,X,front,P),suit?.tag?.(d,X)),P.wig?.(d,X,front),o.onHead?.(d,X)}let hood=(d,X,front,e2,ear,own3)=>{
let p=l=>l.map(([x,y])=>[X(x),y]),eyes=front?[[18.6,19.4],[34.6,19.4]]:[[21,19.6],[33.4,18.6]];if(part(d,l=>{front?blob(l,[[12.6,36],[12.4,27],[18,20],[26.5,18.4],[35,20],[40.6,27],
[40.4,36],[35,43.6],[37,38],[37.4,32],[36.4,26.6],[31,24.6],[26.5,24.2],[22,24.6],[16.6,26.6],[15.6,32],[16,38],[18,43.6]]):blob(l,p([[14.4,26.4],[20,20.4],[29,18.4],[37.6,21.6],[40.8,
31],[38.6,40.6],[31,45],[24,45.2],[28.6,42],[32.4,37],[33,31],[30,27],[24,25.6]]))},own3||FROG[0],{n:2}),!own3)for(let[x,y]of eyes){part(d,l=>ell(l,X(x),y+ear*.5,3.6,3.6),FROG[0],{
tidy:!1});let u=X(x);e2==="shut"||e2==="happy"?rect(d,u-1,y,4,1,INK3):(ell(d,u,y,2.2,2.2,WHITE),rect(d,u-(front||X(0)?0:1),y,2,2,INK3))}},visor=(d,e2,b,P)=>{let G=["#b57614","#f2b4\
36","#ffe08a"],u=b>.1,shut=e2==="shut"||e2==="happy",h=shut?1:e2==="wide"||e2==="open"?3:2;part(d,l=>blob(l,[[18,27],[21,24],[26.5,25.4],[32,24],[35,27],[35.4,35],[32,u?38:41.4],[26.5,
u?38.6:42.4],[21,u?38:41.4],[17.6,35]]),G,{ink:"#6e1a2a",n:2});for(let x of[19,29])rect(d,x,28,6,1,"#7a4a10"),rect(d,x,29,6,h,e2==="x"?"#7a4a10":"#dffaff");rect(d,24,34,1,1,"#7a4a1\
0"),rect(d,29,34,1,1,"#7a4a10"),u||rect(d,22+Math.round(P.chew),38,10,1,"#7a4a10")},mask=(d,T,R,e2,b,P)=>{let u=b>.1,G=["#b57614","#f2b436","#ffe08a"],c=Math.round(P.chew);part(d,l=>blob(
l,T([[10,29],[14.4,25],[21,23.2],[28,23.6],[31.6,27],[31,32.6],[27,36.4],[23.6,u?38:41.6],[17,u?38.6:42],[11,u?38:40.6],[9.2,35]])),G,{ink:"#6e1a2a",n:2}),u||(R(10+c,38,12,1,"#7a4a\
10"),R(22+c,37,1,1,"#7a4a10")),R(11,31,2,1,"#7a4a10");let shut=e2==="shut"||e2==="happy";R(21,29,8,shut?1:e2==="wide"||e2==="open"?3:2,e2==="x"?"#7a4a10":"#dffaff"),!shut&&e2!=="x"&&
R(21,29,2,1,e2==="mad"||e2==="calm"?G[0]:"#dffaff"),R(20,28,9,1,"#7a4a10"),part(d,l=>rect(l,Math.min(T([[34,0]])[0][0],T([[36,0]])[0][0]),31,3,3),[G[1]],{ink:"#6e1a2a",tidy:!1})},shades=(d,k,x0,x1,y)=>inFrame(
0,-10*(1-k),0,0,0,()=>{let a2=Math.min(x0,x1),w=Math.abs(x1-x0);if(w>20)for(let x of[a2,a2+13])part(d,l=>poly(l,[[x,y],[x+10,y],[x+8,y+5],[x+2,y+5]]),["#23253a","#3a3e5c","#9fd4ff"],
{tidy:!1});else part(d,l=>poly(l,[[a2+2,y],[a2+13,y],[a2+11,y+5],[a2+4,y+5]]),["#23253a","#3a3e5c","#9fd4ff"],{tidy:!1});line2(d,a2,y,a2+w,y,INK3)}),LEVEL=null;function eye(d,x,y,e2,lx2,ly,s,skin,w,X=a2=>a2){
if(M!==LEVEL&&(M[1]||M[0]<0)&&(M[0]>.8||e2==="x")){let[u,v]=at(X(x+2),y);return still(()=>{LEVEL=M;let U=Math.round(u),V=Math.round(v),z=s>0?1:-1;eye(d,0,V,e2,lx2,ly,s,skin,w,a2=>U+
z*(a2-2))})}let R=(a2,b,n,h,c)=>rect(d,s>0?X(a2):X(a2)-n+1,b,n,h,c),m=w>5?0:-1;if(e2==="calm")R(x,y-2,w,2,skin),R(x-1,y,w+1,1,INK3),R(x+lx2,y+1,w-2,2,INK3),R(x+lx2,y+1,2,1,WHITE);else if(e2===
"open")R(x+lx2,y-2+ly,4,5,INK3),R(x+lx2,y-2+ly,2,2,WHITE);else if(e2==="wide")part(d,l=>ell(l,X(x+2),y,3.6,3.6),[WHITE],{tidy:!1}),R(x+1+lx2,y-1+ly,2,3,INK3);else if(e2==="shut")R(
x-1,y+1,w+1,1,INK3),R(x,y-1,w-1,1,skin);else if(e2==="happy")R(x-1,y+1,1,1,INK3),R(x,y,1,1,INK3),R(x+1,y-1,w-3+m+1,1,INK3),R(x+w-2,y,1,1,INK3),R(x+w-1,y+1,1,1,INK3);else if(e2==="m\
ad"){for(let i=0;i<6;i++)R(x-1+i,y+1-(i>>1),1,1,INK3);R(x+1,y+2,3,2,INK3)}else if(e2==="sad"){for(let i=0;i<6;i++)R(x-1+i,y-2+(i>>1),1,1,INK3);R(x,y+1,3,2,INK3)}else if(e2==="x")for(let[
i,j]of[[0,-1],[3,-1],[1,0],[2,0],[1,1],[2,1],[0,2],[3,2]])R(x+i,y+j,1,1,INK3)}let pull=(a2,k,P)=>{let o=P.o||{},[hx,hy]=perch(P,o),[tx,ty]=a2.at,K2=(...p)=>keys(k*100,...p),h=a2.high||
12;P.free=1,P.flap=.5+.5*Math.sin(k*60),(k<.02||k>.98)&&(P.flap=0),P.bx=K2([0,hx],[12,47],[46,47],[60,lerp3(47,tx,.5)],[74,tx],[80,tx],[90,lerp3(tx,hx,.5)],[100,hx]);let T=hatted(o)?
-9:2;P.by2=K2([0,hy],[12,12],[24,46],[34,46],[50,12],[60,T],[66,T+4],[74,ty-h],[80,ty-h],[90,tx<34?T:Math.min(hy,ty-h)-4],[100,hy]),P.bf=k>.02&&k<.13||k>.82&&k<.99?-1:1,P.bz=k>.14&&
k<.42?"under":0,P.beye="open";let got=k>.3,down=k>=.78;return P.lx=k>.5?0:1,P.eye="calm",{x:down?tx:P.bx,y:Math.min(ty,down?ty:P.by2+h),size:got?1:0,under:k<.42}},A={},add=(id,group,name,def)=>{
A[id]={group,name,len:48,...def}},EGG="Easter eggs",stride=(k,v,n,lift,part2=.66)=>{k=(k%n+n)%n;let h=n*part2;return k<h?[v*(k-h/2),0]:[v*h*(.5-ease2((k-h)/(n-h))),-lift*arc((k-h)/
(n-h))]},step=(f,v,n,lift)=>{let[a2,b,c,e2]=[.25,0,.75,.5].map(o=>stride(f-o*n,v,n,lift));return{f1x:a2[0],f1y:a2[1],f2x:b[0],f2y:b[1],f3x:c[0],f3y:c[1],f4x:e2[0],f4y:e2[1]}},gallop=(f,v,n,lift,m=1)=>{
let[a2,b,c,e2]=[.52,.02,.44,-.06].map(o=>stride(f-o*n,v,n,lift,.4)),t=TAU2*(f/n-.2);return{f1x:a2[0]*m,f1y:a2[1]*m,f2x:b[0]*m,f2y:b[1]*m,f3x:c[0]*m,f3y:c[1]*m,f4x:e2[0]*m,f4y:e2[1]*
m,lean:5*Math.cos(t)*m,dy:-Math.round(lift*.6*Math.max(0,Math.cos(2*t-Math.PI)))*m}},breathe=f=>({sq:wave(f,2)>.3?1:0}),beat=f=>.55+.5*Math.sin(f*TAU2/6),LIE={by:3,hy:5,f1x:-4,f3x:-4,
f2x:-1,f4x:1},pose=(a2,k)=>Object.fromEntries(Object.entries(a2).map(([n,v])=>[n,(REST2[n]||0)+(v-(REST2[n]||0))*k])),away2=(f,k,x,y,o={})=>({free:k,bx:x,by2:y,flap:k>.02&&(k<.98||
o.fly)?beat(f):0,...o}),shout3=(d,x,y,t,k,c="#ffd166")=>grow(d,k,x+9,y+5,l=>part(l,m=>word(m,x,y,t,1),[c,c,c],{tidy:!1})),note3=(d,x,y,c)=>art(d,x,y,[".##",".#.",".#.","##.","##."],
{"#":c}),notes=(d,f,x,y,n=2)=>{for(let i=0;i<n;i++){let k=(f+i*48/n)%48;k<34&&note3(d,x+(i%2?9:-7)*(.3+k/40)+2*Math.sin(k/5),y-k*.55,["#ffd166","#b496f5","#ff9db0"][i%3])}},chewing=f=>f%
8<4?1:0,stalk=(d,f,P)=>{let[x,y]=tip(P),c=chewing(f);line2(d,x,y,x-7,y+1-c*2,GREEN[1]),line2(d,x-7,y+1-c*2,x-9,y-2-c*2,GREEN[2]),line2(d,x-6,y+1-c,x-9,y+3-c,GREEN[0])},PUPS=["brown",
"sand","slate","cocoa","rose"],PUP=[".....nn.oo......","...hhhhhoo......","..hooooooo.hhh..","mmmooooooohooooo","mmmokooooooooooo","mmmokooosooooooo","mmmoooossoooooos",".ooossssso\
ooooss","....ssooooooosss"],pup=(d,x,y,f=0,o={})=>still(()=>{let[B,N4,MZ]=COLOURS3[PUPS[o.kind||0]],s=o.walk&&f%8<4?1:0;x=Math.round(x)-7,y=Math.round(y);let rows=PUP.slice();o.shut&&
(rows[4]="mmmooooooooooooo",rows[5]="mmmkkooosooooooo"),o.open&&(rows[6]="mrroooossoooooos");let t=y-(o.lie?8:10)-s;if(!o.lie)for(let[i,k]of[[4,s],[12,1-s]])part(d,l=>rect(l,x+i+(o.
walk?k:0),y-1,3,2),[N4[1]],{tidy:!1});inked(d,x,t,rows,{n:N4[1],o:B[1],s:B[0],h:B[2],m:MZ[1],k:INK3,r:"#5c1f2e"}),o.gear?.(d,x+5,t)}),frog=(d,x,y,puff)=>{inked(d,x-6,y-7,["..gg...g\
g...",".gwkg.gwkg..",".ghhgghhgg..","ghgggggggggg","gkkkkkkkgggs",".ccccccgggss","..ccccgggss.",".gg.gg..ggs."],{g:GREEN[1],h:GREEN[2],s:GREEN[0],w:WHITE,k:INK3,c:"#cdf5c9"}),puff&&
part(d,l=>ell(l,x-3,y-1,3.4,2.6),["#9fd9a0","#cdf5c9","#efffec"],{tidy:!1})},mirrored=(d,x,on,fn)=>{if(!on)return fn(d);let t=layer(),c=Math.round(x)+16;fn(t);for(let y=0;y<80;y++)
for(let q=0;q<104;q++){let v=t[y*104+q],m=2*c-q;v&&m>=0&&m<104&&(d[y*104+m]=v)}},pond=(d,k,top=48,f=0)=>{if(k<=0)return d;let y0=lerp3(57,top,k),a2=lerp3(30,-14,k),b=lerp3(44,85,k),
r2=4;for(let y=58;y<60;y++)for(let x=-16;x<88;x++){let i=(y+20)*104+x+16;d[i]?.length===7&&(d[i]=null)}for(let y=Math.round(y0);y<=57;y++)for(let x=Math.round(a2);x<=b;x++){let e2=Math.
min(x-a2,b-x),v=y-y0-(Math.sin(x/5+f/5)>.4?1:0),w=57-y;v<0||e2<3-v||e2<3-w||raw(d,x,y,v<1?"#c8ecff":v<2||(x*3+y*7+(f>>3)*5)%41<3?"#7cc7ff":"#4a93dd")}return d};add("idle","Waiting",
"Stands there",{pose:f=>({track:1,...breathe(f),ear:f>19&&f<25?f%2?-1:1:0})}),add("sway","Waiting","The bird goes for a walk",{len:96,pose:f=>{let m=f>8&&f<32||f>60&&f<84;return{...breathe(
f),back:bump(f,8,32,60,84),up:m?3*Math.abs(Math.sin(f*TAU2/12)):0,bf:f>8&&f<56?-1:1,ba:f>38&&f<50&&f%6<3?-18:0,lx:m?1:0,ly:-1}}}),add("stare","Waiting","Looks at you",{len:96,pose:f=>{
let k=bump(f,8,16,78,88);return{...breathe(f),face:1-k,eye:f>40&&f<45?"shut":"calm",chew:k>.9&&f%16<8?1:0,ear:f>58&&f<64?f%2?-1:1:0}}}),add("preen","Small moments","The bird does h\
is ears",{len:72,once:1,pose:f=>{let k=bump(f,4,10,56,64),n=k>.9&&f%6<3;return{bf:f>3&&f<64?-1:1,ba:26*k+(n?14:0),ear:n?-1:0,eye:k>.5?"happy":"calm",beye:k>.5?"shut":"open",ha:-4*k}}}),
add("yawn","Small moments","Yawns, and so does the bird",{len:64,once:1,pose:f=>{let k=bump(f,4,16,28,38),b=bump(f,32,38,46,52);return{open:k,ha:10*k,hy:-1*k,eye:k>.3?"shut":"calm",
bo:b,ba:14*b,beye:b>.3?"shut":"open"}}}),add("scratch","Small moments","Has a scratch",{len:56,once:1,pose:f=>{let k=bump(f,4,12,40,50),s=k>.9?Math.sin(f*2):0;return{f2x:(-9+s)*k,f2y:(-9+
2*s)*k,lean:5*k+s,ha:6*k,hx:2*k,eye:k>.5?"happy":"calm",up:k>.9?1+s:0,beye:k>.5?"wide":"open"}}}),add("chirp","Small moments","The bird has a song",{pose:f=>({bo:f%12<7?1:0,ba:12*(f%
12<7?1:0),beye:"happy",eye:"happy",ha:3*wave(f,2),ear:f%12<3?1:0}),fx:(d,f,P)=>{let[x,y]=birdAt(P,P.o||{});notes(d,f,x-6,y-10)}}),add("butterfly","Small moments","A butterfly on hi\
s nose",{len:96,once:1,pose:f=>{let s=bump(f,28,32,66,70);return{eye:f>6&&f<84?"open":"calm",lx:f<84?-1:0,ly:f<26||f>70?-1:0,ba:-14*bump(f,10,16,80,88),beye:"open",bo:f>44&&f<50?1:
0,chew:0,ha:3*s}},fx:(d,f,P)=>{let[nx,ny]=spot(P,9,28),k=ramp(f,0,5)*(1-ramp(f,90,95)),a2=f/5,fly=[-4+5*Math.sin(a2),6+4*Math.sin(a2*1.7)],s=bump(f,22,32,66,76),x=lerp3(fly[0],nx,s),
y=lerp3(fly[1],ny-2,s),o=s>.95?f%24<18:f%6<3;k>.1&&inked(d,x-2,y-2,o?["##.##","#####",".#.#."]:[".#.#.",".###.",".#.#."],{"#":"#6cc4ec"})}}),add("stalk","Small moments","Chews on s\
ome grass",{len:96,pose:f=>({...breathe(f),chew:chewing(f),cheek:f%8<4?1:0,eye:f>60&&f<64?"shut":"calm"}),held:stalk}),add("load","Loading a model","The bird does laps",{pose:(f,o)=>{
let a2=TAU2*f/24;return{free:1,bx:26+21*Math.cos(a2),by2:(hatted(o)?5:14)+5*Math.sin(a2),flap:beat(f),bf:Math.sin(a2)>0?1:-1,bz:Math.sin(a2)<0?"under":0,lx:Math.cos(a2),ly:-1,eye:"\
open"}}}),add("warmup","Loading a model","Warms up",{pose:f=>{let s=wave(f,2);return{lean:5*s,f1y:Math.min(0,-5*s),f3y:0,f2y:Math.min(0,4*s),by:0,hy:-s,ba:16*s,flap:Math.max(0,.9*Math.
abs(s)),eye:"calm"}}});let dots=(d,f,x=48,y=-4)=>bubble(d,x,y,17,9,(x2,y2)=>{for(let i=0;i<3;i++)rect(d,x2+3+i*4,y2+4-((f-i*4+48)%24<6?2:0),2,2,"#5b55a0")},1,0);add("think","Thinki\
ng","Has a thought",{pose:f=>({...breathe(f),ha:5,lx:1,ly:-1,bf:-1,eye:f>28&&f<31?"shut":"open"}),fx:(d,f)=>dots(d,f)}),add("ponder","Thinking","Heads to one side",{len:96,pose:f=>{
let s=flip(f,24,8);return{...breathe(f),ha:7*s,ba:20*s,eye:"calm",lx:s}}}),add("chew","Thinking","Chews it over",{len:96,pose:f=>({...breathe(f),chew:chewing(f),cheek:f%8<4?1:0,ly:-1,
lx:f%48<24?-1:1,eye:"open",ha:4}),held:stalk});let KEYS=[-1,5,2,7],typing=(f,n)=>{let i=Math.floor(f/n),g=f%n/n,a2=KEYS[i%4],b=KEYS[(i+1)%4];return{free:1,bx:lerp3(a2,b,g),by2:53,up:6*
arc(g),bf:b<a2?1:-1}};add("work","Writing the answer","The bird types",{bg:(d,f)=>laptop(d,-11,55,1,f,1),pose:f=>({...breathe(f),...typing(f,6),lx:-1,ly:1,hy:2,ha:-4,eye:"calm"})}),
add("rush","Writing the answer","The bird types faster",{bg:(d,f)=>{laptop(d,-11,55,1,f,1)},pose:f=>({...typing(f,4),flap:beat(f),beye:"mad",lx:-1,ly:1,hy:2,ha:-4,eye:"open"}),fx:(d,f)=>{
for(let i=0;i<4;i++){let k=(f+i*3)%12;k<8&&raw(d,-6+i*37%13-k*.6,46-k*2,["#8fd6ff","#ffd166","#b496f5",WHITE][i])}}}),add("scribe","Writing the answer","The bird takes notes",{bg:(d,f)=>{
part(d,l=>poly(l,[[-13,55.9],[9,55.9],[12,51],[-10,51]]),["#d9cfae",PAPER,WHITE],{tidy:!1});let n=f/48*3;for(let i=0;i<3;i++){let k=clamp2(n-i);k>0&&line2(d,7-i,52+i,7-i-15*k,52+i,
"#8f8bb8")}},pose:f=>{let n=f/16%1,i=Math.floor(f/16),t=n<.85?n/.85:1-(n-.85)/.15;return{...breathe(f),free:1,bx:17-15*t,by2:53+i,up:Math.abs(Math.sin(f*1.2))*1.2,ba:-10,bf:1,lx:-1,
ly:1,hy:1,eye:"calm"}},fx:(d,f,P)=>{let x=P.bx-9,y=P.by2-4;line2(d,x-3,y+4,x+3,y-6,"#ffb02e",2),raw(d,x-3,y+4,INK3),raw(d,x+3,y-7,"#ff9db0")}}),add("read","Using tools","Looks it u\
p",{bg:(d,f,P)=>book(d,-2,56,clamp2(Math.min(P._.age,P._.left)/7),f),pose:f=>({hy:5,ha:-8,hx:-1+wave(f,2),lx:-Math.sign(wave(f,2)),ly:1,eye:"calm",ba:-14})}),add("sniff","Using too\
ls","Follows his nose",{len:48,speed:.6,pose:f=>({...step(f,.6,24,3),hy:9,hx:-2,ha:-10+(f%6<3?2:0),lx:-1,ly:1,eye:"open",ba:-10}),fx:(d,f,P)=>{let[x,y]=spot(P,9,34);for(let i=0;i<3;i++){
let k=(f+i*8)%24;k<18&&raw(d,x-14+k*.7,y+4-i*3+Math.sin(k/2+i)*1.5,"#cfc8ff")}}}),add("dig","Using tools","The bird looks behind him",{len:96,pose:f=>{let k=bump(f,2,14,82,94),u=bump(
f,10,16,80,84);return{...breathe(f),free:k,bx:46,by2:lerp3(12,44,u),bz:f>10&&f<83?"under":0,flap:k>.02&&u<.9?beat(f):0,bf:f<14?-1:1,lx:1,ly:f%24<14?-1:0,eye:f>16&&f<82?"open":"calm"}},
bg:(d,f)=>{["sock","key","shoe","ball"].forEach((it,i)=>{let k=(f-18-i*15)/18;k>0&&k<1&&inFrame(lerp3(44,54,k),46-48*arc(k),0,0,-4,()=>ITEMS[it](d,0,0))})}}),add("wave","Needs you",
"The bird waves",{pose:f=>({...breathe(f),face:0,flap:.5+.5*Math.sin(TAU2*f/8),up:2*Math.abs(Math.sin(TAU2*f/24)),beye:"happy",eye:f>30&&f<34?"shut":"calm"})}),add("ask","Needs you",
"Has a question",{pose:f=>({...breathe(f),ha:6*flip(f,24,8),ba:-16*flip(f,24,8),eye:"open"}),fx:d=>bubble(d,50,-6,11,11,(x,y)=>word(d,x+4,y+3,"?","#5b55a0"),1,0)}),add("knock","Nee\
ds you","Nose against the glass",{len:64,pose:f=>{let k=bump(f,6,12,40,48);return{face:0,hy:4*k,hx:-2*k,sq:k,eye:k>.5&&f<36?"open":"calm",lx:k>.5?flip(f,10):0,chew:0,ba:-20*k}},fx:(d,f)=>{
let k=f-12;if(k>=0&&k<6)for(let[i,j]of[[-14,0],[14,0],[-11,8],[11,8]])raw(d,25+i*(1+k*.08),38+j*(1+k*.08),WHITE);if(f>14&&f<40&&ramp(f,14,20)*(1-ramp(f,34,40))>.5)for(let x of[-1,1])
for(let i=0;i<3;i++)raw(d,24.5+x*(12+i),41+i%2,"#dcd8f0")}}),add("hey","Needs you","The bird calls you",{len:56,pose:f=>{let k=bump(f,6,10,38,44);return{bo:k*(f%10<7?1:.2),flap:k*.9,
ba:16*k,beye:k>.3?"mad":"open",ear:-2*k,eye:k>.3?"shut":"calm",hy:k}},fx:(d,f)=>shout3(d,-10,4,"HEY!",Math.min(ramp(f,8,12),1-ramp(f,40,46)))}),add("party","Done","Goes completely \
wild",{len:64,once:1,pose:f=>{let k=bump(f,4,10,48,58),a2=f/3;return{...away2(f,k,34+26*Math.sin(a2/1.6),6+8*Math.sin(a2),{fly:1,bf:Math.cos(a2/1.6)<0?1:-1,beye:"happy",bo:1}),eye:f>
30&&f<34?"shut":"calm",chew:f>36&&f<54&&f%8<4?1:0}},fx:(d,f)=>{confetti(d,f,6,10,8),confetti(d,f,64,8,20),confetti(d,f,34,-6,32)}}),add("dance","Done","Dances, by his standards",{pose:f=>{
let s=wave(f,4);return{lean:4*s,f1y:Math.min(0,4*s),f4y:Math.min(0,4*s),f2y:Math.min(0,-4*s),f3y:Math.min(0,-4*s),ha:-5*s,ba:18*s,up:2*Math.abs(s),flap:.4*Math.abs(s),eye:"happy",beye:"\
happy"}},fx:(d,f)=>{notes(d,f,0,26,1),notes(d,f+24,68,22,1)}}),add("proud","Done","The bird takes a bow",{len:72,once:1,pose:f=>{let b=[10,26,42].map(s=>bump(f,s,s+4,s+7,s+11)).reduce(
(a2,c)=>Math.max(a2,c)),k=bump(f,2,8,56,66);return{flap:.95*k*(1-b*.5),ba:-34*b+8*k,beye:"happy",ly:-1,eye:k>.5?"open":"calm",bf:1}},fx:(d,f)=>{f>6&&f<64&&twinkle(d,f,[[8,6,0],[44,
-2,14],[58,14,28]])}}),add("faint","Something failed","Falls over",{len:72,once:1,pose:(f,o)=>{let k=go(f,8,20),b=go(f,56,70),q=k*(1-b);return{rot:176*DEG*q,dy:-5*q-(hatted(o)?3*q:
0)-9*Math.sin(Math.PI*k)*(1-b)-9*Math.sin(Math.PI*b),hy:6*q,f1x:2*q,eye:f<2?"calm":f<9?"wide":f<60?"x":"calm",...away2(f,bump(f,6,14,58,68),40,keys(f,[6,6],[18,8],[26,27],[54,27],[
60,6]),{flap:f>6&&f<25||f>54&&f<68?beat(f):0,ba:f>30&&f<50&&f%10<5?-24:0,beye:f>3&&f<66?"wide":"open"})}},fx:(d,f)=>dust(d,f-20,38,20)}),add("dizzy","Something failed","Sees stars",
{pose:f=>({by:1,lean:3*wave(f,2),hx:2*wave(f,2),ha:6*wave(f,2,.2),eye:"x",beye:"x",ba:-14*wave(f,2),open:.2}),fx:(d,f,P)=>{let[x,y]=spot(P,26,10);stars3(d,f,x,y-3,13)}}),add("sulk",
"Something failed","Lies down about it",{len:96,pose:f=>{let p=f>20&&f<60&&f%12<6;return{...LIE,by:4,hy:11,hx:-3,sq:f>66&&f<84?2:wave(f,1)>.3?1:0,eye:f>66&&f<80?"shut":"sad",bf:1,ba:p?
-26:-6,flap:p?.3:0,beye:"open"}},fx:(d,f)=>{let k=f-68;k>0&&k<14&&ell(d,2-k*.7,52-k*.15,1.4+k*.1,1+k*.08,k>9?"#7d788f":DUSTY)}}),add("oops","Something failed","The bird can't watch",
{len:72,once:1,pose:f=>{let k=bump(f,8,14,56,66),n=k>.9?Math.sin(f*.9):0;return{flap:.34*k,ba:-16*k+7*n,beye:k>.4?"shut":f>1&&f<60?"wide":"open",eye:f>1&&f<10?"wide":f>28&&f<40?"sh\
ut":"calm",hy:2*bump(f,26,32,40,48),sq:bump(f,26,32,40,48)}}}),add("sleep","Asleep","Fast asleep, both of them",{len:96,pose:f=>{let s=wave(f/2,2)>.2?1:0;return{...LIE,by:4,hy:10+s,
hx:-2,sq:s,eye:"shut",beye:"shut",ba:-5}},fx:(d,f,P)=>{let[x,y]=spot(P,14,18);zz(d,f%48,x-4,y-2)}}),add("bathnap","Asleep","Sleeps flat out",{len:96,pose:f=>({by:5,sq:wave(f/2,2)>.2?
1:0,hy:11,hx:-5,f1x:-9,f3x:-10,f2x:7,f4x:8,ear:f>40&&f<46?f%2:0,eye:"shut",beye:"shut",back:1}),fx:(d,f)=>zz(d,f%48,6,30)}),add("wake","Waking up","The bird wakes him",{len:64,once:1,
pose:f=>{let k=1-go(f,34,48),p=[6,13,20,27].some(s=>f>=s&&f<s+3);return{...pose({...LIE,by:4,hy:10,hx:-2},k),ba:p?-40:0,ear:p?1:0,beye:"open",eye:f<28?"shut":f<34?"wide":f<40?"shut":
"calm",flap:bump(f,34,38,46,52)*.8}}}),add("stretch","Waking up","Has a long stretch",{len:72,once:1,pose:f=>{let k=1-go(f,4,14),a2=bump(f,14,24,36,46),b=bump(f,44,52,58,68);return{
...pose({...LIE,by:4,hy:10,hx:-2},k),lean:-11*a2+6*b,f1x:-4*k-7*a2,f3x:-4*k-8*a2,f2x:5*b,ha:10*a2+8*b,open:.9*a2,eye:k>.3||a2>.3||b>.3?"shut":"calm",beye:f<12?"shut":"open",flap:b*
.9}}}),add("hearts","You click","Likes you",{once:1,pose:f=>{let k=bump(f,2,8,34,44);return{face:1-k,eye:k>.5?"happy":"calm",beye:k>.5?"happy":"open",ba:8*k*Math.sin(f/2)}},fx:(d,f)=>hearts(
d,f,8,8,3)}),add("nuzzle","You click","Leans in",{once:1,pose:f=>{let k=bump(f,2,10,34,44);return{hx:(-5+1.4*Math.sin(f/2.5))*k,ha:7*k,lean:2*k,eye:k>.4?"happy":"calm"}},fx:(d,f)=>hearts(
d,f,0,18,2,12)}),add("peck","You click","A kiss from the bird",{len:56,once:1,pose:f=>{let k=bump(f,4,14,32,44);return{...away2(f,k,6,25,{fly:1,bf:-1,beye:"happy"}),ba:10*bump(f,16,
19,22,26),eye:f>17&&f<40?"happy":k>.3?"open":"calm",lx:-1}},fx:(d,f)=>{f>18&&hearts(d,f,0,14,2,19,6)}}),add("giggle","You keep clicking","Shakes the bird off",{len:72,once:1,pose:f=>{
let k=bump(f,0,4,18,24),s=Math.sin(f*2.2)*k,x=keys(f,[8,24],[20,-4]),y=f<20?lerp3(18,55,ramp(f,8,20)**2)-6*arc(ramp(f,8,20)):55,h=bump(f,8,9,48,62);return{lean:2*s,hx:2*s,ha:3*s,ear:Math.
round(2*s),eye:k>.3?"happy":f>22&&f<46?"open":"calm",lx:-1,ly:1,free:h,bx:x,by2:y,ba:f>8&&f<20?-(f-8)*30:0,flap:f>8&&f<20||f>48&&f<62?beat(f):0,bf:f>24&&f<62?-1:1,beye:f<2?"open":f<
20?"wide":f<24?"x":f<60?"mad":"open",bo:f>30&&f<46&&f%6<3?1:0}},fx:(d,f)=>dust(d,f-20,-4,4)}),add("sit","You keep clicking","Sits down. End of discussion.",{len:64,once:1,pose:f=>{
let k=bump(f,2,8,50,60);return{...pose(LIE,k),hy:3*k,eye:k>.5&&f<24?"mad":"calm",beye:k>.5?"mad":"open",chew:f>26&&f<48&&f%8<4?1:0,up:4*bump(f,6,8,9,12)}},fx:(d,f)=>dust(d,f-7,40,18)}),
add("drag","You pick it up","Lets it happen",{pose:f=>({dy:-9,rot:3*DEG*wave(f,1),f1y:2+wave(f,2),f2y:2-wave(f,2),f3y:2-wave(f,2),f4y:2+wave(f,2),f1x:wave(f,1),f2x:wave(f,1),hy:1,eye:f>
30&&f<34?"shut":"calm",up:4+2*wave(f,4),flap:beat(f),beye:"wide",noshadow:1})}),add("fall","You pick it up","Falls, calmly",{pose:f=>({dy:-8,rot:-5*DEG,f1y:1,f2y:1,f3y:1,f1x:-2,f2x:2,
f3x:-3,f4x:3,ear:-1-(f%4<2?1:0),eye:"calm",up:9+(f%4<2?1:0),flap:1.1,bo:1,beye:"wide",noshadow:1})}),add("land","You pick it up","Lands like a sack",{len:56,once:1,pose:f=>{let k=1-
go(f,16,28);return{dy:f<2?-4:0,by:4*k,hy:10*k,hx:-3*k,f1x:-8*k,f3x:-9*k,f2x:6*k,f4x:7*k,sq:1.6*k,eye:f<14?"shut":"calm",free:0,up:f<14?lerp3(18,0,ease2(f/14)):0,flap:f<14?beat(f):0,
beye:"open"}},fx:(d,f)=>dust(d,f-1,36,22)}),add("walk","Getting around","Strolls along",{speed:1,pose:f=>({...step(f,1,16,3),by:f%8<2?1:0,ha:2*wave(f,3),ba:-4*wave(f,3),eye:f>40&&f<
43?"shut":"calm"})}),add("run","Getting around","Gallops",{speed:2.8,pose:f=>{let c=Math.cos(TAU2*f/12);return{...gallop(f,2.8,12,5),hx:-2,ear:-1,eye:"open",up:2+2*Math.max(0,c),flap:.9,
beye:"wide"}},fx:(d,f)=>{for(let o of[0,6]){let k=(f+o)%12;k<7&&ell(d,60+k*2.4,54-k*.4,2-k*.2,2-k*.2,DUSTY)}}});let bush=(d,x,y)=>{part(d,l=>{for(let[i,j,r2]of[[-7,-3,4],[-2,-6,5],
[5,-5,5],[10,-3,4]])ell(l,x+i,y+j,r2,r2)},GREEN,{n:2});for(let[i,j]of[[-4,-6],[2,-4],[7,-6],[10,-2]])rect(d,x+i,y+j,2,1,GREEN[2])};add("sneak","Getting around","Nobody will notice",
{speed:.5,pose:f=>({...step(f,.5,24,2),by:2,hy:6,hx:-2,eye:"open",lx:f<24?-1:1,back:1,beye:"open",onbush:1,ba:-8}),fx:(d,f,P,o)=>{if(hatted(o))return;let[x,y]=spot(P,26,23);bush(d,
x,y)}}),add("swim","Getting around","Swims",{speed:.9,keep:1,pose:f=>({dy:15,hy:1+(wave(f,2)>0?1:0),ha:4,eye:"calm",noshadow:1,ba:4*wave(f,2)}),post:(d,f)=>{pond(d,1,49,f);for(let s of[
0,12]){let k=(f+s)%24;line2(d,4-k*.5,51+(s?2:0),8+k*.3,51+(s?2:0),"#c8ecff")}return d}}),add("float","Getting around","Floats along",{speed:1.4,pose:f=>({dy:1+(wave(f,2)>0?1:0),ha:4,
eye:"calm",noshadow:1,ba:4*wave(f,2),f1x:3*wave(f,3),f2x:-3*wave(f,3),f3x:-3*wave(f,3),f4x:3*wave(f,3)})}),add("jump","Getting around","Jumps, somehow",{len:36,once:1,pose:f=>{let j=f>
7&&f<23?arc((f-7)/16):0,c=bump(f,0,5,6,8)+bump(f,22,24,25,33);return{by:3*c,hy:2*c,dy:-18*j,lean:f<15?8*j:-5*j,f1y:j,f2x:5*j,f4x:5*j,f1x:-4*j,f3x:-4*j,eye:j?"open":"calm",up:7*bump(
f,14,20,24,32),flap:f>13&&f<32?beat(f):0,beye:"open"}},fx:(d,f)=>dust(d,f-23,38,16)}),add("roof","Getting around","Enjoys the view",{len:96,pose:f=>({...LIE,hy:4,...breathe(f),face:keys(
f,[0,1],[30,1],[36,0],[70,0],[76,1]),ly:1,eye:f>50&&f<54?"shut":"calm",ba:-12})}),add("peek","Getting around","Peeks round the corner",{len:96,pose:f=>{let k=bump(f,8,20,70,82);return{
hx:lerp3(3,-5,k),hy:1,by:0,eye:k>.5?"open":"calm",lx:k>.8?flip(f,14):0,ba:-14*k}}});let inMouth=(n,dy=6)=>(d,f,P,o)=>{let[x,y]=tip(P);ITEMS[o?.item||n]?.(d,x-1,Math.min(55,y+dy))};
add("carry","Bringing you things","Brings you something",{speed:1,pose:f=>({...A.walk.pose(f),ba:-10}),held:inMouth("gift",9)});let PUT={hx:-4,hy:8,ha:-4};add("give","Bringing you \
things","Puts it down for you",{len:56,once:1,keep:1,pose:f=>{let k=bump(f,4,14,22,32);return{...pose(PUT,k),open:f>14&&f<24?.4:0,eye:f>36&&f<40?"shut":"calm",ba:-10}},held:(d,f,P,o)=>{
f<17&&inMouth("gift",9)(d,f,P,o)},fx:(d,f,P,o)=>{f>16&&ITEMS[o?.item||"gift"](d,4,55)}}),add("take","Bringing you things","Picks it up",{len:32,once:1,keep:1,pose:f=>{let k=bump(f,
2,12,16,28);return{...pose(PUT,k),open:f>7&&f<15?.5:0,ba:-10}},held:(d,f,P,o)=>{f>14&&inMouth("gift",9)(d,f,P,o)},fx:(d,f,P,o)=>{f<15&&ITEMS[o?.item||"gift"](d,4,55)}});let BITES=[
8,28,48],meal=(id,name,item,crumb)=>add(id,"Eating",name,{len:96,once:1,item,back:"gone",at:[3,55],high:9,pose:f=>{let n=BITES.map(s=>bump(f,s-6,s-1,s+1,s+6)).reduce((a2,b)=>Math.max(
a2,b)),c=BITES.some(s=>f>s+3&&f<s+15)||f>58&&f<74;return{...pose({hx:-4,hy:9,ha:-6},n),open:n>.5?.7:0,chew:c&&f%6<3?1:0,cheek:c?1:0,eye:f>60&&f<90?"happy":"calm",ly:1,lx:-1,ba:-10,
beye:f>76?"happy":"open"}},fx:(d,f)=>{bitten(d,item,3,55,f<8?1:f<28?.68:f<48?.36:0);for(let s of BITES){let k=f-s;if(k>=0&&k<7)for(let i of[-1,0,1])raw(d,6+i*(2+k),50-5*arc(k/7)+k*
.6,crumb)}}});ITEMS.gone=()=>{},meal("eat","Eats a slice of melon","melon","#ff5f6d"),meal("eat-corn","Eats a corn cob","corn","#ffc94d"),meal("eat-grass","Eats grass","grass","#46\
b06a"),meal("eat-yuzu","Eats a yuzu","yuzu","#ffb02e"),ITEMS.tea=(d,x,y)=>{part(d,l=>blob(l,[[x-6,y-6],[x+6,y-6],[x+5,y-1],[x+3,y+.9],[x-3,y+.9],[x-5,y-1]]),["#5f7f78","#8fb5a8","#\
c4ded2"],{tidy:!1}),rect(d,x-5,y-6,10,1,"#8dc063")},add("drink","Eating","Has a bowl of tea",{len:96,once:1,item:"tea",at:[4,55],high:7,pose:f=>{let n=bump(f,6,14,26,34)+bump(f,44,
52,62,70);return{...pose({hx:-3,hy:9,ha:-4},n),eye:n>.4||f>74?f>74&&f<90?"happy":"shut":"calm",ba:-10}},fx:(d,f)=>{ITEMS.tea(d,4,55),steam3(d,f,4,47,2,5)}}),add("hungry","Hungry","\
Dreams of melon",{len:96,pose:f=>{let g=f>30&&f<76;return{...breathe(f),chew:g&&f%8<4?1:0,cheek:g&&f%8<4?1:0,lx:1,ly:-1,eye:g?"happy":"calm",bf:f>10&&f<84?-1:1}},fx:(d,f)=>{let k=Math.
min(ramp(f,2,9),1-ramp(f,86,93));bubble(d,46,-10,21,13,(x,y)=>ITEMS.melon(d,x+10,y+10),k,0)}}),add("tummy","Hungry","His tummy rumbles",{len:64,pose:f=>{let r2=f>8&&f<34,s=r2?Math.
sin(f*2.4):0;return{sq:s>0?1:0,dx:r2?Math.round(s*.8):0,up:r2?3*Math.abs(s):0,flap:r2?.5:0,beye:r2?"wide":"open",bf:f>36&&f<56?-1:1,ba:f>36&&f<56?22:0,eye:r2?"open":"calm",lx:1,ly:1}},
fx:(d,f)=>{for(let s of[8,16,24]){let k=f-s;if(k>=0&&k<7)for(let[x,y]of[[64+k,40],[59+k,26-k*.6]])art(d,x,y,["#..",".#.","..#",".#.","#.."],{"#":"#ffd166"})}}}),add("wilt","Hungry",
"Too weak to stand, allegedly",{len:96,once:1,pose:f=>{let k=bump(f,4,16,78,90),p=bump(f,48,50,62,64);return{by:5*k,hy:11*k,hx:-5*k,f1x:-9*k,f3x:-10*k,f2x:7*k,f4x:8*k,sq:k,lx:p>.5?
-1:0,eye:k>.5?p>.5?"open":"shut":"calm",flap:.5*bump(f,22,26,44,48)*(f%8<4?1:.3),ba:12*bump(f,22,26,44,48),beye:f>22&&f<48?"shut":(p>.5,"open")}},fx:(d,f)=>{if(dust(d,f-14,38,24),f>
24&&f<48){let k=(f-24)%12;drop(d,28,37+k*.7)}}}),add("tempted","Hungry","Looks at the bird for too long",{len:112,once:1,pose:(f,o)=>{let k=bump(f,30,42,88,104),m=bump(f,48,54,62,72);
return{...away2(f,k,62,8,{fly:1,bf:1,beye:f>18&&f<100?"wide":"open"}),lx:f<34?0:1,ly:f>8&&f<92?-1:0,ha:7*bump(f,8,14,44,50)+10*m,open:m,eye:m>.3?"shut":f>8&&f<92?"open":"calm",chew:f>
14&&f<28&&f%8<4?1:0}},fx:(d,f,P)=>{if(f>16&&f<32){let[x,y]=birdAt(P,P.o||{});drop(d,x+9,y-8+(f-16)*.4)}}}),add("bowl","Hungry","Presents his empty bowl",{len:64,bg:(d,f)=>{let k=[6,
16,26].map(s=>f>=s&&f<s+7?arc((f-s)/7):0).reduce((a2,b)=>a2+b);part(d,l=>poly(l,[[-8,50-k*3],[8,50-k*3],[5,55.9-k*3],[-5,55.9-k*3]]),REDS,{tidy:!1}),rect(d,-6,50-k*3,13,1,INK3)},pose:f=>{
let k=[6,16,26].map(s=>f>=s-3&&f<s+5?arc((f-s+3)/8):0).reduce((a2,b)=>a2+b),l=bump(f,36,42,54,62);return{hx:-2,hy:6+3*k-5*l,ha:-4,face:1-l,eye:l>.5?"open":"calm",beye:"open",ba:-12*
(1-l)}}}),add("full","Looking after him","Full and happy",{len:96,pose:f=>{let p=f>30&&f<66&&f%12<6;return{...LIE,sq:wave(f/2,2)>.2?0:1,eye:"happy",back:1,bf:1,ba:p?-20:0,flap:p?.3:
0,beye:"happy"}}}),add("ball","Looking after him","Keeps the ball up",{len:96,once:1,keep:1,pose:f=>{let n=[16,40,64].map(s=>bump(f,s-3,s,s+1,s+6)).reduce((a2,b)=>Math.max(a2,b));return{
hy:2-5*n,ha:9*n,eye:"open",ly:-1,lx:-1,back:bump(f,0,8,84,94),beye:"happy",flap:f>66&&f<82?.8*Math.abs(Math.sin(f/2)):0}},fx:(d,f)=>{let T=[[2,55,0,16,10,26,18],[10,26,16,40,10,26,
27],[10,26,40,64,10,26,27],[10,26,64,84,-8,55,20]],t=T.find(t2=>f<t2[3])||T[3],k=ramp(f,t[2],t[3]),x=lerp3(t[0],t[4],k),y=lerp3(t[1],t[5],k*k)-t[6]*arc(k)*(t[2]===64?.7:1),z=ramp(f,
0,5)*(1-ramp(f,88,95));grow(d,z,x,y,l=>ITEMS.ball(l,x,y,f/4))}}),add("grow","Looking after him","Grows a little",{len:56,once:1,pose:f=>{let k=bump(f,4,20,40,52);return{sq:-2*k,hy:-2*
k,ha:6*k,eye:k>.4?"happy":"open",up:5*k,flap:k>.1?beat(f):0,beye:"happy"}},fx:(d,f)=>{for(let i=0;i<8;i++){let k=f-6-i*3;k>0&&k<18&&star(d,38+34*Math.cos(i*2.4),52-k*2.2,k>5&&k<12?
1:0)}confetti(d,f,38,4,28)}}),add("quiet","Looking after him","Keeps quiet",{len:96,pose:f=>({...LIE,hy:4,...breathe(f),eye:f%48<10?"shut":"calm",beye:f%48>20&&f%48<30?"shut":"open"})});
let PILE=[[41,28,0],[55,29,1],[49,19,2]],pileBird=(o,k=1)=>hatted(o)?{free:k,bx:48,by2:8}:{},onBack=(P,x,y)=>{let r2;return still(()=>inAll(P,()=>inBody(P,()=>{r2=at(x,y+P.sq)}))),
r2},climb=(d,P,f,i,a2,b)=>{let[x,y,k]=PILE[i],t=ramp(f,a2,b),[u,v]=onBack(P,x,y);if(t<=0)return;let X=keys(f,[a2,60],[lerp3(a2,b,.35),73],[lerp3(a2,b,.5),73],[b,u]),up=ramp(f,lerp3(
a2,b,.5),b);mirrored(d,X,t<.35,l=>pup(l,X,up>0?lerp3(55,v,up)-16*arc(up):55,f+i*3,{kind:k,walk:t<.4,lie:t>=1}))};add("call","Using subagents","Calls the little ones",{len:84,once:1,
keep:1,pose:(f,o)=>({...pileBird(o,go(f,2,12)),flap:hatted(o)&&f<12?beat(f):0,open:bump(f,4,8,14,18),ha:6*bump(f,4,8,14,18),lx:1,eye:f>18&&f<24?"shut":"calm",sq:[46,60,74].some(s=>f>=
s&&f<s+3)?1:0}),bg:(d,f,P)=>{for(let i of[0,1,2])f<[32,46,60][i]&&climb(d,P,f,i,18+i*14,46+i*14)},fx:(d,f,P)=>{for(let i of[0,1,2])f>=[32,46,60][i]&&climb(d,P,f,i,18+i*14,46+i*14)}});
let piled=(d,f,P,o={})=>PILE.forEach(([x,y,k],i)=>{let[u,v]=onBack(P,x,y);pup(d,u,v-(o.hop?.[i]||0),f,{kind:k,lie:1,shut:o.shut?.[i],open:o.open?.[i]})});add("crew","Using subagent\
s","Gives them a lift",{speed:.8,keep:1,pose:(f,o)=>({...step(f,.8,16,3),...pileBird(o),by:f%8<2?1:0,eye:"calm"}),fx:(d,f,P)=>piled(d,f,P,{shut:[f<24,0,0]})}),add("teach","Using su\
bagents","Listens to all of them",{len:72,keep:1,pose:(f,o)=>({...pileBird(o),lx:1,ly:-1,ear:f%24<6&&f%2?1:0,eye:f>60&&f<64?"shut":"calm"}),fx:(d,f,P)=>{let n=Math.floor(f/24),on=f%
24>4&&f%24<16;piled(d,f,P,{open:[0,1,2].map(i=>on&&i===n),hop:[0,1,2].map(i=>on&&i===n&&f%6<3?1:0)})}}),add("thanks","Using subagents","They slide down",{len:72,once:1,keep:1,pose:(f,o)=>({
...pileBird(o,1-go(f,56,70)),lean:5*bump(f,4,12,44,54),eye:"happy",lx:1}),bg:(d,f,P)=>slide(d,f,P,1),fx:(d,f,P)=>slide(d,f,P,0)});let slide=(d,f,P,behind)=>[2,1,0].forEach((i,n)=>{
let[x,y,k]=PILE[i],a2=8+n*12,t=ramp(f,a2,a2+14),w=ramp(f,a2+14,a2+28),[u,v]=onBack(P,x,y);if(w>=1||w>0!=!!behind)return;let X=w>0?lerp3(74,46,w):lerp3(u,74,t);pup(d,X,w>0?55:lerp3(
v,55,t*t)-4*arc(t),f,{kind:k,lie:t<1,walk:w>0})}),tub2=(d,f,k)=>{grow(d,k,37,57,l=>{part(l,m=>poly(m,[[1,42],[72,42],[69,57],[4,57]]),WOOD2,{n:2,tidy:!1});for(let i=1;i<8;i++)line2(
l,1+i*9,45,3+i*8.6,56,WOOD2[0]);for(let y of[46,53])rect(l,2+(y>50?1:0),y,y>50?67:69,1,"#c9a24a");rect(l,2,41,70,1,"#a9e0ea");for(let i=0;i<5;i++)rect(l,6+i*14+Math.round(2*wave(f,
1,i*.2)),41,5,1,WHITE)})},towel=(d,x,y)=>part(d,l=>{rect(l,x-6,y-3,12,4),rect(l,x-6,y-5,12,1)},["#c9cbe6",WHITE,WHITE],{tidy:!1}),bathing=(f,o,k)=>({by:3*k,hy:2*k,back:0,...k>0?{free:k,
bx:57,by2:40+Math.round(wave(f,2))}:{}});add("bath","Being a capybara","A hot bath",{len:144,once:1,keep:1,pose:(f,o)=>{let j=f>12&&f<26?arc((f-12)/14):f>118&&f<132?arc((f-118)/14):
0,k=bump(f,24,32,108,118);return{...bathing(f,o,k),dy:-10*j,flap:k>.02&&k<.95?beat(f):0,eye:k>.6?f>70&&f<100?"shut":"happy":"calm",beye:k>.9?"happy":"open",sq:0}},bg:(d,f)=>{f>28&&
f<114&&(steam3(d,f,18,16,2,40),steam3(d,f+20,64,24,1))},fx:(d,f,P,o)=>{if(tub2(d,f,go(f,0,12)*(1-go(f,132,143))),f>30&&f<114)for(let[x,s2]of[[2,0],[68,3]]){let y=43+Math.round(wave(
f,2,s2*.1));grow(d,ramp(f,30,36)*(1-ramp(f,108,114)),x,y,l=>ITEMS.yuzu(l,x,y))}if(!hatted(o)&&!hatOf(o)){let[x,y]=spot(P,26,21),k=bump(f,40,48,100,106);k>0&&grow(d,k,x,y,l=>towel(l,
x,y))}let s=f-25;if(s>0&&s<9)for(let i of[-1,1])for(let j of[1,2])drop(d,37+i*(20+j*6+s),40-12*arc(s/9)/j)}}),add("soak","Being a capybara","Never getting out",{len:96,keep:1,pose:(f,o)=>({
...bathing(f,o,1),eye:f<60?"shut":"happy",beye:"happy"}),bg:(d,f)=>{steam3(d,f%48,18,16,2,40),steam3(d,(f+20)%48,64,24,1)},fx:(d,f,P,o)=>{tub2(d,f,1);for(let[x,s]of[[2,0],[68,3]])ITEMS.
yuzu(d,x,43+Math.round(wave(f,2,s*.1)));if(!hatted(o)&&!hatOf(o)){let[x,y]=spot(P,26,21);towel(d,x,y)}}}),add("yuzus","Being a capybara","The bird builds a tower",{len:176,once:1,keep:1,
pose:(f,o)=>{let T=[0,1,2,3],n=T.find(i=>f>=6+i*26&&f<32+i*26),base=hatted(o)?27:20,hx=hatted(o)?50:27,R=hatted(o)?68:47,q={free:bump(f,0,6,158,172),bx:R,by2:14,flap:beat(f)};if(n!==
void 0){let g=f-6-n*26,top=base-n*6;q={...q,bx:keys(g,[0,R],[10,R],[18,hx],[21,hx],[26,R]),by2:keys(g,[0,14],[5,44],[7,44],[12,4-n*1],[18,top-7],[21,top-7],[26,14]),bz:g>3&&g<9?"un\
der":0,bf:g<20&&g>8?1:-1}}let w=f>110&&f<134?Math.sin(f/2)*ramp(f,110,134):0;return q.by2<0&&(q.flap=Math.min(q.flap,.55)),{...q,eye:f>110&&f<146?"open":"calm",ly:-1,lx:0,dx:2*w,beye:f>
116?"wide":"open",hat:0}},bg:()=>{},fx:(d,f,P,o)=>{let base=hatted(o)?27:20,k0=f-134;for(let i=0;i<4;i++){let g=f-6-i*26,hx=hatted(o)?onBack(P,50,26)[0]:spot(P,27,20)[0];if(g<7)continue;
let x,y;if(g<18){if(P.bz==="under")continue;x=P.bx,y=Math.min(P.by2+7,55)}else x=hx+(f>110?Math.sin(f/2)*ramp(f,110,134)*(i+1)*.8:0),y=base-i*6+1;if(k0>0){let t=Math.min(1,k0/16),s=i%
2?1:-1;x=lerp3(x,[-6,72,4,80][i],t),y=lerp3(y,55,t*t)-10*arc(t)}let z=1-ramp(f,160,174);grow(d,z,x,y,l=>ITEMS.yuzu(l,x,y))}}}),add("sneeze","Being a capybara","Sneezes the bird awa\
y",{len:80,once:1,pose:f=>{let k=bump(f,4,18,19,21),s=bump(f,19,21,25,34),b=bump(f,20,28,56,72);return{ha:12*k-10*s,hy:4*s-2*k,open:.7*k+s,eye:f>6&&f<26?"shut":f<50&&f>25?"open":"c\
alm",lx:f>40?1:0,dx:4*s,ear:2*s,...away2(f,b,keys(f,[20,40],[30,76],[44,74]),keys(f,[20,6],[30,20],[44,14]),{fly:1,ba:f>19&&f<34?(f-19)*24:0,bf:1,beye:f<36?"x":"mad",bo:f>40&&f<54?
1:0})}},fx:(d,f)=>{let k=f-20;if(k>=0&&k<10)for(let i=0;i<9;i++)raw(d,6-k*(1.2+hash(i)),40+(i-4)*(1+k*.35),i%2?WHITE:"#a9d1ff")}}),add("ride","Being a capybara","A frog wants a lif\
t",{len:112,speed:0,once:1,keep:1,pose:f=>({...breathe(f),back:0,eye:f>30&&f<34||f>66&&f<70?"shut":"calm",lx:1,bf:f>20&&f<100?-1:1,beye:f>28&&f<50?"wide":"open"}),fx:(d,f,P,o)=>{let[
u,v]=onBack(P,hatted(o)?40:48,27),hop2=(a2,b)=>ramp(f,a2,b),k=ramp(f,0,6)*(1-ramp(f,104,111)),x=76,y=55;if(f>14){let t=hop2(14,26);x=lerp3(76,u,t),y=lerp3(55,v,t)-18*arc(t)}if(f>86){
let t=hop2(86,98);x=lerp3(u,76,t),y=lerp3(v,55,t)-14*arc(t)}let c=f>44&&f<80&&f%12<6;grow(d,k,x,y,l=>frog(l,x,y,c))}});let FIRE=[["#dc3a1a",8],["#ff7a1f",6],["#ffc94d",3.4],["#fff2\
c0",1.4]];add("boom",EGG,"Never looks back",{len:128,once:1,keep:1,pose:(f,o)=>{let on=ramp(f,8,16)*(1-ramp(f,114,122)),w=f>20&&f<92;return{...w?step(f,1,16,3):{},dx:-8*go(f,20,60)+
8*go(f,96,122),shades:Math.max(on,0),birdshades:on>.9,eye:"calm",hy:0,ear:f>56&&f<66?f%2?-2:-1:0,ba:f>56&&f<62?-10:0,beye:"open",by:w&&f%8<2?1:0,chew:f>78&&f<100&&f%8<4?1:0}},bg:(d,f)=>{
let g=ramp(f,0,8);if(f<54){grow(d,g,74,55,l=>{part(l,m=>ell(m,74,50,6,5.6),["#23253a","#3a3e5c","#62688f"],{n:2}),rect(l,73,43,3,2,"#62688f"),line2(l,75,42,78,38+f/14,WOOD2[2]),f>14&&
star(l,78,38+f/14,f%4<2?2:1)});return}let k=f-54;if(k<26)for(let[c,r2]of FIRE){let z=(k<6?ease2(k/6):1-.9*ramp(k,10,26))*r2*2.5;if(z>1){let p=[];for(let i=0;i<18;i++){let a2=i*TAU2/
18,q=z*(i%2?1:.76+.1*Math.sin(k+i));p.push([66+Math.cos(a2)*q*1.1,38+Math.sin(a2)*q])}part(d,l=>poly(l,p),[c],{ink:c===FIRE[0][0]?INK3:null})}}for(let i=0;i<9;i++){let t=(k-2)/24;if(t>
0&&t<1){let a2=i*TAU2/9+.3;rect(d,66+Math.cos(a2)*34*t,Math.min(54,38+Math.sin(a2)*30*t+24*t*t),2,2,i%3?"#ff7a1f":"#3a3742")}}for(let i=0;i<5;i++){let t=(k-10-i*3)/34,r2=5.4*Math.sin(
Math.PI*Math.min(1,.25+t*.75))+.4;t>0&&t<1&&ell(d,66+[0,8,-6,5,-3][i]*(.4+t*.6)+2*Math.sin(t*7+i*2),46-t*42,r2,r2*.9,i%2?"#5d5967":"#4a4654")}}}),add("fine",EGG,"Everything is fine",
{len:144,once:1,keep:1,pose:(f,o)=>{let k=bump(f,14,24,116,128),s=bump(f,60,68,82,90),a2=f/4;return{...pose(LIE,bump(f,6,14,128,140)),hx:-2*s,hy:4+3*s-4*(1-bump(f,6,14,128,140)),eye:s>
.4?"shut":f>94&&f<112?"happy":"calm",...away2(f,k,38+34*Math.sin(a2/1.7),8+5*Math.sin(a2*1.3),{fly:1,bf:Math.cos(a2/1.7)<0?1:-1,bo:f%8<5?1:0,beye:k>.2?"wide":"open"})}},bg:(d,f)=>{
let k=go(f,12,30)*(1-go(f,112,130));if(k>.1)for(let[x,h,w,o]of[[-6,24,6,0],[10,34,7,5],[26,42,8,11],[44,46,9,3],[60,38,8,8],[76,28,6,2]])flame(d,f+o,x,55,h*k,w*(.5+.5*k));k>.5&&smoke(
d,f,30,2)},fx:(d,f,P)=>{let g=ramp(f,0,10)*(1-ramp(f,134,143)),k=go(f,16,32)*(1-go(f,110,128));if(grow(d,g,1,56,l=>{part(l,m=>{rect(m,-8,49,18,2),rect(m,-6,51,2,5),rect(m,6,51,2,5)},
WOOD2,{tidy:!1}),ITEMS.mug(l,0,48),steam3(l,f,0,40,1)}),k>.1)for(let[x,h,o]of[[-13,12,4],[20,9,9],[66,13,1],[80,18,6]])flame(d,f+o,x,56,h*k,3.4*k+.6)}}),add("bow",EGG,"King of the \
pond",{len:128,once:1,keep:1,pose:f=>{let k=bump(f,14,30,100,114),r2=bump(f,8,18,110,122);return{dy:-9*r2+(r2>.9?Math.round(wave(f,1)):0),lean:7*r2,ha:6*k,eye:k>.7?"shut":"calm",noshadow:r2>
.1?1:0,...away2(f,k,3,23+Math.round(wave(f,1)),{bf:1,ba:8*k,beye:k>.8?"happy":"open",bo:f>56&&f<84?1:0}),flap:k>.95?.95+.06*Math.sin(f):k>.02?beat(f):0,ear:k>.8?-1-(f%6<3?1:0):0}},
bg:(d,f)=>{let k=go(f,8,26)*(1-go(f,106,122));k>.1&&grow(d,k,16,34,l=>{ell(l,16,22,23,23,"#ff9d5c"),ell(l,16,22,20,20,"#ffc078"),ell(l,16,22,15,15,"#ffe0a0")})},fx:(d,f)=>{let r2=bump(
f,6,18,110,124),y=lerp3(62,47,r2);if(ground(d,l=>{part(l,m=>poly(m,[[-10,y-4],[6,y],[74,y],[68,y+14],[10,y+14]]),["#5b3a29","#8a5a3b","#b98154"],{tidy:!1}),line2(l,-4,y+1,70,y+4,WHITE,
1)},57),r2>.9)for(let i=0;i<4;i++){let x=-14+(i*27+f*2)%100;line2(d,x,54+i%2*2,x+6,54+i%2*2,"#7cc7ff")}if(f>34&&f<100)for(let i=0;i<3;i++){let x=(f*3+i*37)%110-15,y2=[-8,12,33][i];
x<74&&line2(d,x,y2,x+7,y2,"#dcd8f088")}}}),add("cub",EGG,"Everything the light touches",{len:144,once:1,keep:1,pose:f=>{let r2=bump(f,6,24,120,138),k=bump(f,26,42,104,118);return{dy:-14*
r2,noshadow:r2>.1?1:0,lean:8*k,ha:20*k,hx:-2*k,eye:k>.8?"shut":"calm",...away2(f,k,keys(f,[26,8],[44,0],[104,0]),keys(f,[26,10],[44,3],[104,3]),{bf:1,ba:6*k,bo:f>62&&f<78?1:0,beye:f>
50&&f<100?"happy":"open"}),flap:k>.95?f>58&&f<84?.9:0:k>.02?beat(f):0}},bg:(d,f)=>{let k=go(f,20,48)*(1-go(f,110,128));if(k>.1){let y=lerp3(40,14,k);grow(d,Math.min(1,k*1.4),8,y,l=>{
for(let i=0;i<12;i++){let a2=i*TAU2/12+f/60;line2(l,8+Math.cos(a2)*17,y+Math.sin(a2)*17,8+Math.cos(a2)*(20+i%2*2),y+Math.sin(a2)*(20+i%2*2),"#ffc94d",2)}ell(l,8,y,15,15,"#ffb545"),
ell(l,8,y,12,12,"#ffd97a")})}},fx:(d,f)=>{let r2=bump(f,4,24,120,140),y=lerp3(60,42,r2);ground(d,l=>{part(l,m=>poly(m,[[8,y],[22,y-1],[66,y],[76,58],[30,58],[24,y+9]]),["#6b5a4a","\
#94806a","#bca78c"],{n:2,tidy:!1}),line2(l,40,y+5,50,y+6,"#6b5a4a"),line2(l,52,y+10,62,y+9,"#6b5a4a")},57);let b=f>60&&f<90&&f%10<5?2:0;for(let[x,i]of[[-6,1],[10,2]]){let k=ramp(f,
24+i*4,32+i*4)*(1-ramp(f,112,122));grow(d,k,x,56,l=>mirrored(l,x,1,m=>pup(m,x,56-b*(i%2?1:.5),0,{kind:i})))}}}),add("zen",EGG,"Has reached enlightenment",{len:160,once:1,keep:1,pose:f=>{
let k=bump(f,10,34,126,148),h=Math.round(2*wave(f,1));return{...pose(LIE,bump(f,4,14,146,156)),dy:(-15+h)*k,eye:k>.2?"shut":"calm",beye:k>.2?"shut":"open",up:7*bump(f,40,56,108,124)+
(f>56&&f<108?Math.round(wave(f,1,.3)):0),hy:4*bump(f,4,14,146,156),chew:0}},bg:(d,f,P)=>{let k=go(f,34,50)*(1-go(f,114,128));k>.1&&grow(d,k,34,34+P.dy,l=>{for(let i=0;i<44;i++){let a2=i*
TAU2/44;i%4!==Math.floor(f/6)%4&&rect(l,34+Math.cos(a2)*40,30+P.dy+Math.sin(a2)*27,2,2,i%2?"#ffd166":"#ffe9a0")}}),orbit(d,f,P,0)},fx:(d,f,P)=>{orbit(d,f,P,1),f>40&&f<118&&twinkle(
d,f,[[-6,4,0],[74,12,16],[68,50,30]])}});let orbit=(d,f,P,front)=>{let k=go(f,26,44)*(1-go(f,112,134));k<.1||[["yuzu",0],["tea",1],["corn",2],["melon",3]].forEach(([it,i])=>{let a2=TAU2*
(f/72+i/4),s=Math.sin(a2);if(s>0!=!!front)return;let x=34+Math.cos(a2)*42*k,y=34+P.dy+s*10*k+Math.round(wave(f,2,i/4));grow(d,k*(.8+.2*s),x,y+4,l=>ITEMS[it](l,x,y+4))})},wig=(P,k,f)=>(d,X)=>{
let s=i=>1.6*Math.sin(f/4+i),H_=["#c98a1b","#ffcf5a","#fff0ae"],[u,v]=at(X(26),20);grow(d,k,u,v,d2=>{part(d2,l=>blob(l,[[18,24],[17,18],[24,13],[33,14],[38,17+s(0)*.5],[44,18+s(1)],
[51,23+s(2)],[47,26+s(2)],[43,26+s(1.4)],[45,31+s(2.2)],[40,30+s(1)],[36,28+s(.4)],[33,25],[29,21],[24,21]].map(([x,y])=>[X(x),y])),H_,{n:2});for(let[a2,b]of[[24,17],[32,18]])line2(
d2,X(a2),b,X(a2+12),b+4+s(1),H_[0])})};add("wig",EGG,"Slow motion at the beach",{len:144,once:1,keep:1,pose:(f,o)=>{let k=go(f,4,16)*(1-go(f,128,140)),w=f>20&&f<124,g=(f-20)/34,s=Math.
sin(TAU2*g),c=Math.cos(TAU2*g),m=bump(f,20,28,116,124);return{...away2(f,go(f,0,8)*(1-go(f,132,143)),58,29-3*c*m-6*Math.max(0,s)*m,{}),ba:0,...gallop(f-20,1,34,7,m),ha:7*s*m,eye:f>
60&&f<96?"happy":m>.5?"shut":"calm",beye:m>.5?"happy":"open",nohat:k>.97?1:0,wig:k>.02?wig(0,k,f):null}},bg:(d,f)=>{let k=go(f,10,26)*(1-go(f,118,134));k>.1&&grow(d,k,60,16,l=>{ell(
l,60,12,20,20,"#ff8f5c"),ell(l,60,12,16,16,"#ffb878");for(let i=0;i<4;i++)rect(l,38,18+i*4,44,1,"#ff8f5c")})},fx:(d,f)=>{if(f>26&&f<120)for(let i=0;i<3;i++){let k=(f+i*12)%36/36;drop(
d,60+k*14+i*3,52-12*arc(k),i%2?"#c8ecff":"#7cc7ff")}f>30&&f<118&&twinkle(d,f,[[2,10,0],[18,-6,20]],WHITE)}});let cowboy=(d,x,y,s=1)=>{let p=l=>l.map(([i,j])=>[x+i*s,y+j*s]);part(d,
l=>blob(l,p([[-7,0],[-6,-7],[-2,-8],[0,-6.6],[2,-8],[6,-7],[7,0]])),WOOD2,{tidy:!1}),part(d,l=>blob(l,p([[-14,-2],[-7,0],[0,.6],[7,0],[14,-2],[11,2.4],[0,3.4],[-11,2.4]])),WOOD2,{tidy:!1}),
s>.8&&line2(d,x-6,y-1,x+6,y-1,REDS[1])};add("duel",EGG,"High noon",{len:176,once:1,keep:1,pose:(f,o)=>{let k=bump(f,4,20,154,170),h=bump(f,114,122,140,152);return{...away2(f,k,-4,55,
{bf:f>14&&f<158?-1:1,ba:f>100&&f<108?-14:0,beye:f>22&&f<104?"mad":f>120&&f<146?"wide":"open"}),...pose({by:5,hy:11,hx:-3,f1x:-8,f3x:-9,f2x:7,f4x:8},h),ha:h>.1&&h<.9&&f<124?-4:0,lx:-1,
ly:f>24&&f<114?1:0,eye:f>26&&f<100?"mad":f>104&&f<116?"open":h>.5?"x":"calm",nohat:0}},fx:(d,f,P,o)=>{{let k=ramp(f,28,88);if(k>0&&k<1){let x=lerp3(78,-10,k),z=Math.min(1,k*8,(1-k)*
8),y=50-7*Math.abs(Math.sin(f/5));grow(d,z,x,y,l=>{part(l,m=>{for(let i=0;i<11;i++)line2(m,x,y,x+Math.cos(i*TAU2/11+f/-5)*(5+i%3),y+Math.sin(i*TAU2/11+f/-5)*(5+i%3),1,2);ell(m,x,y,
4.6,4.6)},["#8a6433","#c8a05c","#e6c88a"],{tidy:!1});for(let i=0;i<4;i++){let a2=f/-5+i*1.6;line2(l,x+Math.cos(a2)*4,y+Math.sin(a2)*4,x+Math.cos(a2+2)*3,y+Math.sin(a2+2)*3,"#8a6433")}})}}
let on=ramp(f,8,26)*(1-ramp(f,148,164));if(on>.3){let y0=-9*(1-ease2(on));if(!hatted(o)){let[x2,y2]=spot(P,26,20);grow(d,on,x2,y2+y0,l=>cowboy(l,x2,y2+y0))}let[x,y]=birdAt(P,o);on>
.6&&grow(d,on,x+2,y-10+y0,l=>cowboy(l,x+2,y-10+y0,.5))}let b=ramp(f,100,104)*(1-ramp(f,140,148));if(b>0){let[x,y]=birdAt(P,o);part(d,l=>rect(l,x+7,y-6,5,2),GREY,{tidy:!1}),line2(d,
x+12,y-6,x+12,y-6-20*b,WOOD2[1]);let z=Math.round(21*ease2(ramp(f,104,110)*(1-ramp(f,134,140))));if(z>1){let t=layer(),e2=Math.round(x)+12+16;part(t,m=>rect(m,x-9,y-35,21,9),[PAPER],
{tidy:!1}),word(t,x-7,y-33,"BANG!","#d62f3f"),t.forEach((c,i)=>{let q=i%104;c&&q>=e2-z-1&&(d[i]=q===e2-z-1?INK3:c)})}}f>121&&dust(d,f-121,38,24)}}),add("sub",EGG,"Dive, dive, dive",
{len:160,once:1,keep:1,noshadow:1,pose:f=>{let w=f>8&&f<152?1:0;return{dy:keys(f,[18,0],[34,15],[44,15],[60,54],[108,54],[126,15],[134,15],[148,0]),noshadow:w,eye:f>38&&f<120?"shut":
"calm",ba:0,beye:f>30&&f<60?"wide":"open",bf:1,lx:0}},post:(d,f,P,o)=>{let lv=go(f,6,22)*(1-go(f,140,156)),[bx,by]=birdAt(P,o),up=bump(f,58,68,98,108),under=layer();if(up>.05){let s=f>
72&&f<92?flip(f-72,10):1,h=30*up,y=58-h;part(under,l=>{rect(l,40,y,4,h+4),rect(l,s>0?34:40,y-4,10,6)},GREY,{tidy:!1}),rect(under,s>0?34:48,y-3,2,4,"#8fd6ff");for(let i=0;i<d.length;i++)
under[i]&&(d[i]=under[i])}lv>.02&&pond(d,lv,47,f);for(let s of[70,82,94]){let k=f-s;if(k>0&&k<14)for(let i=0;i<16;i++){let a2=-Math.PI*i/15;raw(d,42+Math.cos(a2)*(6+k*1.6),26+Math.
sin(a2)*(5+k*1.4),k>9?"#8fd6ff88":"#8fd6ff")}}if(f>58&&f<112)for(let i=0;i<4;i++){let k=(f+i*7)%28/28;ell(d,26+i*9,55-k*7,1,1,"#c8ecff")}return d}});let flake=(d,x,y,n)=>art(d,x-2,
y-2,n?["#.#.#",".###.","#####",".###.","#.#.#"]:["..#..",".#.#.","#.#.#",".#.#.","..#.."],{"#":"#dff5ff"});add("flake","In winter","A snowflake on his nose",{len:80,once:1,pose:f=>({
eye:f>6&&f<58?"open":f>62&&f<74?"happy":"calm",lx:-1,ly:f<38?-1:0,ha:4*bump(f,8,16,40,48),chew:f>50&&f<58?1:0,beye:"open",ba:-10}),fx:(d,f,P)=>{let[x,y]=spot(P,10,27),k=ramp(f,0,40);
f<40?flake(d,lerp3(-6,x,k)+5*Math.sin(f/6)*(1-k),lerp3(-12,y-2,k),f%12<6):f<56?grow(d,1-ramp(f,46,56),x,y,l=>flake(l,x,y-2,1)):f<72&&drop(d,x-3,y+(f-56)*1.4)}});let SNOW=["#a9bfe0",
"#f7fbff","#ffffff"];add("snowcap","In winter","Snowed in",{len:144,once:1,keep:1,pose:f=>{let s=f>104&&f<118?Math.sin(f*2.2):0;return{...breathe(f),lean:2*s,hx:2*s,ha:3*s,ear:Math.
round(2*s),eye:s?"shut":(f>60&&f<98,"calm"),ly:-1,beye:f>80&&f<104?"shut":"open",up:f>103&&f<120?5*bump(f,103,107,114,120):0,flap:f>103&&f<120?beat(f):0,sq:f>70&&f<104?1:0}},fx:(d,f,P,o)=>{
for(let i=0;i<14;i++){let k=(f+i*11)%44/44;f-k*44<0||f-k*44>70||(raw(d,-12+i*41%96+3*Math.sin(f/9+i),-16+k*72,WHITE),i%2&&raw(d,-11+i*41%96+3*Math.sin(f/9+i),-16+k*72,"#dff5ff"))}let g=ramp(
f,14,96),off=f-106;if(off<0){let h=5*g;if(h>.6){let pile=(x,y,W0,z)=>part(d,l=>{let w=W0*Math.min(1,.3+z/4),p=[];for(let i=0;i<=8;i++)p.push([x-w+i*w/4,y-z*Math.sin(Math.PI*i/8)**.6]);
p.push([x+w,y+1.4],[x-w,y+1.4]),poly(l,p)},SNOW,{tidy:!1}),[u,v]=onBack(P,48,27);if(pile(u,v+1,10,h),!hatted(o)){let[x,y]=spot(P,17,23.6);pile(x,y,4,h*.6)}let[a2,b]=birdAt(P,o);g>.4&&
pile(a2-(hatted(o)?0:2),b-9-(hatted(o)?3.6:0),3.4,h*.6)}}else if(off<16)for(let i=0;i<16;i++){let a2=i*TAU2/16;rect(d,40+Math.cos(a2)*(14+off*2.4),24+Math.sin(a2)*(8+off)+off*off*.12,
2,2,i%3?WHITE:"#dff5ff")}}}),add("sled","In winter","Is his own sled",{speed:2.8,bg:(d,f)=>{for(let i=0;i<4;i++){let x=(f*2.6+i*31.2)%124.8-20,n=Math.min(6,(x+14)/2,(84-x)/2);n>1&&
rect(d,x,57,n,1,"#bfe6ff")}},pose:f=>({by:5,hy:8+(wave(f,3)>0?1:0),hx:-3,f1x:-9,f3x:-10,f2x:7,f4x:8,lean:2*wave(f,2),eye:"calm",ear:-1-(f%4<2?1:0),flap:.95,ba:8*wave(f,2),beye:"hap\
py",bo:f%24<14?1:0}),fx:(d,f)=>{for(let i=0;i<5;i++){let k=(f+i*5)%16/16;rect(d,64+k*20,55-8*arc(k)*(.5+hash(i)),1,1,WHITE)}}}),add("off","Switched off","Goes to bed",{len:72,once:1,
hold:1,pose:f=>{let a2=bump(f,2,12,18,26),k=go(f,28,44);return{...pose({...LIE,by:4,hy:10,hx:-2},k),open:a2,ha:8*a2,eye:a2>.3||k>.4?"shut":"calm",beye:k>.9?"shut":"open",ba:-5*k}}}),
A.faint.post=d=>{for(let y=77;y<80;y++)for(let x=0;x<104;x++)d[y*104+x]?.length===7&&(d[y*104+x]=null);for(let i=7904;i<8008;i++)d[i]?.length===7&&(d[i]=INK3);return d};let EXTRA={
pup,frog,birdie},FLATOUT={by:5,sq:1,hy:11,hx:-5,f1x:-9,f3x:-10,f2x:7,f4x:8,ear:1},sweat=(d,f,x,y)=>{for(let i=0;i<3;i++){let k=(f+i*5)%15;k<10&&drop(d,x+[5,0,9][i]+k*[.7,0,1][i],y-
[2,4,0][i]-5*arc(k/14))}};add("scared","With the others","Sees what is coming",{pose:f=>{let t=f%4<2?1:0;return{dx:t,hx:3,hy:2,ha:-4,lean:-3,by:1,f1x:2,f3x:1,ear:1+t,eye:"wide",lx:-1,
open:.25,up:5+2*wave(f,6),flap:beat(f),beye:"wide",bo:f%16<8?1:0}},fx:(d,f,P)=>{let[x,y]=spot(P,36,22);sweat(d,f,x,y)}}),add("flee","With the others","Runs for his life",{len:48,speed:3,
pose:f=>{let c=Math.cos(TAU2*f/12),back2=bump(f,20,24,36,40);return{...gallop(f,3,12,5),hx:-2+3*back2,face:1-2*back2,ear:-2,eye:"wide",open:f%12<6?.7:.4,up:7+2*c,flap:beat(f*1.5),beye:"\
wide",bo:f%8<4?1:0}},fx:(d,f,P)=>{let[x,y]=spot(P,36,22);sweat(d,f,x+2,y);for(let o of[0,4,8]){let k=(f+o)%12;k<8&&ell(d,64+k*2.4,54-k*.5,2.6-k*.25,2.6-k*.25,DUSTY)}}}),add("ko","W\
ith the others","Gets bowled over",{len:72,once:1,hold:1,pose:f=>{let t=ramp(f,3,19),k=go(f,15,20),b=arc(ramp(f,19,26));return{...pose(FLATOUT,k),rot:f<19?-TAU2*ease2(t):0,dy:-20*arc(
t)-4*b,sq:f>18&&f<22?2:k,open:f>2&&f<18?.8:0,eye:f<4?"wide":"x",noshadow:0,...away2(f,bump(f,2,10,46,58),30,keys(f,[4,0],[40,0],[56,14]),{fly:1}),beye:f<60?"wide":"shut",ba:f>60?-10:
0,bf:f>50||Math.sin(f/5)>0?1:-1}},fx:(d,f,P)=>{if(dust(d,f-19,38,26),f>24){let[x,y]=spot(P,24,14);stars3(d,f,x,y,12*ramp(f,24,32))}}}),add("getup","With the others","Gets back up",
{len:48,once:1,pose:f=>{let k=1-go(f,18,34),s=f>32&&f<42?Math.sin(f*2):0;return{...pose(FLATOUT,k),sq:k>.9?1:0,lean:6*bump(f,18,24,28,36)+2*s,ha:5*s,ear:Math.round(2*s),eye:f<8?"x":
f<20||s?"shut":"calm",beye:f<14?"shut":"open",up:4*bump(f,14,18,26,34),flap:f>14&&f<34?beat(f):0,ba:f<14?-10:0}}}),add("leap","With the others","Jumps off the edge",{len:28,once:1,
pose:f=>{let c=bump(f,0,7,8,11),t=ramp(f,9,26),j=f>9?arc(Math.min(.62,t*.62)):0;return{by:4*c,hy:3*c,hx:2*c,lean:14*bump(f,9,13,16,25),dy:f>9?-18*j+9*ease2(ramp(f,18,27))*1:0,rot:-5*
DEG*go(f,18,27),f1x:-6*go(f,9,14)+4*go(f,18,27),f3x:-7*go(f,9,14)+4*go(f,18,27),f2x:7*bump(f,9,13,17,26)+2*t,f4x:7*bump(f,9,13,17,26)+3*t,f1y:t,f2y:t,f3y:t,ear:-2*go(f,10,14),eye:f<
9?"open":"calm",lx:-1,ly:f<9?1:0,up:9*go(f,11,20),flap:f>9?1.1*go(f,9,14):0,beye:f>9?"wide":"open",bo:f>14?1:0,noshadow:f>10?1:0}},fx:(d,f)=>dust(d,f-10,44,14)}),add("cheer","With \
the others","Parties with everybody",{len:48,pose:f=>{let h=Math.abs(Math.sin(TAU2*f/24)),s=wave(f,2),n=Math.floor(f/12)%2;return{dy:-5*h,lean:7*h,f1y:n?-5*h:0,f3y:n?0:-5*h,f1x:n?-4*
h:0,f3x:n?0:-4*h,ha:8*s,hy:1-2*h,eye:"shut",ear:Math.round(s),up:7*h,flap:.9*h,bf:f<24?1:-1,ba:14*s,beye:"happy",bo:f%12<6?1:0}},fx:(d,f)=>{notes(d,f,4,22),confetti(d,f,60,4,6),confetti(
d,f,20,-2,28)}});let rays=(d,k,x,y,c="#ffe08a")=>{if(k>.05)for(let i=0;i<12;i++){let a2=i*TAU2/12,r2=30+(i%2?4:0),u=[Math.cos(a2),Math.sin(a2)*.8];line2(d,x+u[0]*r2,y+u[1]*r2,x+u[0]*
(r2+7*k),y+u[1]*(r2+7*k),c)}};add("hero","With the others","Stands with the heroes",{len:80,once:1,pose:f=>{let k=bump(f,6,16,64,76),c=bump(f,0,5,6,10);return{by:3*c,lean:13*k,f1x:-7*
k,f1y:-9*k,f3x:-1*k,hy:-2*k+2*c,ha:-9*k,ear:f>16&&f<22?f%2:0,eye:k>.5?"mad":"calm",up:6*bump(f,8,14,58,70),flap:k>.1?f%6<3?1.1:.7:0,beye:k>.5?"mad":"open"}},bg:(d,f)=>rays(d,bump(f,
14,20,58,66),38,30),fx:(d,f,P,o)=>{if(wears(o).includes("iron")){let k=bump(f,20,26,50,58),u=[hips(P,18,47)[0],45];k>.1&&(part(d,l=>ell(l,u[0],u[1],4*k,4*k),["#4fb6e0","#bff3ff","#\
ffffff"],{ink:null}),twinkle(d,f,[[u[0]-6,u[1]-2,0],[u[0]-5,u[1]+7,12]],"#dffaff"))}else twinkle(d,f,[[4,14,0],[66,18,16]])}});let slice=(d,x,y)=>{part(d,l=>ell(l,x,y,3.4,3.3),["#3\
f9a54","#dff5c8","#f4ffe6"],{tidy:!1});for(let[i,j]of[[-1,-1],[1,-1],[0,1]])put2(d,x+i,y+j,"#8fc97a")};add("spa","Small moments","Has a spa day",{len:128,once:1,keep:1,pose:(f,o)=>{
let k=bump(f,34,44,102,114),a2=f<34?1:f>100?2:0;return{...pose({...LIE,by:4,hy:9,hx:-2},bump(f,2,14,116,127)),...breathe(f),...a2===1?away2(f,bump(f,4,14,26,34),22,24,{bf:(f>18,1)}):
a2===2?away2(f,bump(f,100,106,110,120),22,24,{}):{},eye:f>14&&f<112?"shut":"calm",beye:f>44&&f<98?"shut":"open",ear:f>60&&f<66?f%2:0,ba:f>44&&f<98?4*wave(f/2,1):0}},over:0,fx:(d,f,P,o)=>{
let on=ramp(f,20,25)*(1-ramp(f,106,111));if(on>.1){let[x,y]=spot(P,26.5,30.5);grow(d,on,x,y+2,l=>still(()=>slice(l,x,y)))}if(f>30&&f<104)for(let i=0;i<3;i++){let k=(f+i*14)%42/42;ell(
d,58+i*5+2*Math.sin(k*7+i),24-k*26,k<.1||k>.9?1:1.6,k<.1||k>.9?1:1.6,"#c8ecff")}}}),add("hiccup","Small moments","Has the hiccups",{len:96,once:1,pose:f=>{let h=[12,34,56,70].reduce(
(a2,s)=>Math.max(a2,f>=s&&f<s+8?arc((f-s)/8):0),0);return{...breathe(f),dy:-3*h,hy:-2*h,sq:-h,open:h>.3?.6:0,ear:h>.3?-2:0,eye:h>.2?"wide":f>78&&f<88?"open":"calm",lx:f>78&&f<88?flip(
f,5):0,up:13*h,flap:h>.1?1:0,beye:h>.1?"wide":f%22>14?"mad":"open"}},fx:(d,f,P)=>{for(let s of[12,34,56,70]){let k=f-s;if(k>1&&k<12){let[x,y]=spot(P,4,34);for(let i=0;i<2;i++)part(
d,l=>ell(l,x-3-k*.6-i*5,y-k*.8-i*3,2-i*.6,2-i*.6),["#c9cbe6","#ffffff"],{tidy:!1})}}}});let canopy=(d,x,y)=>{line2(d,x,y,x,y-13,GREEN[0],2),part(d,l=>blob(l,[[x-17,y-10],[x-11,y-17],
[x,y-20],[x+11,y-17],[x+17,y-10],[x+9,y-12],[x,y-10.6],[x-9,y-12]]),GREEN,{n:2});for(let i of[-1,1])line2(d,x+i,y-18,x+i*11,y-13,GREEN[0])};add("leaf","Small moments","Finds an umb\
rella",{len:128,once:1,keep:1,pose:(f,o)=>({...breathe(f),...away2(f,bump(f,14,26,108,120),24,hatted(o)?2:8,{bf:1,fly:1}),eye:f>6&&f<22?"open":f>60&&f<64?"shut":"calm",ly:f>6&&f<22?
-1:0,beye:f>30&&f<100?"happy":"open",chew:f>70&&f<94?chewing(f):0}),fx:(d,f,P,o)=>{let on=bump(f,0,10,112,124),[x,y]=birdAt(P,o),k=ramp(f,20,28)*(1-ramp(f,104,112));for(let i=0;i<22;i++){
let t=(f*1.6+i*13.7)%40/40,u=-8+i*37%88,v=-14+t*70;hash(i)>on||k>.5&&Math.abs(u-x+4)<18&&v>y-24||k<=.5&&v>20&&u>8&&u<60&&v<54||line2(d,u,v,u,v+2,"#7cc7ff")}if(k>.1){let h=hatted(o)?
6:0;grow(d,k,x-4,y-4+h,l=>canopy(l,x-4,y-4+h))}}}),add("slip","With the others","Slips on the ice",{len:128,once:1,pose:f=>{let a2=bump(f,0,3,22,27),k=go(f,23,32),u=go(f,92,112),q=k*
(1-u),s=t2=>a2*7*Math.sin(f*1.3+t2),l=t2=>a2*Math.min(0,3*Math.cos(f*1.3+t2)),t=f>112&&f<122?Math.sin(f*2):0,p=pose(FLATOUT,q);return{...p,f1x:p.f1x+s(0),f2x:p.f2x+s(3),f3x:p.f3x+s(
2),f4x:p.f4x+s(5),f1y:l(0),f2y:l(3),f3y:l(2),f4y:l(5),lean:a2*5*Math.sin(f/3)+2*t,dy:-7*arc(ramp(f,23,32))-3*arc(ramp(f,32,38)),sq:f>31&&f<36?2:q>.5?1:0,ear:Math.round(2*t)-(a2>.3?
1:0),open:f>2&&f<32?.6:0,eye:f<34?"wide":f<46||f>66&&f<70||t?"shut":"calm",...away2(f,bump(f,4,14,58,72),34,2,{fly:1}),beye:f<50?"wide":"open",bf:f>50||Math.sin(f/5)>0?1:-1}},fx:(d,f)=>{
if(dust(d,f-31,38,28),f<24)for(let i=0;i<4;i++){let k=(f+i*3)%12/12;rect(d,58+k*14,55-6*arc(k),1,1,WHITE)}}});let stands=(d,f,len,x,fn,y=56)=>grow(d,go(f,0,10)*(1-go(f,len-11,len-1)),
x,y,fn),TIMBER=["#5b3a29","#8a5a3b","#b98154"],STONE=["#5a5b67","#8a8c9c","#c3c6d4"],BLACK=["#15151f","#2b2c3b","#5a5c74"],rain=(d,f,k,gap)=>{if(!(k<=0))for(let i=0;i<28*k;i++){let p=(f*
3.2+i*37)%76,x=-14+i*23.7%100,y=-20+p;gap&&gap(x,y)||(raw(d,x,y,"#a9d1ff"),raw(d,x,y+1,"#a9d1ff"),raw(d,x,y+2,"#7cc7ff"))}},turned=(d,o,k,to)=>{if(k<=0)return d;let C=COLOURS3[o?.colour]||
COLOURS3.brown,G={};C.slice(0,3).forEach((r2,i)=>r2.forEach((c,j)=>{G[c]??=i===1?j:i===2?3:(r2.length>2,j)}));let line3=lerp3(57,-14,k);return d.map((c,i)=>c&&G[c]!==void 0&&(i/104|
0)-20>line3?to[G[c]]:c)},LEAF=["#2c7a4b","#46b06a","#8fdc95"],BUS=[".########.","##########","#oo#oo#oo#","#oo#oo#oo#","##########","##########","##########",".oo....oo.",".##....#\
#."],dry=(x,top)=>(u,v)=>u>x-17&&u<x+39&&v>top+2;add("stop",EGG,"The bus is late",{len:176,once:1,keep:1,pose:(f,o)=>{let j=f>88&&f<98?arc((f-88)/10):0,c=bump(f,82,87,88,90);return{
...breathe(f),by:2*c,dy:-6*j,sq:f>97&&f<101?2:0,eye:f>34&&f<37||f>70&&f<73||f>128&&f<131?"shut":f>100&&f<122?"open":"calm",ly:f>100&&f<122?-1:0,beye:f>98&&f<124?"wide":f>40&&f<70?"\
shut":"open",ear:f>97&&f<104?1:0}},bg:(d,f,P)=>{rain(d,f,Math.min(ramp(f,14,30),1-ramp(f,136,154)),dry(spot(P,13,40)[0],-9+P.dy)),stands(d,f,176,78,l=>{part(l,m=>rect(m,77,4,2,53),
STONE,{tidy:!1}),part(l,m=>rect(m,70,-11,16,15),["#2a5ea8","#3f86d8","#8fc4ff"],{tidy:!1}),art(l,73,-8,BUS,{"#":WHITE,o:"#3f86d8"}),part(l,m=>rect(m,73,14,11,9),["#d9cfae",PAPER,WHITE],
{tidy:!1});for(let y of[16,18,20])rect(l,75,y,7,1,"#8f8bb8")})},fx:(d,f,P)=>{let k=go(f,8,24)*(1-go(f,150,166)),[x,y]=spot(P,13,40),top=-9+P.dy;k>.05&&grow(d,k,x,y,l=>{line2(l,x-1,
y+1,x-7,y-1,LEAF[0],2),curve(l,[[x-7,y-1],[x-10,lerp3(y,top,.4)],[x-5,lerp3(y,top,.75)],[x+4,top+5]],2,2,LEAF[0]),part(l,m=>blob(m,[[x-17,top+9],[x-9,top+1],[x+7,top-3],[x+25,top+1],
[x+39,top+10],[x+29,top+8.6],[x+20,top+11],[x+9,top+8.4],[x-2,top+11],[x-9,top+8]]),LEAF,{n:2}),line2(l,x-10,top+6,x+5,top+3,LEAF[0]),line2(l,x+5,top+3,x+31,top+7,LEAF[0])});let r2=Math.
min(ramp(f,14,30),1-ramp(f,136,154)),gap=dry(x,top),n=f-98;if(n>=0&&n<22)for(let i=0;i<22;i++){let u=-12+i*4.6,v=-20+n*4+hash(i)*16-8;v<55&&!gap(u,v)&&(ell(d,u,v,1.4,2,"#7cc7ff"),put2(
d,u,v-1,WHITE))}if(r2>.5)for(let i=0;i<5;i++){let q=(f+i*7)%12;if(q<5)for(let s of[-1,1])raw(d,[-10,70,82,-5,64][i]+s*q,55-4*arc(q/6),"#a9d1ff")}dust(d,f-98,40,24)}});let seat=(d,y=0)=>{
for(let x of[-6,72])part(d,l=>rect(l,x,48+y,3,9),BLACK,{tidy:!1});part(d,l=>rect(l,-10,45+y,94,4),TIMBER,{tidy:!1})},chocs=(d,x,y,n)=>{part(d,l=>poly(l,[[x-9,y-4],[x+9,y-4],[x+8,y],
[x-8,y]]),REDS,{tidy:!1});for(let i=0;i<4;i++)i>=n&&part(d,l=>ell(l,x-5.6+i*3.8,y-5,1.6,1.4),["#3a2119","#6b4030","#9a6a50"],{tidy:!1})};add("bench",EGG,"A box of chocolates",{len:176,
once:1,keep:1,pose:(f,o)=>{let u=go(f,14,26)*(1-go(f,152,164)),j=f>12&&f<28?arc((f-12)/16):f>150&&f<166?arc((f-150)/16):0,b=bump(f,52,64,96,108),c=bump(f,122,128,136,142);return{...pose(
LIE,u),dy:Math.round(-10*u-8*j),noshadow:u>.1?1:0,hy:4*u+3*c,hx:-3*c,...away2(f,b,keys(f,[52,10],[70,7],[96,7]),keys(f,[52,30],[66,40],[96,40]),{bf:1,beye:f>84&&f<96?"x":f>74?"happ\
y":"open",bo:f>66&&f<72||f>84&&f<90?1:0,ba:f>84&&f<94?12*Math.sin(f):0}),eye:f>34&&f<50?"open":c>.3?"shut":f>84&&f<100?"open":"calm",ly:f>34&&f<46?-1:0,chew:f>136&&f<154&&f%8<4?1:0}},
bg:(d,f)=>stands(d,f,176,38,l=>{seat(l),chocs(l,0,45,(f>68)+(f>130?2:0))}),fx:(d,f)=>{let k=ramp(f,24,120),x=lerp3(74,-6,k)+6*Math.sin(k*14),y=lerp3(-16,54,k)-7*Math.sin(k*11);if(f>
24&&f<132&&grow(d,Math.min(ramp(f,24,30),1-ramp(f,122,131)),x,y,l=>inFrame(0,0,.7*Math.cos(k*14),x,y,()=>{part(l,m=>blob(m,[[x-7,y+.4],[x-4,y-3],[x+2,y-3.6],[x+7,y-1.6],[x+9,y],[x+
5,y+2.4],[x+1,y+1.6],[x-1,y+3],[x-4,y+2.6]]),["#c9cbe6",WHITE,WHITE],{tidy:!1}),line2(l,x-10,y+1,x+7,y-.4,"#8f93b8")})),f>84&&f<100){let q=f-84;for(let i=0;i<3;i++){let t=q-i*3;t>0&&
t<10&&ell(d,-4-t*1.2,34-t*.4+i,1.6,1.4,["#ff7a1f","#dc3a1a","#ffc94d"][i])}}}});let SEA=["#2a62a8","#4a93dc","#9fd4ff"];add("surf",EGG,"The big one",{len:160,once:1,keep:1,noshadow:1,
pose:f=>{let k=bump(f,18,34,126,142),s=wave(f,1.5),t=wave(f,3);return{dy:Math.round((-15-3*s)*k),rot:(-8+5*s)*DEG*k,hy:1*k,f1x:-4*k,f3x:-3*k,f2x:3*k,f4x:2*k,by:2*k,shades:ramp(f,8,
16)*(1-ramp(f,144,154)),birdshades:f>14&&f<148,eye:"calm",noshadow:k>.1?1:0,flap:k>.9&&f%48<20?.5+.4*Math.sin(f):0,beye:"open",bo:k>.9&&f%48<20?1:0,ear:k>.5?-1-(t>0?1:0):0}},bg:(d,f,P,o)=>{
let k=go(f,12,34)*(1-go(f,126,148));if(k<.05)return;let h=54*k,s=wave(f,1)*1.5;ground(d,l=>{if(part(l,m=>blob(m,[[-10,60],[6,54],[30,57-h*.24],[52,57-h*.5],[64,57-h*.8],[62,57-h*1.05+
s],[52,57-h*1.12+s],[44,57-h*.98+s],[54,57-h*1.3],[68,57-h*1.28],[77,57-h*.98],[81,57-h*.5],[84,60]]),SEA,{n:3}),k>.6){for(let i=hatted(o)?4:0;i<7;i++)ell(l,44+i*4,57-h*(1.02+.05*i)+
s+(i>3?(i-3)*1:0),2.8,2.4,i%2?WHITE:"#dff0ff");for(let i=0;i<4;i++){let u=(f*1.2+i*12)%40;line2(l,74-i*5,50-u*.8,73-i*5,44-u*.8,"#7cc7ff")}}},57)},fx:(d,f,P)=>{let k=go(f,10,28)*(1-
go(f,134,150));if(inFrame(P.dx,P.dy,P.rot,38,43,()=>{grow(d,k,...at(40,58),l=>{part(l,m=>blob(m,[[4,53.4],[14,55.4],[66,55.4],[76,54],[66,58.6],[18,58.6]]),GOLD2,{tidy:!1,n:1}),line2(
l,16,57,62,57,REDS[1])})}),k>.3&&(ground(d,l=>{let p=[[-14,60]];for(let i=0;i<=20;i++)p.push([-14+i*5,lerp3(60,lerp3(60,50,k),Math.sin(Math.min(1,i/4,(20-i)/4)*Math.PI/2))+1.6*Math.
sin(i*.7+f/4)]);p.push([86,60]),part(l,m=>poly(m,p),SEA,{n:1,tidy:!1})},57),k>.9))for(let i=0;i<9;i++){let q=(f+i*5)%18/18;rect(d,64+q*20,48-14*arc(q)*(.4+hash(i)),2,1,i%2?WHITE:"#\
dff0ff")}}});let frameOf=(d,x0,y0,x1,y1,k,sky)=>grow(d,k,(x0+x1)/2,y1,l=>{part(l,m=>rect(m,x0,y0,x1-x0,y1-y0),GOLD2,{tidy:!1,n:2});for(let y=y0+4;y<y1-4;y++)for(let x=x0+4;x<x1-4;x++)
raw(l,x,y,x===x0+4||y===y0+4?INK3:sky(x,y))}),veil=k=>(d,X)=>{let[u,v]=at(X(28),18);grow(d,k,u,v,l=>{part(l,m=>blob(m,[[17,25],[19,17],[28,13.6],[38,16],[45,24],[47,35],[46,47],[38,
47],[38,34],[34,25],[26,21]].map(([x,y])=>[X(x),y])),["#23161a","#3b252a","#5f4046"],{n:2}),line2(l,X(41),27,X(42),42,"#5f4046")})};add("mona",EGG,"What is he thinking",{len:160,once:1,
keep:1,pose:(f,o)=>{let k=go(f,20,32)*(1-go(f,132,144)),l=k>.9?1:0;return{lx:l?f<58?-1:f<88?1:f<108?0:-1:0,eye:f>70&&f<73||f>118&&f<121?"shut":l?f>88&&f<108?"calm":"open":"calm",nohat:k>
.97?1:0,wig:k>.02?veil(k):null,...away2(f,go(f,4,18)*(1-go(f,144,158)),62,24,{}),bf:f>40&&f<120?-1:1,beye:f>92&&f<104?"happy":"open",sq:wave(f,1)>.6?1:0}},bg:(d,f)=>frameOf(d,-12,-18,
84,58,go(f,2,18)*(1-go(f,144,158)),(x,y)=>{let h=16+5*Math.sin(x/9)+3*Math.sin(x/4+1),g=30+3*Math.sin(x/11+2);return y>50?y===51?"#8a6a3c":"#5c4526":y>g?Math.abs(x-(y>40?6:66)-5*Math.
sin(y/3))<2?"#b9c49a":"#6f7d4a":y>h?"#7f9a84":y>h-9?"#a9b894":"#cbcb9d"}),fx:(d,f)=>{f>88&&f<112&&twinkle(d,f-88,[[0,0,0],[76,6,8]])}});let COL5=[["#c23a4a","#ff6b7d","#ffc0c6"],GOLD2,
["#2f8a58","#4fd18b","#b6f3cf"],["#3568b8","#6cc4ec","#c8ecff"],["#6f4fc0","#b496f5","#e2d5ff"]],SPOTS=[[34,-4],[45,-10],[56,-11],[67,-5],[50,0]];add("balloons",EGG,"Adventure is u\
p there",{len:176,once:1,keep:1,pose:(f,o)=>{let u=go(f,60,88)*(1-go(f,124,146)),b=bump(f,4,12,150,166),tie=f>12&&f<56,s=wave(f,1);return{dy:Math.round((-13+2*s)*u),rot:3*DEG*wave(
f,1,.2)*u,noshadow:u>.5?1:0,f1x:-1*u,f1y:2*u,f2y:3*u,f3y:1*u,f4y:2*u,ear:u>.5?1:0,ly:u>.3?1:f>20?-1:0,lx:f<60?1:0,eye:u>.2&&u<.9?"open":f>100&&f<104?"shut":"calm",...away2(f,b,keys(
f,[4,62],[56,62],[70,76],[104,76],[112,72],[170,72]),keys(f,[4,16],[20,20],[56,14],[70,16],[106,4],[112,2],[120,12],[170,16]),{fly:1,bf:1,bo:f>108&&f<114?1:0,beye:f>113&&f<128?"wid\
e":"happy"}),sq:tie&&f%9<2?1:0}},bg:(d,f,P)=>{let[cx2,cy2]=onBack(P,49,27);SPOTS.forEach(([x0,y0],i)=>{let pop=112+i*6,k=go(f,12+i*8,22+i*8);if(k<.1)return;if(f>=pop){let n=f-pop;if(n<
6)for(let j=0;j<6;j++){let a2=j*TAU2/6;rect(d,x0+Math.cos(a2)*(4+n*1.6),y0+P.dy*.3+Math.sin(a2)*(4+n*1.6),2,1,COL5[i][1])}return}let x=lerp3(cx2,x0+P.dx+1.5*Math.sin(f/9+i),k),y=lerp3(
cy2,y0+2+.25*P.dy+Math.sin(f/7+i*2),k);line2(d,cx2,cy2,x,y+6,"#dcd8f0"),part(d,l=>{ell(l,x,y,5.4*k,6.4*k),k>.8&&rect(l,x-1,y+6,2,1)},COL5[i],{n:2}),k>.9&&rect(d,x-2,y-3,1,2,WHITE)})},
fx:(d,f)=>dust(d,f-146,40,22)});let TILE=4,BLOCKS=[[[0,0],[1,0],[2,0],[0,1]],[[3,0],[4,0],[5,0],[5,1]],[[1,1],[2,1],[3,1],[4,1]]],BCOL=[["#3568b8","#5b9bec","#a9d1ff"],["#d2601f","\
#ff9d3f","#ffd0a0"],["#1f8f9a","#4fd1dc","#c0f6fa"]];add("blocks",EGG,"Two lines at once",{len:160,once:1,keep:1,pose:(f,o)=>{let hit=[34,62,90].some(s=>f>=s&&f<s+4),w=bump(f,112,118,
136,146);return{sq:hit?2:0,by:(f>34&&f<108,0),ly:f<92?-1:0,lx:1,eye:hit?"shut":w>.5?"happy":f<100?"open":"calm",...pileBlocks(o,f),beye:hit?"wide":f>104?"happy":"open",ear:hit?1:0}},
fx:(d,f,P)=>{let[bx,by]=onBack(P,49,25),x0=Math.round(bx)-12,y0=Math.round(by)-TILE+2;BLOCKS.forEach((b,i)=>{let s=8+i*28,land=s+26;if(f<s)return;let y=f<land?Math.round((f-land)/3)*
5:0,sx=f<land-14?[-2,1,3][i]:f<land-8?[-1,1,1][i]:0,k=go(f,s,s+5);if(f>=104)return;let on=f>94&&f%4<2;grow(d,k,x0+12,y0+y,l=>still(()=>{if(part(l,m=>{for(let[c,r2]of b)rect(m,x0+(c+
sx)*TILE,y0-r2*TILE+y,TILE,TILE)},on?[WHITE]:BCOL[i],{tidy:!1}),!on)for(let[c,r2]of b){let u=x0+(c+sx)*TILE,v=y0-r2*TILE+y;rect(l,u,v,1,1,BCOL[i][2]),rect(l,u+TILE-1,v,1,TILE,BCOL[i][0]),
rect(l,u,v+TILE-1,TILE,1,BCOL[i][0])}}))});let n=f-104;if(n>=0&&n<16)for(let c=0;c<6;c++)for(let r2 of[0,1]){let u=x0+c*TILE+(c-2.5)*n*1.3,v=y0-r2*TILE-n*1.6+n*n*.1,z=n>10?1:2;rect(
d,u,v,z,z,BCOL[(c+r2)%3][1])}shout3(d,38,2,"+2",0),n>2&&n<34&&grow(d,Math.min(ramp(n,2,7),1-ramp(n,27,34)),50,12,l=>part(l,m=>{rect(m,40,5,5,1),rect(m,42,3,1,5),art(m,48,3,["##.","\
..#",".#.","#..","###"],{"#":1})},GOLD2,{tidy:!1}))}});let pileBlocks=(o,f)=>hatted(o)?{free:go(f,0,8)*(1-go(f,146,159)),bx:74,by2:18,flap:beat(f)}:{};add("slab",EGG,"A visitor fro\
m far away",{len:176,once:1,keep:1,pose:(f,o)=>{let b=bump(f,28,42,68,82),r2=f>96&&f<128?1:0,s=r2?Math.sin((f-96)/2.4):0,k=bump(f,88,96,126,132);return{eye:f>14&&f<88?"open":k>.6?"\
happy":f>132&&f<150?"open":"calm",hx:-5*k,dx:-4*k+2*s*k,ha:3*s*k,lean:2*s*k,hy:3*k,...away2(f,b,12,keys(f,[28,20],[44,36],[68,36]),{fly:1,bf:1,bo:f>50&&f<54||f>60&&f<64?1:0,beye:"w\
ide"}),up:f>132&&f<146?4*arc((f-132)/14):0,flap:b>.02?beat(f):f>132&&f<146?.8:0,beye:f<90&&f>14||f>132&&f<148?"wide":"open"}},bg:(d,f)=>{let k=go(f,2,22),t=go(f,128,156),up=bump(f,
22,36,74,88);if(up>.1)for(let i=0;i<9;i++){let q=Math.PI+(i+.5)*Math.PI/9,u=[Math.cos(q),Math.sin(q)];line2(d,-3+u[0]*12,6+u[1]*9,-3+u[0]*(12+9*up),6+u[1]*(9+9*up),i%2?"#ffe08a":"#\
cfc8ff")}let y=lerp3(58,6,k*(1-t)),j=f>126&&f<154&&f%4<2?1:0;ground(d,l=>part(l,m=>rect(m,-9+j,y,13,Math.max(0,57-y)),BLACK,{tidy:!1,n:2}),57)},fx:(d,f)=>{for(let s of[130,138,146])
dust(d,f-s,-3,9);for(let s of[22,36,50]){let n=f-s;if(n>0&&n<14)for(let i=0;i<12;i++){let a2=i*TAU2/12;raw(d,-3+Math.cos(a2)*(9+n),30+Math.sin(a2)*(24+n*.6),n>8?"#8f8bab88":"#cfc8f\
f")}}}});let roadster=(d,f,j,k=1)=>{if(k>.9)for(let y=53;y<56;y++)for(let x=10;x<60;x++)d[(y+20)*104+x+16]=null;roadBody(d,f,j,k)},roadBody=(d,f,j,k)=>grow(d,k,38,57,l=>{let y=j;part(
l,m=>blob(m,[[-10,47+y],[-9,40+y],[4,38+y],[18,39+y],[28,43+y],[62,43+y],[72,38+y],[80,40+y],[82,50+y],[76,53+y],[-6,53+y]]),REDS,{n:3}),line2(l,14,38+y,20,27+y,"#c3c6d4",2),line2(
l,24,45+y,62,45+y,REDS[0]),rect(l,44,47+y,5,1,WHITE),part(l,m=>ell(m,-8,44+y,2.4,2.4),["#e0a83a","#ffe08a",WHITE],{tidy:!1}),rect(l,-10,50+y,14,2,"#c3c6d4");for(let x of[6,64]){part(
l,m=>ell(m,x,51.6,5.8,5.6),BLACK,{n:2}),ell(l,x,51.6,2.6,2.6,"#c3c6d4");let a2=-f*.9;rect(l,x+Math.cos(a2)*1.6,51.6+Math.sin(a2)*1.6,1,1,INK3)}}),driving=(f,k)=>({by:3*k,f1y:-9*k,f2y:-9*
k,f3y:-9*k,f4y:-9*k,shades:Math.max(0,k),birdshades:k>.9,eye:"calm",ear:k>.8?-1-(f%6<3?1:0):0,hy:k*(f%12<6?0:1)});add("cruise",EGG,"Drives past",{len:48,speed:3,keep:1,pose:(f,o)=>({
...driving(f,1),dy:f%8<2?-1:0,noshadow:0,flap:f%12<6?.6:.2,up:f%12<6?1:0,beye:"happy"}),fx:(d,f)=>{roadster(d,f,f%8<2?-1:0);for(let i=0;i<2;i++){let x=84+(f+i*6)%12*.3,r2=2.4-(f+i*
6)%12*.16;r2>.6&&ell(d,x,51-(f+i*6)%12*.5,r2,r2,DUSTY)}}}),add("pullup",EGG,"Pulls up",{len:160,once:1,keep:1,pose:(f,o)=>{let k=o?.item==="here"?1-go(f,140,150):bump(f,14,24,140,150),
d_=f>40&&f<126?1:0,s=f%12<6;return{...driving(f,k),hy:d_&&s?2:0,ha:d_?s?-3:2:0,bf:f>60&&f<100?-1:1,up:d_&&s?3:0,flap:d_?s?.8:.3:0,beye:d_?"happy":"open",bo:d_&&f%24<8?1:0,dy:d_&&f%
12<2?-1:0}},fx:(d,f,P,o)=>{let on=f>26&&f<136;roadster(d,on?f:0,on&&f%12<2?-1:0,(o?.item==="here"?1:go(f,0,14))*(1-go(f,148,159))),f>40&&f<128&&notes(d,f-40,34,4,3)}}),add("noodle",
EGG,"One noodle, two ends",{len:168,once:1,keep:1,pose:(f,o)=>{let u=go(f,14,26)*(1-go(f,140,152)),k=go(f,6,18)*(1-go(f,142,158)),n=go(f,46,86),h=bump(f,86,90,112,120);return{...pose(
LIE,u),hy:6*u,hx:-2*u-1*h,...away2(f,k,lerp3(-10,2,n)+0*h,lerp3(48,47,n),{bf:f>11&&f<151?-1:1,beye:h>.3||f>122&&f<140?"happy":f>80&&f<88?"wide":"open",ba:f>30&&f<84&&f%8<4?4:0}),chew:f>
40&&f<84&&f%8<4?1:0,eye:h>.5?"shut":f>78&&f<90?"open":f>122&&f<138?"happy":"calm"}},fx:(d,f,P)=>{stands(d,f,168,-2,l=>{if(part(l,m=>poly(m,[[-13,52],[9,52],[6,56],[-10,56]]),["#c9c\
be6",WHITE,WHITE],{tidy:!1}),f<126&&part(l,m=>ell(m,f<90?-1:lerp3(-1,-5,go(f,100,112)),50,2.6,2.4),["#5b2f22","#8a4a33","#b8704f"],{tidy:!1}),f<34)for(let i=0;i<4;i++)line2(l,-9+i*
4,51,-6+i*4,50-i%2,GOLD2[1])});let[x,y]=tip(P),n=go(f,46,86),bx=P.bx+8,by=P.by2-5;if(f>32&&f<86){let k=go(f,32,40),m=(x+bx)/2,s=(1-n)*7;curve(d,[[lerp3(m,bx,k),lerp3(50,by,k)],[m-2,
47+s],[m+2,47+s],[lerp3(m,x,k),lerp3(50,y,k)]],2,2,GOLD2[1])}hearts(d,f-86,6,30,4,2,7)}});let tumbler=(d,n)=>{part(d,l=>{line2(l,-4,44,-8,30,1,2),line2(l,-8,30,-13,29,1,2)},REDS,{tidy:!1});
for(let[x,y]of[[-7,34],[-11,29]])rect(d,x,y,2,1,WHITE);if(part(d,l=>poly(l,[[-12,37],[6,37],[4,56],[-10,56]]),["#93b4d2","#c4dcf0",WHITE],{tidy:!1}),poly(d,[[-10.6,43],[4.6,43],[3.4,
53.6],[-9.4,53.6]],"#5fb4f2"),ell(d,-3,43,7.6,2.2,"#a9dcff"),ell(d,-3,37.4,8,1.6,"#e9f6ff"),ell(d,-3,37.6,6.6,1,"#93b4d2"),n<16){for(let r2 of[n*.5,n*.5-3])if(r2>.8&&r2<7.4)for(let a2=0;a2<
TAU2;a2+=.22)raw(d,-3+Math.cos(a2)*r2,43+Math.sin(a2)*r2*.3,WHITE)}rect(d,-9,45,1,6,WHITE)};add("ripple",EGG,"Something is coming",{len:176,once:1,keep:1,pose:(f,o)=>{let T=[14,34,
54,72,88],hit=T.some(s=>f>=s&&f<s+4),n=bump(f,126,134,154,166);return{dx:hit&&f%2?1:0,dy:hit&&f%4<2?-1:0,eye:f>58&&f<100?"open":n>.4?"happy":"calm",lx:f>58&&f<160?1:0,ear:hit?1:0,beye:f>
14&&f<104?"wide":n>.4?"happy":"open",bf:f>40&&f<160?-1:1,up:hit?3:0,flap:hit?.8:0}},bg:(d,f)=>{let T=[72,88,104,120],i=T.filter(s=>f>=s).length;if(f>60){let x=keys(f,[60,79],[72,76],
[78,76],[88,72],[94,72],[104,68],[110,68],[120,64],[150,64],[172,46]),y=55-(f>60&&f<121&&(f-60)%16>6,0),k=go(f,60,72)*(1-go(f,164,175));grow(d,k,x,55,l=>pup(l,x,y,f,{kind:1,walk:f<
120||f>150,open:f>124&&f<138&&f%8<5}))}},fx:(d,f)=>{let T=[14,34,54,72,88,104,120],n=Math.min(...T.map(s=>f-s).filter(q=>q>=0).concat(99));if(stands(d,f,176,-3,l=>{tumbler(l,n)}),f>
60&&f<122){let x=keys(f,[72,76],[88,72],[104,68],[120,64]);for(let s of T.slice(3))dust(d,f-s,x,6)}}});let plank=(d,x0,x1,y)=>part(d,l=>rect(l,x0,y,x1-x0,4),TIMBER,{tidy:!1});add("\
trojan",EGG,"A present for the city",{len:176,once:1,keep:1,pose:(f,o)=>{let u=go(f,6,22)*(1-go(f,150,166)),r2=f>40&&f<76?1:0;return{dy:-8*u-(r2&&f%8<2?1:0),noshadow:u>.1?1:0,eye:f>
100&&f<128?"open":"calm",lx:f>100&&f<128?1:0,ly:0,...away2(f,bump(f,82,92,134,146),72,14,{fly:1,bf:1,beye:"happy"}),ear:0}},post:(d,f,P,o)=>turned(d,o,go(f,14,38)*(1-go(f,134,156)),
["#94703a","#cda05a","#f0d096","#6e4c2a"]),fx:(d,f,P)=>{let k=go(f,2,16)*(1-go(f,156,172)),j=P.dy+8*go(f,6,22)*(1-go(f,150,166));grow(d,k,40,56,l=>{plank(l,16,70,48+j);for(let x of[
24,61]){part(l,m=>ell(m,x,52.6,3.8,3.6),TIMBER,{tidy:!1});let a2=f>40&&f<76?-f*.5:0;line2(l,x-2*Math.cos(a2),52.6-2*Math.sin(a2),x+2*Math.cos(a2),52.6+2*Math.sin(a2),TIMBER[0])}line2(
l,16,50,4,54,"#c08f3a"),line2(l,4,54,-8,55,"#c08f3a")});let h=bump(f,88,98,128,136);if(h>.05){let[x,y]=onBack(P,48,38);part(d,l=>rect(l,x-7,y-6,15,12),["#1c1420"],{tidy:!1});for(let i of[
0,1]){let g=go(f,98+i*6,106+i*6)*(1-go(f,120,127));if(g>.1){let t=layer();birdie(t,x-2+i*7,y+7+9*(1-g),COLOURS3[["sand","slate"][i]][3],{f:1,eye:f%24<3?"shut":"open",open:f>110&&f%
10<5?1:0});for(let q=0;q<t.length;q++){let u=q%104-16,v=(q/104|0)-20;t[q]&&v<y+6&&v>y-6&&u>x-7&&u<x+8&&(d[q]=t[q])}}}let w=15*(1-h);w>1&&part(d,l=>rect(l,x-7,y-6,w,12),["#94703a","\
#cda05a","#f0d096"],{tidy:!1}),part(d,l=>rect(l,x+8,y-6,2+5*h,12),["#94703a","#cda05a","#f0d096"],{tidy:!1})}if(f>40&&f<76)for(let o of[0,6]){let q=(f+o)%12;q<7&&ell(d,72+q*1.4,55-
q*.4,1.8-q*.2,1.8-q*.2,DUSTY)}}});let NEMES=k=>(d,X)=>{let[u,v]=at(X(30),20);grow(d,k,u,v,l=>{let p=[[17,26],[20,18],[28,14.6],[38,16.4],[44,25],[47,40],[44,48],[36,47],[38,36],[34,
27],[26,22.6]].map(([x,y])=>[X(x),y]),t=layer(),[cx2,cy2]=at(X(31),32);part(t,m=>blob(m,p),["#c98a1b","#ffd45e","#fff0ae"],{n:1});for(let i=0;i<t.length;i++)if(t[i]){let x=i%104-16,
y=(i/104|0)-20,b2=y>cy2?(y-cy2)/3.4:Math.atan2(cy2-y,x-cx2)*3.6+40;l[i]=t[i]!==INK3&&Math.floor(b2)%2?"#3568b8":t[i]}let[a2,b]=[X(20),18];part(l,m=>rect(m,a2-1,b-3,2,4),GOLD2,{tidy:!1})})};
add("sphinx",EGG,"An ancient wonder",{len:176,once:1,keep:1,pose:(f,o)=>{let u=bump(f,6,20,150,166),h=go(f,24,34)*(1-go(f,144,154));return{...pose({...LIE,by:4,f1x:-9,f3x:-10,f2x:1,
f4x:2,hy:-1,lean:5},u),nohat:h>.97?1:0,wig:h>.02?NEMES(h):null,eye:f>38&&f<108?"calm":f>=108&&f<136?"open":"calm",ly:f>110&&f<132?1:0,...away2(f,go(f,4,16)*(1-go(f,154,170)),keys(f,
[4,60],[82,60],[96,24],[116,24],[130,60],[176,60]),keys(f,[4,27],[82,27],[89,0],[96,12],[116,12],[123,0],[130,27],[176,27]),{}),flap:f>4&&f<16||f>82&&f<97||f>116&&f<130||f>154&&f<170?
beat(f):0,ba:f>100&&f<106?-20:0,bf:f>112&&f<134?-1:1,beye:f>106&&f<124?"wide":"open"}},bg:(d,f)=>{let k=go(f,10,30)*(1-go(f,142,160));k<.05||ground(d,l=>{for(let[x,w,h,z]of[[66,24,
40,0],[6,17,28,1]]){let t=57-h*k;part(l,m=>poly(m,[[x-w,57],[x,t],[x+w,57]]),z?["#c79a52","#e0b469","#f3d391"]:["#b98a48","#d8a95c","#efcb85"],{tidy:!1}),poly(l,[[x+1,t+2],[x+w-2,56],
[x+w*.3,56]],z?"#c79a52":"#b98a48")}},56)},post:(d,f,P,o)=>turned(d,o,go(f,26,46)*(1-go(f,136,154)),["#a87f45","#dab472","#f3dba4","#8f6a38"]),fx:(d,f,P)=>{let k=go(f,6,24)*(1-go(f,
146,164));k>.1&&ground(d,l=>part(l,m=>blob(m,[[-15,60],[-6,57-3*k],[12,57-2*k],[36,57-3.4*k],[62,57-2*k],[80,57-3.4*k],[87,60]]),["#c79a52","#e8c07a","#ffe3ae"],{tidy:!1}),57);let n=f-
106;if(n>=0&&f<140){let[x,y]=spot(P,12,34),v=Math.min(51,y+n*n*.3),c=n<10?0:1;part(d,l=>blob(l,[[x-4,v-3],[x,v-4],[x+3,v-1],[x+1,v+3],[x-3,v+2]]),["#8f6a38","#a87f45","#dab472"],{tidy:!1}),
c&&n<18&&dust(d,n-10,x,5,53)}if(f>40&&f<134)for(let i=0;i<4;i++){let q=(f*1.4+i*26)%100;raw(d,-12+q,10+i*9+2*Math.sin(q/8),"#e8c07a"),raw(d,-11+q,10+i*9+2*Math.sin(q/8),"#e8c07a")}}});
let bigRock=(d,x,y,a2,r2=15)=>{part(d,l=>ell(l,x,y,r2,r2),STONE,{n:4});for(let[q,n,s]of[[.3,.5,2],[1.9,.6,3],[3.4,.35,2],[4.6,.66,2]]){let u=x+Math.cos(q+a2)*r2*n,v=y+Math.sin(q+a2)*
r2*n;rect(d,u,v,s,1,STONE[0]),rect(d,u+1,v+1,s,1,STONE[0])}},CRACKS=[[[0,-10],[-2,-5]],[[-2,-5],[3,-1]],[[3,-1],[-1,4]],[[-1,4],[2,9]],[[3,-1],[8,1]]];add("steal-boulder",EGG,"Slep\
t through it",{len:160,once:1,keep:1,pose:(f,o)=>{let u=go(f,0,12)*(1-go(f,140,156)),hit=f>62&&f<68,fly=(hatted(o),0);return{...pose(LIE,u),hy:7*u,sq:hit?2:wave(f/2,2)>.2?1:0,eye:f>
6&&f<104||f>112&&f<144?"shut":"calm",dx:hit?1:0,ear:hit?1:0,...away2(f,bump(f,40,50,126,142),keys(f,[40,40],[54,36],[76,36],[90,0],[120,0],[134,30]),keys(f,[40,6],[54,2],[76,2],[90,
34],[120,34],[134,6]),{}),flap:f>40&&f<90||f>118&&f<142?beat(f):0,beye:f>26&&f<78?"wide":f<26?"shut":"happy",bf:(f>92&&f<118,1)}},bg:(d,f)=>{if(f<20||f>152)return;let t=ramp(f,20,40),
y=f<40?lerp3(-34,45,t*t):45-7*arc(ramp(f,40,50)),x=f<50?-4:lerp3(-4,-1,go(f,50,62)),k=1-go(f,134,151),z=f>62&&f<72?-Math.sin((f-62)/2)*(72-f)/10:0;if(f<132){bigRock(d,x+z,y,(x+z+4)/
5,11);let c=ramp(f,112,130);c>0&&CRACKS.forEach(([a2,b],i)=>{c>i/5&&line2(d,x+a2[0],y+a2[1],x+b[0],y+b[1],INK3)})}else if(k>.05)for(let i=0;i<8;i++){let n=f-132,u=x+2+(i-3.5)*(2.2+
Math.min(n,9)*.28),v=Math.min(54.5,y-7+i%3*6+n*n*.22),r2=(2+i*7%3)*k;part(d,l=>ell(l,u,v,r2,r2*.9),STONE,{tidy:!1})}},fx:(d,f,P,o)=>{dust(d,f-40,-10,14),dust(d,f-136,-2,14),dust(d,
f-62,4,6),(f>10&&f<60||f>72&&f<140)&&zz(d,f%48,...hatted(o)?[4,20]:[22,18])}});let CLOTH=["#2a5ea8","#3f86d8","#8fc4ff"],sling=(d,k,s)=>{let top=15+s,m=v=>50+(v-50)*k;for(let x of[
37,63])part(d,l=>line2(l,m(x),41,50+Math.sign(x-50),top+2,1,2),CLOTH,{tidy:!1});part(d,l=>blob(l,[[m(35),40],[m(50),43],[m(65),40],[m(64),49],[m(57),53.6],[m(43),53.6],[m(36),49]]),
CLOTH,{n:2});for(let x of[41,46,51,56])line2(d,m(x),46,m(x+2),46,"#bfe0ff");part(d,l=>ell(l,50.5,top,2.6,2.6),GOLD2,{tidy:!1}),rect(d,50,top,1,1,INK3)};add("steal-spider",EGG,"Too \
heavy for the thread",{len:160,once:1,keep:1,pose:(f,o)=>{let u=go(f,20,44)*(1-go(f,62,112)),s=Math.sin(f/7),k=bump(f,16,26,112,124),sn=f-124;return{dy:Math.round(-17*u),rot:7*DEG*
s*u,noshadow:u>.6?1:0,by:0,f1x:2*k*u,f1y:3*u,f2y:3*u,f3y:2*u,f4y:2*u,hy:4*u,eye:f>56&&f<60||f>96&&f<99?"shut":sn>0&&sn<14?"open":"calm",ear:u>.5?1:0,...away2(f,bump(f,4,14,128,144),
49,keys(f,[4,10],[62,2],[112,12],[124,14])-6*u,{bf:1,fly:1,beye:f>60&&f<124?"mad":"open",bo:f>62&&f<124&&f%8<4?1:0}),sq:sn>0&&sn<5?2:0}},bg:(d,f,P)=>{let[x,y]=onBack(P,50,14),g=go(
f,6,18),n=f-122;n<0?line2(d,50,-20,x,lerp3(-20,y,g),WHITE):n<14&&(line2(d,50,-20,50+3*Math.sin(n),-20+20*(1-n/14),WHITE),line2(d,x,y,x+6+n,y-14+n*2.4>y?y:y-14+n*2.4,WHITE))},fx:(d,f,P)=>{
let k=go(f,14,22)*(1-go(f,126,136));k>.1&&inFrame(P.dx,P.dy,P.rot,38,43,()=>inBody(P,()=>{sling(d,k,P.sq)})),dust(d,f-124,40,20)}});let tutu=(d,k,s,w)=>{let puff=go(k,.35,1),wrap2=Math.
round(27*ramp(k,0,.45)),skirt=(len,ramp2)=>part(d,l=>{let hem=[];for(let i=0;i<=8;i++){let a2=(-78+i*16)*DEG;hem.push([48+Math.cos(a2)*len+(i%2?w:0),37+s/2+Math.sin(a2)*(len-2)])}poly(
l,[[46,24+s],...hem,[47,50]]);for(let[x,y]of hem)ell(l,x,y,1+2*puff,1+1.8*puff)},ramp2,{n:2,tidy:!1});if(puff>.15&&(skirt(22*puff,["#e9a3bd","#ffd9e6","#fff1f6"]),skirt(15*puff,["#\
d9789b","#ffb3cb","#ffdbe7"]),puff>.9))for(let i=1;i<8;i++){let a2=(-78+i*16)*DEG;line2(d,50+Math.cos(a2)*6,37+s/2+Math.sin(a2)*10,48+Math.cos(a2)*13,37+s/2+Math.sin(a2)*13,"#e88fa\
e")}part(d,l=>{for(let i=0;i<wrap2;i++)rect(l,45+2.5*Math.sin(Math.PI*i/26),24+s+i*(26-s)/26,3,1.5)},["#b23a62","#e0608a","#ff94b4"],{tidy:!1})};add("steal-ballet",EGG,"Grace itsel\
f",{len:160,once:1,keep:1,pose:(f,o)=>{let k=bump(f,14,24,134,146),a2=bump(f,30,38,48,54),b=bump(f,58,66,74,80),t=k>.9&&f<86?Math.abs(Math.sin(f/3)):0,j=f>92&&f<112?arc((f-92)/20):
0,c=bump(f,86,91,92,95),hit=f>111&&f<118;return{lean:9*a2+9*b-0*c,by:3*c,dy:-17*j-Math.round(t*k),f1x:-7*a2-8*j,f1y:-7*a2,f3x:-7*b-9*j,f3y:-7*b,f2x:8*j,f4x:8*j,f1y2:0,sq:hit?3:0,hy:hit?
3:-2*(a2+b),ha:6*(a2+b),eye:a2+b>.4||j>0?"shut":hit?"open":"calm",beye:hit?"wide":a2+b>.4||j?"happy":"open",flap:a2+b>.3?.8:j>0||f>111&&f<124||hatted(o)&&(f>6&&f<15||f>146&&f<155)?
beat(f):0,up:(hatted(o)?10*bump(f,6,13,147,154):0)+(f>111&&f<126?8*arc((f-111)/15):0),ear:hit?2:0,noshadow:0}},fx:(d,f,P)=>{let k=go(f,6,16)*(1-go(f,142,154));if(k>.05&&inFrame(P.dx,
P.dy,P.rot,38,43,()=>inBody(P,()=>tutu(d,k,P.sq,Math.sin(f/3)*(f>26&&f<120?1:0)))),dust(d,f-112,40,26),dust(d,f-114,40,18),f>26&&f<90&&twinkle(d,f,[[-6,10,0],[74,8,12],[80,34,24],[
-10,34,36]],"#ffc4d8"),f>128&&f<140)for(let i of[0,1,2])star(d,20+i*24,2+i%2*5,f%4<2?1:0)}}),add("steal-caught",EGG,"The one that did not get away",{len:176,once:1,keep:1,pose:(f,o)=>{
let p=bump(f,82,87,106,118),n=f>60&&f<82&&f%10<3?1:0,e2=bump(f,118,124,128,134);return{...breathe(f),hy:2*n-3*p,ha:11*p,lean:4*p,eye:f>26&&f<58?f>44?"shut":"calm":f>60&&f<108?"open":
f>120&&f<160?"happy":"calm",beye:f>60&&f<110?"wide":f>118?"happy":f>40&&f<58?"shut":"open",up:f>92&&f<108?4*arc((f-92)/16):0,flap:f>92&&f<108?beat(f):0,chew:f>132&&f<158&&f%8<4?1:0,
open:e2}},bg:(d,f)=>{let k=go(f,2,14)*(1-go(f,158,172));if(k>.05&&(ell(d,-4,56,12*k,2.2,"#2a62a8"),ell(d,-4,55.6,10*k,1.4,"#7cc7ff"),f>60&&f<84))for(let s of[-1,1])raw(d,-4+s*(2+f%
10),55,WHITE)},held:null,fx:(d,f,P)=>{let k=go(f,6,18)*(1-go(f,112,122)),[x,y]=tip(P),p=bump(f,82,87,130,131),tx=x-12+3*p,ty=y-26-3*p;if(k>.1){let u=lerp3(x,tx,k),v=lerp3(y,ty,k);line2(
d,x+1,y+1,x-5,y-1,TIMBER[1],2),line2(d,x-5,y-1,u,v,TIMBER[1],2);let n=f>60&&f<82&&f%10<3?2:0,h=f<82?53+n:lerp3(53,14,go(f,82,90))+0;if(k>.9&&(line2(d,u,v,f<82?-4:u-1+2*Math.sin(f/4),
h,"#dcd8f0"),f<82&&part(d,l=>ell(l,-4,h,1.6,1.8),REDS,{tidy:!1})),f>=82&&f<112){let c=u-1+2*Math.sin(f/4);ITEMS.yuzu(d,c,h+8);for(let s of[0,5]){let q=(f+s)%10;f<104&&drop(d,c+(s?2:
-2),h+9+q*1.4)}}}if(f>=112&&f<126){let t=ramp(f,112,124),u=lerp3(tx,x+2,t),v=lerp3(22,y+2,t)-12*arc(t);ITEMS.yuzu(d,u,v)}for(let s of[82]){let q=f-s;if(q>0&&q<10)for(let i of[-2,-1,
1,2])drop(d,-4+i*(2+q*.7),54-14*arc(q/10)/Math.abs(i))}hearts(d,f-128,20,16,2,2,8)}}),add("coin","Bringing you things","The bird brings a coin",{len:54,once:1,keep:1,pose:(f,o)=>{let P={
...REST2,o},it=pull({at:[3,55],high:11},f/53,P);return it.y=Math.min(55,it.y),{...breathe(0),...P,it,open:0,eye:f>24&&f<28?"shut":f>30&&f<44?"open":"calm",ly:f>34?1:0,lx:f>26?0:1,hy:2*
go(f,38,46)}},mid:(d,f,P)=>{P.it.size&&P.it.under&&ITEMS.coin(d,P.it.x,P.it.y)},fx:(d,f,P)=>{P.it.size&&!P.it.under&&ITEMS.coin(d,P.it.x,P.it.y),f>42&&star(d,6,47,f<44||f>51?0:f<49?
2:1,"#fff1a8")}}),add("shaken","You pick it up","Does not mind. The bird does",{pose:(f,o)=>{let s=wave(f,6),l=wave(f,6,-.14),t=wave(f,6,-.26);return{dy:-9,dx:3*s,rot:-6*DEG*l,hx:-1.6*
t,hy:1,ha:3*l,ear:2*t,f1x:-4*t,f3x:-3*l,f2x:-4*l,f4x:-4*t,f1y:2+l,f3y:2-l,f2y:2-t,f4y:2+t,eye:f>28&&f<33?"shut":"calm",free:1,bx:(hatted(o)?52:30)+7*wave(f,1),by2:(hatted(o)?6:2)+2*
wave(f,2,.2),flap:beat(f*1.5),bf:f%48>12&&f%48<36?-1:1,beye:"wide",bo:f%16<8?.8:0,noshadow:1}},fx:(d,f,P)=>sweat(d,f,P.bx-4,P.by2-7)}),add("woozy","You pick it up","The bird needs \
a moment",{len:44,once:1,pose:(f,o)=>{let k=1-go(f,12,22),a2=f*.5,r2=f>21&&f<37?1-ramp(f,30,37):0,x=hatted(o)?52:28;return{...breathe(f),ear:f>3&&f<9?f%2?1:-1:0,lean:1.5*Math.sin(f*
.5)*(1-go(f,8,16)),eye:f>22&&f<27?"shut":"calm",free:k,bx:x+9*Math.cos(a2),by2:(hatted(o)?8:4)+4*Math.sin(a2),flap:k>.03?beat(f):0,bf:k>.5&&Math.sin(a2)<0?-1:1,ba:14*Math.sin(f*.7)*
r2-20*Math.sin(a2)*k,beye:f<36?"x":f<39?"shut":"open",lx:0,ly:0}},fx:(d,f,P,o)=>{let[x,y]=birdAt(P,o);f>14&&f<38&&stars3(d,f,x+1,y-11,8*bump(f,14,20,32,37)),f<14&&sweat(d,f,x-4,y-7)}});
let seal=d=>{let gap=i=>!d[i],shut=(i,but)=>[1,-1,104,-104].every(k=>i+k===but||!gap(i+k));for(let y=1;y<79;y++)for(let x=1;x<103;x++){let i=y*104+x;if(gap(i)){if(shut(i))d[i]=INK3;else
for(let k of[1,104])if(gap(i+k)&&i+k+104<d.length&&shut(i,i+k)&&shut(i+k,i)){d[i]=d[i+k]=INK3;break}}}return d},fpsOf=id=>A[id].fps||16,ANIMS=Object.keys(A),total=(id,cycles=1,inHand)=>(A[id].
item?PULL*(A[id].back==="gone"?1:2)-(inHand?PULL:0):0)+A[id].len*cycles;function poseAt(id,f,o={}){let a2=A[id],L=a2.len,n=o.cycles||1,P={...REST2},phase="loop",g=f,it=null,k=1;if(P.
o=o,a2.item&&o.inHand&&(f+=PULL),a2.item&&(f<PULL?(phase="in",k=f/PULL):f>=PULL+L*n?(phase="out",k=Math.max(0,1-(f-PULL-L*n+1)/PULL)):g=f-PULL),phase==="loop")g=a2.once?Math.min(g,
L-1):(g%L+L)%L,Object.assign(P,a2.pose(g,o));else{let q={...REST2,...a2.pose(phase==="in"?0:L-1,o)},m=go(k,.55,1);for(let key in REST2)P[key]=lerp3(REST2[key],q[key],m);P.sit=q.sit,
it=pull(a2,k,P,m)}P.eye||(P.eye=phase==="loop"&&!a2.once&&(g%48===30||g%48===31)?"shut":"calm"),P.track&&o.lx!==void 0&&(P.lx=o.lx,P.ly=o.ly);let before=phase==="loop"?{...REST2,...a2.
pose(a2.once?Math.max(0,g-2):(g-2+L)%L,o)}:P;return P.vx=clamp2((P.dx+(P.hx-before.hx)-before.dx)*.8,-4,4),P.vy=clamp2((P.dy+P.hy-(before.dy+before.hy))*.6,-4,4),P._={id,g,f,phase,
it,k,age:f-(a2.item?PULL:0),left:total(id,n)-1-f},P}let HANDED=["call","teach","crew","thanks","carry","give","take"],sizeOf=(a2,P,o)=>o.coming!==void 0&&!a2.item&&!o.item?o.coming:
a2.item||o.steady||a2.keep?1:Math.min(1,(P._.left+1)/6,(P._.age+1)/6);function render(P,o={}){let d=layer(),{g,phase,it,f}=P._,a2=A[P._.id],now2=phase==="loop",size2=sizeOf(a2,P,o),
props=fn=>{if(size2>=1)return fn(d);let t=layer();fn(t),pieces2(d,t,size2)};M=[1,0,0,1,0,0],now2&&a2.bg&&props(l=>a2.bg(l,g,P,o));let thing=l=>still(()=>{it&&it.size!==0&&ITEMS[phase===
"out"&&a2.back||a2.item](l,it.x,it.y)}),him=(l,w)=>figure(l,P,{...o,f,held:now2&&a2.held?l2=>still(()=>a2.held(l2,g,P,o)):it?.beak?thing:null,onHead:now2&&a2.onHead?(l2,X)=>a2.onHead(
l2,X,g,P,o):null,behind:it?.under?thing:now2&&a2.mid?l2=>a2.mid(l2,g,P,o):null}),own3=layer();return P.zoom<1?grow(own3,P.zoom,SHADE+P.dx,43+P.dy,him):him(own3),seal(own3).forEach(
(c,i)=>{c&&(d[i]=c)}),it&&!it.under&&!it.beak&&it.size!==0&&grow(d,it.size??1,it.x,it.y,thing),now2&&a2.fx&&props(l=>a2.fx(l,g,P,o)),o.shadow!==!1&&!P.noshadow&&shadow(d,SHADE+P.dx+
(P.sx||0),Math.max(5,WIDE2+Math.min(0,P.dy)*.3),1+P.dy/40),now2&&a2.post&&!o.nopost?a2.post(d,g,P,o):d}let around=(P,o)=>{let{id,g,phase,it}=P._,a2=A[id],under=layer(),over2=layer();
if(phase==="loop"?(a2.bg?.(under,g,P,o),a2.fx?.(over2,g,P,o)):it&&it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](over2,it.x,it.y),phase==="loop"&&a2.post){let p={...P},was=render(
p,{...o,nopost:1});a2.post(was.slice(),g,p,o).forEach((c,i)=>{c&&c!==was[i]&&(over2[i]=c)})}return[under,over2]},draw2=(id,f,o)=>render(poseAt(id,f,o),o),paint2=(canvas,d)=>{let x=canvas.
getContext("2d"),img=x.createImageData(104,80);for(let i=0;i<d.length;i++)if(d[i]){let c=d[i],j=i*4;img.data[j]=parseInt(c.slice(1,3),16),img.data[j+1]=parseInt(c.slice(3,5),16),img.
data[j+2]=parseInt(c.slice(5,7),16),img.data[j+3]=c.length>7?parseInt(c.slice(7,9),16):255}x.putImageData(img,0,0)};class Mascot{constructor(canvas,opts={}){this.canvas=canvas,canvas.
width=104,canvas.height=80,this.opts=opts,this.still=opts.still??matchMedia("(prefers-reduced-motion: reduce)").matches,this.onframe=null,this.id="idle",this.t0=performance.now(),this.
last=-1,this.o={},this.end=null,this.blend=0;let tick=now2=>{this.raf=requestAnimationFrame(tick),this.step(now2)};this.raf=requestAnimationFrame(tick)}play(id,o={}){if(!A[id])throw new Error(
"No animation called "+id);this.end?.(!1),this.from=this.pose;let p=this.pose?._;return p&&p.left>5&&id!==this.id&&(this.rest={l:around(this.pose,{...this.opts,...this.o}),n:5}),this.
blend=this.pose?6:0,this.id=id,this.o={cycles:1,...o},this.forever=o.cycles===0,this.forever&&(this.o.cycles=1e6),this.t0=performance.now(),this.last=-1,new Promise(r2=>{this.end=ok=>{
this.end=null,r2(ok)}})}look(x,y){this.lx=x,this.ly=y}step(now2){let f=Math.floor((now2-this.t0)/1e3*fpsOf(this.id)*(this.opts.speed||1));if(f===this.last||f<0)return;let n=f-this.
last;this.last=f;let a2=A[this.id],len=total(this.id,this.o.cycles,this.o.inHand);if(!this.forever&&f>=len){if(a2.hold)f=len-1;else{let end=this.end;if(end&&(end(!0),this.end||this.
last===-1))return;f=a2.once?len-1:f%len}a2.hold&&this.end?.(!0)}let o={...this.opts,...this.o};this.lx!==void 0&&(o.lx=this.lx,o.ly=this.ly);let P=poseAt(this.id,this.still?a2.item?
PULL+20:a2.once?Math.min(20,a2.len-1):20:f,o);if(this.blend>0&&this.from&&!this.still){let t=ease2(1-this.blend/7);for(let k in REST2){let v=this.from[k];k==="rot"&&(v-=Math.round(
(v-P[k])/TAU2)*TAU2),P[k]=lerp3(v,P[k],t)}this.blend-=1}this.pose=P;let d=render(P,o);if(this.rest&&!this.still){let{l,n:n2}=this.rest;pieces2(d,l[0],n2/6,!0),pieces2(d,l[1],n2/6),
--this.rest.n<1&&(this.rest=null)}paint2(this.canvas,d),this.onframe?.(n,f)}destroy(){cancelAnimationFrame(this.raf)}}let kit2={REST:REST2,INK:INK3,WHITE,PAPER,layer,part,inked,ell,
rect,line:line2,blob,poly,still,lerp:lerp3,ease:ease2,clamp:clamp2,wave,ITEMS,frame:(id,f,o={})=>{let was=o.from,k=was?.P?o.mix:1;MIRROR=o.flip??o.dir>0;try{let P=poseAt(id,f,o);if(k<
1){let e2=ease2(k);for(let key in REST2){let v=was.P[key];key==="rot"&&(v-=Math.round((v-P[key])/TAU2)*TAU2),P[key]=lerp3(v,P[key],e2)}}if(k<1){was.P.shades&&!P.shades&&(P.shades=was.
P.shades*(1-k)),was.P.birdshades&&k<.6&&(P.birdshades=1);let w=was.P.wig;w&&!P.wig&&(P.wig=(d2,X,front)=>{let[u,v]=at(X(26),20);grow(d2,1-k,u,v,l=>w(l,X,front))})}let last=was?.P?.
_.id,d=render(P,k<1&&last!==id&&!(HANDED.includes(last)&&HANDED.includes(id))?{...o,coming:k}:o);return k<1&&was.P._.left>5&&was.P._.id!==id&&(was.rest??=around(was.P,was.o),pieces2(
d,was.rest[0],1-k,!0),pieces2(d,was.rest[1],1-k)),d.P=P,d.o=o,d}finally{MIRROR=!1}},crop:fn=>{let l=layer();fn(l);let x0=104,y0=80,x1=0,y1=0;l.forEach((c,i)=>{if(!c)return;let x=i%
104,y=i/104|0;x0=Math.min(x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)});let px=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)px.push(l[y*104+x]);return{w:x1-x0+1,
h:y1-y0+1,px}},picture:(w,h,fn)=>{let l=layer();fn(l);let px=[],a2=16-(w>>1),b=20-h+2;for(let y=0;y<h;y++)for(let x=0;x<w;x++)px.push(x+a2>=0?l[(y+b)*104+x+a2]:null);return{w,h,px}},
task:(d,i,x,y,f)=>{let n=i%3;if(n===0)part(d,l=>rect(l,x-4,y,7,1),GREY,{tidy:!1}),part(d,l=>line2(l,x-4,y-1,x-6,y-6,1,2),GREY,{tidy:!1}),f%12<7&&put2(d,x-4,y-4,"#8fd6ff");else if(n===
1)part(d,l=>{rect(l,x-5,y-1,9,2)},["#8b62e0"],{tidy:!1}),rect(d,x-4,y-2,3,1,PAPER),rect(d,x,y-2,3,1,PAPER),f%24<5&&line2(d,x-1,y-2,x-1+f%24-2,y-5,WHITE);else{let u=x-2+Math.round(2*
Math.sin(f/6));part(d,l=>{rect(l,u-2,y-4,4,4),line2(l,u+2,y,u+4,y+1)},["#a9e0ff"],{tidy:!1})}},infoOf:()=>Object.fromEntries(ANIMS.map(k=>[k,{name:A[k].name,group:A[k].group,once:!!A[k].
once}])),introOf:id=>A[id]?.item?PULL:0,outroOf:id=>A[id]?.item&&A[id].back!=="gone"?PULL:0,...EXTRA},api={id:ID,name:NAME,OUTFITS,SLOTS:SLOTS2,COLOURS:COLOURS3,CREW:[],fpsOf,A,ANIMS,
ITEMS,W:104,H:80,OX:16,OY:20,FPS:16,FLOOR:55,PULL,total,draw:draw2,layer,paint:paint2,Mascot,kit:kit2};typeof module<"u"?module.exports=api:(root.PIXEL_MASCOTS??={})[ID]=api})(typeof globalThis2<
"u"?globalThis2:this);let rnd6=n=>Math.random()*n,arch=t=>4*t*(1-t),smooth=t=>t*t*(3-2*t),HIGH=36,SCENES2={flock:async s=>{let p=s.pet,u=s.u,on=s.ground;await s.walk(s.inside(p.x,80)),
s.set("roof");let x=p.x,k=-p.dir,seats=p.wears==="plain"?[[4,26],[22,24],[13,27],[9,36],[18,35]]:[[2,26],[22,24],[7,35],[17,34],[12,44]],tones=["sand","cocoa","slate","rose","brown"],
off=0;seats.forEach(async([a2,b],i)=>{await s.wait(500+i*620);let side=i%2?1:-1,from=[side>0?s.w+40:-40,60+rnd6(on.y*.4)],to=[x+k*a2*u,on.y-(b+5)*u],land=.28,gone=side*(260+rnd6(200)),
T=9e3-i*620;await s.actor("bird",T,t=>{let tt=off?Math.min(1,(performance.now()-off)/900):0;if(off)return{x:to[0]+gone*tt,y:to[1]-300*smooth(tt)-30*tt,flip:side>0,fade:tt>.95?0:1,o:{
fly:1}};let e2=Math.min(1,t/land),q=1-(1-e2)**2;return{x:lerp2(from[0],to[0],q),y:lerp2(from[1],to[1],q)-20*arch(e2),flip:side<0,o:{fly:e2<1?1:0}}},{colour:tones[i]})}),await s.wait(
5600);let n=s.play("sneeze");await s.wait(1250),off=performance.now(),s.shake(4),await n,await s.play("oops")},flood:async s=>{let p=s.pet,u=s.u;if(s.still){await s.play("giggle");
return}let sea=s.water(),top=sea.top;p.y<top+9*u&&await s.jump(s.world.surface("floor"),p.x),s.set("stare"),await s.all([sea.rise(1500)]),s.set("float");let T=3800,crew=[0,1,2].map(
i=>s.actor("swim",T,t=>({x:lerp2(-60,s.w+60+52*u,t)-i*26*u,y:top-5*u+1.5*Math.sin(t*28+i),flip:!0}),{look:i}));await s.swim(p.x+(p.x>s.w/2?-1:1)*80*u),await s.all(crew),s.set("star\
e"),await s.all([sea.drain(1300)])},rain:async s=>{let p=s.pet,on=s.ground;s.set("stare");let got=null,n=14,gold=5+rnd6(6)|0;for(let i=0;i<n&&!got;i++){let x=40+rnd6(s.w-80),spin=rnd6(
6)-3;s.actor("yuzu",i===gold?3800:2600,t=>({x,y:lerp2(-20,on.y-6,t),turn:Math.round(spin*t/(Math.PI/2))*Math.PI/2,fade:Math.min(1,(1-t)*12)}),{gold:i===gold,onclick:at=>(i===gold&&
(got=at),!0)}),await s.wait(330)}for(let i=0;i<24&&!got;i++)await s.wait(150);if(!got){await s.play("chew");return}s.found(),s.burst(got.x,got.y,["#ffc94d","#fff3c4","#ffb02e"],22,
90),await s.play("party")},cruise:async s=>{let p=s.pet,u=s.u,on=s.ground,x=p.x;if(s.still||on.x0>30||on.x1<s.w-30){await s.play("pullup");return}await s.duck(),s.show(s.w+90*u,on.
y),p.dir=-1,s.set("cruise"),await s.carry(Math.max(1600,(s.w-x)*4),t=>{p.x=lerp2(s.w+90*u,x,1-(1-t)**2)}),s.land(on,x),await s.play("pullup",{item:"here"})},ripple:async s=>{let r2=s.
play("ripple");for(let[i,n]of[14,20,20,18,16,16,16].entries())await s.wait(n/16*1e3),s.shake(i<5?3+i:2);await r2,s.say("He is teething.",3e3)},wall:async s=>{s.say("Good wall.",3e3),
await s.play("idle",{cycles:2}),await s.play("hearts")},space:async s=>{s.say("He was up there too.",4e3),await s.play("ride")}},own2=PIXEL_MASCOTS.bruno,{kit,COLOURS:FURS,OX:LEFT,
OY:TOP,FLOOR:GROUND,FPS:RATE2,A:ANIM}=own2,{lerp:lerp2}=kit,SNOWY2=["winter","santa"],LOOKS=own2.SLOTS,WOODEN=["#5b3a29","#8a5a3b","#b98154"];Object.assign(kit.ITEMS,{bucket:(d,x,y)=>{
kit.part(d,l=>kit.poly(l,[[x-6,y-8],[x+7,y-8],[x+5,y+.9],[x-4,y+.9]]),WOODEN,{tidy:!1}),kit.rect(d,x-5,y-8,11,2,"#a9e0ea"),kit.rect(d,x-5,y-3,11,1,"#c9a24a")},song:(d,x,y)=>{kit.ITEMS.
note(d,x,y),kit.rect(d,x-2,y-7,5,6,kit.PAPER),kit.rect(d,x+1,y-7,1,5,kit.INK),kit.rect(d,x-1,y-3,2,2,kit.INK),kit.rect(d,x+2,y-6,1,1,kit.INK)},book:(d,x,y)=>{kit.part(d,l=>kit.rect(
l,x-5,y-6,11,7),["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),kit.rect(d,x-4,y,10,1,kit.PAPER),kit.rect(d,x-2,y-4,5,1,"#ffd166")},lily:(d,x,y)=>{kit.part(d,l=>kit.ell(l,x,y-1,7,2.2),[
"#2c7a4b","#46b06a","#8fdc95"],{tidy:!1}),kit.part(d,l=>kit.ell(l,x+2,y-4,2.4,2),["#e77fa4","#ffb9d1","#fff2f7"],{tidy:!1})},basket:(d,x,y)=>{kit.pup(d,x,y-3,0,{kind:1,lie:1}),kit.
part(d,l=>kit.poly(l,[[x-9,y-5],[x+10,y-5],[x+8,y+.9],[x-7,y+.9]]),["#a8742f","#d8a868","#f2d29a"],{tidy:!1})}});let middle=fn=>{let l=kit.layer();return fn(l),l},SOLO={bird:(f,o={})=>middle(
l=>kit.birdie(l,36,25,FURS[o.colour||"sand"][3],{flap:o.fly?.55+.5*Math.sin(f*Math.PI/3):0,air:!!o.fly,eye:o.fly||f%60>3?"open":"shut"})),pup:(f,o={})=>middle(l=>kit.pup(l,36,27,f,
{kind:o.look||0,walk:!0})),swim:(f,o={})=>middle(l=>{kit.pup(l,36,27,f,{kind:o.look||0,lie:!0});for(let i=(26+own2.OY)*own2.W;i<l.length;i++)l[i]=null}),yuzu:(f,o={})=>middle(l=>o.
gold?kit.part(l,q=>kit.ell(q,36,20,4.4,4.2),["#c98a1b","#ffe066","#ffffff"]):kit.ITEMS.yuzu(l,36,23))};Object.assign(own2,{about:"A capybara, and the bird that lives on him",feet:{
x:38+LEFT,y:GROUND+1+TOP},body:{w:50,h:38,over:12,reach:34},turn:"flip",faces:-1,anims:kit.infoOf(),draw:(id,f,o)=>SOLO[id]?SOLO[id](f,o):kit.frame(id,f,o),intro:kit.introOf,outro:kit.
outroOf,fps:id=>ANIM[id]?.fps||RATE2,states:{idle:["idle","idle","sway","roof","stare"],quiet:["quiet","roof"],moment:["preen","yawn","scratch","chirp","butterfly","stalk","bath","\
soak","sneeze","ball","warmup","spa","hiccup","leaf"],thinking:["think","ponder","chew"],writing:["work","rush","scribe"],tool:["read","sniff","dig"],subagents:["teach"],calling:["\
call"],thanks:["thanks"],compacting:["load","warmup"],waiting:["hey","wave","ask","knock"],done:["party","dance","proud"],failed:["faint","dizzy","sulk","oops"],asleep:["sleep","ba\
thnap"],waking:["wake","stretch"],tap:["hearts","nuzzle","peck"],tickle:["giggle","sit"],hungry:["hungry","tummy","wilt","tempted","bowl"],full:["full"],kick:["stretch"],growing:["\
grow"],hello:["wave"],coin:["coin"],meet:["nuzzle","wave","hearts","dance"],give:["give"],take:["take"],drag:["drag"],shaken:["shaken"],woozy:["woozy"],air:["fall"],land:["land"],music:[
"chirp"],scared:["scared"],slip:["slip"],unmoved:["stare"],faint:["ko"],revive:["getup"],leap:["leap"],party:["cheer"],hero:["hero"]},moves:Object.fromEntries([["walk"],["run"],["f\
lee",{hidden:!0}],["carry"],["sneak"],["crew",{level:2}],["float",{hidden:!0}],["sled",{wear:SNOWY2,ice:!0}]].map(([k,more])=>[k,{id:k,speed:ANIM[k].speed,...more}])),pranks:{tower:3,
bath:3,ride:3},foods:[{id:"melon",name:"Slice of melon",eat:"eat"},{id:"corn",name:"Corn cob",eat:"eat-corn"},{id:"grass",name:"Grass",eat:"eat-grass"},{id:"yuzu",name:"Yuzu",eat:"\
eat-yuzu",rarity:"common"}].map(f=>({...f,skip:!0})),things:[{id:"tea",name:"Bowl of tea",use:"drink",quick:!0},{id:"bucket",name:"Bucket for a bath",use:"bath"},{id:"song",name:"S\
heet of music",use:"chirp",says:!0},{id:"ball",name:"Ball",use:"ball",quick:!0},{id:"gift",name:"Present",use:"party",gives:"snack"},{id:"book",name:"Book",use:"read",quick:!0},{id:"\
lily",name:"Water lily",use:"ride"},{id:"basket",name:"Basket",gives:"friend"}],thing:id=>kit.crop(l=>kit.ITEMS[id](l,30,50)),costume:"iron",wear:[{id:"plain",name:"Just the bird"},
{id:"yuzu",name:"Yuzu on top",rarity:"common"},{id:"bow",name:"Bow tie",rarity:"common"},{id:"winter",name:"Woolly hats",rarity:"common",season:"winter",auto:!1},{id:"scarf",name:"\
Scarf",rarity:"common",season:"winter",auto:!1},{id:"santa",name:"Santa hats",rarity:"uncommon",season:"christmas"},{id:"straw",name:"Straw hats",rarity:"uncommon"},{id:"towel",name:"\
Bath towels",rarity:"uncommon"},{id:"lei",name:"Garland of flowers",rarity:"uncommon"},{id:"flowers",name:"Flower crowns",rarity:"rare"},{id:"bandana",name:"Bandana",rarity:"uncomm\
on"},{id:"tophat",name:"Top hats",rarity:"common"},{id:"bell",name:"Little bell",rarity:"uncommon"},{id:"party",name:"Party hats",rarity:"common"},{id:"cowboy",name:"Cowboy hats",rarity:"\
rare"},{id:"crown",name:"Crowns",rarity:"rare"},{id:"goldbow",name:"Golden bow tie",rarity:"uncommon",season:"newyear"},{id:"rose",name:"A rose for two",rarity:"common",season:"val\
entine"},{id:"nest",name:"Bird's nest",rarity:"uncommon",season:"spring"},{id:"basket",name:"Easter basket",rarity:"rare",season:"easter"},{id:"ring",name:"Swimming ring",rarity:"r\
are",season:"summer"},{id:"leaves",name:"Cape of leaves",rarity:"rare",season:"autumn"},{id:"mummy",name:"Mummy and ghost",rarity:"epic",season:"halloween"},{id:"frog",name:"Frog s\
uits",rarity:"epic"},{id:"iron",name:"Iron suits",rarity:"legendary"},{id:"horns",name:"Little horns",rarity:"uncommon",season:"halloween"},{id:"pig",name:"Lucky pig",rarity:"epic",
season:"newyear"},{id:"gift",name:"A present for you",rarity:"epic",season:"valentine"},{id:"butterfly",name:"Butterfly",rarity:"legendary",season:"spring"},{id:"bunny",name:"Bunny",
rarity:"epic",season:"easter"},{id:"melon",name:"Watermelon",rarity:"epic",season:"summer"},{id:"hedgehog",name:"Hedgehog",rarity:"legendary",season:"autumn"},{id:"sheep",name:"She\
ep",rarity:"epic",season:"winter"},{id:"deer",name:"Reindeer",rarity:"legendary",season:"christmas"}],colours:[{id:"brown",name:"Brown"},{id:"sand",name:"Sand",rarity:"common"},{id:"\
cocoa",name:"Cocoa",rarity:"common"},{id:"slate",name:"Slate",rarity:"uncommon"},{id:"mint",name:"Mint",rarity:"rare"},{id:"rose",name:"Rose",rarity:"rare"},{id:"snow",name:"Snow",
rarity:"epic"}].map(c=>({swatch:FURS[c.id][0][1],...c})),mouth:[22,19],swim:{id:"float",deep:9},crowd:{ripple:"scared",boom:"scared",fine:"scared",duel:"scared",flood:"scared",wig:"\
laugh",cub:"laugh",space:"scared"},slots:LOOKS,dress:(outfit,colour)=>({outfit,colour}),copies:{"cobble:boulder":"steal-boulder","rollo:spider":"steal-spider","gus:ballet":"steal-b\
allet","moby:caught":"steal-caught"},secrets:[{id:"stop",name:"The bus is late",hint:"Two of them wait in the rain"},{id:"bench",name:"A box of chocolates",hint:"You never know wha\
t you are going to get"},{id:"surf",name:"The big one",hint:"He has waited for this wave all his life"},{id:"mona",name:"What is he thinking",hint:"Everybody comes to Paris to see \
him"},{id:"balloons",name:"Adventure is up there",hint:"The bird bought a few balloons"},{id:"blocks",name:"Two lines at once",hint:"Somebody drops things on him, in the right orde\
r"},{id:"slab",name:"A visitor from far away",hint:"It is black, it is tall and it says nothing"},{id:"pullup",name:"Pulls up",hint:"He has a car now",play:SCENES2.cruise},{id:"noo\
dle",name:"One noodle, two ends",hint:"A beautiful night for a plate of spaghetti"},{id:"ripple",name:"Something is coming",hint:"Watch the water in the glass",play:SCENES2.ripple},
{id:"trojan",name:"A present for the city",hint:"Do not look inside"},{id:"sphinx",name:"An ancient wonder",hint:"He has been lying there for a very long time"},{id:"boom",name:"Ne\
ver looks back",hint:"Cool capybaras do not"},{id:"fine",name:"Everything is fine",hint:"It is a bit warm in here"},{id:"bow",name:"King of the pond",hint:"On the front of a very b\
ig ship"},{id:"cub",name:"Everything the light touches",hint:"One day all this will belong to the bird"},{id:"zen",name:"Enlightened",hint:"He has let go of everything"},{id:"wig",
name:"Slow motion at the beach",hint:"He is on duty today"},{id:"duel",name:"High noon",hint:"This pond is not big enough for both"},{id:"sub",name:"Dive, dive, dive",hint:"He goes\
 below"},{id:"yuzus",name:"The tower of yuzus",hint:"The bird has a plan and he holds still"},{id:"flock",name:"Popular",hint:"The bird told its friends",play:SCENES2.flock},{id:"f\
lood",name:"High water",hint:"He does not mind at all",play:SCENES2.flood},{id:"rain",name:"One in a hundred",hint:"It rains fruit. Catch the golden one",play:SCENES2.rain,byHand:!0},
{id:"wall",name:"Made friends with the wall",hint:"Throw him at the side of the window, hard",on:"wall",play:SCENES2.wall},{id:"space",name:"Did not come back alone",hint:"Throw hi\
m straight up, out of sight",on:"space",play:SCENES2.space},{id:"flake",name:"A snowflake on his nose",hint:"He needs something warm to wear",wear:SNOWY2},{id:"snowcap",name:"Snowe\
d in",hint:"He needs something warm to wear",wear:SNOWY2}],achievements:[{id:"baths-10",name:"Squeaky clean",how:"Run him 10 baths",when:{count:"item:bucket",of:10}},{id:"tea-10",name:"\
Tea time",how:"Give him 10 bowls of tea",when:{count:"item:tea",of:10}},{id:"pups-5",name:"Room for one more",how:"Open 5 baskets",when:{count:"item:basket",of:5}},{id:"sit-5",name:"\
End of discussion",how:"Make him sit down 5 times",when:{count:"anim:sit",of:5}},{id:"thrown",name:"Did not mind",how:"Throw him into a wall and into space",when:{secretsOf:["wall",
"space"]}},{id:"movies",name:"Star of the show",how:"See five of his famous scenes",when:{secretsOf:["boom","bow","cub","wig","duel"]}},{id:"furs",name:"Every coat",how:"Try on all\
 of his colours",when:{each:["brown","sand","cocoa","slate","mint","rose","snow"].map(c=>"colour:"+c)}},{id:"hats",name:"Hats for two",how:"Try on every hat",when:{each:LOOKS.head.
map(c=>"wear:"+c)}}],sayings:["It will compile when it compiles.","Have you tried sitting in warm water?","The bird says hi.","No rush.","Everyone is welcome here.","He is not asle\
ep. He is reviewing."],little:{names:["brown","sand","slate","cocoa","rose"],w:34,h:22,feet:{x:17,y:21},gap:26,scale:1,speed:22,fps:RATE2,total:(i,state)=>state==="happy"?24:48,draw:(i,state,f,{
dir}={})=>({...kit.picture(34,22,l=>{let up=state==="happy"||state==="done";kit.pup(l,4,up?-Math.round(2*Math.abs(Math.sin(f/4))):0,f,{kind:i%5,walk:state==="walking"||state==="jum\
ping",shut:up||state==="resting"&&f%48>44,open:state==="done"&&f%16<8}),state==="working"&&kit.task(l,i,-8,0,f)}),flip:dir>0})}}),PIXEL_MASCOTS.bruno.acts=[{id:"bath",name:"Run a b\
ath",play:"bath"},{id:"bird",name:"Let the bird sing",play:"chirp"},{id:"yuzu",name:"Balance oranges",play:"yuzus"},{id:"stare",name:"Do nothing",play:"stare"},{id:"tower",name:"Bu\
ild a tower",play:async s=>{await s.prank("tower")||await s.play("yuzus")}}];{let again=(l,what)=>Object.fromEntries(l.map(f=>[f,what])),CHEST=[[330,160,1],[820,260,.45],[1700,500,
.15]],hum=(k,at,d,f,o={})=>k.chip(at,d,f,{w:k.throat(130,CHEST),env:k.DOWN,...o}),tweet=(k,at,notes,g=.4)=>notes.map((n,i)=>k.chip(at+i*.085,.06,[[0,k.note(n)],[.5,k.note(n+4)],[1,
k.note(n)]],{duty:.5,g}));PIXEL_MASCOTS.bruno.sounds={hello:"hello",make:{hello:k=>k.mix([hum(k,0,.13,147),hum(k,.15,.34,[[0,123],[.3,131],[1,98]])]),purr:k=>k.mix([hum(k,0,.9,[[0,
87],[.5,98],[1,82]],{arp:[1,1,.5],env:k.SWELL}),tweet(k,.5,[91,93],.12)],{loud:.8}),hm:k=>k.mix(hum(k,0,.22,[[0,110],[1,123]]),{loud:.8}),yawn:k=>k.mix([hum(k,0,1,[[0,110],[.35,185],
[1,78]],{env:k.SWELL}),k.chip(1.25,.28,[[0,k.note(88)],[.4,k.note(95)],[1,k.note(83)]],{duty:.5,g:.3,env:k.SWELL})],{loud:.85}),sneeze:k=>k.mix([hum(k,0,.4,[[0,110],[1,233]],{env:[
[0,.1],[1,1]]}),k.chip(.44,.26,[[0,12e3],[1,1100]],{w:"noise",env:k.FADE,g:1.2}),hum(k,.44,.16,[[0,330],[1,98]],{g:1.2}),tweet(k,.85,[93,91,93,88],.4)]),munch:k=>k.mix([0,.11,.22].
map((t,i)=>k.chip(t,.06,1500+500*(i%2),{w:"noise",env:k.FADE})).concat(hum(k,0,.06,110)),{loud:.6}),song:k=>k.mix([tweet(k,0,[88,92,95]),tweet(k,.36,[95,92]),k.chip(.58,.24,k.note(
97),{duty:.5,arp:[1,1.122],pace:2,env:k.DOWN,g:.4})],{loud:.6,echo:[.16,.25]}),tweet:k=>k.mix(tweet(k,0,[91,93]),{loud:.55}),alarm:k=>k.mix(tweet(k,0,[98,95,98,95,98]),{loud:.6}),hiccup:k=>k.
mix([hum(k,0,.07,[[0,165],[1,440]]),k.chip(.09,.05,[[0,900],[1,1700]],{duty:.5,g:.25})],{loud:.8}),thump:k=>k.mix([k.chip(0,.26,[[0,150],[1,33]],{w:k.TRI,g:1.8,env:k.DOWN}),k.chip(
0,.16,[[0,1600],[1,300]],{w:"noise",env:k.FADE})],{loud:1}),sip:k=>k.mix(k.chip(0,.34,[[0,1800],[1,4200]],{w:"noise",arp:[1,.6],env:k.SWELL}),{loud:.45})},cues:{wave:{2:"tweet"},nuzzle:{
6:"purr"},hearts:{4:"purr"},peck:{18:"tweet",30:"hm"},giggle:{2:"hm",9:"alarm"},sit:{6:"thump"},yawn:{5:"yawn"},sneeze:{13:"sneeze"},chirp:{1:"song"},hiccup:again([12,34,56,70],"hi\
ccup"),butterfly:{6:"tweet"},...Object.fromEntries(["eat","eat-corn","eat-grass","eat-yuzu"].map(a2=>[a2,{...again([10,30,60],"munch"),78:"hm"}])),drink:{14:"sip",52:"sip",76:"hm"},
tummy:{8:"tummy"},full:{6:"hm"},party:{6:"song",40:"munch"},dance:{1:"song"},proud:{4:"fanfare"},cheer:{2:"song"},hero:{4:"fanfare"},thanks:{8:"tweet"},call:{4:"hello"},hey:{4:"hel\
lo"},ask:{4:"hm"},knock:{12:"knock"},wake:again([6,20],"tweet"),stretch:{16:"yawn"},oops:{4:"alarm"},faint:{6:"alarm",20:"thump"},scared:{1:"alarm"},ko:{3:"alarm",19:"thump"},slip:{
1:"alarm",32:"thump"},drag:{2:"tweet"},shaken:{1:"alarm"},woozy:{6:"tweet"},fall:{1:"alarm"},land:{1:"thump"},jump:{3:"hop"},leap:{3:"hop"},ball:again([16,40,64],"knock"),coin:{22:"\
tweet",44:"coin"},grow:{6:"levelup"}}}}})(HOME);(function(globalThis2,module){(root=>{let INK3="#17131f",WHITE="#ffffff",PAPER="#fbf5ea",layer=()=>new Array(8320).fill(null),M=[1,0,
0,1,0,0],at=(x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]],inFrame=(dx,dy,a2,cx2,cy2,fn)=>{let o=M,c=Math.cos(a2),s=Math.sin(a2),e2=cx2+dx-c*cx2+s*cy2,f=cy2+dy-s*cx2-c*cy2;M=[o[0]*
c+o[2]*s,o[1]*c+o[3]*s,-o[0]*s+o[2]*c,-o[1]*s+o[3]*c,o[0]*e2+o[2]*f+o[4],o[1]*e2+o[3]*f+o[5]],fn(),M=o},still=fn=>{let o=M;M=[1,0,0,1,0,0],fn(),M=o},raw=(l,x,y,c)=>{x=Math.round(x)+
16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80&&(l[y*104+x]=c)},put2=(l,x,y,c)=>{let[u,v]=at(x,y);raw(l,u,v,c)},cell=(l,x,y)=>(x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&
y<80?l[y*104+x]:null),rect=(l,x,y,w,h,c=1)=>{if(h===1&&w>3&&Math.abs(M[1])>.3)return line2(l,x,y,x+w-1,y,c);let[u,v]=at(x,y);M[0]<-.7&&(u-=w-1,v-=h-1);for(let j=0;j<h;j++)for(let i=0;i<
w;i++)raw(l,Math.round(u)+i,Math.round(v)+j,c)},art=(l,x,y,rows,pal,flip2)=>{if(M[0]<.85){let w=rows[0].length,h=rows.length,[u2,v2]=at(x+w/2,y+h/2),r2=Math.ceil(Math.hypot(w,h)/2)+
1;for(let q=Math.round(v2)-r2;q<=v2+r2;q++)for(let p=Math.round(u2)-r2;p<=u2+r2;p++){let a2=p-u2,b=q-v2,i=Math.floor(a2*M[0]+b*M[1]+w/2),j=Math.floor(a2*M[2]+b*M[3]+h/2),k=rows[j]?.[flip2?
w-1-i:i];pal[k]&&raw(l,p,q,pal[k])}return}let[u,v]=at(x,y).map(Math.round);rows.forEach((r2,j)=>[...r2].forEach((k,i)=>{pal[k]&&raw(l,u+(flip2?r2.length-1-i:i),v+j,pal[k])}))},fill=(l,p,c)=>{
let a2=1e9,b=-1e9;for(let[,y]of p)a2=Math.min(a2,y),b=Math.max(b,y);for(let y=Math.floor(a2);y<=b;y++){let v=y+.01,cut=[];for(let i=0,j=p.length-1;i<p.length;j=i++){let[m,n]=p[i],[
q,r2]=p[j];n>v!=r2>v&&cut.push((q-m)*(v-n)/(r2-n)+m)}cut.sort((m,n)=>m-n);for(let i=0;i+1<cut.length;i+=2)for(let x=Math.ceil(cut[i]-.01);x<cut[i+1]-.01;x++)raw(l,x,y,c)}},poly=(l,p,c=1)=>fill(
l,p.map(([x,y])=>at(x,y)),c),blob=(l,p,c=1)=>{let o=[],n=p.length;for(let i=0;i<n;i++){let[a2,b,d,e2]=[-1,0,1,2].map(k=>p[(i+k+n)%n]);for(let t=0;t<.95;t+=.1)o.push([0,1].map(k=>.5*
(2*b[k]+(d[k]-a2[k])*t+(2*a2[k]-5*b[k]+4*d[k]-e2[k])*t*t+(3*b[k]-a2[k]-3*d[k]+e2[k])*t**3)))}poly(l,o,c)},ell=(l,cx2,cy2,rx,ry,c=1)=>{let[u,v]=at(cx2,cy2);if(Math.abs(M[1])>.3&&Math.
abs(rx-ry)>.5){let o=[];for(let i=0;i<28;i++)o.push([cx2+rx*Math.cos(i*TAU2/28),cy2+ry*Math.sin(i*TAU2/28)]);return poly(l,o,c)}for(let y=Math.ceil(v-ry);y<=v+ry;y++)for(let x=Math.
ceil(u-rx);x<=u+rx;x++)((x-u)/rx)**2+((y-v)/ry)**2<=1&&raw(l,x,y,c)},curve=(l,p,w0,w1,col2=1)=>{let[a2,b,c,d]=p.map(q=>at(...q));for(let i=0;i<=60;i++){let t=i/60,v=1-t,q=k=>v**3*a2[k]+
3*v*v*t*b[k]+3*v*t*t*c[k]+t**3*d[k],r2=(w0+(w1-w0)*t)/2,x=q(0),y=q(1);if(r2<.8){raw(l,x,y,col2);continue}for(let Y=Math.floor(y-r2);Y<=y+r2;Y++)for(let X=Math.floor(x-r2);X<=x+r2;X++)
(X+.5-x)**2+(Y+.5-y)**2<=r2*r2+.2&&raw(l,X,Y,col2)}},line2=(l,x0,y0,x1,y1,c=1,w=1)=>{let a2=at(x0,y0),b=at(x1,y1),n=Math.max(1,Math.ceil(Math.max(Math.abs(a2[0]-b[0]),Math.abs(a2[1]-
b[1]))));for(let i=0;i<=n;i++)for(let j=0;j<w;j++)raw(l,a2[0]+(b[0]-a2[0])*i/n+j,a2[1]+(b[1]-a2[1])*i/n,c)},tidy=(s,a2,b,c,d)=>{for(let k=0;k<2;k++){let o=s.slice();for(let y=b;y<=
d;y++)for(let x=a2;x<=c;x++){let i=y*104+x,m=(x&&o[i-1]?1:0)+(x<103&&o[i+1]?1:0)+(y&&o[i-104]?1:0)+(y<79&&o[i+104]?1:0);o[i]&&m<2?s[i]=null:!o[i]&&m>2&&(s[i]=o[i-1]||o[i+1])}}};function part(d,fn,ramp2,o={}){
let s=layer();fn(s);let a2=104,b=80,c=-1,e2=-1;for(let i=0;i<s.length;i++)if(s[i]){let x=i%104,y=(i-x)/104;x<a2&&(a2=x),x>c&&(c=x),y<b&&(b=y),y>e2&&(e2=y)}if(c<0)return s;a2=Math.max(
0,a2-1),b=Math.max(0,b-1),c=Math.min(103,c+1),e2=Math.min(79,e2+1),o.tidy!==!1&&tidy(s,a2,b,c,e2);let g=(x,y)=>x<0||y<0||x>=104||y>=80?null:s[y*104+x],[dk,base,hi]=ramp2.length>2?ramp2:
ramp2.length>1?[ramp2[0],ramp2[1],ramp2[1]]:[ramp2[0],ramp2[0],ramp2[0]],n=o.n??1,q=Math.ceil(n*.7),h=Math.max(1,n-1);for(let y=b;y<=e2;y++)for(let x=a2;x<=c;x++)g(x,y)?d[y*104+x]=
s[y*104+x]!==1?s[y*104+x]:!g(x,y+n)||!g(x+h,y)||!g(x+q,y+q)?dk:!g(x,y-1)||!g(x-1,y-1)?hi:base:o.ink!==null&&(g(x-1,y)||g(x+1,y)||g(x,y-1)||g(x,y+1))&&(d[y*104+x]=o.ink||INK3);return s}
let inked=(d,x,y,rows,pal,flip2)=>part(d,l=>art(l,x,y,rows,pal,flip2),[WHITE],{tidy:!1}),shadow=(d,cx2,w,k=1)=>{for(let i=0;i<2;i++)for(let x=Math.round(cx2-w);x<=cx2+w;x++){let j=Math.
round(56+i+20)*104+x+16;x+16>=0&&x+16<104&&!d[j]&&Math.abs(x-cx2)<=w-i*3&&(d[j]=k>.6?"#00000070":"#00000048")}},TAU2=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU2*(f*n/48+o)),DEG=Math.
PI/180,lerp3=(a2,b,t)=>a2+(b-a2)*t,clamp2=(v,a2=0,b=1)=>Math.max(a2,Math.min(b,v)),ramp=(f,a2,b)=>clamp2((f-a2)/(b-a2)),ease2=t=>t*t*(3-2*t),arc=t=>4*t*(1-t),snap=t=>1+2.3*(t-1)**3+
1.3*(t-1)**2,go=(f,a2,b)=>ease2(ramp(f,a2,b)),bump=(f,a2,b,c,d)=>go(f,a2,b)*(1-go(f,c,d)),hash=n=>{let s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},keys=(f,...k)=>{if(f<=
k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(f<=k[i][0])return lerp3(k[i-1][1],k[i][1],go(f,k[i-1][0],k[i][0]));return k[k.length-1][1]},flip=(f,n,w=5)=>{let s=Math.floor(f/
n)%2?1:-1;return lerp3(-s,s,go(f%n,0,w))},hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix3=(a2,b,t)=>{let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(lerp3(v,q[i],clamp2(
t))).toString(16).padStart(2,"0")).join("")},grow=(d,k,x,y,fn)=>{if(k>=1)return fn(d);if(k<.1)return;let t=layer();fn(t);let cx2=Math.round(x)+16,cy2=Math.round(y)+20,s=layer(),side=(l,i)=>!l[i-
1]||!l[i+1]||!l[i-104]||!l[i+104],edge2=0,ink2=0,n=0;for(let i=104;i<8216;i++)t[i]&&side(t,i)&&(edge2++,t[i]===INK3&&ink2++);for(let v=0;v<80;v++)for(let u=0;u<104;u++){let p=Math.
round(cx2+(u-cx2)/k),q=Math.round(cy2+(v-cy2)/k),c=p>=0&&q>=0&&p<104&&q<80&&t[q*104+p];c&&(s[v*104+u]=c,n++)}if(ink2>edge2*.6){if(n<14)return;let o=s.slice();for(let i=104;i<8216;i++)
!s[i]&&[i-1,i+1,i-104,i+104].some(j=>s[j]&&s[j]!==INK3)&&(o[i]=INK3);for(let i=0;i<o.length;i++)s[i]=o[i]}s.forEach((c,i)=>{c&&(d[i]=c)})},pieces2=(d,t,k,free)=>{if(k<=0)return;let seen=new Uint8Array(
8320);for(let s=0;s<t.length;s++)if(t[s]&&!seen[s]){let q=[s];seen[s]=1;let l=104,r2=0,b=0;for(let h=0;h<q.length;h++){let x=q[h]%104,y=q[h]/104|0;l=Math.min(l,x),r2=Math.max(r2,x),
b=Math.max(b,y);for(let v=y-1;v<y+2;v++)for(let u=x-1;u<x+2;u++){let i=v*104+u;u>=0&&v>=0&&u<104&&v<80&&t[i]&&!seen[i]&&(seen[i]=1,q.push(i))}}let mine=new Set(q),m=(l+r2)/2,w=Math.
ceil((r2-l)/2*k),top=Math.min(...q)/104|0;for(let y=b-Math.ceil((b-top)*k);y<=b;y++)for(let x=Math.round(m-w);x<=m+w;x++){let i=Math.round(b+(y-b)/k)*104+Math.round(m+(x-m)/k),j=y*
104+x;mine.has(i)&&!(free&&d[j])&&(d[j]=t[i])}}},ground=(d,fn,y=55)=>{let t=layer();fn(t);for(let i=0;i<104*(y+20+1);i++)t[i]&&(d[i]=t[i])},GOLD2=["#c98a1b","#ffc94d","#ffe9a0"],REDS=[
"#a81b2c","#d62f3f","#f0616a"],FUR=["#c9cbe6","#ffffff","#ffffff"],WOOD2=["#5b3a29","#8a5a3b","#b98154"],GREEN=["#2c7a4b","#46b06a","#8fdc95"],BLUE=["#3568b8","#5b9bec","#a9d1ff"],
GREY=["#5a5b67","#8a8c9c","#c3c6d4"],DUSTY="#a09ab0",star=(d,x,y,n,c=GOLD2[1])=>{for(let i=-n;i<=n;i++)raw(d,x+i,y,c),raw(d,x,y+i,c);raw(d,x,y,WHITE)},twinkle=(d,f,spots,c)=>{for(let[
x,y,t]of spots){let k=(f+t)%48;k<20&&star(d,x,y,k>4&&k<14?2:k>2&&k<18?1:0,c)}},heart=(d,x,y,c,big)=>art(d,x,y,big?[".##.##.","#######","#######",".#####.","..###..","...#..."]:["#.\
#","###",".#."],{"#":c}),hearts=(d,f,x,y,n=3,a2=4,step2=8)=>{for(let i=0;i<n;i++){let k=f-a2-i*step2;k<0||k>24||heart(d,x+(i%2?7:-5)*(.4+k/40)+Math.sin(k/4+i)*1.5,y-k*.8,["#ff6b8a",
"#ff9db0","#ff4d6d"][i%3],k>4&&k<18)}},zz=(d,f,x,y)=>{for(let o of[0,24]){let k=(f+o)%48;k<40&&art(d,x-k/7+Math.sin(k/6)*1.5,y-k/4,k>18?["####","..#.",".#..","####"]:["###",".#.","\
###"],{"#":k>32?"#6d6a94":"#cfc8ff"},MIRROR)}},dust=(d,k,x,w=12,y=55)=>{if(k>=0&&k<8)for(let s of[-1,1]){let z=1.8-k*.2;ell(d,x+s*(w+k*1.4),y-k*.5,z,z,DUSTY),k<6&&ell(d,x+s*(w-4+k),
y-1-k*.8,z*.7,z*.7,"#7d788f")}},smoke=(d,f,x,y,a2=-1e9,b=1e9,c=["#5d5967","#3a3742"])=>{for(let i=0;i<3;i++){let p=(f+i*8)%24,k=p/24;if(f-p<a2||f-p>b)continue;let z=1+k*1.8;ell(d,x+
Math.sin(k*4+i)*2,y-k*14,z,z,k>.6?c[1]:c[0])}},steam3=(d,f,x,y,n=3,w=5)=>{for(let i=0;i<n;i++){let p=(f+i*48/n)%48,k=p/48;for(let j=0;j<4;j++)k>.05&&k<.9&&raw(d,x+(i-(n-1)/2)*w+Math.
sin((y-k*16-j)*.7+i)*1.4,y-k*16-j,k>.65?"#8f8bab88":"#dcd8f0")}},confetti=(d,f,x,y,k0)=>{let k=f-k0;if(!(k<0||k>20)){for(let i=0;i<14;i++){let a2=i*TAU2/14+.2,z=Math.sqrt(k)*4.2;raw(
d,x+Math.cos(a2)*z,y+Math.sin(a2)*z*.85+k*k*.03,["#ff6b7d","#ffd166","#4fd18b","#6cc4ec","#b496f5"][i%5]),k<15&&raw(d,x+Math.cos(a2+.2)*z*.6,y+Math.sin(a2+.2)*z*.5+k*k*.02,["#ffd16\
6","#b496f5","#ff6b7d"][i%3])}k<2&&star(d,x,y,2)}},bubble=(d,x,y,w,h,draw4,k=1,tail=1)=>grow(d,k,tail>0?x+w-3:x+3,y+h+2,d2=>still(()=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(t,
x,y+1,w,h-2,PAPER),rect(t,tail>0?x+w-6:x+3,y+h,3,1,PAPER),put2(t,tail>0?x+w-4:x+3,y+h+1,PAPER)},[PAPER],{tidy:!1}),k>=1&&draw4?.(x,y,d2)})),LETTERS={H:["#.#","#.#","###","#.#","#.#"],
O:["###","#.#","#.#","#.#","###"],N:["#..#","##.#","#.##","#..#","#..#"],K:["#.#","#.#","##.","#.#","#.#"],"!":["#","#","#",".","#"],"?":["##.","..#",".#.","...",".#."],Z:["###",".\
.#",".#.","#..","###"],F:["###","#..","##.","#..","#.."],I:["#","#","#","#","#"],E:["###","#..","##.","#..","###"],".":[".",".",".",".","#"],Y:["#.#","#.#",".#.",".#.",".#."],B:["#\
#.","#.#","##.","#.#","##."],A:[".#.","#.#","###","#.#","#.#"],G:[".##","#..","#.#","#.#",".##"]," ":[".."]},MIRROR=!1,word=(d,x,y,t,c=INK3)=>{for(let k of MIRROR?[...t].reverse():
t)still(()=>art(d,x,y,LETTERS[k],{"#":c},MIRROR)),x+=LETTERS[k][0].length+1},drop=(d,x,y,c="#7cc7ff")=>{raw(d,x,y-1,c),raw(d,x,y,c),raw(d,x-1,y,c)},stars3=(d,f,x,y,r2=8)=>{for(let i=0;i<
3;i++){let a2=TAU2*(f/24+i/3);Math.sin(a2)>-.95&&star(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*2.4,1)}},COIN2=["..kkkkk..",".khhhyyk.","khyyyyydk","khydydydk","khyyyyydk","kyydddydk","ky\
yyyyydk",".kyyyddk.","..kkkkk.."],COINS={k:"#6d3f17",h:"#fff1a8",y:"#ffd34d",d:"#d99526"},ITEMS={coin:(d,x,y)=>still(()=>art(d,Math.round(x)-4,Math.round(y)-8,COIN2,COINS)),bread:(d,x,y)=>part(
d,l=>{rect(l,x-4,y-4,9,5),rect(l,x-3,y-6,7,2)},["#b9783a","#e6b06a","#f8d9a2"]),crumb:(d,x,y)=>part(d,l=>{rect(l,x-1,y-2,3,2),rect(l,x,y-1,3,2)},["#b9783a","#e6b06a","#f8d9a2"],{tidy:!1}),
grass:(d,x,y)=>part(d,l=>{for(let[i,h]of[[-3,5],[-1,8],[1,7],[3,4]])line2(l,x+i*.4,y,x+i,y-h,1,2)},GREEN,{tidy:!1}),corn:(d,x,y)=>{part(d,l=>ell(l,x,y-5,2.6,5),GOLD2);for(let i=0;i<
4;i++)put2(d,x-1+i%2*2,y-8+i*2,GOLD2[0]);part(d,l=>blob(l,[[x-4,y-5],[x-1,y-2],[x+1,y-2],[x+4,y-5],[x+2,y+1],[x-2,y+1]]),GREEN)},melon:(d,x,y,k=3)=>{part(d,l=>poly(l,[[x-7,y-7],[x+
8,y-7],[x+5,y-2],[x+2,y+.9],[x-2,y+.9],[x-5,y-2]]),["#2c7a4b","#46b06a","#46b06a"]),poly(d,[[x-5,y-7],[x+6,y-7],[x+3,y-2],[x+1,y-.9],[x-1,y-.9],[x-3,y-2]],"#ff5f6d");for(let[i,j]of[
[-2,-5],[1,-4],[3,-6],[0,-2]])put2(d,x+i,y+j,INK3)},yuzu:(d,x,y)=>{part(d,l=>ell(l,x,y-3,3.4,3.2),["#d9821e","#ffb02e","#ffd98a"]),rect(d,x,y-7,2,1,"#46b06a")},mug:(d,x,y)=>{part(d,
l=>{rect(l,x+3,y-5,3,1),rect(l,x+5,y-5,1,4),rect(l,x+3,y-2,3,1)},BLUE,{tidy:!1}),part(d,l=>rect(l,x-3,y-7,7,8),BLUE,{tidy:!1}),rect(d,x-2,y-7,5,1,"#7a4a2a")},fish:(d,x,y)=>{part(d,
l=>{ell(l,x,y-2,4,2.2),poly(l,[[x+3,y-2],[x+7,y-5],[x+7,y+1]])},BLUE,{tidy:!1}),put2(d,x-2,y-2,INK3)},gift:(d,x,y)=>{part(d,l=>rect(l,x-5,y-8,11,9),REDS,{tidy:!1}),rect(d,x-5,y-9,11,
2,REDS[2]),rect(d,x,y-9,2,10,GOLD2[1]),part(d,l=>{rect(l,x-3,y-12,3,2),rect(l,x+2,y-12,3,2)},GOLD2,{tidy:!1})},egg:(d,x,y,gold)=>part(d,l=>ell(l,x,y-3.4,3.4,4.2),gold?GOLD2:["#c9b7\
9a","#f4e7d0","#ffffff"]),ball:(d,x,y,a2=0)=>part(d,l=>{let[u,v]=at(x,y-4);for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)i*i+j*j<=20&&raw(l,u+i,v+j,i*i+j*j<2?GOLD2[1]:["#d62f3f","#ff\
ffff"][Math.floor(((Math.atan2(j,i)-a2)/TAU2%1+2)*6)%2])},REDS,{tidy:!1}),note:(d,x,y)=>{part(d,l=>rect(l,x-4,y-9,9,10),["#d9cfae",PAPER,WHITE],{tidy:!1});for(let i=0;i<3;i++)rect(
d,x-2,y-7+i*2,i===2?3:5,1,"#8f8bb8")},sock:(d,x,y)=>{part(d,l=>{rect(l,x-1,y-9,4,7),rect(l,x-4,y-3,7,4)},BLUE,{tidy:!1}),rect(d,x-1,y-9,4,2,WHITE),rect(d,x-1,y-6,4,1,WHITE)},key:(d,x,y)=>part(
d,l=>{ell(l,x,y-7,2.6,2.6),rect(l,x,y-5,2,6),rect(l,x+2,y-1,2,1),rect(l,x+2,y-3,1,1)},GOLD2,{tidy:!1}),shoe:(d,x,y)=>{part(d,l=>{rect(l,x,y-7,5,6),rect(l,x-5,y-3,10,3)},["#5a3fa8",
"#8b62e0","#b496f5"],{tidy:!1}),rect(d,x-5,y,10,1,WHITE)}},laptop=(d,x,y,k,f,glow)=>{part(d,l=>rect(l,x,y-1,16,2),GREY,{tidy:!1});let a2=lerp3(0,104,k)*DEG,c=Math.cos(a2),s=-Math.sin(
a2),n=12;if(part(d,l=>{for(let i=0;i<=n;i++)rect(l,x+1+c*i,y-2+s*i,2,1)},["#3c3e4c","#5a5b67","#8a8c9c"],{tidy:!1}),glow&&k>.9)for(let i=2;i<11;i++)put2(d,x+3+c*i,y-2+s*i,(f+i)%12<
6?"#8fd6ff":"#5b9bec")},book=(d,x,y,k,f)=>{if(k<1){let a2=Math.PI*ease2(k),u=Math.cos(a2)*12,v=Math.sin(a2)*8,C=["#5a3fa8","#8b62e0","#b496f5"];part(d,l=>rect(l,x-1,y-7+3,13,5),C,{
tidy:!1}),rect(d,x+1,y-7+2,10,5,PAPER);for(let i=0;i<2;i++)rect(d,x+3,y-7+3+i*2,6,1,"#a9a3c9");Math.abs(u)<1.5?part(d,l=>line2(l,x,y-1,x,y-7-v+3,1,2),C,{tidy:!1}):(part(d,l=>poly(l,
[[x,y-7+3],[x+u,y-7+3-v],[x+u,y+.9-v],[x,y+.9]]),C,{tidy:!1}),u<0?poly(d,[[x-1,y-7+2],[x+u+2,y-7+2-v],[x+u+2,y-.1-v],[x-1,y-.1]],PAPER):k<.3&&rect(d,x+4,y-7+5-v,5,1,GOLD2[1]));return}
part(d,l=>{poly(l,[[x-11-1,y-7+3],[x+11+2,y-7+3],[x+11+1,y+.9],[x-11,y+.9]])},["#5a3fa8","#8b62e0","#8b62e0"],{tidy:!1});for(let s of[-1,1]){let a2=x+(s<0?-10:1);rect(d,a2,y-7+2-(k>
.8?1:0),10,5,PAPER);for(let i=0;i<2;i++)rect(d,a2+2,y-7+3+i*2,6,1,"#a9a3c9")}line2(d,x,y-7+2,x,y,"#5a3fa8");let p=f%24/9;if(k>.95&&p<1){let a2=Math.PI*p,u=Math.cos(a2)*9,v=Math.sin(
a2)*6;poly(d,[[x,y-7+1],[x+u,y-7+1-v],[x+u,y-1-v],[x,y-1]],WHITE),line2(d,x+u,y-7+1-v,x+u,y-2-v,INK3)}},flame=(d,f,x,y,h=9,w=4)=>{let s=(n,o)=>Math.sin(TAU2*(f*n/24+o));part(d,l=>blob(
l,[[x-w,y-2],[x-w*.8,y-h*.5],[x-1+s(3,.2),y-h-s(2,0)],[x+w*.7,y-h*.55],[x+w,y-2],[x,y+.9]]),["#dc3a1a","#ff7a1f","#ffb545"],{ink:null}),blob(d,[[x-w*.5,y-1],[x+s(2,.4)*.6,y-h*.6-s(
3,.1)],[x+w*.5,y-1],[x,y+.9]],"#ffe08a")},bitten=(d,item,x,y,left)=>{if(left<=0)return;if(left>=1)return ITEMS[item](d,x,y);let t=layer();ITEMS[item](t,x,y);let a2=104,b=0;for(let i=0;i<
t.length;i++)t[i]&&(a2=Math.min(a2,i%104),b=Math.max(b,i%104));let lim=v=>Math.round(lerp3(a2,b+1,left))-[0,1,2,1,0][v%5];for(let i=0;i<t.length;i++){let u=i%104,v=i/104|0,l=lim(v);
t[i]&&u<=l&&(d[i]=u===l?INK3:t[i])}},ID="gus",NAME="Gus",SHADE=38,WIDE2=15,PULL=18,SLOTS2={head:["santa","tophat","straw","sailor","party","crown","glitter","rain","shell","cap","f\
latcap"],neck:["bow","tie","winter","bell","post","vampire"],full:["bat","bee","peacock","berry","daisy","hen","flamingo","fox","ghost","penguin","tree"]},OUTFITS=["plain",...SLOTS2.
neck,...SLOTS2.head,...SLOTS2.full],wears=o=>(o.outfit||"plain").split("+"),NAVY=["#1c2036","#2d3557","#4d5a8c"],COLOURS3={white:[["#b7c0dc","#f3f6fd","#ffffff"],["#a3aed0","#dfe5f\
3","#ffffff"],"#8e9ac2",["#d2601f","#f78f35","#ffb766"]],grey:[["#7d7a7c","#aaa6a3","#cfcbc4"],["#5f5b60","#8b8583","#b5afa8"],"#4c484f",["#c25a4a","#f08a6a","#ffb9a0"]],brown:[["#\
7a5a3d","#ab8259","#d3ab7d"],["#5b412d","#87633f","#b08a5e"],"#4a3323",["#3a3742","#5d5967","#8a8494"]],night:[["#23253a","#3a3e5c","#62688f"],["#1a1b2c","#2c2f49","#4d5277"],"#6f7\
6a6",["#b52a3a","#e8505b","#ff9a94"],"#ffe08a"],gold:[["#c98a1b","#ffc94d","#ffeeb0"],["#b57614","#f2b436","#ffe08a"],"#9a5f10",["#d2601f","#f78f35","#ffb766"]],lilac:[["#9a86cf","\
#cfc0f2","#f0e9ff"],["#8571bd","#b8a6e6","#ded2fa"],"#6f5aa8",["#d2601f","#f78f35","#ffb766"]],blossom:[["#e39ab8","#ffd3e2","#fff2f7"],["#cf82a4","#ffb9d1","#ffe0ec"],"#c06a90",["\
#d2601f","#f78f35","#ffb766"]]},REST2={dx:0,dy:0,rot:0,zoom:1,by:0,lean:0,sq:0,hx:0,hy:0,ha:0,face:1,beak:0,lx:0,ly:0,wing:0,far:0,tail:0,tuck:0,l1x:0,l1y:0,l2x:0,l2y:0,toe:0},polar=(p,[
cx2,cy2])=>{let a2=Math.atan2(p[1]-cy2,p[0]-cx2);return[a2>2.2?a2-TAU2:a2,Math.hypot(p[0]-cx2,p[1]-cy2)]},SHOULDER=[35,44],FOLD=[[31.4,43],[36.5,41.4],[49.6,40.6],[49,42.6],[47.6,44.4],
[45,45.7],[42,46.6],[38.5,46.8],[35,46.4],[32,45]],UP=[[32,42],[32,34],[35,25],[38,29],[41,26],[42,31],[45,30],[44,36],[45,40],[40,45.6]],wingAt=w=>FOLD.map((p,i)=>{let[a2,r2]=polar(
p,SHOULDER),[b,s]=polar(UP[i],SHOULDER),k=a2+(b-a2)*w,q=lerp3(r2,s,clamp2(w));return[SHOULDER[0]+Math.cos(k)*q,SHOULDER[1]+Math.sin(k)*q]}),OPEN=[[-2.4,-2.4],[4,-4],[10,-3.6],[14.6,
-1.4],[12.6,1],[11.4,.8],[11,3],[8.6,2.6],[7.6,4.4],[2,4.4],[-2.4,2.4]],raised=(w,x=36.5,y=43.4,z=1)=>{let a2=lerp3(4,-74,w)*DEG,c=Math.cos(a2),n=Math.sin(a2);return OPEN.map(([u,v])=>[
x+(u*c-v*n)*z,y+(u*n+v*c)*z])},neck=P=>{let[bx,by]=hips(P,28,44.6);return[[bx,by],[21+P.hx*.4+(bx-28),40+P.by*.8+Math.max(0,P.hy-9)*.35],[28+P.hx*.8,34+P.hy*.8],[24.5+P.hx,28+P.hy]]},
along2=(p,t)=>{let v=1-t;return[0,1].map(k=>v**3*p[0][k]+3*v*v*t*p[1][k]+3*v*t*t*p[2][k]+t**3*p[3][k])},hips=(P,x,y)=>{let c=Math.cos(P.lean*DEG),s=Math.sin(P.lean*DEG),u=x-39,v=y-
47;return[39+u*c-v*s,47+u*s+v*c+P.by]},tip=P=>{let a2=P.ha*DEG,x=-9.5*P.face,y=2.4,c=Math.cos(a2),s=Math.sin(a2),u=24+P.hx+x*c-y*s,v=27+P.hy+x*s+y*c,r2=P.rot,p=u-38,q=v-43;return[38+
p*Math.cos(r2)-q*Math.sin(r2)+P.dx,43+p*Math.sin(r2)+q*Math.cos(r2)+P.dy]},HATS={santa:[["...hhrr.....","..hrrrrrr...",".hrrrrrsrr..",".rrrrrs..ww.","wwwwwwwwwww.","vwwwwwwv.v.."],
4,{h:REDS[2],r:REDS[1],s:REDS[0],w:WHITE,v:FUR[0]}],tophat:[["..khhkkkk..","..khkkkkk..","..khkkkkk..","..khkkkkk..","..rrrrrrr..","khhhkkkkkkk"],5,{k:"#2f2d45",h:"#5c5a7d",r:REDS[1]}],
straw:[["...lssss...","..lssssss..","..rrrrrrr..","llsssssssss",".ddddddddd."],5,{l:"#ffe9a8",s:"#f0c869",d:"#c08f3a",r:"#4a8fd6"}],sailor:[["..wwwww..",".wwwwwww.","wwwwwwwvv",".b\
bbbbbb."],4,{w:WHITE,v:"#c3cce6",b:"#33549c"}],party:[["....w....","...www...","...ppp...","..yyyyy..","..ppppp..",".bbbbbbb.",".ppppppp."],4,{w:WHITE,p:"#e85fa0",y:GOLD2[1],b:"#5f\
b8e8"}],crown:[["y...y...y","yy.hyy.yy","hyyyyyyyy","dryybyyrd"],4,{y:GOLD2[1],h:GOLD2[2],d:GOLD2[0],r:"#e8505b",b:"#4aa3e8"}]};HATS.bee=[["oo....oo","ok....ko",".k....k.","..k..k.\
.",".kkkkkk.","kkkkkkkk"],3,{o:GOLD2[1],k:"#2b2740"}],Object.assign(HATS,{glitter:[["..hpapppp..","..hppppbp..","..hbppapp..","..happppb..","..hppbppp..","..yyywyyy..","hhppppppppd"],
5,{p:"#8a45c9",h:"#b983f0",d:"#5f2c94",y:GOLD2[1],w:WHITE,a:WHITE,b:"#ff8fd0"}],rain:[["....hyyy.....","...hyyyyy....","..hyyyyyyy...","..yyyyyyyyd..",".dddddddddd..","hyyyyyyyyyyy\
.","........yyyyy"],5,{y:"#ffcf33",h:"#fff0a0",d:"#d08a1c"}],shell:[["....ww....","..hwwwww..",".hwwwwwwv.",".ppkppkpp.","wwwwwwwwwv","hwwwwwwwwv","w.ww.ww.wv"],4,{w:"#8fdcd6",h:"#\
d8fbf5",v:"#5fb0b4",p:"#ff8fab",k:WHITE}],cap:[[".....w......","...hbbbb....","..hbbbbbb...",".oooyoooybb.",".oyookoyoobb",".bookbbookbbb",".bbbbbbbbbbdddd","...........dddd"],5,{b:"\
#2f7fd0",h:"#7fc0ff",d:"#1f4f94",k:"#1f4f94",w:WHITE,o:"#ff7a3c",y:"#ffd98a"}],flatcap:[["....htthtt...","..htmttmttt..",".ttmttmttmtt.","ttttttttttttt","bbbbbttttttt."],5,{t:"#a97\
64a",h:"#d2a272",m:"#7a4e30",b:"#5b3a29"}]}),Object.assign(HATS,{peacock:[["b..b..b","g..g..g",".g.g.g.","..ggg..",".yyyyy."],3,{b:"#ffd34d",g:"#1ea394",y:"#e8ab3a"}],berry:[["...g\
...","..gg...",".gGggd.","gGggggd","g.gd.gd"],3,{g:"#4fae58",G:"#9fdc86",d:"#2f7a44"}],hen:[["..r..r...",".rhr.rr.r",".rrrrrrrr",".drrrrrr."],4,{r:"#e23b4e",h:"#ff8a8a",d:"#a81b36"}],
flamingo:[[".....p.p..","....ppppp.",".....pyp..","...gppppp.","..gg.p.p.."],3,{p:"#fff3f6",y:"#ffc531",g:"#4fae58"}],tree:[["....y....","...yhy...","yyyhyyyyy",".yyyyydd.","..yyyd\
d..","..yd.yd..",".gg...gg."],4,{y:"#ffd34d",h:"#fff4c4",d:"#d99526",g:"#2f8a4c"}],fox:[[".k.....k..",".kk...kk..",".oik..oik.",".ooio.oiio",".ooooooooo"],4,{k:"#2b2230",o:"#ee7a2e",
i:"#ffd9b8"}]});let SEQUIN=[{a:WHITE,b:"#ff8fd0"},{a:"#8a45c9",b:"#ffe08a"},{a:"#ff8fd0",b:WHITE},{a:"#ffe08a",b:"#8a45c9"}],hatArt=(d,id,x,y,flip2)=>{let[rows,c,pal]=HATS[id],w=rows[0].
length;inked(d,flip2?x-(w-1-c):x-c,y+1-rows.length,rows,pal,flip2)},SUITS={peacock:{c:[["#143f7a","#1f6fc4","#6fb8f5"],["#0f6a68","#1ea394","#7fe0c4"],"#0b4a4c",["#a8701a","#e8ab3a",
"#ffe08a"]],on(d,P,dye){let f=P.face;dye(t=>ell(t,Math.abs(f)<.45?24+P.hx:24+P.hx-2*f,26.8+P.hy,Math.abs(f)<.45?5:3.6,2.4),[0,["#c9d2ea",WHITE,WHITE]])},back(d,P,o){let s=1-.12*clamp2(
P.by/8),t=P.tail*.03,F=[-158,-132,-107,-82,-57,-32,-8];for(let i of[0,6,1,5,2,4,3]){let a2=F[i]*DEG+t+.02*wave(o.f||0,1,i/7),n=(i%6?21:18)*s,c=Math.cos(a2),z=Math.sin(a2),at2=r2=>[
48+c*r2,40+z*r2],[x,y]=at2(n);part(d,l=>{poly(l,[[48-z*1.6,40+c*1.6],[x-z*4,y+c*4],[x+z*4,y-c*4],[48+z*1.6,40-c*1.6]]),ell(l,x,y,4.4,4.4)},["#0f6a68","#1ea394","#7fe0c4"],{n:1}),line2(
d,...at2(8),...at2(n-4),"#0f6a68"),ell(d,x,y,2.6,2.6,"#ffd34d");let on=(Math.floor((o.f||0)/8)+i*3)%6===0;still(()=>0),ell(d,x,y,1.5,1.5,on?WHITE:"#2a3f9e")}}},berry:{c:[null,["#a8\
1b36","#e23b4e","#ff8a8a"],"#ffe08a",null],on(d,P,dye,body){dye(t=>body(()=>{poly(t,[[27,36],[60,28],[62,56],[27,56],[25,46]],1),poly(t,[[46,28],[50,34],[47,38],[50,43],[47,47],[49,
56],[64,56],[64,28]],2)}),[0,["#a81b36","#e23b4e","#ff8a8a"],["#3a1c16","#5f3222","#97583a"]]),body(()=>{for(let[x,y]of[[33,48],[38,48],[43,48]])put2(d,x,y,"#ffe08a");for(let[a2,b,
c,e2]of[[50,37,52,41],[53,36,54,39]])line2(d,a2,b,c,e2,"#ffc2d4");part(d,l=>{for(let p of[[[27,37],[38,37.4],[31,41.6]],[[29,39.6],[38,42.6],[29,44.6]],[[27,43],[35,48],[26,48.4]],
[[24,38],[30,37.4],[31,45],[27,49],[21,46],[21,41]]])poly(l,p)},GREEN,{tidy:!1}),line2(d,29,39,34,38.6,GREEN[0]),line2(d,29,42,34,42.6,GREEN[0]),line2(d,28,45,32,47,GREEN[0])})},wing(d){
for(let[x,y]of[[35,43],[39,42],[43,42],[46,42],[37,45],[41,45]])put2(d,x,y,"#ffe08a")}},daisy:{c:[["#2f7a44","#4fae58","#9fdc86"],["#2a6d3c","#46a050","#8fd07a"],"#235a34",null],behind(d,P){
inFrame(P.hx,P.hy,P.ha*DEG,24,27,()=>{for(let i=0;i<9;i++){let a2=(i*40+20)*DEG;part(d,l=>ell(l,24.4+Math.cos(a2)*7,26.6+Math.sin(a2)*7,3.4,3.4),["#b9c3e2","#ffffff","#ffffff"],{tidy:!1})}})},
on(d,P,dye){dye(t=>ell(t,24.4+P.hx,27+P.hy,5.4,4.9,1),[0,["#d9902a","#ffd04a","#fff0a0"]])}},hen:{c:[["#7a3f22","#b0673a","#dd9a62"],["#66321c","#96522d","#c98350"],"#4d2414",["#c9\
8a1b","#ffc531","#fff0a0"]],back(d,P){let t=P.tail;for(let[a2,b,c]of[[60,24,0],[63,29,1],[63,35,0]])part(d,l=>blob(l,[[50,42],[50,36],[a2-4,b+t-1],[a2,b+t],[a2+1,b+4+t],[56,42]]),c?
["#1b3f3a","#2f6b5c","#6fb39a"]:["#17302e","#245348","#5a9a84"])},on(d,P,dye,body){body(()=>{for(let[x,y]of[[30,47],[34,48],[40,48],[46,47],[50,43],[28,43]])put2(d,x,y,"#e8b98a"),put2(
d,x+1,y,"#e8b98a")})},chin(d,X,side){part(d,l=>{ell(l,side?X(19.6):24,side?31.6:33,1.4,2)},REDS,{tidy:!1})},ride(d,P,o){let h=Math.floor((o.f||0)/12)%4===1?1:0;inked(d,44,(P.wing>.12?
29:31)-h,["..yyy..",".yykyy.","ooyyyyy",".yyyyyd",".dyyyd."],{y:"#ffd95e",k:INK3,o:"#f0703a",d:"#e0a02c"})}},flamingo:{c:[["#d2557f","#ff8fb0","#ffd0dc"],["#c23f6d","#f2719b","#ffb\
3c8"],"#8f2a52",["#c2456c","#f27a98","#ffc2cf"]],tip:"#2b2740",back(d,P){part(d,l=>blob(l,[[49,37],[56,31+P.tail],[60,32.6+P.tail],[59,38+P.tail],[54,43]]),["#c23f6d","#f2719b","#f\
fb3c8"]);for(let[x,y]of[[53,36],[55,34]])line2(d,x,y+P.tail,x+3,y-1+P.tail,"#c23f6d")}},fox:{c:[["#b8481c","#ee7a2e","#ffb06a"],["#a03c18","#d9651f","#ff9c54"],"#7a2c12",["#2b2230",
"#4a3b4c","#7d6a7c"]],back(d,P){let t=P.tail*1.5;part(d,l=>blob(l,[[48,42],[54,37],[60,28+t],[66,19+t],[71,16+t],[73,23+t],[71,32+t],[65,40+t*.6],[56,45]]),["#b8481c","#ee7a2e","#f\
fb06a"],{n:2}),part(d,l=>blob(l,[[65,21+t],[71,15.6+t],[73,22+t],[72,27+t],[69,24.6+t],[67,27+t]]),FUR,{tidy:!1})},on(d,P,dye,body){let[a2,b]=neck(P),h=[24+P.hx,27+P.hy];dye(t=>{curve(
t,neck(P).map(([x,y])=>[x-2.6*Math.sign(P.face||1),y+1]),5,4,1),ell(t,h[0]-2*P.face,h[1]+3,4,2.6,1),body(()=>poly(t,[[22,45],[30,47],[42,48],[42,53],[22,53]],1))},[0,["#cfc3d0","#f\
ff6ec","#ffffff"]])}},penguin:{c:[["#1b2032","#343c58","#66709a"],["#161a29","#2b3249","#565f86"],"#0f1220",["#c98a1b","#ffb52e","#ffe08a"]],on(d,P,dye,body){let g=P.face;dye(t=>{curve(
t,neck(P).map(([x2,y2])=>[x2-2.4*Math.sign(g||1),y2+1]),7,4.6,1),ell(t,24+P.hx-2.4*g,27.6+P.hy,3.4,3,1),body(()=>blob(t,[[22,43],[30,45],[42,46.6],[49,47],[40,52],[22,52]],1));let[
x,y]=along2(neck(P),.72);ell(t,x-1.5*g,y+1,3,1.4,2)},[0,["#c3cbe4","#f6f8ff","#ffffff"],["#e0952a","#ffd04a","#ffe9a0"]])},chin(d,X,side){if(!side){for(let[a2,b,c,e2]of[[19.4,24,21,
21.4],[21,21.4,27,21.4],[27,21.4,28.6,24]])line2(d,a2,b,c,e2,"#e23b4e",2);for(let x of[18.6,29.4])part(d,l=>ell(l,x,26.4,1.8,2.5),REDS,{tidy:!1});return}for(let[a2,b,c,e2]of[[20.6,
22,23,20.4],[23,20.4,26,21],[26,21,27.4,24]])line2(d,X(a2),b,X(c),e2,"#e23b4e",2);part(d,l=>ell(l,X(27.4),26.6,2.3,2.7),REDS,{tidy:!1})}},tree:{c:[["#1c5a38","#2f8a4c","#74c878"],[
"#1c5a38","#2f8a4c","#74c878"],"#1c5a38",null],sheet:1,marks(d,P,body,o){let f=o.f||0,on=i=>(Math.floor(f/8)+i)%3===0,low=v=>P.rot||P.dy?v:Math.min(v,52-P.by);body(()=>{for(let[y,n]of[
[41,0],[46,1]])for(let i=0;i<7;i++){let x=27+i*4.8-n*2;line2(d,x,low(y),x+2.4,low(y+2),"#1c5a38"),line2(d,x+2.4,low(y+2),x+4.8,low(y),"#1c5a38"),line2(d,x,low(y)-1,x+2,low(y+1),"#7\
4c878")}for(let[a2,b,c,e2]of[[26,47,34,44],[34,44,43,41],[43,41,54,36]])line2(d,a2,low(b),c,low(e2),GOLD2[1]);for(let[i,[x,y]]of[[31,49],[38,39.6],[40,48],[48,44],[55,41],[56,48],[
28,42]].entries()){let c=["#f0505e","#ffd34d","#5fb8e8","#ff9ad0"][i%4];rect(d,x,low(y),2,2,on(i)?WHITE:c),put2(d,x,low(y)+2,"#1c5a38")}});for(let[i,t]of[.3,.5,.7].entries()){let[x,
y]=along2(neck(P),t);line2(d,x-5,y+1,x+4,y-1,GOLD2[1]),rect(d,x-2+i*2,y+2,2,2,on(i+1)?WHITE:["#5fb8e8","#f0505e","#ffd34d"][i])}}},ghost:{holes:1,c:[["#9fb0dc","#e9effd","#ffffff"],
["#9fb0dc","#e9effd","#ffffff"],"#b9c6e8",null,"#ffffff"],sheet:1}};function figure(d,P,o={}){P.dx=Math.round(P.dx),P.dy=Math.round(P.dy),P.hx=Math.round(P.hx),P.hy=Math.round(P.hy),
P.by=Math.round(P.by);let f=o.f||0,on=wears(o),own3=COLOURS3[o.colour]||COLOURS3.white,suit=SUITS[on.find(k=>SUITS[k])],[BODY,WING,LINE,ORANGE]=[0,1,2,3].map(i=>suit?.c[i]||own3[i]),
wet=on.includes("rain"),low=v=>P.rot||P.dy?v:Math.min(v,55);inFrame(P.dx,P.dy,P.rot,38,43,()=>{for(let[x,u,v]of[[41,P.l1x,P.l1y],[33,P.l2x,P.l2y]]){let[hx,hy]=hips(P,x+1,47),X=x+u,
Y=54+Math.round(v);if(hy>52&&v>-2){part(d,l=>rect(l,X-4,Y,7,2),wet?RUBBER:ORANGE);continue}if(wet){boot(d,hx,hy,X,Y,P.toe*(v<-.5?1:0),ORANGE);continue}part(d,l=>{line2(l,hx-.6,hy,X,
Y-1,1,2);let t=P.toe*(v<-.5?1:0);blob(l,[[X-4.4,Y+.4+t],[X+.6,Y-1],[X+2.6,Y],[X+2.6,Y+1.9],[X-5,Y+1.9+t]])},ORANGE)}let body=fn=>inFrame(0,P.by,P.lean*DEG,39,47,fn),w=P.wing,far=P.
far||w;far>.15&&body(()=>part(d,l=>blob(l,raised(far,40,41.4,.84)),[WING[0],mix3(WING[0],WING[1],.55),WING[1]])),suit?.back&&body(()=>suit.back(d,P,o)),suit?.behind?.(d,P),o.behind?.(
d),on.includes("vampire")&&collar(d,P);let bee=on.includes("bee");bee&&body(()=>part(d,l=>poly(l,[[53,34+P.tail],[60,35.4+P.tail],[53,39+P.tail]]),[INK3],{tidy:!1}));let shape=part(
d,l=>{body(()=>blob(l,[[23,42+P.sq],[30,40.6+P.sq],[38,38.4+P.sq],[46,37.8+P.sq],[55+(P.tail?-1:0),34+P.tail],[54,41.6],[48,47.6],[38,50],[28,49.4],[22.6,46]])),curve(l,neck(P),10,
6.6),ell(l,24+P.hx,27+P.hy,4.7,4.3),suit?.sheet&&sheet(l,P,body,low)},BODY,{n:2});if(suit?.on?.(d,P,(fn,ramps)=>{let t=layer();fn(t),shape.forEach((c,i)=>{if(c&&t[i]){let n=BODY.indexOf(
d[i]);n>=0&&(d[i]=ramps[t[i]][n])}})},body),bee){let t=layer();body(()=>{poly(t,[[25,37],[60,28],[60,56],[20,56],[20,44]],1);for(let x of[30,38.6,47.2])poly(t,[[x,28],[x+4.2,28],[x+
2.6,56],[x-1.6,56]],2)}),shape.forEach((c,i)=>{if(c&&t[i]){let n=Math.max(0,BODY.indexOf(d[i]));d[i]=t[i]>1?["#1c1a2c","#2f2b45","#4d4868"][n]:GOLD2[n]}})}if(P.tuck>.6&&head(d,P,o,
ORANGE),on.includes("bat")&&cape(d,P,low),on.includes("vampire")&&Math.abs(P.wing)>=.12&&body(()=>mantle(d,{...P,by:0},low)),suit?.sheet?(w>=.12&&body(()=>part(d,l=>blob(l,raised(w)),
WING)),suit.marks?suit.marks(d,P,body,o):sheetMarks(d,P,body,low)):body(()=>{suit?.ride&&suit.ride(d,P,o);let fold=Math.abs(w)<.12;if(part(d,l=>blob(l,fold?wingAt(w):raised(w)),bee?
["#8fb4d6","#cfe6f7","#ffffff"]:WING),fold)rect(d,37,44+P.sq,4,1,LINE),rect(d,41,43+P.sq,3,1,LINE),suit?.wing?.(d);else{let a2=lerp3(4,-74,w)*DEG,q=(u,v)=>[36.5+u*Math.cos(a2)-v*Math.
sin(a2),43.4+u*Math.sin(a2)+v*Math.cos(a2)];line2(d,...q(6,1.4),...q(9.5,1),LINE),line2(d,...q(4,2.6),...q(6,2.4),LINE)}}),on.includes("bat")&&cape(d,P,low,!0),on.includes("vampire")&&
(Math.abs(P.wing)<.12&&body(()=>mantle(d,{...P,by:0},low)),collar(d,P,!0)),on.includes("post")&&post(d,P,low),on.includes("winter")&&scarf(d,P),on.includes("flatcap")&&on.length<2&&
scarf(d,P,CHECK),on.includes("tie")&&tie(d,P,low),on.includes("bell")&&bell(d,P),on.includes("bow")){let p=neck(P),[x,y]=along2(p,.4),s=-clamp2(P.face,-1,1);for(let k of[-1,1])part(
d,l=>blob(l,[[x+s*3,y],[x+s*3+k*5.5,y-3.4],[x+s*3+k*6.4,y],[x+s*3+k*5.5,y+3.4]]),REDS);part(d,l=>ell(l,x+s*3,y,1.8,1.9),REDS,{tidy:!1})}P.tuck>.6||head(d,P,o,ORANGE)})}let STRIPE=[
"#1f3f7a","#2f62b8","#6fa0ea"],tie=(d,P,low)=>{let[x,y]=along2(neck(P),.36),g=-clamp2(P.face,-1,1),s=g<0?-1:1,X=u=>x+g*3.6+s*u,v=-P.vx*s;part(d,l=>blob(l,[[X(-1),y+1],[X(1.6),y+1],
[X(3)+v,low(y+9)],[X(1)+v*1.4,low(y+13)],[X(-2)+v,low(y+9)]]),STRIPE,{n:1}),line2(d,X(-.6)+v*.6,low(y+6),X(2)+v*.6,low(y+5),GOLD2[1]),line2(d,X(-.8)+v,low(y+9),X(2)+v,low(y+8),GOLD2[1]),
part(d,l=>ell(l,X(.2),y,2,1.8),STRIPE,{tidy:!1})},bell=(d,P)=>{let p=neck(P),[x,y]=along2(p,.42),[u,v]=along2(p,.3),a2=Math.atan2(y-v,x-u)+Math.PI/2,c=Math.cos(a2),z=Math.sin(a2),g=-clamp2(
P.face,-1,1),q=i=>[x+i*c,y+i*z],t=Math.min(P.rot||P.dy?99:52,y+3.6);line2(d,...q(-4.4),...q(4.4),REDS[1],2),part(d,l=>ell(l,x+g*3-P.vx*.4,t,2.6,2.6),GOLD2,{n:1}),rect(d,x+g*3-P.vx*
.4,t+1,1,1,INK3)},VAMP=["#17141f","#2c2738","#4d4560"],CHECK=["#8a2f3a","#c8505a","#ec9a94"],RUBBER=["#d08a1c","#ffcf33","#fff0a0"],boot=(d,hx,hy,X,Y,t,C)=>{line2(d,hx-.6,hy,X,Y-4,
C[1],2),part(d,l=>blob(l,[[X-2.4,Y-4.4],[X+3,Y-4.4],[X+3,Y+1.9],[X-5,Y+1.9+t],[X-5,Y-.6+t],[X-2.4,Y-1.4]]),RUBBER,{tidy:!1})},post=(d,P,low)=>{let p=neck(P),[ax,ay]=along2(p,.42),[
hx,hy]=hips(P,32,43.4),x=hx-P.vx*.5,y=Math.min(hy,low(99)-8),s=-clamp2(P.face,-1,1);for(let k of[-4.6,4.6])line2(d,ax+k*.9,ay-(k>0?0:-1),x+k,y,"#6b3f28",1.6);part(d,l=>poly(l,[[x-3.4,
y-4],[x+3.6,y-4],[x+3.6,y+2],[x-3.4,y+2]]),["#cfd6ea",WHITE,WHITE],{tidy:!1}),rect(d,x-1,y-3,1,1,REDS[1]),rect(d,x+1,y-3,1,1,REDS[1]),rect(d,x-1,y-2,3,1,REDS[1]),part(d,l=>poly(l,[
[x-6,y-1],[x+6,y-1],[x+6,y+7],[x-6,y+7]]),["#7a4a2e","#b0713f","#dca36a"],{tidy:!1}),line2(d,x-5,y+3,x+5,y+3,"#7a4a2e"),heart(d,x-1,y+1,REDS[1])},collar=(d,P,front)=>{let p=neck(P),
[x,y]=along2(p,.34),[u,v]=along2(p,.8),s=-clamp2(P.face,-1,1),k=s<0?-1:1,X=i=>x+i*k,Y=Math.min(v+2,y-5),c=(u-x)*.8;if(!front){part(d,l=>poly(l,[[X(7),y+3],[X(12)+c,Y-1],[X(4)+c,y-5],
[X(-4)+c,y-5],[X(-10)+c,Y+1],[X(-7),y+3]]),VAMP),poly(d,[[X(6),y+2],[X(10)+c,Y+2],[X(4)+c,y-3],[X(-4)+c,y-3],[X(-8)+c,Y+4],[X(-6),y+2]],REDS[1]);return}part(d,l=>blob(l,[[X(-8),y-1],
[X(-1),y+1.4],[X(7),y-1.4],[X(7.4),y+2],[X(0),y+5],[X(-7.4),y+2.6]]),VAMP,{n:1}),part(d,l=>ell(l,X(-1),y+3,2.2,2.2),REDS,{tidy:!1}),put2(d,X(-1.6),y+2.4,WHITE)},mantle=(d,P,low)=>{
let v=clamp2(P.vx*-1.4,-2,6),u=clamp2(P.vy*-.8,-1,1),y=P.by,w=Math.max(0,P.wing)*5,L=(a2,b)=>[a2+v*clamp2((b-34)/16),low(b+y+u-w)];part(d,l=>poly(l,[[27,41+y],L(33,38),L(43,35.6),L(
52,35.4),L(58,40),L(61,47),L(62,52.6),L(57,50),L(53,53.4),L(48,50),L(43,53),L(38,49),L(34,50),L(30,47)]),VAMP,{n:2});for(let[a2,b,c,e2]of[[60,51,57,49],[56,49,53,52],[52,52,48,49],
[47,49,43,52],[42,51,38,48]])line2(d,...L(a2,b),...L(c,e2),REDS[1]);for(let[a2,b,c,e2]of[[45,39,47,47],[52,39,55,47]])line2(d,...L(a2,b),...L(c,e2),VAMP[0])};function cape(d,P,low,clasp){
let[nx,ny]=along2(neck(P),.2);if(clasp){part(d,l=>blob(l,[[nx-5.4,ny-3],[nx+5,ny-4],[nx+6,ny+1],[nx,ny+3.4],[nx-6,ny+2]]),NAVY,{n:1});let by=low(ny+7)-1;part(d,l=>ell(l,nx-1.6,by,3.4,
2.6),GOLD2,{tidy:!1}),art(d,nx-3,by-1,["#.#.#","#####",".#.#."],{"#":INK3});return}let w=Math.max(0,P.wing),v=P.vx*-1.2,u=P.vy*-.8,end=58+v+4*w,y=P.by;part(d,l=>blob(l,[[nx-1,ny-3],
[36,36+y-3*w],[48,34+y-4*w+u],[end,low(37+y-5*w+u)],[end+2,low(43+y-2*w+u)],[end-3,low(42+y+u)],[end-5,low(47+y+u)],[end-10,low(44+y+u)],[end-14,low(49+y+u)],[end-19,low(45+y)],[nx+
6,ny+3]]),NAVY,{n:2})}let SCARF=["#5a3fa8","#8b62e0","#b496f5"];function scarf(d,P,C=SCARF){let p=neck(P),[x,y]=along2(p,.42),[u,v]=along2(p,.3),a2=Math.atan2(y-v,x-u)+Math.PI/2,c=Math.
cos(a2),s=Math.sin(a2),w=5.6,q=(i,j)=>[x+i*c-j*s,y+i*s+j*c],back2=P.face<0?-1:1,[bx,by]=q(w-1,0),low=v2=>P.rot||P.dy?v2:Math.min(v2,54.6);part(d,l=>blob(l,[[bx-2,by-1.6],[bx+3-P.vx,
low(by-1-P.vy*.5)],[bx+9-P.vx*2,low(by+1-P.vy)],[bx+10-P.vx*2,low(by+4-P.vy)],[bx+5-P.vx,low(by+3.4-P.vy*.5)],[bx-1,low(by+2)]]),C);for(let i of[6.6,8.4])put2(d,bx+i-P.vx*1.8,low(by+
3.4-P.vy),GOLD2[1]);part(d,l=>poly(l,[q(-w-.4,-2),q(w,-2),q(w+.6,0),q(w,2.4),q(-w,2.4),q(-w-1,0)]),C);for(let i of[-4,0,3.6])put2(d,...q(i,-.6),GOLD2[1]),put2(d,...q(i,.6),GOLD2[1])}
let beakOn=(d,b,C)=>{let[u,v]=at(24,28),n=Math.round(b*2),pal={a:C[2],b:C[1],c:C[0],r:"#c24e60"},draw4=()=>art(d,u-2,v-1,[".aa..","aabbb","abbbb",...n?["crrrc",...n>1?["crrrc"]:[],
"bbbbb"]:["ccccc"],".bbb."],pal);M[0]>.8?still(draw4):draw2(d,C,n)},draw2=(d,C,n)=>{ell(d,24,29.4+n*.5,2.5,2.2+n*.5,C[1]),line2(d,22,30,26,30,C[0])},HEM=[[58,36],[61,44],[62,51],[58,
49],[54,52.6],[50,49.6],[45,53],[40,50],[35,53],[30,49.6],[25,52.6],[21,49],[18,51],[20,44]],sheet=(l,P,body,low)=>{let v=clamp2(P.vx*-1.2,-3,5);body(()=>blob(l,[[24,40],[30,38+P.sq],
[38,36.6+P.sq],[46,36+P.sq],[55,33+P.tail],...HEM.map(([x,y])=>[x+(y>46?v:0),y>46&&!P.rot&&!P.dy?Math.min(y,54-P.by):y])])),curve(l,neck(P),15,11),ell(l,24.6+P.hx,26.6+P.hy,6.6,6.2)},
sheetMarks=(d,P,body)=>body(()=>{for(let[a2,b,c,e2]of[[32,43,30,48],[41,41,40,48],[50,40,53,47]])line2(d,a2,b,c,Math.min(e2,52-P.by),"#b9c6e8");part(d,l=>rect(l,44,41,4,4),["#ff9db\
0"],{ink:"#c2607a",tidy:!1})});function head(d,P,o,ORANGE){let fc=P.face,b=clamp2(P.beak),e2=P.eye||"calm",suit=SUITS[wears(o).find(k=>SUITS[k])];inFrame(P.hx,P.hy,P.ha*DEG,24,27,()=>{
let X=x=>24+(x-24)*fc,jaw=b*34*DEG,q=(x,y,a2)=>{let u=x-19,v=y-28;return[X(19+u*Math.cos(a2)-v*Math.sin(a2)),28+u*Math.sin(a2)+v*Math.cos(a2)]},side=Math.abs(fc)>.45;side?(part(d,l=>poly(
l,[q(20,29.99,-jaw),q(20,31,-jaw),q(15,31,-jaw),q(14,30,-jaw)]),b>.2?ORANGE:[ORANGE[0]],{tidy:!1}),b>.25&&poly(d,[q(19.5,28,0),q(19.5,30.4,-jaw),q(15.4,30.4,-jaw),q(15.6,28.6,0)],"\
#c24e60"),o.held?.(d),part(d,l=>poly(l,[q(20,25,b*.22),q(18,25,b*.22),q(18,26,b*.22),q(15,26,b*.22),q(15,27,b*.22),q(12,27,b*.22),q(12,29,b*.22),q(20,29,b*.22)]),ORANGE,{tidy:!1}),
put2(d,...q(16,27,b*.22),ORANGE[0]),suit?.tip&&(poly(d,[q(15,27,b*.22),q(15,29,b*.22),q(12,29,b*.22),q(12,27,b*.22)],suit.tip),line2(d,...q(12,29,b*.22),...q(13,29,b*.22),suit.tip))):
(o.held?.(d),beakOn(d,b,ORANGE));let C=suit?suit.c[4]||(suit.c[0]?INK3:(COLOURS3[o.colour]||COLOURS3.white)[4]):(COLOURS3[o.colour]||COLOURS3.white)[4];if(suit?.holes)for(let x of side?
[X(22.8)]:[21.4,27.6])ell(d,x,26.4,2.7,2.9,INK3);if(side)eye(d,X(22.5),26,e2,P,Math.sign(fc),o.f||0,C);else for(let m of[1,-1])eyeAt(d,m>0?21:27,25,e2,P,m,C);if(suit?.chin?.(d,X,side),
P.shades){let n=P.shades;inFrame(0,-8*(1-n),0,0,0,()=>{line2(d,X(18),25,X(28),25,INK3),part(d,l=>poly(l,[[X(19),25],[X(25),25],[X(24),28.4],[X(20),28.4]]),["#23253a","#3a3e5c","#9f\
d4ff"],{tidy:!1})})}if(P.nohat)return o.onHead?.(d,X);let on=wears(o),hat=on.find(k=>HATS[k]);if(on.includes("bat")){let N4=side?[[17.8,27],[19,22.6],[24,21.4],[29,23],[29.4,30],[25,
31.4],[22.6,27.6]]:[[18.4,28],[19.4,22.8],[24,21.6],[28.6,22.8],[29.6,28],[27,27],[24,26],[21,27]],Z=side?X:x=>x;part(d,l=>{blob(l,N4.map(([x,y])=>[Z(x),y]));for(let k of side?[22,
26.4]:[20.4,27.6])poly(l,[[Z(k-1.8),23.4],[Z(k+(side?.8:k<24?-.8:.8)),17.4],[Z(k+1.8),23.4]])},NAVY,{n:1});for(let k of side?[21]:[20.6,25.6]){let[u,v]=at(Z(k+1),25);still(()=>{rect(
d,Math.round(u)-1,v,3,e2==="shut"||e2==="happy"?1:2,WHITE)})}}if(hat==="glitter"&&Object.assign(HATS.glitter[2],SEQUIN[Math.floor((o.f||0)/8)%4]),hat)if(M[0]<.85)hatArt(d,hat,24,22,
fc<0);else{let k=clamp2(P.tuck),[u,v]=at(24,21.6),[m,n]=at(24,27);still(()=>hatArt(d,hat,Math.round(lerp3(u,m,k)),Math.round(lerp3(v,n-4.6,k)),fc<0))}o.onHead?.(d,X)})}let LEVEL=null;
function eyeAt(d,x,y,e2,P,m,C=INK3){if(M!==LEVEL&&M[0]>.8){let[u,v]=at(x,y);return still(()=>{LEVEL=M,eyeAt(d,u,v,e2,P,m,C)})}x=Math.round(x);let p=(...l)=>{for(let[i,j]of l)put2(d,
x+i*m,y+j,C)},ly=clamp2(Math.round(P.ly),-1,1),pupil=v=>p([0,v],[1,v],[0,v+1],[1,v+1]);if(e2==="wide"){part(d,l=>ell(l,x+.5*m,y+.4,2.2,2.5),[WHITE],{tidy:!1});for(let j of[0,1])put2(
d,x+m,y+j+Math.round(ly*.6),INK3)}else e2==="shut"?p([0,1],[1,1],[2,1]):e2==="happy"?p([0,1],[1,0],[2,1]):e2==="x"?p([0,-1],[2,-1],[1,0],[0,1],[2,1]):e2==="mad"?(pupil(0),p([0,-2],
[1,-1],[2,0])):e2==="sad"?(pupil(0),p([0,-1],[1,-2],[2,-2])):e2==="open"?(pupil(ly),p([0,ly+2],[1,ly+2])):pupil(0)}function eye(d,x,y,e2,P,s,f,C=INK3){if(M!==LEVEL&&M[0]>.8){let[u,
v]=at(x+.5,y);return still(()=>{LEVEL=M,eye(d,Math.round(u)-.5+.5,Math.round(v),e2,P,s,f,C)})}let lx2=clamp2(Math.round(P.lx),-1,1),ly=clamp2(Math.round(P.ly),-1,1),L=(a2,b,c,g)=>line2(
d,x+.5+(a2-.5)*s,y+b,x+.5+(c-.5)*s,y+g,C),px=x-.5;if(e2==="calm")L(-1,-1,3,-1),rect(d,px+lx2,y,2,2,C);else if(e2==="open")rect(d,px+lx2,y-1+ly,2,3,C);else if(e2==="wide")part(d,l=>ell(
l,x,y+.4,2.5,2.5),[WHITE],{tidy:!1}),rect(d,px+lx2,y+ly*.6,2,2,INK3);else if(e2==="shut")L(-1,1,2,1);else if(e2==="happy")L(-1,1,0,0),L(0,0,1,0),L(2,1,2,1);else if(e2==="mad")rect(
d,px,y,2,2,C),L(-2,0,-1,0),L(0,-1,1,-1),L(2,-2,3,-2);else if(e2==="sad")rect(d,px,y,2,2,C),L(-2,-2,-1,-2),L(0,-1,1,-1),L(2,0,3,0);else if(e2==="x")for(let[i,j]of[[-1,-1],[1,-1],[0,
0],[-1,1],[1,1]])put2(d,x+i,y+j,C)}let TURN=1,GROWN=1,AWAY=0,pull=(a2,k,P,m)=>{let back2=bump(k,0,.36,.5,.86),out=go(k,.5,.92),u=1-2*bump(k,.04,.24,.56,.8);P.hx=lerp3(P.hx,9,back2),
P.hy=lerp3(P.hy,11,back2),P.face=lerp3(P.face,u,1),P.ha=lerp3(P.ha,24,back2),P.wing=Math.max(P.wing,.22*bump(k,.1,.3,.56,.8)),P.eye=k<.5?"shut":"calm",TURN=k>.9?1:P.face,GROWN=go(k,
.32,.56),AWAY=1-go(k,.86,1);let[x,y]=tip(P),[tx,ty]=a2.at;return{x:lerp3(x,tx,go(k,.86,1)),y:lerp3(y+4,ty,go(k,.86,1)),size:go(k,.32,.5),beak:k<.9}},straw=(d,y)=>{part(d,l=>poly(l,
[[18,y],[59,y],[55,57],[22,57]]),WOOD2,{tidy:!1});for(let i=0;i<9;i++)line2(d,18+i*4.4,56-i%3,23+i*4,y+i%2,i%2?"#d8a868":WOOD2[0])},A={},add=(id,group,name,def)=>{A[id]={group,name,
len:48,...def}},EGG="Easter eggs",step=(f,v,n,lift)=>{let foot=k=>{k=(k%n+n)%n;let h=n/2;return k<h?[v*(k-h/2),0]:[v*(h/2-(k-h)),-lift*arc((k-h)/h)]},[a2,b]=foot(f),[c,e2]=foot(f+n/
2);return{l1x:a2,l1y:b,l2x:c,l2y:e2,toe:1.5}},breathe=f=>({sq:wave(f,2)>.3?1:0}),PECK={hx:-7,hy:18,ha:-52,lean:-10},SIT={by:6,l1y:0,l2y:0},pose=(a2,k)=>Object.fromEntries(Object.entries(
a2).map(([n,v])=>[n,(REST2[n]||0)+(v-(REST2[n]||0))*k])),plus=(...p)=>{let o={};for(let q of p)for(let k in q)o[k]=typeof q[k]=="number"&&k in o&&k!=="face"?o[k]+q[k]:q[k];return o},
lines=(d,P,f)=>{let[x,y]=tip(P),n=f%6<3?0:1;for(let[i,j,r2]of[[-4,-8,[".#","#."]],[-8,-4,["##.","..#"]],[-10,1,["##"]],[-7,6,["..#","##."]]])art(d,x+i-n,y+j,r2,{"#":"#cfc8ff"})},shout3=(d,x,y,t,k,c="\
#ffd166")=>grow(d,k,x+9,y+5,l=>part(l,m=>word(m,x,y,t,1),[c,c,c],{tidy:!1})),honking=(f,a2,b)=>{let k=bump(f,a2,a2+4,b-4,b);return{...pose({hx:-5,hy:6,lean:-8,beak:1,wing:1.02,far:.9,
ha:4},k),eye:k>.2?"mad":"calm"}},pointer=(d,x,y)=>inked(d,x,y,["#","##","###","####","#####","######","#######","####","#.##","...##","...##"],{"#":WHITE}),coat=o=>(COLOURS3[o?.colour]||
COLOURS3.white)[0],feather=(d,x,y,a2=0,o)=>inFrame(x,y,a2,0,0,()=>part(d,l=>blob(l,[[0,0],[2.4,-3],[2,-8],[0,-10],[-2,-7],[-1.8,-3]]),coat(o),{tidy:!1})),plume=(d,k,x,y,s=1,o)=>{k<
0||k>26||feather(d,x+s*(k*.5)+Math.sin(k/4)*4,Math.min(55,y-6*arc(Math.min(1,k/12))+k*.8),Math.sin(k/4)*.9+s,o)},gosling=(d,x,y,f=0,o={})=>{let s=f%8<4?1:0,c=[["#c99a2e","#ffd95e",
"#fff2ad"],["#8b8a78","#cfcaa4","#efeccd"],["#c98a1b","#f7c548","#ffe9a0"],["#d98aa8","#ffc3d6","#ffe6ef"],["#5f7fae","#9fc4ef","#d9ecff"]][(o.kind||0)%5];still(()=>{let b=o.walk?s+
1:1,h=-(o.up||0);part(d,l=>{ell(l,x+1.5,y-3.4-b,3.6,2.6),ell(l,x-1,y-7-b+h,2.5,2.5),rect(l,x-2,y-7-b+h,3,4-h)},c),o.walk?(rect(d,x-1-s,y-1-s,2,2+s,"#f78f35"),rect(d,x+2+s,y-1-s,2,2+
s,"#f78f35")):(rect(d,x-1,y-1,2,2,"#f78f35"),rect(d,x+2,y-1,2,2,"#f78f35")),rect(d,x-5,y-7-b+h,2,1,"#f78f35"),o.open&&rect(d,x-5,y-5-b+h,2,1,"#d2601f"),put2(d,x-2,y-8-b+h,INK3),o.gear?.(
d,x-1,y-10-b+h)})};add("idle","Waiting","Stands there",{pose:f=>({track:1,...breathe(f),hy:wave(f,2,-.08)>.3?1:0})}),add("sway","Waiting","Shakes his tail",{len:96,pose:f=>({...breathe(
f),tail:f>50&&f<74?2*Math.sin(f*1.3):0,lean:3*bump(f,44,50,74,80),face:keys(f,[0,1],[8,1],[14,-1],[34,-1],[40,1]),hx:2*bump(f,8,14,34,40),eye:f>9&&f<13||f>35&&f<39?"shut":"calm"})}),
add("stare","Waiting","Stares at you",{len:96,pose:f=>{let k=bump(f,6,14,82,92);return{...breathe(f),face:1-.9*k,hy:3*k+2*bump(f,40,52,82,90),ha:10*bump(f,40,52,66,74),eye:f>28&&f<
31?"shut":k>.5?"open":"calm"}}}),add("preen","Small moments","Tidies his feathers",{len:72,once:1,pose:f=>{let k=bump(f,2,12,56,68),n=k>.95?Math.sin(f*1.1):0;return{face:1-2*bump(f,
2,10,58,68),hx:13*k+n,hy:13*k+n,ha:20*k,wing:.16*k,eye:k>.4?"shut":"calm",beak:n>.3?.4:0}},fx:(d,f,P,o)=>plume(d,f-34,46,40,1,o)}),add("yawn","Small moments","Yawns",{once:1,pose:f=>{
let k=bump(f,4,14,28,38);return{hy:-2*k,ha:26*k,beak:k,sq:-Math.round(k),eye:k>.3?"shut":"calm"}}}),add("flap","Small moments","Stretches his wings",{once:1,pose:f=>{let k=bump(f,4,
12,32,42);return{wing:k*(.85+.2*Math.sin(f*1.4)*bump(f,14,18,28,32)),lean:10*k,hy:-2*k,dy:0,eye:k>.5?"happy":"calm"}},fx:(d,f,P,o)=>{plume(d,f-18,40,26,1,o),plume(d,f-25,47,32,1,o)}}),
add("butterfly","Small moments","Follows a butterfly",{len:80,once:1,pose:f=>{let a2=TAU2*f/40;return{hx:2*Math.cos(a2)*bump(f,4,10,66,74),hy:-1.5*Math.sin(a2)*bump(f,4,10,66,74),ha:12*
bump(f,4,10,48,54)-14*bump(f,50,54,64,72),beak:f>52&&f<56?1:0,face:keys(f,[56,1],[60,1],[80,1]),ly:f<50?-1:0,eye:f>56&&f<66?"wide":f>6&&f<56?"open":"calm"}},fx:(d,f,P,o)=>{let a2=TAU2*
f/40,k=ramp(f,0,6)*(1-ramp(f,72,79)),top=wears(o).some(q=>HATS[q])?11:20,x=f<56?8+9*Math.cos(a2)+1:lerp3(15,21,go(f,56,62)),y=f<56?12+5*Math.sin(a2*2):lerp3(12,top,go(f,56,62)),up=f%
6<3;k>.1&&inked(d,x-3,y-2-(f>72?(f-72)*2:0),up?["##.##","#####",".#.#."]:[".#.#.",".###.",".#.#."],{"#":"#ff9d3f"})}}),add("load","Loading a model","Flaps up to speed",{pose:f=>{let s=Math.
sin(TAU2*f/6);return{wing:.55+.42*s,dy:-2-Math.round(1.5*-s),l1x:1,l2x:-1,l1y:2,l2y:2,lean:6,hy:-s,eye:"mad"}},fx:(d,f)=>{for(let s of[0,12,24,36])dust(d,(f+s)%48%12,38,10)}}),add(
"nest","Loading a model","Builds a nest",{keep:0,len:96,pose:f=>{let g=f%48,k=bump(g,2,10,18,26);return{...pose(PECK,k),face:1-2*bump(g,24,30,40,46),hx:lerp3(-6*k,9,bump(g,24,32,40,
46)),hy:lerp3(18*k,15,bump(g,24,32,40,46)),by:1,eye:k>.5?"shut":"calm"}},held:(d,f,P)=>{let g=f%48;if(g>12&&g<38){let[x,y]=tip(P);line2(d,x-5,y-1,x+5,y+1,WOOD2[2])}},bg:d=>straw(d,
49),fx:d=>straw(d,52)});let dots=(d,f,P,k=1)=>bubble(d,1+P.hx,4,17,9,(x,y)=>{for(let i=0;i<3;i++)rect(d,x+3+i*4,y+4-((f-i*4+48)%24<6?2:0),2,2,"#5b55a0")},k);add("think","Thinking",
"Has a thought",{pose:f=>({...breathe(f),ha:12,hy:-1,ly:-1,lx:-1,eye:f%48>28&&f%48<31?"shut":"open"}),fx:(d,f,P)=>dots(d,f,P)}),add("pace","Thinking","Paces up and down",{len:96,pose:f=>{
let g=f%48;return{...step(f,.9,16,3),hy:4,hx:wave(f,3)>0?-1:0,face:1,ha:-8,eye:"half",dx:0}},speed:.9}),add("ponder","Thinking","Counts on his feathers",{pose:f=>({wing:.32+.04*(f%
12<3?1:0),face:-1,hx:5,hy:5+(f%12<3?1:0),ha:6,eye:"open",ly:1}),fx:(d,f)=>{let n=(f/12|0)+1;for(let i=0;i<n;i++){let k=i===n-1?ramp(f%12,0,4):f>44?1-ramp(f,44,48):1;grow(d,k,20+i*5,
14,l=>part(l,m=>rect(m,19+i*5,10,2,5),GOLD2,{tidy:!1}))}}});let DESK={hx:-3,hy:6,lean:-4},tap=(f,n)=>{let g=f%n;return g<2?1:g<3?.5:0};add("work","Writing the answer","Pecks it in",
{bg:(d,f)=>laptop(d,-5,55,1,f,1),pose:f=>{let n=tap(f,6),i=Math.floor(f/6)%4;return{hx:-5-[0,2,1,3][i]+0,hy:12+8*n,ha:-46,lean:-8,eye:"calm"}}}),add("rush","Writing the answer","Pe\
cks like mad",{bg:(d,f)=>laptop(d,-5,55,1,f,1),pose:f=>{let n=f%4<2?1:0;return{hx:-5-Math.floor(f/4)%3*2,hy:12+8*n,ha:-46,lean:-8-n*2,wing:.3+.12*(f%4<2?1:0),dy:0,eye:"mad"}},fx:(d,f)=>{
for(let i=0;i<4;i++){let k=(f+i*3)%12;k<8&&raw(d,-2+i*37%11-k*.6,48-k*2,["#8fd6ff","#ffd166","#b496f5",WHITE][i])}}}),add("scribe","Writing the answer","Writes with his own feather",
{bg:(d,f)=>{part(d,l=>poly(l,[[-6,55.9],[14,55.9],[17,51],[-3,51]]),["#d9cfae",PAPER,WHITE],{tidy:!1});let n=f/48*3;for(let i=0;i<3;i++){let k=clamp2(n-i);k>0&&line2(d,12-i,52+i,12-
i-13*k,52+i,"#8f8bb8")}},pose:f=>{let n=f/16%1,i=Math.floor(f/16);return{hx:1-10*(n<.85?n/.85:1-(n-.85)/.15),hy:9+i+Math.round(Math.sin(f*1.8)*.7),ha:-14,lean:-6,eye:"calm"}},held:(d,f,P,o)=>{
let[x,y]=tip(P);feather(d,x+1,Math.round(y)+9,.35,o)}}),add("read","Using tools","Looks it up",{bg:(d,f,P)=>book(d,2,56,clamp2(Math.min(P._.age,P._.left)/7),f),pose:f=>({hx:-5+2*wave(
f,2),hy:9,ha:-26,lean:-5,ly:1,eye:"open"})});let FOUND=["sock","key","fish","shoe"];add("dig","Using tools","Digs for it",{len:96,bg:d=>{ell(d,10,56,8,1.6,INK3),ell(d,10,56,6,.9,"#\
4a3323")},post:(d,f)=>d,pose:f=>{let g=f%48,k=bump(g,2,8,24,30);return{hx:-9*k-2,hy:26*k,ha:-62*k,lean:-18*k,by:0,tail:g>8&&g<24?2*Math.sin(g*1.5):0,l1x:0,eye:k>.4?"shut":g>30&&g<44?
"open":"calm",lx:-1}},held:(d,f,P)=>{let g=f%48;if(g>24&&g<46){let[x,y]=tip(P);grow(d,1-ramp(g,42,46),x,y+9,l=>ITEMS[FOUND[f<48?0:1]](l,x,y+9))}},fx:(d,f)=>{let g=f%48;for(let i=0;i<
5;i++){let k=g-8-i*3;k>0&&k<10&&rect(d,10+(i%2?1:-1)*k*1.2,53-12*arc(k/10),2,2,i%2?"#6b4a30":"#8a5a3b")}}}),add("fetch","Using tools","Pulls it out of a hat box",{item:"note",at:[8,
55],pose:f=>({hx:-4+2*wave(f,1),hy:8,ha:-20,lean:-4,ly:1,eye:"open"}),always:1,fx:d=>ITEMS.note(d,8,55)}),delete A.fetch,add("wave","Needs you","Waves a wing",{pose:f=>({wing:.85+.16*
Math.sin(TAU2*f/8),far:.01,face:.1,lean:4,eye:f%48<30?"happy":"open"})}),add("honk","Needs you","HONK",{len:56,pose:f=>plus(honking(f,6,24),honking(f,26,42)),fx:(d,f,P)=>{P.beak>.5&&
lines(d,P,f),shout3(d,-12,10,"HONK!",Math.min(ramp(f,8,12),1-ramp(f,44,50)))}}),A.honk.pose=f=>f<25?honking(f,6,24):honking(f,26,44),add("ask","Needs you","Has a question",{pose:f=>({
...breathe(f),ha:14*flip(f,24,8),eye:"open"}),fx:(d,f,P)=>bubble(d,3,0,11,11,(x,y)=>word(d,x+4,y+3,"?","#5b55a0"),1)}),add("knock","Needs you","Pecks at the screen",{len:48,pose:f=>{
let k=[6,12,18].some(s=>f>=s&&f<s+3)?1:0;return{face:0,hy:4+3*k,hx:-2,ha:0,beak:0,sq:k,eye:f>22&&f<44?"open":"mad",lx:f>24?flip(f,10):0}},fx:(d,f)=>{for(let s of[6,12,18]){let k=f-
s;if(k>=0&&k<4)for(let[i,j]of[[-6,4],[6,4],[-7,0],[7,0],[0,7]])raw(d,22+i*(1+k*.15),36+j*(1+k*.15),WHITE)}}}),add("mine","Needs you","Has your pointer",{pose:f=>({...step(f,1.1,12,
3),hy:-1+(f%6<3?1:0),ha:6,tail:1.4*wave(f,4),eye:"happy",lean:3}),held:(d,f,P)=>{let[x,y]=tip(P);pointer(d,x,y-2)},speed:1.1}),add("party","Done","Jumps for joy",{len:56,once:1,pose:f=>{
let j=[[4,20],[22,38]].map(([a2,b])=>f>a2&&f<b?arc((f-a2)/(b-a2)):0).reduce((a2,b)=>a2+b);return{dy:-13*j,by:f<5||f>38&&f<42||f>19&&f<23?2:0,wing:j>0?.75+.3*Math.sin(f*1.6):0,l1y:2*
j,l2y:2*j,ha:14*j,beak:j>.3?1:0,eye:j>0?"happy":"calm"}},fx:(d,f)=>{confetti(d,f,8,16,8),confetti(d,f,60,12,20),confetti(d,f,30,0,30)}}),add("dance","Done","Waddle dance",{len:48,pose:f=>{
let s=wave(f,4),u=wave(f,2);return{lean:7*s,l1y:Math.min(0,4*s),l2y:Math.min(0,-4*s),hx:2*u,ha:-8*u,wing:.2+.16*Math.abs(s),face:f<24?1-2*go(f,18,24):-1+2*go(f,42,48),eye:"happy"}},
fx:(d,f)=>{for(let[x,o]of[[4,0],[62,24]]){let k=(f+o)%48;k<36&&art(d,x+2*Math.sin(k/5),22-k/2,[".##",".#.",".#.","##.","##."],{"#":o?"#b496f5":"#ffd166"})}}}),add("proud","Done","W\
ins a medal",{len:48,item:null,pose:f=>({...breathe(f),lean:12,hy:-4,hx:2,ha:14,eye:"shut"}),fx:(d,f,P)=>{let[x,y]=along2(neck(P),.12);line2(d,x-6,y-5,x-3,y+1,"#d62f3f",2),line2(d,
x+2,y-7,x-2,y+1,"#a81b2c",2),part(d,l=>ell(l,x-2.4,y+3,3,3),GOLD2),f%24<8&&star(d,x-4,y+1,f%24>2&&f%24<6?2:1)}}),add("tantrum","Something failed","Throws a tantrum",{len:48,pose:f=>{
let s=wave(f,6);return{hx:-5,hy:5+s,lean:-8,beak:f%16<10?1:.2,wing:.9+.15*s,l1y:Math.min(0,4*wave(f,6)),l2y:Math.min(0,-4*wave(f,6)),eye:"mad"}},fx:(d,f,P)=>{f%16<10&&lines(d,P,f),
smoke(d,f,25,24)}}),add("dizzy","Something failed","Sees stars",{pose:f=>({by:6,hx:-1+3*wave(f,2),hy:9+Math.round(wave(f,4)),ha:10*wave(f,2,.2),beak:.5,wing:-.1,eye:"x"}),fx:(d,f,P)=>stars3(
d,f,24+P.hx,20+P.hy)}),add("faint","Something failed","Faints",{len:64,once:1,hold:0,pose:f=>{let k=go(f,8,16),b=go(f,50,62),q=k*(1-b);return{rot:178*DEG*q,dy:3*q-9*arc(clamp2((f-8)/
8))*(f<16?1:0)-9*arc(b),wing:.5*q,l1y:4*bump(f,24,27,28,31)*-1,eye:f<8?"wide":f<54?"x":"calm",beak:q*.5,hy:14*q,hx:2*q,noshadow:0}},fx:(d,f)=>dust(d,f-16,38,16)}),add("sulk","Somet\
hing failed","Sulks",{pose:f=>({by:6,face:-1,hx:6,hy:12+(wave(f,1)>.4?1:0),ha:-10,eye:f%48>36&&f%48<40?"shut":"sad"}),fx:(d,f)=>{let n=Math.floor(f/6)%2,S=[[25,16],[36,11],[40,17],
[28,22],[24,13],[38,20],[31,9],[27,19],[41,13],[33,23],[26,11],[37,16]].map(([x,y],i)=>[x+(hash(i+n*20)-.5)*3,y+(hash(i+9+n*20)-.5)*3]);part(d,l=>S.forEach((p,i)=>i&&line2(l,...S[i-
1],...p)),["#cfc8ff"],{tidy:!1})}}),add("sleep","Asleep","Head under his wing",{len:96,pose:f=>({by:6,sq:wave(f/2,2)>.2?1:0,tuck:1,face:-1,hx:12,hy:13+(wave(f/2,2)>.2?1:0),ha:30,eye:"\
shut"}),fx:(d,f)=>zz(d,f%48,30,26)}),add("oneleg","Asleep","Sleeps on one leg",{len:96,pose:f=>({l2y:-5,l2x:3,l1x:-4,lean:2*wave(f/2),tuck:1,hx:11,hy:10,face:-1,ha:26,eye:"shut",sq:wave(
f/2,2)>.2?1:0}),fx:(d,f)=>zz(d,f%48,20,22)}),add("wake","Waking up","Shoots up",{once:1,pose:f=>{let k=1-go(f,3,8),j=f>4&&f<16?arc((f-4)/12):0;return{by:6*k,tuck:+(k>.7),face:1-2*k,
hx:12*k,hy:13*k-3*bump(f,6,9,24,34),ha:30*k,dy:-8*j,wing:.8*j,beak:j>.2?1:0,eye:f<4?"shut":f<30?"wide":"calm",lx:f>18?flip(f,5,2):0}},fx:(d,f,P)=>{f>6&&f<14&&lines(d,P,f)}}),add("s\
tretch","Waking up","Has a long stretch",{len:64,once:1,pose:f=>{let k=1-go(f,4,16),a2=bump(f,18,26,36,42),b=bump(f,40,48,54,62);return{by:6*k,tuck:+(k>.7),face:1-2*k,hx:12*k-5*a2,
hy:13*k+8*a2-4*b,ha:30*k+20*b,lean:-10*a2+6*b,l1x:9*a2,l1y:-2.4*a2,wing:.9*b,beak:b*.8,eye:f<14||a2>.4||b>.4?"shut":"calm"}}}),add("hearts","You click","Likes you, secretly",{once:1,
pose:f=>{let k=bump(f,2,8,34,44);return{face:1-.85*k,ha:8*k,hy:1*k,tail:k*2*Math.sin(f),eye:k>.5?"happy":"calm"}},fx:(d,f)=>hearts(d,f,24,12)}),add("nuzzle","You click","Leans in",
{once:1,pose:f=>{let k=bump(f,2,10,34,44);return{hx:(-7+2*Math.sin(f/2.5))*k,hy:6*k,ha:16*k,lean:-6*k,eye:k>.4?"happy":"calm"}},fx:(d,f)=>hearts(d,f,14,22,2,14)}),add("ruffle","You\
 keep clicking","All ruffled",{len:48,once:1,pose:f=>{let k=bump(f,0,4,32,42),s=Math.sin(f*2.2)*k;return{lean:5*s,hx:2*s,wing:.35*k+.12*s,sq:-k,tail:2*s,eye:k>.3?"mad":"calm",beak:k>
.5&&f%10<5?.8:0}},fx:(d,f,P,o)=>{for(let i=0;i<4;i++)plume(d,f-6-i*4,42+i*3,30+i%2*3,1,o)}}),add("snap","You keep clicking","Snaps at you",{len:40,once:1,pose:f=>{let k=[6,16,26].map(
s=>bump(f,s,s+2,s+3,s+7)).reduce((a2,b)=>Math.max(a2,b));return{hx:-10*k,hy:4+4*k-4*ramp(f,32,39),ha:6*k,lean:-10*k,beak:f%10===7?1:f%10>7?0:.7*k,wing:.3*k,eye:f<34?"mad":"calm"}}}),
add("drag","You pick it up","Flaps and kicks",{pose:f=>({dy:-8,rot:6*DEG*wave(f,2),wing:.6+.4*wave(f,6),l1x:2*wave(f,4),l2x:-2*wave(f,4),l1y:3+wave(f,4),l2y:3-wave(f,4),hy:-2,beak:f%
16<8?.8:0,eye:"wide",lx:flip(f,12),noshadow:1})}),add("fall","You pick it up","Forgets he can fly",{pose:f=>({dy:-8,rot:-14*DEG,wing:1.05+.1*wave(f,8),l1y:3,l2y:4,l1x:3,beak:1,eye:"\
wide",hy:-1,noshadow:1})}),add("land","You pick it up","Lands on his belly",{once:1,pose:f=>{let k=1-go(f,16,26);return{dy:f<2?-4:0,by:6*k,hy:20*k*(f<2?.5:1),hx:-7*k,wing:.5*(1-go(
f,2,10)),eye:f<14?"x":f<30?"wide":f<44?"mad":"calm",lean:f>28&&f<40?4*Math.sin(f*2):0,face:1}},fx:(d,f)=>dust(d,f-1,36,16)}),add("walk","Getting around","Waddles",{len:48,speed:1.2,
pose:f=>{let g=f%8,t=g<3?-2*ease2(g/3):-2+2*(g-3)/5;return{...step(f,1.2,16,4),lean:3*wave(f,3),hx:t,by:f%8<2?1:0,tail:wave(f,3)}}}),add("run","Getting around","Runs at someone",{len:48,
speed:2.8,pose:f=>({...step(f,2.4,8,5),dy:f%4<2?-1:0,hx:-5,hy:7,lean:-8,wing:.55+.3*wave(f,6),beak:f%24<12?1:.2,eye:"mad"}),fx:(d,f)=>{for(let o of[0,6]){let k=(f+o)%12;k<7&&ell(d,
52+k*2.4,54-k*.4,1.8-k*.2,1.8-k*.2,DUSTY)}}}),add("sneak","Getting around","Sneaks",{len:48,speed:.6,pose:f=>({...step(f,.6,24,6),hx:-6+wave(f,2),hy:12,lean:-6,by:2,eye:f%48>20&&f%
48<34?"open":"calm",lx:f%48>26?1:-1})}),add("jump","Getting around","Jumps",{len:32,once:1,pose:f=>{let j=f>6&&f<22?arc((f-6)/16):0;return{by:3*bump(f,0,4,5,7)+3*bump(f,21,23,24,30),
hy:2*bump(f,0,4,5,8),dy:-20*j,dx:0,lean:f<14?8*j:-6*j,wing:f>5&&f<23?.5+.5*Math.sin((f-6)*1.2):0,l1y:3*j,l2y:3*j,l1x:3*j,eye:j?"open":"calm"}},fx:(d,f)=>dust(d,f-22,38,10)});let FLY=f=>{
let s=Math.sin(TAU2*f/12);return{dy:-12-Math.round(2*s),lean:0,hx:-7,hy:9,wing:.45+.6*s,l1x:9,l2x:13,l1y:-5,l2y:-5,noshadow:1}};add("fly","Getting around","Flies",{len:48,speed:3.4,
pose:f=>({...FLY(f),eye:"calm"})}),add("glide","Getting around","Glides",{len:48,speed:3,pose:f=>({...FLY(3),dy:-12+Math.round(wave(f,1)),wing:.5+.03*wave(f,2),rot:3*DEG*wave(f,1),
eye:"happy"})}),add("roof","Getting around","Sits up there",{len:96,pose:f=>({by:6,...breathe(f),hy:0,face:keys(f,[0,1],[20,1],[26,.1],[54,.1],[60,-1],[86,-1],[94,1]),ha:0,ly:1,eye:f>
40&&f<43?"shut":"open"})}),add("peek","Getting around","Peeks round the corner",{len:96,pose:f=>{let k=bump(f,8,20,70,80);return{hx:lerp3(4,-9,k),hy:lerp3(8,5,k),ha:12*k,lean:-4*k,
by:2,eye:f>40&&f<43?"shut":k>.5?"open":"calm",lx:k>.8?flip(f,14):0}}});let inBeak=(n,dy=6)=>(d,f,P,o)=>{let[x,y]=tip(P);ITEMS[o?.item||n]?.(d,x+1,Math.min(55,y+dy))};add("carry","B\
ringing you things","Brings you something",{speed:1.2,pose:f=>({...A.walk.pose(f),ha:4}),held:inBeak("gift",8)}),add("give","Bringing you things","Puts it down, unwillingly",{len:64,
once:1,keep:1,pose:f=>{let k=bump(f,6,16,26,34),t=bump(f,36,40,44,50);return{...pose({hx:-6,hy:15,ha:-18,lean:-10},Math.max(k,t*.8)),beak:f>18&&f<26?.5:0,face:1,eye:t>.3?"mad":"cal\
m"}},held:(d,f,P,o)=>{f<20&&inBeak("gift",8)(d,f,P,o)},fx:(d,f,P,o)=>{f>19&&ITEMS[o?.item||"gift"](d,8,55)}}),add("take","Bringing you things","Picks it up",{len:32,once:1,keep:1,pose:f=>{
let k=bump(f,2,12,16,28);return{...pose({hx:-6,hy:15,ha:-18,lean:-10},k),beak:f>6&&f<14?.7:0}},held:(d,f,P,o)=>{f>13&&inBeak("gift",8)(d,f,P,o)},fx:(d,f,P,o)=>{f<14&&ITEMS[o?.item||
"gift"](d,8,55)}});let meal=(id,name,item,size2)=>add(id,"Eating",name,{len:72,once:1,item,at:[8,55],pose:f=>{let n=[4,18,32].map(s=>bump(f,s,s+4,s+5,s+10)).reduce((a2,b)=>Math.max(
a2,b));return{...pose({hx:-5,hy:17,ha:-46,lean:-10},n),beak:n>.4?.6:f%14>9&&f<50&&f%4<2?.35:0,hy:17*n-3*bump(f,48,53,58,66),ha:-46*n+30*bump(f,48,53,58,66),eye:f>46?"happy":"calm"}},
fx:(d,f)=>{bitten(d,item,8,55,f<8?1:f<22?.7:f<36?.4:0);for(let s of[8,22,36]){let k=f-s;if(k>=0&&k<7)for(let i of[-1,0,1])raw(d,8+i*(2+k),50-5*arc(k/7)+k*.6,size2)}}});meal("eat","\
Eats some bread","bread","#e6b06a"),meal("eat-corn","Eats a corn cob","corn","#ffc94d"),meal("eat-grass","Eats grass","grass","#46b06a"),meal("eat-fish","Eats a fish","fish","#a9d1\
ff");for(let k of["eat","eat-corn","eat-grass","eat-fish"])A[k].back="gone";ITEMS.gone=()=>{},add("drink","Eating","Drinks from a puddle",{len:72,once:1,bg:(d,f)=>{let k=ramp(f,0,8)*
(1-ramp(f,62,71));k>0&&(ell(d,6,56,11*k,1.8,"#3568b8"),ell(d,6,55.6,9*k,1,"#7cc7ff"))},keep:1,pose:f=>{let a2=bump(f,8,14,18,24)+bump(f,34,40,44,50),b=bump(f,22,27,30,35)+bump(f,48,
53,56,62);return{...pose({hx:-7,hy:18,ha:-34,lean:-9},a2),hy:18*a2-3*b,ha:-34*a2+46*b,beak:a2>.8?.3:0,eye:a2+b>.5?"shut":"calm"}},fx:(d,f)=>{for(let s of[14,40]){let k=f-s;k>0&&k<8&&
(raw(d,3-k,55,WHITE),raw(d,9+k,55,WHITE))}}}),add("hungry","Hungry","Asks for bread",{len:96,pose:f=>{let k=bump(f,48,54,78,86);return{...breathe(f),face:1-.9*k,hy:1+2*k,beak:f>8&&
f<44&&f%12<5?.7:0,ha:f<46?10:0,eye:k>.5?"open":f<46?"sad":"calm"}},fx:(d,f)=>{let k=Math.min(ramp(f,2,9),1-ramp(f,86,93));bubble(d,-4,2,17,13,(x,y)=>ITEMS.bread(d,x+8,y+9),k)}}),add(
"tummy","Hungry","His tummy rumbles",{len:48,pose:f=>({sq:(f>8&&f<24?Math.sin(f*2.4):0)>0?1:0,face:-1+2*(1-bump(f,4,10,34,44)),hx:4*bump(f,4,10,34,44),hy:12*bump(f,4,10,34,44),ly:1,
eye:f>10&&f<36?"open":"sad"}),fx:(d,f)=>{for(let s of[8,14,20]){let k=f-s;if(k>=0&&k<6)for(let[x,r2]of[[16-k,[".#","#.",".#"]],[60+k,["#.",".#","#."]]])art(d,x,42,r2,{"#":"#cfc8ff"})}}}),
add("wilt","Hungry","Wastes away, allegedly",{len:112,once:1,pose:f=>{let k=bump(f,4,18,94,106),p=bump(f,58,60,74,76),m=bump(f,26,32,44,50);return{...pose({by:5,hx:-7,hy:21,wing:-.12},
k),ha:-4*k+16*m,beak:m*.7,eye:p>.5?"open":f>80&&f<96?"mad":m>.2?"sad":k>.5?"shut":"calm",lx:p>.5?-1:0,wing:-.12*k+.5*bump(f,8,12,16,22),tail:0}},fx:(d,f,P)=>{if(dust(d,f-17,36,18),
f>32&&f<45){let[x,y]=tip(P),k=f-32;y+3+k<55&&drop(d,x-2,y+3+k)}}}),add("beg","Hungry","Bangs his empty bowl",{len:48,bg:(d,f)=>{let k=[4,12,20].map(s=>f>=s&&f<s+6?arc((f-s)/6):0).reduce(
(a2,b)=>a2+b);part(d,l=>poly(l,[[0,50-k*5],[15,50-k*5],[12,55.9-k*5],[3,55.9-k*5]]),REDS,{tidy:!1}),rect(d,2,50-k*5,12,1,INK3)},pose:f=>{let k=[4,12,20].map(s=>f>=s-3&&f<s+4?arc((f-
s+3)/7):0).reduce((a2,b)=>a2+b),l=bump(f,26,31,40,46);return{hx:-4,hy:10+5*k-8*l,ha:-30+30*l,lean:-6,face:1-.9*l,eye:l>.5?"open":"mad"}}}),add("full","Looking after him","Full and \
happy",{len:96,pose:f=>({by:6,sq:-1+(wave(f/2,2)>.2?1:0),hy:4,hx:2,eye:"happy",wing:f>40&&f<64?.08+.06*Math.sin(f):0,beak:f>78&&f<84?.8:0}),fx:(d,f,P)=>{if(f>78&&f<90){let[x,y]=tip(
P),k=f-78;part(d,l=>ell(l,x-2-k*.8,y-k*1.2,1.5+k*.1,1.5+k*.1),["#8fdc95"],{tidy:!1})}}}),add("ball","Looking after him","Plays football",{len:96,once:1,keep:1,pose:f=>{let k=bump(f,
12,16,18,24),h=bump(f,48,52,54,60),t=bump(f,72,76,84,92);return{l2x:-6*k+3*bump(f,8,12,13,15),l2y:-3*k,lean:8*k,hy:-4*h+0,hx:-3*h,ha:16*bump(f,26,40,60,70),wing:.3*k+.9*t,beak:t>.5?
1:0,eye:t>.3?"happy":"open",ly:f>20&&f<60?-1:0}},fx:(d,f)=>{let p=f<15?[14,55,0]:f<50?[lerp3(14,11,(f-15)/35),55-60*arc((f-15)/37),f/4]:f<72?[lerp3(11,-8,(f-50)/22),keys(f,[50,22],
[58,12],[72,55]),f/4]:[-8,55-4*arc(clamp2((f-72)/8)),18],k=ramp(f,0,6)*(1-ramp(f,88,95));grow(d,k,p[0],p[1],l=>ITEMS.ball(l,...p))}}),add("grow","Looking after him","Grows a little",
{len:56,once:1,pose:f=>{let k=bump(f,4,20,40,52),s=f>6&&f<30?Math.sin(f*2):0;return{sq:-2*k,hy:-5*k,by:0,wing:k*.5+.1*s,ha:20*k,eye:k>.4?"happy":"open"}},fx:(d,f)=>{for(let i=0;i<8;i++){
let k=f-6-i*3;k>0&&k<18&&star(d,38+26*Math.cos(i*2.4),52-k*2.2,k>5&&k<12?1:0)}confetti(d,f,38,12,28)}}),add("quiet","Looking after him","Keeps quiet",{len:96,pose:f=>({by:6,...breathe(
f),hy:3,eye:f%48<8?"shut":"calm",wing:0}),onHead:(d,X,f,P)=>{let k=Math.min(1,(P._.age+1)/6,(P._.left+1)/6),[u,v]=at(15,28);grow(d,k,u,v,d2=>{rect(d2,14,25,2,6,REDS[1]),rect(d2,14,
30,2,1,REDS[0]),part(d2,l=>{for(let k2 of[-1,1])poly(l,[[15,23.4],[15+k2*4.4,20],[15+k2*4.4,25.6]])},REDS,{tidy:!1}),rect(d2,14,22,2,2,REDS[2])})}});let mirrored=(d,x,on,fn)=>{if(!on)
return fn(d);let t=layer(),c=Math.round(x)+16;fn(t);for(let y=0;y<80;y++)for(let q=0;q<104;q++){let v=t[y*104+q],m=2*c-q;v&&m>=0&&m<104&&(d[y*104+m]=v)}},FLOCK=[[56,0],[67,1],[78,2]];
add("call","Using subagents","Calls the goslings",{len:64,once:1,keep:1,pose:f=>f<26?honking(f,2,22):{face:1-2*bump(f,28,34,56,63),hy:4*bump(f,28,34,56,63),eye:"happy"},bg:(d,f)=>FLOCK.
forEach(([x,k],i)=>{let t=ramp(f,26+(2-i)*3,40+i*4+6),u=lerp3(38,x,t);t>0&&mirrored(d,u,t<1,l=>gosling(l,u,55,f+i*3,{kind:k,walk:t<1}))}),fx:(d,f,P)=>{P.beak>.5&&lines(d,P,f)}}),add(
"crew","Using subagents","Marches with the goslings",{len:48,speed:1,keep:1,pose:f=>({...step(f,1,16,4),hx:f%8<4?-1:0,hy:-2,lean:4,tail:wave(f,3),eye:"calm"}),fx:(d,f)=>FLOCK.forEach(
([x,k],i)=>gosling(d,x+(i===2?2*bump(f,10,20,24,36):0),55,f+i*3,{kind:k,walk:1}))}),add("teach","Using subagents","Teaches them to honk",{len:64,keep:1,pose:f=>({face:-1,hx:5,hy:4,
beak:bump(f,4,7,12,15),wing:.5*bump(f,4,8,12,16),eye:f>40&&f<60?"happy":"calm"}),fx:(d,f,P)=>{FLOCK.forEach(([x,k],i)=>{let t=20+i*10,on=f>t&&f<t+8;gosling(d,x,55,0,{kind:k,open:on,
up:on?1:0}),on&&art(d,x-8,42,["#..",".#."],{"#":"#cfc8ff"})})}}),add("thanks","Using subagents","Tucks them in behind him",{len:64,once:1,keep:1,pose:f=>{let k=bump(f,2,10,50,62);return{
face:1-2*k,hx:5*k,hy:4*k,wing:f>10&&f<48?.5+.2*Math.sin(f):.5*k,eye:"happy"}},bg:(d,f)=>FLOCK.forEach(([x,k],i)=>{let t=ramp(f,14+i*5,34+i*6);t<1&&gosling(d,lerp3(x,38,t),55,f+i*3,
{kind:k,walk:t>0})})}),add("puddle","Being a goose","Stamps in a puddle",{len:48,bg:(d,f)=>{ell(d,38,56,18,2.2,"#3568b8"),ell(d,38,55.6,15,1.3,"#7cc7ff")},pose:f=>{let s=wave(f,4);
return{l1y:Math.min(0,6*s),l2y:Math.min(0,-6*s),lean:5*s,wing:.25+.15*Math.abs(s),eye:"happy",beak:f%24<8?.6:0}},fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f+i*6)%12;if(i%2===Math.floor(
(f+i*6)/12)%2&&k<9)for(let s of[-1,1])drop(d,(i%2?41:33)+s*(4+k*1.4),52-9*arc(k/9))}}}),add("window","Being a goose","Drags in a window",{len:96,once:1,keep:1,pose:f=>{let t=f<60,k=bump(
f,0,8,58,66),s=step(-f,1.1,12,3),l=bump(f,68,74,86,94);return{...f>8&&f<58?{...s,tail:wave(f,4)}:{},hx:-4*k,hy:8*k,lean:6*k,face:1-.9*l,eye:l>.4?"happy":"calm",wing:0}},fx:(d,f,P)=>{
let g=f<60?.12+.88*go(f,8,50):1-ramp(f,88,95);if(!(f<6)){if(f<60){let w=Math.max(3,Math.round(25*g)),h=Math.max(3,Math.round(22*g)),u=10-w,v=Math.round(34-1*g);if(part(d,m=>rect(m,
u,v,w,h),["#2e2b46","#3a3658","#3a3658"],{tidy:!1}),rect(d,u,v,w,Math.max(1,Math.round(5*g)),"#6366f1"),g>.5){[["#ff6b7d",2],["#ffd166",5],["#4fd18b",8]].forEach(([c,i])=>rect(d,u+
Math.round(i*g),v+Math.round(2*g),g>.8?2:1,g>.8?2:1,c));for(let[q,n]of[[9,14],[12,18],[15,10]])rect(d,u+Math.round(3*g),v+Math.round(q*g),Math.round(n*g),1,"#8f8bb8")}return}grow(d,
g,-3,55,l=>{part(l,m=>rect(m,-15,33,25,22),["#2e2b46","#3a3658","#3a3658"],{tidy:!1}),rect(l,-15,33,25,5,"#6366f1"),[["#ff6b7d",2],["#ffd166",5],["#4fd18b",8]].forEach(([c,i])=>rect(
l,-15+i,35,2,2,c));for(let[j,w]of[[9,14],[12,18],[15,10]])rect(l,-12,33+j,w,1,"#8f8bb8")})}}}),add("boots","Being a goose","Steals a shoe",{len:72,once:1,item:"shoe",at:[6,55],pose:f=>{
let k=bump(f,4,10,50,60),s=k>.95?Math.sin(f*1.7):0;return{hx:-5*k+3*s,hy:14*k,ha:-20*k+8*s,lean:-8*k,l1x:2*k,wing:.3*k,beak:k>.8?.4:0,eye:k>.5?"mad":"calm"}},fx:(d,f)=>{let k=f>10&&
f<50?Math.sin((f-1)*1.7):0;ITEMS.shoe(d,6+3*k,55-(Math.abs(k)>.7?1:0))}}),add("sneeze","Being a goose","Sneezes himself backwards",{len:48,once:1,pose:f=>{let k=bump(f,4,16,17,19),
s=bump(f,17,19,23,30);return{ha:26*k-30*s,hy:-3*k+8*s,hx:3*k-5*s,dx:12*bump(f,17,22,32,46),beak:k*.6+s,wing:.7*s,l1x:f>32?2*wave(f,6):0,l2x:f>32?-2*wave(f,6):0,eye:f>6&&f<25?"shut":
f<38&&f>24?"wide":"calm"}},fx:(d,f,P,o)=>{let k=f-18;if(k>=0&&k<9)for(let i=0;i<6;i++)raw(d,12-k*(1.5+hash(i)),34+(i-2.5)*(1+k*.4),i%2?WHITE:"#a9d1ff");for(let i=0;i<3;i++)plume(d,
f-20-i*2,48,32+i*3,1,o)}}),add("golden",EGG,"The golden egg",{len:96,once:1,keep:1,pose:f=>{let s=bump(f,2,10,36,44),w=f>14&&f<34?Math.sin(f*1.8):0,l=bump(f,48,54,86,94);return{by:6*
s,lean:3*w,hy:-2*s,tail:2*w,beak:f>26&&f<34?1:0,face:1-2*l,hx:7*l,hy2:0,eye:s>.5?f>24?"wide":"shut":l>.5?f>60?"happy":"open":"calm",ly:l>.5?1:0}},bg:(d,f)=>{if(f<34)return;let k=1-
ramp(f,88,95),x=lerp3(48,62,go(f,36,48));grow(d,k,x,55,l=>{ITEMS.egg(l,x,55,1)})},fx:(d,f)=>{f>46&&f<90&&twinkle(d,f,[[56,44,0],[68,46,16],[62,38,32]])}});let crate=(d,x,y)=>{part(
d,l=>poly(l,[[x-19,y-26],[x+19,y-26],[x+19,y],[x-19,y]]),["#9a6b3c","#c89458","#e3b77c"],{tidy:!1}),rect(d,x-19,y-15,38,1,"#9a6b3c"),rect(d,x-4,y-26,8,6,"#e8d9b0"),rect(d,x-13,y-19,
9,2,INK3)};add("crate",EGG,"Just a box",{len:112,once:1,keep:1,pose:f=>{let s=f>34&&f<76,a2=s?step(f,.9,12,2):{},h=go(f,13,18)*(1-go(f,93,99));return{...a2,by:5*h,hy:17*h,hx:8*h,ly:f<
13?-1:0,eye:f>4&&f<16?"wide":f>98?"calm":"open"}},fx:(d,f,P)=>{let y=f<22?lerp3(7,57,ramp(f,12,19)**2):f>90?lerp3(57,7,go(f,90,101)):57,z=ramp(f,1,7)*(1-ramp(f,104,111)),j=f>34&&f<
76?f%6<3?-3:-2:0;if(grow(d,z,37,y,l=>crate(l,37,y+j)),f>28&&f<90){let l=f>78&&f<88?1:0;rect(d,25+l*3,y+j-19,2,2,WHITE),rect(d,29+l*2,y+j-19,2,2,WHITE)}let e2=f-76;e2>=0&&e2<14&&grow(
d,ramp(e2,0,3)*(1-ramp(e2,11,14)),37,26,l=>part(l,m=>{rect(m,35,14,4,8),rect(m,35,24,4,3)},REDS,{tidy:!1}))}}),add("ballet",EGG,"Swan for a day",{len:96,once:1,keep:1,pose:f=>{let k=bump(
f,4,12,82,92),s=f>24&&f<72,t=s?Math.cos(TAU2*(f-24)/16):1;return{hy:-4*k,wing:.95*k,lean:16*k,l1y:0,l2y:-9*bump(f,14,22,74,82),l2x:5*k,l1x:-3*k,face:t,dy:-2*k,eye:"shut",ha:8*k}},fx:(d,f,P)=>{
let k=ramp(f,4,14)*(1-ramp(f,82,92));grow(d,k,40,44,l=>{let s=Math.sin(f/2)*(f>24&&f<72?1.5:0);part(l,m=>{blob(m,[[22,42+s],[31,39],[47,41],[60,46-s],[53,49],[40,47],[29,47]]);for(let i=0;i<
6;i++)ell(m,27+i*5,46.6+i*.5+i%2,2.6,2)},["#e39ab8","#ffc4d8","#ffe6ef"]);for(let i=0;i<6;i++)line2(l,32+i*3,41,26+i*5.4,47,"#f0a9c4")}),f>20&&f<80&&twinkle(d,f,[[8,20,0],[66,16,12],
[60,34,24],[6,40,36]],"#ffc4d8")}}),add("wingman",EGG,"Somebody's wingman",{len:128,once:1,keep:1,pose:f=>{let on=ramp(f,4,12)*(1-ramp(f,116,124)),fly=bump(f,26,40,96,110),r2=f>56&&
f<80?-TAU2*ease2(ramp(f,56,80)):0,p=FLY(f);return{...pose({...p,dy:p.dy-2-9*arc(ramp(f,56,80)),noshadow:0},fly),rot:r2+(fly>0&&fly<1?(f<60?14:-10)*DEG*arc(fly):0),wing:fly>.1?lerp3(
0,.52+.1*wave(f,4),clamp2(fly*2)):0,shades:Math.max(.001,on),l1x:f>14&&f<27?4*wave(f,6):9*fly,l2x:f>14&&f<27?-4*wave(f,6):13*fly,eye:"calm",beak:f>112&&f<116?.5:0}},fx:(d,f,P)=>{if(f>
38&&f<100)for(let i=0;i<12;i++){let k=i*3;f-38>i&&raw(d,60+k,42+P.dy+Math.round(Math.sin((f-i)/5)),i>7?"#8f8bab88":"#dcd8f0")}if(f>34&&f<104)for(let i=0;i<3;i++){let x=-30+(f*5+i*40)%
120,y=[-12,8,50][i];x>-14&&x<76&&line2(d,x,y,x+8,y,"#dcd8f088")}}}),A.wingman.pose=(p=>f=>{let q=p(f);return(f<4||f>124)&&(q.shades=0),q})(A.wingman.pose),add("sling",EGG,"Launched\
 at the pigs",{len:112,once:1,keep:1,pose:f=>{let p=go(f,10,34),b=bump(f,10,34,35,37),out=f>=37&&f<52,back2=f>=66;if(f<37)return{dx:14*b,dy:0,by:3*b,lean:10*b,eye:f<12?"calm":"mad",
hx:3*b,l1x:0};let w=ramp(f,37,56),t=1-ramp(f,66,82),q=f<60?w:t;return f<82?{dx:f<60?14*(1-ramp(f,37,40))-36*w:-36*t,dy:-48*(f<60?1-(1-w)**2:1-(1-t)**2)+0,zoom:Math.max(.02,1-q),rot:f<
60?-.25*ramp(f,37,39):TAU2*2*t,wing:f<60?.1:.8,beak:1,eye:f<60?"mad":"x",l1x:8*Math.min(1,q*6),l2x:9*Math.min(1,q*6),noshadow:f<60?1:0}:{wing:.5*(1-go(f,82,90)),by:5*bump(f,82,83,92,
100),hy:8*bump(f,82,83,92,100),eye:f<96?"x":"calm"}},bg:(d,f,P)=>{let g=ramp(f,0,8)*(1-ramp(f,58,66));grow(d,g,14,56,l=>{part(l,m=>{rect(m,13,40,3,16),line2(m,14,42,9,34,1,3),line2(
m,14,42,19,32,1,3)},WOOD2,{tidy:!1})}),f>8&&f<38&&line2(d,20,33,22+P.dx,44,"#5b2a1f",2)},fx:(d,f,P)=>{f>8&&f<38&&line2(d,10,35,22+P.dx,45,"#7d3a2a",2),f>55&&f<66&&star(d,1,-5,f>57&&
f<63?3:1),dust(d,f-82,38,14),f>82&&f<98&&stars3(d,f,24+P.hx,20+P.hy)}}),add("mirror",EGG,"What he sees in the mirror",{len:112,once:1,keep:1,pose:f=>{let k=bump(f,12,20,92,104);return{
hx:-2*k,hy:-2*k*(f>40?1.6:1),ha:12*bump(f,46,54,66,72),lean:5*bump(f,40,50,88,98),wing:.25*bump(f,70,76,86,94),eye:f>24&&f<40?"wide":f>46?"happy":"open"}},bg:(d,f,P,o)=>{let g=ramp(
f,0,9)*(1-ramp(f,102,111));grow(d,g,-3,56,l=>{part(l,m=>ell(m,-3,33,11.5,22),GOLD2),ell(l,-3,33,9,19.4,"#27406e"),ell(l,-3,33,8.4,18.8,"#3a5c96");let s=Math.round(wave(f,1)*.6),n=f>
74&&f<88?1:0,w=layer();part(w,m=>{curve(m,[[-3,47],[-12,40],[4,32],[-3,22-s]],7,4),ell(m,-3,21-s,3.4,3),blob(m,[[-10,50],[-6,43],[2,40],[9,41],[8,52],[-8,54]])},coat(o)),rect(w,0,21-
s,4,2,(COLOURS3[o?.colour]||COLOURS3.white)[3][1]),put2(w,0,20-s,COLOURS3[o?.colour]?.[4]||INK3),put2(w,-1,21-s,INK3),part(w,m=>art(m,-5,14-s,["#.#.#","#####"],{"#":1}),GOLD2,{tidy:!1});
for(let i=0;i<w.length;i++){let x=i%104-16,y=(i/104|0)-20;w[i]&&((x+3)/8.4)**2+((y-33)/18.8)**2<1&&(l[i]=w[i])}line2(l,-8,24,-5,19,"#a9c6f4")})},fx:(d,f)=>{f>48&&f<96&&twinkle(d,f,
[[10,14,0],[-12,12,20],[12,44,34]])}});let KNIFE=["#8a93a8","#d7deea","#ffffff"],knifeIn=(d,P,g)=>{if(g<=.1)return;let[x,y]=tip(P),c=P.face,X=u=>x-u*c,Y=Math.round(y);inFrame(0,0,P.
ha*DEG,x,Y,()=>{part(d,l=>poly(l,[[X(-5),Y-1],[X(6),Y-1],[X(6),Y+2],[X(-5),Y+2]].map(([u,v])=>[x+(u-x)*g,v])),WOOD2,{tidy:!1}),part(d,l=>poly(l,[[X(6),Y-1],[X(18),Y-1],[X(20),Y],[X(
16),Y+3],[X(12),Y+5],[X(6),Y+5]].map(([u,v])=>[x+(u-x)*g,Y+(v-Y)*Math.max(.5,g)])),KNIFE,{tidy:!1})})};add("knife",EGG,"Nobody knows where he got it",{len:112,once:1,item:null,keep:1,
pose:f=>{let b=bump(f,0,9,13,22),s=bump(f,28,36,90,98),e2=bump(f,96,101,105,112),t=b+e2,m=f>44&&f<88;return{face:1-2*(bump(f,0,6,14,21)+bump(f,96,100,106,112)),hx:10*t-3*s,hy:12*t+
4*s,ha:20*t,wing:.25*(bump(f,2,7,14,20)+bump(f,97,100,106,111)),...m?{l1y:Math.min(0,3*wave(f,4)),l2y:Math.min(0,-3*wave(f,4))}:{},lean:m?2*wave(f,4):0,eye:s>.4?"mad":"calm",beak:.28*
ramp(f,9,12)*(1-ramp(f,101,105))}},held:(d,f,P)=>knifeIn(d,P,ramp(f,9,14)*(1-ramp(f,100,105))),fx:(d,f,P)=>{let k=f-52;if(k>0&&k<16){let[x,y]=tip(P);star(d,x-lerp3(4,17,k/16)*P.face,
y,k>4&&k<11?2:1,WHITE)}}}),add("reeds",EGG,"It is laughing at you",{len:96,once:1,keep:1,noshadow:1,pose:f=>{let down=go(f,6,16)-go(f,80,92),up=bump(f,28,36,66,74),l=f>38&&f<64;return{
dy:Math.round(42*down-32*up),noshadow:down>.1?1:0,face:1-.92*bump(f,20,26,74,82),hy:-8*up+(l&&f%6<3?1:0),beak:l?f%6<3?1:.3:0,eye:l?"happy":"calm",wing:0}},post:(d,f)=>{let g=ramp(f,
0,6)*(1-ramp(f,88,95)),t=layer();g>0&&ground(t,l=>{if(g>.9)for(let x=9;x<70;x++)line2(l,x,57,x,47+x*7%4,["#256b41","#2c7a4b","#34894f"][x%3]);for(let i=0;i<24;i++){let x=8+i*2.6,h=(12+
8*hash(i))*g,s=Math.sin(f/7+i)*1.4;line2(l,x,56,x+s,56-h,["#2c7a4b","#46b06a","#69c57f"][i%3],2)}},56);for(let y=0;y<80;y++)for(let x=0;x<104;x++){let i=y*104+x;y>76&&f>6&&f<92&&d[i]&&
d[i].length===7&&(d[i]=null),t[i]&&(d[i]=t[i])}return d}});let flake=(d,x,y,n)=>art(d,x-2,y-2,n?["#.#.#",".###.","#####",".###.","#.#.#"]:["..#..",".#.#.","#.#.#",".#.#.","..#.."],
{"#":"#dff5ff"});add("flake","In winter","Catches a snowflake",{len:72,once:1,pose:f=>({ha:24*bump(f,6,16,46,54),hy:-2*bump(f,6,16,46,54),beak:bump(f,30,36,41,43),eye:f>44&&f<62?"h\
appy":f>6&&f<44?"open":"calm",ly:f<40?-1:0,lean:3*bump(f,6,16,46,54)}),fx:(d,f,P)=>{let[x,y]=tip(P),k=ramp(f,0,41);f<42&&flake(d,lerp3(8,x+1,k)+5*Math.sin(f/6)*(1-k),lerp3(-10,y-2,
k),f%12<6),f>46&&f<66&&heart(d,16,22-(f-46)*.5,"#a9d1ff")}});let SNOW=["#a9bfe0","#f7fbff","#ffffff"];add("snowgoose","In winter","Builds a snow goose",{len:112,once:1,keep:1,pose:f=>{
let n=[10,28,46].map(s=>bump(f,s,s+4,s+6,s+11)).reduce((a2,b)=>Math.max(a2,b)),l=bump(f,70,78,94,104);return{...pose({hx:-4,hy:8,lean:-8,ha:-12},n),wing:.7*l,eye:l>.4?"happy":"calm",
beak:l>.5&&f%10<5?.8:0}},bg:(d,f)=>{let g=1-ramp(f,100,111),a2=go(f,12,20),b=go(f,30,38),c=go(f,48,54);grow(d,g,-2,55,l=>{grow(l,a2,-2,55,m=>part(m,q=>blob(q,[[-13,47],[-4,44],[8,40],
[9,47],[4,54],[-1,55.9],[-9,55.9],[-13,52]]),SNOW)),grow(l,b,-8,48,m=>part(m,q=>{curve(q,[[-8,49],[-13,43],[-6,38],[-9,33]],7,5),ell(q,-9,32,3.6,3.4)},SNOW)),c>.1&&grow(l,c,-9,32,m=>{
part(m,q=>rect(q,-8,32,6,2),OBK,{tidy:!1}),rect(m,-9,30,2,2,INK3)})})}});let OBK=["#d2601f","#f78f35","#ffb766"];add("skate","In winter","Slides over the ice",{len:48,speed:2.6,bg:(d,f)=>{
for(let i=0;i<4;i++){let x=(f*2.6+i*31.2)%124.8-20,n=Math.min(6,(x+14)/2,(84-x)/2);n>1&&rect(d,x,57,n,1,"#bfe6ff")}},pose:f=>({lean:8*wave(f,1),l1x:3+2*wave(f,1),l2x:-3-2*wave(f,1),
wing:.5+.25*wave(f,3),hy:-1,hx:-3*wave(f,1),rot:5*DEG*wave(f,1,.25),eye:f%48<24?"wide":"happy"})}),add("off","Switched off","Goes to bed",{len:64,once:1,hold:1,pose:f=>{let a2=bump(
f,2,10,14,22),k=go(f,24,40);return{beak:a2,ha:24*a2+30*k,hy:13*k,hx:12*k,face:1-2*k,by:6*k,tuck:+(k>.7),eye:a2>.3||k>.4?"shut":"calm"}}}),A.faint.post=d=>{for(let y=77;y<80;y++)for(let x=0;x<
104;x++)d[y*104+x]?.length===7&&(d[y*104+x]=null);for(let i=7904;i<8008;i++)d[i]?.length===7&&(d[i]=INK3);return d};let EXTRA={gosling,feather},FLATOUT={by:6,hx:-7,hy:20,wing:0},sweat=(d,f,x,y)=>{
for(let i=0;i<3;i++){let k=(f+i*5)%15;k<10&&drop(d,x+[4,0,8][i]+k*[.7,0,1][i],y-[2,4,0][i]-5*arc(k/14))}},sprint=(f,v=3)=>({...step(f,v*.85,8,5),dy:f%4<2?-1:0});add("scared","With \
the others","Sees what is coming",{pose:f=>({dx:f%4<2?1:0,hx:4,hy:-3,lean:6,wing:.35+.1*wave(f,8),beak:f%24<12?1:.4,eye:"wide",lx:-1,tail:1.4*wave(f,8),l1x:1,l2x:1}),fx:(d,f,P)=>sweat(
d,f,30+P.hx,22+P.hy)}),add("flee","With the others","Runs for his life",{len:48,speed:3,pose:f=>{let back2=bump(f,20,24,36,40);return{...sprint(f),hx:-4+6*back2,hy:3,lean:-6,face:1-
2*back2,wing:.7+.35*wave(f,8),beak:f%12<7?1:.4,eye:"wide"}},fx:(d,f,P,o)=>{sweat(d,f,32+P.hx,22+P.hy),plume(d,f%24-2,58,34,1,o);for(let s of[0,4,8]){let k=(f+s)%12;k<8&&ell(d,52+k*
2.6,54-k*.5,2.2-k*.2,2.2-k*.2,DUSTY)}}}),add("ko","With the others","Gets bowled over",{len:72,once:1,hold:1,pose:f=>{let t=ramp(f,3,21),k=go(f,17,22),b=arc(ramp(f,21,28));return{...pose(
FLATOUT,k),rot:f<21?-2*TAU2*ease2(t):0,dy:-24*arc(t)-4*b,sq:f>20&&f<24?2:0,wing:f<21?.9*bump(f,3,7,16,21):.35*(1-go(f,21,34)),beak:f<24?1:.3,eye:f<4?"wide":"x"}},fx:(d,f,P,o)=>{dust(
d,f-21,36,20);for(let i=0;i<4;i++)plume(d,f-6-i*3,34+i*5,26+i%2*5,i%2?1:-1,o);f>26&&stars3(d,f,24+P.hx,17+P.hy,8*ramp(f,26,34))}}),add("getup","With the others","Gets back up",{len:48,
once:1,pose:f=>{let k=1-go(f,14,28),s=f>28&&f<38?Math.sin(f*2):0;return{...pose(FLATOUT,k),lean:4*s,wing:.3*Math.abs(s),tail:2*s,beak:k?.3*k:0,eye:f<8?"x":f<16?"shut":f>38?"mad":s?
"shut":"open"}},fx:(d,f,P,o)=>plume(d,f-30,44,32,1,o)}),add("leap","With the others","Jumps off the edge",{len:28,once:1,pose:f=>{let c=bump(f,0,7,8,11),t=ramp(f,9,26),e2=go(f,18,27);
return{by:4*c,hy:4*c-e2,lean:12*bump(f,9,13,16,25),dy:f>9?-18*arc(t*.62)+9*e2:0,rot:-14*DEG*e2,wing:f>8?lerp3(.3+.7*Math.abs(Math.sin(f*.8)),1.05,e2)*go(f,8,12):0,l1x:3*t,l1y:3*t,l2y:4*
t,beak:go(f,16,22),eye:f<9?"open":f<17?"calm":"wide",ly:f<9?1:0,noshadow:f>10?1:0}},fx:(d,f)=>dust(d,f-10,42,10)}),add("cheer","With the others","Parties with everybody",{len:48,pose:f=>{
let h=Math.abs(Math.sin(TAU2*f/24)),s=wave(f,2),b=wave(f,4);return{dy:-8*h,by:h<.15?2:0,wing:.35+.65*h,lean:4*s,hx:-3*b,hy:2*Math.abs(b),l1y:3*h,l2y:3*h,tail:2*b,beak:h>.5?1:0,eye:f%
24<12?"happy":"shut"}},fx:(d,f)=>{for(let[x,o]of[[4,0],[62,24]]){let k=(f+o)%48;k<36&&art(d,x+2*Math.sin(k/5),22-k/2,[".##",".#.",".#.","##.","##."],{"#":o?"#b496f5":"#ffd166"})}confetti(
d,f,60,4,6),confetti(d,f,14,0,28)}});let rays=(d,k,x,y,c="#ffe08a")=>{if(k>.05)for(let i=0;i<12;i++){let a2=i*TAU2/12,r2=27+(i%2?4:0),u=[Math.cos(a2),Math.sin(a2)*.85];line2(d,x+u[0]*
r2,y+u[1]*r2,x+u[0]*(r2+7*k),y+u[1]*(r2+7*k),c)}};add("hero","With the others","Stands with the heroes",{len:80,once:1,pose:f=>{let k=bump(f,6,16,64,76),c=bump(f,0,5,6,10),w=f>14&&
f<66?.05*Math.sin(f/2):0;return{by:3*c,lean:13*k,hy:-4*k+2*c,hx:1*k,wing:.62*k+w,l2x:-4*k,tail:k,ha:-2*k,eye:k>.5?"mad":"calm"}},bg:(d,f)=>rays(d,bump(f,14,20,58,66),37,34),fx:(d,f)=>twinkle(
d,f,[[6,12,0],[64,16,16]])}),add("takeoff","With the others","Takes off",{len:36,once:1,pose:f=>{let r2=bump(f,0,4,18,24),k=go(f,16,34),F=FLY(f+12),s=Math.sin(TAU2*f/6);return{...f<
20?step(f,2*r2,8,4*r2):{l1x:9*k,l2x:13*k,l1y:-5*k,l2y:-5*k},hx:lerp3(-4*r2,F.hx,k),hy:lerp3(4*r2,F.hy,k),lean:6*bump(f,14,20,24,34),by:2*bump(f,12,15,16,19),dy:Math.round(F.dy*k),wing:lerp3(
(.45+.5*s)*r2,F.wing,k),beak:f>14&&f<26?.8:0,eye:f<26?"mad":"calm",noshadow:k>.5?1:0}},fx:(d,f,P,o)=>{dust(d,f-17,42,14),plume(d,f-18,46,36,1,o)}}),add("touchdown","With the others",
"Comes in to land",{len:44,once:1,pose:f=>{let k=1-go(f,0,16),F=FLY(f),s=Math.sin(TAU2*f/5),b=bump(f,2,8,16,26),q=bump(f,15,18,20,28);return{dy:Math.round(F.dy*k),hx:F.hx*k+3*b,hy:F.
hy*k-2*b,lean:16*b,wing:lerp3(.7+.3*s,F.wing,k>.8?1:0)*(1-go(f,24,32)),l1x:9*k-6*b,l2x:13*k-7*b,l1y:-5*k,l2y:-5*k,by:3*q,tail:f>30&&f<40?2*Math.sin(f*1.6):0,eye:f<18?"open":f<30?"s\
hut":"calm",noshadow:k>.5?1:0}},fx:(d,f)=>{dust(d,f-15,30,12)}}),add("gum","Small moments","Blows a bubble",{len:96,once:1,keep:1,pose:f=>{let b=bump(f,26,58,59,60);return{...breathe(
f),beak:f<24?f%8<4?.3:0:f<60?.15:f>66&&f<90&&f%8<4?.3:0,hx:3*b,hy:-2*b,eye:f>40&&f<60?"open":f>=60&&f<70?"wide":"calm",ha:6*b}},fx:(d,f,P)=>{let[x,y]=tip(P);if(f>24&&f<60){let r2=lerp3(
1.4,9,go(f,26,58))+(f>50?.5*Math.sin(f*2):0);part(d,l=>ell(l,x-r2+1,y,r2,r2),["#e77fa4","#ff9db8","#ffd3e2"],{n:2}),r2>4&&rect(d,x-r2*1.4,y-r2*.5,2,2,WHITE)}if(f>=60&&f<68){let k=f-
59;for(let i=0;i<9;i++){let a2=i*TAU2/9;rect(d,x-7+Math.cos(a2)*(7+k*1.6),y+Math.sin(a2)*(7+k*1.6),2,2,"#ff9db8")}}if(f>=60&&f<84){let k=1-ramp(f,76,84);part(d,l=>blob(l,[[x-1,y-3*
k],[x+6,y-4*k],[x+8,y],[x+5,y+3.4*k],[x,y+3*k]]),["#e77fa4","#ff9db8","#ffd3e2"],{tidy:!1})}}});let horn=(d,x,y,t=1,k=1)=>{t=Math.abs(t)<.3?.3*(t<0?-1:1):t;let q=(u,v)=>[x+u*t*k,y+
v*k],p=l=>l.map(([u,v])=>q(u,v)),[rx,ry]=q(-13,-13);part(d,l=>poly(l,p([[-2,-10],[2,-10],[2,-2],[4,-2],[4,0],[-4,0],[-4,-2],[-2,-2]])),REDS,{tidy:!1}),part(d,l=>poly(l,p([[4,-15],[
4,-11],[-3,-10],[-8,-8],[-13,-4.6],[-13,-21.4],[-8,-18],[-3,-16]])),["#b9c0dc","#f4f6fc","#ffffff"],{n:3}),part(d,l=>poly(l,p([[7.4,-16],[7.4,-10],[4,-10.6],[4,-15.4]])),REDS,{tidy:!1}),
part(d,l=>ell(l,rx,ry,3,9*k),REDS),k>.7&&ell(d,rx-.4*Math.sign(t),ry,1.4,6.4*k,"#5a1826")};ITEMS.horn=(d,x,y)=>horn(d,x-6*TURN*GROWN*AWAY,y,TURN,GROWN);let blast=(d,x,y,f)=>{for(let i=0;i<
2;i++){let r2=5+(f+i*5)%10,a2=.5;for(let t=-a2;t<=a2;t+=.06)raw(d,x+6-(r2+6)*Math.cos(t),y+(r2+8)*1.25*Math.sin(t),r2<11?"#ffffff":"#cfc8ff")}};add("loud","Small moments","Finds a \
megaphone",{len:92,once:1,item:"horn",at:[9,55],pose:f=>{let on=bump(f,20,24,40,45)+bump(f,55,58,78,82),air=bump(f,9,17,20,24)+bump(f,45,52,55,58),low=Math.max(1-go(f,2,12),go(f,83,
91)),j=on>.5&&f%4<2?1:0;return{hx:-1*on+5*air+2*low+j,hy:13*on+6*air+17*low,ha:-5*air-12*low,lean:-7*on+4*air-8*low,face:1,beak:.9*clamp2(on*1.4-.4)+.25*air,wing:on*(.85+.12*Math.sin(
f*1.6)),far:.7*on,sq:air>.6?-1:0,eye:on>.3?"mad":air>.5?"shut":"calm"}},fx:(d,f)=>{let hit=f>23&&f<42||f>57&&f<80,j=hit&&f%4<2?-1:0;horn(d,9+j,55),hit&&blast(d,-5+j,42,f);for(let[a2,
b,t,c,x,y]of[[23,43,"HONK","#ffd166",-13,13],[57,81,"HONK!!","#ff8a7a",-14,9]])f>a2&&f<b&&shout3(d,x+(f%4<2?1:0),y,t,Math.min(ramp(f,a2,a2+4),1-ramp(f,b-4,b)),c)}});let phone=(d,x,y)=>{
part(d,l=>rect(l,x-3,y-10,7,11),["#23253a","#3a3e5c","#62688f"],{tidy:!1}),rect(d,x-2,y-8,5,7,"#9fd4ff"),rect(d,x+1,y-9,1,1,WHITE)};ITEMS.phone=phone,add("selfie","Small moments","\
Takes his own picture",{len:80,once:1,item:"phone",at:[4,55],pose:f=>{let n=f<26?0:f<50?1:2,on=bump(f,2,8,70,78);return{hy:[-2,3,-4][n]*on,hx:[0,-2,1][n]*on,ha:[0,12,-8][n]*on,wing:[
0,.6,0][n]*on,lean:[6,0,9][n]*on,eye:n===0?"open":n===1?"happy":"shut",beak:n===1&&f>30&&f<46?1:0,tail:n===2?1:0}},fx:(d,f)=>{phone(d,4,55);for(let s of[18,42,64]){let k=f-s;if(k>=
0&&k<5){part(d,l=>ell(l,6,45,3+k,3+k),[WHITE],{ink:null});for(let i=0;i<6;i++){let a2=i*TAU2/6+.3;line2(d,6+Math.cos(a2)*(5+k*2),45+Math.sin(a2)*(5+k*2),6+Math.cos(a2)*(8+k*2.4),45+
Math.sin(a2)*(8+k*2.4),"#fff2ad")}}}}}),ITEMS.lavafish=(d,x,y)=>{part(d,l=>{ell(l,x,y-2,4,2.2),poly(l,[[x+3,y-2],[x+7,y-5],[x+7,y+1]])},["#d8431a","#ff8a2a","#ffd45e"],{tidy:!1}),rect(
d,x,y-2,2,1,"#ffe9a0"),put2(d,x-2,y-2,INK3)},add("chase","With the others","Goes after someone",{len:48,speed:2.6,pose:f=>({...step(f,2.2,8,5),dy:f%4<2?-1:0,hx:-9+2*wave(f,4),hy:13+
wave(f,4),ha:-4,lean:-9,wing:.75+.2*wave(f,6),far:.8+.2*wave(f,6),beak:f%16<11?1:.3,eye:"mad"}),fx:(d,f,P)=>{f%24<14&&lines(d,P,f);for(let o of[0,4,8]){let k=(f+o)%12;k<8&&ell(d,52+
k*2.6,54-k*.5,2-k*.2,2-k*.2,DUSTY)}}});let caught=o=>o?.item&&ITEMS[o.item]?o.item:"fish",fishIn=(d,P,o,f)=>{let[x,y]=tip(P),w=f%6<3?1:0;inFrame(0,0,(w?-14:10)*DEG,x+2,y,()=>ITEMS[caught(
o)](d,x+1,y+4))};add("snatch","With the others","Takes your fish",{len:44,once:1,keep:1,pose:f=>{let b=bump(f,0,8,9,13),k=bump(f,9,14,18,30);return{hx:4*b-9*k,hy:5*b+5*k,lean:4*b-10*
k,ha:6*b,beak:f>8&&f<15?1:f<15?0:.25,wing:.5*k,eye:f<30?"mad":"happy",tail:f>30?2*Math.sin(f*1.4):0}},held:(d,f,P,o)=>{f>14&&fishIn(d,P,o,f)},fx:(d,f,P)=>{f>13&&f<20&&lines(d,P,f)}}),
add("gobble","With the others","Swallows it whole",{len:72,once:1,keep:1,pose:f=>{let up=bump(f,2,9,38,48),toss2=bump(f,8,11,12,16),gulp=bump(f,30,33,35,40);return{hx:3*up,hy:-3*up-
3*toss2+3*gulp,ha:52*up,lean:5*up,beak:f>9&&f<30?1:f<10?.25:0,wing:.3*toss2,eye:f<30?"open":f<40?"shut":f<64?"happy":"calm",tail:f>46&&f<62?2*Math.sin(f*1.3):0}},held:(d,f,P,o)=>{f<
11&&fishIn(d,P,o,f)},mid:(d,f,P,o)=>{let k=ramp(f,31,48);if(k>0&&k<1){let[x,y]=along2(neck(P),1-k);part(d,l=>ell(l,x,y,6.4,4.4),coat(o),{tidy:!1})}},fx:(d,f,P,o)=>{if(f>10&&f<30){let k=(f-
11)/18,[x,y]=tip(P);inFrame(0,0,(-90+20*Math.sin(f))*DEG*Math.min(1,k*2),x,lerp3(y+2,y+3,k)-20*arc(k),()=>ITEMS[caught(o)](d,x,lerp3(y+2,y+3,k)-20*arc(k)+2))}}});let eyeWhite=d=>{let seen=new Set,
eye2=new Set;return d.forEach((c,i)=>{if(c!==WHITE||seen.has(i))return;let patch=[i];seen.add(i);for(let p of patch)for(let n of[p-1,p+1,p-104,p+104])d[n]&&d[n]!==INK3&&!seen.has(n)&&
(seen.add(n),patch.push(n));if(patch.length<26)for(let p of patch)eye2.add(p)}),eye2},heated=(d,k,y0,o)=>{let eye2=eyeWhite(d),his=(COLOURS3[o?.colour]||COLOURS3.white).flat();return d.
map((c,i)=>{if(!c||k<=0||c===INK3||!his.includes(c)||eye2.has(i))return c;let y=Math.floor(i/104)-20,t=clamp2((y-y0)/5)*k;return t>.1?mix3(c,"#ff4a1f",.62*Math.round(t*3)/3):c})};add(
"burn","With the others","That was a lava fish",{len:144,once:1,keep:1,pose:f=>{let up=go(f,18,40)*(1-go(f,100,112)),j=f>26&&f<48?f%4<2?1:-1:0,fire=bump(f,50,54,92,98),c=Math.max(bump(
f,104,107,108,112),bump(f,118,121,122,126)),hot=f>48&&f<100;return{hx:3*fire+j-3*c,hy:-3*up*(1-fire)+5*fire+5*c,ha:10*bump(f,34,44,48,52)-5*fire,lean:-5*fire+5*bump(f,36,44,48,52)-
3*c,beak:fire>.1?fire:c>.2?.7:0,wing:fire*(.75+.3*wave(f,8)),far:fire*(.8+.2*wave(f,8)),l1y:hot&&f%8<4?-4:0,l2y:hot&&f%8>=4?-4:0,dy:hot&&f%4<2?-1:0,eye:f<14?"happy":f<20?"open":f<100?
"wide":f<128?"sad":f<134?"shut":"calm"}},post:(d,f,P,o)=>heated(d,1-go(f,92,120),lerp3(52,12,go(f,18,46)),o),fx:(d,f,P)=>{let[x,y]=tip(P);f>30&&f<50&&smoke(d,f,25+P.hx,18+P.hy),f>20&&
f<54&&sweat(d,f,30+P.hx,22+P.hy);let n=bump(f,51,57,90,97);if(n>.1){let L=27*n,w=s=>Math.sin(TAU2*(f*s/24));for(let[z,c]of[[1,["#dc3a1a","#ff7a1f","#ffb545"]],[.55,null]]){let p=[[
x+1,y-.6],[x-L*z*.4,y-4.6*z+w(3)],[x-L*z*.8,y-6*z+w(2)],[x-L*z-2*w(4),y+w(3)],[x-L*z*.8,y+6*z-w(3)],[x-L*z*.4,y+4.4*z],[x+1,y+1.4]];c?part(d,l=>blob(l,p),c,{ink:null,n:2}):blob(d,p,
"#ffe18b")}for(let i=0;i<4;i++){let k=(f+i*5)%20/20;rect(d,x-L*(.6+k*.5),y-4-k*12+i*2,1,1,i%2?"#ffd45e":"#ff7a1f")}}for(let s of[106,120]){let k=(f-s)/14;if(k>0&&k<1){let z=3.4-k*1.6;
ell(d,x-3-k*7,y-k*9,z,z,"#5d5967"),ell(d,x-1-k*4,y+1-k*5,z*.6,z*.6,"#7d788f")}}}}),add("slip","With the others","Slips on the ice",{len:100,once:1,pose:f=>{let a2=bump(f,0,3,22,26),
k=go(f,24,36),u=go(f,72,86),q=k*(1-u),s=f>88&&f<96?Math.sin(f*2):0;return{l1x:a2*7*Math.sin(f*1.5)-8*q,l2x:-a2*7*Math.sin(f*1.5)-5*q,l1y:a2*Math.min(0,3*Math.cos(f*1.5)),l2y:-a2*Math.
max(0,3*Math.cos(f*1.5)),lean:a2*7*Math.sin(f/3)+3*s,rot:62*DEG*q,dy:-15*arc(ramp(f,24,38))+q-3*arc(ramp(f,38,44)),hx:a2*3*Math.sin(f/2.4)+2*q,hy:4*a2+q,wing:a2*(.7+.3*wave(f,8))+.45*
q,far:a2,beak:f<40?.9:0,eye:f<38?"wide":f<66?"x":f<74?"shut":f>86?"mad":"calm",tail:2*s}},fx:(d,f,P,o)=>{if(dust(d,f-37,44,12),f>42&&f<70&&stars3(d,f,48,14,8*Math.min(ramp(f,42,48),
1-ramp(f,64,70))),plume(d,f-38,58,44,1,o),f<24)for(let i=0;i<3;i++){let k=(f+i*4)%12/12;rect(d,44+k*12,55-5*arc(k),1,1,WHITE)}}}),Object.assign(LETTERS,{S:[".##","#..",".#.","..#",
"##."],T:["###",".#.",".#.",".#.",".#."],P:["##.","#.#","##.","#..","#.."],M:["#...#","##.##","#.#.#","#...#","#...#"],R:["##.","#.#","##.","#.#","#.#"]});let stands=(d,f,len,x,fn,y=56)=>grow(
d,go(f,0,9)*(1-go(f,len-10,len-1)),x,y,fn),TIMBER=["#5b3a29","#8a5a3b","#b98154"],STONE=["#5a5b67","#8a8c9c","#c3c6d4"],BLACK=["#15151f","#2b2c3b","#5a5c74"],wide=X=>{let c=X(24),g=(X(
34)-X(14))/20,s=(g<0?-1:1)*Math.max(.62,Math.abs(g));return x=>c+(x-24)*s},helmet=(d,X0,k)=>{if(k<=0)return;let X=wide(X0);(fn=>fn())(()=>grow(d,k,...at(24,24),l=>{part(l,m=>poly(m,
[[18,26],[18,21],[20,18.6],[23,17.4],[26,17.6],[29,19.6],[30,23],[31,27],[34,32],[26,32],[25,27.6],[18,27.6]].map(([x,y])=>[X(x),y])),BLACK,{n:2});for(let y of[0,1])rect(l,Math.min(
X(17),X(25)),23-y,9,1,y?"#5a5c74":BLACK[0]);part(l,m=>rect(m,Math.min(X(20),X(23)),24,4,2),["#ff5a5a"],{tidy:!1})}))},box=(l,x,y,w,h)=>poly(l,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]),saber=(d,x,y,a2,n,c)=>inFrame(
0,0,a2,x,y,()=>{n>=2&&(part(d,l=>box(l,x-1,y-8-n,3,n+2),[c[0],c[0],c[0]],{tidy:!1}),line2(d,x+.5,y-7,x+.5,y-7-n,c[1])),part(d,l=>box(l,x-1,y-7,3,14),["#6f7287","#a9adbf","#e3e6f0"],
{tidy:!1}),part(d,l=>box(l,x-1.5,y-8,4,2),BLACK,{tidy:!1})});add("father",EGG,"Somebody's father",{len:158,once:1,keep:1,pose:f=>{let k=bump(f,22,32,124,134),h=bump(f,60,65,78,84),
low=bump(f,0,8,14,24)+bump(f,136,144,147,157);return{hx:6*low-5*k-2*h,hy:10*low-4*k+4*h,ha:12*low,face:1-2*low,wing:.3*low+.5*h,lean:4*k-6*h,beak:.3*h,nohat:f>9&&f<146?1:0,eye:k>.5?
"calm":"open",sq:k>.9&&f%24<8?-1:0}},onHead:(d,X,f)=>helmet(d,X,bump(f,5,12,143,150)),held:(d,f,P)=>{let out=go(f,8,14)*(1-go(f,142,147));if(out<.1)return;let[x,y0]=tip(P),y=y0+4*(1-
Math.abs(P.face)),side=-88*(1-go(f,19,27)*(1-go(f,134,141)));grow(d,out,x,y-2.4,l=>saber(l,x,y-2.4,(side+6*wave(f,1)*bump(f,34,44,114,122))*DEG,20*bump(f,34,44,114,122),["#ff3b4a",
"#ffd6d6"]))},fx:(d,f,P)=>{let x=lerp3(-4,0,0),g=go(f,4,14)*(1-go(f,130,142)),no=f>88&&f<116;grow(d,g,x,55,l=>{gosling(l,x+2,55,f,{kind:0,open:no,up:no?2:0,back:1})}),shout3(d,36,4,
"HONK",Math.min(ramp(f,60,64),1-ramp(f,80,85)),"#ff8a7a"),shout3(d,-14,30,"NOOO!",Math.min(ramp(f,88,92),1-ramp(f,112,116)))}});let KID=[["...r....","..rrr...",".rrrrr..","..sss...",
"..sks...","..bbb...",".sbbbs..","..ppp...","..p.p...","..o.o..."],{r:"#d62f3f",s:"#f2c49a",k:INK3,b:"#5b9bec",p:"#5a3a2a",o:"#3a2a22"}];add("nils",EGG,"A boy on his back",{len:176,
once:1,keep:1,pose:f=>{let a2=bump(f,34,52,134,152),g=FLY(8),look=bump(f,4,12,22,30)+bump(f,154,160,168,175),s=Math.sin(TAU2*f/24);return{dy:Math.round((g.dy-2+s)*a2),hx:g.hx*a2+5*
look,hy:g.hy*a2+3*look,face:1-2*Math.min(1,look),wing:a2*(.5+.34*s),l1x:g.l1x*a2,l2x:g.l2x*a2,l1y:g.l1y*a2,l2y:g.l2y*a2,by:3*bump(f,18,24,30,36),noshadow:a2>.4?1:0,eye:a2>.8?"happy":
look>.4?"open":"calm"}},bg:(d,f)=>{let k=bump(f,46,60,126,140);if(k>.1)for(let[o,y,z]of[[0,-8,1],[46,14,.8],[84,2,.7]]){let x=-12+(f*1.6+o)%100,e2=Math.min(1,(x+12)/14,(88-x)/14)*k*
z;grow(d,e2,x,y+4,l=>part(l,m=>{ell(m,x,y,7,3),ell(m,x+2,y-2,4,3)},["#c3cfe8","#eef3ff","#ffffff"],{ink:null}))}},fx:(d,f,P)=>{let up=ramp(f,22,32),off=ramp(f,150,160),rx=42,ry=38+
P.by+P.dy,x=rx,y=ry;f<22?(x=lerp3(74,62,go(f,6,20)),y=55):up<1?(x=lerp3(62,rx,up),y=lerp3(55,ry,up)-12*arc(up)):off>0&&(x=lerp3(rx,66,off),y=lerp3(ry,55,off)-10*arc(off));let g=go(
f,0,8)*(1-go(f,166,175)),b=f<20&&f>6&&f%6<3?1:0;grow(d,g,x,y,l=>still(()=>inked(l,x-3,y-9-b,KID[0],KID[1],(f<34||f>160,!1))))}});let quiff=(d,X0,k)=>{if(k<=0)return;let X=wide(X0),
[u,v]=at(X(24),21);grow(d,k,u,v,l=>{part(l,m=>blob(m,[[15,20.6],[12.8,17.4],[14.4,14],[20,12.6],[26,13.6],[30,17],[31,22],[30.6,28],[28,28],[27,23],[21,21.8]].map(([x,y])=>[X(x),y])),
["#9a4a1e","#d8742c","#ffa85c"],{n:2}),line2(l,X(16),18,X(20),16,"#ffa85c"),line2(l,X(20),16,X(26),17,"#ffa85c")})};add("roll",EGG,"He will never give you up",{len:128,once:1,keep:1,
pose:f=>{let k=bump(f,14,22,108,118),s=Math.sin(TAU2*f/16)*k,t=Math.sin(TAU2*f/32)*k,w=bump(f,0,6,10,18)+bump(f,112,118,122,127);return{hx:5*w-2*s,hy:9*w+(s>.3?1:0),face:1-2*Math.min(
1,w),lean:7*s,l1x:3*t,l2x:-3*t,l1y:Math.min(0,4*s),l2y:Math.min(0,-4*s),wing:k*(.3+.28*Math.max(0,t)),beak:k>.6&&f%12<7?.8:0,nohat:f>13&&f<119?1:0,eye:k>.5&&f%48<30?"happy":"calm"}},
onHead:(d,X,f)=>quiff(d,X,bump(f,8,16,114,124)),fx:(d,f)=>{if(stands(d,f,128,4,l=>{part(l,m=>rect(m,4,33,1.4,23),STONE,{tidy:!1}),part(l,m=>ell(m,4.5,56,5,1),BLACK,{tidy:!1}),part(
l,m=>ell(m,4.6,31,2.4,3),BLACK,{tidy:!1})}),f>24&&f<106)for(let[o,x,c]of[[0,-8,"#ffd166"],[16,60,"#b496f5"],[32,12,"#ff9db0"]]){let k=(f+o)%48;k<34&&art(d,x+2*Math.sin(k/5),20-k*.6,
[".##",".#.",".#.","##.","##."],{"#":c})}}});let DOOR=[3,0,58,57],hole=(x,y,k)=>{let a2=Math.atan2(y-27,x-24);return Math.hypot((x-24)/1.15,y-27)<(9.6+2.2*Math.sin(a2*7))*k};add("d\
oor",EGG,"He is coming in",{len:128,once:1,keep:1,pose:f=>{let b=[26,40,52].map(s=>bump(f,s-5,s,s+1,s+6)).reduce((a2,c)=>Math.max(a2,c)),k=bump(f,60,66,100,108);return{hx:-5*b*(1-k),
hy:3*k,lean:-5*b,face:1-.95*k,beak:k>.6?f>72&&f<94?1:.4:0,dx:k>.5&&f>72&&f<94&&f%4<2?1:0,eye:k>.4?"wide":"mad",nohat:(k>.2,0)}},post:(d,f,P)=>{let g=go(f,2,14)*(1-go(f,112,126));if(g<
.1)return d;let t=layer(),[x,y,w,h]=DOOR,k=f<26?0:f<40?.16:f<52?.4:lerp3(.4,1,go(f,58,64)),j=[26,40,52].some(s=>f>=s&&f<s+3)?-1:0;if(still(()=>{part(t,l=>rect(l,x+j,y,w,h),TIMBER,{
tidy:!1,n:2});for(let i=1;i<6;i++)rect(t,x+j+i*11,y+1,1,h-2,TIMBER[0]);for(let v of[6,46])part(t,l=>rect(l,x+j+1,y+v,w-2,4),["#6e4530","#9b6845","#c08a5c"],{tidy:!1});part(t,l=>ell(
l,x+j+53,32,2,2),GOLD2,{tidy:!1})}),k>0)for(let q=0;q<80;q++)for(let p=0;p<104;p++){let u=p-16,v=q-20;t[q*104+p]&&hole(u,v,k)?t[q*104+p]=null:t[q*104+p]&&hole(u,v,k+.16)&&(t[q*104+
p]=hole(u,v,k+.06)?INK3:"#e3b98a")}let o=d.slice(),cut=layer(),rise=Math.round((1-g)*h);for(let i=0;i<t.length;i++)t[i]&&i+rise*104<t.length&&(i/104|0)+rise<=77&&(cut[i+rise*104]=t[i]);
for(let i=0;i<d.length;i++)cut[i]&&(o[i]=cut[i]);for(let s of[26,40,52,61]){let n=f-s;if(n>=0&&n<12)for(let i=0;i<7;i++){let a2=i*TAU2/7+s;rect(o,22+Math.cos(a2)*(5+n*2),26+Math.sin(
a2)*(4+n*1.4)+n*n*.12,2,1,i%2?"#e3b98a":TIMBER[1])}}return shout3(o,15,41,"HONK!",Math.min(ramp(f,70,74),1-ramp(f,92,97))),o}});let bandOf=(d,X,k,f)=>{if(k<=0)return;let[u,v]=at(X(
28),22);grow(d,k,u,v,l=>{let w=Math.sin(f/3)*1.4;part(l,m=>{line2(m,X(28.6),23,X(34),25+w,1,2),line2(m,X(28.6),23,X(33),28+w,1,2)},REDS,{tidy:!1}),part(l,m=>poly(m,[[X(19),21.4],[X(
29),21.4],[X(29.4),24],[X(19),24]]),REDS,{tidy:!1})})};add("crane",EGG,"One leg, one kick",{len:128,once:1,keep:1,pose:f=>{let k=bump(f,20,34,104,116),j=f>70&&f<88?arc((f-70)/18):0,
kick=bump(f,72,76,82,88),c=bump(f,62,68,70,73),w=bump(f,0,6,10,18)+bump(f,116,120,122,127),t=k>.95&&f<64?wave(f,1):0;return{hx:6*w-1*k,hy:11*w-4*k+5*c,face:1-2*Math.min(1,w),wing:k*
(.92-.5*c)+.04*t,far:k*(.92-.5*c),lean:8*k-5*c+8*kick+2*t,l2y:-10*k*(1-kick)-12*kick,l2x:-2*k-13*kick,l1y:3*j,dy:-15*j,by:4*c,beak:kick,nohat:0,eye:k>.5?f>34&&f<60?"shut":"mad":"ca\
lm"}},onHead:(d,X,f)=>bandOf(d,X,bump(f,8,16,116,125),f),bg:(d,f)=>stands(d,f,128,-4,l=>{for(let x of[-12,5])part(l,m=>rect(m,x,34,3,22),TIMBER,{tidy:!1});f<77&&part(l,m=>rect(m,-13,
30,22,4),["#c08f3a","#e8c07a","#ffe3ae"],{tidy:!1})}),fx:(d,f)=>{let n=f-77;if(n>=0){n<6&&star(d,1,30,4-(n>>1));for(let s of[-1,1]){let a2=s*Math.sin(Math.PI*Math.min(1,n/16)),y=Math.
min(54,31-n*1.2+n*n*.16),g=1-ramp(f,117,127);grow(d,g,-2+s*(6+Math.min(n,9)*.6),y,l=>inFrame(0,0,a2,-2+s*7,y,()=>part(l,m=>rect(m,-2+s*7-5,y-2,10,4),["#c08f3a","#e8c07a","#ffe3ae"],
{tidy:!1})))}}dust(d,f-88,38,12)}});let band=(d,x,y,f)=>{inked(d,x-3,y-6,["..ggh..",".g...g.","g.....h","g.....g","d.....g",".d...g.","..ddd.."],{g:GOLD2[1],h:GOLD2[2],d:GOLD2[0]}),
f%24<12&&star(d,x+3,y-6,f%24>2&&f%24<9?2:1)},vanish=(d,k)=>k<=0?d:d.map((c,i)=>c&&hash(i*1.37)<k*1.05?null:c);add("ring",EGG,"His own, his precious",{len:160,once:1,keep:1,pose:f=>{
let a2=bump(f,10,20,24,32),h=bump(f,32,40,62,68),z=bump(f,118,124,128,136);return{hx:-6*a2-1*h-6*z,hy:15*a2+8*h+14*z,ha:-18*a2-6*h-16*z,lean:-9*a2-4*h-8*z,by:2*h,beak:f>14&&f<21?.6:
f>33&&f<60&&f%10<5?.4:0,tail:h>.6?2*Math.sin(f):0,l1x:f>80&&f<108?3*wave(f,6):0,l2x:f>80&&f<108?-3*wave(f,6):0,noshadow:f>74&&f<114?1:0,eye:h>.4?"wide":f>134&&f<150?"sad":f>4&&f<30?
"open":"calm"}},held:(d,f,P)=>{if(f>21&&f<122){let[x,y]=tip(P);band(d,x+1,y+6,f)}},post:(d,f)=>vanish(d,bump(f,64,78,108,120)),fx:(d,f)=>{if(grow(d,go(f,0,8)*(1-go(f,148,159)),7,55,
l=>{f<22&&band(l,7,55,f)}),f>120){let y=55-6*arc(ramp(f,122,130));grow(d,1-go(f,146,158),7,y,l=>band(l,7,y,f))}shout3(d,-8,8,"MINE",Math.min(ramp(f,38,42),1-ramp(f,58,63)))}}),A.ring.
after=1,A.ring.over=(d,f)=>{if(f>80&&f<108){shout3(d,2,14,"HONK?",Math.min(ramp(f,80,84),1-ramp(f,103,108)));for(let i of[0,1,2]){let k=f-82-i*8;k>0&&k<8&&dust(d,k,36+i*2,3)}}},A.ring.
post=(p=>(d,f,P,o)=>{let r2=p(d,f,P,o);return A.ring.over(r2,f),r2})(A.ring.post);let PIPE=["#2c7a4b","#5cc06f","#b6f0a8"],tube=(d,x,y,down,k)=>{if(!(k<.05))if(down){let h=30*k;part(
d,l=>rect(l,x-6,-21,12,Math.max(1,y+21-5-30+h)),PIPE,{tidy:!1,n:3}),part(d,l=>rect(l,x-7,y-5-30+h,14,5),PIPE,{tidy:!1,n:3})}else{let t=lerp3(57,y,k);part(d,l=>rect(l,x-6,t+4,12,Math.
max(0,57-t-4)),PIPE,{tidy:!1,n:3}),t<53&&part(d,l=>rect(l,x-7,t,14,5),PIPE,{tidy:!1,n:3})}},SCORE=[[".####.","######","##..##","##..##","##..##","##..##","######",".####."],["..##.\
.",".###..","####..","..##..","..##..","..##..","######","######"],["#####.","######","....##",".#####","#####.","##....","######","######"]];add("flappy",EGG,"Between the pipes",{
len:144,once:1,keep:1,pose:f=>{let a2=bump(f,4,18,108,112),n=(f-18)%18,up=f>18&&f<108?n/18:0,hop2=5*arc(up),hit=f>108,fall=ramp(f,110,118),down=hit?1-go(f,126,140):0,g=FLY(0);return{
dy:Math.round(hit?lerp3(-13,0,fall*fall):(-11-hop2)*a2),rot:hit?-10*DEG*(1-fall):(up<.22?lerp3(-8,8,ease2(up/.22)):lerp3(8,-8,(up-.22)/.78))*DEG*a2*(f<108?1:0),wing:hit?.5*down:a2*
(n<8&&f>18?1-n/8:.2)+.1*a2,hx:hit?-7*down:g.hx*a2,hy:hit?20*down:g.hy*a2,by:hit?6*down*fall:0,l1x:(hit?0:g.l1x)*a2,l2x:(hit?0:g.l2x)*a2,l1y:g.l1y*a2,l2y:g.l2y*a2,beak:hit?.6*down:n<
6&&a2>.8?.5:0,noshadow:a2>.5&&!hit?1:0,eye:hit?f<130?"x":"calm":f>98?"wide":"open"}},bg:(d,f)=>{for(let[s,y]of[[22,45],[52,41],[82,25]]){let x=-10+(Math.min(f,108)-s)*(s===82?.62:2.1),
k=Math.min(clamp2((f-s)/9),clamp2((84-x)/14))*(1-go(f,118,132));f>s&&x<86&&(tube(d,x,y,0,k),tube(d,x,y-45,1,k))}},fx:(d,f,P)=>{let n=f<48?0:f<78?1:2;f>18&&f<116&&grow(d,Math.min(ramp(
f,18,24),1-ramp(f,110,116)),72,-10,l=>part(l,m=>{art(m,68,-17,SCORE[n],{"#":1})},[WHITE],{tidy:!1})),f>107&&f<113&&star(d,8,26,4),dust(d,f-118,38,16),f>118&&f<132&&stars3(d,f,24+P.
hx,17+P.hy)}});let brolly=(d,x,y,k,c=REDS)=>{line2(d,x,y,x,y-25,"#5b3a29",1),part(d,l=>{rect(l,x,y,1,3),rect(l,x+1,y+2,2,1)},TIMBER,{tidy:!1});let w=lerp3(2,17,k),h=lerp3(16,8,k),t=y-
26-(1-k)*0;part(d,l=>{let p=[[x-w,t+h],[x-w*.75,t+h*.35],[x,t],[x+w*.75,t+h*.35],[x+w,t+h]];if(k>.5)for(let i=1;i<4;i++)p.push([x+w-i*w/2+w/4,t+h-1.6],[x+w-i*w/2,t+h]);blob(l,p)},c,
{n:2}),rect(d,x,t-3,1,3,INK3)},drizzle=(d,f,k,gap)=>{if(!(k<=0))for(let i=0;i<26*k;i++){let p=(f*3.2+i*37)%76,x=-14+i*23.7%100,y=-20+p;gap&&gap(x,y)||(raw(d,x,y,"#a9d1ff"),raw(d,x,
y+1,"#a9d1ff"),raw(d,x,y+2,"#7cc7ff"))}};add("singin",EGG,"Singing in the puddles",{len:160,once:1,keep:1,pose:f=>{let w=bump(f,2,8,12,20)+bump(f,146,150,153,159),k=bump(f,26,34,134,
142),s=Math.sin(TAU2*f/16)*k,sp=bump(f,78,86,118,126);return{hx:6*w-1*k,hy:11*w-2*k,face:1-2*Math.min(1,w),lean:5*k+5*s,l1y:Math.min(0,6*s),l2y:Math.min(0,-6*s),wing:.3*w+sp*(.5+.3*
Math.abs(s)),far:sp*.6,dy:-Math.round(3*Math.abs(s)*sp),beak:k>.5&&f%16<9?.4:0,eye:k>.4?"happy":"calm"}},bg:(d,f,P)=>{{let[x,y]=tip(P);drizzle(d,f,Math.min(ramp(f,12,26),1-ramp(f,132,
146)),(u,v)=>Math.abs(u-x)<19&&v>y-26)}stands(d,f,160,68,l=>{part(l,m=>{rect(m,67,2,3,54),rect(m,64,53,9,3)},BLACK,{tidy:!1}),part(l,m=>poly(m,[[64,2],[73,2],[72,-7],[65,-7]]),["#e\
0a83a","#ffe08a","#fff6cf"],{tidy:!1}),part(l,m=>rect(m,64,-10,9,2),BLACK,{tidy:!1})});let k=bump(f,20,36,136,150);k>.1&&(ell(d,36,56,20*k,2.2,"#3568b8"),ell(d,36,55.6,17*k,1.3,"#7\
cc7ff"))},held:(d,f,P)=>{let k=bump(f,14,20,142,148);if(k>.1){let[x,y]=tip(P);inFrame(0,0,-P.ha*DEG,x,y,()=>grow(d,k,...at(x,y),l=>brolly(l,x+1,y+1,bump(f,20,28,132,140))))}},fx:(d,f)=>{
if(f>36&&f<134)for(let i=0;i<4;i++){let q=(f+i*4)%16;if(q<9)for(let s of[-1,1])drop(d,(i%2?41:32)+s*(4+q*1.5),53-10*arc(q/9))}}});let motor=(d,x,y,f,c=BLUE,stop)=>{part(d,l=>blob(l,
[[x-13,y-4],[x-13,y-9],[x-7,y-10],[x-4,y-16],[x+5,y-16],[x+8,y-10],[x+13,y-8],[x+13,y-3],[x,y-3]]),c,{n:2}),part(d,l=>poly(l,[[x-3,y-10],[x-2,y-14],[x+4,y-14],[x+6,y-10]]),["#8fd6f\
f","#cfeaff",WHITE],{tidy:!1});for(let i of[-7,7])part(d,l=>ell(l,x+i,y-2.6,3,3),BLACK,{tidy:!1}),put2(d,x+i+(stop?0:Math.cos(f)),y-2.6+(stop?0:Math.sin(f)),WHITE);rect(d,x+11,y-8,
2,2,"#ffe08a")};add("road",EGG,"Make way",{len:176,once:1,keep:1,pose:f=>{let w=bump(f,0,6,10,18)+bump(f,160,165,168,175),k=bump(f,16,24,150,160),h=bump(f,64,67,76,82),l=bump(f,90,
98,126,134);return{hx:6*w-2*h,hy:11*w-3*k+3*h,face:1-2*Math.min(1,w)-1.9*l*(w>.1?0:1),lean:6*k-4*h,wing:.5*w*.5+.45*h,eye:h>.3?"mad":l>.5?"happy":"calm",beak:0}},bg:(d,f)=>{for(let i=0;i<
4;i++){let t=ramp(f,84+i*9,142+i*9),x=lerp3(84,6,t);if(t>0&&t<1){let e2=Math.min(1,(84-x)/8,(x-4)/12);grow(d,e2,x,55,l=>gosling(l,x,55,f+i*3,{kind:i,walk:1}))}}},held:(d,f,P)=>{let k=bump(
f,10,16,158,164);if(k<=.1)return;let[x,y]=tip(P);grow(d,k,x,y,l=>{rect(l,x-1,y-14,2,18,"#c3c6d4"),part(l,m=>blob(m,[[x-6,y-23],[x-2.6,y-26],[x+2.6,y-26],[x+6,y-23],[x+6,y-18],[x+2.6,
y-14.6],[x-2.6,y-14.6],[x-6,y-18]]),REDS,{tidy:!1}),rect(l,x-4,y-21,9,2,WHITE)})},fx:(d,f)=>{let a2=go(f,30,54),g=go(f,28,38)*(1-go(f,150,162)),x=lerp3(-10,-1,a2);if(grow(d,g,x,56,
l=>motor(l,x,56-(f>54&&f<60?1:0),f,BLUE,f>54)),f>56&&f<66)for(let j of[0,3,6])rect(d,-14-j/3,40+j,2,1,WHITE);shout3(d,-14,20,"BEEP",Math.min(ramp(f,58,61),1-ramp(f,68,72)),"#8fd6ff"),
shout3(d,34,8,"NO!",Math.min(ramp(f,66,69),1-ramp(f,82,87)))}});let PLANE=[["...yyyyyyy......","....d...d.......","k...d...d.....yy","kdyyyyyyyyyyyyyy","kyyyyyyyyyyyyyyd","k..ddddd\
dddddd..","..yyyyyyyyy.....","....d...........","...kk..........."],{d:"#b8791e",y:"#ffd04f",k:INK3}],tower=(d,y)=>{part(d,l=>poly(l,[[24,y],[51,y],[51,y+7],[55,y+7],[55,80],[20,80],
[20,y+7],[24,y+7]]),["#4a4e6c","#6d7296","#a3a9cc"],{n:2,tidy:!1});for(let j=0;j<8;j++)for(let i=0;i<6;i++)y+10+j*5<57&&rect(d,24+i*5,y+10+j*5,2,3,hash(i*7+j*3)>.4?"#ffe08a":"#3a3e\
5c")};add("kong",EGG,"King of the skyline",{len:168,once:1,keep:1,pose:f=>{let r2=Math.round(17*bump(f,6,26,144,162)),b=bump(f,34,38,60,66),s=f>36&&f<62?Math.sin(f*1.3):0,g=bump(f,
82,88,92,100),n=bump(f,112,116,130,136);return{dy:-r2,noshadow:r2>2?1:0,wing:b*(.6+.3*s)+.9*n,far:b*(.6-.3*s)+.85*n,lean:9*b-9*g+6*n,hy:-3*b+2*g,hx:-8*g,ha:10*b+12*n,beak:f>84&&f<90||
f>114&&f<132?1:f>38&&f<60&&f%8<5?.9:0,eye:b+g+n>.2?"mad":"open"}},fx:(d,f,P)=>{let t=lerp3(58,39,bump(f,4,26,144,164));t<57&&ground(d,l=>tower(l,t),57);let fly=(s,y,dir)=>{let k=(f-
s)/44;if(k>0&&k<1){let x=dir>0?lerp3(-14,88,k):lerp3(88,-14,k),v=y+4*Math.sin(k*9),e2=Math.min(1,k*7,(1-k)*7);grow(d,e2,x,v,l=>inked(l,x-8,v-4,PLANE[0],PLANE[1],dir>0))}};if(fly(32,
-6,-1),fly(50,-12,1),f>62&&f<89){let k=ramp(f,62,88),x=lerp3(-14,5,k),v=-6+14*k;grow(d,Math.min(1,k*4),x,v,l=>inked(l,x-8,v-4,PLANE[0],PLANE[1],!0))}f>60&&f<62},held:(d,f,P)=>{if(f>=
89&&f<112){let[x,y]=tip(P);inked(d,x-13,y-4,PLANE[0],PLANE[1],!0)}},bg:(d,f)=>{let k=f-112;if(k>=0&&k<24){let x=12-k*.8,y=12+k*k*.09;grow(d,1-ramp(k,15,23),x,y,l=>inFrame(0,0,-k*.18,
x,y,()=>inked(l,x-8,y-4,PLANE[0],PLANE[1],!0))),smoke(d,f,x+4,y-2)}}});let inPicture=(d,x0,y0,x1,y1,k,sky,frame2=GOLD2)=>{grow(d,k,(x0+x1)/2,y1,l=>{part(l,m=>rect(m,x0,y0,x1-x0,y1-
y0),frame2,{tidy:!1,n:2});for(let y=y0+4;y<y1-4;y++)for(let x=x0+4;x<x1-4;x++)raw(l,x,y,x===x0+4||y===y0+4?INK3:sky(x,y))})},DUSKY=["#d8432a","#f0702c","#ffa23f","#ffc861"];add("sc\
ream",EGG,"A very famous painting",{len:128,once:1,keep:1,pose:f=>{let k=bump(f,22,34,104,116),s=k>.9&&f%4<2?1:0,j=bump(f,40,46,94,102);return{face:1-k,hx:6*k+s*j,hy:-1*k+2*j,lean:3*
Math.sin(f/5)*j,wing:.86*k,far:.86*k,beak:j,eye:j>.3?"wide":k>.3?"open":"calm"}},bg:(d,f)=>inPicture(d,-8,-14,74,57,go(f,2,16)*(1-go(f,112,126)),(x,y)=>{if(y>44){let r2=Math.round(
y-44);return(x+r2*2)%9<1?"#5b3a29":"#8a5a3b"}if(y>41)return y>42?"#5b3a29":"#b98154";let v=y+4*Math.sin(x/9+f/14)+3*Math.sin(x/5+y/7);return v>27?Math.floor(v/3)%2?"#27406e":"#3a5c\
96":DUSKY[(Math.floor(v/4)%4+4)%4]}),fx:(d,f)=>{if(bump(f,42,48,92,98)>.3)for(let i=0;i<3;i++){let r2=14+(f+i*6)%18;for(let s of[-1,1])for(let a2=-.5;a2<.5;a2+=.09)raw(d,30+s*Math.
cos(a2)*r2,29+Math.sin(a2)*r2,r2<24?WHITE:"#ffe9a0")}}});let blade=(d,x,y,a2,k=1)=>inFrame(0,0,a2,x,y,()=>{part(d,l=>ell(l,x+.5,y-7.5,2,1.8),GOLD2,{tidy:!1}),part(d,l=>box(l,x-1,y-
6,3,13),REDS,{tidy:!1}),part(d,l=>poly(l,[[x-1.5,y+8],[x+2.5,y+8],[x+2.5,y+24*k],[x+.5,y+27*k],[x-1.5,y+24*k]]),["#8a93a8","#d7deea","#ffffff"],{tidy:!1}),part(d,l=>box(l,x-4.5,y+6,
10,2),GOLD2,{tidy:!1})}),inStone=(d,x,y)=>{let t=layer();blade(t,x,y,0);for(let i=0;i<6864;i++)t[i]&&(d[i]=t[i])},rock=(d,x)=>{part(d,l=>blob(l,[[x-13,56],[x-11,48],[x-5,44],[x+5,44],
[x+11,49],[x+13,56]]),STONE,{n:3}),rect(d,x-2,45,5,1,INK3)};add("steal-sword",EGG,"One tug",{len:136,once:1,keep:1,pose:f=>{let a2=bump(f,12,20,95,103),u=bump(f,27,32,81,90),l=bump(
f,48,54,66,72),z=bump(f,100,104,122,128);return{hx:keys(f,[12,0],[20,-10.5],[32,-10.5],[38,-6],[73,-6],[81,-10.5],[95,-10.5],[103,0])+2*z,hy:keys(f,[12,0],[20,-1],[27,-1],[32,-11],
[38,-6],[73,-6],[81,-11],[90,-1],[95,-1],[103,0])+(f>20&&f<27&&f%3<1?-1:0)-3*z,lean:-5*a2+9*u+5*z,ha:14*z,beak:f>14&&f<21||f>92&&f<98?.6:z>.5&&f%10<6?.25:0,wing:.55*bump(f,27,31,38,
46),lx:l>.5?1:z>.5?flip(f,9,2):0,ly:l>.5?1:0,eye:f>26&&f<46?"wide":l>.3||z>.3?"open":"calm"}},bg:(d,f)=>{f>36&&f<74&&rays(d,bump(f,36,42,62,72),9,12),stands(d,f,136,4,l=>{rock(l,4),
(f<20||f>92)&&inStone(l,4,26)})},held:(d,f,P)=>{if(f<20||f>92)return;let[x,y]=tip(P),k=go(f,32,39)*(1-go(f,73,81));k>.02?blade(d,x,y-2.4,Math.PI*k,1-.22*Math.sin(Math.PI*k)):inStone(
d,x,y-2.4)},fx:(d,f)=>{let q=Math.min(ramp(f,50,55),1-ramp(f,66,71));if(bubble(d,34,-8,11,11,(x,y)=>word(d,x+4,y+3,"?","#5b55a0"),q,-1),f>102&&f<126){let k=(f-102)%24;art(d,4+2*Math.
sin(k/4),14-k*.5,[".##",".#.",".#.","##.","##."],{"#":"#cfc8ff"})}}});let upHat=(d,x,y)=>{part(d,l=>poly(l,[[x-8,y-13],[x+8,y-13],[x+7,y],[x-7,y]]),BLACK,{tidy:!1,n:2}),part(d,l=>rect(
l,x-11,y-15,23,3),BLACK,{tidy:!1}),rect(d,x-7,y-11,15,2,REDS[1])},slice=(d,x,y)=>{part(d,l=>{ell(l,x-2.2,y-2.4,2.8,2.4),ell(l,x+2.4,y-2.4,2.8,2.4),rect(l,x-4,y-2,9,6)},["#8a4f24","\
#b9743a","#d99a58"],{tidy:!1}),rect(d,x-3,y-2,7,5,"#f3d7a2"),rect(d,x-3,y-3,3,1,"#f3d7a2"),rect(d,x+1,y-3,3,1,"#f3d7a2"),raw(d,x-1,y,"#dbb277"),raw(d,x+2,y+1,"#dbb277")};add("steal\
-magic",EGG,"What he keeps in a hat",{len:144,once:1,keep:1,pose:f=>{let a2=bump(f,14,22,26,32),b=bump(f,58,64,78,84),e2=bump(f,40,43,46,50),s=b>.9?Math.sin(f*1.6):0,w=bump(f,100,106,
128,136);return{hx:-11*a2-11*b,hy:12*a2+13*b-4*e2-2*w,ha:-40*a2-44*b+34*e2,lean:-9*a2-10*b+3*s+7*w,wing:.4*b+.7*w,tail:2*s,beak:f>48&&f<56&&f%4<2?.5:e2>.5?.7:0,eye:w>.4||e2>.3||f>46&&
f<56?"happy":f>84&&f<100?"wide":"calm"}},held:(d,f,P)=>{if(f>29&&f<44){let[x,y]=tip(P);slice(d,x-1,y+4)}},fx:(d,f)=>{let g=go(f,88,96)*(1-go(f,126,134));if(g>.05){let t=layer(),y=lerp3(
56,42,g)-(f>98&&f<124&&f%12<6?1:0);gosling(t,1,y,f,{kind:0,open:f>102&&f<120&&f%12<6,gear:(l,x,v)=>{for(let i of[-1,2])part(l,m=>rect(m,x+i,v-7,2,7),[WHITE],{tidy:!1}),rect(l,x+i,v-
5,1,4,"#ff9db0")}});for(let i=0;i<6448;i++)t[i]&&(d[i]=t[i])}stands(d,f,144,0,l=>upHat(l,0,56)),f>94&&f<124&&twinkle(d,f,[[-13,28,0],[10,20,16],[-2,12,30]])}});let goblet=(d,x,y)=>{
part(d,l=>{blob(l,[[x-4,y-14],[x+4,y-14],[x+3,y-8],[x,y-6],[x-3,y-8]]),rect(l,x-.5,y-7,2,6),rect(l,x-3,y-1,7,1)},["#9fc4ef","#dff0ff",WHITE],{tidy:!1}),rect(d,x-2,y-11,5,2,"#d62f3f")},
ROSE=[".rrr...","rRhRr..","rhRrrgg","rRrRr.g",".rrr..g"],rose=(d,x,y,i,a2)=>inFrame(0,0,a2,x,y,()=>{let c=[["#a81b2c","#e8505b","#ff9a94"],["#b8791e","#ffd04f","#fff0ae"],["#b8547a",
"#ff8fab","#ffd0dc"]][i];part(d,l=>{line2(l,x+2,y,x+9,y,1),line2(l,x+5,y,x+7,y-2,1)},["#2c7a4b","#46b06a","#8fdc95"],{tidy:!1}),part(d,l=>ell(l,x,y,2.6,2.6),c,{tidy:!1}),raw(d,x,y,
c[0]),raw(d,x+1,y-1,c[0]),raw(d,x-1,y+1,c[0])});add("steal-opera",EGG,"His big solo",{len:144,once:1,keep:1,pose:f=>{let p=bump(f,14,22,28,34),k=bump(f,40,50,92,98),s=k>.8?Math.sin(
f*1.9):0,b=bump(f,114,119,131,138);return{...pose({lean:12,hy:-4,ha:14},Math.max(p,k*.9)),hx:k+s*.8+2*b,hy:-4*Math.max(p,k)+24*b,beak:k>.3?lerp3(.4,1,go(f,44,80)):b>.8&&f%6<3?.7:0,
wing:.55*k+.08*s,far:.5*k,lean:12*Math.max(p,k)-7*b,dx:f>76&&f<94&&f%4<2?1:0,eye:k>.2||p>.4?"shut":f>96&&f<108?"open":"calm"}},bg:(d,f)=>stands(d,f,144,0,l=>{part(l,m=>{rect(m,-9,43,
19,3),rect(m,-6,46,2,10),rect(m,5,46,2,10)},TIMBER,{tidy:!1});let j=f>60&&f<88&&f%4<2?1:0;f<88?(goblet(l,j,43),f>74&&(line2(l,-2+j,30,1+j,34,INK3),line2(l,1+j,34,-1+j,36,INK3))):part(
l,m=>{rect(m,0,39,2,3),rect(m,-3,42,7,1)},["#9fc4ef","#dff0ff",WHITE],{tidy:!1})}),fx:(d,f,P)=>{if(f>44&&f<94){let[x,y]=tip(P);for(let i=0;i<3;i++){let r3=4+(f+i*6)%18,n2=.5;for(let t=-n2;t<=
n2;t+=.07)raw(d,x-2-r3*Math.cos(t),y+r3*Math.sin(t)*1.2,r3<13?WHITE:"#cfc8ff")}}let n=f-88;if(n>=0&&n<16)for(let i=0;i<9;i++){let a2=i*TAU2/9+.4;rect(d,Math.cos(a2)*n*1.3,Math.min(
55,34+Math.sin(a2)*n-3+n*n*.09),2,i%2?1:2,i%3?"#dff0ff":"#9fc4ef")}let r2=f-104;if(r2>0)for(let i=0;i<3;i++){let t=clamp2((r2-i*3)/11),eaten=120+i*4;if(t>0&&f<eaten){let x=lerp3(88,
14+i*5,t),y=54-30*arc(t);grow(d,Math.min(1,t*6),x,y,l=>rose(l,x,y,i,(1-t)*5))}else if(f>=eaten&&f<eaten+6)for(let u of[-1,0,1])raw(d,15+i*3+u*(2+f-eaten),52-(f-eaten)+Math.abs(u),[
"#e8505b","#ffd04f","#ff8fab"][i])}}});let toasts=(d,f,P,near2)=>{let k=bump(f,28,42,92,102);if(k>.1)for(let i of[0,1,2]){let a2=TAU2*(f/60+i/3),s=Math.sin(a2);if((s>=0?1:-1)!==near2)
continue;let x=36+38*Math.cos(a2),y=40+P.dy+7*s;grow(d,k,x,y,l=>slice(l,x,y))}};add("steal-zen",EGG,"Almost enlightened",{len:152,once:1,keep:1,pose:f=>{let k=bump(f,14,32,104,110),
c=bump(f,66,72,100,106),fall=f>104?1-go(f,126,142):0,s=Math.sin(TAU2*f/6);return{dy:Math.round((-14+2*wave(f,1))*k*(1-ramp(f,104,110)**2)),by:6*Math.max(bump(f,4,12,120,140),0),l1y:0,
hy:2*k+14*fall,hx:-4*fall,wing:c*(.45+.45*s)+.4*fall*(1-go(f,110,118)),eye:f<14?"calm":f<50?"shut":f<66?f%8<40?"open":"shut":f<104?"wide":f<128?"x":"calm",lx:f>57?1:-1,beak:f>100&&
f<112?1:0,noshadow:0}},bg:(d,f,P)=>{let k=bump(f,26,40,96,106);k>.1&&grow(d,k,34,30+P.dy,l=>{for(let i=0;i<40;i++){let a2=i*TAU2/40;i%4!==Math.floor(f/6)%4&&rect(l,34+Math.cos(a2)*
34,36+P.dy+Math.sin(a2)*26,2,2,i%2?"#ffd166":"#ffe9a0")}}),toasts(d,f,P,-1)},fx:(d,f,P,o)=>{toasts(d,f,P,1),dust(d,f-110,38,18),f>74&&f<100&&sweat(d,f,32+P.hx,18+P.dy);for(let i of[
0,1,2])plume(d,f-108-i*3,[-7,62,77][i],30,1,o);f>112&&f<130&&stars3(d,f,24+P.hx,18+P.hy)}}),add("coin","Bringing you things","Digs up a coin",{len:54,once:1,keep:1,pose:f=>{let k=bump(
f,2,8,22,28),p=bump(f,32,38,41,46),j=f>7&&f<23?Math.sin(f*1.5):0;return{hx:-5*k-8*p,hy:20*k+16*p+j,ha:-58*k-20*p,lean:-16*k-9*p,tail:2*j,eye:k>.4?"shut":f>27&&f<33?"open":"calm",lx:-1,
ly:f>44?1:0,beak:p>.8&&f>38?.3:0}},bg:(d,f)=>{let k=bump(f,5,9,40,47);k>.1&&(ell(d,15,56,7*k,1.6*k,INK3),ell(d,15,56,5.4*k,.9*k,"#4a3323"))},held:(d,f,P)=>{if(f>21&&f<39){let[x,y]=tip(
P);ITEMS.coin(d,x,Math.min(55,y+7))}},fx:(d,f)=>{f>38&&ITEMS.coin(d,3,55);for(let i=0;i<6;i++){let k=f-7-i*2.4;k>0&&k<10&&rect(d,15+(i%2?1:-1)*k*1.2,53-12*arc(k/10),2,2,i%2?"#6b4a3\
0":"#8a5a3b")}f>41&&f<54&&star(d,6,47,f<44||f>50?0:f<48?2:1,"#fff1a8")}}),add("shaken","You pick it up","Gets shaken, loudly",{pose:f=>{let s=wave(f,6),l=wave(f,6,-.16),t=wave(f,6,
-.3);return{dy:-8,dx:3*s,rot:-9*DEG*l,hx:-4*t,hy:1+2*Math.abs(l),ha:16*l,wing:.55+.4*wave(f,6,.2),far:.55-.35*wave(f,6,.2),tail:2*t,l1x:-4*t,l2x:-4*l,l1y:3+wave(f,6,.1),l2y:3-wave(
f,6,.1),beak:f%24<17?1:.35,eye:f%24<17?"wide":"x",lx:s>0?1:-1,noshadow:1}},fx:(d,f,P,o)=>{for(let i of[0,1,2])plume(d,(f+i*16)%48,[5,54,58][i],[34,26,38][i],i?1:-.4,o);f%24<17&&lines(
d,P,f),shout3(d,-12,2,"HONK!",bump(f%24,0,4,15,19))}}),add("woozy","You pick it up","Dizzy, then cross",{len:44,once:1,pose:f=>{let k=1-go(f,18,24),s=Math.sin(f*.55)*k*go(f,0,4),r2=f>
21&&f<29?Math.sin(f*2.1):0,m=bump(f,29,33,39,43);return{by:3*k*go(f,0,4),lean:6*s,dx:2*s,hx:5*s-6*m,hy:5*k*go(f,0,4)+3*Math.cos(f*.55)*k*go(f,0,4)+3*m,ha:12*s,l1x:2*s,l2x:3*s,tail:2*
r2,wing:.3*Math.abs(r2)+.12*k,beak:f<20?.4*go(f,0,4):f>32&&f<39?1:0,eye:f<20?"x":f<29?"shut":f<42?"mad":"calm"}},fx:(d,f,P,o)=>{f>2&&f<22&&stars3(d,f,24+P.hx+P.dx,18+P.hy,8*bump(f,
2,6,17,21)),f>32&&f<39&&lines(d,P,f),plume(d,f-24,46,30,1,o)}});let seal=d=>{let gap=i=>!d[i],shut=(i,but)=>[1,-1,104,-104].every(k=>i+k===but||!gap(i+k));for(let y=1;y<79;y++)for(let x=1;x<
103;x++){let i=y*104+x;if(gap(i)){if(shut(i))d[i]=INK3;else for(let k of[1,104])if(gap(i+k)&&i+k+104<d.length&&shut(i,i+k)&&shut(i+k,i)){d[i]=d[i+k]=INK3;break}}}return d},fpsOf=id=>A[id].
fps||16,ANIMS=Object.keys(A),total=(id,cycles=1,inHand)=>(A[id].item?PULL*(A[id].back==="gone"?1:2)-(inHand?PULL:0):0)+A[id].len*cycles;function poseAt(id,f,o={}){let a2=A[id],L=a2.
len,n=o.cycles||1,P={...REST2},phase="loop",g=f,it=null,k=1;if(P.o=o,a2.item&&o.inHand&&(f+=PULL),a2.item&&(f<PULL?(phase="in",k=f/PULL):f>=PULL+L*n?(phase="out",k=Math.max(0,1-(f-
PULL-L*n+1)/PULL)):g=f-PULL),phase==="loop")g=a2.once?Math.min(g,L-1):(g%L+L)%L,Object.assign(P,a2.pose(g,o));else{let q={...REST2,...a2.pose(phase==="in"?0:L-1,o)},m=go(k,.55,1);for(let key in REST2)
P[key]=lerp3(REST2[key],q[key],m);P.sit=q.sit,it=pull(a2,k,P,m)}P.eye||(P.eye=phase==="loop"&&!a2.once&&(g%48===30||g%48===31)?"shut":"calm"),P.track&&o.lx!==void 0&&(P.lx=o.lx,P.ly=
o.ly);let before=phase==="loop"?{...REST2,...a2.pose(a2.once?Math.max(0,g-2):(g-2+L)%L,o)}:P;return P.vx=clamp2((P.dx+(P.hx-before.hx)-before.dx)*.8,-4,4),P.vy=clamp2((P.dy+P.hy-(before.
dy+before.hy))*.6,-4,4),P._={id,g,f,phase,it,k,age:f-(a2.item?PULL:0),left:total(id,n)-1-f},P}let HANDED=["call","teach","crew","thanks","carry","give","take"],sizeOf=(a2,P,o)=>o.coming!==
void 0&&!a2.item&&!o.item?o.coming:a2.item||o.steady||a2.keep?1:Math.min(1,(P._.left+1)/6,(P._.age+1)/6);function render(P,o={}){let d=layer(),{g,phase,it,f}=P._,a2=A[P._.id],now2=phase===
"loop",size2=sizeOf(a2,P,o),props=fn=>{if(size2>=1)return fn(d);let t=layer();fn(t),pieces2(d,t,size2)};M=[1,0,0,1,0,0],now2&&a2.bg&&props(l=>a2.bg(l,g,P,o));let thing=l=>still(()=>{
it&&it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](l,it.x,it.y)}),him=(l,w)=>figure(l,P,{...o,f,held:now2&&a2.held?l2=>still(()=>a2.held(l2,g,P,o)):it?.beak?thing:null,onHead:now2&&
a2.onHead?(l2,X)=>a2.onHead(l2,X,g,P,o):null,behind:it?.under?thing:now2&&a2.mid?l2=>a2.mid(l2,g,P,o):null}),own3=layer();return P.zoom<1?grow(own3,P.zoom,SHADE+P.dx,43+P.dy,him):him(
own3),seal(own3).forEach((c,i)=>{c&&(d[i]=c)}),it&&!it.under&&!it.beak&&it.size!==0&&grow(d,it.size??1,it.x,it.y,thing),now2&&a2.fx&&props(l=>a2.fx(l,g,P,o)),o.shadow!==!1&&!P.noshadow&&
shadow(d,SHADE+P.dx+(P.sx||0),Math.max(5,WIDE2+Math.min(0,P.dy)*.3),1+P.dy/40),now2&&a2.post&&!o.nopost?a2.post(d,g,P,o):d}let around=(P,o)=>{let{id,g,phase,it}=P._,a2=A[id],under=layer(),
over2=layer();if(phase==="loop"?(a2.bg?.(under,g,P,o),a2.fx?.(over2,g,P,o)):it&&it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](over2,it.x,it.y),phase==="loop"&&a2.post){let p={
...P},was=render(p,{...o,nopost:1});a2.post(was.slice(),g,p,o).forEach((c,i)=>{c&&c!==was[i]&&(over2[i]=c)})}return[under,over2]},draw3=(id,f,o)=>render(poseAt(id,f,o),o),paint2=(canvas,d)=>{
let x=canvas.getContext("2d"),img=x.createImageData(104,80);for(let i=0;i<d.length;i++)if(d[i]){let c=d[i],j=i*4;img.data[j]=parseInt(c.slice(1,3),16),img.data[j+1]=parseInt(c.slice(
3,5),16),img.data[j+2]=parseInt(c.slice(5,7),16),img.data[j+3]=c.length>7?parseInt(c.slice(7,9),16):255}x.putImageData(img,0,0)};class Mascot{constructor(canvas,opts={}){this.canvas=
canvas,canvas.width=104,canvas.height=80,this.opts=opts,this.still=opts.still??matchMedia("(prefers-reduced-motion: reduce)").matches,this.onframe=null,this.id="idle",this.t0=performance.
now(),this.last=-1,this.o={},this.end=null,this.blend=0;let tick=now2=>{this.raf=requestAnimationFrame(tick),this.step(now2)};this.raf=requestAnimationFrame(tick)}play(id,o={}){if(!A[id])
throw new Error("No animation called "+id);this.end?.(!1),this.from=this.pose;let p=this.pose?._;return p&&p.left>5&&id!==this.id&&(this.rest={l:around(this.pose,{...this.opts,...this.
o}),n:5}),this.blend=this.pose?6:0,this.id=id,this.o={cycles:1,...o},this.forever=o.cycles===0,this.forever&&(this.o.cycles=1e6),this.t0=performance.now(),this.last=-1,new Promise(
r2=>{this.end=ok=>{this.end=null,r2(ok)}})}look(x,y){this.lx=x,this.ly=y}step(now2){let f=Math.floor((now2-this.t0)/1e3*fpsOf(this.id)*(this.opts.speed||1));if(f===this.last||f<0)return;
let n=f-this.last;this.last=f;let a2=A[this.id],len=total(this.id,this.o.cycles,this.o.inHand);if(!this.forever&&f>=len){if(a2.hold)f=len-1;else{let end=this.end;if(end&&(end(!0),this.
end||this.last===-1))return;f=a2.once?len-1:f%len}a2.hold&&this.end?.(!0)}let o={...this.opts,...this.o};this.lx!==void 0&&(o.lx=this.lx,o.ly=this.ly);let P=poseAt(this.id,this.still?
a2.item?PULL+20:a2.once?Math.min(20,a2.len-1):20:f,o);if(this.blend>0&&this.from&&!this.still){let t=ease2(1-this.blend/7);for(let k in REST2){let v=this.from[k];k==="rot"&&(v-=Math.
round((v-P[k])/TAU2)*TAU2),P[k]=lerp3(v,P[k],t)}this.blend-=1}this.pose=P;let d=render(P,o);if(this.rest&&!this.still){let{l,n:n2}=this.rest;pieces2(d,l[0],n2/6,!0),pieces2(d,l[1],
n2/6),--this.rest.n<1&&(this.rest=null)}paint2(this.canvas,d),this.onframe?.(n,f)}destroy(){cancelAnimationFrame(this.raf)}}let kit2={REST:REST2,INK:INK3,WHITE,PAPER,layer,part,inked,
ell,rect,line:line2,blob,poly,still,lerp:lerp3,ease:ease2,clamp:clamp2,wave,ITEMS,frame:(id,f,o={})=>{let was=o.from,k=was?.P?o.mix:1;MIRROR=o.flip??o.dir>0;try{let P=poseAt(id,f,o);
if(k<1){let e2=ease2(k);for(let key in REST2){let v=was.P[key];key==="rot"&&(v-=Math.round((v-P[key])/TAU2)*TAU2),P[key]=lerp3(v,P[key],e2)}}if(k<1){was.P.shades&&!P.shades&&(P.shades=
was.P.shades*(1-k)),was.P.birdshades&&k<.6&&(P.birdshades=1);let w=was.P.wig;w&&!P.wig&&(P.wig=(d2,X,front)=>{let[u,v]=at(X(26),20);grow(d2,1-k,u,v,l=>w(l,X,front))})}let last=was?.
P?._.id,d=render(P,k<1&&last!==id&&!(HANDED.includes(last)&&HANDED.includes(id))?{...o,coming:k}:o);return k<1&&was.P._.left>5&&was.P._.id!==id&&(was.rest??=around(was.P,was.o),pieces2(
d,was.rest[0],1-k,!0),pieces2(d,was.rest[1],1-k)),d.P=P,d.o=o,d}finally{MIRROR=!1}},crop:fn=>{let l=layer();fn(l);let x0=104,y0=80,x1=0,y1=0;l.forEach((c,i)=>{if(!c)return;let x=i%
104,y=i/104|0;x0=Math.min(x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)});let px=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)px.push(l[y*104+x]);return{w:x1-x0+1,
h:y1-y0+1,px}},picture:(w,h,fn)=>{let l=layer();fn(l);let px=[],a2=16-(w>>1),b=20-h+2;for(let y=0;y<h;y++)for(let x=0;x<w;x++)px.push(x+a2>=0?l[(y+b)*104+x+a2]:null);return{w,h,px}},
task:(d,i,x,y,f)=>{let n=i%3;if(n===0)part(d,l=>rect(l,x-4,y,7,1),GREY,{tidy:!1}),part(d,l=>line2(l,x-4,y-1,x-6,y-6,1,2),GREY,{tidy:!1}),f%12<7&&put2(d,x-4,y-4,"#8fd6ff");else if(n===
1)part(d,l=>{rect(l,x-5,y-1,9,2)},["#8b62e0"],{tidy:!1}),rect(d,x-4,y-2,3,1,PAPER),rect(d,x,y-2,3,1,PAPER),f%24<5&&line2(d,x-1,y-2,x-1+f%24-2,y-5,WHITE);else{let u=x-2+Math.round(2*
Math.sin(f/6));part(d,l=>{rect(l,u-2,y-4,4,4),line2(l,u+2,y,u+4,y+1)},["#a9e0ff"],{tidy:!1})}},infoOf:()=>Object.fromEntries(ANIMS.map(k=>[k,{name:A[k].name,group:A[k].group,once:!!A[k].
once}])),introOf:id=>A[id]?.item?PULL:0,outroOf:id=>A[id]?.item&&A[id].back!=="gone"?PULL:0,...EXTRA},api={id:ID,name:NAME,OUTFITS,SLOTS:SLOTS2,COLOURS:COLOURS3,CREW:[],fpsOf,A,ANIMS,
ITEMS,W:104,H:80,OX:16,OY:20,FPS:16,FLOOR:55,PULL,total,draw:draw3,layer,paint:paint2,Mascot,kit:kit2};typeof module<"u"?module.exports=api:(root.PIXEL_MASCOTS??={})[ID]=api})(typeof globalThis2<
"u"?globalThis2:this);let rnd6=n=>Math.random()*n,arch=t=>4*t*(1-t),smooth=t=>t*t*(3-2*t),HIGH=36,SCENES2={thief:async s=>{let p=s.pet,on=s.ground,q=s.world.look,at=s.inside(q?q.x:
p.x+s.side(160)*160,50);s.set("stare"),await s.wait(500),await s.walk(at+Math.sign(p.x-at)*Math.min(60,Math.abs(p.x-at))),await s.walk(at,"sneak"),await s.play("snap"),s.found();let left=at-
on.x0>on.x1-at,far=left?Math.max(on.x0+50,at-230):Math.min(on.x1-50,at+230);await s.walk(far,"mine"),await s.play("mine"),s.say("That one was a copy. Yours is boring.",4e3),await s.
play("honk")},migrate:async s=>{let p=s.pet,u=s.u,on=s.ground,back2=p.x,y=Math.max(80,on.y*.32),T=6e3;[[0,0],[1,-1],[1,1],[2,-2],[2,2]].forEach(([a2,b],i)=>s.actor("fly",T,t=>({x:s.
w+80-(s.w+460)*t+a2*30*u,y:y+b*13*u+5*Math.sin(t*20+i)}),{colour:i?"grey":"brown",outfit:"plain"},.5)),p.dir=-1,s.set("stare"),await s.wait(1300),await s.play("flap"),await s.walk(
s.inside(p.x-220,40),"run");let x0=p.x,y0=p.y;s.show(x0,y0),s.set("fly"),await s.carry(1900,t=>{p.x=lerp2(x0,-90,t),p.y=lerp2(y0,y,smooth(t))}),s.hide(),await s.wait(1300),s.show(s.
w+90,y),p.dir=-1,s.set("glide"),await s.carry(Math.max(1500,(s.w-back2)*3),t=>{p.x=lerp2(s.w+90,back2,t),p.y=lerp2(y,on.y,smooth(t))}),s.land(on,back2),await s.play("land"),s.say("\
Wrong flock.",3500),await s.play("proud")},choir:async s=>{let p=s.pet,u=s.u,on=s.ground;await s.walk(lerp2(on.x0,on.x1,.7)),p.dir=-1,s.set("idle");let crew=[],here=[];for(let i=0;i<
5;i++){let x=p.x-52*u-i*17*u;if(x<on.x0+8*u)break;let l=s.little({look:i,x});l.dir=1,crew.push(l),here.push(l.rise().then(()=>{l.dir=1})),await s.wait(160)}await s.all(here);let honk=(l,i)=>{
l.play("happy"),s.bit(l.x,on.y-16*u,{text:"honk",color:["#ffd166","#8fdc95","#ff9db0","#8fd6ff","#d6c6ff"][i%5],size:13,to:[[0,-14,1],[0,-30,0]],ms:900})};s.set("flap");for(let n=0;n<
2;n++)for(let i=0;i<crew.length;i++)honk(crew[n?crew.length-1-i:i],i),await s.wait(260);await s.wait(400),crew.forEach(honk),await s.wait(700);let solo=s.play("honk");await s.wait(
520),s.shake(6),crew.forEach((l,i)=>l.jump(s.inside(l.x-(16+i*7)*u,8),0,24).then(()=>{l.dir=1})),await solo,await s.play("proud")},feather:async s=>{let p=s.pet,x=s.inside(p.x+s.side(
120)*110),low=s.ground.y;s.set("preen");let got=null;if(await s.actor("feather",8e3,t=>({x:x+46*Math.sin(t*16),y:lerp2(-20,low-8,t),turn:.7*Math.cos(t*16),fade:Math.min(1,(1-t)*10)}),
{onclick:at=>(got=at,!0)}),!got){await s.play("sulk");return}s.found(),s.burst(got.x,got.y,["#fff","#dfe5f3","#ffd166"],16,60,5),s.say("You can keep it. I have hundreds.",4e3),await s.
play("hearts")},wall:async s=>{s.pet.dir=s.pet.x<s.w/2?-1:1,await s.play("dizzy"),await s.play("snap"),await s.play("honk")},space:async s=>{s.say("Houston, honk.",3500),await s.play(
"dizzy"),await s.play("proud")},clutch:async s=>{let p=s.pet,u=s.u;await s.play("golden");let l=s.little({look:rnd6(5)|0,x:s.inside(p.x-p.dir*26*u),below:!0});l.dir=p.dir,await s._(
l.rise()),await s._(l.play("happy",2)),await s.play("hearts")}},{kit,COLOURS:FEATHERS,W:PIC_W,H:PIC_H,OX:LEFT,OY:TOP,FLOOR:GROUND,FPS:RATE2,A:ANIM}=PIXEL_MASCOTS.gus,own2=PIXEL_MASCOTS.
gus,{lerp:lerp2}=kit,SNOWY2=["winter","santa"],LOOKS=own2.SLOTS;Object.assign(kit.ITEMS,{feather:(d,x,y)=>kit.feather(d,x-2,y,.5),book:(d,x,y)=>{kit.part(d,l=>kit.rect(l,x-5,y-6,11,
7),["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),kit.rect(d,x-4,y,10,1,kit.PAPER),kit.rect(d,x-2,y-4,5,1,"#ffd166")},egg:(d,x,y,gold)=>{kit.part(d,l=>kit.ell(l,x,y-3.4,3.4,4.2),gold?[
"#c98a1b","#ffc94d","#ffe9a0"]:["#c9b79a","#f4e7d0","#ffffff"])},puddle:(d,x,y)=>{kit.part(d,l=>kit.rect(l,x-4,y-7,9,8),["#8a8c9c","#c3c6d4","#eef0f8"],{tidy:!1}),kit.rect(d,x-4,y-
6,9,2,"#7cc7ff"),kit.line(d,x-5,y-9,x+5,y-9,"#5a5b67")}});let SOLO={feather:()=>{let l=kit.layer();return kit.feather(l,36,25,0),l}},KIDS=["yellow","grey","gold","pink","blue"];Object.
assign(own2,{about:"A goose. He knows what he did",inspiredBy:"Desktop Goose and Untitled Goose Game",feet:{x:38+LEFT,y:GROUND+1+TOP},body:{w:38,h:36,over:8,reach:30},turn:"flip",faces:-1,
anims:kit.infoOf(),draw:(id,f,o)=>SOLO[id]?SOLO[id](f):kit.frame(id,f,o),intro:kit.introOf,outro:kit.outroOf,fps:id=>ANIM[id]?.fps||RATE2,states:{idle:["idle","idle","sway","roof",
"stare"],quiet:["quiet","roof"],moment:["preen","yawn","flap","butterfly","puddle","sneeze","honk","nest","ball","oneleg","gum","loud","selfie"],thinking:["think","ponder","pace"],
writing:["work","rush","scribe"],tool:["read","dig"],subagents:["teach"],calling:["call"],thanks:["thanks"],compacting:["load","nest"],waiting:["honk","loud","wave","ask","knock"],
done:["party","dance","proud"],failed:["tantrum","dizzy","faint","sulk"],asleep:["sleep","oneleg"],waking:["wake","stretch"],tap:["hearts","nuzzle","ruffle"],tickle:["ruffle","snap"],
hungry:["hungry","tummy","wilt","beg"],full:["full"],kick:["flap"],growing:["grow"],hello:["wave"],coin:["coin"],meet:["honk","wave","nuzzle","dance"],give:["give"],take:["take"],drag:[
"drag"],shaken:["shaken"],woozy:["woozy"],air:["fall"],land:["land"],music:["loud"],scared:["scared"],snatch:["snatch"],gobble:["gobble"],burn:["burn"],slip:["slip"],faint:["ko"],revive:[
"getup"],shout:["honk"],snubbed:["sulk"],leap:["leap"],party:["cheer"],hero:["hero"],takeoff:["takeoff"],touchdown:["touchdown"]},moves:Object.fromEntries([["walk"],["run"],["flee",
{hidden:!0}],["chase",{hidden:!0}],["carry"],["sneak"],["fly",{level:2}],["glide",{hidden:!0}],["mine",{hidden:!0}],["skate",{wear:SNOWY2,ice:!0}]].map(([k,more])=>[k,{id:k,speed:ANIM[k].
speed,...more}])),foods:[{id:"bread",name:"Bread",eat:"eat"},{id:"corn",name:"Corn cob",eat:"eat-corn"},{id:"grass",name:"Grass",eat:"eat-grass"},{id:"fish",name:"Fish",eat:"eat-fi\
sh",rarity:"common"}].map(f=>({...f,skip:!0})),things:[{id:"shoe",name:"Somebody's shoe",use:"boots",quick:!0},{id:"note",name:"A note",use:"stare",says:!0},{id:"feather",name:"Fea\
ther",use:"scribe"},{id:"egg",name:"An egg",gives:"friend"},{id:"gift",name:"Present",use:"party",gives:"snack"},{id:"book",name:"Book",use:"read",quick:!0},{id:"puddle",name:"Buck\
et of water",use:"puddle"},{id:"key",name:"Your key",use:"dig"},{id:"ball",name:"Ball",use:"ball",quick:!0}],thing:id=>kit.crop(l=>kit.ITEMS[id](l,30,50)),lifts:{run:3,at:18},pranks:{
chase:4,wake:3,fish:3,hat:3},grabs:.34,copies:{"cobble:sword":"steal-sword","rollo:magic":"steal-magic","moby:orchestra":"steal-opera","bruno:zen":"steal-zen"},steals:.75,costume:"\
bat",wear:[{id:"plain",name:"Just feathers"},{id:"bow",name:"Bow tie",rarity:"common"},{id:"tophat",name:"Top hat",rarity:"common"},{id:"tie",name:"Office tie",rarity:"common"},{id:"\
winter",name:"Winter scarf",rarity:"common",season:"winter"},{id:"santa",name:"Santa hat",rarity:"uncommon",season:"christmas",auto:!1},{id:"straw",name:"Straw hat",rarity:"uncommo\
n"},{id:"bell",name:"Little bell",rarity:"uncommon"},{id:"sailor",name:"Sailor hat",rarity:"uncommon"},{id:"party",name:"Party hat",rarity:"common"},{id:"crown",name:"Crown",rarity:"\
rare"},{id:"glitter",name:"Glitter top hat",rarity:"rare",season:"newyear"},{id:"post",name:"Love letters",rarity:"uncommon",season:"valentine"},{id:"rain",name:"Rain hat and boots",
rarity:"rare",season:"spring"},{id:"shell",name:"Egg shell",rarity:"uncommon",season:"easter"},{id:"cap",name:"Cap and sunglasses",rarity:"uncommon",season:"summer"},{id:"flatcap",
name:"Flat cap and scarf",rarity:"uncommon",season:"autumn"},{id:"vampire",name:"Vampire cape",rarity:"rare",season:"halloween"},{id:"bee",name:"Bee suit",rarity:"epic"},{id:"bat",
name:"Hero of the night",rarity:"legendary"},{id:"peacock",name:"Peacock",rarity:"legendary",season:"newyear"},{id:"berry",name:"Dipped strawberry",rarity:"epic",season:"valentine"},
{id:"daisy",name:"Daisy",rarity:"epic",season:"spring"},{id:"hen",name:"Mother hen",rarity:"epic",season:"easter"},{id:"flamingo",name:"Flamingo",rarity:"epic",season:"summer"},{id:"\
fox",name:"Fox in disguise",rarity:"legendary",season:"autumn"},{id:"ghost",name:"Bed sheet ghost",rarity:"epic",season:"halloween"},{id:"penguin",name:"Penguin",rarity:"epic",season:"\
winter"},{id:"tree",name:"Christmas tree",rarity:"legendary",season:"christmas"}],colours:[{id:"white",name:"White"},{id:"grey",name:"Greylag",rarity:"common"},{id:"brown",name:"Br\
own",rarity:"common"},{id:"blossom",name:"Blossom",rarity:"uncommon"},{id:"lilac",name:"Lilac",rarity:"rare"},{id:"night",name:"Black swan",rarity:"rare"},{id:"gold",name:"Golden g\
oose",rarity:"epic"}].map(c=>({swatch:FEATHERS[c.id][0][1],...c})),mouth:[21,32],swim:{id:"walk",deep:9},crowd:{kong:"scared",scream:"scared",knife:"scared",roll:"dance",flappy:"la\
ugh",wall:"laugh",sling:"laugh",crate:"scared",choir:"dance"},recalls:{odds:.5,lines:["Oh. Right. Wings.","I can FLY?","Meant to do that.","Nearly forgot."]},shake:{after:["tantrum"]},
slots:LOOKS,dress:(outfit,colour)=>({outfit,colour}),secrets:[{id:"father",name:"Somebody's father",hint:"He breathes a bit heavily today"},{id:"nils",name:"All the way to the nort\
h",hint:"A very small boy wants to see the country"},{id:"roll",name:"Never going to give you up",hint:"You know the rules, and so does he"},{id:"door",name:"Here is Gus",hint:"The\
 door is locked. That will not stop him"},{id:"crane",name:"The crane kick",hint:"If he does it right, nobody can defend"},{id:"ring",name:"His precious",hint:"One ring to honk the\
m all"},{id:"flappy",name:"One more try",hint:"Mind the gap"},{id:"singin",name:"Singing in the puddles",hint:"What a glorious feeling"},{id:"road",name:"Make way",hint:"Somebody s\
mall has to cross the road"},{id:"kong",name:"King of the skyline",hint:"He climbed the tallest building he could find"},{id:"scream",name:"A very famous painting",hint:"It hangs i\
n Oslo, usually without a goose"},{id:"thief",name:"He has your pointer",hint:"Do not leave things lying around",play:SCENES2.thief},{id:"window",name:"Home delivery",hint:"He foun\
d it on the internet"},{id:"knife",name:"Nobody knows where he got it",hint:"Everybody stay calm"},{id:"crate",name:"Just a box",hint:"Nothing to see here"},{id:"mirror",name:"What\
 he sees in the mirror",hint:"He is very sure of himself"},{id:"ballet",name:"Swan for a day",hint:"He has always wanted to dance"},{id:"wingman",name:"Talk to me, goose",hint:"He \
has a need for speed"},{id:"sling",name:"Launched at the pigs",hint:"They took the eggs"},{id:"reeds",name:"It is laughing at you",hint:"Something hides in the reeds"},{id:"golden",
name:"The golden egg",hint:"An old story, and he is in it",play:SCENES2.clutch},{id:"migrate",name:"Wrong flock",hint:"Every autumn they fly past",play:SCENES2.migrate},{id:"choir",
name:"The choir",hint:"They have been practising",play:SCENES2.choir},{id:"feather",name:"A feather for you",hint:"Catch it before it lands",play:SCENES2.feather,byHand:!0},{id:"wa\
ll",name:"Goose meets wall",hint:"Throw him at the side of the window, hard",on:"wall",play:SCENES2.wall},{id:"space",name:"Higher than geese go",hint:"Throw him straight up, out o\
f sight",on:"space",play:SCENES2.space},{id:"flake",name:"First snow",hint:"He needs something warm to wear",wear:SNOWY2},{id:"snowgoose",name:"A friend made of snow",hint:"He need\
s something warm to wear",wear:SNOWY2}],achievements:[{id:"honk-25",name:"Honk",how:"Hear him honk 25 times",when:{count:"anim:honk",of:25}},{id:"shoes-5",name:"Shoe collection",how:"\
Give him 5 shoes",when:{count:"item:shoe",of:5}},{id:"eggs-5",name:"Mother goose",how:"Hatch 5 eggs",when:{count:"item:egg",of:5}},{id:"keys-5",name:"Where are my keys",how:"Let hi\
m bury your key 5 times",when:{count:"item:key",of:5}},{id:"thrown",name:"Not that kind of flying",how:"Throw him into a wall and into space",when:{secretsOf:["wall","space"]}},{id:"\
trouble",name:"A horrible day",how:"See him steal, sneak and wave a knife",when:{secretsOf:["thief","crate","knife"]}},{id:"feathers",name:"Every feather",how:"Try on all of his co\
lours",when:{each:["white","grey","brown","blossom","lilac","night","gold"].map(c=>"colour:"+c)}},{id:"hats",name:"Well dressed",how:"Try on every hat",when:{each:LOOKS.head.map(c=>"\
wear:"+c)}}],sayings:["Honk.","Your bread or your semicolons.","I moved one of your brackets. Good luck.","It was like that when I got here.","Peace was never an option in this mee\
ting.","This desk is mine now."],little:{names:KIDS,w:28,h:22,feet:{x:14,y:21},gap:22,scale:1,speed:24,fps:RATE2,total:(i,state)=>state==="happy"?24:48,draw:(i,state,f,{dir}={})=>({
...kit.picture(28,22,l=>{let air=state==="jumping";kit.gosling(l,2,0-(state==="happy"?Math.round(2*Math.abs(Math.sin(f/3))):0),f,{kind:i%5,walk:state==="walking"||air,open:(state===
"happy"||state==="done")&&f%12<7,up:state==="happy"||state==="done"?2:0}),state==="working"&&kit.task(l,i,-7,0,f)}),flip:dir>0})}}),PIXEL_MASCOTS.gus.acts=[{id:"lap",name:"Fly a ro\
und",play:async s=>{let p=s.pet,on=s.ground,x=p.x,high=Math.max(p.high*1.3,on.y-150*s.u);if(s.still){await s.play("flap");return}p.dir=x>s.w/2?1:-1,await s.fly(p.dir>0?s.w+70*s.u:-70*
s.u,high);let from=p.dir>0?-70*s.u:s.w+70*s.u;s.show(from,high),await s.fly(x,on.y),s.land(on,x),await s.play("land")}},{id:"honk",name:"HONK",play:async s=>{let h=s.play("honk");await s.
wait(520),s.quake(.4),await h}},{id:"dance",name:"Dance",play:"dance"},{id:"puddle",name:"Jump in a puddle",play:"puddle"},{id:"chase",name:"Chase somebody",play:async s=>{await s.
prank("chase")||await s.play("tantrum")}},{id:"wake",name:"Honk somebody awake",play:async s=>{await s.prank("wake")||await s.play("honk")}},{id:"fish",name:"Steal a fish",play:async s=>{
await s.prank("fish")||await s.play("eat-fish")}}];{let BEAK=[[1150,380,1],[2150,500,.65],[3400,800,.3]],say=(k,at,d,lo,hi,{rasp=.94}={})=>{let up=[[0,lo],[.16,lo*1.05],[.2,hi],[.62,
hi*1.04],[1,hi*.72]],env=[[0,.55],[.2,1],[.7,.85],[1,.1]];return[k.chip(at,d,up,{w:k.throat(hi,BEAK,.25),arp:[1,1,rasp],env,g:1.2}),k.chip(at,d,up,{duty:.125,env,g:.25}),k.chip(at,
d,[[0,2600],[.2,5200],[1,3e3]],{w:"noise",g:.12,env})]},again=(l,what)=>Object.fromEntries(l.map(f=>[f,what]));PIXEL_MASCOTS.gus.sounds={hello:"honk",make:{honk:k=>k.mix(say(k,0,.36,
294,494),{echo:[.13,.22]}),glad:k=>k.mix([say(k,0,.15,349,554),say(k,.19,.15,370,587),say(k,.38,.27,392,698)],{echo:[.11,.2]}),cross:k=>k.mix([say(k,0,.3,262,415,{rasp:.84}),k.chip(
0,.3,3400,{w:"noise",g:.3,env:k.DOWN})]),yelp:k=>k.mix(say(k,0,.17,440,784),{loud:.9}),mutter:k=>k.mix([say(k,0,.08,220,277),say(k,.13,.08,208,262),say(k,.3,.11,220,294)],{loud:.55}),
yawn:k=>k.mix(say(k,0,.85,330,415,{rasp:.97}),{loud:.7}),snap:k=>k.mix([k.chip(0,.09,[[0,6500],[1,3e3]],{w:"noise",g:.6}),k.chip(.085,.05,[[0,1100],[1,180]],{duty:.5,env:k.FADE})],
{loud:.8}),hiss:k=>k.mix([k.chip(0,.4,[[0,5200],[.5,9e3],[1,6500]],{w:"noise",env:k.SWELL})],{loud:.6}),sneeze:k=>k.mix([say(k,0,.14,392,440).map(p=>({...p,x:p.x.map(v=>v*.5)})),k.
chip(.2,.2,[[0,11e3],[1,2e3]],{w:"noise",env:k.FADE}),say(k,.2,.14,587,740)]),munch:k=>k.mix([0,.1].map((t,i)=>k.chip(t,.05,3300-i*900,{w:"metal",env:k.FADE})),{loud:.55}),blare:k=>k.
mix([say(k,0,.22,294,466,{rasp:.79}),say(k,.28,.62,311,523,{rasp:.79})],{loud:1.1,echo:[.17,.4]}),wail:k=>k.mix(k.chip(0,1.1,[[0,392],[.2,830],[.8,784],[1,370]],{duty:.125,vib:[7,.8],
env:k.DOWN}),{echo:[.2,.4]}),gosling:k=>k.mix([0,.12,.24].map(t=>k.chip(t,.07,[[0,1500],[.5,1900],[1,1600]],{duty:.5})),{loud:.5}),fire:k=>k.mix(k.chip(0,.8,[[0,700],[.2,2200],[1,900]],
{w:"noise",vib:[9,2],env:[[0,1],[.7,.7],[1,0]]}),{loud:.7})},cues:{honk:again([8,26],"honk"),party:{6:"glad",24:"honk"},tantrum:again([1,17,33],"cross"),loud:again([22,56],"blare"),
snap:{1:"hiss",8:"snap",18:"snap",28:"snap"},knock:again([6,12,18],"knock"),wave:{4:"mutter"},thanks:{6:"mutter"},proud:{2:"fanfare"},dance:{2:"glad"},cheer:{4:"glad"},hero:{4:"fan\
fare"},hearts:{6:"mutter"},nuzzle:{8:"mutter"},ruffle:{2:"cross"},yawn:{5:"yawn"},flap:again([14,26],"flap"),sneeze:{6:"sneeze"},puddle:again([4,28],"splash"),gum:{60:"pop"},call:{
5:"honk",32:"gosling"},...Object.fromEntries(["eat","eat-corn","eat-grass","eat-fish"].map(a2=>[a2,{...again([8,22,36],"munch"),54:"gulp"}])),drink:again([28,54],"gulp"),tummy:{7:"\
tummy"},gobble:{11:"gulp",33:"gulp",48:"glad"},snatch:{2:"hiss",11:"snap"},burn:{26:"yelp",52:"fire"},drag:{1:"yelp"},shaken:again([1,25],"honk"),woozy:{30:"cross"},fall:{1:"yelp"},
land:{1:"thump",28:"cross"},wake:{4:"yelp"},scared:{1:"yelp"},ko:{3:"yelp",21:"thump"},faint:{4:"yelp",16:"thump"},slip:{1:"yelp",38:"thump"},takeoff:{2:"flap",16:"honk"},touchdown:{
1:"flap",16:"thump"},jump:{3:"hop"},leap:{3:"hop"},ball:{15:"knock",51:"knock",74:"glad"},coin:{40:"coin"},grow:{6:"levelup"},scream:{44:"wail"}}}}})(HOME);(function(globalThis2,module){
(root=>{let INK3="#17131f",WHITE="#ffffff",PAPER="#fbf5ea",layer=()=>new Array(8320).fill(null),M=[1,0,0,1,0,0],at=(x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]],inFrame=(dx,dy,a2,cx2,cy2,fn)=>{
let o=M,c=Math.cos(a2),s=Math.sin(a2),e2=cx2+dx-c*cx2+s*cy2,f=cy2+dy-s*cx2-c*cy2;M=[o[0]*c+o[2]*s,o[1]*c+o[3]*s,-o[0]*s+o[2]*c,-o[1]*s+o[3]*c,o[0]*e2+o[2]*f+o[4],o[1]*e2+o[3]*f+o[5]],
fn(),M=o},still=fn=>{let o=M;M=[1,0,0,1,0,0],fn(),M=o},raw=(l,x,y,c)=>{x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80&&(l[y*104+x]=c)},put2=(l,x,y,c)=>{let[u,v]=at(x,
y);raw(l,u,v,c)},cell=(l,x,y)=>(x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80?l[y*104+x]:null),rect=(l,x,y,w,h,c=1)=>{if(h===1&&w>3&&Math.abs(M[1])>.3)return line2(
l,x,y,x+w-1,y,c);let[u,v]=at(x,y);M[0]<-.7&&(u-=w-1,v-=h-1);for(let j=0;j<h;j++)for(let i=0;i<w;i++)raw(l,Math.round(u)+i,Math.round(v)+j,c)},art=(l,x,y,rows,pal,flip2)=>{if(M[0]<.85){
let w=rows[0].length,h=rows.length,[u2,v2]=at(x+w/2,y+h/2),r2=Math.ceil(Math.hypot(w,h)/2)+1;for(let q=Math.round(v2)-r2;q<=v2+r2;q++)for(let p=Math.round(u2)-r2;p<=u2+r2;p++){let a2=p-
u2,b=q-v2,i=Math.floor(a2*M[0]+b*M[1]+w/2),j=Math.floor(a2*M[2]+b*M[3]+h/2),k=rows[j]?.[flip2?w-1-i:i];pal[k]&&raw(l,p,q,pal[k])}return}let[u,v]=at(x,y).map(Math.round);rows.forEach(
(r2,j)=>[...r2].forEach((k,i)=>{pal[k]&&raw(l,u+(flip2?r2.length-1-i:i),v+j,pal[k])}))},fill=(l,p,c)=>{let a2=1e9,b=-1e9;for(let[,y]of p)a2=Math.min(a2,y),b=Math.max(b,y);for(let y=Math.
floor(a2);y<=b;y++){let v=y+.01,cut=[];for(let i=0,j=p.length-1;i<p.length;j=i++){let[m,n]=p[i],[q,r2]=p[j];n>v!=r2>v&&cut.push((q-m)*(v-n)/(r2-n)+m)}cut.sort((m,n)=>m-n);for(let i=0;i+
1<cut.length;i+=2)for(let x=Math.ceil(cut[i]-.01);x<cut[i+1]-.01;x++)raw(l,x,y,c)}},poly=(l,p,c=1)=>fill(l,p.map(([x,y])=>at(x,y)),c),blob=(l,p,c=1)=>{let o=[],n=p.length;for(let i=0;i<
n;i++){let[a2,b,d,e2]=[-1,0,1,2].map(k=>p[(i+k+n)%n]);for(let t=0;t<.95;t+=.1)o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a2[k])*t+(2*a2[k]-5*b[k]+4*d[k]-e2[k])*t*t+(3*b[k]-a2[k]-3*d[k]+e2[k])*
t**3)))}poly(l,o,c)},ell=(l,cx2,cy2,rx,ry,c=1)=>{let[u,v]=at(cx2,cy2);if(Math.abs(M[1])>.3&&Math.abs(rx-ry)>.5){let o=[];for(let i=0;i<28;i++)o.push([cx2+rx*Math.cos(i*TAU2/28),cy2+
ry*Math.sin(i*TAU2/28)]);return poly(l,o,c)}for(let y=Math.ceil(v-ry);y<=v+ry;y++)for(let x=Math.ceil(u-rx);x<=u+rx;x++)((x-u)/rx)**2+((y-v)/ry)**2<=1&&raw(l,x,y,c)},curve=(l,p,w0,w1,col2=1)=>{
let[a2,b,c,d]=p.map(q=>at(...q));for(let i=0;i<=60;i++){let t=i/60,v=1-t,q=k=>v**3*a2[k]+3*v*v*t*b[k]+3*v*t*t*c[k]+t**3*d[k],r2=(w0+(w1-w0)*t)/2,x=q(0),y=q(1);if(r2<.8){raw(l,x,y,col2);
continue}for(let Y=Math.floor(y-r2);Y<=y+r2;Y++)for(let X=Math.floor(x-r2);X<=x+r2;X++)(X+.5-x)**2+(Y+.5-y)**2<=r2*r2+.2&&raw(l,X,Y,col2)}},line2=(l,x0,y0,x1,y1,c=1,w=1)=>{let a2=at(
x0,y0),b=at(x1,y1),n=Math.max(1,Math.ceil(Math.max(Math.abs(a2[0]-b[0]),Math.abs(a2[1]-b[1]))));for(let i=0;i<=n;i++)for(let j=0;j<w;j++)raw(l,a2[0]+(b[0]-a2[0])*i/n+j,a2[1]+(b[1]-
a2[1])*i/n,c)},tidy=(s,a2,b,c,d)=>{for(let k=0;k<2;k++){let o=s.slice();for(let y=b;y<=d;y++)for(let x=a2;x<=c;x++){let i=y*104+x,m=(x&&o[i-1]?1:0)+(x<103&&o[i+1]?1:0)+(y&&o[i-104]?
1:0)+(y<79&&o[i+104]?1:0);o[i]&&m<2?s[i]=null:!o[i]&&m>2&&(s[i]=o[i-1]||o[i+1])}}};function part(d,fn,ramp2,o={}){let s=layer();fn(s);let a2=104,b=80,c=-1,e2=-1;for(let i=0;i<s.length;i++)
if(s[i]){let x=i%104,y=(i-x)/104;x<a2&&(a2=x),x>c&&(c=x),y<b&&(b=y),y>e2&&(e2=y)}if(c<0)return s;a2=Math.max(0,a2-1),b=Math.max(0,b-1),c=Math.min(103,c+1),e2=Math.min(79,e2+1),o.tidy!==
!1&&tidy(s,a2,b,c,e2);let g=(x,y)=>x<0||y<0||x>=104||y>=80?null:s[y*104+x],[dk,base,hi]=ramp2.length>2?ramp2:ramp2.length>1?[ramp2[0],ramp2[1],ramp2[1]]:[ramp2[0],ramp2[0],ramp2[0]],
n=o.n??1,q=Math.ceil(n*.7),h=Math.max(1,n-1);for(let y=b;y<=e2;y++)for(let x=a2;x<=c;x++)g(x,y)?d[y*104+x]=s[y*104+x]!==1?s[y*104+x]:!g(x,y+n)||!g(x+h,y)||!g(x+q,y+q)?dk:!g(x,y-1)||
!g(x-1,y-1)?hi:base:o.ink!==null&&(g(x-1,y)||g(x+1,y)||g(x,y-1)||g(x,y+1))&&(d[y*104+x]=o.ink||INK3);return s}let inked=(d,x,y,rows,pal,flip2)=>part(d,l=>art(l,x,y,rows,pal,flip2),
[WHITE],{tidy:!1}),shadow=(d,cx2,w,k=1)=>{for(let i=0;i<2;i++)for(let x=Math.round(cx2-w);x<=cx2+w;x++){let j=Math.round(56+i+20)*104+x+16;x+16>=0&&x+16<104&&!d[j]&&Math.abs(x-cx2)<=
w-i*3&&(d[j]=k>.6?"#00000070":"#00000048")}},TAU2=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU2*(f*n/48+o)),DEG=Math.PI/180,lerp3=(a2,b,t)=>a2+(b-a2)*t,clamp2=(v,a2=0,b=1)=>Math.max(a2,
Math.min(b,v)),ramp=(f,a2,b)=>clamp2((f-a2)/(b-a2)),ease2=t=>t*t*(3-2*t),arc=t=>4*t*(1-t),snap=t=>1+2.3*(t-1)**3+1.3*(t-1)**2,go=(f,a2,b)=>ease2(ramp(f,a2,b)),bump=(f,a2,b,c,d)=>go(
f,a2,b)*(1-go(f,c,d)),hash=n=>{let s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},keys=(f,...k)=>{if(f<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(f<=k[i][0])return lerp3(
k[i-1][1],k[i][1],go(f,k[i-1][0],k[i][0]));return k[k.length-1][1]},flip=(f,n,w=5)=>{let s=Math.floor(f/n)%2?1:-1;return lerp3(-s,s,go(f%n,0,w))},hex=c=>[1,3,5].map(i=>parseInt(c.slice(
i,i+2),16)),mix3=(a2,b,t)=>{let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(lerp3(v,q[i],clamp2(t))).toString(16).padStart(2,"0")).join("")},grow=(d,k,x,y,fn)=>{if(k>=1)return fn(
d);if(k<.1)return;let t=layer();fn(t);let cx2=Math.round(x)+16,cy2=Math.round(y)+20,s=layer(),side=(l,i)=>!l[i-1]||!l[i+1]||!l[i-104]||!l[i+104],edge2=0,ink2=0,n=0;for(let i=104;i<
8216;i++)t[i]&&side(t,i)&&(edge2++,t[i]===INK3&&ink2++);for(let v=0;v<80;v++)for(let u=0;u<104;u++){let p=Math.round(cx2+(u-cx2)/k),q=Math.round(cy2+(v-cy2)/k),c=p>=0&&q>=0&&p<104&&
q<80&&t[q*104+p];c&&(s[v*104+u]=c,n++)}if(ink2>edge2*.6){if(n<14)return;let o=s.slice();for(let i=104;i<8216;i++)!s[i]&&[i-1,i+1,i-104,i+104].some(j=>s[j]&&s[j]!==INK3)&&(o[i]=INK3);
for(let i=0;i<o.length;i++)s[i]=o[i]}s.forEach((c,i)=>{c&&(d[i]=c)})},pieces2=(d,t,k,free)=>{if(k<=0)return;let seen=new Uint8Array(8320);for(let s=0;s<t.length;s++)if(t[s]&&!seen[s]){
let q=[s];seen[s]=1;let l=104,r2=0,b=0;for(let h=0;h<q.length;h++){let x=q[h]%104,y=q[h]/104|0;l=Math.min(l,x),r2=Math.max(r2,x),b=Math.max(b,y);for(let v=y-1;v<y+2;v++)for(let u=x-
1;u<x+2;u++){let i=v*104+u;u>=0&&v>=0&&u<104&&v<80&&t[i]&&!seen[i]&&(seen[i]=1,q.push(i))}}let mine=new Set(q),m=(l+r2)/2,w=Math.ceil((r2-l)/2*k),top=Math.min(...q)/104|0;for(let y=b-
Math.ceil((b-top)*k);y<=b;y++)for(let x=Math.round(m-w);x<=m+w;x++){let i=Math.round(b+(y-b)/k)*104+Math.round(m+(x-m)/k),j=y*104+x;mine.has(i)&&!(free&&d[j])&&(d[j]=t[i])}}},ground=(d,fn,y=55)=>{
let t=layer();fn(t);for(let i=0;i<104*(y+20+1);i++)t[i]&&(d[i]=t[i])},GOLD2=["#c98a1b","#ffc94d","#ffe9a0"],REDS=["#a81b2c","#d62f3f","#f0616a"],FUR=["#c9cbe6","#ffffff","#ffffff"],
WOOD2=["#5b3a29","#8a5a3b","#b98154"],GREEN=["#2c7a4b","#46b06a","#8fdc95"],BLUE=["#3568b8","#5b9bec","#a9d1ff"],GREY=["#5a5b67","#8a8c9c","#c3c6d4"],DUSTY="#a09ab0",star=(d,x,y,n,c=GOLD2[1])=>{
for(let i=-n;i<=n;i++)raw(d,x+i,y,c),raw(d,x,y+i,c);raw(d,x,y,WHITE)},twinkle=(d,f,spots,c)=>{for(let[x,y,t]of spots){let k=(f+t)%48;k<20&&star(d,x,y,k>4&&k<14?2:k>2&&k<18?1:0,c)}},
heart=(d,x,y,c,big)=>art(d,x,y,big?[".##.##.","#######","#######",".#####.","..###..","...#..."]:["#.#","###",".#."],{"#":c}),hearts=(d,f,x,y,n=3,a2=4,step=8)=>{for(let i=0;i<n;i++){
let k=f-a2-i*step;k<0||k>24||heart(d,x+(i%2?7:-5)*(.4+k/40)+Math.sin(k/4+i)*1.5,y-k*.8,["#ff6b8a","#ff9db0","#ff4d6d"][i%3],k>4&&k<18)}},zz=(d,f,x,y)=>{for(let o of[0,24]){let k=(f+
o)%48;k<40&&art(d,x-k/7+Math.sin(k/6)*1.5,y-k/4,k>18?["####","..#.",".#..","####"]:["###",".#.","###"],{"#":k>32?"#6d6a94":"#cfc8ff"},MIRROR)}},dust=(d,k,x,w=12,y=55)=>{if(k>=0&&k<
8)for(let s of[-1,1]){let z=1.8-k*.2;ell(d,x+s*(w+k*1.4),y-k*.5,z,z,DUSTY),k<6&&ell(d,x+s*(w-4+k),y-1-k*.8,z*.7,z*.7,"#7d788f")}},smoke=(d,f,x,y,a2=-1e9,b=1e9,c=["#5d5967","#3a3742"])=>{
for(let i=0;i<3;i++){let p=(f+i*8)%24,k=p/24;if(f-p<a2||f-p>b)continue;let z=1+k*1.8;ell(d,x+Math.sin(k*4+i)*2,y-k*14,z,z,k>.6?c[1]:c[0])}},steam3=(d,f,x,y,n=3,w=5)=>{for(let i=0;i<
n;i++){let p=(f+i*48/n)%48,k=p/48;for(let j=0;j<4;j++)k>.05&&k<.9&&raw(d,x+(i-(n-1)/2)*w+Math.sin((y-k*16-j)*.7+i)*1.4,y-k*16-j,k>.65?"#8f8bab88":"#dcd8f0")}},confetti=(d,f,x,y,k0)=>{
let k=f-k0;if(!(k<0||k>20)){for(let i=0;i<14;i++){let a2=i*TAU2/14+.2,z=Math.sqrt(k)*4.2;raw(d,x+Math.cos(a2)*z,y+Math.sin(a2)*z*.85+k*k*.03,["#ff6b7d","#ffd166","#4fd18b","#6cc4ec",
"#b496f5"][i%5]),k<15&&raw(d,x+Math.cos(a2+.2)*z*.6,y+Math.sin(a2+.2)*z*.5+k*k*.02,["#ffd166","#b496f5","#ff6b7d"][i%3])}k<2&&star(d,x,y,2)}},bubble=(d,x,y,w,h,draw3,k=1,tail=1)=>grow(
d,k,tail>0?x+w-3:x+3,y+h+2,d2=>still(()=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(t,x,y+1,w,h-2,PAPER),rect(t,tail>0?x+w-6:x+3,y+h,3,1,PAPER),put2(t,tail>0?x+w-4:x+3,y+h+1,PAPER)},
[PAPER],{tidy:!1}),k>=1&&draw3?.(x,y,d2)})),LETTERS={H:["#.#","#.#","###","#.#","#.#"],O:["###","#.#","#.#","#.#","###"],N:["#..#","##.#","#.##","#..#","#..#"],K:["#.#","#.#","##.",
"#.#","#.#"],"!":["#","#","#",".","#"],"?":["##.","..#",".#.","...",".#."],Z:["###","..#",".#.","#..","###"],F:["###","#..","##.","#..","#.."],I:["#","#","#","#","#"],E:["###","#..",
"##.","#..","###"],".":[".",".",".",".","#"],Y:["#.#","#.#",".#.",".#.",".#."],B:["##.","#.#","##.","#.#","##."],A:[".#.","#.#","###","#.#","#.#"],G:[".##","#..","#.#","#.#",".##"],
" ":[".."]},MIRROR=!1,word=(d,x,y,t,c=INK3)=>{for(let k of MIRROR?[...t].reverse():t)still(()=>art(d,x,y,LETTERS[k],{"#":c},MIRROR)),x+=LETTERS[k][0].length+1},drop=(d,x,y,c="#7cc7\
ff")=>{raw(d,x,y-1,c),raw(d,x,y,c),raw(d,x-1,y,c)},stars3=(d,f,x,y,r2=8)=>{for(let i=0;i<3;i++){let a2=TAU2*(f/24+i/3);Math.sin(a2)>-.95&&star(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*2.4,
1)}},ITEMS={bread:(d,x,y)=>part(d,l=>{rect(l,x-4,y-4,9,5),rect(l,x-3,y-6,7,2)},["#b9783a","#e6b06a","#f8d9a2"]),crumb:(d,x,y)=>part(d,l=>{rect(l,x-1,y-2,3,2),rect(l,x,y-1,3,2)},["#\
b9783a","#e6b06a","#f8d9a2"],{tidy:!1}),grass:(d,x,y)=>part(d,l=>{for(let[i,h]of[[-3,5],[-1,8],[1,7],[3,4]])line2(l,x+i*.4,y,x+i,y-h,1,2)},GREEN,{tidy:!1}),corn:(d,x,y)=>{part(d,l=>ell(
l,x,y-5,2.6,5),GOLD2);for(let i=0;i<4;i++)put2(d,x-1+i%2*2,y-8+i*2,GOLD2[0]);part(d,l=>blob(l,[[x-4,y-5],[x-1,y-2],[x+1,y-2],[x+4,y-5],[x+2,y+1],[x-2,y+1]]),GREEN)},melon:(d,x,y,k=3)=>{
part(d,l=>poly(l,[[x-7,y-7],[x+8,y-7],[x+5,y-2],[x+2,y+.9],[x-2,y+.9],[x-5,y-2]]),["#2c7a4b","#46b06a","#46b06a"]),poly(d,[[x-5,y-7],[x+6,y-7],[x+3,y-2],[x+1,y-.9],[x-1,y-.9],[x-3,
y-2]],"#ff5f6d");for(let[i,j]of[[-2,-5],[1,-4],[3,-6],[0,-2]])put2(d,x+i,y+j,INK3)},yuzu:(d,x,y)=>{part(d,l=>ell(l,x,y-3,3.4,3.2),["#d9821e","#ffb02e","#ffd98a"]),rect(d,x,y-7,2,1,
"#46b06a")},mug:(d,x,y)=>{part(d,l=>{rect(l,x+3,y-5,3,1),rect(l,x+5,y-5,1,4),rect(l,x+3,y-2,3,1)},BLUE,{tidy:!1}),part(d,l=>rect(l,x-3,y-7,7,8),BLUE,{tidy:!1}),rect(d,x-2,y-7,5,1,"\
#7a4a2a")},fish:(d,x,y)=>{part(d,l=>{ell(l,x,y-2,4,2.2),poly(l,[[x+3,y-2],[x+7,y-5],[x+7,y+1]])},BLUE,{tidy:!1}),put2(d,x-2,y-2,INK3)},gift:(d,x,y)=>{part(d,l=>rect(l,x-5,y-8,11,9),
REDS,{tidy:!1}),rect(d,x-5,y-9,11,2,REDS[2]),rect(d,x,y-9,2,10,GOLD2[1]),part(d,l=>{rect(l,x-3,y-12,3,2),rect(l,x+2,y-12,3,2)},GOLD2,{tidy:!1})},egg:(d,x,y,gold)=>part(d,l=>ell(l,x,
y-3.4,3.4,4.2),gold?GOLD2:["#c9b79a","#f4e7d0","#ffffff"]),ball:(d,x,y,a2=0)=>part(d,l=>{let[u,v]=at(x,y-4);for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)i*i+j*j<=20&&raw(l,u+i,v+j,i*
i+j*j<2?GOLD2[1]:["#d62f3f","#ffffff"][Math.floor(((Math.atan2(j,i)-a2)/TAU2%1+2)*6)%2])},REDS,{tidy:!1}),note:(d,x,y)=>{part(d,l=>rect(l,x-4,y-9,9,10),["#d9cfae",PAPER,WHITE],{tidy:!1});
for(let i=0;i<3;i++)rect(d,x-2,y-7+i*2,i===2?3:5,1,"#8f8bb8")},sock:(d,x,y)=>{part(d,l=>{rect(l,x-1,y-9,4,7),rect(l,x-4,y-3,7,4)},BLUE,{tidy:!1}),rect(d,x-1,y-9,4,2,WHITE),rect(d,x-
1,y-6,4,1,WHITE)},key:(d,x,y)=>part(d,l=>{ell(l,x,y-7,2.6,2.6),rect(l,x,y-5,2,6),rect(l,x+2,y-1,2,1),rect(l,x+2,y-3,1,1)},GOLD2,{tidy:!1}),shoe:(d,x,y)=>{part(d,l=>{rect(l,x,y-7,5,
6),rect(l,x-5,y-3,10,3)},["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),rect(d,x-5,y,10,1,WHITE)}},laptop=(d,x,y,k,f,glow)=>{part(d,l=>rect(l,x,y-1,16,2),GREY,{tidy:!1});let a2=lerp3(0,
104,k)*DEG,c=Math.cos(a2),s=-Math.sin(a2),n=12;if(part(d,l=>{for(let i=0;i<=n;i++)rect(l,x+1+c*i,y-2+s*i,2,1)},["#3c3e4c","#5a5b67","#8a8c9c"],{tidy:!1}),glow&&k>.9)for(let i=2;i<11;i++)
put2(d,x+3+c*i,y-2+s*i,(f+i)%12<6?"#8fd6ff":"#5b9bec")},book=(d,x,y,k,f)=>{if(k<1){let a2=Math.PI*ease2(k),u=Math.cos(a2)*12,v=Math.sin(a2)*8,C=["#5a3fa8","#8b62e0","#b496f5"];part(
d,l=>rect(l,x-1,y-7+3,13,5),C,{tidy:!1}),rect(d,x+1,y-7+2,10,5,PAPER);for(let i=0;i<2;i++)rect(d,x+3,y-7+3+i*2,6,1,"#a9a3c9");Math.abs(u)<1.5?part(d,l=>line2(l,x,y-1,x,y-7-v+3,1,2),
C,{tidy:!1}):(part(d,l=>poly(l,[[x,y-7+3],[x+u,y-7+3-v],[x+u,y+.9-v],[x,y+.9]]),C,{tidy:!1}),u<0?poly(d,[[x-1,y-7+2],[x+u+2,y-7+2-v],[x+u+2,y-.1-v],[x-1,y-.1]],PAPER):k<.3&&rect(d,
x+4,y-7+5-v,5,1,GOLD2[1]));return}part(d,l=>{poly(l,[[x-11-1,y-7+3],[x+11+2,y-7+3],[x+11+1,y+.9],[x-11,y+.9]])},["#5a3fa8","#8b62e0","#8b62e0"],{tidy:!1});for(let s of[-1,1]){let a2=x+
(s<0?-10:1);rect(d,a2,y-7+2-(k>.8?1:0),10,5,PAPER);for(let i=0;i<2;i++)rect(d,a2+2,y-7+3+i*2,6,1,"#a9a3c9")}line2(d,x,y-7+2,x,y,"#5a3fa8");let p=f%24/9;if(k>.95&&p<1){let a2=Math.PI*
p,u=Math.cos(a2)*9,v=Math.sin(a2)*6;poly(d,[[x,y-7+1],[x+u,y-7+1-v],[x+u,y-1-v],[x,y-1]],WHITE),line2(d,x+u,y-7+1-v,x+u,y-2-v,INK3)}},flame=(d,f,x,y,h=9,w=4)=>{let s=(n,o)=>Math.sin(
TAU2*(f*n/24+o));part(d,l=>blob(l,[[x-w,y-2],[x-w*.8,y-h*.5],[x-1+s(3,.2),y-h-s(2,0)],[x+w*.7,y-h*.55],[x+w,y-2],[x,y+.9]]),["#dc3a1a","#ff7a1f","#ffb545"],{ink:null}),blob(d,[[x-w*
.5,y-1],[x+s(2,.4)*.6,y-h*.6-s(3,.1)],[x+w*.5,y-1],[x,y+.9]],"#ffe08a")},bitten=(d,item,x,y,left)=>{if(left<=0)return;if(left>=1)return ITEMS[item](d,x,y);let t=layer();ITEMS[item](
t,x,y);let a2=104,b=0;for(let i=0;i<t.length;i++)t[i]&&(a2=Math.min(a2,i%104),b=Math.max(b,i%104));let lim=v=>Math.round(lerp3(a2,b+1,left))-[0,1,2,1,0][v%5];for(let i=0;i<t.length;i++){
let u=i%104,v=i/104|0,l=lim(v);t[i]&&u<=l&&(d[i]=u===l?INK3:t[i])}},ID="moby",NAME="Moby",SHADE=38,WIDE2=20,PULL=24,SLOTS2={head:["sailor","winter","santa","party","pirate","crown",
"tophat","octopus","viking","rocket","tulip","bunny","sunhat","umbrella","witch"],neck:["snorkel","scarf","bow","monocle","ring","flowers","balloons"],full:["giant","sub","firework",
"cupid","meadow","egg","island","toadstool","bones","ginger"]},OUTFITS=["plain",...SLOTS2.neck,...SLOTS2.head,...SLOTS2.full],wears=o=>(o?.outfit||"plain").split("+"),ON_TOP={firework:"\
rocket",egg:"chick",island:"island",toadstool:"toadstool"},hatOf=o=>wears(o).find(k=>SLOTS2.head.includes(k))||ON_TOP[wears(o)[0]],COLOURS3={blue:[["#3546c4","#4f6bff","#8ea4ff"],[
"#b4dcfb","#ffffff"],["#2c3aa3","#3f55dd"],"#8ea4ff"],orca:[["#1d2030","#33384c","#5a6180"],["#c9cede","#ffffff"],["#171926","#262a3a"],"#ffffff","#ffffff"],beluga:[["#b3bfd6","#ea\
f0fa","#ffffff"],["#cfd8ea","#ffffff"],["#a3b0ca","#ccd6e8"],"#cdd8ec"],narwhal:[["#5f6f9c","#93a5d0","#c9d5f0"],["#d3dcee","#ffffff"],["#52608a","#7d8fbd"],"#6b7aa6"],coral:[["#c9\
5574","#f58ba0","#ffc0c9"],["#f3cfd0","#fff4ef"],["#a94462","#dd708a"],"#ffc0c9"],mint:[["#1f8a83","#3fc1b0","#93ead8"],["#c4e6dd","#f6fffb"],["#186e6b","#2fa298"],"#93ead8"],abyss:[
["#171a3d","#2a2f63","#4f58a0"],["#3b4a86","#5d74b8"],["#121433","#20244f"],"#6ff5e4","#6ff5e4"]},REST2={dx:0,dy:0,rot:0,zoom:1,sq:0,lean:0,fat:0,face:.42,mouth:0,lx:0,ly:0,tail:0,
fluke:0,n1x:0,n1y:0,n2x:0,n2y:0,sp:0,hat:0},NAVY="#17235c",HIP=[47,54],LOW=55.9,onFloor=P=>Math.abs(P.rot)<.02&&P.dy>-1,B=(P,x,y)=>{let s=P.sq,g=1+P.fat,u=38+(x-38)*(1+s*.55)*g,v=LOW-
(LOW-y)*(1-s)*g,a2=P.lean*DEG,c=Math.cos(a2),n=Math.sin(a2),p=u-HIP[0],q=v-HIP[1];return u=HIP[0]+p*c-q*n,v=HIP[1]+p*n+q*c,[u,onFloor(P)?Math.min(v,LOW):v]},SHAPE=[[18.4,43],[19.6,
35.6],[25,30],[33.6,27.4],[43,28.6],[50.6,33.4],[56,41],[57.4,48],[53.4,53.6],[46,55.9],[36,55.9],[27,55.9],[20.8,51.6]],turned=(P,a2,y,r2=17.4)=>{let t=(a2-P.face*62)*DEG;return[...B(
P,36.4+Math.sin(t)*r2,y),Math.cos(t)]},eyeAt=P=>{let a2=lerp3(26.2,32,clamp2((P.face-REST2.face)/(1-REST2.face)));return[a2,-a2]},eyeY=P=>40.4-5*clamp2(P.mouth-.7,0,.9)*clamp2((Math.
abs(P.face)-.4)*2),inAll=(P,fn)=>inFrame(P.dx,P.dy,P.rot,38,43,fn),spot=(P,fn)=>{let r2;return still(()=>inAll(P,()=>{r2=at(...fn())})),r2},hole=P=>spot(P,()=>B(P,40,28)),tip=P=>spot(
P,()=>{let[x,y]=turned(P,0,46.4,20);return[x-1.5*P.face,y+P.mouth*3]}),crown2=P=>spot(P,()=>B(P,30,28)),TAIL0=[54,47],swing=(P,x,y)=>{let a2=P.tail*DEG,c=Math.cos(a2),s=Math.sin(a2),
n=1-.24*clamp2(P.tail/46)-.5*P.sq,u=(x-TAIL0[0])*n,v=(y-TAIL0[1])*n;return B(P,TAIL0[0]+u*c-v*s,TAIL0[1]+u*s+v*c)},tailEnd=P=>spot(P,()=>swing(P,66.5,33)),only2=(d,s,fn)=>{let m=layer();
fn(m),m.forEach((c,i)=>{c&&s[i]&&s[i]!==INK3&&(d[i]=c)})},stack=(w,h,l)=>{let g=Array.from({length:h},()=>Array(w).fill("."));for(let[x,y,rows]of l)rows.forEach((r2,j)=>[...r2].forEach(
(c,i)=>{c!=="."&&g[y+j]&&(g[y+j][x+i]=c)}));return g.map(r2=>r2.join(""))},toadstool=()=>{let rows=[];for(let j=0;j<12;j++){let w=14.4*Math.sqrt(Math.max(0,1-((12-j)/12.6)**2)),row2=[];
for(let i=-14;i<=14;i++){let q=[[-8,8,2.6],[0,3.4,2.4],[8.4,7,2.5],[1,9.6,1.8],[-13,10.6,1.5]].find(([x,y,r2])=>(i-x)**2+((j-y)*1.15)**2<r2*r2);row2.push(Math.abs(i)>w?".":q?i-q[0]>
1?"v":"w":i>w*.62?"s":i<-w*.4&&j<7&&j>1?"h":"r")}rows.push(row2.join(""))}return[...rows,"..ccccdcccdccccccdcccdcccc...",".....cddcddcdcddcdcddcdc....."]},plot=(w,h,fn)=>Array.from(
{length:h},(_,j)=>Array.from({length:w},(_2,i)=>fn(i,j)||".").join("")),oval=(i,j,x,y,a2,b)=>((i-x)/a2)**2+((j-y)/b)**2<=1,rocket=()=>plot(15,23,(i,j)=>{let x=i-7,w=j<8?4.6*Math.sqrt(
(j+.6)/8):j<19?4.6:3.4,a2=Math.abs(x);return j>20?a2<3-(j-21)*1.4?a2<1?"y":"o":0:a2<=w?j<7?x<-1&&j>2?"h":x>1.6?"s":"r":oval(i,j,7,11,2.4,2.4)?oval(i,j,6.4,10.4,1,1)?"w":"c":j===15||
j===17?x>2?"n":"b":j>18?"n":x>2?"v":"w":j>13&&j<21&&a2<=Math.min(7,4.6+(j-13)*.55)&&j<21-(a2<5?1:0)?x<0?"r":"s":0}),tulip=()=>plot(19,24,(i,j)=>{let x=i-9;if(j<13){let mid=Math.abs(
x)<=Math.min(4,1+j*.5),side=j>1&&oval(Math.abs(x),j,3.4,7.4,4,6),b=j>6&&oval(x,j,0,7,7,5.6);return mid&&j>0?x<-1?"h":x>2?"s":"r":side||b?x<-5?"h":x>3?"s":x<0?"r":"q":0}if(Math.abs(
x)<1.4)return x>0?"d":"g";let t=(23.6-j)/9,a2=Math.abs(x)-1;return t>0&&t<1&&a2>t*5-1&&a2<1.4+t*7.4-t*t*1.4?x<0?"l":"d":0}),bunny=()=>plot(25,23,(i,j)=>{let ear=oval(i,j,7,10.6,3.9,
11),low=oval(i,j,16,15,3.7,9.4),top=oval(i,j,19,7.6,5.8,3.6);return j>6&&low&&!oval(i,j,16,16,1.7,7.4)?i>17?"v":"w":top?j>8.4?"v":"w":low?"p":ear?oval(i,j,7,11.6,1.8,8.4)?"p":i>9?"\
v":"w":0}),sunhat=()=>plot(33,20,(i,j)=>{let x=i-15;if(oval(i,j,8.4,12,2.6,2.6))return oval(i,j,8.4,12,.9,.9)?"y":(i+j)%3?"p":"f";if(j<14&&j>3&&oval(x,j,0,13,8.6,9))return j>10?x>4?
"q":"r":x<-4?"h":x>4?"d":(i+j*2)%5?"s":"d";let e2=16.2+(x/15)**2*1.4;if(Math.abs(x)<=15&&Math.abs(j-e2)<2.6*Math.sqrt(Math.max(0,1-(x/15.6)**2))+.3)return j>e2+1?"d":j<e2-1?"h":(i+
j)%4?"s":"d";if(Math.abs(i-26+(13-j)*-.3)<.7&&j>4&&j<15)return"t";let u=i-28,k=5-Math.sqrt(Math.max(0,5-Math.abs(u)))*2.1;return Math.abs(u)<5&&j>=k&&j<=5?Math.abs(u)<1.6||Math.abs(
u)>3.4?"p":"w":0}),umbrella=()=>plot(33,22,(i,j)=>{let x=i-16;if(!x&&(j<2||j>10))return"k";if(j<1||j>13)return 0;let w=16*Math.sqrt(Math.max(0,1-((13-j)/12.4)**2)),u=x/Math.max(1,w),
a2=Math.abs(u);return Math.abs(x)>w||j===13&&[-10.6,0,10.6].some(c=>Math.abs(x-c)<2)?0:a2<.3?j<5&&u<0?"h":"o":a2<.7?u>0?"s":"r":u>0?"q":"o"}),witch=()=>plot(31,25,(i,j)=>{if(j>20){
let w2=[11,15,14.6,11][j-21];return Math.abs(i-15)<=w2?j===21&&i<12?"h":j>22||i>22?"q":"p":0}let t=(21-j)/21,c=14.6+7*Math.max(0,t-.45)**1.3*2.4,w=8.4*(1-t)**.8+.7,x=i-c;return j>1&&
Math.abs(x)<=w?j>15?Math.abs(i-14)<3?Math.abs(i-14)<1.6&&j>16&&j<20?"k":"y":x>w*.5?"s":"o":[[12,12],[16,8],[17,13]].some(([a2,b])=>Math.abs(i-a2)+Math.abs(j-b)<1.1)?"y":x<-w*.45?"h":
x>w*.45?"q":"p":j<5&&oval(i,j,23.4,3.6,1.6,1.6)?"y":0}),HATS={rocket:[rocket(),{r:"#e8465a",h:"#ff9aa6",s:"#a82a3c",w:WHITE,v:"#c9cbe6",b:"#4a58d6",n:"#2f3a9e",y:"#fff0a8",o:"#ff9a\
3d",c:"#6cc4ec"},7],tulip:[tulip(),{r:"#ff6b8a",h:"#ffb3c4",s:"#c93f63",q:"#e8527a",g:"#37a85c",l:"#5fd07f",d:"#2c8a4b"},9],bunny:[bunny(),{w:WHITE,v:"#cfd3ea",p:"#ff9dbd"},11],sunhat:[
sunhat(),{s:"#f2cf82",h:"#fff0bd",d:"#d3a655",r:"#2fa8a0",q:"#1f7d78",p:"#ff5d7d",f:"#ff9db0",y:"#ffd34d",w:WHITE,t:"#8a5a33"},14],umbrella:[umbrella(),{r:"#d1473a",o:"#f0913a",h:"\
#ffc98a",s:"#a83228",q:"#c96c22",k:"#5a3a26"},13],witch:[witch(),{p:"#5b3a94",h:"#8a68cc",q:"#3b2468",o:"#f0813a",s:"#c05a20",y:"#ffd34d",k:"#3b2468"},14],chick:[[".....yy.....",".\
..hyyyyy...","..hyyyyyyo..","..ykyyykyo..","..yybbbyyo..","..yyybyyyo..","w.yyyyyyyo.v","wwywwyywwyvv","wwwwwwwwwwvv","wppwwbbwwavv",".wwwwwwwwvv.","..wwwwwvvv.."],{y:"#ffd84d",h:"\
#fff1a8",o:"#e0a02c",k:INK3,b:"#ff8b3d",w:WHITE,v:"#cfd3ea",p:"#ff9dc0",a:"#8fdc95"}],island:[stack(29,24,[[2,0,["....ggg...ggg....","..gghhgg.gghhgg..",".ghhgggggggggghg.","gghg.d\
dghhgdd.ghg","ggd..gghggggg..dd","gd..gghdbkbdhgg.d","g...ghd.kbbkdhg..","....gd...tn..gd..","....g....tn...d..",".........tn......","........ttn......","........tn.......","......\
..tn.......",".......ttn.......",".......tn........",".......tn........","......ttn........","......tnn........","......tnn........",".....ttnnn......."]],[17,10,["....p....","..pp\
wpp..",".ppwwwpp.","ppwwwwwpp","p.w.x.w.p","....x....","....x....","....x....","....x....","....x....","....x....","....x...."]],[0,13,["oo...oo","oo...oo",".o...o.","ooooooo","owk\
owko","oooooqq",".o.o.o."]]]),{g:"#35b065",h:"#8be39a",d:"#1f7d4c",b:"#8a5a3b",t:"#c08a55",n:"#8a5a3b",p:"#ff5d7d",w:WHITE,x:"#e8e2d0",o:"#ff7a45",q:"#c9502a",k:INK3},12],toadstool:[
stack(29,21,[[0,7,toadstool()],[15,1,[".........k.k","..yyy.....kk".replace("kk","k."),".yooyy..bbb.","yoyyoyo.bkb.","yoyoyyo.bbb.","yyoooyobbb..",".yyyyobbbb..","bbbbbbbbb..."]]]),
{r:"#e23b45",h:"#ff8a86",s:"#a82236",w:WHITE,v:"#d9d5e6",c:"#fff0cf",d:"#d9b98a",y:"#d99a5a",o:"#a5673a",b:"#a8d87a",k:INK3},14],tophat:[["..khhkkkk..","..khkkkkk..","..khkkkkk..",
"..khkkkkk..","..khkkkkk..","..rrrrrrr..","khhhkkkkkkk"],{k:"#2f2d45",h:"#5c5a7d",r:REDS[1]}],octopus:[["...ppppp....","..phhpppp...",".phhpppppp..",".ppwkppwkpp.",".ppkkppkkpq.","\
.pppppppppq.","pppqppqppqpp","p.pp.pp.pp.p","..p..p...p.."],{p:"#b45ad6",h:"#dda0f2",q:"#8738a8",w:WHITE,k:INK3}],viking:[["w...........w","ww.........ww","vww..hgg..wwv",".vwwhggg\
ywwv.","..vhggggygv..","..gggggyggd..","..yyyyyyyyy..","..dyddyddyd.."],{w:WHITE,v:"#d9cfae",g:"#9aa3b8",h:"#d3daea",y:"#ffc94d",d:"#6a7288"}],santa:[[".....hhr......","...hhrrrrr.\
...","..hrrrrrrrr...",".hrrrrrrsrrr..",".rrrrrrs..rrww","wwwwwwwwww.www","wwwwwwwwwwv.v.",".vwwwwwwvv...."],{h:REDS[2],r:REDS[1],s:REDS[0],w:WHITE,v:FUR[0]}],sailor:[["...wwwwwww..\
.",".wwwwwwwwwww.","wwwwwwwwwwwwv",".wwwwwwwwwwv.","..bbbbbbbbb..","..wwwwwwwwv.."],{w:WHITE,v:"#c9cbe6",b:"#2b3a8c"}],party:[[".....y.....","....yyy....",".....p.....","....ppb...\
.","....ypb....","...pppyb...","...ppyppb..","..yppppyb..","..ppyppppb.",".ppppppyppb"],{y:"#ffd166",p:"#ff7d9c",b:"#c94a6c"}],pirate:[[".....kkkk.....","...kkkwwkkk...","..kkkkwwk\
kkkk.",".kkkkwkkwkkkkk","kkkkkkkkkkkkkk","gkkkkkkkkkkkgg",".ggggggggggg.."],{k:"#2b2d3d",w:WHITE,g:"#ffc94d"}],crown:[["..r.....r.....","..y..y..y.....","y.yy.y.yy.y...","yyyyyyyyy\
yo...","yryybyyryyo...","yyyyyyyyyyo..."].map(q=>q.slice(0,11)),{y:"#ffd45e",o:"#d99a24",r:"#ff5d73",b:"#6cc4ec"}],winter:[[".....ww.....","....wwwv....","...ppppqq...","..hpphpphq\
..",".pppppppppq.",".phpphpphpq.","wwvwwvwwvwwv","wwvwwvwwvwwv"],{w:WHITE,v:"#c9cbe6",p:"#8b62e0",h:"#ffc94d",q:"#5a3fa8"}]};function water(d,f,x,y,k,o={}){let h=Math.round(22*k);if(h<
2)return;let w=o.w||1.5,top=y-h,dark="#4aa8f0",mid="#8fd6ff";still(()=>{part(d,l=>{for(let j=0;j<=h;j++){let r2=w+(j<3?.6:0)+.5*Math.sin((j+f*1.6)*.8);rect(l,Math.round(x-r2),Math.
round(y-j),Math.max(2,Math.round(r2*2)),1)}let q=Math.min(1,h/9);blob(l,[[x-7*q,top+3.5*q],[x-5*q,top-1.4*q],[x,top-3.4*q+Math.sin(f/2)*.7],[x+5*q,top-1.4*q],[x+7*q,top+3.5*q],[x+3*
q,top+1.6*q],[x,top+2.8*q],[x-3*q,top+1.6*q]])},[dark,mid,WHITE],{tidy:!1,ink:"#2a63b8"});for(let j=1;j<h-1;j++)(j+f*2)%7<3&&raw(d,x,y-j,WHITE);if(h>6)for(let i=0;i<6;i++){let t=(f+
i*4)%24/24,s=i%2?1:-1,px=x+s*(6+5*t+i*.5),py=top+2+(h+8)*t*t;py<56&&drop(d,px,py,i%3?mid:WHITE)}})}let fin=(d,P,sx,sy,tx,ty,ramp2,w=6.4)=>{let[a2,b]=B(P,sx,sy),c=a2+tx-sx,e2=b+ty-sy,
r2=Math.hypot(c-a2,e2-b)||1,k=Math.max(1,r2/13),X=a2+(c-a2)/k,Y=onFloor(P)?Math.min(54.6,b+(e2-b)/k):b+(e2-b)/k,nx=-(Y-b)/r2,ny=(X-a2)/r2;return part(d,l=>curve(l,[[a2,b],[a2+(X-a2)*
.4+nx*-1.6,b+(Y-b)*.4+ny*-1.6],[a2+(X-a2)*.75+nx*-1,b+(Y-b)*.75+ny*-1],[X,Y]],w,2.6),ramp2)},tusk=(d,P)=>{let side=clamp2(P.face/.42,-1,1),E=(90-38*side-12*clamp2((P.face-.42)/.58))*
DEG+P.lean*DEG,[x,y]=turned(P,0,35.4-P.mouth*1.2,17),n=15+2*Math.abs(side),u=-Math.cos(E),v=-Math.sin(E),X=x+u*n,Y=y+v*n;part(d,l=>poly(l,[[x-v*2.5-u,y+u*2.5-v],[X-v*.5,Y+u*.5],[X+
v*.5,Y-u*.5],[x+v*2.5-u,y-u*2.5-v]]),["#d9bd80","#f8ecc8","#fffaf0"],{tidy:!1});for(let q of[.12,.36,.6]){let r2=1.9*(1-q),a2=x+u*n*q,b=y+v*n*q;line2(d,a2-v*r2-u*.8,b+u*r2-v*.8,a2+
v*r2+u*.8,b-u*r2+v*.8,"#c09a52",1)}},seat=(s,x,y)=>{let[u,v]=at(x,y).map(Math.round),top=0,n=0;for(let i=-3;i<=3;i++)for(let j=-9;j<9;j++)if(s[(v+j+20)*104+u+i+16]){top+=j,n++;break}
return n?y+top/n+1.4:y},SUITS={ginger:[["#8f5226","#c67f42","#e8b078"],["#a9652f","#d99a5c"],["#7d4620","#a96a34"],"#c67f42"],firework:[["#141843","#262c6e","#4a55b4"],["#39439a","\
#5460c0"],["#10143a","#1e2459"],"#4a55b4","#ffffff"],egg:[["#d9829f","#ffb8d0","#ffe0ea"],["#f3dcc8","#fffaf0"],["#b9688a","#e798b6"],"#ffe0ea"],bones:[["#14151f","#2a2c3f","#4b4e6\
a"],["#1c1d2b","#232536"],["#10111a","#1e2030"],"#2a2c3f"],giant:[["#2f7a35","#58b947","#a5e07a"],["#6cc255","#8fd873"],["#28682e","#469c3b"],"#7fd05f"],get sub(){return SUB}},BONE="\
#f4f3e2",BONE2="#b9bca6",bone=(d,s,pts,w=2)=>{for(let[c,k]of[[BONE2,1],[BONE,0]])only2(d,s,l=>{for(let i=1;i<pts.length;i++)line2(l,pts[i-1][0],pts[i-1][1]+k,pts[i][0],pts[i][1]+k,
c,w)})};function skeleton(d,P,s,q){let S=[[43,31.6],[47,34],[51,38.4],[54.4,43.6]];S.forEach(([x,y],i)=>bone(d,s,[[x,y],[x+1.6-i*.3,y+4],[x-.6-i*.5,y+8.6-i],[x-4.4-i*.3,y+12-i*1.6]].
map(([u,v])=>B(P,u,v)),2)),bone(d,s,[[39,30],...S].map(([x,y])=>B(P,x,y)),2);for(let[x,y]of[[58,47.6],[61.6,47],[64,43.6],[65.4,39.6]]){let[u,v]=swing(P,x,y);only2(d,s,l=>{ell(l,u,
v+.8,2,1.7,BONE2),ell(l,u,v,2,1.5,BONE)})}bone(d,s,[q(0,0),q(-4.4,-3),q(-6.4,-8)]),bone(d,s,[q(0,0),q(5,-3),q(10,-6.6)]);let skull=layer(),c=P.face,R=(a2,y)=>turned(P,clamp2(a2,c*62-
86,c*62+86),y,17.6).slice(0,2);only2(skull,s,l=>blob(l,[R(-52,42),R(-46,35.6),R(-20,32.4),R(20,32.4),R(46,35.6),R(52,42),R(40,45.6),R(30,50.4),R(0,51.4),R(-30,50.4),R(-40,45.6)],BONE));
for(let i=0;i<8320;i++)skull[i]&&(d[i]=!skull[i+104]||!skull[i+1]?BONE2:BONE);let[n,m]=R(0,43.6);if(only2(d,skull,l=>{rect(l,n-1.5,m,1,2,INK3),rect(l,n+1.5,m,1,2,INK3)}),P.mouth<.12)
for(let a2=-28;a2<=28;a2+=8){let[x,y]=R(a2,46.8);only2(d,skull,l=>rect(l,x,y,1,3,INK3))}if(P.mouth<.12)for(let a2=-32;a2<=32;a2+=2){let[x,y]=R(a2,47.8);only2(d,skull,l=>rect(l,x,y,
1,1,INK3))}}let paw=(d,P)=>{let k=1-clamp2(P.face/.42),[a2,b]=B(P,43+4*k,48.6),x=a2+9.4-k+P.n1x,y=Math.min(onFloor(P)?53.6:99,b+5.8+P.n1y);for(let[u,v]of[[0,0],[-3.6,.4]])line2(d,a2+
1,b+1,lerp3(a2,x,.8)+u,lerp3(b,y,.8)+v,BONE,1);ell(d,a2+.6,b+.4,1.5,1.4,BONE)},burst=(d,s,x,y,c,n,f)=>only2(d,s,l=>{for(let i=0;i<8;i++){let a2=i*TAU2/8,r2=i%2?n*.8:n,on=(Math.floor(
f/3)+i)%4;for(let k=1.6;k<r2;k+=.8)rect(l,x+Math.cos(a2)*k,y+Math.sin(a2)*k,1,1,k>r2-1.4&&!on?WHITE:c)}rect(l,x,y,1,1,WHITE)}),sparkler=(d,q,f)=>{for(let[x,y,t]of[[-8.6,-11,0],[12.6,
-9.4,5]]){let[u,v]=q(x,y);ell(d,u,v,1.5,1.5,"#fff6c9");for(let i=0;i<9;i++){let k=(f+t+i*5)%12/12,a2=i*2.4+t,r2=2+5*k;rect(d,u+Math.cos(a2)*r2,v+Math.sin(a2)*r2+2*k*k,1,1,k<.35?WHITE:
k<.7?"#ffd34d":"#ff8b3d")}}},arrow=(d,P,f)=>{let[x,y]=B(P,24,35),a2=P.lean*DEG,c=Math.cos(a2),n=Math.sin(a2),q=(u2,v2)=>[x+u2*c-v2*n,y+u2*n+v2*c];part(d,l=>line2(l,...q(0,0),...q(-10,
-12),1,2),GOLD2,{tidy:!1}),part(d,l=>blob(l,[[-7,-9],[-14,-8.6],[-17,-12],[-14.6,-15.4],[-12,-14.8],[-12.4,-18],[-8.6,-19.8],[-5.6,-16.6]].map(([u2,v2])=>q(u2,v2))),["#c2375a","#ff\
5d7d","#ffc0cf"],{tidy:!1});let[u,v]=at(...q(-3,-14)).map(Math.round);still(()=>{for(let t of[0,1]){let k=(f+t*24)%48/48;k>.06&&k<.9&&art(d,u+t*5+Math.round(Math.sin(f/6+t*3)),v-Math.
round(k*12),k<.7?["h.h","hhh",".h."]:["...","h.h",".h."],{h:"#ff8fa8"})}})},wing=(d,P,f,far)=>{let[x,y]=B(P,far?43:47,far?31:37),a2=(far?14:0)*DEG+P.lean*DEG+Math.sin(f/5)*11*DEG,c=Math.
cos(a2),n=Math.sin(a2),q=(u,v)=>[x+u*c-v*n,y+u*n+v*c];if(part(d,l=>blob(l,[q(-2.6,2),q(-3.4,-6),q(-.6,-13),q(5,-17),q(12,-17.4),q(10.6,-13),q(12,-11),q(9,-8.4),q(9.6,-5.6),q(6,-3.6),
q(5.4,0),q(2,2.6)]),far?["#a9b3d8","#d5dcf2","#e9edfb"]:["#c3cbe8","#ffffff","#ffffff"],{tidy:!1}),!far)for(let[u,v,U,V]of[[2,-9,8.6,-12],[2,-5.4,7,-7.6],[1.6,-2,4.4,-3]])line2(d,...q(
u,v),...q(U,V),"#c3cbe8",1)};function meadow(d,P,f,hat){let top=x=>{for(let i=1;i<8;i++){let[a2,b]=SHAPE[i],[c,e2]=SHAPE[i+1];if(x>=a2&&x<=c)return lerp3(b,e2,(x-a2)/(c-a2))}return 30},
tall=x=>!(hat&&x<43);for(let x=21;x<56;x+=2.4)if(tall(x)){let[u2,v2]=B(P,x,top(x)+1),h=2.4+x*7%3,w=Math.sin(f/8+x)*.6;line2(d,u2,v2,u2+w-.6,v2-h,x*5%2>1?"#23804a":"#4cc46b",1)}[[23.6,
7,"#ffffff",0],[29.4,10,"#ff6b8a",1],[35.6,7.4,"#ffd34d",0],[41,11,"#c79bff",0],[47,7.6,"#ff8b3d",1],[52.4,8.6,"#ffffff",0]].forEach(([x,h,c,t])=>{if(!tall(x))return;let[u2,v2]=B(P,
x,top(x)+1),X=u2+Math.sin(f/8+x)*.8+(x-38)*.07,Y=v2-h;line2(d,u2,v2,X,Y+1,"#23804a",1),t?part(d,l=>poly(l,[[X-2.6,Y-3],[X-1,Y-1.6],[X,Y-3.4],[X+1,Y-1.6],[X+2.6,Y-3],[X+2.4,Y+1],[X,
Y+2.4],[X-2.4,Y+1]]),[c,c,"#ffd0c9"],{tidy:!1}):(part(d,l=>{for(let i=0;i<5;i++)ell(l,X+Math.cos(i*TAU2/5-1.57)*2,Y+Math.sin(i*TAU2/5-1.57)*2,1.4,1.4)},[c,c,c],{tidy:!1}),rect(d,X-
.5,Y-.5,2,2,c==="#ffd34d"?"#d9703a":"#ffc94d"))});let[u,v]=at(...B(P,48,20)).map(Math.round);still(()=>inked(d,u+Math.round(5*Math.sin(f/11)),v-7+Math.round(3*Math.sin(f/5.5)),Math.
floor(f/2)%2?[".ww..",".wwv.","ykyky","ykyky"]:[".....","vwwv.","ykyky","ykyky"],{y:"#ffd34d",k:INK3,w:"#ffffff",v:"#cfe8ff"}))}let SUB=[["#d18f1c","#ffc93c","#ffe78f"],["#a82a3c",
"#e0465a"],["#a86f14","#dfa52a"],"#ffc93c"],plug=l=>{let seen=new Uint8Array(l.length),flood=i=>{let q=[i],out=0;seen[i]=1;for(let h=0;h<q.length;h++){let c=q[h],x=c%104,y=c/104|0;
(!x||!y||x===103||y===79)&&(out=1);for(let[n,ok]of[[c-1,x],[c+1,x<103],[c-104,y],[c+104,y<79]])ok&&!seen[n]&&!l[n]&&(seen[n]=1,q.push(n))}return out?null:q};for(let i=0;i<8320;i++)
!l[i]&&!seen[i]&&flood(i)?.forEach(c=>{l[c]=1})};function figure(d,P,o={}){let high=-16+Math.max(0,P.lean||0);P.tail<high&&Math.abs(P.rot)<.8&&(P.tail=high+(P.tail-high)*.3),P.dx=Math.
round(P.dx),P.dy=Math.round(P.dy);let f=o.f||0,on=P.big?["giant"]:wears(o),own3=COLOURS3[o.colour]||COLOURS3.blue,[SKIN,[BS,BB],FAR,SPOT,EYE=INK3]=SUITS[on.find(k=>SUITS[k])]||own3,
sub=on.includes("sub"),big=on.includes("giant"),hat=P.nohat||big?null:hatOf(o);if(o.behind?.(d),sub&&inAll(P,()=>{let[x,y]=B(P,31,30);part(d,l=>{poly(l,[[x-1.5,y+3],[x-1.5,y-9],[x+
1.5,y-9],[x+1.5,y+3]]),poly(l,[[x-5,y-11],[x+2,y-11],[x+2,y-7.4],[x-5,y-7.4]])},GREY,{tidy:!1}),part(d,l=>poly(l,[[x-6.4,y-11],[x-4.6,y-11],[x-4.6,y-7.4],[x-6.4,y-7.4]]),["#4aa8f0",
"#a9dcf7",WHITE],{tidy:!1})}),P.sp>.05){let[x,y]=hole(P);water(d,f,x,y,P.sp,{w:P.jet||1.5})}inAll(P,()=>{let e2=P.eye||"calm";on.includes("cupid")&&wing(d,P,f,1),fin(d,P,22.6,48,18+
P.n2x,54.4+P.n2y,FAR,5.6);let tail=l=>curve(l,[B(P,47,45),swing(P,58,50.5),swing(P,65,46),swing(P,66,34)],17*(1-P.sq*.6),4.6),fq=(x,y)=>{let c=(P.tail+P.fluke)*DEG,a2=Math.cos(c),s2=Math.
sin(c),[u,v]=swing(P,66,34);return[u+x*a2-y*s2,v+x*s2+y*a2]},q=fq,fl=l=>{blob(l,[q(-2.6,3),q(-6.4,.4),q(-9.4,-5),q(-9.6,-10.4),q(-6.4,-10.8),q(-2.6,-5.6),q(1,-3.4),q(6,-6),q(11.4,-9.6),
q(13,-6.8),q(9.4,-.4),q(3,3)])},low=l=>{if(onFloor(P))for(let i=7904;i<l.length;i++)l[i]=null},pts=SHAPE.map(([x,y])=>B(P,x,y)),b=clamp2(P.mouth,0,1.6),side=clamp2((Math.abs(P.face)-
.3)/.4),dir=Math.sign(P.face)||1,s=part(d,l=>{fl(l),tail(l),blob(l,pts),low(l),plug(l)},SKIN,{n:2}),cx2=36.4-9.5*P.face,belly=layer(),jaw=turned(P,0,46.6);blob(belly,[B(P,cx2-13,50),
B(P,cx2-10,46.6),B(P,cx2-2,45),B(P,cx2+8,45.6),B(P,cx2+13.6,49.6),B(P,cx2+14.6,57),B(P,cx2+9,60),B(P,cx2-9,60),B(P,cx2-13.4,55)]);for(let i=0;i<s.length;i++)s[i]&&belly[i]&&(d[i]=!s[i+
104]||!s[i+208]||!s[i+1]?BS:BB);if(o.colour==="orca"&&!sub)for(let a2 of[66,-66]){let[x,y,z]=turned(P,a2,34.4,16.4);z>.15&&only2(d,s,l=>ell(l,x,y,3.8*Math.max(.45,z),1.9,WHITE))}for(let[
x,y]of o.colour==="orca"||sub?[]:[[45,33],[48,35],[46,37],[52,41]]){let[u,v]=B(P,x,y);rect(d,u,v,1,1,SPOT),o.colour==="abyss"&&rect(d,u,v,2,1,SPOT)}{let[x,y]=B(P,40,28.2);(!P.lean||
Math.abs(P.lean)<40)&&rect(d,x-1.5,y+.4,3,1,SKIN[0])}let area=(pts2,c)=>only2(d,s,l=>poly(l,pts2.map(([x,y])=>B(P,x,y)),c)),recolour=(draw3,ramp2,not)=>{let a2=layer(),b2=layer();draw3(
a2),not&&not(b2);for(let i=0;i<d.length;i++)if(a2[i]&&!b2[i]){let k=SKIN.indexOf(d[i]);k>=0&&(d[i]=ramp2[k])}};if(big){recolour(tail,["#5d34a0","#7a49c4","#a57be6"],l=>{fl(l),blob(
l,[[18,43],[20,30],[34,26],[46,29],[51,36],[50,45],[54,50],[49,57],[20,57]].map(([x,y])=>B(P,x,y)))});for(let[x,y]of[[30,52],[38,53]]){let[u,v]=B(P,x,y);only2(d,s,l=>rect(l,u,v,4,1,
"#58b947"))}}let top=(y0,amp,step)=>l=>{let p=[];for(let x=8;x<=60;x+=step/2)p.push(B(P,x,y0(x)+(Math.round((x-8)/(step/2))%2?amp:0)));poly(l,[...p,B(P,60,6),B(P,8,6)])};if(on.includes(
"egg")){recolour(fl,["#c98a1b","#ffd45e","#fff0ae"]),recolour(l=>{for(let y of[41,47])poly(l,[swing(P,57.6,y),swing(P,74,y),swing(P,74,y-3),swing(P,57.6,y-3)])},["#3a9f98","#7fe0cf",
"#c9f7ea"]);let band=(y0,y1,a2,c)=>recolour(top(()=>y1,a2,7),c,l=>{top(()=>y0,a2,7)(l),tail2(l)}),tail2=l=>poly(l,[swing(P,58,58),swing(P,80,58),swing(P,80,16),swing(P,58,16)]);band(
6,31,0,["#7a55b8","#b48cf0","#dcc6ff"]),band(31,32.2,0,[WHITE,WHITE,WHITE]),band(33,35,2.4,["#c98a1b","#ffd45e","#fff0ae"]),band(45.6,49.4,0,["#3a9f98","#7fe0cf","#c9f7ea"]),band(51.6,
60,1.6,["#7a55b8","#b48cf0","#dcc6ff"]);for(let x of[47,53]){let[u,v]=B(P,x,x>50?42:40);only2(d,s,l=>ell(l,u,v,1.6,1.6,WHITE))}for(let x of[26,32,38,44,50]){let[u,v]=B(P,x,29.4);only2(
d,s,l=>rect(l,u,v,2,2,"#ffe0ea"))}}if(on.includes("firework"))for(let[x,y,c,n,t]of[[49,38,"#ff6b8a",5,0],[27,31.4,"#ffd34d",3.6,3],[40.6,33.6,"#6ff0d8",4,6],[61,48,"#ffd34d",3.6,5],
[53,48,"#c79bff",3.4,9]])burst(d,s,...x>57?swing(P,x,y):B(P,x,y),c,n,f+t);if(on.includes("ginger")){let off=l=>poly(l,[[57.4,-30],[95,-30],[95,70],[57.4,70]].map(([x,y])=>B(P,x,y))),
ice=["#cfd6ea",WHITE,WHITE];recolour(top(x=>32.6+(x>44?(x-44)*.8:0),3,8),ice,l=>{off(l),fl(l)});let icing=(n,fn)=>only2(d,s,l=>{for(let i=0;i<n;i++)line2(l,...fn(i),...fn(i+1),WHITE,
1)});icing(12,i=>swing(P,60.6+i*.95,45+(i%2?2.4:0))),icing(12,i=>swing(P,60.6+i*.95,40.4+(i%2?2.4:0))),icing(6,i=>fq(-1.6-i*1.1,-1-i*1.5)),icing(6,i=>fq(1.4+i*1.6,-.6-i*.8));for(let a2=66;a2<=
102;a2+=12){let[x,y,z]=turned(P,a2,44.4-1.4*Math.cos(a2*DEG),19);z>.1&&P.mouth<.5&&only2(d,s,l=>rect(l,x,y,2,1,WHITE))}for(let[x,y,c]of[[50,43,"#e8465a"],[54.4,47.4,"#46b06a"]]){let[
u,v]=B(P,x,y);only2(d,s,l=>{ell(l,u,v,1.7,1.7,c),rect(l,u-1,v-1,1,1,WHITE)})}}if(on.includes("bones")&&skeleton(d,P,s,fq),on.includes("meadow")&&recolour(l=>{top(x=>32+(x>44?(x-44)*
.75:0),2.6,4)(l)},["#23804a","#4cc46b","#a5ee9a"],l=>poly(l,[[57.4,-30],[95,-30],[95,70],[57.4,70]].map(([x,y])=>B(P,x,y)))),hat==="island")for(let[k,c]of[[33.4,["#c99a4a","#f6d88c",
"#fff0bd"]],[34.8,["#7fd0f0","#d4f6ff",WHITE]]])recolour(top(x=>k+(x>42?(x-42)*.4:0),1.5,9),c,l=>poly(l,[[50,-30],[90,-30],[90,60],[50,60]].map(([x,y])=>B(P,x,y))));let mouth2=layer();
{let wide=b>.12?lerp3(12,48,clamp2(b/.8)):20,up=b*3.4,deep=1.2+b*6,N4=12,lip=(a2,y)=>{let t=clamp2(a2,P.face*62-88,P.face*62+88);return turned(P,t,y,18.6).slice(0,2)},sag=i=>Math.sqrt(
Math.max(0,Math.sin(Math.PI*i/N4))),shape=(g,l,c)=>{let p=[];for(let i=0;i<=N4;i++)p.push(lip((i/N4*2-1)*(wide+g*3),46.6-up*sag(i)-g));for(let i=N4;i>=0;i--)p.push(lip((i/N4*2-1)*(wide+
g*3),Math.min(55,46.6+deep*sag(i))+g));poly(l,p,c)};if(b>.12){if(only2(d,s,l=>shape(1,l,INK3)),only2(mouth2,s,l=>shape(0,l,"#7b2340")),mouth2.forEach((c,i)=>{c&&(d[i]=c)}),b>.45){let[
x,y]=lip(4,Math.min(55,46.6+deep));only2(d,mouth2,l=>ell(l,x,y,wide*.13,1+b*1.3,"#ff8fa3"))}}else(P.smile||b>.02)&&only2(d,s,l=>{for(let a2=-wide;a2<=wide;a2+=2){let[x,y]=lip(a2,P.
smile&&Math.abs(a2)>wide-5?46.2:47.2);rect(l,x,y,1,1,INK3)}})}if(o.held){let t=layer();o.held(t);for(let i=0;i<t.length;i++)t[i]&&(!s[i]||mouth2[i]||o.lip)&&(d[i]=t[i])}if(sub){for(let[
x,y]of[[44,34],[48,39],[51,44],[52,50]]){let[u,v]=B(P,x,y);only2(d,s,l=>rect(l,u,v,2,2,SKIN[0]))}for(let a2 of eyeAt(P)){let[x,y,z]=turned(P,a2,eyeY(P));z>.12&&only2(d,s,l=>{let w=Math.
max(.6,z);ell(l,x,y+.4,5.6*w,5.6,NAVY),ell(l,x,y+.4,4.8*w,4.8,"#9aa3b8"),ell(l,x,y+.4,3.8*w,3.8,"#cfeeff")})}}let bare=d.slice();for(let a2 of eyeAt(P)){let[x,y,z]=turned(P,a2,eyeY(
P));z>.12&&only2(d,s,l=>eye(l,x,y,e2,P,a2>0?1:-1,EYE,z,SKIN))}if(big&&!["wide","happy","x","shut","love"].includes(e2))for(let a2 of eyeAt(P)){let[x,y,z]=turned(P,a2,eyeY(P));z>.12&&
only2(d,s,l=>line2(l,x-3*z,y-(a2>0?3:4),x+3*z,y-(a2>0?4:3),INK3,1))}if(P.shades){let n=P.shades,y=B(P,30,39)[1]-9*(1-n),l=eyeAt(P).map(a2=>turned(P,a2,41)),[p,q2]=[l[0][0],l[1][0]];
rect(d,Math.min(p,q2)-3,y,Math.abs(p-q2)+7,1,INK3);for(let[x,,z]of l)z>0&&part(d,m=>poly(m,[[x-3,y],[x+4,y],[x+3,y+4.4],[x-2,y+4.4]]),["#23253a","#3a3e5c","#9fd4ff"],{tidy:!1})}if(on.
includes("snorkel")&&(mask(d,P,dir,EYE,bare),d.length=8320),big){let x0=2-3*P.face;part(d,l=>poly(l,[[20,33.4],[20,29],[24,25],[27,26],[30,21.6],[34,24.6],[38,21],[41,25],[46,24],[
45,29],[49,30.4],[43,30.4],[40,33],[36,30],[32,33.4],[28,30.4],[24,34]].map(([x,y])=>B(P,x+x0,y))),["#141a26","#26304a","#4b587a"],{tidy:!1})}if(on.includes("cupid")&&(wing(d,P,f,0),
arrow(d,P,f)),on.includes("ginger"))for(let[x,y,c]of[[25.6,30,["#a82a3c","#e8465a","#ff9aa6"]],[33,27.6,["#2c7a4b","#46b06a","#a8e8b0"]],[40.6,28.2,["#c98a1b","#ffc94d","#fff0b0"]],
[47.6,31.6,["#7a49c4","#a57be6","#dcc6ff"]]]){let[u,v]=B(P,x,y+1.4),a2=P.lean*DEG,n=Math.sin(a2),k=Math.cos(a2);part(d,l=>blob(l,[[-3.4,0],[-3,-3.4],[-1.2,-5.8],[1.2,-5.8],[3,-3.4],
[3.4,0],[0,.8]].map(([p,q2])=>[u+p*k-q2*n,v+p*n+q2*k])),c,{tidy:!1})}on.includes("meadow")&&meadow(d,P,f,hat||o.colour==="narwhal"),on.includes("firework")&&sparkler(d,fq,f);let horn=o.
colour==="narwhal"&&!on.some(k=>SUITS[k]);if(hat){let[x,y0]=B(P,33-1.5*P.face+(horn?9-3.6*clamp2(P.face/.42):0),29.6),y=Math.abs(P.rot)<.02?seat(s,x,y0):y0,h=P.hat*24,[u,v]=at(x,y-
h),g=HATS[hat],put22=()=>inked(d,u-(g[2]??6),v-g[0].length+2,g[0],g[1]);M[0]<.85?inked(d,x-(g[2]??6),y-h-g[0].length+2,g[0],g[1]):still(put22)}horn&&tusk(d,P);let under=d.slice(7904);
if(on.includes("scarf")){let a2=swing(P,63.4,43),t=P.tail*DEG;inFrame(a2[0],a2[1],t,0,0,()=>{part(d,l=>poly(l,[[1,2],[5,1],[8-P.vx,8-P.vy],[4-P.vx,9-P.vy]]),SCARF,{tidy:!1}),part(d,
l=>poly(l,[[-5,-2.4],[6,-1],[6,3],[-5,1.6]]),SCARF,{tidy:!1});for(let i of[-3,0,3])rect(d,i,-1+(i>0?1:0),1,2,GOLD2[1])})}if(on.includes("monocle")){let[x,y,z]=turned(P,eyeAt(P)[0],
eyeY(P));if(z>.12){let[u,v]=B(P,40,53);line2(d,x+3,y+3,lerp3(x,u,.5)+3,lerp3(y,v,.5)+2,GOLD2[1],1),line2(d,lerp3(x,u,.5)+3,lerp3(y,v,.5)+2,u,v,GOLD2[1],1);for(let i=0;i<40;i++){let a2=i*
TAU2/40;rect(d,x+.4+Math.cos(a2)*4.4*Math.max(.7,z),y+.4+Math.sin(a2)*4.4,1,1,a2>3&&a2<5?GOLD2[2]:GOLD2[1])}}}if(on.includes("ring")){let a2=swing(P,62.4,43.6);inFrame(a2[0],a2[1],
P.tail*DEG,0,0,()=>{part(d,l=>blob(l,[[-8.4,-2],[-7,-4.6],[0,-3],[7,-3.6],[8.6,-.6],[7,2.4],[0,3.4],[-7,1.6]]),["#c9cbe6","#ffffff","#ffffff"],{tidy:!1});for(let i of[-6,0,5.4])poly(
d,[[i-1,-2.6],[i+1.6,-2.4],[i+1.6,1.8],[i-1,1.8]],REDS[1])})}if(on.includes("flowers")){let a2=swing(P,63,43.4);inFrame(a2[0],a2[1],P.tail*DEG,0,0,()=>{part(d,l=>poly(l,[[-6,-1.6],
[6,-.6],[6,1.6],[-6,.8]]),GREEN,{tidy:!1}),[[-7.4,-.8,"#ff9db0"],[-2.6,.6,WHITE],[2.4,.8,"#ffd166"],[7,.2,"#c79bff"]].forEach(([x,y,c])=>{part(d,l=>ell(l,x,y,2.6,2.6),[c,c,c],{tidy:!1}),
rect(d,x,y,1,1,c==="#ffd166"?"#f0703a":"#ffc94d")})})}if(on.includes("balloons")){let a2=swing(P,63.4,43);inFrame(a2[0],a2[1],P.tail*DEG,0,0,()=>{part(d,l=>poly(l,[[-5,-1.8],[5.4,-.8],
[5.4,1.4],[-5,.6]]),REDS,{tidy:!1})});let[u,v]=at(...a2).map(Math.round),sink=1.5*Math.max(0,v-50),top2=Math.max(-7,v-26),HEART=["..rr...rr..",".rhhr.rrrr.","rhhrrrrrrrs","rhrrrrrr\
rrs","rrrrrrrrrrs",".rrrrrrrrs.","..rrrrrrs..","...rrrrs...","....rrs....",".....r.....","....sss...."];still(()=>[[-7,1,0,["#ff9db5","#ffd9e2","#d9607f"]],[13,2,2,["#fff3f5","#fff\
fff","#e3b4c2"]],[4,-7,4,["#ff4d70","#ffb3c4","#b82a4d"]]].forEach(([p,q2,t,[r2,h,s2]])=>{let x=clamp2(u+p+Math.round(wave(f+t*5,2))-Math.round(P.tail*.06),-9,81),y=top2+q2+sink;for(let i=0;i<=
12;i++){let k=i/12,w=Math.sin(k*Math.PI*2)*.8;line2(d,lerp3(u,x,k)+w,lerp3(v-1,y+7,k),lerp3(u,x,k)+w,lerp3(v-1,y+7,Math.min(1,k+.09)),"#7f84a3",1)}inked(d,x-5,y-6,HEART,{r:r2,h,s:s2})}))}
if(on.includes("bow")){let a2=swing(P,63.4,43);inFrame(a2[0],a2[1],P.tail*DEG,0,0,()=>{part(d,l=>{poly(l,[[0,0],[-7,-4.4],[-7,3.6]]),poly(l,[[0,0],[7,-4.4],[7,3.6]])},REDS,{tidy:!1}),
part(d,l=>ell(l,0,-.2,1.8,1.8),REDS,{tidy:!1})})}onFloor(P)&&under.forEach((c,i)=>{d[7904+i]=c}),o.onHim?.(d,P);{let q2=9*(1-clamp2(P.face));if(fin(d,P,43+4*(1-clamp2(P.face/.42)),
48.6,52.4+3*(1-clamp2(P.face/.42))+P.n1x,54.4+P.n1y,SKIN,7),on.includes("bones")&&paw(d,P),on.includes("ginger")){let k=1-clamp2(P.face/.42),[a2,b2]=B(P,43+4*k,48.6),x=52.4-43+3*k-
4*k+P.n1x,y=5.8+P.n1y,e3=onFloor(P)?Math.min(b2+y,54):b2+y;for(let q3 of[.5,.72]){let u=lerp3(a2,a2+x,q3),v=lerp3(b2,e3,q3),n=Math.hypot(x,e3-b2)||1,p=-(e3-b2)/n*2,w=x/n*2;line2(d,
u-p,v-w,u+p,v+w,WHITE,1)}}}o.over?.(d,P)});for(let i=0;i<d.length;i++)d[i]===INK3&&(d[i]=NAVY)}let SCARF=["#5a3fa8","#8b62e0","#b496f5"];function mask(d,P,dir,EYE,bare){let l=eyeAt(
P).map(a3=>turned(P,a3,eyeY(P)+1.2)),xs=l.filter(p=>p[2]>0).map(p=>p[0]),a2=Math.min(...xs)-4-(xs.length<2&&dir>0?3:0),b=Math.max(...xs)+4+(xs.length<2&&dir<0?3:0),y=l[0][1],t=B(P,
50,34);P.face>.3&&(line2(d,b,y-1,t[0],t[1]+2,INK3,1),line2(d,b,y,t[0],t[1]+3,REDS[1],1));let e2=d.slice(),box=(m,x,y2,w,h)=>Math.abs(P.rot)<.02?rect(m,x,y2,w,h):poly(m,[[x-.5,y2-.5],
[x+w-.5,y2-.5],[x+w-.5,y2+h-.5],[x-.5,y2+h-.5]]);part(d,m=>box(m,a2,y-4,b-a2+1,9),REDS,{tidy:!1});let st=Math.abs(P.rot)<.02?1:.5;for(let v=Math.round(y-3);v<=y+3;v+=st)for(let u=Math.
round(a2)+1;u<Math.round(b);u+=st){let[p,q]=at(u,v).map(Math.round),i=(q+20)*104+p+16;e2[i]!==bare[i]&&(e2[i]===INK3||e2[i]===WHITE||e2[i]===EYEGLOW)?d[i]=EYE===INK3||P.eye==="wide"?
e2[i]:INK3:d[i]=Math.round(u+v)%9<2?"#e6f7ff":"#a9dcf7"}let s=P.face<.3?b+2:b+1;if(part(d,m=>box(m,s,y-12,3,17),GOLD2,{tidy:!1}),st===1)rect(d,s,y-12,3,2,REDS[1]);else for(let i=0;i<
3;i++)line2(d,s+i,y-12,s+i,y-11,REDS[1])}let EYEGLOW="#6ff5e4";function eye(d,x,y,e2,P,s,C,z,SKIN){x=Math.round(x)-1,y=Math.round(y);let lx2=clamp2(Math.round(P.lx),-1,1),ly=clamp2(
Math.round(P.ly),-1,1),w=z<.45?2:3,p=l=>{for(let[i,j]of l)put2(d,x+(s>0?i:2-i),y+j,C)},ball=(dx,dy,h)=>{rect(d,x+dx,y-1+dy,w,h,C),C===INK3&&rect(d,x+dx,y-1+dy,1,1,WHITE)};e2==="cal\
m"?ball(lx2,ly,4):e2==="open"?ball(lx2,ly-1,5):e2==="wide"?(part(d,l=>ell(l,x+1,y+.3,3.1,3.4),[WHITE],{tidy:!1}),rect(d,x+lx2+(w>2,0),y-1+ly,2,3,INK3)):e2==="shut"?p([[-1,0],[0,1],
[1,1],[2,1],[3,0]]):e2==="happy"?p([[-1,1],[0,0],[1,-1],[2,0],[3,1]]):e2==="half"?(rect(d,x+lx2,y,w,2,C),rect(d,x-1,y-1,5,1,C)):e2==="mad"?(ball(0,0,3),p([[-2,-4],[-1,-3],[0,-3],[1,
-2]].map(([i,j])=>[3-i-1,j]))):e2==="sad"?(ball(0,0,3),p([[-1,-4],[0,-3],[1,-3],[2,-2]].map(([i,j])=>[i,j]).map(([i,j])=>[i+1,j]))):e2==="x"&&p([[-1,-2],[3,-2],[0,-1],[2,-1],[1,0],
[0,1],[2,1],[-1,2],[3,2]])}let pull=(a2,k,P,m)=>{let wide=bump(k,.06,.3,.7,.9),up=bump(k,0,.2,.3,.5),out=go(k,.3,.82);P.mouth=Math.max(P.mouth,1.5*wide),P.fat=Math.max(P.fat,.05*up),
P.lean=lerp3(P.lean,-3,wide),P.eye=k<.45?"shut":"calm",P.face=Math.max(P.face,bump(k,0,.16,.84,1));let[x,y]=tip(P),[tx,ty]=a2.at;return{x:lerp3(x+13,tx,out),y:lerp3(y+5,ty,go(k,.55,
.9)),size:k<.2?0:1,beak:!0}};Object.assign(ITEMS,{shrimp:(d,x,y)=>{part(d,l=>curve(l,[[x-3,y-1],[x-5,y-8],[x+4,y-9],[x+4,y-3]],3.2,4.6),["#d9603f","#ff8f6b","#ffc2a0"],{tidy:!1}),line2(
d,x+4,y-7,x+1,y-11,"#d9603f"),put2(d,x+4,y-4,INK3);for(let[i,j]of[[-3,-5],[-1,-7],[1,-7]])put2(d,x+i,y+j,"#d9603f")},krill:(d,x,y)=>{for(let[i,j]of[[-3,-8],[0,-9],[3,-8],[-1,-7],[2,
-7]])rect(d,x+i-1,y+j,3,1,"#ff8f6b"),put2(d,x+i-1,y+j-1,"#d9603f");part(d,l=>poly(l,[[x-6,y-6],[x+7,y-6],[x+4,y+.9],[x-3,y+.9]]),BLUE,{tidy:!1}),rect(d,x-4,y-4,9,1,WHITE)},kelp:(d,x,y)=>{
for(let s of[-3,0,3])part(d,l=>curve(l,[[x+s*.5,y],[x+s-3,y-4],[x+s+3,y-7],[x+s*1.2,y-11+Math.abs(s)]],3,1.6),GREEN,{tidy:!1})},sushi:(d,x,y)=>{part(d,l=>rect(l,x-5,y-4,11,5),["#d9\
cfae",PAPER,WHITE],{tidy:!1}),part(d,l=>blob(l,[[x-7,y-4],[x-4,y-8],[x+4,y-8],[x+7,y-4],[x,y-3.4]]),["#d9603f","#ff8f6b","#ffc2a0"],{tidy:!1}),rect(d,x-1,y-7,3,8,"#23352c")},cone:(d,x,y)=>{
part(d,l=>poly(l,[[x-3,y-6],[x+4,y-6],[x+1,y+.9],[x,y+.9]]),["#b9783a","#e6b06a","#f8d9a2"],{tidy:!1}),part(d,l=>ell(l,x+.5,y-9,4,3.6),["#6cb8e8","#a9e0ff",WHITE]),put2(d,x-1,y-10,
"#ff6b8a"),put2(d,x+2,y-8,GOLD2[1])},shell:(d,x,y)=>{part(d,l=>blob(l,[[x-6,y-4],[x-4,y-9],[x,y-10.6],[x+4,y-9],[x+6,y-4],[x+2,y+.9],[x-2,y+.9]]),["#d9798f","#ffb9c6","#ffe6ea"]);for(let i of[
-3,0,3])line2(d,x+i*.3,y-1,x+i,y-8,"#d9798f")},bottle:(d,x,y)=>{part(d,l=>{rect(l,x-5,y-4,9,5),rect(l,x+4,y-3,3,3)},["#4f9f8a","#9fe0cb","#e2fff4"],{tidy:!1}),rect(d,x+7,y-3,2,3,WOOD2[1]),
rect(d,x-3,y-3,6,3,PAPER),rect(d,x-2,y-2,4,1,"#8f8bb8")},boat:(d,x,y)=>{line2(d,x,y-4,x,y-14,WOOD2[0]),part(d,l=>poly(l,[[x+1,y-13],[x+6,y-6],[x+1,y-6]]),REDS,{tidy:!1}),part(d,l=>poly(
l,[[x-1,y-11],[x-1,y-6],[x-5,y-6]]),FUR,{tidy:!1}),part(d,l=>poly(l,[[x-7,y-4],[x+8,y-4],[x+5,y+.9],[x-4,y+.9]]),WOOD2,{tidy:!1})},duck:(d,x,y)=>{part(d,l=>{blob(l,[[x-4,y-5],[x,y-
5],[x+4,y-5],[x+6,y-7],[x+5,y],[x,y+.9],[x-4,y]]),ell(l,x-2,y-7,2.8,2.8)},GOLD2),rect(d,x-7,y-7,3,1,"#f0703a"),put2(d,x-3,y-8,INK3)},starfish:(d,x,y)=>{part(d,l=>poly(l,[0,1,2,3,4,
5,6,7,8,9].map(i=>{let a2=-Math.PI/2+i*Math.PI/5,r2=i%2?2.6:6.4;return[x+.5+Math.cos(a2)*r2,y-4.4+Math.sin(a2)*r2]})),["#d9702b","#ff9d4d","#ffd09a"]),put2(d,x-1,y-5,INK3),put2(d,x+
2,y-5,INK3)},clam:(d,x,y,k=.2)=>{part(d,l=>blob(l,[[x-7,y-4],[x,y-3],[x+7,y-4],[x+4,y+.9],[x-4,y+.9]]),["#8b62e0","#b496f5","#dccfff"],{tidy:!1}),ell(d,x,y-4.6,1.6,1.6,WHITE),part(
d,l=>blob(l,[[x-7,y-5-k*6],[x-4,y-9-k*9],[x,y-10-k*9],[x+4,y-9-k*9],[x+7,y-5-k*6],[x,y-6-k*7]]),["#8b62e0","#b496f5","#dccfff"],{tidy:!1})},umbrella:(d,x,y)=>{line2(d,x,y-10,x,y,WOOD2[1]),
part(d,l=>blob(l,[[x-9,y-9],[x-5,y-14],[x,y-16],[x+5,y-14],[x+9,y-9],[x,y-10]]),REDS)},anchor:(d,x,y)=>part(d,l=>{ell(l,x,y-11,2,2),rect(l,x,y-10,2,10),rect(l,x-3,y-8,7,2),curve(l,
[[x-6,y-4],[x-4,y+1],[x+5,y+1],[x+7,y-4]],2,2)},GREY,{tidy:!1}),pen:(d,x,y)=>{part(d,l=>line2(l,x-5,y,x+3,y-8,1,3),BLUE,{tidy:!1}),rect(d,x-6,y,2,2,INK3)},book:(d,x,y)=>{part(d,l=>rect(
l,x-5,y-6,11,7),["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),rect(d,x-4,y,10,1,PAPER),rect(d,x-2,y-4,5,1,GOLD2[1])},bowl:(d,x,y)=>{part(d,l=>poly(l,[[x-8,y-6],[x+8,y-6],[x+5,y+.9],[x-
5,y+.9]]),REDS,{tidy:!1}),rect(d,x-3,y-3,6,1,WHITE)},gone:()=>{}});let SEA=["#3568b8","#5b9bec","#a9d1ff"],FOAM="#dff5ff",splash2=(d,k,x,w=14,n=10,y=55)=>{if(!(k<0||k>18))for(let i=0;i<
n;i++){let s=(i/(n-1)-.5)*2,late=3*hash(i+11),t=(k-late)/(9+7*hash(i+5));if(t<=0||t>=1)continue;let px=x+s*(w*.5+w*(.4+.6*hash(i+23))*t),py=y-(5+17*hash(i+3)*(1-.4*Math.abs(s)))*arc(
t);drop(d,px,py,i%3?"#8fd6ff":WHITE)}},pool=(d,x,w,k=1,y=56)=>{k<=.05||(ell(d,x,y,w*k,1.9,SEA[0]),ell(d,x,y-.4,w*k*.85,1.1,"#7cc7ff"))},ring=(d,x,y,r2,c="#a9e0ff")=>{let n=Math.max(
8,r2*7|0);for(let i=0;i<n;i++)raw(d,x+Math.cos(i*TAU2/n)*r2,y+Math.sin(i*TAU2/n)*r2,c)},airy=(d,x,y,r2)=>{if(r2<.7)return raw(d,x,y,FOAM);ring(d,x,y,r2,"#a9e0ff"),r2>1.8&&(raw(d,x-
r2*.4,y-r2*.5,WHITE),raw(d,x-r2*.5,y-r2*.2,WHITE))},notes=(d,f,x,y,n=3,dir=-1)=>{for(let i=0;i<n;i++){let k=(f+i*48/n)%48;k<40&&art(d,x+dir*k*.45+Math.sin(k/5)*2,y-k*.5,i%2?[".##",
".#.",".#.","##.","##."]:[".####",".#..#",".#..#","##.##","##.##"],{"#":["#ffd166","#a9e0ff","#ff9db0"][i%3]})}},lines=(d,P,f)=>{let[x,y]=tip(P),n=f%6<3?0:1;for(let[i,j,r2]of[[-4,-8,
[".#","#."]],[-8,-4,["##.","..#"]],[-10,1,["##"]],[-7,6,["..#","##."]]])art(d,x+i-n,y+j,r2,{"#":"#cfc8ff"})},shout3=(d,x,y,t,k,c="#a9e0ff")=>grow(d,k,x+9,y+5,l=>part(l,m=>word(m,x,
y,t,1),[c,c,c],{tidy:!1}));LETTERS.T=["###",".#.",".#.",".#.",".#."],LETTERS.U=["#.#","#.#","#.#","#.#","###"],LETTERS.S=["###","#..","###","..#","###"],LETTERS.P=["###","#.#","###",
"#..","#.."];let BABIES=[[["#3546c4","#4f6bff","#8ea4ff"],"#f7f9ff",INK3],[["#1d2030","#33384c","#5a6180"],WHITE,WHITE],[["#6b7aa6","#9fb0d9","#d6e0f7"],"#eef3ff",INK3],[["#b3bfd6",
"#eaf0fa","#ffffff"],WHITE,INK3],[["#c95574","#f58ba0","#ffc0c9"],"#fff4ef",INK3]],baby=(d,x,y,f=0,o={})=>{let[c,belly,ey]=BABIES[(o.kind||0)%5],s=f%8<4?1:0,u=o.up||0,h=o.walk?s:0,
t=(o.walk?s:f%24<12?0:1)+(o.open?1:0);x=Math.round(x),y=Math.round(y)-u,still(()=>{if(o.jet){let k=clamp2(o.jet),n=Math.round(6*k);for(let j=0;j<n;j++)raw(d,x+1,y-9-h-j,j%2?"#8fd6f\
f":WHITE);if(n>2)for(let[i,j]of[[-2,1],[-1,0],[1,0],[2,1],[3,3],[-3,3]])raw(d,x+1+i,y-9-h-n+j,"#8fd6ff")}let p=part(d,l=>{blob(l,[[x-6,y-3],[x-5,y-7-h],[x,y-8.6-h],[x+4,y-6],[x+6,y-
2.6],[x+3,y+.9],[x-3,y+.9]]),rect(l,x+5,y-5-t,3,4+t),rect(l,x+4,y-7-t,2,2),rect(l,x+8,y-8-t,2,3),rect(l,x+6,y-6-t,3,2)},c,{tidy:!1});for(let v=y-2;v<=y;v++)for(let q=x-6;q<x+2;q++)
p[(v+20)*104+q+16]&&raw(d,q,v,belly);o.kind%5===2&&(line2(d,x-7,y-4-h,x-12,y-7-h,INK3),line2(d,x-7,y-5-h,x-12,y-8-h,PAPER)),o.kind%5===1&&rect(d,x-1,y-6-h,2,1,WHITE),o.open&&rect(d,
x-5,y-2,2,2,"#7b2340"),o.shut?rect(d,x-4,y-4-h,2,1,ey):rect(d,x-4,y-5-h,1,2,ey),o.gear&&o.gear(d,x-2,y-8-h)})},A={},add=(id,group,name,def)=>{A[id]={group,name,len:48,...def}},EGG="\
Easter eggs",pose=(a2,k)=>Object.fromEntries(Object.entries(a2).map(([n,v])=>[n,(REST2[n]||0)+(v-(REST2[n]||0))*k])),breathe=f=>({sq:wave(f,1)>.3?.036:0,tail:5*wave(f,1,.1)}),onHat=o=>hatOf(
o)?{party:9,crown:5,octopus:8,tophat:7,rocket:21,tulip:22,bunny:21,sunhat:17,umbrella:20,witch:23,chick:13,island:24,toadstool:19}[hatOf(o)]??6:wears(o).includes("ginger")?5:0,NEAR2={
n1x:2,n1y:-15},WIDEUP={n1x:2,n1y:-15,n2x:-7,n2y:-13},crawl=(f,v,n,lift)=>{let fn=k=>{k=(k%n+n)%n;let h=n/2;return k<h?[v*(k-h/2),0]:[v*(h/2-(k-h)),-lift*arc((k-h)/h)]},[a2,b]=fn(f),
[c,e2]=fn(f+n/2);return{n1x:a2-3,n1y:b,n2x:c-1,n2y:e2}},settle=r2=>{let m=-99;for(let[x,y]of SHAPE)m=Math.max(m,43+(x-38)*Math.sin(r2)+(y-43)*Math.cos(r2));return LOW-m},jetTop=P=>{
let[x,y]=hole(P);return[x,y-22*P.sp-3]},slapping=(f,...at2)=>{let t=0;for(let s of at2)t+=-26*bump(f,s-7,s-2,s-1,s)+58*bump(f,s-1,s+1,s+4,s+10);return t},slapped=(d,f,...at2)=>{for(let s of at2){
dust(d,f-s,72,5);let k=f-s;if(k>=0&&k<5)for(let[i,j]of[[-9,-5],[0,-9],[9,-6]])raw(d,70+i*(1+k*.15),46+j*(1+k*.15),WHITE)}};add("idle","Waiting","Lies there",{pose:f=>({track:1,...breathe(
f)})}),add("sway","Waiting","Wags his tail",{len:96,pose:f=>{let k=bump(f,10,18,70,82);return{...breathe(f),tail:16*Math.sin(TAU2*f/24)*k,face:REST2.face-.85*bump(f,24,32,58,66),eye:f>
25&&f<29||f>59&&f<63?"shut":"calm"}}}),add("stare","Waiting","Looks at you",{len:96,pose:f=>{let k=bump(f,6,16,80,92);return{...breathe(f),face:REST2.face*(1-k),eye:f>28&&f<31||f>60&&
f<63?"shut":k>.5?"open":"calm",lean:4*bump(f,40,48,70,78)}}}),add("quiet","Waiting","Holds his breath",{len:96,pose:f=>{let k=bump(f,4,16,74,82),o=bump(f,78,81,86,90);return{fat:.07*
k,sq:.05*o,mouth:.22*o,eye:k>.3?"shut":"calm",tail:3*wave(f/2,1)}},fx:(d,f,P)=>{let[x,y]=tip(P),k=f-80;k>0&&k<15&&airy(d,x-3-k*.3,y-k*1.1,1.2+k*.06)}}),add("spout","Small moments",
"Blows a fountain",{len:64,once:1,pose:f=>{let a2=bump(f,2,12,14,17),k=bump(f,15,21,46,56);return{fat:.06*a2,sq:.08*a2-.05*k,sp:k*(1+.06*wave(f,5)),tail:-14*k,mouth:0,smile:k>.5,eye:a2>
.4?"shut":k>.3?"happy":"calm"}}});let COIN2=["..kkkkk..",".khhhyyk.","khyyyyydk","khydydydk","khyyyyydk","kyydddydk","kyyyyyydk",".kyyyddk.","..kkkkk.."],PENNY={k:"#6d3f17",h:"#fff\
1a8",y:"#ffd34d",d:"#d99526"},coin=(d,x,y,w=1)=>{let n=Math.max(1,Math.round(4*Math.abs(w)));for(let j=0;j<9;j++)for(let i=-n;i<=n;i++){let k=COIN2[j][n===4?i+4:Math.abs(i)===n?i<0?
COIN2[j].search(/k/):COIN2[j].lastIndexOf("k"):Math.round(i/n*4)+4];PENNY[k]&&raw(d,Math.round(x)+i,Math.round(y)-4+j,PENNY[k])}};add("coin","Small moments","Finds a coin in his fo\
untain",{len:52,once:1,keep:1,pose:f=>{let a2=bump(f,1,8,10,13),k=bump(f,11,15,22,28);return{fat:.07*a2,sq:.09*a2-.05*k+.04*bump(f,33,35,35,38),sp:k,tail:-12*k,eye:a2>.4?"shut":f>12&&
f<36?"wide":f>38&&f<50?"happy":"calm",ly:f>12&&f<24?-1:f>28&&f<38?1:0,lx:f>26&&f<38?-1:0,smile:f>38}},fx:(d,f,P)=>{if(f<12)return;let[hx,hy]=hole(P),up=go(f,11,17),t=ramp(f,20,34),
b=arc(ramp(f,34,39))*4+arc(ramp(f,39,42))*1.5,x=t?lerp3(hx,4,t):hx,y=t?lerp3(2,51,t*t)-9*arc(t):lerp3(hy,2,up)+(up>=1?wave(f,6):0);coin(d,x,y-b,f<39?Math.cos((f-39)*.7):1),f>40?twinkle(
d,f-40,[[-4,42,0],[12,45,3]]):f>34&&dust(d,f-34,4,5)}}),add("yawn","Small moments","Yawns",{len:56,once:1,pose:f=>{let k=bump(f,4,16,32,44);return{mouth:1.25*k,lean:9*k,sq:-.05*k,tail:-12*
k,n1x:2*k,eye:k>.25?"shut":"calm"}}}),add("banana","Small moments","Does the banana",{len:72,once:1,pose:f=>{let k=bump(f,4,14,52,64),s=k>.95?wave(f,3):0;return{...pose(WIDEUP,k),lean:20*
k+1.5*s,tail:-34*k-4*s,eye:k>.5?"happy":"calm",smile:k>.5}}}),add("bubbles","Small moments","Blows bubbles",{len:80,once:1,pose:f=>{let n=[6,22,38].map(s=>bump(f,s,s+4,s+6,s+10)).reduce(
(a2,b)=>Math.max(a2,b));return{mouth:.28*n,fat:.05*n,lean:5*bump(f,4,10,60,70),ly:f>48&&f<70?-1:0,eye:f>46&&f<70?"open":"calm"}},fx:(d,f)=>{[[6,3],[22,4.4],[38,2.6]].forEach(([s,r2],i)=>{
let k=f-s-3,e2=28+i*3;if(k<0)return;let x=13-k*.35+2*Math.sin(k/6+i),y=44-k*1.25;if(k<e2)airy(d,x,y,r2*clamp2(k/7,.2));else if(k<e2+4)for(let j=0;j<6;j++)raw(d,x+Math.cos(j)*(r2+k-
e2),y+Math.sin(j)*(r2+k-e2),FOAM)})}}),add("song","Small moments","Sings",{len:96,pose:f=>{let m=bump(f,4,14,30,38)+bump(f,48,56,80,90);return{...breathe(f),lean:7*m,mouth:(.55+.12*
wave(f,4))*m,eye:m>.3?"shut":"calm",n1y:-4*m,tail:-10*m}},fx:(d,f,P)=>{if(P.mouth>.3){let[x,y]=tip(P);for(let i=0;i<3;i++){let r2=(f+i*8)%24*.7;if(r2>3)for(let a2=-5;a2<=5;a2++)raw(
d,x+2-r2*Math.cos(a2*.11),y-1+r2*Math.sin(a2*.11),r2>12?"#6d8fd0":"#a9e0ff")}}notes(d,f,10,30,2)}}),add("itch","Small moments","Has an itchy back",{len:80,once:1,pose:f=>{let k=go(
f,6,18)-go(f,60,74),r2=Math.PI*k,w=k>.98?wave(f,6):0;return{rot:r2+.16*w,dy:k>0&&k<1?settle(r2)-5*arc(k):k?settle(r2)+0:0,dx:2*w,tail:62*k+10*w,n1y:-5*k+2*w,n2y:-5*k-2*w,eye:k>.7?"\
happy":k>.02?"wide":"calm"}},fx:(d,f)=>{dust(d,f-18,38,16),dust(d,f-74,38,16)}});let crab=(d,x,y,f,up)=>{let s=f%6<3?1:0;for(let i of[-4,-2,3,5])line2(d,x+i,y-1,x+i+(i<0?-1:1)*(1+s),
y,REDS[0]);part(d,l=>{ell(l,x+.5,y-3,4.6,2.6),rect(l,x-7,y-6-(up?2:0),3,3),rect(l,x+6,y-6-(up?2:0),3,3)},REDS,{tidy:!1}),put2(d,x-1,y-6,INK3),put2(d,x+2,y-6,INK3)};add("crab","Smal\
l moments","Lets a crab go first",{len:128,once:1,pose:f=>{let n=f>58&&f<70;return{...breathe(f),face:keys(f,[4,.42],[14,.8],[50,.2],[80,-.5],[104,-.8],[122,.42]),eye:n?"wide":"ope\
n",ly:1,tail:8*wave(f,1),lean:10*bump(f,40,50,84,96),n1y:-13*bump(f,44,52,72,80)}},fx:(d,f)=>{let x=keys(f,[0,-26],[44,14],[58,32],[70,32],[122,92]);crab(d,x,55,f>58&&f<70?0:f,f>60&&
f<69)}}),add("sneeze","Small moments","Sneezes out of the top",{len:56,once:1,pose:f=>{let k=bump(f,4,18,20,22),s=bump(f,20,22,26,34);return{fat:.08*k,lean:8*k-8*s,sp:1.35*bump(f,20,
22,24,30),jet:2.6,mouth:.3*k+.5*s,sq:.16*s,tail:30*s-10*k,eye:f>6&&f<30?"shut":f<44&&f>29?"wide":"calm"}},fx:(d,f)=>{splash2(d,f-24,40,20,12,30),splash2(d,f-32,38,26,12)}}),add("sh\
ower","Small moments","Takes a shower",{len:96,bg:(d,f)=>pool(d,38,27),pose:f=>{let s=wave(f,4);return{sp:.62+.05*wave(f,6),n1x:-3+4*s,n1y:-9-3*s,n2y:-3+2*s,tail:10*wave(f,2),lean:3,
sq:.02*s,eye:"happy",smile:1}},fx:(d,f)=>{for(let i=0;i<9;i++){let k=(f+i*7)%16;raw(d,22+i*23%38,18+k*2.2,i%2?"#8fd6ff":WHITE)}for(let[x,y,r2,o]of[[30,32,2.4,0],[50,38,2,12],[26,38,
1.6,30],[44,31,2.8,20]]){let k=(f+o)%48;airy(d,x+Math.sin(k/6),y-k*.1,r2*arc(k/48)+.5)}}}),add("load","Loading a model","Builds up pressure",{pose:f=>{let n=f%48,k=ramp(n,0,30),s=bump(
n,32,34,40,46),w=n<32?k*Math.sin(n*2.4):0;return{fat:.15*k*(1-ramp(n,32,36)),sp:1.1*s,jet:2.4,dx:w*.9,sq:.07*s,tail:-10*k+10*s,mouth:0,eye:n<32?k>.4?"mad":"calm":"happy"}},fx:(d,f)=>{
let n=f%48;for(let i=0;i<3;i++)n>10+i*6&&n<32&&raw(d,40+(i-1)*2,24-(n*1.3+i*5)%7,"#dcd8f0");splash2(d,n-36,38,24,8),splash2(d,n+12,38,24,8)}});let sheetOf=(d,x,y,a2)=>inFrame(x,y,a2,
0,0,()=>{part(d,l=>poly(l,[[-3.4,-4],[3.6,-4],[3.6,4],[-3.4,4]]),["#d9cfae",PAPER,WHITE],{tidy:!1});for(let j of[-2,0,2])line2(d,-1,j,2,j,"#8f8bb8")});add("gulp","Loading a model",
"Swallows old papers",{len:48,pose:f=>{let g=f%24,k=bump(g,0,5,11,14),s=bump(g,14,17,19,23);return{mouth:1.15*k,lean:4*k,fat:.05*s+.02,sq:.04*s,tail:-8*k,eye:s>.4?"happy":"calm"}},
held:(d,f)=>{let g=f%24;if(g<13){let t=g/12;sheetOf(d,lerp3(-9,26,t*t),lerp3(37,47,t)-6*arc(t),t*3+(f>24?1:0))}},bg:(d,f)=>{for(let i=0;i<3;i++)rect(d,-14,51-i*3,11,5,INK3),rect(d,
-13,52-i*3,9,3,PAPER),rect(d,-13,54-i*3,9,1,"#d9cfae"),rect(d,-12,53-i*3,5,1,"#8f8bb8")}});let dots=(d,f,P,k=1)=>bubble(d,0,6,17,9,(x,y)=>{for(let i=0;i<3;i++)rect(d,x+3+i*4,y+4-((f-
i*4+48)%24<6?2:0),2,2,"#5b55a0")},k);add("think","Thinking","Has a deep thought",{pose:f=>({...breathe(f),lean:5,ly:-1,lx:-1,eye:f%48>28&&f%48<31?"shut":"open"}),fx:(d,f,P)=>dots(d,
f,P)}),add("ponder","Thinking","Blows a question mark",{len:72,pose:f=>{let k=bump(f,4,12,56,66);return{sp:.16*k,ly:-1*k,face:REST2.face*(1-.5*k),lean:2*k,eye:k>.5?"open":"calm",tail:6*
wave(f/1.5,1)}},fx:(d,f)=>{let k=bump(f,8,20,52,64),y=20-14*k-Math.round(wave(f,2));grow(d,k,41,23,l=>part(l,m=>art(m,37,y-5,[".#####.","##...##",".....##","...###.","...##..","...\
....","...##..","...##.."],{"#":1}),["#4aa8f0","#8fd6ff",WHITE],{tidy:!1,ink:"#2a63b8"}))}}),add("pace","Thinking","Crawls up and down",{len:48,speed:.9,pose:f=>({...crawl(f,.9,16,
5),lean:1.5*wave(f,3),tail:6*wave(f,3),ly:1,eye:"half"})}),add("sink","Thinking","Gets to the bottom of it",{len:96,pose:f=>{let k=bump(f,6,22,70,86);return{sq:.3*k,tail:46*k,eye:k>
.6?f>50&&f<58?"open":"shut":"calm",n2x:-3*k}},fx:(d,f,P)=>{for(let i=0;i<4;i++){let k=f-20-i*11;k>0&&k<26&&airy(d,13-k*.15+1.5*Math.sin(k/4),44-k*1.3,.8+i%2+k*.03)}}});let tap=(f,n)=>{
let g=(f%n+n)%n;return g<2?1:g<3?.5:0};add("work","Writing the answer","Types with both fins",{bg:(d,f)=>laptop(d,-8,55,1,f,1),pose:f=>{let a2=tap(f,8),b=tap(f+4,8);return{dx:0,lean:2,
n2x:-9-Math.floor(f/8)%3,n2y:-4+3*a2,n1x:-12,n1y:-5+3*b,ly:1,lx:-1,tail:5*wave(f,2),eye:"calm"}}}),add("rush","Writing the answer","Types up a storm",{bg:(d,f)=>laptop(d,-8,55,1,f,
1),pose:f=>{let a2=tap(f,4),b=tap(f+2,4);return{lean:2+2*a2,n2x:-9-Math.floor(f/4)%3,n2y:-5+4*a2,n1x:-12,n1y:-6+4*b,sp:.3+.1*wave(f,6),tail:14*wave(f,4),eye:"mad"}},fx:(d,f)=>{for(let i=0;i<
4;i++){let k=(f+i*3)%12;k<8&&raw(d,-4+i*37%11-k*.6,48-k*2,["#8fd6ff","#ffd166","#b496f5",WHITE][i])}}});let paper=(d,f)=>{part(d,l=>poly(l,[[-10,55.9],[11,55.9],[14,51],[-7,51]]),[
"#d9cfae",PAPER,WHITE],{tidy:!1});let n=f/48*3;for(let i=0;i<3;i++){let k=clamp2(n-i);k>0&&line2(d,9-i,52+i,9-i-13*k,52+i,"#8f8bb8")}},scribing=f=>{let n=f/16%1,i=Math.floor(f/16);
return[8-13*(n<.85?n/.85:1-(n-.85)/.15),51+i+Math.round(Math.sin(f*1.8)*.6)]};add("scribe","Writing the answer","Writes it down in ink",{bg:paper,pose:f=>{let[x]=scribing(f);return{
dx:(x-8)*.22,lean:0,n2x:x-10,n2y:-6,ly:1,lx:-1,eye:"calm",tail:4*wave(f,1)}},fx:(d,f)=>{let[x,y]=scribing(f);ITEMS.pen(d,x+5,y-1)}}),add("read","Using tools","Looks it up",{bg:(d,f,P)=>book(
d,1,56,clamp2(Math.min(P._.age,P._.left)/7),f),pose:f=>({dx:3,lean:1,lx:wave(f,2)>0?-1:0,ly:1,eye:"open",n2x:-3,n2y:-2-(f%24<5?3:0),tail:4*wave(f,1)})}),add("sonar","Using tools","\
Listens for an echo",{pose:f=>{let k=bump(f,0,3,7,10);return{mouth:.3*k,lean:3*k,eye:f<12?"shut":f>32&&f<44?"open":"calm",lx:-1,tail:6*wave(f,1)}},fx:(d,f,P)=>{let[x,y]=tip(P),r2=f*
.95;for(let q of[r2,r2-5])if(q>3&&q<25)for(let a2=-6;a2<=6;a2++)raw(d,x+2-q*Math.cos(a2*.1),y-2+q*Math.sin(a2*.1),q>18?"#6d8fd0":"#a9e0ff");let e2=25-(f-27)*1.5;if(e2>4&&f>27)for(let a2=-3;a2<=
3;a2++)raw(d,x+2-e2+Math.abs(a2)*.4,y-2+a2,"#ffd166");f>25&&f<32&&star(d,-11,43,f>27&&f<30?2:1)}});let EATEN=["sock","key","boat","shoe"];add("dig","Using tools","It must be in her\
e somewhere",{len:96,pose:f=>{let g=f%48,k=bump(g,2,9,32,38),s=g>8&&g<18?Math.sin(g*1.8):0;return{mouth:1.45*k,lean:-2*k,sq:.03*s,fat:.04*s,tail:14*s,eye:g<20?k>.3?"shut":"calm":g<
42?"open":"calm",lx:-1,ly:1}},held:(d,f,P)=>{let g=f%48;if(g<16)return;let i=ITEMS[EATEN[f<48?0:1]],t=go(g,16,27),k=1-ramp(g,42,47);grow(d,k,lerp3(30,5,t),55,l=>i(l,lerp3(32,5,t),55-
3*(1-ramp(g,24,29))))}}),add("wave","Needs you","Waves",{pose:f=>({face:.1,lean:6,n1x:6+3*Math.sin(TAU2*f/12),n1y:-17,n2y:0,tail:6*wave(f,2),smile:1,eye:f%48<30?"happy":"open"})}),
add("horn","Needs you","Sounds the foghorn",{len:64,pose:f=>{let k=bump(f,8,13,30,36),a2=bump(f,0,7,8,11);return{fat:.07*a2,lean:8*k+3*a2,mouth:1.05*k+.06*(k>.9?wave(f,8):0),sq:-.04*
k,tail:-20*k,...pose(WIDEUP,k*.5),eye:k>.3||a2>.4?"shut":f>40?"open":"calm"}},fx:(d,f,P)=>{P.mouth>.7&&lines(d,P,f),shout3(d,-13,14,"TOOT!",Math.min(ramp(f,11,15),1-ramp(f,46,54)))}}),
add("slap","Needs you","Slaps his tail",{len:56,pose:f=>({face:.45,tail:slapping(f,8,19,30),sq:.04*(bump(f,8,9,10,13)+bump(f,19,20,21,24)+bump(f,30,31,32,35)),eye:f>34?"open":"mad"}),
fx:(d,f)=>slapped(d,f,8,19,30)}),add("ask","Needs you","Has a question",{pose:f=>({...breathe(f),lean:5+3*flip(f,24,8),eye:"open"}),fx:(d,f)=>bubble(d,2,3,11,11,(x,y)=>word(d,x+4,y+
3,"?","#5b55a0"),1)}),add("knock","Needs you","Bumps into the glass",{len:56,pose:f=>{let k=[6,14,22].map(s=>bump(f,s-3,s,s+1,s+4)).reduce((a2,b)=>Math.max(a2,b));return{face:0,fat:.09*
k,sq:.05*k,mouth:0,eye:k>.5?"shut":"open",lx:f>30?flip(f,10):0,n1y:-12*bump(f,28,33,44,50),n2y:-10*bump(f,28,33,44,50),n2x:-4*bump(f,28,33,44,50)}},fx:(d,f)=>{for(let s of[6,14,22]){
let k=f-s;if(k>=0&&k<5)for(let[i,j]of[[-22,-14],[22,-14],[-25,0],[25,0],[0,-20]])for(let q=0;q<2;q++)raw(d,36+i*(1+k*.06)+q*Math.sign(i),42+j*(1+k*.06)+q*Math.sign(j),WHITE)}}}),add(
"party","Done","Leaps for joy",{len:64,once:1,pose:f=>{let j=ramp(f,8,30),u=f>8&&f<30,h=u?arc(j):0,c=bump(f,2,6,7,9)+bump(f,30,32,34,42);return{dy:-22*h,rot:u?lerp3(.55,-.5,j)*Math.
min(1,h*3):0,sq:.17*c,tail:u?34*Math.cos(j*Math.PI):22*bump(f,30,32,34,42),...pose(WIDEUP,h),mouth:.5*h,eye:u||f>34&&f<56?"happy":"calm",smile:1}},bg:(d,f)=>pool(d,38,24,bump(f,28,
32,44,56)),fx:(d,f)=>{splash2(d,f-9,38,14,8),splash2(d,f-30,38,26,16),confetti(d,f,10,10,14),confetti(d,f,64,6,24)}}),add("dance","Done","Wobble dance",{len:48,pose:f=>{let s=wave(
f,4),u=wave(f,2);return{lean:5+5*u,sq:.045*s,tail:-10-16*u,n1x:4*u,n1y:-7-6*s,n2x:-4,n2y:-7+6*s,face:.4+.35*wave(f,1),eye:"happy",smile:1}},fx:(d,f)=>notes(d,f,8,30,3)}),add("proud",
"Done","A fountain of confetti",{len:64,pose:f=>{let k=bump(f,6,12,44,54);return{lean:7*k,sp:1.05*k,tail:-18*k,n1x:4*k,n1y:-12*k,eye:k>.3?"happy":"calm",smile:k>.3}},fx:(d,f,P)=>{if(P.
sp<.3)return;let[x,y]=jetTop(P);for(let i=0;i<14;i++){let t=(f*1.4+i*11)%34/34,s=(hash(i)-.5)*2;rect(d,x+s*(6+26*t),y+2-14*arc(Math.min(1,t*1.5))*(t<.67?1:0)+46*Math.max(0,t-.3)**1.5,
i%3?1:2,1,["#ff6b7d","#ffd166","#4fd18b","#6cc4ec","#b496f5"][i%5])}}}),add("tantrum","Something failed","Blows his top",{len:48,pose:f=>{let s=wave(f,6);return{lean:3*s,tail:22*wave(
f,3),n1y:-7+7*s,n2y:-7-7*s,n2x:-3,mouth:f%16<10?.8:.2,fat:.04,eye:"mad"}},fx:(d,f,P)=>{f%16<10&&lines(d,P,f);let[x,y]=hole(P);smoke(d,f,x,y-2,-1e9,1e9,["#c9cbe6","#8a8c9c"]),smoke(
d,f+4,x+4,y-1,-1e9,1e9,["#c9cbe6","#8a8c9c"])}}),add("dizzy","Something failed","Feels seasick",{pose:f=>({lean:5*wave(f,1),sq:.06+.03*wave(f,2),tail:26+8*wave(f,1,.2),mouth:.15,eye:"\
x"}),fx:(d,f,P)=>{let[x,y]=crown2(P);stars3(d,f,x+3,y-5,11)}}),add("faint","Something failed","Goes belly up",{len:72,once:1,pose:f=>{let k=go(f,6,18)-go(f,56,70),r2=Math.PI*k;return{
rot:r2,dy:k?settle(r2)-(k<1?8*arc(k):0):0,tail:62*k,n1x:6*k,n1y:-5*k-2*bump(f,26,28,29,32),n2x:-4*k,n2y:-4*k,eye:f<7?"wide":f<58?"x":"calm",mouth:.15*k}},fx:(d,f)=>{dust(d,f-18,38,
18);for(let i=0;i<3;i++){let k=f-26-i*9;k>0&&k<20&&airy(d,24+2*Math.sin(k/4),34-k*1.2,1+i*.4)}}}),add("sulk","Something failed","Makes his own rain",{pose:f=>({sq:.12+(wave(f,1)>.4?
.02:0),tail:52,sp:.3+.05*wave(f,4),jet:1,ly:1,eye:f%48>36&&f%48<40?"shut":"sad"}),bg:(d,f)=>pool(d,36,30),fx:(d,f)=>{for(let i=0;i<8;i++){let k=(f*1+i*6)%16,x=24+i*19%34;raw(d,x,25+
k*1.8,"#8fd6ff"),raw(d,x,26+k*1.8,"#5b9bec")}}}),add("sleep","Asleep","Sleeps like a log",{len:96,pose:f=>{let b=Math.sin(TAU2*f/48);return{sq:.13+.03*b,tail:44-3*b,eye:"shut",n2x:-2}},
fx:(d,f,P)=>{zz(d,f%48,14,32)}}),add("snore","Asleep","Snores up a feather",{len:96,pose:f=>{let g=f%48,k=bump(g,4,10,18,26);return{sq:.1-.05*bump(g,26,40,46,48),tail:40,sp:.28*k,eye:"\
shut",mouth:.1*k}},fx:(d,f,P)=>{let g=f%48,y=keys(g,[0,25],[5,26],[14,6],[48,25]),a2=Math.sin(g/5)*.7;inFrame(42+4*Math.sin(g/48*TAU2),y,a2,0,0,()=>part(d,l=>blob(l,[[-5,0],[0,-1.8],
[5,-.6],[2,1.4],[-3,1.2]]),FUR,{tidy:!1}))}}),add("wake","Waking up","Wakes up all at once",{once:1,pose:f=>{let k=1-go(f,2,7),j=f>3&&f<17?arc((f-3)/14):0;return{sq:.13*k+.1*bump(f,
16,18,20,26),tail:44*k-30*j,dy:-9*j,sp:.7*bump(f,4,7,9,15),...pose(WIDEUP,j),eye:f<3?"shut":f<32?"wide":"calm",lx:f>18?flip(f,5,2):0,mouth:.3*j}},fx:(d,f)=>{splash2(d,f-10,40,18,8,
34),dust(d,f-17,38,14)}}),add("stretch","Waking up","Has a long stretch",{len:72,once:1,pose:f=>{let k=1-go(f,4,18),a2=bump(f,16,28,40,50),b=bump(f,44,52,58,68);return{sq:.13*k+.1*
a2,tail:44*k+40*a2-30*b,n1x:6*a2,n2x:-7*a2,lean:16*b,...b>0?pose(WIDEUP,b):{},mouth:.8*b,eye:f<14||a2>.4||b>.4?"shut":"calm"}}}),add("hearts","You click","Likes you a lot",{len:56,
once:1,pose:f=>{let k=bump(f,2,9,40,52);return{face:REST2.face*(1-k),lean:4*k,tail:12*k*Math.sin(f/1.8),n1y:-5*k*(1+Math.sin(f/1.8))*.5,smile:k>.3,eye:k>.5?"happy":"calm"}},fx:(d,f)=>hearts(
d,f,36,24)}),add("nuzzle","You click","Leans in",{len:52,once:1,pose:f=>{let k=bump(f,2,10,36,48);return{dx:(-4+1.5*Math.sin(f/2.5))*k,lean:7*k,sq:.05*k,tail:-10*k,smile:1,eye:k>.4?
"happy":"calm"}},fx:(d,f)=>hearts(d,f,14,30,2,14)}),add("ruffle","You keep clicking","He is ticklish",{len:56,once:1,pose:f=>{let k=bump(f,0,4,42,52),s=Math.sin(f*.95)*k;return{lean:4*
k+4*s,sq:.05*s,tail:18*s,n1y:-8*k+5*s,n2y:-8*k-5*s,n2x:-3*k,mouth:.55*k,eye:k>.3?"happy":"calm",sp:.18*k*(f%10<5?1:0)}},fx:(d,f)=>{for(let i=0;i<3;i++)splash2(d,f-8-i*11,40,12,5,28)}}),
add("squirt","You keep clicking","Squirts back",{len:48,once:1,pose:f=>{let a2=bump(f,2,8,10,12),k=bump(f,11,13,26,30);return{fat:.07*a2,mouth:.3*k,lean:6*k+3*a2,dx:2*k,eye:f<32?"m\
ad":f<44?"happy":"calm",smile:f>32}},fx:(d,f,P)=>{let[x,y]=tip(P);part(d,l=>{for(let i=0;i<26;i++){let t=i/25,on=f-12-i*.35,off=f-27-i*.35;on>0&&off<0&&rect(l,x+1-t*28,y-14*arc(t*.7)+
3*t,2,i%5<3?3:2)}},["#4aa8f0","#8fd6ff",WHITE],{tidy:!1,ink:"#2a63b8"}),f>16&&f<38&&splash2(d,(f-16)%11*1.4,-11,4,5,44)}}),add("drag","You pick it up","Swims in your hand",{pose:f=>({
dy:-9,rot:5*DEG*wave(f,2),tail:18*wave(f,4)+14,n1x:2,n1y:-6+6*wave(f,4),n2x:-4,n2y:-6-5*wave(f,4),eye:"wide",lx:flip(f,12),noshadow:1})}),add("shaken","You pick it up","Gets shaken",
{len:24,pose:f=>{let t=f*TAU2/8,a2=Math.sin(t),b=Math.sin(t-1.1);return{dy:-9-1.5*Math.cos(t*2),dx:3*a2,rot:13*DEG*a2,lean:4*b,fat:.04*Math.cos(t),sq:.07*Math.sin(t*2),tail:12-30*b,
fluke:-22*Math.sin(t-1.9),n1x:3*b,n1y:-9+7*b,n2x:-5-2*b,n2y:-9-7*b,mouth:1+.3*a2,eye:"wide",lx:b>0?1:-1,ly:Math.cos(t)>0?1:-1,sp:.16+.1*a2,noshadow:1}},fx:(d,f,P)=>{let[x,y]=hole(P);
for(let i=0;i<6;i++){let k=(f+i*4)%24/24,s=i%2?1:-1;k<.8&&drop(d,x+s*(4+22*k),y-3-16*k+46*k*k,i%3?"#8fd6ff":WHITE)}}}),add("woozy","You pick it up","Still turning after a good shak\
e",{len:38,once:1,pose:f=>{let k=1-go(f,24,37),w=Math.sin(f*TAU2/15)*k,burp=bump(f,13,15,18,21);return{lean:5*w,dx:1.6*w,sq:.1*k+.04*Math.sin(f*TAU2/7.5)*k-.06*burp,tail:(30+12*Math.
sin(f*TAU2/15-1))*k,n1x:4*k,n2x:-4*k,mouth:.12*k+.5*burp,eye:f<25?"x":f<31?"shut":"calm"}},fx:(d,f,P,o)=>{let[x,y]=crown2(P);if(f<27&&stars3(d,f,x+3,y-5-onHat(o),11),f>14&&f<32){let[
u,v]=tip(P),k=(f-14)/18;for(let[a2,b,r2]of[[0,0,2.6],[4,-5,1.6],[-3,-7,1.2]])airy(d,u-5-6*k+a2,v-14*k+b,r2*clamp2(k*6,.3))}}}),add("fall","You pick it up","Whales do not fly",{pose:f=>({
dy:-9,rot:10*DEG+3*DEG*wave(f,4),tail:20+12*wave(f,6),n1x:3,n1y:-14+3*wave(f,8),n2x:-6,n2y:-12-3*wave(f,8),mouth:.7,eye:"wide",noshadow:1})}),add("land","You pick it up","Lands lik\
e a pancake",{len:56,once:1,pose:f=>{let k=1-go(f,18,30),w=f>=18?.07*Math.sin((f-18)*.9)*(1-ramp(f,18,46)):0;return{dy:0,sq:.34*k*(f<2?.5:1)+w,tail:48*k,n1x:4*k,n2x:-5*k,eye:f<16?"\
x":f<34?"wide":"calm"}},fx:(d,f)=>dust(d,f-1,38,22)}),add("walk","Getting around","Crawls on his fins",{len:48,speed:1.2,pose:f=>({...crawl(f,1.2,16,5),lean:2*wave(f,3),sq:f%8<3?.035:
0,tail:8*wave(f,3,.1)})});let surf=(d,f,k=1)=>{let y=x=>56-k*(5.4*Math.exp(-(((x-20)/11)**2))+4*Math.exp(-(((x-38)/22)**2))+.8*Math.sin((x+f*2.4)/4));part(d,l=>{for(let x=1;x<74;x++){
let t=Math.round(y(x)*Math.min(1,1)+Math.max(0,(6-x)*.8)+Math.max(0,(x-66)*.7));t<=56&&rect(l,x,t,1,57-t)}},SEA,{ink:"#2a63b8",tidy:!1});for(let x=5;x<68;x+=1)(x+f*2)%9<4&&raw(d,x,
Math.round(y(x))+1,FOAM);for(let i=0;i<6;i++){let t=(f+i*4)%12;t<9&&drop(d,8-t*1.1+i,50-7*arc(t/9)+i%2,i%2?"#8fd6ff":WHITE)}};add("run","Getting around","Rides his own wave",{len:48,
speed:2.8,pose:f=>({dy:-4+Math.round(wave(f,3)*.8),rot:.1+.05*wave(f,3),tail:-8+10*wave(f,3),n1x:5,n1y:-8,n2x:-6,n2y:-7,eye:"happy",smile:1,noshadow:1}),fx:(d,f)=>surf(d,f)}),add("\
flee","Getting around","Flees",{len:48,speed:3,pose:f=>{let g=f%12,j=arc(g/12);return{dy:-7*j,sq:g<2||g>10?.12:-.03,rot:lerp3(.16,-.16,g/12),tail:30*Math.cos(TAU2*g/12),n1y:-10*j,n2y:-10*
j,n2x:-5*j,mouth:.6,eye:"wide"}},fx:(d,f)=>{for(let o of[0,5]){let k=(f+o)%12;k<8&&drop(d,58+k*2.4,30-4*arc(k/8)+o,"#8fd6ff"),k<7&&ell(d,60+k*2,54-k*.4,1.8-k*.2,1.8-k*.2,DUSTY)}}}),
add("sneak","Getting around","Slides along quietly",{len:48,speed:.6,pose:f=>({...crawl(f,.6,24,3),sq:.2+.04*wave(f,2),tail:42+3*wave(f,2),eye:"open",lx:f%48>26?1:-1})}),add("jump",
"Getting around","Jumps",{len:36,once:1,pose:f=>{let u=f>7&&f<25,j=ramp(f,7,25),h=u?arc(j):0,c=bump(f,0,5,6,8)+bump(f,24,26,27,34);return{dy:-20*h,sq:.18*c,rot:u?lerp3(.45,-.45,j)*
Math.min(1,h*3):0,tail:u?26*Math.cos(j*Math.PI):10*c,...pose(WIDEUP,h*.8),eye:u?"open":"calm"}},fx:(d,f)=>dust(d,f-25,38,16)});let SWIM=f=>{let s=Math.sin(TAU2*f/24);return{dy:-13-
Math.round(2*s),rot:.06*Math.cos(TAU2*f/24),tail:26+24*Math.sin(TAU2*f/24+1),fluke:16*Math.sin(TAU2*f/24-.2),n1x:4*s,n1y:-6-6*Math.cos(TAU2*f/24),n2x:-5,n2y:-6-5*Math.cos(TAU2*f/24),
noshadow:1}};add("fly","Getting around","Swims through the air",{len:48,speed:2.4,pose:f=>({...SWIM(f),eye:"calm"}),fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f+i*6)%24;k<20&&airy(d,74+
k*.3-i%2*4,34+i*4-k*.5,.6+i%2*.9)}}}),add("roll","Getting around","Rolls over and over",{len:48,speed:1.9,pose:f=>{let r2=-TAU2*f/48;return{rot:r2,dy:settle(r2),tail:-46,n1x:0,n1y:-4,
n2x:2,n2y:-4,eye:f%48>12&&f%48<36?"shut":"happy"}}}),add("roof","Getting around","Lies up there",{len:96,pose:f=>({...breathe(f),sq:.06+(wave(f,1)>.3?.03:0),face:keys(f,[0,.7],[18,
.7],[28,.1],[56,.1],[66,.7]),ly:1,n2x:-5,n2y:0,tail:10*wave(f,1),eye:f>40&&f<43?"shut":"open"})}),add("peek","Getting around","Peeks round the corner",{len:96,pose:f=>{let k=bump(f,
8,20,70,82);return{dx:lerp3(6,-4,k),lean:6*k,face:REST2.face+.4*k,eye:f>40&&f<43?"shut":k>.5?"open":"calm",lx:k>.8?flip(f,14):0}}});let inMouth=n=>(d,f,P,o)=>{let[x,y]=tip(P);ITEMS[o?.
item||n]?.(d,x-1,Math.min(55,y+5))},CARRY={mouth:.62,lean:3};add("carry","Bringing you things","Brings you something",{speed:1.2,pose:f=>({...A.walk.pose(f),...CARRY,lean:3+2*wave(
f,3)}),held:inMouth("gift")}),add("give","Bringing you things","Puts it down",{len:56,once:1,keep:1,pose:f=>{let k=1-go(f,22,32),l=bump(f,6,16,22,30);return{mouth:.62*k+.3*bump(f,14,
18,20,26),lean:3*k-3*l,dx:-2*l,eye:f>30&&f<48?"happy":"calm",smile:f>30,ly:l>.5?1:0}},held:(d,f,P,o)=>{if(f<23){let[x,y]=tip(P),t=go(f,8,21);ITEMS[o?.item||"gift"](d,lerp3(x-1,6,t),
lerp3(Math.min(55,y+5),55,t))}},fx:(d,f,P,o)=>{f>22&&ITEMS[o?.item||"gift"](d,6,55)}}),add("take","Bringing you things","Picks it up",{len:32,once:1,keep:1,pose:f=>({mouth:.62*go(f,
2,12)+.4*bump(f,3,9,11,17),lean:3*go(f,14,26)-3*bump(f,3,9,13,19),dx:-2*bump(f,3,9,13,19),eye:"calm"}),fx:(d,f,P,o)=>{f<11&&ITEMS[o?.item||"gift"](d,6,55)},held:(d,f,P,o)=>{if(f>10){
let[x,y]=tip(P),t=go(f,11,22);ITEMS[o?.item||"gift"](d,lerp3(6,x-1,t),lerp3(55,Math.min(55,y+5),t))}}});let meal=(id,name,item,after2)=>add(id,"Eating",name,{len:72,once:1,item,back:"\
gone",at:[6,55],pose:f=>{let a2=bump(f,4,12,20,24),c=f>24&&f<46?Math.sin((f-24)*1.15):0,s=after2==="jet"?bump(f,50,54,60,68):0;return{mouth:1.5*a2+(after2==="burp"?.5*bump(f,52,54,
58,62):0),dx:-6*bump(f,6,14,22,30),lean:-2*a2+7*bump(f,24,30,44,50),sq:.035*c,fat:.05*bump(f,24,28,46,54),sp:.7*s,tail:-12*a2,eye:f>25?"happy":f>3?"open":"calm",smile:f>25,ly:f<20?
1:0}},held:(d,f)=>{if(f<23){let t=go(f,13,22);ITEMS[item](d,lerp3(6,32,t),lerp3(55,52,t))}},fx:(d,f,P)=>{if(after2==="burp"&&f>53&&f<70){let[x,y]=tip(P),k=f-53;airy(d,x-2-k*.5,y-k*
1.1,1.4+k*.06)}after2==="jet"&&f>54&&inFrame(41+(f-54)*.5,22-26*arc(clamp2((f-54)/17))+8*ramp(f,62,71),(f-54)*.3,0,0,()=>{line2(d,-4,0,3,0,WHITE);for(let i of[-2,0])line2(d,i,-2,i,
2,WHITE);rect(d,3,-2,2,4,WHITE)}),after2==="love"&&hearts(d,f,30,22,3,40)}});meal("eat","Eats a shrimp","shrimp","love"),meal("eat-krill","Eats a bowl of krill","krill","burp"),meal(
"eat-kelp","Eats seaweed","kelp","burp"),meal("eat-fish","Eats a fish, returns the bones","fish","jet"),meal("eat-sushi","Eats sushi, is a little shocked","sushi","love"),meal("eat\
-cone","Eats an ice cream","cone","burp"),add("drink","Eating","Refills his tank",{len:88,once:1,keep:1,bg:(d,f)=>pool(d,2,14,ramp(f,0,8)*(1-ramp(f,30,50))),pose:f=>{let a2=bump(f,
8,16,48,54),s=bump(f,60,63,74,82);return{mouth:.32*a2,dx:-3*a2,lean:-1*a2,fat:.11*bump(f,16,48,60,64),sp:.9*s,tail:10*wave(f,2)*a2,eye:a2>.5||s>.3?"happy":"calm",smile:s>.3}},fx:(d,f,P)=>{
let[x,y]=tip(P);if(f>16&&f<48)for(let i=0;i<6;i++){let t=(f+i*2)%12/12;raw(d,lerp3(6-i,x+2,t),lerp3(55,y+2,t),i%2?"#8fd6ff":WHITE)}}}),add("hungry","Hungry","Thinks of shrimp",{len:96,
pose:f=>{let k=bump(f,48,56,78,88);return{...breathe(f),face:REST2.face*(1-.9*k),mouth:f>10&&f<42&&f%16<7?.3:0,lean:4,eye:k>.5?"open":f<46?"sad":"calm"}},fx:(d,f)=>{let k=Math.min(
ramp(f,2,9),1-ramp(f,86,93));bubble(d,-4,6,18,15,(x,y)=>ITEMS.shrimp(d,x+8,y+12),k)}}),add("tummy","Hungry","An echo in his stomach",{len:56,pose:f=>{let s=f>8&&f<26?Math.sin(f*2):
0;return{fat:.03*s,sq:.03*s,face:REST2.face*(1-.6*bump(f,4,10,42,52)),ly:1,eye:f>10&&f<42?"open":"sad"}},fx:(d,f)=>{for(let s of[8,15,22]){let k=f-s;if(k>=0&&k<7)for(let[x,r2]of[[13-
k,[".#","#.",".#"]],[62+k,["#.",".#","#."]]])art(d,x,45,r2,{"#":"#cfc8ff"})}}}),add("beg","Hungry","Wears his empty bowl",{len:96,once:1,item:"bowl",at:[4,55],pose:f=>({lean:3*bump(
f,24,30,70,78),face:REST2.face*(1-.9*bump(f,34,42,70,78)),sp:.001,sq:.06*bump(f,24,25,26,32),eye:f>24&&f<30?"shut":f>36&&f<74?"sad":"calm"}),fx:(d,f,P,o)=>{let[cx2,c0]=crown2(P),cy2=c0-
onHat(o),t=ramp(f,8,25),u=ramp(f,76,90),a2=Math.PI*(ease2(t)-ease2(u)),x=f<76?lerp3(4,cx2+1,t):lerp3(cx2+1,4,u),y=f<76?lerp3(52,cy2-2,t)-16*arc(t):lerp3(cy2-2,52,u)-14*arc(u);inFrame(
x,y,a2,0,0,()=>ITEMS.bowl(d,0,3))}}),add("wilt","Hungry","Has gone completely flat",{len:112,once:1,pose:f=>{let k=go(f,4,26)*(1-go(f,92,104)),p=bump(f,58,60,74,76);return{sq:.46*k,
tail:50*k,n2x:-4*k,n1x:4*k,eye:p>.5?"open":k>.3?"shut":"calm",lx:p>.5?-1:0,mouth:.12*bump(f,6,10,20,26)}},fx:(d,f,P)=>{if(f>6&&f<26){let[x,y]=tip(P);for(let i=0;i<3;i++){let k=(f+i*
4)%12;line2(d,x-4-k,y+(i-1)*3,x-2-k,y+(i-1)*3,"#cfc8ff")}}}}),add("full","Looking after him","Full to the brim",{len:96,pose:f=>({fat:.1,sq:.04+(wave(f/2,2)>.2?.03:0),tail:8*wave(f/
2,2),n1x:-2,n1y:-2-(f>40&&f<64?2+2*Math.sin(f):0),sp:.12*bump(f,76,78,82,86),smile:1,eye:"happy"}),fx:(d,f)=>splash2(d,f-80,40,10,5,26)}),add("grow","Looking after him","Grows a li\
ttle",{len:56,once:1,pose:f=>{let k=bump(f,4,20,40,52),s=f>6&&f<30?Math.sin(f*2):0;return{fat:.13*k+.02*s,sq:-.05*k,sp:.8*bump(f,26,30,38,46),...pose(WIDEUP,k*.7),tail:-20*k,eye:k>
.4?"happy":"open",smile:1}},fx:(d,f)=>{for(let i=0;i<8;i++){let k=f-6-i*3;k>0&&k<18&&star(d,38+30*Math.cos(i*2.4),52-k*2.2,k>5&&k<12?1:0)}confetti(d,f,40,2,30)}});let riding=(id,name,item,extra={})=>add(
id,"Playing",name,{len:112,once:1,item,at:[5,55],pose:f=>{let t=go(f,4,18),k=bump(f,22,32,84,94);return{mouth:0,sp:k*(.95+.22*wave(f,3)),lean:3*k,ly:k>.3?-1:f<20?1:0,eye:k>.3?"open":
"calm",tail:10*wave(f,3)*k-26*bump(f,4,10,14,20),...pose({n1y:-8,n2y:-6,n2x:-4},k),smile:k>.3,...extra.pose?.(f)||{}}},fx:(d,f,P)=>{let[tx,ty]=jetTop(P),u=ramp(f,8,22),w=ramp(f,86,
102),a2=f<22?u:1,x=f<86?lerp3(5,tx+.5+2*wave(f,2)*u,a2):lerp3(tx+.5,5,w),y=f<86?lerp3(55,ty+1,a2)-14*arc(a2):lerp3(ty+1,55,w*w)-6*arc(w);ITEMS[item](d,x,y,item==="ball"?Math.min(f,
105)/5-21:void 0),extra.fx?.(d,f,P,x,y)}});riding("ball","Keeps the ball in the air","ball"),riding("duck","Rubber duck, rough sea","duck"),riding("boat","Is a dangerous sea","boat"),
add("listen","Playing","Hears the sea",{len:96,once:1,item:"shell",at:[5,55],pose:f=>{let k=bump(f,8,18,78,90);return{lean:-2*k,dx:-3*k,tail:8*wave(f,2)*k,eye:k>.5?f>60?"open":"shu\
t":"calm",smile:1}},fx:(d,f)=>{if(ITEMS.shell(d,5,55),f>18&&f<80)for(let i=0;i<3;i++){let r2=(f+i*8)%24*.5;if(r2>2)for(let a2=-4;a2<=4;a2++)raw(d,8+r2*Math.cos(a2*.16),46+r2*Math.sin(
a2*.16)-2,"#ffb9c6")}f>58&&f<84&&notes(d,f,2,40,2)}}),add("starry","Playing","Has a star on his head",{len:112,once:1,item:"starfish",at:[4,55],pose:f=>{let k=bump(f,28,34,80,92);return{
face:REST2.face*(1-.9*k),lean:3*k,ly:f>16&&f<40?-1:f<14?1:0,eye:f>44&&f<84?"happy":"open",smile:k>.5,tail:10*wave(f,2)*k}},fx:(d,f,P,o)=>{let[cx2,c0]=crown2(P),cy2=c0-onHat(o),u=f<
28?ramp(f,6,26):f>86?1-ramp(f,88,104):1,x=lerp3(4,cx2+1,u),y=lerp3(55,cy2+2,Math.sqrt(u))-(u>0&&u<1&&f%4<2?1:0);ITEMS.starfish(d,x,y),f>46&&f<82&&twinkle(d,f,[[14,18,0],[46,14,20],
[24,8,34]])}}),add("anchored","Playing","Drops anchor",{len:88,once:1,item:"anchor",at:[-2,55],pose:f=>{let k=f>16&&f<60?1:0,e2=bump(f,14,20,56,64),p=Math.sin(f*.6)*e2;return{face:lerp3(
REST2.face,1,e2),dx:2*bump(f,6,14,60,72)+1.5*p,lean:3*e2+2*p,n1x:4*p,n2x:-3*p,tail:16*p,eye:k?f>44?"shut":"mad":f>60&&f<80?"sad":"calm"}},fx:(d,f,P)=>{let[x,y]=tip(P);if(f>10&&f<70)
for(let i=0;i<7;i++){let t=i/6;i%2?rect(d,lerp3(0,x,t),lerp3(45,y+1,t)+3*arc(t)*(1-.8*bump(f,13,19,57,63)),2,1,"#c3c6d4"):rect(d,lerp3(0,x,t),lerp3(45,y+1,t)+3*arc(t)*(1-.8*bump(f,
13,19,57,63)),2,2,"#5a5b67")}ITEMS.anchor(d,-2,55)}}),add("rainy","Playing","Sings in his own rain",{len:112,once:1,item:"umbrella",at:[4,55],pose:f=>{let k=bump(f,14,24,86,98),s=wave(
f,2);return{sp:.8*k,lean:(5+3*s)*k,n2x:-8*k,n2y:-12*k,n1y:-5*k*(1+s),tail:14*s*k,mouth:.35*k*(f%16<9?1:.3),eye:k>.4?"happy":"calm"}},bg:(d,f)=>pool(d,38,28,bump(f,24,40,84,100)),fx:(d,f,P)=>{
let h=spot(P,()=>{let[x2,y2]=B(P,22.6,48);return[x2-12,y2-8]}),u=go(f,10,20)*(1-go(f,90,100)),x=lerp3(4,h[0],u),y=lerp3(55,h[1]+4,u);if(ITEMS.umbrella(d,x,y),P.sp>.4)for(let i=0;i<
12;i++){let t=(f*2+i*7)%40,x2=2+i*29%68,y0=8+t;y0<54&&!(x2<18&&y0>18)&&(raw(d,x2,y0,"#8fd6ff"),raw(d,x2,y0+1,"#5b9bec"))}f>26&&f<90&&notes(d,f,14,24,2)}});let mirrored=(d,x,on,fn)=>{
if(!on)return fn(d);let t=layer(),c=Math.round(x)+16;fn(t);for(let y=0;y<80;y++)for(let q=0;q<104;q++){let v=t[y*104+q],m=2*c-q;v&&m>=0&&m<104&&(d[y*104+m]=v)}},POD=[[4,0],[-9,1]];
add("call","Using subagents","Calls his pod",{len:72,once:1,keep:1,pose:f=>{let k=bump(f,2,8,24,30);return{lean:7*k,mouth:.7*k,eye:k>.3?"shut":"happy",tail:-14*k+8*wave(f,2)*(1-k),
smile:1}},fx:(d,f,P)=>{if(P.mouth>.4){let[x,y]=tip(P);for(let i=0;i<2;i++){let r2=(f+i*8)%16*.9;if(r2>3)for(let a2=-5;a2<=5;a2++)raw(d,x+2-r2*Math.cos(a2*.12),y-1+r2*Math.sin(a2*.12),
"#a9e0ff")}}POD.forEach(([x,k],i)=>{let t=ramp(f,26+i*6,52+i*6),u=lerp3(-32-i*6,x,t);t>0&&mirrored(d,u,t<1,l=>baby(l,u,55,f+i*3,{kind:k,walk:t<1,jet:t>=1?bump(f,58+i*4,61+i*4,64+i*
3,70):0}))})}}),add("crew","Using subagents","Swims with his pod",{len:48,speed:1.2,keep:1,pose:f=>({...crawl(f,1.2,16,5),dx:-19,sq:f%8<3?.035:0,tail:8*wave(f,3),eye:"happy",smile:1}),
fx:(d,f)=>[[68,0],[81,2]].forEach(([x,k],i)=>baby(d,x-4,55,f+i*3,{kind:k,walk:1}))}),add("teach","Using subagents","Teaches them to spout",{len:72,keep:1,pose:f=>{let k=bump(f,4,8,
14,20);return{sp:.7*k,tail:-8*k,eye:f>26&&f<62?"happy":"calm",ly:f>26?1:0,smile:1}},fx:(d,f)=>POD.forEach(([x,k],i)=>{let t=28+i*13;baby(d,x,55,f,{kind:k,jet:bump(f,t,t+3,t+8,t+12),
up:f>t&&f<t+10?1:0,shut:f>t&&f<t+11})})}),add("thanks","Using subagents","Gives them a shower",{len:72,once:1,keep:1,pose:f=>{let k=bump(f,4,12,54,66);return{lean:-2*k,n2x:-7*k,n2y:-8*
k,mouth:.15*k,sp:.5*k,eye:"happy",smile:1}},fx:(d,f)=>{POD.forEach(([x,k],i)=>{let t=ramp(f,50+i*3,71);baby(d,lerp3(x,-34,t),55,f,{kind:k,walk:t>0,up:f<48&&(f+i*6)%12<6?2:0,open:f<
48})}),f>10&&f<56&&hearts(d,f,-2,40,3,12,12)}});let ship=(d,x,y,f=0)=>{let b=Math.sin(f/5);part(d,l=>poly(l,[[x-12,y-6-b],[x-8,y-5],[x+7,y-5],[x+12,y-8+b],[x+8,y+.9],[x-8,y+.9]]),WOOD2,
{tidy:!1});for(let[i,h]of[[-5,13],[3,17]])line2(d,x+i,y-5,x+i,y-5-h,WOOD2[0]),part(d,l=>blob(l,[[x+i-4,y-3-h],[x+i+4,y-3-h],[x+i+5,y-9],[x+i,y-8],[x+i-5,y-9]]),FUR,{tidy:!1});rect(
d,x+3,y-24,3,2,REDS[1]);for(let i of[-5,-1,3])put2(d,x+i,y-2,GOLD2[1])};add("dick",EGG,"Call him Ishmael",{len:144,once:1,keep:1,pose:f=>{let k=bump(f,4,12,120,134);return{track:0,
face:keys(f,[2,.42],[14,1],[30,1],[70,.2],[100,-.6],[132,.42]),dy:0,lean:3*wave(f,1)*k,sp:.4*bump(f,60,64,72,80),eye:f>40&&f<56?"half":f>60&&f<80?"happy":"open",ly:f>30&&f<110?-1:0,
tail:10*wave(f,1),noshadow:k>.3}},post:(d,f)=>{let k=ramp(f,2,12)*(1-ramp(f,132,143));if(k<=0)return d;for(let x=1;x<103;x++){let e2=Math.min(1,x/10,(104-x)/10),y=Math.round(56-7*k*
e2+Math.sin((x+f*1.2)/5)*1.2*k)+20;for(let q=y;q<=76;q++)d[q*104+x]=q===y?FOAM:q-y>3?SEA[0]:SEA[1]}let sx=keys(f,[12,-26],[58,0],[80,8],[128,98]),t=layer(),lift=26*bump(f,58,76,88,
108);f>10&&f<132&&ship(t,sx,49-lift,f);let s=layer();if(f>40&&f<60){let a2=Math.sin(f)>0?1:0;rect(s,sx+9,38-lift,2,3,INK3),rect(s,sx+9-a2*2,37-lift-a2,3,1,INK3)}for(let i=0;i<d.length;i++)
t[i]&&(d[i]===void 0||!0)&&!(d[i]===FOAM||d[i]===SEA[1]||d[i]===SEA[0])&&(d[i]=t[i]),s[i]&&(d[i]=s[i]);return d}}),add("ship",EGG,"So that is where it went",{len:128,once:1,keep:1,
pose:f=>{let a2=bump(f,6,26,30,33),s=bump(f,32,35,48,56);return{fat:.1*a2+.03*(a2>.5?Math.sin(f*2):0),lean:6*a2,mouth:1.6*s,sq:.06*s,dx:5*bump(f,32,36,60,80),tail:24*s-14*a2,eye:f>
10&&f<46?"shut":f>46&&f<100?"wide":"calm"}},held:(d,f)=>{if(f>32&&f<48){let t=go(f,32,47);ship(d,lerp3(44,-2,t),lerp3(56,52,arc(t)),f)}},fx:(d,f)=>{if(f>=48&&f<118){let x=keys(f,[48,
-2],[60,-4],[100,-4],[118,-34]);ship(d,x,55,f)}f>34&&f<50&&splash2(d,f-34,6,16,10)}}),add("jonah",EGG,"Somebody lives in there",{len:128,once:1,keep:1,pose:f=>{let k=bump(f,6,18,100,
114);return{mouth:1.6*k,lean:3*k,face:1,eye:f>30&&f<90?"half":k>.3?"shut":"calm",tail:5*wave(f,1)}},held:(d,f)=>{if(bump(f,14,24,92,102)<.2)return;let g=f%8<4?1:0;ell(d,26,48,7+g,5,
"#a8562e"),ell(d,26,48.5,5,3.6,"#e09a4a"),rect(d,22,52,9,1,WOOD2[0]),rect(d,23,47,2,5,INK3),rect(d,23,45,2,2,"#ffd9b0"),f>50&&f<78&&f%8<4?rect(d,21,45,2,1,INK3):rect(d,21,48,2,1,INK3),
rect(d,28,49,1,3,PAPER),rect(d,28,47-g*0,1,2,f%6<3?"#ffe08a":"#ffb545")},fx:(d,f)=>{f>48&&f<82&&shout3(d,0,28,"SHUT!",Math.min(ramp(f,48,52),1-ramp(f,76,82)),"#ffd166")}});let pot=(d,x,y,a2=0)=>inFrame(
x,y,a2,0,0,()=>{for(let[i,c]of[[-3,"#ff9db0"],[0,"#b496f5"],[3,"#ff6b8a"]])line2(d,i,-2,i,-6,"#46b06a"),rect(d,i-1,-8-(i?0:1),3,3,c),put2(d,i,-7-(i?0:1),GOLD2[1]);part(d,l=>poly(l,
[[-5,-2],[6,-2],[4,5.9],[-3,5.9]]),["#a8562e","#d97b45","#f2a878"],{tidy:!1})});add("petunia",EGG,"Oh no, not again",{len:128,once:1,keep:1,pose:f=>{let u=go(f,2,16),k=u*(1-ramp(f,
88,94));if(f<94)return{dy:-12*k,rot:.22*k+.05*wave(f,2)*k,tail:-30*k+8*wave(f,4)*k,...pose(WIDEUP,k*(.8+.2*wave(f,6))),eye:f<14||f<60?"open":"wide",lx:f>30&&f<60?flip(f,12):0,ly:f>
60?1:0,mouth:f>74?.5:0,noshadow:k>.2};let q=go(f,93,97)*(1-go(f,104,120));return{sq:.36*q,tail:48*q,eye:f<110?"x":"calm"}},bg:(d,f)=>{if(!(f<10||f>92))for(let i=0;i<9;i++){let y=58-
(f*4+i*23)%82,x=-13+i*37%96;y>-19&&line2(d,x,y,x,Math.min(58,y+6),"#cfc8ff88")}},fx:(d,f)=>{if(f>14&&f<92&&pot(d,-4,keys(f,[14,-30],[32,26],[80,28],[92,50])+2*wave(f,1),.15*wave(f,
2)),f>=92){let q=ramp(f,104,124)**1.5;pot(d,-4-26*q,50-Math.abs(Math.sin(q*9)),-5*q)}dust(d,f-93,38,22)}});let cliff=(d,k)=>grow(d,k,38,56,l=>part(l,m=>blob(m,[[8,57],[14,50],[22,48],
[30,45],[38,46],[46,44],[54,49],[62,50],[68,57]]),["#4a4d5e","#6b6f84","#979cb3"],{n:2}));add("leap",EGG,"Free at last",{len:112,once:1,keep:1,pose:f=>{let j=ramp(f,24,74),u=f>24&&
f<74,a2=u?arc(j):0;return{dx:f<24?11*go(f,4,20):f<74?lerp3(11,-24,j):-24*(1-go(f,82,104)),dy:-30*a2,rot:u?lerp3(.8,-.8,j)*Math.min(1,a2*3):0,tail:u?30*Math.cos(j*Math.PI):6*wave(f,
3),sq:.15*(bump(f,18,22,23,25)+bump(f,74,76,78,84)),...pose(WIDEUP,a2),eye:u?"happy":"calm",smile:1}},bg:(d,f)=>{let k=bump(f,0,12,90,108);if(k>.05){for(let i=0;i<9;i++)raw(d,-8+i*
11,6+i*7%15,"#ffe08a");cliff(d,k)}},fx:(d,f)=>{let k=bump(f,6,14,88,102),up=bump(f,26,34,66,76);k>.1&&grow(d,k,21,46,l=>{baby(l,21,45,f,{kind:4,shut:up>.5}),up>.3&&part(l,m=>rect(m,
15,41-7*up,2,6*up+2),BABIES[4][0],{tidy:!1})}),splash2(d,f-24,50,12,9),splash2(d,f-74,12,16,12)}});let bird=(d,x,y,f,c)=>{let u=f%6<3;part(d,l=>{ell(l,x,y,2.6,2),rect(l,x+2,y-1,3,2),
u?poly(l,[[x,y],[x+3,y-5],[x+3,y]]):poly(l,[[x,y],[x+3,y+5],[x+3,y]])},c,{tidy:!1}),rect(d,x-5,y,2,1,GOLD2[1]),put2(d,x-2,y-1,INK3)};add("birds",EGG,"Over capacity",{len:144,once:1,
keep:1,pose:f=>{let k=go(f,34,56)*(1-go(f,104,122));return{dy:-14*k+(k>.9?Math.round(wave(f,2)):0),sq:.1*k+.08*bump(f,122,124,126,134),tail:26*k,n1y:-2*k,eye:k>.3?"happy":f>16&&f<36?
"open":"calm",smile:1,ly:f>16&&f<34?-1:0,noshadow:k>.1}},fx:(d,f,P)=>{let C=[["#d9702b","#ff9d4d","#ffd09a"],["#b8344a","#f0616a","#ffb0ac"],["#d9702b","#ff9d4d","#ffd09a"],["#2c7a\
4b","#46b06a","#8fdc95"]],up=-30*(1-go(f,4,26))-34*go(f,122,142),dy=P.dy;[[12,2],[28,-6],[46,-5],[62,3]].forEach(([x,y],i)=>{let by=y+12+dy+up+Math.round(Math.sin(f/4+i)*.8);if(f>26&&
f<122){let[bx,b2]=[[20,40],[29,28],[45,28],[57,42]][i];line2(d,x+1,by+3,bx,b2+dy,"#e8d9b0")}bird(d,x,by,f+i*2,C[i])})}}),add("balloon",EGG,"Too much air",{len:144,once:1,keep:1,pose:f=>{
let k=go(f,6,40)*(1-go(f,84,92)),up=go(f,34,66);if(f<84)return{fat:.3*k,dy:-16*up,rot:.1*wave(f,1)*up,tail:-14*k,n1y:-8*k,n1x:4*k,n2x:-6*k,n2y:-8*k,eye:f>34?"wide":"shut",mouth:0,noshadow:up>
.1,lx:flip(f,12),ly:up>.4?1:0};let j=ramp(f,84,116),a2=TAU2*2*ease2(j);if(f<116)return{fat:.3*(1-go(f,84,104)),dx:18*Math.sin(j*TAU2*1.5)*(1-j*.2)*Math.min(1,j*5),dy:lerp3(-16,0,j*
j)-6*Math.abs(Math.sin(j*9))*(1-j),rot:-a2,mouth:.5*(1-j),tail:20,n1y:-8*(1-j),n2y:-8*(1-j),eye:"x",noshadow:1};let q=go(f,115,119)*(1-go(f,122,138));return{sq:.3*q,tail:40*q,eye:f<
128?"x":"calm"}},fx:(d,f,P)=>{if(f>84&&f<112)for(let i=0;i<5;i++){let t=f-i*1.5;ell(d,38+P.dx+14*Math.cos(f*.5+i),42+P.dy+8*Math.sin(f*.5+i),1.6-i*.2,1.6-i*.2,"#cfc8ff")}dust(d,f-116,
38,20)}});let BOW=["#ff6b7d","#ff9d4d","#ffd166","#4fd18b","#6cc4ec","#b496f5"];add("rainbow",EGG,"An old favourite",{len:128,once:1,keep:1,pose:f=>{let k=bump(f,4,16,104,122),s=Math.
floor(f/4)%2;return{dy:-12*k+(k>.9?-s*2:0),tail:26*k+12*(s?1:-1)*k,n1y:-6*k*s,n2y:-6*k*(1-s),n2x:-4*k,rot:0,eye:k>.4?"happy":"calm",smile:1,noshadow:k>.1}},bg:(d,f,P)=>{let n=Math.
round(46*bump(f,14,34,90,112));for(let x=0;x<n;x++)for(let i=0;i<6;i++){let w=Math.floor((x+f)/6)%2;rect(d,88-x,28+P.dy+6+i*2+w,1,2,BOW[i])}if(f>14&&f<110)for(let i=0;i<6;i++){let x=(f*
3+i*27)%108-20,y=[-12,2,50,14,-4,40][i];star(d,x,y,(f+i*3)%12<6?2:1,WHITE)}},fx:(d,f)=>{f>20&&f<104&&notes(d,f,6,20,2)}}),add("caught",EGG,"It was this big",{len:128,once:1,keep:1,
pose:f=>{let p=f>28&&f<62,s=p?Math.sin(f*.7)*bump(f,28,32,57,61):0,l=bump(f,72,78,108,118);return{n2x:-8*bump(f,6,14,64,72)-6*l,n2y:-10*bump(f,6,14,64,72)-11*l,n1x:4*l,n1y:-14*l,dx:(1+
2*s)*bump(f,26,30,58,62),lean:6*bump(f,26,30,58,62)+3*s+5*l,tail:16*s,face:REST2.face*(1-.9*l),eye:p?"mad":l>.4?"happy":f>20&&f<28?"wide":"calm",mouth:.5*(bump(f,2,5,9,14)+bump(f,60,
64,67,72)),smile:1}},bg:(d,f)=>pool(d,-4,11,bump(f,0,10,112,124)),fx:(d,f,P)=>{let k=bump(f,4,12,62,70);if(k>.1){let[x,y]=spot(P,()=>{let[a2,b2]=B(P,22.6,48);return[a2-11,b2-6]}),b=f>
28&&f<62?3:0;line2(d,x+3,y+3,x-3*k,y-12*k+b,WOOD2[1],2),f<62&&line2(d,x-3*k,y-12*k+b,-4+(b?2*Math.sin(f):0),54,"#dcd8f0"),b&&splash2(d,f%10*1.6,-4,7,5)}let t=ramp(f,62,76);if(f>61&&
f<116){let x=lerp3(-4,4,t),y=lerp3(54,55,t)-22*arc(t);inFrame(x,y,t<1?t*TAU2:0,0,0,()=>{part(d,l=>{ell(l,0,-1,2.4,1.6),rect(l,2,-2,2,3)},GOLD2,{tidy:!1}),put2(d,-1,-1,INK3)})}splash2(
d,f-62,-4,10,8)}}),add("orchestra",EGG,"The deepest voice",{len:128,once:1,keep:1,pose:f=>{let b=bump(f,0,10,116,127),g=bump(f,40,48,98,108);return{...breathe(f),lean:9*g+2*b,mouth:(.6+
.25*wave(f,5))*g,n2x:-7*g,n2y:(-10-3*wave(f,3))*g,n1x:4*g,n1y:-12*g,tail:-10*g,eye:f>20&&f<106?"shut":"calm"}},bg:(d,f)=>{let k=bump(f,4,16,108,122);if(k>.05)for(let y=-19;y<55;y++){
let w=6+(y+19)*.34;for(let x=Math.round(38-w*k);x<=38+w*k;x++)(x+y)%2&&raw(d,x,y,"#ffe9a088")}},fx:(d,f,P)=>{let k=bump(f,8,16,112,122);if(k>.2){let[x,y]=spot(P,()=>{let p=turned(P,
42*clamp2((P.face-.5)*2),51+2*clamp2((P.face-.5)*2),19);return[p[0]+5,p[1]]});grow(d,k,x,y,l=>{part(l,m=>{poly(m,[[x,y],[x-5,y-3],[x-5,y+3]]),poly(m,[[x,y],[x+5,y-3],[x+5,y+3]])},REDS,
{tidy:!1})})}if(f>44&&f<104&&(lines(d,P,f),notes(d,f,4,26,3)),f>104)for(let i=0;i<5;i++){let t=f-104-i*2;if(t>0&&t<20){let x=-8+i*8,y=Math.min(55,-10+t*5);rect(d,x,y-2,2,2,"#ff4d6d"),
put2(d,x,y,"#46b06a")}}}});let BOXES=[[-11,0,0],[0,0,1],[11,0,2],[-5,1,3],[6,1,4],[0,2,5]],PAINTS=[["#a81b2c","#d62f3f","#f0616a"],["#c98a1b","#ffc94d","#ffe9a0"],["#2c7a4b","#46b0\
6a","#8fdc95"],["#5a3fa8","#8b62e0","#b496f5"],["#c65f22","#ff9d4d","#ffd09a"],["#8a8fa8","#dfe3f0","#ffffff"]],container=(d,x,y,c)=>{part(d,l=>rect(l,x-5,y-6,10,6),PAINTS[c],{tidy:!1});
for(let i of[-3,-1,1,3])rect(d,x+i,y-5,1,4,PAINTS[c][0])};add("containers",EGG,"It works on his back",{len:144,once:1,keep:1,pose:f=>{let hit=BOXES.reduce((a2,_,i)=>a2+bump(f,15+i*
11,17+i*11,18+i*11,23+i*11),0),h=bump(f,84,90,104,112),up=bump(f,114,118,120,126);return{sq:.07*hit+.02*go(f,70,74)*(1-go(f,112,118)),tail:8*hit+12*wave(f,3)*h,ly:f>6&&f<74||f>112&&
f<134?-1:0,face:REST2.face*(1-h),eye:hit>.5?"shut":h>.4?"happy":f>60&&f<84?"half":"open",smile:h>.4,lean:-3*up}},fx:(d,f,P,o)=>{let[c1,c0]=crown2(P),cx2=c1+5,y0=c0+2-onHat(o),away2=go(
f,112,136);BOXES.forEach(([x,r2,c],i)=>{let t=ramp(f,2+i*11,16+i*11),rest=y0-r2*7+(r2?0:Math.abs(x)*.16),sway=r2*1.4*wave(f,3)*bump(f,86,92,100,108),y=lerp3(-26,rest,ease2(t))-60*away2;
t<=0||y<-24||((t<1||away2>0)&&(line2(d,cx2+x,y-7,cx2+x,-20,"#6f6a86"),rect(d,cx2+x-1,y-9,3,2,GOLD2[1])),container(d,cx2+x+sway,y,c))})}});let BLOCKS=[[[0,0],[1,0],[2,0],[2,1]],[[6,
0],[5,0],[4,0],[4,1]],[[0,1],[1,1],[0,2],[1,2]],[[5,1],[6,1],[5,2],[6,2]],[[2,2],[2,3],[1,3],[0,3]],[[4,2],[4,3],[5,3],[6,3]],[[3,0],[3,1],[3,2],[3,3]]],TINTS=[["#ff9d4d","#c65f22"],
["#6c8cff","#3546c4"],["#ffd166","#c98a1b"],["#ff6b7d","#a81b2c"],["#b496f5","#5a3fa8"],["#4fd18b","#2c7a4b"],["#8fe6ff","#3a9fc9"]];add("blocks",EGG,"The long one",{len:152,once:1,
keep:1,pose:f=>{let wait=f>84&&f<100,joy=bump(f,116,120,136,146);return{face:.6*bump(f,2,10,118,128)+REST2.face*(1-bump(f,2,10,118,128)),dx:3*bump(f,2,10,120,130),ly:f>6&&f<114?f%13<
7?-1:1:0,eye:joy>.3?"happy":wait?"half":f>100&&f<116?"wide":"open",smile:joy>.3,dy:0,sq:-.05*joy*Math.abs(wave(f,3)),tail:14*wave(f,3)*joy}},bg:(d,f)=>{if(f>124)return;let gone=ramp(
f,116,124);BLOCKS.forEach((cells,i)=>{let land=i<6?18+i*12:112,t=land-f,drop2=Math.max(0,Math.ceil(t/2)*2)*6;if(!(t>13))for(let[c,r2]of cells){let x=-15+c*4,y=52-r2*4-drop2;if(gone&&
(c<gone*4||c>6-gone*4))continue;let lit=f>112&&f%4<2;y<-20||(rect(d,x,y,4,4,lit?WHITE:TINTS[i][1]),rect(d,x,y,3,3,lit?WHITE:TINTS[i][0]),lit||put2(d,x,y,WHITE))}})},fx:(d,f)=>{f>116&&
f<146&&twinkle(d,f-116,[[-8,40,0],[4,46,4],[10,36,10]])}});let tower=(d,x,w,h,f,c=0)=>{part(d,l=>{rect(l,x,56-h,w,h),c&&rect(l,x+2,53-h,w-4,3)},[["#4a4d6e","#696d96","#8f93bd"],["#\
5c4a6e","#846a96","#ae93bd"],["#46606e","#64879a","#93b3c4"]][c],{tidy:!1});for(let y=59-h;y<53;y+=4)for(let q=x+2;q<x+w-2;q+=3)rect(d,q,y,1,2,hash(q*7+y)>.35?"#ffe08a":"#33364e")},
CITY=[[-14,9,25,1],[-3,8,17,0],[7,7,12,2]];add("kaiju",EGG,"Big in the city",{len:152,once:1,keep:1,pose:f=>{let k=bump(f,16,28,124,138),r2=bump(f,34,38,52,58),b=bump(f,72,78,100,106),
st=bump(f,20,22,23,27)+bump(f,28,30,31,35);return{face:lerp3(REST2.face,1,Math.max(r2,b)),dx:5*k,lean:11*r2+4*b+4*k,sq:.08*st,tail:16*wave(f,2)*k,n2x:-5*k,n2y:-9*k,mouth:1.1*r2+.75*
b,eye:k>.3?f>108&&f<126?"calm":"mad":"calm"}},bg:(d,f)=>{let up=go(f,0,14);CITY.forEach(([x,w,h,c],i)=>{let fall=ramp(f,80+(2-i)*7,92+(2-i)*7),n=Math.round(h*up*(1-fall)),j=fall>0&&
fall<1?f%2?1:-1:0;n>3&&tower(d,x+j,w,n,f,c)})},fx:(d,f,P)=>{let[x,y]=tip(P),b=bump(f,72,76,100,104);if(f>36&&f<56&&lines(d,P,f),b>.1){let Y=lerp3(52,38,ramp(f,76,98));for(let i=0;i<=
28;i++){let t=i/28,w=(1.5+3*t)*b+.6*Math.sin(i+f*2);ell(d,lerp3(x+3,-15,t),lerp3(y,Y,t),w,w,"#5bb8ff")}for(let i=0;i<=28;i++){let t=i/28;ell(d,lerp3(x+3,-15,t),lerp3(y,Y,t),(.7+1.6*
t)*b,(.7+1.6*t)*b,WHITE)}}if(CITY.forEach(([a2,w],i)=>{let k=f-80-(2-i)*7;if(k>0&&k<18)for(let j of[-1,0,1])ell(d,a2+w/2+j*(3+k*.3),53-k*.4-(j?0:3),3.2-k*.16,3-k*.15,"#a59fae")}),bump(
f,14,26,108,130)>0){let hx=f<70?lerp3(-32,6,go(f,14,34))+4*wave(f,1):lerp3(6,-36,go(f,104,128)),hy=14+3*wave(f,1.5)+(f>38&&f<56?-4:0);part(d,l=>{ell(l,hx,hy,4,2.6),rect(l,hx+3,hy-1,
6,1),rect(l,hx+8,hy-3,1,3)},GREEN,{tidy:!1}),rect(d,hx-3,hy-1,2,2,"#bfe9ff"),rect(d,hx-(f%4<2?6:3),hy-5,f%4<2?13:7,1,"#dcd8f0")}}});let dory=(d,x,y,f,o={})=>inFrame(x,y,o.a||0,0,0,
()=>{let t=f%6<3?1:0,m=o.left?-1:1,box=(l,a2,b,w,h,c)=>rect(l,m>0?a2:-a2-w+1,b,w,h,c);part(d,l=>{ell(l,0,0,5,3.6)},["#23399e","#3f63f2","#86a4ff"],{tidy:!1}),part(d,l=>poly(l,[[-4*
m,0],[-9*m,-3-t],[-9*m,4+t]]),GOLD2,{tidy:!1}),box(d,-2,0,4,1,INK3),box(d,2,-2,2,2,WHITE),box(d,3,-1,1,1,INK3),o.open&&ell(d,5*m,1.4,1.2+o.open,1+o.open,"#7b2340")});add("fluent",EGG,
"Somebody speaks whale",{len:160,once:1,keep:1,pose:f=>{let g=bump(f,72,80,86,92),s=bump(f,104,110,124,134);return{lean:4*g,dx:-2*g,mouth:1.2*g+.25*bump(f,140,143,148,153),sp:s,fat:.07*
bump(f,92,98,102,106),tail:-14*s,eye:f<28?"calm":f<46?"open":f<70?"half":f>90&&f<104?"shut":s>.3?"happy":f<90?"open":"calm",n1y:0}},held:(d,f)=>{if(f>76&&f<93){let t=go(f,74,90);dory(
d,lerp3(2,30,t),lerp3(45,49,t),f)}},fx:(d,f,P)=>{if(f<77){let x=keys(f,[2,-26],[26,1],[70,1],[90,28]),y=44+1.5*wave(f,2);if(dory(d,x,y,f,{open:f>30&&f<66&&f%18<11?1:0}),f>30&&f<66)
for(let i=0;i<3;i++){let r2=(f+i*6)%18*.55;if(r2>1.5)for(let a2=-4;a2<=4;a2++)raw(d,x+6+r2*Math.cos(a2*.2),y+1+(r2+1)*Math.sin(a2*.2),"#ffd166")}}if(f>106&&f<158){let[jx,jy]=jetTop(
P),k=f-124,x=k<0?jx:jx-k*2.3,y=k<0?jy-1+wave(f,4):jy-1-1.5*k+.11*k*k;x>-26&&y<60&&dory(d,x,y,f,{a:k<0?.3*wave(f,4):lerp3(.5,-.8,ramp(k,0,22)),open:k<0?1:0,left:k>=0})}}}),ITEMS.letter=
(d,x,y,k=1)=>{let h=Math.max(3,Math.round(17*k)),w=Math.round(5+3*(1-k));part(d,l=>{rect(l,x-w/2,y-h+1,w,h),rect(l,x-w/2-2,y-Math.min(3,h)+1,w+4,Math.min(3,h)),rect(l,x-w/2-2,y-h+1,
w+4,Math.min(3,h))},["#c9cbe6","#ffffff","#ffffff"],{tidy:!1})},add("letter",EGG,"He used to be a lamp",{len:144,once:1,item:"letter",at:[8,55],pose:f=>{let hop2=(a2,b2)=>f>a2&&f<b2?
arc(ramp(f,a2,b2)):0,h=hop2(14,24),i=hop2(30,42),n=[66,74,82].map(a2=>hop2(a2,a2+7)).reduce((a2,b2)=>a2+b2),b=hop2(112,126),c=bump(f,8,12,13,16)+bump(f,24,26,27,32)+bump(f,60,64,65,
67)+bump(f,106,110,111,114)+bump(f,126,128,129,134),on=go(f,31,41)*(1-go(f,113,125)),look=bump(f,88,94,104,110);return{dx:6*go(f,14,24)*(1-go(f,30,40))-28*on,dy:-9*h-22*i-5*n-16*b-
16*on*(f<42?0:1-ramp(f,42,88)*.86),sq:.13*c,rot:.12*(h+i)-.1*b,tail:16*(h+i+b)-10*c+8*n,face:REST2.face*(1-look),eye:look>.4||f<60?"open":n?"happy":"calm",ly:f<30?1:0,noshadow:on>.3||
h>.3||b>.3}},bg:(d,f)=>{let k=f<42?1:f<88?1-.86*ramp(f,42,88)+.08*Math.abs(Math.sin(f*.4))*(1-ramp(f,80,88)):f<116?.14:lerp3(.14,1,snap(ramp(f,116,130)));ITEMS.letter(d,8,55,k)},fx:(d,f)=>dust(
d,f-125,38,18)}),add("crane",EGG,"One move",{len:144,once:1,keep:1,pose:f=>{let k=go(f,10,30)*(1-go(f,108,126)),j=bump(f,70,74,78,84),a2=1.28*k,w=f>30&&f<68?wave(f,1):0;return{rot:a2+
.04*w*k-.5*j,dy:(k?settle(a2)*.55:0)-6*k-12*j,dx:4*k-6*j,tail:-48*k+86*j,fluke:0,n1x:4*k,n1y:(-15+2*w)*k,n2x:-7*k,n2y:(-14-2*w)*k,face:REST2.face,eye:f>34&&f<60?"shut":j>.2?"mad":k>
.3?"open":"calm",mouth:.5*j,noshadow:0}},bg:(d,f)=>{let k=bump(f,4,20,116,132);if(k>.05){let y=60-34*k;for(let v=-18;v<56;v++){let w=Math.sqrt(Math.max(0,484-(v-y)**2));w&&!(v>y+2&&
(v-Math.round(y))%4===0)&&rect(d,Math.round(37-w),v,Math.round(w*2),1,v<y-6?"#ffd166":v<y+6?"#ff9d4d":"#ff7a5c")}}},fx:(d,f)=>{let k=f-73;if(k>=0&&k<7)for(let i=0;i<6;i++){let a2=Math.
PI*(.8+i*.13);line2(d,26+Math.cos(a2)*(9+k),44+Math.sin(a2)*(7+k),26+Math.cos(a2)*(13+k*1.6),44+Math.sin(a2)*(11+k*1.4),WHITE)}dust(d,f-84,38,14),dust(d,f-122,38,18)}});let busSign=(d,k)=>{
let h=50*k;h<3||(part(d,l=>rect(l,80,56-h,2,h),["#5f6480","#8a90ad"],{tidy:!1}),k>.5&&(part(d,l=>rect(l,75,54-h,12,10),BLUE,{tidy:!1}),rect(d,77,56-h,8,5,WHITE),rect(d,78,57-h,6,1,
INK3),rect(d,78,61-h,2,1,WHITE),rect(d,82,61-h,2,1,WHITE)))};add("busstop",EGG,"The night bus is late",{len:176,once:1,keep:1,pose:f=>{let j=f>84&&f<98?arc(ramp(f,84,98)):0,c=bump(
f,76,82,83,85)+bump(f,97,99,101,108),w=f>46&&f<84;return{...breathe(f),face:keys(f,[16,.42],[28,.1],[66,.1],[110,.1],[124,.7],[150,.7],[166,.42]),dy:-13*j,sq:.16*c,tail:20*j-8*c,ly:w&&
f%16<8?-1:0,eye:f>84&&f<100?"happy":f>100&&f<118?"wide":w?"open":"calm",smile:f>98&&f<118,noshadow:j>.3}},bg:(d,f)=>{busSign(d,bump(f,0,12,160,174));let lit=bump(f,122,134,146,158);
if(lit>.05)for(let i=0;i<40*lit;i++){let h=3+i*.35;for(let y=Math.round(44-h/2);y<44+h;y++)(-16+i+y)%2&&y<56&&raw(d,-16+i,y,"#ffe9a088")}},fx:(d,f,P)=>{let wet=bump(f,6,16,146,162),
big=f>98&&f<112,x=keys(f,[8,-28],[34,3],[148,3],[172,-30]),[cx2,cy2]=crown2(P),up=f>98&&f<110?Math.round(6*arc(ramp(f,98,110))):0;if(wet>.1)for(let i=0;i<(big?34:14)*wet;i++){let px=-15+
i*37%101,t=(f*(big?5:2.6)+i*19)%78,y=t-20,roof=px>x-10&&px<x+10?36-up:px>20&&px<60?cy2+P.dy*0+Math.abs(px-40)*.3:55;y<roof?(raw(d,px,y,"#8fd6ff"),raw(d,px,y+1,"#5b9bec"),big&&raw(d,
px,y+2,"#5b9bec")):y<roof+3&&(raw(d,px-1,roof-1,"#a9e0ff"),raw(d,px+1,roof-1,"#a9e0ff"))}let walk=f<34||f>148;mirrored(d,x,f<148,l=>{baby(l,x,55,f,{kind:0,walk,up,open:big,shut:f>60&&
f<84}),ITEMS.umbrella(l,x+1,50-up)}),f>44&&f<84&&f%16<5&&drop(d,cx2-1,cy2-5+f%16,"#8fd6ff")}}),ITEMS.plate=(d,x,y,k=1)=>{part(d,l=>poly(l,[[x-7,y-2],[x+8,y-2],[x+5,y+.9],[x-4,y+.9]]),
FUR,{tidy:!1}),k>.1&&part(d,l=>blob(l,[[x-5,y-2],[x-3,y-2-3*k],[x,y-2-5*k],[x+4,y-2-3*k],[x+5,y-2]]),["#e0a83c","#ffe08a","#fff3c4"],{tidy:!1}),k>.5&&ell(d,x,y-7,1.6,1.4,"#d9603f")},
add("noodle",EGG,"One noodle for two",{len:146,once:1,item:"plate",at:[4,55],pose:f=>{let k=bump(f,20,28,84,98),n=go(f,40,76),kiss=bump(f,74,78,84,92);return{face:lerp3(REST2.face,
.8,k),dx:-7*n*(1-go(f,86,100)),lean:-3*k,mouth:0,sq:.03*Math.abs(wave(f,4))*k*(1-kiss),eye:f<40?"calm":f<70?"half":f<100?"wide":f<134?"happy":"calm",smile:f>104&&f<136,tail:14*wave(
f,3)*bump(f,100,106,132,142),lx:-1,ly:0}},bg:(d,f)=>{let x=f<104?keys(f,[2,-30],[26,-8],[40,-8],[76,-6]):keys(f,[104,-6],[112,-6],[134,-32]);crab(d,x,55,f<28||f>110?f:0,f>80&&f<112)},
fx:(d,f,P)=>{if(ITEMS.plate(d,4,55,1),f>26&&f<86){let[mx,my]=tip(P),cx2=keys(f,[26,-8],[40,-8],[76,-6]),n=go(f,40,76),sag=lerp3(12,1,n),k=ramp(f,26,38);for(let i=0;i<=26*k;i++){let t=i/
26;rect(d,lerp3(mx+1,cx2+2,t),lerp3(my+1,51,t)-(4+sag*.25)*arc(t),2,1,"#ffe08a")}}let h=bump(f,78,82,104,116);h>.1&&grow(d,h,5,32,l=>art(l,1,27,[".##.##.","#######","#######",".###\
##.","..###..","...#..."],{"#":"#ff6b8a"})),f>90&&f<130&&hearts(d,f,8,38,2,10,14)}}),ITEMS.thumper=(d,x,y,k=0)=>{part(d,l=>rect(l,x,y-17-k,2,12),["#6f6a86","#a59fae"],{tidy:!1}),part(
d,l=>rect(l,x-2,y-19-k,6,4),GREY,{tidy:!1}),part(d,l=>rect(l,x-2,y-9,6,10),WOOD2,{tidy:!1}),rect(d,x-1,y-6,4,1,GOLD2[1])};let DUNE=["#b9783a","#e6b06a","#f8d9a2"];add("dune",EGG,"W\
alk without rhythm",{len:216,once:1,item:"thumper",back:"gone",at:[0,55],pose:f=>{if(f<80){let k=go(f,20,42);return{dy:42*k,rot:-.3*bump(f,20,28,34,42),eye:f<18?"calm":"shut",ly:1,
noshadow:f>4,tail:-20*k}}if(f>154){let k=1-go(f,172,186);return{dy:42*k,eye:f<184?"shut":f<204?"happy":"calm",smile:f>184&&f<206,noshadow:1,tail:14*k+10*wave(f,3)*bump(f,186,190,200,
206)}}let u=f<98?34-40*snap(ramp(f,80,96)):lerp3(-6,-7,go(f,104,116)),a2=f<104?1.35:1.35*(1-go(f,104,118)),dive=go(f,134,153);return{dy:f<104?u:lerp3(-6,0,go(f,104,118))-10*bump(f,
104,109,110,118)+42*dive,rot:a2-.3*bump(f,134,141,146,153),dx:-30,mouth:f<98?1.5:1.5*(1-go(f,98,103))+.5*bump(f,122,125,128,132),sq:.16*bump(f,116,119,120,128),tail:f<104?-60:-60*(1-
go(f,104,112))+26*bump(f,114,118,120,128)-20*dive,face:f<126?1:lerp3(1,REST2.face,go(f,126,134)),eye:f<104?"mad":f<122?"shut":"calm",noshadow:1}},held:(d,f)=>{f>86&&f<101&&ITEMS.thumper(
d,lerp3(-1,5,go(f,92,101)),34-4*ramp(f,86,92)+10*go(f,92,101))},post:(d,f)=>{let k=go(f,0,14)*(1-go(f,194,214));if(k<=.02)return d;let mx=f<100?keys(f,[36,40],[52,64],[80,1]):keys(
f,[150,8],[174,40]),mh=5*(bump(f,32,40,78,84)+bump(f,142,150,172,178)),boom=f>80&&f<124?1:0;for(let x=1;x<103;x++){let q=x-16,e2=Math.min(1,x/12,(104-x)/12),top=56-6*k*e2+.9*Math.sin(
q/9)*k-mh*Math.exp(-(((q-mx)/7)**2))+boom*3*k*Math.exp(-(((q-3)/12)**2)),y=Math.round(top)+20;for(let v=Math.min(y,77);v<80;v++)d[v*104+x]=v>76?void 0:v===y?DUNE[2]:v-y<3||(x*7+v*3)%
11?DUNE[1]:DUNE[0]}if(f<86&&ITEMS.thumper(d,1,56-6*k+(f>74?2*ramp(f,74,80)-14*ramp(f,81,86):0),f>10&&f<80?[5,4,3,2,1,0,0,0][f%8]:0),f>36&&f<80||f>150&&f<172)for(let i=0;i<4;i++){let t=(f+
i*3)%12;rect(d,mx+(f<52||f>100?-1:1)*(3+t*.8),48-4*arc(t/12),1,1,DUNE[2])}for(let s of[80,116,172])for(let i=0;i<16;i++){let t=(f-s-2*hash(i))/(14+6*hash(i+3));t>0&&t<1&&rect(d,(s>
170?40:s>100?7:3)+(i-7.5)*1.6+(i-7.5)*2.6*t,50-(14+16*hash(i+9))*arc(t),i%3?2:3,2,DUNE[i%3])}return d}});let squeeze=(d,cx2,wide,tall=1,foot=0)=>{if(tall<.99){let e2=layer();for(let y=0;y<
80;y++){let v=y-20>foot?y:Math.round(foot+20-(foot+20-y)/tall);if(v>=0)for(let x=0;x<104;x++)e2[y*104+x]=d[v*104+x]}d=e2}let n=layer();for(let y=0;y<80;y++){let w=wide(y-20);if(!(Math.
abs(w)<.04)){if(w===1){for(let x=0;x<104;x++)n[y*104+x]=d[y*104+x];continue}for(let x=0;x<104;x++){let q=Math.round(cx2+16+(x-cx2-16)/w);q>=0&&q<104&&(n[y*104+x]=d[y*104+q])}}}return n},
DARK=["#1d1b30","#34314f","#5c5a7d"];ITEMS.magichat=(d,x,y)=>{part(d,l=>{poly(l,[[x-7,y-11],[x+7,y-11],[x+6,y+.9],[x-6,y+.9]]),rect(l,x-10,y-13,21,3)},DARK,{tidy:!1}),rect(d,x-6,y-
9,13,2,REDS[1])},add("steal-magic",EGG,"He is what comes out of the hat",{len:144,once:1,item:"magichat",at:[2,55],pose:f=>{let into=go(f,12,26)*(1-go(f,106,120)),up=bump(f,10,20,24,
32)+(f>102&&f<122?arc(ramp(f,102,122)):0),stuck=f<60?go(f,27,42):f<104?1-.62*snap(ramp(f,68,76))-.1*Math.abs(Math.sin((f-76)*.5))*bump(f,76,78,96,102):(1-ramp(f,103,107))*.38,ta=bump(
f,126,130,138,143);return{dx:-36*into,dy:-14*into-5*up+62*stuck,rot:-1.45*into,tail:20*into*(1-ta)+(f>70&&f<104?26*Math.sin(f*.8):0),sq:.2*bump(f,118,121,122,128),...pose(WIDEUP,ta),
eye:f<12?"open":f<60?"wide":f<124?"x":"happy",smile:ta>.4,noshadow:into>.1,ly:f<12?1:0}},post:(d,f)=>{let k=f>16&&f<118,n=d;if(k){let t=f<60?go(f,26,32):1-ramp(f,103,108),rim=44;n=
squeeze(d,2,y=>y>rim?f<60&&t<.9||f>=108?1:0:lerp3(1,lerp3(.22,1,ease2(clamp2((rim-y)/26))),t),1-.16*go(f,16,26)*(1-go(f,108,118)),44)}let j=f>44&&f<104?(f%4<2?1:-1)*bump(f,44,50,98,
103):0;return ITEMS.magichat(n,2+j,55),f>44&&f<72&&twinkle(n,f-44,[[-10,34,0],[2,26,6],[13,35,3]]),f>126&&twinkle(n,f-126,[[8,20,0],[66,14,4]]),n},fx:(d,f)=>dust(d,f-119,38,20)});let tutu=(d,x,y,a2=0,w=1)=>inFrame(
x,y,a2,0,0,()=>{let layerOf=(r2,top,low,c)=>part(d,l=>{let o=[[-6*w,-3],[6*w,-3],[r2*w*.8,top]],n=7;for(let i=0;i<=n;i++){let q=r2*w*(1-2*i/n);o.push([q,low],[q-r2*w/n,low+(i<n?2:0)])}
o.push([-r2*w*.8,top]),poly(l,o)},c,{tidy:!1});layerOf(20,-1.5,3,["#e58fb4","#ffc4dc","#ffe3ef"]),layerOf(15,-2.5,0,["#f0a6c6","#ffe3ef","#ffffff"]),rect(d,-9*w,-3,18*w,1,"#d968a0")});
ITEMS.tutu=(d,x,y)=>tutu(d,x,y-4,0,.5),add("steal-ballet",EGG,"Prima ballerina",{len:160,once:1,item:"tutu",at:[4,55],pose:f=>{let k=go(f,16,34)*(1-go(f,112,117)),j=f>92&&f<114?arc(
ramp(f,92,114)):0,a2=1.3*k,q=f>113?1-go(f,124,138):0;return{rot:a2,dy:(k?settle(a2)*.55:0)-6*k-20*j,dx:4*k,tail:-44*k+46*q,sq:.3*q+.1*bump(f,86,90,91,93),n1x:4*k,n1y:-15*k,n2x:-6*k,
n2y:-14*k,eye:f>113&&f<128?"x":k>.3?"shut":"calm",noshadow:j>.2}},post:(d,f)=>{let on=go(f,6,16)*(1-go(f,142,154)),k=go(f,16,34)*(1-go(f,112,117));tutu(d,lerp3(4,lerp3(40,41,k),on),
lerp3(51,lerp3(48,42,k),on)-14*arc(on)*(on<1?1:0)-(f>92&&f<114?20*arc(ramp(f,92,114)):0)+(f>113?3:0),.16*k,lerp3(.5,1,on));let turn=5*ease2(ramp(f,40,82))+3*ramp(f,93,113),c=Math.cos(
turn*TAU2);return f>40&&f<113&&Math.abs(c)<.995?squeeze(d,41,()=>Math.abs(c)<.3?.3*(Math.sign(c)||1):c):d},bg:(d,f)=>cracks(d,ramp(f,114,118)*(1-ramp(f,146,156)),38),fx:(d,f)=>{dust(
d,f-114,38,24),rubble(d,f-114,38),f>30&&f<92&&notes(d,f,4,26,2)}});let pour=(d,k,f,high=7,c=SEA)=>{if(!(k<=.02))for(let x=1;x<103;x++){let e2=Math.min(1,x/10,(104-x)/10),y=Math.round(
56-high*k*e2+Math.sin((x+f*1.2)/5)*1.1*k)+20;for(let v=y;v<80;v++)d[v*104+x]=v>76?void 0:v===y?FOAM:v-y<4?c[1]:c[0]}};add("steal-bow",EGG,"Too heavy for the front of the ship",{len:176,
once:1,keep:1,pose:f=>{let on=go(f,24,36),k=bump(f,40,52,92,100),t=go(f,84,112),sunk=go(f,88,128)*(1-go(f,148,168)),h=f>24&&f<38?arc(ramp(f,24,38)):0;return{dy:-15*on*(1-go(f,86,118))-
8*h+27*sunk+(f>38&&f<84?Math.round(wave(f,1)):0),rot:.12*k-.28*t*(1-go(f,118,134)),...pose(WIDEUP,k),lean:0,tail:12*k+6*wave(f,2)*k,eye:f>52&&f<84?"shut":f>86&&f<118?"wide":f>118&&
f<150?"half":"calm",smile:f>50&&f<86,noshadow:1}},bg:(d,f)=>{let x=90*(1-go(f,6,26)),t=go(f,84,124),y=30*go(f,96,134);f<134&&f>5&&inFrame(52,50,-.32*t,x,y,()=>{part(d,l=>poly(l,[[-54,
-11],[-44,-8],[33,-8],[31,14],[-34,14]]),["#23273c","#3a4060","#5d6690"],{tidy:!1}),rect(d,-45,-5,77,1,REDS[1]),rect(d,-44,-4,76,1,REDS[1]);for(let i of[-24,-12,0,12,24])rect(d,i,-1,
3,2,"#ffe08a");for(let i of[-50,-44,20,26,32])rect(d,i,-16,1,7,"#dcd8f0");line2(d,-53,-17,-43,-15,"#dcd8f0"),rect(d,20,-16,13,1,"#dcd8f0")})},post:(d,f)=>{if(pour(d,go(f,0,14)*(1-go(
f,152,174)),f),f>112&&f<150)for(let i=0;i<5;i++){let t=(f+i*8)%20;airy(d,14+i*13%60,46-t*.5,1+i%3*.7)}return d},fx:(d,f)=>{if(f>44&&f<86)for(let i=0;i<4;i++){let x=(f*3+i*31)%110-16;
line2(d,x,4+i*9,x+7,4+i*9,"#dcd8f088")}}});let spook=(d,x,y,f,o={})=>{o.eyes||part(d,l=>{blob(l,[[x-5,y-5],[x-4,y-10],[x,y-12],[x+4,y-10],[x+5,y-5],[x+5,y],[x-5,y]]);for(let i of[-4,
0,4])rect(l,x+i-1+(f%8<4?0:1),y,2,1)},["#c65f22","#ff9d4d","#ffd09a"],{tidy:!1});for(let i of[-3,2])rect(d,x+i,y-9,3,4,WHITE),rect(d,x+i+(o.look||0),y-8,2,2,"#2b3fae")};add("steal-\
chomp",EGG,"All of them at once",{len:144,once:1,keep:1,pose:f=>{let g=bump(f,40,50,70,76),b=bump(f,100,103,108,113),full=go(f,72,78)*(1-go(f,104,124));return{mouth:1.5*g+.6*b,lean:-2*
g+5*b,dx:2*g+(g>.9?.7*Math.sin(f*2):0),fat:.13*full-.04*g,sq:.05*bump(f,75,78,80,84),tail:-14*g,eye:g>.3?"mad":f>76&&f<98?"happy":"calm",smile:f>78&&f<98,ly:0}},held:(d,f)=>{for(let i=0;i<
6;i++){let t=ramp(f,46+i*2,54+i*2);t>.5&&t<1&&rect(d,lerp3(12-i*5,30,t*t),48,2,2,"#ffe9a0")}f>60&&f<74&&spook(d,lerp3(-9,28,ramp(f,60,72)**2),54,f,{look:-1})},fx:(d,f,P)=>{let come2=30*
(1-go(f,2,18));for(let i=0;i<6;i++){let t=ramp(f,46+i*2,54+i*2);t<=.5&&rect(d,lerp3(12-i*5,30,t*t)-come2,48,i===5?3:2,i===5?3:2,"#ffe9a0")}if(f<=60&&f>16&&spook(d,keys(f,[18,-30],[
38,-9])+(f>46&&f%4<2?1:0),54,f,{look:f>44?-1:1}),f>44&&f<72)for(let i=0;i<5;i++){let t=(f*2+i*7)%24/24,x=lerp3(-16,12,t);line2(d,x,34+i*5+(12-i*5)*t*.6,x+5,34+i*5+(12-i*5)*(t+.15)*
.6,"#dcd8f088")}if(f>102&&f<142){let k=f-102,[x,y]=tip(P);spook(d,lerp3(x-4,-36,ramp(k,6,38)**1.4),lerp3(y+8,46,ramp(k,0,12))+2*Math.sin(k/4),f,{eyes:1,look:f%24<12?0:1})}}});let cracks=(d,k,x)=>{
if(k>.05)for(let[a2,l]of[[-1,[[4,1],[13,2],[19,1],[29,3]]],[1,[[5,1],[12,2],[20,1],[28,3]]],[-1,[[2,1],[7,4]]],[1,[[8,2],[14,4]]]])for(let i=1;i<l.length&&i<=k*3.2;i++)line2(d,x+a2*
l[i-1][0],55+l[i-1][1],x+a2*l[i][0],55+l[i][1],INK3,1)},rubble=(d,k,x)=>{if(k>0&&k<14)for(let i=0;i<8;i++){let a2=(i<4?-1:1)*(17+i%4*4),t=k/14,y=55-(13+i*5%9)*arc(t);rect(d,x+a2*(1+
t*.5),y-2,i%3?2:3,2,["#8d88a3","#6f6a86","#b4afc8"][i%3])}};add("smash","Playing","Smashes the ground",{len:72,once:1,pose:f=>{let c=bump(f,0,6,8,12),u=f>10&&f<27,h=u?arc(ramp(f,10,
27)):0,hit=f>=27?1-go(f,30,38):0,r2=bump(f,40,44,58,66),w=f>=27&&f<36?.05*Math.sin((f-27)*1.5):0;return{big:1,dy:-17*h,sq:.16*c+.26*hit+w,lean:10*r2,tail:30*h-14*c+22*hit,n1x:2*h+4*
hit,n1y:-15*h-4*r2,n2x:-7*h-5*hit-3*r2,n2y:-13*h-8*r2,mouth:.85*r2,eye:"mad",noshadow:h>.4}},bg:(d,f)=>cracks(d,ramp(f,27,31)*(1-ramp(f,62,70)),36),fx:(d,f,P)=>{dust(d,f-27,36,22),
dust(d,f-29,36,26),rubble(d,f-27,36),f>43&&f<59&&lines(d,P,f)}});let flake=(d,x,y,n)=>art(d,x-2,y-2,n?["#.#.#",".###.","#####",".###.","#.#.#"]:["..#..",".#.#.","#.#.#",".#.#.","..\
#.."],{"#":"#dff5ff"}),ICE=["#7fb9e6","#c3e8ff","#ffffff"];add("frozen","In winter","His fountain freezes",{len:136,once:1,keep:1,pose:f=>{let k=bump(f,6,14,26,28),l=bump(f,40,48,88,
96),t=bump(f,72,73,75,78)+bump(f,82,83,85,88);return{sp:k,ly:l>.3?-1:0,lx:l>.3?1:0,sq:.05*t+.06*bump(f,102,104,106,114),lean:-2*t,tail:-30*bump(f,66,71,72,74)-30*bump(f,76,81,82,84)+
0,eye:f<28?"happy":f<40?"shut":f<100?"open":f<116?"shut":"calm",smile:f<26}},fx:(d,f)=>{if(f<26||f>118)return;let g=f>86?ramp(f,88,100):0;for(let i=0;i<1;i++)if(f<88)part(d,l=>{rect(
l,38,5,4,23),blob(l,[[31,10],[34,3],[40,1],[46,3],[49,10],[45,7],[40,8],[35,7]]);for(let[u,n]of[[-8,6],[-5,4],[5,5],[8,7]])rect(l,40+u,8,1,n)},ICE,{tidy:!1,ink:"#4a86b8"}),f%24<8&&
star(d,35,6,f%24>2&&f%24<6?2:1,WHITE),f>73&&line2(d,39,15,41,18,"#4a86b8"),f>83&&line2(d,41,18,38,22,"#4a86b8");else for(let j=0;j<12;j++){let t=f-88,px=40+(hash(j)-.5)*(8+t*2.6),py=Math.
min(54,23-j*1.7+t*t*.22-t*.8*hash(j+4));1-ramp(f,110,118)>.3&&part(d,l=>rect(l,px,py-1,j%3?2:3,2),ICE,{tidy:!1,ink:"#4a86b8"})}}});let SNOW=["#a9bfe0","#f7fbff","#ffffff"];add("sno\
wwhale","In winter","Builds a snow whale",{len:120,once:1,keep:1,pose:f=>{let n=[10,28,46].map(s=>bump(f,s,s+5,s+7,s+12)).reduce((a2,b)=>Math.max(a2,b)),l=bump(f,72,80,98,108);return{
lean:2*n+4*l,dx:-2*n,n2x:-8*n,n2y:-6*n,n1y:-10*l,eye:l>.4?"happy":"calm",smile:l>.4,tail:10*wave(f,3)*l}},bg:(d,f)=>{let g=1-ramp(f,108,119),a2=go(f,12,20),b=go(f,30,38),c=go(f,48,
54);grow(d,g,-3,55,l=>{if(grow(l,a2,-3,55,m=>part(m,q=>blob(q,[[-13,50],[-12,45],[-6,41],[0,42],[5,47],[6,53],[3,55.9],[-10,55.9]]),SNOW)),grow(l,b,6,50,m=>part(m,q=>{curve(q,[[3,52],
[8,53],[10,49],[9,44]],4,2.4),poly(q,[[9,45],[4,40],[7,39],[10,42],[13,38],[15,40]])},SNOW)),c>.1&&(grow(l,c,-8,47,m=>{rect(m,-10,46,2,2,INK3),line2(m,-12,50,-6,50,"#7d9cc8")}),f>82&&
f<104))for(let j=0;j<5;j++)raw(l,-4+j%2,39-j,j%2?"#8fd6ff":WHITE)})}}),add("skate","In winter","Slides on his belly",{len:48,speed:2.6,bg:(d,f)=>{for(let i=0;i<4;i++){let x=(f*2.6+
i*31.2)%124.8-20,n=Math.min(6,(x+14)/2,(84-x)/2);n>1&&rect(d,x,57,n,1,"#bfe6ff")}},pose:f=>({lean:5+3*wave(f,1),sq:.03,...pose(WIDEUP,.7+.2*wave(f,2)),tail:10*wave(f,1,.25),dx:2*wave(
f,1),mouth:.4,eye:f%48<24?"wide":"happy"})}),add("off","Switched off","Goes to bed",{len:64,once:1,hold:1,pose:f=>{let a2=bump(f,2,10,16,24),k=go(f,26,42);return{mouth:1.1*a2,lean:8*
a2,sq:.13*k,tail:44*k,eye:a2>.3||k>.4?"shut":"calm"}}}),add("scared","Together","Sees it coming",{len:48,pose:f=>({face:.6,dx:2+.8*Math.sin(f*2.1),lean:-2,sq:.05,tail:-26+3*Math.sin(
f*2.1),n1y:-5,n2x:-4,n2y:-9,mouth:.2,eye:"wide",lx:-1}),fx:(d,f)=>{for(let o of[0,24]){let k=(f+o)%48;k<20&&drop(d,46+(o?4:0),28+k*.8)}}}),add("down","Together","Is hit and goes ov\
er",{len:40,once:1,hold:1,pose:f=>{let k=go(f,3,16),r2=Math.PI*k;return{rot:r2,dy:k?settle(r2)-(k<1?10*arc(k):0):0,dx:4*k,tail:62*k,n1x:6*k,n1y:-5*k,n2x:-4*k,n2y:-4*k,sq:.1*bump(f,
0,2,3,6),eye:f<5?"shut":"x",mouth:.15*k}},fx:(d,f)=>dust(d,f-16,40,18)}),add("getup","Together","Turns the right way up",{len:44,once:1,pose:f=>{let k=1-go(f,8,22),r2=Math.PI*k,w=f<
9?wave(f,6)*ramp(f,0,4):0;return{rot:r2+.12*w,dy:k?settle(r2)-(k<1?8*arc(k):0):0,dx:4*k,tail:62*k+14*w,n1x:6*k,n1y:-5*k,n2x:-4*k,n2y:-4*k,sq:.12*bump(f,21,23,25,32),eye:f<8?"x":f<34?
"wide":"calm",lx:f>24?flip(f,6,2):0}},fx:(d,f)=>{dust(d,f-22,38,16),splash2(d,f-26,40,10,6,28)}}),add("slip","Together","Loses his footing",{len:64,once:1,pose:f=>{let u=bump(f,3,9,
11,16),l=bump(f,14,17,34,46),w=f>1&&f<16?Math.sin(f*1.9):0,s=f>46&&f<58?Math.sin(f*1.8)*(1-ramp(f,46,58)):0,r2=.5*u;return{rot:r2,dy:r2>.02?settle(r2)-3*u:0,sq:.36*l+.08*bump(f,0,2,
3,5),tail:34*u+46*l+14*s,n1x:5*w*u+5*l,n1y:-13*u+4*w*u,n2x:-6*u-6*l,n2y:-12*u-4*w*u,lean:3*s,face:REST2.face,mouth:0,eye:f>1&&f<16?"wide":f<30&&f>15?"x":f<46&&f>29?"half":"calm",lx:f<
16?flip(f,4):0}},fx:(d,f)=>{dust(d,f-15,14,5),dust(d,f-15,60,5);let k=f-16;k>0&&k<26&&stars3(d,k,32,26,9)}}),add("diving","Together","Dives off",{len:24,once:1,hold:1,pose:f=>{let k=go(
f,6,16);return{sq:.16*bump(f,0,4,5,8),dy:-12*k,rot:-.3*k+.2*bump(f,6,9,10,15),tail:-24*k,...pose(WIDEUP,k),mouth:.4*k,eye:k>.3?"happy":"open",noshadow:k>.3}}}),add("takeoff","Toget\
her","Swims up into the air",{len:28,once:1,pose:f=>{let k=go(f,7,27),c=bump(f,0,5,7,11),q=SWIM(f+20);return{...pose(q,k),noshadow:k>.4,rot:.25*bump(f,7,13,17,25)+q.rot*k,sq:.18*c,
tail:30*bump(f,4,8,9,13)+q.tail*k,eye:"calm"}},fx:(d,f)=>splash2(d,f-8,38,18,10)}),add("touchdown","Together","Flops down again",{len:32,once:1,pose:f=>{let k=1-go(f,0,11),q=SWIM(f);
return{...pose(q,k),noshadow:k>.4,sq:.22*bump(f,9,12,14,26)-.04*bump(f,20,24,25,30),tail:q.tail*k+26*bump(f,9,12,14,26),eye:f>9&&f<18?"shut":"calm"}},fx:(d,f)=>dust(d,f-11,38,20)});
let rays=(d,k,x,y,c="#ffe08a")=>{if(k>.05)for(let i=0;i<12;i++){let a2=i*TAU2/12,r2=33+(i%2?4:0),u=[Math.cos(a2),Math.sin(a2)*.8];u[1]<.6&&line2(d,x+u[0]*r2,y+u[1]*r2,x+u[0]*(r2+7*
k),y+u[1]*(r2+7*k),c)}};add("heropose","Together","Stands with the heroes",{len:80,once:1,pose:f=>{let k=bump(f,6,16,64,76),c=bump(f,0,5,6,10),hit=bump(f,26,28,29,34)+bump(f,38,40,
41,46),up=k*(1-Math.min(1,hit*1.4)),r2=bump(f,46,50,60,66);return{big:1,sq:.1*c+.12*hit,lean:13*k*(1-.7*hit),tail:20*k+8*hit,dx:-2*k,n1x:-2*k+3*hit,n1y:-12*up,n2x:-7*k,n2y:-12*up,mouth:.8*
r2,eye:k>.3?"mad":"calm"}},bg:(d,f)=>{rays(d,bump(f,14,20,58,66),40,33),cracks(d,ramp(f,28,31)*(1-ramp(f,62,70)),34)},fx:(d,f,P)=>{dust(d,f-28,34,22),dust(d,f-40,34,22),f>49&&f<60&&
lines(d,P,f),twinkle(d,f,[[2,14,0],[70,12,16],[62,4,34]])}});for(let k of["itch","faint","roll","party","jump","leap","balloon","flee","land","down","getup"]){let was=A[k].post;A[k].
post=(d,f,P,o)=>{for(let i=7904;i<d.length;i++)d[i]?.length===7&&d[i]!==DUSTY&&(d[i]=i<8008?INK3:null);return was?was(d,f,P,o):d}}for(let a2 of Object.values(A)){let own3=a2.pose,L=a2.
len,open=(f,o)=>(own3(a2.once?clamp2(f,0,L-1):(f%L+L)%L,o).mouth||0)>.2;a2.pose=(f,o)=>{let p=own3(f,o),face4=p.face??REST2.face,k=0;for(let j=-14;j<=14&&k<1;j++)open(f+j,o)&&(k=Math.
max(k,1-ramp(Math.abs(j),5,14)));return a2.once&&!open(0,o)&&(k=Math.min(k,ramp(f,0,6))),a2.once&&!open(L-1,o)&&(k=Math.min(k,1-ramp(f,L-7,L-1))),{...p,face:lerp3(face4,Math.max(face4,
1),ease2(k))}}}let EXTRA={baby,water,airy,ship,tip,hole},seal=d=>{let gap=i=>!d[i],shut=(i,but)=>[1,-1,104,-104].every(k=>i+k===but||!gap(i+k));for(let y=1;y<79;y++)for(let x=1;x<103;x++){
let i=y*104+x;if(gap(i)){if(shut(i))d[i]=INK3;else for(let k of[1,104])if(gap(i+k)&&i+k+104<d.length&&shut(i,i+k)&&shut(i+k,i)){d[i]=d[i+k]=INK3;break}}}return d},fpsOf=id=>A[id].fps||
16,ANIMS=Object.keys(A),total=(id,cycles=1,inHand)=>(A[id].item?PULL*(A[id].back==="gone"?1:2)-(inHand?PULL:0):0)+A[id].len*cycles;function poseAt(id,f,o={}){let a2=A[id],L=a2.len,
n=o.cycles||1,P={...REST2},phase="loop",g=f,it=null,k=1;if(P.o=o,a2.item&&o.inHand&&(f+=PULL),a2.item&&(f<PULL?(phase="in",k=f/PULL):f>=PULL+L*n?(phase="out",k=Math.max(0,1-(f-PULL-
L*n+1)/PULL)):g=f-PULL),phase==="loop")g=a2.once?Math.min(g,L-1):(g%L+L)%L,Object.assign(P,a2.pose(g,o));else{let q={...REST2,...a2.pose(phase==="in"?0:L-1,o)},m=go(k,.55,1);for(let key in REST2)
P[key]=lerp3(REST2[key],q[key],m);P.sit=q.sit,it=pull(a2,k,P,m)}P.eye||(P.eye=phase==="loop"&&!a2.once&&(g%48===30||g%48===31)?"shut":"calm"),P.track&&o.lx!==void 0&&(P.lx=o.lx,P.ly=
o.ly);let before=phase==="loop"?{...REST2,...a2.pose(a2.once?Math.max(0,g-2):(g-2+L)%L,o)}:P;return P.vx=clamp2((P.dx+(P.hx-before.hx)-before.dx)*.8,-4,4),P.vy=clamp2((P.dy+P.hy-(before.
dy+before.hy))*.6,-4,4),P._={id,g,f,phase,it,k,age:f-(a2.item?PULL:0),left:total(id,n)-1-f},P}let HANDED=["call","teach","crew","thanks","carry","give","take"],sizeOf=(a2,P,o)=>o.coming!==
void 0&&!a2.item&&!o.item?o.coming:a2.item||o.steady||a2.keep?1:Math.min(1,(P._.left+1)/6,(P._.age+1)/6);function render(P,o={}){let d=layer(),{g,phase,it,f}=P._,a2=A[P._.id],now2=phase===
"loop",size2=sizeOf(a2,P,o),props=fn=>{if(size2>=1)return fn(d);let t=layer();fn(t),pieces2(d,t,size2)};M=[1,0,0,1,0,0],now2&&a2.bg&&props(l=>a2.bg(l,g,P,o));let thing=l=>still(()=>{
it&&it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](l,it.x,it.y)}),him=(l,w)=>figure(l,P,{...o,f,held:now2&&a2.held?l2=>still(()=>a2.held(l2,g,P,o)):it?.beak?thing:null,onHead:now2&&
a2.onHead?(l2,X)=>a2.onHead(l2,X,g,P,o):null,behind:it?.under?thing:now2&&a2.mid?l2=>a2.mid(l2,g,P,o):null}),own3=layer();return P.zoom<1?grow(own3,P.zoom,SHADE+P.dx,43+P.dy,him):him(
own3),seal(own3).forEach((c,i)=>{c&&(d[i]=c)}),it&&!it.under&&!it.beak&&it.size!==0&&grow(d,it.size??1,it.x,it.y,thing),now2&&a2.fx&&props(l=>a2.fx(l,g,P,o)),o.shadow!==!1&&!P.noshadow&&
shadow(d,SHADE+P.dx+(P.sx||0),Math.max(5,WIDE2+Math.min(0,P.dy)*.3),1+P.dy/40),now2&&a2.post&&!o.nopost?a2.post(d,g,P,o):d}let around=(P,o)=>{let{id,g,phase,it}=P._,a2=A[id],under=layer(),
over2=layer();if(phase==="loop"?(a2.bg?.(under,g,P,o),a2.fx?.(over2,g,P,o)):it&&it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](over2,it.x,it.y),phase==="loop"&&a2.post){let p={
...P},was=render(p,{...o,nopost:1});a2.post(was.slice(),g,p,o).forEach((c,i)=>{c&&c!==was[i]&&(over2[i]=c)})}return[under,over2]},draw2=(id,f,o)=>render(poseAt(id,f,o),o),paint2=(canvas,d)=>{
let x=canvas.getContext("2d"),img=x.createImageData(104,80);for(let i=0;i<d.length;i++)if(d[i]){let c=d[i],j=i*4;img.data[j]=parseInt(c.slice(1,3),16),img.data[j+1]=parseInt(c.slice(
3,5),16),img.data[j+2]=parseInt(c.slice(5,7),16),img.data[j+3]=c.length>7?parseInt(c.slice(7,9),16):255}x.putImageData(img,0,0)};class Mascot{constructor(canvas,opts={}){this.canvas=
canvas,canvas.width=104,canvas.height=80,this.opts=opts,this.still=opts.still??matchMedia("(prefers-reduced-motion: reduce)").matches,this.onframe=null,this.id="idle",this.t0=performance.
now(),this.last=-1,this.o={},this.end=null,this.blend=0;let tick=now2=>{this.raf=requestAnimationFrame(tick),this.step(now2)};this.raf=requestAnimationFrame(tick)}play(id,o={}){if(!A[id])
throw new Error("No animation called "+id);this.end?.(!1),this.from=this.pose;let p=this.pose?._;return p&&p.left>5&&id!==this.id&&(this.rest={l:around(this.pose,{...this.opts,...this.
o}),n:5}),this.blend=this.pose?6:0,this.id=id,this.o={cycles:1,...o},this.forever=o.cycles===0,this.forever&&(this.o.cycles=1e6),this.t0=performance.now(),this.last=-1,new Promise(
r2=>{this.end=ok=>{this.end=null,r2(ok)}})}look(x,y){this.lx=x,this.ly=y}step(now2){let f=Math.floor((now2-this.t0)/1e3*fpsOf(this.id)*(this.opts.speed||1));if(f===this.last||f<0)return;
let n=f-this.last;this.last=f;let a2=A[this.id],len=total(this.id,this.o.cycles,this.o.inHand);if(!this.forever&&f>=len){if(a2.hold)f=len-1;else{let end=this.end;if(end&&(end(!0),this.
end||this.last===-1))return;f=a2.once?len-1:f%len}a2.hold&&this.end?.(!0)}let o={...this.opts,...this.o};this.lx!==void 0&&(o.lx=this.lx,o.ly=this.ly);let P=poseAt(this.id,this.still?
a2.item?PULL+20:a2.once?Math.min(20,a2.len-1):20:f,o);if(this.blend>0&&this.from&&!this.still){let t=ease2(1-this.blend/7);for(let k in REST2){let v=this.from[k];k==="rot"&&(v-=Math.
round((v-P[k])/TAU2)*TAU2),P[k]=lerp3(v,P[k],t)}this.blend-=1}this.pose=P;let d=render(P,o);if(this.rest&&!this.still){let{l,n:n2}=this.rest;pieces2(d,l[0],n2/6,!0),pieces2(d,l[1],
n2/6),--this.rest.n<1&&(this.rest=null)}paint2(this.canvas,d),this.onframe?.(n,f)}destroy(){cancelAnimationFrame(this.raf)}}let kit2={REST:REST2,INK:INK3,WHITE,PAPER,layer,part,inked,
ell,rect,line:line2,blob,poly,still,lerp:lerp3,ease:ease2,clamp:clamp2,wave,ITEMS,frame:(id,f,o={})=>{let was=o.from,k=was?.P?o.mix:1;MIRROR=o.flip??o.dir>0;try{let P=poseAt(id,f,o);
if(k<1){let e2=ease2(k);for(let key in REST2){let v=was.P[key];key==="rot"&&(v-=Math.round((v-P[key])/TAU2)*TAU2),P[key]=lerp3(v,P[key],e2)}}if(k<1){was.P.shades&&!P.shades&&(P.shades=
was.P.shades*(1-k)),was.P.birdshades&&k<.6&&(P.birdshades=1);let w=was.P.wig;w&&!P.wig&&(P.wig=(d2,X,front)=>{let[u,v]=at(X(26),20);grow(d2,1-k,u,v,l=>w(l,X,front))})}let last=was?.
P?._.id,d=render(P,k<1&&last!==id&&!(HANDED.includes(last)&&HANDED.includes(id))?{...o,coming:k}:o);return k<1&&was.P._.left>5&&was.P._.id!==id&&(was.rest??=around(was.P,was.o),pieces2(
d,was.rest[0],1-k,!0),pieces2(d,was.rest[1],1-k)),d.P=P,d.o=o,d}finally{MIRROR=!1}},crop:fn=>{let l=layer();fn(l);let x0=104,y0=80,x1=0,y1=0;l.forEach((c,i)=>{if(!c)return;let x=i%
104,y=i/104|0;x0=Math.min(x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)});let px=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)px.push(l[y*104+x]);return{w:x1-x0+1,
h:y1-y0+1,px}},picture:(w,h,fn)=>{let l=layer();fn(l);let px=[],a2=16-(w>>1),b=20-h+2;for(let y=0;y<h;y++)for(let x=0;x<w;x++)px.push(x+a2>=0?l[(y+b)*104+x+a2]:null);return{w,h,px}},
task:(d,i,x,y,f)=>{let n=i%3;if(n===0)part(d,l=>rect(l,x-4,y,7,1),GREY,{tidy:!1}),part(d,l=>line2(l,x-4,y-1,x-6,y-6,1,2),GREY,{tidy:!1}),f%12<7&&put2(d,x-4,y-4,"#8fd6ff");else if(n===
1)part(d,l=>{rect(l,x-5,y-1,9,2)},["#8b62e0"],{tidy:!1}),rect(d,x-4,y-2,3,1,PAPER),rect(d,x,y-2,3,1,PAPER),f%24<5&&line2(d,x-1,y-2,x-1+f%24-2,y-5,WHITE);else{let u=x-2+Math.round(2*
Math.sin(f/6));part(d,l=>{rect(l,u-2,y-4,4,4),line2(l,u+2,y,u+4,y+1)},["#a9e0ff"],{tidy:!1})}},infoOf:()=>Object.fromEntries(ANIMS.map(k=>[k,{name:A[k].name,group:A[k].group,once:!!A[k].
once}])),introOf:id=>A[id]?.item?PULL:0,outroOf:id=>A[id]?.item&&A[id].back!=="gone"?PULL:0,...EXTRA},api={id:ID,name:NAME,OUTFITS,SLOTS:SLOTS2,COLOURS:COLOURS3,CREW:[],fpsOf,A,ANIMS,
ITEMS,W:104,H:80,OX:16,OY:20,FPS:16,FLOOR:55,PULL,total,draw:draw2,layer,paint:paint2,Mascot,kit:kit2};typeof module<"u"?module.exports=api:(root.PIXEL_MASCOTS??={})[ID]=api})(typeof globalThis2<
"u"?globalThis2:this);let rnd6=n=>Math.random()*n,smooth=t=>t*t*(3-2*t),HIGH=36,DROPS=["#8fd6ff","#5b9bec","#fff"],HIT=27e3/16,SCENES2={lonely:async s=>{let p=s.pet,u=s.u,on=s.ground,
note3=(x,y2,big2)=>s.bit(x,y2,{text:"♪",color:big2?"#b9c6ff":"#8fd6ff",size:big2?30:15,to:[[-10,-26,1],[6,-60,0]],ms:1500});await s.walk(s.inside(p.x,60)),s.shade(.35),await s.play(
"song"),s.set("stare"),await s.wait(700),s.set("sink"),await s.wait(1500);let T=7e3,y=Math.max(30*u,on.y-158*u),big=s.actor("song",T,t=>({x:lerp2(s.w+210*u,-210*u,t),y:y+8*Math.sin(
t*9),fade:.5*Math.min(1,t*6,(1-t)*6)}),{colour:"abyss",outfit:"plain"},3.4);await s.wait(T*.34),s.shake(4);for(let i=0;i<4;i++)note3(s.w*(.62-i*.1),y+20*u,!0),await s.wait(260);s.set(
"knock"),await s.wait(900);let mine=s.play("song");for(let i=0;i<3;i++)note3(p.x+p.dir*24*u,on.y-26*u),await s.wait(420);await mine,await big,s.shade(0),await s.play("hearts")},angry:async s=>{
let p=s.pet,u=s.u,cloud=()=>{for(let i=0;i<12;i++)s.bit(p.x+(rnd6(2)-1)*22*u,p.y-rnd6(30*u),{color:["#8fd873","#58b947","#ffffff"][i%3],size:4+rnd6(4)*u,to:[[(rnd6(2)-1)*14*u,-4-rnd6(
12)*u,0]],ms:350+rnd6(300)})},smash=async()=>{let done=s.play("smash");await s.wait(HIT),s.shake(9),await done};s.set("stare"),await s.wait(400),s.say("Somebody ate my last shrimp.",
2600),await s.wait(1800),await s.play("tantrum"),cloud(),p.costume("giant"),s.set("stare"),await s.wait(500),s.say("MOBY SMASH.",2200),await smash(),await smash(),s.set("stare"),await s.
wait(700),cloud(),p.costume(),await s.wait(900),s.say("It was me. I ate it.",4e3),await s.play("sink")},probe:async s=>{let p=s.pet,u=s.u,on=s.ground,back2=p.x;await s.walk(s.inside(
p.x,110)),s.shade(.45),s.set("stare"),await s.wait(500);let k=1.7,x=p.x,y=Math.max(34*u,on.y-92*u),ship=s.actor("probe",11500,t=>({x,y:lerp2(-60*u,y,smooth(Math.min(1,t*6)))-(y+80*
u)*smooth(Math.max(0,(t-.85)/.15))+2*u*Math.sin(t*40)}),{},k),beam=(c,up)=>{for(let i=0;i<5;i++)s.bit(x+(i%2?3:-3)*u,up?on.y-30*u:y+16*u,{color:c,size:2.4*u,to:[[0,(up?-1:1)*(on.y-
y-46*u),.2]],ms:700,delay:i*90})};await s.wait(2200),beam("#6cc4ec"),await s.wait(900),s.set("ponder"),beam("#ff9d4d"),await s.wait(900);let mine=s.play("song");for(let i=0;i<6;i++)
s.bit(x+(i%2?9:-9)*u,on.y-32*u,{text:"♪",color:["#ffd166","#a9e0ff","#ff9db0"][i%3],size:18,to:[[(i%2?6:-6)*u,-34*u,.2]],ms:1200}),await s.wait(420);await mine,beam("#8fdc95"),await ship,
s.shade(0),s.say("It only wanted to hear the song.",4e3),await s.play("proud"),await s.walk(back2)},sky:async s=>{let p=s.pet,u=s.u,on=s.ground,back2=p.x,y=Math.max(46*u,on.y*.42);
p.dir=-1,s.shade(.55),s.set("stare");for(let i=0;i<26;i++)s.bit(rnd6(s.w),rnd6(on.y*.8),{color:["#ffffff","#ffe9a0","#a9e0ff"][i%3],size:2+rnd6(3),to:[[0,0,.2],[0,0,1],[0,0,0]],ms:9e3+
rnd6(4e3),delay:rnd6(1500)});[["abyss",1.5,-.05,0],["beluga",.8,.42,300],["orca",1,-.28,1500],["mint",.55,.42,3600],["coral",.5,.56,5200],["narwhal",.9,-.16,3900]].forEach(([colour,
z,h,late],i)=>{let w=60*z*u,T=8500+late;s.actor("fly",T,t=>{let q=Math.max(0,(t*T-late)/(T-late));return{x:lerp2(s.w+w,-w,q),y:y+(h-.1)*on.y*.8+6*u*Math.sin(q*9+i),fade:.95}},{colour,
outfit:"plain"},z)}),await s.wait(2300),await s.play("takeoff");let x0=p.x,y0=p.y;s.show(x0,y0),s.set("fly"),await s.carry(Math.max(2600,x0*5),t=>{p.x=lerp2(x0,-60*u,t),p.y=lerp2(y0,
y+on.y*.14,smooth(Math.min(1,t*1.6)))}),s.hide(),await s.wait(1900),s.shade(.25),s.show(s.w+60*u,y),p.dir=-1,s.set("fly"),await s.carry(Math.max(2600,(s.w-back2)*5),t=>{p.x=lerp2(s.
w+60*u,back2,t),p.y=lerp2(y,on.y,smooth(Math.max(0,t*1.5-.5)))}),s.land(on,back2),await s.play("touchdown"),s.shade(0),s.say("Do not tell the goose.",4e3),await s.play("proud")},pop:async s=>{
let p=s.pet,u=s.u,on=s.ground,n=6,hits=0;await s.walk(s.inside(p.x,110));let x0=p.x+p.dir*24*u,all=[],air=s.play("bubbles");for(let i=0;i<n;i++){await s.wait(420);let dx=(rnd6(2)-1)*
130,r2=i%3;all.push(s.actor("bubble"+r2,7500,t=>({x:s.inside(x0+dx*smooth(t)+12*Math.sin(t*14+i),24),y:on.y-14*u-(on.y+20)*t*.96,fade:Math.min(1,t*14,(1-t)*10)}),{onclick:at=>(hits++,
s.burst(at.x,at.y,DROPS,9,34,4),!0)}))}if(await air,s.set("stare"),await s.all(all),hits<n){s.say(hits?`${hits} of ${n}. The rest got away.`:"Those were my best bubbles.",3500),await s.
play("sink");return}s.found(),s.say("All of them. I am a little bit proud.",4e3),await s.play("proud")},wall:async s=>{s.pet.dir=s.pet.x<s.w/2?-1:1,await s.play("dizzy"),s.say("The\
re is glass here. There is always glass.",3500),await s.play("knock")},space:async s=>{s.say("It is just like the sea. But nobody has shrimp.",4e3),await s.play("starry"),await s.play(
"balloon")}},{kit,COLOURS:SKINS,W:PIC_W,H:PIC_H,OX:LEFT,OY:TOP,FLOOR:GROUND,FPS:RATE2,A:ANIM}=PIXEL_MASCOTS.moby,own2=PIXEL_MASCOTS.moby,{lerp:lerp2}=kit,SNOWY2=["winter","santa","\
scarf"],LOOKS=own2.SLOTS,SOLO=Object.fromEntries([4,5.4,7].map((r2,i)=>["bubble"+i,()=>{let l=kit.layer();return kit.ell(l,36.5,20.5,r2+.5,r2+.5,"#3f7fe0"),kit.ell(l,36.5,20.5,r2-.5,
r2-.5,"#c9ecffb0"),kit.rect(l,36-r2*.55,20-r2*.5,2,1,kit.WHITE),kit.rect(l,36-r2*.6,20-r2*.5,1,2,kit.WHITE),l}]));SOLO.probe=f=>{let l=kit.layer(),g=["#8a8c9c","#5a5b67","#c3c6d4"],
low=3+2*Math.sin(f/9);kit.part(l,q=>{kit.rect(q,6,12,60,13),kit.ell(q,6,18.5,5,6),kit.ell(q,66,18.5,5,6)},["#23273c","#3a4060","#6b7299"],{tidy:!1});for(let x of[14,26,45,57])kit.rect(
l,x,12,1,13,"#23273c");for(let i=0;i<9;i++)kit.rect(l,10+i*6.4,17,2,2,(f>>2)%9===i?"#8fe6ff":"#23273c");return kit.line(l,36,25,36,29+low,g[1]),kit.part(l,q=>kit.ell(q,36,31+low,3.4,
3.4),f%16<8?["#3a9fc9","#8fe6ff","#ffffff"]:["#2b5f9e","#5bb8ff","#c9ecff"],{tidy:!1}),l};let KIDS=["blue","orca","narwhal","beluga","pink"];Object.assign(own2,{about:"A small whal\
e. Everything you lose is probably in him",basedOn:{what:"the DeepSeek whale",owner:"DeepSeek"},inspiredBy:"Docker's whale",feet:{x:38+LEFT,y:GROUND+1+TOP},body:{w:42,h:30,over:8,reach:33},
turn:"flip",faces:-1,anims:kit.infoOf(),draw:(id,f,o)=>SOLO[id]?SOLO[id](f):kit.frame(id,f,o),intro:kit.introOf,outro:kit.outroOf,fps:id=>ANIM[id]?.fps||RATE2,states:{idle:["idle",
"idle","sway","roof","stare"],quiet:["quiet","roof"],moment:["spout","yawn","banana","bubbles","song","itch","crab","sneeze","shower","ball","duck"],thinking:["think","ponder","sin\
k","pace"],writing:["work","rush","scribe"],tool:["read","sonar","dig"],subagents:["teach"],calling:["call"],thanks:["thanks"],compacting:["gulp","load"],waiting:["wave","horn","sl\
ap","ask","knock"],done:["party","dance","proud"],failed:["tantrum","dizzy","faint","sulk"],asleep:["sleep","snore"],waking:["wake","stretch"],tap:["hearts","nuzzle","ruffle"],tickle:[
"ruffle","squirt"],hungry:["hungry","tummy","beg","wilt"],full:["full"],kick:["slap"],growing:["grow"],hello:["wave"],coin:["coin"],meet:["wave","song","nuzzle","dance"],give:["giv\
e"],take:["take"],drag:["drag"],shaken:["shaken"],woozy:["woozy"],air:["fall"],land:["land"],music:["song"],scared:["scared"],slip:["slip"],faint:["down"],revive:["getup"],shout:["\
horn"],stomp:["slap"],party:["dance"],leap:["diving"],hero:["heropose"],takeoff:["takeoff"],touchdown:["touchdown"]},moves:Object.fromEntries([["walk"],["run"],["carry"],["sneak"],
["roll",{level:2}],["fly",{level:3}],["flee",{hidden:!0}],["skate",{wear:SNOWY2,ice:!0}]].map(([k,more])=>[k,{id:k,speed:ANIM[k].speed,...more}])),lifts:{at:9},heavy:.5,pranks:{lullaby:4,
fountain:3},foods:[{id:"shrimp",name:"Shrimp",eat:"eat"},{id:"krill",name:"Bowl of krill",eat:"eat-krill"},{id:"kelp",name:"Kelp",eat:"eat-kelp"},{id:"fish",name:"Fish",eat:"eat-fi\
sh"},{id:"sushi",name:"Sushi",eat:"eat-sushi",rarity:"common"},{id:"cone",name:"Ice cream",eat:"eat-cone",rarity:"uncommon"}].map(f=>({...f,skip:!0})),things:[{id:"shell",name:"Sea\
shell",use:"listen",quick:!0},{id:"bottle",name:"Message in a bottle",use:"stare",says:!0},{id:"boat",name:"Toy boat",use:"boat",quick:!0},{id:"duck",name:"Rubber duck",use:"duck",
quick:!0},{id:"ball",name:"Beach ball",use:"ball",quick:!0},{id:"starfish",name:"Starfish",use:"starry",quick:!0},{id:"anchor",name:"Anchor",use:"anchored",quick:!0},{id:"umbrella",
name:"Umbrella",use:"rainy",quick:!0},{id:"clam",name:"A clam",gives:"friend"},{id:"gift",name:"Present",use:"party",gives:"snack"},{id:"book",name:"Book",use:"read"}],thing:id=>kit.
crop(l=>kit.ITEMS[id](l,30,50)),wear:[{id:"plain",name:"Just whale"},{id:"sailor",name:"Sailor hat",rarity:"common"},{id:"bow",name:"Bow on his tail",rarity:"common"},{id:"snorkel",
name:"Snorkel",rarity:"common"},{id:"scarf",name:"Tail scarf",rarity:"common"},{id:"winter",name:"Bobble hat",rarity:"common",season:"winter"},{id:"tophat",name:"Top hat",rarity:"c\
ommon"},{id:"monocle",name:"Monocle",rarity:"uncommon"},{id:"santa",name:"Santa hat",rarity:"uncommon",season:"christmas",auto:!1},{id:"ring",name:"Life ring",rarity:"uncommon"},{id:"\
party",name:"Party hat",rarity:"common"},{id:"flowers",name:"Flowers on his tail",rarity:"rare"},{id:"pirate",name:"Pirate hat",rarity:"rare"},{id:"octopus",name:"Octopus",rarity:"\
rare"},{id:"viking",name:"Viking helmet",rarity:"rare"},{id:"crown",name:"King of whales",rarity:"rare"},{id:"firework",name:"Night of fireworks",season:"newyear",rarity:"epic"},{id:"\
cupid",name:"Cupid, hit by his own arrow",season:"valentine",rarity:"epic"},{id:"meadow",name:"Meadow with a bee",season:"spring",rarity:"epic"},{id:"egg",name:"Painted egg",season:"\
easter",rarity:"epic"},{id:"island",name:"Desert island",season:"summer",rarity:"epic"},{id:"toadstool",name:"Toadstool with a snail",season:"autumn",rarity:"epic"},{id:"bones",name:"\
Skeleton",season:"halloween",rarity:"epic"},{id:"rocket",name:"New Year rocket",season:"newyear",rarity:"uncommon"},{id:"balloons",name:"Three heart balloons",season:"valentine",rarity:"\
uncommon"},{id:"tulip",name:"Giant tulip",season:"spring",rarity:"common"},{id:"bunny",name:"Bunny ears",season:"easter",rarity:"uncommon"},{id:"sunhat",name:"Straw hat with a cock\
tail umbrella",season:"summer",rarity:"uncommon"},{id:"umbrella",name:"Autumn umbrella",season:"autumn",rarity:"common"},{id:"witch",name:"Witch hat",season:"halloween",rarity:"rar\
e"},{id:"ginger",name:"Gingerbread",season:"christmas",rarity:"legendary"},{id:"giant",name:"Big green smasher",rarity:"legendary"},{id:"sub",name:"Yellow submarine",rarity:"epic"}],
colours:[{id:"blue",name:"Blue"},{id:"orca",name:"Orca",rarity:"common"},{id:"beluga",name:"Beluga",rarity:"common"},{id:"coral",name:"Coral",rarity:"uncommon"},{id:"narwhal",name:"\
Narwhal",rarity:"uncommon"},{id:"mint",name:"Lagoon",rarity:"rare"},{id:"abyss",name:"Deep sea",rarity:"rare"}].map(c=>({swatch:SKINS[c.id][0][1],...c})),costume:"giant",mouth:[19,
8],swim:{id:"walk",deep:9,say:"Finally."},crowd:{angry:"scared",kaiju:"scared",petunia:"scared",probe:"scared",orchestra:"dance",rainbow:"dance",fluent:"laugh",balloon:"laugh"},shake:{
from:"mouth",out:["shell","bottle","boat","duck","starfish","anchor"]},slots:LOOKS,slotNames:{neck:"Face and tail"},dress:(outfit,colour)=>({outfit,colour}),secrets:[{id:"dick",name:"\
Call him Ishmael",hint:"Somebody has been looking for him for years"},{id:"ship",name:"So that is where it went",hint:"He has eaten something large"},{id:"jonah",name:"Somebody liv\
es in there",hint:"There is a light on"},{id:"petunia",name:"Oh no, not again",hint:"He gets to think about life, briefly"},{id:"leap",name:"Free at last",hint:"One big jump, one s\
mall friend"},{id:"birds",name:"Over capacity",hint:"Too many people came at once"},{id:"balloon",name:"Too much air",hint:"He holds his breath for too long"},{id:"rainbow",name:"A\
 song you cannot get rid of",hint:"It was everywhere in 2011"},{id:"caught",name:"It was this big",hint:"He went fishing"},{id:"orchestra",name:"The deepest voice",hint:"A great ev\
ening at the opera"},{id:"lonely",name:"Somebody answers",hint:"He sings every night, to nobody",play:SCENES2.lonely},{id:"angry",name:"You would not like him hungry",hint:"Somebod\
y took the last shrimp",play:SCENES2.angry},{id:"containers",name:"It works on his back",hint:"Somebody needed a place to stack things"},{id:"blocks",name:"The long one",hint:"He i\
s waiting for one special piece"},{id:"kaiju",name:"Big in the city",hint:"People run, and one helicopter comes"},{id:"fluent",name:"Somebody speaks whale",hint:"A small fish with \
a big accent"},{id:"letter",name:"He used to be a lamp",hint:"It happens right before the film"},{id:"crane",name:"One move",hint:"An old master taught him to stand on one leg. He \
has none"},{id:"busstop",name:"The night bus is late",hint:"It rains, and he is not waiting alone"},{id:"noodle",name:"One noodle for two",hint:"A dinner by candlelight, without th\
e candle"},{id:"dune",name:"Walk without rhythm",hint:"Something moves under the sand"},{id:"probe",name:"The call was for him",hint:"Something up there waits for an answer",play:SCENES2.
probe},{id:"sky",name:"The night whales fly",hint:"It happens once a year, when nobody looks",play:SCENES2.sky},{id:"pop",name:"Every last bubble",hint:"Do not let one of them get \
away",play:SCENES2.pop,byHand:!0},{id:"wall",name:"Whale meets glass",hint:"Throw him at the side of the window, hard",on:"wall",play:SCENES2.wall},{id:"space",name:"The sea above \
the sea",hint:"Throw him straight up, out of sight",on:"space",play:SCENES2.space},{id:"frozen",name:"It was colder than he thought",hint:"He needs something warm to wear",wear:SNOWY2},
{id:"snowwhale",name:"A whale made of snow",hint:"He needs something warm to wear",wear:SNOWY2}],copies:{"rollo:magic":"steal-magic","gus:ballet":"steal-ballet","bruno:bow":"steal-\
bow","rollo:chomp":"steal-chomp"},achievements:[{id:"spout-25",name:"Thar he blows",how:"See his fountain 25 times",when:{count:"anim:spout",of:25}},{id:"krill-10",name:"Only 40 mi\
llion to go",how:"Give him 10 bowls of krill",when:{count:"feed:krill",of:10}},{id:"bottles-5",name:"Pen pals",how:"Give him 5 bottles",when:{count:"item:bottle",of:5}},{id:"clams-\
5",name:"A whole pod",how:"Open 5 clams",when:{count:"item:clam",of:5}},{id:"hats",name:"A hat for every wave",how:"Try on every hat",when:{each:LOOKS.head.filter(c=>!["rocket","tu\
lip","bunny","sunhat","umbrella","witch"].includes(c)).map(c=>"wear:"+c)}},{id:"bath",name:"Bath time",how:"Give him the duck, the boat and the ball",when:{each:["item:duck","item:\
boat","item:ball"]}},{id:"thrown",name:"Not a flying fish",how:"Throw him into the glass and into space",when:{secretsOf:["wall","space"]}},{id:"inside",name:"What is in there?",how:"\
Find out what he has swallowed",when:{secretsOf:["ship","jonah"]}},{id:"kinds",name:"Seven seas",how:"Try on all of his colours",when:{each:["blue","orca","beluga","coral","narwhal",
"mint","abyss"].map(c=>"colour:"+c)}}],sayings:["It says: send shrimp.","I ate it. By accident.","It is your own message. You wrote it on Tuesday.","Dear whale, please give the boa\
t back.","It is empty. That is also an answer.","I looked into it, deeply. It is deep."],little:{names:KIDS,w:32,h:22,feet:{x:16,y:21},gap:22,scale:1,speed:20,fps:RATE2,total:(i,state)=>state===
"happy"?24:48,draw:(i,state,f,{dir}={})=>({...kit.picture(32,22,l=>{let air=state==="jumping",glad=state==="happy"||state==="done";kit.baby(l,1,0,f,{kind:i%5,walk:state==="walking"||
air,open:glad&&f%12<7,up:state==="happy"?Math.round(2*Math.abs(Math.sin(f/3))):0,jet:glad?kit.clamp(Math.sin(f/24*Math.PI)*1.6):0}),state==="working"&&kit.task(l,i,-9,0,f)}),flip:dir>
0})}}),PIXEL_MASCOTS.moby.acts=[{id:"spout",name:"There he blows",play:"spout"},{id:"dive",name:"Belly flop",play:async s=>{let p=s.pet,on=s.ground,y=p.y,x=p.x,high=Math.min(80*s.u,
y-p.high-8);s.show(x,y),s.set("fall"),await s.carry(480,t=>{p.y=y-high*(1-(1-t)**2)}),await s.carry(280,t=>{p.y=y-high*(1-t*t)}),s.land(on,x),s.quake(.8),s.burst(x,y-3*s.u,["#c9ecf\
f","#8fd0f5","#ffffff"],26,90,s.u*2),await s.play("land")}},{id:"dance",name:"Dance",play:"dance"},{id:"song",name:"Sing something",play:async s=>{await s.prank("lullaby")||await s.
play("song")}}];{let again=(l,what)=>Object.fromEntries(l.map(f=>[f,what])),sing=(k,at,d,f,o={})=>k.chip(at,d,f,{w:k.table(t=>Math.sin(6.2832*t)+.28*Math.sin(12.566*t)+.12*Math.sin(
18.85*t)),env:k.SWELL,vib:[5,.25],...o}),drop=(k,at,f,g=1)=>k.chip(at,.07,[[0,f],[1,f*2.3]],{w:k.TRI,env:k.DOWN,g}),FAR=[.24,.4],meal={13:"gulp",26:"munch",38:"munch"};PIXEL_MASCOTS.
moby.sounds={hello:"song",make:{song:k=>k.mix([sing(k,0,.7,[[0,147],[.55,196],[1,330]]),sing(k,.62,1,[[0,330],[.2,370],[.7,220],[1,147]])],{echo:FAR}),call:k=>k.mix([sing(k,0,.45,[
[0,196],[1,392]]),sing(k,.5,.35,[[0,294],[1,440]])],{echo:FAR}),happy:k=>k.mix([sing(k,0,.15,[[0,294],[1,392]]),sing(k,.17,.15,[[0,330],[1,494]]),sing(k,.34,.34,[[0,392],[.6,659],[
1,587]])],{loud:.9,echo:[.16,.3]}),hm:k=>k.mix(sing(k,0,.4,[[0,196],[.5,247],[1,220]]),{loud:.7,echo:[.18,.3]}),sad:k=>k.mix(sing(k,0,.8,[[0,294],[.3,277],[1,139]],{vib:[6,.5]}),{loud:.8,
echo:FAR}),yawn:k=>k.mix(sing(k,0,1.1,[[0,123],[.4,247],[1,87]]),{loud:.75,echo:[.2,.25]}),yelp:k=>k.mix(sing(k,0,.22,[[0,330],[.5,784],[1,494]],{vib:[0,0]}),{loud:.85,echo:[.15,.25]}),
horn:k=>k.mix([k.chip(0,1.05,[[0,87],[.08,98],[.9,98],[1,87]],{duty:.25,env:[[0,.3],[.08,1],[.85,.9],[1,0]]}),k.chip(0,1.05,[[0,131],[.08,147],[.9,147],[1,131]],{duty:.5,g:.6,env:[
[0,.3],[.08,1],[.85,.9],[1,0]]})],{echo:[.3,.35]}),spout:k=>k.mix([k.chip(0,.14,[[0,900],[1,6e3]],{w:"noise",env:[[0,.3],[1,1]]}),k.chip(.14,.85,[[0,7500],[.5,1e4],[1,3500]],{w:"no\
ise",g:.8,env:[[0,1],[.6,.7],[1,0]]}),[0,1,2,3,4].map(i=>drop(k,.34+i*.13,480+160*(i*3%4),.45))],{loud:.65}),puff:k=>k.mix([k.chip(0,.3,[[0,3e3],[.2,9e3],[1,3e3]],{w:"noise",env:k.
FADE}),drop(k,.16,620,.4)],{loud:.6}),bubbles:k=>k.mix([0,.1,.23,.31,.47].map((t,i)=>drop(k,t,300+140*(i*3%4),1-i*.1)),{loud:.7,echo:[.17,.3]}),slap:k=>k.mix([k.chip(0,.05,11e3,{w:"\
noise",g:1.3}),k.chip(0,.16,[[0,210],[1,60]],{w:k.TRI,g:1.5,env:k.DOWN}),k.chip(.04,.22,[[0,6e3],[1,1800]],{w:"noise",g:.6,env:k.FADE})],{loud:.9}),sonar:k=>k.mix(k.chip(0,.4,1175,
{w:k.TRI,env:k.FADE}),{loud:.5,echo:[.42,.35]}),munch:k=>k.mix([0,.12].map((t,i)=>k.chip(t,.07,1300-i*300,{w:"noise",env:k.FADE})).concat(drop(k,.05,220,.5)),{loud:.6}),sneeze:k=>k.
mix([sing(k,0,.42,[[0,165],[1,392]],{env:[[0,.1],[1,1]]}),k.chip(.48,.5,[[0,12e3],[1,2500]],{w:"noise",env:k.FADE,g:1.1}),sing(k,.48,.16,[[0,659],[1,220]])]),giggle:k=>k.mix([0,1,2,
3].map(i=>sing(k,i*.12,.09,[[0,330-i*14],[1,494-i*20]],{vib:[0,0]})),{loud:.8,echo:[.14,.2]}),thump:k=>k.mix([k.chip(0,.24,[[0,165],[1,38]],{w:k.TRI,g:1.8,env:k.DOWN}),k.chip(0,.2,
[[0,5200],[1,900]],{w:"noise",env:k.FADE,g:.8}),drop(k,.16,260,.5)],{loud:1})},cues:{song:{6:"song",50:"song"},spout:{13:"spout"},horn:{9:"horn"},bubbles:again([8,24,40],"bubbles"),
slap:again([9,20,31],"slap"),shower:{4:"spout"},sonar:{3:"sonar"},coin:{6:"puff",40:"coin"},wave:{2:"hm"},ask:{4:"hm"},hearts:{4:"hm"},nuzzle:{6:"hm"},ruffle:{3:"giggle",24:"giggle"},
squirt:{12:"puff",32:"giggle"},knock:again([6,14,22],"knock"),call:{3:"call"},thanks:{6:"happy"},party:{7:"happy",30:"thump"},dance:{1:"happy"},proud:{3:"fanfare"},heropose:{6:"fan\
fare"},smash:{30:"thump"},tantrum:{1:"sad",20:"puff"},dizzy:{2:"sad"},sulk:{4:"sad"},faint:{4:"yelp",22:"thump"},yawn:{5:"yawn"},banana:{6:"hm"},sneeze:{13:"sneeze"},gulp:again([11,
35],"gulp"),wake:{4:"yelp",17:"thump"},stretch:{10:"yawn"},drink:{16:"gulp",36:"gulp",61:"puff"},tummy:{8:"tummy"},full:{6:"hm"},...Object.fromEntries(["eat","eat-krill","eat-kelp",
"eat-fish","eat-sushi","eat-cone"].map(a2=>[a2,meal])),drag:{1:"yelp"},shaken:{1:"yelp"},woozy:{13:"bubbles"},fall:{1:"yelp"},land:{0:"thump"},scared:{1:"yelp"},down:{1:"yelp",16:"\
thump"},slip:{1:"yelp"},diving:{5:"whoosh"},takeoff:{6:"whoosh"},touchdown:{10:"thump"},jump:{3:"hop"},grow:{6:"levelup"},ball:{20:"knock"},balloon:{100:"pop"}}}}})(HOME);var packs=[
"cobble","rollo","bruno","gus","moby"].map(id=>{let p=PIXEL_MASCOTS[id];return p.colours||=[],p.achievements=achievementsFor(p),p.badge=(a2,got)=>badge(id,a2,got),p});export{CHOICES,COIN,DEFAULTS,KINDS,MASCOT_PRICE,MAX_HELPERS,MAX_LEVEL,MAX_THINGS,MAX_VOLUME,RARITY,SEASONS,World,achievementsFor,achievementsOf,allowed,badge,bought,byRarity,cleanSave,
cleanSettings,coinIcon,createMascots,style_default as css,hasIcon,icon,isNow,isOn,levelOf,mergeSaves,packs,paint,priceOf,progress,putOn,rarityOf,secretsOf};
