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
`;var MAX_THINGS=8,MAX_HELPERS=8,MAX_LEVEL=20;var DEFAULTS={pets:[],places:[],size:"medium",wander:"some",side:"auto",things:3,tidy:5,helpers:4,surprises:"sometimes",sleep:5,quiet:"off",panel:"side",quietTyping:!0,quietFrom:"",
quietTo:"",bubbles:!0,eyes:!0,through:!1,shake:!1,snacks:!0,hunger:!0,unlocked:!1,season:!0},CHOICES={size:["small","medium","large","huge"],wander:["none","little","some","lots"],
side:["auto","left","middle","right"],tidy:[1,5,15,0],surprises:["never","rarely","sometimes","often"],sleep:[1,5,15,0],quiet:["off","calm","peek","hidden"],panel:["side","window"]},
SWITCHES=["bubbles","quietTyping","eyes","through","shake","snacks","hunger","season","unlocked"],clamp=(n,a2,b)=>Math.max(a2,Math.min(b,n)),one=list=>list[Math.floor(Math.random()*
list.length)],isTime=t=>typeof t=="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t),text=(v,n)=>typeof v=="string"?v.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,n):"",count=v=>Number.
isFinite(v)?clamp(Math.floor(v),0,1e7):0,only=(list,known)=>known.filter(x=>Array.isArray(list)&&list.includes(x));function cleanSettings(raw,{ids,places,defaults={},fresh=[]}){let s=raw&&
typeof raw=="object"?raw:{},out={...DEFAULTS,pets:ids.slice(0,1),places:places.slice(0,1),...defaults};for(let k in CHOICES)CHOICES[k].includes(s[k])&&(out[k]=s[k]);for(let k of SWITCHES)
typeof s[k]=="boolean"&&(out[k]=s[k]);Number.isFinite(s.things)&&(out.things=clamp(Math.round(s.things),0,8)),Number.isFinite(s.helpers)&&(out.helpers=clamp(Math.round(s.helpers),0,
8));for(let k of["quietFrom","quietTo"])isTime(s[k])&&(out[k]=s[k]);Array.isArray(s.pets)&&(out.pets=only(s.pets,ids));let saved=only(s.places,places),later=places.filter(p=>(Array.
isArray(s.knows)?!s.knows.includes(p):fresh.includes(p))&&defaults.places?.includes(p));return saved.length&&(out.places=only([...saved,...later],places)),out.knows=places,out}function along(x,was,is,half=0){
let a2=was.x0+half,b=was.x1-half,a22=is.x0+half,b2=is.x1-half;return x<=a2||b<=a2?x+is.x0-was.x0:x>=b?x+is.x1-was.x1:b2>a22?a22+(x-a2)/(b-a2)*(b2-a22):(a22+b2)/2}var XP={done:6,tool:1,
helper:2,fed:3,play:2,secret:5,thing:2,badge:8},levelXp=level=>15*(level-1)**2,levelOf=xp=>Math.min(20,1+Math.floor(Math.sqrt(Math.max(0,xp)/15))),progress=xp=>{let l=levelOf(xp);return l>=
20?1:(xp-levelXp(l))/(levelXp(l+1)-levelXp(l))},ROOMS=[3,7,12,18],STEP=7,roomAt=n=>ROOMS[n-1]??ROOMS[ROOMS.length-1]+STEP*(n-ROOMS.length),levelsOf=save=>save.met.reduce((n,id)=>n+
levelOf(save.pets[id].xp),0);function roomFor(save){let sum=levelsOf(save),n=1;for(;sum>=roomAt(n);)n++;return n}var allowed=(thing,level)=>(thing.level||1)<=level,reached=(thing,own,settings)=>settings.
unlocked||allowed(thing,levelOf(own.xp)),unlocks=(pack,from,to)=>["wear","colours","foods"].flatMap(k=>pack[k].filter(x=>(x.level||1)>from&&(x.level||1)<=to)),isChristmas=d=>d.getMonth()===
11||d.getMonth()===0&&d.getDate()<=6,minutes=t=>+t.slice(0,2)*60+ +t.slice(3);function inQuietHours(s,d){if(!s.quietFrom||!s.quietTo||s.quietFrom===s.quietTo)return!1;let n=d.getHours()*
60+d.getMinutes(),a2=minutes(s.quietFrom),b=minutes(s.quietTo);return a2<b?n>=a2&&n<b:n>=a2||n<b}var isWinter=d=>[11,0,1].includes(d.getMonth()),inSeason=(x,settings,now2)=>settings.
season&&(x.season==="christmas"&&isChristmas(now2)||x.season==="winter"&&isWinter(now2)),SLOTS=["neck","head","hand"],pieces=wear=>String(wear||"").split("+"),has=(wear,list)=>list.
includes(wear)||pieces(wear).some(x=>list.includes(x)),slotOf=(pack,id)=>SLOTS.findIndex(k=>pack.slots?.[k]?.includes(id));function fits(pack,wear){let l=pieces(wear);if(!l.every(x=>pack.
wear.some(w=>w.id===x)))return!1;if(l.length===1)return!0;let at=l.map(x=>slotOf(pack,x));return!l.includes(pack.wear[0].id)&&at.every((n,i)=>n>=0&&(!i||n>at[i-1]))}function putOn(pack,now2,id){
let bare=pack.wear[0].id,slot=slotOf(pack,id);if(slot<0)return id;let on=SLOTS.map((_,n)=>pieces(now2).find(x=>x!==bare&&slotOf(pack,x)===n));return on[slot]=id===bare||on[slot]===
id?void 0:id,on.filter(Boolean).join("+")||bare}function isOn(pack,now2,id){let l=pieces(now2),slot=slotOf(pack,id);return l.includes(id)?!0:id===pack.wear[0].id&&slot>=0&&l.every(
x=>slotOf(pack,x)>=0&&slotOf(pack,x)!==slot)}function wearing(pack,own,settings,now2=new Date){let open=id=>{let x=pack.wear.find(w=>w.id===id);return!!x&&(reached(x,own,settings)||
inSeason(x,settings,now2))};return own.wear&&fits(pack,own.wear)&&pieces(own.wear).every(open)?own.wear:(pack.wear.find(x=>inSeason(x,settings,now2))||pack.wear[0]).id}var coloured=(pack,own,settings)=>pack.
colours.find(x=>x.id===own.colour&&reached(x,own,settings))?.id||pack.colours[0]?.id||"",dayOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).
padStart(2,"0")}`;function greet(own,now2=new Date){let today=dayOf(now2),y=new Date(now2);return y.setDate(y.getDate()-1),own.day===today?!1:(own.days=own.day===dayOf(y)?own.days+
1:1,own.day=today,!0)}var HUNGRY=90,hungry=(own,settings)=>settings.hunger&&own.empty>=HUNGRY,counters=raw=>Object.fromEntries(Object.entries(raw&&typeof raw=="object"?raw:{}).filter(
([k,v])=>/^[a-z][\w:-]{0,40}$/.test(k)&&count(v)>0).slice(0,200).map(([k,v])=>[k,count(v)]));function cleanSave(raw,packs2){let s=raw&&typeof raw=="object"?raw:{},out={v:1,met:[],anew:count(
s.anew),pets:{}};for(let p of packs2){let q=s.pets?.[p.id]||{};out.pets[p.id]={name:text(q.name,24),xp:count(q.xp),wear:q.wear&&fits(p,q.wear)?q.wear:"",colour:p.colours.some(c=>c.
id===q.colour)?q.colour:"",snacks:Object.fromEntries(p.foods.map((f,i)=>[f.id,q.snacks?Math.min(99,count(q.snacks[f.id])):i===0?3:0])),empty:Math.min(HUNGRY,count(q.empty)),place:text(
q.place,24),at:Number.isFinite(q.at)?clamp(q.at,0,1):null,secrets:only(q.secrets,p.secrets.map(x=>x.id)),badges:only(q.badges,p.achievements.map(x=>x.id)),n:counters(q.n),again:count(
q.again),day:/^\d{4}-\d\d-\d\d$/.test(q.day)?q.day:"",days:count(q.days)}}let ids=packs2.map(p=>p.id);return out.met=Array.isArray(s.met)?[...new Set(s.met)].filter(x=>ids.includes(
x)):ids.some(id=>out.pets[id].xp>0)?ids:[],out}function mergeSaves(a2,b,packs2){let out=cleanSave(a2,packs2),other=cleanSave(b,packs2);out.met=out.anew===other.anew?[...new Set([...out.
met,...other.met])]:out.anew>other.anew?out.met:other.met,out.anew=Math.max(out.anew,other.anew);for(let p of packs2){let x=out.pets[p.id],y=other.pets[p.id],z=out.pets[p.id]=y.xp>
x.xp?y:x;if(x.again!==y.again){out.pets[p.id]=x.again>y.again?x:y;continue}z.n=Object.fromEntries([...new Set([...Object.keys(x.n),...Object.keys(y.n)])].map(k=>[k,Math.max(x.n[k]||
0,y.n[k]||0)]));for(let k of["secrets","badges"])z[k]=p[k==="badges"?"achievements":k].map(s=>s.id).filter(s=>x[k].includes(s)||y[k].includes(s));let late=x.day>y.day?x:x.day<y.day?
y:x.days>y.days?x:y;[z.day,z.days]=[late.day,late.days]}return out}var NEVER=new Promise(()=>{});var now=()=>performance.now(),lerp=(a2,b,t)=>a2+(b-a2)*t,ease=t=>t*t*(3-2*t),hill=t=>4*t*(1-t),el=(tag,cls,parent)=>{let e2=document.createElement(tag);return e2.className=cls,tag===
"button"&&(e2.type="button"),parent?.append(e2),e2},crisp=v=>{let dpr=devicePixelRatio||1;return Math.round(v*dpr)/dpr},SIZES={small:1,medium:1.5,large:2,huge:3};function unitOf(size){
let dpr=devicePixelRatio||1,n=0;for(let k in SIZES)if(n=Math.max(n+1,Math.round(SIZES[k]*dpr)),k===size)break;return n/dpr}var cellOf=k=>{let dpr=devicePixelRatio||1;return Math.max(
1,Math.round(k*dpr))/dpr};function cutAt({left,wide,side,edge,flip,low=0}){if(!side)return low?`inset(-40px -40px ${low}px)`:"";let out=Math.max(0,side>0?left+wide-edge:edge-left),
right=side>0!=!!flip;return`inset(-40px ${right?out:-40}px ${low}px ${right?-40:out}px)`}var common=pack=>[{id:"first-secret",name:"First secret",how:"Find one secret",when:{secrets:1}},{id:"half-secrets",name:"Halfway there",how:"Find half of the secrets",when:{secrets:"\
half"}},{id:"all-secrets",name:"Nothing left to hide",how:"Find every secret",when:{secrets:"all"}},{id:"fed-1",name:"First meal",how:"Give one snack",when:{count:"feed",of:1}},{id:"\
fed-50",name:"Good cook",how:"Give 50 snacks",when:{count:"feed",of:50}},{id:"menu",name:"Tried everything",how:"Give every kind of snack",when:{each:pack.foods.map(f=>"feed:"+f.id)}},
{id:"things",name:"Show and tell",how:"Use every kind of thing it brings",when:{each:pack.things.map(t=>"item:"+t.id)}},{id:"tap-100",name:"Tickle fight",how:"Click it 100 times",when:{
count:"tap",of:100}},{id:"play-10",name:"Good throw",how:"Pass the ball 10 times",when:{count:"play",of:10}},{id:"wake-10",name:"Rude awakening",how:"Wake it up 10 times",when:{count:"\
wake",of:10}},{id:"crew-5",name:"Full house",how:"See five little helpers at once",when:{count:"crew",of:5}},{id:"answers-100",name:"A hundred answers",how:"Finish 100 answers toge\
ther",when:{count:"done",of:100}},{id:"party-5",name:"Party animal",how:"Be at 5 parties with the others",when:{count:"party",of:5}},{id:"bowled",name:"Did not see it coming",how:"\
Get bowled over by something big",when:{count:"bowled",of:1}},{id:"days-7",name:"Good company",how:"Meet on 7 days in a row",when:{days:7}},{id:"wardrobe",name:"Dressed for everyth\
ing",how:"Try on every outfit",when:{each:pack.wear.map(w=>"wear:"+w.id)}},{id:"grown",name:"All grown up",how:`Reach level ${20}`,when:{level:"max"}}];function reach(pack,own,when){
let all=pack.secrets.length;if(when.count)return[Math.min(own.n[when.count]||0,when.of),when.of];if(when.each)return[when.each.filter(k=>own.n[k]>0).length,when.each.length];if(when.
secretsOf)return[when.secretsOf.filter(k=>own.secrets.includes(k)).length,when.secretsOf.length];if(when.secrets){let of=when.secrets==="all"?all:when.secrets==="half"?Math.ceil(all/
2):when.secrets;return[Math.min(own.secrets.length,of),of]}if(when.level){let of=when.level==="max"?20:when.level;return[Math.min(levelOf(own.xp),of),of]}return when.days?[Math.min(
own.days,when.days),when.days]:[0,1]}function collect(pack,own){let fresh=pack.achievements.filter(a2=>{if(own.badges.includes(a2.id))return!1;let[n,of]=reach(pack,own,a2.when);return n>=
of});return own.badges.push(...fresh.map(a2=>a2.id)),fresh}var secretsOf=(pack,own)=>pack.secrets.map(s=>({...s,found:own.secrets.includes(s.id),locked:(s.level||1)>levelOf(own.xp)})),
achievementsOf=(pack,own)=>pack.achievements.map(a2=>{let[n,of]=reach(pack,own,a2.when),got=own.badges.includes(a2.id);return{...a2,got,n:got?of:n,of}}),watched=pack=>new Set(pack.
achievements.flatMap(a2=>[a2.when.count,...a2.when.each||[]]).filter(k=>k?.startsWith("anim:")).map(k=>k.slice(5)));var inks=new Map,ink=c=>{let v=inks.get(c);if(v===void 0){let h=c.length<6?"#"+[...c.slice(1)].map(x=>x+x).join(""):c,at=i=>parseInt(h.slice(i,i+2)||"ff",16);inks.set(c,v=(at(7)<<24|
at(5)<<16|at(3)<<8|at(1))>>>0)}return v};function paint(canvas,w,h,px){(canvas.width!==w||canvas.height!==h)&&(canvas.width=w,canvas.height=h);let x=canvas.getContext("2d"),img=x.createImageData(
w,h),q=new Uint32Array(img.data.buffer);for(let i=0;i<q.length;i++)px[i]&&(q[i]=ink(px[i]));x.putImageData(img,0,0)}var STEPS=5,ON_AND_ON=1e6,Animator=class{constructor(pack,canvas,still=()=>!1){
Object.assign(this,{pack,canvas,holds:still,dress:{},id:"",opts:{},cycles:0,rate:1,f:-1,t0:0,mix:1,pic:null,from:null,done:null})}get still(){return this.holds()}play(id,{cycles=1,
rate=1,skip=!1,...opts}={},now2=performance.now()){return this.settle(!1),this.pack.anims[id]||(id=this.pack.states.idle[0]),this.from=this.pic,this.mix=this.pic&&!this.still?0:1,Object.
assign(this,{id,opts,rate,cycles:cycles||ON_AND_ON,f:-1,t0:now2-(skip?this.pack.intro(id)/this.pack.fps(id)/rate*1e3:0)}),new Promise(ok=>{this.done=ok})}forget(){this.pic=this.from=
null,this.mix=1}settle(ok){let d=this.done;this.done=null,d?.(ok)}get length(){return this.pack.total(this.id,this.cycles)}finish(rate=2,now2=performance.now()){if(!this.id)return!1;
let p=this.pack,out=p.outro(this.id),f=Math.max(0,this.f),end=this.length-out;if(!out||this.still||f>=end)return!1;let into=p.intro(this.id)||out,k=Math.min(1,f/into),loop=p.total(
this.id)-p.intro(this.id)-out;return f>=into&&loop>0&&(this.opts={...this.opts,cut:(f-p.intro(this.id))%loop}),this.cycles=1,this.f=this.length-Math.max(1,Math.round(out*k))-1,this.
rate=Math.max(this.rate,rate),this.t0=now2-(this.f+1)/p.fps(this.id)/this.rate*1e3,!0}step(now2,look){let f=Math.floor((now2-this.t0)/1e3*this.pack.fps(this.id)*this.rate);if(f<=this.
f&&!this.redraw)return 0;this.redraw=!1;let n=this.f<0?1:Math.max(0,f-this.f),len=this.length;if(this.f=f,f>=len){let id=this.id;if(this.settle(!0),this.id!==id||this.f!==f)return 0}
return this.draw(this.still?Math.min(len-1,this.pack.intro(this.id)+20):f<len?f:this.pack.anims[this.id].once||this.pack.outro(this.id)?len-1:f%len,look),n}draw(f,look){let o={...this.
dress,...this.opts,...look,cycles:this.cycles};this.mix<1&&(this.mix=Math.min(1,this.mix+1/STEPS),o.from=this.from,o.mix=this.mix),this.pic=this.pack.draw(this.id,f,o),paint(this.canvas,
this.pack.W,this.pack.H,this.pic)}};var Little=class{constructor(world,pet,{look=0,x=pet.x,surface=pet.key,sink=1,below=!1}={}){Object.assign(this,{world,pet,pack:pet.pack.little,look,x,surface,sink,below,side:0,pace:1,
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
done=null,this.left=1/0,this.set("resting"),d?.();return}if(f!==this.seen){this.seen=f;let pic=p.draw(this.look,this.state,f,{dir:this.dir,...this.opts});paint(this.canvas,pic.w,pic.
h,pic.px),c.width=pic.w*k+"px",this.flip=pic.flip}if(!s){c.visibility="hidden";return}let low=ease(this.sink)*p.feet.y*k;c.visibility=this.sink>=1?"hidden":"",c.transform=`translat\
e(${crisp(this.x-p.feet.x*k)}px,${crisp(s.y-p.feet.y*k-this.lift+low)}px)${this.flip?` translateX(${2*p.feet.x*k}px) scaleX(-1)`:""}`,c.clipPath=cutAt({left:this.x-(this.flip?p.w-p.
feet.x:p.feet.x)*k,wide:p.w*k,side:this.side,edge:this.side>0?s.x1:s.x0,flip:this.flip,low:low&&Math.max(0,(p.h-p.feet.y)*k+low)})}},Crew=class{constructor(world){this.world=world,
this.jobs=new Map}sync(ids){let w=this.world,pet=w.pets[0];for(let[id,l]of this.jobs)(!pet||!ids.includes(id)||l.pet!==pet)&&(this.jobs.delete(id),this.home(l));if(pet){for(let id of ids)
if(!this.jobs.has(id)){let slots=[...this.jobs.values()].map(l2=>l2.slot),slot=0;for(;slots.includes(slot);)slot++;let l=new Little(w,pet,{look:w.nextLook()});l.slot=slot,l.x=this.
spot(l),this.jobs.set(id,l),l.rise()}this.jobs.size&&w.most(pet,"crew",this.jobs.size)}}async home(l){l.busy=!0,await l.play("done"),await new Promise(ok=>setTimeout(ok,(l.slot||0)*
160)),await l.leave()}friend(pet,x){let l=new Little(this.world,pet,{look:this.world.nextLook(),x,below:!0});return l.slot=this.jobs.size,l.friend=now()+6e4,l.rise(),this.jobs.set(
"friend"+l.friend,l),l}spot(l){let p=l.pet,s=p.ground,gap=l.pack.gap*l.cell,side=l.slot%2?-1:1,n=l.slot>>1,a2=s.x0+gap/2,b=s.x1-gap/2,x=p.x+side*(p.half+gap*(n+.7)),other=p.x-side*
(p.half+gap*(n+1.2));return Math.max(a2,Math.min(b,x<a2||x>b?other:x))}step(t){for(let[id,l]of this.jobs){if(l.friend&&t>l.friend){this.jobs.delete(id),this.home(l);continue}if(l.busy||
l.moves.length)continue;if(l.surface!==l.pet.key&&l.pet.on&&!l.pet.roof){l.busy=!0,l.duck().then(()=>(l.surface=l.pet.key,l.x=this.spot(l),l.rise())).then(()=>{l.busy=!1});continue}
let x=this.spot(l);if(Math.abs(x-l.x)>(l.friend?24:10)){l.walk(x);continue}l.dir=l.pet.x>l.x?1:-1;let want=l.friend?"resting":"working";l.state!==want&&l.state!=="happy"&&l.set(want)}}};var rnd=(a2,b)=>a2+Math.random()*(b-a2),has2=(p,state)=>!!p.pack.states[state],quick=p=>p.pack.moves.chase||p.pack.moves.flee||p.pack.moves.run||p.pack.moves.walk,away=p=>p.pack.moves.
flee||p.pack.moves.run||p.pack.moves.walk,secs=(p,id)=>p.pack.total(id)/p.pack.fps(id),beside=(p,q,k=.95)=>(p.half+q.half)*k,face=(p,q)=>{p.dir=q.x<p.x?-1:1},until=(p,ok,most=8e3)=>{
let t0=now();return p.every(()=>ok()||now()-t0>most)},shout=p=>p.act(has2(p,"shout")?"shout":"hello",{rate:1.3}),after=(p,q,m,stop=()=>!1,k=.95)=>(p.loop(m.id,{rate:m.rate}),p.each(
n=>{let d=q.x-p.x,gap=beside(p,q,k);return stop()||Math.abs(d)<=gap?!0:(p.dir=Math.sign(d),p.x=clamp(p.x+p.dir*Math.min(Math.abs(d)-gap,m.speed*p.cell*Math.min(n,4)),...p.range()),
p.x===p.range()[p.dir>0?1:0])})),flung=async(p,dir,force=1)=>{await p.fall(dir*240*force,-520*force)},aside=(s,a2,b)=>{let[x0,x1]=[s.ground.x0,s.ground.x1],ends={"-1":a2,1:b},left=a2-
x0>60*s.u,right=x1-b>60*s.u;for(let g of s.invite(!1).sort((p,q)=>Math.abs(p.pet.x-(a2+b)/2)-Math.abs(q.pet.x-(a2+b)/2))){let p=g.pet,near=p.x<(a2+b)/2?-1:1,d=near<0?left?-1:right?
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
q.air,1.15)),!!run);)p.loop(m.id,{rate:m.rate}),await s.wait(120);g.here&&await s._(after(p,q,m))}var take=q=>{let l=["unmoved","hide","stomp"].filter(k=>has2(q,k));return l.length&&
(l[0]==="unmoved"||Math.random()<.6)?one(l):"run"},PRANKS={chase:{lead:p=>!!p.pack.pranks?.chase,play:async(s,q)=>{let p=s.pet,[g]=s.invite(!0,q);g&&(q.key!==p.key&&await s._(g.do(
x=>x.jump(p.ground,x.x))),face(p,q),g.do(async x=>{x.loop(x.idle()),await x.wait(700),face(x,p)}),await s._(shout(p)),await s._(TAKES[take(q)](s,p,g)),s.world.count(p,"chased"))}},
wake:{lead:p=>!!p.pack.pranks?.wake,sleepers:!0,play:async(s,q)=>{let p=s.pet;q.asleep||(q.key!==p.key&&await s._(q.jump(p.ground,q.x)),q.sleep(),await s.wait(2200));let d=Math.sign(
p.x-q.x)||1,[a2,b]=p.range(),side=q.x+d*beside(p,q)>b?-1:q.x+d*beside(p,q)<a2?1:d,there=q.x+side*beside(p,q,1.05),far=q.x+side*(q.half+p.half*2+50*s.u);if(aside(s,Math.min(q.x-side*
q.half,far),Math.max(q.x-side*q.half,far)),await s._(p.walk(there+side*45*s.u)),await s._(p.walk(there,"sneak")),face(p,q),p.loop(p.idle()),await s.wait(900),!q.asleep)return;let id=p.
pick(has2(p,"shout")?"shout":"hello"),call=s.play(id);await s.wait(secs(p,id)*350);let[g]=q.asleep?s.invite(!0,q):[];if(!g)return;let own=take(q),up=g.do(async x=>{if(own==="unmove\
d")return face(x,p),x.act("unmoved");if(await x.fall(-side*40,-560),await x.act("waking",{rate:1.3}),face(x,p),own!=="stomp")return x.act("scared",{rate:1.3})},12e3);await s._(call),
own!=="unmoved"&&p.loop(p.pick("tickle")),await s._(up),own==="unmoved"?await s._(p.act(has2(p,"snubbed")?"snubbed":"failed")):own==="stomp"?await s._(TAKES.stomp(s,p,g)):await s._(
p.stride(p.x+side*60*s.u,away(p))),s.world.count(p,"honked")}},fish:{lead:p=>!!p.pack.pranks?.fish,with:p=>!!p.pack.fishes,play:async(s,q)=>{let p=s.pet,u=s.u,F=q.pack.fishes,[g]=s.
invite(!0,q),[a2,b]=q.range();if(!g)return;let turns=q.pack.turn!=="dir",dir=turns&&q.x>(a2+b)/2?-1:1,side=Math.sign(F.at)*(turns?dir:1),reach2=Math.abs(F.at)*u,room=reach2+p.half*
2+70*u,x0=clamp(side>0?Math.min(q.x,b-room):Math.max(q.x,a2+room),a2,b);aside(s,Math.min(x0-side*q.half,x0+side*room),Math.max(x0-side*q.half,x0+side*room));let caught=!1,gone=!1,fishing=g.
do(async x=>{x.key!==p.key&&await x.jump(p.ground,x0),await x.walk(x0),x.dir=dir;for(let id of F.first)await x.play(id);caught=!0,x.loop(x.pick("catch")),await until(x,()=>gone,9e3),
gone?await x.act("robbed"):await x.act("done")},3e4),lurk=clamp(x0+side*(reach2+66*u),...p.range());await s._(p.walk(lurk)),p.dir=side,p.loop(p.idle());let t0=now();for(;!caught&&g.
here&&now()-t0<24e3&&(await s.wait(1300),!caught);)p.dir=Math.random()<.5?side:-side;if(!caught)return;await s.wait(500);let spot=x0+side*(reach2+p.reach*.8);p.dir=-side;let creep=p.
pack.moves.sneak||p.pack.moves.walk;await s._(p.stride(spot+side*14*u,creep)),await s._(p.stride(spot,quick(p))),p.dir=-side;let own=has2(p,"snatch"),item=own?F.item:"fish",grab=own?
p.pick("snatch"):p.pick("take"),got=s.play(grab,{item});await s.wait(secs(p,grab)*1e3*(p.pack.grabs??.45)),gone=!0,await s._(got),p.item=item,await s._(p.stride(clamp(p.x+side*80*u,
...p.range()),{...p.pack.moves.carry,rate:2})),p.item=null,p.dir=-side,await s._(own?p.act("gobble",{item}):p.act("full")),s.world.count(p,"fishes"),F.item!=="fish"?(g.do(x=>(face(
x,p),x.act("tickle"))),await s._(p.act(own?"burn":"failed"))):await s._(p.act("done")),await s._(fishing)}},ice:{lead:p=>!!slider(p),several:!0,play:async(s,l)=>{let p=s.pet,m=slider(
p),[a2,b]=p.range(),left=p.x-a2<b-p.x,from=left?a2:b,wide=Math.min(b-a2,320*s.u),to=from+(left?1:-1)*wide;for(let g of l)g.pet.clumsy=!1;l.forEach((g,i)=>g.do(async x=>{x.key!==p.key&&
await x.jump(p.ground,from),await x.walk(clamp(from+(left?1:-1)*i*x.half*.9,...x.range()),"run"),x.dir=left?1:-1,x.loop(x.idle())})),await s._(p.walk(from,"run")),await s.wait(500),
await s._(p.stride(to,m)),face(p,l[0].pet),p.loop(p.pick("party"));let falls=Math.floor(Math.random()*l.length);await s.all(l.map(async(g,i)=>{await s.wait(300+i*900),g.pet.clumsy=
i===falls||Math.random()<.5,await g.do(async x=>{let end=clamp(to-(left?1:-1)*(i+1)*x.half*1.7,...x.range());await x.stride(end,x.pack.moves.run||x.pack.moves.walk),x.clumsy=!1,face(
x,p),x.loop(x.idle())},14e3)})),await s._(p.act("tickle"))}},lullaby:{lead:p=>!!p.pack.pranks?.lullaby,several:!0,play:async(s,l)=>{let p=s.pet;await s.gather(l),p.loop("song");let all=l.
map((g,i)=>g.do(async x=>{face(x,p),x.loop(x.idle()),await x.wait(rnd(1800,2600)+i*1100),x.loop(x.pick("asleep"))}));await s.all(all),await s.wait(2600),await s._(p.act("done")),p.
loop(p.idle()),await s.wait(1300);let id=p.pick(has2(p,"shout")?"shout":"hello"),call=s.play(id);await s.wait(secs(p,id)*400),await s.all(l.map(g=>g.do(async x=>{await x.fall(0,-rnd(
380,520)),await x.act("waking",{rate:1.3}),await x.act("party",{rate:1.1})}))),await s._(call),s.world.count(p,"sung")}},tower:{lead:p=>!!p.pack.pranks?.tower,several:!0,play:async(s,l)=>{
let guest=p=>l.find(g=>g.pet===p),size=p=>(p.pack.heavy||0)*1e4+p.pack.body.w*p.pack.body.h,all=[s.pet,...l.map(g=>g.pet)].sort((a3,b2)=>size(b2)-size(a3)),tell=(p,fn,most)=>p===s.
pet?s._(fn(p)):guest(p).do(fn,most),[base]=all,[a2,b]=s.pet.range(),room=Math.min(150*s.u,(b-a2)/2);await s.walk(clamp(s.pet.x,a2+room,b-room),"run"),await s.gather(l),base!==s.pet&&
await s._(tell(base,x=>x.walk(clamp(x.x,a2+room,b-room)))),face(base,all[1]);let mid=base.x,tops=[0];for(let p of all)tops.push(tops.at(-1)+(p.pack.body.h-(p.pack.body.over||0))*p.
cell*.86);let floor=base.y,sway=0,t0=now(),down=!1,lean=i=>Math.sin((now()-t0)/230)*sway*i*i*2.2*s.u,holding=[];for(let i=1;i<all.length;i++){let p=all[i];if(floor-tops[i+1]<10||p!==
s.pet&&!guest(p).here)break;let on=!1,stays=async x=>{let xa=x.x,ya=x.y;face(x,base),x.air=!0,x.on="",x.loop(x.pick("leap")),await x.over(620,t2=>{x.x=lerp(xa,mid+lean(i),t2),x.y=lerp(
ya,floor-tops[i],t2)-40*s.u*hill(t2)}),x.dir=base.dir,x.loop(i===all.length-1?x.pick("party"):x.idle()),on=!0,await x.every(()=>(x.x=mid+lean(i),down)),await x.wait((all.length-i)*
40);let d=(i%2?1:-1)*base.dir;await x.fall(d*(90+70*i),-160-60*i)};holding.push(tell(p,stays,2e4));let t=now();for(;!on&&now()-t<1500;)await s.wait(60);await s.wait(260)}let top=all[holding.
length];s.burst(mid,floor-tops[holding.length+1],["#ffd45e","#ff5f6d","#6cc4ec"],18,70,s.u*2),has2(top,"shout")&&top.loop(top.pick("shout")),await s.wait(1500),base!==s.pet?guest(base).
do(async x=>x.loop(x.pick("scared"))):base.loop(base.pick("scared")),t0=now(),s.carry(1700,t=>sway=ease(t)),await s.wait(1750),down=!0,await s.all(holding);for(let p of all)s.world.
count(p,"tower");await s.wait(400),await s.all(all.map(p=>tell(p,x=>x.act("tickle"),6e3)))}},campfire:{lead:p=>!!p.pack.pranks?.campfire,several:!0,play:async(s,l)=>{let p=s.pet,{x1}=s.
ground;await s.walk(Math.min(p.x,x1-p.half-56*s.u),"run"),await s.gather(l,52*s.u),p.dir=1,s.shade(.4),l.forEach((g,i)=>g.do(async x=>{face(x,p),x.loop(x.pick("quiet")),await x.wait(
5200+i*1500),x.loop(x.pick("asleep"))})),s.little({x:s.inside(p.x+42*s.u)}).rise(),await s.play("marshmallow"),p.loop("campfire"),await s.wait(6500),s.shade(0),await s.wait(900),await s.
all(l.map(g=>g.do(x=>x.act("waking",{rate:1.2}))));for(let x of[p,...l.map(g=>g.pet)])s.world.count(x,"campfire")}}};function slider(p){return Object.values(p.pack.moves).find(m=>m.
ice)}var MELTS=14e3,Ice=class{constructor(world){this.world=world,this.list=new Set}lay(p){if(this.world.still||p.roof||!p.on)return;let s=p.ground,i=[...this.list].find(q=>q.by===
p&&q.key===s.key&&!q.shut),x=p.x-s.x0;i||(i={by:p,key:s.key,a:x,b:x,seen:new Map,el:el("div","pxm-extra pxm-ice",this.world.layer)},this.list.add(i)),i.a=clamp(Math.min(i.a,x-p.half*
.7),0,s.x1-s.x0),i.b=clamp(Math.max(i.b,x+p.half*.7),0,s.x1-s.x0),i.t=now()}under(p){if(p.roof||p.item||!p.on||p.side||p.asleep)return!1;for(let i of this.list){let x=p.x-p.ground.
x0;if(i.by===p||i.key!==p.key||p.clumsy===!1||x<i.a+6||x>i.b-6)continue;i.seen.has(p)||i.seen.set(p,p.clumsy||Math.random()<.45?x+p.dir*rnd(8,Math.min(140*this.world.unit,(i.b-i.a)*
.5)):null);let at=i.seen.get(p);if(!(at===null||(at-x)*p.dir>0))return i.seen.set(p,null),!0}return!1}async slip(p){let own=has2(p,"slip"),x0=p.x,far=40*this.world.unit*p.dir;p.over(
1e3,t=>{p.x=clamp(x0+far*ease(t),...p.range())}),await p.act(own?"slip":has2(p,"faint")?"faint":"failed",{rate:1.1}),!own&&has2(p,"faint")&&await p.act("revive",{rate:1.3}),this.world.
count(p,"slipped")}step(t){let u=this.world.unit;for(let i of this.list){let s=this.world.surface(i.key),age=t-i.t;if(age>400&&(i.shut=!0),!s||age>MELTS){i.el.remove(),this.list.delete(
i);continue}let st=i.el.style;st.width=Math.max(0,i.b-i.a)+"px",st.height=2*u+"px",st.transform=`translate(${Math.round(s.x0+i.a)}px,${Math.round(s.y-u)}px)`,st.opacity=String(clamp(
(MELTS-age)/3e3,0,1))}}};var COLOURS=["#ff5f6d","#ffd45e","#5fd0c0","#c39bff","#7fd46a","#6cc4ec"],rnd2=(a2,b)=>a2+Math.random()*(b-a2),poof=(s,p)=>{if(p.pack.costume)for(let i=0;i<12;i++)s.bit(p.x+rnd2(-1,
1)*p.half,p.y-rnd2(.1,1)*p.high,{color:one(["#ffffff","#cfc8d4","#a59fae"]),size:rnd2(4,8)*s.u,to:[[rnd2(-14,14)*s.u,rnd2(-16,-4)*s.u,0]],ms:rnd2(350,650)})},BUSY=["held","drop","t\
hrown","secret","moment","group","danger","play"],Guest=class{constructor(pet,lead){this.pet=pet,this.list=[],pet.go(async()=>{for(pet.cast=lead,this.run=pet.run,this.ready?.();!this.
over;){let fn=this.list.shift();fn?await fn(pet):await pet.wait(60)}await pet.back(),pet.status==="idle"&&await pet.walk(pet.free(pet.homeX()))},"group")}get here(){return!this.pet.
dead&&(this.run===void 0||this.run===this.pet.run)}do(fn,most=9e3){let t0=now(),done=!1;return this.list.push(async p=>{await fn(p),done=!0}),new Promise(ok=>{let look=()=>done||!this.
here||now()-t0>most?ok():setTimeout(look,50);look()})}free(){this.over=!0}},GROUP={party:async(s,l)=>{let all=[s.pet,...l.map(g=>g.pet)];s.every(430,()=>{let p=one(all);s.burst(p.x+
rnd2(-60,60),p.y-p.high-rnd2(10,90),COLOURS,14,60,s.u*2)});let kids=[-1,1].map(k=>{let at=k<0?Math.min(...all.map(p=>p.x-p.half)):Math.max(...all.map(p=>p.x+p.half));return s.little(
{x:s.inside(at+k*14*s.u)})});for(let k of kids)k.rise().then(()=>k.alive&&k.set("happy"));s.every(700,()=>{let k=one(kids);k.alive&&!k.moves.length&&k.hop()});for(let g of l)g.do(p=>p.
loop(p.pick("party")));s.set(s.pet.pick("party")),await s.wait(7500);for(let p of all)s.world.count(p,"party")},heroes:async(s,l)=>{let all=[s.pet,...l.map(g=>g.pet)].sort((a2,b)=>a2.
x-b.x),mid=s.pet.x;for(let p of all)p.dir=p.x>mid?-1:1;s.shade(.35);let each=all.map(async(p,i)=>{await s.wait(i*260);let g=l.find(q=>q.pet===p),show=async q=>{poof(s,q),q.costume(
q.pack.costume),await q.act("hero"),poof(s,q),q.costume()};await(g?g.do(show,12e3):s._(show(p)))});await s.all(each),s.shade(0);for(let p of all)s.world.count(p,"heroes")},race:async(s,l)=>{
let p0=s.pet,{x0,x1}=s.ground,left=p0.x-x0>x1-p0.x,all=[p0,...l.map(g=>g.pet)],start=(p,i)=>left?p.range()[1]-i*p.half*1.2:p.range()[0]+i*p.half*1.2,tell=(p,fn)=>{let g=l.find(q=>q.
pet===p);return g?g.do(fn,15e3):s._(fn(p))};await s.all(all.map((p,i)=>tell(p,async q=>{await q.walk(start(q,i),"run"),q.dir=left?-1:1,q.loop(q.idle())})));for(let n of["3","2","1"])
s.bit((x0+x1)/2,s.ground.y-p0.high*1.4,{text:n,color:"#ffd45e",size:34,to:[[0,-8,1],[0,-26,0]],ms:700}),await s.wait(600);let first=null;await s.all(all.map(p=>tell(p,async q=>{let m=q.
pack.moves.run||q.pack.moves.walk,speed=m.speed*q.pack.fps(m.id)*(m.rate||1);await q.stride(q.range()[left?0:1],{...m,rate:(m.rate||1)*rnd2(62,82)/speed}),q.dir=left?1:-1,first?q.loop(
q.idle()):(first=q,s.burst(q.x,q.y-q.high,COLOURS,22,80,s.u*2),q.loop(q.pick("party")))}))),await s.wait(2200),first&&s.world.count(first,"won")},snow:async(s,l)=>{let all=[s.pet,...l.
map(g=>g.pet)],tell=(p,fn)=>{let g=l.find(q=>q.pet===p);g?g.do(fn):fn(p)};for(let i=0;i<9;i++){let p=all[i%all.length],q=one(all.filter(x=>x!==p)),d=Math.sign(q.x-p.x)||1,a2=[p.x+d*
p.half*.7,p.y-p.high*.55],b=[q.x+rnd2(-8,8),q.y-q.pack.body.h*q.cell*rnd2(.4,.8)];tell(p,x=>{x.dir=d,x.loop(x.pick("kick"))}),await s.wait(260),s.bit(...a2,{color:"#f3f6ff",size:5*
s.u,ms:460,to:Array.from({length:8},(_,k)=>{let t=(k+1)/8;return[(b[0]-a2[0])*t,(b[1]-a2[1])*t-60*hill(t)]})}),await s.wait(460),s.burst(...b,["#fff","#dbe8f4"],9,36,2*s.u);let x0=q.
x;tell(q,x=>{x.dir=-d,x.loop(x.pick(i>5?"tickle":"scared")),x.over(160,t=>{x.x=clamp(x0+d*5*s.u*t,...x.range())})}),await s.wait(320)}for(let g of l)g.do(p=>p.loop(p.pick("tickle")));
await s.play(s.pet.pick("tickle"))}},Together=class{constructor(world){this.world=world,this.dangers=new Set,this.ice=new Ice(world)}others(lead,asked=!1){let w=this.world;return w.
pets.filter(p=>p!==lead&&!p.held&&!p.air&&!p.silent&&p.status==="idle"&&w.standing(p).some(s=>s.key===lead.key)&&(asked?!["held","drop","thrown"].includes(p.busy):!BUSY.includes(p.
busy)&&!p.asleep&&p.key===lead.key))}get choices(){let s=this.world.settings;return Object.keys(GROUP).filter(k=>k!=="snow"||s.season&&isWinter(new Date))}any(lead){if(!this.others(
lead).length)return;let own=Object.entries(lead.pack.pranks||{}).filter(([id])=>id!=="wake"&&this.ready(id,lead));if(own.length&&Math.random()<.6){let n=Math.random()*own.reduce((sum,[
,k])=>sum+k,0);this.play(own.find(([,k])=>(n-=k)<0)?.[0]||own[0][0],lead)}else Math.random()<.15&&this.ready("ice",lead)?this.play("ice",lead):Math.random()<.5?this.world.meet():this.
play(one(this.choices),lead)}rouse(lead){return!lead.pack.pranks?.wake||now()-(this.roused||-1e9)<2e5||!this.ready("wake",lead)?!1:(this.roused=now(),Math.random()<.6&&this.play("w\
ake",lead),lead.busy==="group")}ready(id,lead,asked=!1){let make=PRANKS[id];return make?(lead?[lead]:this.world.pets).some(p=>!p.held&&make.lead(p)&&this.partners(id,p,asked).length>
0):!!GROUP[id]&&!!lead&&this.others(lead,asked).length>0}possible(id,ids){let make=PRANKS[id],l=this.world.packs.filter(p=>ids.includes(p.id)).map(pack=>({pack}));return l.some(p=>make.
lead(p)&&l.some(q=>q!==p&&(!make.with||make.with(q))))}partners(id,lead,asked){let make=PRANKS[id];return(make.sleepers&&!asked?this.asleep(lead):this.others(lead,asked)).filter(p=>!make.
with||make.with(p))}asleep(lead){return this.world.pets.filter(p=>p!==lead&&p.asleep&&!p.roof&&!p.held&&p.key===lead.key)}play(id,lead,asked=!1){if(PRANKS[id])return this.prank(id,
lead,asked);!GROUP[id]||this.world.still||!lead||lead.go(async()=>{await lead.down(),lead.cast=lead;let s=lead.scene=new Scene(lead),l=s.invite(asked);l.length&&(await s.gather(l),
await s._(GROUP[id](s,l)))},"group")}prank(id,lead,asked=!1){lead||=one(this.world.pets.filter(p=>this.ready(id,p,asked))),!(!lead||this.world.still||!this.ready(id,lead,asked))&&lead.
go(async()=>{await lead.down(),lead.cast=lead,await this.act(id,lead.scene=new Scene(lead),asked)},"group")}async act(id,s,asked){let make=PRANKS[id],l=this.partners(id,s.pet,asked);
l.length&&await s._(make.play(s,make.several?s.invite(asked):one(l)))}guests(lead,asked,only2){return this.others(lead,asked).filter(p=>!only2||p===only2).map(p=>new Guest(p,lead))}async gather(stage,guests,free=0){
let lead=stage.pet,s=lead.ground,all=[lead,...guests.map(g=>g.pet)].sort((a2,b)=>a2.x-b.x),wide=all.reduce((n,p)=>n+p.half*2.7,free),k=Math.min(1,(s.x1-s.x0)/wide),x=clamp(lead.x-wide*
k/2,s.x0,Math.max(s.x0,s.x1-wide*k)),spots=new Map;for(let p of all)spots.set(p,x+p.half*1.35*k),x+=(p.half*2.7+(p===lead?free:0))*k;let mid=(s.x0+s.x1)/2,go=async p=>{let to=spots.
get(p);p.key!==s.key?await p.jump(s,to):await p.walk(to,"run"),p.dir=p===lead?to>mid?-1:1:to>spots.get(lead)?-1:1,p.loop(p.idle())};await stage.all([go(lead),...guests.map(g=>g.do(
go))])}danger({from,surface,x,half,luck=.35}){let h={from,surface,at:x,half,luck,x:x(),v:0,dir:0,on:!0,t:now(),seen:new Set};return this.dangers.add(h),()=>{h.on=!1,this.dangers.delete(
h)}}step(t){let w=this.world;this.ice.step(t);for(let h of this.dangers){let x=h.at(),dt=(t-h.t)/1e3;if(!(!Number.isFinite(x)||dt<=0)&&(h.v=h.v*.7+.3*(x-h.x)/dt,h.x=x,h.t=t,!(Math.
abs(h.v)<30))){h.dir=Math.sign(h.v);for(let l of w.littles)!l.lift&&!l.leaving&&!h.seen.has(l)&&Math.abs(l.x-x)<h.half*1.6&&!l.scene&&(h.seen.add(l),l.hop(h.half*2.2));for(let q of w.
things.set)q.surface===h.surface&&!h.seen.has(q)&&Math.abs(q.x-x)<h.half&&(h.seen.add(q),w.things.kick(q,h.dir*rnd2(120,420),rnd2(380,620)));for(let p of w.pets){let far=(p.x-x)*h.
dir-h.half-p.half;p===h.from||h.seen.has(p)||p.key!==h.surface||p.roof||p.held||p.air||p.silent||far<-h.half||["held","drop","thrown","secret","group"].includes(p.busy)||(h.seen.add(
p),p.go(async()=>{await this.dodge(p,h),await p.back()},"danger"))}}}}async dodge(p,h){let u=this.world.unit,P=p.pack,far=()=>(p.x-h.x)*h.dir-h.half-p.half*.8,close=()=>!h.on||far()<
Math.max(6*u,Math.abs(h.v)*.12);p.hush(),p.dir=-h.dir,p.loop(p.pick("scared"));let nerve=rnd2(50,130)*u;if(await p.every(()=>!h.on||far()<nerve),h.on){let m=P.moves.flee||P.moves.run||
P.moves.walk,end=p.range()[h.dir>0?1:0];Math.abs(end-p.x)>12&&(p.dir=h.dir,p.loop(m.id,{rate:m.rate}),await p.each(n=>{let left=end-p.x;return p.x+=Math.sign(left)*Math.min(Math.abs(
left),m.speed*p.cell*Math.min(n,4)),close()||Math.abs(end-p.x)<1}),close()||(p.dir=-h.dir,p.loop(p.pick("scared")))),await p.every(close)}if(h.on){if(Math.random()<h.luck){await this.
bowl(p,h.dir);return}await this.over(p,h),p.dir=h.dir,await p.act("meet")}}async over(p,h){let u=this.world.unit,y=p.y,ms=clamp((h.half+p.half)*2/Math.max(120,Math.abs(h.v))*1e3+200,
520,1300),high=h.half*2+16*u,key=p.key;p.air=!0,p.on="",p.loop(p.flies?p.pack.moves.fly.id:p.pick("air")),await p.over(ms,t=>{p.y=y-high*Math.min(1,hill(t)*1.25)}),p.land(this.world.
surface(key)||p.fallback(),p.x),await p.act("land",{rate:1.5})}async bowl(p,dir){let u=this.world.unit,x0=p.x,flat=p.pack.states.flat&&Math.random()<.5;p.dir=-dir,flat||p.over(520,
t=>{p.x=clamp(x0+dir*34*u*ease(t),...p.range())}),await p.act(flat?"flat":p.pack.states.faint?"faint":"failed"),this.world.count(p,"bowled"),!(flat||!p.pack.states.faint)&&(await p.
wait(rnd2(700,1800)),await p.act("revive"))}fiddle(p,t){if(!t.live||t.by)return;let w=this.world,owner=t.pet,free=q=>!q.dead&&!BUSY.includes(q.busy)&&!q.asleep&&!q.held&&!q.air&&!q.
roof&&q.status==="idle"&&q.key===t.surface;p.go(async()=>{let s=w.surface(t.surface);await p.down(),s&&p.key!==s.key&&await p.jump(s);let side=p.x<t.x?-1:1;if(await p.walk(t.x+side*
(p.half+4*w.unit)),!(!t.live||t.by))if(p.dir=t.x>p.x?1:-1,Math.random()<(p.pack.steals??.3))await this.steal(p,t,owner,free);else{let to=free(owner)&&owner!==p&&Math.sign(owner.x-t.
x)||p.dir;if(to!==p.dir&&(await p.walk(t.x-to*(p.half+4*w.unit)),p.dir=to),!t.live)return;let kick=p.act("kick",{rate:1.4});await p.wait(220);let far=owner!==p&&owner.key===t.surface?
Math.abs(owner.x-t.x):rnd2(80,200);w.things.kick(t,to*clamp(far*1.5,120,620),rnd2(380,520)),await kick,owner!==p&&free(owner)&&t.live&&owner.use(t)}})}async steal(p,t,owner,free){let w=this.
world,[a2,b]=p.range(),to=p.x-a2>b-p.x?a2:b,chased=owner!==p&&free(owner);t.by=p,w.things.set.delete(t),w.things.set.add(t),p.hush();let caught=!1;chased&&owner.go(async()=>{owner.
dir=Math.sign(p.x-owner.x)||1,await owner.act("scared",{rate:1.5});let m2=owner.pack.moves.run||owner.pack.moves.walk;owner.loop(m2.id,{rate:(m2.rate||1)*1.25}),await owner.each(n=>{
let d=p.x-owner.x,gap=(owner.half+p.half)*.9;return owner.dir=Math.sign(d)||1,Math.abs(d)<=gap||t.by!==p?!0:(owner.x=clamp(owner.x+owner.dir*Math.min(Math.abs(d)-gap,m2.speed*owner.
cell*1.25*Math.min(n,4)),...owner.range()),!1)}),caught=!0,await owner.wait(500),t.live&&owner.use(t)});let m=p.pack.moves.sneak||p.pack.moves.walk;await p.stride(to,chased&&p.pack.
moves.run||m);for(let i=0;chased&&i<40&&!caught;i++)await p.wait(100);this.put(t),await p.act(caught?"scared":"tickle")}put(t){let p=t.by;p&&(t.by=null,t.surface=p.shelf().key,t.x=
p.x+p.dir*p.reach*.75,t.alt=Math.max(1,p.pack.body.h*p.cell*.38-t.h*this.world.unit/2),t.v=0)}};var Scene=class{constructor(pet){this.pet=pet,this.world=pet.world,this.run=pet.run,this.open=!0,this.parts=new Set,this.extras=new Set,this.guests=[],this.risks=[],this.steps=new Set,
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
off}actor(id,ms,path,{onclick,...o}={},scale=1){if(this.still)return this.wait(200);let pack=this.pet.pack,c=el("canvas","pxm-extra",this.world.layer),k=cellOf(this.u*scale),W=pack.
W*k,H=pack.H*k,t0=now(),last="";c.style.width=W+"px",this.parts.add(c);let hit=!1,at=null;return onclick&&(c.classList.add("pxm-press"),c.onclick=()=>{hit=onclick(at)}),this._(new Promise(
ok=>{this.steps.add(t=>{let q=Math.min(1,(t-t0)/ms),p=at=path(q),f=Math.floor((t-t0)/1e3*pack.fps(id)),key=f+JSON.stringify(p.o||0),z=p.size||1,s=c.style;if(key!==last&&(last=key,paint(
c,pack.W,pack.H,pack.draw(id,f,{shadow:!1,cycles:1e6,...o,...p.o}))),s.transformOrigin="50% 50%",s.transform=`translate(${crisp(p.x-W/2)}px,${crisp(p.y-H/2)}px) rotate(${p.turn||0}\
rad) scale(${p.flip?-z:z},${z})`,s.opacity=p.fade??1,p.cut){let a2=Math.max(0,p.cut[0]-p.x+W/2),b=Math.max(0,p.x+W/2-p.cut[1]);p.flip&&([a2,b]=[b,a2]),s.clipPath=`inset(0 ${b}px 0 ${a2}\
px)`}return q<1&&!hit?!0:(this.drop(c,0),ok(),!1)})}))}prop(pic,x,y,cls=""){let c=el("canvas","pxm-extra "+cls,this.world.layer),k=this.u;paint(c,pic.w,pic.h,pic.px),c.style.width=
pic.w*k+"px",this.parts.add(c);let at=(a2,b,low=0)=>{c.style.transform=`translate(${crisp(a2-pic.w*k/2)}px,${crisp(b-pic.h*k+low)}px)`,c.style.clipPath=low?`inset(0 0 ${low}px)`:""};
return at(x,y),{el:c,at,h:pic.h*k,away:(ms=200)=>this.drop(c,ms)}}box(x,y,w,h,css){let e2=el("div","pxm-extra",this.world.layer);e2.style.cssText=`width:${w}px;height:${h}px;${css}`,
this.parts.add(e2);let at=(a2,b)=>{e2.style.transform=`translate(${crisp(a2)}px,${crisp(b)}px)`};return at(x,y),{el:e2,at,away:(ms=200)=>this.drop(e2,ms)}}line(color,thick,ends){let e2=el(
"div","pxm-extra",this.world.layer);e2.style.cssText=`height:${thick}px;background:${color};transform-origin:0 50%`,this.parts.add(e2);let step=()=>{let p=ends();if(!p)return this.
drop(e2,0),!1;let[a2,b,c,d]=p;return e2.style.width=Math.hypot(c-a2,d-b)+"px",e2.style.transform=`translate(${a2}px,${b-thick/2}px) rotate(${Math.atan2(d-b,c-a2)}rad)`,!0};step()&&
this.steps.add(step)}bit(x,y,{color="#fff",size=6,to=[[0,40,0]],ms=700,delay=0,text:text2,easing="linear"}={}){if(this.still)return;let e2=el("div",text2?"pxm-extra pxm-shout":"pxm\
-extra",this.world.layer);text2?(e2.textContent=text2,e2.style.color=color,e2.style.fontSize=size+"px"):(e2.style.width=e2.style.height=size+"px",e2.style.background=color);let at=(dx,dy)=>`\
translate(${crisp(x+dx-(text2?0:size/2))}px,${crisp(y+dy-(text2?0:size/2))}px)${text2?" translateX(-50%)":""}`;this.parts.add(e2),delay&&(e2.style.opacity=0),e2.animate([{transform:at(
0,0),opacity:1},...to.map(([dx,dy,o=1])=>({transform:at(dx,dy),opacity:o}))],{duration:ms,delay,easing,fill:"both"}).onfinish=()=>this.drop(e2,0)}burst(x,y,colors,n=20,far=90,size=6){
for(let i=0;i<n;i++){let a2=Math.random()*7,v=far*(.4+Math.random()*.6);this.bit(x,y,{color:one(colors),size,to:[[Math.cos(a2)*v,Math.sin(a2)*v-far*.4],[Math.cos(a2)*v*1.2,Math.sin(
a2)*v+far*.7,0]],ms:700+Math.random()*500})}}shade(k=.4){this.dark||(this.dark=el("div","pxm-extra pxm-shade",this.world.layer),this.parts.add(this.dark),this.dark.offsetWidth),this.
dark.style.opacity=k}shake(px=5){this.still||this.world.layer.animate([0,px,-px/2,px/3,0].map(y=>({transform:`translateY(${y}px)`})),{duration:240})}tick(fn){this.steps.add(fn)}drop(e2,ms=200){
if(this.parts.delete(e2),!ms||this.still){e2.remove();return}e2.style.transition=`opacity ${ms}ms`,e2.style.opacity=0,setTimeout(()=>e2.remove(),ms)}step(t){for(let f of[...this.steps])
f(t)||this.steps.delete(f)}close(){if(this.open){this.open=!1;for(let t of this.timers)clearInterval(t);this.steps.clear();for(let e2 of[...this.parts])this.drop(e2,e2===this.dark?
600:180);for(let g of this.guests)g.free();for(let off of this.risks)off();for(let l of this.extras)l.alive&&l.leave()}}};var GRAVITY=2600,THROW=1500,ROAM={none:0,little:.16,some:.45,lots:1},OFTEN={never:0,rarely:.05,sometimes:.13,often:.3},PAUSE={none:11e3,little:11e3,some:7e3,lots:3500},Pet=class{constructor(world,pack){
Object.assign(this,{world,pack,id:pack.id,x:0,y:0,dir:1,sink:0,side:0,size:1,on:"",run:0,busy:"",status:"idle",asleep:!1,air:!1,gone:!1,held:!1,fresh:!0,taps:0,meals:0,moves:[],bubble:null,
scene:null,asking:null}),this.root=el("div","pxm-pet",world.layer),this.canvas=el("canvas","pxm-art",this.root),this.canvas.ariaHidden="true",this.hit=el("button","pxm-hit",this.root),
this.more=el("button","pxm-more",this.root),this.more.tabIndex=-1,el("i","",this.more).textContent="⋯",this.player=new Animator(pack,this.canvas,()=>world.still),this.nextAt=now()+
4e3,this.dressUp(),this.pointer(),this.arrive()}get own(){return this.world.save.pets[this.id]}get name(){return this.own.name||this.pack.name}get peckish(){return hungry(this.own,
this.world.settings)}get level(){return levelOf(this.own.xp)}get cell(){return this.world.unit*this.size}get high(){return(this.roof?this.pack.body.h:this.tall)*this.cell}get reach(){
return(this.pack.body.reach??this.pack.body.w*.625)*this.cell}get lays(){return this.pack.body.lays?this.pack.body.lays*this.cell:this.reach}get half(){return this.pack.body.w/2*this.
cell}get ground(){return this.world.surface(this.on)||this.fallback()}get key(){return this.ground.key}get roof(){return!this.air&&!!this.ground.hang}fallback(){let l=this.world.reach(
this).filter(s=>!s.hang),free=l.filter(s=>this.world.roomy(this,s));for(let q of[free,l]){let s=q.find(x=>x.place===this.own.place)||q.find(x=>!x.high);if(s)return s}return this.world.
surface("floor")}shelf(){let s=this.ground;return s.hang||s.high?this.world.reach(this).find(q=>!q.hang&&!q.high)||this.world.surface("floor"):s}range(s=this.ground){let a2=s.x0+this.
half,b=s.x1-this.half;return a2<b?[a2,b]:[(s.x0+s.x1)/2,(s.x0+s.x1)/2]}homeX(s=this.ground){let[a2,b]=this.range(s),mine=this.world.pets.indexOf(this),along2=this.world.pets.slice(
0,Math.max(0,mine)).reduce((sum,p)=>sum+p.half+this.half+14*this.world.unit,0),side=this.world.settings.side,at=this.own.at;return at!==null&&s.place===this.own.place?a2+(b-a2)*at:
side==="middle"?clamp((a2+b)/2+along2,a2,b):(side==="auto"?this.world.homeSide(s.place):side)==="left"?Math.min(b,a2+18+along2):Math.max(a2,b-18-along2)}free(x,s=this.ground){let w=this.
world;return w.covers(this,x,s)||w.crowded(this,x,s)?w.clear(this,s,x)??x:x}arrive(){let s=this.fallback();this.on=s.key,this.heading="",this.x=this.free(this.homeX(s),s),this.y=s.
y,this.go(async()=>{this.world.still||(this.y=s.y-120,this.air=!0,await this.fall(0,0,s.key)),await this.act("hello")},"hello")}stay(){let s=this.ground,[a2,b]=this.range(s);this.own.
place=s.place,this.perched=now()+(s.high||s.hang?6e5:0),this.own.at=b>a2?clamp((this.x-a2)/(b-a2),0,1):0,this.world.store()}async go(fn,busy="act"){this.heading="";let r2=++this.run,
dozing=this.asleep;if(this.moves=[],this.way=null,this.scene?.close(),this.scene=null,this.busy=busy,this.clumsy=void 0,this.cast=null,this.item=null,this.played&&this.costume(),this.
asleep=!1,this.leaving=!1,this.root.classList.remove("pxm-asleep"),busy!=="held"){if(await this.recover(),r2!==this.run)return;dozing&&!["tap","sleep","thrown"].includes(busy)&&await this.
act("waking",{rate:1.5})}try{await fn()}catch(e2){console.error("pixel mascots:",e2)}r2!==this.run||this.world.gone||(this.scene?.close(),this.scene=null,await this.recover(),this.
busy="",this.nextAt=now()+PAUSE[this.world.settings.wander]*(.6+Math.random()*.9),this.status!=="idle"&&busy!=="work"?this.go(()=>this.work(),"work"):this.rest())}async recover(){this.
size=1,this.air&&await this.fall(),this.gone&&(this.gone=!1,this.sink=1),this.side?await this.enter(this.side):this.sink&&(this.loop(this.idle()),await this.rise())}_(p){let r2=this.
run;return Promise.resolve(p).then(v=>r2===this.run&&!this.world.gone?v:NEVER)}wait(ms){return this._(new Promise(ok=>setTimeout(ok,ms)))}over(ms,fn){return this._(new Promise(ok=>{
this.moves.push({t0:now(),ms:this.world.still?1:ms,fn,ok})}))}every(tick){return this._(new Promise(ok=>{this.moves.push({tick,ok})}))}each(frames){return this._(new Promise(ok=>{this.
moves.push({frames,ok})}))}has(state){return!!(this.roof?this.pack.hang?.states[state]:this.pack.states[state])}pick(state){return one(this.roof&&this.pack.hang?.states[state]||this.
pack.states[state]||this.pack.states.idle)}idle(){return this.pick(this.world.calm()?"quiet":"idle")}rest(){this.world.gone||this.loop(this.idle())}loop(id,o={}){this.player.play(id,
{dir:this.dir,...o,cycles:0})}async play(id,o={}){await this.away(),this.seen(id),await this._(this.player.play(id,{dir:this.dir,...o}))}away(){return this.player.finish()?this._(new Promise(
ok=>{this.player.done=ok})):this._()}act(state,o){return this.play(this.pick(state),o)}seen(id){this.world.watched[this.id].has(id)&&this.world.count(this,"anim:"+id)}async walk(x,kind){
let s=this.ground,[a2,b]=this.range(s);x=clamp(x,a2,b);let far=Math.abs(x-this.x);if(far<5)return;if(this.world.still){this.x=x;return}let P=this.pack,m=this.roof?P.hang.walk:P.moves[kind]||
far>260&&!kind&&P.moves.run||P.moves.walk;await this.away(),await this.stride(x,m)}slide(key,to){if(this.way?.key===key&&(this.way.x=to(this.way.x,this.half)),this.held||this.air||
this.on!==key)return;let x=this.x;this.x=to(x,this.half),this.scene?.busy?(this.moved=(this.moved||0)+Math.abs(this.x-x),this.moved>24&&this.go(()=>this.back())):this.moved=0}async stride(x,m){
if(Math.abs(x-this.x)<1)return;this.dir=x>this.x?1:-1;let way=this.way={key:this.on,x},ice=this.world.together.ice;for(let slips=!0;slips;)this.loop(m.id,{rate:m.rate,item:this.item}),
slips=!1,await this.each(n=>{let left=way.x-this.x,d=Math.min(Math.abs(left),m.speed*this.cell*Math.min(n,4));return this.x+=Math.sign(left)*d,m.ice?ice.lay(this):slips=ice.under(this),
slips||Math.abs(way.x-this.x)<1}),slips&&await ice.slip(this)}get aside(){return!this.world.still&&!this.roof&&!this.air&&!!this.world.surface(this.on)&&this.world.mode()==="off"}get nearer(){
let s=this.ground;return this.x-s.x0<s.x1-this.x?-1:1}past(side){let s=this.ground;return side>0?s.x1+this.half+10*this.cell:s.x0-this.half-10*this.cell}ledge(side){let s=this.ground;
return s.key!=="floor"&&(side>0?s.x1<this.world.layer.clientWidth-12:s.x0>12)}loopLeap(){this.loop(this.item?this.pack.moves.carry.id:this.pack.states.leap?this.pick("leap"):this.pick(
"air"),{item:this.item})}async exit(){let side=this.nearer,m=this.pack.moves;if(await this.away(),this.ledge(side)){await this.leapOut(side);return}this.side=side,await this.stride(
this.past(side),this.item&&m.carry||Math.abs(this.past(side)-this.x)>260&&m.run||m.walk),this.gone=!0,this.sink=1,this.side=0,this.x=clamp(this.x,...this.range())}async leapOut(side){
let s=this.ground,w=this.world.layer,P=this.pack,edge=side>0?s.x1:s.x0;if(this.leaving=!0,await this.stride(edge-side*this.half*.5,P.moves.run&&Math.abs(edge-this.x)>200?P.moves.run:
P.moves.walk),this.dir=side,this.flies&&!this.item)this.leaving=!1,this.air=!0,this.on="",await this.flap(side>0?w.clientWidth+this.half*2:-this.half*2,Math.max(this.high*1.2,s.y-180));else{
let vy=-560;this.loopLeap(),!this.item&&this.pack.states.leap&&await this.wait(420),this.leaving=!1,this.air=!0,this.on="";let end=w.clientHeight+this.high*1.3;await this.every(dt=>(vy+=
GRAVITY*dt,this.y+=vy*dt,this.x+=side*210*dt,this.y>end))}this.gone=!0,this.sink=1,this.land(s,this.x)}async leapIn(side){let s=this.ground,w=this.world.layer,[a2,b]=this.range(s),
x1=side>0?b-6:a2+6,x0=clamp(x1+side*(this.half+70),this.half,Math.max(this.half,w.clientWidth-this.half)),y0=w.clientHeight+this.high*1.2,item=this.item;if(this.sink=0,this.gone=!1,
this.player.forget(),this.air=!0,this.on="",this.dir=-side,this.flies&&!item)this.x=side>0?w.clientWidth+this.half*2:-this.half*2,this.y=Math.max(this.high*1.2,s.y-180),await this.
flap(x1,s.y);else{this.x=x0,this.y=y0,this.loop(item?this.pack.moves.carry.id:this.pick("air"),{item});let up=34*this.world.unit;await this.over(clamp(300+Math.sqrt(y0-s.y)*24,460,
1e3),t=>{let k=1-t;this.x=lerp(x0,x1,t),this.y=s.y-up*hill(Math.min(1,k*1.6))+(y0-s.y)*Math.max(0,k*1.25-.25)**2})}this.land(s,x1),item||await this.act("land",{rate:1.5})}get flies(){
return!!this.pack.moves.fly&&!this.world.still}async flap(to,y){let way=typeof to=="object"?to:{x:to},x=way.x,m=this.pack.moves.fly,x0=this.x,y0=this.y,far=Math.hypot(x-x0,y-y0);Math.
abs(x-x0)>4&&(this.dir=x>x0?1:-1),this.pack.states.takeoff&&this.sink===0&&!this.world.still&&await this.act("takeoff"),this.loop(m.id);let high=Math.min(60*this.world.unit,far*.25);
await this.over(1e3*clamp(far/(m.speed*this.cell*this.pack.fps(m.id)*1.6),.5,5),t=>{let k=ease(t);this.x=lerp(x0,way.x,k),this.y=Math.max(this.high*1.05,lerp(y0,y,k)-high*hill(k)+3*
this.cell*Math.sin(t*far*.03)*hill(t))})}async enter(side=0){let[a2,b]=this.range(),to=clamp(this.x,a2,b),m=this.pack.moves;if(!side&&this.ledge(this.nearer)){side=this.nearer,await this.
leapIn(side);let near=110+this.half;await this.stride(side>0?Math.max(to,b-near):Math.min(to,a2+near),this.item?m.carry:m.walk),this.item||this.loop(this.idle());return}side||(side=
this.nearer,this.x=this.past(side)),this.side=side,this.sink=0,this.gone=!1;let far=150;await this.stride(side>0?Math.max(to,b-far):Math.min(to,a2+far),this.item?m.carry:m.walk),this.
side=0,this.item||this.loop(this.idle())}duck(){if(this.aside&&!this.sink)return this.exit();let a2=this.sink;return this.air=!1,this.over(340*(1-a2),t=>{this.sink=lerp(a2,1,t)}).then(
v=>(this.gone=!0,v))}rise(){if(this.aside&&this.sink===1)return this.enter();let a2=this.sink;return this.gone=!1,this.over(340*a2,t=>{this.sink=lerp(a2,0,t)})}async fall(vx=0,vy=0,onto=null){
let w=this.world;if(this.air=!0,this.side=0,this.on="",w.still){this.land(this.fallback(),this.x);return}this.loop(this.pick("air"));let bounced=!1,s=null;await this.every(dt=>{let before=this.
y,wide=w.layer.clientWidth,low=w.layer.clientHeight;return vy+=GRAVITY*dt,this.y+=vy*dt,this.x+=vx*dt,(this.x<this.half||this.x>wide-this.half)&&(Math.abs(vx)>900&&this.meet("wall"),
this.x=clamp(this.x,this.half,wide-this.half),vx*=-.45),this.y<-this.pack.body.h*this.cell*1.5&&vy<-200&&this.meet("space"),s=w.standing(this).filter(q=>!q.hang&&(!onto||q.key===onto)&&
this.x>=q.x0-4&&this.x<=q.x1+4&&before<=q.y+3&&this.y>=q.y).sort((a2,b)=>a2.y-b.y)[0]||null,!s&&this.y<low?!1:(this.y=s?s.y:low,vy<900||bounced?!0:(bounced=!0,vy*=-.22,vx*=.4,this.
pack.heavy&&w.quake(this,this.pack.heavy,!1,s?.key||"floor"),!1))}),s?this.land(s,this.x):this.land(w.surface("floor"),this.x),await this.act("land",{rate:1.4}),!s&&!w.standing(this).
includes(this.ground)&&await this.jump(this.fallback())}async drop(){if(this.world.still){let to=this.fallback();this.land(to,this.free(this.homeX(to),to));return}await this.fall(),
this.world.standing(this).some(q=>q.key===this.key)||await this.jump(this.fallback())}land(s,x=this.x){let[a2,b]=this.range(s);this.on=s.key,this.heading="",this.air=!1,this.side=0,
this.x=clamp(x,a2,b),this.y=s.y}async jump(s,x,{anim,high}={}){if(!s)return;let[a2,b]=this.range(s),x0=this.x,y0=this.roof?this.y+this.pack.body.h*this.cell:this.y,hang=!!s.hang;if(x=
clamp(x??this.x,a2,b),this.world.still){this.land(s,x);return}let way=this.way={key:s.key,x};if(this.heading=s.key,await this.away(),Math.abs(x-x0)>4&&(this.dir=x>x0?1:-1),this.flies&&
!anim&&!hang&&(Math.abs(x-x0)>220||y0-s.y>90)){this.air=!0,this.on="",await this.flap(way,s.y),this.land(this.world.surface(s.key)||s,way.x),await this.act(this.pack.states.touchdown?
"touchdown":"land",{rate:1.5});return}this.air=!0,this.on="",this.loop(anim||(hang?this.pack.hang.up:this.pick("air")));let y1=hang?s.y+this.pack.body.h*this.cell:s.y,up=hang?10:high??
Math.max(46,(y0-y1)*.25+46);await this.over(1e3*clamp(Math.hypot(x-x0,y1-y0)/700,.42,1),t=>{this.x=lerp(x0,way.x,t),this.y=lerp(y0,y1,t)-up*hill(t)}),this.land(this.world.surface(s.
key)||s,way.x),hang?await this.act("tap"):anim||(this.pack.heavy&&this.world.quake(this,this.pack.heavy*.5),await this.act("land",{rate:1.5}))}async down(){this.roof&&await this.fall()}react(status){
let was=this.status;if(status!==was&&(this.status=status,!(this.held||(this.busy==="moment"||this.busy==="secret")&&status!=="waiting"))){if(status==="idle"){this.busy==="work"&&this.
go(async()=>{was==="subagents"&&await this.act("thanks")});return}(this.busy!=="work"||status==="waiting"||was==="waiting")&&this.go(()=>this.work(),"work")}}async work(){for(let last="";this.
status!=="idle";){let now_=this.status;this.has(now_)||await this.down(),now_==="subagents"&&last!==now_&&await this.act("calling"),last=now_;let id=this.pick(now_),P=this.pack,once=P.
total(id)/P.fps(id),each=(P.total(id)-P.intro(id)-P.outro(id))/P.fps(id);await this.play(id,{cycles:P.anims[id].once?1:Math.max(1,Math.round((5-once)/each)+1)})}}async back(){this.
status!=="idle"&&(this.busy="work",await this.work())}moment(kind,news){this.held||this.air||!this.pack.states[kind]||this.go(async()=>{this.has(kind)||await this.down(),await this.
act(kind),news&&(this.say(news),await this.wait(600)),await this.back()},"moment")}think(t){let w=this.world,s=w.settings;if(this.held||this.air)return;if(this.on&&!w.standing(this).
some(q=>q.key===this.on)&&!["secret","moment"].includes(this.busy)){let to=this.fallback();if(to.key!==this.on){this.go(async()=>{w.surface(this.on)?await this.jump(to):await this.
drop()});return}}if(!this.asleep&&t-(this.ate??=t)>=6e4&&(this.ate=t,this.own.empty<HUNGRY&&(this.own.empty++,w.store())),this.makeWay(t)||this.busy||this.status!=="idle"||t<this.nextAt)
return;if(s.sleep&&t-w.touched>s.sleep*6e4){if(!w.calm()&&!w.still&&w.together.rouse(this))return;this.sleep();return}if(this.nextAt=t+2e3,w.calm()||w.still)return;let roam=ROAM[s.
wander],old=one([...w.things.set].filter(q=>!q.by&&q.surface===this.key&&t-q.born>15e3)),due=this.due(t);if(due){due.tried=t,this.use(due);return}let p=Math.random(),may=(chance,ok=!0)=>ok?
(p-=chance,p<0):!1;may(.2,this.peckish&&this.has("hungry"))?this.go(()=>this.act("hungry")):may(OFTEN[s.surprises])?this.secret():may(.2,w.things.size<s.things)?this.fetch():may(.12,
w.pets.length>1&&roam>0)?w.together.any(this):may(.14,!!old)?this.use(old):may(.3,roam>0)?this.stroll(roam):this.idly()}due(t){let w=this.world,wait=Math.min(75e3,(w.settings.tidy||
5)*3e4);return[...w.things.set].find(q=>{let age=t-q.born,here=q.surface===this.key;return q.by||age<wait||t-(q.tried||0)<15e3||!w.surface(q.surface)?!1:q.pet===this?here||w.reach(
this).some(s=>s.key===q.surface):here&&age>wait*1.5})}makeWay(t){if(this.busy&&!["work","sleep","hello"].includes(this.busy)||this.gone)return this.inWay=0,!1;if(t-(this.lookedAt||
0)<600)return!1;this.lookedAt=t;let w=this.world,s=this.ground;if(!w.covers(this,this.x,s)&&!(this!==w.pets[0]&&w.crowded(this,this.x,s)))return this.inWay=0,!1;if(this.inWay||=t,t-
this.inWay<600)return!1;let x=w.clear(this,s),full=this!==w.pets[0]&&!w.roomy(this,s);if(this.inWay=x===void 0?t+8e3:0,(x===void 0||full)&&!s.hang){let to=w.reach(this).find(q=>q.key!==
s.key&&!q.hang&&w.roomy(this,q)&&w.clear(this,q,this.x)!==void 0);if(to)return this.go(async()=>{await this.jump(to,w.clear(this,to,this.x)),await this.back()}),!0}return x===void 0||
Math.abs(x-this.x)<5?!1:(this.go(async()=>{await this.walk(x),await this.back()}),!0)}idly(){let l=Object.values(this.pack.moments||{});!l.length||this.roof||Math.random()<.85?this.
go(()=>this.act("moment")):this.go(async()=>{let stage=this.scene=new Scene(this);await stage._(one(l)(stage))})}sleep(){this.go(async()=>{this.asleep=!0,this.root.classList.add("p\
xm-asleep"),this.loop(this.pick("asleep")),await NEVER},"sleep")}stroll(k){this.go(async()=>{let w=this.world,others=now()<this.perched?[]:w.reach(this).filter(s2=>s2.key!==this.on&&
(s2.hang||w.roomy(this,s2))),up=others.filter(s2=>s2.high||s2.hang),far=this.flies||this.pack.hang?.3:.15;if(others.length&&Math.random()<(k===1?.4:k>.4?far:0)){let s2=one(up.length&&
Math.random()<.6?up:others);await this.jump(s2,clamp(this.x,s2.x0,s2.x1)),(s2.high||s2.hang)&&(this.perched=now()+9e4+Math.random()*18e4)}let s=this.ground,[a2,b]=this.range(s),home=this.
homeX(s),x=home;for(let i=0;i<8&&(Math.abs(x-this.x)<60||w.covers(this,x,s));i++)x=clamp(home+(Math.random()-.5)*2*(b-a2)*k,a2,b);let odd=Object.keys(this.pack.moves).filter(m=>{let q=this.
pack.moves[m];return!["walk","run","carry"].includes(m)&&!q.hidden&&allowed(q,this.level)&&(!q.wear||has(this.wears,q.wear))});await this.walk(this.free(x),this.roof||!odd.length||
Math.random()<.7?void 0:one(odd))})}secrets(){let w=this.world;return this.pack.secrets.filter(s=>!s.on&&allowed(s,this.level)&&(!s.wear||has(this.wears,s.wear))&&(!s.needs||s.needs!==
"ceiling"||w.above(this.x)))}secret(id){let l=this.secrets(),fresh=l.filter(s2=>!this.own.secrets.includes(s2.id)),s=id?this.pack.secrets.find(x=>x.id===id):fresh.length&&Math.random()<
.7?one(fresh):one(l);s&&this.go(async()=>{this.roof&&!s.anywhere&&await this.down();let stage=this.scene=new Scene(this),found=()=>{stage.open&&this.world.found(this,s)},soon=s.byHand?
0:setTimeout(found,5e3);stage.found=found,typeof s.play=="function"?await stage._(s.play(stage)):await this.play(s.play||s.id),clearTimeout(soon),s.byHand||found()},"secret")}special(id){
let a2=this.pack.acts?.find(x=>x.id===id);a2&&this.go(async()=>{await this.down();let stage=this.scene=new Scene(this);typeof a2.play=="function"?await stage._(a2.play(stage)):await this.
play(a2.play)})}meet(what){let s=this.pack.secrets.find(x=>x.on===what);s&&allowed(s,this.level)&&(this.met=s,this.world.found(this,s))}trick(){let l=this.own.secrets.filter(id=>!this.
pack.secrets.find(s=>s.id===id).on);l.length&&Math.random()<.5?this.secret(one(l)):this.idly()}fetch(id){this.go(async()=>{await this.down();let w=this.world,t=this.pack.things.find(
x=>x.id===id)||one(this.pack.things),[a2,b]=this.range(),from=this.x,left=from-a2<b-from,room=(b-a2)*Math.max(.12,ROAM[w.settings.wander]*.5),side=this.pack.turn==="dir"||left?1:-1,
fits2=x=>w.things.room(x+side*this.lays,this.ground)-side*this.lays;await this.walk(left?a2:b,"run"),await this.duck(),await this.wait(700),this.dir=left?1:-1,this.item=t.id,this.loop(
this.pack.moves.carry.id,{item:t.id}),await this.rise(),await this.walk(clamp(fits2(this.free(clamp(from+(left?1:-1)*Math.random()*room,a2+20,b-20))),a2,b),"carry"),this.dir=side,this.
item=null,await this._(this.player.play(this.pick("give"),{item:t.id,dir:this.dir})),w.things.drop(this,t)})}use(t){if(!t.live)return;let own=this.pack.things.find(x=>x.id===t.thing.
id);if(!own){this.world.together.fiddle(this,t);return}this.go(async()=>{let w=this.world,k=own,s=w.surface(t.surface);await this.down(),s&&this.key!==s.key&&await this.jump(s);let[
a2,b]=this.range(),far=this.pack.body.reach?this.reach:this.half+6,fits2=k2=>t.x+k2*far>=a2-4&&t.x+k2*far<=b+4,back=this.pack.turn==="dir"||this.x<t.x?-1:1;if(!fits2(back)&&fits2(-back)&&
(back=-back),await this.walk(t.x+back*far),!t.live||t.by)return;if(this.dir=t.x>this.x?1:-1,w.count(this,"item:"+k.id),w.earn(this,"thing"),w.things.lift(t),k.gives==="friend"){w.crew.
friend(this,t.x),await this.act("tap");return}let grab=this.pack.states.take;if(grab&&!k.quick&&await this._(this.player.play(one(grab),{item:k.id,dir:this.dir})),typeof k.use=="fu\
nction"){let stage=this.scene=new Scene(this);await stage._(k.use(stage,t.x))}else await this._(this.player.play(k.use,{skip:!0,item:k.id,dir:this.dir}));k.gives==="snack"?this.say(
w.snack(this)):k.says&&this.say(one(this.pack.sayings),null,6e3)})}feed(id){let f=this.pack.foods.find(x=>x.id===id),own=this.own;if(!f||!own.snacks[id]||this.held)return!1;let wanted=this.
peckish;return own.snacks[id]--,own.empty=0,this.meals++,this.world.store(),this.go(async()=>{await this.down();let w=this.world,[a2,b]=this.range(),side=this.pack.turn==="dir"&&this.
x+this.half*2.2<b?1:this.x+this.half*2.2>b?-1:1,t=w.things.drop(this,f,{x:clamp(this.x+side*this.half*1.6,a2,b),falls:!0,meal:!0});await this.wait(w.still?0:650),await this.walk(t.
x-side*(this.pack.body.reach?this.reach:this.half*.9)),this.dir=side,w.things.lift(t),await this._(this.player.play(f.eat,{item:f.id,dir:side,skip:f.skip})),w.count(this,"feed"),w.
count(this,"feed:"+f.id),w.earn(this,"fed"),f.after&&await this.play(f.after),(wanted||this.meals%3===0)&&await this.act("full")}),!0}growUp(level,list){this.go(async()=>{this.has(
"growing")||await this.down(),await this.act("growing");for(let k of[1.12,1,1.18,1])this.size=this.world.still?1:k,await this.wait(90);this.say(this.world.t(list.length?"levelWith":
"level",{n:level,what:list.map(x=>x.name).join(", ")}),()=>this.world.onPanel(this.id),9e3),await this.act("done"),await this.back()},"moment")}dressUp(){this.hit.ariaLabel=this.more.
ariaLabel=this.world.t("open",{name:this.name});let s=this.world.settings,wear=wearing(this.pack,this.own,s),colour=coloured(this.pack,this.own,s);wear===this.wears&&colour===this.
colour||(this.wears=wear,this.colour=colour,this.player.dress=this.pack.dress(wear,colour),this.measure(),this.player.redraw=!0)}costume(wear){this.played=!!wear,this.player.dress=
this.pack.dress(wear||this.wears,this.colour),this.player.redraw=!0}measure(){let p=this.pack,id=p.states.idle[0],px=p.draw(id,Math.min(6,p.total(id)-1),this.player.dress),half=Math.
round(p.body.w*.35),top=0;scan:for(;top<p.feet.y;top++)for(let x=p.feet.x-half;x<=p.feet.x+half;x++)if(px[top*p.W+x])break scan;this.tall=clamp(p.feet.y-top,p.body.h*.6,p.body.h+16)}renew(){
this.meals=0,this.dressUp(),this.go(()=>this.act("hello"),"hello")}say(text2,act,ms=4500,about=null){if(this.dead||this.asking&&!about||(this.hush(),!this.world.settings.bubbles&&!act))
return;this.asking=about;let b=el(act?"button":"div","pxm-say",this.world.layer);act?b.onclick=()=>{act(),this.hush()}:b.setAttribute("role","status"),b.textContent=text2,this.bubble=
b,ms&&setTimeout(()=>{this.bubble===b&&(about&&(this.world.answered=about),this.hush())},ms),this.placeBubble()}hush(){let b=this.bubble;this.bubble=null,this.asking=null,b&&(b.classList.
add("pxm-fade"),setTimeout(()=>b.remove(),200))}get silent(){return this.gone||this.held||!!this.side||this.sink>.5}bubbleAt(x,s){let b=this.bubble,w=this.world.layer.clientWidth,wide=b.
offsetWidth,high=b.offsetHeight,body=this.high*(1-this.sink),hang=!!s?.hang,top=s?s.y:this.y,fit=v=>clamp(v,6,Math.max(6,w-wide-6)),free=l2=>l2>=6&&l2+wide<=w-6&&!this.world.pets.some(
p=>p!==this&&p.x+p.half>l2&&p.x-p.half<l2+wide&&Math.abs(p.y-this.y)<body);if(this.asking){let gap2=this.half+10,l2=[x+gap2,x-gap2-wide].find(free);if(l2!==void 0)return{x:l2,y:hang?
top+body*.3:top-body*.5-high/2}}let y=hang?top+body+8:top-body-5*this.world.unit-high;if(y>=6)return{x:fit(x-wide/2),y};let gap=this.half+10,l=x+gap+wide<=w-6?x+gap:x-gap-wide;return{
x:fit(l),y:Math.max(6,top-body)}}placeBubble(){let p=this.bubbleAt(this.x,this.roof?this.ground:null),b=this.bubble;for(let q of this.world.pets){if(q===this)break;let o=q.bubble&&
q.said;o&&p.x<o.x+o.w+4&&p.x+b.offsetWidth+4>o.x&&p.y<o.y+o.h+4&&p.y+b.offsetHeight+4>o.y&&(p.y=o.y-b.offsetHeight-4>=6?o.y-b.offsetHeight-4:o.y+o.h+4)}this.said={x:p.x,y:p.y,w:b.offsetWidth,
h:b.offsetHeight},this.bubble.style.transform=`translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`}pointer(){let h=this.hit,w=this.world,d=null;h.onpointerdown=e2=>{e2.button||(d=
{x:e2.clientX,y:e2.clientY,ox:this.x,oy:this.roof?this.y+this.pack.body.h*this.cell:this.y,path:[]},h.setPointerCapture(e2.pointerId))},h.onpointermove=e2=>{if(!d)return;let x=e2.clientX-
d.x,y=e2.clientY-d.y,t=now();!d.go&&Math.hypot(x,y)>6&&(d.go=this.held=!0,this.hush(),this.go(async()=>{this.air=!0,this.on="",this.gone=!1,this.sink=0,this.side=0,this.size=1,this.
root.classList.add("pxm-held"),this.loop(this.pick("drag")),await NEVER},"held")),d.go&&(this.x=d.ox+x,this.y=d.oy+y,d.path=[...d.path.filter(p=>t-p[2]<90),[e2.clientX,e2.clientY,t]])};
let drop=()=>{let q=d;if(d=null,!q)return;if(w.touched=now(),!q.go){this.tap();return}let a2=q.path[0],z=q.path[q.path.length-1],dt=a2&&z&&now()-z[2]<60?(z[2]-a2[2])/1e3:0,v=i=>dt>
.01?clamp((z[i]-a2[i])/dt,-THROW,THROW):0;this.held=!1,this.root.classList.remove("pxm-held"),this.air=!1;let up=this.pack.hang&&w.standing(this).find(s=>s.hang&&this.x>=s.x0&&this.
x<=s.x1&&Math.abs(this.y-this.pack.body.h*this.cell-s.y)<50),y=this.y,x=this.x;this.go(async()=>{this.met=null,up?await this.jump(up,x):(this.y=y,await this.fall(v(0),v(1))),this.stay();
let s=this.met;s?.play&&(this.scene=new Scene(this),await this.scene._(s.play(this.scene))),await this.back()},"drop")};h.onpointerup=drop,h.onpointercancel=drop,h.onkeydown=e2=>{(e2.
key==="Enter"||e2.key===" ")&&(e2.preventDefault(),w.onPanel(this.id))},h.oncontextmenu=e2=>{e2.preventDefault(),w.onPanel(this.id)},this.more.onclick=()=>w.onPanel(this.id)}tap(){
let w=this.world;if(this.asking){w.answer();return}if(clearTimeout(this.tapT),this.taps++,this.tapT=setTimeout(()=>{this.taps=0},900),w.count(this,"tap"),this.air||this.busy==="sec\
ret"||this.busy==="moment"||this.busy==="tap"&&this.taps<4)return;let woke=this.asleep;woke&&w.count(this,"wake"),this.go(async()=>{await this.act(woke?"waking":this.taps>=4?"tickl\
e":"tap"),await this.back()},"tap")}step(t,dt,look){let gaze=look&&!this.asleep?{lx:clamp((look.x-this.x)/160,-1.4,1.4)*(this.pack.turn==="flip"&&this.flip?-1:1),ly:clamp((look.y-this.
y+this.pack.body.h*this.cell*.6)/160,-1,1)}:void 0,flip=this.mirrored;flip!==this.flip&&(this.player.redraw=!0),this.flip=flip;let n=this.player.step(t,{...gaze,flip});if(this.moves.
length){let l=this.moves,r2=this.run;this.moves=[];let keep=[];for(let m of l){let over;if(m.fn){let k=Math.min(1,(t-m.t0)/Math.max(1,m.ms));m.fn(k),over=k>=1}else over=m.tick?m.tick(
dt):n>0&&m.frames(n);over?m.ok():keep.push(m)}r2===this.run&&(this.moves=[...keep,...this.moves])}if(!this.held&&!this.air){let s=this.world.surface(this.on);if(s){this.y=s.y;let[a2,
b]=this.range(s);this.stood===s.key&&Math.abs(s.y-this.wasY)>70&&!this.gone&&!this.side&&!this.world.still&&!s.hang?(this.y=this.wasY,this.stood="",this.go(async()=>{s.y>this.y?await this.
fall():(this.air=!0,await this.jump(s,this.x)),await this.back()},"drop")):this.stood=s.key,this.wasY=s.y,!this.side&&!this.leaving&&(this.x<a2||this.x>b)&&(this.x=clamp(this.x,a2,
b))}}this.scene?.step(t),this.put(dt)}get mirrored(){return this.pack.turn==="flip"&&this.dir*this.pack.faces<0}put(dt){let p=this.pack,w=this.world,c=this.cell,roof=this.roof,feet=roof?
p.hang.feet:p.feet,peek=w.mode()==="peek"&&this.status!=="waiting"&&!this.held&&!this.air?.55:0;this.low=(this.low??peek)+(peek-(this.low??peek))*Math.min(1,dt*6),Math.abs(peek-this.
low)<.01&&(this.low=peek);let sink=Math.max(ease(this.sink),this.low),off=sink*(roof?p.H-feet.y:feet.y)*c*(this.low===sink&&sink?p.body.h/feet.y:1),flip=this.mirrored,side=this.side,
edge=side&&(side>0?this.ground.x1:this.ground.x0),hide=this.gone||w.mode()==="hidden";this.flip=flip;let key=[crisp(this.x),crisp(this.y),c,this.high,hide,flip,off,roof,side,edge].
join();if(key!==this.drawn){this.drawn=key;let s=this.canvas.style,h=this.hit.style,bw=p.body.w*c,bh=Math.max(0,this.high-off),top=roof?this.y:this.y-bh;this.root.style.visibility=
hide?"hidden":"",s.width=p.W*c+"px",s.height=p.H*c+"px",s.transform=`translate(${crisp(this.x-feet.x*c)}px,${crisp(this.y-feet.y*c+(roof?-off:off))}px)${flip?` translateX(${2*feet.
x*c}px) scaleX(-1)`:""}`,s.clipPath=roof&&off>=1?`inset(${feet.y*c+off}px -40px -40px)`:cutAt({left:this.x-(flip?p.W-feet.x:feet.x)*c,wide:p.W*c,side,edge,flip,low:off<1?0:Math.max(
0,(p.H-feet.y)*c+off)});let x0=side<0?Math.max(this.x-bw/2,edge):this.x-bw/2,x1=side>0?Math.min(this.x+bw/2,edge):this.x+bw/2;h.width=Math.max(0,x1-x0)+"px",h.height=Math.max(14,bh)+
"px",h.transform=`translate(${crisp(x0)}px,${crisp(top)}px)`;let W=w.layer.clientWidth,mx=x1+24>W?x0-26:x1-6;this.more.style.transform=`translate(${crisp(clamp(mx,0,Math.max(0,W-32)))}\
px,${crisp(roof?top+bh-16:Math.max(0,top-14))}px)`}this.bubble&&this.silent?this.hush():this.bubble&&this.placeBubble()}remove(){this.dead=!0,this.run++,this.moves=[],this.scene?.close(),
this.hush(),this.root.remove()}};var GRAVITY2=2600,Things=class{constructor(world){this.world=world,this.set=new Set,this.meal=null}get size(){return this.set.size}room(x,s){let edge=14*this.world.unit;return clamp(
x,s.x0+edge,Math.max(s.x0+edge,s.x1-edge))}drop(pet,thing,{x=pet.x+pet.dir*pet.lays,falls=!1,meal=!1}={}){let w=this.world,pic=pet.pack.thing(thing.id);meal||this.trim(Math.max(1,w.
settings.things)-1);let b=el(meal?"div":"button","pxm-thing",w.layer),c=el("canvas","pxm-art",b),t={el:b,c,pet,thing,x,surface:pet.key,live:!0,born:now(),alt:falls&&!w.still?130:0,
v:0,w:pic.w,h:pic.h};return!meal&&pet.flip&&(c.style.transform="scaleX(-1)"),paint(c,pic.w,pic.h,pic.px),meal?(this.lift(this.meal),this.meal=t):(b.title=b.ariaLabel=thing.name,b.onclick=
()=>{w.touched=now(),this.press(t)},b.oncontextmenu=e2=>{e2.preventDefault(),this.lift(t,!0)},this.set.add(t)),this.place(t),t}press(t){let w=this.world,near=w.pets.filter(p=>p!==t.
pet&&p.key===t.surface&&!p.held&&!p.air&&!p.silent&&p.busy!=="secret"),busy=t.pet.silent||t.pet.held||t.pet.key!==t.surface;if(t.by){let thief=t.by;w.together.put(t),thief.go(()=>thief.
act("scared"))}else(near.length&&Math.random()<(busy?.85:.35)?one(near):t.pet).use(t)}kick(t,vx,up){t.alt=Math.max(1,t.alt),t.v=-up,t.vx=vx}lift(t,fade){t?.live&&(t.live=!1,this.set.
delete(t),this.meal===t&&(this.meal=null),fade&&!this.world.still?(t.el.classList.add("pxm-fade"),setTimeout(()=>t.el.remove(),300)):t.el.remove())}trim(n){for(let t of[...this.set].
slice(0,Math.max(0,this.set.size-n)))this.lift(t,!0)}old(ms){for(let t of[...this.set])now()-t.born>ms&&this.lift(t,!0)}place(t){let w=this.world,s=w.surface(t.surface),k=w.unit;if(t.
by){let p=t.by;t.el.style.visibility=p.silent?"hidden":"",t.c.style.width=t.w*k+"px",t.el.style.transform=`translate(${crisp(p.x+p.dir*p.reach*.75-t.w*k/2)}px,${crisp(p.y-p.pack.body.
h*p.cell*.38-t.h*k/2)}px)`;return}if(s&&(w.settings.places.includes(s.place)||s.place!==t.place))t.lost=0,t.on=s,t.place=w.settings.places.includes(s.place)?s.place:"";else if(t.lost||=
w.last,w.last-t.lost>300&&(s||!t.on?.el?.getClientRects().length))return this.loose(t);t.el.style.visibility=s?"":"hidden",s&&(t.x=this.room(t.x,s),t.c.style.width=t.w*k+"px",t.el.
style.transform=`translate(${crisp(t.x-t.w*k/2)}px,${crisp(s.y-(t.h-1)*k-t.alt)}px)`)}loose(t){let w=this.world,was=t.on,open=w.surfaces().filter(s=>!s.hang&&s.key!==t.surface&&w.settings.
places.includes(s.place)),twin=was&&open.filter(s=>s.place===was.place),same2=twin?.length===1&&!twin[0].high&&twin[0],to=same2||was&&open.filter(s=>s.y>=was.y-2&&t.x>s.x0&&t.x<s.x1).
sort((a2,b)=>a2.y-b.y)[0];if(!to)return this.lift(t,!0);same2?t.x=along(t.x,was,to,t.w*w.unit/2):w.still||(t.alt+=to.y-was.y,t.v=0),t.surface=to.key,t.lost=0,this.place(t)}step(dt){
for(let t of this.meal?[...this.set,this.meal]:this.set){if(t.by&&(t.by.dead||t.by.run!==t.held)&&(t.held===void 0&&!t.by.dead?t.held=t.by.run:this.world.together.put(t)),t.by||(t.
held=void 0),t.vx){let s=this.world.surface(t.surface);t.x+=t.vx*dt,s&&this.room(t.x,s)!==t.x&&(t.vx*=-.5),t.alt||(t.vx=0)}if(t.alt>0&&(t.v+=GRAVITY2*dt,t.alt-=t.v*dt,t.alt<=0)){let hard=t.
v>300;t.alt=hard?1:0,t.v=hard?-t.v*.3:0}this.place(t)}}clear(){this.trim(0),this.lift(this.meal)}},N=9,BALL=Array.from({length:N*N},(_,i)=>{let x=i%N,y=Math.floor(i/N),d=Math.hypot(
x-4,y-4);return d>4.4?null:d>3.5?"#1d1420":x<3&&y<4?"#ffffff":(x+y)%6<3?"#ff5f6d":"#ffe08a"}),Ball=class{constructor(world,pet){let s=pet.shelf(),[a2,b]=pet.range(s);Object.assign(
this,{world,x:clamp(pet.x+(pet.x>(a2+b)/2?-1:1)*90,a2,b),y:s.y-160,vx:(Math.random()-.5)*200,vy:0,surface:s.key,until:now()+9e4,kicked:0,turn:0}),this.el=el("button","pxm-ball",world.
layer),this.el.ariaLabel=world.t("ball"),this.c=el("canvas","pxm-art",this.el),paint(this.c,N,N,BALL),this.grab()}get r(){return N/2*this.world.unit}grab(){let b=this.el,L=this.world.
layer,path=null;b.onpointerdown=e2=>{b.setPointerCapture(e2.pointerId),path=[[e2.clientX,e2.clientY,now()]],this.held=!0},b.onpointermove=e2=>{if(!path)return;let q=L.getBoundingClientRect(),
t=now();this.x=e2.clientX-q.left,this.y=e2.clientY-q.top+this.r,path=[...path.filter(p=>t-p[2]<90),[e2.clientX,e2.clientY,t]]},b.onpointerup=b.onpointercancel=()=>{if(!path)return;
let[a2,z]=[path[0],path[path.length-1]],k=Math.max(.016,(z[2]-a2[2])/1e3);this.held=!1,this.vx=clamp((z[0]-a2[0])/k,-1300,1300)||(Math.random()-.5)*500,this.vy=clamp((z[1]-a2[1])/k,
-1300,900)||-420,this.until=now()+9e4,path=null}}step(dt,t){let w=this.world,s=w.surface(this.surface)||w.surface("floor"),r2=this.r;if(!this.held){if(this.vy+=1500*dt,this.x+=this.
vx*dt,this.y+=this.vy*dt,this.turn+=this.vx*dt/r2,this.y>s.y&&(this.y=s.y,this.vy=Math.abs(this.vy)>90?-this.vy*.62:0,this.vx*=.86),(this.x<s.x0+r2||this.x>s.x1-r2)&&(this.x=clamp(
this.x,s.x0+r2,Math.max(s.x0+r2,s.x1-r2)),this.vx*=-.7),t>this.until){w.ball();return}this.chase(s,t)}this.c.style.width=N*w.unit+"px",this.el.style.transform=`translate(${crisp(this.
x-r2)}px,${crisp(this.y-r2*2)}px)`,this.c.style.transform=`rotate(${Math.round(this.turn*4)/4}rad)`}chase(s,t){let w=this.world,free=w.pets.filter(p=>p.key===this.surface&&!p.held&&
!p.air&&(!p.busy||p.busy==="play")&&(!p.status||p.status==="idle")),pet=free.sort((a2,b)=>Math.abs(a2.x-this.x)-Math.abs(b.x-this.x))[0];if(!pet)return;let far=Math.abs(pet.x-this.
x),reach2=pet.half+this.r;if(far>reach2){pet.busy||pet.go(()=>pet.walk(this.x,"run"),"play");return}if(this.y<s.y-26*w.unit||t-this.kicked<700)return;let other=free.find(p=>p!==pet),
dir=other?Math.sign(other.x-pet.x)||1:pet.x>(s.x0+s.x1)/2?-1:1;this.kicked=t,this.vx=dir*(180+Math.random()*260),this.vy=-480-Math.random()*160,pet.dir=dir,w.count(pet,"play"),w.earn(
pet,"play"),pet.go(()=>pet.act("kick",{rate:1.6}),"play")}remove(){this.el.remove()}};var CONTROLS="button, input, select, textarea, [role=button], [role=radio], [role=checkbox], [role=option], [role=menuitem], [role=tab], [contenteditable=true]",World=class{constructor({
layer,packs:packs2,places,settings,save,t,onSave=()=>{},onLevel=()=>{},onPanel=()=>{},onOpen=()=>{},homeSide=()=>"right",still,quakes=()=>layer}){Object.assign(this,{layer,packs:packs2,
places,settings,save,t,onSave,onLevel,onPanel,onOpen,homeSide,quakes,pets:[],littles:new Set,toy:null,gone:!1,touched:now(),typed:-1e9,last:now(),thought:0,looks:Math.floor(Math.random()*
60),state:{state:"idle",helpers:[],waiting:null},ids:new WeakMap,seen:new WeakMap,count_:0,ends:new Map,tops:{}});let less=typeof matchMedia=="function"?matchMedia("(prefers-reduce\
d-motion: reduce)"):null;this.holds=still||(()=>!!less?.matches),this.watched=Object.fromEntries(packs2.map(p=>[p.id,watched(p)])),this.things=new Things(this),this.crew=new Crew(this),
this.together=new Together(this),this.offs=[];let on=(name,fn,o)=>{addEventListener(name,fn,o),this.offs.push(()=>removeEventListener(name,fn,o))},touch=()=>{this.touched=now()};layer.
onmousedown=e2=>e2.preventDefault(),on("pointermove",e2=>{touch();let b=layer.getBoundingClientRect();this.look={x:e2.clientX-b.left,y:e2.clientY-b.top},this.pointer={x:e2.clientX,
y:e2.clientY,down:e2.buttons>0,touch:e2.pointerType==="touch"},this.yield()},{passive:!0}),on("pointerdown",e2=>{touch();let b=layer.getBoundingClientRect();for(let p of this.pets){
let s=p.bubble&&!p.asking&&p.said;s&&e2.clientX-b.left>s.x&&e2.clientX-b.left<s.x+s.w&&e2.clientY-b.top>s.y&&e2.clientY-b.top<s.y+s.h&&(p.bubble.contains(e2.target)||p.hush())}},{passive:!0});
let up=e2=>{this.pointer&&(this.pointer.down=!1),this.yield(),e2.pointerType==="touch"&&(this.pointer=null)};on("pointerup",up,{passive:!0}),on("pointercancel",up,{passive:!0}),on(
"blur",()=>{this.pointer=null,this.yield()}),on("pointerout",e2=>{!e2.relatedTarget&&e2.pointerType!=="touch"&&(this.pointer=null)},{passive:!0}),on("keydown",touch,!0),on("input",
()=>{touch(),this.typed=now()},!0);let tick=t2=>{this.raf=requestAnimationFrame(tick),this.step(t2)};this.apply(settings),this.raf=requestAnimationFrame(tick)}get still(){return this.
holds()}apply(s){this.settings=s,this.unit=unitOf(s.size),this.layer.classList.toggle("pxm-through",s.through),this.layer.classList.toggle("pxm-hidden",this.mode()==="hidden"),this.
measured=0;for(let p of[...this.pets])s.pets.includes(p.id)||(this.things.set.forEach(t=>t.by===p&&this.together.put(t)),p.remove(),this.pets.splice(this.pets.indexOf(p),1),this.things.
set.forEach(t=>{t.pet===p&&this.things.lift(t,!0)}));for(let pack of this.packs)if(s.pets.includes(pack.id)&&!this.pets.some(p=>p.id===pack.id)){let p=new Pet(this,pack);this.pets.
push(p),p.x=p.free(p.homeX()),p.react(this.state.state)}for(let p of this.pets)p.dressUp(),!s.bubbles&&!p.asking&&p.hush();this.things.trim(s.things),this.sync()}mode(){let s=this.
settings;return s.quiet!=="off"?s.quiet:inQuietHours(s,new Date)?"peek":"off"}calm(){return this.mode()!=="off"||this.settings.quietTyping&&now()-this.typed<2500}surfaces(){if(this.
measured===this.last)return this.all;this.measured=this.last;let b=this.layer.getBoundingClientRect(),out=[],add=(place,key,x0,x1,y,{hang,high}={},e2=null)=>out.push({place,key,x0,
x1,y,hang:!!hang,high:!!high,el:e2});for(let p of this.places)for(let e2 of p.elements?.()||[]){let r2=e2.isConnected&&this.shown(e2)?e2.getBoundingClientRect():null;if(!r2||r2.width<
60||r2.right<b.left+60||r2.left>b.right-60)continue;let y=(p.at?.(e2)??(p.hang?r2.bottom:r2.top))-b.top;if(y<0||y>b.height+1||!p.hang&&y<40)continue;let n=this.ids.get(e2);n||this.
ids.set(e2,n=++this.count_),add(p.id,`${p.id}#${n}`,Math.max(0,r2.left-b.left),Math.min(b.width,r2.right-b.left),y,p,e2)}return add("floor","floor",0,b.width,b.height),out.some(s=>s.
place==="ceiling")||add("ceiling","ceiling",0,b.width,0,{hang:!0}),this.all=out}slide(){for(let s of this.surfaces()){let was=this.ends.get(s.key);if(this.ends.set(s.key,s),!was||Math.
abs(was.x0-s.x0)<.1&&Math.abs(was.x1-s.x1)<.1)continue;let to=(x,half)=>along(x,was,s,half);for(let p of this.pets)p.slide(s.key,to);for(let l of this.littles)l.surface===s.key&&(l.
x=to(l.x,0),l.way&&(l.way=l.way.map(x=>to(x,0))));for(let q of this.things.meal?[...this.things.set,this.things.meal]:this.things.set)q.surface===s.key&&!q.by&&(q.x=to(q.x,q.w*this.
unit/2));this.toy&&this.toy.surface===s.key&&!this.toy.held&&(this.toy.x=to(this.toy.x,0))}}shown(e2){let was=this.seen.get(e2);if(was&&this.last-was.at<250)return was.ok;let r2=e2.
getBoundingClientRect(),hits=[.1,.35,.65,.9].map(k=>{let l=document.elementsFromPoint?.(r2.left+r2.width*k,r2.top+Math.min(4,r2.height/2))||[],q=l.find(x=>!this.layer.contains(x));
return!q||e2.contains(q)||q.contains(e2)||!this.solid(q,e2)}),ok=e2.checkVisibility?.({opacityProperty:!0,visibilityProperty:!0})!==!1&&(r2.height<2||hits.some(Boolean));return this.
seen.set(e2,{at:this.last,ok}),ok}solid(q,e2){for(let x=q;x&&!x.contains(e2);x=x.parentElement){if(x.matches("dialog, [role=dialog], [role=menu], [role=listbox], [aria-modal=true]"))
return!1;let c=getComputedStyle(x).backgroundColor;if(!/^(transparent|rgba|.*\/)/.test(c))return!0}return!1}surface(key){return this.surfaces().find(s=>s.key===key)}reach(pet){return this.
standing(pet).filter(s=>s.hang||(!s.high||pet.flies)&&s.y>pet.tall*pet.cell*.9)}roomy(pet,s){return this.pets.filter(p=>p!==pet&&!p.gone&&(p.heading||p.on)===s.key).reduce((sum,p)=>sum+
p.half*1.7,pet.half*1.7)<=s.x1-s.x0}standing(pet){let l=this.surfaces().filter(s=>this.settings.places.includes(s.place)&&(!s.hang||pet.pack.hang));return l.some(s=>!s.hang)?l:[...l,
this.surface("floor")]}control(x,y,links=!1){let b=this.layer.getBoundingClientRect(),e2=document.elementsFromPoint?.(x+b.left,y+b.top).find(q=>!this.layer.contains(q)),a2=e2?.closest(
"a[href]");return!e2||a2?links&&a2?a2:null:e2.closest(CONTROLS)||(getComputedStyle(e2).cursor==="pointer"?e2:null)}yield(){let at=this.pointer,b=at&&this.layer.getBoundingClientRect(),
x=at&&at.x-b.left,y=at&&at.y-b.top,t=now();for(let p of this.pets){let up=at&&(p.roof?y-p.y:p.y-y),far=at&&x-p.x,near=at&&Math.abs(far)<p.half+6&&up>-2&&up<p.high+6,on=!!near&&!p.held&&
!at.down&&!!this.control(x,y,!0);at&&!at.down&&!p.silent&&!p.air&&Math.abs(far)<p.half+36&&up>-8&&up<p.high+34&&(p.nearTo=t+(at.touch?3e3:400));let close=!p.held&&!p.silent&&t<(p.nearTo||
0);on!==!!p.yields&&p.root.classList.toggle("pxm-yield",p.yields=on),close!==!!p.close&&p.root.classList.toggle("pxm-near",p.close=close)}}covers(p,x,s,talk=!0){let high=p.pack.body.
h*p.cell,wide=p.half+4*this.unit;for(let up of[.12,.5,.92,1+(p.pack.body.over??8)/p.pack.body.h])for(let side of[-1,0,1])if(this.control(x+side*wide,s.hang?s.y+high*up:s.y-high*up))
return!0;let b=p.asking&&p.bubble;if(!b||!talk)return!1;let at=p.bubbleAt(x,s);return[.1,.5,.9].some(k=>[.15,.85].some(m=>this.control(at.x+k*b.offsetWidth,at.y+m*b.offsetHeight)))}clear(p,s,near=p.
x){let[a2,b]=p.range(s),l=[];for(let x=a2;x<=b;x+=24)l.push(x);l.sort((m,n)=>Math.abs(m-near)-Math.abs(n-near));let free=talk=>l.find(x=>!this.covers(p,x,s,talk)&&!this.crowded(p,x,
s));return free(!0)??free(!1)}crowded(p,x,s){return this.pets.some(q=>q!==p&&!q.gone&&(!q.air||q.busy==="hello")&&q.key===s.key&&Math.abs(q.x-x)<(q.half+p.half)*.8)}above(x){return this.
surfaces().filter(s=>s.hang&&x>s.x0+30&&x<s.x1-30).sort((a2,b)=>b.y-a2.y)[0]}onState(s){this.state=s;for(let p of this.pets)p.react(s.state);this.sync()}onMoment(kind){let p=this.pets[0];
if(p){if(kind==="tool"&&this.earn(p,"tool"),kind==="failed")for(let q of this.pets)q.moment("failed");if(kind==="done"){let news=this.settings.snacks?this.snack(p):"";for(let q of this.
pets)q.moment("done",q===p?news:""),this.count(q,"done"),this.earn(q,"done")}}}sync(){this.crew.sync(this.mode()==="hidden"?[]:this.state.helpers.slice(0,this.settings.helpers)),this.
ask()}ask(){let p=this.pets[0],{waiting:w,here}=this.state;w!==this.answered&&(this.answered=null);let due=!!w&&!this.answered;for(let q of this.pets)q.asking&&(q!==p||!due||q.asking!==
w)&&q.hush();due&&p&&!p.asking&&!p.silent&&!p.air&&!p.scene&&p.say(this.t("needsYou"),()=>this.answer(),here?5e3:0,w)}answer(){let w=this.state.waiting;this.answered=w,this.ask(),w&&
this.onOpen(w)}nextLook(){return this.looks++}store(){this.onSave(this.save)}snack(p){let f=one(p.pack.foods.filter(x=>reached(x,p.own,this.settings)));return p.own.snacks[f.id]=Math.
min(99,p.own.snacks[f.id]+1),this.store(),this.t("snack",{name:f.name})}count(p,what){p.own.n[what]=(p.own.n[what]||0)+1,this.check(p)}most(p,what,n){n>(p.own.n[what]||0)&&(p.own.n[what]=
n,this.check(p))}found(p,s){p.own.secrets.includes(s.id)||(p.own.secrets.push(s.id),this.earn(p,"secret"),this.news(p,this.t("found",{name:s.name})),this.check(p))}check(p){let l=collect(
p.pack,p.own);for(let a2 of l)this.earn(p,"badge"),this.news(p,this.t("badge",{name:a2.name}));this.store()}news(p,text2,tab="finds"){if((p.queue??=[]).push([text2,tab]),p.telling)
return;p.telling=!0;let next=()=>{let s=p.queue.shift();if(!s||this.gone||p.dead){p.telling=!1;return}if(p.scene||p.air||p.silent){p.queue.unshift(s),setTimeout(next,400);return}p.
asking||p.say(s[0],()=>this.onPanel(p.id,s[1]),5e3),setTimeout(next,5300)};setTimeout(next,700)}earn(p,kind){let own=p.own,a2=levelOf(own.xp);own.xp+=XP[kind]||0;let b=levelOf(own.
xp);if(this.store(),b===a2)return;this.onLevel(p);let list=this.settings.unlocked?[]:unlocks(p.pack,a2,b),up=(tries=0)=>{this.gone||p.dead||tries>40||(p.held||p.air||p.busy==="secr\
et"||p.busy==="moment"?setTimeout(()=>up(tries+1),1500):p.growUp(b,list))};setTimeout(up,1500)}ball(pet=this.pets[0]){this.touched=now(),this.toy?(this.toy.remove(),this.toy=null):
pet&&(pet.roof&&pet.go(()=>pet.down()),this.toy=new Ball(this,pet))}quake(from,force=1,asked=!1,on=from.key){if(this.still)return;let px=5+7*force,all=this.settings.shake||asked,near=key=>all||
key===on;all&&this.quakes()?.animate([0,px,-px*.6,px*.35,-px*.2,0].map(y=>({transform:`translateY(${y}px)`})),{duration:340});for(let t of this.things.set)t.by||!near(t.surface)||(t.
alt=Math.max(1,t.alt),t.v=-(260+260*force*Math.random()));for(let l of this.littles)!l.lift&&!l.leaving&&near(l.surface)&&l.hop(16+26*force);this.toy&&!this.toy.held&&near(this.toy.
surface)&&(this.toy.vy=-500*force);let weight=p=>p.pack.heavy||0;for(let p of this.pets){if(p===from||!near(p.key)||p.held||p.air||p.silent||p.roof||p.sink||p.side||weight(p)>weight(
from)||from.cast&&p.cast===from.cast)continue;let slept=p.asleep;p.go(async()=>{await p.fall(Math.sign(p.x-from.x||1)*(60+200*force),-380-420*force),slept&&await p.act("waking",{rate:1.3}),
await p.back()},"thrown")}}meet(){let l=this.pets.filter(p=>!p.busy&&!p.roof&&p.status==="idle").slice(0,2).sort((a3,b2)=>a3.x-b2.x),[a2,b]=l;if(!b||a2.key!==b.key)return;let mid=(a2.
x+b.x)/2,gap=(a2.half+b.half)*.6+8,there=0;l.forEach((p,i)=>p.go(async()=>{await p.walk(mid+(i?gap:-gap)),there++;for(let n=0;there<2&&n<80;n++)await p.wait(100);p.dir=i?-1:1;for(let n=0;n<
2;n++)await p.act("meet");await p.walk(p.free(p.homeX()))}))}step(t){let dt=Math.min(.05,Math.max(0,(t-this.last)/1e3));if(this.last=t,document.hidden)return;let look=this.settings.
eyes&&t-this.touched<4e3?this.look:null;this.slide();for(let p of[...this.pets])p.step(t,dt,look);this.crew.step(t),this.together.step(t);for(let l of[...this.littles])l.step(t);if(this.
toy?.step(dt,t),this.things.step(dt),t-this.thought<300)return;this.thought=t,this.yield();for(let p of this.pets)p.think(t);this.ask(),this.settings.tidy&&this.things.old(this.settings.
tidy*6e4);let hidden=this.mode()==="hidden";hidden!==this.layer.classList.contains("pxm-hidden")&&(this.layer.classList.toggle("pxm-hidden",hidden),this.sync())}dispose(){this.gone=
!0,cancelAnimationFrame(this.raf);for(let f of this.offs)f();for(let p of this.pets)p.remove();this.layer.replaceChildren()}};var SLOW=45e3,same=(a2,b)=>JSON.stringify(a2)===JSON.stringify(b);function createMascots({packs:packs2,places,key="pixel-mascots",defaults={},t,homeSide,onOpen,onPanel,still,quakes,
starter=!1}){let ears=new Set,rules={ids:packs2.map(p=>p.id),places:places.map(p=>p.id),fresh:places.filter(p=>p.fresh).map(p=>p.id),defaults},read=k=>{try{return JSON.parse(localStorage.
getItem(`${key}.${k}`))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(`${key}.${k}`,JSON.stringify(v))}catch{}},remote=null,soon=0,slow=0,dirty=!1,s={packs:packs2,places,
open:null,tab:"care",world:null,writable:!0,settings:null,save:cleanSave(read("save"),packs2),subscribe:fn=>(ears.add(fn),()=>ears.delete(fn)),tell:()=>{for(let fn of[...ears])fn()},
get met(){return starter&&!s.settings.unlocked?s.save.met:rules.ids},get room(){return s.met.length<Math.min(packs2.length,roomFor(s.save))},get next(){return s.met.length<packs2.length?
{n:levelsOf(s.save),of:roomAt(Math.max(1,s.met.length))}:null},choose(id){!s.room||s.met.includes(id)||!s.pack(id)||(s.edit(v=>v.met.push(id)),s.set({pets:[...s.settings.pets,id]}),
s.push())},set(change){wish=cleanSettings({...wish,pets:s.settings.pets,...change},rules),write("settings",wish),remote?.write("settings",wish),fit(),s.open&&!s.settings.pets.includes(
s.open)&&(s.open=s.settings.pets[0]||null),s.tell()},restart(id){let blank=cleanSave(null,packs2);s.edit(v=>{for(let p of packs2)(!id||p.id===id)&&(v.pets[p.id]={...blank.pets[p.id],
name:v.pets[p.id].name,again:v.pets[p.id].again+1})});for(let p of s.world?.pets||[])(!id||p.id===id)&&p.renew();starter&&!id&&(s.save.met=[],s.save.anew++,dirty=!0,fit(),s.tell()),
s.push()},reset(){s.set({...cleanSettings({},rules),pets:s.settings.pets})},edit(fn){fn(s.save);for(let p of s.world?.pets||[])p.dressUp();s.keep(),s.tell()},keep(){dirty=!0,soon||=
setTimeout(()=>{soon=0,write("save",s.save),s.tell()},400),slow||=setTimeout(()=>{slow=0,s.push()},SLOW)},push(){dirty&&(write("save",s.save),remote&&(dirty=!1,remote.write("save",
s.save)))},pet:id=>s.world?.pets.find(p=>p.id===id),pack:id=>packs2.find(p=>p.id===id),wears:p=>wearing(p,s.save.pets[p.id],s.settings),nameOf:id=>s.save.pets[id].name||s.pack(id).
name,show(id,tab){s.open=id,tab&&(s.tab=tab),s.tell()},putOn(id,piece){let p=s.pack(id);s.wear(id,putOn(p,s.wears(p),piece))},isOn:(id,piece)=>isOn(s.pack(id),s.wears(s.pack(id)),piece),
wear(id,wear){s.edit(v=>{v.pets[id].wear=wear});let p=s.pet(id);if(p)for(let x of pieces(wear))s.world.count(p,"wear:"+x)},colour(id,colour){s.edit(v=>{v.pets[id].colour=colour});let p=s.
pet(id);p&&s.world.count(p,"colour:"+colour)},goHome(){s.edit(v=>{for(let p of Object.values(v.pets))p.at=null,p.place=""});for(let p of s.world?.pets||[])if(!p.held){let f=p.fallback();
p.go(()=>p.jump(f,p.free(p.homeX(f),f)))}},mount(layer){layer.classList.add("pxm-layer");let w=s.world=new World({layer,packs:packs2,places,settings:s.settings,save:s.save,t,homeSide,
still,onOpen,onSave:s.keep,onLevel:p=>{starter&&s.room&&w.news(p,t("room"),"care")},onPanel:(id,tab)=>{onPanel?.(id,tab)||s.show(id,tab)},quakes});for(let p of w.pets)greet(p.own)&&
w.check(p);let day=setInterval(()=>{for(let p of w.pets)greet(p.own)&&w.check(p)},6e5),leave=()=>{document.visibilityState==="hidden"&&s.push()};return addEventListener("storage",other),
addEventListener("pagehide",s.push),document.addEventListener("visibilitychange",leave),s.tell(),()=>{clearInterval(day),removeEventListener("storage",other),removeEventListener("p\
agehide",s.push),document.removeEventListener("visibilitychange",leave),clearTimeout(soon),clearTimeout(slow),soon=slow=0,s.push(),w.dispose(),s.world===w&&(s.world=null)}},link(r2){
remote=r2},receive(kind,value){if(kind==="settings"){let next=cleanSettings(value,rules);if(same(next,wish))return;wish=next,write("settings",next),fit()}else{let next=mergeSaves(s.
save,value,packs2);if(same(next,s.save))return;for(let p of packs2)s.save.pets[p.id]=next.pets[p.id];s.save.met=next.met,s.save.anew=next.anew,fit()}s.tell()}},wish=cleanSettings(read(
"settings"),rules),fit=()=>{s.settings=wish,s.settings={...wish,pets:wish.pets.filter(id=>s.met.includes(id))},s.world?.apply(s.settings)};fit();let other=e2=>{for(let k of["save",
"settings"])e2.key===`${key}.${k}`&&e2.newValue&&s.receive(k,read(k))};return s}var PIXEL_MASCOTS={},HOME={PIXEL_MASCOTS};(function(globalThis,module){let INK="#17131c",WHITE="#ffffff",ROCK=["#2c2b35","#41414c","#5a5b67","#777986","#9da0ab"],HOT=["#5a180c","#8\
a2810","#b84216","#dc6a26","#ffa04a"],L0="#c23a10",L1="#ff6b1c",L2="#ffc04d",COLD="#38343f",HAT=["#7a2412","#a93a17","#d4531f","#f07a35"],BAND="#54180f",RUNE="#ffa53d",RED=["#7d122\
0","#a81b2c","#d62f3f","#f0616a"],WOOD=["#4d2c1c","#7d4b2b","#ab7343"],GEM=["#ee7f27","#ffb545","#ffe08a","#fffbe6"],PAPER="#f6ead2",EMBER=[L1,L2,"#ffe9b0",L0],ox=25,oy=30,layer=()=>new Array(
8e3).fill(null),put=(l,x,y,c)=>{x=Math.round(x)+ox,y=Math.round(y)+oy,x>=0&&y>=0&&x<100&&y<80&&(l[y*100+x]=c)},line=(l,pts,c)=>{for(let i=1;i<pts.length;i++){let[x,y]=pts[i-1].map(
Math.round),[u,v]=pts[i].map(Math.round),dx=Math.abs(u-x),dy=-Math.abs(v-y),sx=x<u?1:-1,sy=y<v?1:-1;for(let e2=dx+dy;put(l,x,y,c),!(x===u&&y===v);){let t=2*e2;t>=dy&&(e2+=dy,x+=sx),
t<=dx&&(e2+=dx,y+=sy)}}},poly=(l,pts,c)=>{pts=pts.map(p=>p.map(Math.round));let ys=pts.map(p=>p[1]);for(let y=Math.min(...ys);y<=Math.max(...ys);y++){let cut=[];for(let i=0,j=pts.length-
1;i<pts.length;j=i++){let[a2,b]=pts[i],[d,e2]=pts[j];b>y!=e2>y&&cut.push(a2+(y-b)*(d-a2)/(e2-b))}cut.sort((p,q)=>p-q);for(let i=0;i+1<cut.length;i+=2)for(let x=Math.ceil(cut[i]);x<=
cut[i+1];x++)put(l,x,y,c)}line(l,[...pts,pts[0]],c)},rect=(l,x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(l,Math.round(x)+i,Math.round(y)+j,c)},ell=(l,cx2,cy2,rx,ry,c)=>{
for(let y=Math.ceil(cy2-ry);y<=cy2+ry;y++)for(let x=Math.ceil(cx2-rx);x<=cx2+rx;x++)((x-cx2)/rx)**2+((y-cy2)/ry)**2<=1&&put(l,x,y,c)},art=(l,x,y,rows,pal)=>rows.forEach((r2,j)=>[...r2].
forEach((k,i)=>{pal[k]&&put(l,Math.round(x)+i,Math.round(y)+j,pal[k])})),part=(dst,fn,clip)=>{let t=layer();if(fn(t),clip){let m=layer();poly(m,clip,1);for(let i=0;i<t.length;i++)m[i]||
(t[i]=null)}for(let y=0;y<80;y++)for(let x=0;x<100;x++){let i=y*100+x;if(t[i]){dst[i]=t[i];continue}(x&&t[i-1]||x<99&&t[i+1]||y&&t[i-100]||y<79&&t[i+100])&&(dst[i]=INK)}},hex=c=>[1,
3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a2,b,t)=>{if(t=Math.max(0,Math.min(1,t)),!t)return a2;let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(
16).padStart(2,"0")).join("")},TAU=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU*(f*n/48+o)),ramp=(f,a2,b)=>Math.max(0,Math.min(1,(f-a2)/(b-a2))),ease2=t=>t*t*(3-2*t),arc=t=>4*t*(1-t),snap=t=>1+
2.3*(t-1)**3+1.3*(t-1)**2,bump=(f,a2,b,c,d)=>snap(ramp(f,a2,b))*(1-ease2(ramp(f,c,d))),flip=(f,n,w=4)=>{let s=Math.floor(f/n)%2?1:-1;return lerp2(-s,s,ease2(ramp(f%n,0,w)))},hash=n=>{
let s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},lerp2=(a2,b,t)=>a2+(b-a2)*t,REST={dx:0,dy:0,by:0,br:0,tx:0,lx:0,ly:0,hx:0,hy:0,tilt:0,tipx:0,tipy:0,ax:43,ay:39,bx:8,bz:38,
s0x:6,s0y:17,s1x:8,s1y:45,grip:.64,l1x:0,l1y:0,l2x:0,l2y:0,toe:0,crown:0,glow:1,gem:1,heat:0,cold:0,clay:0},staff=(x=0,y=0,lean2=0)=>({s0x:6+x+lean2,s0y:17+y,s1x:8+x,s1y:45+y}),gemAt=P=>{
let flat=Math.abs(P.s0x-P.s1x)>Math.abs(P.s0y-P.s1y),[u,v]=STAFF[P.staff]?.tip||[0,-5];return flat?[P.s0x+P.dx-Math.sign(P.s0x-P.s1x)*v,P.s0y+P.dy+u]:[P.s0x+P.dx+u,P.s0y+P.dy+(P.s0y>
P.s1y?-v:v)]},OPEN=[".kkkk.","k....k","k....k","k....k","k....k","k....k",".wwww."],IRIS=["wwbb","wwkb","bkko","bkko","woow"],EYES={shut:["......","......","......","k....k",".kkkk\
."],happy:["......","......",".kkkk.","k....k"],wide:[".kkkk.","kwwwwk","kwbbwk","kwkkwk","kwbbwk","kwwwwk",".wwww."],dizzy:[".kkkk.","kwwwwk","kwkkwk","kwkwwk","kwkkkk","kwwwwk","\
.wwww."]},MOUTH={smile:[0,0,["k..k",".kk."]],flat:[0,1,["kkkk"]],dot:[1,1,["kk"]],o:[1,0,["kk","kk"]],sad:[0,0,[".kk.","k..k"]],open:[0,0,["kkkk","krrk",".kk."]],grin:[-1,0,["kkkkk\
k","kwwwwk",".krrk.","..kk.."]],yawn:[0,-1,[".kk.","krrk","krrk","krrk",".kk."]],wavy:[-1,0,[".k..k.","k.kk.k"]],side:[1,0,["..k","kk."]]};function eye(d,x,y,mode,lx2,ly,right,rock){
let pal={k:INK,w:WHITE,b:"#b9541a",o:"#ec8a35"};if(EYES[mode])return art(d,x,y,EYES[mode],pal);art(d,x,y,OPEN,pal),lx2=Math.max(-1,Math.min(1,Math.round(lx2))),ly=Math.max(-1,Math.
min(1,Math.round(ly)));for(let j=0;j<5;j++)for(let i=0;i<4;i++)put(d,x+1+i,y+1+j,pal[IRIS[j-ly]?.[i-lx2]||"w"]);if(mode==="half"&&(rect(d,x,y,6,3,rock),rect(d,x,y+3,6,1,INK)),mode===
"cross")for(let i=0;i<6;i++){let k=Math.round((right?5-i:i)*.6);for(let j=0;j<k;j++)put(d,x+i,y+j,rock);put(d,x+i,y+k,INK),put(d,x+i,y+k+1,INK)}}let CANDY="#d62f3f",ICE=["#2f7fb8",
"#6cc4ec","#b9ecfb","#ffffff"],WOOL=["#174f58","#227783","#3a9da6"],SNOW="#f7fbff",SHADE="#b9cbe0",STAFF={plain:{wood:WOOD,gem:GEM,top:["..32...",".3221..",".32211.",".32110.",".22\
110.","w.110.w","ww.0.ww",".wwwww."]},santa:{wood:["#b9aeb8","#efe6e2","#ffffff"],stripe:CANDY,gem:GEM,tip:[-4,-6],whole:(pl,g)=>{let cane=(u,v,s)=>pl(u,v,((s+60)/2.6|0)%2?CANDY:u===
-1||u===-9?"#d9cdd4":"#fff8f4");for(let v=0;v>-8;v--)for(let u=-1;u<2;u++)cane(u,v,v+u);for(let v=-13;v<-7;v++)for(let u=-10;u<3;u++){let z=Math.hypot(u+4,v+7.5);z>2.7&&z<5.7&&cane(
u,v,-7.5-4.2*Math.atan2(-(v+7.5),u+4))}for(let v=-7;v<-3;v++)for(let u=-9;u<-6;u++)(v<-4||u===-8)&&cane(u,v,v+u+9);[[".3.","322","321","210",".0."]].forEach(a2=>a2.forEach((row,j)=>[
...row].forEach((k,i)=>{g[k]&&pl(i-5,j-8,g[k])}))),["gg.gg","gGrGg",".grg.","gg.gg"].forEach((row,j)=>[...row].forEach((k,i)=>{k!=="."&&pl(i-2,j-1,{g:"#3f9b57",G:"#2c7040",r:L2}[k])}))}},
frost:{wood:["#34506e","#5f86a8","#a9cfe6"],gem:ICE,join:1,tip:[0,-5],top:["....3....",".2..3..2.","..2.2.2..","...232...","332323233","...232...","..1.2.1..",".1..2..1.","...www..\
."]},woolly:{wood:WOOD,gem:GEM,tip:[-7,-1],whole:(pl,g)=>{for(let v=0;v>-8;v--)for(let u=-1;u<2;u++)pl(u,v,u<0?WOOD[2]:WOOD[1]);for(let v=-12;v<-7;v++)for(let u=-9;u<3;u++){let z=Math.
hypot(u+3.5,v+7.5);z>2.4&&z<4.9&&pl(u,v,v<-10||u<-5?WOOD[2]:WOOD[1])}pl(-7,-7,WOOD[1]),pl(-7,-6,WOOD[0]),[".ooo.","ooooo","o322o","o322o","o211o","o110o","ooooo"].forEach((row,j)=>[
...row].forEach((k,i)=>{k!=="."&&pl(i-9,j-5,k==="o"?"#5a3a22":g[k])}))}}};Object.assign(STAFF,{oak:STAFF.plain,cane:STAFF.santa,flake:STAFF.frost,crook:STAFF.woolly,moon:{wood:["#2\
b2733","#4a4455","#7b7490"],gem:GEM,tip:[0,-7],whole:(pl,g)=>{for(let v=-2;v<2;v++)for(let u=-2;u<3;u++)(v>-2||Math.abs(u)<2)&&pl(u,v,v===1?"#a8721c":u<0?"#ffe08a":"#e0a52a");for(let v=-14;v<
-1;v++)for(let u=-6;u<7;u++)Math.hypot(u,v+7.5)<6&&Math.hypot(u,v+9.6)>4.6&&pl(u,v,u<-2?"#ffe08a":u>3?"#a8721c":"#e0a52a");[".3.","322","321",".1."].forEach((row,j)=>[...row].forEach(
(k,i)=>{g[k]&&pl(i-1,j-10,g[k])}))}},amethyst:{wood:["#3a3340","#5d5366","#8a7f94"],gem:["#5b3a9e","#8a5fd6","#b995f5","#efe4ff"],tip:[0,-6],top:["....3....","...322...","...322...",
"3..322..2","32.3211.1","322321.21",".3232111.","..w211w..","..wwwww.."]},sprout:{wood:["#4d3a1c","#7d5f2b","#ab8a43"],gem:["#3f8f3a","#7fd46a","#c9f5a8","#f4ffe6"],tip:[-1,-8],whole:(pl,g)=>{
for(let v=0;v>-6;v--)for(let u=-1;u<2;u++)pl(u,v,u<0?"#ab8a43":"#7d5f2b");for(let v=-12;v<-5;v++){let w=Math.round(3.4*Math.sin((v+13)/7*Math.PI));for(let s of[-1,1])pl(s*w,v,s<0?"\
#ab8a43":"#7d5f2b"),pl(s*w+s,v,s<0?"#ab8a43":"#4d3a1c")}[".3.","322","321",".1."].forEach((row,j)=>[...row].forEach((k,i)=>{g[k]&&pl(i-1,j-10,g[k])}));for(let[x,y,s]of[[4,-4,1],[-4,
-13,-1],[3,-13,1]])[".LLd","LLd.","d..."].forEach((row,j)=>[...row].forEach((k,i)=>{k!=="."&&pl(x+s*(i-(s<0,0)),y-1+j,k==="L"?"#7cc05a":"#3f8a3a")}))}}});let SLOTS2={neck:["scarf",
"bow","amulet","beard"],head:["plain","woolly","frost","santa","blue","grey","straw","party","tophat","miner","flowers","crown","none"],hand:["oak","crook","cane","flake","sprout",
"amethyst","moon"]},OPEN_TOP=["none","party","flowers","crown"],clothes=o=>{let l=String(o.outfit||"plain").split("+"),of=k=>l.find(x=>SLOTS2[k].includes(x));return{head:of("head")||
"plain",neck:of("neck"),hand:of("hand")}},OUTFITS=["plain","santa","frost","woolly"],HATS={grey:["#4a4852","#6b6975","#92909c","#bab8c4"],blue:["#1b2a5e","#263d86","#3559b5","#6f93\
e6"]},SABER=["#2f8fff","#9fd4ff"];function moai(d,look,o){let G=["#4a4944","#6d6b63","#8c8a80","#adaba0"];part(d,t=>{poly(t,[[14,15],[38,15],[39,26],[38,40],[34,47],[18,47],[14,40],
[13,26]],G[2]),poly(t,[[34,15],[38,15],[39,26],[38,40],[34,47],[30,47],[34,38]],G[1]),line(t,[[14,16],[13,26],[14,40]],G[3]),rect(t,10,25,4,11,G[1]),rect(t,38,25,4,11,G[0])}),rect(
d,15,21,22,3,G[3]),rect(d,15,24,9,4,G[0]),rect(d,28,24,9,4,G[0]);for(let x of[18,31])rect(d,x+look,25,3,2,WHITE),rect(d,x+1+look,25,1,2,INK);poly(d,[[25,22],[27,22],[30,35],[22,35]],
G[3]),line(d,[[28,23],[30,35],[22,35]],G[0]),rect(d,19,38,14,2,G[3]),rect(d,19,40,14,1,INK),rect(d,20,41,12,2,G[1]);for(let[x,y]of[[17,31],[34,33],[18,45],[24,18],[32,44]])put(d,x,
y,G[0])}let GOLD=["#a8721c","#e0a52a","#ffd45e","#fff0b8"],NEW_HATS={tophat(d,q,Q){let C=["#17141c","#2b2733","#453f52","#6f6880"],tube=Q([[15,23],[14,3],[38,3],[37,23]],[0,.25,.25,
0]);part(d,t=>{poly(t,Q([[7,22],[45,22],[46,25],[40,27],[12,27],[6,25]]),C[1]),line(t,Q([[8,22],[14,22]]),C[3]),line(t,Q([[12,26],[40,26]]),C[0])}),part(d,t=>{poly(t,tube,C[1]),poly(
t,Q([[32,3],[38,3],[37,23],[31,23]],[.25,.25,0,0]),C[0]),poly(t,Q([[16,4],[18,4],[19,18],[17,18]],[.25,.25,0,0]),C[2]),line(t,Q([[15,3],[37,3]],[.25,.25]),C[2]),poly(t,Q([[15,18],[
37,18],[37,22],[15,22]]),RED[1]),line(t,Q([[15,18],[30,18]]),RED[2])},tube)},straw(d,q,Q){let C=["#a87a2c","#d9a945","#f0cb6e","#fbe6a4"],dome=Q([[13,22],[15,13],[20,9],[32,9],[37,
13],[39,22]]);part(d,t=>{poly(t,Q([[2,25],[13,21],[39,21],[50,25],[46,28],[36,26],[16,26],[6,28]]),C[2]),line(t,Q([[6,28],[16,26],[36,26],[46,28]]),C[0]);for(let x=6;x<47;x+=4)put(
t,...q([x,24]),C[1]);for(let[x,y]of[[3,26],[49,26]])put(t,...q([x,y]),C[0])}),part(d,t=>{poly(t,dome,C[2]),poly(t,Q([[33,9],[37,13],[39,22],[34,22],[34,14]]),C[1]),line(t,Q([[16,15],
[20,10],[25,10]]),C[3]);for(let y=11;y<18;y+=2)for(let x=17+y%4;x<36;x+=4)put(t,...q([x,y]),C[1]);poly(t,Q([[14,18],[38,18],[39,21],[13,21]]),"#3a7fb8"),line(t,Q([[14,18],[30,18]]),
"#6cb3e0")},dome)},party(d,q,Q){let cone=Q([[15,23],[26,2],[37,23]],[0,.3,0]);part(d,t=>{poly(t,cone,"#3fa7a0");for(let y2=2;y2<24;y2++)for(let x2=14;x2<39;x2++){let[u,v]=q([x2,y2],
(23-y2)/70).map(Math.round),i=(v+oy)*100+u+ox;t[i]&&(t[i]=(x2+y2*1.4|0)%9<4?x2>28?"#d9992e":"#ffd45e":x2>28?"#8f3f9e":"#c25fd0")}},cone);let[x,y]=q([26,2],.3);part(d,t=>{ell(t,x,y,
3.6,3.2,"#fffaf2"),put(t,x+2,y+1,"#c6bfd0"),put(t,x-1,y+2,"#c6bfd0")}),part(d,t=>{for(let i=0;i<6;i++)ell(t,...q([15+i*4.4,23+i%2]),2.4,2,i%2?"#ff8fa3":"#ff5f6d")})},miner(d,q,Q,P){
let C=["#a8721c","#e0a52a","#ffc94a","#ffe9a0"],dome=Q([[11,22],[12,14],[18,8],[25,6],[33,8],[39,14],[41,22]]),[x,y]=q([26,14]),on=Math.max(0,Math.min(1,P.gem));part(d,t=>{poly(t,dome,
C[2]),poly(t,Q([[33,8],[39,14],[41,22],[35,22],[35,15]]),C[1]),line(t,Q([[14,15],[18,10],[23,8]]),C[3]);for(let z of[19,33])line(t,Q([[z,9],[z+(z<26?-2:2),20]]),C[1])},dome),part(d,
t=>{poly(t,Q([[7,22],[45,22],[46,25],[43,26],[9,26],[6,25]]),C[2]),line(t,Q([[9,26],[43,26]]),C[0]),line(t,Q([[8,22],[20,22]]),C[3])}),part(d,t=>{ell(t,x,y,5,5,"#6b6675"),ell(t,x,y,
3.4,3.4,mix("#7d7888","#ffd97a",on)),ell(t,x-.5,y-.5,1.8,1.8,mix("#9a94a5","#fffbe6",on))})},flowers(d,q){let F=[["#ff8fa3","#ffd45e"],["#ffffff","#ffb545"],["#b995f5","#ffe08a"],[
"#ffd45e","#c25a28"]];part(d,t=>{for(let x=11;x<42;x++)rect(t,...q([x,23+Math.round(1.5*Math.sin((x-11)/31*Math.PI))]),1,3,x%3?"#4f9a45":"#7cc05a")}),[12,19,26,33,40].forEach((x,i)=>part(
d,t=>{let[u,v]=q([x,23.5+1.5*Math.sin((x-11)/31*Math.PI)]).map(Math.round),[c,m]=F[i%4];rect(t,u-1,v-2,3,5,c),rect(t,u-2,v-1,5,3,c),rect(t,u,v,1,1,m),put(t,u-1,v,m),put(t,u,v-1,m)}))},
crown(d,q,Q){let rim=Q([[11,26],[10,14],[16,19],[19,12],[23,18],[26,10],[29,18],[33,12],[36,19],[42,14],[41,26]]);part(d,t=>{poly(t,rim,GOLD[1]),poly(t,Q([[33,12],[36,19],[42,14],[
41,26],[34,26]]),GOLD[0]),line(t,Q([[11,16],[12,22]]),GOLD[3]),line(t,Q([[19,14],[19,20]]),GOLD[2]),line(t,Q([[26,12],[26,18]]),GOLD[2]),poly(t,Q([[11,23],[41,23],[41,26],[11,26]]),
GOLD[2]),line(t,Q([[11,26],[41,26]]),GOLD[0])},rim);for(let[x,c,l]of[[17,"#3f8fd0","#b9ecfb"],[26,"#d62f3f","#ffb0ba"],[35,"#3f9b57","#c9f5a8"]]){let[u,v]=q([x,22]).map(Math.round);
rect(d,u-1,v-1,3,3,c),put(d,u-1,v-1,l)}}},NECK={scarf(d,g,c,P,f){let C=["#1f3a72","#3559b5","#5f86dc","#f3e3cf"],w=wave(f,48)-P.dx*.3,e2=Math.min(48+g/2,P.sit?46:48);part(d,t=>{poly(
t,[[31+c,41+g],[36+c,41+g],[38+c+w,e2],[33+c+w,e2]],C[1]),line(t,[[33+c+w,e2-3],[37+c+w,e2-3]],C[3]),line(t,[[33+c+w,e2],[38+c+w,e2]],C[3])});let band=[[12,37+g],[18,39+g],[26,40+g],
[34,39+g],[41,36+g],[41,40+g],[35,43+g],[26,44+g],[17,43+g],[12,41+g]];part(d,t=>{poly(t,band,C[1]),line(t,[[13,38+g],[19,40+g],[26,41+g]],C[2]),line(t,[[17,43+g],[26,44+g],[35,43+
g],[40,40+g]],C[0]);for(let x of[17,23,30,36])line(t,[[x+c,39+g],[x-1+c,43+g]],C[3])},band)},bow(d,g,c){let x=26+c,y=41+g;part(d,t=>{poly(t,[[x-1,y],[x-7,y-3],[x-7,y+3]],RED[2]),poly(
t,[[x+1,y],[x+7,y-3],[x+7,y+3]],RED[1]),line(t,[[x-7,y-3],[x-3,y-1]],RED[3]),rect(t,x-1,y-1,3,3,RED[2]),put(t,x-1,y-1,RED[3])})},amulet(d,g,c,P){let x=26+c,y=43+g,on=Math.max(.15,Math.
min(1,P.glow));[[12,37],[15,39],[18,40],[22,41],[30,41],[34,40],[37,39],[40,37]].forEach(([u,v],i)=>{rect(d,u+(i>1&&i<6?c:0),v+g,2,1,GOLD[2]),put(d,u+1+(i>1&&i<6?c:0),v+1+g,GOLD[0])}),
part(d,t=>{ell(t,x,y,3.4,3.4,GOLD[1]),line(t,[[x-2,y-2],[x,y-3]],GOLD[3]),ell(t,x,y,1.8,1.8,mix("#5b5560","#5fd0c0",on)),put(t,x-1,y-1,mix("#7d7888","#dffcf5",on))})}};function slivers(hat,top){
let near2=i=>[i-1,i+1,i-100,i+100,i-100-1,i-100+1,i+100-1,i+100+1].filter(j=>j>=0&&j<hat.length),islands=on=>{let id=new Int32Array(hat.length),size=[0];for(let s=0;s<hat.length;s++)
if(on(s)&&!id[s]){let n=size.length,q=[s];id[s]=n;for(let h=0;h<q.length;h++)for(let j of near2(q[h]))on(j)&&!id[j]&&(id[j]=n,q.push(j));size.push(q.length)}return{id,size}},cloth=i=>hat[i]&&
hat[i]!==INK,all=islands(cloth),seen=islands(i=>cloth(i)&&!top[i]),gone=[];for(let i=0;i<hat.length;i++)seen.id[i]&&seen.size[seen.id[i]]<18&&seen.size[seen.id[i]]<.6*all.size[all.
id[i]]&&gone.push(i);for(let i of gone)hat[i]=null;for(let i of gone)for(let j of near2(i))hat[j]===INK&&!near2(j).some(k=>cloth(k)&&!top[k])&&(hat[j]=null)}function bareTop(d,T,R,lava,P,f){
let g=Math.max(0,Math.min(1,P.glow)),high=7*g+.8*Math.sin(f*TAU/12)*g,lean2=1.4*Math.sin(f*TAU/16)-P.dx*.2;g>.15&&part(d,t=>{let y=19+T;poly(t,[[23,y],[23,y-high*.45],[25+lean2,y-high*
.75],[27+lean2*1.6,y-high-1],[29+lean2,y-high*.6],[31,y-high*.5],[30,y]],L0),poly(t,[[25,y],[25,y-high*.4],[27+lean2,y-high*.65],[29,y-high*.35],[29,y]],L1),line(t,[[27,y],[27+lean2*
.4,y-high*.3]],L2)});let top=[[13,27+T],[14,23+T],[18,20+T],[22,21+T],[24,18+T],[31,18+T],[34,20+T],[37,22+T],[39,27+T]];part(d,t=>{poly(t,top,R[2]),poly(t,[[13,27+T],[14,23+T],[18,
20+T],[21,21+T],[17,24+T],[16,27+T]],R[3]),poly(t,[[32,18+T],[34,20+T],[37,22+T],[39,27+T],[35,27+T],[34,23+T]],R[1]),line(t,[[18,20+T],[21,21+T]],R[4]),line(t,[[24,18+T],[26,18+T]],
R[4])}),rect(d,13,26+T,26,3,R[2]),rect(d,13,26+T,3,3,R[3]),rect(d,36,26+T,3,3,R[1]),rect(d,25,18+T,5,1,INK),rect(d,26,18+T,3,1,lava),line(d,[[27,19+T],[28,21+T],[30,22+T],[30,24+T]],
lava)}let ON_TOP=["party","flowers","crown"];function figure(d,P,o){P.hy>1.5&&ON_TOP.includes(P.hat||o.outfit)&&(P={...P,hy:1.5}),ox=25+Math.round(P.dx),oy=30+Math.round(P.dy);let tone=i=>mix(
mix(mix(ROCK[i],HOT[i],P.heat),"#6a6a70",P.cold*.5),CLAY[i],P.clay),R=[0,1,2,3,4].map(tone),lava=P.glow<=0?COLD:P.glow<1?mix(COLD,L1,P.glow):mix(L1,L2,P.glow-1),core=P.glow<1?mix(COLD,
L2,P.glow):mix(L2,WHITE,P.glow-1),r2=Math.round,by=r2(P.by),br=r2(P.br),tx=r2(P.tx),T=by+br,crack=(...ls)=>{for(let l of ls)line(d,l,lava);for(let l of ls)put(d,...l[l.length>>1],core)},
S=[[P.s0x,P.s0y],[P.s1x,P.s1y]],flat=Math.abs(P.s0x-P.s1x)>Math.abs(P.s0y-P.s1y),side=Math.sign(P.s0x-P.s1x)||1,pole=()=>{if(P.rod==="none")return;if(P.rod==="saber"){let[a2,b,c,e2]=[
P.s0x,P.s0y,P.s1x,P.s1y],n=Math.hypot(a2-c,b-e2)||1,u=(a2-c)/n,v=(b-e2)/n;if(P.power>2){let at=[...Array(Math.max(1,Math.round(n-7))).keys()].map(i=>[c+u*(7+i),e2+v*(7+i)]);for(let[
z,w,k]of[[1,4,SABER[0]],[0,2,SABER[1]]])for(let[x,y]of at)rect(d,Math.round(x)-z,Math.round(y)-z,w,w,k);for(let[x,y]of at)put(d,x,y,WHITE)}part(d,t=>{for(let i of[0,1])line(t,[[c+i*
Math.abs(v),e2+i*Math.abs(u)],[c+u*7+i*Math.abs(v),e2+v*7+i*Math.abs(u)]],i?"#7b8fa6":"#cfdbe8")});return}let look=STAFF[P.staff]||STAFF.plain,g=look.gem.map(c=>P.gem<1?mix("#5b556\
0",c,P.gem):mix(c,WHITE,(P.gem-1)*.7)),down=P.s0y>P.s1y?-1:1,pl=t=>(u,v,c)=>{flat?put(t,r2(P.s0x)-side*v,r2(P.s0y)+u,c):put(t,r2(P.s0x)+u,r2(P.s0y)+down*v,c)},stick=t=>{let[[a2,b],
[c,e2]]=S.map(p=>p.map(r2));if(poly(t,flat?[[a2,b-1],[a2,b+1],[c,e2+1],[c,e2-1]]:[[a2-1,b],[a2+1,b],[c+1,e2],[c-1,e2]],look.wood[1]),line(t,flat?[[a2,b-1],[c,e2-1]]:[[a2-1,b],[c-1,
e2]],look.wood[2]),look.stripe){let n=Math.max(Math.abs(c-a2),Math.abs(e2-b));for(let i=0;i<=n;i++)for(let w of[-1,0,1])pl2(t,lerp2(a2,c,i/n)+(flat?0:w),lerp2(b,e2,i/n)+(flat?w:0),
((i+w+60)/2.6|0)%2?look.stripe:w<0?"#d9cdd4":"#fff8f4")}},pl2=put,head=t=>{let pal={0:g[0],1:g[1],2:g[2],3:g[3],w:look.wood[1]},up=look.top,h=up.length,w=up[0].length>>1,q2=pl(t);up.
forEach((row,j)=>[...row].forEach((k,i)=>{pal[k]&&q2(i-w,j-h-1+(look.join||0),pal[k])}))};look.whole?part(d,t=>{stick(t),look.whole(pl(t),g)}):look.join?part(d,t=>{stick(t),head(t)}):
(part(d,stick),part(d,head))};flat&&!o.front&&pole();let legs=()=>{for(let[x,lx2,ly]of[[17,P.l1x,P.l1y],[29,P.l2x,P.l2y]]){if(o.sit){part(d,t=>{ell(t,x+2.5+lx2,43+ly,3.6,3.6,R[1]),
ell(t,x+2+lx2,42.5+ly,2,2,R[2])}),put(d,x+2+lx2,42+ly,lava);continue}let a2=r2(lx2),b=r2(ly),q2=r2(P.toe);part(d,t=>{poly(t,[[x+r2(a2/2),41+by],[x+5+r2(a2/2),41+by],[x+6+a2+Math.max(
0,q2),46+b],[x-1+a2+Math.min(0,q2),46+b]],R[1]),line(t,[[x+r2(a2/2),42+by],[x-1+a2+Math.min(0,q2),45+b]],R[3])})}};if(!o.sit&&!o.ball&&!(o.melt>.45)&&!P.moai&&legs(),o.melt&&o.melt<
.7){let g=sag(P,o.f||0),z=ease2(ramp(o.melt,0,.6)),[a2,b]=g.at(40,34),[u,v]=g.at(33,41);part(d,t=>{let x=lerp2(P.ax,u,z),y=lerp2(P.ay,v,z);for(let i of[-1,0,1])line(t,[[a2+i,b],[x+
i,y]],R[2]);rect(t,x-2,y-1,5,3,R[2]),rect(t,x-1,y-2,3,5,R[2])})}if(P.moai)moai(d,P.look,o);else if(o.melt){molten(d,P,R,lava,core,o.f||0);let g=sag(P,o.f||0),low=P.melt,n=low>.66||
o.eye==="shut";for(let[x,s]of[[21,0],[32,1]]){let[u2,v2]=g.at(x,31),y=lerp2(v2,43,low);n?(rect(d,u2-1,y,3,1,INK),put(d,u2-2,y+1,INK),put(d,u2+2,y+1,INK)):eye(d,r2(u2)-3,r2(y)-3,low>
.36?"half":o.eye,P.lx,P.ly,!!s,R[2])}let[u,v]=g.at(27,36);if(n)rect(d,u-1,lerp2(v+1,45,low),3,1,INK);else{let[mx,my,m]=MOUTH[o.mouth];art(d,r2(u)-2+mx,r2(v)-1+my,m,{k:INK,w:WHITE,r:L0})}}else if(o.
ball)boulder(d,o.ball[0],R,lava,core);else{let g=by,body=[[15,24+T],[37,24+T],[41,30+T],[41,36+g],[36,42+g],[28,44+g],[19,43+g],[12,38+g],[11,30+T]];part(d,t=>{poly(t,body,R[2]),poly(
t,[[12,28+T],[16,27+T],[15,36+g],[18,43+g],[12,38+g],[11,31+T]],R[3]),poly(t,[[36,42+g],[41,36+g],[41,29+T],[37,31+T],[37,37+g],[30,40+g],[24,43+g],[28,44+g]],R[1]),poly(t,[[19,43+
g],[24,40+g],[30,41+g],[28,44+g]],R[0])},body);let c=r2(P.tx/3);crack([[41,31+T],[38+c,32+T],[37+c,36+g],[34+c,37+g],[33+c,41+g]],[[37+c,36+g],[40,38+g]],[[11,34+g],[14+c,35+g],[15+
c,38+g],[18+c,39+g]],[[15+c,38+g],[14,40+g]],[[26,43+g],[26,41+g],[24,40+g]]),(P.bare||!P.hat&&(P.hy<-3||OPEN_TOP.includes(o.outfit)))&&!o.under&&!o.behindHat&&!P.band&&!(P.crown>.05)&&
bareTop(d,T,R,lava,P,o.f||0),o.sit&&legs();let fy=by+r2(P.br/2),lx2=P.lx,ly=P.ly;eye(d,18+tx,28+fy,o.eye,lx2,ly,!1,R[2]),eye(d,29+tx,28+fy,o.eye2||o.eye,lx2,ly,!0,R[2]);let[mx,my,m]=MOUTH[o.
mouth];art(d,25+tx+mx,35+fy+my,m,{k:INK,w:WHITE,r:L0});for(let x of[16,34]){let b=o.blush?3:2;rect(d,x+tx+(x<20?1:3-b),36+fy,b,o.blush||1,o.blush?"#ff8f5a":lava)}}NECK[o.neck]&&!o.
ball&&!o.melt&&NECK[o.neck](d,by,r2(P.tx/2),P,o.f||0);let arm=(x,y,u,v,light)=>part(d,t=>{u=r2(u),v=r2(v);for(let[i,j]of[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]])line(t,[[x+i-(x<26),y+
j-1],[u+i-1,v+j-1]],R[2]);rect(t,u-2,v-1,5,3,R[2]),rect(t,u-1,v-2,3,5,R[2]),line(t,[[u-1,v-2],[u+1,v-2]],light),put(t,r2((x*2+u)/3),r2((y*2+v)/3),lava)});o.front===1&&pole(),(o.ball||
o.melt>.5)&&(o.hold=2);let holding=()=>{if(o.hold!==2){if(o.hold){let slip=o.melt?ease2(ramp(o.melt,0,.5)):0,u=lerp2(P.s0x,P.s1x,P.grip+(.93-P.grip)*slip)+1,v=lerp2(P.s0y,P.s1y,P.grip+
(.93-P.grip)*slip);arm(...o.melt?sag(P,o.f||0).at(13,34):[13,34+by],u,v,R[4]),line(d,[[r2(u)-1,r2(v)],[r2(u)+1,r2(v)]],R[0])}else arm(13,33+by,P.bx,P.bz,R[4]);P.gloves&&glove(d,r2(
P.bx),r2(P.bz))}};flat&&o.front!==2&&holding();let raised=P.ay<30&&!o.behindHat,free=()=>{!o.ball&&!o.melt&&!P.moai&&arm(40,34+by,P.ax,P.ay,R[3]),P.gloves&&glove(d,r2(P.ax),r2(P.ay))};
if(raised||free(),o.under?.(d),P.crown>.05&&hollow(d,t=>{for(let[x,h,w,c]of[[18,6,1,0],[34,7,1,1],[22,11,1,1],[30,10,1,0],[26,15,2,2]]){let z=h*P.crown,y=27;z>2&&part(t,l=>{poly(l,
[[x-w,y],[x-w,y-z+w],[x,y-z],[x+w,y-z+w],[x+w,y]],["#7a4fc0","#9a6be0","#c39bff"][c]),line(l,[[x-w,y],[x-w,y-z+w]],"#ead9ff")})}}),o.behindHat?.(d),P.beard||o.neck==="beard"&&!o.ball&&
!o.melt){let y=by;part(d,t=>{poly(t,[[14,34+y],[22,33+y],[26,35+y],[30,33+y],[38,34+y],[36,41+y],[30,Math.min(47+y,45)],[26,Math.min(50+y,47)],[22,Math.min(46+y,45)],[16,41+y]],"#c\
9c6d2");for(let x of[19,24,28,33])line(t,[[x,38+y],[x+(x<26?2:-2),Math.min(45+y,45)]],"#9c99a8")});let[mx,my,m]=MOUTH[o.mouth];art(d,25+tx+mx,35+y+my,m,{k:INK,w:WHITE,r:L0})}P.band&&
(part(d,t=>{rect(t,13,24+T,27,3,RED[2]),rect(t,13,24+T,27,1,RED[3])}),part(d,t=>{line(t,[[41,25+T],[45,27+T+wave(o.f||0,4)],[48,26+T]],RED[2]),line(t,[[41,26+T],[44,30+T],[46,31+T+
wave(o.f||0,4)]],RED[1])}));let under=d;d=layer();let hatY=T+P.hy,q=([x,y],tip=0)=>[x+P.hx+P.tilt*(22-y)/9+P.tipx*tip,y+hatY+P.tilt*(x-26)/14+P.tipy*tip],Q=(pts,w=[])=>pts.map((p,i)=>q(
p,w[i])),hat_=P.hat||o.outfit;if(hat_!=="none")if(NEW_HATS[hat_])NEW_HATS[hat_](d,q,Q,P);else if(P.hat==="hood")part(d,t=>{let C=["#3b281e","#5c4030","#7a5842"];poly(t,[[9,41+by],[
9,27+T],[14,18+T],[22,12+T],[27,10+T],[34,14+T],[40,20+T],[43,28+T],[43,41+by],[39,41+by],[38,29+T],[34,25+T],[18,25+T],[14,29+T],[13,41+by]],C[1]),poly(t,[[34,14+T],[40,20+T],[43,
28+T],[43,41+by],[40,41+by],[40,28+T],[35,21+T]],C[0]),line(t,[[10,30+T],[15,19+T],[23,13+T]],C[2]),line(t,[[14,29+T],[18,25+T],[34,25+T],[38,29+T]],C[0])});else if(hat_==="santa"){
let cone=Q([[11,22],[14,14],[19,7],[26,3],[33,3],[40,7],[44,13],[45,18],[41,19],[39,14],[36,12],[38,17],[41,22]],[0,0,.1,.2,.4,.8,1,1,1,.9,.5,.1,0]);part(d,t=>{poly(t,cone,RED[2]),
poly(t,Q([[31,3],[40,7],[44,13],[45,18],[41,19],[39,14],[35,11],[38,17],[41,22],[33,22],[34,14],[31,9]],[.4,.8,1,1,1,.9,.5,.1,0,0,.1,.2]),RED[1]),line(t,Q([[14,18],[17,11],[21,7],[
26,5]],[0,0,.1,.2]),RED[3]),line(t,Q([[36,12],[33,10]],[.5,.3]),RED[0])},cone),part(d,t=>{poly(t,Q([[9,22],[43,22],[43,26],[9,26]]),"#f6f1ec");for(let i=0;i<7;i++){let[x2,y2]=q([10.5+
i*5.2,24+i%2*.8]);ell(t,x2,y2,3.6,3.2,"#f6f1ec")}for(let i=0;i<7;i++){let[x2,y2]=q([10.5+i*5.2,24+i%2*.8]);line(t,[[x2-2,y2+2],[x2+2,y2+2]],"#c6bfd0"),put(t,x2+1,y2,"#e2dbe2")}});let[
x,y]=q([44,20],1);part(d,t=>{ell(t,x,y,3.7,3.7,"#fffaf2"),line(t,[[x-1,y+3],[x+2,y+2]],"#c6bfd0"),put(t,x+3,y+1,"#c6bfd0"),put(t,x+1,y-1,"#e2dbe2")})}else if(hat_==="woolly"){let[px]=q(
[27,3],1),up=Math.max(-3,Math.min(3,P.tipy)),py=q([27,3])[1]+up/2;part(d,t=>{ell(t,px,py,4.6+up/8,4.2-up/5,"#f3e3cf");for(let[a2,b]of[[-2,1],[1,2],[2,-1],[-1,-2],[3,1]])put(t,px+a2,
py+b,"#cfb798")});for(let[x,s]of[[11,-1],[41,1]]){let[u,v]=q([x,28]);part(d,t=>{ell(t,u,v,3,4,WOOL[1]),line(t,[[u,v+4],[u+s,v+8]],"#f3e3cf")})}let dome=Q([[11,22],[12,14],[17,8],[23,
6],[31,6],[37,8],[41,14],[42,22]]);part(d,t=>{poly(t,dome,WOOL[1]);for(let[y,c]of[[10,"#f3e3cf"],[11,"#f3e3cf"],[14,HAT[2]],[15,HAT[2]],[16,HAT[2]]])for(let x=10;x<43;x++)put(t,...q(
[x,y+(y===14?x%2:0)]),c);for(let y=0;y<80;y++)for(let x=0;x<100;x++)t[y*100+x]&&x-ox-P.hx>34+(y-oy-hatY)*.12&&(t[y*100+x]=mix(t[y*100+x],"#0b2a30",.32))},dome),part(d,t=>{poly(t,Q(
[[9,20],[26,19],[44,20],[44,26],[26,25],[9,26]]),WOOL[2]);for(let x=10;x<44;x+=3){let[u,v]=q([x,20]).map(Math.round);rect(t,u,v,1,6,WOOL[0])}})}else{let HAT_=HATS[hat_]||HAT,BAND_=HATS[hat_]?
HAT_[0]:BAND,cold=hat_==="frost",brim=Q([[6,25],[14,21],[38,21],[46,25],[45,28],[36,26],[16,26],[8,28]]);cold&&part(d,t=>{for(let[x,h]of[[11,4],[15,2],[21,3],[33,2],[38,4],[42,3]])
line(t,[q([x,27]),q([x,27+h])],h>3?ICE[1]:ICE[2])}),part(d,t=>{poly(t,brim,HAT_[2]),poly(t,Q([[8,27],[16,25],[36,25],[45,27],[45,28],[36,27],[16,27],[8,28]]),HAT_[0]),line(t,Q([[8,
24],[14,22]]),HAT_[3])});let cone=Q([[12,21],[17,13],[22,6],[28,3],[33,3],[37,5],[41,8],[42,13],[39,14],[37,10],[34,10],[36,15],[40,21]],[0,0,.1,.3,.45,.7,1,1,1,.8,.5,0,0]);part(d,
t=>{poly(t,cone,HAT_[2]),poly(t,Q([[29,3],[37,5],[41,8],[42,13],[39,14],[37,9],[32,9],[33,15],[36,21],[39,21],[36,10]],[.3,.7,1,1,1,.8,.4,0,0,0,.5]),HAT_[1]),line(t,Q([[15,18],[18,
12],[23,6],[28,4]],[0,0,.1,.3]),HAT_[3]),poly(t,Q([[13,18],[39,18],[40,21],[12,21]]),cold?"#234a6b":BAND_)},cone);let base=cold?"#234a6b":BAND,lit=hat_==="grey"?HAT_[1]:cold?ICE[2]:
RUNE,rune=P.glow<1?mix(base,lit,Math.max(.25,P.glow)):mix(lit,"#fff0c0",P.glow-1);if([[16,19],[17,20],[20,20],[21,19],[24,19],[25,20],[28,20],[29,19],[32,19],[33,20]].forEach(p=>put(
d,...q(p),rune)),hat_==="blue")for(let[x,y,n]of[[21,13,1],[32,16,1],[27,8,1],[18,16,0],[36,12,0]])star(d,...q([x,y]).map(Math.round),n,"#ffe08a");if(cold){let lay=(pts,w)=>part(d,t=>{
for(let i=0;i<pts.length;i++){let[x,y,a2]=pts[i],[u,v]=q([x,y],w[i]);ell(t,u,v,a2,a2*.62,SNOW)}for(let i=0;i<pts.length;i++){let[x,y,a2]=pts[i],[u,v]=q([x,y],w[i]);line(t,[[u-a2/2,
v+a2*.5],[u+a2/2,v+a2*.5]],SHADE)}});lay([[22,7,2.4],[26,4,3.2],[31,3,3.4],[36,4,2.6]],[.1,.2,.4,.7]),lay([[9,24,2.6],[13,22,3]],[0,0]),lay([[38,22,3],[43,24,2.6]],[0,0])}}let hat=d;
d=layer(),raised&&free(),(o.front===2||!flat&&!o.front)&&pole(),(!flat||o.front===2)&&holding(),slivers(hat,d);for(let i=0;i<d.length;i++){let c=d[i]||hat[i];c&&(under[i]=c)}ox=25,
oy=30}function boulder(d,a2,R,lava,core){let at=(z,b)=>[26+Math.cos(a2+b)*z,34.5+Math.sin(a2+b)*z];part(d,t=>{ell(t,26,34.5,13,12.5,R[1]),ell(t,25,34.5-1,11.5,11,R[2]);for(let b of[
0,1.7,3.3,4.9]){let[x,y]=at(11,b);rect(t,x-1,y-1,3,3,R[1])}line(t,[[17,34.5+1],[18,34.5-5],[21,34.5-8]],R[4])});for(let b of[.5,2.4,4.1])line(d,[at(12,b),at(9,b+.15),at(8,b-.2),at(
5,b)],lava),put(d,...at(8,b-.2),core);for(let s of[-.42,.42]){let[x,y]=at(6.5,-1.57+s);rect(d,x-1,y,4,1,INK),put(d,x-1,y-1,INK),put(d,x+2,y-1,INK)}}let EDGE=[[0,15,37],[.3,11,41],[
.6,11.6,41],[.7,12,40],[.9,16,36],[1,19,28]],sag=(P,f)=>{let k=P.melt,soft=v=>ease2(ramp(k*1.35-(P.rise?v:1-v)*.35,0,1)),top=lerp2(24,37,k),foot=lerp2(44,47,ramp(k,0,.3)),wob=arc(k)*
1.3+(k>.9?.4:0),side=v=>{let i=0;for(;i<EDGE.length-2&&v>EDGE[i+1][0];)i++;let[a2,l,r2]=EDGE[i],[b,l2,r22]=EDGE[i+1],t=ramp(v,a2,b),m=soft(v),h=Math.sqrt(Math.max(0,1-(1-v)**2))*(v>
.94?23.6:25);return[lerp2(lerp2(l,l2,t),26-h-1,m)+wob*Math.sin(v*9+f*.45),lerp2(lerp2(r2,r22,t),26+h+1,m)+wob*Math.sin(v*8+2-f*.4)]};return{k,top,foot,side,at:(x,y)=>{let v=Math.max(
0,Math.min(1,(y-24)/20)),i=0;for(;i<EDGE.length-2&&v>EDGE[i+1][0];)i++;let[a2,l,r2]=EDGE[i],[b,l2,r22]=EDGE[i+1],t=ramp(v,a2,b),L=lerp2(l,l2,t),Z=lerp2(r2,r22,t),[q,w]=side(v);return[
q+Math.max(0,Math.min(1,(x-L)/(Z-L)))*(w-q),lerp2(top,foot,v)]},soft}};function molten(d,P,R,lava,core,f){let{k,top,foot,side,at,soft}=sag(P,f),a2=Math.round(top),b=Math.round(foot);
part(d,t=>{for(let y=a2;y<=b;y++){let v=(y-top)/(foot-top),[l,r2]=side(Math.max(0,Math.min(1,v))),m=soft(Math.max(0,v)),n=r2-l;for(let x=Math.round(l);x<=Math.round(r2);x++){let u=(x-
l)/n;put(t,x,y,mix(u<.16+.1*m?R[3]:u>.84-.06*m||v>.92?R[1]:R[2],v<.5&&u>.2&&u<.75?L2:L1,m*.95))}}});for(let c of[[[41,31],[38,32],[37,36],[34,37],[33,41]],[[11,34],[14,35],[15,38],
[18,39]],[[26,43],[26,41],[24,40]]])if(k<.75){let q=c.map(p=>at(...p));line(d,q,lava),put(d,...q[2],core)}for(let i=0;i<4;i++){let u=[17,23,30,35][i],q=(f*.7+i*5)%14/14;if(k>.08&&k<
.85){let[x,y]=at(u,26+q*17);rect(d,x,y,2,2,L2),put(d,x,y-1,L1)}}}let grow=(d,k,x,y,fn)=>{let[a2,b]=Array.isArray(k)?k:[k,k];if(a2>=1&&b>=1)return fn(d);if(a2<.08||b<.08)return;let t=layer();
fn(t);let cx2=Math.round(x)+ox,cy2=Math.round(y)+oy;for(let v=0;v<80;v++)for(let u=0;u<100;u++){let p=Math.round(cx2+(u-cx2)/Math.min(1,a2)),q=Math.round(cy2+(v-cy2)/Math.min(1,b)),
c=p>=0&&q>=0&&p<100&&q<80&&t[q*100+p];c&&(d[v*100+u]=c)}},pieces2=(d,t,k,free)=>{let seen=new Uint8Array(8e3);for(let s=0;s<t.length;s++)if(t[s]&&!seen[s]){let q=[s];seen[s]=1;let l=100,
r2=0,b=0;for(let h=0;h<q.length;h++){let x=q[h]%100,y=q[h]/100|0;l=Math.min(l,x),r2=Math.max(r2,x),b=Math.max(b,y);for(let v=y-1;v<y+2;v++)for(let u=x-1;u<x+2;u++){let i=v*100+u;u>=
0&&v>=0&&u<100&&v<80&&t[i]&&!seen[i]&&(seen[i]=1,q.push(i))}}let mine=new Set(q),m=(l+r2)/2,w=Math.ceil((r2-l)/2*k),top=Math.min(...q)/100|0;for(let y=b-Math.ceil((b-top)*k);y<=b;y++)
for(let x=Math.round(m-w);x<=m+w;x++){let i=Math.round(b+(y-b)/k)*100+Math.round(m+(x-m)/k),j=y*100+x;mine.has(i)&&!(free&&d[j])&&(d[j]=t[i])}}},ground=(d,fn,y=77)=>{let t=layer();
fn(t);for(let i=0;i<100*(y+1);i++)t[i]&&(d[i]=t[i])},star=(d,x,y,n,c=GEM[2])=>{for(let i=-n;i<=n;i++)put(d,x+i,y,c),put(d,x,y+i,c);put(d,x,y,WHITE)},heart=(d,x,y,c)=>art(d,x-2,y-2,
["#.#.","###.","###.",".#.."].map(s=>s),{"#":c}),bigHeart=(d,x,y,c)=>art(d,x-3,y-3,[".##.##.","#######","#######",".#####.","..###..","...#..."],{"#":c}),embers=(d,f,x,y,n=5,up=18,w=5,every=24,a2=-1e9,b=1e9)=>{
for(let i=0;i<n;i++){let p=(f+i*every/n)%every,k=p/every;f-p<a2||f-p>b||put(d,x+(hash(i)-.5)*w*2+Math.sin(k*5+i*2)*2,y-k*up,k>.75?L0:EMBER[i%3])}},smoke=(d,f,x,y,n=3,a2=-1e9,b=1e9)=>{
for(let i=0;i<n;i++){let p=(f+i*24/n)%24,k=p/24;if(f-p<a2||f-p>b)continue;let z=k<.55?1+k*3:.4+2.3*(1-k)/.45;ell(d,x+Math.sin(k*4+i)*2,y-k*15,z,z,k>.6?"#3a3742":"#5d5967")}},flare=(d,P,f,n=1)=>{
let[x,y]=gemAt(P);for(let i=0;i<6;i++){let a2=i*TAU/6+.5,k=6+(f+i*2)%6*n;put(d,x+Math.cos(a2)*k,y+Math.sin(a2)*k,i%2?L2:GEM[2])}},zz=(d,f,x,y)=>{for(let o of[0,24]){let k=(f+o)%48;
k<42&&art(d,x+k/7+Math.sin(k/6)*1.5,y-k/4,k>20?["####","..#.",".#..","####"]:["###",".#.","###"],{"#":k>32?"#7a5a4a":"#ffd9a0"})}},dust=(d,k,x,y=47)=>{if(k>=0&&k<6)for(let s of[-1,
1])put(d,x+s*(8+k*2),y-k/2,"#8a8494"),put(d,x+s*(6+k*2),y-1-k/3,"#6b6675")},bubble=(d,x,y,w,h,draw2,k=1)=>grow(d,k,x+2,y+h+2,d2=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(t,x,y+1,
w,h-2,PAPER),rect(t,x+2,y+h,3,1,PAPER),put(t,x+2,y+h+1,PAPER)}),draw2?.(x,y,d2)}),bubbleR=(d,x,y,w,h,draw2,k=1)=>grow(d,k,x+w-3,y+h+2,d2=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(
t,x,y+1,w,h-2,PAPER),rect(t,x+w-5,y+h,3,1,PAPER),put(t,x+w-3,y+h+1,PAPER)}),draw2?.(x,y,d2)}),confetti=(d,f,x,y,k0,c)=>{let k=f-k0;if(!(k<0||k>16)){for(let i=0;i<12;i++){let a2=i*TAU/
12,z=Math.sqrt(k)*3.4;put(d,x+Math.cos(a2)*z,y+Math.sin(a2)*z*.85+k*k*.025,k>12?L0:i%2?c:GEM[2]),k<12&&put(d,x+Math.cos(a2)*z*.6,y+Math.sin(a2)*z*.5,k<6?GEM[3]:c)}k<2&&star(d,x,y,2)}},
hexRock=(d,x,y,w=3,top=ROCK[3],h=5,hot=0)=>part(d,t=>{if(rect(t,x-w,y-h,w*2+1,h+1,ROCK[1]),rect(t,x-w,y-h,w,h+1,ROCK[2]),rect(t,x-w+1,y-h-1,w*2-1,2,top),hot)for(let j=1;j<h;j+=2)put(
t,x+(j%4>1?1:0),y-j,L1)}),bowl=(d,deep)=>{part(d,t=>{ell(t,26,24.4,12,3.6,ROCK[3]),line(t,[[15,24],[18,22],[26,21],[33,22]],ROCK[4])}),ell(d,26,24.6,9.6,2.3,"#1d1418"),ell(d,26,25.4,
7,1.2,deep)},hollow=(d,fn)=>{let t=layer();fn(t);for(let v=0;v<80;v++)for(let u=0;u<100;u++){let c=t[v*100+u],g=u-ox-26,lip=Math.abs(g)<9.6?24.6+2.3*Math.sqrt(1-(g/9.6)**2):22;c&&v-
oy<=lip&&(d[v*100+u]=c)}},ITEMS={book:(d,x,y)=>part(d,t=>{rect(t,x-4,y-9,8,10,"#8a3b22"),rect(t,x+3,y-8,1,8,PAPER),rect(t,x-4,y-9,1,10,"#c8683a"),put(t,x-1,y-6,L2),put(t,x,y-5,L2),
put(t,x+1,y-4,L2),put(t,x-1,y-4,L2),put(t,x+1,y-6,L2)}),glass:(d,x,y)=>part(d,t=>{line(t,[[x,y-4],[x,y]],WOOD[1]),line(t,[[x+1,y-4],[x+1,y]],WOOD[1]),ell(t,x+.5,y-9,4.5,4.5,GEM[1]),
ell(t,x+.5,y-9,3,3,"#a8dcea"),put(t,x-1,y-11,WHITE),put(t,x-1,y-10,WHITE)}),scroll:(d,x,y)=>part(d,t=>{rect(t,x-2,y-9,5,10,PAPER),rect(t,x-3,y-9,7,2,"#c9ad7f"),rect(t,x-3,y-1,7,2,"\
#c9ad7f"),put(t,x,y-5,L0),put(t,x+1,y-5,L0)}),mug:(d,x,y,f=0)=>{part(d,t=>{rect(t,x-3,y-6,6,7,"#7b8fa6"),rect(t,x-3,y-6,1,7,"#a9bccf"),rect(t,x+3,y-4,2,1,"#7b8fa6"),rect(t,x+4,y-4,
1,3,"#7b8fa6"),rect(t,x+3,y-2,2,1,"#7b8fa6"),rect(t,x-2,y-6,4,1,L1)}),put(d,x-1+(f%12<6),y-9,L2),put(d,x+1-(f%12<6),y-11,L1)},marsh:(d,x,y,f=0,brown=0)=>part(d,t=>{line(t,[[x,y-5],
[x,y]],WOOD[2]),rect(t,x-1,y-10,4,5,mix("#fff6ea","#a8642c",brown)),put(t,x-1,y-10,WHITE)}),stick:(d,x,y)=>part(d,t=>line(t,[[x,y-9],[x,y]],WOOD[2])),cake:(d,x,y,f=0,bites=0,lit=1)=>{
part(d,t=>{rect(t,x-6,y,13,1,"#a9bccf");let w=11-bites*3;if(w>0){rect(t,x-5,y-6,w,6,"#8a4a2c"),rect(t,x-5,y-6,w,2,"#ffd9e0"),rect(t,x-5,y-3,w,1,L2);for(let i=1;i<w;i+=3)put(t,x-5+i,
y-4,"#ffd9e0")}bites||rect(t,x,y-10,1,4,"#8fe3d6")}),lit&&!bites&&(put(d,x,y-12,L2),put(d,x+(f%6<3?0:1),y-13,L1),put(d,x,y-11,GEM[3]))},plate:(d,x,y)=>ITEMS.cake(d,x,y,0,4),star:(d,x,y)=>part(
d,t=>art(t,x-4,y-8,["....#....","....#....","...###...","#########",".#######.","..#####..","..##.##..",".##...##."],{"#":L2})),gift:(d,x,y)=>part(d,t=>{rect(t,x-4,y-7,9,8,"#d4531f"),
rect(t,x,y-7,1,8,GEM[2]),rect(t,x-4,y-5,9,1,GEM[2]);for(let i of[-2,-1,1,2])put(t,x+i,y-8-(Math.abs(i)>1),GEM[2])}),shroom:(d,x,y)=>part(d,t=>{rect(t,x-1,y-3,3,4,PAPER),ell(t,x,y-5,
5,3.4,"#5fd0c0"),put(t,x-2,y-6,WHITE),put(t,x+2,y-5,WHITE),put(t,x,y-7,WHITE)}),pebble:(d,x,y,f=0,awake=0)=>{part(d,t=>{poly(t,[[x-3,y-6],[x+3,y-6],[x+5,y-3],[x+4,y],[x-4,y],[x-5,y-
3]],ROCK[2]),line(t,[[x-3,y-6],[x-5,y-3]],ROCK[4]),line(t,[[x+4,y],[x+5,y-3]],ROCK[1])}),put(d,x+3,y-1,L1),put(d,x+2,y,L1);for(let i of[-2,1])awake?(rect(d,x+i,y-4,2,2,INK),put(d,x+
i,y-4,WHITE)):rect(d,x+i,y-3,2,1,INK)}},FINDS=["shroom","mug","gift","pebble","scroll","marsh","cake","star"],KIDS={chip:{c:ROCK,w:5,h:7,top:(t,x,y)=>{rect(t,x-4,y,8,1,HAT[2]),rect(
t,x-2,y-3,4,3,HAT[2]),rect(t,x,y-5,2,2,HAT[1])}},moss:{c:["#2f3a33","#46544a","#5f7163","#7d9180","#9db39f"],w:5,h:6,top:(t,x,y)=>{rect(t,x-4,y,9,2,"#5fae4a"),put(t,x-3,y+2,"#5fae4\
a"),put(t,x+3,y+2,"#5fae4a"),line(t,[[x,y-1],[x,y-3]],"#3f8038"),put(t,x-1,y-4,"#8fd86a"),put(t,x+1,y-3,"#8fd86a")}},spark:{c:["#1c1a22","#2b2832","#3a3643","#514c5c","#6b6578"],w:4,
h:6,hot:1,top:(t,x,y,f)=>{let k=f%6<3;rect(t,x-1,y-2,3,2,L1),put(t,x+(k?0:1),y-3,L2),put(t,x+(k?1:0),y-4,L0)}},geode:{c:["#3b3150","#544872","#6f6194","#8f82b4","#b0a4d0"],w:5,h:6,
top:(t,x,y)=>{for(let[i,h,c]of[[-3,2,"#9a6be0"],[-1,4,"#c39bff"],[1,3,"#9a6be0"],[3,2,"#c39bff"]])line(t,[[x+i,y],[x+i,y-h]],c)}},sandy:{c:["#6e4f34","#94704a","#bd9463","#dab684",
"#f0d4a8"],w:4,h:8,top:(t,x,y)=>{rect(t,x-3,y-1,7,2,L2),rect(t,x-4,y+1,9,1,"#ee9a27")}},slate:{c:["#26384a","#38536b","#4d7190","#6e95b3","#97bcd6"],w:6,h:5,top:(t,x,y)=>{rect(t,x-
2,y-1,4,1,"#4d7190")}}},CREW=Object.keys(KIDS);function kid(d,x,y,kind,f=0,{job,hop=0,face:face2=0,mood,gear}={}){let{c,w,h,top,hot}=KIDS[kind];x=Math.round(x),y=Math.round(y-hop);
let step=job==="walk"||job==="carry"||job==="star"?f%6<3:0,busy=job==="hammer"&&f%8<3?1:0,b=y-1+busy,up=Math.round(b-h);part(d,t=>{rect(t,x-3,y-(step?1:0)-(hop?-1:0),2,1,c[1]),rect(
t,x+2,y-(step?0:1)+(hop?1:0),2,1,c[1]),poly(t,[[x-w+2,up],[x+w-2,up],[x+w,up+3],[x+w-1,b],[x-w+1,b],[x-w,up+3]],c[2]),line(t,[[x-w+2,up],[x-w,up+3]],c[4]),line(t,[[x+w,up+3],[x+w-1,
b]],c[1]),top(t,x,up,f)}),hot&&(put(d,x-3,b-1,L1),put(d,x+3,b-2,L1),put(d,x+2,b-1,L2));let ey=up+(h>6?4:3),blink=f%41<2;for(let i of[-2,1])mood==="happy"?(put(d,x+i+face2,ey,INK),put(
d,x+i+1+face2,ey,INK),put(d,x+i+face2+(i<0?-1:2),ey+1,INK)):blink?rect(d,x+i+face2,ey+1,2,1,INK):(rect(d,x+i+face2,ey,2,2,INK),put(d,x+i+face2+(face2>0?1:0),ey,WHITE));let lid=up-(kind===
"slate"?2:5);if(gear&&part(d,t=>{if(gear==="fedora")rect(t,x-6,up-1,13,1,"#7a5232"),rect(t,x-3,up-5,7,4,"#96683f"),rect(t,x-3,up-2,7,1,"#3b281e"),put(t,x,up-5,"#7a5232");else if(gear===
"crown"){rect(t,x-3,up-3,7,2,L2);for(let i of[-3,0,3])put(t,x+i,up-4,L2);put(t,x,up-3,CANDY)}else gear==="helm"?(rect(t,x-4,up-3,9,4,"#a9bccf"),rect(t,x-4,up-3,9,1,"#e3edf6"),rect(
t,x,up-7,2,4,CANDY)):gear==="blanket"&&poly(t,[[x-6,y],[x-6,up+1],[x-2,up-2],[x+2,up-2],[x+6,up+1],[x+6,y],[x+5,y],[x+5,up+1],[x-5,up+1],[x-5,y]],"#f1ece6")}),job==="star"&&ITEMS.star(
d,x,lid-1,f),job==="carry"&&part(d,t=>{rect(t,x-3,lid-4,7,4,L2),rect(t,x-3,lid-4,7,1,"#ffe9b0"),rect(t,x-1,lid-2,3,1,INK)}),job==="hammer"){let s=face2<0?-1:1,hit=f%8<3;part(d,t=>{
line(t,hit?[[x+s*w,b-2],[x+s*(w+4),b-2]]:[[x+s*w,b-3],[x+s*(w+2),b-8]],WOOD[2]),rect(t,x+s*(w+(hit?4:2))-1,hit?b-3:b-10,3,hit?4:3,"#a9bccf")}),hit&&(put(d,x+s*(w+6),b-2,L2),put(d,x+
s*(w+5),b-5-f%8,L1))}if(job==="read"){part(d,t=>{rect(t,x-4,b-2,9,4,PAPER)});for(let i=0;i<2;i++)rect(d,x-3,b-1+i*2,3+(f>>2)%4,1,i?"#b39a80":L0)}if(job==="think")for(let i=0;i<3;i++)
(f>>2)%4>i&&put(d,x+w+1+i*2,up-1-i,GEM[2])}let pull=(a2,k,P)=>{let lift=bump(k,.1,.42,.62,.86),up=bump(k,.02,.4,.6,.95),out=ease2(ramp(k,.3,.95)),[tx,ty]=a2.at;Object.assign(P,{hy:P.
hy-8*lift,tilt:P.tilt-1.2*lift,ax:lerp2(P.ax,42,up),ay:lerp2(P.ay,23,up)});let x=lerp2(33,tx,out),y=lerp2(29,ty,out)-2*arc(out);if(a2.fist){let on=ease2(ramp(k,.36,.6));P.ax=lerp2(
P.ax,x+MUG,on),P.ay=lerp2(P.ay,y-3,on)}return{x,y,under:k<.62,k}},walkFeet=(f,v,n,lift)=>{let foot=k=>{k=(k%n+n)%n;let h=n/2;return k<h?[v*(h/2-k),0]:[v*(-h/2+(k-h)*1),-lift*arc((k-
h+.5)/h)]},[a2,b]=foot(f),[c,e2]=foot(f+n/2);return[a2,b,c,e2]},gait=(f,dir,v,n,lift)=>{let[a2,b,c,e2]=walkFeet(f,v,n,lift),up=f%(n/2)/(n/2),swing=Math.sin(TAU*f/n),left=dir<0;return{
l1x:a2*dir,l1y:b,l2x:c*dir,l2y:e2,toe:2*dir,tx:left?-2:4,lx:1.4*dir,br:up<.3?1:0,dy:up>.35&&up<.85?-1:0,tilt:-dir*.8,tipx:-2*dir,tipy:up<.5?0:1,ax:43-a2*dir*.5,ay:38,grip:.72,...left?
staff(-6+swing,up<.4?0:-2,-2):staff(-3+swing,up<.4?0:-2,1)}},A={},add=(id,group,name,def)=>{A[id]={group,name,len:48,...def}},open=P=>ease2(Math.min(ramp(P._.age,0,7),ramp(P._.left,
0,7)));add("idle","Waiting","Breathes",{pose:f=>({track:1,br:wave(f,2)>.2?1:0,tipy:wave(f,2,-.1)>.2?1:0,glow:1+.35*wave(f,1),gem:1+.2*wave(f,1,.3)})}),add("sway","Waiting","Hums a \
tune",{pose:f=>({track:1,tilt:wave(f),tipx:2.4*wave(f,1,-.1),hx:wave(f),br:wave(f,2)>0?1:0,l2y:f%12<4?-1:0,mouth:"dot",eye:f<30?"happy":"open"}),fx:(d,f)=>{let k=f%24;k<20&&art(d,45+
k/5+wave(k,4),22-k/1.8,[".##",".#.",".#.","##.","##."],{"#":k>14?L0:f<24?L2:L1})}}),add("stars","Waiting","Watches the stars",{pose:f=>({lx:-1.4*flip(f,24),ly:-1,tilt:-flip(f,24,7),
tipx:-flip(f,24,9),br:wave(f,2)>.2?1:0,mouth:f%24>8?"smile":"o"}),fx:(d,f)=>{for(let[x,y,t]of[[48,2,0],[55,10,14],[-6,-4,26],[14,-12,36],[-11,8,8]]){let k=(f+t)%48;k<22&&star(d,x,y,
k>5&&k<15?2:k>2&&k<19?1:0)}}}),add("hatslip","Small moments","Hat slips down",{once:1,pose:f=>({hy:f<34?7*ease2(ramp(f,4,9))-1.5*arc(ramp(f,9,13)):7-8*ease2(ramp(f,34,38))+ease2(ramp(
f,40,43)),tilt:f>14&&f<28?wave(f,6):0,tipy:f>8&&f<13?2:0,ax:lerp2(43,42,bump(f,26,31,40,46)),ay:39-12*bump(f,26,31,40,46)-3*bump(f,34,38,40,46),mouth:f>8&&f<36?"o":"smile",eye:f<7?
"wide":f>37&&f<45?"happy":"open"})}),add("relight","Small moments","Relights the crystal",{once:1,pose:f=>{let hit=[22,31].map(s=>f>=s&&f<s+7?f-s:-1).find(k=>k>=0)??-1,on=f>34;return{
...staff(0,hit<0?0:hit<4?-2*hit:hit<5?1:0),br:hit>3?1:0,gem:f<3?1:f<10?f%3?.15:.8:on?1.9-.9*ramp(f,38,47):.1,tx:f>6&&f<42?-2:0,lx:f>6&&f<42?-1:0,ly:f>6&&f<42?-1:0,eye:f>9&&f<16?"wi\
de":f>21&&f<35?"cross":f>37?"happy":"open",mouth:f>9&&f<20?"o":f>19&&f<35?"flat":"smile"}},fx:(d,f,P)=>{let[x,y]=gemAt(P);smoke(d,f,x,y-3,1,10,13),dust(d,f-26,8),dust(d,f-35,8),f>34&&
f<44&&flare(d,P,f-34,1)}}),add("chip","Small moments","Loses a chip",{once:1,pose:f=>({lx:f>8&&f<40?1.6:0,ly:f>8&&f<30?1:0,tx:2*bump(f,8,12,38,44),ax:43+2*bump(f,16,20,24,30)-3*bump(
f,26,31,36,42),ay:39+5*bump(f,16,20,22,28)-4*bump(f,26,31,36,42),by:2*bump(f,15,19,22,27),mouth:f>6&&f<30?"o":f>31&&f<44?"grin":"smile",eye:f>5&&f<16?"wide":f>33&&f<44?"happy":"ope\
n"}),fx:(d,f)=>{if(f<4||f>32)return;let x=43,y;if(f<10?y=32+(f-4)**2*.42:f<13?y=46-3*arc((f-10)/3):y=46,x+=Math.min(4,(f-4)*.7),f>20){let k=ease2(ramp(f,20,32));x=lerp2(47,41,k),y=
lerp2(46,34,k)}part(d,t=>{rect(t,x-1,y-1,3,2,ROCK[3]),put(t,x,y,L1)}),f>30&&star(d,41,34,2)}}),add("yawn","Small moments","Yawns",{once:1,pose:f=>{let k=bump(f,6,14,30,40);return{br:-2*
k,tipy:-2*k,ax:43+4*k,ay:39-15*k,eye:f>7&&f<38?"shut":"half",mouth:f>9&&f<34?"yawn":"flat",glow:1-.4*k}},fx:(d,f)=>{f>16&&f<34&&put(d,38,33+(f-16)/4,"#a8dcea")}}),add("firefly","Sm\
all moments","Follows a spark",{once:1,pose:f=>{let a2=TAU*f/40;return{tx:3*Math.cos(a2)*bump(f,2,6,38,44),lx:1.8*Math.cos(a2),ly:Math.sin(a2),tilt:Math.cos(a2),mouth:f>38?"smile":
"o",eye:f>40?"happy":"open",gem:1+(f>38?.6:0)}},fx:(d,f,P)=>{let a2=TAU*f/40,[gx,gy]=gemAt(P),k=ease2(ramp(f,32,40)),j=1-ease2(ramp(f,0,6)),m=Math.max(k,j);if(f<41){let x=lerp2(26+
27*Math.cos(a2),gx,m),y=lerp2(18+17*Math.sin(a2),gy,m);star(d,x,y,1,L2),put(d,x-2*Math.sin(a2)*-1,y-2*Math.cos(a2),L1)}}}),add("load","Loading a model","Raises basalt columns",{pose:f=>{
let t=f%12,hit=f<36?t<7?-5*ease2(t/6):t<9?1:0:0;return{...staff(0,hit,0),br:t>6&&t<9&&f<36?1:0,dy:0,tx:2,lx:1.6,ly:f>36?0:1,mouth:f>36?"smile":"flat",gem:1+(f<36&&t>6?.8:0),ay:37,ax:44}},
bg:(d,f)=>{[[62,11],[56,17],[50,9]].forEach(([x,h],i)=>{let s=i*12+7,k=f<42?ease2(ramp(f,s,s+5)):1-ease2(ramp(f,42,47));k>.02&&hexRock(d,x,46,2,f-s<9?L1:ROCK[4],Math.max(1,Math.round(
h*k)),1)})},fx:(d,f)=>{f<36&&dust(d,f%12-7,8)}}),add("charge","Loading a model","Warms up",{pose:f=>({glow:f<40?.1+1.7*ramp(f,2,34):1.8-1.7*ramp(f,40,47),heat:.5*bump(f,14,34,40,47),
gem:.2+1.6*bump(f,6,34,40,47),br:f>22&&f<40?f%4<2?0:-1:0,eye:f<38?"shut":"open",mouth:"flat",tipy:-2*bump(f,24,34,40,47),ax:41,ay:38}),fx:(d,f)=>{embers(d,f,26,46,7,14,17,24,17,30)}}),
add("think","Thinking","Sparks go round",{pose:f=>({lx:1.3*Math.cos(TAU*f/24),ly:-1,mouth:"flat",ax:34,ay:40,br:wave(f,2)>.2?1:0,gem:1.2,glow:1+.5*wave(f,2),tilt:.5*wave(f),tipx:wave(
f)}),fx:(d,f,P)=>{let[x,y]=gemAt(P);for(let i=0;i<3;i++){let a2=TAU*(f/24+i/3);for(let j=0;j<3;j++)put(d,x+Math.cos(a2-j*.28)*9,y+Math.sin(a2-j*.28)*5,[GEM[3],L2,L1][j])}}}),add("p\
onder","Thinking","Thinks out loud",{pose:f=>({ax:32+wave(f,4),ay:41,lx:f<24?1.6:-1.6,ly:-1,tx:-flip(f,24,6),tilt:-.8*flip(f,24,7),mouth:"side",eye:"open"}),fx:(d,f)=>bubble(d,45,6,
15,8,(x,y,d2)=>{for(let i=0;i<3;i++)rect(d2,x+3+i*4,y+3-(Math.floor(f/6)%4===i?1:0),2,2,Math.floor(f/6)%4===i?L1:"#b39a80")})}),add("deep","Thinking","Thinks it through",{pose:f=>({
sit:1,by:2,eye:"shut",mouth:"flat",dy:-5+1.4*wave(f),...staff(-2,3-1.4*wave(f)),hold:0,bx:15,bz:42,ax:38,ay:42,tipy:wave(f,1,-.15),glow:1.4+.5*wave(f,2),gem:1.4}),fx:(d,f)=>{for(let i=0;i<
4;i++){let a2=TAU*(f/48+i/4),y=34+Math.sin(a2)*5;Math.sin(a2)>-.2&&part(d,t=>{rect(t,26+Math.cos(a2)*24-1,y-1,3,3,ROCK[3]),put(t,26+Math.cos(a2)*24,y,L1)})}},bg:(d,f)=>{for(let i=0;i<
4;i++){let a2=TAU*(f/48+i/4),y=34+Math.sin(a2)*5;Math.sin(a2)<=-.2&&part(d,t=>rect(t,26+Math.cos(a2)*24-1,y-1,3,2,ROCK[2]))}}}),add("work","Writing the answer","Sends out tokens",{
pose:f=>({...staff(-3+2*wave(f,2),-3+wave(f,4),1+2*wave(f,2)),tx:1,lx:1.4,ly:-.6,mouth:"smile",br:f%12<6?1:0,gem:1.5,glow:1+.5*(f%12<3),tilt:.6*wave(f,2),ax:44,ay:35+wave(f,2)}),fx:(d,f,P)=>{
let[x,y]=gemAt(P);for(let i=0;i<6;i++){let k=(f+i*8)%48/48,u=lerp2(x+4,62,k),v=lerp2(y,-8+i%3*6,ease2(Math.min(1,k*1.6)))-7*arc(Math.min(1,k*1.3));k>.02&&k<.96&&part(d,t=>rect(t,u,
v,[4,6,3][i%3],3,[L1,L2,PAPER][i%3]))}}}),add("scribe","Writing the answer","Writes on a scroll",{item:"scroll",at:[47,38],pose:f=>({tx:2,lx:1.6,ly:1,mouth:"side",ax:43+2*wave(f,6),
ay:36+f%24/6,tilt:.8}),fx:(d,f,P)=>{let e2=open(P),w=Math.round(lerp2(5,13,e2)),y=Math.round(lerp2(29,26,e2)),z=Math.round(lerp2(38,43,e2));if(part(d,t=>{rect(t,45,y+1,w,z-y,PAPER),
rect(t,44,y,w+2,2,"#c9ad7f"),rect(t,44,z,w+2,2,"#c9ad7f")}),e2>.95)for(let i=0;i<5;i++){let n=Math.max(0,Math.min([9,8,9,6,7][i],(f-i*9)*1.2));n&&rect(d,47,30+i*2.6,Math.round(n),1,
i%3?"#8d7358":L0)}}}),add("turbo","Writing the answer","Flat out",{pose:f=>({dir:1,...gait(f,1,2,6,3),tipx:-3,tipy:f%2,...staff(-4,-3+f%2,4),heat:.55,glow:1.9,gem:1.8,eye:"cross",mouth:"\
grin",tilt:-1}),fx:(d,f)=>{for(let i=0;i<7;i++){let k=(f*5+i*17)%60;k<34&&rect(d,6-k,20+i*4,5,1,i%2?L1:L0)}embers(d,f*2,12,44,5,12,6)}}),add("juggle","Writing the answer","Four at \
once",{pose:f=>({hold:0,bx:6+1.5*wave(f,4),bz:30+2*wave(f,4),ax:46-1.5*wave(f,4),ay:30-2*wave(f,4),lx:1.6*wave(f,2),ly:-1,...staff(-7,0),tilt:.5*wave(f,2),mouth:"open",br:f%12<6?1:
0}),fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f+i*12)%48/48,right=k<.5,t=k%.5*2,x=right?lerp2(6,46,t):lerp2(46,6,t),y=26-(right?36:30)*arc(t);part(d,l=>ell(l,x,y,2,2,[L1,L2,"#5fd0c0",
PAPER][i])),put(d,Math.round(x)-1,Math.round(y)-1,WHITE)}}}),add("read","Using tools","Looks it up",{item:"book",at:[26,47],pose:f=>({hold:0,bx:15,bz:41,ax:38,ay:41,ly:1,lx:f%24<12?
-1:1,mouth:"flat",eye:f>38&&f<41?"shut":"open",...staff(-3,0)}),fx:(d,f,P)=>grow(d,[lerp2(.36,1,open(P)),1],26,47,d2=>{part(d2,t=>{poly(t,[[15,38],[26,40],[37,38],[37,47],[26,49],[
15,47]],"#8a3b22"),poly(t,[[16,37],[26,39],[26,47],[16,45]],PAPER),poly(t,[[27,39],[36,37],[36,45],[27,47]],"#fff8e8")});for(let i=0;i<3;i++)rect(d2,18,40+i*2,6,1,"#b39a80"),rect(d2,
29,40+i*2,5-i,1,i?"#b39a80":L0);let k=f%24;if(k>17){let u=lerp2(35,17,(k-18)/5);part(d2,t=>poly(t,[[26,39],[u,34+Math.abs(u-26)/5],[u,42+Math.abs(u-26)/5],[26,47]],"#fff8e8"))}})}),
add("search","Using tools","Has a closer look",{item:"glass",at:[47,40],pose:f=>({tx:3*wave(f),lx:1.6*wave(f),ax:41+8*(wave(f)+1)/2,ay:36,mouth:"flat",tilt:wave(f),eye:"open",by:1}),
fx:(d,f,P)=>{let x=P.ax,y=P.ay;ITEMS.glass(d,x,y+1)}}),add("cast","Using tools","Casts a tool call",{pose:f=>{let k=f%48,up=bump(k,2,12,14,18),out=bump(k,15,18,28,38);return{...staff(
2*up-3*out,-6*up,-3*up+-8*out),tx:-3*out,lx:-1.6,eye:k>10&&k<30?"cross":"open",mouth:k>14&&k<28?"open":k>36?"smile":"flat",gem:1+up+.6*out,glow:1+.8*up,br:up>.5?-1:out>.5?1:0,tipx:3*
out,ax:43+3*out,ay:39-8*up,tilt:-out}},fx:(d,f,P)=>{let[x,y]=gemAt(P);if(f<16)for(let i=0;i<5;i++){let r2=(15-f)*1.1,a2=i*TAU/5+f*.2;put(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*r2,i%2?L2:
L1)}else if(f<26){let u=x-2-(f-16)*2,v=y-(f-16)*1.2;star(d,u,v,2,L2);for(let i=1;i<5;i++)put(d,u+i*2,v+i*1.2,i>2?L0:L1)}else if(f>30&&f<44){let k=ease2(ramp(f,30,42));star(d,lerp2(
-14,x,k),lerp2(-10,y,k),1,"#8fe3d6")}f>41&&f<46&&flare(d,P,f-41,.8)}}),add("wave","Needs you","Waves at you",{pose:f=>({ax:47+2.4*wave(f,6),ay:21-Math.abs(wave(f,6)),tilt:-.8,tipx:wave(
f,6),eye:f>24&&f<36?"happy":"open",mouth:"grin",br:f%8<4?1:0})}),add("ask","Needs you","Has a question",{pose:f=>{let p=f<24?f%12/12:0,j=f<24?arc(p):0;return{dy:-5*j,br:f<24&&(p<.1||
p>.85)?1:0,tipy:-2*j,hy:-1.5*j,ly:-.4,mouth:"o",ax:44,ay:38-3*j}},fx:(d,f)=>{let y=f<24?-Math.round(2*arc(f%12/12)):0;bubble(d,45,1+y,11,11,(x,v,d2)=>art(d2,x+3,v+2,[".###.","#...#",
"...#.","..#..",".....","..#.."],{"#":L0}))}}),add("tap-foot","Needs you","Taps a foot",{pose:f=>({l2y:f%12<5?-2:0,toe:1,lx:f<30?1.6:0,ax:36,ay:40,mouth:"flat",eye:f>34?"half":"ope\
n",tilt:.8,tx:f<30?2:0}),fx:(d,f)=>{f%12>4&&f%12<8&&(put(d,41+f%12-5,46,"#8a8494"),put(d,42+f%12-5,44,"#6b6675"))}}),add("fireworks","Done","Fireworks",{once:1,len:60,pose:f=>{let s=[
6,18,30].some(t=>f>=t&&f<t+3),k=bump(f,0,5,46,56);return{...staff(k,-5*k-(s?2:0),0),br:s?1:0,lx:f<18?-1:f<30?1:0,ly:-1,eye:f>40&&f<56?"happy":"open",mouth:"grin",gem:1.3+(s?.7:0),ay:39-
12*k,ax:43+3*k}},fx:(d,f,P)=>{let[x,y]=gemAt(P);[[6,-8,-8,L1],[18,50,-8,"#5fd0c0"],[30,24,-10,L2]].forEach(([t,u,v,c])=>{let k=f-t;if(k>=0&&k<6){let j=k/6;put(d,lerp2(x,u,j),lerp2(
y-5,v,j),GEM[3]),put(d,lerp2(x,u,j-.12),lerp2(y-5,v,j-.12),L1)}confetti(d,f,u,v,t+6,c)})}}),add("hattoss","Done","Tosses the hat",{once:1,pose:f=>{let t=ramp(f,10,30),up=f>=10&&f<=
30;return{hy:up?-19*arc(t):f>30&&f<34?1.5:0,tipy:up?4*(t-.5)*-2:f>30&&f<35?2:0,tilt:up?2*Math.sin(t*TAU):0,br:f>5&&f<10||f>29&&f<33?2:0,ay:f>6&&f<34?24:39,ax:f>6&&f<34?46:43,ly:up?
-1:0,eye:f>32?"happy":"open",mouth:"grin"}},fx:(d,f)=>{if(f>30&&f<40)for(let s of[-1,1])star(d,26+s*(18+(f-30)),20-(f-30)/2,1)}}),add("dance","Done","Little dance",{once:1,len:60,pose:f=>{
let s=flip(f,6,3),k=bump(f,0,3,54,60);return{dx:2*s*k,tilt:-1.4*s*k,tipx:-3*s*k,l1y:-3*Math.max(0,s)*k,l2y:-3*Math.max(0,-s)*k,ax:45,ay:39-(9+6*s)*k,...staff(0,-5*Math.max(0,-s)*k),
br:f%6<2?1:0,eye:"happy",mouth:"grin",glow:1.5}},fx:(d,f)=>{for(let i=0;i<2;i++){let k=(f+i*15)%30;k<24&&art(d,(i?48:-4)+wave(k,3)*2,14-k/2,[".##",".#.","##.","##."],{"#":i?L2:L1})}}}),
add("cold","Something failed","Fire goes out",{pose:f=>({glow:.05+.12*Math.max(0,wave(f,1)),gem:f%20<2?.7:.1,cold:.8,by:1,br:1,tipy:3,tilt:1,ly:1,eye:"half",mouth:"sad",ax:42,ay:41}),
fx:(d,f,P)=>{let[x,y]=gemAt(P);smoke(d,f,x,y-3)}}),add("dizzy","Something failed","Sees stars",{pose:f=>({eye:"dizzy",mouth:"wavy",dx:Math.round(1.5*wave(f,2)),tilt:1.5*wave(f,2,.1),
tipx:2*wave(f,2),...staff(0,0,-2*wave(f,2)),glow:.5,ax:43+wave(f,2),ay:39}),fx:(d,f)=>{for(let i=0;i<4;i++){let a2=TAU*(f/24+i/4);star(d,26+22*Math.cos(a2),1+4*Math.sin(a2),Math.sin(
a2)>0?1:0,L2)}}}),add("grumpy","Something failed","Lets off steam",{pose:f=>({eye:"cross",mouth:"flat",heat:.35+.25*wave(f,2),glow:1.6,dx:f%24>16&&f%2?1:0,hy:-(2.4+f%2)*bump(f%24,14,
17,20,24),ax:37,ay:41,tilt:f%24>16?.5:0}),bg:(d,f)=>{let k=f%24;if(k>15)for(let s of[-1,1])for(let i=0;i<3;i++){let j=k-15-i;j>0&&ell(d,26+s*(17+j*2),23-j*1.4-i,(1.6+j/5)*(1-ramp(k,
19,25)*.8),(1.4+j/6)*(1-ramp(k,19,25)*.8),j>6?"#6b6675":"#c9c2cf")}}}),add("sleep","Asleep","Hat over the eyes",{pose:f=>({sit:1,by:2,br:wave(f)>0?1:0,hy:6,tipy:2+(wave(f,1,-.1)>0?
1:0),eye:"shut",mouth:wave(f)>0?"o":"dot",glow:.45+.25*wave(f),gem:.5,ax:38,ay:43}),fx:(d,f)=>zz(d,f,46,18)}),add("campfire","Asleep","Dozes by a fire",{len:96,pose:f=>({sit:1,by:2,
br:wave(f)>0?1:0,tilt:1.4,tipy:2,eye:"shut",mouth:"dot",glow:.7,gem:.4,ax:40,ay:43}),always:(d,g,P,k)=>{let h=Math.round(9*k);if(!(h<1)){grow(d,k*3,53,47,d2=>{for(let s of[-1,1])part(
d2,t=>line(t,[[53-s*5,47],[53+s*5,45]],WOOD[1]))});for(let i=-3;i<=3;i++){let z=Math.max(1,h-Math.abs(i)*2+Math.round(1.5*Math.sin(g*1.05+i*2)));rect(d,53+i,45-z,1,z,L1),Math.abs(i)<
2&&rect(d,53+i,45-Math.ceil(z/2),1,Math.ceil(z/2),L2)}embers(d,g,53,36,3,14,4)}},fx:(d,f,P,o,g)=>{if(g<10){let[x,y]=gemAt(P),k=g/10;star(d,lerp2(x,53,k),lerp2(y,45,k)-16*arc(k),1,L2)}
zz(d,f,32,0)}}),add("wake","Waking up","Pops up",{once:1,pose:f=>f<9?{sit:1,by:2+2*ease2(ramp(f,3,7)),br:2*ease2(ramp(f,3,7)),hy:6,tipy:2,eye:f>5?"wide":"shut",mouth:"dot",glow:.4,
gem:.5,ax:38,ay:43}:f<22?{dy:-9*arc((f-8)/14),hy:6*(1-ramp(f,8,13))-5*arc((f-8)/14),tipy:-3,eye:"wide",mouth:"o",ay:28,ax:46,glow:1.6}:{br:f<25?2:0,dx:f>26&&f<34&&f%2?1:0,eye:f<38?
"open":"happy",mouth:"smile",lx:f<30?-1:1,gem:1.3},fx:(d,f)=>{if(dust(d,f-22,26),f>8&&f<20)for(let s of[-1,0,1])line(d,[[26+s*14,-8+Math.abs(s)*4],[26+s*17,-12+Math.abs(s)*5]],L2)}}),
add("stretch","Waking up","Has a stretch",{once:1,pose:f=>{let k=bump(f,10,18,32,40),s=1-ramp(f,4,12);return{sit:f<8,by:2*s,hy:6*s,br:-2*k,tipy:2*s-2*k,ax:43+5*k,ay:39-17*k,...staff(
-2*k,-7*k),eye:f<12||k>.3?"shut":f<40?"half":"open",mouth:k>.4?"yawn":"smile",glow:.4+.6*ramp(f,8,40),gem:.5+.5*ramp(f,20,40),dx:k>.9&&f%2?1:0}}}),add("hearts","You click","Ember h\
earts",{once:1,pose:f=>({dy:f<12?-4*arc(f/12):0,br:f>11&&f<14?1:0,eye:f<40?"happy":"open",mouth:"smile",blush:2,gem:1.6,glow:1.5,tipy:f<12?-2*arc(f/12):0,tilt:f>12&&f<40?wave(f,3):
0}),fx:(d,f,P)=>{let[x,y]=gemAt(P);[[2,0,L1],[9,14,"#ff8f5a"],[16,5,L2],[22,22,L1]].forEach(([t,u,c])=>{let k=f-t;k>0&&k<24&&(k<5?heart:bigHeart)(d,x+u*ease2(Math.min(1,k/12))+Math.
sin(k/3),y-4-k*.7,k>19?L0:c)})}}),add("bow","You click","Tips the hat",{once:1,pose:f=>{let k=bump(f,5,12,26,36),g=bump(f,0,6,30,40);return{ax:lerp2(43,43+3*k,g),ay:lerp2(39,25-6*k,
g),hy:-7*k,hx:4*k,tilt:-2.4*k,by:k,eye:k>.4?"happy":"open",mouth:"smile",blush:2}},fx:(d,f)=>{f>12&&f<24&&star(d,22,10-(f-12)/3,f<20?2:1)}}),add("giggle","You keep clicking","Gets \
the giggles",{once:1,pose:f=>({dx:f<42?f%4<2?1:-1:0,br:f%6<3?1:0,hy:f%6<3?0:-2,tipx:2*wave(f,6),l1y:f%8<4?-2:0,l2y:f%8<4?0:-2,ax:40,ay:37,eye:"happy",mouth:f%6<3?"grin":"open",blush:2,
glow:1.8}),fx:(d,f)=>embers(d,f,26,24,8,26,20)}),add("pop","You keep clicking","Erupts",{once:1,len:56,pose:f=>{let k=ramp(f,2,18),go=f>18&&f<36;return{heat:f<20?.9*k:.9*(1-ramp(f,
24,44)),glow:f<20?1+k:2-ramp(f,24,44),dx:f>6&&f<19&&f%2?1:0,br:f<19?2*k:go?-2:0,hy:go?-20*arc(ramp(f,18,36)):0,tilt:go?Math.sin(f/3):0,eye:f<19?"shut":go?"wide":"happy",mouth:f<19?
"wavy":go?"open":"grin",ax:44,ay:go?26:39}},bg:(d,f)=>{if(f>18&&f<40)for(let i=0;i<22;i++){let k=f-18-i%5;if(k<0)continue;let v=3.1+hash(i)*1.6,x=26+(hash(i+9)-.5)*3.4*k,y=20-v*k+.16*
k*k;y<47&&rect(d,x,y,2,2,EMBER[i%4])}},fx:(d,f)=>{smoke(d,f,26,0,2,39,42)}}),add("drag","You pick it up","Kicks both feet",{pose:f=>({dy:-2,l1x:2*wave(f,4),l1y:1+2*wave(f,4),l2x:-2*
wave(f,4),l2y:1-2*wave(f,4),hy:-3+wave(f,2),tipy:-3,eye:"wide",mouth:"o",ax:47,ay:27+2*wave(f,4),lx:f%24<12?-1:1,...staff(-1,-1,wave(f,2)),air:1})}),add("fall","You pick it up","Dr\
ops like a rock",{pose:f=>({dy:-2,hy:-8+wave(f,8),tipy:-5,tilt:.8*wave(f,6),eye:"wide",mouth:"open",ax:47+wave(f,8),ay:22+2*wave(f,8,.2),l1x:-1,l1y:-1+wave(f,8),l2x:1,l2y:-1-wave(f,
8),gem:1.4,...staff(-3,-7),air:1}),fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f*6+i*13)%40;line(d,[[8+i*12,4-k/2],[8+i*12,-2-k/2]],"#8a8494")}}}),add("land","You pick it up","Lands wit\
h a thud",{once:1,len:20,pose:f=>({by:f<3?3:f<6?1:0,br:f<3?3:f<5?1:f>6&&f<10?-1:0,hy:f<2?-9:f<4?-4:f<7?2:0,tipy:f<3?-4:f<8?3:0,dy:f>5&&f<10?-2*arc((f-5)/5):0,l1x:f<5?-2:0,l2x:f<5?2:
0,glow:2-ramp(f,0,12),eye:f<6?"shut":"open",mouth:f<6?"flat":"smile"}),fx:(d,f)=>{if(dust(d,f/1.6,26),f<12)for(let i=0;i<6;i++){let s=i%2?1:-1,v=1.4+hash(i)*1.6,y=46-f*(2.6-i*.25)+
f*f*.3;y<47&&rect(d,26+s*(14+v*f),y,2,2,i%3?ROCK[3]:L1)}}}),add("walk","Getting around","Strolls",{speed:1.5,pose:(f,o)=>gait(f,o.dir||1,1.5,12,3)}),add("run","Getting around","Hur\
ries",{speed:3,pose:(f,o)=>({...gait(f,o.dir||1,3,8,4),mouth:"open"}),bg:(d,f,P,o)=>{let s=o.dir||1,k=f%4;for(let j of[0,4]){let z=k+j;put(d,26-s*(10+z*3),46-z/2,z<4?"#8a8494":"#5d\
5967"),put(d,26-s*(12+z*3),47-z/3,"#6b6675")}}}),add("fly","Getting around","Rides the staff",{pose:(f,o)=>{let s=o.dir||1;return{air:1,hold:0,dy:-8+1.6*wave(f,2),s0x:26+21*s,s0y:43,
s1x:26-19*s,s1y:45,l1x:-s,l1y:2+(f%16<8?0:1),l2x:-s,l2y:2+(f%16<8?1:0),toe:s,tx:3*s,lx:1.4*s,bx:s>0?14:10,bz:42,ax:s>0?42:38,ay:42,tipx:-4*s,tipy:wave(f,4),tilt:-s,gem:1.7,mouth:"g\
rin"}},bg:(d,f,P,o)=>{let s=o.dir||1;for(let i=0;i<9;i++){let k=(f*2+i*5)%45;k<22&&put(d,26-20*s-s*k*.8,45+P.dy+(hash(i)-.5)*(3+k/3),k>14?L0:EMBER[i%3])}}}),add("carry","Bringing y\
ou things","Brings you something",{keep:1,speed:3,pose:(f,o)=>({...gait(f,o.dir||1,3,8,3),ax:46,ay:25,mouth:"smile",eye:"open"}),fx:(d,f,P,o)=>ITEMS[o.item||"gift"](d,46+P.dx,21+P.
dy+(f%6<3?0:-1),f)}),add("give","Bringing you things","Puts it down for you",{keep:1,once:1,len:30,pose:f=>{let k=bump(f,2,12,15,24);return{ax:lerp2(46,44,k),ay:f<15?lerp2(25,43,k):
lerp2(39,43,k),by:2*k,tx:2*k,lx:1.4*k,ly:k,eye:f>18?"happy":"open",mouth:"smile"}},fx:(d,f,P,o)=>{let k=ease2(ramp(f,2,12));ITEMS[o.item||"gift"](d,lerp2(46,50,k),lerp2(21,47,k),f)}}),
add("peek","Getting around","Peeks over",{pose:f=>({air:1,tilt:-flip(f,24,7),lx:f<12?-2:f<24?2:f<36?0:1,ly:f<24?0:-.6,eye:f>40&&f<43?"shut":"open",track:1,mouth:"dot",tipx:wave(f),
...staff(-6,0)})}),add("hello","Little stories","Says hello",{once:1,len:60,pose:f=>{let w=bump(f,4,12,44,54);return{ax:43+4*w+(w>.9?2*wave(f,7):0),ay:39-18*w,dy:f>12&&f<24?-4*arc(
(f-12)/12):0,tipy:f>12&&f<24?-2:0,tilt:-w,eye:f>26&&f<42?"happy":"open",mouth:w>.4?"grin":"smile"}},fx:(d,f)=>{f>8&&f<53&&bubbleR(d,-11,-9,15,10,(x,y,d2)=>art(d2,x+3,y+2,["#..#.#..\
#","#..#....#","####.#..#","#..#.#...","#..#.#..#"],{"#":L0}),bump(f,8,13,46,53))}}),add("fishing","Little stories","Goes lava fishing",{len:144,pose:f=>{let cast=bump(f,10,18,128,
138),t1=bump(f,48,51,56,62),t2=bump(f,100,103,112,122),sad=f>58&&f<80;return{...staff(0,f<6?-3*arc(f/6):0,-10*cast+7*t1+9*t2),tx:-2*cast,lx:-1.6*cast,ly:cast>.5&&t2<.3?.8:-.4,heat:sad?
.4:0,glow:sad?1.8:1+t2*.7,eye:sad?"cross":f>26&&f<46&&f%20>8?"half":f>104&&f<134?"happy":f>94&&f<104?"wide":"open",mouth:sad?"flat":f>102&&f<134?"grin":f>46&&f<56?"o":"flat",hy:sad&&
f%4<2?-1:0,br:f%24<12?1:0,l2y:sad&&f%8<4?-2:0,ay:39-10*t2,ax:43+2*t2}},bg:(d,f)=>{let k=ease2(ramp(f,4,12))*(1-ease2(ramp(f,134,143)));k>.1&&(ell(d,-8,47,9*k,2.4*k,INK),ell(d,-8,47,
8*k,1.7*k,L1),k>.8&&(rect(d,-12+(f>>3)%4,47,3,1,L2),rect(d,-5-(f>>3)%3,46,2,1,L2)))},fx:(d,f,P)=>{let[x,y]=gemAt(P);if(f>11&&f<130){let t1=bump(f,48,51,56,64),t2=bump(f,100,103,122,
126),out=ease2(ramp(f,11,18))*(1-ease2(ramp(f,122,130))),e2=lerp2(y+5,46-14*t1-26*t2,out)-10*arc(out),bob=f>92&&f<100?f%2*2:f%12<6?0:1,u=lerp2(x,-8+2*t2,out);line(d,[[x,y+3],[u,e2-
2+bob]],"#cfc6d6"),f<101?(rect(d,u-1,e2-1+bob,2,2,"#e8374a"),put(d,u-1,e2-1+bob,WHITE)):grow(d,1-ease2(ramp(f,124,130))*.8,u,e2,d2=>{let w=f%4<2?0:1;part(d2,t=>art(t,u-3,e2-1,w?[".\
.##...",".#####.#","########",".#####.#","..##...."]:["..##....",".#####.#","#######.",".#####.#","..##...."],{"#":L2})),put(d2,u-1,e2,INK)}),embers(d,f,-8,44,5,14,7,12,100,106)}f>
128&&f<134&&star(d,x,y,134-f>3?2:1,L2),smoke(d,f,26,0,2,59,66)}}),add("marshmallow","Little stories","Toasts a marshmallow",{item:"marsh",back:"stick",at:[46,38],len:96,pose:f=>({sit:1,
by:2,tx:2,lx:1.5,ly:.5,ax:44,ay:38+wave(f,2)*.7,mouth:f>72?f%8<4?"open":"dot":"smile",eye:f>72?"happy":"open",...f>60?{ax:lerp2(44,36,ease2(ramp(f,60,70))*(1-ramp(f,88,95))),ay:lerp2(
38,42,ease2(ramp(f,60,70)))}:{},glow:1.2}),always:(d,g,P,k)=>A.campfire.always(d,g,P,k),fx:(d,f,P)=>{let b=ramp(f,14,56),x=P.ax,y=P.ay,up=ease2(ramp(f,60,70));if(f<88){part(d,t=>line(
t,[[x,y],[x+lerp2(8,-1,up),y-lerp2(5,5,up)]],WOOD[2]));let u=x+lerp2(8,-2,up),v=y-8;f<78&&part(d,t=>rect(t,u,v,f>72?2:4,4,mix("#fff6ea","#a8642c",b*.8)))}}});let MUG=4.5,mugAt=(d,x,y,a2)=>part(
d,t=>{let s=Math.sin(a2),c=Math.cos(a2),cx2=x-MUG*c,cy2=y+MUG*s;for(let v=Math.floor(cy2)-8;v<=cy2+8;v++)for(let u=Math.floor(cx2)-8;u<=cx2+8;u++){let p=Math.round((u-cx2)*c-(v-cy2)*
s+.5),q=Math.round((u-cx2)*s+(v-cy2)*c);p>-4&&p<3&&q>-4&&q<4?put(t,u,v,q===-3&&p>-3&&p<2?L1:p===-3?"#a9bccf":"#7b8fa6"):p>2&&p<6&&q>-2&&q<2&&(p===5||q)&&put(t,u,v,"#7b8fa6")}}),knuckles=(d,x,y,c,ink2)=>{
x=Math.round(x),y=Math.round(y),part(d,t=>{rect(t,x-1,y-1,4,3,c[2]),rect(t,x,y-2,2,5,c[2])}),rect(d,x,y-2,2,1,c[3]),rect(d,x-1,y,2,1,ink2)},SIPS=[16,20,24],sip=f=>Math.max(...SIPS.
map(s=>bump(f,s,s+1,s+1,s+4))),lean=f=>.8*ease2(ramp(f,10,15))*(1-ease2(ramp(f,27,32)));add("drink","Little stories","Lava break",{item:"mug",at:[44,38],fist:1,pose:f=>{let k=ease2(
ramp(f,3,11))*(1-ease2(ramp(f,31,38))),a2=lean(f),warm=ease2(ramp(f,16,26))*(1-ease2(ramp(f,38,47)));return{ax:lerp2(44+MUG-.1,30.5+MUG*Math.cos(a2),k),ay:lerp2(35,37-MUG*Math.sin(
a2),k),eye:f>6&&f<31?"shut":f>30&&f<46?"happy":"open",mouth:f>8&&f<32?"o":f>35&&f<43?"open":"smile",lx:1.4*(1-k),ly:.6*(1-k),tilt:-1.2*a2,tipx:1.5*a2,br:f>14&&f<29?Math.round(1.4*sip(
f)):f>35&&f<42?-1:0,glow:1+.8*warm,heat:.28*warm}},fx:(d,f,P)=>{let a2=lean(f),x=P.ax-MUG,y=P.ay;mugAt(d,P.ax,P.ay,a2),P.ax>46&&(put(d,x-1+(f%12<6),y-6,L2),put(d,x+1-(f%12<6),y-8,L1));
for(let[n,z]of[[36,0],[38,-1],[41,1]]){let q=f-n;q>=0&&q<8&&rect(d,24-q*1.2,35+z-q*.6,q>1&&q<6?2:1,q>1&&q<6?2:1,q<3?L2:"#d9d4dc")}}}),add("glow","Little stories","Lights the runes",
{once:1,len:60,pose:f=>{let k=bump(f,8,20,40,54);return{glow:1+k,gem:1+k,dy:-4*k,hold:1,ly:-k,...staff(0,0),ax:43+5*k,ay:39-10*k,tipy:-3*k,eye:k>.6?"shut":"open",mouth:"smile",l1y:k*
1,l2y:k*1,air:k>.5?1:0}},bg:(d,f)=>{let k=bump(f,8,20,40,54);if(k>.1)for(let i=0;i<6;i++){let a2=TAU*(i/6+f/120),x=26+Math.cos(a2)*28*k,y=20+Math.sin(a2)*24*k;art(d,x-1,y-2,[["##",
"#.","##","#."],["#.#",".#.","#.#"],[".#.","###",".#."],["##.",".#.",".##"],["#.#","###","#.."],["###",".#.",".#."]][i],{"#":i%2?L2:L1})}}});let TEAM=[[-11,"moss","hammer",1],[51,"\
chip","read",0],[62,"spark","hammer",-1],[-1,"geode","think",0]];add("call","Using subagents","Calls the pebble crew",{once:1,len:56,pose:f=>{let hit=[8,20].find(s=>f>=s-4&&f<s+4),
k=hit===void 0?0:f-hit;return{...staff(0,hit===void 0?0:k<0?-5:k<1?1:0),br:hit!==void 0&&k>=0&&k<3?1:0,lx:f>24?f%16<8?1.4:-1.4:0,ly:f>24?.6:0,mouth:f>26?"grin":"flat",eye:f>42?"hap\
py":"open",ax:f>24?46:43,ay:f>24?28:39,gem:1+(hit!==void 0&&k>=0?.9:0)}},bg:(d,f)=>TEAM.forEach(([x,n],i)=>{let s=22+i*5,k=snap(ramp(f,s,s+6)),j=f-s-6;k>.02&&ground(d,t=>kid(t,x,47+
14*(1-k),n,f,{hop:j>0&&j<7?5*arc(j/7):0,mood:j>0?"happy":0})),f-s<6&&f>s&&dust(d,f-s,x)}),fx:(d,f)=>{dust(d,f-8,8),dust(d,f-20,8)}}),add("crew","Using subagents","Runs the crew",{pose:f=>{
let s=wave(f,2);return{...staff(-1+2*s,-3-2*Math.abs(s),3*s),lx:f<24?-1.4:1.4,ly:.8,tx:2*flip(f,24,6),ax:44.5+2.5*flip(f,24,5),ay:34.5-3.5*flip(f,24,5)+(f<24?0:2*wave(f,6)),tilt:.7*
flip(f,24,7),br:f%12<5?1:0,gem:1.6,glow:1.3,mouth:f%24<12?"open":"smile"}},bg:(d,f)=>TEAM.forEach(([x,n,job,face2],i)=>kid(d,x,47,n,f+i*5,{job,face:face2,hop:job==="think"&&f%24<6?
3*arc(f%24/6):0}))}),add("thanks","Using subagents","Thanks the crew",{once:1,len:60,pose:f=>({dy:f<40?-3*arc(f%10/10):0,br:f<40&&f%10>7?1:0,ax:47,ay:f<42?23+2*wave(f,5):39,eye:"ha\
ppy",mouth:"grin",blush:2,gem:1.5,glow:1.4}),bg:(d,f)=>ground(d,t=>TEAM.forEach(([x,n],i)=>{let k=(f+i*3)%9,away2=ease2(ramp(f,46+i*2,54+i*2))*16;kid(t,x,47+away2,n,f,{hop:away2?0:
6*arc(k/9),mood:"happy"})})),fx:(d,f)=>{TEAM.forEach(([x],i)=>{let k=f-6-i*7;k>0&&k<18&&heart(d,x+1,32-k*.8,i%2?L2:L1)})}}),add("take","Bringing you things","Picks it up",{keep:1,once:1,
len:22,pose:f=>{let k=bump(f,1,6,9,16),up=ease2(ramp(f,9,17));return{by:2*k,tx:2,lx:1.4,ly:f<10?1:0,ax:lerp2(44+k,45,up),ay:f<9?lerp2(39,44,k):lerp2(44,38,up),mouth:"smile",eye:f>15?
"happy":"open"}},fx:(d,f,P,o)=>{let u=ease2(ramp(f,9,17));ITEMS[o.item||"shroom"](d,lerp2(50,47,u),lerp2(47,38,u),f)}});let PIECE="Pieces of stories";add("fish-bite",PIECE,"Somethi\
ng bites",{once:1,hold:1,len:106,pose:f=>A.fishing.pose(f),bg:(...a2)=>A.fishing.bg(...a2),fx:(...a2)=>A.fishing.fx(...a2)}),add("fish-show",PIECE,"Shows his lava fish",{len:24,pose:f=>({
...A.fishing.pose(106+f%4),ay:29+(f%12<6?0:1),mouth:"grin",eye:"happy"}),bg:(d,f)=>A.fishing.bg(d,106+f),fx:(d,f,P)=>A.fishing.fx(d,107+f%4,P)}),add("fish-robbed",PIECE,"His fish i\
s gone",{once:1,len:78,pose:f=>{let cast=1-ease2(ramp(f,58,70)),jerk=arc(ramp(f,0,9)),mad=f>28&&f<62;return{...staff(0,0,-10*cast+9*(1-ease2(ramp(f,0,8)))-3*jerk),tx:-2*cast,lx:-1.6*
cast,ly:f<28?.4:-.4,ax:43,ay:lerp2(29,39,ease2(ramp(f,0,12))),br:jerk>.3?-1:mad&&f%4<2?1:0,hy:f<10?-4*jerk:mad&&f%4<2?-1.6:0,eye:f<28?f>15&&f<18?"shut":"wide":mad?"cross":"half",mouth:f<
28?"o":mad?"yawn":"flat",heat:mad?.35:0,glow:mad?1.8:1,l2y:mad&&f%8<4?-2:0,dx:mad&&f%4<2?1:0}},bg:(d,f)=>A.fishing.bg(d,f<60?100:134+(f-60)/2),fx:(d,f,P)=>{let[x,y]=gemAt(P),out=1-
ease2(ramp(f,48,58)),swing=7*Math.exp(-f/14)*Math.sin(f/2.2),u=lerp2(x,-8+swing,out),e2=lerp2(y+5,40,out);out>.02&&(line(d,[[x,y+3],[u,e2]],"#cfc6d6"),rect(d,u-1,e2,2,2,"#e8374a")),
f>12&&f<28&&(rect(d,25,-3,2,4,L2),rect(d,25,2,2,2,L2)),f>28&&f<62&&smoke(d,f,26,0,3,28,62)}}),add("eat","Bringing you things","Eats a mushroom",{held:1,once:1,len:60,pose:f=>{let bite=[
12,22,32].some(s=>f>=s&&f<s+4),k=bump(f,2,9,36,42),chew=f>11&&f<48&&!bite;return{ax:lerp2(45,35,k),ay:lerp2(37,41,k),tx:1,ly:f<40?.6:0,br:chew&&f%4<2?1:0,mouth:f<12||bite?"open":f<
48?f%4<2?"flat":"dot":"grin",eye:f>14&&f<58?"happy":"open",blush:f>14?2:0,glow:1+.8*ramp(f,40,56),gem:1+.6*ramp(f,40,56),hy:f>46&&f<52?-3*arc((f-46)/6):0}},fx:(d,f,P)=>{let n=[12,22,
32].filter(s=>f>=s).length,x=P.ax+1,y=P.ay+1;if(n<3){let t=layer();ITEMS.shroom(t,x,y);let cut=x+25-6+n*4;for(let i=0;i<t.length;i++)t[i]&&i%100>=cut&&(d[i]=t[i])}for(let s of[12,22,
32]){let k=f-s;if(k>=0&&k<8)for(let i=0;i<4;i++)put(d,31+(hash(i+s)-.5)*3*k,39+k*k*.12-k*.6,i%2?"#5fd0c0":PAPER)}if(f>46)for(let i=0;i<6;i++){let k=(f+i*4)%14;line(d,[[8+i*7,46-k*2],
[8+i*7,43-k*2]],i%2?"#5fd0c0":GEM[2])}}}),add("toss","Bringing you things","Throws a star into the sky",{held:1,once:1,len:40,pose:f=>{let wind=bump(f,2,10,11,14),up=bump(f,11,14,24,
32);return{by:2*wind,br:wind-up,ax:lerp2(lerp2(45,47,wind),46,up),ay:38+5*wind-18*up,dy:-3*up,ly:f>12&&f<34?-1:0,lx:.5,mouth:f>12?"grin":"flat",eye:f>30?"happy":"open"}},fx:(d,f,P)=>{
if(f<13)ITEMS.star(d,P.ax+1,P.ay+P.dy-2);else{let k=f-13,y=16-k*5;if(y<-12)y>-40&&star(d,47,-20,y>-30?2:1,L2);else{ITEMS.star(d,47,y);for(let i=1;i<5;i++)put(d,47+i%2,y+i*4,i>2?L1:
L2)}}}}),add("unwrap","Bringing you things","Opens a present",{held:1,once:1,len:56,pose:f=>({tx:2,lx:1.5,ly:f<24?1:0,ax:f>6&&f<22?46+(f%4<2?1:0):f>23&&f<48?46:44,ay:f>6&&f<22?40:f>
23&&f<48?26:38,by:f>4&&f<22?1:0,br:f>22&&f<26?-2:0,hy:f>22&&f<32?-6*arc((f-22)/10):0,eye:f>21&&f<32?"wide":f>32?"happy":"open",mouth:f>21&&f<32?"o":f>32?"grin":"smile",blush:f>32?2:
0}),fx:(d,f)=>{let gone=ease2(ramp(f,42,52))*11;f<22?ITEMS.gift(d,51+(f>14?f%2:0),47):ground(d,t=>{part(t,l=>{rect(l,47,42+gone,9,6,"#d4531f"),rect(l,51,42+gone,1,6,GEM[2])});let k=f-
22;k<14&&part(t,l=>{rect(l,46+k*1.2,38-k*3+k*k*.22,11,2,"#f07a35")})}),confetti(d,f,51,32,23,"#5fd0c0"),confetti(d,f,48,22,29,L1)}});let TREATS=[(d,x,y)=>art(d,x,y,[".aab.","aabbb",
"aabbb",".abb.",".abb.","..b.."],{a:"#a77ae6",b:"#7a4fc0"}),(d,x,y)=>art(d,x,y,[".r...","ppppp","bbbbb","yyyyy","bbbbb"],{r:CANDY,p:"#ffb9c6",b:"#8a4a2c",y:L2}),(d,x,y)=>art(d,x,y,
["ooo..","mmmmm","mmm.m","mmmm.","mmm.."],{o:L1,m:"#7b8fa6"})],drool=(d,x,y,k)=>{k<=0||(rect(d,x,y,1,1+3*Math.min(1,k*2),L1),put(d,x,y+3*Math.min(1,k*2),L2),k>.6&&put(d,x,y+4+(k-.6)*
14,L1))};add("rumble","Peckish","His tummy rumbles",{once:1,len:60,pose:f=>{let q=[[8,20],[28,38]].some(([a2,b])=>f>=a2&&f<b),pat=bump(f,14,20,50,57);return{dx:q&&f%2?1:0,by:q&&f%4<
2?1:0,ax:lerp2(REST.ax,31,pat),ay:lerp2(REST.ay,41,pat),glow:q?.5+(f%4<2?.9:0):1,lx:f>40&&f<54?1.5:0,ly:f>9&&f<40?1.4:0,eye:f>7&&f<14?"wide":"open",mouth:f<8?"smile":f<14?"o":f<42?
"wavy":"side",blush:f>39&&f<56?2:0,hy:q?-(f%3===0):0}},fx:(d,f)=>{for(let[a2,b]of[[8,20],[28,38]]){let k=f-a2;if(k<0||f>=b+3)continue;let big=Math.min(1,k/3)*Math.min(1,(b+3-f)/3);
for(let[x,s]of[[4,-1],[48,1]])for(let j=0;j<2;j++){let u=x+s*(j*4+(f%4<2?0:1));for(let y=0;y<5+j*2;y++)big>.5&&put(d,u+(y%4<2?0:1),38-j+y,j?"#8a8494":L1)}}let q=Math.max(...[[8,20],
[28,38]].map(([a2,b])=>Math.min(1,ramp(f,a2,a2+3),ramp(b+4-f,0,4))));for(let[x,z]of[[-3,0],[1,3],[53,2],[58,5]])part(d,t=>rect(t,x,46-Math.abs(Math.sin((f+z)*.8))*5*q,2+z%2,2,ROCK[3]))}}),
add("crave","Peckish","Dreams of a snack",{len:72,pose:f=>({lx:1.4,ly:-1,tx:1,tilt:.6*wave(f,2),tipx:wave(f,2),ax:34,ay:41+(f%24<12?0:1),br:wave(f,2)>.2?1:0,eye:f%24>8&&f%24<19?"ha\
ppy":"open",mouth:f%24>6&&f%24<20?"open":"smile",glow:.75}),fx:(d,f)=>{drool(d,27,38,(f%24-8)/14);let n=Math.floor(f/24),k=f%24;bubble(d,46,2,13,11,(x,y,d2)=>grow(d2,Math.min(1,ramp(
k,0,5),ramp(24-k,0,4)),x+6,y+8,d3=>TREATS[n](d3,x+4,y+3-(k%12<6?0:1))))}}),add("lowfire","Peckish","Runs low on lava",{once:1,len:72,pose:f=>{let k=ease2(ramp(f,2,22))*(1-ease2(ramp(
f,60,71))),puffed=bump(f,26,32,36,46);return{glow:lerp2(1,0,k),gem:lerp2(1,.15,k),by:2*k,br:2*k-2*puffed*k,hy:k,tilt:-.6*k,tipy:2*k,tipx:k,ly:k>.5?1:0,ax:lerp2(REST.ax,42,k),ay:lerp2(
REST.ay,42,k),eye:k>.55?"half":"open",mouth:f>33&&f<44?"o":k>.4?"sad":"flat"}},fx:(d,f)=>{for(let[a2,x]of[[34,0],[38,2],[42,-1]]){let q=f-a2;if(q>=0&&q<16){let r2=q<10?2:1;rect(d,30+
x+q*1.7,37+x*.5-q*.35,r2,r2,q<8?"#a9a4b2":"#7d7888")}}}}),add("plate","Peckish","Finds an empty plate",{once:1,item:"plate",at:[47,37],len:60,pose:f=>{let t=ease2(ramp(f,14,20))*(1-
ease2(ramp(f,36,42)));return{ax:47+(f>20&&f<32?f%4<2?1:-1:0)*.8,ay:39-3*t,tx:2,lx:1.5,ly:f>34?1:.4,br:f>44?1:0,eye:f<8?"happy":f<14?"wide":f>46?"half":"open",mouth:f<8?"grin":f<14?
"o":f>40?"sad":"flat",glow:.8}},fx:(d,f,P)=>{let t=ease2(ramp(f,14,20))*(1-ease2(ramp(f,36,42))),x=P.ax,y=P.ay-2;part(d,l=>line(l,[[x-6,y-4*t],[x+6,y+5*t]],"#a9bccf"));let k=f-26;if(k>=
0){let q=Math.min(46,y+4+k*k*.12);f<52&&put(d,54,q,"#d9a066"),f<50&&put(d,55+Math.min(2,k*.2),q===46?47-2*arc(ramp(k,11,17)):q,"#8a4a2c")}}}),add("tempted","Peckish","Eyes his own \
crystal",{once:1,len:84,pose:f=>{let near2=ease2(ramp(f,14,32))*(1-ease2(ramp(f,50,56))),no=f>51&&f<66,w=f>66;return{...staff(near2,0,5*near2),tx:-2*near2+(no?f%6<3?2:-2:0),tilt:-.8*
near2,lx:f>5&&f<50?-1.6:w?1.6:0,ly:f>5&&f<50||w?-1:0,gem:1+(f>36&&f<52?.9*(f%4<2):.5*near2),glow:.8,eye:f>45&&f<52?"wide":no?"shut":"open",mouth:f>18&&f<46?"open":f>45&&f<52?"o":no?
"flat":w?"dot":"smile",blush:f>52?2:0}},fx:(d,f,P)=>{if(f<46&&drool(d,27+P.tx,38,(f-20)/22),f>66)for(let[a2,y]of[[67,0],[74,-3]]){let q=f-a2;q>=0&&q<10&&art(d,31+q*1.4,28+y-q*.8,["\
.##",".#.","##."],{"#":L2})}}}),add("stuffed","Peckish","Is full and happy",{once:1,len:64,pose:f=>{let p=f%12<6?0:1,on=bump(f,2,8,54,62),b=f>33&&f<42;return{ax:lerp2(REST.ax,31+p*
2,on),ay:lerp2(REST.ay,41-p,on),br:b?-2:-on,tx:b?1:0,eye:b?"wide":f>5?"happy":"open",mouth:b?"yawn":f>41&&f<48?"o":"grin",blush:f>41?2:0,glow:1+.8*on,gem:1+.5*on,hy:b?-3*arc((f-33)/
9):0}},fx:(d,f)=>{let k=f-35;if(k>=0&&k<22){let r2=2+k*.35,x=32+k*1.9,y=36-k*.8;for(let i=0;i<26;i++){if(k>14&&i%3<(k-14)/3)continue;let a2=TAU*i/26;put(d,x+Math.cos(a2)*r2,y+Math.
sin(a2)*r2,k<6?L2:k<12?"#d9d4dc":"#a9a4b2")}}}}),add("roll","Being a rock","Rolls along",{curl:1,speed:TAU*12.5/24,pose:(f,o)=>{let s=o.dir||1;return{ball:[TAU*f/24*s],dy:f%6<2?-1:
0,hy:-3-(f%12<6?1:0),tilt:-.8*s,tipx:-3*s,tipy:wave(f,4),...staff(s<0?-7:-5,-4+wave(f,2)),gem:1.5}},bg:(d,f,P,o)=>{let s=o.dir||1;for(let i=0;i<5;i++){let k=(f+i*3)%15;put(d,26-s*(12+
k*2),46-arc(k/15)*5,i%2?"#8a8494":L1)}}}),add("slam","Being a rock","Shakes the ground",{once:1,len:60,pose:f=>{let up=ease2(ramp(f,8,16)),fall=ramp(f,20,23)**2,hit=f>=23;return{by:f<
8?2*ease2(ramp(f,1,6)):hit&&f<28?3:0,br:f<8?2*ease2(ramp(f,1,6)):f<23?-1:f<28?3:f<31?1:0,dy:hit?0:-15*up*(1-fall),air:f>9&&!hit?1:0,hy:f>20&&f<25?-7:f<30&&hit?2:0,l1x:hit&&f<30?-2:
0,l2x:hit&&f<30?2:0,ax:46,ay:f>8&&!hit?24:40,...staff(-2,f>8&&!hit?-4:0),eye:f>6&&f<30?"cross":f>34?"happy":"open",mouth:f>34?"grin":"flat",glow:hit?2-ramp(f,30,50):1.3,gem:hit?1.8-
.8*ramp(f,30,50):1}},bg:(d,f)=>ground(d,t=>[[-3,9],[-10,14],[-15,7],[55,9],[61,15],[67,8]].forEach(([x,h],i)=>{let s=23+i%3*2,k=snap(ramp(f,s,s+4))*(1-ease2(ramp(f,44,54)));k>.05&&
hexRock(t,x,47,2,f<s+10?L1:ROCK[4],Math.round(h*k),1)})),fx:(d,f)=>{dust(d,f-23,26),embers(d,f,26,46,8,20,22,14,23,26)}}),add("sneeze","Being a rock","Sneezes sparks",{once:1,len:50,
pose:f=>{let w=f<20?ease2(ramp(f,3,18)):0,out=f>=20&&f<26;return{br:out?3:-2*w-(f>9&&f<13?-1:0),by:out?1:0,tilt:1.4*w-(out?1.6:0),hy:-2*w-(f>19&&f<34?11*arc(ramp(f,19,34)):0),tx:out?
2:0,eye:f>4&&f<27?"shut":f<32?"wide":"open",mouth:out?"open":f<20&&f>5?"o":f<36?"dot":"smile",ax:lerp2(43,37,bump(f,5,12,26,32)),ay:39,glow:1+w-(out?1:0),blush:f>28?2:0}},fx:(d,f)=>{
let k=f-20;if(k>=0&&k<14)for(let i=0;i<16;i++){let a2=-.5+hash(i)*1.1,z=k*(1.6+hash(i+40)*1.6),y=38+Math.sin(a2)*z+k*k*.06;y<47&&put(d,29+Math.cos(a2)*z,y,k>9?L0:EMBER[i%4])}}}),add(
"crystals","Being a rock","Shows the crystals inside",{once:1,len:60,pose:f=>{let k=bump(f,5,12,44,52);return{hy:-15*k,hx:3*k,tilt:-1.6*k,ax:lerp2(43,45,k),ay:lerp2(39,20,k),crown:snap(
ramp(f,9,18))*(1-ramp(f,42,46)),eye:f>16&&f<44?"happy":"open",ly:f<16?-1:0,mouth:k>.5?"grin":"smile",gem:1+.6*k}},under:(d,f)=>{f>5&&f<52&&bowl(d,"#54307e")},fx:(d,f)=>{f>16&&f<44&&
[[17,18,0],[31,11,7],[24,9,14]].forEach(([x,y,o])=>{let k=(f+o)%20;k<8&&star(d,x+1,y,k>1&&k<6?2:1,"#ead9ff")})}}),add("cairn","Being a rock","Stacks stones",{once:1,len:100,pose:f=>{
let lift=[6,20,34].some(s=>f>=s&&f<s+8),oops=f>62;return{tx:2,lx:1.5,ly:f<62?.4:f<76?1:0,...staff(lift?1:0,lift?-4:0),gem:lift?1.8:1,br:[14,28,42].some(s=>f>=s&&f<s+3)?1:0,ax:f>52&&
f<62?45:oops&&f<88?46:42,ay:f>52&&f<62?33:oops&&f<88?30:38,eye:f>44&&f<54?"happy":f>60&&f<76?"wide":f>80?"happy":"open",mouth:lift?"flat":f>60&&f<78?"o":"smile"}},bg:(d,f)=>ground(
d,t=>{let z=[[2,4],[4,5],[6,6]],n=[6,20,34].map(s=>snap(ramp(f,s,s+8))),y=47;for(let i=2;i>=0;i--){let[w,h]=z[i],own=y+(1-n[i])*(h+2);y-=h*n[i];let k=Math.max(0,f-60-(2-i)*-1),x=56,
fall=i<2&&f>60,u=fall?x+(i?1.2:-1.3)*Math.min(k,6):x,v=fall?Math.min(47,own+k*k*.35):own,sink=ease2(ramp(f,82,94))*9;n[i]>.02&&part(t,l=>{rect(l,u-w,v-h+1+sink,w*2+1,h-1,ROCK[2]),rect(
l,u-w+1,v-h+sink,w*2-1,1,ROCK[4]),rect(l,u-w+1,v+sink,w*2-1,1,ROCK[1]),put(l,u,v-2+sink,L1),put(l,u+1,v-1+sink,L1)})}}),fx:(d,f)=>{f>67&&f<74&&dust(d,f-67,56)}}),add("solo","Being \
a rock","Plays a rock solo",{pose:f=>{let b=f%8,s=Math.floor(f/8)%2;return{front:1,hold:0,s0x:0,s0y:32,s1x:37,s1y:43,bx:7+3*Math.round(wave(f,4)),bz:35,ax:30,ay:b<4?38:44,br:b<3?1:
0,tilt:flip(f,8,4),hy:b<3?-1:-3,l2y:b<4?-2:0,eye:f<32?"happy":"cross",mouth:f<24?"smile":"open",glow:b<3?1.9:1.2,gem:b<3?1.8:1.1}},fx:(d,f,P)=>{let[x,y]=gemAt(P);for(let i=0;i<3;i++){
let k=(f+i*8)%24;k<20&&art(d,42+i*5+wave(k,4),24-k*1.2,i%2?[".##",".#.","##.","##."]:["####","#..#","#..#","#.##"],{"#":k>15?L0:[L1,L2,"#5fd0c0"][i]})}f%8<3&&line(d,[[x-2,y-5],[x,y-
9],[x-3,y-10],[x,y-15]],GEM[2])}}),add("quantize","Loading a model","Quantizes itself",{once:1,len:72,pose:f=>({eye:f>6&&f<12?"shut":f>60?"happy":"wide",mouth:f>60?"grin":f>10?"o":
"flat",ly:0,br:[10,26,44,56].some(s=>f>=s&&f<s+3)?2:0,ax:44,ay:f>60?28:38,gem:1.4}),post:(d,f)=>{let n=f<11?1:f<27?2:f<45?3:f<57?2:1,t=n<2?d:layer();if(n>1)for(let y=0;y<80;y++)for(let x=0;x<
100;x++){let far=x>51,e2=far?102-x:x,w=Math.min(99,Math.floor((e2-1)/n)*n+1+(n>>1)),u=Math.min(99,far?102-w:w),v=Math.min(79,Math.floor((y-1)/n)*n+1+(n>>1));t[y*100+x]=d[Math.max(0,
v)*100+Math.max(0,u)]}if(f>7&&f<66){let g={1:["###..###","#.#..#.#","#.#..###","###..#.#","..#..###"],2:["###..#.#","#.#..#.#","#.#..###","###....#","..#....#"],3:["###..###","#.#.\
...#","#.#..###","###..#..","..#..###"]}[n];bubble(t,47,4,14,9,(x,y,d2)=>art(d2,x+3,y+2,g,{"#":L0}),bump(f,7,12,58,66))}return t}}),add("overload","Something failed","Runs out of m\
emory",{once:1,len:80,pose:f=>{let n=[10,20,30].filter(s=>f>=s).length,hit=[10,20,30].some(s=>f>=s&&f<s+3),gone=f>47;return{by:gone?0:n,br:gone?f<52?-1:0:n*.6+(hit?2:0),dx:f>34&&f<
47?f%4<2?1:-1:0,l1x:gone?0:-n*.7,l2x:gone?0:n*.7,ly:gone?0:-1,eye:gone?f>72?"open":"dizzy":n>2?"shut":n?"wide":"open",mouth:gone?f>72?"smile":"wavy":n>1?"wavy":"o",ax:46,ay:gone?40:
34-n*3,glow:gone?.4+.6*ramp(f,60,78):1+n*.3,tilt:f>34&&f<47?.6*wave(f,6):0}},fx:(d,f,P)=>{[[0,L1],[1,PAPER],[2,L2]].forEach(([i,c])=>{let s=[10,20,30][i],top=3+P.br+P.by+P.hy-i*7,x=28+
P.dx,y;if(!(f<s-9)){if(f<s-6){star(d,x,-22,f-s+9,GEM[2]);return}if(f<s)y=lerp2(-19,top,((f-s+6)/6)**2);else if(f<47)y=top,x+=f>34?Math.round(wave(f,6)*i):0;else{let k=f-47,v=[-2,1.9,
-1.1][i];if(x+=v*k,y=top-k*.8+k*k*.22,y>60)return}ground(d,g=>part(g,t=>{rect(t,x-5,y-6,11,6,c),rect(t,x-5,y-6,11,1,mix(c,WHITE,.5));for(let j of[-3,0,3])rect(t,x+j,y-3,2,1,INK)}))}}),
smoke(d,f,26,0,2,55,60)}});let near=f=>f<30?1-ease2(ramp(f,23,29)):ease2(ramp(f,41,48));add("knock","Needs you","Knocks on the screen",{pose:f=>{let k=f<24?f%12:99,on=k<5;return{ax:43+
3*near(f),ay:39-4*near(f),br:on?1:0,ly:0,eye:f>30&&f<40?"half":"open",mouth:f<26?"o":"smile",tilt:f>28?1:0,tx:f<28?-1:0}},fx:(d,f)=>{let k=f%12,g=near(f),z=(f>23?5:k<5?6.5:k<7||k>10?
5:3.6)*(.45+.55*g);if(g>.1&&part(d,t=>{if(ell(t,lerp2(44,48,g),lerp2(38,34,g),z,z,ROCK[2]),ell(t,lerp2(43,47,g),lerp2(37,33,g),z-1.6,z-1.6,ROCK[3]),z>4)for(let i of[-3,0,3])line(t,
[[48+i,32],[48+i,35]],ROCK[1])}),f<24&&k>0&&k<6)for(let i=0;i<8;i++){let a2=i*TAU/8+.4;line(d,[[48+Math.cos(a2)*(8+k),34+Math.sin(a2)*(8+k)],[48+Math.cos(a2)*(10+k),34+Math.sin(a2)*
(10+k)]],L2)}}}),add("twirl","Small moments","Spins the staff",{once:1,len:44,pose:f=>{let k=ease2(ramp(f,8,32)),a2=TAU*2*k,out=bump(f,2,8,33,40),cx2=lerp2(7,1,out),cy2=lerp2(31,22,
out);return{front:2,s0x:cx2+Math.sin(a2)*(14-out)-(1-out),s0y:cy2-Math.cos(a2)*(14-out),s1x:cx2-Math.sin(a2)*(14-out)+(1-out),s1y:cy2+Math.cos(a2)*(14-out),grip:.5+.14*(1-out),lx:f>
6&&f<34?-1.4:0,eye:f>33?"happy":"open",mouth:f>33?"grin":"smile",br:f>33&&f<37?2:0,ay:f>33?30:39,ax:45,gem:1.7}},fx:(d,f,P)=>{if(f>9&&f<34){let[x,y]=gemAt(P);for(let j=1;j<5;j++){let q=A.
twirl.pose(f-j*.7),[u,v]=[q.s0x+(q.s0x-q.s1x)*.18,q.s0y+(q.s0y-q.s1y)*.18];u<9&&put(d,u,v,[L2,L2,L1,L0][j-1])}x<9&&star(d,x,y,1)}f>33&&f<40&&flare(d,P,f-33)}}),add("melt","Surprise\
s","Melts, then sets again",{once:1,len:108,pose:f=>{let k=f<62?ease2(ramp(f,12,48)):1-ease2(ramp(f,62,88)),on=f>12&&f<88,top=lerp2(24,36.4,k);return{melt:on?Math.max(.01,Math.min(
1,k)):0,rise:f>62,heat:f<60?.9*ramp(f,1,13):.9*(1-ramp(f,84,104)),hy:on?top-24+(k>.95?.8*wave(f,3):0):f>87&&f<94?-3*arc((f-88)/6):0,tilt:on?1.3*Math.sin(f*.3)*arc(Math.min(1,Math.max(
0,k))*.5+.15):0,glow:1.6-.6*ramp(f,92,106),eye:f<14?"wide":f>88&&f<94?"shut":f>96?"happy":"open",mouth:f<26?"o":f>90?"grin":"flat",br:f>87&&f<91?-2:f>90&&f<94?1:0,gem:1.4,ax:43,ay:39}},
fx:(d,f)=>{if(f<16&&f>3)for(let i=0;i<2;i++){let k=(f+i*5)%9;put(d,[13,40][i],27+k,"#8fd4ee"),put(d,[13,40][i],28+k,"#dff5ff")}if(f>40&&f<70){embers(d,f,26,42,5,14,18);let k=f%14;if(k<
9){let x=f%28<14?11:41;k<7?part(d,t=>ell(t,x,45,k/3,k/3,L2)):star(d,x,43,1)}}for(let x of[14,38])smoke(d,f+x,x,26,2,86+x,92+x)}}),add("dragon","Surprises","Something lives in the h\
at",{once:1,len:92,pose:f=>{let k=bump(f,14,22,70,78);return{hy:f<14?f%4<2&&f>3?-2:0:-17*k,tilt:1.2*k,ly:-1,eye:f>14&&f<26?"wide":f>56?"happy":"open",mouth:f<50?"o":"grin",ax:45,ay:f>
50&&f<68?28:38,br:f>77&&f<80?2:0}},under:(d,f)=>{let k=snap(ramp(f,16,24))*(1-ease2(ramp(f,66,74)));if(f>13&&f<79&&bowl(d,k>.05?L0:"#5a180c"),k<.05)return;let y=26-13*k,s=f<36?-1:1,
x=26+(f>30&&f<42?0:s),G=["#2f7f62","#49b184","#8fe0b0"];hollow(d,t=>{part(t,l=>{rect(l,x-3,y+5,7,14,G[1]),rect(l,x-1,y+6,4,12,"#f0e2b0"),ell(l,x,y+2,5,4,G[1]),rect(l,x+(s>0?2:-7),y+
2,6,4,G[1]),line(l,[[x-3,y-2],[x-4,y-5]],"#f0e2b0"),line(l,[[x+3,y-2],[x+4,y-5]],"#f0e2b0"),rect(l,x-3,y-1,5,1,G[2])}),rect(t,x+s,y+1,2,2,INK),put(t,x+s,y+1,WHITE),put(t,x+s*7,y+3,
G[0])})},fx:(d,f)=>{if(f>46&&f<62){let k=f-46;for(let i=0;i<18;i++){let z=(k*2.2+i*1.7)%22;z>k*3||(put(d,35+z,17+(hash(i)-.5)*z*.7-z*.12,z>15?L0:EMBER[i%3]),put(d,36+z,17+(hash(i+7)-
.5)*z*.6-z*.12,z>13?L1:GEM[2]))}}smoke(d,f,48,14,1,62,65)}}),add("scarves","Surprises","The endless scarf trick",{once:1,len:96,pose:f=>{let tug=f>10&&f<62?(f-10)%13/13:0,out=f>10&&
f<62,back=f>72&&f<84;return{hy:out||f<80&&f>9?-4-(out&&tug<.3?2:0):0,tilt:f>9&&f<80?-.8:0,ax:out?lerp2(43,53,ease2(tug)):f<72&&f>60?52:back?46:43,ay:out?lerp2(26,38,ease2(tug)):f<72&&
f>60||back?30:39,lx:f>8&&f<84?1.5:0,ly:f<62?0:1,eye:f>62&&f<72?"happy":back?"wide":f>86?"happy":"open",mouth:f>50&&f<72?"grin":back?"o":"smile",br:f>83&&f<87?2:0}},fx:(d,f)=>{let n=f<
12?0:f<62?Math.floor((f-10)/3):f<72?17:Math.max(0,17-(f-72)*1.7),C=[CANDY,L2,"#3f9b57","#6cc4ec","#9a6be0"];for(let i=0;i<n;i++){let k=i/6,at=i2=>{let k2=i2/6;if(k2<1)return[40+13*
k2,25+9*k2+5*arc(k2)];let m=i2-6;if(m<3)return[53+m*.7,35+m*3.3];let q=m-3,row=q/4|0,c2=q%4;return[row%2?63-c2*4:51+c2*4,44-row*3]},a2=at(i),b=at(i+1),c=C[(i+(f<62?60-n:0))%5];part(
d,t=>{for(let[u,v]of[[0,0],[1,0],[0,1],[1,1],[2,1]])line(t,[[a2[0]+u,a2[1]+v],[b[0]+u,b[1]+v]],v?mix(c,INK,.18):c)})}}}),add("cake","Surprises","Has cake",{once:1,item:"cake",back:"\
plate",at:[48,38],len:90,pose:f=>{let blow=f>12&&f<24,bite=[38,50,62].some(s=>f>=s&&f<s+5);return{ax:48-(bite?6:0),ay:39,tx:2,lx:1.4,ly:.4,br:f<13?-2*ramp(f,4,12):blow||f>36&&f<74&&
f%4<2?1:0,eye:f>6&&f<13?"shut":f>26&&f<36||f>40?"happy":"open",mouth:blow?"o":bite?"open":f>26&&f<36?"grin":f>40&&f<72?f%4<2?"flat":"dot":"smile",blush:f>26?2:0}},fx:(d,f,P)=>{let n=[
40,52,64].filter(s=>f>=s).length+(f>64?1:0),x=P.ax+3,y=P.ay-2;if(ITEMS.cake(d,x,y,f,n,f<18),f>13&&f<19)for(let i=0;i<3;i++)put(d,36+(f-13)*2+i*2,32-i,"#a9bccf");smoke(d,f,x,y-12,1,
19,22),f>25&&confetti(d,f,16,4,26,L1),f>29&&confetti(d,f,42,-4,30,"#5fd0c0")}}),add("bubble","Surprises","Blows a lava bubble",{once:1,len:74,pose:f=>{let p=f>47&&f<60;return{eye:f<
40?"half":f<48?"wide":p?"shut":f>62?"happy":"open",mouth:f<8&&f%4<2?"flat":"dot",br:f<48?-1.5*ramp(f,10,46):f<51?3:0,hy:f>47&&f<58?-8*arc((f-47)/11):0,lx:0,ly:f<48?.6:0,ax:f>60&&f<
70?36:43,ay:f>60&&f<70?37:39}},fx:(d,f)=>{if(f>9&&f<48){let z=1.5+9*ease2(ramp(f,9,44))+.5*wave(f,6),y=36+z*.2;part(d,t=>{ell(t,27,y,z,z,L1),ell(t,27-z*.1,y-z*.1,z*.8,z*.8,"#ff8f45"),
z>4&&rect(t,27-z*.5,y-z*.55,2,2,GEM[3])})}if(f>47&&f<58){let k=f-47;for(let i=0;i<12;i++){let a2=i*TAU/12;rect(d,27+Math.cos(a2)*(8+k*2),Math.min(46,40+Math.sin(a2)*(7+k)+k*k*.1),2,
1,i%2?L1:L2)}}if(f>47&&f<66)for(let[x,y,w]of[[19,36,5],[30,34,6],[24,39,7],[34,38,3]])rect(d,x,y+Math.max(0,f-56)*.5,w*(1-ramp(f,58,66)),2,L1)}}),add("pushups","Being a rock","Does\
 press-ups",{pose:f=>{let k=.5-.5*Math.cos(TAU*f/16),last=f>32;return{hold:0,by:3-2*k,dy:-4*k,ax:46,ay:46+4*k,bx:6,bz:46+4*k,l1x:-3,l2x:3,l1y:4*k,l2y:4*k,...staff(-9,4*k),eye:last?
"cross":k>.5?"open":"shut",mouth:k>.6?"grin":"flat",heat:.15+f/48*.3,glow:1+k*.8,air:0}},fx:(d,f)=>{let n=Math.floor(f/16);bubble(d,48,2,9,9,(x,y,d2)=>art(d2,x+3,y+2,[[".#.","##.",
".#.",".#.","###"],["###","..#","###","#..","###"],["###","..#",".##","..#","###"]][n],{"#":L0})),f%16<8&&(put(d,12,30-f%16,"#8fd4ee"),put(d,41,29-f%16,"#8fd4ee"))}}),add("guess","\
Writing the answer","Guesses ahead",{once:1,len:84,pose:f=>{let a2=ease2(ramp(f,24,30)),b=ease2(ramp(f,72,80));return{dx:18*(a2-b),lx:f<30?1.5:f<62?-1.5:-1,tx:f<30?2:f<62?-2:0,eye:f>
30&&f<40||f>80?"happy":f>58&&f<68?"half":"open",mouth:f>18&&f<40?"grin":f>56&&f<70?"side":"smile",br:f>29&&f<33?2:0,gem:1.6,glow:1.3,...staff(0,f%12<6?-1:0),ay:f>56&&f<68?32:39}},post:(d,f)=>{
let ghost=(by,c,n)=>{let t=[...d];for(let y=0;y<80;y++)for(let x=0;x<100;x++){let u=x-by,i=y*100+x;u<0||u>=100||t[i]||!d[y*100+u]||y>77||(d[y*100+u]===INK?n>2&&(x+y)%2:(x+y)%2||x%n)||
(t[i]=d[y*100+u]===INK?c:mix(c,INK,.45))}return t};if(f>5&&f<26){let t=ghost(18,L2,f<9?3:2);return f>14&&art(t,56,-4,["......#",".....##","#...##.","##.##..",".###...","..#...."],{
"#":"#5fd07a"}),t}if(f>42&&f<62){let t=ghost(-22,f>52?CANDY:L2,f<46||f>56?3:2);return f>50&&art(t,4,-4,["##..##",".####.","..##..",".####.","##..##"],{"#":CANDY}),t}return d}}),add(
"gauge","Writing the answer","Counts the tokens",{pose:f=>{let k=f<36?ramp(f,0,30):1-ramp(f,38,47);return{...staff(-2,-2-(f%4<2?2*k:0),1),lx:1.5,ly:-.5,tx:1,heat:.5*k,glow:1+k,gem:1+
k,br:f%6<3?1:0,dx:k>.9&&f%2?1:0,eye:k>.9?"wide":"open",mouth:k>.6?"grin":"smile",ax:45,ay:36}},fx:(d,f)=>{let k=Math.min(1,(f<36?ramp(f,0,30):1-ramp(f,38,47))+(f>28&&f<38?f%2*.06:0));
part(d,t=>{ell(t,62,16,10,10,PAPER),rect(t,52,20,21,8,"#c9ad7f")});for(let i=0;i<=12;i++){let a3=Math.PI*(1+i/12);rect(d,62+Math.cos(a3)*8,17+Math.sin(a3)*8,1,1,i>9?CANDY:i>6?L1:"#\
5fae4a")}let a2=Math.PI*(1+k);line(d,[[62,17],[62+Math.cos(a2)*6,17+Math.sin(a2)*6]],INK),rect(d,61,16,3,2,INK);for(let i=0;i<5;i++)rect(d,54+i*4,22,3,4,i<k*5?L1:"#8d7358")}});let puff=(d,f,at,y=14,big=1)=>{
let k=f-at;if(k<-3||k>9)return;let g=k<0?(k+4)/4:1+k*.05,z=k<2?1:1-(k-2)/8;for(let[u,v,s]of[[-12,8,6],[-5,-2,7],[5,-5,7],[12,3,7],[15,11,5],[0,8,8],[-17,14,4]]){let q=s*z*g*big;q>.7&&
(ell(d,26+u*(1+k*.04),y+v-k*.7,q,q,k>4?"#8a8494":"#cfc8d4"),ell(d,25+u*(1+k*.04),y+v-1-k*.7,q*.6,q*.6,k>4?"#a59fae":"#ece7ef"))}if(k>=0)for(let i=0;i<6;i++){let a2=i*TAU/6+.4;put(d,
26+Math.cos(a2)*(12+k*2),y+Math.sin(a2)*(10+k*1.6),i%2?L2:GEM[3])}},worn=(f,a2,b,look)=>f>=a2&&f<b?look:{},EGG="Easter eggs",WORD={N:["#..#","##.#","#.##","#..#","#..#"],O:["###","\
#.#","#.#","#.#","###"],"!":["#","#","#",".","#"],H:["#.#","#.#","###","#.#","#.#"],M:["#...#","##.##","#.#.#","#...#","#...#"]},word=(d,x,y,t,c=L0)=>{for(let k of t)art(d,x,y,WORD[k],
{"#":c}),x+=WORD[k][0].length+1},beast=(d,f,x,y,roar)=>{let F=[L0,L1,L2];for(let i=0;i<9;i++){let h=5+4*hash(i+(f>>1)*9),u=x-9+i*2.2;for(let j=0;j<h;j++)rect(d,u+(j>h*.6?(f>>1)%2:0),
y-27-j+Math.abs(i-4),2,1,F[Math.min(2,j/h*3|0)])}part(d,t=>{poly(t,[[x-9,y-24],[x-13,y-31],[x-11,y-36],[x-5,y-27]],"#6e5a52"),poly(t,[[x+7,y-24],[x+12,y-31],[x+10,y-36],[x+4,y-27]],
"#6e5a52"),ell(t,x,y-9,12,11,"#2b1a1d"),ell(t,x-1,y-21,9,8,"#3a2226")});for(let s of[-5,2])rect(d,x+s,y-23,3,2,L2),put(d,x+s+(s<0?2:0),y-22,WHITE);let m=roar?4:1;rect(d,x-4,y-18,7,
m,L1),roar&&(rect(d,x-3,y-17,5,2,L2),put(d,x-3,y-18,WHITE),put(d,x+1,y-18,WHITE)),line(d,[[x-8,y-8],[x-4,y-5],[x-5,y-1]],L1),line(d,[[x+3,y-11],[x+7,y-7],[x+5,y-3]],L1)};add("pass",
EGG,"You shall not pass",{once:1,len:122,pose:f=>{let up=bump(f,34,42,47,50),hit=f>48&&f<74;return{...worn(f,9,110,{hat:"grey",beard:1}),...staff(-3*up,-9*up),ax:lerp2(43,47,up),ay:lerp2(
39,23,up),dy:-2*up,br:hit&&f<53?3:0,lx:f>14&&f<88?1.5:0,eye:f>16&&f<30?"wide":f>30&&f<74?"cross":f>80&&f<90?"half":f>110?"happy":"open",mouth:f>34&&f<60?"yawn":f>110?"grin":"flat",
gem:up>.2||hit?2:1,glow:hit?1.8:1}},bg:(d,f)=>{if(f<16||f>78)return;let fall=Math.max(0,f-60);ground(d,t=>beast(t,f,60+(f>50&&f<60?f%2:0),48+40*(1-snap(ramp(f,16,30)))+fall*fall*.22,
f>24&&f<60))},fx:(d,f)=>{if(puff(d,f,9),puff(d,f,110),f>32&&f<60&&bubbleR(d,-22,-4,18,11,(x,y,d2)=>word(d2,x+4,y+3,"NO!"),bump(f,32,37,54,60)),f>48&&f<70){let k=f-49,h=44*snap(ramp(
k,0,4))*(1-ease2(ramp(k,12,20)));for(let j=0;j<h;j++){let x=48+3*Math.sin(j/44*Math.PI)|0;put(d,x,47-j,WHITE),put(d,x+1,47-j,GEM[3]),put(d,x-1,47-j,L2),(j+f)%5===0&&put(d,x+2+(j+f)%
3,47-j,L2)}if(k<5)for(let i=0;i<10;i++){let a2=i*TAU/10;line(d,[[5+Math.cos(a2)*(4+k*2),42+Math.sin(a2)*(3+k)],[5+Math.cos(a2)*(7+k*3),42+Math.sin(a2)*(5+k*2)]],GEM[2])}}if(f>50&&f<
88){let w=22*ramp(f,50,56)*(1-ramp(f,80,88));for(let i=0;i<w;i++)put(d,50+i,48+(i%5<2?0:1),L1),i%3===0&&put(d,50+i,47,L2)}embers(d,f,60,46,7,26,9,24,67,72)}});let glove=(d,x,y)=>part(
d,t=>{ell(t,x,y,4.4,4,RED[2]),rect(t,x-2,y-3,3,1,RED[3]),rect(t,x-3,y+3,6,2,"#f6f1ec")});add("champ",EGG,"Goes the distance",{once:1,len:136,pose:f=>{let in_=f>9&&f<126,jab=f>14&&f<
46,k=jab?(f-14)%16:0,L=jab&&k<8?arc(k/8):0,Rr=jab&&k>=8?arc((k-8)/8):0,s=[50,60,70].reduce((n,a2)=>n+ease2(ramp(f,a2,a2+6)),0)*(1-ease2(ramp(f,112,124))),hop=[50,60,70].reduce((n,a2)=>n+
5*arc(ramp(f,a2,a2+6)),0),top=bump(f,78,84,106,114),b=f>82&&f<108?3*Math.abs(wave(f,4)):0;return{...worn(f,9,126,{hat:"none",rod:"none",band:1,gloves:1,hold:0}),dy:-4*s-hop-b,dx:jab?
Math.round(wave(f,6)):0,ax:lerp2(44+9*Rr,46,top),ay:lerp2(35-3*Rr,14,top),bx:lerp2(8-9*L,5,top),bz:lerp2(35-3*L,14,top),l1y:hop>1?-2:0,l2y:hop>1?-1:0,tx:jab?k<8?-1:1:0,eye:jab?"cro\
ss":top>.5?"happy":"open",mouth:jab?"flat":top>.5?"grin":"smile",heat:in_?.25:0,glow:1.4,air:1}},bg:(d,f)=>{let n=i=>snap(ramp(f,47+i*10,53+i*10))*(1-ease2(ramp(f,112,124)));ground(
d,t=>{for(let i=0;i<3;i++){let h=4*n(i);if(h<.5)continue;let y=48-(n(0)*4*(i>0)+n(1)*4*(i>1))-h;rect(t,0+i*4,y,53-i*8,24,INK),rect(t,1+i*4,y,51-i*8,24,"#6f6a78"),rect(t,1+i*4,y,51-
i*8,1,"#b5b0bd")}})},fx:(d,f,P)=>{if(puff(d,f,9),puff(d,f,126),f>14&&f<46){let k=(f-14)%16;k>2&&k<6&&star(d,-7,32,2),k>10&&k<14&&star(d,60,32,2),f%8<4&&(put(d,12,26-f%8,"#8fd4ee"),
put(d,41,25-f%8,"#8fd4ee"))}f>84&&(confetti(d,f,4,-8,84,L1),confetti(d,f,52,-10,90,"#5fd0c0"),confetti(d,f,26,-14,97,"#c39bff"))}});let shades=(d,y)=>{rect(d,13,y,27,1,INK);for(let x of[
15,27])rect(d,x,y,10,5,INK),rect(d,x+1,y+5,8,1,INK),rect(d,x+1,y+1,3,1,"#7d8fb0"),put(d,x+1,y+2,"#7d8fb0")};add("moai",EGG,"Actually from an island",{once:1,len:112,pose:f=>({...worn(
f,9,100,{moai:1,rod:"none",hold:2}),hy:f>8&&f<100?-9+(f>9&&f<13?f%2:0):0,look:f>24&&f<38?f<31?-1:1:0,eye:f>102?"happy":"open",mouth:f>102?"grin":"smile"}),fx:(d,f)=>{if(puff(d,f,9,
24,1.5),puff(d,f,100,24,1.5),f>44&&f<98){let y=lerp2(-38,23,ramp(f,45,56)**2);shades(d,y),f>58&&f<66&&star(d,37,23,f<60||f>64?1:3)}if(f>12&&f<26&&dust(d,(f-12)/2,26),f>66&&f<96)for(let i=0;i<
3;i++){let k=(f-66+i*10)%30;art(d,[50,-4,56][i]+wave(k,2)*2,32-k,[".##",".#.","##.","##."],{"#":[L2,"#8fe3d6",L1][i]})}}});let blade=(d,x,y,held)=>{part(d,t=>{held?(rect(t,x-1,y-20,
3,14,"#cfdbe8"),rect(t,x-1,y-20,1,14,WHITE),put(t,x,y-21,WHITE),rect(t,x-4,y-6,9,2,L2),rect(t,x-1,y-4,3,4,WOOD[1])):(rect(t,x-1,y-9,3,10,"#cfdbe8"),rect(t,x-1,y-9,1,10,WHITE),rect(
t,x-4,y-11,9,2,L2),rect(t,x-1,y-15,3,4,WOOD[1]),rect(t,x-1,y-17,3,2,L2),put(t,x,y-17,L0))})};add("sword",EGG,"The sword in the stone",{once:1,len:150,pose:f=>{let tug=f>24&&f<44||f>
66&&f<80,out=f>80&&f<128;return{...worn(f,9,138,{hat:"none"}),br:tug?f%4<2?0:-1:f>80&&f<84?3:f>44&&f<48?1:0,ly:f>10&&f<128?-1:0,lx:f>10&&f<24?-1:f>24&&f<60?1:0,eye:tug?f%8<4?"shut":
"wide":f>46&&f<58?"half":out&&f>90||f>138?"happy":"open",mouth:tug?"wavy":f>46&&f<58?"flat":out?"grin":"smile",gem:out?1.8:1,glow:out?1.5:1,ax:f>94&&f<124?46:43,ay:f>94&&f<124?27-(f%
8<4?2:0):39}},fx:(d,f)=>{let tug=f>24&&f<44||f>66&&f<80,w=tug&&f%4<2?1:0;if(f>80&&f<126){let g=bump(f,81,88,112,124);for(let j=0;j<9;j++){let a2=-Math.PI/2+(j-4)*.3;line(d,[[33+Math.
cos(a2)*13,6+Math.sin(a2)*11],[33+Math.cos(a2)*(13+11*g),6+Math.sin(a2)*(11+9*g)]],j%2?L2:GEM[2])}}if(f>11&&f<81&&blade(d,26+w,25),f>8&&f<60){let j=ramp(f,15,23),off=Math.max(0,f-45),
x=f<24?lerp2(56,33,j):33+off*2.4,y=f<24?lerp2(47,24,j)-12*arc(j)+14*(1-ease2(ramp(f,9,15))):24-off*2.4+off*off*.52;ground(d,t=>kid(t,x,y,"slate",f,{face:-1,gear:"helm"}))}if(f>50&&
f<138){let j=ramp(f,57,65),up=snap(ramp(f,80,86)),bye=ramp(f,122,137),x=f<66?lerp2(60,33,j):lerp2(33,60,bye),y=f<66?lerp2(47,24,j)-12*arc(j)+14*(1-ease2(ramp(f,51,57))):lerp2(24,80,
bye*bye)-10*arc(bye);ground(d,t=>{f>80&&blade(t,x-4,y-3-4*up,1),kid(t,x,y,"spark",f,{face:f<80?-1:0,mood:f>80?"happy":0,gear:f>88?"crown":null})})}puff(d,f,9),puff(d,f,138),f>88&&(confetti(
d,f,6,2,90,L2),confetti(d,f,56,0,96,L1))}}),add("boulder",EGG,"The temple of the boulder",{curl:1,speed:4.4,pose:(f,o)=>({hat:"none",rod:"none",ball:[f*.34*(o.dir||1)],dy:-2*Math.abs(
wave(f,6)),hold:2,glow:1.4}),bg:(d,f,P,o)=>{let s=o.dir||1;for(let i=0;i<6;i++){let k=(f*2+i*5)%20;put(d,26-s*(10+k),46-arc(k/20)*(3+i%3*2),i%2?"#8a8494":L1)}let x=26+s*(34+3*wave(
f,2));kid(d,x,47,"sandy",f*2,{job:"walk",hop:3*arc(f%6/6),face:f%24<8?-s:s,gear:"fedora"}),f%12<6&&(put(d,x-s*6,34-f%12,"#8fd4ee"),put(d,x-s*8,37-f%12,"#8fd4ee"))}});let broom=(d,x,f,k=1)=>{
let s=f%12<6?1:0,y=47+34*(1-k);ground(d,t=>{part(t,l=>{rect(l,x-1,y-30,2,20,WOOD[2]),rect(l,x-1,y-30,1,20,WOOD[1]),poly(l,[[x-3,y-12],[x+2,y-12],[x+4,y-4],[x+4,y-1-s],[x+1,y-1-s],[
x,y-4],[x-2,y-1-(1-s)],[x-5,y-1-(1-s)],[x-5,y-4]],"#d9a94e"),rect(l,x-3,y-12,6,1,RED[2]);for(let q of[-1,1])line(l,[[x,y-20],[x+q*6,y-17]],WOOD[1]),rect(l,x+q*7-2,y-15+(q>0?s:1-s),
5,5,"#7b8fa6"),rect(l,x+q*7-2,y-15+(q>0?s:1-s),5,1,"#6cc4ec")}),k>.9&&f%6<3&&put(t,x+(s?7:-7),y-18,"#b9ecfb")})};add("broom",EGG,"The apprentice and the brooms",{once:1,len:144,pose:f=>{
let c=f>16&&f<78,oh=f>78&&f<108,fix=bump(f,106,111,114,117);return{...worn(f,9,134,{hat:"blue"}),...staff(-1,(c?-3+3*wave(f,4):0)-8*fix),ax:47,ay:c?29+5*wave(f,4,.5):oh?28+(f%4<2?0:
2):39,tilt:c?wave(f,2):0,hx:c?wave(f,2):0,br:c&&f%12<6?1:f>114&&f<119?3:0,lx:oh?f%12<6?-1.5:1.5:c?1.4*wave(f,2):0,eye:c?f%48<26?"shut":"happy":oh?"wide":f>120?"half":"open",mouth:c?
"smile":oh?"o":f>118&&f<134?"wavy":"smile",gem:c||fix>.1?1.8:1}},bg:(d,f)=>{let gone=1-ease2(ramp(f,114,122));broom(d,62,f,snap(ramp(f,16,28))*gone),f>40&&broom(d,-13,f+6,snap(ramp(
f,40,50))*gone),f>58&&broom(d,50,f+3,snap(ramp(f,58,68))*gone),f>58&&broom(d,-3,f+9,snap(ramp(f,62,72))*gone)},fx:(d,f)=>{puff(d,f,9),puff(d,f,134);let h=9*ease2(ramp(f,66,100))*(1-
ease2(ramp(f,115,126)));if(h>.3)for(let x=-25;x<75;x++){if(Math.abs(x-25)>50*Math.min(1,h/3))continue;let y=48-h+Math.sin(x/5+f/3)*1.2;for(let j=Math.round(y);j<50;j++)(j===Math.round(
y)||(x+j)%2)&&put(d,x,j,j===Math.round(y)?"#b9ecfb":"#2f7fb8")}if(f>18&&f<76)for(let i=0;i<5;i++){let k=(f+i*5)%24;star(d,6+i*11+wave(k,2)*3,0-arc(k/24)*10,k%6<3?1:0,i%2?"#8fd4ee":
L2)}f>114&&f<122&&star(d,8,44,5)}}),add("saber",EGG,"An elegant staff",{once:1,len:128,pose:f=>{let n=f>70&&f<100?-1.35*(1-Math.cos(TAU*2*ramp(f,71,99)))/1:0,hit=[32,46,60].some(a3=>f>=
a3-2&&f<a3+5),i=f<42?0:f<56?1:2,a2=n+(hit?[-.75,-1,-.45][i]:-.12),out=bump(f,24,30,98,106),spin=ease2(ramp(f,66,73))*(1-ease2(ramp(f,97,103))),x=lerp2(6,1,out)+1.5*spin,y=34-9*spin-
(hit?[2,-1,5][i]:0)*out,z=f<118?27*ease2(ramp(f,16,22))*(1-ease2(ramp(f,110,115)))-11*spin:27;return{front:f>=9&&f<118?2:0,...worn(f,9,118,{hat:"hood",rod:"saber"}),...f>=9&&f<118?
{s0x:x+Math.sin(a2)*(z+3),s0y:y-Math.cos(a2)*(z+3),s1x:x-Math.sin(a2)*4,s1y:y+Math.cos(a2)*4,grip:.98}:{},power:z,lx:f>26&&f<70?-1.5:0,tx:f>26&&f<70?-1:0,eye:f>26&&f<70?hit?"cross":
"half":f>100?"happy":"open",mouth:f>98?"grin":"flat",br:hit?1:0,ax:f>24&&f<70?47:43,ay:f>24&&f<70?31:39}},fx:(d,f)=>{puff(d,f,9),puff(d,f,118),[[32,20,-14],[46,26,6],[60,14,-18]].forEach(
([a2,y,up])=>{let k=f-a2;if(k>=-7&&k<0)for(let j=0;j<6;j++)put(d,-4+k*3.4-j,y,"#ff4b5a"),put(d,-4+k*3.4-j,y+1,"#ff9aa2");if(k>=0&&k<3&&star(d,-4,y,4-k),k>=0&&k<8)for(let j=0;j<5;j++)
put(d,-5-k*3-j,y+(k*3+j)*up/24,"#ff4b5a")}),f>11&&f<26&&bubble(d,14,-14,23,11,(x,y,d2)=>word(d2,x+4,y+3,"HMM"),bump(f,11,15,21,26))}});let STONES=["#c39bff","#6cc4ec","#ff5f6d","#f\
fb545","#5fd07a","#ffe08a"];add("snap",EGG,"All six stones",{once:1,len:140,pose:f=>{let up=bump(f,10,18,126,134);return{ax:lerp2(43,49,up),ay:lerp2(39,24,up)-(f>58&&f<62?2:0),gauntlet:bump(
f,9,15,126,133),lx:f>14&&f<58?1.5:0,ly:f>14&&f<58?-1:0,eye:f>54&&f<66?"shut":f>66&&f<100?"wide":f>118?"half":"open",mouth:f<58?"grin":f<118?"o":"side",gem:1.4}},fx:(d,f,P)=>{if(P.gauntlet<
.1)return;let x=P.ax,y=P.ay;if(grow(d,P.gauntlet,x,y,d2=>part(d2,t=>{ell(t,x,y,4.6,4.4,"#e0a02c"),rect(t,x-3,y+4,7,4,"#b8791c"),rect(t,x-3,y-3,4,1,"#ffe08a"),rect(t,x-4,y+4,9,1,"#f\
fe08a")})),f<127&&STONES.forEach((c,i)=>{let at=16+i*6,k=ramp(f,at,at+7),[u,v]=i<4?[x-3+i*2,y-2]:i<5?[x,y+1]:[x+3,y+1];if(k>0&&k<1){let p=lerp2(28+(i-3)*6,u,k),q=lerp2(2,v,k)-14*arc(
k);star(d,p,q,1,c)}else k>=1&&(put(d,u,v,c),f-at<11&&star(d,u,v,2,c))}),f>58&&f<64)for(let i=0;i<12;i++){let a2=i*TAU/12,z=(f-58)*4;line(d,[[x+Math.cos(a2)*(5+z),y+Math.sin(a2)*(4+
z)],[x+Math.cos(a2)*(9+z),y+Math.sin(a2)*(8+z)]],STONES[i%6])}},post:(d,f)=>{let k=f<98?ramp(f,68,92):1-ramp(f,100,116);if(k<=0)return d;let t=layer();for(let y=0;y<80;y++)for(let x=0;x<
100;x++){let c=d[y*100+x];if(!c)continue;let i=y*100+x,u=k*1.5-hash(i)*.3-(1-x/100)*.8;if(u<=0){t[i]=c;continue}if(u>.4||c.length>7)continue;let p=Math.round(x+u*34+hash(i+3)*6),q=Math.
round(y-u*26-hash(i+9)*6);p<100&&q>=0&&hash(i+5)>u&&(t[q*100+p]=mix(c,"#8d7b72",u*2))}return t}}),add("uphill",EGG,"One must imagine it happy",{once:1,len:150,pose:f=>{let k=ease2(
ramp(f,14,74)),go=f>14&&f<74,r2=f>98?1-ease2(ramp(f,116,134)):1,m=11*k*(1-ramp(f,98,103))*r2;return{...staff(-2,0,0),dx:m,tilt:go?.8:0,lx:1.5,ly:f>60&&f<90?-1:0,ax:f>8&&f<78||f>78&&
f<88?45:43,ay:f>8&&f<78?33-3*k:f>78&&f<88?26:39,...go?walkGo(f):{},br:f>97&&f<104?4:f>110&&f<122?2:0,heat:go?.4*k:0,glow:go?1.5:1,eye:go?f%20<10?"cross":"shut":f>76&&f<85?"happy":f>
84&&f<98?"wide":f>97&&f<110?"dizzy":f>110&&f<126?"half":f>136?"happy":"open",mouth:go?"wavy":f>76&&f<85?"grin":f>84&&f<104?"o":f>110&&f<128?"flat":"smile"}},bg:(d,f)=>ground(d,t=>{
let h=ease2(ramp(f,0,13))*(1-ease2(ramp(f,136,148)));part(t,l=>{poly(l,[[46,48+22*(1-h)],[63,32+34*(1-h)],[67,33+34*(1-h)],[73,48+22*(1-h)],[73,70],[46,70]],"#46303a"),line(l,[[46,
48+22*(1-h)],[63,32+34*(1-h)],[67,33+34*(1-h)]],"#8a6a5e")})}),fx:(d,f)=>{let h=ease2(ramp(f,0,13))*(1-ease2(ramp(f,136,148))),k=f<86?ease2(ramp(f,14,74)):1-ramp(f,86,97)**2,x=52+11*
k+(f>97&&f<106?3*arc((f-97)/9):0),y=38-13*k+34*(1-h),a2=x/5;if(ground(d,t=>{part(t,l=>{ell(l,x,y,7,7,ROCK[2]),ell(l,x-1,y-1,5,5,ROCK[3])}),line(t,[[x+Math.cos(a2)*5,y+Math.sin(a2)*
5],[x+Math.cos(a2+.5)*2,y+Math.sin(a2+.5)*2]],ROCK[1]),line(t,[[x+Math.cos(a2+3)*6,y+Math.sin(a2+3)*6],[x+Math.cos(a2+3.6)*3,y+Math.sin(a2+3.6)*3]],ROCK[1])}),f>20&&f<74&&f%10<6&&(put(
d,12,22-f%10,"#8fd4ee"),put(d,46,20-f%10,"#8fd4ee")),f>97&&f<101&&star(d,46,34,4),f>99&&f<112)for(let i=0;i<3;i++)star(d,26+14*Math.cos(f/3+i*2.1),-2+3*Math.sin(f/3+i*2.1),1)}});function walkGo(f){
return{l1x:2*wave(f,4),l2x:-2*wave(f,4),l1y:Math.min(0,-2*wave(f,4,.25)),l2y:Math.min(0,2*wave(f,4,.25))}}add("moonride",EGG,"Phones home",{speed:3,pose:(f,o)=>({...A.fly.pose(f,o)}),
fx:(d,f,P,o)=>{let s=o.dir||1,x=26+P.dx+s*22,y=43+P.dy;kid(d,x,y,"moss",f,{face:s,gear:"blanket"}),A.fly.fx?.(d,f,P,o)}});let CREWED="With the others",CLAY=["#7c3512","#ad541d","#d\
c7a2e","#f09a4a","#ffc27c"],drops=(d,f,x,y,s=1)=>{for(let o of[0,8]){let k=(f+o)%16;k<10&&(put(d,x+s*k*.7,y-3+k*k*.12-k*.5,"#8fd4ee"),put(d,x+s*k*.7,y-4+k*k*.12-k*.5,"#d6f2fb"))}};
add("scared",CREWED,"Sees what is coming",{pose:(f,o)=>{let s=o.dir||1,t=f%4<2?1:0;return{dx:t,by:1,br:t,hy:-3+t,tipy:-3,tilt:-s,lx:1.5*s,tx:2*s,eye:"wide",mouth:f%24<14?"wavy":"o",
ax:40,ay:34+t,...staff(0,-1,wave(f,12)*.8),glow:.6+.3*t,gem:.7}},fx:(d,f,P,o)=>drops(d,f,26-(o.dir||1)*17,20,-(o.dir||1))}),add("flee",CREWED,"Runs for his life",{speed:3,pose:(f,o)=>{
let s=o.dir||1,back=bump(f,20,24,36,40);return{...gait(f,s,3,8,5),ax:47+wave(f,6),ay:24+3*wave(f,6,.2),hy:-4+2*wave(f,6),tipx:-5*s,tipy:-2,tx:lerp2(4*s,-3*s,back),lx:lerp2(1.5*s,-1.5*
s,back),eye:"wide",mouth:"open",glow:1.5}},bg:(d,f,P,o)=>{let s=o.dir||1;for(let j of[0,4,8]){let k=(f+j)%12,z=2.6-k*.2;z>.5&&ell(d,26-s*(12+k*2.4),46-k*.5,z,z*.8,k<6?"#8a8494":"#6\
b6675")}},fx:(d,f,P,o)=>drops(d,f,26-(o.dir||1)*17,19,-(o.dir||1))}),add("ko",CREWED,"Gets bowled over",{len:60,once:1,hold:1,pose:f=>{let t=ramp(f,2,15),up=f>1&&f<15,k=ease2(ramp(
f,12,16)),b=arc(ramp(f,17,22)),h=ramp(f,3,24),out=ease2(ramp(f,20,40));return{bare:f<22,dy:up?-11*arc(t):-2*b,dx:up?f%2?2:-1:0,sit:k>.5?1:0,by:2*k+(f>15&&f<18?2:0),br:f>14&&f<18?3:
out>.5?1:0,hy:f<24?-15*arc(h)+6*ease2(ramp(f,14,24)):6+1.5*arc(ramp(f,24,28)),tilt:f<24?2.4*Math.sin(h*TAU):1.4*out,tipy:f<24?-4:3,ax:lerp2(47,40,k),ay:lerp2(24,43,k),l1x:up?-2:0,l2x:up?
2:0,...staff(-2*k,up?-4*arc(t):0,-3*out),eye:f<24?"dizzy":"shut",mouth:f<24?"open":"wavy",glow:1-.95*out,gem:1-.85*out,cold:out,air:up?1:0}},fx:(d,f,P)=>{if(f<3&&star(d,12,30,4),dust(
d,f-15,26),dust(d,f-16,26,45),f>24)for(let i=0;i<4;i++){let a2=TAU*(f/24+i/4);star(d,27+18*Math.cos(a2),6+3.4*Math.sin(a2),Math.sin(a2)>0?1:0,L2)}if(f>32){let[x,y]=gemAt(P);smoke(d,
f,x,y-3,2,32)}}}),add("slip",CREWED,"Slips on the ice",{len:74,once:1,pose:f=>{let run=f<15,w=f*1.9,up=f>=15&&f<27,t=ramp(f,15,27),sat=ease2(ramp(f,23,28))*(1-ease2(ramp(f,52,60))),
hit=f>26&&f<31,s=f>58&&f<66?f%4<2?1:-1:0;return{dy:up?-9*arc(t):0,dx:run?Math.round(1.5*Math.sin(w/2)):s,sit:sat>.5?1:0,by:2*sat+(hit?2:0),br:hit?3:f>51&&f<57?-1.5:sat>.5?1:0,tilt:run?
1.6*Math.sin(w/2):up?-2+3*t:1.2*sat+s,tipx:2*s,tipy:up?-4:2*sat,hy:up?-12*arc(ramp(f,17,30)):f<31&&f>26?-12*arc(ramp(f,17,31)):4*sat,bare:f>16&&f<30,ax:run?46+Math.sin(w):lerp2(47,
41,sat),ay:run?27+3*Math.sin(w):lerp2(25,42,sat),l1x:run?5*Math.sin(w):up?-4:0,l2x:run?-5*Math.sin(w):up?4:0,l1y:run?-2*Math.max(0,Math.cos(w)):up?-4:0,l2y:run?-2*Math.max(0,-Math.
cos(w)):up?-3:0,...staff(run?-2*Math.sin(w):-2*sat,up?-5*arc(t):0,run?3*Math.sin(w/2):-3*sat),eye:f<27?"wide":f<46?"dizzy":s?"shut":f>65?"half":"open",mouth:f<27?"open":f<48?"wavy":
"flat",air:up?1:0}},fx:(d,f)=>{if(dust(d,f-27,26),dust(d,f-28,26,45),f>29&&f<48)for(let i=0;i<3;i++){let a2=TAU*(f/24+i/3);star(d,27+17*Math.cos(a2),7+3.4*Math.sin(a2),Math.sin(a2)>
0?1:0,L2)}}}),add("getup",CREWED,"Gets back up",{len:52,once:1,pose:f=>{let lit=f<8?0:f<20?f%4<2?.7:.15:1,u=ease2(ramp(f,22,29)),s=f>30&&f<40?f%4<2?1:-1:0;return{sit:u<.5?1:0,by:2*
(1-u),br:f<22?1:f<27?-2*arc(ramp(f,22,27)):0,hy:6*(1-ramp(f,24,30))-3*arc(ramp(f,24,32)),tilt:1.4*(1-u)+s,tipx:2*s,tipy:3*(1-u),dx:s,ax:lerp2(40,43,u),ay:lerp2(43,39,u),...staff(-2*
(1-u),0,-3*(1-u)),glow:.05+.95*lit*ramp(f,6,24),gem:.15+.85*ramp(f,18,30),cold:1-ease2(ramp(f,8,24)),eye:f<10?"shut":f<22?"half":s?"shut":f>42?"cross":"open",mouth:f<24?"wavy":"fla\
t"}},fx:(d,f)=>{if(f<12)for(let i=0;i<4;i++){let a2=TAU*(f/24+i/4);star(d,27+18*Math.cos(a2),6+3.4*Math.sin(a2),Math.sin(a2)>0?1:0,L2)}embers(d,f,26,24,6,16,12,18,18,34)}}),add("le\
ap",CREWED,"Jumps off the edge",{len:28,once:1,pose:f=>{let c=bump(f,0,6,7,10),t=ramp(f,8,24),e2=ease2(ramp(f,16,26)),go=f>8;return{by:3*c,br:3*c-(f>7&&f<12?2:0),dy:go?-18*arc(t*.62)+
9*e2:0,hy:go?-7*ramp(f,10,20):2*c,tipy:go?-5:2*c,ax:lerp2(43,48,ramp(f,7,11)),ay:lerp2(39,23,ramp(f,7,11))+4*c,l1x:go?-2:-c,l2x:go?2:c,l1y:go?-1:0,l2y:go?-2:0,...staff(-2*e2,go?-5:
2*c),eye:f<9?"cross":"wide",mouth:f<9?"flat":f<18?"grin":"open",glow:1.4,air:go?1:0}},fx:(d,f)=>dust(d,f-8,26)}),add("cheer-all",CREWED,"Parties with everybody",{pose:f=>{let h=Math.
abs(Math.sin(TAU*f/24)),s=flip(f,12,3);return{dy:-5*h,br:h<.2?2:0,hy:-3*h,tilt:s,tipx:-3*s,tipy:-2*h,l1x:-h,l2x:h,ax:46,ay:26-4*h,...staff(0,-6*h),eye:f%24<14?"happy":"open",mouth:"\
grin",glow:1.6,gem:1.6,blush:2}},fx:(d,f,P)=>{let[x,y]=gemAt(P);for(let i=0;i<8;i++){let k=(f+i*3)%24,a2=i*TAU/8+.4;k<16&&put(d,x+Math.cos(a2)*k*.9,y+Math.sin(a2)*k*.8+k*k*.03,[L1,
L2,"#5fd0c0","#c39bff"][i%4])}}});let plates=(d,P)=>{let T=Math.round(P.by+P.br),g=Math.round(P.by),c=mix(ROCK[1],CLAY[0],P.clay);for(let l of[[[14,31],[19,27],[24,24]],[[28,24],[31,
27],[38,27]],[[12,36],[16,40],[22,41]],[[22,41],[27,39],[33,42]],[[37,33],[36,38],[33,42]]])line(d,l.map(([x,y])=>[x+P.dx,y+P.dy+(y<33?T:g)]),c)},trunks=(d,P)=>{let g=Math.round(P.
by),X=P.dx,Y=P.dy+g;for(let y=39;y<46;y++)for(let x=11;x<42;x++){let i=(y+Y+oy)*100+x+X+ox,c=d[i];c&&c!==INK&&c.length<8&&put(d,x+X,y+Y,y===39?"#6f93e6":x>33?"#263d86":"#3559b5")}},
fist=(d,x,y,P)=>part(d,t=>{let c=i=>mix(ROCK[i],CLAY[i],P.clay);rect(t,x-4,y-3,9,7,c(2)),rect(t,x-3,y-4,7,9,c(2)),rect(t,x-3,y-4,6,1,c(4)),rect(t,x-4,y-3,1,5,c(3));for(let i of[-1,
2])rect(t,x+i,y-1,1,4,c(0));rect(t,x-3,y+4,7,1,c(1))});add("hero",CREWED,"Stands with the heroes",{len:84,once:1,pose:f=>{let k=ease2(ramp(f,8,16))*(1-ease2(ramp(f,68,76))),hit=[26,
34].some(a2=>f>=a2&&f<a2+3),near2=bump(f,21,26,36,42),big=f>=9&&f<72;return{...worn(f,9,72,{hat:"none",rod:"none",bare:1}),clay:k,hold:big?0:1,big,bx:lerp2(8,19,near2)-(near2>.5&&!hit?
4:0),bz:lerp2(38,38,near2)+(f>44&&f<68?1:0),ax:lerp2(43,33,near2)+(near2>.5&&!hit?4:0),ay:38+(f>44&&f<68?1:0),l1x:-2*k,l2x:2*k,br:f<9?2*ramp(f,2,7):hit?1:f>8&&f<14?-2:0,glow:lerp2(
1,1.3,k),eye:big?"cross":"open",mouth:hit?"open":f>44&&f<68?"grin":"flat",dx:hit&&f%2?1:0}},fx:(d,f,P)=>{P.big&&(trunks(d,P),plates(d,P),fist(d,Math.round(P.bx+P.dx),Math.round(P.bz+
P.dy),P),fist(d,Math.round(P.ax+P.dx),Math.round(P.ay+P.dy),P)),puff(d,f,9),puff(d,f,72);for(let a2 of[26,34])f>=a2&&f<a2+4&&star(d,26,36,6-(f-a2))}});let flake=(d,x,y,n)=>{n>0&&art(
d,x-3,y-3,n>1?["...#...",".#.#.#.","..###..","###.###","..###..",".#.#.#.","...#..."]:[".......","...#...","..#.#..",".#.#.#.","..#.#..","...#...","......."],{"#":"#dff5ff"})};add(
"flake","In winter","Catches a snowflake",{once:1,len:72,pose:f=>({ax:47,ay:39-7*bump(f,6,14,48,56),lx:f<30?1.5:1.2,ly:f<24?-1:f<46?.3:0,tx:2*bump(f,2,8,50,58),eye:f>26&&f<34?"happ\
y":f>40&&f<52?"wide":f>58?"happy":"open",mouth:f>40&&f<54?"o":"smile",glow:1+.4*bump(f,30,38,44,54)}),fx:(d,f)=>{f<28?flake(d,48+Math.sin(f/4)*5*(1-f/28),lerp2(-22,27,f/28),f<3?0:f<
6?1:2):f<42&&flake(d,48,27,f<36?2:1),smoke(d,f,48,27,2,39,46),f>41&&f<50&&put(d,48,30+(f-41)*1.8,ICE[1])}}),add("snowman","In winter","Builds a snowman",{once:1,len:132,pose:f=>{let cast=f>
4&&f<46,melt=f>74&&f<104;return{tx:2,lx:1.5,ly:melt?1:.3,...staff(cast?2:0,cast?-4+Math.round(wave(f,6)):0,cast?3:0),gem:cast?1.8:1,glow:cast?.6:melt?1.8:1,ax:f>46&&f<58?47:f>58&&f<
74?46:43,ay:f>46&&f<58?30:f>58&&f<74?26:39,eye:f>58&&f<74?"happy":f>76&&f<96?"wide":f>114?"happy":"open",mouth:cast?"flat":f>58&&f<74?"grin":f>76&&f<110?"o":"smile",br:f>58&&f<74&&
f%8<4?1:0,blush:f>114?2:0}},bg:(d,f)=>ground(d,t=>{let a2=snap(ramp(f,12,26)),b=snap(ramp(f,26,40)),m=ease2(ramp(f,76,106)),pool=m*(1-ease2(ramp(f,114,128)));pool>.1&&(ell(t,57,47,
8*pool,1.6,ICE[1]),ell(t,56,47,5*pool,.8,ICE[2]));let r1=6*a2*(1-m),r2=4.4*b*(1-m),y1=47-r1,y2=47-2*r1-r2+1;if(r1>.8&&part(t,l=>{ell(l,57,y1,r1,r1,SNOW),ell(l,58.5,y1+1,r1*.6,r1*.6,
"#dbe8f4")}),r2>.8){if(part(t,l=>ell(l,57,y2,r2,r2,SNOW)),f>46){let y=Math.round(y2);r2>2&&(put(t,55,y-1,INK),put(t,58,y-1,INK)),rect(t,52,y+1,4,1,L1)}if(f>40){let y=y2-r2-70*(1-ramp(
f,41,48)**.8);part(t,l=>{rect(l,53,y-1,9,1,HAT[2]),rect(l,55,y-4,5,3,HAT[2]),rect(l,57,y-6,3,2,HAT[1])})}}else m>.8&&part(t,l=>{let s=7*ease2(ramp(f,116,128));rect(l,53,46+s,9,1,HAT[2]),
rect(l,55,43+s,5,3,HAT[2]),rect(l,57,41+s,3,2,HAT[1])})}),fx:(d,f,P)=>{if(f>6&&f<44){let[x,y]=gemAt(P);for(let i=0;i<6;i++){let k=(f+i*3)%18/18;put(d,lerp2(x,57,k),lerp2(y,40,k)-14*
arc(k),i%2?WHITE:ICE[2])}}f>47&&f<52&&star(d,57,27,f<50?2:1),smoke(d,f,57,34,2,81,90)}}),add("snowball","In winter","Throws a snowball at you",{once:1,len:76,pose:f=>{let w=bump(f,
14,22,23,26);return{ax:lerp2(45,50,w),ay:f<14?38:f<23?lerp2(38,24,w):f<30?40:f>40&&f<66?36:39,tilt:w-(f>22&&f<30?1:0),br:f>22&&f<27?2:f>44&&f%6<3?1:0,eye:f>10&&f<23?"half":f>32?"ha\
ppy":"open",mouth:f>10&&f<23?"side":f>30?"grin":"smile",gem:f<14?1.7:1,blush:f>40?2:0}},fx:(d,f,P)=>{if(f<14){let[x,y]=gemAt(P);for(let i=0;i<6;i++){let k=(f+i*2.3)%14/14;put(d,lerp2(
x,47,k),lerp2(y,35,k)-12*arc(k),i%2?WHITE:ICE[2])}}let ball=(x,y,z)=>part(d,t=>{ell(t,x,y,z,z,SNOW),ell(t,x+z*.25,y+z*.25,z*.6,z*.6,"#dbe8f4")});if(f>3&&f<24)ball(P.ax+1,P.ay-3,Math.
min(3.4,f/3));else if(f>23&&f<31){let k=(f-23)/7;ball(lerp2(50,27,k),lerp2(24,12,k),3.4+15*k*k)}else if(f>30&&f<66){let s=ease2(ramp(f,40,66)),y=12+24*s;for(let[u,v,z]of[[0,0,15],[
-14,-6,6],[13,-9,7],[-11,10,7],[15,7,5],[2,-16,5],[-20,4,3],[22,-2,3]]){let q=z*(1-s)*(f<33?1.1:1);q>.6&&(ell(d,27+u,y+v,q,q,SNOW),ell(d,27+u+q*.3,y+v+q*.3,q*.5,q*.5,"#dbe8f4"))}for(let[
u,l]of[[-9,14],[3,20],[12,11]])s>.05&&s<.8&&rect(d,27+u,y+6,2,Math.min(40-y,l*s*1.6),"#c9def0")}}}),add("lights","In winter","Puts up fairy lights",{once:1,len:100,pose:f=>{let on=f>
44&&f<84;return{...staff(-1,f<40?-3-(f%10<5?1:0):0),ax:f<40?lerp2(43,50,ramp(f,4,30)):on?46:43,ay:f<40?lerp2(38,26,ramp(f,4,20)):on?27:39,lx:f<40?1.4:on?f%20<10?-1:1:0,ly:f<84?-1:0,
eye:f>40&&f<48?"wide":f>60&&f<90?"happy":"open",mouth:f>40&&f<50?"o":on?"grin":"smile",gem:f>42&&f<48?2:1.3,glow:1.2}},fx:(d,f,P)=>{let[gx,gy]=gemAt(P),n=Math.round(30*(f<84?ramp(f,
6,40):1-ramp(f,86,97))),at=i=>{let k=i/30,top=4+0*i,hx=P.ax+1,hy=P.ay-1;return k<.3?[lerp2(gx,25,k/.3),lerp2(gy,top,k/.3)+5*arc(k/.3)]:k<.75?[lerp2(25,hx,(k-.3)/.45),lerp2(top,hy,(k-
.3)/.45)+5*arc((k-.3)/.45)]:[hx+7*((k-.75)/.25)+1,lerp2(hy,45,(k-.75)/.25)]};for(let i=1;i<=n;i++)line(d,[at(i-1),at(i)],"#2c7040");for(let i=2;i<=n;i+=3){let[x,y]=at(i),c=[CANDY,L2,
"#6cc4ec","#5fd07a","#c39bff"][(i/3|0)%5],lit=f>43&&((i/3|0)+(f>>2))%3;rect(d,x,y+1,2,3,lit?c:mix(c,INK,.55)),lit&&(put(d,x,y+1,WHITE),(i/3|0)%2&&(put(d,x-2,y+2,mix(c,INK,.3)),put(
d,x+3,y+2,mix(c,INK,.3))))}}}),add("carols","In winter","Sings carols with the crew",{pose:f=>({tilt:wave(f),hx:wave(f),dx:Math.round(wave(f)),mouth:f%12<7?"yawn":"dot",eye:"happy",
ax:44,ay:34+2*wave(f,2),br:f%12<6?1:0,...staff(-1,f%24<4?-2:0),glow:1.4,gem:1.5,blush:2}),bg:(d,f)=>TEAM.forEach(([x,n],i)=>kid(d,x,47,n,f+i,{mood:"happy",hop:(f+i*12)%24<8?3*arc((f+
i*12)%24/8):0})),fx:(d,f)=>{TEAM.forEach(([x],i)=>{(f+i*6)%12<6&&rect(d,x,44,1,1,INK)});for(let i=0;i<5;i++){let k=(f+i*9.6)%48;k<40&&art(d,[-12,0,48,58,64][i]+wave(k,3)*2,28-k*1.1,
i%2?[".##",".#.","##.","##."]:["####","#..#","#..#","#.##"],{"#":[L2,"#8fe3d6",L1,"#c39bff",GEM[2]][i]})}}}),add("slide","In winter","Slides over the ice",{speed:3.5,pose:(f,o)=>{let s=o.
dir||1,w=wave(f,3),oops=f>26&&f<40;return{tx:s>0?3:-2,lx:1.4*s,tilt:-s*.8+w*(oops?1:.4),tipx:-4*s,tipy:wave(f,4),...staff((s<0?-7:-4)+(oops?2*w:0),-2,s<0?-2:1),grip:.72,ax:48,ay:oops?
27+3*wave(f,8):32+2*w,l1x:-2*s,l2x:3*s,l1y:s>0?-2:0,l2y:s<0?-2:0,toe:2*s,eye:oops?"wide":"open",mouth:oops?"o":"grin"}},bg:(d,f,P,o)=>{let s=o.dir||1;rect(d,2,48,48,1,ICE[1]),rect(
d,8,49,38,1,ICE[2]);for(let i=0;i<7;i++){let k=(f*2+i*6)%26;put(d,26-s*(12+k),46-arc(k/26)*(3+i%3*2),i%2?WHITE:ICE[2])}}}),add("stone","Switched off","Turns back to stone",{once:1,
hold:1,pose:f=>{let k=ease2(ramp(f,8,34));return{by:2*k,sit:k>.5?1:0,glow:1-k,gem:1-.95*k,cold:k,hy:3*k,tipy:2*k,ax:lerp2(43,38,k),ay:lerp2(39,43,k),eye:f>24?"shut":f>14?"half":"op\
en",mouth:f>20?"flat":"smile"}},fx:(d,f,P)=>{if(f>30){let[x,y]=gemAt(P);smoke(d,f,x,y-3,1)}}}),Object.entries({idle:12,sway:14,stars:12,yawn:15,charge:18,load:18,ponder:13,deep:12,
work:20,turbo:24,juggle:18,cold:10,sleep:9,campfire:9,walk:16,run:20,carry:20,roll:20,crew:18,call:18,fall:20,land:20,drag:18,giggle:20,dance:18,fishing:18,peek:13,slam:20,solo:18,
twirl:20,pushups:18,gauge:20,slide:20,snowball:20,carols:14,melt:14,pass:18,champ:20,sword:18,boulder:22,scared:18,flee:20,ko:20,slip:20,"fish-bite":18,"fish-show":18,"fish-robbed":18,
getup:18,leap:20,"cheer-all":18,hero:18,broom:18,saber:20,snap:18,uphill:18}).forEach(([k,v])=>{A[k].fps=v});let SOLO={conduct:"crew",tapcall:"call",cheer:"thanks"};for(let k in SOLO)
Object.defineProperty(A,k,{value:{...A[SOLO[k]],bg:null,fx:null}});let fpsOf=id=>A[id].fps||16,ANIMS=Object.keys(A),total=(id,cycles=1,inHand)=>(A[id].item?14*(inHand?1:2):0)+A[id].
len*cycles,JOIN={call:["crew","conduct"],crew:["crew","thanks"],carry:["give"],run:["walk","carry"],walk:["run"],take:["eat","toss","unwrap"],fly:["moonride"]};function poseAt(id,f,o={}){
let a2=A[id],L=a2.len,n=o.cycles||1,P={...REST,eye:void 0,mouth:"smile",hold:1},phase="loop",g=f,it=null,k=1;if(a2.item&&o.inHand&&(f+=14),a2.item&&(f<14?(phase="in",k=f/14):f>=14+
L*n?(phase="out",k=Math.max(0,1-(f-14-L*n+1)/14)):g=f-14),phase==="loop"){if(g=a2.once?Math.min(g,L-1):(g%L+L)%L,Object.assign(P,a2.pose(g,o)),!a2.speed){let q=a2.pose(a2.once?Math.
max(0,g-2):(g-2+L)%L,o),up=z=>(z.dy||0)+(z.hy||0)+(z.br||0)+(z.by||0),on=z=>(z.dx||0)+(z.hx||0);P.tipy=Math.max(-5,Math.min(5,P.tipy+(up(q)-up(P))*.45)),P.tipx=Math.max(-5,Math.min(
5,P.tipx+(on(q)-on(P))*.6));let v=a2.pose(a2.once?Math.max(0,g-1):(g-1+L)%L,o);for(let z of["ax","ay","bx","bz"])P[z]=(P[z]+(v[z]??REST[z])+(q[z]??REST[z]))/3}}else{let q={...REST,
...a2.pose(phase==="in"?0:L-1,o)},m=ease2(ramp(k,.7,1)),s=ease2(ramp(k,0,.3));for(let key in REST)P[key]=lerp2(P[key],q[key],q.sit&&key==="by"?s:m);P.sit=q.sit&&k>.15,P.hold=q.hold===
0&&k>.9?0:1,P.mouth="o",P.ly=k<.6?-1:P.ly,it=pull(a2,k,P)}P.eye||(P.eye=phase==="loop"&&(g%48===30||g%48===31)?"shut":"open"),P.track&&o.lx!==void 0&&(P.lx=o.lx,P.ly=o.ly,P.tx=o.lx*
.8);let age=f-(a2.item?14:0),left=total(id,n)-1-(a2.item?14:0)-f;return P._={id,g,f,phase,it,k:ease2(k),age,left},a2.curl&&!o.steady&&Math.min(age,left)<CURL&&curl(P,Math.min(age,left)/
CURL),P}let CURL=4,curl=(P,k)=>{P.ball=null,P.sit=k>.4,P.by+=1+3*k,P.br+=1+2*k,P.hy=lerp2(0,P.hy,k),P.eye="shut"},fire=(id,f,o)=>ramp(f,8,20)*(1-ramp(f,total(id,o.cycles)-10,total(
id,o.cycles)));function render(P,o={}){!o.outfit&&o.santa&&(o={...o,outfit:"santa"});let d=layer(),{id,g,f,phase,it,k}=P._,a2=A[id];ox=25,oy=30;let on=clothes(o),egg=P.hat||P.rod||
P.moai;if(o={...o,outfit:on.head,neck:egg?"":on.neck},P.staff=egg?"plain":on.hand||on.head,!P.air&&o.shadow!==!1){let w=15+P.dy*.5;for(let x=Math.round(26-w);x<=26+w;x++)put(d,x+P.
dx,48,"#0000004d"),Math.abs(x-26)<w-2&&put(d,x+P.dx,49,"#0000004d")}let size=a2.item||o.steady||a2.keep&&!o.alone?1:Math.min(1,(P._.left+1)/6,o.joined||a2.held&&!o.alone?1:(P._.age+
1)/6),props=fn=>{if(size>=1)return fn(d);let t=layer();fn(t),pieces2(d,t,size)};phase==="loop"&&a2.bg&&props(l=>a2.bg(l,g,P,o)),a2.always?.(d,f,P,a2.item?k:fire(id,f,o));let thing=()=>{
ITEMS[phase==="out"&&a2.back||a2.item](d,it.x,it.y,f)};figure(d,P,{...o,sit:P.sit,hold:P.hold,eye:P.eye,mouth:P.mouth,blush:P.blush,ball:P.ball,melt:P.melt,under:phase==="loop"&&a2.
under?l=>{let x=ox,y=oy;a2.under(l,g,P),ox=x,oy=y}:null,front:P.front,f,behindHat:it?.under&&it.k>.28?()=>{let x=ox,y=oy;ox=25,oy=30,thing(),ox=x,oy=y}:null}),it&&!it.under&&thing(),
phase==="loop"&&a2.fx&&props(l=>a2.fx(l,g,P,o,f)),a2.fist&&!it?.under&&knuckles(d,P.ax,P.ay,ROCK.map((c,i)=>mix(c,HOT[i],P.heat)),ROCK[0]);let e2=phase==="loop"&&a2.post?a2.post(d,
g,P):d;return o.dark?e2.map(c=>c&&(c.length>7?null:"#1b1420")):e2}let around=(P,o)=>{let{id,g,f,phase,it,k}=P._,a2=A[id],under=layer(),over=layer();return ox=25,oy=30,phase==="loop"&&
a2.bg?.(under,g,P,o),a2.always?.(under,f,P,a2.item?k:fire(id,f,o)),it&&ITEMS[phase==="out"&&a2.back||a2.item](over,it.x,it.y,f),phase==="loop"&&a2.fx?.(over,g,P,o,f),[under,over]},
draw=(id,f,o)=>render(poseAt(id,f,o),o),paint2=(canvas,d)=>{let x=canvas.getContext("2d"),img=x.createImageData(100,80);for(let i=0;i<d.length;i++)if(d[i]){let c=d[i],j=i*4;img.data[j]=
parseInt(c.slice(1,3),16),img.data[j+1]=parseInt(c.slice(3,5),16),img.data[j+2]=parseInt(c.slice(5,7),16),img.data[j+3]=c.length>7?parseInt(c.slice(7,9),16):255}x.putImageData(img,
0,0)};class Mascot{constructor(canvas,opts={}){this.canvas=canvas,canvas.width=100,canvas.height=80,this.opts=opts,this.still=opts.still??matchMedia("(prefers-reduced-motion: reduc\
e)").matches,this.onframe=null,this.id="idle",this.t0=performance.now(),this.last=-1,this.o={},this.end=null,this.blend=0;let tick=now2=>{this.raf=requestAnimationFrame(tick),this.
step(now2)};this.raf=requestAnimationFrame(tick)}play(id,o={}){if(!A[id])throw new Error("No animation called "+id);this.end?.(!1),this.from=this.pose;let p=this.pose?._,was=A[this.
id],joined=JOIN[this.id]?.includes(id);p&&p.left>5&&id!==this.id&&!joined&&(this.rest={l:around(this.pose,{...this.opts,...this.o}),n:5});let next=poseAt(id,0,{...this.opts,...o}),
worn2=q=>[q.hat,q.rod,q.moai,q.beard].join();return this.pose&&worn2(this.pose)!==worn2(next)&&(this.smoke=0),this.blend=this.pose?5:0,this.uncurl=was.curl&&!A[id].curl,this.id=id,
this.o={cycles:1,joined,...o},this.forever=o.cycles===0,this.forever&&(this.o.cycles=1e6),this.t0=performance.now(),this.last=-1,new Promise(r2=>{this.end=ok=>{this.end=null,r2(ok)}})}look(x,y){
this.lx=x,this.ly=y}step(now2){let f=Math.floor((now2-this.t0)/1e3*fpsOf(this.id)*(this.opts.speed||1));if(f===this.last||f<0)return;let n=f-this.last;this.last=f;let a2=A[this.id],
len=total(this.id,this.o.cycles,this.o.inHand);if(!this.forever&&f>=len){if(a2.hold)f=len-1;else{let end=this.end;if(end&&(end(!0),this.end||this.last===-1))return;f=a2.once?len-1:
f%len}a2.hold&&this.end?.(!0)}let o={...this.opts,...this.o};this.lx!==void 0&&(o.lx=this.lx,o.ly=this.ly);let P=poseAt(this.id,this.still?a2.item?34:a2.once?Math.min(20,a2.len-1):
20:f,o);if(this.blend>0&&this.from&&!this.still){let t=1-this.blend/6;for(let k in REST)P[k]=lerp2(this.from[k],P[k],ease2(t));this.uncurl&&this.blend>1&&curl(P,(this.blend-1)/4),this.
blend-=1}this.pose=P;let d=render(P,o);if(this.rest&&!this.still){let{l,n:n2}=this.rest;pieces2(d,l[0],n2/6,!0),pieces2(d,l[1],n2/6),--this.rest.n<1&&(this.rest=null)}this.smoke>=0&&
!this.still&&(puff(d,this.smoke,0,18,1.2),++this.smoke>9&&(this.smoke=-1)),paint2(this.canvas,d),this.onframe?.(n,f)}destroy(){cancelAnimationFrame(this.raf)}}typeof module<"u"&&(module.
exports={OUTFITS,CREW,kid,fpsOf,A,ANIMS,ITEMS,FINDS,W:100,H:80,OX:25,OY:30,FPS:16,total,draw,layer});let one2=l=>l[Math.random()*l.length|0],FIRE=[L0,L1,L2,"#ffe9b0"],PARTY=[L1,L2,
"#5fd0c0","#c39bff","#ff8fa3"],JOKES=["Why did the magma leave the volcano? It needed to vent.","I would tell you a joke about sediment, but it takes ages to settle.","What does a \
rock call its best friend? A boulder brother.","My favourite music? Rock. My second favourite? Slower rock.","I am not lazy. I am igneously resting."],MOON=(()=>{let spots=[[28,30,
8],[58,24,5],[62,56,10],[34,62,6],[20,48,4]];return{w:90,h:90,px:Array.from({length:8100},(_,k)=>{let i=k%90,j=Math.floor(k/90),q=Math.hypot(i-44.5,j-44.5);return q>44?null:q>42?"#\
d9c48a":spots.some(([u,v,z])=>Math.hypot(i-u,j-v)<z)?"#e2cf98":"#f7ebc0"})}})(),ends=s=>{let{x0,x1}=s.ground;return s.pet.x-x0>x1-s.pet.x?[x0,x1]:[x1,x0]},SCENES={boulder:async s=>{
let[far,near2]=ends(s);await s.walk(near2,"run"),await s.wait(300);let off=s.danger(()=>s.pet.x,14*s.u);await s.walk(far,"boulder"),off(),await s.play("giggle")},moon:async s=>{let p=s.
pet,u=s.u,half=60*u,dir=p.x<s.w/2?1:-1,y=Math.max(60*u,s.h*.4),home=p.x,on=s.ground,moon=s.prop(MOON,s.w/2,y+45*u,"pxm-back");moon.el.animate([{opacity:0},{opacity:1}],900),await s.
duck(),await s.wait(500);let a2=dir>0?-half:s.w+half,b=dir>0?s.w+half:-half;s.show(a2,y),p.dir=dir,s.set("moonride"),await s.carry(Math.abs(b-a2)/(3*u*16)*1e3,t=>{p.x=lerp2(a2,b,t),
p.y=y+27*u-Math.sin(t*14)*4*u,p.player.opts.dark=Math.abs(p.x-s.w/2)<34*u}),moon.away(700),s.hide(),s.land(on,home),p.sink=1,await s.rise()},chase:async s=>{let p=s.pet,dir=s.side(),
k=s.little({x:s.inside(p.x+dir*45*s.u)});await k.rise(),p.dir=dir,k.dir=-dir,k.set("star"),await s.wait(900),await s.play("grumpy");let ends2=[s.ground.x0+30,s.ground.x1-60];dir>0&&
ends2.reverse();for(let x of ends2)k.walk(x,"star"),await s.wait(260),await s.walk(x+(x>p.x?-1:1)*34*s.u,"run");k.set("happy"),s.world.things.drop(p,THINGS.find(t=>t.id==="star"),{
x:k.x}),await s.play("giggle")},pebbles:async s=>{s.set("tapcall");let n=Math.min(16,Math.round((s.ground.x1-s.ground.x0)/45)),l=[];for(let i=0;i<n;i++){let k=s.little({x:s.inside(
s.ground.x0+Math.random()*(s.ground.x1-s.ground.x0)),sink:0}),high=s.ground.y+40;k.lift=high,k.over(620,t=>{k.lift=high*(1-t*t)}).then(()=>k.hop(14)),l.push(k),await s.wait(110)}await s.
wait(700),await s.play("giggle"),l.forEach((k,i)=>setTimeout(()=>k.alive&&k.hop(),i*60)),await s.play("dance")},party:async s=>{await s.walk(s.inside(s.pet.x,150*s.u));let crew=[-3,
-2,-1,1,2,3].map(i=>s.little({x:s.inside(s.pet.x+i*26*s.u+Math.sign(i)*14*s.u)}));crew.forEach(k=>k.rise()),s.every(520,()=>{let x=s.w*Math.random(),y=s.ground.y-(.2+Math.random()*
.5)*Math.min(300,s.ground.y);s.burst(x,y,PARTY,18,70);let k=one2(crew);k.moves.length||k.hop()}),await s.play("fireworks"),await s.play("dance"),await s.play("dance")},giant:async s=>{
await s.play("grumpy"),s.set("charge"),await s.sizes([1.2,1.05,1.4,1.25,1.7,1.5,2,1.85,2.2]),s.shake(9),s.say("WHO is small?"),await s.play("slam"),s.shake(12),await s.play("giggle"),
await s.sizes([1.9,1.6,1.4,1.2,1],60),await s.play("land")},joke:async s=>{await s.play("think"),s.say(one2(JOKES),7e3),await s.wait(3200),await s.play("giggle")},wish:async s=>{let dir=s.
pet.x<s.w/2?1:-1,x=s.pet.x+dir*40,y=s.ground.y,got=!1;s.set("stars");let from=[x-dir*Math.min(s.w*.5,420),Math.max(20,y-380)],to=[x+dir*Math.min(s.w*.4,320),Math.max(60,y-160)];s.actor(
"star-alone",6e3,t=>({x:lerp2(from[0],to[0],t),y:lerp2(from[1],to[1],t),fade:t>.92?(1-t)*12:1}),{onclick:q=>(got=!0,s.burst(q.x,q.y,["#fff",L2,L1],30,80),!0)});for(let i=0;i<60&&!got;i++)
await s.wait(100);got&&(s.found(),s.world.things.drop(s.pet,THINGS.find(t=>t.id==="star"),{falls:!0}),await s.play("hearts"),s.say(one2(["Wish received. I put it at the top of the \
queue.","Granted. Allow three to five eons for delivery."])))},space:async s=>{s.world.things.drop(s.pet,THINGS.find(t=>t.id==="star"),{falls:!0}),await s.play("stars")},wall:s=>s.
play("dizzy"),shroom:async s=>{await s.play("eat"),s.set("idle"),await s.sizes([1.25,1,1.25,1,1.25,1.6,1.25,1.6,1.25,1.6],90),s.shake(6),await s.play("slam"),await s.play("dance"),
s.set("idle"),await s.sizes([1.25,1.6,1.25,1,1.25,1],90),await s.play("land")},gift:async s=>{await s.play("unwrap"),await s.play("cheer")}},picture=(w,h,fn)=>{let l=layer(),a2=ox,
b=oy;ox=0,oy=0,fn(l),ox=a2,oy=b;let px=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)px.push(l[y*100+x]);return{w,h,px}},gemstone=(d,x,y,[a2,b,c])=>part(d,t=>{poly(t,[[x,y-10],[x+4,y-
6],[x+2,y],[x-2,y],[x-4,y-6]],b),poly(t,[[x+1,y-8],[x+4,y-6],[x+2,y],[x+1,y]],a2),line(t,[[x-1,y-8],[x-2,y-5]],c)}),SNACKS={ember:[L0,L1,L2],frost:[ICE[0],ICE[1],ICE[3]],amethyst:[
"#7a4fc0","#a77ae6","#e6d3ff"]};for(let k in SNACKS)ITEMS[k]??=(l,x,y)=>gemstone(l,x,y,SNACKS[k]);let GLOW=[...new Set([...HOT,L0,L1,L2,...GEM,"#ffe9b0"])],LAVA={blue:185,green:95,
violet:245},turned=(hex2,deg)=>{let[r2,g,b]=[1,3,5].map(i=>parseInt(hex2.slice(i,i+2),16)/255),M=Math.max(r2,g,b),m=Math.min(r2,g,b),c=M-m,l=(M+m)/2,s=c?c/(1-Math.abs(2*l-1)):0,h=(c?
M===r2?((g-b)/c+6)%6:M===g?(b-r2)/c+2:(r2-g)/c+4:0)*60+deg,k=n=>(n+h/30)%12,v=n=>l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return"#"+[v(0),v(8),v(4)].map(x=>Math.round(
x*255).toString(16).padStart(2,"0")).join("")},LAVAS=Object.fromEntries(Object.entries(LAVA).map(([k,deg])=>[k,new Map(GLOW.map(c=>[c,turned(c,deg)]))])),worn_=P=>[P.hat,P.rod,P.moai,
P.beard].join(),frame=(id,f,o={})=>{if(id==="star-alone"){let d2=layer();return ox=25,oy=30,ITEMS.star(d2,26,14,f),d2}let was=o.from,k=was?.P?o.mix:1,last=was?.P?._,opts={...o,joined:JOIN[last?.
id]?.includes(id)},P=poseAt(id,f,opts);if(k<1){for(let key in REST)P[key]=lerp2(was.P[key],P[key],ease2(k));A[last.id].curl&&!A[id].curl&&k<.8&&curl(P,.8-k)}let d=render(P,opts);k<
1&&(last.left>5&&last.id!==id&&!opts.joined&&(was.rest??=around(was.P,was.o),pieces2(d,was.rest[0],1-k,!0),pieces2(d,was.rest[1],1-k)),worn_(was.P)!==worn_(P)&&puff(d,k*5-1,0,18,1.2));
let c=LAVAS[o.lava];if(c)for(let i=0;i<d.length;i++)c.has(d[i])&&(d[i]=c.get(d[i]));return d.P=P,d.o=opts,d},THINGS=[{id:"mug",name:"Mug of lava",use:"drink"},{id:"scroll",name:"Sc\
roll",use:"scribe",says:!0},{id:"marsh",name:"Marshmallow",use:"marshmallow"},{id:"star",name:"Star",use:"toss"},{id:"gift",name:"Present",use:SCENES.gift,gives:"snack"},{id:"book",
name:"Book",use:"read"},{id:"shroom",name:"Strange mushroom",use:SCENES.shroom},{id:"pebble",name:"Sleeping pebble",gives:"friend"}],JOBS=["hammer","read","think"];PIXEL_MASCOTS.cobble=
{id:"cobble",name:"Cobble",about:"A small boulder with a big hat",W:100,H:80,feet:{x:51,y:78},body:{w:34,h:44,over:10,lays:25},turn:"dir",heavy:1,anims:{...Object.fromEntries([...ANIMS,
...Object.keys(SOLO)].map(k=>[k,{name:A[k].name,group:A[k].group,once:!!A[k].once}]))},draw:frame,total:(id,cycles=1)=>id==="star-alone"?48:total(id,cycles),intro:id=>A[id]?.item?14:
0,outro:id=>A[id]?.item?14:0,fps:id=>A[id]?fpsOf(id):16,states:{idle:["idle","idle","sway","stars"],quiet:["idle"],moment:["hatslip","relight","chip","yawn","firefly","twirl","snee\
ze","glow","cairn","pushups","solo","slam","fishing","marshmallow","bubble"],thinking:["think","ponder","deep","guess"],writing:["work","scribe","turbo","juggle","gauge"],tool:["re\
ad","search","cast"],subagents:["conduct"],calling:["tapcall"],thanks:["cheer"],compacting:["quantize","charge","load"],waiting:["wave","ask","knock","tap-foot"],done:["fireworks",
"hattoss","dance"],failed:["cold","dizzy","grumpy","overload"],asleep:["sleep","campfire"],waking:["wake","stretch"],tap:["hearts","bow"],tickle:["giggle","pop"],hungry:["rumble","\
crave","lowfire","plate","tempted"],full:["stuffed","hearts","crystals"],kick:["giggle"],growing:["charge","glow"],hello:["hello"],meet:["bow","hearts","wave","dance"],give:["give"],
take:["take"],drag:["drag"],air:["fall"],land:["land"],scared:["scared"],faint:["ko"],revive:["getup"],leap:["leap"],party:["cheer-all"],hero:["hero"],slip:["slip"],catch:["fish-sh\
ow"],robbed:["fish-robbed"],stomp:["slam"]},moves:{walk:{id:"walk",speed:1.5},run:{id:"run",speed:3},carry:{id:"carry",speed:3},roll:{id:"roll",speed:A.roll.speed,level:2},slide:{id:"\
slide",speed:A.slide.speed||3.5,wear:["santa","frost","woolly"],ice:!0},boulder:{id:"boulder",speed:4.4,hidden:!0},flee:{id:"flee",speed:3,hidden:!0}},fishes:{first:["fish-bite"],item:"\
lavafish",at:-34},pranks:{campfire:3},foods:[{id:"ember",name:"Ember crystal",eat:"eat"},{id:"frost",name:"Frost crystal",eat:"eat"},{id:"amethyst",name:"Amethyst",eat:"eat"},{id:"\
cake",name:"Slice of cake",eat:"cake",skip:!0,level:3}],things:THINGS,thing:id=>picture(20,18,l=>ITEMS[id](l,9,16,0)),wear:[{id:"plain",name:"Orange hat"},{id:"woolly",name:"Woolly\
 hat",level:2},{id:"frost",name:"Frost hat",level:3},{id:"santa",name:"Santa hat",level:4,season:"christmas"},{id:"straw",name:"Straw hat",level:4},{id:"party",name:"Party hat",level:5},
{id:"blue",name:"Apprentice hat",level:6},{id:"tophat",name:"Top hat",level:6},{id:"miner",name:"Miner helmet",level:7},{id:"grey",name:"Pilgrim hat",level:8},{id:"flowers",name:"F\
lowers",level:8},{id:"crown",name:"Crown",level:9},{id:"none",name:"No hat",level:10},{id:"scarf",name:"Blue scarf",level:2},{id:"bow",name:"Bow tie",level:3},{id:"amulet",name:"Am\
ulet",level:5},{id:"beard",name:"Long beard",level:7},{id:"oak",name:"Ember staff"},{id:"crook",name:"Lantern staff",level:2},{id:"flake",name:"Ice staff",level:3},{id:"cane",name:"\
Candy cane",level:4},{id:"sprout",name:"Living staff",level:5},{id:"amethyst",name:"Amethyst staff",level:6},{id:"moon",name:"Moon staff",level:8}],slots:SLOTS2,colours:[{id:"lava",
name:"Lava",swatch:L1},{id:"blue",name:"Blue flame",swatch:turned(L1,LAVA.blue),level:3},{id:"green",name:"Green flame",swatch:turned(L1,LAVA.green),level:5},{id:"violet",name:"Vio\
let flame",swatch:turned(L1,LAVA.violet),level:7}],dress:(outfit,lava)=>({outfit,lava}),secrets:[{id:"pass",name:"You shall not pass",hint:"On a bridge, long ago"},{id:"champ",name:"\
Went the distance",hint:"All those stairs"},{id:"moai",name:"From an island",hint:"It is, after all, an easter egg"},{id:"sword",name:"The sword in the stone",hint:"Only one can pu\
ll it out"},{id:"boulder",name:"The temple of the boulder",hint:"Run",play:SCENES.boulder},{id:"broom",name:"The apprentice",hint:"He asked for help with the cleaning"},{id:"saber",
name:"An elegant staff",hint:"From a more civilized age"},{id:"snap",name:"All six stones",hint:"Perfectly balanced"},{id:"uphill",name:"One must imagine him happy",hint:"Almost at\
 the top"},{id:"moon",name:"Flew past the moon",hint:"He phones home",play:SCENES.moon},{id:"wish",name:"Made a wish",hint:"Catch it before it is gone",play:SCENES.wish,byHand:!0},
{id:"wall",name:"Rock meets wall",hint:"Throw him at the side of the window, hard",on:"wall",play:SCENES.wall},{id:"space",name:"Went to space",hint:"Throw him straight up, out of \
sight",on:"space",play:SCENES.space},{id:"chase",name:"Stop, thief",hint:"Somebody wants his star",play:SCENES.chase},{id:"dragon",name:"Met the lodger",hint:"Something lives in th\
e hat"},{id:"melt",name:"Too hot",hint:"It gets warm in there"},{id:"snowball",name:"Hit by a snowball",hint:"He needs a winter hat",wear:["santa","frost","woolly"]},{id:"party",name:"\
Threw a party",hint:"Everybody is invited",play:SCENES.party},{id:"giant",name:"Really big",hint:"He heard you call him small",play:SCENES.giant},{id:"magic",name:"The scarf trick",
hint:"There is always more",play:"scarves"},{id:"joke",name:"Heard a rock joke",hint:"He has been practising",play:SCENES.joke},{id:"pebbles",name:"Raining pebbles",hint:"Look up",
play:SCENES.pebbles},{id:"crystals",name:"What is inside",hint:"A crack in the rock"}],achievements:[{id:"movies",name:"Film night",how:"See all nine famous scenes",when:{secretsOf:[
"pass","champ","moai","sword","boulder","broom","saber","snap","uphill"]}},{id:"lava-10",name:"Served hot",how:"Give him 10 mugs of lava",when:{count:"item:mug",of:10}},{id:"marsh-\
5",name:"Campfire stories",how:"Toast 5 marshmallows",when:{count:"item:marsh",of:5}},{id:"pebble-5",name:"Pebble whisperer",how:"Wake 5 sleeping pebbles",when:{count:"item:pebble",
of:5}},{id:"cairn-3",name:"Patience of a stone",how:"Watch him stack stones 3 times",when:{count:"anim:cairn",of:3}},{id:"thrown",name:"Rock and throw",how:"Throw him into a wall a\
nd into space",when:{secretsOf:["wall","space"]}}],sayings:["Whoever reads this is warm-hearted.","Water the moss one. It gets grumpy.","A smaller model that fits beats a bigger on\
e that swaps.","Good answers cool slowly.","Commit before you experiment.","The bug is in the line you are sure about.","It is a shopping list. Hats, mostly."],little:{names:CREW,w:26,
h:28,feet:{x:13,y:26},gap:20,scale:1,speed:26,fps:16,total:(i,state)=>state==="done"?24:32,draw:(i,state,f,o)=>picture(26,28,l=>kid(l,13,25,CREW[i%CREW.length],f,{job:{walking:"wal\
k",star:"star",done:"carry",working:JOBS[(i+(f>>7))%3]}[state],hop:state==="walking"||state==="star"?Math.round(2*Math.abs(Math.sin(f/2))):0,face:o.dir,mood:state==="happy"||state===
"done"?"happy":0}))}},PIXEL_MASCOTS.cobble.acts=[{id:"quake",name:"Shake the ground",play:async s=>{let p=s.pet,on=s.ground,y=p.y,x=p.x,high=Math.min(110*s.u,y-p.high-8);s.show(x,y),
s.set("fall"),await s.carry(460,t=>{p.y=y-high*(1-(1-t)**2)}),await s.carry(240,t=>{p.y=y-high*(1-t*t)}),s.land(on,x),s.quake(1.4),s.burst(x,y-3*s.u,["#8b8c99","#6f707c",L1],18,80,
s.u*2),await s.play("land"),await s.play("slam")}},{id:"roll",name:"Roll along",play:async s=>{let g=s.ground,x=s.pet.x,off=s.danger(()=>s.pet.x,14*s.u);await s.walk(x<(g.x0+g.x1)/
2?g.x1:g.x0,"roll"),off(),await s.play("dizzy")}},{id:"boulder",name:"Be the boulder",play:SCENES.boulder},{id:"load",name:"Load a model",play:async s=>{await s.play("charge"),await s.
play("load"),await s.play("quantize")}},{id:"magic",name:"Juggle sparks",play:"juggle"},{id:"campfire",name:"Light a campfire",play:async s=>{await s.prank("campfire")||await s.play(
"marshmallow")}}]})(HOME);(function(globalThis,module){(root=>{let INK="#1d1638",CREAM="#fbf5ea",PINK="#ff8fb1",GOLD="#ffc94d",VIO="#a970ff",IND="#6366f1",TEAL="#33d6c6",KINDS2=["#\
a78bfa","#22d3ee","#34d399","#fbbf24","#f472b6"],layer=()=>new Array(3536).fill(null),get=(l,x,y)=>x<0||y<0||x>=68||y>=52?null:l[y*68+x],put=(l,x,y,c)=>{x=Math.round(x),y=Math.round(
y),x>=0&&y>=0&&x<68&&y<52&&(l[y*68+x]=c)},rect=(l,x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(l,x+i,y+j,c)},ell=(l,cx2,cy2,rx,ry,c)=>{for(let y=0;y<52;y++)for(let x=0;x<
68;x++)((x-cx2)/rx)**2+((y-cy2)/ry)**2<=1&&put(l,x,y,c)},poly=(l,pts,c)=>{for(let y=0;y<52;y++)for(let x=0;x<68;x++){let on=!1;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let[a2,
b]=pts[i],[d,e2]=pts[j];b>y!=e2>y&&x<(d-a2)*(y-b)/(e2-b)+a2&&(on=!on)}on&&put(l,x,y,c)}},line=(l,x0,y0,x1,y1,c,t=1)=>{let n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=
n;i++)rect(l,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),t,t,c)},art=(l,x,y,rows,pal)=>rows.forEach((r2,j)=>[...r2].forEach((k,i)=>{pal[k]&&put(l,x+i,y+j,pal[k])})),hex=h=>{
let c=h.length===4?"#"+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h;return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))},mix=(a2,b,t)=>{let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(v+
(q[i]-v)*t).toString(16).padStart(2,"0")).join("")},EDGE="#352a6b",TAU=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU*(f*n/48+o));function stamp(dst,src,o={}){let s=src;if(o.dx||o.dy||o.
shear||(o.sx??1)!==1){s=layer();let cx2=o.cx??28,g=o.ground??43;for(let y=0;y<52;y++)for(let x=0;x<68;x++){let yy=y-Math.round(o.dy||0),xx=x-Math.round(o.dx||0)-Math.round((g-y)*(o.
shear||0)),v=get(src,Math.round(cx2+(xx-cx2)/(o.sx??1)),yy);v&&put(s,x,y,v)}}let out=s.slice();if(o.shade!==!1)for(let y=0;y<52;y++)for(let x=0;x<68;x++){let c=get(s,x,y);c&&(!get(
s,x,y+1)||!get(s,x,y+2)&&!(o.thin&&o.thin[y*68+x])||!get(s,x+1,y)&&!(o.thin&&o.thin[y*68+x])?out[y*68+x]=mix(c,"#2a1f66",.3):(!get(s,x,y-1)||!get(s,x-1,y-1))&&(out[y*68+x]=mix(c,"#\
ffffff",.42)))}if(o.ink!==!1)for(let y=0;y<52;y++)for(let x=0;x<68;x++)!get(s,x,y)&&(get(s,x-1,y)||get(s,x+1,y)||get(s,x,y-1)||get(s,x,y+1))&&put(dst,x,y,o.ink||EDGE);for(let i=0;i<
out.length;i++)out[i]&&(dst[i]=out[i])}let shadow=(d,cx2,w)=>{for(let x=Math.round(cx2-w);x<=cx2+w;x++)get(d,x,45)||put(d,x,45,"#00000055"),Math.abs(x-cx2)<w-2&&!get(d,x,46)&&put(d,
x,46,"#00000055")};function eyes(d,xl,xr,y,mode,look2=0,ink2=INK){for(let x of[xl,xr])if(mode==="open")rect(d,x+look2,y,2,4,ink2),put(d,x+look2,y,"#fff");else if(mode==="angry"){rect(
a,cx-2+Math.round(lx),cy,3,3,INK),put(a,cx-2+Math.round(lx),cy,"#fff");for(let j=-5;j<4;j++)for(let i=-5;i<=5;i++){let m=-1.9-i*.55;get(e,cx+i,cy+j)&&j<m&&put(a,cx+i,cy+j,j>m-1.1?INK:
mix(col,"#2a1f66",.12))}}else if(mode==="mask"||mode==="maskR")for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)Math.hypot(i,j)<=r+.3&&put(a,cx+i,cy+j,Math.hypot(i+.5,j+.4)>r-1.3||j<-1-
(mode==="maskR"?-i:i)*.5?INK:"#ffffff");else if(mode==="wide")rect(d,x-1,y-1,4,5,"#fff"),rect(d,x+look2,y,2,3,ink2);else if(mode==="shut")rect(d,x-1,y+2,4,1,ink2);else if(mode==="s\
leep")put(d,x-1,y+2,ink2),rect(d,x,y+3,2,1,ink2),put(d,x+2,y+2,ink2);else if(mode==="happy")put(d,x-1,y+2,ink2),rect(d,x,y+1,2,1,ink2),put(d,x+2,y+2,ink2),put(d,x-1,y+3,ink2),put(d,
x+2,y+3,ink2);else if(mode==="cross")for(let[i,j]of[[0,0],[2,0],[1,1],[0,2],[2,2]])put(d,x-1+i,y+j,ink2)}let blink=f=>f%48===30||f%48===31||f%48===35?"shut":"open",MODE={idle:blink,
think:blink,work:blink,done:()=>"happy",stuck:()=>"cross",sleep:()=>"sleep"},star=(d,x,y,r2,c)=>{x=Math.round(x),y=Math.round(y);for(let i=-r2;i<=r2;i++)put(d,x+i,y,c),put(d,x,y+i,
c);if(r2>1)for(let i of[-1,1])for(let j of[-1,1])put(d,x+i,y+j,c);r2>2&&put(d,x,y,"#fff")},mini=(d,x,y,c,back)=>{x=Math.round(x),y=Math.round(y);let l=layer();rect(l,x,y,5,7,back?c:
CREAM),stamp(d,l,{shade:!1}),back?(rect(d,x+1,y+1,3,5,mix(c,"#ffffff",.35)),put(d,x+2,y+3,c)):(put(d,x+2,y+2,c),rect(d,x+1,y+3,3,1,c),put(d,x+2,y+4,c))};function zzz(d,f,x,y){let z=[
"###","..#",".#.","#..","###"];for(let o of[0,24]){let k=(f+o)%48;k>40||art(d,x+Math.round(k/6+wave(k,2)*1),y-Math.round(k/4),glyph(k>18?["####","..#.",".#..","####"]:z),{"#":k>32?
"#6c6799":"#cfc8ff"})}}let confetti=(d,f,cx2,cy2)=>{let k=f%24;for(let i=0;i<16;i++){let a2=i*2.4,v=9+i*7%8,t=k/24,x=cx2+Math.cos(a2)*v*Math.sqrt(t)*1.5,y=cy2-8*Math.sqrt(t)+Math.sin(
a2)*v*.7*Math.sqrt(t)+20*t*t;if(t<.92)for(let j=0;j<=i%2;j++)get(d,Math.round(x)+j,Math.round(y))||put(d,x+j,y,KINDS2[i%5])}},puff=(d,f,x,y)=>{let k=f%24;if(k<16)for(let[a2,b]of[[0,
0],[4,1],[-4,1]]){let r2=k/8;rect(d,x+a2,y+b-k/2.5,2-(r2>1.4?1:0),2-(r2>1.4?1:0),"#9a94c4")}},sweat=(d,f,x,y)=>{let k=f%24;k<18&&(put(d,x,y+k/5,"#7fdcff"),rect(d,x-1,y+1+k/5,2,2,"#\
7fdcff"),put(d,x-1,y+1+k/5,"#fff"))};function santa(d,cx2,y,w,o={}){let cone2=layer(),h=w*(o.tall||.62),s=o.sway||0;poly(cone2,[[cx2-w/2+1,y],[cx2-w/5,y-h*.8],[cx2+w/6,y-h],[cx2+w/
2+1,y-h*.62+s],[cx2+w/2+3,y-h*.3+s],[cx2+w/3,y-h*.5],[cx2+w/2-1,y]],"#e8374a"),stamp(d,cone2);let pom=layer();ell(pom,Math.round(cx2+w/2+2),Math.round(y-h*.12+s),2.1,2.1,"#ffffff"),
stamp(d,pom);let brim=layer();rect(brim,Math.round(cx2-w/2),Math.round(y-1),Math.round(w)+1,2,"#ffffff"),rect(brim,Math.round(cx2-w/2),Math.round(y+1),Math.round(w)+1,1,"#c9cbe6"),
stamp(d,brim,{shade:!1})}let GREEN="#34d399",SUIT=null,GREY="#a7a3b8",PAPER="#fffaf0",FLOOR=48,kind=i=>KINDS2[(Math.floor(i)%5+5)%5],arc=p=>Math.sin(Math.PI*Math.max(0,Math.min(1,p))),
ramp=(f,a2,b)=>Math.max(0,Math.min(1,(f-a2)/(b-a2))),hash=(x,y)=>{let v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)},bands=f=>(x,y)=>kind((x*.8+y*.5-f*50/48+500)/
10),SKIN=(x,y)=>SUIT?SUIT.fill(x,y):GREEN,tinge=(c,k)=>k>=1?c:(x,y)=>mix(SKIN(x,y),c(x,y),Math.max(0,k)),block=(d,x,y,w,h,c)=>{let l=layer();rect(l,Math.round(x),Math.round(y),w,h,
c),stamp(d,l)},flat=(d,x,y,w,h,c)=>{let l=layer();rect(l,Math.round(x),Math.round(y),w,h,c),stamp(d,l,{shade:!1})},BACK=!1,glyph=rows=>BACK?rows.map(r2=>[...r2].reverse().join("")):
rows,word=(d,a2,b,draw2)=>{let l=layer();draw2(l),l.forEach((c,i)=>{c&&put(d,BACK?a2+b-i%68:i%68,Math.floor(i/68),c)})},UP=!1,upright=rows=>UP?[...rows].reverse():rows,heart=(d,x,y,age=9,left=9)=>{
x=Math.round(x),y=Math.round(y);let n=Math.min(age,left);n<=0||(art(d,x,y,upright(n<2?[".....",".....","..#..",".....","....."]:n<3?[".....",".#.#.",".###.","..#..","....."]:[".#.#\
.","#####","#####",".###.","..#.."]),{"#":"#ff6b9d"}),n>=3&&put(d,x+1,y+(UP?3:1),"#ffd0e0"))},circ=(l,x,y,r2,c)=>{x=Math.round(x),y=Math.round(y);for(let j=-Math.ceil(r2);j<=r2+1;j++)
for(let i=-Math.ceil(r2);i<=r2+1;i++)i*i+j*j<=r2*r2+r2*.9&&put(l,x+i,y+j,c)},balloon=(d,k,x,y,w,h,c,inside,ax=.8,ay=1)=>{let b=ease2(ramp(k,0,.55));if(b<=0)return;let u=Math.max(3,
Math.round(w*b)),v=Math.max(3,Math.round(h*b));bubble(d,Math.round(x+(w-u)*ax),Math.round(y+(h-v)*ay),u,v,c);let i=ramp(k,.55,1);if(i>0){let l=layer();inside(l),l.forEach((q,n)=>{q&&
Math.hypot(n%68-x-w/2,Math.floor(n/68)-y-h/2)<i*w*.7&&(d[n]=q)})}},bubble=(d,x,y,w,h,c=PAPER)=>{let l=layer();rect(l,x+1,y,w-2,h,c),rect(l,x,y+1,w,h-2,c),stamp(d,l,{shade:!1})};function eye(a2,cx2,cy2,mode,lx2,ly,col2,r2=4.3){
let e2=layer();if(ell(e2,cx2,cy2,r2,r2,mode==="shut"||mode==="sleep"||mode==="happy"?mix(col2,"#ffffff",.12):PAPER),stamp(a2,e2),cx2=Math.round(cx2),cy2=Math.round(cy2),mode==="ope\
n"||mode==="half"){let q=v=>Math.max(-2,Math.min(2,Math.round(v*1.6))),x=cx2-1+q(lx2),y=cy2-1+q(ly);if(rect(a2,x,y,3,3,INK),put(a2,x,y,"#fff"),mode==="half")for(let j=-4;j<0;j++)for(let i=-4;i<=
4;i++)get(e2,cx2+i,cy2+j)&&put(a2,cx2+i,cy2+j,mix(col2,"#2a1f66",j===-1?.5:.1))}else if(mode==="angry"){rect(a2,cx2-2+Math.round(lx2),cy2,3,3,INK),put(a2,cx2-2+Math.round(lx2),cy2,
"#fff");for(let j=-5;j<4;j++)for(let i=-5;i<=5;i++){let m=-1.9-i*.55;get(e2,cx2+i,cy2+j)&&j<m&&put(a2,cx2+i,cy2+j,j>m-1.1?INK:mix(col2,"#2a1f66",.12))}}else if(mode==="mask"||mode===
"maskR")for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)Math.hypot(i,j)<=r2+.3&&put(a2,cx2+i,cy2+j,Math.hypot(i+.5,j+.4)>r2-1.3||j<-1-(mode==="maskR"?-i:i)*.5?INK:"#ffffff");else if(mode===
"wide")rect(a2,cx2-1+Math.round(lx2),cy2-1,2,3,INK),put(a2,cx2-1+Math.round(lx2),cy2-1,"#fff");else if(mode==="happy")for(let[i,j]of[[-3,1],[-2,0],[-1,-1],[0,-1],[1,-1],[2,0],[3,1]])
put(a2,cx2+i,cy2+j,INK);else if(mode==="cross")for(let i=-2;i<=2;i++)put(a2,cx2+i,cy2+i,INK),put(a2,cx2+i,cy2-i,INK);else if(mode==="love")for(let[i,j]of[[-2,-1],[-1,-2],[0,-1],[1,
-2],[2,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[0,2],[-1,-1],[1,-1]])put(a2,cx2+i,cy2+j,"#ff4f86");else if(mode==="shut")rect(a2,cx2-3,cy2+1,7,1,INK);else for(let[i,
j]of[[-3,0],[-2,1],[-1,2],[0,2],[1,2],[2,1],[3,0]])put(a2,cx2+i,cy2+j,INK)}let disc=(l,x,y,w)=>{let r2=w/2;for(let j=Math.floor(y-r2);j<=y+r2;j++)for(let i=Math.floor(x-r2);i<=x+r2;i++)
(i+.5-x)**2+(j+.5-y)**2<=r2*r2+.15&&put(l,i,j,1)};function tail(l,P,sx,sy,cx2,cy2,r2=7.4,w0=5,w1=2.6){let u=P.uncurl||0,c=Math.round((P.curl||0)*3)/3,pts=[],bez=(q,n)=>{for(let i=0;i<=
n;i++){let t=i/n,v=1-t;pts.push([0,1].map(k=>v**3*q[0][k]+3*v*v*t*q[1][k]+3*v*t*t*q[2][k]+t**3*q[3][k]))}};if(P.hang){let s=P.swing||0;bez([[sx,sy],[sx+7,sy+3],[sx+13,sy-2],[sx+11+
s*.3,sy-11]],60),bez([[sx+11+s*.3,sy-11],[sx+9.5+s*.6,sy-18],[sx+10+s,sy-24],[sx+13+s,sy-24]],60),bez([[sx+13+s,sy-24],[sx+17+s,sy-24],[sx+17+s,sy-19],[sx+13.5+s,sy-20]],48)}else if(P.
tail==="sweep"){let s=Math.round(P.swish||0);bez([[sx,sy],[sx+5,sy+5],[sx+8,45],[sx+13+s,45]],60),bez([[sx+13+s,45],[sx+17+s,45],[sx+19+s,43],[sx+18+s,41]],20)}else{bez([[sx,sy],[sx+
5,sy+1.5],[cx2-4,cy2+r2+.3],[cx2,cy2+r2]],50);let turn=Math.PI*(2.15+c*.32-u*1.25),k=(r2-1.7)/(Math.PI*2.3)*(1-u*.7);for(let i=0;i<=120;i++){let g=turn*i/120;pts.push([cx2+Math.cos(
Math.PI/2-g)*(r2-k*g),cy2+Math.sin(Math.PI/2-g)*(r2-k*g)])}}if(P.tailTo){let[tx,ty,k,how]=P.tailTo,n=pts.length-1,q=how==="case"?[[sx,sy],[sx+8,sy-1],[tx+Math.max(-1,(58-tx)*.7),ty-
13],[tx,ty]]:how==="rope"?[[sx,sy],[sx+7,sy+1],[tx-8,ty-2+(P.swing||0)],[tx,ty]]:[[sx,sy],[sx+17,sy+3],[sx+13,Math.min(ty-7,sy-12)],[tx,ty]];pts.forEach((p,i)=>{let t=i/n,v=1-t;for(let j of[
0,1])p[j]+=(v**3*q[0][j]+3*v*v*t*q[1][j]+3*v*t*t*q[2][j]+t**3*q[3][j]-p[j])*k})}return pts.forEach(([x,y],i)=>disc(l,x,y,w0+(w1-w0)*Math.min(1,1.35*i/(pts.length-1)))),pts}function lights(a2,pts,f){
let len=3,n=0;for(let i=30;i<pts.length*.8;i++){let[x,y]=pts[i],[u,v]=pts[i-1],m=Math.hypot(x-u,y-v)||1,q=3.1-i/pts.length*1.2,ox=x-(y-v)/m*-q*-1,oy=y+(x-u)/m*q;if(len+=m,len>6.5&&
n<6){len=0;let c=kind(n),on=(n+Math.floor(f/8))%3!==0;flat(a2,Math.round(ox-.5),Math.round(oy-.5),2,2,on?mix(c,"#ffffff",.15):mix(c,"#1d1638",.5)),on&&put(a2,Math.round(ox-.5),Math.
round(oy-.5),"#fff"),n++}}}let armS=(P,sh=SHORT,ox=0,oy=0)=>{let l=layer(),[x,y]=P.paw.map(Math.round),sy=38+sh,b=x<24?Math.max(0,Math.min(1,(39-y)/4)):0,m=[(31+x+2)/2,(sy+y+1)/2],
e2=[m[0]+(Math.min(24,x+9)-m[0])*b,m[1]+(42-m[1])*b];return line(l,31+ox,sy+oy,Math.round(e2[0])+ox,Math.round(e2[1])+oy,1,3),line(l,Math.round(e2[0])+ox,Math.round(e2[1])+oy,x+1+ox,
y+1+oy,1,3),rect(l,x+ox,y+oy,5,4,2),l},paintArm=(l,fill)=>(l.forEach((v,i)=>{if(v){let c=fill(i%68,Math.floor(i/68));l[i]=v===1?mix(c,"#2a1f66",.2):c}}),l),SHORT=3;function side(a2,P,f,o){
let fill=P.fill||SKIN,paint2=(l,m=0)=>(l.forEach((v,i)=>{if(v===1){let c=fill(i%68,Math.floor(i/68));l[i]=m?mix(c,"#2a1f66",m):c}}),l),br=P.br||0,hx=26+(P.hx||0),low=P.low||0,sh=Math.
max(0,SHORT-low*.6),hy=28+sh+(P.hy||0)+br,bob=P.bob||0,fat=P.fat||0,dn=low+bob+sh,leg=(x,i,far)=>{let l=layer(),up=0,dx=0;if(P.walk!==void 0){let p=(P.walk/8+i*.5)%1;dx=Math.round(
p<.5?-3.5+14*p:3.5-14*(p-.5)),up=p<.5?0:p<.62||p>.9?1:2}P.paddle&&(dx=Math.round(2*wave(f,4,i*.27)),up=i?1:0),!i&&!far&&P.tap&&(up+=P.tap),low>2.4?rect(l,x-2,45,7,3,1):(line(l,x,38+
sh+Math.min(bob,1),x+dx*.6,Math.max(38+sh,42-up),1,4),rect(l,x-2+dx,45-up,7,3,1)),stamp(a2,paint2(l,far?.3:0)),low<=2.4&&put(a2,x+1+dx,47-up,EDGE)};leg(45,0,!0),P.paw?stamp(a2,paintArm(
armS(P,sh),fill)):leg(34,1,!0),SUIT?.back&&!P.onBack&&SUIT.back(a2,40,28+dn,f,!1);let pre=a2.slice(),b=layer();ell(b,38,35+dn,10.4+fat*.7,6.8+fat-low*.2,1),poly(b,[[hx+2,hy],[35,27.5+
dn],[41,30+dn],[39,40+dn],[29,39+dn]],1);for(let[x,y]of[[39,27],[43,28],[46,31]])rect(b,x,y+dn-Math.round(fat),2,3,1);let tl=layer(),pts=tail(tl,P,44,35+dn,56,30+dn+(P.ty||0));tl.forEach(
(v,i)=>{v&&(b[i]=1)}),stamp(a2,paint2(b),{thin:tl}),o.lights&&lights(a2,pts,f);for(let[x,y]of[[38,31],[42,31],[45,35],[39,35]])rect(a2,x,y+dn,2,2,mix(fill(x,y),"#2a1f66",.26));if(!SUIT)
for(let x=32;x<44;x++)put(a2,x,39+dn,mix(fill(x,39),"#fff3c4",.85)),x>32&&x<43&&put(a2,x,40+dn,mix(fill(x,40),"#fff3c4",.85));leg(30,0,!1),leg(41,1,!1);let over=()=>{P.over=a2.map(
(c,i)=>c!==pre[i])},neck=NECKS[o.neck];if(neck&&neckOn(a2,neck[P.turn?"f":"s"],hx+(P.turn?1+4*P.turn:0),hy+(P.turn?1:0),P,f),P.turn){frontHead(a2,P,f,o,Math.round(hx+1+4*P.turn),Math.
round(hy+1),fill,paint2,6+2*P.turn),over();return}let flatTop=(P.helmet||P.cap||P.phones)&&P.worn||o.hat&&!P.xmas&&!P.antlers&&!P.onBack||P.xmas&&P.worn,h=layer();if(poly(h,(flatTop?
[[-4,-4],[4,-7],[9,-5],[11,-1],[9.5,3],[6,5.6],[0,5]]:[[-4,-3],[1,-7],[7,-12],[9,-11],[10,-6],[11,-1],[9.5,3],[6,5.6],[0,5]]).map(([x,y])=>[hx+x,hy+y]),1),ell(h,hx,hy,8.6,6.4,1),stamp(
a2,paint2(h)),SUIT?.face?.(a2,h,hx,hy,7.6),eye(a2,hx,hy-1,look(P.eye),P.lx,P.ly,fill(hx,hy-1)),!hushed(P.mouth))if(P.mouth==="smile")rect(a2,Math.round(hx-7),Math.round(hy+4),9,1,INK);else if(P.
mouth==="yawn"){let j=layer();ell(j,hx-3,hy+6.5,5.6,3.2,1),stamp(a2,paint2(j)),rect(a2,Math.round(hx-7),Math.round(hy+3),8,4,INK),rect(a2,Math.round(hx-5),Math.round(hy+5),5,2,"#e8\
507a")}else mouth(a2,hx-4,hy+4,P.mouth);P.blush!==!1&&!SUIT?.mask&&(rect(a2,Math.round(hx+4),Math.round(hy+3),3,1,PINK),P.blush===2&&rect(a2,Math.round(hx+5),Math.round(hy+2),2,1,PINK)),
over(),P.head=[hx,hy]}function mouth(a2,x,y,m){x=Math.round(x),y=Math.round(y);let p=(i,j,c=INK)=>put(a2,x+i,y+j,c);if(m!=="none"){if(m==="grit"){rect(a2,x-3,y-1,7,3,INK);for(let i=-2;i<
3;i+=1)i%2===0?rect(a2,x+i,y,1,1,"#fff"):rect(a2,x+i,y,1,1,"#cfd3ea");return}if(m==="flat")for(let i=-2;i<3;i++)p(i,0);else if(m==="dot")p(-1,0),p(0,0);else if(m==="sad"){p(-3,1);for(let i=-2;i<
3;i++)p(i,0);p(3,1)}else if(m==="open")rect(a2,x-2,y-1,4,3,INK),rect(a2,x-1,y,2,1,"#e8507a");else if(m==="yawn")rect(a2,x-3,y-1,6,5,INK),rect(a2,x-2,y+1,4,2,"#e8507a");else if(m===
"grin"){for(let i=-3;i<5;i++)p(i,-1);for(let i=-2;i<4;i++)p(i,0,"#e8507a");for(let i=-1;i<3;i++)p(i,1)}else if(m==="blep"){for(let i=-3;i<3;i++)p(i,0);p(3,-1),p(-1,1,"#ff6b8f"),p(0,
1,"#ff6b8f"),p(-1,2,"#ff6b8f"),p(0,2,"#ff6b8f")}else{for(let i=-3;i<3;i++)p(i,0);p(3,-1)}}}function front(a2,P,f,o){let fill=P.fill||SKIN,paint2=l=>(l.forEach((v,i)=>{v===1&&(l[i]=
fill(i%68,Math.floor(i/68)))}),l),br=P.br||0,hy=31+(P.hy||0)+br,hx=32+(P.hx||0);if(!P.headOnly){if(!P.notail){let t=layer(),pts=tail(t,P,36,42,46.5,37,6,4.4,2.4);stamp(a2,paint2(t),
{thin:t}),o.lights&&lights(a2,pts,f)}SUIT?.back&&SUIT.back(a2,32,38,f,!0),P.pre=a2.slice(),P.pawR&&P.back&&armF(a2,1,P.pawR,paint2);let b=layer();ell(b,32,41,8,6,1),stamp(a2,paint2(
b));let y=layer();SUIT||(ell(y,32,42.5,4.4,4.2,mix(fill(32,43),"#fff3c4",.75)),stamp(a2,y,{ink:!1,shade:!1}));let l=layer();rect(l,24,46,6,2,1),rect(l,35,46,6,2,1),stamp(a2,paint2(
l)),NECKS[o.neck]&&neckOn(a2,NECKS[o.neck].f,hx,hy,P,f)}frontHead(a2,P,f,o,hx,hy,fill,paint2),P.pre&&(P.over=a2.map((c,i)=>c!==P.pre[i]&&!P.armPix?.[i])),P.pre=void 0}let armF=(a2,s,[
x,y],paint2)=>{let l=layer();return line(l,32+s*6-1,40,x+1,y+1,1,3),rect(l,Math.round(x),Math.round(y),4,4,1),stamp(a2,paint2(l)),l},restF=s=>[32+s*9-2,44],raised=(s,r2)=>lerp3(restF(
s),[32+s*(13+2*r2)-2,37-r2*3],Math.min(1,Math.max(0,r2)/.6));function frontHead(a2,P,f,o,hx,hy,fill,paint2,gap=9){let h=layer();o.hat||poly(h,[[hx-7,hy-4],[hx-4,hy-10],[hx-1,hy-14],
[hx+2,hy-14],[hx+5,hy-10],[hx+8,hy-4]],1),ell(h,hx,hy,gap+2,7.4,1),stamp(a2,paint2(h)),SUIT?.face?.(a2,h,hx,hy-2,gap+6),o.hat||line(a2,hx,hy-11,hx,hy-7,mix(fill(hx,hy-9),"#ffffff",
.4));for(let s of[-1,1]){let e2=look(P.eyes?P.eyes[(s+1)/2]:P.eye);eye(a2,hx+s*gap,hy-3,e2==="mask"&&s>0?"maskR":e2,P.l2&&s>0?P.l2[0]:P.lx,P.l2&&s>0?P.l2[1]:P.ly,fill(hx+s*9,hy-3),
4.4)}if(SUIT?.mask||(put(a2,hx-2,hy,mix(fill(hx,hy),INK,.5)),put(a2,hx+2,hy,mix(fill(hx,hy),INK,.5))),hushed(P.mouth)||(P.mouth==="smile"||P.mouth==="grin"?rect(a2,hx-2,hy+4,5,1,INK):
mouth(a2,hx,hy+4,P.mouth)),!SUIT?.mask)for(let s of[-1,1])rect(a2,hx+s*6-(s<0?1:0),Math.round(hy+3),2,1,PINK);for(let s of[-1,1]){let r2=s<0?P.armL:P.armR,own=s<0?P.pawL:P.pawR;if(P.
paws){let l2=layer();rect(l2,hx+(s<0?-9:6),P.paws,4,4,1),stamp(a2,paint2(l2));continue}if(own){!P.late&&!(s>0&&P.back)&&armF(a2,s,own,paint2);continue}if(r2!==void 0&&r2>.04){armF(
a2,s,raised(s,r2),paint2);continue}if(P.headOnly)continue;let l=layer(),x=32+s*9;line(l,32+s*6,39,x,43,1,3),rect(l,x-2,44,5,4,1),stamp(a2,paint2(l)),put(a2,x,47,EDGE)}P.head=[hx,hy]}
let sheet=(d,x,y,w=7,h=8,n=3)=>{flat(d,x,y,w,h,PAPER);for(let i=0;i<n;i++)rect(d,Math.round(x)+1,Math.round(y)+1+i*2,w-2-(i===n-1?2:0),1,"#8b86a8")},fly=(d,x,y,f)=>{rect(d,x,y,2,2,
"#8f86d8"),put(d,x-1,Math.round(y)-1+f%2,"#e6f4ff"),put(d,x+2,Math.round(y)-1+f%2,"#e6f4ff")},tongue=(d,x,y,n)=>{x=Math.round(x),y=Math.round(y),rect(d,x-n,y,n,1,"#ff6b8f"),rect(d,
x-n-1,y-1,3,3,"#ff6b8f"),put(d,x-n-1,y-1,"#ffc2d2")},pop=(f,a2,b,n=3)=>Math.min(1,(f-a2)/n,(b-f)/n),bang=(d,x,y,k)=>art(d,x,y+Math.round(6*(1-k)*.5),["##","##","##","##","..","##"].
slice(0,Math.max(0,Math.round(6*k))),{"#":GOLD}),mark=(d,x,y,ch,c=GOLD)=>art(d,x,y,ch==="!"?["##","##","##","##","..","##"]:glyph([".###.","#...#","...#.","..#..",".....","..#.."]),
{"#":c}),wildcard=(d,x,y,c)=>{x=Math.round(x),y=Math.round(y),flat(d,x,y,7,9,PAPER),star(d,x+3,y+4,2,c)},cup=(d,x,y,a2)=>{let l=layer(),t=layer(),c=Math.cos(a2),s=Math.sin(a2),hole=[];
for(let j=0;j<52;j++)for(let i=0;i<68;i++){let p=i+.5-x,q=j+.5-y,u=p*c+q*s,v=p*s-q*c,h=Math.hypot(u+4.3,v-5);v>0&&v<10&&Math.abs(u)<(v<1?2.6:3.6)?put(l,i,j,v>9?Math.abs(u)<2.6?"#6b\
3f26":"#ffe9dc":v>8?"#ffe9dc":"#ff8a5c"):u<=-3.6&&h<3.5&&(h>2.1?put(l,i,j,"#ff8a5c"):hole.push([i,j]))}stamp(t,l);for(let[i,j]of hole)t[j*68+i]=null;t.forEach((v,i)=>{v&&(d[i]=v)})},
ITEMS={fish:(d,x,y,f)=>{let w=f%6<3?0:1,l=layer();ell(l,x-2,y-4,4.6,3,"#22d3ee"),poly(l,[[x+6,y-7+w],[x+1,y-4],[x+6,y+w]],"#22d3ee"),stamp(d,l),put(d,x-5,y-5,INK)},chilli:(d,x,y)=>{
let l=layer();poly(l,[[x-5,y],[x-1,y-5],[x+3,y-6],[x+5,y-3],[x,y]],"#f0503c"),stamp(d,l),rect(d,x+3,y-8,2,3,"#3f9a3a")},balloon:(d,x,y)=>{let l=layer();ell(l,x,y-11,5,6,"#f472b6"),
stamp(d,l),rect(d,x-2,y-14,2,2,"#fff"),line(d,x,y-4,x,y,"#e6e2ff")},globe:(d,x,y,f)=>{flat(d,x-4,y-2,9,3,"#c98a3a");let l=layer();ell(l,x,y-7,5,5,"#9fdcf0"),stamp(d,l),poly(d,[[x-2,
y-4],[x+.5,y-9],[x+3,y-4]],"#2f9e6e");for(let i of[0,1,2])put(d,x-3+i*3,y-10+(f/3+i*2)%6,"#fff")},paint:(d,x,y)=>{flat(d,x-4,y-6,8,7,"#cfd3ea"),rect(d,x-4,y-6,8,2,"#a78bfa"),rect(d,
x-2,y-4,2,3,"#a78bfa")},radio:(d,x,y,f)=>{block(d,x-6,y-7,12,8,"#7c5cff"),rect(d,x-5,y-5,4,4,"#2b2250"),rect(d,x+1,y-5,4,1,GOLD),put(d,x+1,y-2,"#fff"),put(d,x+3,y-2,"#fff"),line(d,
x+3,y-8,x+5,y-12,"#cfd3ea")},apple:(d,x,y)=>{let l=layer();ell(l,x-1.6,y-3.5,3,3.6,"#f5514a"),ell(l,x+1.6,y-3.5,3,3.6,"#f5514a"),stamp(d,l),rect(d,x,y-9,1,3,"#7a4a2a"),rect(d,x+1,y-
9,3,1,"#7ed957"),put(d,x-3,y-5,"#ffd0c8")},cookie:(d,x,y)=>{let l=layer();ell(l,x,y-4,4.7,4.7,"#dba45c"),stamp(d,l);for(let[i,j]of[[-2,-6],[1,-7],[2,-4],[-3,-3],[0,-2]])rect(d,x+i,
y+j,i?2:1,1,"#5a3420")},berry:(d,x,y)=>{let l=layer();poly(l,[[x-4,y-7],[x+5,y-7],[x+5,y-4],[x+1,y+1],[x-1,y+1],[x-4,y-4]],"#ff4f6d"),stamp(d,l),rect(d,x-3,y-8,7,1,"#3f9a3a"),rect(
d,x-1,y-9,3,1,"#7ed957");for(let[i,j]of[[-2,-5],[1,-5],[3,-4],[0,-2]])put(d,x+i,y+j,"#ffe39a")},dice:(d,x,y)=>{block(d,x-4,y-7,8,8,PAPER);for(let[i,j]of[[-3,-6],[1,-6],[-1,-4],[-3,
-2],[1,-2]])rect(d,x+i,y+j,2,2,VIO)},card:(d,x,y)=>wildcard(d,x-3,y-8,VIO),leaf:(d,x,y)=>{let l=layer();ell(l,x,y-3,4,2.6,"#7ed957"),stamp(d,l),line(d,x-3,y-3,x+3,y-3,"#3f9a3a")},mug:(d,x,y,f)=>{
cup(d,x,y+1,0);let s=Math.floor(f/6)%2;for(let[i,k]of[[-1,0],[2,1]])put(d,x+i+(s^k),y-11,"#e6e2ff"),put(d,x+i+(s^k?0:1),y-12,"#b9b2e6")},gift:(d,x,y)=>{block(d,x-4,y-7,8,8,"#e8374a"),
rect(d,x-1,y-7,2,8,GOLD),rect(d,x-4,y-5,8,1,GOLD),put(d,x-2,y-9,GOLD),put(d,x+1,y-9,GOLD),put(d,x-1,y-8,GOLD),put(d,x,y-8,GOLD)},star:(d,x,y)=>{let l=layer();star(l,x,y-4,4,GOLD),stamp(
d,l,{shade:!1})},shroom:(d,x,y)=>{flat(d,x-1,y-3,3,4,PAPER);let l=layer();ell(l,x,y-5,5,3.4,"#f05a6e"),stamp(d,l),put(d,x-2,y-6,"#fff"),rect(d,x+1,y-7,2,1,"#fff"),put(d,x,y-4,"#fff")}},
lips={},inMouth=(d,id,P,f)=>{let[r2,m]=lips[id]??=(()=>{let l=layer();ITEMS[id](l,34,40,0);let x2=0,a2=52,b=0;return l.forEach((c,i)=>{c&&(x2=Math.max(x2,i%68),a2=Math.min(a2,Math.
floor(i/68)),b=Math.max(b,Math.floor(i/68)))}),[x2-34,40-Math.round((a2+b)/2)]})(),x=P.head[0]-7,y=P.head[1]+4;if(id==="balloon")return ITEMS[id](d,x-1,y,f),[x-1,y];let at2=[x+1-r2,
y+m+(id==="leaf"?0:1)];return ITEMS[id](d,...at2,f),at2},wet=(d,q)=>{let l=layer();stamp(l,q),l.forEach((c,i)=>{c&&i<3128&&(d[i]=c)})},pond=(d,f)=>{for(let x=0;x<14;x++)get(d,x,45)||
put(d,x,45+((x+Math.floor(f/4))%4<2?0:1),"#5ec8ff");rect(d,0,46,14,2,"#3a7bd5")},PEN=f=>{let k=f/48*40;return[Math.round(7+k%10*.85),34+Math.min(3,Math.floor(k/10))*3]},ease2=t=>t*
t*(3-2*t),HATBOX=(d,f,P,o,dx=0)=>{let l=layer();rect(l,4+dx,37,11,10,"#3b3470"),stamp(d,l);let b=layer();rect(b,1+dx,36,17,2,"#4a4386"),stamp(d,b,{shade:!1}),rect(d,4+dx,39,11,2,"#\
e8374a"),rect(d,4+dx,36,11,1,INK)},WANDP=(d,f)=>{let[x,y]=WAND(f),l=layer();if(line(l,x+2,y+1,x-5,y-6,INK,2),stamp(d,l,{shade:!1}),rect(d,x-6,y-7,2,2,"#fff"),f>8&&f<40)for(let i=0;i<
4;i++){let k=(f+i*4)%16;k<12&&star(d,x-7-k*.4+Math.sin(i*2+k)*3,y-4+k,k<6?1:0,kind(i))}},HIT=k=>k<5?ease2(k/4):k<7?1:(k<9,0),BRUSH=f=>[16+Math.round(1.5*wave(f,5)),33+Math.round(4*
wave(f,3))],WAND=f=>[15+Math.round(2*wave(f,4)),27+Math.round(2*wave(f,4,.25))],REST=[31,44],lerp3=(a2,b,k)=>a2.map((v,i)=>v+(b[i]-v)*k);function hammer(d,x,y,a2,len){let l=layer(),
c=Math.cos(a2),s=Math.sin(a2);for(let j=0;j<52;j++)for(let i=0;i<68;i++){let p=i-x,r2=j-y,u=p*c+r2*s,v=-p*s+r2*c;u>len-2.6&&u<len+2.6&&Math.abs(v)<5.1?put(l,i,j,Math.abs(v)>3.6?"#e\
ef0ff":"#b4b9d8"):u>-3.5&&u<=len-2.6&&Math.abs(v)<1.1&&put(l,i,j,"#c98a3a")}stamp(d,l)}let HAM=f=>{let r2=HIT(f%12);return{x:19-4*r2,y:35-3*r2,a:Math.PI+r2*1.2}},BLK=f=>{let i=Math.
floor(f/12),p=f%12;if(f>=36){let k=ramp(f,38,46)**1.6;return{n:3,push:-30*k,paw:f<38?lerp3(REST,[12,38],ramp(f,35,38)):lerp3([12,38],REST,k)}}let e2=ease2(ramp(p,3,10)),at2=[2+26*(1-
e2),41-i*7*ease2(ramp(p,3,8))];return{n:i,at:at2,paw:p<3?lerp3(REST,[38,42],p/3):p<11?[at2[0]+8,at2[1]+1]:lerp3([10,at2[1]+1],REST,.6)}},STACK=(d,f,P,o)=>{let b=BLK(f),away3=34*ramp(
1-(o.t??1),0,.7)**1.6,l=layer(),one3=(x,y,i)=>{block(l,x,y,10,6,KINDS2[[4,1,3][i]]),rect(l,Math.round(x)+2,Math.round(y)+2,6,1,"#ffffff")};for(let i=0;i<b.n;i++)one3(2-(b.push||0)+
away3,41-i*7,i);b.at&&f%12>2&&one3(b.at[0]+away3,b.at[1],b.n),behind(l,P).forEach((c,i)=>{c&&(d[i]=c)})},behind=(l,P,edge=27)=>(l.forEach((c,i)=>{c&&(i%68>=edge||P.over?.[i])&&(l[i]=
null)}),l),rot=(l,cx2,cy2,a2)=>{let o=layer(),c=Math.cos(a2),s=Math.sin(a2);for(let y=0;y<52;y++)for(let x=0;x<68;x++){let p=x-cx2,r2=y-cy2,v=get(l,Math.round(cx2+p*c+r2*s),Math.round(
cy2-p*s+r2*c));v&&(o[y*68+x]=v)}return o},BITE=f=>{let n=Math.floor(f/13),c=f%13;return f>38?{n:3,c:0,up:0,done:f-38}:{n:n+(c>4?1:0),c,up:c<5?ease2(c/4):1-ease2(ramp(c,5,9)),bite:c>
1&&c<5,chew:c>5||c<2&&n>0}},eatAt=f=>{let b=BITE(f);return[13+2*b.up,42-3*b.up]},CRUMB={leaf:"#7ed957",chilli:"#f0503c",shroom:"#f05a6e",apple:"#f5514a",cookie:"#c98a3a",berry:"#ff\
5a7a"},CUPAT=u=>lerp3([10,42],[9.2,36.4],u),SIP=f=>{let c=f%16;return c<4?ease2(c/4):c<9?1:1-ease2(ramp(c,9,13))},eatPose=f=>{let b=BITE(f),[x,y]=eatAt(f),e2=b.done||0;return{hx:b.
done?0:-Math.round(b.up),hy:e2?e2<4?-2:e2<6?1:0:b.chew&&f%4<2?1:0,lx:-1.2,ly:b.up>.3?.6:.8,paw:e2>1?void 0:b.n>2?lerp3([x-2,y-1],REST,ease2(ramp(f,31,38))):[x-2,y-1],mouth:b.bite?"\
yawn":e2?e2<4?"dot":"blep":b.chew?f%4<2?"dot":"flat":"smile",eye:e2>3||b.chew&&b.c>6?"happy":"open",blush:b.chew?2:1,fat:e2>3?1:0}},food=(d,x,y,item2,n,f=0)=>{if(n>2)return;let l=layer();
ITEMS[item2](l,Math.round(x),Math.round(y),f);let x1=0;l.forEach((c,i)=>{c&&(x1=Math.max(x1,i%68))});for(let i=0;i<n;i++)for(let j of[-1.5,-6])for(let v=0;v<52;v++)for(let u=0;u<68;u++)
(u>x1-3.4*i||Math.hypot(u-(x1+.5-3.6*i),v-(y+j))<3.4)&&(l[v*68+u]=null);l.forEach((c,i)=>{c&&(d[i]=c)})},eatProp=item2=>(d,f,P,o)=>{let it=o.item&&CRUMB[o.item]?o.item:item2,b=BITE(
f),[x,y]=eatAt(f);if(food(d,x,y,it,b.n,f),b.c>4&&b.c<12)for(let i=0;i<4;i++){let k=b.c-4;put(d,17-i*1.6-k*.3*i,Math.min(47,38+k*(1+i*.35)),CRUMB[it])}},hop=f=>arc(f%12/12),squash=p=>p<
.12||p>.9?.92:1,A={"idle-calm":{group:"idle",name:"Calm",pose:f=>({lx:f<16?-1:f<26?1:-1,ly:f>15&&f<26?-1:0,curl:.15*wave(f),track:!0})},"idle-sway":{group:"idle",name:"Swaying",pose:f=>({
hx:Math.round(1.4*wave(f)),ty:Math.round(wave(f,1,.25)),curl:.5*wave(f,1,.3),eye:f>38&&f<45?"half":void 0,lx:Math.round(-1.3*wave(f)),track:!0})},"idle-front":{group:"idle",name:"F\
acing you",pose:f=>({front:!0,lx:f<14?1:f<28?-1:0,ly:f<14?0:-1,l2:f<20?[-1,0]:f<34?[1,1]:[0,-1],curl:.2*wave(f),track:!0})},look:{group:"moment",name:"Looks around",once:1,pose:f=>({
hy:-Math.round(2*ramp(f,4,9)*(1-ramp(f,38,43))),lx:1.6*Math.cos(TAU*f/24),ly:1.6*Math.sin(TAU*f/24),eye:"open"})},snack:{group:"moment",name:"Catches a fly",once:1,pose:f=>({lx:f<24?
-1.4:-1,ly:f<24?-1+.8*wave(f,2):0,eye:f>28&&f<44?"happy":"open",mouth:f>19&&f<27?"open":f>27&&f<40&&f%6<3?"dot":"smile"}),prop:(d,f,P)=>{let at2=f2=>{let t=Math.min(f2,23)/23;return[
-6+13*Math.sin(t*1.5)+2*Math.sin(t*9),6+14*t+4*Math.sin(t*11)]},m=[P.head[0]-7,P.head[1]+4],hit=at2(23),k=f<20?0:f<24?(f-19)/4:Math.max(0,1-(f-23)/4),e2=[m[0]+(hit[0]-m[0])*k,m[1]+
(hit[1]-m[1])*k];k>0&&(line(d,m[0],m[1],e2[0],e2[1],"#ff6b8f",1),rect(d,Math.round(e2[0])-1,Math.round(e2[1])-1,3,3,"#ff6b8f")),f<24?fly(d,...at2(f).map(Math.round),f):k>0&&fly(d,Math.
round(e2[0]),Math.round(e2[1]),f),f>31&&heart(d,10,22-(f-32)/4,f-31,48-f)}},yawn:{group:"moment",name:"Yawns",once:1,pose:f=>({hy:-Math.round(3*arc(ramp(f,6,38))),eye:f>9&&f<36?"sh\
ut":"half",mouth:f>11&&f<33?"yawn":"smile",uncurl:.5*arc(ramp(f,8,38))})},sneeze:{group:"moment",name:"Sneezes a new colour",once:1,pose:f=>({hy:f<16?-Math.round(f/5):f<20?3:0,eye:f>
6&&f<24?"shut":"open",mouth:f>8&&f<16?"yawn":f<22&&f>=16?"open":"smile",dx:f>=16&&f<22?2:0,fill:x=>f<17?GREEN:f<34?"#f472b6":x<(f-34)*6?GREEN:"#f472b6"}),prop:(d,f,P)=>{if(f>=16&&f<
28)for(let i=0;i<9;i++){let t=(f-15)/12;put(d,P.head[0]-9-t*(5+i*1.6),P.head[1]+3+(i*5%9-4)*t*1.8,kind(i))}}},tailchase:{group:"moment",name:"Tail thump",once:1,pose:f=>({ty:-Math.
round(3*arc(f%12/12)),lx:1.5,hx:1,eye:"open",curl:-.3*arc(f%12/12)}),prop:(d,f)=>{let k=f%12;k<4&&(rect(d,57+k,46-k,2,1,"#9a94c4"),rect(d,44-k,47-k,2,1,"#9a94c4"))}},"think-slots":{
group:"think",name:"Slot bubble",pop:9,pose:f=>({lx:-1,ly:-1.4,mouth:"flat",curl:.3*wave(f,2),fill:bands(f)}),prop:(d,f,P,o)=>{let t=o.t??1;t>.08&&flat(d,17,17,2,2,PAPER),balloon(d,
ramp(t,.15,1),2,3,21,10,PAPER,l=>{for(let i=0;i<3;i++){let stop=f>24+i*6,y=6+(stop?0:f%2);rect(l,5+i*6,y,4,4,kind(stop?i*2+1:f/2+i*2)),put(l,5+i*6,y,"#fff")}})}},"think-colours":{group:"\
think",name:"Colour ripple",pose:f=>({eye:"open",lx:1.6*Math.cos(TAU*f/24),ly:1.6*Math.sin(TAU*f/24),mouth:"flat",fill:(x,y)=>kind((Math.hypot(x-26,y-28)-f*50/48+500)/10)}),prop:(d,f)=>{
for(let i=0;i<3;i++){let y=12-Math.round(3*Math.max(0,Math.sin(TAU*(f/16-i*.16))));flat(d,10+i*6,y,3,3,PAPER)}}},"think-eyes":{group:"think",name:"Eyes going round",pop:1,pose:f=>({
front:!0,eye:"open",lx:1.7*Math.cos(TAU*f/24),ly:1.7*Math.sin(TAU*f/24),l2:[-1.7*Math.cos(TAU*f/24),1.7*Math.sin(TAU*f/24)],hx:Math.round(wave(f)),mouth:"flat",armL:f%12<6?0:.3}),prop:(d,f)=>mark(
d,47,8-Math.round(1.5*wave(f,2)),"?",kind(f/9.6))},"work-catch":{group:"work",name:"Catching picks",pose:f=>{let n=Math.floor(f/12),p=14+(f%12-6)*12,o=[1,3,4,2];return{lx:-1.2,ly:f%
12<4?1:0,tap:f%6<3?1:0,mouth:f%12>3&&f%12<9?"open":"smile",fill:x=>KINDS2[o[(n+(x<p?0:3))%4]]}},prop:(d,f,P)=>{let k=f%12,c=KINDS2[[1,3,4,2][Math.floor(f/12)]],m=[P.head[0]-7,P.head[1]+
4],up=[49,42,36,32,30,30,31][k],r2=k<5?0:k<7?(k-4)/2:Math.max(0,1-(k-6)/3),e2=[m[0]+(6-m[0])*r2,m[1]+(32-m[1])*r2];r2>0&&(line(d,m[0],m[1],e2[0],e2[1],"#ff6b8f"),rect(d,Math.round(
e2[0])-1,Math.round(e2[1])-1,3,3,"#ff6b8f")),k<7?block(d,3,up,5,5,c):r2>0&&block(d,e2[0]-3,e2[1]-2,5,5,c)}},"work-laptop":{group:"work",name:"At a laptop",stash:1,loose:1,setup:12,
grip:[()=>[18,41]],setupPaw:k=>{let a2=Math.PI/2*ease2(k)*.95;return[6+13*Math.cos(a2),41-13*Math.sin(a2)]},pose:f=>({hx:1,lx:-1,ly:1,hy:f%24<12?0:1,paw:[13+(f%8<4?0:4),f%4<2?43:41],
curl:.2*wave(f,2)}),prop:(d,f,P,o)=>{let k=ease2(o.open??1),a2=Math.PI/2*k*1.04,l=layer();if(line(l,7,43,7+13*Math.cos(a2),43-13*Math.sin(a2),"#4a4080",2),stamp(d,l,{shade:!1}),flat(
d,7,45,16,3,"#6a5fb0"),!(k<1)){rect(d,9,31,1,12,"#8fe3ff");for(let i=0;i<4;i++)(f+i*3)%12<9&&rect(d,11+i*3,46,2,1,i===Math.floor(f/2)%4?"#fff":"#b9b2e6")}},after:(d,f,P,o)=>{if(!((o.
t??1)<1))for(let q of[0,16,32]){let k=(f+q)%48;if(k<30){let s=q===16?[".#","#.","#.",".#"]:q?["###","...","##."]:["#.",".#",".#","#."];art(d,5+q/5,27-Math.round(k/1.7),s,{"#":kind(
q/16+1)})}}}},"work-pencil":{group:"work",name:"Writing it down",stash:1,pose:f=>{let[x,y]=PEN(f);return{glasses:!0,hx:3,lx:-1+(x-7)/14,ly:1.4,paw:[x+2,Math.min(43,y-3)],mouth:"ble\
p"}},parts:[(d,f)=>{flat(d,5,31,14,17,PAPER);let k=f/48*40;for(let i=0;i<4;i++)rect(d,7,34+i*3,Math.round(Math.max(0,Math.min(9,(k-i*10)*.9))),1,[IND,"#8b86a8","#f472b6","#8b86a8"][i])},
(d,f)=>{let[x,y]=PEN(f),l=layer();line(l,x+1,y-1,x+5,y-7,GOLD,2),stamp(d,l,{shade:!1}),rect(d,x,y-1,2,2,INK),rect(d,x+5,y-8,2,2,"#ff8fb1")}]},"search-glass":{group:"search",name:"M\
agnifier",stash:1,pose:f=>({lx:-1+.5*wave(f),ly:1.4,hy:1,paw:[19+Math.round(3*wave(f)),41-Math.round(1.6*arc(f%24/24))],mouth:"flat"}),prop:(d,f)=>{let x=10+Math.round(3*wave(f)),y=35-
Math.round(1.6*arc(f%24/24)),l=layer();ell(l,x,y,5,5,GOLD),line(l,x+4,y+4,x+11,y+8,"#c98a3a",2),stamp(d,l,{shade:!1}),ell(d,x,y,3.5,3.5,"#c9f1ff"),rect(d,x-2,y-1,3,1,"#7b9fc9"),rect(
d,x-1,y+1,3,1,"#7b9fc9"),put(d,x-1,y-3,"#fff")}},"search-book":{group:"search",name:"Flicking through a book",stash:1,loose:1,setup:12,grip:[()=>[17,40]],setupPaw:k=>k<.5?[8+9*Math.
cos(Math.PI*ease2(k)),40-4*arc(k)]:[8+9*ease2((k-.5)*2),36+5*ease2((k-.5)*2)],pose:f=>{let k=f%12;return{glasses:!0,hx:2,lx:-1+(k<6?0:1),ly:1.4,hy:1,mouth:"flat",paw:k<7?[17-8*ease2(
k/6>1?1:k/6),41-5*arc(k/7)]:[9+8*ease2((k-6)/5),41]}},prop:(d,f,P,o)=>{let u=o.open??1,text2=x=>{for(let y of[38,40,42])rect(d,x,y,y===42?3:5,1,"#8b86a8")},page=(x,p,c)=>{let l=layer(),
t=3*(1-Math.abs(p));poly(l,[[11,36],[11+x*p,36-t],[11+x*p,47-t],[11,47]],c),stamp(d,l,{shade:!1})};if(u<1){let q=Math.cos(Math.PI*ease2(u));flat(d,11,38,10,10,"#7c5cff"),flat(d,11,
36,9,10,PAPER),text2(13),page(10,Math.abs(q)<.12?.12:q,q>0?"#7c5cff":PAPER),q>.7&&star(d,16,41,1,GOLD);return}flat(d,1,38,20,10,"#7c5cff"),flat(d,2,36,9,10,PAPER),text2(4),flat(d,11,
36,9,10,PAPER),text2(13);let k=f%12;k>0&&k<7&&page(9,Math.cos(Math.PI*ease2(k/6))||.1,"#efe6d2")}},"build-blocks":{group:"build",name:"Stacking blocks",stash:1,live:1,pose:f=>{let b=BLK(
f);return{helmet:!0,lx:f<36&&f%12<3?1.3:-1.2,ly:f%12<3?.8:.8-b.n*.5,paw:b.paw}},prop:STACK,under:(d,f,P,o)=>{(o.t??1)<1&&STACK(d,f,P,o)},away:(f,t)=>{let b=BLK(f),k=ramp(1-t,0,.7);
return k<1&&(b.n||b.at)&&!(f>40)&&f?[12+34*k**1.6,38]:void 0}},"build-hammer":{group:"build",name:"Hammering",stash:1,pose:f=>{let k=f%12,h=HAM(f);return{helmet:!0,hx:3,lx:-1,ly:1,
paw:[Math.round(h.x)-2,Math.round(h.y)-2],hy:k===7||k===8?1:0}},parts:[(d,f)=>{block(d,1,41,14,7,kind(Math.floor(f/12)+1)),star(d,8,44,1,"#fff")},(d,f)=>{let k=f%12,h=HAM(f);if(hammer(
d,h.x,h.y,h.a,11),k===7||k===8)for(let[i,j]of[[-1,-2],[16,-3],[2,-5],[14,-6]])put(d,i,40+j,GOLD)}]},"long-music":{group:"long",name:"Headphones",stash:1,pose:f=>({phones:!0,eye:"sh\
ut",hy:f%12<6?0:1,tap:f%12<6?2:0,curl:f%12<6?.4:-.3}),after:(d,f,P,o)=>{if(!((o.t??1)<1))for(let q of[0,24]){let k=(f+q)%48;k>2&&k<40&&art(d,9+Math.round(k/6+wave(k,3)),26-Math.round(
k/2.4),upright(q?[".##",".#.",".#.","##.","##."]:[".###",".#.#",".#.#","####","#.#."]),{"#":kind(q/24+1)})}}},"long-coffee":{group:"long",name:"Coffee break",stash:1,pose:f=>({front:!0,
eye:f>14&&f<30?"shut":"half",lx:0,ly:1,mouth:"flat",hold:38-Math.round(5*ease2(ramp(f,11,15))*(1-ease2(ramp(f,29,33)))),br:0}),prop:(d,f,P)=>{let y=P.hold,l=layer();rect(l,26,y,11,
9,"#ff8a5c"),rect(l,37,y+1,3,1,"#ff8a5c"),rect(l,39,y+2,1,4,"#ff8a5c"),rect(l,37,y+6,3,1,"#ff8a5c"),stamp(d,l),rect(d,27,y,9,2,"#5a3420"),rect(d,28,y,4,1,"#8a5a3a"),art(d,29,y+4,["\
.#.#.","#####",".###.","..#.."],{"#":"#fff3e4"})}},"tidy-eat":{group:"tidy",name:"Eats old notes",pose:f=>({lx:-1.2,ly:f<14?1:0,mouth:f>4&&f<15?"open":f>15&&f<34?f%6<3?"dot":"flat":
"smile",blush:f>15&&f<34?2:1,eye:f>33&&f<42?"happy":"open",fat:f>34&&f<42?1:0,hy:f>15&&f<34&&f%6<3?1:0}),prop:(d,f,P)=>{let m=[P.head[0]-8,P.head[1]+4],reach3=f<5?0:f<8?(f-4)/3:f<14?
1-(f-7)/6:0,x=m[0]-9*reach3,up=f<5?(4-f)*3:0;if(f<14){let t=f<8?0:(f-7)/6,w=Math.round(8-5*t),h=Math.round(10-6*t),px=f<8?1:1+(m[0]-5)*t,py=f<8?m[1]-5+up:m[1]-h/2;sheet(d,px,py,w,h,
t>.5?1:3)}if(reach3>0&&(rect(d,x,m[1],Math.round(m[0]-x),1,"#ff6b8f"),rect(d,x-1,m[1]-1,3,3,"#ff6b8f")),f>15&&f<34)for(let i of[0,1,2]){let k=(f+i*4)%12;put(d,m[0]-1-i-k/5,m[1]+2+k,
PAPER)}for(let y=48;y<52;y++)for(let q=0;q<16;q++)put(d,q,y,null)}},"tidy-sweep":{group:"tidy",name:"Sweeps with his tail",pose:f=>({tail:"sweep",swish:3*wave(f,3),lx:1.4,ly:.6,hx:1,
tap:0}),prop:(d,f)=>{for(let i=0;i<6;i++){let p=(f/48+i/6)%1,x=50+p*14,y=46-Math.abs(Math.sin(p*14))*3;p>.06&&p<.94&&rect(d,x,y,p>.8||p<.15?1:2,1,i%2?PAPER:"#9a94c4")}}},"wait-hop":{
group:"wait",name:'Hops with a "!"',pop:8,pose:f=>({dy:f<24?-4*hop(f):0,lx:0,ly:-1,curl:.3*wave(f,2)}),prop:(d,f,P,o)=>{let t=o.t??1,y=3-Math.round(f<24?2*hop(f):0);if(balloon(d,t,
5,y,12,12,GOLD,l=>mark(l,10,y+3,"!",INK)),t>.4){let l=layer();poly(l,[[12,y+11],[17,y+10],[18,y+16]],GOLD),stamp(d,l,{shade:!1,ink:!1})}}},"wait-sign":{group:"wait",name:"Holds up \
a sign",stash:1,hide:[-16,28],pose:f=>({front:!0,pawR:[45+Math.round(wave(f,4)*.8),31],eye:"open",lx:0,ly:0,hx:-2}),prop:(d,f)=>{let s=Math.round(wave(f,4)*.8),l=layer();line(l,46+
s,38,47+s,18,"#c98a3a",2),stamp(d,l),bubble(d,39+s,4,17,14),mark(d,45+s,8,"?","#6366f1")}},"wait-wave":{group:"wait",name:"Waves at you",pose:f=>({front:!0,armL:1.5+.5*wave(f,6),eye:f>
24&&f<32?"happy":"open",lx:0,ly:0,mouth:"grin",br:f%12<6?0:1})},"done-party":{group:"done",name:"Confetti",once:1,pose:f=>({dy:f<36?-7*hop(f):0,eye:"happy",mouth:"grin",curl:.6*wave(
f,4),fill:tinge(bands(f*2),pop(f+1,0,48,6))}),after:(d,f)=>confetti(d,f,32,14)},"done-flip":{group:"done",name:"Somersault",once:1,pose:f=>f<6?{hy:1,bob:1,eye:"open"}:f<24?{ball:Math.
floor((f-6)/2),dy:-16*arc((f-6)/18)}:f<27?{hy:2,bob:1,eye:"shut"}:{eye:"happy",dy:f<36?-3*arc((f-27)/9):0},after:(d,f)=>{if(f>23&&f<30)for(let x of[22,50])rect(d,x+(x>30?1:-1)*(f-23),
46-(f-23)/3,2,1,"#9a94c4")}},"done-cheer":{group:"done",name:"Cheers",once:1,pose:f=>{let up=ease2(ramp(f,2,7))*(1-ease2(ramp(f,36,42)));return{front:!0,armL:1.7*up+(f>7&&f<36?.3*wave(
f,8):0),armR:1.7*up+(f>7&&f<36?.3*wave(f,8,.5):0),dy:f>7&&f<31?-5*hop(f-7):0,eye:f>6&&f<38?"happy":"open",lx:0,ly:0,curl:.4*wave(f,3)}}},"done-card":{group:"done",name:"Shows a fin\
ished card",once:1,stash:1,pose:f=>({front:!0,hold:36,eye:f>12&&f<36?"happy":"open",lx:0,ly:0,dy:f>5&&f<15?-3*arc((f-5)/10):0}),prop:(d,f,P)=>{let y=P.hold+Math.round(P.dy||0);flat(
d,25,y,14,11,PAPER),rect(d,25,y,14,2,"#34d399");for(let[i,j]of[[0,2],[1,3],[2,4],[3,3],[4,2],[5,1],[6,0]])rect(d,28+i,y+3+j,1,2,"#1f9d6b")}},"stuck-dizzy":{group:"stuck",name:"Dizz\
y",pose:f=>({eye:"cross",mouth:"sad",blush:!1,hy:2,uncurl:.35,dx:f<10?f%4<2?1:-1:0,fill:()=>GREY}),prop:(d,f,P)=>{for(let i=0;i<3;i++){let a2=TAU*(f/24+i/3);star(d,P.head[0]+4+Math.
cos(a2)*11,P.head[1]-13+Math.sin(a2)*3,1,GOLD)}}},"stuck-faint":{group:"stuck",name:"Faints",pose:f=>f<10?{eye:"wide",mouth:"open",fill:()=>GREY,blush:!1}:f<15?{ball:Math.floor((f-
10)/1.7),air:!0,dy:f<12?-3:1,fill:()=>GREY}:f>41&&f<45?{ball:45-f,air:!0,dy:0,fill:()=>GREY}:f>44?{eye:"half",mouth:"flat",fill:()=>GREY,blush:!1}:{flipV:!0,onBack:!0,dy:0,hy:9,eye:"\
cross",mouth:"flat",fill:()=>GREY,blush:!1,uncurl:.3,paddle:f>24&&f<36},prop:(d,f)=>{f>15&&puff(d,f-16,26,40)}},"stuck-shrug":{group:"stuck",name:"Shrugs",pose:f=>{let up=f>7&&f<27,
r2=1.1*ease2(ramp(f,6,11))*(1-ease2(ramp(f,25,30)));return{front:!0,armL:r2,armR:r2,hy:up?1:0,eye:up?"half":"open",lx:f<24?-1:1,ly:up?.7:0,mouth:up?"sad":"flat",fill:()=>GREY}}},"s\
leep-flat":{group:"sleep",name:"Flat out",pose:f=>({low:5,hy:9,eye:"sleep",mouth:"dot",br:wave(f)>0?1:0,bob:wave(f)>0?1:0,fill:()=>mix(GREEN,"#8d93a8",.5)}),prop:(d,f,P)=>{zzz(d,f,
40,20);let r2=Math.round(1.6+1.4*wave(f)),x=P.head[0]-11-r2,y=P.head[1]+3,l=layer();circ(l,x,y,r2,1);for(let j=-5;j<6;j++)for(let i=-5;i<6;i++)get(l,x+i,y+j)&&!(get(l,x+i-1,y+j)&&get(
l,x+i+1,y+j)&&get(l,x+i,y+j-1)&&get(l,x+i,y+j+1))&&put(d,x+i,y+j,"#9fdcf0");r2>1&&put(d,x-1,y-1,"#e6f8ff")}},"sleep-cap":{group:"sleep",name:"Nightcap",stash:1,live:1,pose:f=>({low:5,
hy:9,eye:"sleep",cap:!0,mouth:f%48<24?"dot":"open",br:wave(f)>0?1:0,fill:()=>mix(GREEN,"#8d93a8",.5)}),prop:(d,f)=>zzz(d,f,12,22)},"wake-jump":{group:"wake",name:"Jumps up",once:1,
pose:f=>f<12?{eye:"wide",mouth:"open",dy:-9*arc((f+1)/13),uncurl:.8}:f<24?{dx:f%4<2?1:-1,eye:"shut"}:{lx:f<36?1:-1},prop:(d,f)=>{bang(d,12,8,pop(f+1,0,18))}},"wake-stretch":{group:"\
wake",name:"Slow stretch",once:1,pose:f=>f<24?{hy:3,hx:-3,eye:f<4?"half":"shut",mouth:"yawn",uncurl:arc((f+2)/26),dx:1}:{eye:f<36?"half":"open",dx:f<32?f%4<2?1:-1:0}},"tap-hearts":{
group:"tap",name:"Hearts",once:1,pose:f=>({dy:f<12?-3*hop(f):0,eye:f<40?"happy":"open",blush:2,curl:.4*wave(f,3)}),after:(d,f)=>{for(let[i,t]of[[0,2],[1,8],[2,15]]){let k=f-t;heart(
d,9+i*8+wave(k,2),20-i*2-k/2,k,31-k)}}},"tap-nuzzle":{group:"tap",name:"Nuzzles you",once:1,pose:f=>({hx:-Math.round(3*arc(ramp(f,2,40))*(f%12<6?1:.6)),eye:f>3&&f<40?"sleep":"open",
blush:2,curl:f%12<6?.5:0}),after:(d,f)=>{let k=f-16;heart(d,9,26-k/2,k,27-k)}},"tap-blep":{group:"tap",name:"Boop and blep",once:1,pose:f=>({eye:f<5?"shut":f<34?"open":void 0,hx:f<
5?2:0,lx:0,ly:0,mouth:f<5?"dot":f<38?"blep":"smile",blush:2,fill:x=>f<2||f>31?GREEN:x<18+32*Math.min(ease2(ramp(f,1,9)),1-ease2(ramp(f,22,31)))?"#fbbf24":GREEN}),prop:(d,f,P)=>{if(f<
7)for(let[i,j]of[[-5,-4],[-7,0],[-5,4]])line(d,P.head[0]-8+i,P.head[1]+1+j,P.head[0]-9+i*1.3,P.head[1]+1+j*1.3,GOLD)}},"tickle-giggle":{group:"tickle",name:"Giggles",once:1,pose:f=>({
eye:"happy",mouth:f%6<3?"grin":"smile",dx:f%4<2?1:0,bob:f%6<3?1:0,tap:f%6<3?2:0,curl:.6*wave(f,6),fill:tinge((x,y)=>kind((y+f)/5),pop(f+1,0,48,6))}),after:(d,f)=>{for(let q of[0,16,
32]){let k=(f+q)%48;heart(d,8+q/3+2*wave(k,2),20-k/2.4,k+1,35-k)}}},"tickle-roll":{group:"tickle",name:"Rolls over laughing",once:1,pose:f=>f<6||f>44?{eye:"happy",mouth:"grin"}:f<10||
f>40?{ball:Math.floor(f/1.4),air:!0,dy:1}:{flipV:!0,onBack:!0,hy:9,paddle:!0,eye:"happy",mouth:"grin",dx:f%6<3?1:-1,curl:.5*wave(f,5)},after:(d,f)=>{if(f>8&&f<42){let a2=f%12<6;word(
d,a2?8:46,a2?14:52,l=>{art(l,a2?8:46,a2?18:15,["#.#","###","#.#"],{"#":GOLD}),art(l,a2?12:50,a2?18:15,[".#.","#.#","###"],{"#":GOLD})})}}},"drag-paddle":{group:"drag",name:"Paddles\
 in the air",pose:f=>({air:!0,dy:-5,paddle:!0,eye:"wide",lx:f%24<12?-1:1,mouth:"open",uncurl:.7+.2*wave(f,2),fill:()=>"#fbbf24"}),prop:(d,f,P)=>sweat(d,f,P.head[0]-9,P.head[1]-12)},
walk:{group:"move",name:"Walks",pose:f=>({walk:f,bob:f%4<2?0:1,lx:-1,curl:.2*wave(f,4)})},sneak:{group:"move",name:"Tiptoes",pose:f=>({walk:f/2,hy:2,hx:-2,lx:f%24<12?-1.5:1.5,mouth:"\
flat",low:0})},peek:{group:"move",name:"Peeks over the edge",pose:f=>({front:!0,headOnly:!0,paws:36,eye:f%48===30||f%48===31?"shut":"open",lx:f<12?-1.6:f<26?1.6:0,l2:f<18?[-1.6,0]:
f<30?[1.6,0]:[0,0],ly:0,track:!0,air:!0})},hang:{group:"roof",name:"Hangs from the roof",pose:f=>({air:!0,hang:!0,eye:f>30&&f<40?"happy":"open",lx:1.4*wave(f),ly:0,curl:.5*wave(f),
track:!0})},"hang-walk":{group:"roof",name:"Walks on the roof",pose:f=>({air:!0,hang:!0,walk:f,lx:-1,bob:f%4<2?0:1})},"hang-tap":{group:"roof",name:"Tapped up there",once:1,pose:f=>({
air:!0,hang:!0,eye:f<38?"happy":"open",blush:2,hy:f%12<6?0:1,curl:f%12<6?.4:-.2}),after:(d,f)=>{for(let[i,t]of[[0,1],[1,7],[2,14]]){let k=f-t;heart(d,2+i*7,45-i-k/2.4,k,31-k)}}},"h\
ang-sleep":{group:"roof",name:"Sleeps like a bat",pose:f=>({air:!0,hang:!0,eye:"sleep",mouth:"dot",br:wave(f)>0?1:0,fill:()=>mix(GREEN,"#8d93a8",.5)}),prop:(d,f)=>zzz(d,f,40,34)},ball:{
group:"roof",name:"Curls up and drops",pose:f=>({air:!0,ball:Math.floor(f/2)})},float:{group:"move",name:"Floats up on a balloon",pose:f=>({air:!0,paddle:f%24<12,eye:"wide",lx:0,ly:1.2,
uncurl:.3,hy:-1}),prop:(d,f,P)=>{let x=40+Math.round(wave(f)),l=layer();ell(l,x,7,5,6,"#f472b6"),stamp(d,l),rect(d,x-2,4,2,2,"#fff")},under:(d,f)=>line(d,40+Math.round(wave(f)),14,
40,30,"#e6e2ff")},jump:{group:"move",name:"Jumps",pose:f=>({air:!0,paddle:!0,eye:"wide",lx:-1,mouth:"open",uncurl:.5})},"off-hide":{group:"off",name:"Camouflage",once:1,pose:f=>({fade:ramp(
f,4,32),lid:f>43?3:f>41?2:f>39?1:0,eye:"open",lx:f<34?0:-1})},"off-bindle":{group:"off",name:"Packs a suitcase",stash:"back",pose:f=>({walk:f,bob:0,lx:-1,tailTo:[60,36,1,"case"]}),
prop:(d,f)=>{for(let x of[56,63])rect(d,x,38,1,4,"#cfd3ea");rect(d,56,37,8,1,"#cfd3ea");let l=layer();rect(l,52,40,15,7,"#e8507a"),stamp(d,l),rect(d,55,40,1,7,"#a93458"),rect(d,63,
40,1,7,"#a93458"),rect(d,58,42,3,3,GOLD),rect(d,53,47,2,1,INK),rect(d,64,47,2,1,INK),f%8>3&&put(d,66,46,"#8f8bb8")}},hello:{group:"extra",name:"Says hello",shut:1,about:"The first \
time you open the assistant each day",once:1,pose:f=>({front:!0,armL:f>5&&f<42?1.7+.5*wave(f,6):void 0,eye:f>20&&f<34?"happy":"open",lx:0,ly:0,mouth:"grin"}),after:(d,f,P,o)=>{balloon(
d,Math.min(pop(f,4,47,6),o.t??1),42,4,17,11,PAPER,q=>word(q,42,58,l=>{art(l,46,7,["#.#.#","#.#..","###.#","#.#.#","#.#.#"],{"#":"#6366f1"}),rect(l,53,7,1,3,"#6366f1"),put(l,53,11,"\
#6366f1")}),.1)}},fishing:{scene:pond,group:"extra",name:"Goes fishing",about:"Waiting for a slow local model to load",stash:1,pose:f=>({lx:-1.2,ly:1,arm:.5,eye:f%24>16?"half":"ope\
n"}),prop:(d,f,P,o)=>{let l=layer();line(l,21,40,6,22,"#c98a3a",1),stamp(d,l);let y=42+Math.round(wave(f,2)*.6);line(d,6,22,6,y,"#e6e2ff"),rect(d,5,y,3,2,"#e8374a"),rect(d,5,y+2,3,
1,"#fff")}},"fish-catch":{scene:pond,group:"extra",name:"A bite!",about:"The model is ready",once:1,stash:"held",pose:f=>({lx:-1.2,ly:f<16?1:-1,arm:f<16?.5:1,hy:f>4&&f<16?1:0,dx:f>
4&&f<16&&f%4<2?1:0,eye:f<18?"wide":"happy",mouth:f<18?"open":"smile"}),prop:(d,f)=>{let up=ramp(f,14,20),l=layer();line(l,21,40-up*3,6,Math.round(25-up*8),"#c98a3a",1),stamp(d,l);let y=Math.
round(43-up*15);if(line(d,6,Math.round(25-up*8),6,y,"#e6e2ff"),up>0){let w=f%6<3?1:0,q=layer();ell(q,6,y+5,3,4.6,"#22d3ee"),poly(q,[[3,y+13],[6,y+8],[10,y+13]],"#22d3ee"),wet(d,q),
y<42&&put(d,5+w,y+3,INK)}if(f>13&&f<22)for(let i of[-1,1])put(d,6+i*(f-12)*.6,44-arc((f-13)/9)*7,"#c9f1ff")}},"fish-boot":{scene:pond,group:"extra",name:"Catches an old boot",about:"\
The model failed to load",once:1,stash:"held",pose:f=>({lx:-1.2,ly:1,arm:f<16?.5:1,eye:f<18?"wide":"half",mouth:f<18?"open":"sad"}),prop:(d,f)=>{let up=ramp(f,14,20),l=layer();line(
l,21,40-up*3,6,Math.round(25-up*8),"#c98a3a",1),stamp(d,l);let y=Math.round(43-up*15);if(line(d,6,Math.round(25-up*8),6,y,"#e6e2ff"),up>0){let q=layer();rect(q,4,y+1,5,7,"#8a5a3a"),
rect(q,1,y+6,8,4,"#8a5a3a"),wet(d,q),y<35&&rect(d,1,y+10,8,1,"#3a2a22"),f%12<6&&put(d,3,y+12+f%12/2,"#7fdcff")}}},"fish-huff":{scene:pond,group:"extra",name:"Nothing bites, he is f\
urious",about:"It takes far too long",once:1,stash:"held",pose:f=>{let m=f>11;return{lx:-.6,ly:m?0:1,paw:m&&f<40?[18,38+(f%4<2?-3:0)]:[19,39],eye:m?"angry":"half",mouth:m?"grit":"f\
lat",tap:m?f%6<3?3:0:f%8<4?2:0,dx:m&&f<40&&f%4<2?1:0,fat:m&&f<40?1:0,uncurl:m?.3+.3*wave(f,6):0,blush:!1,fill:(x,y)=>mix(GREEN,"#ff4a3d",Math.min(1,Math.max(0,(f*2.4-(47-y))/14)))}},
prop:(d,f,P)=>{let m=f>11&&f<40&&f%4<2?-3:0,l=layer();line(l,21,40+m,6,22+m,"#c98a3a",1),stamp(d,l),line(d,6,22+m,6,42+m,"#e6e2ff"),rect(d,5,42+m,3,2,"#e8374a"),rect(d,5,44+m,3,1,"\
#fff")},after:(d,f,P,o)=>{if(!((o.t??1)<1)){if(f>13)for(let[s,q]of[[-1,0],[1,5]]){let k=(f+q)%10,x=P.head[0]+(s<0?-5:13)+s*k*.5,y=P.head[1]-11-k;circ(d,x,y,[1,1,2,2,2,2,1,1,1,0][k],
k<5?"#fff":"#b9b2e6")}f>15&&f%12<9&&art(d,50,18,[".#.#.","##.##",".....","##.##",".#.#."],{"#":"#ff4a3d"})}}},gum:{group:"extra",name:"Blows bubble gum",about:"Bored during a long \
job",once:1,pose:f=>({lx:-1,ly:0,mouth:f<34?"dot":f<40?"open":"smile",eye:f>28&&f<34?"wide":f>33&&f<40?"shut":"open"}),prop:(d,f,P)=>{let x=P.head[0]-8,y=P.head[1]+4;if(f>3&&f<34){
let r2=Math.round(1.2+(f-4)*.19),l=layer();circ(l,x-r2,y,r2,"#ff8fc4"),stamp(d,l),r2>3&&rect(d,x-r2*1.5,y-r2*.5,2,2,"#fff")}else if(f>33&&f<40)for(let i=0;i<8;i++){let a2=TAU*i/8,q=6+
(f-33)*1.3;rect(d,x-7+Math.cos(a2)*q,y+Math.sin(a2)*q,2,2,"#ff8fc4")}}},chilli:{group:"extra",name:"Eats a chilli",about:"You give him the chilli he found",once:1,pose:f=>({lx:-1.2,
eye:f<10?"open":"wide",mouth:f<8?"dot":"open",dx:f>9&&f<18&&f%4<2?1:0,fill:(x,y)=>y>48-(f-4)*3?mix("#f0503c",GREEN,ramp(f,40,47)):GREEN}),after:(d,f,P)=>{if(f>17&&f<42)for(let i=0;i<
22;i++){let p=(f*1.7+i*5)%22/22*Math.max(0,pop(f,17,43,4)),x=P.head[0]-9-p*17,y=P.head[1]+4+(hash(i,3)-.5)*9*p;rect(d,x,y,p<.6?2:1,p<.6?2:1,p<.25?"#fff3a0":p<.55?GOLD:p<.8?"#ff8a3c":
"#e8374a")}}},eat:{group:"eat",name:"Eats an apple",about:"Or anything else you give him",once:1,stash:"in",pose:eatPose,prop:eatProp("apple")},"eat-cookie":{group:"eat",name:"Eats\
 a cookie",about:"Crumbs everywhere",once:1,stash:"in",pose:eatPose,prop:eatProp("cookie")},"eat-berry":{group:"eat",name:"Eats a strawberry",once:1,stash:"in",pose:eatPose,prop:eatProp(
"berry")},hungry:{group:"care",name:"Hungry",about:"It is time to feed him",pop:14,pose:f=>{let r2=f%24>13&&f%24<21;return{eye:r2?"half":"open",lx:r2?1:-.4,ly:r2?1.4:-.6,mouth:r2?"\
sad":"flat",dx:r2&&f%4<2?1:0,hy:2,curl:-.2,blush:!1}},prop:(d,f,P,o)=>{let t=o.t??1,b=ease2(ramp(t,.2,.6)),i=t<.6?0:t<.75?1:t<.9?2:3;if(t>.08&&flat(d,17,17,2,2,PAPER),b>0){let w=Math.
max(3,Math.round(15*b)),h=Math.max(3,Math.round(13*b));bubble(d,Math.round(2+(15-w)*.8),Math.round(16-h),w,h)}if(i){let l=layer();ITEMS[o.item||"apple"](l,9,14,f),l.forEach((c,n)=>{
c&&Math.hypot(n%68-9,Math.floor(n/68)-10)<i*2.6&&(d[n]=c)})}},after:(d,f)=>{let k=f%24-13;if(k>0&&k<8)for(let s of[0,1])for(let i=0;i<5;i++)put(d,35+i*2+s*2-2,45+i%2+s*2-1+(k%4<2?0:
1),GOLD)}},full:{group:"care",name:"Full and happy",once:1,about:"He has had enough",pose:f=>({fat:3,low:2,hy:2,eye:f>21&&f<27?"wide":"happy",mouth:f>21&&f<27?"open":"smile",blush:2,
bob:f%16<8?0:1,curl:.3*wave(f)}),prop:(d,f,P)=>{let k=f-22,x=P.head[0]-11-Math.min(k,16)*.5,y=P.head[1]+2-Math.min(k,16)*.9;if(k>0&&k<16){let l=layer();circ(l,x,y,k<4?1:k<10?2:3,"#\
c9f1ff"),stamp(d,l,{shade:!1}),k>9&&put(d,x-1,y-1,"#fff")}else if(k>15&&k<20)for(let i=0;i<6;i++){let g=TAU*i/6,q=2+(k-15)*1.2;put(d,x+Math.cos(g)*q,y+Math.sin(g)*q,k<18?"#c9f1ff":
"#7d9fc4")}}},"play-ball":{group:"care",name:"Plays with a ball",stash:1,loose:1,grip:[()=>[13,42]],about:"You play with him",pose:f=>{let k=f%12;return{hy:k<2?3:k<4?-2:k>9?1:0,lx:-.8,
ly:f<4?1:-1.5+2*Math.abs(k-6)/6,eye:"open",mouth:k>9||k<3?"smile":"open",curl:.4*wave(f,4),tap:k<3?1:0}},prop:(d,f,P,o)=>{let fall=1-ease2(ramp(1-(o.t??1),0,.3)),up=fall*(f<6?ease2(
f/6):f>41?1-ease2((f-41)/6):1),k=f%12/12,y=43-up*(21+64*k*(1-k)*(f<6||f>41?.4:1)),x=9+7*up,l=layer();circ(l,x,y,4,"#f472b6"),stamp(d,l);let a2=Math.floor(f/2)%4,s=[[0,-2],[2,0],[0,
2],[-2,0]][a2];rect(d,Math.round(x+s[0])-1,Math.round(y+s[1])-1,2,2,"#fff")}},grow:{group:"care",name:"Grows a little",once:1,about:"Scale him up while he glows",pose:f=>({eye:f<10?
"wide":f<32?"shut":"happy",mouth:f<10?"open":f<32?"flat":"smile",dx:f>5&&f<26&&f%4<2?1:0,fat:f>14&&f<32&&f%6<3?2:0,hy:f>31&&f<38?-2:0,dy:f>31&&f<42?-4*arc((f-31)/11):0,fill:()=>mix(
GREEN,"#ffffff",f>5&&f<34?.25+.55*Math.abs(wave(f,4))*ramp(f,5,12)*(1-ramp(f,30,34)):0)}),after:(d,f)=>{if(f>28)for(let i=0;i<8;i++){let k=(f-28)/18,a2=TAU*i/8;k<.9&&star(d,34+Math.
cos(a2)*(14+18*k),32+Math.sin(a2)*(8+14*k),k<.5?1:0,i%2?GOLD:"#fff")}}},quiet:{group:"care",name:"Keeps quiet",about:"Quiet mode: he stays put and hardly moves",pose:f=>({low:5,hy:7,
eye:f>26&&f<34?"shut":"half",lx:-.6,ly:.4,mouth:"smile",br:wave(f)>0?1:0,track:!0})},sip:{group:"eat",name:"Sips his coffee",about:"You give him the coffee he found",once:1,stash:1,
pose:f=>{let u=SIP(f),[x,y]=CUPAT(u);return{lx:-1.2,ly:.6,hy:-Math.round(2*u)-(u>.9&&f%4<2?1:0),paw:[x+2-2*u,y-2+u],eye:u>.6?"shut":f%16>12?"happy":"open",mouth:u>.3?"open":"smile",
blush:u<.6&&f>16?2:1}},prop:(d,f,P)=>{let u=SIP(f),[x,y]=CUPAT(u);if(u<.1)return ITEMS.mug(d,Math.round(x),Math.round(y)-1,f);let l=layer();cup(l,x,y,.95*u),l.forEach((c,i)=>{c&&!(u>
.5&&P.over?.[i]&&Math.floor(i/68)<P.head[1]+3)&&(d[i]=c)})},after:(d,f,P,o)=>{if((o.t??1)===1&&f>43)for(let i of[0,1,2])put(d,13-(f-43)*1.5-i,33-i%2,"#e6e2ff")}},take:{group:"part",
name:"Picks it up",once:1,pose:f=>{let k=ease2(ramp(f,6,13)),p=f<6?lerp3(REST,[8,44],ease2(f/5)):lerp3([8,44],[10,36],k);return{lx:-1.2,ly:f<10?1.4:.4,hy:f<9?2:0,paw:p}},prop:(d,f,P,o)=>{
let k=ease2(ramp(f,6,13));ITEMS[o.item||"gift"](d,Math.round(9+3*k),Math.round(47-11*k),f)}},groove:{group:"part",name:"Moves to the music",pose:f=>({hy:f%12<6?0:2,hx:Math.round(1.6*
wave(f,2)),tap:f%12<6?2:0,eye:"happy",curl:f%12<6?.4:-.3,fill:bands(f)})},snowman:{group:"extra",name:"Builds a snowman",stash:"melt",about:"Christmas",once:1,pose:f=>({lx:-1.2,ly:.6,
hx:2,paw:f<30?lerp3(REST,[15+Math.round(1.5*wave(f,6)),43-Math.round(ramp(f,8,26)*13)],ramp(f,0,5)*(1-.5*ramp(f,27,29))):void 0,tailTo:f>28&&f<42?[Math.max(30,48-38*ramp(f,33,40)),
16-10*arc(ramp(f,33,40)),ease2(ramp(f,28,32))*(1-ease2(ramp(f,36,41)))]:void 0,eye:f>36?"happy":"open"}),prop:(d,f)=>{let g=(a2,b2)=>ramp(f,a2,b2),b=(x,y,r2)=>{if(r2<1)return;let l=layer();
ell(l,x,y,r2,r2,"#f3f6ff"),stamp(d,l)};if(b(8,48-6*g(0,10),6*g(0,10)),b(8,40-4.4*g(10,20),4.4*g(10,20)),b(8,33-3.4*g(20,28),3.4*g(20,28)),f>29&&(put(d,7,29,INK),put(d,10,29,INK),rect(
d,8,30,4,1,"#ff8a3c"),put(d,8,35,INK),put(d,8,38,INK)),f>31){let q=ramp(f,33,40),x=4+Math.round(38*(1-q)),y=Math.round(28-8*(1-q)-14*arc(q));flat(d,x+2,y-5,5,5,"#4a4080"),flat(d,x,
y,9,1,"#4a4080"),rect(d,x+2,y-1,5,1,"#e8374a")}for(let y=48;y<52;y++)for(let x=0;x<16;x++)put(d,x,y,null)}},dice:{group:"extra",stash:1,name:"Rolls the dice",about:"You press Rerol\
l or Try again",once:1,pose:f=>({lx:-1,ly:f<20?1:0,eye:f>32?"happy":"open",arm:f<8?.3+f*.1:void 0,fill:x=>f>28&&x<14+(f-28)*7&&!(f>38&&x<14+(f-38)*7)?KINDS2[1]:GREEN}),prop:(d,f)=>{
let p=Math.min(1,f/26),x=18-12*p,y=40-14*Math.abs(Math.sin(Math.PI*p*2))*(1-p*.6),n=f<26?Math.floor(f/3)%4:3;block(d,x-3,y,8,8,PAPER);let q=[[[3,3]],[[1,1],[5,5]],[[1,1],[3,3],[5,5]],
[[1,1],[5,1],[3,3],[1,5],[5,5]]][n];for(let[i,j]of q)rect(d,Math.round(x-3)+i,Math.round(y)+j,2,2,n===3?VIO:INK)}},hold:{group:"part",name:"Holds something",stash:1,pose:()=>({lx:-1,
ly:.4,paw:[10,36]}),prop:(d,f,P,o)=>o.bites?food(d,12,36,o.item,o.bites,f):ITEMS[o.item||"gift"](d,12,36,f)},fright:{group:"part",once:1,name:"Gets a fright",pose:f=>f<14?{eye:"wid\
e",mouth:"open",dy:-11*arc(f/14),uncurl:.9,paddle:!0,fill:()=>mix(GREEN,"#ffffff",.45)}:f<34?{eye:"wide",mouth:"open",dx:f%4<2?1:-1,uncurl:.5,lx:-1,fill:()=>mix(GREEN,"#ffffff",.45*
(1-ramp(f,18,34)))}:{eye:"half",mouth:"flat",lx:-1},prop:(d,f)=>{f<22&&mark(d,12,8,"!")}},"hat-on":{group:"part",name:"Puts the Santa hat on",stash:1,pose:()=>({xmas:!0})},"cap-off":{
group:"part",name:"Takes the nightcap off",stash:1,pose:()=>({cap:!0,eye:"half",mouth:"flat"})},carry:{group:"extra",name:"Brings you something",about:"After a walk off the screen",
pose:f=>({walk:f,bob:f%4<2?0:1,lx:-1,hy:-1}),prop:(d,f,P,o)=>{inMouth(d,o.item||Object.keys(ITEMS)[Math.floor(f/8)%6],P,f)}},give:{group:"extra",name:"Puts it down for you",about:"\
You can tap it to take it",once:1,pose:f=>({hy:Math.round(-1+9*ease2(ramp(f,1,8))*(1-ease2(ramp(f,10,15)))),hx:-Math.round(3*ease2(ramp(f,1,8))*(1-ease2(ramp(f,10,15)))),low:3*ease2(
ramp(f,1,8))*(1-ease2(ramp(f,10,15))),eye:f>12&&f<40?"happy":"open",dy:f>14&&f<26?-3*arc((f-14)/12):0}),prop:(d,f,P,o)=>{{let id=o.item||"gift",k=ease2(ramp(f,6,10));if(k<1){let l=layer(),
[x,y]=inMouth(l,id,P,f);k>0?ITEMS[id](d,Math.round(x+(11-x)*k),Math.round(Math.min(47,y+(47-y)*k)),f):l.forEach((c,i)=>{c&&(d[i]=c)})}else ITEMS[id](d,11,47,f)}if(f>14&&f<34)for(let[
i,j]of[[-7,-8],[0,-14],[7,-9]])star(d,11+i,47+j-2,f<17||f>31?0:1,"#fff")}},art:{group:"extra",name:"Paints",stash:1,about:"A picture is attached to your message",pose:f=>({paw:BRUSH(
f),hx:3,lx:-1,ly:0,mouth:"blep",fill:x=>x<24?kind(f/9.6):GREEN}),parts:[(d,f)=>{let l=layer();line(l,4,47,9,20,"#c98a3a",1),line(l,17,47,12,20,"#c98a3a",1),stamp(d,l),flat(d,2,22,16,
15,PAPER);let k=f/48;k>.1&&rect(d,3,32,Math.round(14*Math.min(1,k*4)),4,"#34d399"),k>.35&&ell(d,13,26,2,2,GOLD),k>.55&&poly(d,[[4,33],[8,25],[12,33]],"#a78bfa"),k>.8&&star(d,6,25,1,
"#f472b6")},(d,f)=>{let[x,y]=BRUSH(f),l=layer();line(l,x+2,y+1,x-6,y-2,"#c98a3a",1),stamp(d,l,{shade:!1}),rect(d,x-8,y-4,3,3,kind(f/9.6))}]}};function slide(dst,src,dx,dy){dx=Math.
round(dx),dy=Math.round(dy);let x0=68,x1=0,y0=52,y1=0;for(let y=0;y<52;y++)for(let x=0;x<68;x++){let c=src[y*68+x],v=y+dy,u=x+dx;c&&(x0=Math.min(x0,u),x1=Math.max(x1,u),y0=Math.min(
y0,v),y1=Math.max(y1,v),v>=0&&u>=0&&u<68&&v<FLOOR&&(dst[v*68+u]=c))}return[x0,x1,y0,y1]}let reach2=(d,x0,y0,x1,y1,c)=>{let l=layer();line(l,x0,y0,x1,y1,c,3),rect(l,Math.round(x1)-1,
Math.round(y1)-1,5,5,c),stamp(d,l)};function ballOf(a2,turn,fill){let l=layer(),cx2=36,cy2=37,r2=(turn%4+4)%4;ell(l,cx2,cy2,9.7,9.7,1);let c=[[7,-8],[8,7],[-7,8],[-8,-7]][r2];ell(l,
cx2+c[0],cy2+c[1],2.6,2.6,1),l.forEach((v,i)=>{v&&(l[i]=fill(i%68,Math.floor(i/68)))}),stamp(a2,l);for(let i=0;i<=60;i++){let g=i/60*TAU*1.35+r2*Math.PI/2,q=7.4-i/60*5.6;put(a2,cx2+
Math.cos(g)*q,cy2+Math.sin(g)*q,mix(fill(cx2,cy2),"#2a1f66",.5))}}function curlUp(a2,k,turn,fill,way=1){let src=a2.slice(),l=layer(),keep=1-.8*k,R0=9.7;a2.fill(null);for(let y=0;y<
52;y++)for(let x=0;x<68;x++){let u=x-36,v=y-37,r2=Math.hypot(u,v),q=r2<=R0?r2:R0+(r2-R0)/keep,g=Math.atan2(v,u)+way*k*1.5*Math.min(1,Math.max(0,q-5)/14),c=get(src,Math.round(36+Math.
cos(g)*q),Math.round(37+Math.sin(g)*q));c&&c.length<9&&(l[y*68+x]=c)}for(let y=0;y<52;y++)for(let x=0;x<68;x++){let c=get(l,x,y);c?put(a2,x,y,c):[[-1,0],[1,0],[0,-1],[0,1]].some(([
i,j])=>{let n=get(l,x+i,y+j);return n&&n!==EDGE})&&put(a2,x,y,EDGE)}if(k>.4){let b=layer(),rr=13*(k-.4)/.6+3;ballOf(b,turn,fill),b.forEach((c,i)=>{c&&Math.hypot(i%68-36,Math.floor(
i/68)-37)<rr&&(a2[i]=c)})}}function hatSide(a2,x,y,sway){let l=layer();poly(l,[[x-4,y-6],[x-1,y-10],[x+3,y-13],[x+8,y-14.5],[x+13,y-12.5],[x+16,y-8],[x+17,y-3+sway],[x+14,y-3+sway],
[x+12.5,y-7],[x+11,y-4]],"#e8374a"),stamp(a2,l);let p=layer();ell(p,x+16,y-1+sway,2.4,2.4,"#ffffff"),stamp(a2,p);let b=layer();line(b,x-5,y-8,x+10,y-6,"#ffffff",3),stamp(a2,b,{thin:b})}
function hatFront(a2,x,y,sway){let l=layer();poly(l,[[x-6,y-7],[x-4,y-13],[x,y-17],[x+5,y-17.5],[x+10,y-16],[x+13,y-12+sway],[x+10,y-11+sway],[x+7,y-12],[x+7,y-7]],"#e8374a"),stamp(
a2,l);let p=layer();ell(p,x+12,y-11+sway,2.4,2.4,"#ffffff"),stamp(a2,p);let b=layer();rect(b,x-6,y-8,13,3,"#ffffff"),stamp(a2,b,{thin:b})}let HATS={santa:{s:hatSide,f:hatFront},beanie:{
s:(a2,x,y,w)=>knit(a2,[[-4,-7],[-3,-12],[1,-15],[6,-15],[10,-12],[11,-6]],[-5,-8,11,-6],[4,-18],x,y,w),f:(a2,x,y,w)=>knit(a2,[[-6,-7],[-6,-12],[-3,-15],[3,-15],[6,-12],[6,-7]],[-7,
-8,6,-8],[0,-18],x,y,w)},party:{s:(a2,x,y,w)=>cone(a2,[[-3,-7],[6,-19],[10,-6]],[6,-20],x,y,w),f:(a2,x,y,w)=>cone(a2,[[-6,-7],[0,-20],[6,-7]],[0,-21],x,y,w)},straw:{s:(a2,x,y)=>{brimmed(
a2,x,y,[[-1,-8],[0,-13],[4,-15],[8,-13],[9,-7]],[-9,-7,16,-5],"#f2cf6b","#e8507a")},f:(a2,x,y)=>{brimmed(a2,x,y,[[-5,-8],[-4,-13],[0,-15],[4,-13],[5,-8]],[-12,-7,12,-7],"#f2cf6b","\
#e8507a")}},top:{s:(a2,x,y)=>{brimmed(a2,x,y,[[-2,-8],[-2,-18],[9,-17],[9,-6]],[-6,-8,13,-6],"#4a4470","#fbbf24")},f:(a2,x,y)=>{brimmed(a2,x,y,[[-5,-8],[-5,-18],[5,-18],[5,-8]],[-9,
-8,9,-8],"#4a4470","#fbbf24")}},crown:{s:(a2,x,y)=>crown(a2,[[-4,-6],[-5,-13],[-1,-10],[2,-15],[5,-10],[9,-13],[9,-5]],[[-5,-14],[2,-16],[9,-14]],[2,-8],x,y),f:(a2,x,y)=>crown(a2,[
[-6,-7],[-7,-14],[-3,-11],[0,-16],[3,-11],[7,-14],[6,-7]],[[-7,-15],[0,-17],[7,-15]],[0,-9],x,y)},band:{s:(a2,x,y,w,f)=>headband(a2,x,y,[-5,-8,8,-6],[9,-5],f),f:(a2,x,y,w,f)=>headband(
a2,x,y,[-7,-7,7,-7],[8,-6],f),sink:4},feelers:{s:(a2,x,y,w,f)=>feelers(a2,[[x+1,y-7,x-3,y-14],[x+5,y-7,x+5,y-15]],f),f:(a2,x,y,w,f)=>feelers(a2,[[x-3,y-7,x-6,y-14],[x+3,y-7,x+6,y-14]],
f)},prop:{s:(a2,x,y,w,f)=>propeller(a2,x+3,y,7,-4,3,f),f:(a2,x,y,w,f)=>propeller(a2,x,y,6.5,0,0,f)}},NECKS={bow:{s:(a2,x,y)=>{strap(a2,x,y,"#b3243c",2),ribbon(a2,x+3,y+9)},f:(a2,x,y)=>ribbon(
a2,x,y+9)},scarf:{s:(a2,x,y,f,up)=>{if(!up){let l2=layer(),w=Math.round(wave(f));poly(l2,[[x+5,y+7],[x+10,y+6],[x+11+w,y+14],[x+6+w,y+15]],1),woolly(a2,l2,y)}let l=layer();strapOf(
l,x,y,4),woolly(a2,l,y,!0)},f:(a2,x,y,f,up)=>{if(!up){let l2=layer(),w=Math.round(wave(f));poly(l2,[[x+1,y+9],[x+6,y+9],[x+6+w,y+16],[x+1+w,y+16]],1),woolly(a2,l2,y)}let l=layer();
rect(l,Math.round(x-7),Math.round(y+7),15,4,1),woolly(a2,l,y,!0)}},bandana:{s:(a2,x,y)=>kerchief(a2,[[x+11,y+1],[x+9,y+6],[x+4,y+13],[x-2,y+7]],x,y),f:(a2,x,y)=>kerchief(a2,[[x-8,y+
6],[x+9,y+6],[x+.5,y+15]],x,y)},medal:{s:(a2,x,y,f)=>{strap(a2,x,y,"#4f8df5",2),coin(a2,x+4,y+11,f)},f:(a2,x,y,f)=>{let l=layer();line(l,x-5,y+6,x,y+10,"#4f8df5",2),line(l,x+5,y+6,
x,y+10,"#4f8df5",2),stamp(a2,l,{thin:l}),coin(a2,x,y+11,f)}}};function neckOn(a2,draw2,x,y,P,f){let l=layer();draw2(l,Math.round(x),Math.round(y),f,P.hang2||P.hang),l.forEach((c,i)=>{
c&&i<FLOOR*68&&(a2[i]=c)})}let strapOf=(l,x,y,t)=>{line(l,x+9,y,x+7,y+5,1,t),line(l,x+7,y+5,x+1,y+7,1,t)};function strap(a2,x,y,c,t){let l=layer();strapOf(l,x,y+1,t),l.forEach((v,i)=>{
v&&(l[i]=c)}),stamp(a2,l,{thin:l})}function ribbon(a2,x,y){let l=layer();for(let s of[-1,1])for(let i=1;i<6;i++)for(let j=-Math.ceil(i/2);j<=Math.ceil(i/2);j++)put(l,x+s*i,y+j,"#e8\
374a");stamp(a2,l);let k=layer();rect(k,x-1,y-1,3,3,"#ff7d8c"),stamp(a2,k,{shade:!1})}function woolly(a2,l,y,thin){l.forEach((v,i)=>{if(v){let r2=Math.floor(i/68)-y;l[i]=thin?Math.
floor(i%68/3)%2?"#ffd166":"#ff7a59":Math.floor(r2/2)%2?"#ffd166":"#ff7a59"}}),stamp(a2,l,thin?{thin:l}:{})}function kerchief(a2,pts,x,y){let l=layer();poly(l,pts,"#3d6fe0"),l.forEach(
(v,i)=>{v&&(i%68-x+60)%4===1&&(Math.floor(i/68)-y+60)%4===1&&(l[i]="#fffaf0")}),stamp(a2,l)}function coin(a2,x,y,f){let l=layer();circ(l,x,y,2.4,"#fbbf24"),stamp(a2,l),put(a2,x,y,"\
#fff3c4"),f%48<5&&put(a2,x-1,y-1,"#ffffff")}function headband(a2,x,y,b,knot,f){let t=layer(),w=Math.round(1.4*wave(f,2));line(t,x+knot[0],y+knot[1],x+knot[0]+6,y+knot[1]-2+w,"#c22a\
40",2),line(t,x+knot[0],y+knot[1],x+knot[0]+6,y+knot[1]+3+w,"#c22a40",2),stamp(a2,t,{thin:t});let l=layer();line(l,x+b[0],y+b[1],x+b[2],y+b[3],"#e8374a",3),stamp(a2,l,{thin:l})}function feelers(a2,two,f){
let w=Math.round(wave(f,2));for(let[x0,y0,x1,y1]of two){let l=layer();line(l,x0,y0,x1+w,y1,"#4a4266",1),stamp(a2,l,{shade:!1});let b=layer();circ(b,x1+w,y1,2,"#ffd166"),stamp(a2,b)}}
let SUITS={spider:{fill:(x,y)=>WEB(x,y),mask:!0,eye:"mask"},ninja:{fill:(x,y)=>y>44?"#453f72":"#625b98",mask:!0,hat:"band",face:(a2,h,x,y,w)=>{for(let j=-4;j<=3;j++)for(let i=-Math.
ceil(w);i<=w;i++)(i/w)**2+(j/4.6)**2<=1&&get(h,Math.round(x+i),Math.round(y+j))&&get(h,Math.round(x+i)+Math.sign(i),Math.round(y+j))&&put(a2,x+i,y+j,GREEN)}},bee:{fill:(x,y)=>y>44||
x>35&&Math.floor((x-36)/4)%2===0?"#4a4266":"#ffc94d",hat:"feelers",back:(a2,x,y,f,front2)=>{let u=f%4<2?1:0;for(let[i,j]of front2?[[-13,-1],[13,-1]]:[[6,-7],[1,-8]]){let l=layer();
ell(l,x+i,y+j-u,front2?6:3.6,front2?4:6.4,"#d8efff"),stamp(a2,l)}}}},SPIDER=new Set(["hero","egg-spider","egg-spin","egg-land"]),OWN_SUIT=new Set([...SPIDER,"egg-wire"]),look=e2=>SUIT?.
eye&&["open","half","wide","angry"].includes(e2)?SUIT.eye:e2,hushed=m=>!!SUIT?.mask&&!["open","yawn","blep","grit"].includes(m);function putHat(a2,hat,x,y,sway,f,top,press){x=Math.
round(x),y=Math.round(y);let up=Math.max(0,Math.min(22,Math.floor(44-y))),l=layer();hat(l,x,y+up,sway,f);let t=l.findIndex(Boolean);if(t<0)return;t=Math.floor(t/68)-up;let base=Math.
round(y-5),low=Math.max(0,top,press?Math.round(t+(base-2-t)*press):0);for(let r2=low;r2<52;r2++){let from=r2>=base||t>=low?r2:Math.round(t+(r2-low)*(base-t)/Math.max(1,base-low));if(from+
up<52)for(let i=0;i<68;i++){let c=get(l,i,from+up);c&&put(a2,i,r2,c)}}}let moved=(pts,x,y)=>pts.map(([i,j])=>[x+i,y+j]);function knit(a2,dome,b,pom,x,y,w){let l=layer();poly(l,moved(
dome,x,y),1),l.forEach((v,i)=>{v&&(l[i]=Math.floor((Math.floor(i/68)-Math.round(y)+60)/2)%2?"#4f8df5":"#ffd166")}),stamp(a2,l);let p=layer();circ(p,x+pom[0]+w*.4,y+pom[1],2,"#fffaf\
0"),stamp(a2,p);let r2=layer();line(r2,x+b[0],y+b[1],x+b[2],y+b[3],"#fffaf0",3),stamp(a2,r2,{thin:r2})}function cone(a2,pts,tip,x,y,w){let l=layer();poly(l,moved(pts,x,y),1),l.forEach(
(v,i)=>{v&&(l[i]=Math.floor((i%68-Math.round(x)+Math.floor(i/68)-Math.round(y)+90)/3)%3?"#a78bfa":"#ffd166")}),stamp(a2,l);let p=layer();circ(p,x+tip[0]+w*.4,y+tip[1],1.6,"#ff6b9d"),
stamp(a2,p)}function brimmed(a2,x,y,top,b,c,band){let l=layer();poly(l,moved(top,x,y),c),stamp(a2,l);for(let j=0;j<52;j++)for(let i=0;i<68;i++)if(get(l,i,j)){let at2=y+b[1]+(b[3]-b[1])*
(i-x-b[0])/(b[2]-b[0])-j;at2>=2&&at2<4.5&&put(a2,i,j,band)}let r2=layer();line(r2,x+b[0],y+b[1],x+b[2],y+b[3],c,2),stamp(a2,r2,{thin:r2})}function crown(a2,pts,tips,gem,x,y){let l=layer();
poly(l,moved(pts,x,y),"#fbbf24"),stamp(a2,l);for(let[i,j]of tips){let t=layer();rect(t,Math.round(x+i),Math.round(y+j),2,2,"#fff3c4"),stamp(a2,t,{shade:!1})}rect(a2,Math.round(x+gem[0]),
Math.round(y+gem[1])-1,2,2,"#e8374a")}function propeller(a2,x,y,r2,peak,tilt,f){let l=layer();poly(l,moved([[-r2,-7],[-r2+1,-11],[-3,-14],[3,-14],[r2-1,-11],[r2,-7+tilt/2]],x,y),1),
l.forEach((v,i)=>{if(v){let q=(i%68-x+r2)/(2*r2);l[i]=q<.33?"#ff6b6b":q<.67?"#ffd166":"#4f8df5"}}),stamp(a2,l);let p=layer();peak?line(p,x-r2-5,y-6,x-r2+5,y-7,"#34a0f0",2):line(p,x-
r2-1,y-7,x+r2,y-7,"#34a0f0",2),stamp(a2,p,{thin:p});let m=layer(),n=[6,4,1,4][Math.floor((f||0)/3)%4];rect(m,Math.round(x),Math.round(y-17),1,3,"#cfc8ff"),rect(m,Math.round(x-n),Math.
round(y-18),2*n+1,1,"#ff6b9d"),stamp(a2,m,{shade:!1})}let FOLLOW=new Set("idle-calm idle-sway idle-front look walk sneak carry hold peek hang hang-walk hang-tap hang-front hang-wav\
e hang-gum hang-dangle hang-stretch wait-sign wait-wave wait-hop hello gum done-card done-cheer long-music stuck-shrug fish-huff drag-paddle float jump tap-hearts tap-nuzzle tickle\
-giggle snowman munch cap-off".split(" ")),GLANCE=new Set("work-laptop work-pencil search-glass search-book build-blocks build-hammer long-coffee fishing art tidy-sweep hang-read t\
hink-colours".split(" ")),DITHER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],CLOSED=new Set(["shut","sleep","happy","cross"]);function blend(q,p,k,up){let e2=k*k*(3-2*k),was=q.fill,will=p.
fill||SKIN,hang=!!(p.hang||up),out={...p},fill=(x,y)=>mix(was(x,y),will(x,y),e2),tuck={lx:0,ly:0,eye:"shut",mouth:"dot",low:5,hy:8,uncurl:0},rolled=n=>({...tuck,ball:n,hang:p.hang,
air:!0,dy:p.dy,fill}),turned=!!q.hang!==hang||!!q.onBack!=!!p.onBack,off=q.hang&&!hang?-20:!q.hang&&hang&&!up?20:0;if(turned&&!up&&!p.turn){let own=n=>({...q,hang2:q.hang,air:q.air||
q.hang,cap:p.cap,helmet:void 0,phones:void 0,glasses:void 0,paw:void 0,pawL:void 0,pawR:void 0,tailTo:void 0,walk:void 0,eye:n>.3?"shut":q.eye,roll:Math.min(.95,n),rollTo:p.ball||0,
fill}),round=(n,dy)=>({...tuck,ball:n,air:!0,dy,fill});return p.ball!==void 0?k<.55?own(k/.55):round(p.ball,(p.dy||0)+off*(1-ramp(k,.55,1))):q.ball!==void 0?k<.4?round(q.ball+Math.
floor(k*10),(q.dy||0)-off*ramp(k,0,.4)):{...out,fill,eye:k<.7?"shut":p.eye,roll:.95*(1-ramp(k,.4,1)),rollTo:0}:k<.5?{...own(k*2),dy:(q.dy||0)-(q.hang?-1:1)*Math.abs(off)/2*ramp(k,.3,
.5)}:{...out,fill,eye:k<.75?"shut":p.eye,dy:(p.dy||0)+off/2*(1-ramp(k,.5,.7)),roll:.95*(1-ramp(k,.5,1)),rollTo:0}}if(p.ball!==void 0)return q.ball!==void 0||k>.5||q.hang!==hang?{...out,
fill}:blend({...q,fill:was},{...tuck,front:q.front,hy:q.front?4:8,hang:p.hang,air:!0,fill:will,roll:.9,rollTo:p.ball},k*2,up);if(q.hang!==hang&&k<.5)return rolled(Math.floor(k*8));
if((q.ball!==void 0||q.hang!==hang)&&(q={...tuck,front:p.front,hy:p.front?4:8,low:p.front?0:5,roll:.9,rollTo:q.ball||0,...q.ball!==void 0&&q.hang===hang&&{dy:q.dy,dx:q.dx}}),!!q.front!=
!!p.front){let n=p.front?k:1-k,now2=k<.5?q:p,v={lx:0,ly:0,mouth:"flat",eye:"half",hang:p.hang,air:p.air||q.air,low:now2.front?0:now2.low,dy:(q.dy||0)+((p.dy||0)-(q.dy||0))*e2,dx:(q.
dx||0)+((p.dx||0)-(q.dx||0))*e2,cap:p.cap,helmet:p.helmet,notail:p.notail&&n>.6,fill};return n>.62?{...v,front:!0,eye:k>.8?p.eye:"half",hx:Math.round((n-1)*6),hy:(now2.front&&now2.
hy||0)*(n-.62)/.38}:{...v,turn:n<.2?0:(n-.2)/.42,hy:(now2.front?0:now2.hy||0)*(1-n)}}for(let f of["hx","hy","dx","dy","ty","low","bob","fat","br","curl","uncurl","lx","ly","swish",
"fade","tap"])if(q[f]||p[f]){let v=(q[f]||0)+((p[f]||0)-(q[f]||0))*e2;out[f]=/^(low|curl|uncurl|lx|ly|fade|swish)$/.test(f)?v:Math.round(v)}if(!p.front&&q.paw&&!p.paw&&k<.7)out.paw=
lerp3(q.paw,REST,k/.7);else if(p.paw){let o=q.paw||REST;out.paw=p.paw.map((v,i)=>o[i]+(v-o[i])*e2)}for(let f of["armL","armR"])(q[f]!==void 0||p[f]!==void 0)&&(out[f]=(q[f]||0)+((p[f]||
0)-(q[f]||0))*e2);if(p.front)for(let[f,s]of[["pawL",-1],["pawR",1]])(q[f]||p[f])&&(out[f]=lerp3(q[f]||raised(s,q[s<0?"armL":"armR"]||0),p[f]||raised(s,p[s<0?"armL":"armR"]||0),e2));
if(q.eye!==p.eye){let shut=CLOSED.has(q.eye)||CLOSED.has(p.eye);out.eye=k<.3?q.eye:k>.7?p.eye:shut?CLOSED.has(p.eye)?k<.5?"half":"shut":k<.5?"shut":"half":k<.5?q.eye:p.eye}return(q.
roll||p.roll)&&(out.roll=(q.roll||0)+((p.roll||0)-(q.roll||0))*(p.roll?k:Math.min(1,k*1.6)),out.rollTo=p.roll?p.rollTo:q.rollTo),k<.5&&(out.mouth=q.mouth,out.tail=q.tail,p.walk===void 0&&
(out.walk=q.walk)),{...out,fill}}function draw(id,frame2,o={}){let own=GREEN,was=UP,back=BACK,suit=SUIT;SUIT=o.suit&&!o.tint&&!SPIDER.has(id)&&SUITS[o.suit]||null,SUIT?.hat&&!o.hat&&
(o={...o,hat:SUIT.hat}),UP=!!o.up,BACK=!!o.flip,o.tint&&(GREEN=o.tint);try{return paintRollo(id,frame2,o)}finally{SUIT=suit,GREEN=own,UP=was,BACK=back}}let poseOf=(a2,f)=>{let p=a2.
pose(f);return p.arm!==void 0&&!p.front&&(p.paw=[22-3*p.arm,Math.min(43,42-5*p.arm)]),p};function paintRollo(id,frame2,o){if(A[id].flip){let u=draw(A[id].flip,frame2,{...o,shadow:!1,
up:!0}),z=layer();z.P=u.P,z.src={...u.src,id};for(let y=3;y<52;y++)for(let x=0;x<68;x++)z[y*68+x]=u[(54-y)*68+x];return z}let f=(Math.floor(frame2)%48+48)%48,a2=A[id],d=layer(),rest=o.
from&&o.mix<1?o.mix:1,body=layer(),t=o.t??1,blinking=f===30||f===31||f===36,P={lx:0,ly:0,mouth:"smile"};for(let[k,v]of Object.entries(poseOf(a2,f)))v!==void 0&&(P[k]=v);if(P.ball===
void 0&&!P.fade){let near=[-2,-1,1].map(i=>a2.once||f+i>=0&&f+i<48?poseOf(a2,Math.max(0,Math.min(47,f+i))):poseOf(a2,(f+i+48)%48)).filter(q=>q.ball===void 0&&!q.front==!P.front);for(let k of[
"hx","hy","low","ty","fat","curl","uncurl"])if(P[k]||near.some(q=>q[k])){let v=near.reduce((n,q)=>n+(q[k]||0),P[k]||0)/(near.length+1);P[k]=/^(low|curl|uncurl)$/.test(k)?v:Math.round(
v)}if(!a2.stash&&[P,...near].some(q=>q.paw)&&[P,...near].some(q=>!q.paw)){let all=[P,...near].map(q=>q.paw||REST);P.paw=[0,1].map(j=>all.reduce((n,q)=>n+q[j],0)/all.length)}let m=near.
filter(q=>q.fill).length+(P.fill?1:0),one3=P.fill||near.find(q=>q.fill)?.fill;m&&m<=near.length&&(P.fill=(x,y)=>mix(SKIN(x,y),one3(x,y),m/(near.length+1)))}if(P.ball===void 0&&!a2.
stash)for(let s of[1,-1])for(let n=1;n<4&&!P.roll;n++){let g=a2.once?f+s*n:(f+s*n+48)%48,q=g>=0&&g<48&&a2.pose(g);q&&q.ball!==void 0&&(P.roll=1-n/4,P.rollTo=q.ball)}o.cap&&P.ball===
void 0&&(P.cap=!0),SUIT&&!OWN_SUIT.has(id)&&(P.fill=void 0),P.eye??=blinking?"shut":"open",P.br??=P.walk===void 0&&!P.air&&!P.low&&wave(f,2)>0?1:0,o.lx!==void 0&&(P.track||FOLLOW.has(
id)||GLANCE.has(id)&&f>30&&f<46)&&(P.lx=o.lx,P.ly=o.ly,P.track!==2&&(P.l2=void 0)),P.fade&&a2.pop&&(P.fade=ease2(ramp(t,.35,1)),t<.35&&f<24&&(P.eye="wide")),(P.hang||o.up)&&(P.hang2=
!0,P.dy=o.up?0:P.dy,P.swing=2.2*Math.sin(TAU*f/48));let parts=a2.parts||(a2.prop?[a2.prop]:[]),wears=!!(P.cap&&!o.cap||P.helmet||P.phones||P.glasses||P.xmas),going=t<1&&a2.stash&&a2.
stash!=="melt",plan=going?planOf(a2):null,seg=(k,i=0)=>{if(!plan)return 1;let n=0;for(let[q,j,len]of plan){if(q===k&&j===i)return Math.max(0,Math.min(1,(t*plan.total-n)/len));n+=len}
return a2.live&&k==="part"?0:1},wt=wears&&going?seg("wear"):1,pt=i=>seg("part",i),moving=going&&!a2.live?parts.findIndex((_,i)=>pt(i)>0&&pt(i)<1):-1;P.worn=wt>=.8;let opt={...o,open:seg(
"setup")},paintParts=()=>parts.map(p=>{let l=layer();return a2.live&&going||p(l,f,P,opt),l}),slides=[],drawn=going?paintParts():null;if(P.hold&&P.front&&(P.pawL=[23,P.hold+3+Math.round(
P.dy||0)],P.pawR=[37,P.hold+3+Math.round(P.dy||0)],P.late=!0),going){let box=l=>{let x0=68,x1=0,y0=52,y1=0;return l.forEach((c,i)=>{if(c){let x=i%68,y=Math.floor(i/68);x0=Math.min(
x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)}}),{x0,x1,y0,y1,none:x1<x0}},last=parts.length-1,work=P.front?P.pawR:P.paw,held=i=>i===last&&work&&!a2.loose,grip2=i=>a2.
grip?.[i]?a2.grip[i](f):held(i)?work:(b=>[b.x1-3,Math.max(35,Math.min(43,(b.y0+b.y1)/2))])(box(drawn[i])),paw;if(P.back=!1,a2.stash==="back"){let p=pt(0),e2=ease2(ramp(p,.3,1)),b=-20*
(1-e2);P.tailTo=[Math.max(52,60+b),36+5*(1-ramp(e2,.3,1)),ease2(ramp(p,0,.3)),"case"],P.walk=void 0,P.bob=0,P.lx=1.5,P.ly=1,slides[0]={dx:b,dy:0,tail:!0,none:p<.3}}else if(a2.live)
P.paw=void 0;else{let home=P.front?restF(1):REST;if(moving>=0){let p=pt(moving),k=ramp(p,0,.3),e2=ease2(ramp(p,.3,1)),b=box(drawn[moving]),g=grip2(moving),from=moving?grip2(moving-
1):home;if(b.none)paw=home;else if(P.front){let mid=(b.x0+b.x1)/2,via=mid>22&&mid<42,o0=a2.hide||[32-mid,38-(b.y0+b.y1)/2],o1=[51-mid,1],off=via?e2<.5?lerp3(o0,o1,e2*2):lerp3(o1,[0,
0],e2*2-1):lerp3(o0,[0,0],e2);P.back=p<.3||(via?e2<.5:e2<.75),P.late=!P.back&&via&&e2<.62,P.under=via&&e2>=.62,paw=p<.3?lerp3(from,[36,40],ease2(k)):via?[Math.max(b.x0+off[0]-1,Math.
min(b.x1+off[0]-2,40)),g[1]+off[1]+2*(1-e2)]:[g[0]+off[0],40+(g[1]-40)*e2],slides[moving]={dx:off[0],dy:off[1],under:via?e2<.5:!0,front:!0,none:p<.3},P.lx=p<.3?1.4:.8,P.ly=.8,P.pawL=
void 0}else{let o0=[Math.max(0,Math.min(43-g[0],28-b.x0)),Math.max(-5,Math.min(10,39-g[1]))],off=[o0[0]*(1-e2),o0[1]*(1-e2)-2*arc(e2)];paw=p<.3?lerp3(from,[g[0]+o0[0],g[1]+o0[1]],ease2(
k)):[g[0]+off[0],g[1]+off[1]],slides[moving]={dx:off[0],dy:off[1],under:!0,edge:27+12*ramp(e2,.75,1),none:p<.3},P.hx=(P.hx||0)+Math.round(arc(ramp(p,0,.7))),P.lx=p<.5?1.5:-1,P.ly=.8}}else if(parts.
length&&pt(last)>=1){let u=seg("setup"),v=seg("settle"),g=a2.setupPaw&&u<1?a2.setupPaw(u):a2.setupPaw?a2.setupPaw(1):grip2(last);paw=u<1?u<.15?lerp3(grip2(last),g,u/.15):g:lerp3(g,
work||home,ease2(v)),P.hold&&(P.pawL=lerp3(restF(-1),P.pawL,ease2(v)),paw=work),P.lx=-1,P.ly=1,P.front&&(P.lx=.4)}P.front?(P.pawR=paw,moving<0&&!P.hold&&!paw&&(P.pawR=void 0),(seg(
"settle")===0||moving>=0)&&(P.pawL=void 0)):P.paw=paw}wt<1&&(P.lx=.6,P.ly=-1.4,P.paw=void 0),P.low?P.eye="half":(P.eye="open",P.mouth="flat"),a2.away&&(P.paw=a2.away(f,t))}rest<1&&
(P=blend(o.from,P,rest,o.up)),P.turn>.7&&(P.front=!0,P.turn=void 0),o.turn&&!P.front&&P.ball===void 0&&(P=o.turn>.7?{...P,front:!0,hy:0,hx:0,low:0,arm:void 0}:{...P,turn:o.turn}),t<
1&&inOf(a2)+outOf(a2)&&P.fill&&rest>=1&&(P.fill=tinge(P.fill,ease2(t)));let kept=P.fill||SUIT?.fill||(c=>()=>c)(GREEN),grip,shift,G=P.phones?[2,-10]:P.glasses?[8,-3]:P.helmet?[3,-12]:
[8,-13];if(wt<1&&P.ball===void 0&&!P.front){let hx2=26+(P.hx||0),hy2=31+(P.hy||0)+(P.br||0)-(P.low?P.low*.6:0),g=[hx2+G[0],hy2+G[1]],q=[[40,40],[42,12],g],u=ease2(ramp(wt,.22,.8)),
v=1-u;grip=[0,1].map(j=>v*v*q[0][j]+2*v*u*q[1][j]+u*u*q[2][j]),shift=[grip[0]-g[0],grip[1]-g[1]],P.tailTo=[grip[0],grip[1],ease2(wt<.5?ramp(wt,0,.2):1-ramp(wt,.82,1))]}P.hang=P.hang2,
P.ball!==void 0?(ballOf(body,P.ball,P.fill||SKIN),P.head=[36,30]):((P.front?front:side)(body,P,f,o),P.roll&&curlUp(body,P.roll,P.rollTo||0,P.fill||SKIN,P.onBack?-1:1)),a2.raw&&body.
fill(null);let[hx,hy]=P.head,wear=layer();if(P.helmet){let g=layer();ell(g,hx+3,hy-5,8.4,7,GOLD),g.forEach((v,i)=>{Math.floor(i/68)>hy-5&&(g[i]=null)}),stamp(wear,g);let r2=layer();
rect(r2,Math.round(hx-7),Math.round(hy-6),20,2,"#ffe39a"),stamp(wear,r2,{shade:!1}),rect(wear,Math.round(hx+2),Math.round(hy-12),2,6,"#fff3cf")}if(P.phones){let open=1-ease2(ramp(wt,
.55,.85)),nx=hx+8.5-1.5*open,w=2.6+4.6*open,mid=nx-w,g=layer(),top=hy-9.5;for(let i=0;i<=60;i++){let q=Math.PI*i/60,x=mid+Math.cos(q)*w;if(open<.15&&i>38)break;rect(g,Math.round(x),
Math.round(hy-2-Math.sin(q)*(hy-2-top)),2,2,"#ece9ff")}stamp(wear,g,{shade:!1});let cup2=(x,near)=>{let e2=layer();ell(e2,x,hy+.5,near?3.2:2.8,4,"#e8507a"),stamp(wear,e2),near&&rect(
wear,Math.round(x-.5),Math.round(hy-1),2,3,"#ffb3c8")};open>.15&&cup2(mid-w,!1),cup2(nx,!0)}if(P.cap){let g=layer();poly(g,[[hx-5,hy-5],[hx+2,hy-13],[hx+9,hy-14],[hx+17,hy-8],[hx+18,
hy-5],[hx+12,hy-8],[hx+11,hy-4]],"#6366f1"),stamp(wear,g);for(let[i,j]of[[1,-8],[6,-10],[6,-6],[11,-10]])put(wear,hx+i,hy+j,"#fff");let p=layer();ell(p,hx+18,hy-3,2,2,"#fff"),stamp(
wear,p);let r2=layer();rect(r2,Math.round(hx-7),Math.round(hy-5),19,2,"#c9cbff"),stamp(wear,r2,{shade:!1})}if(P.glasses){let l=layer();for(let i=0;i<40;i++)put(l,hx+Math.cos(TAU*i/
40)*5.2,hy-1+Math.sin(TAU*i/40)*5.2,P.shades?INK:GOLD);P.shades&&(ell(l,hx,hy-1,5,4,INK),rect(l,Math.round(hx-3),Math.round(hy-3),3,1,"#7d74c9")),line(l,hx+5,hy-2,hx+9,hy-3,P.shades?
INK:GOLD),line(l,hx-7,hy-1,hx-5,hy-1,GOLD),l.forEach((c,i)=>{c&&(wear[i]=c)})}if(P.hang=P.hang2&&!o.up,P.xmas&&hatSide(wear,hx,hy,P.br||0),!shift)wear.forEach((c,i)=>{c&&(body[i]=c)});else{
let u=ramp(wt,.22,.8),l=layer();slide(l,wear,...shift),wt>.1&&l.forEach((c,i)=>{c&&(u>.42||i<2108&&(!body[i]||i%68>39))&&(body[i]=c)})}let hat=(o.hat||P.santa)&&!a2.raw&&!P.antlers&&
!((P.helmet||P.cap||P.xmas)&&P.worn)&&(P.santa?HATS.santa:HATS[o.hat]||HATS.santa),tumbles=P.ball!==void 0||P.roll||P.flipV&&P.onBack;if(hat&&!tumbles){let bare=P.bare=body.slice();
putHat(body,hat[P.front||P.turn?"f":"s"],hx,hy-(P.front||P.turn?1:0),P.br||0,f,P.hang?Math.round(P.dy||0)+3:-Math.round(P.dy||0),P.helmet||P.cap||P.xmas?ramp(wt,.4,.8):0),P.over&&body.
forEach((c,i)=>{c!==bare[i]&&(P.over[i]=!0)})}let cx2=36;for(let y=0;y<52;y++)for(let x=0;x<68;x++){let u=x-Math.round(P.dx||0),v=y-Math.round(P.dy||0);if(P.dangle){let m=u;u=67-v,
v=m+4}P.mirror&&(u=2*cx2-u),P.flipV&&(v=(P.onBack?73:66)-v),P.hang&&(v=54-v);let c=get(body,u,v);c&&(d[y*68+x]=c)}if(hat&&tumbles){let k=P.ball!==void 0?1:P.roll||0,from=P.onBack?[
41,33]:[hx,hy],hop2=P.ball!==void 0?[0,1,2,1][(P.ball%4+4)%4]:0;putHat(d,hat.s,from[0]+(34-from[0])*k+(P.dx||0),from[1]+(33-from[1])*k-hop2+(P.dy||0)+(hat.sink||0)*k,0,f,0,0)}if(P.
head=[hx+Math.round(P.dx||0),(P.hang?54-hy:hy)+Math.round(P.dy||0)],P.fade){let B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let y=0;y<52;y++)for(let x=0;x<68;x++){let e2=P.front?
Math.min(Math.hypot(x-hx-9,y-hy+3),Math.hypot(x-hx+9,y-hy+3))<=5.2:Math.hypot(x-hx,y-hy+1)<=4.4;e2&&P.bare&&(d[y*68+x]=P.bare[y*68+x]),(e2?P.lid&&y<hy-5+P.lid*3.3:P.fade*1.7-(1-x/68)*
.7>(B[y%4*4+x%4]+.5)/16)&&(d[y*68+x]=null)}}let speck=(i,k)=>(DITHER[Math.floor(i/68)%4*4+i%4]+.5)/16<k;if(rest<.6&&o.src&&!!A[o.src.id].flip==!!o.up){let b=A[A[o.src.id].flip||o.src.
id],l=layer(),same2=o.src.item&&o.src.item===o.item&&(a2.prop||a2.parts),shut=b.pop>1||b.shut,was=shut?{...o.src,t:o.src.t*(1-rest/.6)}:o.src;!same2&&o.src.t>0&&(b.under?.(l,o.src.
f,o.from,was),b.stash!==1&&b.stash!=="back"&&(b.parts||[b.prop]).forEach(q=>q?.(l,o.src.f,o.from,was)),b.after?.(l,o.src.f,o.from,was),l.forEach((c,i)=>{c&&!d[i]&&(shut||speck(i,1-
rest/.6))&&(d[i]=c)}))}if(a2.under){let l=layer();a2.under(l,f,P,o),l.forEach((c,i)=>{c&&!d[i]&&(d[i]=c)})}(l=>{if(a2.scene){let k=t>=1?1:ramp(t,.78,1);if(k>0){let q=layer();a2.scene(
q,f,P,o),q.forEach((c,i)=>{c&&Math.abs(i%68-6.5)<=8*k&&(l[i]=c)})}}})(d);let hue=P.fill||SKIN,paintH=l=>(l.forEach((v,i)=>{v===1&&(l[i]=hue(i%68,Math.floor(i/68)))}),l),over=i=>{let x=i%
68-Math.round(P.dx||0),y=Math.floor(i/68)-Math.round(P.dy||0);return x>=0&&x<68&&y>=0&&P.over?.[y*68+x]};if(drawn??=paintParts(),drawn.forEach((l,i)=>{let v=slides[i];if(a2.stash===
"melt"&&t<1){let k=Math.round((1-t)*26);l.forEach((c,i2)=>{let y=Math.floor(i2/68)+k;c&&y<FLOOR&&(d[y*68+i2%68]=c)})}else{if(going&&a2.stash!=="back"&&pt(i)<=0)return;if(v){if(v.none)
return;let q=layer();slide(q,l,v.dx,v.dy),q.forEach((c,i2)=>{if(!c)return;let x=i2%68;(v.tail?x<48||body[i2]&&x<50:v.under&&(over(i2)||v.edge&&x>=v.edge||v.front&&x<44&&i2>=1632))||
(d[i2]=c)})}else if(a2.pop===1&&t<1){let sx=0,sy=0,n=0;l.forEach((c,i2)=>{c&&(sx+=i2%68,sy+=Math.floor(i2/68),n++)}),sx/=n,sy=sy/n+5;for(let y=0;y<52;y++)for(let x=0;x<68;x++)if(Math.
hypot(x-sx,y-sy)<t*13){let c=get(l,x,y);c&&(d[y*68+x]=c)}}else l.forEach((c,i2)=>{c&&(rest>=1||a2.stash||a2.keep||o.src?.item&&o.src.item===o.item||speck(i2,rest))&&(d[i2]=c)})}}),
P.paw&&!P.front&&!P.turn&&!P.hang&&P.ball===void 0&&(parts.length||a2.stash)){let l=armS(P,Math.max(0,SHORT-(P.low||0)*.6),Math.round(P.dx||0),Math.round(P.dy||0)),q=layer();paintArm(
l,hue),stamp(q,l),q.forEach((c,i)=>{c&&!over(i)&&(d[i]=c)})}if(P.tailTo?.[3]==="case"&&P.tailTo[2]>=1){let l=layer();rect(l,Math.round(P.tailTo[0])-1,Math.round(P.tailTo[1]),4,3,1);
let q=layer();stamp(q,paintH(l)),q.forEach((c,i)=>{c&&i%68>48&&(d[i]=c)})}if(P.front&&P.late)for(let[s,p]of[[-1,P.pawL],[1,P.pawR]])p&&armF(d,s,p,paintH);if(P.front&&!P.late&&!P.under&&
P.pawR&&parts.length){let l=layer();rect(l,Math.round(P.pawR[0]),Math.round(P.pawR[1]),4,4,1);let q=layer();stamp(q,paintH(l)),q.forEach((c,i)=>{c&&!(P.back&&over(i))&&(d[i]=c)})}if(a2.
after?.(d,f,P,o),!P.air&&!(P.fade>.5)&&o.shadow!==!1){let w=(P.front?12:18)+(P.dy||0)*.5,m=P.front||P.ball!==void 0?34:40;for(let x=Math.round(m-w);x<=m+w;x++)get(d,x,48)||put(d,x,
48,"#00000055"),Math.abs(x-m)<w-2&&!get(d,x,49)&&put(d,x,49,"#00000055")}if(P.press>.02){let q=d.slice(),sy=1-.72*P.press,sx=1+.35*P.press;d.fill(null);for(let y=0;y<52;y++)for(let x=0;x<
68;x++){if(y>=48){q[y*68+x]&&(d[y*68+x]=q[y*68+x]);continue}let c=get(q,Math.round(34+(x-34)/sx),Math.round(47-(47-y)/sy));c&&(d[y*68+x]=c)}}return d.P={...P,fill:kept,hang:!!(P.hang||
o.up),tailTo:void 0,paw:P.paw,noarm:void 0,over:void 0,late:void 0,back:void 0,under:void 0,roll:void 0,rollTo:void 0,press:void 0,bare:void 0},d.src={id,f,t,item:o.item},d}for(let[
k,from,name]of[["hang-front","idle-front","Looks at you upside down"],["hang-read","search-book","Reads upside down"],["hang-music","long-music","Headphones on the roof"],["hang-gu\
m","gum","Bubble gum, downwards"],["hang-snack","snack","Catches a fly from above"],["hang-yawn","yawn","Yawns up there"],["hang-sneeze","sneeze","Sneezes upside down"],["hang-wave",
"wait-wave","Waves from the roof"]])A[k]={...A[from],group:"roof",name,about:void 0,flip:from};let ICE=(d,f)=>{rect(d,6,48,56,1,"#bfe9ff"),rect(d,12,49,44,1,"#8fcdf0");for(let x of[
14,31,47])rect(d,x,48,4,1,"#ffffff")},ROD=(d,up,m)=>{let l=layer();line(l,21,40-up*3-m,6,25-up*8-m,"#c98a3a",1),stamp(d,l),m||line(d,6,17,6,28,"#e6e2ff")};Object.assign(A,{party:{group:"\
extra",name:"Joins the party",about:"With a party blower",stash:1,pose:f=>{let b=f%12,dy=b<7?-Math.round(4*arc(b/7)):0;return{dy,paw:[15,37+dy],eye:b>7?"wide":"happy",mouth:"dot",curl:.5*
wave(f,4),uncurl:.3*arc((b-6)/6),lx:-1,fill:tinge(bands(f*2),1)}},prop:(d,f,P)=>{let b=f%12,n=Math.round(13*arc((b-6.5)/5.5)),x=18,y=35+(P.dy||0),l=layer();if(rect(l,x-3,y-1,4,3,GOLD),
n>2)for(let i=0;i<n;i++)rect(l,x-4-i,y-1,1,3,Math.floor(i/2)%2?"#f472b6":"#a78bfa");else rect(l,x-6,y-2,3,4,"#f472b6");stamp(d,l,{shade:!1})}},slide:{group:"move",name:"Slides over\
 the ice",about:"On his belly, in winter",pose:f=>({low:5,hy:5+(f%12<6?0:1),hx:-2,eye:f%48<34?"open":"happy",lx:-1,ly:0,uncurl:.55,curl:.3*wave(f,2),paw:[13,43+(f%12<6?0:1)],mouth:"\
smile"}),under:(d,f)=>ICE(d,f),after:(d,f)=>{for(let i=0;i<3;i++){let k=(f+i*4)%12;k<8&&put(d,54+k*1.3,46-arc(k/8)*(2+i*2),"#e8f7ff")}}},slip:{group:"part",name:"Slips on the ice",
about:"And gets up again",once:1,pose:f=>f<13?{walk:f*3,dx:Math.round(2.4*Math.sin(f*1.1)),hy:f%4<2?0:1,hx:Math.round(1.5*Math.sin(f*1.1+2)),eye:"wide",mouth:"open",lx:Math.sin(f*1.1),
uncurl:.8,curl:.6*wave(f,6),blush:!1}:f<21?{ball:Math.floor((f-13)/1.5),air:!0,dy:-Math.round(10*arc((f-13)/8))}:f<34?{flipV:!0,onBack:!0,hy:9,eye:"cross",mouth:"flat",blush:!1,uncurl:.3,
paddle:f>27}:f<38?{ball:38-f,air:!0,dy:0}:{eye:f<43?"half":"open",mouth:"flat",lx:f<43?0:1,blush:!1},after:(d,f)=>{if(f>20&&f<27&&puff(d,f-20,26,42),f>22&&f<34)for(let i=0;i<3;i++){
let a2=TAU*(f/24+i/3);star(d,22+Math.cos(a2)*10,23+Math.sin(a2)*3,1,GOLD)}}},hide:{group:"part",name:"Not here",about:"Only his eyes are left",once:1,pop:21,pose:f=>({front:!0,fade:1,
track:2,lx:1.2*wave(f),ly:0,l2:[f<16?-.8:f<34?0:.8,f<24?-.8:.3],armL:0,armR:0,mouth:"dot",blush:!1})},"fish-show":{scene:pond,group:"part",name:"Shows his fish",stash:"held",pose:f=>({
lx:-1.2,ly:-1,arm:1,eye:f%48<30?"happy":"open",mouth:"smile"}),prop:(d,f)=>{ROD(d,1,0);let w=f%12<6?1:0,q=layer();ell(q,6,33,3,4.6,"#22d3ee"),poly(q,[[3+w,41],[6,36],[9+w,41]],"#22\
d3ee"),wet(d,q),put(d,6,31,INK),f%16<9&&put(d,5,42+f%16/3,"#7fdcff")}},"fish-robbed":{scene:pond,group:"part",name:"Somebody took his fish",once:1,stash:"held",pose:f=>{let m=f>20;
return{lx:f<12?-1.2:-.6,ly:f<12?-.6:0,arm:m?void 0:1,paw:m?[19,f<42?37+(f%6<3?-3:0):37]:void 0,dx:f<5?f%2?1:-1:m&&f<40&&f%4<2?1:0,eye:f<12?"wide":f<16?"shut":m?"angry":"wide",mouth:f<
12?"dot":m?"grit":"open",tap:m&&f<42&&f%6<3?3:0,blush:!1,uncurl:m?.3+.2*wave(f,6):0,fill:(x,y)=>mix(GREEN,"#ff4a3d",.85*Math.min(1,Math.max(0,((f-16)*2.4-(47-y))/14)))}},prop:(d,f)=>{
let m=f>20&&f<42&&f%6<3?3:0;ROD(d,1,m);let s=f<16?Math.round(5*Math.exp(-f/5)*Math.sin(f*1.3)):0;line(d,6,17-m,6+s,30-m,"#e6e2ff"),put(d,6+s,31-m,"#cfd3ea"),put(d,5+s,32-m,"#cfd3ea"),
put(d,4+s,31-m,"#cfd3ea")},after:(d,f,P,o)=>{(o.t??1)<1||(f>7&&f<18&&mark(d,P.head[0]+17,P.head[1]-14,"?","#ffffff"),f>22&&f%12<9&&art(d,50,18,[".#.#.","##.##",".....","##.##",".#.\
#."],{"#":"#ff4a3d"}))}},faint:{group:"part",name:"Knocked over",once:1,pose:f=>f<2?{eye:"wide",mouth:"open",dx:-2,air:!0,dy:-3}:f<13?{ball:Math.floor(f/1.6),air:!0,dy:-Math.round(
15*arc((f-1)/12))}:{flipV:!0,onBack:!0,hy:9,eye:"cross",mouth:"flat",blush:!1,uncurl:.3},after:(d,f)=>{if(f>13&&f<20&&puff(d,f-13,26,42),f>14)for(let i=0;i<3;i++){let a2=TAU*(f/24+
i/3);star(d,22+Math.cos(a2)*10,23+Math.sin(a2)*3,1,GOLD)}}},revive:{group:"part",name:"Gets up again",once:1,pose:f=>f<12?{flipV:!0,onBack:!0,hy:9,eye:"cross",mouth:"flat",blush:!1,
uncurl:.3,paddle:f>3}:f<16?{ball:16-f,air:!0,dy:0}:{eye:f<24?"cross":f<30?"half":"open",mouth:"flat",dx:f<26?f%4<2?1:-1:0,lx:f<30?0:f<38?1:-1,blush:!1},after:(d,f)=>{if(f<8)for(let i=0;i<
3;i++){let a2=TAU*(f/24+i/3);star(d,22+Math.cos(a2)*10,23+Math.sin(a2)*3,1,GOLD)}}},leap:{group:"part",name:"Jumps off",once:1,pose:f=>{let c=ease2(ramp(f,0,3));return f<5?{low:5*c,
hy:Math.round(5*c),uncurl:.5*c,lx:-1,ly:1.4}:{air:!0,paddle:f%6<3,eye:"wide",mouth:"open",lx:-1,ly:1.4,uncurl:.8,hy:-1}}},flattened:{group:"part",name:"Rolled flat",once:1,pose:f=>({
press:f<2?.5*f+.5:f<26?1:f<29?1-(f-25)*.3:f<40?.28*Math.cos((f-29)*1.2)*(1-(f-29)/11)*(Math.cos((f-29)*1.2)>0?1:0):0,eye:f<28?"cross":f<40?"wide":"half",mouth:"flat",blush:!1,uncurl:f<
28?.6:0,dy:f>28&&f<34?-Math.round(6*arc((f-28)/6)):0})},edge:{group:"part",name:"Looks over the edge",once:1,pose:f=>{let k=ease2(ramp(f,3,10))*(1-ease2(ramp(f,28,34))),c=ease2(ramp(
f,36,42));return{hx:-Math.round(3*k),hy:Math.round(6*k+3*c),low:1.5*k+3.5*c,lx:-1,ly:k>.5?2:0,eye:f>16&&f<26?"wide":"open",mouth:"flat",uncurl:.5*k+.5*c,dx:Math.round(c*2)}}},landing:{
group:"part",name:"Lands",once:1,pose:f=>{let c=f<2?1:1-ease2(ramp(f,2,9));return{low:5*c,hy:Math.round(5*c),uncurl:.5*c,eye:f<4?"shut":"open",lx:-1*ramp(f,8,14)}},after:(d,f)=>{if(f<
8)for(let s of[-1,1])for(let i=0;i<2;i++)rect(d,34+s*(15+f*1.3+i*3),46-i*(f/4),2,2,"#8f8bb8")}},hero:{group:"part",name:"Spider Rollo, ready",pose:f=>({low:4,hy:f%24<12?4:5,uncurl:.7,
curl:.15*wave(f),eye:"mask",mouth:"none",blush:!1,paw:[15,43],lx:-1,fill:WEB})}}),A["hang-dangle"]={group:"roof",name:"Dangles by his tail",pose:f=>({front:!0,hang:!0,air:!0,notail:!0,
armL:1+.3*wave(f,2),armR:1-.3*wave(f,2),dx:Math.round(2.4*wave(f)),dy:9,eye:f%48>40&&f%48<44?"shut":"open"}),under:(d,f)=>{let l=layer(),x=34+Math.round(2.4*wave(f));for(let i=0;i<=
30;i++){let t=i/30;ell(l,34+(x-34)*t*t+Math.sin(t*6.2)*1.6,7+16*t,1.5,1.5,GREEN)}ell(l,31,8,3.6,1.6,GREEN),stamp(d,l)}};let CACTUS=(d,x,y)=>{x=Math.round(x);let l=layer(),c="#c9cbd\
c";rect(l,x,y-11,3,11,c),rect(l,x-3,y-8,2,4,c),rect(l,x-3,y-5,4,2,c),rect(l,x+4,y-9,2,4,c),rect(l,x+2,y-6,4,2,c),stamp(d,l)},CACTI=(d,f)=>{let x=-8+f%24*3.3;CACTUS(d,x,48)},DIGIT=Object.
fromEntries("###|#.#|#.#|#.#|### .#.|##.|.#.|.#.|### ###|..#|###|#..|### ###|..#|###|..#|### #.#|#.#|###|..#|..# ###|#..|###|..#|### ###|#..|###|#.#|### ###|..#|..#|.#.|.#. ###|#.#\
|###|#.#|### ###|#.#|###|..#|###".split(" ").map((g,i)=>[i,g.split("|")])),VISITORS={rabbit:(d,f)=>{let l=layer(),t=f%8<4?1:0;rect(l,4,8+t,3,12,"#f3f6ff"),rect(l,11,7-t,3,13,"#f3f6\
ff"),ell(l,9,22,8,7,"#f3f6ff"),rect(l,4,27,11,12,"#f3f6ff"),stamp(d,l),rect(d,5,11+t,1,8,"#ff8fb1"),rect(d,12,10-t,1,9,"#ff8fb1");for(let x of[4,11])rect(d,x,18,4,4,"#e8374a"),rect(
d,x+1,19,2,2,INK),put(d,x+1,19,"#fff");line(d,3,16,7,18,INK),line(d,14,16,10,18,INK),rect(d,3,24,13,5,INK);for(let i=0;i<6;i++)rect(d,4+i*2,24,1,2,"#fff"),rect(d,5+i*2,27,1,2,"#fff")},
tentacle:(d,f)=>{let l=layer(),p=[];for(let i=0;i<=50;i++){let t=i/50,g=t>.6?(t-.6)*11:0,x=9+Math.sin(t*4+f*.45)*3.4*t+(t>.6?-Math.sin(g)*4:0),y=38-29*Math.min(t,.66)/.66+(t>.6?4-Math.
cos(g)*4:0);p.push([x,y]),disc(l,x,y,7.4-4.6*t)}l.forEach((v,i)=>{v&&(l[i]="#8b5cf6")}),stamp(d,l),p.forEach(([x,y],i)=>{i%6===2&&rect(d,x-2,y,2,2,"#f7c6ff")})},snake:(d,f)=>{let l=layer();
for(let y=14;y<40;y++){let x=9+Math.round(4*Math.sin((y+f*.3)*.75));rect(l,x-2,y,5,1,Math.floor((y+60)/4)%2?"#fbbf24":"#e8507a")}stamp(d,l);let h=layer();ell(h,8,11,7,5,"#7ed957"),
stamp(d,h);for(let x of[4,10])rect(d,x,8,3,3,"#fff"),put(d,x+1,9,INK);rect(d,3,13,10,1,INK),f%8<5&&(rect(d,6,14,1,4,"#ff4f6d"),put(d,5,18,"#ff4f6d"),put(d,7,18,"#ff4f6d"))}},saucer=(d,f,y)=>{
let l=layer();ell(l,34,y,25,5,"#8f8bd6"),stamp(d,l);let b=layer();ell(b,34,y+4,11,3,"#6b63c4"),stamp(d,b);for(let i=0;i<6;i++)rect(d,13+i*8,y,2,2,(i+Math.floor(f/4))%3?"#4a4080":kind(
i))},canopy=d=>{let l=layer();for(let y=0;y<11;y++)for(let x=14;x<55;x++)((x-34)/20)**2+((y-10)/10)**2<=1&&put(l,x,y,Math.floor((x-14)/8)%2?"#fff":"#e8374a");stamp(d,l)},WEB=(x,y)=>y>
36?"#3f63e8":(x+y)%6===0||(x-y+60)%6===0?"#a81c35":"#e8374a";Object.assign(A,{"egg-spider":{group:"egg",name:"Spider Rollo",about:"Swings past on his tail",pose:f=>({air:!0,dangle:!0,
paddle:!0,tailTo:[65,38,1,"rope"],lx:-1,ly:.4,fill:WEB,eye:"mask",mouth:"none",blush:!1}),prop:(d,f,P,o)=>{if(!o.plain)for(let y=0;y<4;y++)put(d,34,y,"#f3f6ff")}},"egg-spin":{group:"\
part",name:"Spider roll",pose:f=>({air:!0,ball:Math.floor(f/1.5),fill:WEB})},"hang-shiver":{group:"roof",name:"Clings on, terrified",pose:f=>({air:!0,hang:!0,dx:f%4<2?1:0,eye:"wide",
lx:-1,ly:-.6,mouth:"open",fill:()=>mix(GREEN,"#ffffff",.45)}),prop:(d,f,P)=>sweat(d,f,P.head[0]-10,P.head[1]-8)},"egg-run":{group:"part",name:"Runs for his life",pose:f=>({walk:f*1.5,
bob:f%4<2?0:1,eye:"wide",mouth:"open",lx:1,hx:-1,uncurl:.6})},"egg-worry":{group:"part",name:"Worried",pose:f=>({eye:"wide",mouth:"flat",lx:-1,dx:f%6<3?1:0,curl:.5,hy:1})},"egg-hit":{
group:"part",once:1,name:"Hit by a snowball",pose:f=>({eye:f<6?"shut":"open",mouth:f<6?"open":"flat",hx:f<3?2:0,dx:f<3?1:0,fill:(x,y)=>y<24+4*Math.sin(x)+4?"#f3f6ff":GREEN})},"egg-\
nose":{group:"part",once:1,name:"Looks at it closely",pose:f=>({hx:-Math.round(3*ramp(f,4,10)*(1-ramp(f,40,46))),hy:Math.round(3*ramp(f,4,10)*(1-ramp(f,40,46))),lx:-1.4,ly:.8,eye:f>
34?"wide":"open",mouth:"flat"})},"egg-lick":{group:"part",name:"Licks your pointer",pose:f=>({mouth:"yawn",eye:"wide",hx:-1,track:!0})},"egg-ew":{group:"part",once:1,name:"That was\
 not a fly",pose:f=>({mouth:f<26?"blep":"sad",eye:f<6?"wide":f<26?"shut":"half",dx:f>5&&f<24&&f%4<2?1:0,hy:f<26?1:0})},"egg-egg":{group:"egg",raw:1,name:"A strange egg",about:"He h\
atches it by accident",pose:()=>({air:!0}),prop:(d,f,P,o)=>{let l=layer();ell(l,34,38,7.6,9.6,"#fff6e2"),stamp(d,l);for(let[x,y,r2]of[[30,35,2],[37,40,2.4],[35,32,1.4],[30,43,1.4]])
ell(d,x,y,r2,r2,o.tone||"#22d3ee");if(o.crack)for(let[i,j]of[[27,37],[28,36],[29,37],[30,38],[31,37],[32,36],[33,37],[34,38],[35,37],[36,36],[37,37],[38,38],[39,37],[40,36],[41,37]].
slice(0,o.crack*5))put(d,i,j,INK)}},"egg-yarn":{group:"part",raw:1,name:"Runaway yarn",pose:()=>({air:!0}),prop:d=>{let l=layer();ell(l,34,26,23,23,"#e8507a"),stamp(d,l);for(let[cx2,
cy2,r2]of[[20,14,14],[20,14,18],[20,14,22],[50,40,15],[50,40,19],[46,8,12],[46,8,16],[16,44,14],[16,44,18]])for(let i=0;i<160;i++){let x=cx2+Math.cos(TAU*i/160)*r2,y=cy2+Math.sin(TAU*
i/160)*r2;Math.hypot(x-34,y-26)<21.5&&put(d,x,y,r2%4?"#ff8fb1":"#b83560")}}},"egg-snowed":{group:"egg",once:1,name:"Snowed under",about:"The little ones started it",pose:f=>({eye:f<
14?"half":f<32?"shut":"open",mouth:f<32?"flat":"smile",dx:f>15&&f<32?f%4<2?2:-2:0,curl:f>15&&f<32?.6*wave(f,8):0,fill:(x,y)=>{let k=1-ramp(f,18,30);return k>0&&y<24+15*k+2*Math.sin(
x*1.1)?"#f3f6ff":GREEN}}),after:(d,f)=>{if(f>16&&f<36)for(let i=0;i<16;i++){let k=(f-16+i*3)%14,s=i%2?1:-1;f-16>k&&rect(d,32+s*(10+k*1.6+i%5),26+i%4*3-5*arc(k/9)+k*k*.1,2,2,"#fff")}}},
"egg-fin":{group:"egg",name:"Shark?",about:"Look closer",pose:f=>({low:5,hy:9,lx:-1,walk:void 0,eye:"open"}),prop:d=>{let l=layer();poly(l,[[31,38],[35,18],[45,6],[43,18],[49,38]],
"#8d93c4"),stamp(d,l),rect(d,37,24,1,10,"#6d679c"),rect(d,40,20,1,14,"#6d679c")}},"egg-land":{group:"egg",once:1,name:"Hero landing",about:"After the swing",pose:f=>{let up=ramp(f,
14,22),y=60-ramp(f,24,42)*50;return{low:4*(1-up),hy:Math.round(4*(1-up)),uncurl:.8*(1-up),eye:f<34?"mask":f<38?"shut":"open",mouth:f<34?"none":"flat",blush:f>34,paw:f<18?[15,43]:void 0,
lx:-1,fill:(a2,b)=>b<y?WEB(a2,b):SKIN(a2,b)}},prop:(d,f)=>{if(f<10)for(let s of[-1,1])for(let i=0;i<3;i++)rect(d,32+s*(14+f*1.3+i*3),46-i*(f/5),2,2,"#8f8bb8")}},"egg-rocket":{group:"\
egg",name:"Rocket Rollo",about:"Late for something",pose:f=>({air:!0,dy:-8+(f%6<3?0:1),lx:-1.4,ly:0,eye:"wide",mouth:"open",glasses:!0}),prop:(d,f)=>{let o=f%6<3?0:1,l=layer();ell(
l,32,43+o,21,4.4,"#ece9ff"),poly(l,[[48,39+o],[57,33+o],[54,44+o]],"#e8374a"),stamp(d,l);let n=layer();ell(n,14,43+o,5,3.6,"#e8374a"),stamp(d,n);for(let x of[26,34,42])rect(d,x,42+
o,3,2,"#22d3ee");let w=f%4<2?12:8;for(let x=0;x<w;x++)for(let y=-2;y<=2;y++)Math.abs(y)<=2.4*(1-x/w)&&put(d,54+x,43+o+y,x<4?"#fff3cf":x<8?GOLD:"#ff7a3d")}},"egg-ufo":{group:"egg",name:"\
Taken for a ride",about:"They only wanted to say hello",pose:f=>({air:!0,front:!0,dy:-2+Math.round(wave(f)),notail:!0,headOnly:!0,lx:1.4*wave(f,2),ly:0,eye:"open",mouth:"dot"}),prop:(d,f)=>{
let y=40+Math.round(wave(f));saucer(d,f,y);for(let a2=0;a2<90;a2++){let g=Math.PI*(1+a2/89),x=Math.round(34+Math.cos(g)*19),v=Math.round(y-4+Math.sin(g)*30);get(d,x,v)||put(d,x,v,"\
#a9dcff")}for(let[i,j]of[[-12,-22],[-13,-21],[-14,-20],[-14,-19]])put(d,34+i,y+j,"#fff")}},"egg-saucer":{group:"part",raw:1,name:"Empty saucer",pose:()=>({air:!0,front:!0}),prop:(d,f)=>{
let y=40+Math.round(wave(f));saucer(d,f,y);for(let x of[26,42]){let l=layer();ell(l,x,25,5,6,"#b7f35a"),stamp(d,l),rect(d,x-2,24,4,3,INK),put(d,x-2,24,"#fff"),line(d,x,18,x+(x<34?-1:
1),14,"#7fb83a"),rect(d,x-1+(x<34?-1:1),13,2,2,"#b7f35a");let b=layer();ell(b,x,34,4,4,"#b7f35a"),stamp(d,b)}saucer(d,f,y);for(let a2=0;a2<90;a2++){let g=Math.PI*(1+a2/89),x=Math.round(
34+Math.cos(g)*19),v=Math.round(y-4+Math.sin(g)*30);get(d,x,v)||put(d,x,v,"#a9dcff")}for(let[i,j]of[[-12,-22],[-13,-21],[-14,-20],[-14,-19]])put(d,34+i,y+j,"#fff")}},"egg-chute":{group:"\
egg",name:"Back by parachute",about:"After the rocket",pose:f=>({air:!0,paddle:f%24<12,lx:-1,ly:1.2,eye:"wide",glasses:!0,bob:0}),under:d=>{for(let x of[18,28,40,50])line(d,x,9,36,
27,"#cfd3ea")},prop:d=>canopy(d)},"egg-canopy":{group:"part",raw:1,name:"Parachute",pose:()=>({air:!0}),prop:d=>canopy(d)},"egg-sleigh":{group:"egg",name:"Rollo Claus",about:"Only \
with the Santa hat on",pose:f=>({air:!0,santa:!0,dy:-7+Math.round(wave(f)),lx:-1.2,ly:0}),prop:(d,f)=>{let y=Math.round(wave(f)),g=layer();ell(g,49,33+y,7,6.5,"#8a5a3a"),stamp(d,g),
rect(d,47,26+y,5,2,GOLD);let l=layer();poly(l,[[14,34+y],[20,38+y],[54,38+y],[59,31+y],[57,45+y],[20,45+y],[14,40+y]],"#e8374a"),stamp(d,l),rect(d,20,39+y,35,1,GOLD);let k=layer();
line(k,13,49+y,57,49+y,GOLD),line(k,13,49+y,10,45+y,GOLD);for(let x of[24,50])line(k,x,46+y,x,48+y,GOLD);k.forEach((c,i)=>{c&&(d[i]=c)})}},"egg-firefly":{group:"egg",once:1,name:"E\
ats a firefly",about:"It was not a fly",pose:f=>({lx:f<14?-1.4:f<20?-.4:f<40?.2*(f%4-2):0,ly:f<10?-.6:f<20?0:1,eye:f<14?"open":f<19?"happy":f<40?"wide":"half",mouth:f>5&&f<13||f>26&&
f<30?"open":f>18&&f<40?"dot":"flat",bob:f===27||f===28?-1:0,fill:(x,y)=>{let on=f<14||f>44?0:(.45+.55*Math.abs(wave(f,3)))*Math.min(1,(45-f)/4),k=Math.max(0,1-Math.hypot(x-37,y-38)/
19)*on;return mix(GREEN,"#fff27a",Math.round(k*6)/6)}}),prop:(d,f,P)=>{let m=[P.head[0]-7,P.head[1]+4],p=n=>{let t=Math.min(n,9)/9;return[-3+12*t,12+9*t+3*Math.sin(t*9)]},bug=(x,y)=>{
for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)Math.hypot(i,j)<4&&(i+j)%2===0&&!get(d,x+i,y+j)&&put(d,x+i,y+j,"#b9a93c");rect(d,x-1,y-1,3,3,"#fff27a"),put(d,x,y,"#fff")},hit=p(9),k=f<
7?0:f<10?(f-6)/3:Math.max(0,1-(f-9)/3),e2=[m[0]+(hit[0]-m[0])*k,m[1]+(hit[1]-m[1])*k].map(Math.round);if(k>0&&line(d,m[0],m[1],e2[0],e2[1],"#ff6b8f",1),f<10?bug(...p(f).map(Math.round)):
k>0&&bug(...e2),f>26&&f<40)for(let i of[0,1,2]){let n=f-27-i*2;n>=0&&n<9&&(put(d,m[0]-3-n,m[1]-n*.6-i,"#fff27a"),n<4&&put(d,m[0]-2-n,m[1]-n*.6-i,"#fff"))}}},"egg-rein":{group:"part",
name:"Reindeer for a night",pose:f=>({air:!0,walk:f*1.5,dy:-Math.round(1.5*Math.abs(wave(f,3))),antlers:!0,lx:-1.2}),prop:(d,f,P,o)=>{let[x,y]=P.head;for(let[i,j]of[[3,-10],[3,-11],
[2,-12],[1,-13],[3,-13],[4,-14],[9,-10],[10,-11],[11,-12],[12,-13],[10,-13],[10,-14]])rect(d,x+i,y+j,2,2,"#b98046");o.nose&&rect(d,x-10,y,3,3,"#ff3b4e");let l=layer();rect(l,33,34,
3,9,"#e8374a"),stamp(d,l,{shade:!1})}},"egg-bubble":{group:"egg",name:"In a soap bubble",about:"Up to the roof, then pop",pose:f=>({air:!0,paddle:f%24<12,eye:"wide",mouth:"open",lx:0,
ly:-1,hy:-1,dy:-3,dx:-3,curl:.5}),prop:(d,f)=>{let s=.5*wave(f,2);for(let a2=0;a2<200;a2++){let g=TAU*a2/200,x=35+Math.cos(g)*(26+s),y=26+Math.sin(g)*(24-s);put(d,x,y,g>3.4&&g<4.6?
"#ffffff":a2%40<14?"#f7a8d8":a2%40<28?"#8fe3ff":"#c4b5fd")}rect(d,18,12,2,4,"#fff"),rect(d,20,9,3,2,"#fff"),rect(d,52,38,2,2,"#dff6ff")}},"egg-ghost":{group:"egg",raw:1,name:"A ver\
y small ghost",about:"Boo",pose:()=>({air:!0}),prop:(d,f)=>{let y=Math.round(1.5*wave(f,2)),l=layer();ell(l,34,26+y,13,12,"#f3f6ff"),rect(l,21,26+y,27,15,"#f3f6ff");for(let x=21;x<
48;x++){let h=Math.round(1.5+1.5*Math.sin((x+f)*.9));rect(l,x,41+y,1,h,"#f3f6ff")}stamp(d,l);for(let x of[27,37])rect(d,x,24+y,4,5,INK),rect(d,x,24+y,2,2,"#22d3ee");rect(d,32,32+y,
4,3,INK)}},"egg-magic":{group:"egg",stash:1,name:"Out of the hat",about:"He does not know how either",pose:f=>({lx:-1,ly:f<24?.6:1,hx:3,eye:f>38?"happy":"open",paw:WAND(f),mouth:"f\
lat"}),parts:[HATBOX,WANDP]},"egg-hat":{group:"egg",stash:1,name:"That was not a rabbit",about:"Something else lives in the hat",pose:f=>{let s=f>=20&&f<44,k=ease2(ramp(f,19,22))*(1-
ease2(ramp(f,41,47)));return{lx:-1,ly:f<20?.6:-.4,hx:3,dx:Math.round(3*k)+(s&&f>27&&f<38&&f%4<2?1:0),dy:-Math.round(9*arc(ramp(f,19,27))),eye:s?"wide":"open",mouth:s?"open":"flat",
uncurl:.3*k,blush:!1,paw:f<20?WAND(f):[16,26],fill:()=>mix(GREEN,"#ffffff",.5*k)}},parts:[(d,f,P,o)=>{let k=f<19?0:(f<23?1.12*ease2(ramp(f,19,22)):1+.1*Math.cos((f-23)*1.3)*(1-ramp(
f,23,32)))*(1-ease2(ramp(f,41,46))),sh=f>10&&f<20?f%4<2?1:-1:0;if(k>.02){let l=layer(),l2=layer(),y0=Math.round(26*(1-k));(VISITORS[o.who]||VISITORS.rabbit)(l,f),l.forEach((c,n)=>{
let y=Math.floor(n/68)+y0;c&&y<37&&y>=0&&(d[y*68+n%68]=c)})}if(HATBOX(d,f,P,o,sh),k>.02&&rect(d,4,36,11,1,"#4a4386"),f>19&&f<27)for(let i=0;i<10;i++){let n=f-19,g=-Math.PI*(i+.5)/10;
put(d,9+Math.cos(g)*n*2.4,32+Math.sin(g)*n*3+n*n*.2,kind(i))}},(d,f,P)=>{let q=f<20?f:0,l=layer(),[x,y]=f<20?WAND(f):[16+(P.dx||0),26+(P.dy||0)];line(l,x+2,y+1,x-5+(f>=20?6:0),y-6-
(f>=20?2:0),INK,2),stamp(d,l,{shade:!1}),rect(d,x-6+(f>=20?6:0),y-7-(f>=20?2:0),2,2,"#fff")}],after:(d,f,P)=>{f>20&&f<36&&mark(d,P.head[0]+14,6,"!")}},"egg-dodge":{group:"egg",once:1,
stash:1,live:1,name:"Takes his time",about:"Very slow, very cool",pose:f=>{let a2=arc(ramp(f,5,19)),j=arc(ramp(f,19,33));return{glasses:!0,shades:!0,lx:-1,eye:"open",mouth:f>40&&f<
45?"dot":f>34&&f<40?"open":"flat",blush:!1,low:5.4*Math.min(1,a2*1.5),hy:Math.round(10*Math.min(1,a2*1.5)),dy:-Math.round(17*j),paddle:j>.2,uncurl:.8*Math.max(a2,j),curl:.2*wave(f)}},
under:(d,f,P,o)=>{let k=Math.min(1,f/5,(47-f)/5)*((o.t??1)<1?0:1);if(k>0)for(let c=0;c<9;c++){let x=1+c*8,h=(f*(1+c%3*.35)+c*17)%60;for(let i=0;i<6;i++){let y=Math.round(h-i*5);y>0&&
y<45&&hash(c,i)<k+.1&&art(d,x,y,[["#.#",".#.","#.#"],["##.",".#.",".##"],[".#.","###","#.."],["#..","#.#",".#."]][(c+i+Math.floor(f/6))%4],{"#":i?i<3?"#1f8f5f":"#17513f":"#a8ffd2"})}}},
after:(d,f,P,o)=>{if((o.t??1)<1)return;let shot=(a2,b,y)=>{let k=(f-a2)/(b-a2);if(k<0||k>1)return;let x=-6+78*k;for(let i=0;i<4;i++){let cx2=x-6-i*6,r2=2+i*.6;for(let g=0;g<12;g++)
g%3&&put(d,cx2+Math.cos(TAU*g/12)*r2*.5,y+Math.sin(TAU*g/12)*r2,i<2?"#e8f7ff":"#7f8fb8")}flat(d,Math.round(x-3),y-1,5,3,GOLD),put(d,x+2,y,"#fff3cf")};if(o.solo||(shot(4,20,19),shot(
18,34,44)),f>30&&f<41){let m=[P.head[0]-8,P.head[1]+4],k=f<36?ramp(f,33,35):1-ramp(f,36,39),bx=f<36?-6+2.4*(f-30):m[0]-11*k,by=m[1];k>0&&tongue(d,m[0]+1,by,11*k),f<39&&(f>34||!o.solo)&&
flat(d,Math.round(bx)-2,by-1,4,3,GOLD)}}},"egg-bullet":{group:"part",raw:1,name:"In slow motion",pose:()=>({air:!0}),prop:d=>{for(let i=0;i<5;i++)for(let g=0;g<14;g++)g%3&&put(d,28-
i*6+Math.cos(TAU*g/14)*(1+i*.3),26+Math.sin(TAU*g/14)*(2+i*.6),["#ffffff","#e8f7ff","#aebbe0","#7f8fb8","#566089"][i]);flat(d,31,25,5,3,GOLD),put(d,36,26,"#fff3cf")}},"egg-freeze":{
group:"part",name:"Does not move",pose:f=>({eye:"wide",mouth:"flat",lx:f%48<24?1:-1,ly:-1,dy:f%12<2?-2:0,hy:1,uncurl:.4,blush:!1,fill:()=>mix(GREEN,"#ffffff",.3)}),prop:(d,f,P)=>sweat(
d,f,P.head[0]-10,P.head[1]-9)},"egg-pipe":{group:"part",raw:1,name:"A pipe",pose:()=>({air:!0}),prop:d=>{let l=layer();rect(l,22,14,25,38,"#3fbf4a"),stamp(d,l),rect(d,26,15,3,37,"#\
a6f08e"),rect(d,40,15,4,37,"#2a8a3a");let c=layer();rect(c,18,6,33,9,"#3fbf4a"),stamp(d,c),rect(d,22,7,3,7,"#a6f08e"),rect(d,44,7,4,7,"#2a8a3a")}},"egg-coin":{group:"part",raw:1,name:"\
A coin",pose:()=>({air:!0}),prop:(d,f)=>{let w=[4,3,1,3][Math.floor(f/2)%4],l=layer();ell(l,34,26,w,5,GOLD),stamp(d,l),w>1&&rect(d,34,23,1,6,"#fff3cf")}},"egg-chomp":{group:"egg",raw:1,
name:"Eats all the dots",about:"Wakka wakka",pose:()=>({air:!0}),prop:(d,f)=>{let m=[.05,.45,.85,.45][Math.floor(f)%4],l=layer(),t=layer();for(let y=0;y<52;y++)for(let x=0;x<68;x++){
let u=x+.5-34,v=y+.5-30;Math.hypot(u,v)<13.2&&!(u<2&&Math.abs(Math.atan2(v,-u))<m)&&put(l,x,y,GREEN)}poly(l,[[31,18],[38,9],[42,10],[43,21]],GREEN);for(let i=0;i<=40;i++){let g=i/40*
5.4,r2=5-g*.7;disc(t,50+Math.cos(1.9-g)*r2,33+Math.sin(1.9-g)*r2,2.8)}t.forEach((v,i)=>{v&&(l[i]=GREEN)}),stamp(d,l),ell(d,33,23,3.4,3.4,PAPER),rect(d,31,22,3,3,INK),put(d,31,22,"#\
fff");for(let[x,y]of[[41,27],[38,34],[43,33]])rect(d,x,y,2,2,mix(GREEN,"#2a1f66",.26))}},"egg-spook":{group:"part",raw:1,name:"Little chaser",pose:()=>({air:!0}),prop:(d,f,P,o)=>{let l=layer(),
c=o.scared?"#4a55e8":o.tone||"#f472b6";ell(l,34,26,11,11,c),rect(l,23,26,23,13,c);for(let x=23;x<46;x++)rect(l,x,39,1,[3,3,2,0,0,2][(x+Math.floor(f/3)*3)%6],c);if(stamp(d,l),o.scared){
rect(d,29,23,3,3,"#ffe1d0"),rect(d,37,23,3,3,"#ffe1d0");for(let i=0;i<12;i++)put(d,28+i,32+Math.floor(i/2)%2,"#ffe1d0")}else for(let x of[27,37])rect(d,x,21,5,6,"#fff"),rect(d,x,23,
3,3,INK)}},"egg-runner":{group:"egg",name:"No internet",about:"He passes the time",pose:f=>{let k=f%24;return{walk:f*1.6,dy:-Math.round(15*Math.pow(arc(ramp(k,5,20)),.8)),lx:-1.4,eye:"\
open",mouth:"flat",blush:!1,fill:()=>"#c9cbdc",air:k>5&&k<20}},prop:(d,f)=>CACTI(d,f),under:(d,f,P,o)=>{for(let i=0;i<9;i++){let x=(i*8+f*3)%72-2;rect(d,x,49,4+i%3,1,"#8b86a8")}let n=String(
Math.floor((o.score||0)+f*2)).padStart(5,"0");word(d,44,62,l=>[...n].forEach((c,i)=>art(l,44+i*4,1,DIGIT[c],{"#":"#c9cbdc"})))}},"egg-over":{group:"part",once:1,name:"Game over",pose:f=>({
dx:f<5?0:3-Math.round(3*ramp(f,30,40)),eye:f<5?"wide":f<32?"cross":"half",mouth:f<32?"open":"flat",lx:-1,blush:!1,fill:(x,y)=>f>32&&x<(f-32)*5?SKIN(x,y):"#c9cbdc"}),prop:(d,f)=>{if(CACTUS(
d,Math.min(12,-6+f*4),48),f>5&&f<32)for(let i=0;i<3;i++){let g=TAU*(f/16+i/3),k=pop(f,5,32,4);star(d,27+Math.cos(g)*12*k,15+Math.sin(g)*3*k,k<.5?0:1,GOLD)}}},"egg-wire":{group:"egg",
name:"Secret agent",about:"Nobody touches the floor",pose:f=>({air:!0,paddle:f%24<6,low:0,lx:-.4,ly:1.4,eye:"open",mouth:"flat",uncurl:.5,blush:!1,fill:(x,y)=>y>36||x>35?"#4b4870":
SKIN(x,y)}),after:(d,f,P,o)=>{if(o.plain)for(let y=0;y<31;y++)put(d,39,y,"#f3f6ff");flat(d,35,31,9,3,GOLD);let m=[P.head[0]-5,P.head[1]+5];if(o.lick){let n=Math.round(o.lick);rect(
d,m[0],m[1],1,n,"#ff6b8f"),o.got&&ITEMS.cookie(d,m[0],m[1]+n+4,0),rect(d,m[0]-1,m[1]+n-1,3,3,"#ff6b8f")}else if(f%48>14&&f%48<40){let k=f%48-14;put(d,P.head[0]-9,P.head[1]-4+Math.max(
0,k-12)*1.2,"#7fdcff")}}},"egg-disco":{group:"part",raw:1,name:"Mirror ball",pose:()=>({air:!0}),prop:(d,f)=>{for(let y=0;y<16;y++)put(d,34,y,"#cfd3ea");let l=layer();ell(l,34,27,11,
11,"#aeb4d8"),stamp(d,l);for(let y=17;y<38;y+=3)for(let x=23;x<46;x+=3)Math.hypot(x+1-34,y+1-27)<10&&rect(d,x,y,2,2,(x*7+y*5+Math.floor(f/3)*3)%5===0?"#fff":(x+y+Math.floor(f/4))%4===
0?kind((x+y+f)/5):"#8d93c4")}},"egg-plane":{group:"part",raw:1,name:"Paper plane",pose:()=>({air:!0}),prop:d=>{let l=layer();poly(l,[[6,34],[60,24],[46,40]],"#fffaf0"),stamp(d,l);let b=layer();
poly(b,[[8,34],[46,40],[38,47]],"#cfd3ea"),stamp(d,b,{shade:!1}),line(d,10,34,56,26,"#b9b2e6")}},"egg-eyes":{group:"egg",raw:1,name:"Eyes in the dark",about:"Someone is watching",pose:()=>({
air:!0,front:!0}),prop:(d,f,P,o)=>{let open=f<3||f>45?0:f<5||f>43?.2:f<7||f===24||f===25||f>41?.5:1;for(let x of[27,41]){if(!open)continue;let l=layer();ell(l,x,34,5.3,5.3*open,"#f\
ff8e8"),stamp(d,l);let px=o.lx!==void 0?o.lx:1.6*wave(f),py=o.lx!==void 0?o.ly:0;rect(d,Math.round(x-1+px*1.4),Math.round(33+py),3,open<1?1:3,INK)}}}});let INTRO=14;function planOf(a2){
if(a2=a2.flip?A[a2.flip]:a2,a2.plan)return a2.plan;let p=a2.pose(20),n=a2.live?0:a2.parts?a2.parts.length:a2.prop?1:0,out=[];a2.stash!=="held"&&(p.cap||p.helmet||p.phones||p.glasses||
p.xmas)&&out.push(["wear",0,INTRO]);for(let i=0;i<n;i++)out.push(["part",i,INTRO]);return a2.setup&&out.push(["setup",0,a2.setup]),n&&(a2.loose||p.hold||!p.paw&&!p.pawR&&p.arm===void 0&&
a2.stash!=="back")&&out.push(["settle",0,5]),out.total=out.reduce((n2,q)=>n2+q[2],0)||1,a2.plan=out}let inOf=a2=>a2.stash==="held"||a2.stash==="melt"?0:a2.stash?planOf(a2).total:a2.
pop?a2.pop>1?a2.pop:5:0,outOf=a2=>a2.stash==="in"?0:a2.stash==="melt"?INTRO:a2.stash?planOf(a2).total:a2.pop?a2.pop>1?a2.pop:5:0,lengthOf=(id,loops=1)=>inOf(A[id])+outOf(A[id])+48*
loops,FREEZE=/^(work-|search-|build-|long-|wait-sign|done-card|play-ball|hold$|art$|fishing|sleep-cap|hang-read|hang-music)/;function at(id,n,loops=1,cut){let s=inOf(A[id]),e2=outOf(
A[id]),end=s+48*loops;return n<s?{f:0,t:n/s}:n<end?{f:(n-s)%48,t:1}:{f:cut!==void 0&&FREEZE.test(id)?cut:47,t:e2?Math.max(0,1-(n-end+1)/e2):1}}let setColour=c=>{GREEN=c},itemBox={},
drawItem=(id,f)=>{let d=layer();return ITEMS[id](d,34,34,f),d},item=(id,frame2=0)=>{if(!ITEMS[id])return null;let f=(Math.floor(frame2)%48+48)%48,b=itemBox[id]??=(()=>{let x0=68,y0=52,
x1=0,y1=0;for(let k=0;k<48;k++)drawItem(id,k).forEach((c,i)=>{if(!c)return;let x=i%68,y=(i-x)/68;x0=Math.min(x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)});return[x0,
y0,x1-x0+1,y1-y0+1]})(),d=drawItem(id,f),px=[];for(let y=0;y<b[3];y++)for(let x=0;x<b[2];x++)px.push(d[(b[1]+y)*68+b[0]+x]||null);return{w:b[2],h:b[3],px}},rollo={id:"rollo",name:"\
Rollo",W:68,H:52,feet:{x:34,y:48},facing:"left",anims:Object.fromEntries(Object.entries(A).map(([k,a2])=>[k,{name:a2.name,group:a2.group,once:!!a2.once,about:a2.about}])),draw:(id,frame2,opts={})=>{
let n=lengthOf(id),q=at(id,(Math.floor(frame2)%n+n)%n,1,opts.cut);return draw(id,q.f,{...opts,t:q.t})},total:id=>lengthOf(id),intro:id=>inOf(A[id]),outro:id=>outOf(A[id]),fps:()=>12,
states:{idle:"idle-calm",thinking:"think-slots",writing:"work-pencil",tool:"build-hammer",search:"search-glass",subagents:"wait-wave",waiting:"wait-sign",done:"done-cheer",failed:"\
stuck-dizzy",asleep:"sleep-cap",hungry:"hungry",eating:"eat",full:"full",playing:"play-ball",growing:"grow",quiet:"quiet"},items:Object.keys(ITEMS),item,setColour,little:{scale:.5,
tints:["#22d3ee","#fbbf24","#f472b6","#a78bfa","#fb7a5b"],states:{arriving:"walk",searching:"search-glass",reading:"search-book",writing:"work-pencil",coding:"work-laptop",thinking:"\
think-slots",result:"hold",done:"done-cheer",waiting:"wait-hop",failed:"stuck-dizzy",asleep:"sleep-flat"}}};(root.PIXEL_MASCOTS??={}).rollo=rollo,typeof module<"u"&&(module.exports=
rollo)})(typeof globalThis<"u"?globalThis:window);let TINTS=["#22d3ee","#fbbf24","#f472b6","#a78bfa","#fb7a5b"],rnd3=n=>Math.random()*n,FROM=Math.PI*2,smooth=t=>t*t*(3-2*t),arch=t=>4*
t*(1-t),DOWN=23,away2=async(s,show)=>{let p=s.pet,on=s.ground,x=p.x;await s.duck(),await s.wait(400),await show(on),await s.wait(400),p.gone&&(s.land(on,x),p.sink=1,await s.rise())},
loopFor=(s,id,n)=>s.play(id,{cycles:n}),littles=(s,list)=>list.map(o=>s.little(o)),SCENES={spider:s=>away2(s,async on=>{let p=s.pet,u=s.u,dir=rnd3(1)<.5?-1:1,L=Math.min(s.w*.42,330,
s.h*.6),ax=p.x-dir*40,ay=Math.max(-60,on.y-L-90*u),lx2=s.inside(ax+dir*L,60),end=[ax,ay],tip=[ax,ay];s.line("#f3f6ff",u,()=>tip?[ax,ay,...tip]:null),await s.actor("egg-spider",1900,
t=>{let a2=-1.5+2.45*(.5-.5*Math.cos(Math.PI*Math.min(1,t*1.02))),x=ax+dir*L*1.2*Math.sin(a2),y=ay+L*Math.cos(a2),q=Math.atan2(x-ax,y-ay);return tip=[x,y],end=[x+26*u*Math.sin(q),y+
26*u*Math.cos(q)],{x:end[0],y:end[1],turn:-q,flip:dir<0}}),tip=null,await s.actor("egg-spin",560,t=>({x:lerp2(end[0],lx2,t),y:lerp2(end[1],on.y-DOWN*u,t)-45*arch(t),flip:dir>0})),s.
show(),s.land(on,lx2),p.dir=dir,await s.play("egg-land")}).then(()=>s.everybody("heroes")),rocket:s=>away2(s,async on=>{let p=s.pet,u=s.u,n=0;await s.actor("egg-rocket",1700,t=>{let x2=s.
w+90-(s.w+220)*t,y=s.h*.6-s.h*.38*t*t+8*Math.sin(t*18);return t*34>n&&(n++,s.bit(x2+26*u,y+17*u,{color:n%3?"#6d679c":"#ffb14a",size:n%2?8:6,to:[[0,-14,0]],ms:900})),{x:x2,y}}),await s.
wait(600);let x=s.inside(on.x0+rnd3(on.x1-on.x0),60),fall=Math.max(300,on.y+20);s.show(x,-10),p.dir=-1,s.set("egg-chute"),await s.carry(fall/(2.6*u*12)*1e3,t=>{p.y=-10+(on.y+10)*t,
p.x=x+16*Math.sin(t*fall/60)*Math.min(1,(1-t)*6)});let cx2=p.x,cy2=p.y-DOWN*u;s.land(on,cx2),s.actor("egg-canopy",2600,t=>({x:cx2+90*t*t+10*Math.sin(t*12),y:cy2-(cy2+90)*t*t})),await s.
play("stuck-dizzy")}),ufo:async s=>{let p=s.pet,u=s.u,on=s.ground,x=p.x,y=Math.max(60,on.y-95*u),hover=t=>({x:x+4*Math.sin(t*11),y:y+4*Math.sin(t*8)});s.set("look"),await s.actor("\
egg-saucer",1300,t=>{let e2=1-(1-t)**3;return{x:lerp2(-90,x,e2),y:lerp2(40,y,e2)}});let high=on.y-y-20*u,beam=s.box(x-26*u,y+20*u,52*u,high,`clip-path:polygon(34% 0,66% 0,100% 100%\
,0 100%);background:repeating-linear-gradient(#d8ff8a66 0 ${4*u}px,#d8ff8a30 ${4*u}px ${8*u}px)`),stay=s.actor("egg-saucer",2100,hover);await s.wait(350),s.show(x,on.y),s.set("drag\
-paddle"),await s.carry(1300,t=>{p.y=lerp2(on.y,y+34*u,smooth(t))}),s.hide(),beam.away(150),await stay,await s.actor("egg-ufo",1900,t=>({x:x+(s.w-x+120)*t*t,y:y-70*t*t+5*Math.sin(t*
16)})),await s.wait(900),await s.actor("egg-ufo",1500,t=>{let e2=1-(1-t)**3;return{x:lerp2(s.w+90,x,e2),y:lerp2(30,y,e2)}}),s.show(x,y+36*u),s.actor("egg-saucer",1500,t=>({x:x-(x+120)*
t*t,y:y-60*t*t})),await s._(p.fall()),await s.play("stuck-dizzy")},little:async s=>{let{x0,x1}=s.ground,a2=x0+30,b=x1-30;s.set("idle-calm"),await s.all(TINTS.map(async(c,i)=>{await s.
wait(i*900+(i===4?1300:0));let l=s.little({look:i,x:a2});await l.rise(),i===4&&await l.play("wake-jump"),await l.walk(lerp2(a2,b,.62-i*.09)),i===1&&await l.play("look"),i===2&&await l.
jump(l.x+30,0,34),i===3&&(await l.hop(20),await l.hop(20)),await l.walk(b),await l.leave()}))},tower:async s=>{let p=s.pet,u=s.u,z=u/2;await s.walk(s.inside(p.x,110)),s.set("idle-c\
alm");let x=p.x-p.dir*6*u,crew=[];for(let i=0;i<4;i++){let l=s.little({look:i,x:s.inside(x+(i%2?90:-90))});crew.push(l),await s._(l.rise()),await s._(l.jump(x,19*u+i*20*z,46)),l.dir=
i%2?1:-1,i===1&&s.set("look"),await s.wait(120)}await s.wait(500),await s.carry(1500,t=>crew.forEach((l,i)=>{l.x=x+Math.sin(t*17)*i*4*t})),crew.forEach((l,i)=>l.jump(s.inside(x+(i%
2?1:-1)*(44+i*26)),0,18+i*10).then(()=>l.play("tickle-giggle"))),await s.play("stuck-shrug"),await s.play("tap-hearts")},ghost:async s=>{let p=s.pet,z=s.u/2,on=s.ground,k=s.side(130),
x=s.inside(p.x+k*92),y=on.y-DOWN*z,from=x+k*170;p.dir=-k,s.set("idle-calm",{lx:-1,ly:0});let creep=t=>{let q=t*3,i=Math.min(2,Math.floor(q));return(i+smooth(Math.min(1,(q-i)*1.6)))/
3};await s.actor("egg-ghost",3e3,t=>({x:lerp2(from,x,creep(t)),y:y-3*Math.abs(Math.sin(t*14)),fade:Math.min(.9,t*4),flip:k<0}),{},.5),s.bit(x+k*10,y-96,{text:"BOO!",color:"#fff",size:34,
to:[[0,-4,1],[0,-6,1],[0,-22,0]],ms:1500}),s.actor("egg-ghost",1250,t=>{let g=t<.12?t/.12:t<.75?1:1-(t-.75)/.25;return{x,y:y-DOWN*z*g,size:1+g,flip:k<0}},{},.5);let roof=p.pack.hang&&
s.over();roof&&roof.y<on.y-60*s.u?(await s.jump(roof,p.x,{anim:"fright"}),s.set("hang-shiver"),await s.wait(1600)):await s.play("fright");let l=s.little({look:rnd3(5)|0,x,sink:0,surface:on.
key});l.dir=-k,s.actor("egg-ghost",900,t=>({x:x+40*k*t,y:y-70*t,turn:t*.6,fade:1-t}),{},.5),l.play("tickle-giggle",2),await s.wait(1500),p.roof&&await s.jump(on,x-k*70),p.dir=k,await s.
play("tap-nuzzle")},lick:async s=>{let p=s.pet,u=s.u,near=s.world.look&&performance.now()-s.world.touched<9e3,still={x:p.x+s.side(200)*200,y:p.y-120},aim=()=>{let q2=near?s.world.look:
still,d=Math.hypot(q2.x-p.x,q2.y-p.y),m=Math.min(1,420/d);return{x:p.x+(q2.x-p.x)*m,y:p.y+(q2.y-p.y)*m}};p.dir=aim().x<p.x?-1:1,s.set("idle-calm"),await s.wait(420),s.set("egg-lick"),
await s.wait(260);let k=0,mouth=()=>[p.x+p.dir*16*u,p.y-12*u],tip=()=>{let[a2,b]=mouth(),q2=aim();return[lerp2(a2,q2.x,k),lerp2(b,q2.y,k)]};s.line("#ff6b8f",2*u,()=>k<0?null:[...mouth(),
...tip()]);let end=s.box(0,0,6*u,6*u,`background:#ff6b8f;border-radius:${2*u}px;box-shadow:inset ${u}px ${u}px 0 #ffc2d2`),put=()=>{let[a2,b]=tip();end.at(a2-3*u,b-3*u)};await s.carry(
130,t=>{k=t,put()});let q=aim();for(let i=0;i<6;i++)s.bit(q.x,q.y,{color:"#9fdcf0",size:5,to:[[rnd3(60)-30,20+rnd3(40),0]],ms:600});await s.carry(770,put),await s.carry(250,t=>{k=1-
t,put()}),k=-1,end.away(0),await s.play("egg-ew")},egg:async s=>{let p=s.pet,u=s.u,on=s.ground,k=s.side(110),x=s.inside(p.x+k*78),y=on.y-20*u,look=rnd3(5)|0,o={tone:TINTS[look]},from=k<
0?on.x0+12:on.x1-12;p.dir=k,s.set("look"),await s.actor("egg-egg",1500,t=>{let e2=1-(1-t)**2;return{x:lerp2(from,x,e2),y:y-60*Math.max(0,1-t*4)**2,turn:-(1-e2)*(x-from)/(9*u),size:Math.
min(1,.3+t*5)}},o);let sit=s.actor("egg-egg",3600,t=>({x,y,turn:t>.12&&t*6%1<.4?.16*Math.sin(t*90):0,o:{crack:t<.3?0:t<.55?1:t<.8?2:3}}),o);s.play("egg-nose"),await sit,s.burst(x,on.
y-10*u,["#fff6e2","#fff6e2",TINTS[look]],14,70,7);let l=s.little({look,x,sink:0});l.dir=-k,l.play("wake-jump"),await s.play("fright"),await s._(l.play("tap-hearts")),await s.play("\
tap-nuzzle")},yarn:async s=>{let p=s.pet,u=s.u,z=u/2,on=s.ground,y=on.y-DOWN*u;await s.walk(s.inside(on.x1-230,60)),p.dir=1,s.set("look"),await s.wait(600);let a2=on.x1+24*u,b=on.x0-
36*u,T=(a2-b)/(1.75*u*12*2.3)*1e3,cut=[on.x0,on.x1],mid=a2,at=t=>({x:mid=lerp2(a2,b,t),y:y-(t<.16?40*arch(t/.16):0),cut}),ball=s.actor("egg-yarn",T,t=>({...at(t),turn:(b-a2)*t/(23*
u),cut:void 0,fade:Math.min(1,t*14,(1-t)*14)})),kid=s.actor("walk",T,t=>{let q=at(t);return{x:q.x,y:q.y-23*u-DOWN*z-3*Math.abs(Math.sin(t*40)),fade:Math.min(1,t*14,(1-t)*14)}},{tint:TINTS[rnd3(
5)|0]},.5);s.danger(()=>mid,20*u),await s.wait(300),s.play("wake-jump",{rate:2}),await s.wait(400),await s.walk(on.x0,"flee"),await s.duck(),await s.all([ball,kid]),await s.wait(500),
s.set("peek"),await s.rise(),await s.play("stuck-shrug")},snowballs:async s=>{let p=s.pet,u=s.u,z=u/2,on=s.ground;await s.walk((on.x0+on.x1)/2),s.set("look");let far=Math.min(190,(on.
x1-on.x0)/2-30),up=[],crew=[-1,1].map(k=>{let l=s.little({look:k>0?2:0,x:p.x+k*far});return up.push(l.rise().then(()=>{l.dir=-k})),l});await s.all(up),await s.wait(300);for(let i=0;i<
6;i++){let l=crew[i%2],x=l.x,y=on.y-16*z,tx=p.x+rnd3(30)-15,ty=on.y-(14+rnd3(16))*u;l.hop(12),s.bit(x,y,{color:"#f3f6ff",size:12,ms:520,to:Array.from({length:8},(_,k)=>{let t=(k+1)/
8;return[(tx-x)*t,(ty-y)*t-80*arch(t)]})}),await s.wait(480),s.burst(tx,ty,["#fff"],7,34,5),p.dir=i%2?1:-1,i<5&&s.play("egg-hit")}crew.forEach(l=>l.play("tickle-giggle")),await s.play(
"egg-snowed")},shark:async s=>{let p=s.pet,on=s.ground,l=s.little({look:0,x:on.x0+40}),slide=async(x,ms)=>{let a2=l.x;l.dir=x>a2?1:-1,await s._(l.over(ms,t=>{l.x=lerp2(a2,x,.5-.5*Math.
cos(Math.PI*t)),l.sink=.42+.03*Math.sin(t*20),p.dir=l.x<p.x?-1:1}))};await s.walk((on.x0+on.x1)/2),s.set("idle-calm"),l.set("egg-fin"),await s._(l.over(320,t=>{l.sink=lerp2(1,.42,t)})),
await slide(on.x1-40,2100),s.set("egg-worry"),await slide(on.x0+50,1900),await slide(p.x-60,1100),await s.play("fright"),s.set("egg-worry"),await s._(l.over(450,t=>{l.sink=.42*(1-t)})),
await s.wait(900),l.play("tickle-giggle"),await s.play("stuck-shrug")},magic:async s=>{let p=s.pet,u=s.u;await s.walk(s.inside(p.x,150)),p.dir=-1;let act=s.play("egg-magic",{cycles:3});
await s.wait(4e3);let x=p.x-24.5*u,room=x-s.ground.x0;for(let i=0;i<4;i++){let l=s.little({look:i,x});l.lift=9*u,await s._(l.rise()),await s._(l.jump(s.inside(x-34-i*Math.min(40,room/
5)),0,26)),l.dir=1,l.play("done-cheer",2),await s.wait(500)}await act,await s.play("stuck-shrug")},disco:async s=>{let p=s.pet,u=s.u,on=s.ground;await s.walk((on.x0+on.x1)/2),s.shade(
.42);let x=p.x,y=Math.max(0,on.y-105*u),T=9e3,ball=s.actor("egg-disco",T,t=>({x,y:y-50*u+60*u*Math.min(1,t*9,(1-t)*9),fade:Math.min(1,t*20,(1-t)*20)}));s.every(90,()=>{let a2=rnd3(
FROM);s.bit(x,y+12*u,{color:one2(KINDS),size:7,to:[[Math.cos(a2)*420,Math.sin(a2)*420,.1]],ms:2200})}),[-120,-76,76,120].forEach((d,i)=>{let l=s.little({look:i,x:p.x+d});if(l.x<on.
x0+16||l.x>on.x1-16){l.remove();return}l.dir=-Math.sign(d),l.rise().then(()=>l.set("groove"))}),await loopFor(s,"groove",2),await s.play("done-flip"),await ball},plane:async s=>{s.
set(s.pet.roof?"hang":"look");let z=s.u/2,T=4200,at=t=>({x:s.w+110-(s.w+260)*t,y:s.h*.34+Math.sin(t*8.5)*70}),ride=(i,dx)=>s.actor("jump",T,t=>{let q=at(t);return{x:q.x+dx*z,y:q.y-
6*s.u}},{tint:TINTS[i]},.5);await s.all([ride(0,2),ride(2,34),s.actor("egg-plane",T,at)])},bubble:async s=>{let p=s.pet,u=s.u,roof=s.over(),x=p.x,y0=p.y,top=roof.y+50*u;await s.play(
"gum"),s.show(x,y0),s.set("egg-bubble"),await s.carry(Math.max(900,(y0-top)/(2*u*12)*1e3),t=>{p.y=lerp2(y0,top,t),p.x=x+18*Math.sin(t*9)*Math.min(1,t*4)});let cx2=p.x,cy2=p.y-24*u;
for(let i=0;i<22;i++){let a2=FROM*i/22;s.bit(cx2+Math.cos(a2)*25*u,cy2+Math.sin(a2)*23*u,{color:["#8fe3ff","#f7a8d8","#fff"][i%3],size:5,to:[[Math.cos(a2)*46,Math.sin(a2)*46+30,0]],
ms:520})}s.land(roof,cx2),await s.play("hang-front"),await s.wait(900)},sleigh:s=>away2(s,async on=>{let u=s.u,z=u/2,gap=62*z,T=5200,y0=Math.max(110,on.y*.3),line=(t,i)=>{let x=s.w+
60-(s.w+420)*t+i*gap;return{x,y:y0+22*Math.sin(x/90)}},at=t=>{let p=line(t,3.55);return{x:p.x,y:p.y-6}},n=0,now_=0;s.line("#c98a3a",u,()=>{let p=at(now_),q=line(now_,0);return now_>
.99?null:[q.x,q.y+4*z,p.x-22*u,p.y+12*u]}),await s.all([...[1,0,2].map((c,i)=>s.actor("egg-rein",T,t=>line(t,i),{tint:TINTS[c],nose:i===0},.5)),s.actor("egg-sleigh",T,t=>{now_=t;let p=at(
t);return t*46>n&&(n++,s.bit(p.x+26*u+rnd3(20),p.y+18*u+rnd3(12),{color:n%3?"#ffc94d":"#fff",size:4,to:[[rnd3(30),50+rnd3(60),0]],ms:1300})),p})])}),eyes:s=>away2(s,async on=>{s.shade(
.3);for(let i=0;i<3;i++){let x=s.inside(on.x0+rnd3(on.x1-on.x0),50),y=i<2?Math.max(60,on.y-60-rnd3(Math.min(260,on.y*.5))):on.y-DOWN*s.u;await s.actor("egg-eyes",2400,()=>{let q=s.
world.look;return{x,y,o:q?{lx:clamp2((q.x-x)/120,-1.4,1.4),ly:clamp2((q.y-y)/120,-1,1)}:{}}}),await s.wait(500)}s.shade(0)}),gold:async s=>{let p=s.pet,u=s.u;s.play("done-cheer"),await s.
wait(500),s.burst(p.x,p.y-20*u,["#ffc94d","#fff3c4"],24,90),p.player.dress={...p.player.dress,suit:"",colour:"gold"},s.every(260,()=>s.bit(p.x+(rnd3(36)-18)*u,p.y-rnd3(30)*u,{color:"\
#fff3c4",size:5,to:[[0,-16,0]],ms:600})),await s.play("idle-front",{cycles:2}),await s.play("look"),p.colour=null,p.dressUp(),await s.play("stuck-shrug")},dodge:async s=>{let p=s.pet,
u=s.u,on=s.ground;await s.walk(lerp2(on.x0,on.x1,.6)),p.dir=-1;let n=p.pack.intro("egg-dodge"),t0=performance.now(),frame2=()=>(performance.now()-t0)/1e3*12-n;[[19,4,4.9],[44,18,4.9],
[35.5,30,2.4,34.5]].forEach(async([row,at,v,end=1e9])=>{await s.wait(Math.max(0,(n+at-60/v)/12*1e3)),s.actor("egg-bullet",(s.w/u/v+60)/12*1e3,()=>{let f=frame2();return{x:p.x+((f-at)*
v-36)*u,y:on.y+(row-49)*u,cut:[on.x0,on.x1],fade:f>end?0:1}})}),await s.play("egg-dodge",{solo:1})},giant:async s=>{let p=s.pet,u=s.u,on=s.ground,k=6,half=34*u*k;await s.walk((on.x0+
on.x1)/2),p.dir=1,s.every(1e3,()=>s.shake(5)),s.set("look"),await s.wait(1e3),s.shade(.4),s.set("egg-freeze");let T=6500,g=s.actor("walk",T,t=>({x:s.w+half-(s.w+half*2)*t,y:on.y-DOWN*
u*k,fade:Math.min(.8,t*6,(1-t)*6)}),{tint:"#0d0a1c"},k);await s.wait(T/2),p.dir=-1,await g,s.shade(0),await s.wait(500),p.dir=1;let l=s.little({x:on.x1-40});await s._(l.rise()),await s.
_(l.walk(p.x+66)),await s.play("stuck-shrug"),await s._(l.play("tap-hearts")),await s.play("tap-nuzzle")},pipe:async s=>{let p=s.pet,u=s.u,on=s.ground,full=R.draw("egg-pipe",0,{shadow:!1}),
pic=crop(full),H_=pic.h*u,up=async(q,x3,from,to)=>{await s.carry(420,t=>q.at(x3,on.y,H_*(1-lerp2(from,to,t))))},k=s.side(130),x=s.inside(p.x+k*96),a2=s.prop(pic,x,on.y,"pxm-front");
a2.at(x,on.y,H_),p.dir=k,s.set("look"),await up(a2,x,0,1),await s.wait(400);let top=on.y-H_,hop=async(x1,y0,y1)=>{let x0=p.x;s.show(x0,y0),s.set("jump"),await s.carry(480,t=>{p.x=lerp2(
x0,x1,t),p.y=lerp2(y0,y1,t)-50*arch(t)})};await hop(x,on.y,top),s.set("idle-front"),await s.wait(900),await s.carry(500,t=>{p.sink=t}),s.hide(),await up(a2,x,1,0),a2.away(0);let x2=x;
for(let i=0;i<9&&Math.abs(x2-x)<130;i++)x2=s.inside(on.x0+rnd3(on.x1-on.x0),70);let b=s.prop(pic,x2,on.y,"pxm-front");await up(b,x2,0,1),s.show(x2,top),p.sink=1,s.set("idle-front"),
[0,1,2].forEach(i=>setTimeout(()=>s.open&&s.actor("egg-coin",620,t=>({x:x2+(i-1)*26*t,y:top-20*u-60*arch(t),fade:t>.85?0:1})),i*170)),await s.carry(500,t=>{p.sink=1-t}),await s.wait(
400),await hop(s.inside(x2+s.side(90)*90),top,on.y),s.land(on,p.x),up(b,x2,1,0).then(()=>b.away(0)),s.set("idle-front"),await s.sizes([.75,1,.6,.8,.5],130),await s.play("fright"),await s.
play("look"),s.set("grow"),await s.sizes([.7,.5,.8,.6,1],400)},chomp:async s=>{let p=s.pet,u=s.u,on=s.ground;await s.walk(on.x1-40),p.dir=-1;let a2=p.x,b=on.x0+50,D=a2-b,y=on.y-17*
u,dots=[],T=Math.max(5200,D*9),h=.52,pos=t=>t<h?a2-D*t/h:b+D*(t-h)/(1-h),hit=new Set;s.set("ball"),await s.wait(560),s.hide();for(let x=a2-60;x>b+20;x-=34)dots.push([x,s.box(x-3,y+
4*u,6,6,"background:#ffe1d0")]);dots.push([b+6,s.box(b-8,y+4*u-5,16,16,"background:#ffe1d0;border-radius:8px")]),await s.all([s.actor("egg-chomp",T,t=>{let x=pos(t);if(t<h+.02)for(let q of dots)
q[1]&&q[0]>x-6*u&&(q[1].away(0),q[1]=null);return{x,y,flip:t>h}}),...[.12,.21,.3].map((k,i)=>s.actor("egg-spook",T,t=>{let me=t<h?pos(t)+D*k:b+D*k+.5*D*(t-h)/(1-h);return t>h&&pos(
t)>=me-4&&!hit.has(i)&&(hit.add(i),s.bit(me,y-20,{text:String(200*2**i),color:"#8fe3ff",size:16,to:[[0,-34,0]],ms:1100})),{x:me,y:y+3*u-2*Math.abs(Math.sin(t*50)),flip:t>h,fade:hit.
has(i)?0:1,o:{scared:t>h},cut:[on.x0,on.x1]}},{tone:["#fb7a5b","#f472b6","#22d3ee"][i]},.5))]),s.show(),s.land(on,a2),p.dir=1,await s.play("full")},runner:async s=>{s.pet.dir=-1,s.
set("look"),s.say("No internet",1500),await s.wait(1500);for(let i=0;i<3;i++)await s.play("egg-runner",{score:i*96});s.say("Game over. 00288",3e3),await s.play("egg-over")},wire:s=>{
let u=s.u,on=s.ground,roof=s.over(),cookie=R.item("cookie"),x=s.inside(s.pet.x,40*u),c=s.prop(cookie,x-13*u,on.y);return away2(s,async()=>{let low=on.y-34*u,top=roof.y-26*u,y=top,go=!0;
s.line("#f3f6ff",u,()=>go?[x+5.5*u,roof.y,x+5.5*u,y+5*u]:null),await s.actor("egg-wire",7200,t=>(y=t<.2?lerp2(top,low,.55*smooth(t/.2)):t<.32?lerp2(top,low,.55):t<.45?lerp2(top,low,
.55+.45*smooth((t-.32)/.13)):t<.8?low:lerp2(low,top,smooth((t-.8)/.2)),t>.68&&c.away(0),{x,y,o:{lick:t<.62?0:t<.68?18*(t-.62)/.06:t<.76?18*(1-(t-.68)/.08):0,got:t>.68}})),go=!1}).then(
()=>s.play("eat",{item:"cookie"}))},radio:async s=>{await s.play("long-music",{cycles:3})},dice:async s=>{await s.play("dice",{skip:!0}),s.say("A five!",1800),await s.wait(900)},balloon:async s=>{
let p=s.pet,u=s.u,roof=s.over(),y=p.y;if(!roof||y-roof.y<80*u){await s.play("tap-hearts");return}let top=roof.y+48*u;s.show(p.x,y),s.set("float"),await s.carry((y-top)/(3*u*12)*1e3,
t=>{p.y=lerp2(y,top,t)}),s.burst(p.x,roof.y+10,["#f472b6"],10,40),s.land(roof,p.x),await s.play("hang-front"),await s.wait(1200)},shroom:async s=>{await s.play("eat",{item:"shroom"}),
s.play("wake-jump"),await s.sizes([1.5,1,1.5,2],180),await s.play("idle-front",{cycles:2}),await s.sizes([1.5,2,1.25,1.5,1],130)},leaf:async s=>{await s.play("eat",{item:"leaf"}),await s.
play("sneeze")},globe:async s=>{for(let i=0;i<60;i++)s.bit(rnd3(s.w),-10,{color:"#f3f6ff",size:i%3?4:6,to:[[rnd3(80)-40,s.h+20]],ms:5e3+rnd3(3500),delay:rnd3(5e3)});await s.play("h\
old",{item:"globe",skip:!0,cycles:1}),await s.play("snowman")},star:async s=>{for(let i=0;i<30;i++)s.bit(rnd3(s.w),-10,{color:i%2?"#ffc94d":"#fff",size:5,to:[[-60,200+rnd3(400),0]],
ms:1200+rnd3(1200),delay:rnd3(1400)});await s.play("done-party")},card:async s=>{let l=["a fox in a red raincoat, foggy harbour at dawn","a librarian robot, warm lamp light, snow o\
utside","a tiny dragon asleep in a teacup"];s.set("hold",{item:"card",skip:!0});for(let i=0;i<3;i++)s.say(l[i],i<2?900:3600),await s.wait(i<2?900:2600);await s.play("done-cheer")},
fishing:async s=>{await s.play("fishing",{cycles:2});let k=rnd3(1);await s.play(k<.4?"fish-catch":k<.68?"fish-boot":"fish-huff"),k<.4&&await s.play("done-cheer")}},R=PIXEL_MASCOTS.
rollo,OWN={...R},GREEN_ONE="#7ed957",KINDS=["#a78bfa","#22d3ee","#34d399","#fbbf24","#f472b6"],LOOP_=48,one2=l=>l[Math.random()*l.length|0],lerp2=(a2,b,t)=>a2+(b-a2)*t,clamp2=(n,a2,b)=>Math.
max(a2,Math.min(b,n)),COLOURS2={teal:"#33d6c6",amber:"#fbbf24",pink:"#f472b6",violet:"#a78bfa",coral:"#fb7a5b",blue:"#5b9dff",gold:"#ffd24a"},tinted=(c,fn)=>{OWN.setColour(c||GREEN_ONE);
try{return fn()}finally{OWN.setColour(GREEN_ONE)}},crop=px=>{let x0=R.W,y0=R.H,x1=0,y1=0;px.forEach((c,i)=>{if(!c)return;let x=i%R.W,y=i/R.W|0;x0=Math.min(x0,x),x1=Math.max(x1,x),y0=
Math.min(y0,y),y1=Math.max(y1,y)});let out=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)out.push(px[y*R.W+x]);return{w:x1-x0+1,h:y1-y0+1,px:out}},once=(id,f,n=1)=>{let a2=OWN.intro(
id),b=OWN.outro(id),end=a2+LOOP_*n;return f<a2?f:f<end?a2+(f-a2)%LOOP_:a2+LOOP_+Math.min(b-1,f-end)},frame=(id,f,o={})=>{let from=o.from;return tinted(COLOURS2[o.colour],()=>OWN.draw(
id,once(id,f,o.cycles),{...o,from:from?.P,src:from?.src}))},SLOTS2={head:["beanie","party","santa","straw","prop","top","crown"],neck:["bow","scarf","bandana","medal"],full:["bee",
"ninja","spider"]},TINT_OF=R.little.tints,STATES={resting:"idle-calm",walking:"walk",jumping:"jump",done:"hold",happy:"done-cheer",working:["work-laptop","search-glass","work-penci\
l","think-slots","search-book"]},stateOf=(i,state)=>{let s=STATES[state]||state;return Array.isArray(s)?s[i%s.length]:s};Object.assign(R,{about:"The Wildcard Pipeline chameleon",body:{
w:40,h:32,over:6,lays:23},turn:"flip",faces:-1,draw:frame,total:(id,n=1)=>OWN.intro(id)+OWN.outro(id)+LOOP_*n,states:{idle:["idle-calm","idle-sway","idle-front"],quiet:["quiet"],moment:[
"look","snack","yawn","sneeze","tailchase","gum","dice","art","long-music"],thinking:["think-slots","think-colours","think-eyes"],writing:["work-pencil","work-laptop","work-catch"],
tool:["build-hammer","build-blocks","search-glass","search-book"],subagents:["long-music","search-book"],calling:["wait-wave"],thanks:["done-cheer"],compacting:["tidy-sweep","tidy-\
eat"],waiting:["wait-sign","wait-hop","wait-wave"],done:["done-party","done-flip","done-cheer","done-card"],failed:["stuck-dizzy","stuck-dizzy","stuck-faint","stuck-faint","egg-wor\
ry","egg-worry","stuck-shrug"],asleep:["sleep-cap","sleep-flat"],waking:["wake-stretch","wake-jump"],tap:["tap-hearts","tap-nuzzle","tap-blep"],tickle:["tickle-giggle","tickle-roll"],
hungry:["hungry"],full:["full"],kick:["wake-jump"],growing:["grow"],hello:["hello"],meet:["wait-wave","tap-hearts","done-cheer"],give:["give"],take:["take"],drag:["drag-paddle"],air:[
"jump"],land:["landing"],scared:["egg-worry"],faint:["faint"],revive:["revive"],flat:["flattened"],party:["party"],edge:["edge"],leap:["leap"],hero:["hero"],slip:["slip"],hide:["hi\
de"],catch:["fish-show"],robbed:["fish-robbed"]},hang:{feet:{x:34,y:6},up:"ball",walk:{id:"hang-walk",speed:1.75,rate:2},states:{idle:["hang","hang-front","hang-dangle"],quiet:["ha\
ng"],moment:["hang-read","hang-music","hang-gum","hang-snack","hang-yawn","hang-sneeze","hang-wave"],tap:["hang-tap"],tickle:["hang-tap"],waking:["hang-tap"],asleep:["hang-sleep"],
thinking:["hang-dangle"],tool:["hang-read"],waiting:["hang-wave"]}},fishes:{first:["fishing","fish-catch"],item:"fish",at:28},moves:{walk:{id:"walk",speed:1.75,rate:2},carry:{id:"c\
arry",speed:1.75,rate:2},sneak:{id:"sneak",speed:.875},flee:{id:"egg-run",speed:1.75,rate:2.7,hidden:!0},slide:{id:"slide",speed:3,wear:["beanie","santa","scarf"],ice:!0}},foods:[{
id:"apple",name:"Apple",eat:"eat"},{id:"cookie",name:"Cookie",eat:"eat-cookie"},{id:"berry",name:"Strawberry",eat:"eat-berry"},{id:"chilli",name:"Chilli",eat:"eat",after:"chilli",level:2}],
things:[{id:"mug",name:"Mug of coffee",use:"sip"},{id:"paint",name:"Pot of paint",use:"art"},{id:"radio",name:"Radio",use:SCENES.radio},{id:"dice",name:"Dice",use:SCENES.dice},{id:"\
card",name:"Wildcard",use:SCENES.card},{id:"gift",name:"Present",use:"done-party",gives:"snack"},{id:"globe",name:"Snow globe",use:SCENES.globe},{id:"star",name:"Star",use:SCENES.star},
{id:"balloon",name:"Balloon",use:SCENES.balloon},{id:"shroom",name:"Mushroom",use:SCENES.shroom},{id:"leaf",name:"Leaf",use:SCENES.leaf}],thing:id=>R.item(id,0),costume:"spider",wear:[
{id:"plain",name:"Just scales"},{id:"beanie",name:"Woolly hat",level:2},{id:"bow",name:"Bow tie",level:2},{id:"party",name:"Party hat",level:3},{id:"santa",name:"Santa hat",level:4,
season:"christmas"},{id:"scarf",name:"Striped scarf",level:3,season:"winter"},{id:"bandana",name:"Bandana",level:4},{id:"straw",name:"Straw hat",level:5},{id:"bee",name:"Bumblebee",
level:5},{id:"prop",name:"Propeller cap",level:6},{id:"medal",name:"Gold medal",level:6},{id:"top",name:"Top hat",level:7},{id:"ninja",name:"Ninja",level:7},{id:"crown",name:"Crown",
level:9},{id:"spider",name:"Spider suit",level:9}],slots:SLOTS2,colours:[{id:"green",name:"Green",swatch:GREEN_ONE},{id:"teal",name:"Teal",level:2},{id:"amber",name:"Amber",level:3},
{id:"pink",name:"Pink",level:4},{id:"violet",name:"Violet",level:5},{id:"coral",name:"Coral",level:6},{id:"blue",name:"Blue",level:7}].map(c=>({swatch:COLOURS2[c.id],...c})),dress:(wear,colour)=>{
let on=l=>String(wear).split("+").find(x=>l.includes(x))||"";return{hat:on(SLOTS2.head),neck:on(SLOTS2.neck),suit:on(SLOTS2.full),colour}},secrets:[{id:"spider",name:"Swings by",hint:"\
Someone has been practising on his tail"},{id:"rocket",name:"Late for something",hint:"He was in a hurry"},{id:"ufo",name:"Taken for a ride",hint:"They only wanted to say hello"},{
id:"little",name:"A family outing",hint:"The last one is always late"},{id:"tower",name:"Built on his back",hint:"It was never going to hold"},{id:"ghost",name:"Boo",hint:"Somethin\
g creeps up behind him"},{id:"lick",name:"Not a fly",hint:"Keep your pointer close to him"},{id:"egg",name:"A strange egg",hint:"Who is in there?"},{id:"yarn",name:"Runaway yarn",hint:"\
It is much bigger than he is"},{id:"snowballs",name:"Snowed under",hint:"Give him the Santa hat first",wear:["santa"]},{id:"shark",name:"Shark?",hint:"Look closer"},{id:"magic",name:"\
Out of the hat",hint:"He does not know how either"},{id:"disco",name:"Lights out",hint:"Something shiny comes down"},{id:"plane",name:"Paper plane",hint:"Two of them found your not\
es"},{id:"bubble",name:"In a soap bubble",hint:"Up he goes",needs:"ceiling"},{id:"sleigh",name:"Rollo Claus",hint:"Give him the Santa hat first",wear:["santa"]},{id:"eyes",name:"Ey\
es in the dark",hint:"Someone is watching you"},{id:"gold",name:"Solid gold",hint:"He is worth more today"},{id:"firefly",name:"That was not a fly",hint:"He should look before he e\
ats",play:"egg-firefly"},{id:"hat-rabbit",name:"That was not a rabbit",hint:"Never trust the hat (1 of 3)",play:s=>s.play("egg-hat",{who:"rabbit"})},{id:"hat-tentacle",name:"It has\
 arms",hint:"Never trust the hat (2 of 3)",play:s=>s.play("egg-hat",{who:"tentacle"})},{id:"hat-snake",name:"On a spring",hint:"Never trust the hat (3 of 3)",play:s=>s.play("egg-ha\
t",{who:"snake"})},{id:"dodge",name:"Takes his time",hint:"Everything gets very slow"},{id:"giant",name:"Something enormous",hint:"The ground shakes"},{id:"pipe",name:"Through the \
pipe",hint:"It comes out somewhere else"},{id:"chomp",name:"Eats all the dots",hint:"Round and hungry"},{id:"runner",name:"No internet",hint:"What he does when the connection is go\
ne"},{id:"wire",name:"Secret agent",hint:"Nobody touches the floor",needs:"ceiling"}].map(s=>({play:SCENES[s.id],...s})),achievements:[{id:"hats",name:"Well dressed",how:"Try on ev\
ery hat",when:{each:SLOTS2.head.map(x=>"wear:"+x)}},{id:"hat",name:"Never trust the hat",how:"See all three things that live in it",when:{secretsOf:["hat-rabbit","hat-tentacle","ha\
t-snake"]}},{id:"coffee-10",name:"Coffee break",how:"Give him 10 coffees",when:{count:"item:mug",of:10}},{id:"fish-1",name:"Something bit",how:"See him catch a fish",when:{count:"a\
nim:fish-catch",of:1}},{id:"fish-huff-5",name:"Not his day",how:"See him catch nothing 5 times",when:{count:"anim:fish-huff",of:5}},{id:"colours",name:"Every colour",how:"Try on al\
l of his colours",when:{each:["green","teal","amber","pink","violet","coral","blue"].map(c=>"colour:"+c)}}],moments:{fishing:SCENES.fishing},sayings:["Every wildcard is a small sur\
prise.","If in doubt, change colour.","Patience catches the fly."],little:{names:TINT_OF,w:R.W,h:R.H,feet:{x:34,y:48},gap:46,scale:.5,speed:1.75*12*2.5,fps:12,total:(i,state)=>R.total(
stateOf(i,state)),draw:(i,state,f,{dir,...o})=>{let id=stateOf(i,state),n=R.total(id);return{w:R.W,h:R.H,px:tinted(null,()=>OWN.draw(id,f%n,{shadow:!1,tint:TINT_OF[i%TINT_OF.length],
...o})),flip:dir>0}}}}),PIXEL_MASCOTS.rollo.acts=[{id:"up",name:"Hang from the top",play:async s=>{let roof=s.over();roof?await s.jump(roof,s.pet.x):await s.play("wait-hop")}},{id:"\
yarn",name:"Lose the yarn",play:SCENES.yarn},{id:"gum",name:"Blow a bubble",play:"gum"},{id:"paint",name:"Paint something",play:"art"},{id:"fish",name:"Go fishing",play:"fishing"},
{id:"party",name:"Party blower",play:async s=>{await s.play(s.pet.pick("party"),{cycles:2})}}]})(HOME);(function(globalThis,module){(root=>{let INK="#17131f",WHITE="#ffffff",PAPER="\
#fbf5ea",layer=()=>new Array(8320).fill(null),M=[1,0,0,1,0,0],at=(x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]],inFrame=(dx,dy,a2,cx2,cy2,fn)=>{let o=M,c=Math.cos(a2),s=Math.sin(a2),
e2=cx2+dx-c*cx2+s*cy2,f=cy2+dy-s*cx2-c*cy2;M=[o[0]*c+o[2]*s,o[1]*c+o[3]*s,-o[0]*s+o[2]*c,-o[1]*s+o[3]*c,o[0]*e2+o[2]*f+o[4],o[1]*e2+o[3]*f+o[5]],fn(),M=o},still=fn=>{let o=M;M=[1,0,
0,1,0,0],fn(),M=o},raw=(l,x,y,c)=>{x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80&&(l[y*104+x]=c)},put=(l,x,y,c)=>{let[u,v]=at(x,y);raw(l,u,v,c)},cell=(l,x,y)=>(x=Math.
round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80?l[y*104+x]:null),rect=(l,x,y,w,h,c=1)=>{if(h===1&&w>3&&Math.abs(M[1])>.3)return line(l,x,y,x+w-1,y,c);let[u,v]=at(x,y);M[0]<-.7&&
(u-=w-1,v-=h-1);for(let j=0;j<h;j++)for(let i=0;i<w;i++)raw(l,Math.round(u)+i,Math.round(v)+j,c)},art=(l,x,y,rows,pal,flip2)=>{if(M[0]<.85){let w=rows[0].length,h=rows.length,[u2,v2]=at(
x+w/2,y+h/2),r2=Math.ceil(Math.hypot(w,h)/2)+1;for(let q=Math.round(v2)-r2;q<=v2+r2;q++)for(let p=Math.round(u2)-r2;p<=u2+r2;p++){let a2=p-u2,b=q-v2,i=Math.floor(a2*M[0]+b*M[1]+w/2),
j=Math.floor(a2*M[2]+b*M[3]+h/2),k=rows[j]?.[flip2?w-1-i:i];pal[k]&&raw(l,p,q,pal[k])}return}let[u,v]=at(x,y).map(Math.round);rows.forEach((r2,j)=>[...r2].forEach((k,i)=>{pal[k]&&raw(
l,u+(flip2?r2.length-1-i:i),v+j,pal[k])}))},fill=(l,p,c)=>{let a2=1e9,b=-1e9;for(let[,y]of p)a2=Math.min(a2,y),b=Math.max(b,y);for(let y=Math.floor(a2);y<=b;y++){let v=y+.01,cut=[];
for(let i=0,j=p.length-1;i<p.length;j=i++){let[m,n]=p[i],[q,r2]=p[j];n>v!=r2>v&&cut.push((q-m)*(v-n)/(r2-n)+m)}cut.sort((m,n)=>m-n);for(let i=0;i+1<cut.length;i+=2)for(let x=Math.ceil(
cut[i]-.01);x<cut[i+1]-.01;x++)raw(l,x,y,c)}},poly=(l,p,c=1)=>fill(l,p.map(([x,y])=>at(x,y)),c),blob=(l,p,c=1)=>{let o=[],n=p.length;for(let i=0;i<n;i++){let[a2,b,d,e2]=[-1,0,1,2].
map(k=>p[(i+k+n)%n]);for(let t=0;t<.95;t+=.1)o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a2[k])*t+(2*a2[k]-5*b[k]+4*d[k]-e2[k])*t*t+(3*b[k]-a2[k]-3*d[k]+e2[k])*t**3)))}poly(l,o,c)},ell=(l,cx2,cy2,rx,ry,c=1)=>{
let[u,v]=at(cx2,cy2);if(Math.abs(M[1])>.3&&Math.abs(rx-ry)>.5){let o=[];for(let i=0;i<28;i++)o.push([cx2+rx*Math.cos(i*TAU/28),cy2+ry*Math.sin(i*TAU/28)]);return poly(l,o,c)}for(let y=Math.
ceil(v-ry);y<=v+ry;y++)for(let x=Math.ceil(u-rx);x<=u+rx;x++)((x-u)/rx)**2+((y-v)/ry)**2<=1&&raw(l,x,y,c)},curve=(l,p,w0,w1,col2=1)=>{let[a2,b,c,d]=p.map(q=>at(...q));for(let i=0;i<=
60;i++){let t=i/60,v=1-t,q=k=>v**3*a2[k]+3*v*v*t*b[k]+3*v*t*t*c[k]+t**3*d[k],r2=(w0+(w1-w0)*t)/2,x=q(0),y=q(1);if(r2<.8){raw(l,x,y,col2);continue}for(let Y=Math.floor(y-r2);Y<=y+r2;Y++)
for(let X=Math.floor(x-r2);X<=x+r2;X++)(X+.5-x)**2+(Y+.5-y)**2<=r2*r2+.2&&raw(l,X,Y,col2)}},line=(l,x0,y0,x1,y1,c=1,w=1)=>{let a2=at(x0,y0),b=at(x1,y1),n=Math.max(1,Math.ceil(Math.
max(Math.abs(a2[0]-b[0]),Math.abs(a2[1]-b[1]))));for(let i=0;i<=n;i++)for(let j=0;j<w;j++)raw(l,a2[0]+(b[0]-a2[0])*i/n+j,a2[1]+(b[1]-a2[1])*i/n,c)},tidy=(s,a2,b,c,d)=>{for(let k=0;k<
2;k++){let o=s.slice();for(let y=b;y<=d;y++)for(let x=a2;x<=c;x++){let i=y*104+x,m=(x&&o[i-1]?1:0)+(x<103&&o[i+1]?1:0)+(y&&o[i-104]?1:0)+(y<79&&o[i+104]?1:0);o[i]&&m<2?s[i]=null:!o[i]&&
m>2&&(s[i]=o[i-1]||o[i+1])}}};function part(d,fn,ramp2,o={}){let s=layer();fn(s);let a2=104,b=80,c=-1,e2=-1;for(let i=0;i<s.length;i++)if(s[i]){let x=i%104,y=(i-x)/104;x<a2&&(a2=x),
x>c&&(c=x),y<b&&(b=y),y>e2&&(e2=y)}if(c<0)return s;a2=Math.max(0,a2-1),b=Math.max(0,b-1),c=Math.min(103,c+1),e2=Math.min(79,e2+1),o.tidy!==!1&&tidy(s,a2,b,c,e2);let g=(x,y)=>x<0||y<
0||x>=104||y>=80?null:s[y*104+x],[dk,base,hi]=ramp2.length>2?ramp2:ramp2.length>1?[ramp2[0],ramp2[1],ramp2[1]]:[ramp2[0],ramp2[0],ramp2[0]],n=o.n??1,q=Math.ceil(n*.7),h=Math.max(1,
n-1);for(let y=b;y<=e2;y++)for(let x=a2;x<=c;x++)g(x,y)?d[y*104+x]=s[y*104+x]!==1?s[y*104+x]:!g(x,y+n)||!g(x+h,y)||!g(x+q,y+q)?dk:!g(x,y-1)||!g(x-1,y-1)?hi:base:o.ink!==null&&(g(x-
1,y)||g(x+1,y)||g(x,y-1)||g(x,y+1))&&(d[y*104+x]=o.ink||INK);return s}let inked=(d,x,y,rows,pal,flip2)=>part(d,l=>art(l,x,y,rows,pal,flip2),[WHITE],{tidy:!1}),shadow=(d,cx2,w,k=1)=>{
for(let i=0;i<2;i++)for(let x=Math.round(cx2-w);x<=cx2+w;x++){let j=Math.round(56+i+20)*104+x+16;x+16>=0&&x+16<104&&!d[j]&&Math.abs(x-cx2)<=w-i*3&&(d[j]=k>.6?"#00000070":"#00000048")}},
TAU=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU*(f*n/48+o)),DEG=Math.PI/180,lerp3=(a2,b,t)=>a2+(b-a2)*t,clamp2=(v,a2=0,b=1)=>Math.max(a2,Math.min(b,v)),ramp=(f,a2,b)=>clamp2((f-a2)/(b-
a2)),ease2=t=>t*t*(3-2*t),arc=t=>4*t*(1-t),snap=t=>1+2.3*(t-1)**3+1.3*(t-1)**2,go=(f,a2,b)=>ease2(ramp(f,a2,b)),bump=(f,a2,b,c,d)=>go(f,a2,b)*(1-go(f,c,d)),hash=n=>{let s=Math.sin(
n*127.1)*43758.5453;return s-Math.floor(s)},keys=(f,...k)=>{if(f<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(f<=k[i][0])return lerp3(k[i-1][1],k[i][1],go(f,k[i-1][0],k[i][0]));
return k[k.length-1][1]},flip=(f,n,w=5)=>{let s=Math.floor(f/n)%2?1:-1;return lerp3(-s,s,go(f%n,0,w))},hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a2,b,t)=>{let p=hex(a2),
q=hex(b);return"#"+p.map((v,i)=>Math.round(lerp3(v,q[i],clamp2(t))).toString(16).padStart(2,"0")).join("")},grow=(d,k,x,y,fn)=>{if(k>=1)return fn(d);if(k<.1)return;let t=layer();fn(
t);let cx2=Math.round(x)+16,cy2=Math.round(y)+20,s=layer(),side=(l,i)=>!l[i-1]||!l[i+1]||!l[i-104]||!l[i+104],edge=0,ink2=0,n=0;for(let i=104;i<8216;i++)t[i]&&side(t,i)&&(edge++,t[i]===
INK&&ink2++);for(let v=0;v<80;v++)for(let u=0;u<104;u++){let p=Math.round(cx2+(u-cx2)/k),q=Math.round(cy2+(v-cy2)/k),c=p>=0&&q>=0&&p<104&&q<80&&t[q*104+p];c&&(s[v*104+u]=c,n++)}if(ink2>
edge*.6){if(n<14)return;let o=s.slice();for(let i=104;i<8216;i++)!s[i]&&[i-1,i+1,i-104,i+104].some(j=>s[j]&&s[j]!==INK)&&(o[i]=INK);for(let i=0;i<o.length;i++)s[i]=o[i]}s.forEach((c,i)=>{
c&&(d[i]=c)})},pieces2=(d,t,k,free)=>{if(k<=0)return;let seen=new Uint8Array(8320);for(let s=0;s<t.length;s++)if(t[s]&&!seen[s]){let q=[s];seen[s]=1;let l=104,r2=0,b=0;for(let h=0;h<
q.length;h++){let x=q[h]%104,y=q[h]/104|0;l=Math.min(l,x),r2=Math.max(r2,x),b=Math.max(b,y);for(let v=y-1;v<y+2;v++)for(let u=x-1;u<x+2;u++){let i=v*104+u;u>=0&&v>=0&&u<104&&v<80&&
t[i]&&!seen[i]&&(seen[i]=1,q.push(i))}}let mine=new Set(q),m=(l+r2)/2,w=Math.ceil((r2-l)/2*k),top=Math.min(...q)/104|0;for(let y=b-Math.ceil((b-top)*k);y<=b;y++)for(let x=Math.round(
m-w);x<=m+w;x++){let i=Math.round(b+(y-b)/k)*104+Math.round(m+(x-m)/k),j=y*104+x;mine.has(i)&&!(free&&d[j])&&(d[j]=t[i])}}},ground=(d,fn,y=55)=>{let t=layer();fn(t);for(let i=0;i<104*
(y+20+1);i++)t[i]&&(d[i]=t[i])},GOLD=["#c98a1b","#ffc94d","#ffe9a0"],REDS=["#a81b2c","#d62f3f","#f0616a"],FUR=["#c9cbe6","#ffffff","#ffffff"],WOOD=["#5b3a29","#8a5a3b","#b98154"],GREEN=[
"#2c7a4b","#46b06a","#8fdc95"],BLUE=["#3568b8","#5b9bec","#a9d1ff"],GREY=["#5a5b67","#8a8c9c","#c3c6d4"],DUSTY="#a09ab0",star=(d,x,y,n,c=GOLD[1])=>{for(let i=-n;i<=n;i++)raw(d,x+i,
y,c),raw(d,x,y+i,c);raw(d,x,y,WHITE)},twinkle=(d,f,spots,c)=>{for(let[x,y,t]of spots){let k=(f+t)%48;k<20&&star(d,x,y,k>4&&k<14?2:k>2&&k<18?1:0,c)}},heart=(d,x,y,c,big)=>art(d,x,y,
big?[".##.##.","#######","#######",".#####.","..###..","...#..."]:["#.#","###",".#."],{"#":c}),hearts=(d,f,x,y,n=3,a2=4,step2=8)=>{for(let i=0;i<n;i++){let k=f-a2-i*step2;k<0||k>24||
heart(d,x+(i%2?7:-5)*(.4+k/40)+Math.sin(k/4+i)*1.5,y-k*.8,["#ff6b8a","#ff9db0","#ff4d6d"][i%3],k>4&&k<18)}},zz=(d,f,x,y)=>{for(let o of[0,24]){let k=(f+o)%48;k<40&&art(d,x-k/7+Math.
sin(k/6)*1.5,y-k/4,k>18?["####","..#.",".#..","####"]:["###",".#.","###"],{"#":k>32?"#6d6a94":"#cfc8ff"},MIRROR)}},dust=(d,k,x,w=12,y=55)=>{if(k>=0&&k<8)for(let s of[-1,1]){let z=1.8-
k*.2;ell(d,x+s*(w+k*1.4),y-k*.5,z,z,DUSTY),k<6&&ell(d,x+s*(w-4+k),y-1-k*.8,z*.7,z*.7,"#7d788f")}},smoke=(d,f,x,y,a2=-1e9,b=1e9,c=["#5d5967","#3a3742"])=>{for(let i=0;i<3;i++){let p=(f+
i*8)%24,k=p/24;if(f-p<a2||f-p>b)continue;let z=1+k*1.8;ell(d,x+Math.sin(k*4+i)*2,y-k*14,z,z,k>.6?c[1]:c[0])}},steam=(d,f,x,y,n=3,w=5)=>{for(let i=0;i<n;i++){let p=(f+i*48/n)%48,k=p/
48;for(let j=0;j<4;j++)k>.05&&k<.9&&raw(d,x+(i-(n-1)/2)*w+Math.sin((y-k*16-j)*.7+i)*1.4,y-k*16-j,k>.65?"#8f8bab88":"#dcd8f0")}},confetti=(d,f,x,y,k0)=>{let k=f-k0;if(!(k<0||k>20)){
for(let i=0;i<14;i++){let a2=i*TAU/14+.2,z=Math.sqrt(k)*4.2;raw(d,x+Math.cos(a2)*z,y+Math.sin(a2)*z*.85+k*k*.03,["#ff6b7d","#ffd166","#4fd18b","#6cc4ec","#b496f5"][i%5]),k<15&&raw(
d,x+Math.cos(a2+.2)*z*.6,y+Math.sin(a2+.2)*z*.5+k*k*.02,["#ffd166","#b496f5","#ff6b7d"][i%3])}k<2&&star(d,x,y,2)}},bubble=(d,x,y,w,h,draw2,k=1,tail=1)=>grow(d,k,tail>0?x+w-3:x+3,y+
h+2,d2=>still(()=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(t,x,y+1,w,h-2,PAPER),rect(t,tail>0?x+w-6:x+3,y+h,3,1,PAPER),put(t,tail>0?x+w-4:x+3,y+h+1,PAPER)},[PAPER],{tidy:!1}),k>=
1&&draw2?.(x,y,d2)})),LETTERS={H:["#.#","#.#","###","#.#","#.#"],O:["###","#.#","#.#","#.#","###"],N:["#..#","##.#","#.##","#..#","#..#"],K:["#.#","#.#","##.","#.#","#.#"],"!":["#",
"#","#",".","#"],"?":["##.","..#",".#.","...",".#."],Z:["###","..#",".#.","#..","###"],F:["###","#..","##.","#..","#.."],I:["#","#","#","#","#"],E:["###","#..","##.","#..","###"],"\
.":[".",".",".",".","#"],Y:["#.#","#.#",".#.",".#.",".#."],B:["##.","#.#","##.","#.#","##."],A:[".#.","#.#","###","#.#","#.#"],G:[".##","#..","#.#","#.#",".##"]," ":[".."]},MIRROR=!1,
word=(d,x,y,t,c=INK)=>{for(let k of MIRROR?[...t].reverse():t)still(()=>art(d,x,y,LETTERS[k],{"#":c},MIRROR)),x+=LETTERS[k][0].length+1},drop=(d,x,y,c="#7cc7ff")=>{raw(d,x,y-1,c),raw(
d,x,y,c),raw(d,x-1,y,c)},stars3=(d,f,x,y,r2=8)=>{for(let i=0;i<3;i++){let a2=TAU*(f/24+i/3);Math.sin(a2)>-.95&&star(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*2.4,1)}},ITEMS={bread:(d,x,y)=>part(
d,l=>{rect(l,x-4,y-4,9,5),rect(l,x-3,y-6,7,2)},["#b9783a","#e6b06a","#f8d9a2"]),crumb:(d,x,y)=>part(d,l=>{rect(l,x-1,y-2,3,2),rect(l,x,y-1,3,2)},["#b9783a","#e6b06a","#f8d9a2"],{tidy:!1}),
grass:(d,x,y)=>part(d,l=>{for(let[i,h]of[[-3,5],[-1,8],[1,7],[3,4]])line(l,x+i*.4,y,x+i,y-h,1,2)},GREEN,{tidy:!1}),corn:(d,x,y)=>{part(d,l=>ell(l,x,y-5,2.6,5),GOLD);for(let i=0;i<4;i++)
put(d,x-1+i%2*2,y-8+i*2,GOLD[0]);part(d,l=>blob(l,[[x-4,y-5],[x-1,y-2],[x+1,y-2],[x+4,y-5],[x+2,y+1],[x-2,y+1]]),GREEN)},melon:(d,x,y,k=3)=>{part(d,l=>poly(l,[[x-7,y-7],[x+8,y-7],[
x+5,y-2],[x+2,y+.9],[x-2,y+.9],[x-5,y-2]]),["#2c7a4b","#46b06a","#46b06a"]),poly(d,[[x-5,y-7],[x+6,y-7],[x+3,y-2],[x+1,y-.9],[x-1,y-.9],[x-3,y-2]],"#ff5f6d");for(let[i,j]of[[-2,-5],
[1,-4],[3,-6],[0,-2]])put(d,x+i,y+j,INK)},yuzu:(d,x,y)=>{part(d,l=>ell(l,x,y-3,3.4,3.2),["#d9821e","#ffb02e","#ffd98a"]),rect(d,x,y-7,2,1,"#46b06a")},mug:(d,x,y)=>{part(d,l=>{rect(
l,x+3,y-5,3,1),rect(l,x+5,y-5,1,4),rect(l,x+3,y-2,3,1)},BLUE,{tidy:!1}),part(d,l=>rect(l,x-3,y-7,7,8),BLUE,{tidy:!1}),rect(d,x-2,y-7,5,1,"#7a4a2a")},fish:(d,x,y)=>{part(d,l=>{ell(l,
x,y-2,4,2.2),poly(l,[[x+3,y-2],[x+7,y-5],[x+7,y+1]])},BLUE,{tidy:!1}),put(d,x-2,y-2,INK)},gift:(d,x,y)=>{part(d,l=>rect(l,x-5,y-8,11,9),REDS,{tidy:!1}),rect(d,x-5,y-9,11,2,REDS[2]),
rect(d,x,y-9,2,10,GOLD[1]),part(d,l=>{rect(l,x-3,y-12,3,2),rect(l,x+2,y-12,3,2)},GOLD,{tidy:!1})},egg:(d,x,y,gold)=>part(d,l=>ell(l,x,y-3.4,3.4,4.2),gold?GOLD:["#c9b79a","#f4e7d0",
"#ffffff"]),ball:(d,x,y,a2=0)=>part(d,l=>{let[u,v]=at(x,y-4);for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)i*i+j*j<=20&&raw(l,u+i,v+j,i*i+j*j<2?GOLD[1]:["#d62f3f","#ffffff"][Math.floor(
((Math.atan2(j,i)-a2)/TAU%1+2)*6)%2])},REDS,{tidy:!1}),note:(d,x,y)=>{part(d,l=>rect(l,x-4,y-9,9,10),["#d9cfae",PAPER,WHITE],{tidy:!1});for(let i=0;i<3;i++)rect(d,x-2,y-7+i*2,i===2?
3:5,1,"#8f8bb8")},sock:(d,x,y)=>{part(d,l=>{rect(l,x-1,y-9,4,7),rect(l,x-4,y-3,7,4)},BLUE,{tidy:!1}),rect(d,x-1,y-9,4,2,WHITE),rect(d,x-1,y-6,4,1,WHITE)},key:(d,x,y)=>part(d,l=>{ell(
l,x,y-7,2.6,2.6),rect(l,x,y-5,2,6),rect(l,x+2,y-1,2,1),rect(l,x+2,y-3,1,1)},GOLD,{tidy:!1}),shoe:(d,x,y)=>{part(d,l=>{rect(l,x,y-7,5,6),rect(l,x-5,y-3,10,3)},["#5a3fa8","#8b62e0","\
#b496f5"],{tidy:!1}),rect(d,x-5,y,10,1,WHITE)}},laptop=(d,x,y,k,f,glow)=>{part(d,l=>rect(l,x,y-1,16,2),GREY,{tidy:!1});let a2=lerp3(0,104,k)*DEG,c=Math.cos(a2),s=-Math.sin(a2),n=12;
if(part(d,l=>{for(let i=0;i<=n;i++)rect(l,x+1+c*i,y-2+s*i,2,1)},["#3c3e4c","#5a5b67","#8a8c9c"],{tidy:!1}),glow&&k>.9)for(let i=2;i<11;i++)put(d,x+3+c*i,y-2+s*i,(f+i)%12<6?"#8fd6ff":
"#5b9bec")},book=(d,x,y,k,f)=>{if(k<1){let a2=Math.PI*ease2(k),u=Math.cos(a2)*12,v=Math.sin(a2)*8,C=["#5a3fa8","#8b62e0","#b496f5"];part(d,l=>rect(l,x-1,y-7+3,13,5),C,{tidy:!1}),rect(
d,x+1,y-7+2,10,5,PAPER);for(let i=0;i<2;i++)rect(d,x+3,y-7+3+i*2,6,1,"#a9a3c9");Math.abs(u)<1.5?part(d,l=>line(l,x,y-1,x,y-7-v+3,1,2),C,{tidy:!1}):(part(d,l=>poly(l,[[x,y-7+3],[x+u,
y-7+3-v],[x+u,y+.9-v],[x,y+.9]]),C,{tidy:!1}),u<0?poly(d,[[x-1,y-7+2],[x+u+2,y-7+2-v],[x+u+2,y-.1-v],[x-1,y-.1]],PAPER):k<.3&&rect(d,x+4,y-7+5-v,5,1,GOLD[1]));return}part(d,l=>{poly(
l,[[x-11-1,y-7+3],[x+11+2,y-7+3],[x+11+1,y+.9],[x-11,y+.9]])},["#5a3fa8","#8b62e0","#8b62e0"],{tidy:!1});for(let s of[-1,1]){let a2=x+(s<0?-10:1);rect(d,a2,y-7+2-(k>.8?1:0),10,5,PAPER);
for(let i=0;i<2;i++)rect(d,a2+2,y-7+3+i*2,6,1,"#a9a3c9")}line(d,x,y-7+2,x,y,"#5a3fa8");let p=f%24/9;if(k>.95&&p<1){let a2=Math.PI*p,u=Math.cos(a2)*9,v=Math.sin(a2)*6;poly(d,[[x,y-7+
1],[x+u,y-7+1-v],[x+u,y-1-v],[x,y-1]],WHITE),line(d,x+u,y-7+1-v,x+u,y-2-v,INK)}},flame=(d,f,x,y,h=9,w=4)=>{let s=(n,o)=>Math.sin(TAU*(f*n/24+o));part(d,l=>blob(l,[[x-w,y-2],[x-w*.8,
y-h*.5],[x-1+s(3,.2),y-h-s(2,0)],[x+w*.7,y-h*.55],[x+w,y-2],[x,y+.9]]),["#dc3a1a","#ff7a1f","#ffb545"],{ink:null}),blob(d,[[x-w*.5,y-1],[x+s(2,.4)*.6,y-h*.6-s(3,.1)],[x+w*.5,y-1],[
x,y+.9]],"#ffe08a")},bitten=(d,item,x,y,left)=>{if(left<=0)return;if(left>=1)return ITEMS[item](d,x,y);let t=layer();ITEMS[item](t,x,y);let a2=104,b=0;for(let i=0;i<t.length;i++)t[i]&&
(a2=Math.min(a2,i%104),b=Math.max(b,i%104));let lim=v=>Math.round(lerp3(a2,b+1,left))-[0,1,2,1,0][v%5];for(let i=0;i<t.length;i++){let u=i%104,v=i/104|0,l=lim(v);t[i]&&u<=l&&(d[i]=
u===l?INK:t[i])}},ID="bruno",NAME="Bruno",SHADE=38,WIDE=22,PULL=36,SLOTS2={head:["yuzu","winter","santa","straw","towel","flowers","party","tophat","cowboy","crown"],neck:["bow","s\
carf","lei","bandana","bell"],full:["iron","frog"]},OUTFITS=["plain",...SLOTS2.neck,...SLOTS2.head,...SLOTS2.full],wears=o=>(o?.outfit||"plain").split("+"),hatOf=o=>wears(o).find(k=>SLOTS2.
head.includes(k)),COLOURS2={brown:[["#96593a","#bf8049","#e3b173"],["#6b3d33","#885038"],["#54302f","#6d4038","#865444"],["#e09a2b","#ffd04f","#fff0a0"]],sand:[["#b08a5a","#dcb985",
"#f6dfb4"],["#8a6844","#b08a5a"],["#6b4c3a","#8a6650","#a88068"],["#3f87c4","#6cbcf0","#c3e6ff"]],cocoa:[["#4b2e2a","#6e463b","#976655"],["#38211f","#4b2e2a"],["#2b1a1c","#3d2627",
"#573838"],["#c4c9dc","#ffffff","#ffffff"]],slate:[["#565c74","#7d859e","#adb5c9"],["#40455a","#565c74"],["#33374a","#474c62","#62687f"],["#b8344a","#f0616a","#ffb0ac"]],mint:[["#5\
f9c86","#93cbb1","#cdeedd"],["#467a69","#5f9c86"],["#37604f","#4d7f6b","#6fa38d"],["#d27a2b","#ff9f4a","#ffd0a0"]],snow:[["#b9c0d6","#eef1f9","#ffffff"],["#939bb8","#b9c0d6"],["#6f\
7794","#98a0bc","#c0c7dc"],["#8c5bd0","#b98af0","#e2ccff"]],rose:[["#b8687c","#e594a2","#ffc6cb"],["#8f4c62","#b8687c"],["#74394f","#934f65","#b0697c"],["#4a9a62","#7fd08c","#cdf5c\
9"]]},SUIT=[[["#8e1f2d","#cf3344","#f07a78"],["#6e1a2a","#8e1f2d"],["#b57614","#f2b436","#ffe08a"],["#a81b2c","#e04a50","#ff9a8c"]]][0],FROG=[["#3f8a4c","#66bd62","#b0e694"],["#2f6\
a3d","#3f8a4c"]],HATTER=["#211f33","#3a3856","#66638c"],REST={dx:0,dy:0,rot:0,zoom:1,by:0,lean:0,sq:0,hx:0,hy:0,ha:0,face:1,open:0,chew:0,ear:0,lx:0,ly:0,f1x:0,f1y:0,f2x:0,f2y:0,f3x:0,
f3y:0,f4x:0,f4y:0,back:0,free:0,bx:27,by2:20,up:0,bf:1,ba:0,flap:0,bo:0},HIP=[50,47],hips=(P,x,y)=>{let c=Math.cos(P.lean*DEG),s=Math.sin(P.lean*DEG),u=x-HIP[0],v=y-HIP[1];return[HIP[0]+
u*c-v*s,HIP[1]+u*s+v*c+P.by]},inAll=(P,fn)=>inFrame(P.dx,P.dy,P.rot,38,43,fn),inBody=(P,fn)=>inFrame(0,P.by,P.lean*DEG,...HIP,fn),inHead=(P,fn)=>{let[x,y]=hips(P,32,32);inFrame(P.hx+
x-32,P.hy+y-32,P.ha*DEG,30,34,fn)},spot=(P,x,y)=>{let r2;return still(()=>inAll(P,()=>inHead(P,()=>{r2=at(x,y)}))),r2},tip=P=>spot(P,Math.abs(P.face)<.45?26:28-18*Math.sign(P.face),
38),hatted=o=>!!hatOf(o)||wears(o).includes("frog"),perch=(P,o)=>{let h=spot(P,27,20),k=hatted(o)?1:P.back,b;return still(()=>inAll(P,()=>inBody(P,()=>{b=at(50,27+P.sq)}))),[lerp3(
h[0],b[0],k),lerp3(h[1],b[1],k)]},birdAt=(P,o)=>{let[x,y]=perch(P,o);return[lerp3(x,P.bx,P.free),lerp3(y,P.by2,P.free)-P.up-(hatted(o)&&P.free>0&&P.free<1&&P.bx<34?24*Math.sin(Math.
PI*P.free):0)]},MINI={santa:[["..hrr.",".hrrrw","wwwww."],{h:REDS[2],r:REDS[1],w:WHITE}],winter:[["..ww..",".pppp.","vvvvvv"],{w:WHITE,p:"#8b62e0",v:"#b496f5"}],yuzu:[["..g..",".oo\
o.","ooooo",".ooo."],{g:"#46b06a",o:"#ffb02e"}],straw:[["..sss..","..rrr..","lssssss"],{l:"#ffe9a8",s:"#f0c869",r:"#e8505b"}],towel:[[".wwww.","wbwwww"],{w:WHITE,b:"#6fa0ea"}],flowers:[
[".p..y.","pwpyoy",".pggy."],{p:"#ff9db0",w:WHITE,y:"#ffe08a",o:"#f78f35",g:"#46b06a"}],tophat:[[".kkkk.",".kkkk.",".rrrr.","kkkkkk"],{k:HATTER[1],r:REDS[1]}],cowboy:[["..bb.b..","\
..bbbb..","b.rrrr.b",".bbbbbb."],{b:"#a8693e",r:REDS[1]}],crown:[["y.y.y","yyyyy","yryby"],{y:GOLD[1],r:"#e8505b",b:"#4aa3e8"}],frog:[["ww..ww","wk..wk","gggggg","gggggg"],{w:WHITE,
k:INK,g:FROG[0][1]}],party:[["..w..","..p..",".yyy.","ppppp"],{w:WHITE,p:"#5fb8e8",y:GOLD[1]}]},birdie=(to,x,y,ramp2,o={})=>still(()=>inFrame(x,y,o.a||0,0,-4,()=>{let d=layer(),rim=mix(
ramp2[0],INK,.4),s=(o.f??1)<0?-1:1,X=i=>s>0?i:2-i,p=l=>l.map(([i,j])=>[X(i),j]),w=clamp2(o.flap||0,0,1.2),e2=o.eye||"open",ex=s>0?-3:3,b=clamp2(o.open||0);o.air&&part(d,l=>{rect(l,
X(1),0,1,3),rect(l,X(4),0,1,3)},["#f0703a"],{tidy:!1});let open=w>.15||o.air&&w>0,lift=clamp2((w-.15)/.85),turn=(o.air?lerp3(58,-58,lift):lerp3(0,-58,lift))*DEG,wing=(l,x2,y2,len,wide)=>{
let c=Math.cos(turn),z=Math.sin(turn),q=(u,v)=>[x2+u*c-v*z,y2+u*z+v*c];blob(l,p([q(-1,-wide/2),q(len*.55,-wide/2-.3),q(len,-.4),q(len*.7,wide/2),q(0,wide/2)]))};if(open&&turn<-.35&&
part(d,l=>wing(l,3,-7,5,2.4),[ramp2[0],mix(ramp2[0],ramp2[1],.5)],{n:1}),part(d,l=>blob(l,p([[-5,-7],[-1,-10],[3,-8],[7,-7],[9,-8],[8,-3],[3,0],[-3,-1]])),ramp2,{n:2}),b>.3?(poly(d,
p([[-9,-8],[-5,-8],[-5,-5.6]]),"#f0703a"),poly(d,p([[-8,-3],[-5,-5],[-4.6,-3]]),"#d2502a")):poly(d,p([[-9,-5.6],[-5,-7],[-5,-4]]),"#f0703a"),wears(o).includes("iron"))part(d,l=>rect(
l,Math.min(X(-5),X(-1)),-8,5,4),[GOLD[1]],{ink:null}),rect(d,ex,-7,2,e2==="shut"||e2==="happy"?1:2,"#dffaff");else if(e2==="shut")rect(d,ex,-6,2,1,INK);else if(e2==="happy")rect(d,
ex-1,-6,1,1,INK),rect(d,ex,-7,2,1,INK),rect(d,ex+2,-6,1,1,INK);else if(e2==="mad")rect(d,ex,-6,2,2,INK),line(d,ex-1+(s<0?3:0),-7,ex+2-(s<0?3:0),-9,INK);else if(e2==="x")for(let[i,j]of[
[-1,-8],[1,-8],[0,-7],[-1,-6],[1,-6]])put(d,ex+i,j,INK);else e2==="wide"&&part(d,l=>ell(l,ex+.5,-6.5,2.2,2.2),[WHITE],{tidy:!1}),rect(d,ex,-7,2,2,INK),e2!=="wide"&&put(d,ex,-7,WHITE);
o.shades&&(line(d,X(-6),-8,X(4),-8,INK),rect(d,Math.min(X(-5),X(-1)),-8,5,3,INK)),part(d,l=>open?wing(l,3.6,-4.8,6.6,3.6):blob(l,p([[1,-6],[6,-5.6],[5,-2.4],[1,-2.6]])),[ramp2[0],mix(
ramp2[0],ramp2[1],.6)],{n:1,ink:rim});let m=MINI[wears(o).includes("frog")?"frog":hatOf(o)];m&&inked(d,X(-4)-(s<0?m[0][0].length-1:0),-9-m[0].length+1,m[0],m[1],s<0),d.forEach((c,i)=>{
c&&(to[i]=c===rim&&[1,-1,104,-104].some(k=>!d[i+k])?INK:c)})})),foot=(d,P,x,w,u,v,ramp2,dk,iron)=>{let[tx,ty]=hips(P,x+w/2,47.4),X=x+u,Y=v,t=Math.min(52.4+Math.min(0,v),ty),a2=tx-w/
2;if(part(d,l=>blob(l,[[a2,t],[a2+w,t],[X+w,53+Y],[X+w-1,55.9+Y],[X-2,55.9+Y],[X-2,53.4+Y]]),iron?ramp2.length>2?["#b57614","#f2b436","#ffe08a"]:["#8a5a12","#b57614"]:ramp2,{n:2}),
iron)part(d,l=>blob(l,[[X-1.6,52.4+Y],[X+w,52+Y],[X+w,53.4+Y],[X+w-1,55.9+Y],[X-2,55.9+Y],[X-2.4,54+Y]]),ramp2,{tidy:!1});else for(let i of[-1,1])line(d,X+i,54+Y,X+i,55+Y,dk)};function figure(d,P,o={}){
for(let k of["dx","dy","hx","hy","by","sq"])P[k]=Math.round(P[k]);P.rot===0&&P.dy===0&&(P.hy=Math.min(P.hy,12-Math.max(0,P.by)));let on=wears(o),iron=on.includes("iron"),own2=COLOURS2[o.
colour]||COLOURS2.brown,frog2=on.includes("frog"),C=iron?SUIT:frog2?[...FROG,own2[2],own2[3]]:own2,[B,N2,MZ,BIRD]=C,DK=frog2?FROG[1][0]:MZ[0],flying=P.free>.1||P.up>1,bird=()=>{if(P.
nobird)return;let[x,y]=birdAt(P,o);birdie(d,x,y,BIRD,{a:P.ba*DEG+(P.free>.5?0:P.rot),f:P.bf,flap:P.flap,open:P.bo,eye:P.beye||(P.eye==="shut"&&!flying?"shut":"open"),outfit:o.outfit,
air:flying,shades:P.birdshades})};P.bz==="under"&&bird(),inAll(P,()=>{foot(d,P,33,5,P.f3x,P.f3y,N2,DK,iron),foot(d,P,52,5,P.f4x,P.f4y,N2,DK,iron),o.behind?.(d);let q=P.sq;inBody(P,
()=>part(d,l=>blob(l,[[26,31+q],[37,26+q],[50,26+q],[59,33+q],[60+q*.5,43],[56,50],[44,52],[31,51],[27,44]]),B,{n:3})),foot(d,P,27,6,P.f1x,P.f1y,B,DK,iron),foot(d,P,46,6,P.f2x,P.f2y,
B,DK,iron),iron?inBody(P,()=>{line(d,47,27+q,45,33+q,B[0]),line(d,45,33+q,45,41,B[0]),line(d,45,41,41,45,B[0]);for(let[x,y,n]of[[50,33,5],[51,36,4],[52,39,3]])rect(d,x,y+q,n,1,GOLD[1])}):
inBody(P,()=>{for(let[x,y]of[[49,36+q],[53,42],[45,43]]){let[u,v]=[x,y];rect(d,u,v,2,1,B[0]),rect(d,u+1,v+1,2,1,B[0])}}),inBody(P,()=>{if(on.includes("scarf")&&scarf(d,P,q),(on.includes(
"bell")||on.includes("bandana"))&&part(d,l=>blob(l,[[37,24+q],[41,26+q],[43,33],[41,41],[36,46],[30,48.6],[29,46],[36,42]]),REDS,{n:1}),frog2)for(let[x,y,n]of[[49,32+q,3],[54,38,2],
[47,41,2]])ell(d,x,y,n*.8,n*.6,FROG[0][0]);if(on.includes("lei"))for(let[i,[x,y]]of[[39,25],[41.4,29.4],[42,34.4],[41,39.4],[38,43.6],[33.6,46.4],[29,47.4]].entries())part(d,l=>ell(
l,x,y+q*(i<3),2.6,2.6),[["#d9557c","#ff8fab","#ffd0dc"],["#c98a1b","#ffd95e","#fff2ad"],["#b9c0d6","#ffffff","#ffffff"]][i%3],{tidy:!1}),put(d,x,y+q*(i<3),i%3===1?"#d2601f":GOLD[1]);
iron&&(part(d,l=>ell(l,31.4,46.4,3.6,3.4),GOLD,{tidy:!1}),part(d,l=>ell(l,31.4,46.4,2,2),["#6fd3f2","#dffaff","#ffffff"],{ink:null,tidy:!1}))}),P.over?.(d),inHead(P,()=>head(d,P,o,
frog2?own2:C)),on.includes("bandana")&&inBody(P,()=>{let x=31+P.hx*.3,y=Math.min(47,43.6+Math.max(0,P.hy)*.4),v=-P.vx,low=z=>P.rot||P.dy?z:Math.min(z,54.8-P.by);part(d,l=>poly(l,[[
x-6,y+1],[x,y],[x+8,y-2],[x+5,y+4],[x+v,low(y+9)],[x-3+v*.5,low(y+5.6)]]),REDS,{n:2});for(let[a2,b]of[[-2,3],[2,2],[0,6],[5,0]])low(y+b+1)===y+b+1&&put(d,x+a2+v*b/9,y+b,WHITE)}),on.
includes("bell")&&inBody(P,()=>{let x=30+P.hx*.3,y=Math.min(50,47.4+Math.max(0,P.hy)*.5);part(d,l=>ell(l,x-P.vx*.4,y,3.4,3.4),GOLD,{n:2}),line(d,x-2-P.vx*.4,y,x+2-P.vx*.4,y,GOLD[0]),
rect(d,x-P.vx*.4,y+1,1,2,INK)}),on.includes("bow")&&inBody(P,()=>{let x=29+P.hx*.3,y=Math.min(49,46.6+Math.max(0,P.hy)*.5);for(let k of[-1,1])part(d,l=>blob(l,[[x,y],[x+k*6,y-3.8],
[x+k*7,y],[x+k*6,y+3.8]]),GREEN);part(d,l=>ell(l,x,y,2,2.2),GREEN,{tidy:!1})})}),P.bz!=="under"&&bird()}let FLAT=1,crown=l=>l.map(([x,y])=>[x,y>18?y:18-(18-y)*FLAT]),HAY=["#c08f3a",
"#f0c869","#ffe9a8"],scarf=(d,P,q)=>{let c=["#2f7f8c","#4fb3bf","#a4e4e6"],low=v=>P.rot||P.dy?v:Math.min(v,54.8-P.by);part(d,l=>blob(l,[[37,40],[43,39],[45-P.vx,low(50)],[44-P.vx,low(
54)],[38-P.vx,low(54)],[38,46]]),c,{n:2}),line(d,39-P.vx,low(52),44-P.vx,low(52),WHITE),part(d,l=>blob(l,[[33,23+q],[40,24+q],[44,30+q],[44,38],[39,45],[31,49],[25,47],[30,36]]),c,
{n:2});for(let[a2,b]of[[41,28],[42,36],[37,44]])line(d,a2-2,b,a2+2,b+(b>40?2:-1),WHITE)},HAT={santa:(d,X)=>{part(d,l=>blob(l,crown([[19,20],[20,13],[26,8],[32,9.4],[36,13],[37,16],
[33,14.6],[32,19]]).map(([x,y])=>[X(x),y])),REDS,{n:2}),part(d,l=>blob(l,[[17,19.6],[25,17],[32,17.6],[32.6,21.4],[25,21.6],[18,23.6]].map(([x,y])=>[X(x),y])),FUR),part(d,l=>ell(l,
X(36.5),17.5,2.8,2.8),FUR,{tidy:!1})},winter:(d,X,front)=>{let a2=front?0:-9*DEG,c=Math.cos(a2),z=Math.sin(a2),w=front?.9:1,p=l=>l.map(([u,v])=>[X(24.6+u*w*c-v*z),22.6+u*w*z+v*c]),
up=v=>v*FLAT,[px,py]=p([[1,up(-11.8)]])[0];if(part(d,l=>ell(l,px,py,3,2.8),FUR,{tidy:!1}),part(d,l=>blob(l,p([[-8.4,1],[-8.2,up(-5)],[-5.6,up(-8.8)],[.6,up(-10.2)],[6.2,up(-8.6)],[
8.8,up(-4.6)],[9,1]])),["#5a3fa8","#8b62e0","#b496f5"],{n:2}),FLAT>.8)for(let u=-6;u<7;u++){let[x,y]=p([[u,-5.6-(u%2+2)%2]])[0];put(d,x,y,GOLD[1])}part(d,l=>blob(l,p([[-9,-2.2],[-4,
-3],[4,-3],[9.4,-2.2],[9.6,1.6],[4,2],[-4,2],[-9,2]])),["#8b62e0","#b496f5","#d6c6ff"],{tidy:!1});for(let u=-6.5;u<9;u+=3){let[x,y]=p([[u,-1]])[0];rect(d,x,y,1,2,"#8b62e0")}},straw:(d,X)=>{
part(d,l=>ell(l,X(26),14+(1-FLAT)*4,7,5.6*FLAT),HAY,{n:2}),rect(d,Math.min(X(19.6),X(32.4)),16,14,2,REDS[1]),part(d,l=>blob(l,[[12,19],[19,17.4],[27,17],[34,17.4],[41,18.6],[38,21],
[27,21.4],[15,21.6]].map(([x,y])=>[X(x),y])),HAY)},towel:(d,X)=>{part(d,l=>poly(l,[[17.6,17],[34,14.6],[35,20.6],[18.6,23]].map(([x,y])=>[X(x),y])),["#b9c0d6","#f4f6fc","#ffffff"]),
line(d,X(18.6),19.6,X(33.6),17.4,"#b9c0d6");for(let x of[21,23])line(d,X(x),17.4-(x-21)*.1,X(x+.8),21.4,"#6fa0ea")},flowers:(d,X)=>{line(d,X(17),23,X(35),19.6,GREEN[1],2);for(let[i,
[x,y]]of[[17.6,22.4],[22.4,20.2],[27.4,18.8],[32.6,19]].entries())part(d,l=>ell(l,X(x),y,2.7,2.6),[["#d9557c","#ff8fab","#ffd0dc"],["#b9c0d6","#ffffff","#ffffff"],["#c98a1b","#ffd9\
5e","#fff2ad"],["#7a55c8","#b496f5","#dccbff"]][i],{tidy:!1}),rect(d,X(x),y,1,1,i===2?"#d2601f":GOLD[1])},party:(d,X)=>{let t=20-15*FLAT;part(d,l=>poly(l,[[20,21.6],[33,19.6],[26.6,
t]].map(([x,y])=>[X(x),y])),["#c23f80","#e85fa0","#ff9cc8"],{n:2}),line(d,X(22),17.4,X(31),16,GOLD[1]),line(d,X(24),13,X(29),12.4,"#5fb8e8"),part(d,l=>ell(l,X(26.6),t,2.4,2.4),[GOLD[0],
GOLD[1],GOLD[2]],{tidy:!1})},tophat:(d,X)=>{let t=y=>17-(17-y)*FLAT,p=l=>l.map(([x,y])=>[X(x),y]);part(d,l=>poly(l,p([[19.6,18.6],[18.4,t(6)],[32.4,t(4.4)],[32.6,17.2]])),HATTER,{n:2}),
part(d,l=>poly(l,p([[19.4,18.6],[19,t(14.4)],[32.6,t(13)],[32.6,17.2]])),REDS,{ink:null,tidy:!1}),part(d,l=>blob(l,p([[12.6,19],[19,18.4],[27,17.4],[34,16.4],[40,16.4],[38,19.6],[27,
21],[15,22]])),HATTER)},cowboy:(d,X)=>{let t=y=>18-(18-y)*FLAT,c=["#7a4a2e","#a8693e","#d79a62"],p=l=>l.map(([x,y])=>[X(x),y]);part(d,l=>blob(l,p([[19,20],[19.4,t(12)],[22.4,t(8.4)],
[26,t(10.4)],[29.6,t(7.4)],[33,t(10.4)],[33.6,18.6]])),c,{n:2}),part(d,l=>poly(l,p([[19,19.6],[19,16.4],[33.4,14.8],[33.6,18]])),REDS,{ink:null,tidy:!1}),part(d,l=>blob(l,p([[9.6,16],
[14,19],[20,19.6],[27,19],[34,18],[39,16.4],[42.6,12.6],[41,18],[35,21.4],[27,22.6],[16,23],[11,20.4]])),c)},crown:(d,X)=>{let t=y=>20-(20-y)*FLAT,p=l=>l.map(([x,y])=>[X(x),y]);part(
d,l=>poly(l,p([[18.4,22.6],[17,t(12.6)],[21.6,t(16.4)],[25.4,t(9.6)],[29.4,t(15.4)],[35,t(10.4)],[34.6,20.4]])),GOLD,{n:2});for(let[x,y,c]of[[21,19.6,"#e8505b"],[26,19,"#4aa3e8"],[
31,18.4,"#e8505b"]])rect(d,X(x),y,2,2,c)},yuzu:(d,X)=>{part(d,l=>ell(l,X(25),15.6,5.2,4.8),["#d9821e","#ffb02e","#ffd98a"],{n:2}),part(d,l=>blob(l,[[X(25),11],[X(29),7.6],[X(31),10],
[X(27),11.6]]),GREEN,{tidy:!1})}};function head(d,P,o,[B,N2,MZ]){let fc=P.face,front=Math.abs(fc)<.45,s=fc<0?-1:1,X=x=>s>0?x:56-x,b=clamp2(P.open),e2=P.eye||"calm",DK=MZ[0],skin=mix(
B[0],B[1],.45),T=l=>l.map(([x,y])=>[X(x),y]),R=(x,y,w,h,c)=>rect(d,s>0?x:X(x)-w+1,y,w,h,c),ear=Math.round(P.ear),lx2=clamp2(Math.round(P.lx),-1,1)*s,ly=clamp2(Math.round(P.ly),-1,1),
hat=P.nohat?null:HAT[hatOf(o)],iron=wears(o).includes("iron");if(front){for(let x of[18.4,34.6])part(d,l=>ell(l,x,21+(x>30?ear:0),2.8,3.2),B);if(b>.1&&part(d,l=>blob(l,[[20,37],[33,
37],[32.6,42+b*3],[30,44+b*4],[26.5,44.6+b*4],[23,44+b*4],[20.4,42+b*3]]),B,{n:2}),part(d,l=>blob(l,[[15.6,27],[20,21.4],[26.5,20],[33,21.4],[37.4,27],[38,36],[34,43-(b>.1)],[26.5,
44.6-(b>.1)*4],[19,43-(b>.1)],[15,36]]),B,{n:3}),part(d,l=>blob(l,[[19,30.6],[26.5,28.4],[34,30.6],[35,36],[31,39.4],[26.5,40],[22,39.4],[18,36]]),MZ,{ink:null}),rect(d,22,32,2,2,INK),
rect(d,29,32,2,2,INK),b>.1){let y=41+b*4;part(d,l=>blob(l,[[22.6,39],[30.4,39],[30,y-1],[28,y],[25,y],[23,y-1]]),["#5c1f2e"],{tidy:!1}),b>.4&&(rect(d,25,y-2,4,2,"#f08a92"),rect(d,25,
39,2,2,WHITE),rect(d,27,39,2,2,WHITE),rect(d,27,40,1,1,"#c9cbe6"))}else rect(d,26,35,1,3,INK),rect(d,22+Math.round(P.chew),38,9,1,INK);for(let[x,k]of[[17,1],[31,-1]])eye(d,x,28,e2,
lx2*s,ly,1,skin,4);iron&&visor(d,e2,b,P),P.shades&&shades(d,P.shades,15,38,27)}else{if(wears(o).includes("frog")||part(d,l=>ell(l,X(25.5),20.5+(ear<0?1:0),2.6,3),[N2[0],N2[1]]),b>.1&&
part(d,l=>blob(l,T([[26,38],[28,42],[23,44+b*2.4],[16,43.6+b*4],[12.6,42.6+b*4],[12,40.4+b*4],[18,39+b*2]])),B,{n:2}),part(d,l=>blob(l,T([[13,26],[20,22],[29,20],[37,23],[39.6,31],
[37.6,40],[30,44],[b>.1?22:19,44-(b>.1?3:0)],[11,42-(b>.1?3:0)],[9,34]])),B,{n:3}),part(d,l=>ell(l,X(34.5),21.5+ear,3,3.3),B),R(34,21+ear,1,2,DK),part(d,l=>blob(l,T([[10,29],[14,26],
[18,28],[19,34],[16,40-(b>.1?2:0)],[11,40-(b>.1?2:0)],[9,35]])),MZ,{ink:null}),R(11,30,2,2,INK),R(16,30,2,2,INK),b>.1)part(d,l=>poly(l,T([[11,39],[24.6,39],[21,40+b*2.4],[13.4,40+b*
4]])),["#5c1f2e"],{tidy:!1}),b>.4&&(line(d,X(14.6),39.4+b*3.4,X(20),39+b*2.6,"#f08a92",1),R(11,39,2,2,WHITE)),o.held?.(d);else{o.held?.(d);let c=Math.round(P.chew);R(10+c,38+(c>0?1:
0),12,1,INK),P.cheek&&(ell(d,X(24.5),40,2.8,2.2,B[0]),ell(d,X(24),39.4,2.6,2,B[1]))}iron?mask(d,T,R,e2,b,P):(eye(d,24,30,e2,lx2,ly,s,skin,6,X),R(25,36,4,1,"#e8907a")),P.shades&&shades(
d,P.shades,X(s>0?18:36),X(s>0?36:18),29)}wears(o).includes("frog")&&hood(d,X,front,e2,ear),FLAT=Math.max(.35,1-.65*Math.max(clamp2(-M[0]),P.wig?1:0)),hat?.(d,front?x=>x+1.5:X,front),
P.wig?.(d,X,front),o.onHead?.(d,X)}let hood=(d,X,front,e2,ear)=>{let p=l=>l.map(([x,y])=>[X(x),y]),eyes=front?[[18.6,19.4],[34.6,19.4]]:[[21,19.6],[33.4,18.6]];part(d,l=>{front?blob(
l,[[12.6,36],[12.4,27],[18,20],[26.5,18.4],[35,20],[40.6,27],[40.4,36],[35,43.6],[37,38],[37.4,32],[36.4,26.6],[31,24.6],[26.5,24.2],[22,24.6],[16.6,26.6],[15.6,32],[16,38],[18,43.6]]):
blob(l,p([[14.4,26.4],[20,20.4],[29,18.4],[37.6,21.6],[40.8,31],[38.6,40.6],[31,45],[24,45.2],[28.6,42],[32.4,37],[33,31],[30,27],[24,25.6]]))},FROG[0],{n:2});for(let[x,y]of eyes){
part(d,l=>ell(l,X(x),y+ear*.5,3.6,3.6),FROG[0],{tidy:!1});let u=X(x);e2==="shut"||e2==="happy"?rect(d,u-1,y,4,1,INK):(ell(d,u,y,2.2,2.2,WHITE),rect(d,u-(front||X(0)?0:1),y,2,2,INK))}},
visor=(d,e2,b,P)=>{let G=["#b57614","#f2b436","#ffe08a"],u=b>.1,shut=e2==="shut"||e2==="happy",h=shut?1:e2==="wide"||e2==="open"?3:2;part(d,l=>blob(l,[[18,27],[21,24],[26.5,25.4],[
32,24],[35,27],[35.4,35],[32,u?38:41.4],[26.5,u?38.6:42.4],[21,u?38:41.4],[17.6,35]]),G,{ink:"#6e1a2a",n:2});for(let x of[19,29])rect(d,x,28,6,1,"#7a4a10"),rect(d,x,29,6,h,e2==="x"?
"#7a4a10":"#dffaff");rect(d,24,34,1,1,"#7a4a10"),rect(d,29,34,1,1,"#7a4a10"),u||rect(d,22+Math.round(P.chew),38,10,1,"#7a4a10")},mask=(d,T,R,e2,b,P)=>{let u=b>.1,G=["#b57614","#f2b\
436","#ffe08a"],c=Math.round(P.chew);part(d,l=>blob(l,T([[10,29],[14.4,25],[21,23.2],[28,23.6],[31.6,27],[31,32.6],[27,36.4],[23.6,u?38:41.6],[17,u?38.6:42],[11,u?38:40.6],[9.2,35]])),
G,{ink:"#6e1a2a",n:2}),u||(R(10+c,38,12,1,"#7a4a10"),R(22+c,37,1,1,"#7a4a10")),R(11,31,2,1,"#7a4a10");let shut=e2==="shut"||e2==="happy";R(21,29,8,shut?1:e2==="wide"||e2==="open"?3:
2,e2==="x"?"#7a4a10":"#dffaff"),!shut&&e2!=="x"&&R(21,29,2,1,e2==="mad"||e2==="calm"?G[0]:"#dffaff"),R(20,28,9,1,"#7a4a10"),part(d,l=>rect(l,Math.min(T([[34,0]])[0][0],T([[36,0]])[0][0]),
31,3,3),[G[1]],{ink:"#6e1a2a",tidy:!1})},shades=(d,k,x0,x1,y)=>inFrame(0,-10*(1-k),0,0,0,()=>{let a2=Math.min(x0,x1),w=Math.abs(x1-x0);if(w>20)for(let x of[a2,a2+13])part(d,l=>poly(
l,[[x,y],[x+10,y],[x+8,y+5],[x+2,y+5]]),["#23253a","#3a3e5c","#9fd4ff"],{tidy:!1});else part(d,l=>poly(l,[[a2+2,y],[a2+13,y],[a2+11,y+5],[a2+4,y+5]]),["#23253a","#3a3e5c","#9fd4ff"],
{tidy:!1});line(d,a2,y,a2+w,y,INK)}),LEVEL=null;function eye(d,x,y,e2,lx2,ly,s,skin,w,X=a2=>a2){if(M!==LEVEL&&(M[1]||M[0]<0)&&(M[0]>.8||e2==="x")){let[u,v]=at(X(x+2),y);return still(
()=>{LEVEL=M;let U=Math.round(u),V=Math.round(v),z=s>0?1:-1;eye(d,0,V,e2,lx2,ly,s,skin,w,a2=>U+z*(a2-2))})}let R=(a2,b,n,h,c)=>rect(d,s>0?X(a2):X(a2)-n+1,b,n,h,c),m=w>5?0:-1;if(e2===
"calm")R(x,y-2,w,2,skin),R(x-1,y,w+1,1,INK),R(x+lx2,y+1,w-2,2,INK),R(x+lx2,y+1,2,1,WHITE);else if(e2==="open")R(x+lx2,y-2+ly,4,5,INK),R(x+lx2,y-2+ly,2,2,WHITE);else if(e2==="wide")
part(d,l=>ell(l,X(x+2),y,3.6,3.6),[WHITE],{tidy:!1}),R(x+1+lx2,y-1+ly,2,3,INK);else if(e2==="shut")R(x-1,y+1,w+1,1,INK),R(x,y-1,w-1,1,skin);else if(e2==="happy")R(x-1,y+1,1,1,INK),
R(x,y,1,1,INK),R(x+1,y-1,w-3+m+1,1,INK),R(x+w-2,y,1,1,INK),R(x+w-1,y+1,1,1,INK);else if(e2==="mad"){for(let i=0;i<6;i++)R(x-1+i,y+1-(i>>1),1,1,INK);R(x+1,y+2,3,2,INK)}else if(e2===
"sad"){for(let i=0;i<6;i++)R(x-1+i,y-2+(i>>1),1,1,INK);R(x,y+1,3,2,INK)}else if(e2==="x")for(let[i,j]of[[0,-1],[3,-1],[1,0],[2,0],[1,1],[2,1],[0,2],[3,2]])R(x+i,y+j,1,1,INK)}let pull=(a2,k,P)=>{
let o=P.o||{},[hx,hy]=perch(P,o),[tx,ty]=a2.at,K=(...p)=>keys(k*100,...p),h=a2.high||12;P.free=1,P.flap=.5+.5*Math.sin(k*60),(k<.02||k>.98)&&(P.flap=0),P.bx=K([0,hx],[12,47],[46,47],
[60,lerp3(47,tx,.5)],[74,tx],[80,tx],[90,lerp3(tx,hx,.5)],[100,hx]);let T=hatted(o)?-9:2;P.by2=K([0,hy],[12,12],[24,46],[34,46],[50,12],[60,T],[66,T+4],[74,ty-h],[80,ty-h],[90,tx<34?
T:Math.min(hy,ty-h)-4],[100,hy]),P.bf=k>.02&&k<.13||k>.82&&k<.99?-1:1,P.bz=k>.14&&k<.42?"under":0,P.beye="open";let got=k>.3,down=k>=.78;return P.lx=k>.5?0:1,P.eye="calm",{x:down?tx:
P.bx,y:Math.min(ty,down?ty:P.by2+h),size:got?1:0,under:k<.42}},A={},add=(id,group,name,def)=>{A[id]={group,name,len:48,...def}},EGG="Easter eggs",stride=(k,v,n,lift,part2=.66)=>{k=
(k%n+n)%n;let h=n*part2;return k<h?[v*(k-h/2),0]:[v*h*(.5-ease2((k-h)/(n-h))),-lift*arc((k-h)/(n-h))]},step=(f,v,n,lift)=>{let[a2,b,c,e2]=[.25,0,.75,.5].map(o=>stride(f-o*n,v,n,lift));
return{f1x:a2[0],f1y:a2[1],f2x:b[0],f2y:b[1],f3x:c[0],f3y:c[1],f4x:e2[0],f4y:e2[1]}},gallop=(f,v,n,lift,m=1)=>{let[a2,b,c,e2]=[.52,.02,.44,-.06].map(o=>stride(f-o*n,v,n,lift,.4)),t=TAU*
(f/n-.2);return{f1x:a2[0]*m,f1y:a2[1]*m,f2x:b[0]*m,f2y:b[1]*m,f3x:c[0]*m,f3y:c[1]*m,f4x:e2[0]*m,f4y:e2[1]*m,lean:5*Math.cos(t)*m,dy:-Math.round(lift*.6*Math.max(0,Math.cos(2*t-Math.
PI)))*m}},breathe=f=>({sq:wave(f,2)>.3?1:0}),beat=f=>.55+.5*Math.sin(f*TAU/6),LIE={by:3,hy:5,f1x:-4,f3x:-4,f2x:-1,f4x:1},pose=(a2,k)=>Object.fromEntries(Object.entries(a2).map(([n,
v])=>[n,(REST[n]||0)+(v-(REST[n]||0))*k])),away2=(f,k,x,y,o={})=>({free:k,bx:x,by2:y,flap:k>.02&&(k<.98||o.fly)?beat(f):0,...o}),shout2=(d,x,y,t,k,c="#ffd166")=>grow(d,k,x+9,y+5,l=>part(
l,m=>word(m,x,y,t,1),[c,c,c],{tidy:!1})),note=(d,x,y,c)=>art(d,x,y,[".##",".#.",".#.","##.","##."],{"#":c}),notes=(d,f,x,y,n=2)=>{for(let i=0;i<n;i++){let k=(f+i*48/n)%48;k<34&&note(
d,x+(i%2?9:-7)*(.3+k/40)+2*Math.sin(k/5),y-k*.55,["#ffd166","#b496f5","#ff9db0"][i%3])}},chewing=f=>f%8<4?1:0,stalk=(d,f,P)=>{let[x,y]=tip(P),c=chewing(f);line(d,x,y,x-7,y+1-c*2,GREEN[1]),
line(d,x-7,y+1-c*2,x-9,y-2-c*2,GREEN[2]),line(d,x-6,y+1-c,x-9,y+3-c,GREEN[0])},PUPS=["brown","sand","slate","cocoa","rose"],PUP=[".....nn.oo......","...hhhhhoo......","..hooooooo.h\
hh..","mmmooooooohooooo","mmmokooooooooooo","mmmokooosooooooo","mmmoooossoooooos",".ooosssssoooooss","....ssooooooosss"],pup=(d,x,y,f=0,o={})=>still(()=>{let[B,N2,MZ]=COLOURS2[PUPS[o.
kind||0]],s=o.walk&&f%8<4?1:0;x=Math.round(x)-7,y=Math.round(y);let rows=PUP.slice();o.shut&&(rows[4]="mmmooooooooooooo",rows[5]="mmmkkooosooooooo"),o.open&&(rows[6]="mrroooossoooo\
oos");let t=y-(o.lie?8:10)-s;if(!o.lie)for(let[i,k]of[[4,s],[12,1-s]])part(d,l=>rect(l,x+i+(o.walk?k:0),y-1,3,2),[N2[1]],{tidy:!1});inked(d,x,t,rows,{n:N2[1],o:B[1],s:B[0],h:B[2],m:MZ[1],
k:INK,r:"#5c1f2e"}),o.gear?.(d,x+5,t)}),frog=(d,x,y,puff)=>{inked(d,x-6,y-7,["..gg...gg...",".gwkg.gwkg..",".ghhgghhgg..","ghgggggggggg","gkkkkkkkgggs",".ccccccgggss","..ccccgggss.",
".gg.gg..ggs."],{g:GREEN[1],h:GREEN[2],s:GREEN[0],w:WHITE,k:INK,c:"#cdf5c9"}),puff&&part(d,l=>ell(l,x-3,y-1,3.4,2.6),["#9fd9a0","#cdf5c9","#efffec"],{tidy:!1})},mirrored=(d,x,on,fn)=>{
if(!on)return fn(d);let t=layer(),c=Math.round(x)+16;fn(t);for(let y=0;y<80;y++)for(let q=0;q<104;q++){let v=t[y*104+q],m=2*c-q;v&&m>=0&&m<104&&(d[y*104+m]=v)}},pond=(d,k,top=48,f=0)=>{
if(k<=0)return d;let y0=lerp3(57,top,k),a2=lerp3(30,-14,k),b=lerp3(44,85,k),r2=4;for(let y=58;y<60;y++)for(let x=-16;x<88;x++){let i=(y+20)*104+x+16;d[i]?.length===7&&(d[i]=null)}for(let y=Math.
round(y0);y<=57;y++)for(let x=Math.round(a2);x<=b;x++){let e2=Math.min(x-a2,b-x),v=y-y0-(Math.sin(x/5+f/5)>.4?1:0),w=57-y;v<0||e2<3-v||e2<3-w||raw(d,x,y,v<1?"#c8ecff":v<2||(x*3+y*7+
(f>>3)*5)%41<3?"#7cc7ff":"#4a93dd")}return d};add("idle","Waiting","Stands there",{pose:f=>({track:1,...breathe(f),ear:f>19&&f<25?f%2?-1:1:0})}),add("sway","Waiting","The bird goes\
 for a walk",{len:96,pose:f=>{let m=f>8&&f<32||f>60&&f<84;return{...breathe(f),back:bump(f,8,32,60,84),up:m?3*Math.abs(Math.sin(f*TAU/12)):0,bf:f>8&&f<56?-1:1,ba:f>38&&f<50&&f%6<3?
-18:0,lx:m?1:0,ly:-1}}}),add("stare","Waiting","Looks at you",{len:96,pose:f=>{let k=bump(f,8,16,78,88);return{...breathe(f),face:1-k,eye:f>40&&f<45?"shut":"calm",chew:k>.9&&f%16<8?
1:0,ear:f>58&&f<64?f%2?-1:1:0}}}),add("preen","Small moments","The bird does his ears",{len:72,once:1,pose:f=>{let k=bump(f,4,10,56,64),n=k>.9&&f%6<3;return{bf:f>3&&f<64?-1:1,ba:26*
k+(n?14:0),ear:n?-1:0,eye:k>.5?"happy":"calm",beye:k>.5?"shut":"open",ha:-4*k}}}),add("yawn","Small moments","Yawns, and so does the bird",{len:64,once:1,pose:f=>{let k=bump(f,4,16,
28,38),b=bump(f,32,38,46,52);return{open:k,ha:10*k,hy:-1*k,eye:k>.3?"shut":"calm",bo:b,ba:14*b,beye:b>.3?"shut":"open"}}}),add("scratch","Small moments","Has a scratch",{len:56,once:1,
pose:f=>{let k=bump(f,4,12,40,50),s=k>.9?Math.sin(f*2):0;return{f2x:(-9+s)*k,f2y:(-9+2*s)*k,lean:5*k+s,ha:6*k,hx:2*k,eye:k>.5?"happy":"calm",up:k>.9?1+s:0,beye:k>.5?"wide":"open"}}}),
add("chirp","Small moments","The bird has a song",{pose:f=>({bo:f%12<7?1:0,ba:12*(f%12<7?1:0),beye:"happy",eye:"happy",ha:3*wave(f,2),ear:f%12<3?1:0}),fx:(d,f,P)=>{let[x,y]=birdAt(
P,P.o||{});notes(d,f,x-6,y-10)}}),add("butterfly","Small moments","A butterfly on his nose",{len:96,once:1,pose:f=>{let s=bump(f,28,32,66,70);return{eye:f>6&&f<84?"open":"calm",lx:f<
84?-1:0,ly:f<26||f>70?-1:0,ba:-14*bump(f,10,16,80,88),beye:"open",bo:f>44&&f<50?1:0,chew:0,ha:3*s}},fx:(d,f,P)=>{let[nx,ny]=spot(P,9,28),k=ramp(f,0,5)*(1-ramp(f,90,95)),a2=f/5,fly=[
-4+5*Math.sin(a2),6+4*Math.sin(a2*1.7)],s=bump(f,22,32,66,76),x=lerp3(fly[0],nx,s),y=lerp3(fly[1],ny-2,s),o=s>.95?f%24<18:f%6<3;k>.1&&inked(d,x-2,y-2,o?["##.##","#####",".#.#."]:["\
.#.#.",".###.",".#.#."],{"#":"#6cc4ec"})}}),add("stalk","Small moments","Chews on some grass",{len:96,pose:f=>({...breathe(f),chew:chewing(f),cheek:f%8<4?1:0,eye:f>60&&f<64?"shut":
"calm"}),held:stalk}),add("load","Loading a model","The bird does laps",{pose:(f,o)=>{let a2=TAU*f/24;return{free:1,bx:26+21*Math.cos(a2),by2:(hatted(o)?5:14)+5*Math.sin(a2),flap:beat(
f),bf:Math.sin(a2)>0?1:-1,bz:Math.sin(a2)<0?"under":0,lx:Math.cos(a2),ly:-1,eye:"open"}}}),add("warmup","Loading a model","Warms up",{pose:f=>{let s=wave(f,2);return{lean:5*s,f1y:Math.
min(0,-5*s),f3y:0,f2y:Math.min(0,4*s),by:0,hy:-s,ba:16*s,flap:Math.max(0,.9*Math.abs(s)),eye:"calm"}}});let dots=(d,f,x=48,y=-4)=>bubble(d,x,y,17,9,(x2,y2)=>{for(let i=0;i<3;i++)rect(
d,x2+3+i*4,y2+4-((f-i*4+48)%24<6?2:0),2,2,"#5b55a0")},1,0);add("think","Thinking","Has a thought",{pose:f=>({...breathe(f),ha:5,lx:1,ly:-1,bf:-1,eye:f>28&&f<31?"shut":"open"}),fx:(d,f)=>dots(
d,f)}),add("ponder","Thinking","Heads to one side",{len:96,pose:f=>{let s=flip(f,24,8);return{...breathe(f),ha:7*s,ba:20*s,eye:"calm",lx:s}}}),add("chew","Thinking","Chews it over",
{len:96,pose:f=>({...breathe(f),chew:chewing(f),cheek:f%8<4?1:0,ly:-1,lx:f%48<24?-1:1,eye:"open",ha:4}),held:stalk});let KEYS=[-1,5,2,7],typing=(f,n)=>{let i=Math.floor(f/n),g=f%n/
n,a2=KEYS[i%4],b=KEYS[(i+1)%4];return{free:1,bx:lerp3(a2,b,g),by2:53,up:6*arc(g),bf:b<a2?1:-1}};add("work","Writing the answer","The bird types",{bg:(d,f)=>laptop(d,-11,55,1,f,1),pose:f=>({
...breathe(f),...typing(f,6),lx:-1,ly:1,hy:2,ha:-4,eye:"calm"})}),add("rush","Writing the answer","The bird types faster",{bg:(d,f)=>{laptop(d,-11,55,1,f,1)},pose:f=>({...typing(f,
4),flap:beat(f),beye:"mad",lx:-1,ly:1,hy:2,ha:-4,eye:"open"}),fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f+i*3)%12;k<8&&raw(d,-6+i*37%13-k*.6,46-k*2,["#8fd6ff","#ffd166","#b496f5",WHITE][i])}}}),
add("scribe","Writing the answer","The bird takes notes",{bg:(d,f)=>{part(d,l=>poly(l,[[-13,55.9],[9,55.9],[12,51],[-10,51]]),["#d9cfae",PAPER,WHITE],{tidy:!1});let n=f/48*3;for(let i=0;i<
3;i++){let k=clamp2(n-i);k>0&&line(d,7-i,52+i,7-i-15*k,52+i,"#8f8bb8")}},pose:f=>{let n=f/16%1,i=Math.floor(f/16),t=n<.85?n/.85:1-(n-.85)/.15;return{...breathe(f),free:1,bx:17-15*t,
by2:53+i,up:Math.abs(Math.sin(f*1.2))*1.2,ba:-10,bf:1,lx:-1,ly:1,hy:1,eye:"calm"}},fx:(d,f,P)=>{let x=P.bx-9,y=P.by2-4;line(d,x-3,y+4,x+3,y-6,"#ffb02e",2),raw(d,x-3,y+4,INK),raw(d,
x+3,y-7,"#ff9db0")}}),add("read","Using tools","Looks it up",{bg:(d,f,P)=>book(d,-2,56,clamp2(Math.min(P._.age,P._.left)/7),f),pose:f=>({hy:5,ha:-8,hx:-1+wave(f,2),lx:-Math.sign(wave(
f,2)),ly:1,eye:"calm",ba:-14})}),add("sniff","Using tools","Follows his nose",{len:48,speed:.6,pose:f=>({...step(f,.6,24,3),hy:9,hx:-2,ha:-10+(f%6<3?2:0),lx:-1,ly:1,eye:"open",ba:-10}),
fx:(d,f,P)=>{let[x,y]=spot(P,9,34);for(let i=0;i<3;i++){let k=(f+i*8)%24;k<18&&raw(d,x-14+k*.7,y+4-i*3+Math.sin(k/2+i)*1.5,"#cfc8ff")}}}),add("dig","Using tools","The bird looks be\
hind him",{len:96,pose:f=>{let k=bump(f,2,14,82,94),u=bump(f,10,16,80,84);return{...breathe(f),free:k,bx:46,by2:lerp3(12,44,u),bz:f>10&&f<83?"under":0,flap:k>.02&&u<.9?beat(f):0,bf:f<
14?-1:1,lx:1,ly:f%24<14?-1:0,eye:f>16&&f<82?"open":"calm"}},bg:(d,f)=>{["sock","key","shoe","ball"].forEach((it,i)=>{let k=(f-18-i*15)/18;k>0&&k<1&&inFrame(lerp3(44,54,k),46-48*arc(
k),0,0,-4,()=>ITEMS[it](d,0,0))})}}),add("wave","Needs you","The bird waves",{pose:f=>({...breathe(f),face:0,flap:.5+.5*Math.sin(TAU*f/8),up:2*Math.abs(Math.sin(TAU*f/24)),beye:"ha\
ppy",eye:f>30&&f<34?"shut":"calm"})}),add("ask","Needs you","Has a question",{pose:f=>({...breathe(f),ha:6*flip(f,24,8),ba:-16*flip(f,24,8),eye:"open"}),fx:d=>bubble(d,50,-6,11,11,
(x,y)=>word(d,x+4,y+3,"?","#5b55a0"),1,0)}),add("knock","Needs you","Nose against the glass",{len:64,pose:f=>{let k=bump(f,6,12,40,48);return{face:0,hy:4*k,hx:-2*k,sq:k,eye:k>.5&&f<
36?"open":"calm",lx:k>.5?flip(f,10):0,chew:0,ba:-20*k}},fx:(d,f)=>{let k=f-12;if(k>=0&&k<6)for(let[i,j]of[[-14,0],[14,0],[-11,8],[11,8]])raw(d,25+i*(1+k*.08),38+j*(1+k*.08),WHITE);
if(f>14&&f<40&&ramp(f,14,20)*(1-ramp(f,34,40))>.5)for(let x of[-1,1])for(let i=0;i<3;i++)raw(d,24.5+x*(12+i),41+i%2,"#dcd8f0")}}),add("hey","Needs you","The bird calls you",{len:56,
pose:f=>{let k=bump(f,6,10,38,44);return{bo:k*(f%10<7?1:.2),flap:k*.9,ba:16*k,beye:k>.3?"mad":"open",ear:-2*k,eye:k>.3?"shut":"calm",hy:k}},fx:(d,f)=>shout2(d,-10,4,"HEY!",Math.min(
ramp(f,8,12),1-ramp(f,40,46)))}),add("party","Done","Goes completely wild",{len:64,once:1,pose:f=>{let k=bump(f,4,10,48,58),a2=f/3;return{...away2(f,k,34+26*Math.sin(a2/1.6),6+8*Math.
sin(a2),{fly:1,bf:Math.cos(a2/1.6)<0?1:-1,beye:"happy",bo:1}),eye:f>30&&f<34?"shut":"calm",chew:f>36&&f<54&&f%8<4?1:0}},fx:(d,f)=>{confetti(d,f,6,10,8),confetti(d,f,64,8,20),confetti(
d,f,34,-6,32)}}),add("dance","Done","Dances, by his standards",{pose:f=>{let s=wave(f,4);return{lean:4*s,f1y:Math.min(0,4*s),f4y:Math.min(0,4*s),f2y:Math.min(0,-4*s),f3y:Math.min(0,
-4*s),ha:-5*s,ba:18*s,up:2*Math.abs(s),flap:.4*Math.abs(s),eye:"happy",beye:"happy"}},fx:(d,f)=>{notes(d,f,0,26,1),notes(d,f+24,68,22,1)}}),add("proud","Done","The bird takes a bow",
{len:72,once:1,pose:f=>{let b=[10,26,42].map(s=>bump(f,s,s+4,s+7,s+11)).reduce((a2,c)=>Math.max(a2,c)),k=bump(f,2,8,56,66);return{flap:.95*k*(1-b*.5),ba:-34*b+8*k,beye:"happy",ly:-1,
eye:k>.5?"open":"calm",bf:1}},fx:(d,f)=>{f>6&&f<64&&twinkle(d,f,[[8,6,0],[44,-2,14],[58,14,28]])}}),add("faint","Something failed","Falls over",{len:72,once:1,pose:(f,o)=>{let k=go(
f,8,20),b=go(f,56,70),q=k*(1-b);return{rot:176*DEG*q,dy:-5*q-(hatted(o)?3*q:0)-9*Math.sin(Math.PI*k)*(1-b)-9*Math.sin(Math.PI*b),hy:6*q,f1x:2*q,eye:f<2?"calm":f<9?"wide":f<60?"x":"\
calm",...away2(f,bump(f,6,14,58,68),40,keys(f,[6,6],[18,8],[26,27],[54,27],[60,6]),{flap:f>6&&f<25||f>54&&f<68?beat(f):0,ba:f>30&&f<50&&f%10<5?-24:0,beye:f>3&&f<66?"wide":"open"})}},
fx:(d,f)=>dust(d,f-20,38,20)}),add("dizzy","Something failed","Sees stars",{pose:f=>({by:1,lean:3*wave(f,2),hx:2*wave(f,2),ha:6*wave(f,2,.2),eye:"x",beye:"x",ba:-14*wave(f,2),open:.2}),
fx:(d,f,P)=>{let[x,y]=spot(P,26,10);stars3(d,f,x,y-3,13)}}),add("sulk","Something failed","Lies down about it",{len:96,pose:f=>{let p=f>20&&f<60&&f%12<6;return{...LIE,by:4,hy:11,hx:-3,
sq:f>66&&f<84?2:wave(f,1)>.3?1:0,eye:f>66&&f<80?"shut":"sad",bf:1,ba:p?-26:-6,flap:p?.3:0,beye:"open"}},fx:(d,f)=>{let k=f-68;k>0&&k<14&&ell(d,2-k*.7,52-k*.15,1.4+k*.1,1+k*.08,k>9?
"#7d788f":DUSTY)}}),add("oops","Something failed","The bird can't watch",{len:72,once:1,pose:f=>{let k=bump(f,8,14,56,66),n=k>.9?Math.sin(f*.9):0;return{flap:.34*k,ba:-16*k+7*n,beye:k>
.4?"shut":f>1&&f<60?"wide":"open",eye:f>1&&f<10?"wide":f>28&&f<40?"shut":"calm",hy:2*bump(f,26,32,40,48),sq:bump(f,26,32,40,48)}}}),add("sleep","Asleep","Fast asleep, both of them",
{len:96,pose:f=>{let s=wave(f/2,2)>.2?1:0;return{...LIE,by:4,hy:10+s,hx:-2,sq:s,eye:"shut",beye:"shut",ba:-5}},fx:(d,f,P)=>{let[x,y]=spot(P,14,18);zz(d,f%48,x-4,y-2)}}),add("bathna\
p","Asleep","Sleeps flat out",{len:96,pose:f=>({by:5,sq:wave(f/2,2)>.2?1:0,hy:11,hx:-5,f1x:-9,f3x:-10,f2x:7,f4x:8,ear:f>40&&f<46?f%2:0,eye:"shut",beye:"shut",back:1}),fx:(d,f)=>zz(
d,f%48,6,30)}),add("wake","Waking up","The bird wakes him",{len:64,once:1,pose:f=>{let k=1-go(f,34,48),p=[6,13,20,27].some(s=>f>=s&&f<s+3);return{...pose({...LIE,by:4,hy:10,hx:-2},
k),ba:p?-40:0,ear:p?1:0,beye:"open",eye:f<28?"shut":f<34?"wide":f<40?"shut":"calm",flap:bump(f,34,38,46,52)*.8}}}),add("stretch","Waking up","Has a long stretch",{len:72,once:1,pose:f=>{
let k=1-go(f,4,14),a2=bump(f,14,24,36,46),b=bump(f,44,52,58,68);return{...pose({...LIE,by:4,hy:10,hx:-2},k),lean:-11*a2+6*b,f1x:-4*k-7*a2,f3x:-4*k-8*a2,f2x:5*b,ha:10*a2+8*b,open:.9*
a2,eye:k>.3||a2>.3||b>.3?"shut":"calm",beye:f<12?"shut":"open",flap:b*.9}}}),add("hearts","You click","Likes you",{once:1,pose:f=>{let k=bump(f,2,8,34,44);return{face:1-k,eye:k>.5?
"happy":"calm",beye:k>.5?"happy":"open",ba:8*k*Math.sin(f/2)}},fx:(d,f)=>hearts(d,f,8,8,3)}),add("nuzzle","You click","Leans in",{once:1,pose:f=>{let k=bump(f,2,10,34,44);return{hx:(-5+
1.4*Math.sin(f/2.5))*k,ha:7*k,lean:2*k,eye:k>.4?"happy":"calm"}},fx:(d,f)=>hearts(d,f,0,18,2,12)}),add("peck","You click","A kiss from the bird",{len:56,once:1,pose:f=>{let k=bump(
f,4,14,32,44);return{...away2(f,k,6,25,{fly:1,bf:-1,beye:"happy"}),ba:10*bump(f,16,19,22,26),eye:f>17&&f<40?"happy":k>.3?"open":"calm",lx:-1}},fx:(d,f)=>{f>18&&hearts(d,f,0,14,2,19,
6)}}),add("giggle","You keep clicking","Shakes the bird off",{len:72,once:1,pose:f=>{let k=bump(f,0,4,18,24),s=Math.sin(f*2.2)*k,x=keys(f,[8,24],[20,-4]),y=f<20?lerp3(18,55,ramp(f,
8,20)**2)-6*arc(ramp(f,8,20)):55,h=bump(f,8,9,48,62);return{lean:2*s,hx:2*s,ha:3*s,ear:Math.round(2*s),eye:k>.3?"happy":f>22&&f<46?"open":"calm",lx:-1,ly:1,free:h,bx:x,by2:y,ba:f>8&&
f<20?-(f-8)*30:0,flap:f>8&&f<20||f>48&&f<62?beat(f):0,bf:f>24&&f<62?-1:1,beye:f<2?"open":f<20?"wide":f<24?"x":f<60?"mad":"open",bo:f>30&&f<46&&f%6<3?1:0}},fx:(d,f)=>dust(d,f-20,-4,
4)}),add("sit","You keep clicking","Sits down. End of discussion.",{len:64,once:1,pose:f=>{let k=bump(f,2,8,50,60);return{...pose(LIE,k),hy:3*k,eye:k>.5&&f<24?"mad":"calm",beye:k>.5?
"mad":"open",chew:f>26&&f<48&&f%8<4?1:0,up:4*bump(f,6,8,9,12)}},fx:(d,f)=>dust(d,f-7,40,18)}),add("drag","You pick it up","Lets it happen",{pose:f=>({dy:-9,rot:3*DEG*wave(f,1),f1y:2+
wave(f,2),f2y:2-wave(f,2),f3y:2-wave(f,2),f4y:2+wave(f,2),f1x:wave(f,1),f2x:wave(f,1),hy:1,eye:f>30&&f<34?"shut":"calm",up:4+2*wave(f,4),flap:beat(f),beye:"wide",noshadow:1})}),add(
"fall","You pick it up","Falls, calmly",{pose:f=>({dy:-8,rot:-5*DEG,f1y:1,f2y:1,f3y:1,f1x:-2,f2x:2,f3x:-3,f4x:3,ear:-1-(f%4<2?1:0),eye:"calm",up:9+(f%4<2?1:0),flap:1.1,bo:1,beye:"w\
ide",noshadow:1})}),add("land","You pick it up","Lands like a sack",{len:56,once:1,pose:f=>{let k=1-go(f,16,28);return{dy:f<2?-4:0,by:4*k,hy:10*k,hx:-3*k,f1x:-8*k,f3x:-9*k,f2x:6*k,
f4x:7*k,sq:1.6*k,eye:f<14?"shut":"calm",free:0,up:f<14?lerp3(18,0,ease2(f/14)):0,flap:f<14?beat(f):0,beye:"open"}},fx:(d,f)=>dust(d,f-1,36,22)}),add("walk","Getting around","Stroll\
s along",{speed:1,pose:f=>({...step(f,1,16,3),by:f%8<2?1:0,ha:2*wave(f,3),ba:-4*wave(f,3),eye:f>40&&f<43?"shut":"calm"})}),add("run","Getting around","Gallops",{speed:2.8,pose:f=>{
let c=Math.cos(TAU*f/12);return{...gallop(f,2.8,12,5),hx:-2,ear:-1,eye:"open",up:2+2*Math.max(0,c),flap:.9,beye:"wide"}},fx:(d,f)=>{for(let o of[0,6]){let k=(f+o)%12;k<7&&ell(d,60+
k*2.4,54-k*.4,2-k*.2,2-k*.2,DUSTY)}}});let bush=(d,x,y)=>{part(d,l=>{for(let[i,j,r2]of[[-7,-3,4],[-2,-6,5],[5,-5,5],[10,-3,4]])ell(l,x+i,y+j,r2,r2)},GREEN,{n:2});for(let[i,j]of[[-4,
-6],[2,-4],[7,-6],[10,-2]])rect(d,x+i,y+j,2,1,GREEN[2])};add("sneak","Getting around","Nobody will notice",{speed:.5,pose:f=>({...step(f,.5,24,2),by:2,hy:6,hx:-2,eye:"open",lx:f<24?
-1:1,back:1,beye:"open",onbush:1,ba:-8}),fx:(d,f,P,o)=>{if(hatted(o))return;let[x,y]=spot(P,26,23);bush(d,x,y)}}),add("swim","Getting around","Swims",{speed:.9,keep:1,pose:f=>({dy:15,
hy:1+(wave(f,2)>0?1:0),ha:4,eye:"calm",noshadow:1,ba:4*wave(f,2)}),post:(d,f)=>{pond(d,1,49,f);for(let s of[0,12]){let k=(f+s)%24;line(d,4-k*.5,51+(s?2:0),8+k*.3,51+(s?2:0),"#c8ecf\
f")}return d}}),add("float","Getting around","Floats along",{speed:1.4,pose:f=>({dy:1+(wave(f,2)>0?1:0),ha:4,eye:"calm",noshadow:1,ba:4*wave(f,2),f1x:3*wave(f,3),f2x:-3*wave(f,3),f3x:-3*
wave(f,3),f4x:3*wave(f,3)})}),add("jump","Getting around","Jumps, somehow",{len:36,once:1,pose:f=>{let j=f>7&&f<23?arc((f-7)/16):0,c=bump(f,0,5,6,8)+bump(f,22,24,25,33);return{by:3*
c,hy:2*c,dy:-18*j,lean:f<15?8*j:-5*j,f1y:j,f2x:5*j,f4x:5*j,f1x:-4*j,f3x:-4*j,eye:j?"open":"calm",up:7*bump(f,14,20,24,32),flap:f>13&&f<32?beat(f):0,beye:"open"}},fx:(d,f)=>dust(d,f-
23,38,16)}),add("roof","Getting around","Enjoys the view",{len:96,pose:f=>({...LIE,hy:4,...breathe(f),face:keys(f,[0,1],[30,1],[36,0],[70,0],[76,1]),ly:1,eye:f>50&&f<54?"shut":"cal\
m",ba:-12})}),add("peek","Getting around","Peeks round the corner",{len:96,pose:f=>{let k=bump(f,8,20,70,82);return{hx:lerp3(3,-5,k),hy:1,by:0,eye:k>.5?"open":"calm",lx:k>.8?flip(f,
14):0,ba:-14*k}}});let inMouth=(n,dy=6)=>(d,f,P,o)=>{let[x,y]=tip(P);ITEMS[o?.item||n]?.(d,x-1,Math.min(55,y+dy))};add("carry","Bringing you things","Brings you something",{speed:1,
pose:f=>({...A.walk.pose(f),ba:-10}),held:inMouth("gift",9)});let PUT={hx:-4,hy:8,ha:-4};add("give","Bringing you things","Puts it down for you",{len:56,once:1,keep:1,pose:f=>{let k=bump(
f,4,14,22,32);return{...pose(PUT,k),open:f>14&&f<24?.4:0,eye:f>36&&f<40?"shut":"calm",ba:-10}},held:(d,f,P,o)=>{f<17&&inMouth("gift",9)(d,f,P,o)},fx:(d,f,P,o)=>{f>16&&ITEMS[o?.item||
"gift"](d,4,55)}}),add("take","Bringing you things","Picks it up",{len:32,once:1,keep:1,pose:f=>{let k=bump(f,2,12,16,28);return{...pose(PUT,k),open:f>7&&f<15?.5:0,ba:-10}},held:(d,f,P,o)=>{
f>14&&inMouth("gift",9)(d,f,P,o)},fx:(d,f,P,o)=>{f<15&&ITEMS[o?.item||"gift"](d,4,55)}});let BITES=[8,28,48],meal=(id,name,item,crumb)=>add(id,"Eating",name,{len:96,once:1,item,back:"\
gone",at:[3,55],high:9,pose:f=>{let n=BITES.map(s=>bump(f,s-6,s-1,s+1,s+6)).reduce((a2,b)=>Math.max(a2,b)),c=BITES.some(s=>f>s+3&&f<s+15)||f>58&&f<74;return{...pose({hx:-4,hy:9,ha:-6},
n),open:n>.5?.7:0,chew:c&&f%6<3?1:0,cheek:c?1:0,eye:f>60&&f<90?"happy":"calm",ly:1,lx:-1,ba:-10,beye:f>76?"happy":"open"}},fx:(d,f)=>{bitten(d,item,3,55,f<8?1:f<28?.68:f<48?.36:0);
for(let s of BITES){let k=f-s;if(k>=0&&k<7)for(let i of[-1,0,1])raw(d,6+i*(2+k),50-5*arc(k/7)+k*.6,crumb)}}});ITEMS.gone=()=>{},meal("eat","Eats a slice of melon","melon","#ff5f6d"),
meal("eat-corn","Eats a corn cob","corn","#ffc94d"),meal("eat-grass","Eats grass","grass","#46b06a"),meal("eat-yuzu","Eats a yuzu","yuzu","#ffb02e"),ITEMS.tea=(d,x,y)=>{part(d,l=>blob(
l,[[x-6,y-6],[x+6,y-6],[x+5,y-1],[x+3,y+.9],[x-3,y+.9],[x-5,y-1]]),["#5f7f78","#8fb5a8","#c4ded2"],{tidy:!1}),rect(d,x-5,y-6,10,1,"#8dc063")},add("drink","Eating","Has a bowl of te\
a",{len:96,once:1,item:"tea",at:[4,55],high:7,pose:f=>{let n=bump(f,6,14,26,34)+bump(f,44,52,62,70);return{...pose({hx:-3,hy:9,ha:-4},n),eye:n>.4||f>74?f>74&&f<90?"happy":"shut":"c\
alm",ba:-10}},fx:(d,f)=>{ITEMS.tea(d,4,55),steam(d,f,4,47,2,5)}}),add("hungry","Hungry","Dreams of melon",{len:96,pose:f=>{let g=f>30&&f<76;return{...breathe(f),chew:g&&f%8<4?1:0,cheek:g&&
f%8<4?1:0,lx:1,ly:-1,eye:g?"happy":"calm",bf:f>10&&f<84?-1:1}},fx:(d,f)=>{let k=Math.min(ramp(f,2,9),1-ramp(f,86,93));bubble(d,46,-10,21,13,(x,y)=>ITEMS.melon(d,x+10,y+10),k,0)}}),
add("tummy","Hungry","His tummy rumbles",{len:64,pose:f=>{let r2=f>8&&f<34,s=r2?Math.sin(f*2.4):0;return{sq:s>0?1:0,dx:r2?Math.round(s*.8):0,up:r2?3*Math.abs(s):0,flap:r2?.5:0,beye:r2?
"wide":"open",bf:f>36&&f<56?-1:1,ba:f>36&&f<56?22:0,eye:r2?"open":"calm",lx:1,ly:1}},fx:(d,f)=>{for(let s of[8,16,24]){let k=f-s;if(k>=0&&k<7)for(let[x,y]of[[64+k,40],[59+k,26-k*.6]])
art(d,x,y,["#..",".#.","..#",".#.","#.."],{"#":"#ffd166"})}}}),add("wilt","Hungry","Too weak to stand, allegedly",{len:96,once:1,pose:f=>{let k=bump(f,4,16,78,90),p=bump(f,48,50,62,
64);return{by:5*k,hy:11*k,hx:-5*k,f1x:-9*k,f3x:-10*k,f2x:7*k,f4x:8*k,sq:k,lx:p>.5?-1:0,eye:k>.5?p>.5?"open":"shut":"calm",flap:.5*bump(f,22,26,44,48)*(f%8<4?1:.3),ba:12*bump(f,22,26,
44,48),beye:f>22&&f<48?"shut":(p>.5,"open")}},fx:(d,f)=>{if(dust(d,f-14,38,24),f>24&&f<48){let k=(f-24)%12;drop(d,28,37+k*.7)}}}),add("tempted","Hungry","Looks at the bird for too \
long",{len:112,once:1,pose:(f,o)=>{let k=bump(f,30,42,88,104),m=bump(f,48,54,62,72);return{...away2(f,k,62,8,{fly:1,bf:1,beye:f>18&&f<100?"wide":"open"}),lx:f<34?0:1,ly:f>8&&f<92?-1:
0,ha:7*bump(f,8,14,44,50)+10*m,open:m,eye:m>.3?"shut":f>8&&f<92?"open":"calm",chew:f>14&&f<28&&f%8<4?1:0}},fx:(d,f,P)=>{if(f>16&&f<32){let[x,y]=birdAt(P,P.o||{});drop(d,x+9,y-8+(f-
16)*.4)}}}),add("bowl","Hungry","Presents his empty bowl",{len:64,bg:(d,f)=>{let k=[6,16,26].map(s=>f>=s&&f<s+7?arc((f-s)/7):0).reduce((a2,b)=>a2+b);part(d,l=>poly(l,[[-8,50-k*3],[
8,50-k*3],[5,55.9-k*3],[-5,55.9-k*3]]),REDS,{tidy:!1}),rect(d,-6,50-k*3,13,1,INK)},pose:f=>{let k=[6,16,26].map(s=>f>=s-3&&f<s+5?arc((f-s+3)/8):0).reduce((a2,b)=>a2+b),l=bump(f,36,
42,54,62);return{hx:-2,hy:6+3*k-5*l,ha:-4,face:1-l,eye:l>.5?"open":"calm",beye:"open",ba:-12*(1-l)}}}),add("full","Looking after him","Full and happy",{len:96,pose:f=>{let p=f>30&&
f<66&&f%12<6;return{...LIE,sq:wave(f/2,2)>.2?0:1,eye:"happy",back:1,bf:1,ba:p?-20:0,flap:p?.3:0,beye:"happy"}}}),add("ball","Looking after him","Keeps the ball up",{len:96,once:1,keep:1,
pose:f=>{let n=[16,40,64].map(s=>bump(f,s-3,s,s+1,s+6)).reduce((a2,b)=>Math.max(a2,b));return{hy:2-5*n,ha:9*n,eye:"open",ly:-1,lx:-1,back:bump(f,0,8,84,94),beye:"happy",flap:f>66&&
f<82?.8*Math.abs(Math.sin(f/2)):0}},fx:(d,f)=>{let T=[[2,55,0,16,10,26,18],[10,26,16,40,10,26,27],[10,26,40,64,10,26,27],[10,26,64,84,-8,55,20]],t=T.find(t2=>f<t2[3])||T[3],k=ramp(
f,t[2],t[3]),x=lerp3(t[0],t[4],k),y=lerp3(t[1],t[5],k*k)-t[6]*arc(k)*(t[2]===64?.7:1),z=ramp(f,0,5)*(1-ramp(f,88,95));grow(d,z,x,y,l=>ITEMS.ball(l,x,y,f/4))}}),add("grow","Looking \
after him","Grows a little",{len:56,once:1,pose:f=>{let k=bump(f,4,20,40,52);return{sq:-2*k,hy:-2*k,ha:6*k,eye:k>.4?"happy":"open",up:5*k,flap:k>.1?beat(f):0,beye:"happy"}},fx:(d,f)=>{
for(let i=0;i<8;i++){let k=f-6-i*3;k>0&&k<18&&star(d,38+34*Math.cos(i*2.4),52-k*2.2,k>5&&k<12?1:0)}confetti(d,f,38,4,28)}}),add("quiet","Looking after him","Keeps quiet",{len:96,pose:f=>({
...LIE,hy:4,...breathe(f),eye:f%48<10?"shut":"calm",beye:f%48>20&&f%48<30?"shut":"open"})});let PILE=[[41,28,0],[55,29,1],[49,19,2]],pileBird=(o,k=1)=>hatted(o)?{free:k,bx:48,by2:8}:
{},onBack=(P,x,y)=>{let r2;return still(()=>inAll(P,()=>inBody(P,()=>{r2=at(x,y+P.sq)}))),r2},climb=(d,P,f,i,a2,b)=>{let[x,y,k]=PILE[i],t=ramp(f,a2,b),[u,v]=onBack(P,x,y);if(t<=0)return;
let X=keys(f,[a2,60],[lerp3(a2,b,.35),73],[lerp3(a2,b,.5),73],[b,u]),up=ramp(f,lerp3(a2,b,.5),b);mirrored(d,X,t<.35,l=>pup(l,X,up>0?lerp3(55,v,up)-16*arc(up):55,f+i*3,{kind:k,walk:t<
.4,lie:t>=1}))};add("call","Using subagents","Calls the little ones",{len:84,once:1,keep:1,pose:(f,o)=>({...pileBird(o,go(f,2,12)),flap:hatted(o)&&f<12?beat(f):0,open:bump(f,4,8,14,
18),ha:6*bump(f,4,8,14,18),lx:1,eye:f>18&&f<24?"shut":"calm",sq:[46,60,74].some(s=>f>=s&&f<s+3)?1:0}),bg:(d,f,P)=>{for(let i of[0,1,2])f<[32,46,60][i]&&climb(d,P,f,i,18+i*14,46+i*14)},
fx:(d,f,P)=>{for(let i of[0,1,2])f>=[32,46,60][i]&&climb(d,P,f,i,18+i*14,46+i*14)}});let piled=(d,f,P,o={})=>PILE.forEach(([x,y,k],i)=>{let[u,v]=onBack(P,x,y);pup(d,u,v-(o.hop?.[i]||
0),f,{kind:k,lie:1,shut:o.shut?.[i],open:o.open?.[i]})});add("crew","Using subagents","Gives them a lift",{speed:.8,keep:1,pose:(f,o)=>({...step(f,.8,16,3),...pileBird(o),by:f%8<2?
1:0,eye:"calm"}),fx:(d,f,P)=>piled(d,f,P,{shut:[f<24,0,0]})}),add("teach","Using subagents","Listens to all of them",{len:72,keep:1,pose:(f,o)=>({...pileBird(o),lx:1,ly:-1,ear:f%24<
6&&f%2?1:0,eye:f>60&&f<64?"shut":"calm"}),fx:(d,f,P)=>{let n=Math.floor(f/24),on=f%24>4&&f%24<16;piled(d,f,P,{open:[0,1,2].map(i=>on&&i===n),hop:[0,1,2].map(i=>on&&i===n&&f%6<3?1:0)})}}),
add("thanks","Using subagents","They slide down",{len:72,once:1,keep:1,pose:(f,o)=>({...pileBird(o,1-go(f,56,70)),lean:5*bump(f,4,12,44,54),eye:"happy",lx:1}),bg:(d,f,P)=>slide(d,f,
P,1),fx:(d,f,P)=>slide(d,f,P,0)});let slide=(d,f,P,behind)=>[2,1,0].forEach((i,n)=>{let[x,y,k]=PILE[i],a2=8+n*12,t=ramp(f,a2,a2+14),w=ramp(f,a2+14,a2+28),[u,v]=onBack(P,x,y);if(w>=
1||w>0!=!!behind)return;let X=w>0?lerp3(74,46,w):lerp3(u,74,t);pup(d,X,w>0?55:lerp3(v,55,t*t)-4*arc(t),f,{kind:k,lie:t<1,walk:w>0})}),tub=(d,f,k)=>{grow(d,k,37,57,l=>{part(l,m=>poly(
m,[[1,42],[72,42],[69,57],[4,57]]),WOOD,{n:2,tidy:!1});for(let i=1;i<8;i++)line(l,1+i*9,45,3+i*8.6,56,WOOD[0]);for(let y of[46,53])rect(l,2+(y>50?1:0),y,y>50?67:69,1,"#c9a24a");rect(
l,2,41,70,1,"#a9e0ea");for(let i=0;i<5;i++)rect(l,6+i*14+Math.round(2*wave(f,1,i*.2)),41,5,1,WHITE)})},towel=(d,x,y)=>part(d,l=>{rect(l,x-6,y-3,12,4),rect(l,x-6,y-5,12,1)},["#c9cbe\
6",WHITE,WHITE],{tidy:!1}),bathing=(f,o,k)=>({by:3*k,hy:2*k,back:0,...k>0?{free:k,bx:57,by2:40+Math.round(wave(f,2))}:{}});add("bath","Being a capybara","A hot bath",{len:144,once:1,
keep:1,pose:(f,o)=>{let j=f>12&&f<26?arc((f-12)/14):f>118&&f<132?arc((f-118)/14):0,k=bump(f,24,32,108,118);return{...bathing(f,o,k),dy:-10*j,flap:k>.02&&k<.95?beat(f):0,eye:k>.6?f>
70&&f<100?"shut":"happy":"calm",beye:k>.9?"happy":"open",sq:0}},bg:(d,f)=>{f>28&&f<114&&(steam(d,f,18,16,2,40),steam(d,f+20,64,24,1))},fx:(d,f,P,o)=>{if(tub(d,f,go(f,0,12)*(1-go(f,
132,143))),f>30&&f<114)for(let[x,s2]of[[2,0],[68,3]]){let y=43+Math.round(wave(f,2,s2*.1));grow(d,ramp(f,30,36)*(1-ramp(f,108,114)),x,y,l=>ITEMS.yuzu(l,x,y))}if(!hatted(o)){let[x,y]=spot(
P,26,21),k=bump(f,40,48,100,106);k>0&&grow(d,k,x,y,l=>towel(l,x,y))}let s=f-25;if(s>0&&s<9)for(let i of[-1,1])for(let j of[1,2])drop(d,37+i*(20+j*6+s),40-12*arc(s/9)/j)}}),add("soa\
k","Being a capybara","Never getting out",{len:96,keep:1,pose:(f,o)=>({...bathing(f,o,1),eye:f<60?"shut":"happy",beye:"happy"}),bg:(d,f)=>{steam(d,f%48,18,16,2,40),steam(d,(f+20)%48,
64,24,1)},fx:(d,f,P,o)=>{tub(d,f,1);for(let[x,s]of[[2,0],[68,3]])ITEMS.yuzu(d,x,43+Math.round(wave(f,2,s*.1)));if(!hatted(o)){let[x,y]=spot(P,26,21);towel(d,x,y)}}}),add("yuzus","B\
eing a capybara","The bird builds a tower",{len:176,once:1,keep:1,pose:(f,o)=>{let T=[0,1,2,3],n=T.find(i=>f>=6+i*26&&f<32+i*26),base=hatted(o)?27:20,hx=hatted(o)?50:27,R=hatted(o)?
68:47,q={free:bump(f,0,6,158,172),bx:R,by2:14,flap:beat(f)};if(n!==void 0){let g=f-6-n*26,top=base-n*6;q={...q,bx:keys(g,[0,R],[10,R],[18,hx],[21,hx],[26,R]),by2:keys(g,[0,14],[5,44],
[7,44],[12,4-n*1],[18,top-7],[21,top-7],[26,14]),bz:g>3&&g<9?"under":0,bf:g<20&&g>8?1:-1}}let w=f>110&&f<134?Math.sin(f/2)*ramp(f,110,134):0;return q.by2<0&&(q.flap=Math.min(q.flap,
.55)),{...q,eye:f>110&&f<146?"open":"calm",ly:-1,lx:0,dx:2*w,beye:f>116?"wide":"open",hat:0}},bg:()=>{},fx:(d,f,P,o)=>{let base=hatted(o)?27:20,k0=f-134;for(let i=0;i<4;i++){let g=f-
6-i*26,hx=hatted(o)?onBack(P,50,26)[0]:spot(P,27,20)[0];if(g<7)continue;let x,y;if(g<18){if(P.bz==="under")continue;x=P.bx,y=Math.min(P.by2+7,55)}else x=hx+(f>110?Math.sin(f/2)*ramp(
f,110,134)*(i+1)*.8:0),y=base-i*6+1;if(k0>0){let t=Math.min(1,k0/16),s=i%2?1:-1;x=lerp3(x,[-6,72,4,80][i],t),y=lerp3(y,55,t*t)-10*arc(t)}let z=1-ramp(f,160,174);grow(d,z,x,y,l=>ITEMS.
yuzu(l,x,y))}}}),add("sneeze","Being a capybara","Sneezes the bird away",{len:80,once:1,pose:f=>{let k=bump(f,4,18,19,21),s=bump(f,19,21,25,34),b=bump(f,20,28,56,72);return{ha:12*k-
10*s,hy:4*s-2*k,open:.7*k+s,eye:f>6&&f<26?"shut":f<50&&f>25?"open":"calm",lx:f>40?1:0,dx:4*s,ear:2*s,...away2(f,b,keys(f,[20,40],[30,76],[44,74]),keys(f,[20,6],[30,20],[44,14]),{fly:1,
ba:f>19&&f<34?(f-19)*24:0,bf:1,beye:f<36?"x":"mad",bo:f>40&&f<54?1:0})}},fx:(d,f)=>{let k=f-20;if(k>=0&&k<10)for(let i=0;i<9;i++)raw(d,6-k*(1.2+hash(i)),40+(i-4)*(1+k*.35),i%2?WHITE:
"#a9d1ff")}}),add("ride","Being a capybara","A frog wants a lift",{len:112,speed:0,once:1,keep:1,pose:f=>({...breathe(f),back:0,eye:f>30&&f<34||f>66&&f<70?"shut":"calm",lx:1,bf:f>20&&
f<100?-1:1,beye:f>28&&f<50?"wide":"open"}),fx:(d,f,P,o)=>{let[u,v]=onBack(P,hatted(o)?40:48,27),hop=(a2,b)=>ramp(f,a2,b),k=ramp(f,0,6)*(1-ramp(f,104,111)),x=76,y=55;if(f>14){let t=hop(
14,26);x=lerp3(76,u,t),y=lerp3(55,v,t)-18*arc(t)}if(f>86){let t=hop(86,98);x=lerp3(u,76,t),y=lerp3(v,55,t)-14*arc(t)}let c=f>44&&f<80&&f%12<6;grow(d,k,x,y,l=>frog(l,x,y,c))}});let FIRE=[
["#dc3a1a",8],["#ff7a1f",6],["#ffc94d",3.4],["#fff2c0",1.4]];add("boom",EGG,"Never looks back",{len:128,once:1,keep:1,pose:(f,o)=>{let on=ramp(f,8,16)*(1-ramp(f,114,122)),w=f>20&&f<
92;return{...w?step(f,1,16,3):{},dx:-8*go(f,20,60)+8*go(f,96,122),shades:Math.max(on,0),birdshades:on>.9,eye:"calm",hy:0,ear:f>56&&f<66?f%2?-2:-1:0,ba:f>56&&f<62?-10:0,beye:"open",
by:w&&f%8<2?1:0,chew:f>78&&f<100&&f%8<4?1:0}},bg:(d,f)=>{let g=ramp(f,0,8);if(f<54){grow(d,g,74,55,l=>{part(l,m=>ell(m,74,50,6,5.6),["#23253a","#3a3e5c","#62688f"],{n:2}),rect(l,73,
43,3,2,"#62688f"),line(l,75,42,78,38+f/14,WOOD[2]),f>14&&star(l,78,38+f/14,f%4<2?2:1)});return}let k=f-54;if(k<26)for(let[c,r2]of FIRE){let z=(k<6?ease2(k/6):1-.9*ramp(k,10,26))*r2*
2.5;if(z>1){let p=[];for(let i=0;i<18;i++){let a2=i*TAU/18,q=z*(i%2?1:.76+.1*Math.sin(k+i));p.push([66+Math.cos(a2)*q*1.1,38+Math.sin(a2)*q])}part(d,l=>poly(l,p),[c],{ink:c===FIRE[0][0]?
INK:null})}}for(let i=0;i<9;i++){let t=(k-2)/24;if(t>0&&t<1){let a2=i*TAU/9+.3;rect(d,66+Math.cos(a2)*34*t,Math.min(54,38+Math.sin(a2)*30*t+24*t*t),2,2,i%3?"#ff7a1f":"#3a3742")}}for(let i=0;i<
5;i++){let t=(k-10-i*3)/34,r2=5.4*Math.sin(Math.PI*Math.min(1,.25+t*.75))+.4;t>0&&t<1&&ell(d,66+[0,8,-6,5,-3][i]*(.4+t*.6)+2*Math.sin(t*7+i*2),46-t*42,r2,r2*.9,i%2?"#5d5967":"#4a46\
54")}}}),add("fine",EGG,"Everything is fine",{len:144,once:1,keep:1,pose:(f,o)=>{let k=bump(f,14,24,116,128),s=bump(f,60,68,82,90),a2=f/4;return{...pose(LIE,bump(f,6,14,128,140)),hx:-2*
s,hy:4+3*s-4*(1-bump(f,6,14,128,140)),eye:s>.4?"shut":f>94&&f<112?"happy":"calm",...away2(f,k,38+34*Math.sin(a2/1.7),8+5*Math.sin(a2*1.3),{fly:1,bf:Math.cos(a2/1.7)<0?1:-1,bo:f%8<5?
1:0,beye:k>.2?"wide":"open"})}},bg:(d,f)=>{let k=go(f,12,30)*(1-go(f,112,130));if(k>.1)for(let[x,h,w,o]of[[-6,24,6,0],[10,34,7,5],[26,42,8,11],[44,46,9,3],[60,38,8,8],[76,28,6,2]])
flame(d,f+o,x,55,h*k,w*(.5+.5*k));k>.5&&smoke(d,f,30,2)},fx:(d,f,P)=>{let g=ramp(f,0,10)*(1-ramp(f,134,143)),k=go(f,16,32)*(1-go(f,110,128));if(grow(d,g,1,56,l=>{part(l,m=>{rect(m,
-8,49,18,2),rect(m,-6,51,2,5),rect(m,6,51,2,5)},WOOD,{tidy:!1}),ITEMS.mug(l,0,48),steam(l,f,0,40,1)}),k>.1)for(let[x,h,o]of[[-13,12,4],[20,9,9],[66,13,1],[80,18,6]])flame(d,f+o,x,56,
h*k,3.4*k+.6)}}),add("bow",EGG,"King of the pond",{len:128,once:1,keep:1,pose:f=>{let k=bump(f,14,30,100,114),r2=bump(f,8,18,110,122);return{dy:-9*r2+(r2>.9?Math.round(wave(f,1)):0),
lean:7*r2,ha:6*k,eye:k>.7?"shut":"calm",noshadow:r2>.1?1:0,...away2(f,k,3,23+Math.round(wave(f,1)),{bf:1,ba:8*k,beye:k>.8?"happy":"open",bo:f>56&&f<84?1:0}),flap:k>.95?.95+.06*Math.
sin(f):k>.02?beat(f):0,ear:k>.8?-1-(f%6<3?1:0):0}},bg:(d,f)=>{let k=go(f,8,26)*(1-go(f,106,122));k>.1&&grow(d,k,16,34,l=>{ell(l,16,22,23,23,"#ff9d5c"),ell(l,16,22,20,20,"#ffc078"),
ell(l,16,22,15,15,"#ffe0a0")})},fx:(d,f)=>{let r2=bump(f,6,18,110,124),y=lerp3(62,47,r2);if(ground(d,l=>{part(l,m=>poly(m,[[-10,y-4],[6,y],[74,y],[68,y+14],[10,y+14]]),["#5b3a29","\
#8a5a3b","#b98154"],{tidy:!1}),line(l,-4,y+1,70,y+4,WHITE,1)},57),r2>.9)for(let i=0;i<4;i++){let x=-14+(i*27+f*2)%100;line(d,x,54+i%2*2,x+6,54+i%2*2,"#7cc7ff")}if(f>34&&f<100)for(let i=0;i<
3;i++){let x=(f*3+i*37)%110-15,y2=[-8,12,33][i];x<74&&line(d,x,y2,x+7,y2,"#dcd8f088")}}}),add("cub",EGG,"Everything the light touches",{len:144,once:1,keep:1,pose:f=>{let r2=bump(f,
6,24,120,138),k=bump(f,26,42,104,118);return{dy:-14*r2,noshadow:r2>.1?1:0,lean:8*k,ha:20*k,hx:-2*k,eye:k>.8?"shut":"calm",...away2(f,k,keys(f,[26,8],[44,0],[104,0]),keys(f,[26,10],
[44,3],[104,3]),{bf:1,ba:6*k,bo:f>62&&f<78?1:0,beye:f>50&&f<100?"happy":"open"}),flap:k>.95?f>58&&f<84?.9:0:k>.02?beat(f):0}},bg:(d,f)=>{let k=go(f,20,48)*(1-go(f,110,128));if(k>.1){
let y=lerp3(40,14,k);grow(d,Math.min(1,k*1.4),8,y,l=>{for(let i=0;i<12;i++){let a2=i*TAU/12+f/60;line(l,8+Math.cos(a2)*17,y+Math.sin(a2)*17,8+Math.cos(a2)*(20+i%2*2),y+Math.sin(a2)*
(20+i%2*2),"#ffc94d",2)}ell(l,8,y,15,15,"#ffb545"),ell(l,8,y,12,12,"#ffd97a")})}},fx:(d,f)=>{let r2=bump(f,4,24,120,140),y=lerp3(60,42,r2);ground(d,l=>{part(l,m=>poly(m,[[8,y],[22,
y-1],[66,y],[76,58],[30,58],[24,y+9]]),["#6b5a4a","#94806a","#bca78c"],{n:2,tidy:!1}),line(l,40,y+5,50,y+6,"#6b5a4a"),line(l,52,y+10,62,y+9,"#6b5a4a")},57);let b=f>60&&f<90&&f%10<5?
2:0;for(let[x,i]of[[-6,1],[10,2]]){let k=ramp(f,24+i*4,32+i*4)*(1-ramp(f,112,122));grow(d,k,x,56,l=>mirrored(l,x,1,m=>pup(m,x,56-b*(i%2?1:.5),0,{kind:i})))}}}),add("zen",EGG,"Has r\
eached enlightenment",{len:160,once:1,keep:1,pose:f=>{let k=bump(f,10,34,126,148),h=Math.round(2*wave(f,1));return{...pose(LIE,bump(f,4,14,146,156)),dy:(-15+h)*k,eye:k>.2?"shut":"c\
alm",beye:k>.2?"shut":"open",up:7*bump(f,40,56,108,124)+(f>56&&f<108?Math.round(wave(f,1,.3)):0),hy:4*bump(f,4,14,146,156),chew:0}},bg:(d,f,P)=>{let k=go(f,34,50)*(1-go(f,114,128));
k>.1&&grow(d,k,34,34+P.dy,l=>{for(let i=0;i<44;i++){let a2=i*TAU/44;i%4!==Math.floor(f/6)%4&&rect(l,34+Math.cos(a2)*40,30+P.dy+Math.sin(a2)*27,2,2,i%2?"#ffd166":"#ffe9a0")}}),orbit(
d,f,P,0)},fx:(d,f,P)=>{orbit(d,f,P,1),f>40&&f<118&&twinkle(d,f,[[-6,4,0],[74,12,16],[68,50,30]])}});let orbit=(d,f,P,front)=>{let k=go(f,26,44)*(1-go(f,112,134));k<.1||[["yuzu",0],
["tea",1],["corn",2],["melon",3]].forEach(([it,i])=>{let a2=TAU*(f/72+i/4),s=Math.sin(a2);if(s>0!=!!front)return;let x=34+Math.cos(a2)*42*k,y=34+P.dy+s*10*k+Math.round(wave(f,2,i/4));
grow(d,k*(.8+.2*s),x,y+4,l=>ITEMS[it](l,x,y+4))})},wig=(P,k,f)=>(d,X)=>{let s=i=>1.6*Math.sin(f/4+i),H_=["#c98a1b","#ffcf5a","#fff0ae"],[u,v]=at(X(26),20);grow(d,k,u,v,d2=>{part(d2,
l=>blob(l,[[18,24],[17,18],[24,13],[33,14],[38,17+s(0)*.5],[44,18+s(1)],[51,23+s(2)],[47,26+s(2)],[43,26+s(1.4)],[45,31+s(2.2)],[40,30+s(1)],[36,28+s(.4)],[33,25],[29,21],[24,21]].
map(([x,y])=>[X(x),y])),H_,{n:2});for(let[a2,b]of[[24,17],[32,18]])line(d2,X(a2),b,X(a2+12),b+4+s(1),H_[0])})};add("wig",EGG,"Slow motion at the beach",{len:144,once:1,keep:1,pose:(f,o)=>{
let k=go(f,4,16)*(1-go(f,128,140)),w=f>20&&f<124,g=(f-20)/34,s=Math.sin(TAU*g),c=Math.cos(TAU*g),m=bump(f,20,28,116,124);return{...away2(f,go(f,0,8)*(1-go(f,132,143)),58,29-3*c*m-6*
Math.max(0,s)*m,{}),ba:0,...gallop(f-20,1,34,7,m),ha:7*s*m,eye:f>60&&f<96?"happy":m>.5?"shut":"calm",beye:m>.5?"happy":"open",nohat:k>.97?1:0,wig:k>.02?wig(0,k,f):null}},bg:(d,f)=>{
let k=go(f,10,26)*(1-go(f,118,134));k>.1&&grow(d,k,60,16,l=>{ell(l,60,12,20,20,"#ff8f5c"),ell(l,60,12,16,16,"#ffb878");for(let i=0;i<4;i++)rect(l,38,18+i*4,44,1,"#ff8f5c")})},fx:(d,f)=>{
if(f>26&&f<120)for(let i=0;i<3;i++){let k=(f+i*12)%36/36;drop(d,60+k*14+i*3,52-12*arc(k),i%2?"#c8ecff":"#7cc7ff")}f>30&&f<118&&twinkle(d,f,[[2,10,0],[18,-6,20]],WHITE)}});let cowboy=(d,x,y,s=1)=>{
let p=l=>l.map(([i,j])=>[x+i*s,y+j*s]);part(d,l=>blob(l,p([[-7,0],[-6,-7],[-2,-8],[0,-6.6],[2,-8],[6,-7],[7,0]])),WOOD,{tidy:!1}),part(d,l=>blob(l,p([[-14,-2],[-7,0],[0,.6],[7,0],[
14,-2],[11,2.4],[0,3.4],[-11,2.4]])),WOOD,{tidy:!1}),s>.8&&line(d,x-6,y-1,x+6,y-1,REDS[1])};add("duel",EGG,"High noon",{len:176,once:1,keep:1,pose:(f,o)=>{let k=bump(f,4,20,154,170),
h=bump(f,114,122,140,152);return{...away2(f,k,-4,55,{bf:f>14&&f<158?-1:1,ba:f>100&&f<108?-14:0,beye:f>22&&f<104?"mad":f>120&&f<146?"wide":"open"}),...pose({by:5,hy:11,hx:-3,f1x:-8,
f3x:-9,f2x:7,f4x:8},h),ha:h>.1&&h<.9&&f<124?-4:0,lx:-1,ly:f>24&&f<114?1:0,eye:f>26&&f<100?"mad":f>104&&f<116?"open":h>.5?"x":"calm",nohat:0}},fx:(d,f,P,o)=>{{let k=ramp(f,28,88);if(k>
0&&k<1){let x=lerp3(78,-10,k),z=Math.min(1,k*8,(1-k)*8),y=50-7*Math.abs(Math.sin(f/5));grow(d,z,x,y,l=>{part(l,m=>{for(let i=0;i<11;i++)line(m,x,y,x+Math.cos(i*TAU/11+f/-5)*(5+i%3),
y+Math.sin(i*TAU/11+f/-5)*(5+i%3),1,2);ell(m,x,y,4.6,4.6)},["#8a6433","#c8a05c","#e6c88a"],{tidy:!1});for(let i=0;i<4;i++){let a2=f/-5+i*1.6;line(l,x+Math.cos(a2)*4,y+Math.sin(a2)*
4,x+Math.cos(a2+2)*3,y+Math.sin(a2+2)*3,"#8a6433")}})}}let on=ramp(f,8,26)*(1-ramp(f,148,164));if(on>.3){let y0=-9*(1-ease2(on));if(!hatted(o)){let[x2,y2]=spot(P,26,20);grow(d,on,x2,
y2+y0,l=>cowboy(l,x2,y2+y0))}let[x,y]=birdAt(P,o);on>.6&&grow(d,on,x+2,y-10+y0,l=>cowboy(l,x+2,y-10+y0,.5))}let b=ramp(f,100,104)*(1-ramp(f,140,148));if(b>0){let[x,y]=birdAt(P,o);part(
d,l=>rect(l,x+7,y-6,5,2),GREY,{tidy:!1}),line(d,x+12,y-6,x+12,y-6-20*b,WOOD[1]);let z=Math.round(21*ease2(ramp(f,104,110)*(1-ramp(f,134,140))));if(z>1){let t=layer(),e2=Math.round(
x)+12+16;part(t,m=>rect(m,x-9,y-35,21,9),[PAPER],{tidy:!1}),word(t,x-7,y-33,"BANG!","#d62f3f"),t.forEach((c,i)=>{let q=i%104;c&&q>=e2-z-1&&(d[i]=q===e2-z-1?INK:c)})}}f>121&&dust(d,
f-121,38,24)}}),add("sub",EGG,"Dive, dive, dive",{len:160,once:1,keep:1,noshadow:1,pose:f=>{let w=f>8&&f<152?1:0;return{dy:keys(f,[18,0],[34,15],[44,15],[60,54],[108,54],[126,15],[
134,15],[148,0]),noshadow:w,eye:f>38&&f<120?"shut":"calm",ba:0,beye:f>30&&f<60?"wide":"open",bf:1,lx:0}},post:(d,f,P,o)=>{let lv=go(f,6,22)*(1-go(f,140,156)),[bx,by]=birdAt(P,o),up=bump(
f,58,68,98,108),under=layer();if(up>.05){let s=f>72&&f<92?flip(f-72,10):1,h=30*up,y=58-h;part(under,l=>{rect(l,40,y,4,h+4),rect(l,s>0?34:40,y-4,10,6)},GREY,{tidy:!1}),rect(under,s>
0?34:48,y-3,2,4,"#8fd6ff");for(let i=0;i<d.length;i++)under[i]&&(d[i]=under[i])}lv>.02&&pond(d,lv,47,f);for(let s of[70,82,94]){let k=f-s;if(k>0&&k<14)for(let i=0;i<16;i++){let a2=-Math.
PI*i/15;raw(d,42+Math.cos(a2)*(6+k*1.6),26+Math.sin(a2)*(5+k*1.4),k>9?"#8fd6ff88":"#8fd6ff")}}if(f>58&&f<112)for(let i=0;i<4;i++){let k=(f+i*7)%28/28;ell(d,26+i*9,55-k*7,1,1,"#c8ec\
ff")}return d}});let flake=(d,x,y,n)=>art(d,x-2,y-2,n?["#.#.#",".###.","#####",".###.","#.#.#"]:["..#..",".#.#.","#.#.#",".#.#.","..#.."],{"#":"#dff5ff"});add("flake","In winter","\
A snowflake on his nose",{len:80,once:1,pose:f=>({eye:f>6&&f<58?"open":f>62&&f<74?"happy":"calm",lx:-1,ly:f<38?-1:0,ha:4*bump(f,8,16,40,48),chew:f>50&&f<58?1:0,beye:"open",ba:-10}),
fx:(d,f,P)=>{let[x,y]=spot(P,10,27),k=ramp(f,0,40);f<40?flake(d,lerp3(-6,x,k)+5*Math.sin(f/6)*(1-k),lerp3(-12,y-2,k),f%12<6):f<56?grow(d,1-ramp(f,46,56),x,y,l=>flake(l,x,y-2,1)):f<
72&&drop(d,x-3,y+(f-56)*1.4)}});let SNOW=["#a9bfe0","#f7fbff","#ffffff"];add("snowcap","In winter","Snowed in",{len:144,once:1,keep:1,pose:f=>{let s=f>104&&f<118?Math.sin(f*2.2):0;
return{...breathe(f),lean:2*s,hx:2*s,ha:3*s,ear:Math.round(2*s),eye:s?"shut":(f>60&&f<98,"calm"),ly:-1,beye:f>80&&f<104?"shut":"open",up:f>103&&f<120?5*bump(f,103,107,114,120):0,flap:f>
103&&f<120?beat(f):0,sq:f>70&&f<104?1:0}},fx:(d,f,P,o)=>{for(let i=0;i<14;i++){let k=(f+i*11)%44/44;f-k*44<0||f-k*44>70||(raw(d,-12+i*41%96+3*Math.sin(f/9+i),-16+k*72,WHITE),i%2&&raw(
d,-11+i*41%96+3*Math.sin(f/9+i),-16+k*72,"#dff5ff"))}let g=ramp(f,14,96),off=f-106;if(off<0){let h=5*g;if(h>.6){let pile=(x,y,W0,z)=>part(d,l=>{let w=W0*Math.min(1,.3+z/4),p=[];for(let i=0;i<=
8;i++)p.push([x-w+i*w/4,y-z*Math.sin(Math.PI*i/8)**.6]);p.push([x+w,y+1.4],[x-w,y+1.4]),poly(l,p)},SNOW,{tidy:!1}),[u,v]=onBack(P,48,27);if(pile(u,v+1,10,h),!hatted(o)){let[x,y]=spot(
P,17,23.6);pile(x,y,4,h*.6)}let[a2,b]=birdAt(P,o);g>.4&&pile(a2-(hatted(o)?0:2),b-9-(hatted(o)?3.6:0),3.4,h*.6)}}else if(off<16)for(let i=0;i<16;i++){let a2=i*TAU/16;rect(d,40+Math.
cos(a2)*(14+off*2.4),24+Math.sin(a2)*(8+off)+off*off*.12,2,2,i%3?WHITE:"#dff5ff")}}}),add("sled","In winter","Is his own sled",{speed:2.8,bg:(d,f)=>{for(let i=0;i<4;i++){let x=(f*2.6+
i*31.2)%124.8-20,n=Math.min(6,(x+14)/2,(84-x)/2);n>1&&rect(d,x,57,n,1,"#bfe6ff")}},pose:f=>({by:5,hy:8+(wave(f,3)>0?1:0),hx:-3,f1x:-9,f3x:-10,f2x:7,f4x:8,lean:2*wave(f,2),eye:"calm",
ear:-1-(f%4<2?1:0),flap:.95,ba:8*wave(f,2),beye:"happy",bo:f%24<14?1:0}),fx:(d,f)=>{for(let i=0;i<5;i++){let k=(f+i*5)%16/16;rect(d,64+k*20,55-8*arc(k)*(.5+hash(i)),1,1,WHITE)}}}),
add("off","Switched off","Goes to bed",{len:72,once:1,hold:1,pose:f=>{let a2=bump(f,2,12,18,26),k=go(f,28,44);return{...pose({...LIE,by:4,hy:10,hx:-2},k),open:a2,ha:8*a2,eye:a2>.3||
k>.4?"shut":"calm",beye:k>.9?"shut":"open",ba:-5*k}}}),A.faint.post=d=>{for(let y=77;y<80;y++)for(let x=0;x<104;x++)d[y*104+x]?.length===7&&(d[y*104+x]=null);for(let i=7904;i<8008;i++)
d[i]?.length===7&&(d[i]=INK);return d};let EXTRA={pup,frog,birdie},FLATOUT={by:5,sq:1,hy:11,hx:-5,f1x:-9,f3x:-10,f2x:7,f4x:8,ear:1},sweat=(d,f,x,y)=>{for(let i=0;i<3;i++){let k=(f+
i*5)%15;k<10&&drop(d,x+[5,0,9][i]+k*[.7,0,1][i],y-[2,4,0][i]-5*arc(k/14))}};add("scared","With the others","Sees what is coming",{pose:f=>{let t=f%4<2?1:0;return{dx:t,hx:3,hy:2,ha:-4,
lean:-3,by:1,f1x:2,f3x:1,ear:1+t,eye:"wide",lx:-1,open:.25,up:5+2*wave(f,6),flap:beat(f),beye:"wide",bo:f%16<8?1:0}},fx:(d,f,P)=>{let[x,y]=spot(P,36,22);sweat(d,f,x,y)}}),add("flee",
"With the others","Runs for his life",{len:48,speed:3,pose:f=>{let c=Math.cos(TAU*f/12),back=bump(f,20,24,36,40);return{...gallop(f,3,12,5),hx:-2+3*back,face:1-2*back,ear:-2,eye:"w\
ide",open:f%12<6?.7:.4,up:7+2*c,flap:beat(f*1.5),beye:"wide",bo:f%8<4?1:0}},fx:(d,f,P)=>{let[x,y]=spot(P,36,22);sweat(d,f,x+2,y);for(let o of[0,4,8]){let k=(f+o)%12;k<8&&ell(d,64+k*
2.4,54-k*.5,2.6-k*.25,2.6-k*.25,DUSTY)}}}),add("ko","With the others","Gets bowled over",{len:72,once:1,hold:1,pose:f=>{let t=ramp(f,3,19),k=go(f,15,20),b=arc(ramp(f,19,26));return{
...pose(FLATOUT,k),rot:f<19?-TAU*ease2(t):0,dy:-20*arc(t)-4*b,sq:f>18&&f<22?2:k,open:f>2&&f<18?.8:0,eye:f<4?"wide":"x",noshadow:0,...away2(f,bump(f,2,10,46,58),30,keys(f,[4,0],[40,
0],[56,14]),{fly:1}),beye:f<60?"wide":"shut",ba:f>60?-10:0,bf:f>50||Math.sin(f/5)>0?1:-1}},fx:(d,f,P)=>{if(dust(d,f-19,38,26),f>24){let[x,y]=spot(P,24,14);stars3(d,f,x,y,12*ramp(f,
24,32))}}}),add("getup","With the others","Gets back up",{len:48,once:1,pose:f=>{let k=1-go(f,18,34),s=f>32&&f<42?Math.sin(f*2):0;return{...pose(FLATOUT,k),sq:k>.9?1:0,lean:6*bump(
f,18,24,28,36)+2*s,ha:5*s,ear:Math.round(2*s),eye:f<8?"x":f<20||s?"shut":"calm",beye:f<14?"shut":"open",up:4*bump(f,14,18,26,34),flap:f>14&&f<34?beat(f):0,ba:f<14?-10:0}}}),add("le\
ap","With the others","Jumps off the edge",{len:28,once:1,pose:f=>{let c=bump(f,0,7,8,11),t=ramp(f,9,26),j=f>9?arc(Math.min(.62,t*.62)):0;return{by:4*c,hy:3*c,hx:2*c,lean:14*bump(f,
9,13,16,25),dy:f>9?-18*j+9*ease2(ramp(f,18,27))*1:0,rot:-5*DEG*go(f,18,27),f1x:-6*go(f,9,14)+4*go(f,18,27),f3x:-7*go(f,9,14)+4*go(f,18,27),f2x:7*bump(f,9,13,17,26)+2*t,f4x:7*bump(f,
9,13,17,26)+3*t,f1y:t,f2y:t,f3y:t,ear:-2*go(f,10,14),eye:f<9?"open":"calm",lx:-1,ly:f<9?1:0,up:9*go(f,11,20),flap:f>9?1.1*go(f,9,14):0,beye:f>9?"wide":"open",bo:f>14?1:0,noshadow:f>
10?1:0}},fx:(d,f)=>dust(d,f-10,44,14)}),add("cheer","With the others","Parties with everybody",{len:48,pose:f=>{let h=Math.abs(Math.sin(TAU*f/24)),s=wave(f,2),n=Math.floor(f/12)%2;
return{dy:-5*h,lean:7*h,f1y:n?-5*h:0,f3y:n?0:-5*h,f1x:n?-4*h:0,f3x:n?0:-4*h,ha:8*s,hy:1-2*h,eye:"shut",ear:Math.round(s),up:7*h,flap:.9*h,bf:f<24?1:-1,ba:14*s,beye:"happy",bo:f%12<
6?1:0}},fx:(d,f)=>{notes(d,f,4,22),confetti(d,f,60,4,6),confetti(d,f,20,-2,28)}});let rays=(d,k,x,y,c="#ffe08a")=>{if(k>.05)for(let i=0;i<12;i++){let a2=i*TAU/12,r2=30+(i%2?4:0),u=[
Math.cos(a2),Math.sin(a2)*.8];line(d,x+u[0]*r2,y+u[1]*r2,x+u[0]*(r2+7*k),y+u[1]*(r2+7*k),c)}};add("hero","With the others","Stands with the heroes",{len:80,once:1,pose:f=>{let k=bump(
f,6,16,64,76),c=bump(f,0,5,6,10);return{by:3*c,lean:13*k,f1x:-7*k,f1y:-9*k,f3x:-1*k,hy:-2*k+2*c,ha:-9*k,ear:f>16&&f<22?f%2:0,eye:k>.5?"mad":"calm",up:6*bump(f,8,14,58,70),flap:k>.1?
f%6<3?1.1:.7:0,beye:k>.5?"mad":"open"}},bg:(d,f)=>rays(d,bump(f,14,20,58,66),38,30),fx:(d,f,P,o)=>{if(wears(o).includes("iron")){let k=bump(f,20,26,50,58),u=[hips(P,18,47)[0],45];k>
.1&&(part(d,l=>ell(l,u[0],u[1],4*k,4*k),["#4fb6e0","#bff3ff","#ffffff"],{ink:null}),twinkle(d,f,[[u[0]-6,u[1]-2,0],[u[0]-5,u[1]+7,12]],"#dffaff"))}else twinkle(d,f,[[4,14,0],[66,18,
16]])}});let slice=(d,x,y)=>{part(d,l=>ell(l,x,y,3.4,3.3),["#3f9a54","#dff5c8","#f4ffe6"],{tidy:!1});for(let[i,j]of[[-1,-1],[1,-1],[0,1]])put(d,x+i,y+j,"#8fc97a")};add("spa","Small\
 moments","Has a spa day",{len:128,once:1,keep:1,pose:(f,o)=>{let k=bump(f,34,44,102,114),a2=f<34?1:f>100?2:0;return{...pose({...LIE,by:4,hy:9,hx:-2},bump(f,2,14,116,127)),...breathe(
f),...a2===1?away2(f,bump(f,4,14,26,34),22,24,{bf:(f>18,1)}):a2===2?away2(f,bump(f,100,106,110,120),22,24,{}):{},eye:f>14&&f<112?"shut":"calm",beye:f>44&&f<98?"shut":"open",ear:f>60&&
f<66?f%2:0,ba:f>44&&f<98?4*wave(f/2,1):0}},over:0,fx:(d,f,P,o)=>{let on=ramp(f,20,25)*(1-ramp(f,106,111));if(on>.1){let[x,y]=spot(P,26.5,30.5);grow(d,on,x,y+2,l=>still(()=>slice(l,
x,y)))}if(f>30&&f<104)for(let i=0;i<3;i++){let k=(f+i*14)%42/42;ell(d,58+i*5+2*Math.sin(k*7+i),24-k*26,k<.1||k>.9?1:1.6,k<.1||k>.9?1:1.6,"#c8ecff")}}}),add("hiccup","Small moments",
"Has the hiccups",{len:96,once:1,pose:f=>{let h=[12,34,56,70].reduce((a2,s)=>Math.max(a2,f>=s&&f<s+8?arc((f-s)/8):0),0);return{...breathe(f),dy:-3*h,hy:-2*h,sq:-h,open:h>.3?.6:0,ear:h>
.3?-2:0,eye:h>.2?"wide":f>78&&f<88?"open":"calm",lx:f>78&&f<88?flip(f,5):0,up:13*h,flap:h>.1?1:0,beye:h>.1?"wide":f%22>14?"mad":"open"}},fx:(d,f,P)=>{for(let s of[12,34,56,70]){let k=f-
s;if(k>1&&k<12){let[x,y]=spot(P,4,34);for(let i=0;i<2;i++)part(d,l=>ell(l,x-3-k*.6-i*5,y-k*.8-i*3,2-i*.6,2-i*.6),["#c9cbe6","#ffffff"],{tidy:!1})}}}});let canopy=(d,x,y)=>{line(d,x,
y,x,y-13,GREEN[0],2),part(d,l=>blob(l,[[x-17,y-10],[x-11,y-17],[x,y-20],[x+11,y-17],[x+17,y-10],[x+9,y-12],[x,y-10.6],[x-9,y-12]]),GREEN,{n:2});for(let i of[-1,1])line(d,x+i,y-18,x+
i*11,y-13,GREEN[0])};add("leaf","Small moments","Finds an umbrella",{len:128,once:1,keep:1,pose:(f,o)=>({...breathe(f),...away2(f,bump(f,14,26,108,120),24,hatted(o)?2:8,{bf:1,fly:1}),
eye:f>6&&f<22?"open":f>60&&f<64?"shut":"calm",ly:f>6&&f<22?-1:0,beye:f>30&&f<100?"happy":"open",chew:f>70&&f<94?chewing(f):0}),fx:(d,f,P,o)=>{let on=bump(f,0,10,112,124),[x,y]=birdAt(
P,o),k=ramp(f,20,28)*(1-ramp(f,104,112));for(let i=0;i<22;i++){let t=(f*1.6+i*13.7)%40/40,u=-8+i*37%88,v=-14+t*70;hash(i)>on||k>.5&&Math.abs(u-x+4)<18&&v>y-24||k<=.5&&v>20&&u>8&&u<
60&&v<54||line(d,u,v,u,v+2,"#7cc7ff")}if(k>.1){let h=hatted(o)?6:0;grow(d,k,x-4,y-4+h,l=>canopy(l,x-4,y-4+h))}}}),add("slip","With the others","Slips on the ice",{len:128,once:1,pose:f=>{
let a2=bump(f,0,3,22,27),k=go(f,23,32),u=go(f,92,112),q=k*(1-u),s=t2=>a2*7*Math.sin(f*1.3+t2),l=t2=>a2*Math.min(0,3*Math.cos(f*1.3+t2)),t=f>112&&f<122?Math.sin(f*2):0,p=pose(FLATOUT,
q);return{...p,f1x:p.f1x+s(0),f2x:p.f2x+s(3),f3x:p.f3x+s(2),f4x:p.f4x+s(5),f1y:l(0),f2y:l(3),f3y:l(2),f4y:l(5),lean:a2*5*Math.sin(f/3)+2*t,dy:-7*arc(ramp(f,23,32))-3*arc(ramp(f,32,
38)),sq:f>31&&f<36?2:q>.5?1:0,ear:Math.round(2*t)-(a2>.3?1:0),open:f>2&&f<32?.6:0,eye:f<34?"wide":f<46||f>66&&f<70||t?"shut":"calm",...away2(f,bump(f,4,14,58,72),34,2,{fly:1}),beye:f<
50?"wide":"open",bf:f>50||Math.sin(f/5)>0?1:-1}},fx:(d,f)=>{if(dust(d,f-31,38,28),f<24)for(let i=0;i<4;i++){let k=(f+i*3)%12/12;rect(d,58+k*14,55-6*arc(k),1,1,WHITE)}}});let seal=d=>{
let gap=i=>!d[i],shut=(i,but)=>[1,-1,104,-104].every(k=>i+k===but||!gap(i+k));for(let y=1;y<79;y++)for(let x=1;x<103;x++){let i=y*104+x;if(gap(i)){if(shut(i))d[i]=INK;else for(let k of[
1,104])if(gap(i+k)&&i+k+104<d.length&&shut(i,i+k)&&shut(i+k,i)){d[i]=d[i+k]=INK;break}}}return d},fpsOf=id=>A[id].fps||16,ANIMS=Object.keys(A),total=(id,cycles=1,inHand)=>(A[id].item?
PULL*(A[id].back==="gone"?1:2)-(inHand?PULL:0):0)+A[id].len*cycles;function poseAt(id,f,o={}){let a2=A[id],L=a2.len,n=o.cycles||1,P={...REST},phase="loop",g=f,it=null,k=1;if(P.o=o,
a2.item&&o.inHand&&(f+=PULL),a2.item&&(f<PULL?(phase="in",k=f/PULL):f>=PULL+L*n?(phase="out",k=Math.max(0,1-(f-PULL-L*n+1)/PULL)):g=f-PULL),phase==="loop")g=a2.once?Math.min(g,L-1):
(g%L+L)%L,Object.assign(P,a2.pose(g,o));else{let q={...REST,...a2.pose(phase==="in"?0:L-1,o)},m=go(k,.55,1);for(let key in REST)P[key]=lerp3(REST[key],q[key],m);P.sit=q.sit,it=pull(
a2,k,P,m)}P.eye||(P.eye=phase==="loop"&&!a2.once&&(g%48===30||g%48===31)?"shut":"calm"),P.track&&o.lx!==void 0&&(P.lx=o.lx,P.ly=o.ly);let before=phase==="loop"?{...REST,...a2.pose(
a2.once?Math.max(0,g-2):(g-2+L)%L,o)}:P;return P.vx=clamp2((P.dx+(P.hx-before.hx)-before.dx)*.8,-4,4),P.vy=clamp2((P.dy+P.hy-(before.dy+before.hy))*.6,-4,4),P._={id,g,f,phase,it,k,
age:f-(a2.item?PULL:0),left:total(id,n)-1-f},P}let HANDED=["call","teach","crew","thanks","carry","give","take"],sizeOf=(a2,P,o)=>o.coming!==void 0&&!a2.item&&!o.item?o.coming:a2.item||
o.steady||a2.keep?1:Math.min(1,(P._.left+1)/6,(P._.age+1)/6);function render(P,o={}){let d=layer(),{g,phase,it,f}=P._,a2=A[P._.id],now2=phase==="loop",size=sizeOf(a2,P,o),props=fn=>{
if(size>=1)return fn(d);let t=layer();fn(t),pieces2(d,t,size)};M=[1,0,0,1,0,0],now2&&a2.bg&&props(l=>a2.bg(l,g,P,o));let thing=l=>still(()=>{it&&it.size!==0&&ITEMS[phase==="out"&&a2.
back||a2.item](l,it.x,it.y)}),him=(l,w)=>figure(l,P,{...o,f,held:now2&&a2.held?l2=>still(()=>a2.held(l2,g,P,o)):it?.beak?thing:null,onHead:now2&&a2.onHead?(l2,X)=>a2.onHead(l2,X,g,
P,o):null,behind:it?.under?thing:now2&&a2.mid?l2=>a2.mid(l2,g,P,o):null}),own2=layer();return P.zoom<1?grow(own2,P.zoom,SHADE+P.dx,43+P.dy,him):him(own2),seal(own2).forEach((c,i)=>{
c&&(d[i]=c)}),it&&!it.under&&!it.beak&&it.size!==0&&grow(d,it.size??1,it.x,it.y,thing),now2&&a2.fx&&props(l=>a2.fx(l,g,P,o)),o.shadow!==!1&&!P.noshadow&&shadow(d,SHADE+P.dx+(P.sx||
0),Math.max(5,WIDE+Math.min(0,P.dy)*.3),1+P.dy/40),now2&&a2.post&&!o.nopost?a2.post(d,g,P,o):d}let around=(P,o)=>{let{id,g,phase,it}=P._,a2=A[id],under=layer(),over=layer();if(phase===
"loop"?(a2.bg?.(under,g,P,o),a2.fx?.(over,g,P,o)):it&&it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](over,it.x,it.y),phase==="loop"&&a2.post){let p={...P},was=render(p,{...o,nopost:1});
a2.post(was.slice(),g,p,o).forEach((c,i)=>{c&&c!==was[i]&&(over[i]=c)})}return[under,over]},draw=(id,f,o)=>render(poseAt(id,f,o),o),paint2=(canvas,d)=>{let x=canvas.getContext("2d"),
img=x.createImageData(104,80);for(let i=0;i<d.length;i++)if(d[i]){let c=d[i],j=i*4;img.data[j]=parseInt(c.slice(1,3),16),img.data[j+1]=parseInt(c.slice(3,5),16),img.data[j+2]=parseInt(
c.slice(5,7),16),img.data[j+3]=c.length>7?parseInt(c.slice(7,9),16):255}x.putImageData(img,0,0)};class Mascot{constructor(canvas,opts={}){this.canvas=canvas,canvas.width=104,canvas.
height=80,this.opts=opts,this.still=opts.still??matchMedia("(prefers-reduced-motion: reduce)").matches,this.onframe=null,this.id="idle",this.t0=performance.now(),this.last=-1,this.
o={},this.end=null,this.blend=0;let tick=now2=>{this.raf=requestAnimationFrame(tick),this.step(now2)};this.raf=requestAnimationFrame(tick)}play(id,o={}){if(!A[id])throw new Error("\
No animation called "+id);this.end?.(!1),this.from=this.pose;let p=this.pose?._;return p&&p.left>5&&id!==this.id&&(this.rest={l:around(this.pose,{...this.opts,...this.o}),n:5}),this.
blend=this.pose?6:0,this.id=id,this.o={cycles:1,...o},this.forever=o.cycles===0,this.forever&&(this.o.cycles=1e6),this.t0=performance.now(),this.last=-1,new Promise(r2=>{this.end=ok=>{
this.end=null,r2(ok)}})}look(x,y){this.lx=x,this.ly=y}step(now2){let f=Math.floor((now2-this.t0)/1e3*fpsOf(this.id)*(this.opts.speed||1));if(f===this.last||f<0)return;let n=f-this.
last;this.last=f;let a2=A[this.id],len=total(this.id,this.o.cycles,this.o.inHand);if(!this.forever&&f>=len){if(a2.hold)f=len-1;else{let end=this.end;if(end&&(end(!0),this.end||this.
last===-1))return;f=a2.once?len-1:f%len}a2.hold&&this.end?.(!0)}let o={...this.opts,...this.o};this.lx!==void 0&&(o.lx=this.lx,o.ly=this.ly);let P=poseAt(this.id,this.still?a2.item?
PULL+20:a2.once?Math.min(20,a2.len-1):20:f,o);if(this.blend>0&&this.from&&!this.still){let t=ease2(1-this.blend/7);for(let k in REST){let v=this.from[k];k==="rot"&&(v-=Math.round((v-
P[k])/TAU)*TAU),P[k]=lerp3(v,P[k],t)}this.blend-=1}this.pose=P;let d=render(P,o);if(this.rest&&!this.still){let{l,n:n2}=this.rest;pieces2(d,l[0],n2/6,!0),pieces2(d,l[1],n2/6),--this.
rest.n<1&&(this.rest=null)}paint2(this.canvas,d),this.onframe?.(n,f)}destroy(){cancelAnimationFrame(this.raf)}}let kit2={REST,INK,WHITE,PAPER,layer,part,inked,ell,rect,line,blob,poly,
still,lerp:lerp3,ease:ease2,clamp:clamp2,wave,ITEMS,frame:(id,f,o={})=>{let was=o.from,k=was?.P?o.mix:1;MIRROR=o.flip??o.dir>0;try{let P=poseAt(id,f,o);if(k<1){let e2=ease2(k);for(let key in REST){
let v=was.P[key];key==="rot"&&(v-=Math.round((v-P[key])/TAU)*TAU),P[key]=lerp3(v,P[key],e2)}}if(k<1){was.P.shades&&!P.shades&&(P.shades=was.P.shades*(1-k)),was.P.birdshades&&k<.6&&
(P.birdshades=1);let w=was.P.wig;w&&!P.wig&&(P.wig=(d2,X,front)=>{let[u,v]=at(X(26),20);grow(d2,1-k,u,v,l=>w(l,X,front))})}let last=was?.P?._.id,d=render(P,k<1&&last!==id&&!(HANDED.
includes(last)&&HANDED.includes(id))?{...o,coming:k}:o);return k<1&&was.P._.left>5&&was.P._.id!==id&&(was.rest??=around(was.P,was.o),pieces2(d,was.rest[0],1-k,!0),pieces2(d,was.rest[1],
1-k)),d.P=P,d.o=o,d}finally{MIRROR=!1}},crop:fn=>{let l=layer();fn(l);let x0=104,y0=80,x1=0,y1=0;l.forEach((c,i)=>{if(!c)return;let x=i%104,y=i/104|0;x0=Math.min(x0,x),x1=Math.max(
x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)});let px=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)px.push(l[y*104+x]);return{w:x1-x0+1,h:y1-y0+1,px}},picture:(w,h,fn)=>{let l=layer();
fn(l);let px=[],a2=16-(w>>1),b=20-h+2;for(let y=0;y<h;y++)for(let x=0;x<w;x++)px.push(x+a2>=0?l[(y+b)*104+x+a2]:null);return{w,h,px}},task:(d,i,x,y,f)=>{let n=i%3;if(n===0)part(d,l=>rect(
l,x-4,y,7,1),GREY,{tidy:!1}),part(d,l=>line(l,x-4,y-1,x-6,y-6,1,2),GREY,{tidy:!1}),f%12<7&&put(d,x-4,y-4,"#8fd6ff");else if(n===1)part(d,l=>{rect(l,x-5,y-1,9,2)},["#8b62e0"],{tidy:!1}),
rect(d,x-4,y-2,3,1,PAPER),rect(d,x,y-2,3,1,PAPER),f%24<5&&line(d,x-1,y-2,x-1+f%24-2,y-5,WHITE);else{let u=x-2+Math.round(2*Math.sin(f/6));part(d,l=>{rect(l,u-2,y-4,4,4),line(l,u+2,
y,u+4,y+1)},["#a9e0ff"],{tidy:!1})}},infoOf:()=>Object.fromEntries(ANIMS.map(k=>[k,{name:A[k].name,group:A[k].group,once:!!A[k].once}])),introOf:id=>A[id]?.item?PULL:0,outroOf:id=>A[id]?.
item&&A[id].back!=="gone"?PULL:0,...EXTRA},api={id:ID,name:NAME,OUTFITS,SLOTS:SLOTS2,COLOURS:COLOURS2,CREW:[],fpsOf,A,ANIMS,ITEMS,W:104,H:80,OX:16,OY:20,FPS:16,FLOOR:55,PULL,total,
draw,layer,paint:paint2,Mascot,kit:kit2};typeof module<"u"?module.exports=api:(root.PIXEL_MASCOTS??={})[ID]=api})(typeof globalThis<"u"?globalThis:this);let rnd3=n=>Math.random()*n,
arch=t=>4*t*(1-t),smooth=t=>t*t*(3-2*t),HIGH=36,SCENES={flock:async s=>{let p=s.pet,u=s.u,on=s.ground;await s.walk(s.inside(p.x,80)),s.set("roof");let x=p.x,k=-p.dir,seats=p.wears===
"plain"?[[4,26],[22,24],[13,27],[9,36],[18,35]]:[[2,26],[22,24],[7,35],[17,34],[12,44]],tones=["sand","cocoa","slate","rose","brown"],off=0;seats.forEach(async([a2,b],i)=>{await s.
wait(500+i*620);let side=i%2?1:-1,from=[side>0?s.w+40:-40,60+rnd3(on.y*.4)],to=[x+k*a2*u,on.y-(b+5)*u],land=.28,gone=side*(260+rnd3(200)),T=9e3-i*620;await s.actor("bird",T,t=>{let tt=off?
Math.min(1,(performance.now()-off)/900):0;if(off)return{x:to[0]+gone*tt,y:to[1]-300*smooth(tt)-30*tt,flip:side>0,fade:tt>.95?0:1,o:{fly:1}};let e2=Math.min(1,t/land),q=1-(1-e2)**2;
return{x:lerp2(from[0],to[0],q),y:lerp2(from[1],to[1],q)-20*arch(e2),flip:side<0,o:{fly:e2<1?1:0}}},{colour:tones[i]})}),await s.wait(5600);let n=s.play("sneeze");await s.wait(1250),
off=performance.now(),s.shake(4),await n,await s.play("oops")},flood:async s=>{let p=s.pet,u=s.u,on=s.ground,top=on.y-9*u;await s.walk((on.x0+on.x1)/2),s.set("stare");let sea=s.box(
0,s.h,s.w,s.h,`background:linear-gradient(#a9e0eacc 0 ${u}px,#5b9becb0 ${u}px ${4*u}px,#3568b8b0);`),level=s.h,to=async(y,ms)=>{let a3=level;await s.carry(ms,t=>{level=lerp2(a3,y,smooth(
t)),sea.at(0,level)})};await to(top,2600),s.set("float");let crew=[0,1,2].map(i=>s.actor("swim",7e3,t=>({x:lerp2(-60,s.w+60+52*u,t)-i*26*u,y:top-5*u+1.5*Math.sin(t*50+i),flip:!0}),
{look:i})),a2=p.x;await s.wait(600),await s.walk(on.x0+60,"float"),await s.walk(on.x1-60,"float"),await s.all(crew),await s.walk(a2,"float"),s.set("stare"),await to(s.h,1800),sea.away(
0),await s.play("giggle")},rain:async s=>{let p=s.pet,on=s.ground;s.set("stare");let got=null,n=14,gold=5+rnd3(6)|0;for(let i=0;i<n&&!got;i++){let x=40+rnd3(s.w-80),spin=rnd3(6)-3;
s.actor("yuzu",i===gold?3800:2600,t=>({x,y:lerp2(-20,on.y-6,t),turn:Math.round(spin*t/(Math.PI/2))*Math.PI/2,fade:Math.min(1,(1-t)*12)}),{gold:i===gold,onclick:at=>(i===gold&&(got=
at),!0)}),await s.wait(330)}for(let i=0;i<24&&!got;i++)await s.wait(150);if(!got){await s.play("chew");return}s.found(),s.burst(got.x,got.y,["#ffc94d","#fff3c4","#ffb02e"],22,90),await s.
play("party")},wall:async s=>{s.say("Good wall.",3e3),await s.play("idle",{cycles:2}),await s.play("hearts")},space:async s=>{s.say("He was up there too.",4e3),await s.play("ride")}},
own=PIXEL_MASCOTS.bruno,{kit,COLOURS:FURS,OX:LEFT,OY:TOP,FLOOR:GROUND,FPS:RATE,A:ANIM}=own,{lerp:lerp2}=kit,SNOWY=["winter","santa"],LOOKS=own.SLOTS,WOODEN=["#5b3a29","#8a5a3b","#b\
98154"];Object.assign(kit.ITEMS,{bucket:(d,x,y)=>{kit.part(d,l=>kit.poly(l,[[x-6,y-8],[x+7,y-8],[x+5,y+.9],[x-4,y+.9]]),WOODEN,{tidy:!1}),kit.rect(d,x-5,y-8,11,2,"#a9e0ea"),kit.rect(
d,x-5,y-3,11,1,"#c9a24a")},song:(d,x,y)=>{kit.ITEMS.note(d,x,y),kit.rect(d,x-2,y-7,5,6,kit.PAPER),kit.rect(d,x+1,y-7,1,5,kit.INK),kit.rect(d,x-1,y-3,2,2,kit.INK),kit.rect(d,x+2,y-6,
1,1,kit.INK)},book:(d,x,y)=>{kit.part(d,l=>kit.rect(l,x-5,y-6,11,7),["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),kit.rect(d,x-4,y,10,1,kit.PAPER),kit.rect(d,x-2,y-4,5,1,"#ffd166")},lily:(d,x,y)=>{
kit.part(d,l=>kit.ell(l,x,y-1,7,2.2),["#2c7a4b","#46b06a","#8fdc95"],{tidy:!1}),kit.part(d,l=>kit.ell(l,x+2,y-4,2.4,2),["#e77fa4","#ffb9d1","#fff2f7"],{tidy:!1})},basket:(d,x,y)=>{
kit.pup(d,x,y-3,0,{kind:1,lie:1}),kit.part(d,l=>kit.poly(l,[[x-9,y-5],[x+10,y-5],[x+8,y+.9],[x-7,y+.9]]),["#a8742f","#d8a868","#f2d29a"],{tidy:!1})}});let middle=fn=>{let l=kit.layer();
return fn(l),l},SOLO={bird:(f,o={})=>middle(l=>kit.birdie(l,36,25,FURS[o.colour||"sand"][3],{flap:o.fly?.55+.5*Math.sin(f*Math.PI/3):0,air:!!o.fly,eye:o.fly||f%60>3?"open":"shut"})),
pup:(f,o={})=>middle(l=>kit.pup(l,36,27,f,{kind:o.look||0,walk:!0})),swim:(f,o={})=>middle(l=>{kit.pup(l,36,27,f,{kind:o.look||0,lie:!0});for(let i=(26+own.OY)*own.W;i<l.length;i++)
l[i]=null}),yuzu:(f,o={})=>middle(l=>o.gold?kit.part(l,q=>kit.ell(q,36,20,4.4,4.2),["#c98a1b","#ffe066","#ffffff"]):kit.ITEMS.yuzu(l,36,23))};Object.assign(own,{about:"A capybara, \
and the bird that lives on him",feet:{x:38+LEFT,y:GROUND+1+TOP},body:{w:50,h:38,over:12,reach:34},turn:"flip",faces:-1,anims:kit.infoOf(),draw:(id,f,o)=>SOLO[id]?SOLO[id](f,o):kit.
frame(id,f,o),intro:kit.introOf,outro:kit.outroOf,fps:id=>ANIM[id]?.fps||RATE,states:{idle:["idle","idle","sway","roof","stare"],quiet:["quiet","roof"],moment:["preen","yawn","scra\
tch","chirp","butterfly","stalk","bath","soak","sneeze","ball","warmup","spa","hiccup","leaf"],thinking:["think","ponder","chew"],writing:["work","rush","scribe"],tool:["read","sni\
ff","dig"],subagents:["teach"],calling:["call"],thanks:["thanks"],compacting:["load","warmup"],waiting:["hey","wave","ask","knock"],done:["party","dance","proud"],failed:["faint","\
dizzy","sulk","oops"],asleep:["sleep","bathnap"],waking:["wake","stretch"],tap:["hearts","nuzzle","peck"],tickle:["giggle","sit"],hungry:["hungry","tummy","wilt","tempted","bowl"],
full:["full"],kick:["stretch"],growing:["grow"],hello:["wave"],meet:["nuzzle","wave","hearts","dance"],give:["give"],take:["take"],drag:["drag"],air:["fall"],land:["land"],scared:[
"scared"],slip:["slip"],unmoved:["stare"],faint:["ko"],revive:["getup"],leap:["leap"],party:["cheer"],hero:["hero"]},moves:Object.fromEntries([["walk"],["run"],["flee",{hidden:!0}],
["carry"],["sneak"],["crew",{level:2}],["float",{hidden:!0}],["sled",{wear:SNOWY,ice:!0}]].map(([k,more])=>[k,{id:k,speed:ANIM[k].speed,...more}])),pranks:{tower:3},foods:[{id:"mel\
on",name:"Slice of melon",eat:"eat"},{id:"corn",name:"Corn cob",eat:"eat-corn"},{id:"grass",name:"Grass",eat:"eat-grass"},{id:"yuzu",name:"Yuzu",eat:"eat-yuzu",level:3}].map(f=>({...f,
skip:!0})),things:[{id:"tea",name:"Bowl of tea",use:"drink",quick:!0},{id:"bucket",name:"Bucket for a bath",use:"bath"},{id:"song",name:"Sheet of music",use:"chirp",says:!0},{id:"b\
all",name:"Ball",use:"ball",quick:!0},{id:"gift",name:"Present",use:"party",gives:"snack"},{id:"book",name:"Book",use:"read",quick:!0},{id:"lily",name:"Water lily",use:"ride"},{id:"\
basket",name:"Basket",gives:"friend"}],thing:id=>kit.crop(l=>kit.ITEMS[id](l,30,50)),costume:"iron",wear:[{id:"plain",name:"Just the bird"},{id:"yuzu",name:"Yuzu on top",level:2},{
id:"bow",name:"Bow tie",level:2},{id:"winter",name:"Woolly hats",level:3},{id:"scarf",name:"Scarf",level:3},{id:"santa",name:"Santa hats",level:4,season:"christmas"},{id:"straw",name:"\
Straw hats",level:4},{id:"towel",name:"Bath towels",level:5},{id:"lei",name:"Garland of flowers",level:5},{id:"flowers",name:"Flower crowns",level:6},{id:"bandana",name:"Bandana",level:4},
{id:"tophat",name:"Top hats",level:5},{id:"bell",name:"Little bell",level:5},{id:"party",name:"Party hats",level:6},{id:"cowboy",name:"Cowboy hats",level:7},{id:"crown",name:"Crown\
s",level:8},{id:"frog",name:"Frog suits",level:8},{id:"iron",name:"Iron suits",level:9}],colours:[{id:"brown",name:"Brown"},{id:"sand",name:"Sand",level:2},{id:"cocoa",name:"Cocoa",
level:3},{id:"slate",name:"Slate",level:5},{id:"mint",name:"Mint",level:6},{id:"rose",name:"Rose",level:7},{id:"snow",name:"Snow",level:10}].map(c=>({swatch:FURS[c.id][0][1],...c})),
slots:LOOKS,dress:(outfit,colour)=>({outfit,colour}),secrets:[{id:"boom",name:"Never looks back",hint:"Cool capybaras do not"},{id:"fine",name:"Everything is fine",hint:"It is a bi\
t warm in here"},{id:"bow",name:"King of the pond",hint:"On the front of a very big ship"},{id:"cub",name:"Everything the light touches",hint:"One day all this will belong to the b\
ird"},{id:"zen",name:"Enlightened",hint:"He has let go of everything"},{id:"wig",name:"Slow motion at the beach",hint:"He is on duty today"},{id:"duel",name:"High noon",hint:"This \
pond is not big enough for both"},{id:"sub",name:"Dive, dive, dive",hint:"He goes below"},{id:"yuzus",name:"The tower of yuzus",hint:"The bird has a plan and he holds still"},{id:"\
flock",name:"Popular",hint:"The bird told its friends",play:SCENES.flock},{id:"flood",name:"High water",hint:"He does not mind at all",play:SCENES.flood},{id:"rain",name:"One in a \
hundred",hint:"It rains fruit. Catch the golden one",play:SCENES.rain,byHand:!0},{id:"wall",name:"Made friends with the wall",hint:"Throw him at the side of the window, hard",on:"w\
all",play:SCENES.wall},{id:"space",name:"Did not come back alone",hint:"Throw him straight up, out of sight",on:"space",play:SCENES.space},{id:"flake",name:"A snowflake on his nose",
hint:"He needs something warm to wear",wear:SNOWY},{id:"snowcap",name:"Snowed in",hint:"He needs something warm to wear",wear:SNOWY}],achievements:[{id:"baths-10",name:"Squeaky cle\
an",how:"Run him 10 baths",when:{count:"item:bucket",of:10}},{id:"tea-10",name:"Tea time",how:"Give him 10 bowls of tea",when:{count:"item:tea",of:10}},{id:"pups-5",name:"Room for \
one more",how:"Open 5 baskets",when:{count:"item:basket",of:5}},{id:"sit-5",name:"End of discussion",how:"Make him sit down 5 times",when:{count:"anim:sit",of:5}},{id:"thrown",name:"\
Did not mind",how:"Throw him into a wall and into space",when:{secretsOf:["wall","space"]}},{id:"movies",name:"Star of the show",how:"See five of his famous scenes",when:{secretsOf:[
"boom","bow","cub","wig","duel"]}},{id:"furs",name:"Every coat",how:"Try on all of his colours",when:{each:["brown","sand","cocoa","slate","mint","rose","snow"].map(c=>"colour:"+c)}},
{id:"hats",name:"Hats for two",how:"Try on every hat",when:{each:LOOKS.head.map(c=>"wear:"+c)}}],sayings:["It will compile when it compiles.","Have you tried sitting in warm water?",
"The bird says hi.","No rush.","Everyone is welcome here.","He is not asleep. He is reviewing."],little:{names:["brown","sand","slate","cocoa","rose"],w:34,h:22,feet:{x:17,y:21},gap:26,
scale:1,speed:22,fps:RATE,total:(i,state)=>state==="happy"?24:48,draw:(i,state,f,{dir}={})=>({...kit.picture(34,22,l=>{let up=state==="happy"||state==="done";kit.pup(l,4,up?-Math.round(
2*Math.abs(Math.sin(f/4))):0,f,{kind:i%5,walk:state==="walking"||state==="jumping",shut:up||state==="resting"&&f%48>44,open:state==="done"&&f%16<8}),state==="working"&&kit.task(l,i,
-8,0,f)}),flip:dir>0})}}),PIXEL_MASCOTS.bruno.acts=[{id:"bath",name:"Run a bath",play:"bath"},{id:"bird",name:"Let the bird sing",play:"chirp"},{id:"yuzu",name:"Balance oranges",play:"\
yuzus"},{id:"stare",name:"Do nothing",play:"stare"},{id:"tower",name:"Build a tower",play:async s=>{await s.prank("tower")||await s.play("yuzus")}}]})(HOME);(function(globalThis,module){
(root=>{let INK="#17131f",WHITE="#ffffff",PAPER="#fbf5ea",layer=()=>new Array(8320).fill(null),M=[1,0,0,1,0,0],at=(x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]],inFrame=(dx,dy,a2,cx2,cy2,fn)=>{
let o=M,c=Math.cos(a2),s=Math.sin(a2),e2=cx2+dx-c*cx2+s*cy2,f=cy2+dy-s*cx2-c*cy2;M=[o[0]*c+o[2]*s,o[1]*c+o[3]*s,-o[0]*s+o[2]*c,-o[1]*s+o[3]*c,o[0]*e2+o[2]*f+o[4],o[1]*e2+o[3]*f+o[5]],
fn(),M=o},still=fn=>{let o=M;M=[1,0,0,1,0,0],fn(),M=o},raw=(l,x,y,c)=>{x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80&&(l[y*104+x]=c)},put=(l,x,y,c)=>{let[u,v]=at(x,
y);raw(l,u,v,c)},cell=(l,x,y)=>(x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80?l[y*104+x]:null),rect=(l,x,y,w,h,c=1)=>{if(h===1&&w>3&&Math.abs(M[1])>.3)return line(l,
x,y,x+w-1,y,c);let[u,v]=at(x,y);M[0]<-.7&&(u-=w-1,v-=h-1);for(let j=0;j<h;j++)for(let i=0;i<w;i++)raw(l,Math.round(u)+i,Math.round(v)+j,c)},art=(l,x,y,rows,pal,flip2)=>{if(M[0]<.85){
let w=rows[0].length,h=rows.length,[u2,v2]=at(x+w/2,y+h/2),r2=Math.ceil(Math.hypot(w,h)/2)+1;for(let q=Math.round(v2)-r2;q<=v2+r2;q++)for(let p=Math.round(u2)-r2;p<=u2+r2;p++){let a2=p-
u2,b=q-v2,i=Math.floor(a2*M[0]+b*M[1]+w/2),j=Math.floor(a2*M[2]+b*M[3]+h/2),k=rows[j]?.[flip2?w-1-i:i];pal[k]&&raw(l,p,q,pal[k])}return}let[u,v]=at(x,y).map(Math.round);rows.forEach(
(r2,j)=>[...r2].forEach((k,i)=>{pal[k]&&raw(l,u+(flip2?r2.length-1-i:i),v+j,pal[k])}))},fill=(l,p,c)=>{let a2=1e9,b=-1e9;for(let[,y]of p)a2=Math.min(a2,y),b=Math.max(b,y);for(let y=Math.
floor(a2);y<=b;y++){let v=y+.01,cut=[];for(let i=0,j=p.length-1;i<p.length;j=i++){let[m,n]=p[i],[q,r2]=p[j];n>v!=r2>v&&cut.push((q-m)*(v-n)/(r2-n)+m)}cut.sort((m,n)=>m-n);for(let i=0;i+
1<cut.length;i+=2)for(let x=Math.ceil(cut[i]-.01);x<cut[i+1]-.01;x++)raw(l,x,y,c)}},poly=(l,p,c=1)=>fill(l,p.map(([x,y])=>at(x,y)),c),blob=(l,p,c=1)=>{let o=[],n=p.length;for(let i=0;i<
n;i++){let[a2,b,d,e2]=[-1,0,1,2].map(k=>p[(i+k+n)%n]);for(let t=0;t<.95;t+=.1)o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a2[k])*t+(2*a2[k]-5*b[k]+4*d[k]-e2[k])*t*t+(3*b[k]-a2[k]-3*d[k]+e2[k])*
t**3)))}poly(l,o,c)},ell=(l,cx2,cy2,rx,ry,c=1)=>{let[u,v]=at(cx2,cy2);if(Math.abs(M[1])>.3&&Math.abs(rx-ry)>.5){let o=[];for(let i=0;i<28;i++)o.push([cx2+rx*Math.cos(i*TAU/28),cy2+
ry*Math.sin(i*TAU/28)]);return poly(l,o,c)}for(let y=Math.ceil(v-ry);y<=v+ry;y++)for(let x=Math.ceil(u-rx);x<=u+rx;x++)((x-u)/rx)**2+((y-v)/ry)**2<=1&&raw(l,x,y,c)},curve=(l,p,w0,w1,col2=1)=>{
let[a2,b,c,d]=p.map(q=>at(...q));for(let i=0;i<=60;i++){let t=i/60,v=1-t,q=k=>v**3*a2[k]+3*v*v*t*b[k]+3*v*t*t*c[k]+t**3*d[k],r2=(w0+(w1-w0)*t)/2,x=q(0),y=q(1);if(r2<.8){raw(l,x,y,col2);
continue}for(let Y=Math.floor(y-r2);Y<=y+r2;Y++)for(let X=Math.floor(x-r2);X<=x+r2;X++)(X+.5-x)**2+(Y+.5-y)**2<=r2*r2+.2&&raw(l,X,Y,col2)}},line=(l,x0,y0,x1,y1,c=1,w=1)=>{let a2=at(
x0,y0),b=at(x1,y1),n=Math.max(1,Math.ceil(Math.max(Math.abs(a2[0]-b[0]),Math.abs(a2[1]-b[1]))));for(let i=0;i<=n;i++)for(let j=0;j<w;j++)raw(l,a2[0]+(b[0]-a2[0])*i/n+j,a2[1]+(b[1]-
a2[1])*i/n,c)},tidy=(s,a2,b,c,d)=>{for(let k=0;k<2;k++){let o=s.slice();for(let y=b;y<=d;y++)for(let x=a2;x<=c;x++){let i=y*104+x,m=(x&&o[i-1]?1:0)+(x<103&&o[i+1]?1:0)+(y&&o[i-104]?
1:0)+(y<79&&o[i+104]?1:0);o[i]&&m<2?s[i]=null:!o[i]&&m>2&&(s[i]=o[i-1]||o[i+1])}}};function part(d,fn,ramp2,o={}){let s=layer();fn(s);let a2=104,b=80,c=-1,e2=-1;for(let i=0;i<s.length;i++)
if(s[i]){let x=i%104,y=(i-x)/104;x<a2&&(a2=x),x>c&&(c=x),y<b&&(b=y),y>e2&&(e2=y)}if(c<0)return s;a2=Math.max(0,a2-1),b=Math.max(0,b-1),c=Math.min(103,c+1),e2=Math.min(79,e2+1),o.tidy!==
!1&&tidy(s,a2,b,c,e2);let g=(x,y)=>x<0||y<0||x>=104||y>=80?null:s[y*104+x],[dk,base,hi]=ramp2.length>2?ramp2:ramp2.length>1?[ramp2[0],ramp2[1],ramp2[1]]:[ramp2[0],ramp2[0],ramp2[0]],
n=o.n??1,q=Math.ceil(n*.7),h=Math.max(1,n-1);for(let y=b;y<=e2;y++)for(let x=a2;x<=c;x++)g(x,y)?d[y*104+x]=s[y*104+x]!==1?s[y*104+x]:!g(x,y+n)||!g(x+h,y)||!g(x+q,y+q)?dk:!g(x,y-1)||
!g(x-1,y-1)?hi:base:o.ink!==null&&(g(x-1,y)||g(x+1,y)||g(x,y-1)||g(x,y+1))&&(d[y*104+x]=o.ink||INK);return s}let inked=(d,x,y,rows,pal,flip2)=>part(d,l=>art(l,x,y,rows,pal,flip2),[
WHITE],{tidy:!1}),shadow=(d,cx2,w,k=1)=>{for(let i=0;i<2;i++)for(let x=Math.round(cx2-w);x<=cx2+w;x++){let j=Math.round(56+i+20)*104+x+16;x+16>=0&&x+16<104&&!d[j]&&Math.abs(x-cx2)<=
w-i*3&&(d[j]=k>.6?"#00000070":"#00000048")}},TAU=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU*(f*n/48+o)),DEG=Math.PI/180,lerp3=(a2,b,t)=>a2+(b-a2)*t,clamp2=(v,a2=0,b=1)=>Math.max(a2,Math.
min(b,v)),ramp=(f,a2,b)=>clamp2((f-a2)/(b-a2)),ease2=t=>t*t*(3-2*t),arc=t=>4*t*(1-t),snap=t=>1+2.3*(t-1)**3+1.3*(t-1)**2,go=(f,a2,b)=>ease2(ramp(f,a2,b)),bump=(f,a2,b,c,d)=>go(f,a2,
b)*(1-go(f,c,d)),hash=n=>{let s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},keys=(f,...k)=>{if(f<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(f<=k[i][0])return lerp3(
k[i-1][1],k[i][1],go(f,k[i-1][0],k[i][0]));return k[k.length-1][1]},flip=(f,n,w=5)=>{let s=Math.floor(f/n)%2?1:-1;return lerp3(-s,s,go(f%n,0,w))},hex=c=>[1,3,5].map(i=>parseInt(c.slice(
i,i+2),16)),mix=(a2,b,t)=>{let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(lerp3(v,q[i],clamp2(t))).toString(16).padStart(2,"0")).join("")},grow=(d,k,x,y,fn)=>{if(k>=1)return fn(
d);if(k<.1)return;let t=layer();fn(t);let cx2=Math.round(x)+16,cy2=Math.round(y)+20,s=layer(),side=(l,i)=>!l[i-1]||!l[i+1]||!l[i-104]||!l[i+104],edge=0,ink2=0,n=0;for(let i=104;i<8216;i++)
t[i]&&side(t,i)&&(edge++,t[i]===INK&&ink2++);for(let v=0;v<80;v++)for(let u=0;u<104;u++){let p=Math.round(cx2+(u-cx2)/k),q=Math.round(cy2+(v-cy2)/k),c=p>=0&&q>=0&&p<104&&q<80&&t[q*
104+p];c&&(s[v*104+u]=c,n++)}if(ink2>edge*.6){if(n<14)return;let o=s.slice();for(let i=104;i<8216;i++)!s[i]&&[i-1,i+1,i-104,i+104].some(j=>s[j]&&s[j]!==INK)&&(o[i]=INK);for(let i=0;i<
o.length;i++)s[i]=o[i]}s.forEach((c,i)=>{c&&(d[i]=c)})},pieces2=(d,t,k,free)=>{if(k<=0)return;let seen=new Uint8Array(8320);for(let s=0;s<t.length;s++)if(t[s]&&!seen[s]){let q=[s];
seen[s]=1;let l=104,r2=0,b=0;for(let h=0;h<q.length;h++){let x=q[h]%104,y=q[h]/104|0;l=Math.min(l,x),r2=Math.max(r2,x),b=Math.max(b,y);for(let v=y-1;v<y+2;v++)for(let u=x-1;u<x+2;u++){
let i=v*104+u;u>=0&&v>=0&&u<104&&v<80&&t[i]&&!seen[i]&&(seen[i]=1,q.push(i))}}let mine=new Set(q),m=(l+r2)/2,w=Math.ceil((r2-l)/2*k),top=Math.min(...q)/104|0;for(let y=b-Math.ceil(
(b-top)*k);y<=b;y++)for(let x=Math.round(m-w);x<=m+w;x++){let i=Math.round(b+(y-b)/k)*104+Math.round(m+(x-m)/k),j=y*104+x;mine.has(i)&&!(free&&d[j])&&(d[j]=t[i])}}},ground=(d,fn,y=55)=>{
let t=layer();fn(t);for(let i=0;i<104*(y+20+1);i++)t[i]&&(d[i]=t[i])},GOLD=["#c98a1b","#ffc94d","#ffe9a0"],REDS=["#a81b2c","#d62f3f","#f0616a"],FUR=["#c9cbe6","#ffffff","#ffffff"],
WOOD=["#5b3a29","#8a5a3b","#b98154"],GREEN=["#2c7a4b","#46b06a","#8fdc95"],BLUE=["#3568b8","#5b9bec","#a9d1ff"],GREY=["#5a5b67","#8a8c9c","#c3c6d4"],DUSTY="#a09ab0",star=(d,x,y,n,c=GOLD[1])=>{
for(let i=-n;i<=n;i++)raw(d,x+i,y,c),raw(d,x,y+i,c);raw(d,x,y,WHITE)},twinkle=(d,f,spots,c)=>{for(let[x,y,t]of spots){let k=(f+t)%48;k<20&&star(d,x,y,k>4&&k<14?2:k>2&&k<18?1:0,c)}},
heart=(d,x,y,c,big)=>art(d,x,y,big?[".##.##.","#######","#######",".#####.","..###..","...#..."]:["#.#","###",".#."],{"#":c}),hearts=(d,f,x,y,n=3,a2=4,step2=8)=>{for(let i=0;i<n;i++){
let k=f-a2-i*step2;k<0||k>24||heart(d,x+(i%2?7:-5)*(.4+k/40)+Math.sin(k/4+i)*1.5,y-k*.8,["#ff6b8a","#ff9db0","#ff4d6d"][i%3],k>4&&k<18)}},zz=(d,f,x,y)=>{for(let o of[0,24]){let k=(f+
o)%48;k<40&&art(d,x-k/7+Math.sin(k/6)*1.5,y-k/4,k>18?["####","..#.",".#..","####"]:["###",".#.","###"],{"#":k>32?"#6d6a94":"#cfc8ff"},MIRROR)}},dust=(d,k,x,w=12,y=55)=>{if(k>=0&&k<
8)for(let s of[-1,1]){let z=1.8-k*.2;ell(d,x+s*(w+k*1.4),y-k*.5,z,z,DUSTY),k<6&&ell(d,x+s*(w-4+k),y-1-k*.8,z*.7,z*.7,"#7d788f")}},smoke=(d,f,x,y,a2=-1e9,b=1e9,c=["#5d5967","#3a3742"])=>{
for(let i=0;i<3;i++){let p=(f+i*8)%24,k=p/24;if(f-p<a2||f-p>b)continue;let z=1+k*1.8;ell(d,x+Math.sin(k*4+i)*2,y-k*14,z,z,k>.6?c[1]:c[0])}},steam=(d,f,x,y,n=3,w=5)=>{for(let i=0;i<
n;i++){let p=(f+i*48/n)%48,k=p/48;for(let j=0;j<4;j++)k>.05&&k<.9&&raw(d,x+(i-(n-1)/2)*w+Math.sin((y-k*16-j)*.7+i)*1.4,y-k*16-j,k>.65?"#8f8bab88":"#dcd8f0")}},confetti=(d,f,x,y,k0)=>{
let k=f-k0;if(!(k<0||k>20)){for(let i=0;i<14;i++){let a2=i*TAU/14+.2,z=Math.sqrt(k)*4.2;raw(d,x+Math.cos(a2)*z,y+Math.sin(a2)*z*.85+k*k*.03,["#ff6b7d","#ffd166","#4fd18b","#6cc4ec",
"#b496f5"][i%5]),k<15&&raw(d,x+Math.cos(a2+.2)*z*.6,y+Math.sin(a2+.2)*z*.5+k*k*.02,["#ffd166","#b496f5","#ff6b7d"][i%3])}k<2&&star(d,x,y,2)}},bubble=(d,x,y,w,h,draw3,k=1,tail=1)=>grow(
d,k,tail>0?x+w-3:x+3,y+h+2,d2=>still(()=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(t,x,y+1,w,h-2,PAPER),rect(t,tail>0?x+w-6:x+3,y+h,3,1,PAPER),put(t,tail>0?x+w-4:x+3,y+h+1,PAPER)},
[PAPER],{tidy:!1}),k>=1&&draw3?.(x,y,d2)})),LETTERS={H:["#.#","#.#","###","#.#","#.#"],O:["###","#.#","#.#","#.#","###"],N:["#..#","##.#","#.##","#..#","#..#"],K:["#.#","#.#","##.",
"#.#","#.#"],"!":["#","#","#",".","#"],"?":["##.","..#",".#.","...",".#."],Z:["###","..#",".#.","#..","###"],F:["###","#..","##.","#..","#.."],I:["#","#","#","#","#"],E:["###","#..",
"##.","#..","###"],".":[".",".",".",".","#"],Y:["#.#","#.#",".#.",".#.",".#."],B:["##.","#.#","##.","#.#","##."],A:[".#.","#.#","###","#.#","#.#"],G:[".##","#..","#.#","#.#",".##"],
" ":[".."]},MIRROR=!1,word=(d,x,y,t,c=INK)=>{for(let k of MIRROR?[...t].reverse():t)still(()=>art(d,x,y,LETTERS[k],{"#":c},MIRROR)),x+=LETTERS[k][0].length+1},drop=(d,x,y,c="#7cc7f\
f")=>{raw(d,x,y-1,c),raw(d,x,y,c),raw(d,x-1,y,c)},stars3=(d,f,x,y,r2=8)=>{for(let i=0;i<3;i++){let a2=TAU*(f/24+i/3);Math.sin(a2)>-.95&&star(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*2.4,
1)}},ITEMS={bread:(d,x,y)=>part(d,l=>{rect(l,x-4,y-4,9,5),rect(l,x-3,y-6,7,2)},["#b9783a","#e6b06a","#f8d9a2"]),crumb:(d,x,y)=>part(d,l=>{rect(l,x-1,y-2,3,2),rect(l,x,y-1,3,2)},["#\
b9783a","#e6b06a","#f8d9a2"],{tidy:!1}),grass:(d,x,y)=>part(d,l=>{for(let[i,h]of[[-3,5],[-1,8],[1,7],[3,4]])line(l,x+i*.4,y,x+i,y-h,1,2)},GREEN,{tidy:!1}),corn:(d,x,y)=>{part(d,l=>ell(
l,x,y-5,2.6,5),GOLD);for(let i=0;i<4;i++)put(d,x-1+i%2*2,y-8+i*2,GOLD[0]);part(d,l=>blob(l,[[x-4,y-5],[x-1,y-2],[x+1,y-2],[x+4,y-5],[x+2,y+1],[x-2,y+1]]),GREEN)},melon:(d,x,y,k=3)=>{
part(d,l=>poly(l,[[x-7,y-7],[x+8,y-7],[x+5,y-2],[x+2,y+.9],[x-2,y+.9],[x-5,y-2]]),["#2c7a4b","#46b06a","#46b06a"]),poly(d,[[x-5,y-7],[x+6,y-7],[x+3,y-2],[x+1,y-.9],[x-1,y-.9],[x-3,
y-2]],"#ff5f6d");for(let[i,j]of[[-2,-5],[1,-4],[3,-6],[0,-2]])put(d,x+i,y+j,INK)},yuzu:(d,x,y)=>{part(d,l=>ell(l,x,y-3,3.4,3.2),["#d9821e","#ffb02e","#ffd98a"]),rect(d,x,y-7,2,1,"#\
46b06a")},mug:(d,x,y)=>{part(d,l=>{rect(l,x+3,y-5,3,1),rect(l,x+5,y-5,1,4),rect(l,x+3,y-2,3,1)},BLUE,{tidy:!1}),part(d,l=>rect(l,x-3,y-7,7,8),BLUE,{tidy:!1}),rect(d,x-2,y-7,5,1,"#7\
a4a2a")},fish:(d,x,y)=>{part(d,l=>{ell(l,x,y-2,4,2.2),poly(l,[[x+3,y-2],[x+7,y-5],[x+7,y+1]])},BLUE,{tidy:!1}),put(d,x-2,y-2,INK)},gift:(d,x,y)=>{part(d,l=>rect(l,x-5,y-8,11,9),REDS,
{tidy:!1}),rect(d,x-5,y-9,11,2,REDS[2]),rect(d,x,y-9,2,10,GOLD[1]),part(d,l=>{rect(l,x-3,y-12,3,2),rect(l,x+2,y-12,3,2)},GOLD,{tidy:!1})},egg:(d,x,y,gold)=>part(d,l=>ell(l,x,y-3.4,
3.4,4.2),gold?GOLD:["#c9b79a","#f4e7d0","#ffffff"]),ball:(d,x,y,a2=0)=>part(d,l=>{let[u,v]=at(x,y-4);for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)i*i+j*j<=20&&raw(l,u+i,v+j,i*i+j*j<
2?GOLD[1]:["#d62f3f","#ffffff"][Math.floor(((Math.atan2(j,i)-a2)/TAU%1+2)*6)%2])},REDS,{tidy:!1}),note:(d,x,y)=>{part(d,l=>rect(l,x-4,y-9,9,10),["#d9cfae",PAPER,WHITE],{tidy:!1});for(let i=0;i<
3;i++)rect(d,x-2,y-7+i*2,i===2?3:5,1,"#8f8bb8")},sock:(d,x,y)=>{part(d,l=>{rect(l,x-1,y-9,4,7),rect(l,x-4,y-3,7,4)},BLUE,{tidy:!1}),rect(d,x-1,y-9,4,2,WHITE),rect(d,x-1,y-6,4,1,WHITE)},
key:(d,x,y)=>part(d,l=>{ell(l,x,y-7,2.6,2.6),rect(l,x,y-5,2,6),rect(l,x+2,y-1,2,1),rect(l,x+2,y-3,1,1)},GOLD,{tidy:!1}),shoe:(d,x,y)=>{part(d,l=>{rect(l,x,y-7,5,6),rect(l,x-5,y-3,10,
3)},["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),rect(d,x-5,y,10,1,WHITE)}},laptop=(d,x,y,k,f,glow)=>{part(d,l=>rect(l,x,y-1,16,2),GREY,{tidy:!1});let a2=lerp3(0,104,k)*DEG,c=Math.cos(
a2),s=-Math.sin(a2),n=12;if(part(d,l=>{for(let i=0;i<=n;i++)rect(l,x+1+c*i,y-2+s*i,2,1)},["#3c3e4c","#5a5b67","#8a8c9c"],{tidy:!1}),glow&&k>.9)for(let i=2;i<11;i++)put(d,x+3+c*i,y-
2+s*i,(f+i)%12<6?"#8fd6ff":"#5b9bec")},book=(d,x,y,k,f)=>{if(k<1){let a2=Math.PI*ease2(k),u=Math.cos(a2)*12,v=Math.sin(a2)*8,C=["#5a3fa8","#8b62e0","#b496f5"];part(d,l=>rect(l,x-1,
y-7+3,13,5),C,{tidy:!1}),rect(d,x+1,y-7+2,10,5,PAPER);for(let i=0;i<2;i++)rect(d,x+3,y-7+3+i*2,6,1,"#a9a3c9");Math.abs(u)<1.5?part(d,l=>line(l,x,y-1,x,y-7-v+3,1,2),C,{tidy:!1}):(part(
d,l=>poly(l,[[x,y-7+3],[x+u,y-7+3-v],[x+u,y+.9-v],[x,y+.9]]),C,{tidy:!1}),u<0?poly(d,[[x-1,y-7+2],[x+u+2,y-7+2-v],[x+u+2,y-.1-v],[x-1,y-.1]],PAPER):k<.3&&rect(d,x+4,y-7+5-v,5,1,GOLD[1]));
return}part(d,l=>{poly(l,[[x-11-1,y-7+3],[x+11+2,y-7+3],[x+11+1,y+.9],[x-11,y+.9]])},["#5a3fa8","#8b62e0","#8b62e0"],{tidy:!1});for(let s of[-1,1]){let a2=x+(s<0?-10:1);rect(d,a2,y-
7+2-(k>.8?1:0),10,5,PAPER);for(let i=0;i<2;i++)rect(d,a2+2,y-7+3+i*2,6,1,"#a9a3c9")}line(d,x,y-7+2,x,y,"#5a3fa8");let p=f%24/9;if(k>.95&&p<1){let a2=Math.PI*p,u=Math.cos(a2)*9,v=Math.
sin(a2)*6;poly(d,[[x,y-7+1],[x+u,y-7+1-v],[x+u,y-1-v],[x,y-1]],WHITE),line(d,x+u,y-7+1-v,x+u,y-2-v,INK)}},flame=(d,f,x,y,h=9,w=4)=>{let s=(n,o)=>Math.sin(TAU*(f*n/24+o));part(d,l=>blob(
l,[[x-w,y-2],[x-w*.8,y-h*.5],[x-1+s(3,.2),y-h-s(2,0)],[x+w*.7,y-h*.55],[x+w,y-2],[x,y+.9]]),["#dc3a1a","#ff7a1f","#ffb545"],{ink:null}),blob(d,[[x-w*.5,y-1],[x+s(2,.4)*.6,y-h*.6-s(
3,.1)],[x+w*.5,y-1],[x,y+.9]],"#ffe08a")},bitten=(d,item,x,y,left)=>{if(left<=0)return;if(left>=1)return ITEMS[item](d,x,y);let t=layer();ITEMS[item](t,x,y);let a2=104,b=0;for(let i=0;i<
t.length;i++)t[i]&&(a2=Math.min(a2,i%104),b=Math.max(b,i%104));let lim=v=>Math.round(lerp3(a2,b+1,left))-[0,1,2,1,0][v%5];for(let i=0;i<t.length;i++){let u=i%104,v=i/104|0,l=lim(v);
t[i]&&u<=l&&(d[i]=u===l?INK:t[i])}},ID="gus",NAME="Gus",SHADE=38,WIDE=15,PULL=18,SLOTS2={head:["santa","tophat","straw","sailor","party","crown"],neck:["bow","tie","winter","bell"],
full:["bat","bee"]},OUTFITS=["plain",...SLOTS2.neck,...SLOTS2.head,...SLOTS2.full],wears=o=>(o.outfit||"plain").split("+"),NAVY=["#1c2036","#2d3557","#4d5a8c"],COLOURS2={white:[["#\
b7c0dc","#f3f6fd","#ffffff"],["#a3aed0","#dfe5f3","#ffffff"],"#8e9ac2",["#d2601f","#f78f35","#ffb766"]],grey:[["#7d7a7c","#aaa6a3","#cfcbc4"],["#5f5b60","#8b8583","#b5afa8"],"#4c48\
4f",["#c25a4a","#f08a6a","#ffb9a0"]],brown:[["#7a5a3d","#ab8259","#d3ab7d"],["#5b412d","#87633f","#b08a5e"],"#4a3323",["#3a3742","#5d5967","#8a8494"]],night:[["#23253a","#3a3e5c","\
#62688f"],["#1a1b2c","#2c2f49","#4d5277"],"#6f76a6",["#b52a3a","#e8505b","#ff9a94"],"#ffe08a"],gold:[["#c98a1b","#ffc94d","#ffeeb0"],["#b57614","#f2b436","#ffe08a"],"#9a5f10",["#d2\
601f","#f78f35","#ffb766"]],lilac:[["#9a86cf","#cfc0f2","#f0e9ff"],["#8571bd","#b8a6e6","#ded2fa"],"#6f5aa8",["#d2601f","#f78f35","#ffb766"]],blossom:[["#e39ab8","#ffd3e2","#fff2f7"],
["#cf82a4","#ffb9d1","#ffe0ec"],"#c06a90",["#d2601f","#f78f35","#ffb766"]]},REST={dx:0,dy:0,rot:0,zoom:1,by:0,lean:0,sq:0,hx:0,hy:0,ha:0,face:1,beak:0,lx:0,ly:0,wing:0,far:0,tail:0,
tuck:0,l1x:0,l1y:0,l2x:0,l2y:0,toe:0},polar=(p,[cx2,cy2])=>{let a2=Math.atan2(p[1]-cy2,p[0]-cx2);return[a2>2.2?a2-TAU:a2,Math.hypot(p[0]-cx2,p[1]-cy2)]},SHOULDER=[35,44],FOLD=[[31.4,
43],[36.5,41.4],[49.6,40.6],[49,42.6],[47.6,44.4],[45,45.7],[42,46.6],[38.5,46.8],[35,46.4],[32,45]],UP=[[32,42],[32,34],[35,25],[38,29],[41,26],[42,31],[45,30],[44,36],[45,40],[40,
45.6]],wingAt=w=>FOLD.map((p,i)=>{let[a2,r2]=polar(p,SHOULDER),[b,s]=polar(UP[i],SHOULDER),k=a2+(b-a2)*w,q=lerp3(r2,s,clamp2(w));return[SHOULDER[0]+Math.cos(k)*q,SHOULDER[1]+Math.sin(
k)*q]}),OPEN=[[-2.4,-2.4],[4,-4],[10,-3.6],[14.6,-1.4],[12.6,1],[11.4,.8],[11,3],[8.6,2.6],[7.6,4.4],[2,4.4],[-2.4,2.4]],raised=(w,x=36.5,y=43.4,z=1)=>{let a2=lerp3(4,-74,w)*DEG,c=Math.
cos(a2),n=Math.sin(a2);return OPEN.map(([u,v])=>[x+(u*c-v*n)*z,y+(u*n+v*c)*z])},neck=P=>{let[bx,by]=hips(P,28,44.6);return[[bx,by],[21+P.hx*.4+(bx-28),40+P.by*.8+Math.max(0,P.hy-9)*
.35],[28+P.hx*.8,34+P.hy*.8],[24.5+P.hx,28+P.hy]]},along2=(p,t)=>{let v=1-t;return[0,1].map(k=>v**3*p[0][k]+3*v*v*t*p[1][k]+3*v*t*t*p[2][k]+t**3*p[3][k])},hips=(P,x,y)=>{let c=Math.
cos(P.lean*DEG),s=Math.sin(P.lean*DEG),u=x-39,v=y-47;return[39+u*c-v*s,47+u*s+v*c+P.by]},tip=P=>{let a2=P.ha*DEG,x=-9.5*P.face,y=2.4,c=Math.cos(a2),s=Math.sin(a2),u=24+P.hx+x*c-y*s,
v=27+P.hy+x*s+y*c,r2=P.rot,p=u-38,q=v-43;return[38+p*Math.cos(r2)-q*Math.sin(r2)+P.dx,43+p*Math.sin(r2)+q*Math.cos(r2)+P.dy]},HATS={santa:[["...hhrr.....","..hrrrrrr...",".hrrrrrsr\
r..",".rrrrrs..ww.","wwwwwwwwwww.","vwwwwwwv.v.."],4,{h:REDS[2],r:REDS[1],s:REDS[0],w:WHITE,v:FUR[0]}],tophat:[["..khhkkkk..","..khkkkkk..","..khkkkkk..","..khkkkkk..","..rrrrrrr..",
"khhhkkkkkkk"],5,{k:"#2f2d45",h:"#5c5a7d",r:REDS[1]}],straw:[["...lssss...","..lssssss..","..rrrrrrr..","llsssssssss",".ddddddddd."],5,{l:"#ffe9a8",s:"#f0c869",d:"#c08f3a",r:"#4a8f\
d6"}],sailor:[["..wwwww..",".wwwwwww.","wwwwwwwvv",".bbbbbbb."],4,{w:WHITE,v:"#c3cce6",b:"#33549c"}],party:[["....w....","...www...","...ppp...","..yyyyy..","..ppppp..",".bbbbbbb.",
".ppppppp."],4,{w:WHITE,p:"#e85fa0",y:GOLD[1],b:"#5fb8e8"}],crown:[["y...y...y","yy.hyy.yy","hyyyyyyyy","dryybyyrd"],4,{y:GOLD[1],h:GOLD[2],d:GOLD[0],r:"#e8505b",b:"#4aa3e8"}]};HATS.
bee=[["oo....oo","ok....ko",".k....k.","..k..k..",".kkkkkk.","kkkkkkkk"],3,{o:GOLD[1],k:"#2b2740"}];let hatArt=(d,id,x,y,flip2)=>{let[rows,c,pal]=HATS[id],w=rows[0].length;inked(d,
flip2?x-(w-1-c):x-c,y+1-rows.length,rows,pal,flip2)};function figure(d,P,o={}){P.dx=Math.round(P.dx),P.dy=Math.round(P.dy),P.hx=Math.round(P.hx),P.hy=Math.round(P.hy),P.by=Math.round(
P.by);let[BODY,WING,LINE,ORANGE]=COLOURS2[o.colour]||COLOURS2.white,f=o.f||0,on=wears(o),low=v=>P.rot||P.dy?v:Math.min(v,55);inFrame(P.dx,P.dy,P.rot,38,43,()=>{for(let[x,u,v]of[[41,
P.l1x,P.l1y],[33,P.l2x,P.l2y]]){let[hx,hy]=hips(P,x+1,47),X=x+u,Y=54+Math.round(v);if(hy>52&&v>-2){part(d,l=>rect(l,X-4,Y,7,2),ORANGE);continue}part(d,l=>{line(l,hx-.6,hy,X,Y-1,1,2);
let t=P.toe*(v<-.5?1:0);blob(l,[[X-4.4,Y+.4+t],[X+.6,Y-1],[X+2.6,Y],[X+2.6,Y+1.9],[X-5,Y+1.9+t]])},ORANGE)}let body=fn=>inFrame(0,P.by,P.lean*DEG,39,47,fn),w=P.wing,far=P.far||w;far>
.15&&body(()=>part(d,l=>blob(l,raised(far,40,41.4,.84)),[WING[0],mix(WING[0],WING[1],.55),WING[1]])),o.behind?.(d);let bee=on.includes("bee");bee&&body(()=>part(d,l=>poly(l,[[53,34+
P.tail],[60,35.4+P.tail],[53,39+P.tail]]),[INK],{tidy:!1}));let shape=part(d,l=>{body(()=>blob(l,[[23,42+P.sq],[30,40.6+P.sq],[38,38.4+P.sq],[46,37.8+P.sq],[55+(P.tail?-1:0),34+P.tail],
[54,41.6],[48,47.6],[38,50],[28,49.4],[22.6,46]])),curve(l,neck(P),10,6.6),ell(l,24+P.hx,27+P.hy,4.7,4.3)},BODY,{n:2});if(bee){let t=layer();body(()=>{poly(t,[[25,37],[60,28],[60,56],
[20,56],[20,44]],1);for(let x of[30,38.6,47.2])poly(t,[[x,28],[x+4.2,28],[x+2.6,56],[x-1.6,56]],2)}),shape.forEach((c,i)=>{if(c&&t[i]){let n=Math.max(0,BODY.indexOf(d[i]));d[i]=t[i]>
1?["#1c1a2c","#2f2b45","#4d4868"][n]:GOLD[n]}})}if(P.tuck>.6&&head(d,P,o,ORANGE),on.includes("bat")&&cape(d,P,low),body(()=>{let fold=Math.abs(w)<.12;if(part(d,l=>blob(l,fold?wingAt(
w):raised(w)),bee?["#8fb4d6","#cfe6f7","#ffffff"]:WING),fold)rect(d,37,44+P.sq,4,1,LINE),rect(d,41,43+P.sq,3,1,LINE);else{let a2=lerp3(4,-74,w)*DEG,q=(u,v)=>[36.5+u*Math.cos(a2)-v*
Math.sin(a2),43.4+u*Math.sin(a2)+v*Math.cos(a2)];line(d,...q(6,1.4),...q(9.5,1),LINE),line(d,...q(4,2.6),...q(6,2.4),LINE)}}),on.includes("bat")&&cape(d,P,low,!0),on.includes("wint\
er")&&scarf(d,P),on.includes("tie")&&tie(d,P,low),on.includes("bell")&&bell(d,P),on.includes("bow")){let p=neck(P),[x,y]=along2(p,.4),s=-clamp2(P.face,-1,1);for(let k of[-1,1])part(
d,l=>blob(l,[[x+s*3,y],[x+s*3+k*5.5,y-3.4],[x+s*3+k*6.4,y],[x+s*3+k*5.5,y+3.4]]),REDS);part(d,l=>ell(l,x+s*3,y,1.8,1.9),REDS,{tidy:!1})}P.tuck>.6||head(d,P,o,ORANGE)})}let STRIPE=[
"#1f3f7a","#2f62b8","#6fa0ea"],tie=(d,P,low)=>{let[x,y]=along2(neck(P),.36),g=-clamp2(P.face,-1,1),s=g<0?-1:1,X=u=>x+g*3.6+s*u,v=-P.vx*s;part(d,l=>blob(l,[[X(-1),y+1],[X(1.6),y+1],
[X(3)+v,low(y+9)],[X(1)+v*1.4,low(y+13)],[X(-2)+v,low(y+9)]]),STRIPE,{n:1}),line(d,X(-.6)+v*.6,low(y+6),X(2)+v*.6,low(y+5),GOLD[1]),line(d,X(-.8)+v,low(y+9),X(2)+v,low(y+8),GOLD[1]),
part(d,l=>ell(l,X(.2),y,2,1.8),STRIPE,{tidy:!1})},bell=(d,P)=>{let p=neck(P),[x,y]=along2(p,.42),[u,v]=along2(p,.3),a2=Math.atan2(y-v,x-u)+Math.PI/2,c=Math.cos(a2),z=Math.sin(a2),g=-clamp2(
P.face,-1,1),q=i=>[x+i*c,y+i*z],t=Math.min(P.rot||P.dy?99:52,y+3.6);line(d,...q(-4.4),...q(4.4),REDS[1],2),part(d,l=>ell(l,x+g*3-P.vx*.4,t,2.6,2.6),GOLD,{n:1}),rect(d,x+g*3-P.vx*.4,
t+1,1,1,INK)};function cape(d,P,low,clasp){let[nx,ny]=along2(neck(P),.2);if(clasp){part(d,l=>blob(l,[[nx-5.4,ny-3],[nx+5,ny-4],[nx+6,ny+1],[nx,ny+3.4],[nx-6,ny+2]]),NAVY,{n:1});let by=low(
ny+7)-1;part(d,l=>ell(l,nx-1.6,by,3.4,2.6),GOLD,{tidy:!1}),art(d,nx-3,by-1,["#.#.#","#####",".#.#."],{"#":INK});return}let w=Math.max(0,P.wing),v=P.vx*-1.2,u=P.vy*-.8,end=58+v+4*w,
y=P.by;part(d,l=>blob(l,[[nx-1,ny-3],[36,36+y-3*w],[48,34+y-4*w+u],[end,low(37+y-5*w+u)],[end+2,low(43+y-2*w+u)],[end-3,low(42+y+u)],[end-5,low(47+y+u)],[end-10,low(44+y+u)],[end-14,
low(49+y+u)],[end-19,low(45+y)],[nx+6,ny+3]]),NAVY,{n:2})}let SCARF=["#5a3fa8","#8b62e0","#b496f5"];function scarf(d,P){let p=neck(P),[x,y]=along2(p,.42),[u,v]=along2(p,.3),a2=Math.
atan2(y-v,x-u)+Math.PI/2,c=Math.cos(a2),s=Math.sin(a2),w=5.6,q=(i,j)=>[x+i*c-j*s,y+i*s+j*c],back=P.face<0?-1:1,[bx,by]=q(w-1,0),low=v2=>P.rot||P.dy?v2:Math.min(v2,54.6);part(d,l=>blob(
l,[[bx-2,by-1.6],[bx+3-P.vx,low(by-1-P.vy*.5)],[bx+9-P.vx*2,low(by+1-P.vy)],[bx+10-P.vx*2,low(by+4-P.vy)],[bx+5-P.vx,low(by+3.4-P.vy*.5)],[bx-1,low(by+2)]]),SCARF);for(let i of[6.6,
8.4])put(d,bx+i-P.vx*1.8,low(by+3.4-P.vy),GOLD[1]);part(d,l=>poly(l,[q(-w-.4,-2),q(w,-2),q(w+.6,0),q(w,2.4),q(-w,2.4),q(-w-1,0)]),SCARF);for(let i of[-4,0,3.6])put(d,...q(i,-.6),GOLD[1]),
put(d,...q(i,.6),GOLD[1])}let beakOn=(d,b,C)=>{let[u,v]=at(24,28),n=Math.round(b*2),pal={a:C[2],b:C[1],c:C[0],r:"#c24e60"},draw3=()=>art(d,u-2,v-1,[".aa..","aabbb","abbbb",...n?["c\
rrrc",...n>1?["crrrc"]:[],"bbbbb"]:["ccccc"],".bbb."],pal);M[0]>.8?still(draw3):draw2(d,C,n)},draw2=(d,C,n)=>{ell(d,24,29.4+n*.5,2.5,2.2+n*.5,C[1]),line(d,22,30,26,30,C[0])};function head(d,P,o,ORANGE){
let fc=P.face,b=clamp2(P.beak),e2=P.eye||"calm";inFrame(P.hx,P.hy,P.ha*DEG,24,27,()=>{let X=x=>24+(x-24)*fc,jaw=b*34*DEG,q=(x,y,a2)=>{let u=x-19,v=y-28;return[X(19+u*Math.cos(a2)-v*
Math.sin(a2)),28+u*Math.sin(a2)+v*Math.cos(a2)]},side=Math.abs(fc)>.45;side?(part(d,l=>poly(l,[q(20,29.99,-jaw),q(20,31,-jaw),q(15,31,-jaw),q(14,30,-jaw)]),b>.2?ORANGE:[ORANGE[0]],
{tidy:!1}),b>.25&&poly(d,[q(19.5,28,0),q(19.5,30.4,-jaw),q(15.4,30.4,-jaw),q(15.6,28.6,0)],"#c24e60"),o.held?.(d),part(d,l=>poly(l,[q(20,25,b*.22),q(18,25,b*.22),q(18,26,b*.22),q(15,
26,b*.22),q(15,27,b*.22),q(12,27,b*.22),q(12,29,b*.22),q(20,29,b*.22)]),ORANGE,{tidy:!1}),put(d,...q(16,27,b*.22),ORANGE[0])):(o.held?.(d),beakOn(d,b,ORANGE));let C=(COLOURS2[o.colour]||
COLOURS2.white)[4];if(side)eye(d,X(22.5),26,e2,P,Math.sign(fc),o.f||0,C);else for(let m of[1,-1])eyeAt(d,m>0?21:27,25,e2,P,m,C);if(P.shades){let n=P.shades;inFrame(0,-8*(1-n),0,0,0,
()=>{line(d,X(18),25,X(28),25,INK),part(d,l=>poly(l,[[X(19),25],[X(25),25],[X(24),28.4],[X(20),28.4]]),["#23253a","#3a3e5c","#9fd4ff"],{tidy:!1})})}if(P.nohat)return o.onHead?.(d,X);
let on=wears(o),hat=on.find(k=>HATS[k]);if(on.includes("bat")){let N2=side?[[17.8,27],[19,22.6],[24,21.4],[29,23],[29.4,30],[25,31.4],[22.6,27.6]]:[[18.4,28],[19.4,22.8],[24,21.6],
[28.6,22.8],[29.6,28],[27,27],[24,26],[21,27]],Z=side?X:x=>x;part(d,l=>{blob(l,N2.map(([x,y])=>[Z(x),y]));for(let k of side?[22,26.4]:[20.4,27.6])poly(l,[[Z(k-1.8),23.4],[Z(k+(side?
.8:k<24?-.8:.8)),17.4],[Z(k+1.8),23.4]])},NAVY,{n:1});for(let k of side?[21]:[20.6,25.6]){let[u,v]=at(Z(k+1),25);still(()=>{rect(d,Math.round(u)-1,v,3,e2==="shut"||e2==="happy"?1:2,
WHITE)})}}if(hat)if(M[0]<.85)hatArt(d,hat,24,22,fc<0);else{let k=clamp2(P.tuck),[u,v]=at(24,21.6),[m,n]=at(24,27);still(()=>hatArt(d,hat,Math.round(lerp3(u,m,k)),Math.round(lerp3(v,
n-4.6,k)),fc<0))}o.onHead?.(d,X)})}let LEVEL=null;function eyeAt(d,x,y,e2,P,m,C=INK){if(M!==LEVEL&&M[0]>.8){let[u,v]=at(x,y);return still(()=>{LEVEL=M,eyeAt(d,u,v,e2,P,m,C)})}x=Math.
round(x);let p=(...l)=>{for(let[i,j]of l)put(d,x+i*m,y+j,C)},ly=clamp2(Math.round(P.ly),-1,1),pupil=v=>p([0,v],[1,v],[0,v+1],[1,v+1]);if(e2==="wide"){part(d,l=>ell(l,x+.5*m,y+.4,2.2,
2.5),[WHITE],{tidy:!1});for(let j of[0,1])put(d,x+m,y+j+Math.round(ly*.6),INK)}else e2==="shut"?p([0,1],[1,1],[2,1]):e2==="happy"?p([0,1],[1,0],[2,1]):e2==="x"?p([0,-1],[2,-1],[1,0],
[0,1],[2,1]):e2==="mad"?(pupil(0),p([0,-2],[1,-1],[2,0])):e2==="sad"?(pupil(0),p([0,-1],[1,-2],[2,-2])):e2==="open"?(pupil(ly),p([0,ly+2],[1,ly+2])):pupil(0)}function eye(d,x,y,e2,P,s,f,C=INK){
if(M!==LEVEL&&M[0]>.8){let[u,v]=at(x+.5,y);return still(()=>{LEVEL=M,eye(d,Math.round(u)-.5+.5,Math.round(v),e2,P,s,f,C)})}let lx2=clamp2(Math.round(P.lx),-1,1),ly=clamp2(Math.round(
P.ly),-1,1),L=(a2,b,c,g)=>line(d,x+.5+(a2-.5)*s,y+b,x+.5+(c-.5)*s,y+g,C),px=x-.5;if(e2==="calm")L(-1,-1,3,-1),rect(d,px+lx2,y,2,2,C);else if(e2==="open")rect(d,px+lx2,y-1+ly,2,3,C);else if(e2===
"wide")part(d,l=>ell(l,x,y+.4,2.5,2.5),[WHITE],{tidy:!1}),rect(d,px+lx2,y+ly*.6,2,2,INK);else if(e2==="shut")L(-1,1,2,1);else if(e2==="happy")L(-1,1,0,0),L(0,0,1,0),L(2,1,2,1);else if(e2===
"mad")rect(d,px,y,2,2,C),L(-2,0,-1,0),L(0,-1,1,-1),L(2,-2,3,-2);else if(e2==="sad")rect(d,px,y,2,2,C),L(-2,-2,-1,-2),L(0,-1,1,-1),L(2,0,3,0);else if(e2==="x")for(let[i,j]of[[-1,-1],
[1,-1],[0,0],[-1,1],[1,1]])put(d,x+i,y+j,C)}let TURN=1,GROWN=1,AWAY=0,pull=(a2,k,P,m)=>{let back=bump(k,0,.36,.5,.86),out=go(k,.5,.92),u=1-2*bump(k,.04,.24,.56,.8);P.hx=lerp3(P.hx,
9,back),P.hy=lerp3(P.hy,11,back),P.face=lerp3(P.face,u,1),P.ha=lerp3(P.ha,24,back),P.wing=Math.max(P.wing,.22*bump(k,.1,.3,.56,.8)),P.eye=k<.5?"shut":"calm",TURN=k>.9?1:P.face,GROWN=
go(k,.32,.56),AWAY=1-go(k,.86,1);let[x,y]=tip(P),[tx,ty]=a2.at;return{x:lerp3(x,tx,go(k,.86,1)),y:lerp3(y+4,ty,go(k,.86,1)),size:go(k,.32,.5),beak:k<.9}},straw=(d,y)=>{part(d,l=>poly(
l,[[18,y],[59,y],[55,57],[22,57]]),WOOD,{tidy:!1});for(let i=0;i<9;i++)line(d,18+i*4.4,56-i%3,23+i*4,y+i%2,i%2?"#d8a868":WOOD[0])},A={},add=(id,group,name,def)=>{A[id]={group,name,
len:48,...def}},EGG="Easter eggs",step=(f,v,n,lift)=>{let foot=k=>{k=(k%n+n)%n;let h=n/2;return k<h?[v*(k-h/2),0]:[v*(h/2-(k-h)),-lift*arc((k-h)/h)]},[a2,b]=foot(f),[c,e2]=foot(f+n/
2);return{l1x:a2,l1y:b,l2x:c,l2y:e2,toe:1.5}},breathe=f=>({sq:wave(f,2)>.3?1:0}),PECK={hx:-7,hy:18,ha:-52,lean:-10},SIT={by:6,l1y:0,l2y:0},pose=(a2,k)=>Object.fromEntries(Object.entries(
a2).map(([n,v])=>[n,(REST[n]||0)+(v-(REST[n]||0))*k])),plus=(...p)=>{let o={};for(let q of p)for(let k in q)o[k]=typeof q[k]=="number"&&k in o&&k!=="face"?o[k]+q[k]:q[k];return o},
lines=(d,P,f)=>{let[x,y]=tip(P),n=f%6<3?0:1;for(let[i,j,r2]of[[-4,-8,[".#","#."]],[-8,-4,["##.","..#"]],[-10,1,["##"]],[-7,6,["..#","##."]]])art(d,x+i-n,y+j,r2,{"#":"#cfc8ff"})},shout2=(d,x,y,t,k,c="\
#ffd166")=>grow(d,k,x+9,y+5,l=>part(l,m=>word(m,x,y,t,1),[c,c,c],{tidy:!1})),honking=(f,a2,b)=>{let k=bump(f,a2,a2+4,b-4,b);return{...pose({hx:-5,hy:6,lean:-8,beak:1,wing:1.02,far:.9,
ha:4},k),eye:k>.2?"mad":"calm"}},pointer=(d,x,y)=>inked(d,x,y,["#","##","###","####","#####","######","#######","####","#.##","...##","...##"],{"#":WHITE}),coat=o=>(COLOURS2[o?.colour]||
COLOURS2.white)[0],feather=(d,x,y,a2=0,o)=>inFrame(x,y,a2,0,0,()=>part(d,l=>blob(l,[[0,0],[2.4,-3],[2,-8],[0,-10],[-2,-7],[-1.8,-3]]),coat(o),{tidy:!1})),plume=(d,k,x,y,s=1,o)=>{k<
0||k>26||feather(d,x+s*(k*.5)+Math.sin(k/4)*4,Math.min(55,y-6*arc(Math.min(1,k/12))+k*.8),Math.sin(k/4)*.9+s,o)},gosling=(d,x,y,f=0,o={})=>{let s=f%8<4?1:0,c=[["#c99a2e","#ffd95e",
"#fff2ad"],["#8b8a78","#cfcaa4","#efeccd"],["#c98a1b","#f7c548","#ffe9a0"],["#d98aa8","#ffc3d6","#ffe6ef"],["#5f7fae","#9fc4ef","#d9ecff"]][(o.kind||0)%5];still(()=>{let b=o.walk?s+
1:1,h=-(o.up||0);part(d,l=>{ell(l,x+1.5,y-3.4-b,3.6,2.6),ell(l,x-1,y-7-b+h,2.5,2.5),rect(l,x-2,y-7-b+h,3,4-h)},c),o.walk?(rect(d,x-1-s,y-1-s,2,2+s,"#f78f35"),rect(d,x+2+s,y-1-s,2,2+
s,"#f78f35")):(rect(d,x-1,y-1,2,2,"#f78f35"),rect(d,x+2,y-1,2,2,"#f78f35")),rect(d,x-5,y-7-b+h,2,1,"#f78f35"),o.open&&rect(d,x-5,y-5-b+h,2,1,"#d2601f"),put(d,x-2,y-8-b+h,INK),o.gear?.(
d,x-1,y-10-b+h)})};add("idle","Waiting","Stands there",{pose:f=>({track:1,...breathe(f),hy:wave(f,2,-.08)>.3?1:0})}),add("sway","Waiting","Shakes his tail",{len:96,pose:f=>({...breathe(
f),tail:f>50&&f<74?2*Math.sin(f*1.3):0,lean:3*bump(f,44,50,74,80),face:keys(f,[0,1],[8,1],[14,-1],[34,-1],[40,1]),hx:2*bump(f,8,14,34,40),eye:f>9&&f<13||f>35&&f<39?"shut":"calm"})}),
add("stare","Waiting","Stares at you",{len:96,pose:f=>{let k=bump(f,6,14,82,92);return{...breathe(f),face:1-.9*k,hy:3*k+2*bump(f,40,52,82,90),ha:10*bump(f,40,52,66,74),eye:f>28&&f<
31?"shut":k>.5?"open":"calm"}}}),add("preen","Small moments","Tidies his feathers",{len:72,once:1,pose:f=>{let k=bump(f,2,12,56,68),n=k>.95?Math.sin(f*1.1):0;return{face:1-2*bump(f,
2,10,58,68),hx:13*k+n,hy:13*k+n,ha:20*k,wing:.16*k,eye:k>.4?"shut":"calm",beak:n>.3?.4:0}},fx:(d,f,P,o)=>plume(d,f-34,46,40,1,o)}),add("yawn","Small moments","Yawns",{once:1,pose:f=>{
let k=bump(f,4,14,28,38);return{hy:-2*k,ha:26*k,beak:k,sq:-Math.round(k),eye:k>.3?"shut":"calm"}}}),add("flap","Small moments","Stretches his wings",{once:1,pose:f=>{let k=bump(f,4,
12,32,42);return{wing:k*(.85+.2*Math.sin(f*1.4)*bump(f,14,18,28,32)),lean:10*k,hy:-2*k,dy:0,eye:k>.5?"happy":"calm"}},fx:(d,f,P,o)=>{plume(d,f-18,40,26,1,o),plume(d,f-25,47,32,1,o)}}),
add("butterfly","Small moments","Follows a butterfly",{len:80,once:1,pose:f=>{let a2=TAU*f/40;return{hx:2*Math.cos(a2)*bump(f,4,10,66,74),hy:-1.5*Math.sin(a2)*bump(f,4,10,66,74),ha:12*
bump(f,4,10,48,54)-14*bump(f,50,54,64,72),beak:f>52&&f<56?1:0,face:keys(f,[56,1],[60,1],[80,1]),ly:f<50?-1:0,eye:f>56&&f<66?"wide":f>6&&f<56?"open":"calm"}},fx:(d,f,P,o)=>{let a2=TAU*
f/40,k=ramp(f,0,6)*(1-ramp(f,72,79)),top=wears(o).some(q=>HATS[q])?11:20,x=f<56?8+9*Math.cos(a2)+1:lerp3(15,21,go(f,56,62)),y=f<56?12+5*Math.sin(a2*2):lerp3(12,top,go(f,56,62)),up=f%
6<3;k>.1&&inked(d,x-3,y-2-(f>72?(f-72)*2:0),up?["##.##","#####",".#.#."]:[".#.#.",".###.",".#.#."],{"#":"#ff9d3f"})}}),add("load","Loading a model","Flaps up to speed",{pose:f=>{let s=Math.
sin(TAU*f/6);return{wing:.55+.42*s,dy:-2-Math.round(1.5*-s),l1x:1,l2x:-1,l1y:2,l2y:2,lean:6,hy:-s,eye:"mad"}},fx:(d,f)=>{for(let s of[0,12,24,36])dust(d,(f+s)%48%12,38,10)}}),add("\
nest","Loading a model","Builds a nest",{keep:0,len:96,pose:f=>{let g=f%48,k=bump(g,2,10,18,26);return{...pose(PECK,k),face:1-2*bump(g,24,30,40,46),hx:lerp3(-6*k,9,bump(g,24,32,40,
46)),hy:lerp3(18*k,15,bump(g,24,32,40,46)),by:1,eye:k>.5?"shut":"calm"}},held:(d,f,P)=>{let g=f%48;if(g>12&&g<38){let[x,y]=tip(P);line(d,x-5,y-1,x+5,y+1,WOOD[2])}},bg:d=>straw(d,49),
fx:d=>straw(d,52)});let dots=(d,f,P,k=1)=>bubble(d,1+P.hx,4,17,9,(x,y)=>{for(let i=0;i<3;i++)rect(d,x+3+i*4,y+4-((f-i*4+48)%24<6?2:0),2,2,"#5b55a0")},k);add("think","Thinking","Has\
 a thought",{pose:f=>({...breathe(f),ha:12,hy:-1,ly:-1,lx:-1,eye:f%48>28&&f%48<31?"shut":"open"}),fx:(d,f,P)=>dots(d,f,P)}),add("pace","Thinking","Paces up and down",{len:96,pose:f=>{
let g=f%48;return{...step(f,.9,16,3),hy:4,hx:wave(f,3)>0?-1:0,face:1,ha:-8,eye:"half",dx:0}},speed:.9}),add("ponder","Thinking","Counts on his feathers",{pose:f=>({wing:.32+.04*(f%
12<3?1:0),face:-1,hx:5,hy:5+(f%12<3?1:0),ha:6,eye:"open",ly:1}),fx:(d,f)=>{let n=(f/12|0)+1;for(let i=0;i<n;i++){let k=i===n-1?ramp(f%12,0,4):f>44?1-ramp(f,44,48):1;grow(d,k,20+i*5,
14,l=>part(l,m=>rect(m,19+i*5,10,2,5),GOLD,{tidy:!1}))}}});let DESK={hx:-3,hy:6,lean:-4},tap=(f,n)=>{let g=f%n;return g<2?1:g<3?.5:0};add("work","Writing the answer","Pecks it in",
{bg:(d,f)=>laptop(d,-5,55,1,f,1),pose:f=>{let n=tap(f,6),i=Math.floor(f/6)%4;return{hx:-5-[0,2,1,3][i]+0,hy:12+8*n,ha:-46,lean:-8,eye:"calm"}}}),add("rush","Writing the answer","Pe\
cks like mad",{bg:(d,f)=>laptop(d,-5,55,1,f,1),pose:f=>{let n=f%4<2?1:0;return{hx:-5-Math.floor(f/4)%3*2,hy:12+8*n,ha:-46,lean:-8-n*2,wing:.3+.12*(f%4<2?1:0),dy:0,eye:"mad"}},fx:(d,f)=>{
for(let i=0;i<4;i++){let k=(f+i*3)%12;k<8&&raw(d,-2+i*37%11-k*.6,48-k*2,["#8fd6ff","#ffd166","#b496f5",WHITE][i])}}}),add("scribe","Writing the answer","Writes with his own feather",
{bg:(d,f)=>{part(d,l=>poly(l,[[-6,55.9],[14,55.9],[17,51],[-3,51]]),["#d9cfae",PAPER,WHITE],{tidy:!1});let n=f/48*3;for(let i=0;i<3;i++){let k=clamp2(n-i);k>0&&line(d,12-i,52+i,12-
i-13*k,52+i,"#8f8bb8")}},pose:f=>{let n=f/16%1,i=Math.floor(f/16);return{hx:1-10*(n<.85?n/.85:1-(n-.85)/.15),hy:9+i+Math.round(Math.sin(f*1.8)*.7),ha:-14,lean:-6,eye:"calm"}},held:(d,f,P,o)=>{
let[x,y]=tip(P);feather(d,x+1,Math.round(y)+9,.35,o)}}),add("read","Using tools","Looks it up",{bg:(d,f,P)=>book(d,2,56,clamp2(Math.min(P._.age,P._.left)/7),f),pose:f=>({hx:-5+2*wave(
f,2),hy:9,ha:-26,lean:-5,ly:1,eye:"open"})});let FOUND=["sock","key","fish","shoe"];add("dig","Using tools","Digs for it",{len:96,bg:d=>{ell(d,10,56,8,1.6,INK),ell(d,10,56,6,.9,"#4\
a3323")},post:(d,f)=>d,pose:f=>{let g=f%48,k=bump(g,2,8,24,30);return{hx:-9*k-2,hy:26*k,ha:-62*k,lean:-18*k,by:0,tail:g>8&&g<24?2*Math.sin(g*1.5):0,l1x:0,eye:k>.4?"shut":g>30&&g<44?
"open":"calm",lx:-1}},held:(d,f,P)=>{let g=f%48;if(g>24&&g<46){let[x,y]=tip(P);grow(d,1-ramp(g,42,46),x,y+9,l=>ITEMS[FOUND[f<48?0:1]](l,x,y+9))}},fx:(d,f)=>{let g=f%48;for(let i=0;i<
5;i++){let k=g-8-i*3;k>0&&k<10&&rect(d,10+(i%2?1:-1)*k*1.2,53-12*arc(k/10),2,2,i%2?"#6b4a30":"#8a5a3b")}}}),add("fetch","Using tools","Pulls it out of a hat box",{item:"note",at:[8,
55],pose:f=>({hx:-4+2*wave(f,1),hy:8,ha:-20,lean:-4,ly:1,eye:"open"}),always:1,fx:d=>ITEMS.note(d,8,55)}),delete A.fetch,add("wave","Needs you","Waves a wing",{pose:f=>({wing:.85+.16*
Math.sin(TAU*f/8),far:.01,face:.1,lean:4,eye:f%48<30?"happy":"open"})}),add("honk","Needs you","HONK",{len:56,pose:f=>plus(honking(f,6,24),honking(f,26,42)),fx:(d,f,P)=>{P.beak>.5&&
lines(d,P,f),shout2(d,-12,10,"HONK!",Math.min(ramp(f,8,12),1-ramp(f,44,50)))}}),A.honk.pose=f=>f<25?honking(f,6,24):honking(f,26,44),add("ask","Needs you","Has a question",{pose:f=>({
...breathe(f),ha:14*flip(f,24,8),eye:"open"}),fx:(d,f,P)=>bubble(d,3,0,11,11,(x,y)=>word(d,x+4,y+3,"?","#5b55a0"),1)}),add("knock","Needs you","Pecks at the screen",{len:48,pose:f=>{
let k=[6,12,18].some(s=>f>=s&&f<s+3)?1:0;return{face:0,hy:4+3*k,hx:-2,ha:0,beak:0,sq:k,eye:f>22&&f<44?"open":"mad",lx:f>24?flip(f,10):0}},fx:(d,f)=>{for(let s of[6,12,18]){let k=f-
s;if(k>=0&&k<4)for(let[i,j]of[[-6,4],[6,4],[-7,0],[7,0],[0,7]])raw(d,22+i*(1+k*.15),36+j*(1+k*.15),WHITE)}}}),add("mine","Needs you","Has your pointer",{pose:f=>({...step(f,1.1,12,
3),hy:-1+(f%6<3?1:0),ha:6,tail:1.4*wave(f,4),eye:"happy",lean:3}),held:(d,f,P)=>{let[x,y]=tip(P);pointer(d,x,y-2)},speed:1.1}),add("party","Done","Jumps for joy",{len:56,once:1,pose:f=>{
let j=[[4,20],[22,38]].map(([a2,b])=>f>a2&&f<b?arc((f-a2)/(b-a2)):0).reduce((a2,b)=>a2+b);return{dy:-13*j,by:f<5||f>38&&f<42||f>19&&f<23?2:0,wing:j>0?.75+.3*Math.sin(f*1.6):0,l1y:2*
j,l2y:2*j,ha:14*j,beak:j>.3?1:0,eye:j>0?"happy":"calm"}},fx:(d,f)=>{confetti(d,f,8,16,8),confetti(d,f,60,12,20),confetti(d,f,30,0,30)}}),add("dance","Done","Waddle dance",{len:48,pose:f=>{
let s=wave(f,4),u=wave(f,2);return{lean:7*s,l1y:Math.min(0,4*s),l2y:Math.min(0,-4*s),hx:2*u,ha:-8*u,wing:.2+.16*Math.abs(s),face:f<24?1-2*go(f,18,24):-1+2*go(f,42,48),eye:"happy"}},
fx:(d,f)=>{for(let[x,o]of[[4,0],[62,24]]){let k=(f+o)%48;k<36&&art(d,x+2*Math.sin(k/5),22-k/2,[".##",".#.",".#.","##.","##."],{"#":o?"#b496f5":"#ffd166"})}}}),add("proud","Done","W\
ins a medal",{len:48,item:null,pose:f=>({...breathe(f),lean:12,hy:-4,hx:2,ha:14,eye:"shut"}),fx:(d,f,P)=>{let[x,y]=along2(neck(P),.12);line(d,x-6,y-5,x-3,y+1,"#d62f3f",2),line(d,x+
2,y-7,x-2,y+1,"#a81b2c",2),part(d,l=>ell(l,x-2.4,y+3,3,3),GOLD),f%24<8&&star(d,x-4,y+1,f%24>2&&f%24<6?2:1)}}),add("tantrum","Something failed","Throws a tantrum",{len:48,pose:f=>{let s=wave(
f,6);return{hx:-5,hy:5+s,lean:-8,beak:f%16<10?1:.2,wing:.9+.15*s,l1y:Math.min(0,4*wave(f,6)),l2y:Math.min(0,-4*wave(f,6)),eye:"mad"}},fx:(d,f,P)=>{f%16<10&&lines(d,P,f),smoke(d,f,25,
24)}}),add("dizzy","Something failed","Sees stars",{pose:f=>({by:6,hx:-1+3*wave(f,2),hy:9+Math.round(wave(f,4)),ha:10*wave(f,2,.2),beak:.5,wing:-.1,eye:"x"}),fx:(d,f,P)=>stars3(d,f,
24+P.hx,20+P.hy)}),add("faint","Something failed","Faints",{len:64,once:1,hold:0,pose:f=>{let k=go(f,8,16),b=go(f,50,62),q=k*(1-b);return{rot:178*DEG*q,dy:3*q-9*arc(clamp2((f-8)/8))*
(f<16?1:0)-9*arc(b),wing:.5*q,l1y:4*bump(f,24,27,28,31)*-1,eye:f<8?"wide":f<54?"x":"calm",beak:q*.5,hy:14*q,hx:2*q,noshadow:0}},fx:(d,f)=>dust(d,f-16,38,16)}),add("sulk","Something\
 failed","Sulks",{pose:f=>({by:6,face:-1,hx:6,hy:12+(wave(f,1)>.4?1:0),ha:-10,eye:f%48>36&&f%48<40?"shut":"sad"}),fx:(d,f)=>{let n=Math.floor(f/6)%2,S=[[25,16],[36,11],[40,17],[28,
22],[24,13],[38,20],[31,9],[27,19],[41,13],[33,23],[26,11],[37,16]].map(([x,y],i)=>[x+(hash(i+n*20)-.5)*3,y+(hash(i+9+n*20)-.5)*3]);part(d,l=>S.forEach((p,i)=>i&&line(l,...S[i-1],...p)),
["#cfc8ff"],{tidy:!1})}}),add("sleep","Asleep","Head under his wing",{len:96,pose:f=>({by:6,sq:wave(f/2,2)>.2?1:0,tuck:1,face:-1,hx:12,hy:13+(wave(f/2,2)>.2?1:0),ha:30,eye:"shut"}),
fx:(d,f)=>zz(d,f%48,30,26)}),add("oneleg","Asleep","Sleeps on one leg",{len:96,pose:f=>({l2y:-5,l2x:3,l1x:-4,lean:2*wave(f/2),tuck:1,hx:11,hy:10,face:-1,ha:26,eye:"shut",sq:wave(f/
2,2)>.2?1:0}),fx:(d,f)=>zz(d,f%48,20,22)}),add("wake","Waking up","Shoots up",{once:1,pose:f=>{let k=1-go(f,3,8),j=f>4&&f<16?arc((f-4)/12):0;return{by:6*k,tuck:+(k>.7),face:1-2*k,hx:12*
k,hy:13*k-3*bump(f,6,9,24,34),ha:30*k,dy:-8*j,wing:.8*j,beak:j>.2?1:0,eye:f<4?"shut":f<30?"wide":"calm",lx:f>18?flip(f,5,2):0}},fx:(d,f,P)=>{f>6&&f<14&&lines(d,P,f)}}),add("stretch",
"Waking up","Has a long stretch",{len:64,once:1,pose:f=>{let k=1-go(f,4,16),a2=bump(f,18,26,36,42),b=bump(f,40,48,54,62);return{by:6*k,tuck:+(k>.7),face:1-2*k,hx:12*k-5*a2,hy:13*k+
8*a2-4*b,ha:30*k+20*b,lean:-10*a2+6*b,l1x:9*a2,l1y:-2.4*a2,wing:.9*b,beak:b*.8,eye:f<14||a2>.4||b>.4?"shut":"calm"}}}),add("hearts","You click","Likes you, secretly",{once:1,pose:f=>{
let k=bump(f,2,8,34,44);return{face:1-.85*k,ha:8*k,hy:1*k,tail:k*2*Math.sin(f),eye:k>.5?"happy":"calm"}},fx:(d,f)=>hearts(d,f,24,12)}),add("nuzzle","You click","Leans in",{once:1,pose:f=>{
let k=bump(f,2,10,34,44);return{hx:(-7+2*Math.sin(f/2.5))*k,hy:6*k,ha:16*k,lean:-6*k,eye:k>.4?"happy":"calm"}},fx:(d,f)=>hearts(d,f,14,22,2,14)}),add("ruffle","You keep clicking","\
All ruffled",{len:48,once:1,pose:f=>{let k=bump(f,0,4,32,42),s=Math.sin(f*2.2)*k;return{lean:5*s,hx:2*s,wing:.35*k+.12*s,sq:-k,tail:2*s,eye:k>.3?"mad":"calm",beak:k>.5&&f%10<5?.8:0}},
fx:(d,f,P,o)=>{for(let i=0;i<4;i++)plume(d,f-6-i*4,42+i*3,30+i%2*3,1,o)}}),add("snap","You keep clicking","Snaps at you",{len:40,once:1,pose:f=>{let k=[6,16,26].map(s=>bump(f,s,s+2,
s+3,s+7)).reduce((a2,b)=>Math.max(a2,b));return{hx:-10*k,hy:4+4*k-4*ramp(f,32,39),ha:6*k,lean:-10*k,beak:f%10===7?1:f%10>7?0:.7*k,wing:.3*k,eye:f<34?"mad":"calm"}}}),add("drag","Yo\
u pick it up","Flaps and kicks",{pose:f=>({dy:-8,rot:6*DEG*wave(f,2),wing:.6+.4*wave(f,6),l1x:2*wave(f,4),l2x:-2*wave(f,4),l1y:3+wave(f,4),l2y:3-wave(f,4),hy:-2,beak:f%16<8?.8:0,eye:"\
wide",lx:flip(f,12),noshadow:1})}),add("fall","You pick it up","Forgets he can fly",{pose:f=>({dy:-8,rot:-14*DEG,wing:1.05+.1*wave(f,8),l1y:3,l2y:4,l1x:3,beak:1,eye:"wide",hy:-1,noshadow:1})}),
add("land","You pick it up","Lands on his belly",{once:1,pose:f=>{let k=1-go(f,16,26);return{dy:f<2?-4:0,by:6*k,hy:20*k*(f<2?.5:1),hx:-7*k,wing:.5*(1-go(f,2,10)),eye:f<14?"x":f<30?
"wide":f<44?"mad":"calm",lean:f>28&&f<40?4*Math.sin(f*2):0,face:1}},fx:(d,f)=>dust(d,f-1,36,16)}),add("walk","Getting around","Waddles",{len:48,speed:1.2,pose:f=>{let g=f%8,t=g<3?-2*
ease2(g/3):-2+2*(g-3)/5;return{...step(f,1.2,16,4),lean:3*wave(f,3),hx:t,by:f%8<2?1:0,tail:wave(f,3)}}}),add("run","Getting around","Runs at someone",{len:48,speed:2.8,pose:f=>({...step(
f,2.4,8,5),dy:f%4<2?-1:0,hx:-5,hy:7,lean:-8,wing:.55+.3*wave(f,6),beak:f%24<12?1:.2,eye:"mad"}),fx:(d,f)=>{for(let o of[0,6]){let k=(f+o)%12;k<7&&ell(d,52+k*2.4,54-k*.4,1.8-k*.2,1.8-
k*.2,DUSTY)}}}),add("sneak","Getting around","Sneaks",{len:48,speed:.6,pose:f=>({...step(f,.6,24,6),hx:-6+wave(f,2),hy:12,lean:-6,by:2,eye:f%48>20&&f%48<34?"open":"calm",lx:f%48>26?
1:-1})}),add("jump","Getting around","Jumps",{len:32,once:1,pose:f=>{let j=f>6&&f<22?arc((f-6)/16):0;return{by:3*bump(f,0,4,5,7)+3*bump(f,21,23,24,30),hy:2*bump(f,0,4,5,8),dy:-20*j,
dx:0,lean:f<14?8*j:-6*j,wing:f>5&&f<23?.5+.5*Math.sin((f-6)*1.2):0,l1y:3*j,l2y:3*j,l1x:3*j,eye:j?"open":"calm"}},fx:(d,f)=>dust(d,f-22,38,10)});let FLY=f=>{let s=Math.sin(TAU*f/12);
return{dy:-12-Math.round(2*s),lean:0,hx:-7,hy:9,wing:.45+.6*s,l1x:9,l2x:13,l1y:-5,l2y:-5,noshadow:1}};add("fly","Getting around","Flies",{len:48,speed:3.4,pose:f=>({...FLY(f),eye:"\
calm"})}),add("glide","Getting around","Glides",{len:48,speed:3,pose:f=>({...FLY(3),dy:-12+Math.round(wave(f,1)),wing:.5+.03*wave(f,2),rot:3*DEG*wave(f,1),eye:"happy"})}),add("roof",
"Getting around","Sits up there",{len:96,pose:f=>({by:6,...breathe(f),hy:0,face:keys(f,[0,1],[20,1],[26,.1],[54,.1],[60,-1],[86,-1],[94,1]),ha:0,ly:1,eye:f>40&&f<43?"shut":"open"})}),
add("peek","Getting around","Peeks round the corner",{len:96,pose:f=>{let k=bump(f,8,20,70,80);return{hx:lerp3(4,-9,k),hy:lerp3(8,5,k),ha:12*k,lean:-4*k,by:2,eye:f>40&&f<43?"shut":
k>.5?"open":"calm",lx:k>.8?flip(f,14):0}}});let inBeak=(n,dy=6)=>(d,f,P,o)=>{let[x,y]=tip(P);ITEMS[o?.item||n]?.(d,x+1,Math.min(55,y+dy))};add("carry","Bringing you things","Brings\
 you something",{speed:1.2,pose:f=>({...A.walk.pose(f),ha:4}),held:inBeak("gift",8)}),add("give","Bringing you things","Puts it down, unwillingly",{len:64,once:1,keep:1,pose:f=>{let k=bump(
f,6,16,26,34),t=bump(f,36,40,44,50);return{...pose({hx:-6,hy:15,ha:-18,lean:-10},Math.max(k,t*.8)),beak:f>18&&f<26?.5:0,face:1,eye:t>.3?"mad":"calm"}},held:(d,f,P,o)=>{f<20&&inBeak(
"gift",8)(d,f,P,o)},fx:(d,f,P,o)=>{f>19&&ITEMS[o?.item||"gift"](d,8,55)}}),add("take","Bringing you things","Picks it up",{len:32,once:1,keep:1,pose:f=>{let k=bump(f,2,12,16,28);return{
...pose({hx:-6,hy:15,ha:-18,lean:-10},k),beak:f>6&&f<14?.7:0}},held:(d,f,P,o)=>{f>13&&inBeak("gift",8)(d,f,P,o)},fx:(d,f,P,o)=>{f<14&&ITEMS[o?.item||"gift"](d,8,55)}});let meal=(id,name,item,size)=>add(
id,"Eating",name,{len:72,once:1,item,at:[8,55],pose:f=>{let n=[4,18,32].map(s=>bump(f,s,s+4,s+5,s+10)).reduce((a2,b)=>Math.max(a2,b));return{...pose({hx:-5,hy:17,ha:-46,lean:-10},n),
beak:n>.4?.6:f%14>9&&f<50&&f%4<2?.35:0,hy:17*n-3*bump(f,48,53,58,66),ha:-46*n+30*bump(f,48,53,58,66),eye:f>46?"happy":"calm"}},fx:(d,f)=>{bitten(d,item,8,55,f<8?1:f<22?.7:f<36?.4:0);
for(let s of[8,22,36]){let k=f-s;if(k>=0&&k<7)for(let i of[-1,0,1])raw(d,8+i*(2+k),50-5*arc(k/7)+k*.6,size)}}});meal("eat","Eats some bread","bread","#e6b06a"),meal("eat-corn","Eat\
s a corn cob","corn","#ffc94d"),meal("eat-grass","Eats grass","grass","#46b06a"),meal("eat-fish","Eats a fish","fish","#a9d1ff");for(let k of["eat","eat-corn","eat-grass","eat-fish"])
A[k].back="gone";ITEMS.gone=()=>{},add("drink","Eating","Drinks from a puddle",{len:72,once:1,bg:(d,f)=>{let k=ramp(f,0,8)*(1-ramp(f,62,71));k>0&&(ell(d,6,56,11*k,1.8,"#3568b8"),ell(
d,6,55.6,9*k,1,"#7cc7ff"))},keep:1,pose:f=>{let a2=bump(f,8,14,18,24)+bump(f,34,40,44,50),b=bump(f,22,27,30,35)+bump(f,48,53,56,62);return{...pose({hx:-7,hy:18,ha:-34,lean:-9},a2),
hy:18*a2-3*b,ha:-34*a2+46*b,beak:a2>.8?.3:0,eye:a2+b>.5?"shut":"calm"}},fx:(d,f)=>{for(let s of[14,40]){let k=f-s;k>0&&k<8&&(raw(d,3-k,55,WHITE),raw(d,9+k,55,WHITE))}}}),add("hungr\
y","Hungry","Asks for bread",{len:96,pose:f=>{let k=bump(f,48,54,78,86);return{...breathe(f),face:1-.9*k,hy:1+2*k,beak:f>8&&f<44&&f%12<5?.7:0,ha:f<46?10:0,eye:k>.5?"open":f<46?"sad":
"calm"}},fx:(d,f)=>{let k=Math.min(ramp(f,2,9),1-ramp(f,86,93));bubble(d,-4,2,17,13,(x,y)=>ITEMS.bread(d,x+8,y+9),k)}}),add("tummy","Hungry","His tummy rumbles",{len:48,pose:f=>({sq:(f>
8&&f<24?Math.sin(f*2.4):0)>0?1:0,face:-1+2*(1-bump(f,4,10,34,44)),hx:4*bump(f,4,10,34,44),hy:12*bump(f,4,10,34,44),ly:1,eye:f>10&&f<36?"open":"sad"}),fx:(d,f)=>{for(let s of[8,14,20]){
let k=f-s;if(k>=0&&k<6)for(let[x,r2]of[[16-k,[".#","#.",".#"]],[60+k,["#.",".#","#."]]])art(d,x,42,r2,{"#":"#cfc8ff"})}}}),add("wilt","Hungry","Wastes away, allegedly",{len:112,once:1,
pose:f=>{let k=bump(f,4,18,94,106),p=bump(f,58,60,74,76),m=bump(f,26,32,44,50);return{...pose({by:5,hx:-7,hy:21,wing:-.12},k),ha:-4*k+16*m,beak:m*.7,eye:p>.5?"open":f>80&&f<96?"mad":
m>.2?"sad":k>.5?"shut":"calm",lx:p>.5?-1:0,wing:-.12*k+.5*bump(f,8,12,16,22),tail:0}},fx:(d,f,P)=>{if(dust(d,f-17,36,18),f>32&&f<45){let[x,y]=tip(P),k=f-32;y+3+k<55&&drop(d,x-2,y+3+
k)}}}),add("beg","Hungry","Bangs his empty bowl",{len:48,bg:(d,f)=>{let k=[4,12,20].map(s=>f>=s&&f<s+6?arc((f-s)/6):0).reduce((a2,b)=>a2+b);part(d,l=>poly(l,[[0,50-k*5],[15,50-k*5],
[12,55.9-k*5],[3,55.9-k*5]]),REDS,{tidy:!1}),rect(d,2,50-k*5,12,1,INK)},pose:f=>{let k=[4,12,20].map(s=>f>=s-3&&f<s+4?arc((f-s+3)/7):0).reduce((a2,b)=>a2+b),l=bump(f,26,31,40,46);return{
hx:-4,hy:10+5*k-8*l,ha:-30+30*l,lean:-6,face:1-.9*l,eye:l>.5?"open":"mad"}}}),add("full","Looking after him","Full and happy",{len:96,pose:f=>({by:6,sq:-1+(wave(f/2,2)>.2?1:0),hy:4,
hx:2,eye:"happy",wing:f>40&&f<64?.08+.06*Math.sin(f):0,beak:f>78&&f<84?.8:0}),fx:(d,f,P)=>{if(f>78&&f<90){let[x,y]=tip(P),k=f-78;part(d,l=>ell(l,x-2-k*.8,y-k*1.2,1.5+k*.1,1.5+k*.1),
["#8fdc95"],{tidy:!1})}}}),add("ball","Looking after him","Plays football",{len:96,once:1,keep:1,pose:f=>{let k=bump(f,12,16,18,24),h=bump(f,48,52,54,60),t=bump(f,72,76,84,92);return{
l2x:-6*k+3*bump(f,8,12,13,15),l2y:-3*k,lean:8*k,hy:-4*h+0,hx:-3*h,ha:16*bump(f,26,40,60,70),wing:.3*k+.9*t,beak:t>.5?1:0,eye:t>.3?"happy":"open",ly:f>20&&f<60?-1:0}},fx:(d,f)=>{let p=f<
15?[14,55,0]:f<50?[lerp3(14,11,(f-15)/35),55-60*arc((f-15)/37),f/4]:f<72?[lerp3(11,-8,(f-50)/22),keys(f,[50,22],[58,12],[72,55]),f/4]:[-8,55-4*arc(clamp2((f-72)/8)),18],k=ramp(f,0,
6)*(1-ramp(f,88,95));grow(d,k,p[0],p[1],l=>ITEMS.ball(l,...p))}}),add("grow","Looking after him","Grows a little",{len:56,once:1,pose:f=>{let k=bump(f,4,20,40,52),s=f>6&&f<30?Math.
sin(f*2):0;return{sq:-2*k,hy:-5*k,by:0,wing:k*.5+.1*s,ha:20*k,eye:k>.4?"happy":"open"}},fx:(d,f)=>{for(let i=0;i<8;i++){let k=f-6-i*3;k>0&&k<18&&star(d,38+26*Math.cos(i*2.4),52-k*2.2,
k>5&&k<12?1:0)}confetti(d,f,38,12,28)}}),add("quiet","Looking after him","Keeps quiet",{len:96,pose:f=>({by:6,...breathe(f),hy:3,eye:f%48<8?"shut":"calm",wing:0}),onHead:(d,X,f,P)=>{
let k=Math.min(1,(P._.age+1)/6,(P._.left+1)/6),[u,v]=at(15,28);grow(d,k,u,v,d2=>{rect(d2,14,25,2,6,REDS[1]),rect(d2,14,30,2,1,REDS[0]),part(d2,l=>{for(let k2 of[-1,1])poly(l,[[15,23.4],
[15+k2*4.4,20],[15+k2*4.4,25.6]])},REDS,{tidy:!1}),rect(d2,14,22,2,2,REDS[2])})}});let mirrored=(d,x,on,fn)=>{if(!on)return fn(d);let t=layer(),c=Math.round(x)+16;fn(t);for(let y=0;y<
80;y++)for(let q=0;q<104;q++){let v=t[y*104+q],m=2*c-q;v&&m>=0&&m<104&&(d[y*104+m]=v)}},FLOCK=[[56,0],[67,1],[78,2]];add("call","Using subagents","Calls the goslings",{len:64,once:1,
keep:1,pose:f=>f<26?honking(f,2,22):{face:1-2*bump(f,28,34,56,63),hy:4*bump(f,28,34,56,63),eye:"happy"},bg:(d,f)=>FLOCK.forEach(([x,k],i)=>{let t=ramp(f,26+(2-i)*3,40+i*4+6),u=lerp3(
38,x,t);t>0&&mirrored(d,u,t<1,l=>gosling(l,u,55,f+i*3,{kind:k,walk:t<1}))}),fx:(d,f,P)=>{P.beak>.5&&lines(d,P,f)}}),add("crew","Using subagents","Marches with the goslings",{len:48,
speed:1,keep:1,pose:f=>({...step(f,1,16,4),hx:f%8<4?-1:0,hy:-2,lean:4,tail:wave(f,3),eye:"calm"}),fx:(d,f)=>FLOCK.forEach(([x,k],i)=>gosling(d,x+(i===2?2*bump(f,10,20,24,36):0),55,
f+i*3,{kind:k,walk:1}))}),add("teach","Using subagents","Teaches them to honk",{len:64,keep:1,pose:f=>({face:-1,hx:5,hy:4,beak:bump(f,4,7,12,15),wing:.5*bump(f,4,8,12,16),eye:f>40&&
f<60?"happy":"calm"}),fx:(d,f,P)=>{FLOCK.forEach(([x,k],i)=>{let t=20+i*10,on=f>t&&f<t+8;gosling(d,x,55,0,{kind:k,open:on,up:on?1:0}),on&&art(d,x-8,42,["#..",".#."],{"#":"#cfc8ff"})})}}),
add("thanks","Using subagents","Tucks them in behind him",{len:64,once:1,keep:1,pose:f=>{let k=bump(f,2,10,50,62);return{face:1-2*k,hx:5*k,hy:4*k,wing:f>10&&f<48?.5+.2*Math.sin(f):
.5*k,eye:"happy"}},bg:(d,f)=>FLOCK.forEach(([x,k],i)=>{let t=ramp(f,14+i*5,34+i*6);t<1&&gosling(d,lerp3(x,38,t),55,f+i*3,{kind:k,walk:t>0})})}),add("puddle","Being a goose","Stamps\
 in a puddle",{len:48,bg:(d,f)=>{ell(d,38,56,18,2.2,"#3568b8"),ell(d,38,55.6,15,1.3,"#7cc7ff")},pose:f=>{let s=wave(f,4);return{l1y:Math.min(0,6*s),l2y:Math.min(0,-6*s),lean:5*s,wing:.25+
.15*Math.abs(s),eye:"happy",beak:f%24<8?.6:0}},fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f+i*6)%12;if(i%2===Math.floor((f+i*6)/12)%2&&k<9)for(let s of[-1,1])drop(d,(i%2?41:33)+s*(4+k*
1.4),52-9*arc(k/9))}}}),add("window","Being a goose","Drags in a window",{len:96,once:1,keep:1,pose:f=>{let t=f<60,k=bump(f,0,8,58,66),s=step(-f,1.1,12,3),l=bump(f,68,74,86,94);return{
...f>8&&f<58?{...s,tail:wave(f,4)}:{},hx:-4*k,hy:8*k,lean:6*k,face:1-.9*l,eye:l>.4?"happy":"calm",wing:0}},fx:(d,f,P)=>{let g=f<60?.12+.88*go(f,8,50):1-ramp(f,88,95);if(!(f<6)){if(f<
60){let w=Math.max(3,Math.round(25*g)),h=Math.max(3,Math.round(22*g)),u=10-w,v=Math.round(34-1*g);if(part(d,m=>rect(m,u,v,w,h),["#2e2b46","#3a3658","#3a3658"],{tidy:!1}),rect(d,u,v,
w,Math.max(1,Math.round(5*g)),"#6366f1"),g>.5){[["#ff6b7d",2],["#ffd166",5],["#4fd18b",8]].forEach(([c,i])=>rect(d,u+Math.round(i*g),v+Math.round(2*g),g>.8?2:1,g>.8?2:1,c));for(let[
q,n]of[[9,14],[12,18],[15,10]])rect(d,u+Math.round(3*g),v+Math.round(q*g),Math.round(n*g),1,"#8f8bb8")}return}grow(d,g,-3,55,l=>{part(l,m=>rect(m,-15,33,25,22),["#2e2b46","#3a3658",
"#3a3658"],{tidy:!1}),rect(l,-15,33,25,5,"#6366f1"),[["#ff6b7d",2],["#ffd166",5],["#4fd18b",8]].forEach(([c,i])=>rect(l,-15+i,35,2,2,c));for(let[j,w]of[[9,14],[12,18],[15,10]])rect(
l,-12,33+j,w,1,"#8f8bb8")})}}}),add("boots","Being a goose","Steals a shoe",{len:72,once:1,item:"shoe",at:[6,55],pose:f=>{let k=bump(f,4,10,50,60),s=k>.95?Math.sin(f*1.7):0;return{
hx:-5*k+3*s,hy:14*k,ha:-20*k+8*s,lean:-8*k,l1x:2*k,wing:.3*k,beak:k>.8?.4:0,eye:k>.5?"mad":"calm"}},fx:(d,f)=>{let k=f>10&&f<50?Math.sin((f-1)*1.7):0;ITEMS.shoe(d,6+3*k,55-(Math.abs(
k)>.7?1:0))}}),add("sneeze","Being a goose","Sneezes himself backwards",{len:48,once:1,pose:f=>{let k=bump(f,4,16,17,19),s=bump(f,17,19,23,30);return{ha:26*k-30*s,hy:-3*k+8*s,hx:3*
k-5*s,dx:12*bump(f,17,22,32,46),beak:k*.6+s,wing:.7*s,l1x:f>32?2*wave(f,6):0,l2x:f>32?-2*wave(f,6):0,eye:f>6&&f<25?"shut":f<38&&f>24?"wide":"calm"}},fx:(d,f,P,o)=>{let k=f-18;if(k>=
0&&k<9)for(let i=0;i<6;i++)raw(d,12-k*(1.5+hash(i)),34+(i-2.5)*(1+k*.4),i%2?WHITE:"#a9d1ff");for(let i=0;i<3;i++)plume(d,f-20-i*2,48,32+i*3,1,o)}}),add("golden",EGG,"The golden egg",
{len:96,once:1,keep:1,pose:f=>{let s=bump(f,2,10,36,44),w=f>14&&f<34?Math.sin(f*1.8):0,l=bump(f,48,54,86,94);return{by:6*s,lean:3*w,hy:-2*s,tail:2*w,beak:f>26&&f<34?1:0,face:1-2*l,
hx:7*l,hy2:0,eye:s>.5?f>24?"wide":"shut":l>.5?f>60?"happy":"open":"calm",ly:l>.5?1:0}},bg:(d,f)=>{if(f<34)return;let k=1-ramp(f,88,95),x=lerp3(48,62,go(f,36,48));grow(d,k,x,55,l=>{
ITEMS.egg(l,x,55,1)})},fx:(d,f)=>{f>46&&f<90&&twinkle(d,f,[[56,44,0],[68,46,16],[62,38,32]])}});let crate=(d,x,y)=>{part(d,l=>poly(l,[[x-19,y-26],[x+19,y-26],[x+19,y],[x-19,y]]),["\
#9a6b3c","#c89458","#e3b77c"],{tidy:!1}),rect(d,x-19,y-15,38,1,"#9a6b3c"),rect(d,x-4,y-26,8,6,"#e8d9b0"),rect(d,x-13,y-19,9,2,INK)};add("crate",EGG,"Just a box",{len:112,once:1,keep:1,
pose:f=>{let s=f>34&&f<76,a2=s?step(f,.9,12,2):{},h=go(f,13,18)*(1-go(f,93,99));return{...a2,by:5*h,hy:17*h,hx:8*h,ly:f<13?-1:0,eye:f>4&&f<16?"wide":f>98?"calm":"open"}},fx:(d,f,P)=>{
let y=f<22?lerp3(7,57,ramp(f,12,19)**2):f>90?lerp3(57,7,go(f,90,101)):57,z=ramp(f,1,7)*(1-ramp(f,104,111)),j=f>34&&f<76?f%6<3?-3:-2:0;if(grow(d,z,37,y,l=>crate(l,37,y+j)),f>28&&f<90){
let l=f>78&&f<88?1:0;rect(d,25+l*3,y+j-19,2,2,WHITE),rect(d,29+l*2,y+j-19,2,2,WHITE)}let e2=f-76;e2>=0&&e2<14&&grow(d,ramp(e2,0,3)*(1-ramp(e2,11,14)),37,26,l=>part(l,m=>{rect(m,35,
14,4,8),rect(m,35,24,4,3)},REDS,{tidy:!1}))}}),add("ballet",EGG,"Swan for a day",{len:96,once:1,keep:1,pose:f=>{let k=bump(f,4,12,82,92),s=f>24&&f<72,t=s?Math.cos(TAU*(f-24)/16):1;
return{hy:-4*k,wing:.95*k,lean:16*k,l1y:0,l2y:-9*bump(f,14,22,74,82),l2x:5*k,l1x:-3*k,face:t,dy:-2*k,eye:"shut",ha:8*k}},fx:(d,f,P)=>{let k=ramp(f,4,14)*(1-ramp(f,82,92));grow(d,k,
40,44,l=>{let s=Math.sin(f/2)*(f>24&&f<72?1.5:0);part(l,m=>{blob(m,[[22,42+s],[31,39],[47,41],[60,46-s],[53,49],[40,47],[29,47]]);for(let i=0;i<6;i++)ell(m,27+i*5,46.6+i*.5+i%2,2.6,
2)},["#e39ab8","#ffc4d8","#ffe6ef"]);for(let i=0;i<6;i++)line(l,32+i*3,41,26+i*5.4,47,"#f0a9c4")}),f>20&&f<80&&twinkle(d,f,[[8,20,0],[66,16,12],[60,34,24],[6,40,36]],"#ffc4d8")}}),
add("wingman",EGG,"Somebody's wingman",{len:128,once:1,keep:1,pose:f=>{let on=ramp(f,4,12)*(1-ramp(f,116,124)),fly=bump(f,26,40,96,110),r2=f>56&&f<80?-TAU*ease2(ramp(f,56,80)):0,p=FLY(
f);return{...pose({...p,dy:p.dy-2-9*arc(ramp(f,56,80)),noshadow:0},fly),rot:r2+(fly>0&&fly<1?(f<60?14:-10)*DEG*arc(fly):0),wing:fly>.1?lerp3(0,.52+.1*wave(f,4),clamp2(fly*2)):0,shades:Math.
max(.001,on),l1x:f>14&&f<27?4*wave(f,6):9*fly,l2x:f>14&&f<27?-4*wave(f,6):13*fly,eye:"calm",beak:f>112&&f<116?.5:0}},fx:(d,f,P)=>{if(f>38&&f<100)for(let i=0;i<12;i++){let k=i*3;f-38>
i&&raw(d,60+k,42+P.dy+Math.round(Math.sin((f-i)/5)),i>7?"#8f8bab88":"#dcd8f0")}if(f>34&&f<104)for(let i=0;i<3;i++){let x=-30+(f*5+i*40)%120,y=[-12,8,50][i];x>-14&&x<76&&line(d,x,y,
x+8,y,"#dcd8f088")}}}),A.wingman.pose=(p=>f=>{let q=p(f);return(f<4||f>124)&&(q.shades=0),q})(A.wingman.pose),add("sling",EGG,"Launched at the pigs",{len:112,once:1,keep:1,pose:f=>{
let p=go(f,10,34),b=bump(f,10,34,35,37),out=f>=37&&f<52,back=f>=66;if(f<37)return{dx:14*b,dy:0,by:3*b,lean:10*b,eye:f<12?"calm":"mad",hx:3*b,l1x:0};let w=ramp(f,37,56),t=1-ramp(f,66,
82),q=f<60?w:t;return f<82?{dx:f<60?14*(1-ramp(f,37,40))-36*w:-36*t,dy:-48*(f<60?1-(1-w)**2:1-(1-t)**2)+0,zoom:Math.max(.02,1-q),rot:f<60?-.25*ramp(f,37,39):TAU*2*t,wing:f<60?.1:.8,
beak:1,eye:f<60?"mad":"x",l1x:8*Math.min(1,q*6),l2x:9*Math.min(1,q*6),noshadow:f<60?1:0}:{wing:.5*(1-go(f,82,90)),by:5*bump(f,82,83,92,100),hy:8*bump(f,82,83,92,100),eye:f<96?"x":"\
calm"}},bg:(d,f,P)=>{let g=ramp(f,0,8)*(1-ramp(f,58,66));grow(d,g,14,56,l=>{part(l,m=>{rect(m,13,40,3,16),line(m,14,42,9,34,1,3),line(m,14,42,19,32,1,3)},WOOD,{tidy:!1})}),f>8&&f<38&&
line(d,20,33,22+P.dx,44,"#5b2a1f",2)},fx:(d,f,P)=>{f>8&&f<38&&line(d,10,35,22+P.dx,45,"#7d3a2a",2),f>55&&f<66&&star(d,1,-5,f>57&&f<63?3:1),dust(d,f-82,38,14),f>82&&f<98&&stars3(d,f,
24+P.hx,20+P.hy)}}),add("mirror",EGG,"What he sees in the mirror",{len:112,once:1,keep:1,pose:f=>{let k=bump(f,12,20,92,104);return{hx:-2*k,hy:-2*k*(f>40?1.6:1),ha:12*bump(f,46,54,
66,72),lean:5*bump(f,40,50,88,98),wing:.25*bump(f,70,76,86,94),eye:f>24&&f<40?"wide":f>46?"happy":"open"}},bg:(d,f,P,o)=>{let g=ramp(f,0,9)*(1-ramp(f,102,111));grow(d,g,-3,56,l=>{part(
l,m=>ell(m,-3,33,11.5,22),GOLD),ell(l,-3,33,9,19.4,"#27406e"),ell(l,-3,33,8.4,18.8,"#3a5c96");let s=Math.round(wave(f,1)*.6),n=f>74&&f<88?1:0,w=layer();part(w,m=>{curve(m,[[-3,47],
[-12,40],[4,32],[-3,22-s]],7,4),ell(m,-3,21-s,3.4,3),blob(m,[[-10,50],[-6,43],[2,40],[9,41],[8,52],[-8,54]])},coat(o)),rect(w,0,21-s,4,2,(COLOURS2[o?.colour]||COLOURS2.white)[3][1]),
put(w,0,20-s,COLOURS2[o?.colour]?.[4]||INK),put(w,-1,21-s,INK),part(w,m=>art(m,-5,14-s,["#.#.#","#####"],{"#":1}),GOLD,{tidy:!1});for(let i=0;i<w.length;i++){let x=i%104-16,y=(i/104|
0)-20;w[i]&&((x+3)/8.4)**2+((y-33)/18.8)**2<1&&(l[i]=w[i])}line(l,-8,24,-5,19,"#a9c6f4")})},fx:(d,f)=>{f>48&&f<96&&twinkle(d,f,[[10,14,0],[-12,12,20],[12,44,34]])}});let KNIFE=["#8\
a93a8","#d7deea","#ffffff"],knifeIn=(d,P,g)=>{if(g<=.1)return;let[x,y]=tip(P),c=P.face,X=u=>x-u*c,Y=Math.round(y);inFrame(0,0,P.ha*DEG,x,Y,()=>{part(d,l=>poly(l,[[X(-5),Y-1],[X(6),
Y-1],[X(6),Y+2],[X(-5),Y+2]].map(([u,v])=>[x+(u-x)*g,v])),WOOD,{tidy:!1}),part(d,l=>poly(l,[[X(6),Y-1],[X(18),Y-1],[X(20),Y],[X(16),Y+3],[X(12),Y+5],[X(6),Y+5]].map(([u,v])=>[x+(u-
x)*g,Y+(v-Y)*Math.max(.5,g)])),KNIFE,{tidy:!1})})};add("knife",EGG,"Nobody knows where he got it",{len:112,once:1,item:null,keep:1,pose:f=>{let b=bump(f,0,9,13,22),s=bump(f,28,36,90,
98),e2=bump(f,96,101,105,112),t=b+e2,m=f>44&&f<88;return{face:1-2*(bump(f,0,6,14,21)+bump(f,96,100,106,112)),hx:10*t-3*s,hy:12*t+4*s,ha:20*t,wing:.25*(bump(f,2,7,14,20)+bump(f,97,100,
106,111)),...m?{l1y:Math.min(0,3*wave(f,4)),l2y:Math.min(0,-3*wave(f,4))}:{},lean:m?2*wave(f,4):0,eye:s>.4?"mad":"calm",beak:.28*ramp(f,9,12)*(1-ramp(f,101,105))}},held:(d,f,P)=>knifeIn(
d,P,ramp(f,9,14)*(1-ramp(f,100,105))),fx:(d,f,P)=>{let k=f-52;if(k>0&&k<16){let[x,y]=tip(P);star(d,x-lerp3(4,17,k/16)*P.face,y,k>4&&k<11?2:1,WHITE)}}}),add("reeds",EGG,"It is laugh\
ing at you",{len:96,once:1,keep:1,noshadow:1,pose:f=>{let down=go(f,6,16)-go(f,80,92),up=bump(f,28,36,66,74),l=f>38&&f<64;return{dy:Math.round(42*down-32*up),noshadow:down>.1?1:0,face:1-
.92*bump(f,20,26,74,82),hy:-8*up+(l&&f%6<3?1:0),beak:l?f%6<3?1:.3:0,eye:l?"happy":"calm",wing:0}},post:(d,f)=>{let g=ramp(f,0,6)*(1-ramp(f,88,95)),t=layer();g>0&&ground(t,l=>{if(g>
.9)for(let x=9;x<70;x++)line(l,x,57,x,47+x*7%4,["#256b41","#2c7a4b","#34894f"][x%3]);for(let i=0;i<24;i++){let x=8+i*2.6,h=(12+8*hash(i))*g,s=Math.sin(f/7+i)*1.4;line(l,x,56,x+s,56-
h,["#2c7a4b","#46b06a","#69c57f"][i%3],2)}},56);for(let y=0;y<80;y++)for(let x=0;x<104;x++){let i=y*104+x;y>76&&f>6&&f<92&&d[i]&&d[i].length===7&&(d[i]=null),t[i]&&(d[i]=t[i])}return d}});
let flake=(d,x,y,n)=>art(d,x-2,y-2,n?["#.#.#",".###.","#####",".###.","#.#.#"]:["..#..",".#.#.","#.#.#",".#.#.","..#.."],{"#":"#dff5ff"});add("flake","In winter","Catches a snowfla\
ke",{len:72,once:1,pose:f=>({ha:24*bump(f,6,16,46,54),hy:-2*bump(f,6,16,46,54),beak:bump(f,30,36,41,43),eye:f>44&&f<62?"happy":f>6&&f<44?"open":"calm",ly:f<40?-1:0,lean:3*bump(f,6,
16,46,54)}),fx:(d,f,P)=>{let[x,y]=tip(P),k=ramp(f,0,41);f<42&&flake(d,lerp3(8,x+1,k)+5*Math.sin(f/6)*(1-k),lerp3(-10,y-2,k),f%12<6),f>46&&f<66&&heart(d,16,22-(f-46)*.5,"#a9d1ff")}});
let SNOW=["#a9bfe0","#f7fbff","#ffffff"];add("snowgoose","In winter","Builds a snow goose",{len:112,once:1,keep:1,pose:f=>{let n=[10,28,46].map(s=>bump(f,s,s+4,s+6,s+11)).reduce((a2,b)=>Math.
max(a2,b)),l=bump(f,70,78,94,104);return{...pose({hx:-4,hy:8,lean:-8,ha:-12},n),wing:.7*l,eye:l>.4?"happy":"calm",beak:l>.5&&f%10<5?.8:0}},bg:(d,f)=>{let g=1-ramp(f,100,111),a2=go(
f,12,20),b=go(f,30,38),c=go(f,48,54);grow(d,g,-2,55,l=>{grow(l,a2,-2,55,m=>part(m,q=>blob(q,[[-13,47],[-4,44],[8,40],[9,47],[4,54],[-1,55.9],[-9,55.9],[-13,52]]),SNOW)),grow(l,b,-8,
48,m=>part(m,q=>{curve(q,[[-8,49],[-13,43],[-6,38],[-9,33]],7,5),ell(q,-9,32,3.6,3.4)},SNOW)),c>.1&&grow(l,c,-9,32,m=>{part(m,q=>rect(q,-8,32,6,2),OBK,{tidy:!1}),rect(m,-9,30,2,2,INK)})})}});
let OBK=["#d2601f","#f78f35","#ffb766"];add("skate","In winter","Slides over the ice",{len:48,speed:2.6,bg:(d,f)=>{for(let i=0;i<4;i++){let x=(f*2.6+i*31.2)%124.8-20,n=Math.min(6,(x+
14)/2,(84-x)/2);n>1&&rect(d,x,57,n,1,"#bfe6ff")}},pose:f=>({lean:8*wave(f,1),l1x:3+2*wave(f,1),l2x:-3-2*wave(f,1),wing:.5+.25*wave(f,3),hy:-1,hx:-3*wave(f,1),rot:5*DEG*wave(f,1,.25),
eye:f%48<24?"wide":"happy"})}),add("off","Switched off","Goes to bed",{len:64,once:1,hold:1,pose:f=>{let a2=bump(f,2,10,14,22),k=go(f,24,40);return{beak:a2,ha:24*a2+30*k,hy:13*k,hx:12*
k,face:1-2*k,by:6*k,tuck:+(k>.7),eye:a2>.3||k>.4?"shut":"calm"}}}),A.faint.post=d=>{for(let y=77;y<80;y++)for(let x=0;x<104;x++)d[y*104+x]?.length===7&&(d[y*104+x]=null);for(let i=7904;i<
8008;i++)d[i]?.length===7&&(d[i]=INK);return d};let EXTRA={gosling,feather},FLATOUT={by:6,hx:-7,hy:20,wing:0},sweat=(d,f,x,y)=>{for(let i=0;i<3;i++){let k=(f+i*5)%15;k<10&&drop(d,x+
[4,0,8][i]+k*[.7,0,1][i],y-[2,4,0][i]-5*arc(k/14))}},sprint=(f,v=3)=>({...step(f,v*.85,8,5),dy:f%4<2?-1:0});add("scared","With the others","Sees what is coming",{pose:f=>({dx:f%4<2?
1:0,hx:4,hy:-3,lean:6,wing:.35+.1*wave(f,8),beak:f%24<12?1:.4,eye:"wide",lx:-1,tail:1.4*wave(f,8),l1x:1,l2x:1}),fx:(d,f,P)=>sweat(d,f,30+P.hx,22+P.hy)}),add("flee","With the others",
"Runs for his life",{len:48,speed:3,pose:f=>{let back=bump(f,20,24,36,40);return{...sprint(f),hx:-4+6*back,hy:3,lean:-6,face:1-2*back,wing:.7+.35*wave(f,8),beak:f%12<7?1:.4,eye:"wi\
de"}},fx:(d,f,P,o)=>{sweat(d,f,32+P.hx,22+P.hy),plume(d,f%24-2,58,34,1,o);for(let s of[0,4,8]){let k=(f+s)%12;k<8&&ell(d,52+k*2.6,54-k*.5,2.2-k*.2,2.2-k*.2,DUSTY)}}}),add("ko","Wit\
h the others","Gets bowled over",{len:72,once:1,hold:1,pose:f=>{let t=ramp(f,3,21),k=go(f,17,22),b=arc(ramp(f,21,28));return{...pose(FLATOUT,k),rot:f<21?-2*TAU*ease2(t):0,dy:-24*arc(
t)-4*b,sq:f>20&&f<24?2:0,wing:f<21?.9*bump(f,3,7,16,21):.35*(1-go(f,21,34)),beak:f<24?1:.3,eye:f<4?"wide":"x"}},fx:(d,f,P,o)=>{dust(d,f-21,36,20);for(let i=0;i<4;i++)plume(d,f-6-i*
3,34+i*5,26+i%2*5,i%2?1:-1,o);f>26&&stars3(d,f,24+P.hx,17+P.hy,8*ramp(f,26,34))}}),add("getup","With the others","Gets back up",{len:48,once:1,pose:f=>{let k=1-go(f,14,28),s=f>28&&
f<38?Math.sin(f*2):0;return{...pose(FLATOUT,k),lean:4*s,wing:.3*Math.abs(s),tail:2*s,beak:k?.3*k:0,eye:f<8?"x":f<16?"shut":f>38?"mad":s?"shut":"open"}},fx:(d,f,P,o)=>plume(d,f-30,44,
32,1,o)}),add("leap","With the others","Jumps off the edge",{len:28,once:1,pose:f=>{let c=bump(f,0,7,8,11),t=ramp(f,9,26),e2=go(f,18,27);return{by:4*c,hy:4*c-e2,lean:12*bump(f,9,13,
16,25),dy:f>9?-18*arc(t*.62)+9*e2:0,rot:-14*DEG*e2,wing:f>8?lerp3(.3+.7*Math.abs(Math.sin(f*.8)),1.05,e2)*go(f,8,12):0,l1x:3*t,l1y:3*t,l2y:4*t,beak:go(f,16,22),eye:f<9?"open":f<17?
"calm":"wide",ly:f<9?1:0,noshadow:f>10?1:0}},fx:(d,f)=>dust(d,f-10,42,10)}),add("cheer","With the others","Parties with everybody",{len:48,pose:f=>{let h=Math.abs(Math.sin(TAU*f/24)),
s=wave(f,2),b=wave(f,4);return{dy:-8*h,by:h<.15?2:0,wing:.35+.65*h,lean:4*s,hx:-3*b,hy:2*Math.abs(b),l1y:3*h,l2y:3*h,tail:2*b,beak:h>.5?1:0,eye:f%24<12?"happy":"shut"}},fx:(d,f)=>{
for(let[x,o]of[[4,0],[62,24]]){let k=(f+o)%48;k<36&&art(d,x+2*Math.sin(k/5),22-k/2,[".##",".#.",".#.","##.","##."],{"#":o?"#b496f5":"#ffd166"})}confetti(d,f,60,4,6),confetti(d,f,14,
0,28)}});let rays=(d,k,x,y,c="#ffe08a")=>{if(k>.05)for(let i=0;i<12;i++){let a2=i*TAU/12,r2=27+(i%2?4:0),u=[Math.cos(a2),Math.sin(a2)*.85];line(d,x+u[0]*r2,y+u[1]*r2,x+u[0]*(r2+7*k),
y+u[1]*(r2+7*k),c)}};add("hero","With the others","Stands with the heroes",{len:80,once:1,pose:f=>{let k=bump(f,6,16,64,76),c=bump(f,0,5,6,10),w=f>14&&f<66?.05*Math.sin(f/2):0;return{
by:3*c,lean:13*k,hy:-4*k+2*c,hx:1*k,wing:.62*k+w,l2x:-4*k,tail:k,ha:-2*k,eye:k>.5?"mad":"calm"}},bg:(d,f)=>rays(d,bump(f,14,20,58,66),37,34),fx:(d,f)=>twinkle(d,f,[[6,12,0],[64,16,
16]])}),add("takeoff","With the others","Takes off",{len:36,once:1,pose:f=>{let r2=bump(f,0,4,18,24),k=go(f,16,34),F=FLY(f+12),s=Math.sin(TAU*f/6);return{...f<20?step(f,2*r2,8,4*r2):
{l1x:9*k,l2x:13*k,l1y:-5*k,l2y:-5*k},hx:lerp3(-4*r2,F.hx,k),hy:lerp3(4*r2,F.hy,k),lean:6*bump(f,14,20,24,34),by:2*bump(f,12,15,16,19),dy:Math.round(F.dy*k),wing:lerp3((.45+.5*s)*r2,
F.wing,k),beak:f>14&&f<26?.8:0,eye:f<26?"mad":"calm",noshadow:k>.5?1:0}},fx:(d,f,P,o)=>{dust(d,f-17,42,14),plume(d,f-18,46,36,1,o)}}),add("touchdown","With the others","Comes in to\
 land",{len:44,once:1,pose:f=>{let k=1-go(f,0,16),F=FLY(f),s=Math.sin(TAU*f/5),b=bump(f,2,8,16,26),q=bump(f,15,18,20,28);return{dy:Math.round(F.dy*k),hx:F.hx*k+3*b,hy:F.hy*k-2*b,lean:16*
b,wing:lerp3(.7+.3*s,F.wing,k>.8?1:0)*(1-go(f,24,32)),l1x:9*k-6*b,l2x:13*k-7*b,l1y:-5*k,l2y:-5*k,by:3*q,tail:f>30&&f<40?2*Math.sin(f*1.6):0,eye:f<18?"open":f<30?"shut":"calm",noshadow:k>
.5?1:0}},fx:(d,f)=>{dust(d,f-15,30,12)}}),add("gum","Small moments","Blows a bubble",{len:96,once:1,keep:1,pose:f=>{let b=bump(f,26,58,59,60);return{...breathe(f),beak:f<24?f%8<4?.3:
0:f<60?.15:f>66&&f<90&&f%8<4?.3:0,hx:3*b,hy:-2*b,eye:f>40&&f<60?"open":f>=60&&f<70?"wide":"calm",ha:6*b}},fx:(d,f,P)=>{let[x,y]=tip(P);if(f>24&&f<60){let r2=lerp3(1.4,9,go(f,26,58))+
(f>50?.5*Math.sin(f*2):0);part(d,l=>ell(l,x-r2+1,y,r2,r2),["#e77fa4","#ff9db8","#ffd3e2"],{n:2}),r2>4&&rect(d,x-r2*1.4,y-r2*.5,2,2,WHITE)}if(f>=60&&f<68){let k=f-59;for(let i=0;i<9;i++){
let a2=i*TAU/9;rect(d,x-7+Math.cos(a2)*(7+k*1.6),y+Math.sin(a2)*(7+k*1.6),2,2,"#ff9db8")}}if(f>=60&&f<84){let k=1-ramp(f,76,84);part(d,l=>blob(l,[[x-1,y-3*k],[x+6,y-4*k],[x+8,y],[x+
5,y+3.4*k],[x,y+3*k]]),["#e77fa4","#ff9db8","#ffd3e2"],{tidy:!1})}}});let horn=(d,x,y,t=1,k=1)=>{t=Math.abs(t)<.3?.3*(t<0?-1:1):t;let q=(u,v)=>[x+u*t*k,y+v*k],p=l=>l.map(([u,v])=>q(
u,v)),[rx,ry]=q(-13,-13);part(d,l=>poly(l,p([[-2,-10],[2,-10],[2,-2],[4,-2],[4,0],[-4,0],[-4,-2],[-2,-2]])),REDS,{tidy:!1}),part(d,l=>poly(l,p([[4,-15],[4,-11],[-3,-10],[-8,-8],[-13,
-4.6],[-13,-21.4],[-8,-18],[-3,-16]])),["#b9c0dc","#f4f6fc","#ffffff"],{n:3}),part(d,l=>poly(l,p([[7.4,-16],[7.4,-10],[4,-10.6],[4,-15.4]])),REDS,{tidy:!1}),part(d,l=>ell(l,rx,ry,3,
9*k),REDS),k>.7&&ell(d,rx-.4*Math.sign(t),ry,1.4,6.4*k,"#5a1826")};ITEMS.horn=(d,x,y)=>horn(d,x-6*TURN*GROWN*AWAY,y,TURN,GROWN);let blast=(d,x,y,f)=>{for(let i=0;i<2;i++){let r2=5+
(f+i*5)%10,a2=.5;for(let t=-a2;t<=a2;t+=.06)raw(d,x+6-(r2+6)*Math.cos(t),y+(r2+8)*1.25*Math.sin(t),r2<11?"#ffffff":"#cfc8ff")}};add("loud","Small moments","Finds a megaphone",{len:92,
once:1,item:"horn",at:[9,55],pose:f=>{let on=bump(f,20,24,40,45)+bump(f,55,58,78,82),air=bump(f,9,17,20,24)+bump(f,45,52,55,58),low=Math.max(1-go(f,2,12),go(f,83,91)),j=on>.5&&f%4<
2?1:0;return{hx:-1*on+5*air+2*low+j,hy:13*on+6*air+17*low,ha:-5*air-12*low,lean:-7*on+4*air-8*low,face:1,beak:.9*clamp2(on*1.4-.4)+.25*air,wing:on*(.85+.12*Math.sin(f*1.6)),far:.7*
on,sq:air>.6?-1:0,eye:on>.3?"mad":air>.5?"shut":"calm"}},fx:(d,f)=>{let hit=f>23&&f<42||f>57&&f<80,j=hit&&f%4<2?-1:0;horn(d,9+j,55),hit&&blast(d,-5+j,42,f);for(let[a2,b,t,c,x,y]of[
[23,43,"HONK","#ffd166",-13,13],[57,81,"HONK!!","#ff8a7a",-14,9]])f>a2&&f<b&&shout2(d,x+(f%4<2?1:0),y,t,Math.min(ramp(f,a2,a2+4),1-ramp(f,b-4,b)),c)}});let phone=(d,x,y)=>{part(d,l=>rect(
l,x-3,y-10,7,11),["#23253a","#3a3e5c","#62688f"],{tidy:!1}),rect(d,x-2,y-8,5,7,"#9fd4ff"),rect(d,x+1,y-9,1,1,WHITE)};ITEMS.phone=phone,add("selfie","Small moments","Takes his own p\
icture",{len:80,once:1,item:"phone",at:[4,55],pose:f=>{let n=f<26?0:f<50?1:2,on=bump(f,2,8,70,78);return{hy:[-2,3,-4][n]*on,hx:[0,-2,1][n]*on,ha:[0,12,-8][n]*on,wing:[0,.6,0][n]*on,
lean:[6,0,9][n]*on,eye:n===0?"open":n===1?"happy":"shut",beak:n===1&&f>30&&f<46?1:0,tail:n===2?1:0}},fx:(d,f)=>{phone(d,4,55);for(let s of[18,42,64]){let k=f-s;if(k>=0&&k<5){part(d,
l=>ell(l,6,45,3+k,3+k),[WHITE],{ink:null});for(let i=0;i<6;i++){let a2=i*TAU/6+.3;line(d,6+Math.cos(a2)*(5+k*2),45+Math.sin(a2)*(5+k*2),6+Math.cos(a2)*(8+k*2.4),45+Math.sin(a2)*(8+
k*2.4),"#fff2ad")}}}}}),ITEMS.lavafish=(d,x,y)=>{part(d,l=>{ell(l,x,y-2,4,2.2),poly(l,[[x+3,y-2],[x+7,y-5],[x+7,y+1]])},["#d8431a","#ff8a2a","#ffd45e"],{tidy:!1}),rect(d,x,y-2,2,1,
"#ffe9a0"),put(d,x-2,y-2,INK)},add("chase","With the others","Goes after someone",{len:48,speed:2.6,pose:f=>({...step(f,2.2,8,5),dy:f%4<2?-1:0,hx:-9+2*wave(f,4),hy:13+wave(f,4),ha:-4,
lean:-9,wing:.75+.2*wave(f,6),far:.8+.2*wave(f,6),beak:f%16<11?1:.3,eye:"mad"}),fx:(d,f,P)=>{f%24<14&&lines(d,P,f);for(let o of[0,4,8]){let k=(f+o)%12;k<8&&ell(d,52+k*2.6,54-k*.5,2-
k*.2,2-k*.2,DUSTY)}}});let caught=o=>o?.item&&ITEMS[o.item]?o.item:"fish",fishIn=(d,P,o,f)=>{let[x,y]=tip(P),w=f%6<3?1:0;inFrame(0,0,(w?-14:10)*DEG,x+2,y,()=>ITEMS[caught(o)](d,x+1,
y+4))};add("snatch","With the others","Takes your fish",{len:44,once:1,keep:1,pose:f=>{let b=bump(f,0,8,9,13),k=bump(f,9,14,18,30);return{hx:4*b-9*k,hy:5*b+5*k,lean:4*b-10*k,ha:6*b,
beak:f>8&&f<15?1:f<15?0:.25,wing:.5*k,eye:f<30?"mad":"happy",tail:f>30?2*Math.sin(f*1.4):0}},held:(d,f,P,o)=>{f>14&&fishIn(d,P,o,f)},fx:(d,f,P)=>{f>13&&f<20&&lines(d,P,f)}}),add("g\
obble","With the others","Swallows it whole",{len:72,once:1,keep:1,pose:f=>{let up=bump(f,2,9,38,48),toss=bump(f,8,11,12,16),gulp=bump(f,30,33,35,40);return{hx:3*up,hy:-3*up-3*toss+
3*gulp,ha:52*up,lean:5*up,beak:f>9&&f<30?1:f<10?.25:0,wing:.3*toss,eye:f<30?"open":f<40?"shut":f<64?"happy":"calm",tail:f>46&&f<62?2*Math.sin(f*1.3):0}},held:(d,f,P,o)=>{f<11&&fishIn(
d,P,o,f)},mid:(d,f,P,o)=>{let k=ramp(f,31,48);if(k>0&&k<1){let[x,y]=along2(neck(P),1-k);part(d,l=>ell(l,x,y,6.4,4.4),coat(o),{tidy:!1})}},fx:(d,f,P,o)=>{if(f>10&&f<30){let k=(f-11)/
18,[x,y]=tip(P);inFrame(0,0,(-90+20*Math.sin(f))*DEG*Math.min(1,k*2),x,lerp3(y+2,y+3,k)-20*arc(k),()=>ITEMS[caught(o)](d,x,lerp3(y+2,y+3,k)-20*arc(k)+2))}}});let eyeWhite=d=>{let seen=new Set,
eye2=new Set;return d.forEach((c,i)=>{if(c!==WHITE||seen.has(i))return;let patch=[i];seen.add(i);for(let p of patch)for(let n of[p-1,p+1,p-104,p+104])d[n]&&d[n]!==INK&&!seen.has(n)&&
(seen.add(n),patch.push(n));if(patch.length<26)for(let p of patch)eye2.add(p)}),eye2},heated=(d,k,y0,o)=>{let eye2=eyeWhite(d),his=(COLOURS2[o?.colour]||COLOURS2.white).flat();return d.
map((c,i)=>{if(!c||k<=0||c===INK||!his.includes(c)||eye2.has(i))return c;let y=Math.floor(i/104)-20,t=clamp2((y-y0)/5)*k;return t>.1?mix(c,"#ff4a1f",.62*Math.round(t*3)/3):c})};add(
"burn","With the others","That was a lava fish",{len:144,once:1,keep:1,pose:f=>{let up=go(f,18,40)*(1-go(f,100,112)),j=f>26&&f<48?f%4<2?1:-1:0,fire=bump(f,50,54,92,98),c=Math.max(bump(
f,104,107,108,112),bump(f,118,121,122,126)),hot=f>48&&f<100;return{hx:3*fire+j-3*c,hy:-3*up*(1-fire)+5*fire+5*c,ha:10*bump(f,34,44,48,52)-5*fire,lean:-5*fire+5*bump(f,36,44,48,52)-
3*c,beak:fire>.1?fire:c>.2?.7:0,wing:fire*(.75+.3*wave(f,8)),far:fire*(.8+.2*wave(f,8)),l1y:hot&&f%8<4?-4:0,l2y:hot&&f%8>=4?-4:0,dy:hot&&f%4<2?-1:0,eye:f<14?"happy":f<20?"open":f<100?
"wide":f<128?"sad":f<134?"shut":"calm"}},post:(d,f,P,o)=>heated(d,1-go(f,92,120),lerp3(52,12,go(f,18,46)),o),fx:(d,f,P)=>{let[x,y]=tip(P);f>30&&f<50&&smoke(d,f,25+P.hx,18+P.hy),f>20&&
f<54&&sweat(d,f,30+P.hx,22+P.hy);let n=bump(f,51,57,90,97);if(n>.1){let L=27*n,w=s=>Math.sin(TAU*(f*s/24));for(let[z,c]of[[1,["#dc3a1a","#ff7a1f","#ffb545"]],[.55,null]]){let p=[[x+
1,y-.6],[x-L*z*.4,y-4.6*z+w(3)],[x-L*z*.8,y-6*z+w(2)],[x-L*z-2*w(4),y+w(3)],[x-L*z*.8,y+6*z-w(3)],[x-L*z*.4,y+4.4*z],[x+1,y+1.4]];c?part(d,l=>blob(l,p),c,{ink:null,n:2}):blob(d,p,"\
#ffe18b")}for(let i=0;i<4;i++){let k=(f+i*5)%20/20;rect(d,x-L*(.6+k*.5),y-4-k*12+i*2,1,1,i%2?"#ffd45e":"#ff7a1f")}}for(let s of[106,120]){let k=(f-s)/14;if(k>0&&k<1){let z=3.4-k*1.6;
ell(d,x-3-k*7,y-k*9,z,z,"#5d5967"),ell(d,x-1-k*4,y+1-k*5,z*.6,z*.6,"#7d788f")}}}}),add("slip","With the others","Slips on the ice",{len:100,once:1,pose:f=>{let a2=bump(f,0,3,22,26),
k=go(f,24,36),u=go(f,72,86),q=k*(1-u),s=f>88&&f<96?Math.sin(f*2):0;return{l1x:a2*7*Math.sin(f*1.5)-8*q,l2x:-a2*7*Math.sin(f*1.5)-5*q,l1y:a2*Math.min(0,3*Math.cos(f*1.5)),l2y:-a2*Math.
max(0,3*Math.cos(f*1.5)),lean:a2*7*Math.sin(f/3)+3*s,rot:62*DEG*q,dy:-15*arc(ramp(f,24,38))+q-3*arc(ramp(f,38,44)),hx:a2*3*Math.sin(f/2.4)+2*q,hy:4*a2+q,wing:a2*(.7+.3*wave(f,8))+.45*
q,far:a2,beak:f<40?.9:0,eye:f<38?"wide":f<66?"x":f<74?"shut":f>86?"mad":"calm",tail:2*s}},fx:(d,f,P,o)=>{if(dust(d,f-37,44,12),f>42&&f<70&&stars3(d,f,48,14,8*Math.min(ramp(f,42,48),
1-ramp(f,64,70))),plume(d,f-38,58,44,1,o),f<24)for(let i=0;i<3;i++){let k=(f+i*4)%12/12;rect(d,44+k*12,55-5*arc(k),1,1,WHITE)}}});let seal=d=>{let gap=i=>!d[i],shut=(i,but)=>[1,-1,
104,-104].every(k=>i+k===but||!gap(i+k));for(let y=1;y<79;y++)for(let x=1;x<103;x++){let i=y*104+x;if(gap(i)){if(shut(i))d[i]=INK;else for(let k of[1,104])if(gap(i+k)&&i+k+104<d.length&&
shut(i,i+k)&&shut(i+k,i)){d[i]=d[i+k]=INK;break}}}return d},fpsOf=id=>A[id].fps||16,ANIMS=Object.keys(A),total=(id,cycles=1,inHand)=>(A[id].item?PULL*(A[id].back==="gone"?1:2)-(inHand?
PULL:0):0)+A[id].len*cycles;function poseAt(id,f,o={}){let a2=A[id],L=a2.len,n=o.cycles||1,P={...REST},phase="loop",g=f,it=null,k=1;if(P.o=o,a2.item&&o.inHand&&(f+=PULL),a2.item&&(f<
PULL?(phase="in",k=f/PULL):f>=PULL+L*n?(phase="out",k=Math.max(0,1-(f-PULL-L*n+1)/PULL)):g=f-PULL),phase==="loop")g=a2.once?Math.min(g,L-1):(g%L+L)%L,Object.assign(P,a2.pose(g,o));else{
let q={...REST,...a2.pose(phase==="in"?0:L-1,o)},m=go(k,.55,1);for(let key in REST)P[key]=lerp3(REST[key],q[key],m);P.sit=q.sit,it=pull(a2,k,P,m)}P.eye||(P.eye=phase==="loop"&&!a2.
once&&(g%48===30||g%48===31)?"shut":"calm"),P.track&&o.lx!==void 0&&(P.lx=o.lx,P.ly=o.ly);let before=phase==="loop"?{...REST,...a2.pose(a2.once?Math.max(0,g-2):(g-2+L)%L,o)}:P;return P.
vx=clamp2((P.dx+(P.hx-before.hx)-before.dx)*.8,-4,4),P.vy=clamp2((P.dy+P.hy-(before.dy+before.hy))*.6,-4,4),P._={id,g,f,phase,it,k,age:f-(a2.item?PULL:0),left:total(id,n)-1-f},P}let HANDED=[
"call","teach","crew","thanks","carry","give","take"],sizeOf=(a2,P,o)=>o.coming!==void 0&&!a2.item&&!o.item?o.coming:a2.item||o.steady||a2.keep?1:Math.min(1,(P._.left+1)/6,(P._.age+
1)/6);function render(P,o={}){let d=layer(),{g,phase,it,f}=P._,a2=A[P._.id],now2=phase==="loop",size=sizeOf(a2,P,o),props=fn=>{if(size>=1)return fn(d);let t=layer();fn(t),pieces2(d,
t,size)};M=[1,0,0,1,0,0],now2&&a2.bg&&props(l=>a2.bg(l,g,P,o));let thing=l=>still(()=>{it&&it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](l,it.x,it.y)}),him=(l,w)=>figure(l,P,
{...o,f,held:now2&&a2.held?l2=>still(()=>a2.held(l2,g,P,o)):it?.beak?thing:null,onHead:now2&&a2.onHead?(l2,X)=>a2.onHead(l2,X,g,P,o):null,behind:it?.under?thing:now2&&a2.mid?l2=>a2.
mid(l2,g,P,o):null}),own2=layer();return P.zoom<1?grow(own2,P.zoom,SHADE+P.dx,43+P.dy,him):him(own2),seal(own2).forEach((c,i)=>{c&&(d[i]=c)}),it&&!it.under&&!it.beak&&it.size!==0&&
grow(d,it.size??1,it.x,it.y,thing),now2&&a2.fx&&props(l=>a2.fx(l,g,P,o)),o.shadow!==!1&&!P.noshadow&&shadow(d,SHADE+P.dx+(P.sx||0),Math.max(5,WIDE+Math.min(0,P.dy)*.3),1+P.dy/40),now2&&
a2.post&&!o.nopost?a2.post(d,g,P,o):d}let around=(P,o)=>{let{id,g,phase,it}=P._,a2=A[id],under=layer(),over=layer();if(phase==="loop"?(a2.bg?.(under,g,P,o),a2.fx?.(over,g,P,o)):it&&
it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](over,it.x,it.y),phase==="loop"&&a2.post){let p={...P},was=render(p,{...o,nopost:1});a2.post(was.slice(),g,p,o).forEach((c,i)=>{c&&
c!==was[i]&&(over[i]=c)})}return[under,over]},draw=(id,f,o)=>render(poseAt(id,f,o),o),paint2=(canvas,d)=>{let x=canvas.getContext("2d"),img=x.createImageData(104,80);for(let i=0;i<
d.length;i++)if(d[i]){let c=d[i],j=i*4;img.data[j]=parseInt(c.slice(1,3),16),img.data[j+1]=parseInt(c.slice(3,5),16),img.data[j+2]=parseInt(c.slice(5,7),16),img.data[j+3]=c.length>
7?parseInt(c.slice(7,9),16):255}x.putImageData(img,0,0)};class Mascot{constructor(canvas,opts={}){this.canvas=canvas,canvas.width=104,canvas.height=80,this.opts=opts,this.still=opts.
still??matchMedia("(prefers-reduced-motion: reduce)").matches,this.onframe=null,this.id="idle",this.t0=performance.now(),this.last=-1,this.o={},this.end=null,this.blend=0;let tick=now2=>{
this.raf=requestAnimationFrame(tick),this.step(now2)};this.raf=requestAnimationFrame(tick)}play(id,o={}){if(!A[id])throw new Error("No animation called "+id);this.end?.(!1),this.from=
this.pose;let p=this.pose?._;return p&&p.left>5&&id!==this.id&&(this.rest={l:around(this.pose,{...this.opts,...this.o}),n:5}),this.blend=this.pose?6:0,this.id=id,this.o={cycles:1,...o},
this.forever=o.cycles===0,this.forever&&(this.o.cycles=1e6),this.t0=performance.now(),this.last=-1,new Promise(r2=>{this.end=ok=>{this.end=null,r2(ok)}})}look(x,y){this.lx=x,this.ly=
y}step(now2){let f=Math.floor((now2-this.t0)/1e3*fpsOf(this.id)*(this.opts.speed||1));if(f===this.last||f<0)return;let n=f-this.last;this.last=f;let a2=A[this.id],len=total(this.id,
this.o.cycles,this.o.inHand);if(!this.forever&&f>=len){if(a2.hold)f=len-1;else{let end=this.end;if(end&&(end(!0),this.end||this.last===-1))return;f=a2.once?len-1:f%len}a2.hold&&this.
end?.(!0)}let o={...this.opts,...this.o};this.lx!==void 0&&(o.lx=this.lx,o.ly=this.ly);let P=poseAt(this.id,this.still?a2.item?PULL+20:a2.once?Math.min(20,a2.len-1):20:f,o);if(this.
blend>0&&this.from&&!this.still){let t=ease2(1-this.blend/7);for(let k in REST){let v=this.from[k];k==="rot"&&(v-=Math.round((v-P[k])/TAU)*TAU),P[k]=lerp3(v,P[k],t)}this.blend-=1}this.
pose=P;let d=render(P,o);if(this.rest&&!this.still){let{l,n:n2}=this.rest;pieces2(d,l[0],n2/6,!0),pieces2(d,l[1],n2/6),--this.rest.n<1&&(this.rest=null)}paint2(this.canvas,d),this.
onframe?.(n,f)}destroy(){cancelAnimationFrame(this.raf)}}let kit2={REST,INK,WHITE,PAPER,layer,part,inked,ell,rect,line,blob,poly,still,lerp:lerp3,ease:ease2,clamp:clamp2,wave,ITEMS,
frame:(id,f,o={})=>{let was=o.from,k=was?.P?o.mix:1;MIRROR=o.flip??o.dir>0;try{let P=poseAt(id,f,o);if(k<1){let e2=ease2(k);for(let key in REST){let v=was.P[key];key==="rot"&&(v-=Math.
round((v-P[key])/TAU)*TAU),P[key]=lerp3(v,P[key],e2)}}if(k<1){was.P.shades&&!P.shades&&(P.shades=was.P.shades*(1-k)),was.P.birdshades&&k<.6&&(P.birdshades=1);let w=was.P.wig;w&&!P.
wig&&(P.wig=(d2,X,front)=>{let[u,v]=at(X(26),20);grow(d2,1-k,u,v,l=>w(l,X,front))})}let last=was?.P?._.id,d=render(P,k<1&&last!==id&&!(HANDED.includes(last)&&HANDED.includes(id))?{
...o,coming:k}:o);return k<1&&was.P._.left>5&&was.P._.id!==id&&(was.rest??=around(was.P,was.o),pieces2(d,was.rest[0],1-k,!0),pieces2(d,was.rest[1],1-k)),d.P=P,d.o=o,d}finally{MIRROR=
!1}},crop:fn=>{let l=layer();fn(l);let x0=104,y0=80,x1=0,y1=0;l.forEach((c,i)=>{if(!c)return;let x=i%104,y=i/104|0;x0=Math.min(x0,x),x1=Math.max(x1,x),y0=Math.min(y0,y),y1=Math.max(
y1,y)});let px=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)px.push(l[y*104+x]);return{w:x1-x0+1,h:y1-y0+1,px}},picture:(w,h,fn)=>{let l=layer();fn(l);let px=[],a2=16-(w>>1),b=20-
h+2;for(let y=0;y<h;y++)for(let x=0;x<w;x++)px.push(x+a2>=0?l[(y+b)*104+x+a2]:null);return{w,h,px}},task:(d,i,x,y,f)=>{let n=i%3;if(n===0)part(d,l=>rect(l,x-4,y,7,1),GREY,{tidy:!1}),
part(d,l=>line(l,x-4,y-1,x-6,y-6,1,2),GREY,{tidy:!1}),f%12<7&&put(d,x-4,y-4,"#8fd6ff");else if(n===1)part(d,l=>{rect(l,x-5,y-1,9,2)},["#8b62e0"],{tidy:!1}),rect(d,x-4,y-2,3,1,PAPER),
rect(d,x,y-2,3,1,PAPER),f%24<5&&line(d,x-1,y-2,x-1+f%24-2,y-5,WHITE);else{let u=x-2+Math.round(2*Math.sin(f/6));part(d,l=>{rect(l,u-2,y-4,4,4),line(l,u+2,y,u+4,y+1)},["#a9e0ff"],{tidy:!1})}},
infoOf:()=>Object.fromEntries(ANIMS.map(k=>[k,{name:A[k].name,group:A[k].group,once:!!A[k].once}])),introOf:id=>A[id]?.item?PULL:0,outroOf:id=>A[id]?.item&&A[id].back!=="gone"?PULL:
0,...EXTRA},api={id:ID,name:NAME,OUTFITS,SLOTS:SLOTS2,COLOURS:COLOURS2,CREW:[],fpsOf,A,ANIMS,ITEMS,W:104,H:80,OX:16,OY:20,FPS:16,FLOOR:55,PULL,total,draw,layer,paint:paint2,Mascot,
kit:kit2};typeof module<"u"?module.exports=api:(root.PIXEL_MASCOTS??={})[ID]=api})(typeof globalThis<"u"?globalThis:this);let rnd3=n=>Math.random()*n,arch=t=>4*t*(1-t),smooth=t=>t*
t*(3-2*t),HIGH=36,SCENES={thief:async s=>{let p=s.pet,on=s.ground,q=s.world.look,at=s.inside(q?q.x:p.x+s.side(160)*160,50);s.set("stare"),await s.wait(900),await s.walk(at+Math.sign(
p.x-at)*Math.min(60,Math.abs(p.x-at))),await s.walk(at,"sneak"),await s.play("snap"),s.found();let far=at-on.x0>on.x1-at?on.x0+50:on.x1-50;await s.walk(far,"mine"),await s.play("mi\
ne",{cycles:2}),s.say("That one was a copy. Yours is boring.",4e3),await s.play("honk")},migrate:async s=>{let p=s.pet,u=s.u,on=s.ground,back=p.x,y=Math.max(80,on.y*.32),T=6e3;[[0,
0],[1,-1],[1,1],[2,-2],[2,2]].forEach(([a2,b],i)=>s.actor("fly",T,t=>({x:s.w+80-(s.w+460)*t+a2*30*u,y:y+b*13*u+5*Math.sin(t*20+i)}),{colour:i?"grey":"brown",outfit:"plain"},.5)),p.
dir=-1,s.set("stare"),await s.wait(1300),await s.play("flap"),await s.walk(s.inside(p.x-220,40),"run");let x0=p.x,y0=p.y;s.show(x0,y0),s.set("fly"),await s.carry(1900,t=>{p.x=lerp2(
x0,-90,t),p.y=lerp2(y0,y,smooth(t))}),s.hide(),await s.wait(2600),s.show(s.w+90,y),p.dir=-1,s.set("glide"),await s.carry(Math.max(1500,(s.w-back)*3),t=>{p.x=lerp2(s.w+90,back,t),p.
y=lerp2(y,on.y,smooth(t))}),s.land(on,back),await s.play("land"),s.say("Wrong flock.",3500),await s.play("proud")},choir:async s=>{let p=s.pet,u=s.u,on=s.ground;await s.walk(lerp2(
on.x0,on.x1,.7)),p.dir=-1,s.set("idle");let crew=[],here=[];for(let i=0;i<5;i++){let x=p.x-52*u-i*17*u;if(x<on.x0+8*u)break;let l=s.little({look:i,x});l.dir=1,crew.push(l),here.push(
l.rise().then(()=>{l.dir=1})),await s.wait(160)}await s.all(here);let honk=(l,i)=>{l.play("happy"),s.bit(l.x,on.y-16*u,{text:"honk",color:["#ffd166","#8fdc95","#ff9db0","#8fd6ff","\
#d6c6ff"][i%5],size:13,to:[[0,-14,1],[0,-30,0]],ms:900})};s.set("flap");for(let n=0;n<2;n++)for(let i=0;i<crew.length;i++)honk(crew[n?crew.length-1-i:i],i),await s.wait(260);await s.
wait(400),crew.forEach(honk),await s.wait(700);let solo=s.play("honk");await s.wait(520),s.shake(6),crew.forEach((l,i)=>l.jump(s.inside(l.x-(16+i*7)*u,8),0,24).then(()=>{l.dir=1})),
await solo,await s.play("proud")},feather:async s=>{let p=s.pet,x=s.inside(p.x+s.side(120)*110),low=s.ground.y;s.set("preen");let got=null;if(await s.actor("feather",8e3,t=>({x:x+46*
Math.sin(t*16),y:lerp2(-20,low-8,t),turn:.7*Math.cos(t*16),fade:Math.min(1,(1-t)*10)}),{onclick:at=>(got=at,!0)}),!got){await s.play("sulk");return}s.found(),s.burst(got.x,got.y,["\
#fff","#dfe5f3","#ffd166"],16,60,5),s.say("You can keep it. I have hundreds.",4e3),await s.play("hearts")},wall:async s=>{s.pet.dir=s.pet.x<s.w/2?-1:1,await s.play("dizzy"),await s.
play("snap"),await s.play("honk")},space:async s=>{s.say("Houston, honk.",3500),await s.play("dizzy"),await s.play("proud")},clutch:async s=>{let p=s.pet,u=s.u;await s.play("golden");
let l=s.little({look:rnd3(5)|0,x:s.inside(p.x-p.dir*26*u),below:!0});l.dir=p.dir,await s._(l.rise()),await s._(l.play("happy",2)),await s.play("hearts")}},{kit,COLOURS:FEATHERS,W:PIC_W,
H:PIC_H,OX:LEFT,OY:TOP,FLOOR:GROUND,FPS:RATE,A:ANIM}=PIXEL_MASCOTS.gus,own=PIXEL_MASCOTS.gus,{lerp:lerp2}=kit,SNOWY=["winter","santa"],LOOKS=own.SLOTS;Object.assign(kit.ITEMS,{feather:(d,x,y)=>kit.
feather(d,x-2,y,.5),book:(d,x,y)=>{kit.part(d,l=>kit.rect(l,x-5,y-6,11,7),["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),kit.rect(d,x-4,y,10,1,kit.PAPER),kit.rect(d,x-2,y-4,5,1,"#ffd16\
6")},egg:(d,x,y,gold)=>{kit.part(d,l=>kit.ell(l,x,y-3.4,3.4,4.2),gold?["#c98a1b","#ffc94d","#ffe9a0"]:["#c9b79a","#f4e7d0","#ffffff"])},puddle:(d,x,y)=>{kit.part(d,l=>kit.rect(l,x-
4,y-7,9,8),["#8a8c9c","#c3c6d4","#eef0f8"],{tidy:!1}),kit.rect(d,x-4,y-6,9,2,"#7cc7ff"),kit.line(d,x-5,y-9,x+5,y-9,"#5a5b67")}});let SOLO={feather:()=>{let l=kit.layer();return kit.
feather(l,36,25,0),l}},KIDS=["yellow","grey","gold","pink","blue"];Object.assign(own,{about:"A goose. He knows what he did",feet:{x:38+LEFT,y:GROUND+1+TOP},body:{w:38,h:36,over:8,reach:30},
turn:"flip",faces:-1,anims:kit.infoOf(),draw:(id,f,o)=>SOLO[id]?SOLO[id](f):kit.frame(id,f,o),intro:kit.introOf,outro:kit.outroOf,fps:id=>ANIM[id]?.fps||RATE,states:{idle:["idle","\
idle","sway","roof","stare"],quiet:["quiet","roof"],moment:["preen","yawn","flap","butterfly","puddle","sneeze","honk","nest","ball","oneleg","gum","loud","selfie"],thinking:["thin\
k","ponder","pace"],writing:["work","rush","scribe"],tool:["read","dig"],subagents:["teach"],calling:["call"],thanks:["thanks"],compacting:["load","nest"],waiting:["honk","loud","w\
ave","ask","knock"],done:["party","dance","proud"],failed:["tantrum","dizzy","faint","sulk"],asleep:["sleep","oneleg"],waking:["wake","stretch"],tap:["hearts","nuzzle","ruffle"],tickle:[
"ruffle","snap"],hungry:["hungry","tummy","wilt","beg"],full:["full"],kick:["flap"],growing:["grow"],hello:["wave"],meet:["honk","wave","nuzzle","dance"],give:["give"],take:["take"],
drag:["drag"],air:["fall"],land:["land"],scared:["scared"],snatch:["snatch"],gobble:["gobble"],burn:["burn"],slip:["slip"],faint:["ko"],revive:["getup"],shout:["honk"],snubbed:["su\
lk"],leap:["leap"],party:["cheer"],hero:["hero"],takeoff:["takeoff"],touchdown:["touchdown"]},moves:Object.fromEntries([["walk"],["run"],["flee",{hidden:!0}],["chase",{hidden:!0}],
["carry"],["sneak"],["fly",{level:2}],["glide",{hidden:!0}],["mine",{hidden:!0}],["skate",{wear:SNOWY,ice:!0}]].map(([k,more])=>[k,{id:k,speed:ANIM[k].speed,...more}])),foods:[{id:"\
bread",name:"Bread",eat:"eat"},{id:"corn",name:"Corn cob",eat:"eat-corn"},{id:"grass",name:"Grass",eat:"eat-grass"},{id:"fish",name:"Fish",eat:"eat-fish",level:3}].map(f=>({...f,skip:!0})),
things:[{id:"shoe",name:"Somebody's shoe",use:"boots",quick:!0},{id:"note",name:"A note",use:"stare",says:!0},{id:"feather",name:"Feather",use:"scribe"},{id:"egg",name:"An egg",gives:"\
friend"},{id:"gift",name:"Present",use:"party",gives:"snack"},{id:"book",name:"Book",use:"read",quick:!0},{id:"puddle",name:"Bucket of water",use:"puddle"},{id:"key",name:"Your key",
use:"dig"},{id:"ball",name:"Ball",use:"ball",quick:!0}],thing:id=>kit.crop(l=>kit.ITEMS[id](l,30,50)),pranks:{chase:4,wake:3,fish:3},grabs:.34,steals:.75,costume:"bat",wear:[{id:"p\
lain",name:"Just feathers"},{id:"bow",name:"Bow tie",level:2},{id:"tophat",name:"Top hat",level:2},{id:"tie",name:"Office tie",level:3},{id:"winter",name:"Winter scarf",level:3,season:"\
winter"},{id:"santa",name:"Santa hat",level:4},{id:"straw",name:"Straw hat",level:4},{id:"bell",name:"Little bell",level:5},{id:"sailor",name:"Sailor hat",level:5},{id:"party",name:"\
Party hat",level:6},{id:"crown",name:"Crown",level:8},{id:"bee",name:"Bee suit",level:8},{id:"bat",name:"Hero of the night",level:9}],colours:[{id:"white",name:"White"},{id:"grey",
name:"Greylag",level:2},{id:"brown",name:"Brown",level:3},{id:"blossom",name:"Blossom",level:5},{id:"lilac",name:"Lilac",level:6},{id:"night",name:"Black swan",level:7},{id:"gold",
name:"Golden goose",level:10}].map(c=>({swatch:FEATHERS[c.id][0][1],...c})),slots:LOOKS,dress:(outfit,colour)=>({outfit,colour}),secrets:[{id:"thief",name:"He has your pointer",hint:"\
Do not leave things lying around",play:SCENES.thief},{id:"window",name:"Home delivery",hint:"He found it on the internet"},{id:"knife",name:"Nobody knows where he got it",hint:"Eve\
rybody stay calm"},{id:"crate",name:"Just a box",hint:"Nothing to see here"},{id:"mirror",name:"What he sees in the mirror",hint:"He is very sure of himself"},{id:"ballet",name:"Sw\
an for a day",hint:"He has always wanted to dance"},{id:"wingman",name:"Talk to me, goose",hint:"He has a need for speed"},{id:"sling",name:"Launched at the pigs",hint:"They took t\
he eggs"},{id:"reeds",name:"It is laughing at you",hint:"Something hides in the reeds"},{id:"golden",name:"The golden egg",hint:"An old story, and he is in it",play:SCENES.clutch},
{id:"migrate",name:"Wrong flock",hint:"Every autumn they fly past",play:SCENES.migrate},{id:"choir",name:"The choir",hint:"They have been practising",play:SCENES.choir},{id:"feathe\
r",name:"A feather for you",hint:"Catch it before it lands",play:SCENES.feather,byHand:!0},{id:"wall",name:"Goose meets wall",hint:"Throw him at the side of the window, hard",on:"w\
all",play:SCENES.wall},{id:"space",name:"Higher than geese go",hint:"Throw him straight up, out of sight",on:"space",play:SCENES.space},{id:"flake",name:"First snow",hint:"He needs\
 something warm to wear",wear:SNOWY},{id:"snowgoose",name:"A friend made of snow",hint:"He needs something warm to wear",wear:SNOWY}],achievements:[{id:"honk-25",name:"Honk",how:"H\
ear him honk 25 times",when:{count:"anim:honk",of:25}},{id:"shoes-5",name:"Shoe collection",how:"Give him 5 shoes",when:{count:"item:shoe",of:5}},{id:"eggs-5",name:"Mother goose",how:"\
Hatch 5 eggs",when:{count:"item:egg",of:5}},{id:"keys-5",name:"Where are my keys",how:"Let him bury your key 5 times",when:{count:"item:key",of:5}},{id:"thrown",name:"Not that kind\
 of flying",how:"Throw him into a wall and into space",when:{secretsOf:["wall","space"]}},{id:"trouble",name:"A horrible day",how:"See him steal, sneak and wave a knife",when:{secretsOf:[
"thief","crate","knife"]}},{id:"feathers",name:"Every feather",how:"Try on all of his colours",when:{each:["white","grey","brown","blossom","lilac","night","gold"].map(c=>"colour:"+
c)}},{id:"hats",name:"Well dressed",how:"Try on every hat",when:{each:LOOKS.head.map(c=>"wear:"+c)}}],sayings:["Honk.","Your bread or your semicolons.","I moved one of your bracket\
s. Good luck.","It was like that when I got here.","Peace was never an option in this meeting.","This desk is mine now."],little:{names:KIDS,w:28,h:22,feet:{x:14,y:21},gap:22,scale:1,
speed:24,fps:RATE,total:(i,state)=>state==="happy"?24:48,draw:(i,state,f,{dir}={})=>({...kit.picture(28,22,l=>{let air=state==="jumping";kit.gosling(l,2,0-(state==="happy"?Math.round(
2*Math.abs(Math.sin(f/3))):0),f,{kind:i%5,walk:state==="walking"||air,open:(state==="happy"||state==="done")&&f%12<7,up:state==="happy"||state==="done"?2:0}),state==="working"&&kit.
task(l,i,-7,0,f)}),flip:dir>0})}}),PIXEL_MASCOTS.gus.acts=[{id:"lap",name:"Fly a round",play:async s=>{let p=s.pet,on=s.ground,x=p.x,high=Math.max(p.high*1.3,on.y-150*s.u);if(s.still){
await s.play("flap");return}p.dir=x>s.w/2?1:-1,await s.fly(p.dir>0?s.w+70*s.u:-70*s.u,high);let from=p.dir>0?-70*s.u:s.w+70*s.u;s.show(from,high),await s.fly(x,on.y),s.land(on,x),await s.
play("land")}},{id:"honk",name:"HONK",play:async s=>{let h=s.play("honk");await s.wait(520),s.quake(.4),await h}},{id:"dance",name:"Dance",play:"dance"},{id:"puddle",name:"Jump in \
a puddle",play:"puddle"},{id:"chase",name:"Chase somebody",play:async s=>{await s.prank("chase")||await s.play("tantrum")}},{id:"wake",name:"Honk somebody awake",play:async s=>{await s.
prank("wake")||await s.play("honk")}},{id:"fish",name:"Steal a fish",play:async s=>{await s.prank("fish")||await s.play("eat-fish")}}]})(HOME);(function(globalThis,module){(root=>{
let INK="#17131f",WHITE="#ffffff",PAPER="#fbf5ea",layer=()=>new Array(8320).fill(null),M=[1,0,0,1,0,0],at=(x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]],inFrame=(dx,dy,a2,cx2,cy2,fn)=>{
let o=M,c=Math.cos(a2),s=Math.sin(a2),e2=cx2+dx-c*cx2+s*cy2,f=cy2+dy-s*cx2-c*cy2;M=[o[0]*c+o[2]*s,o[1]*c+o[3]*s,-o[0]*s+o[2]*c,-o[1]*s+o[3]*c,o[0]*e2+o[2]*f+o[4],o[1]*e2+o[3]*f+o[5]],
fn(),M=o},still=fn=>{let o=M;M=[1,0,0,1,0,0],fn(),M=o},raw=(l,x,y,c)=>{x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80&&(l[y*104+x]=c)},put=(l,x,y,c)=>{let[u,v]=at(x,
y);raw(l,u,v,c)},cell=(l,x,y)=>(x=Math.round(x)+16,y=Math.round(y)+20,x>=0&&y>=0&&x<104&&y<80?l[y*104+x]:null),rect=(l,x,y,w,h,c=1)=>{if(h===1&&w>3&&Math.abs(M[1])>.3)return line(l,
x,y,x+w-1,y,c);let[u,v]=at(x,y);M[0]<-.7&&(u-=w-1,v-=h-1);for(let j=0;j<h;j++)for(let i=0;i<w;i++)raw(l,Math.round(u)+i,Math.round(v)+j,c)},art=(l,x,y,rows,pal,flip2)=>{if(M[0]<.85){
let w=rows[0].length,h=rows.length,[u2,v2]=at(x+w/2,y+h/2),r2=Math.ceil(Math.hypot(w,h)/2)+1;for(let q=Math.round(v2)-r2;q<=v2+r2;q++)for(let p=Math.round(u2)-r2;p<=u2+r2;p++){let a2=p-
u2,b=q-v2,i=Math.floor(a2*M[0]+b*M[1]+w/2),j=Math.floor(a2*M[2]+b*M[3]+h/2),k=rows[j]?.[flip2?w-1-i:i];pal[k]&&raw(l,p,q,pal[k])}return}let[u,v]=at(x,y).map(Math.round);rows.forEach(
(r2,j)=>[...r2].forEach((k,i)=>{pal[k]&&raw(l,u+(flip2?r2.length-1-i:i),v+j,pal[k])}))},fill=(l,p,c)=>{let a2=1e9,b=-1e9;for(let[,y]of p)a2=Math.min(a2,y),b=Math.max(b,y);for(let y=Math.
floor(a2);y<=b;y++){let v=y+.01,cut=[];for(let i=0,j=p.length-1;i<p.length;j=i++){let[m,n]=p[i],[q,r2]=p[j];n>v!=r2>v&&cut.push((q-m)*(v-n)/(r2-n)+m)}cut.sort((m,n)=>m-n);for(let i=0;i+
1<cut.length;i+=2)for(let x=Math.ceil(cut[i]-.01);x<cut[i+1]-.01;x++)raw(l,x,y,c)}},poly=(l,p,c=1)=>fill(l,p.map(([x,y])=>at(x,y)),c),blob=(l,p,c=1)=>{let o=[],n=p.length;for(let i=0;i<
n;i++){let[a2,b,d,e2]=[-1,0,1,2].map(k=>p[(i+k+n)%n]);for(let t=0;t<.95;t+=.1)o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a2[k])*t+(2*a2[k]-5*b[k]+4*d[k]-e2[k])*t*t+(3*b[k]-a2[k]-3*d[k]+e2[k])*
t**3)))}poly(l,o,c)},ell=(l,cx2,cy2,rx,ry,c=1)=>{let[u,v]=at(cx2,cy2);if(Math.abs(M[1])>.3&&Math.abs(rx-ry)>.5){let o=[];for(let i=0;i<28;i++)o.push([cx2+rx*Math.cos(i*TAU/28),cy2+
ry*Math.sin(i*TAU/28)]);return poly(l,o,c)}for(let y=Math.ceil(v-ry);y<=v+ry;y++)for(let x=Math.ceil(u-rx);x<=u+rx;x++)((x-u)/rx)**2+((y-v)/ry)**2<=1&&raw(l,x,y,c)},curve=(l,p,w0,w1,col2=1)=>{
let[a2,b,c,d]=p.map(q=>at(...q));for(let i=0;i<=60;i++){let t=i/60,v=1-t,q=k=>v**3*a2[k]+3*v*v*t*b[k]+3*v*t*t*c[k]+t**3*d[k],r2=(w0+(w1-w0)*t)/2,x=q(0),y=q(1);if(r2<.8){raw(l,x,y,col2);
continue}for(let Y=Math.floor(y-r2);Y<=y+r2;Y++)for(let X=Math.floor(x-r2);X<=x+r2;X++)(X+.5-x)**2+(Y+.5-y)**2<=r2*r2+.2&&raw(l,X,Y,col2)}},line=(l,x0,y0,x1,y1,c=1,w=1)=>{let a2=at(
x0,y0),b=at(x1,y1),n=Math.max(1,Math.ceil(Math.max(Math.abs(a2[0]-b[0]),Math.abs(a2[1]-b[1]))));for(let i=0;i<=n;i++)for(let j=0;j<w;j++)raw(l,a2[0]+(b[0]-a2[0])*i/n+j,a2[1]+(b[1]-
a2[1])*i/n,c)},tidy=(s,a2,b,c,d)=>{for(let k=0;k<2;k++){let o=s.slice();for(let y=b;y<=d;y++)for(let x=a2;x<=c;x++){let i=y*104+x,m=(x&&o[i-1]?1:0)+(x<103&&o[i+1]?1:0)+(y&&o[i-104]?
1:0)+(y<79&&o[i+104]?1:0);o[i]&&m<2?s[i]=null:!o[i]&&m>2&&(s[i]=o[i-1]||o[i+1])}}};function part(d,fn,ramp2,o={}){let s=layer();fn(s);let a2=104,b=80,c=-1,e2=-1;for(let i=0;i<s.length;i++)
if(s[i]){let x=i%104,y=(i-x)/104;x<a2&&(a2=x),x>c&&(c=x),y<b&&(b=y),y>e2&&(e2=y)}if(c<0)return s;a2=Math.max(0,a2-1),b=Math.max(0,b-1),c=Math.min(103,c+1),e2=Math.min(79,e2+1),o.tidy!==
!1&&tidy(s,a2,b,c,e2);let g=(x,y)=>x<0||y<0||x>=104||y>=80?null:s[y*104+x],[dk,base,hi]=ramp2.length>2?ramp2:ramp2.length>1?[ramp2[0],ramp2[1],ramp2[1]]:[ramp2[0],ramp2[0],ramp2[0]],
n=o.n??1,q=Math.ceil(n*.7),h=Math.max(1,n-1);for(let y=b;y<=e2;y++)for(let x=a2;x<=c;x++)g(x,y)?d[y*104+x]=s[y*104+x]!==1?s[y*104+x]:!g(x,y+n)||!g(x+h,y)||!g(x+q,y+q)?dk:!g(x,y-1)||
!g(x-1,y-1)?hi:base:o.ink!==null&&(g(x-1,y)||g(x+1,y)||g(x,y-1)||g(x,y+1))&&(d[y*104+x]=o.ink||INK);return s}let inked=(d,x,y,rows,pal,flip2)=>part(d,l=>art(l,x,y,rows,pal,flip2),[
WHITE],{tidy:!1}),shadow=(d,cx2,w,k=1)=>{for(let i=0;i<2;i++)for(let x=Math.round(cx2-w);x<=cx2+w;x++){let j=Math.round(56+i+20)*104+x+16;x+16>=0&&x+16<104&&!d[j]&&Math.abs(x-cx2)<=
w-i*3&&(d[j]=k>.6?"#00000070":"#00000048")}},TAU=Math.PI*2,wave=(f,n=1,o=0)=>Math.sin(TAU*(f*n/48+o)),DEG=Math.PI/180,lerp3=(a2,b,t)=>a2+(b-a2)*t,clamp2=(v,a2=0,b=1)=>Math.max(a2,Math.
min(b,v)),ramp=(f,a2,b)=>clamp2((f-a2)/(b-a2)),ease2=t=>t*t*(3-2*t),arc=t=>4*t*(1-t),snap=t=>1+2.3*(t-1)**3+1.3*(t-1)**2,go=(f,a2,b)=>ease2(ramp(f,a2,b)),bump=(f,a2,b,c,d)=>go(f,a2,
b)*(1-go(f,c,d)),hash=n=>{let s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},keys=(f,...k)=>{if(f<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(f<=k[i][0])return lerp3(
k[i-1][1],k[i][1],go(f,k[i-1][0],k[i][0]));return k[k.length-1][1]},flip=(f,n,w=5)=>{let s=Math.floor(f/n)%2?1:-1;return lerp3(-s,s,go(f%n,0,w))},hex=c=>[1,3,5].map(i=>parseInt(c.slice(
i,i+2),16)),mix=(a2,b,t)=>{let p=hex(a2),q=hex(b);return"#"+p.map((v,i)=>Math.round(lerp3(v,q[i],clamp2(t))).toString(16).padStart(2,"0")).join("")},grow=(d,k,x,y,fn)=>{if(k>=1)return fn(
d);if(k<.1)return;let t=layer();fn(t);let cx2=Math.round(x)+16,cy2=Math.round(y)+20,s=layer(),side=(l,i)=>!l[i-1]||!l[i+1]||!l[i-104]||!l[i+104],edge=0,ink2=0,n=0;for(let i=104;i<8216;i++)
t[i]&&side(t,i)&&(edge++,t[i]===INK&&ink2++);for(let v=0;v<80;v++)for(let u=0;u<104;u++){let p=Math.round(cx2+(u-cx2)/k),q=Math.round(cy2+(v-cy2)/k),c=p>=0&&q>=0&&p<104&&q<80&&t[q*
104+p];c&&(s[v*104+u]=c,n++)}if(ink2>edge*.6){if(n<14)return;let o=s.slice();for(let i=104;i<8216;i++)!s[i]&&[i-1,i+1,i-104,i+104].some(j=>s[j]&&s[j]!==INK)&&(o[i]=INK);for(let i=0;i<
o.length;i++)s[i]=o[i]}s.forEach((c,i)=>{c&&(d[i]=c)})},pieces2=(d,t,k,free)=>{if(k<=0)return;let seen=new Uint8Array(8320);for(let s=0;s<t.length;s++)if(t[s]&&!seen[s]){let q=[s];
seen[s]=1;let l=104,r2=0,b=0;for(let h=0;h<q.length;h++){let x=q[h]%104,y=q[h]/104|0;l=Math.min(l,x),r2=Math.max(r2,x),b=Math.max(b,y);for(let v=y-1;v<y+2;v++)for(let u=x-1;u<x+2;u++){
let i=v*104+u;u>=0&&v>=0&&u<104&&v<80&&t[i]&&!seen[i]&&(seen[i]=1,q.push(i))}}let mine=new Set(q),m=(l+r2)/2,w=Math.ceil((r2-l)/2*k),top=Math.min(...q)/104|0;for(let y=b-Math.ceil(
(b-top)*k);y<=b;y++)for(let x=Math.round(m-w);x<=m+w;x++){let i=Math.round(b+(y-b)/k)*104+Math.round(m+(x-m)/k),j=y*104+x;mine.has(i)&&!(free&&d[j])&&(d[j]=t[i])}}},ground=(d,fn,y=55)=>{
let t=layer();fn(t);for(let i=0;i<104*(y+20+1);i++)t[i]&&(d[i]=t[i])},GOLD=["#c98a1b","#ffc94d","#ffe9a0"],REDS=["#a81b2c","#d62f3f","#f0616a"],FUR=["#c9cbe6","#ffffff","#ffffff"],
WOOD=["#5b3a29","#8a5a3b","#b98154"],GREEN=["#2c7a4b","#46b06a","#8fdc95"],BLUE=["#3568b8","#5b9bec","#a9d1ff"],GREY=["#5a5b67","#8a8c9c","#c3c6d4"],DUSTY="#a09ab0",star=(d,x,y,n,c=GOLD[1])=>{
for(let i=-n;i<=n;i++)raw(d,x+i,y,c),raw(d,x,y+i,c);raw(d,x,y,WHITE)},twinkle=(d,f,spots,c)=>{for(let[x,y,t]of spots){let k=(f+t)%48;k<20&&star(d,x,y,k>4&&k<14?2:k>2&&k<18?1:0,c)}},
heart=(d,x,y,c,big)=>art(d,x,y,big?[".##.##.","#######","#######",".#####.","..###..","...#..."]:["#.#","###",".#."],{"#":c}),hearts=(d,f,x,y,n=3,a2=4,step=8)=>{for(let i=0;i<n;i++){
let k=f-a2-i*step;k<0||k>24||heart(d,x+(i%2?7:-5)*(.4+k/40)+Math.sin(k/4+i)*1.5,y-k*.8,["#ff6b8a","#ff9db0","#ff4d6d"][i%3],k>4&&k<18)}},zz=(d,f,x,y)=>{for(let o of[0,24]){let k=(f+
o)%48;k<40&&art(d,x-k/7+Math.sin(k/6)*1.5,y-k/4,k>18?["####","..#.",".#..","####"]:["###",".#.","###"],{"#":k>32?"#6d6a94":"#cfc8ff"},MIRROR)}},dust=(d,k,x,w=12,y=55)=>{if(k>=0&&k<
8)for(let s of[-1,1]){let z=1.8-k*.2;ell(d,x+s*(w+k*1.4),y-k*.5,z,z,DUSTY),k<6&&ell(d,x+s*(w-4+k),y-1-k*.8,z*.7,z*.7,"#7d788f")}},smoke=(d,f,x,y,a2=-1e9,b=1e9,c=["#5d5967","#3a3742"])=>{
for(let i=0;i<3;i++){let p=(f+i*8)%24,k=p/24;if(f-p<a2||f-p>b)continue;let z=1+k*1.8;ell(d,x+Math.sin(k*4+i)*2,y-k*14,z,z,k>.6?c[1]:c[0])}},steam=(d,f,x,y,n=3,w=5)=>{for(let i=0;i<
n;i++){let p=(f+i*48/n)%48,k=p/48;for(let j=0;j<4;j++)k>.05&&k<.9&&raw(d,x+(i-(n-1)/2)*w+Math.sin((y-k*16-j)*.7+i)*1.4,y-k*16-j,k>.65?"#8f8bab88":"#dcd8f0")}},confetti=(d,f,x,y,k0)=>{
let k=f-k0;if(!(k<0||k>20)){for(let i=0;i<14;i++){let a2=i*TAU/14+.2,z=Math.sqrt(k)*4.2;raw(d,x+Math.cos(a2)*z,y+Math.sin(a2)*z*.85+k*k*.03,["#ff6b7d","#ffd166","#4fd18b","#6cc4ec",
"#b496f5"][i%5]),k<15&&raw(d,x+Math.cos(a2+.2)*z*.6,y+Math.sin(a2+.2)*z*.5+k*k*.02,["#ffd166","#b496f5","#ff6b7d"][i%3])}k<2&&star(d,x,y,2)}},bubble=(d,x,y,w,h,draw2,k=1,tail=1)=>grow(
d,k,tail>0?x+w-3:x+3,y+h+2,d2=>still(()=>{part(d2,t=>{rect(t,x+1,y,w-2,h,PAPER),rect(t,x,y+1,w,h-2,PAPER),rect(t,tail>0?x+w-6:x+3,y+h,3,1,PAPER),put(t,tail>0?x+w-4:x+3,y+h+1,PAPER)},
[PAPER],{tidy:!1}),k>=1&&draw2?.(x,y,d2)})),LETTERS={H:["#.#","#.#","###","#.#","#.#"],O:["###","#.#","#.#","#.#","###"],N:["#..#","##.#","#.##","#..#","#..#"],K:["#.#","#.#","##.",
"#.#","#.#"],"!":["#","#","#",".","#"],"?":["##.","..#",".#.","...",".#."],Z:["###","..#",".#.","#..","###"],F:["###","#..","##.","#..","#.."],I:["#","#","#","#","#"],E:["###","#..",
"##.","#..","###"],".":[".",".",".",".","#"],Y:["#.#","#.#",".#.",".#.",".#."],B:["##.","#.#","##.","#.#","##."],A:[".#.","#.#","###","#.#","#.#"],G:[".##","#..","#.#","#.#",".##"],
" ":[".."]},MIRROR=!1,word=(d,x,y,t,c=INK)=>{for(let k of MIRROR?[...t].reverse():t)still(()=>art(d,x,y,LETTERS[k],{"#":c},MIRROR)),x+=LETTERS[k][0].length+1},drop=(d,x,y,c="#7cc7f\
f")=>{raw(d,x,y-1,c),raw(d,x,y,c),raw(d,x-1,y,c)},stars3=(d,f,x,y,r2=8)=>{for(let i=0;i<3;i++){let a2=TAU*(f/24+i/3);Math.sin(a2)>-.95&&star(d,x+Math.cos(a2)*r2,y+Math.sin(a2)*2.4,
1)}},ITEMS={bread:(d,x,y)=>part(d,l=>{rect(l,x-4,y-4,9,5),rect(l,x-3,y-6,7,2)},["#b9783a","#e6b06a","#f8d9a2"]),crumb:(d,x,y)=>part(d,l=>{rect(l,x-1,y-2,3,2),rect(l,x,y-1,3,2)},["#\
b9783a","#e6b06a","#f8d9a2"],{tidy:!1}),grass:(d,x,y)=>part(d,l=>{for(let[i,h]of[[-3,5],[-1,8],[1,7],[3,4]])line(l,x+i*.4,y,x+i,y-h,1,2)},GREEN,{tidy:!1}),corn:(d,x,y)=>{part(d,l=>ell(
l,x,y-5,2.6,5),GOLD);for(let i=0;i<4;i++)put(d,x-1+i%2*2,y-8+i*2,GOLD[0]);part(d,l=>blob(l,[[x-4,y-5],[x-1,y-2],[x+1,y-2],[x+4,y-5],[x+2,y+1],[x-2,y+1]]),GREEN)},melon:(d,x,y,k=3)=>{
part(d,l=>poly(l,[[x-7,y-7],[x+8,y-7],[x+5,y-2],[x+2,y+.9],[x-2,y+.9],[x-5,y-2]]),["#2c7a4b","#46b06a","#46b06a"]),poly(d,[[x-5,y-7],[x+6,y-7],[x+3,y-2],[x+1,y-.9],[x-1,y-.9],[x-3,
y-2]],"#ff5f6d");for(let[i,j]of[[-2,-5],[1,-4],[3,-6],[0,-2]])put(d,x+i,y+j,INK)},yuzu:(d,x,y)=>{part(d,l=>ell(l,x,y-3,3.4,3.2),["#d9821e","#ffb02e","#ffd98a"]),rect(d,x,y-7,2,1,"#\
46b06a")},mug:(d,x,y)=>{part(d,l=>{rect(l,x+3,y-5,3,1),rect(l,x+5,y-5,1,4),rect(l,x+3,y-2,3,1)},BLUE,{tidy:!1}),part(d,l=>rect(l,x-3,y-7,7,8),BLUE,{tidy:!1}),rect(d,x-2,y-7,5,1,"#7\
a4a2a")},fish:(d,x,y)=>{part(d,l=>{ell(l,x,y-2,4,2.2),poly(l,[[x+3,y-2],[x+7,y-5],[x+7,y+1]])},BLUE,{tidy:!1}),put(d,x-2,y-2,INK)},gift:(d,x,y)=>{part(d,l=>rect(l,x-5,y-8,11,9),REDS,
{tidy:!1}),rect(d,x-5,y-9,11,2,REDS[2]),rect(d,x,y-9,2,10,GOLD[1]),part(d,l=>{rect(l,x-3,y-12,3,2),rect(l,x+2,y-12,3,2)},GOLD,{tidy:!1})},egg:(d,x,y,gold)=>part(d,l=>ell(l,x,y-3.4,
3.4,4.2),gold?GOLD:["#c9b79a","#f4e7d0","#ffffff"]),ball:(d,x,y,a2=0)=>part(d,l=>{let[u,v]=at(x,y-4);for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)i*i+j*j<=20&&raw(l,u+i,v+j,i*i+j*j<
2?GOLD[1]:["#d62f3f","#ffffff"][Math.floor(((Math.atan2(j,i)-a2)/TAU%1+2)*6)%2])},REDS,{tidy:!1}),note:(d,x,y)=>{part(d,l=>rect(l,x-4,y-9,9,10),["#d9cfae",PAPER,WHITE],{tidy:!1});for(let i=0;i<
3;i++)rect(d,x-2,y-7+i*2,i===2?3:5,1,"#8f8bb8")},sock:(d,x,y)=>{part(d,l=>{rect(l,x-1,y-9,4,7),rect(l,x-4,y-3,7,4)},BLUE,{tidy:!1}),rect(d,x-1,y-9,4,2,WHITE),rect(d,x-1,y-6,4,1,WHITE)},
key:(d,x,y)=>part(d,l=>{ell(l,x,y-7,2.6,2.6),rect(l,x,y-5,2,6),rect(l,x+2,y-1,2,1),rect(l,x+2,y-3,1,1)},GOLD,{tidy:!1}),shoe:(d,x,y)=>{part(d,l=>{rect(l,x,y-7,5,6),rect(l,x-5,y-3,10,
3)},["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),rect(d,x-5,y,10,1,WHITE)}},laptop=(d,x,y,k,f,glow)=>{part(d,l=>rect(l,x,y-1,16,2),GREY,{tidy:!1});let a2=lerp3(0,104,k)*DEG,c=Math.cos(
a2),s=-Math.sin(a2),n=12;if(part(d,l=>{for(let i=0;i<=n;i++)rect(l,x+1+c*i,y-2+s*i,2,1)},["#3c3e4c","#5a5b67","#8a8c9c"],{tidy:!1}),glow&&k>.9)for(let i=2;i<11;i++)put(d,x+3+c*i,y-
2+s*i,(f+i)%12<6?"#8fd6ff":"#5b9bec")},book=(d,x,y,k,f)=>{if(k<1){let a2=Math.PI*ease2(k),u=Math.cos(a2)*12,v=Math.sin(a2)*8,C=["#5a3fa8","#8b62e0","#b496f5"];part(d,l=>rect(l,x-1,
y-7+3,13,5),C,{tidy:!1}),rect(d,x+1,y-7+2,10,5,PAPER);for(let i=0;i<2;i++)rect(d,x+3,y-7+3+i*2,6,1,"#a9a3c9");Math.abs(u)<1.5?part(d,l=>line(l,x,y-1,x,y-7-v+3,1,2),C,{tidy:!1}):(part(
d,l=>poly(l,[[x,y-7+3],[x+u,y-7+3-v],[x+u,y+.9-v],[x,y+.9]]),C,{tidy:!1}),u<0?poly(d,[[x-1,y-7+2],[x+u+2,y-7+2-v],[x+u+2,y-.1-v],[x-1,y-.1]],PAPER):k<.3&&rect(d,x+4,y-7+5-v,5,1,GOLD[1]));
return}part(d,l=>{poly(l,[[x-11-1,y-7+3],[x+11+2,y-7+3],[x+11+1,y+.9],[x-11,y+.9]])},["#5a3fa8","#8b62e0","#8b62e0"],{tidy:!1});for(let s of[-1,1]){let a2=x+(s<0?-10:1);rect(d,a2,y-
7+2-(k>.8?1:0),10,5,PAPER);for(let i=0;i<2;i++)rect(d,a2+2,y-7+3+i*2,6,1,"#a9a3c9")}line(d,x,y-7+2,x,y,"#5a3fa8");let p=f%24/9;if(k>.95&&p<1){let a2=Math.PI*p,u=Math.cos(a2)*9,v=Math.
sin(a2)*6;poly(d,[[x,y-7+1],[x+u,y-7+1-v],[x+u,y-1-v],[x,y-1]],WHITE),line(d,x+u,y-7+1-v,x+u,y-2-v,INK)}},flame=(d,f,x,y,h=9,w=4)=>{let s=(n,o)=>Math.sin(TAU*(f*n/24+o));part(d,l=>blob(
l,[[x-w,y-2],[x-w*.8,y-h*.5],[x-1+s(3,.2),y-h-s(2,0)],[x+w*.7,y-h*.55],[x+w,y-2],[x,y+.9]]),["#dc3a1a","#ff7a1f","#ffb545"],{ink:null}),blob(d,[[x-w*.5,y-1],[x+s(2,.4)*.6,y-h*.6-s(
3,.1)],[x+w*.5,y-1],[x,y+.9]],"#ffe08a")},bitten=(d,item,x,y,left)=>{if(left<=0)return;if(left>=1)return ITEMS[item](d,x,y);let t=layer();ITEMS[item](t,x,y);let a2=104,b=0;for(let i=0;i<
t.length;i++)t[i]&&(a2=Math.min(a2,i%104),b=Math.max(b,i%104));let lim=v=>Math.round(lerp3(a2,b+1,left))-[0,1,2,1,0][v%5];for(let i=0;i<t.length;i++){let u=i%104,v=i/104|0,l=lim(v);
t[i]&&u<=l&&(d[i]=u===l?INK:t[i])}},ID="moby",NAME="Moby",SHADE=38,WIDE=20,PULL=24,SLOTS2={head:["sailor","winter","santa","party","pirate","crown","tophat","octopus","viking"],neck:[
"snorkel","scarf","bow","monocle","ring","flowers"],full:["tide","sub"]},OUTFITS=["plain",...SLOTS2.neck,...SLOTS2.head,...SLOTS2.full],wears=o=>(o?.outfit||"plain").split("+"),hatOf=o=>wears(
o).find(k=>SLOTS2.head.includes(k)),COLOURS2={blue:[["#3546c4","#4f6bff","#8ea4ff"],["#b4dcfb","#ffffff"],["#2c3aa3","#3f55dd"],"#8ea4ff"],orca:[["#1d2030","#33384c","#5a6180"],["#\
c9cede","#ffffff"],["#171926","#262a3a"],"#ffffff","#ffffff"],beluga:[["#b3bfd6","#eaf0fa","#ffffff"],["#cfd8ea","#ffffff"],["#a3b0ca","#ccd6e8"],"#cdd8ec"],narwhal:[["#5f6f9c","#9\
3a5d0","#c9d5f0"],["#d3dcee","#ffffff"],["#52608a","#7d8fbd"],"#6b7aa6"],coral:[["#c95574","#f58ba0","#ffc0c9"],["#f3cfd0","#fff4ef"],["#a94462","#dd708a"],"#ffc0c9"],mint:[["#1f8a\
83","#3fc1b0","#93ead8"],["#c4e6dd","#f6fffb"],["#186e6b","#2fa298"],"#93ead8"],abyss:[["#171a3d","#2a2f63","#4f58a0"],["#3b4a86","#5d74b8"],["#121433","#20244f"],"#6ff5e4","#6ff5e\
4"]},REST={dx:0,dy:0,rot:0,zoom:1,sq:0,lean:0,fat:0,face:.42,mouth:0,lx:0,ly:0,tail:0,fluke:0,n1x:0,n1y:0,n2x:0,n2y:0,sp:0,hat:0},NAVY="#17235c",HIP=[47,54],LOW=55.9,onFloor=P=>Math.
abs(P.rot)<.02&&P.dy>-1,B=(P,x,y)=>{let s=P.sq,g=1+P.fat,u=38+(x-38)*(1+s*.55)*g,v=LOW-(LOW-y)*(1-s)*g,a2=P.lean*DEG,c=Math.cos(a2),n=Math.sin(a2),p=u-HIP[0],q=v-HIP[1];return u=HIP[0]+
p*c-q*n,v=HIP[1]+p*n+q*c,[u,onFloor(P)?Math.min(v,LOW):v]},SHAPE=[[18.4,43],[19.6,35.6],[25,30],[33.6,27.4],[43,28.6],[50.6,33.4],[56,41],[57.4,48],[53.4,53.6],[46,55.9],[36,55.9],
[27,55.9],[20.8,51.6]],turned=(P,a2,y,r2=17.4)=>{let t=(a2-P.face*62)*DEG;return[...B(P,36.4+Math.sin(t)*r2,y),Math.cos(t)]},eyeAt=P=>{let a2=lerp3(26.2,32,clamp2((P.face-REST.face)/
(1-REST.face)));return[a2,-a2]},eyeY=P=>40.4-5*clamp2(P.mouth-.7,0,.9)*clamp2((Math.abs(P.face)-.4)*2),inAll=(P,fn)=>inFrame(P.dx,P.dy,P.rot,38,43,fn),spot=(P,fn)=>{let r2;return still(
()=>inAll(P,()=>{r2=at(...fn())})),r2},hole=P=>spot(P,()=>B(P,40,28)),tip=P=>spot(P,()=>{let[x,y]=turned(P,0,46.4,20);return[x-1.5*P.face,y+P.mouth*3]}),crown=P=>spot(P,()=>B(P,30,
28)),TAIL0=[54,47],swing=(P,x,y)=>{let a2=P.tail*DEG,c=Math.cos(a2),s=Math.sin(a2),n=1-.24*clamp2(P.tail/46)-.5*P.sq,u=(x-TAIL0[0])*n,v=(y-TAIL0[1])*n;return B(P,TAIL0[0]+u*c-v*s,TAIL0[1]+
u*s+v*c)},tailEnd=P=>spot(P,()=>swing(P,66.5,33)),only2=(d,s,fn)=>{let m=layer();fn(m),m.forEach((c,i)=>{c&&s[i]&&s[i]!==INK&&(d[i]=c)})},HATS={tophat:[["..khhkkkk..","..khkkkkk..",
"..khkkkkk..","..khkkkkk..","..khkkkkk..","..rrrrrrr..","khhhkkkkkkk"],{k:"#2f2d45",h:"#5c5a7d",r:REDS[1]}],octopus:[["...ppppp....","..phhpppp...",".phhpppppp..",".ppwkppwkpp.",".\
ppkkppkkpq.",".pppppppppq.","pppqppqppqpp","p.pp.pp.pp.p","..p..p...p.."],{p:"#b45ad6",h:"#dda0f2",q:"#8738a8",w:WHITE,k:INK}],viking:[["w...........w","ww.........ww","vww..hgg..w\
wv",".vwwhgggywwv.","..vhggggygv..","..gggggyggd..","..yyyyyyyyy..","..dyddyddyd.."],{w:WHITE,v:"#d9cfae",g:"#9aa3b8",h:"#d3daea",y:"#ffc94d",d:"#6a7288"}],santa:[[".....hhr......",
"...hhrrrrr....","..hrrrrrrrr...",".hrrrrrrsrrr..",".rrrrrrs..rrww","wwwwwwwwww.www","wwwwwwwwwwv.v.",".vwwwwwwvv...."],{h:REDS[2],r:REDS[1],s:REDS[0],w:WHITE,v:FUR[0]}],sailor:[["\
...wwwwwww...",".wwwwwwwwwww.","wwwwwwwwwwwwv",".wwwwwwwwwwv.","..bbbbbbbbb..","..wwwwwwwwv.."],{w:WHITE,v:"#c9cbe6",b:"#2b3a8c"}],party:[[".....y.....","....yyy....",".....p.....",
"....ppb....","....ypb....","...pppyb...","...ppyppb..","..yppppyb..","..ppyppppb.",".ppppppyppb"],{y:"#ffd166",p:"#ff7d9c",b:"#c94a6c"}],pirate:[[".....kkkk.....","...kkkwwkkk...",
"..kkkkwwkkkkk.",".kkkkwkkwkkkkk","kkkkkkkkkkkkkk","gkkkkkkkkkkkgg",".ggggggggggg.."],{k:"#2b2d3d",w:WHITE,g:"#ffc94d"}],crown:[["..r.....r.....","..y..y..y.....","y.yy.y.yy.y...",
"yyyyyyyyyyo...","yryybyyryyo...","yyyyyyyyyyo..."].map(q=>q.slice(0,11)),{y:"#ffd45e",o:"#d99a24",r:"#ff5d73",b:"#6cc4ec"}],winter:[[".....ww.....","....wwwv....","...ppppqq...","\
..hpphpphq..",".pppppppppq.",".phpphpphpq.","wwvwwvwwvwwv","wwvwwvwwvwwv"],{w:WHITE,v:"#c9cbe6",p:"#8b62e0",h:"#ffc94d",q:"#5a3fa8"}]};function water(d,f,x,y,k,o={}){let h=Math.round(
22*k);if(h<2)return;let w=o.w||1.5,top=y-h,dark="#4aa8f0",mid="#8fd6ff";still(()=>{part(d,l=>{for(let j=0;j<=h;j++){let r2=w+(j<3?.6:0)+.5*Math.sin((j+f*1.6)*.8);rect(l,Math.round(
x-r2),Math.round(y-j),Math.max(2,Math.round(r2*2)),1)}let q=Math.min(1,h/9);blob(l,[[x-7*q,top+3.5*q],[x-5*q,top-1.4*q],[x,top-3.4*q+Math.sin(f/2)*.7],[x+5*q,top-1.4*q],[x+7*q,top+
3.5*q],[x+3*q,top+1.6*q],[x,top+2.8*q],[x-3*q,top+1.6*q]])},[dark,mid,WHITE],{tidy:!1,ink:"#2a63b8"});for(let j=1;j<h-1;j++)(j+f*2)%7<3&&raw(d,x,y-j,WHITE);if(h>6)for(let i=0;i<6;i++){
let t=(f+i*4)%24/24,s=i%2?1:-1,px=x+s*(6+5*t+i*.5),py=top+2+(h+8)*t*t;py<56&&drop(d,px,py,i%3?mid:WHITE)}})}let fin=(d,P,sx,sy,tx,ty,ramp2,w=6.4)=>{let[a2,b]=B(P,sx,sy),c=a2+tx-sx,
e2=b+ty-sy,r2=Math.hypot(c-a2,e2-b)||1,k=Math.max(1,r2/13),X=a2+(c-a2)/k,Y=onFloor(P)?Math.min(54.6,b+(e2-b)/k):b+(e2-b)/k,nx=-(Y-b)/r2,ny=(X-a2)/r2;return part(d,l=>curve(l,[[a2,b],
[a2+(X-a2)*.4+nx*-1.6,b+(Y-b)*.4+ny*-1.6],[a2+(X-a2)*.75+nx*-1,b+(Y-b)*.75+ny*-1],[X,Y]],w,2.6),ramp2)},tusk=(d,P)=>{let t=clamp2((P.face+.5)/.75,-1,1),a2=clamp2(-32*t,P.face*62-84,
P.face*62+84),[x,y]=turned(P,a2,45.6-P.mouth*3.4,18.4),k=(13+7*clamp2(P.face/.42))*t,L=P.lean*DEG,X=x-k*Math.cos(L)+9*Math.sin(L),Y=y-k*Math.sin(L)-9*Math.cos(L);part(d,l=>{let r2=Math.
hypot(X-x,Y-y)||1,u=-(Y-y)/r2,v=(X-x)/r2;poly(l,[[x+u*1.8,y+v*1.8],[X,Y],[X+.8,Y+.8],[x-u*1.8,y-v*1.8]]),line(l,x,y,X,Y,1,1)},["#cdb276","#f4e6bd","#fffaf0"],{tidy:!1});for(let q of[
.12,.3,.48,.66])rect(d,lerp3(x,X,q),lerp3(y,Y,q),1,2,"#b8995a")},seat=(s,x,y)=>{let[u,v]=at(x,y).map(Math.round),top=0,n=0;for(let i=-3;i<=3;i++)for(let j=-9;j<9;j++)if(s[(v+j+20)*
104+u+i+16]){top+=j,n++;break}return n?y+top/n+1.4:y},SUITS={astro:[["#b4bfd8","#eef2fb","#ffffff"],["#c3cde2","#dfe6f4"],["#9aa6c2","#cfd8ea"],"#c3cde2"],sushi:[["#d9603f","#ff8f6\
b","#ffc2a0"],["#e4e6ee","#ffffff"],["#c24f31","#f07a55"],"#ffc2a0"],get sub(){return SUB}},SUB=[["#d18f1c","#ffc93c","#ffe78f"],["#a82a3c","#e0465a"],["#a86f14","#dfa52a"],"#ffc93\
c"];function figure(d,P,o={}){P.dx=Math.round(P.dx),P.dy=Math.round(P.dy);let f=o.f||0,own2=COLOURS2[o.colour]||COLOURS2.blue,[SKIN,[BS,BB],FAR,SPOT,EYE=INK]=SUITS[P.tide?"":wears(
o).find(k=>SUITS[k])]||own2,on=wears(o),sub=on.includes("sub")&&!P.tide,hat=P.nohat?null:hatOf(o),hero=on.includes("tide")&&!P.tide;if(hero&&(P.tide=1,P.dy<=-4&&cape(P,f)(d)),o.behind?.(
d),sub&&inAll(P,()=>{let[x,y]=B(P,31,30);part(d,l=>{poly(l,[[x-1.5,y+3],[x-1.5,y-9],[x+1.5,y-9],[x+1.5,y+3]]),poly(l,[[x-5,y-11],[x+2,y-11],[x+2,y-7.4],[x-5,y-7.4]])},GREY,{tidy:!1}),
part(d,l=>poly(l,[[x-6.4,y-11],[x-4.6,y-11],[x-4.6,y-7.4],[x-6.4,y-7.4]]),["#4aa8f0","#a9dcf7",WHITE],{tidy:!1})}),P.sp>.05){let[x,y]=hole(P);water(d,f,x,y,P.sp,{w:P.jet||1.5})}inAll(
P,()=>{let e2=P.eye||"calm";fin(d,P,22.6,48,18+P.n2x,54.4+P.n2y,FAR,5.6);let tail=l=>curve(l,[B(P,47,45),swing(P,58,50.5),swing(P,65,46),swing(P,66,34)],17*(1-P.sq*.6),4.6),fl=l=>{
let c=(P.tail+P.fluke)*DEG,q=(x,y)=>{let a2=Math.cos(c),s2=Math.sin(c),[u,v]=swing(P,66,34);return[u+x*a2-y*s2,v+x*s2+y*a2]};blob(l,[q(-2.6,3),q(-6.4,.4),q(-9.4,-5),q(-9.6,-10.4),q(
-6.4,-10.8),q(-2.6,-5.6),q(1,-3.4),q(6,-6),q(11.4,-9.6),q(13,-6.8),q(9.4,-.4),q(3,3)])},low=l=>{if(onFloor(P))for(let i=7904;i<l.length;i++)l[i]=null},pts=SHAPE.map(([x,y])=>B(P,x,
y)),b=clamp2(P.mouth,0,1.6),side=clamp2((Math.abs(P.face)-.3)/.4),dir=Math.sign(P.face)||1,s=part(d,l=>{fl(l),tail(l),blob(l,pts),low(l)},SKIN,{n:2}),cx2=36.4-9.5*P.face,belly=layer(),
jaw=turned(P,0,46.6);blob(belly,[B(P,cx2-13,50),B(P,cx2-10,46.6),B(P,cx2-2,45),B(P,cx2+8,45.6),B(P,cx2+13.6,49.6),B(P,cx2+14.6,57),B(P,cx2+9,60),B(P,cx2-9,60),B(P,cx2-13.4,55)]);for(let i=0;i<
s.length;i++)s[i]&&belly[i]&&(d[i]=!s[i+104]||!s[i+208]||!s[i+1]?BS:BB);if(o.colour==="orca"&&!sub)for(let a2 of[66,-66]){let[x,y,z]=turned(P,a2,34.4,16.4);z>.15&&only2(d,s,l=>ell(
l,x,y,3.8*Math.max(.45,z),1.9,WHITE))}for(let[x,y]of o.colour==="orca"||sub?[]:[[45,33],[48,35],[46,37],[52,41]]){let[u,v]=B(P,x,y);rect(d,u,v,1,1,SPOT),o.colour==="abyss"&&rect(d,
u,v,2,1,SPOT)}{let[x,y]=B(P,40,28.2);(!P.lean||Math.abs(P.lean)<40)&&rect(d,x-1.5,y+.4,3,1,SKIN[0])}let area=(pts2,c)=>only2(d,s,l=>poly(l,pts2.map(([x,y])=>B(P,x,y)),c)),worn=k=>on.
includes(k)&&!P.tide;if(worn("sushi")){for(let x of[28,35,51,56])area([[x,24],[x+2.4,24],[x+6,42],[x+3.4,42]],"#ffdccb");for(let[x,y]of[[24,50],[29,52],[34,49],[38,53],[21,47],[31,
47]]){let[u,v]=B(P,x,y);only2(d,s,l=>rect(l,u,v,2,1,"#d9dcea"))}area([[44,24],[50,24],[53,40],[52,60],[45,60],[46,40]],"#23352c"),area([[45,24],[46.2,24],[47.6,40],[46.8,60],[45.8,
60],[46.8,40]],"#3c5a4a")}if(worn("astro")){let l=eyeAt(P).map(a3=>turned(P,a3,eyeY(P))).filter(p=>p[2]>.1),xs=l.map(p=>p[0]),a2=Math.min(...xs)-6,b2=Math.max(...xs)+6,y=l[0][1],c=own2[0],
pill=(l2,g,k)=>blob(l2,[[a2-g,y],[a2+1-g*.7,y-5-g],[(a2+b2)/2,y-6-g],[b2-1+g*.7,y-5-g],[b2+g,y],[b2-1+g*.7,y+5+g],[(a2+b2)/2,y+5.6+g],[a2+1-g*.7,y+5+g]],k);only2(d,s,l2=>pill(l2,2.4,
NAVY)),only2(d,s,l2=>pill(l2,1.6,"#ffc94d")),only2(d,s,l2=>pill(l2,0,c[1])),only2(d,s,l2=>{line(l2,b2-6,y-5,b2-2,y-2,"#ffffff"),line(l2,b2-4,y-5,b2-2,y-4,"#ffffff")});let[u,v]=B(P,
50,42);only2(d,s,l2=>{rect(l2,u,v,5,4,"#e0465a"),rect(l2,u,v+1,5,1,WHITE),rect(l2,u,v,2,2,"#3546c4")}),area([[52,24],[54,24],[60,60],[57,60]],"#ff9d4d")}if(worn("knight")){let g=["\
#c98a1e","#ffc94d","#ffe9a0"],before=d.slice();for(let y=45;y<57;y+=3)for(let x=16;x<50;x+=4){let[u,v]=B(P,x+(y%2?2:0),y);only2(d,belly,l=>{rect(l,u,v,4,3,g[1]),rect(l,u+1,v+2,2,1,
g[0]),rect(l,u,v,1,2,g[0]),rect(l,u+1,v,1,1,g[2])})}for(let i=0;i<d.length;i++)belly[i]&&(s[i]===INK||!s[i])&&(d[i]=s[i]||before[i]);area([[10,20],[47,20],[47,31],[41,36.4],[10,36.4]],
g[1]),area([[10,34.6],[42,34.6],[41,36.6],[10,36.6]],g[0]),area([[45,20],[47,20],[47,31],[41,36.4],[40,35],[45,30]],g[0]),area([[24,28],[40,28],[40,29],[24,30]],g[2])}let mouth=layer();
{let wide=b>.12?lerp3(12,48,clamp2(b/.8)):20,up=b*3.4,deep=1.2+b*6,N2=12,lip=(a2,y)=>{let t=clamp2(a2,P.face*62-88,P.face*62+88);return turned(P,t,y,18.6).slice(0,2)},sag=i=>Math.sqrt(
Math.max(0,Math.sin(Math.PI*i/N2))),shape=(g,l,c)=>{let p=[];for(let i=0;i<=N2;i++)p.push(lip((i/N2*2-1)*(wide+g*3),46.6-up*sag(i)-g));for(let i=N2;i>=0;i--)p.push(lip((i/N2*2-1)*(wide+
g*3),Math.min(55,46.6+deep*sag(i))+g));poly(l,p,c)};if(b>.12){if(only2(d,s,l=>shape(1,l,INK)),only2(mouth,s,l=>shape(0,l,"#7b2340")),mouth.forEach((c,i)=>{c&&(d[i]=c)}),b>.45){let[
x,y]=lip(4,Math.min(55,46.6+deep));only2(d,mouth,l=>ell(l,x,y,wide*.13,1+b*1.3,"#ff8fa3"))}}else(P.smile||b>.02)&&only2(d,s,l=>{for(let a2=-wide;a2<=wide;a2+=2){let[x,y]=lip(a2,P.smile&&
Math.abs(a2)>wide-5?46.2:47.2);rect(l,x,y,1,1,INK)}})}if(o.colour==="narwhal"&&tusk(d,P),o.held){let t=layer();o.held(t);for(let i=0;i<t.length;i++)t[i]&&(!s[i]||mouth[i]||o.lip)&&
(d[i]=t[i])}if(sub){for(let[x,y]of[[44,34],[48,39],[51,44],[52,50]]){let[u,v]=B(P,x,y);only2(d,s,l=>rect(l,u,v,2,2,SKIN[0]))}for(let a2 of eyeAt(P)){let[x,y,z]=turned(P,a2,eyeY(P));
z>.12&&only2(d,s,l=>{let w=Math.max(.6,z);ell(l,x,y+.4,5.6*w,5.6,NAVY),ell(l,x,y+.4,4.8*w,4.8,"#9aa3b8"),ell(l,x,y+.4,3.8*w,3.8,"#cfeeff")})}}let bare=d.slice();for(let a2 of eyeAt(
P)){let[x,y,z]=turned(P,a2,eyeY(P));z>.12&&only2(d,s,l=>eye(l,x,y,e2,P,a2>0?1:-1,EYE,z,SKIN))}if(P.shades){let n=P.shades,y=B(P,30,39)[1]-9*(1-n),l=eyeAt(P).map(a2=>turned(P,a2,41)),
[p,q]=[l[0][0],l[1][0]];rect(d,Math.min(p,q)-3,y,Math.abs(p-q)+7,1,INK);for(let[x,,z]of l)z>0&&part(d,m=>poly(m,[[x-3,y],[x+4,y],[x+3,y+4.4],[x-2,y+4.4]]),["#23253a","#3a3e5c","#9f\
d4ff"],{tidy:!1})}if(P.tide){let l=eyeAt(P).map(a3=>turned(P,a3,eyeY(P))).filter(p=>p[2]>.12).sort((p,q)=>p[0]-q[0]),a2=l[0][0]-5,b2=l[l.length-1][0]+5,y=l[0][1],v=l[l.length-1][1],
keep=d.slice();only2(d,s,m=>blob(m,[[a2,y-3],[(a2+b2)/2,(y+v)/2-2.4],[b2,v-3],[b2+5,v-5],[b2,v+3],[a2,y+3]],REDS[1]));for(let[x,y2]of l)for(let v2=-2;v2<4;v2++)for(let u=-2;u<4;u++){
let[p,q]=at(Math.round(x)-1+u,Math.round(y2)+v2).map(Math.round),i=(q+20)*104+p+16;keep[i]!==bare[i]&&(keep[i]===INK||keep[i]===WHITE||keep[i]===EYEGLOW)&&(d[i]=keep[i]===WHITE&&EYE===
INK?INK:WHITE)}}if(on.includes("snorkel")&&!P.tide&&mask(d,P,dir,EYE,bare),worn("knight")){let top=[[24,29],[25,23],[31,19.6],[39,19.4],[46,22.4],[51,29],[53,36],[49.4,36],[46.6,31],
[40,27.6],[32,27.4]];part(d,l=>blob(l,top.map(([x,y])=>B(P,x,y))),REDS);for(let[x,y,u,v]of[[29,27,28,22],[33,26.6,33,21],[37.6,26.4,39,21],[42,27.4,44.4,23],[46,30,49,27]]){let p=B(
P,x,y),q=B(P,u,v);line(d,p[0],p[1],q[0],q[1],REDS[0])}}if(worn("astro")){let[x,y]=B(P,46,30);line(d,x,y,x+1,y-9,"#9aa6c2",1),part(d,l=>ell(l,x+1,y-10,1.8,1.8),REDS,{tidy:!1})}if(worn(
"shark")){let g=["#6d7487","#9aa3b8","#c3cadb"],[x,y]=B(P,38,29);line(d,...B(P,34,28),...B(P,32,55),WOOD[1],1),line(d,...B(P,46,30),...B(P,47,55),WOOD[1],1),part(d,l=>poly(l,[B(P,32,
30),B(P,37,21),B(P,45,13),B(P,45,21),B(P,49,32),B(P,40,30)]),g,{tidy:!1}),rect(d,x+1,y-3,4,2,"#e6d3a8");for(let a2=-40;a2<=40;a2+=14){let[u,v,z]=turned(P,a2,46-P.mouth*3,18.4);z>.05&&
only2(d,s,l=>poly(l,[[u-2.4,v-1],[u+2.4,v-1],[u,v+3.4]],INK)),z>.05&&only2(d,s,l=>poly(l,[[u-1.4,v-1],[u+1.4,v-1],[u,v+2]],WHITE))}}if(hat){let[x,y0]=B(P,33-1.5*P.face,29.6),y=Math.
abs(P.rot)<.02?seat(s,x,y0):y0,h=P.hat*24,[u,v]=at(x,y-h),g=HATS[hat],put2=()=>inked(d,u-6,v-g[0].length+2,g[0],g[1]);M[0]<.85?inked(d,x-6,y-h-g[0].length+2,g[0],g[1]):still(put2)}
let under=d.slice(7904);if(on.includes("scarf")){let a2=swing(P,63.4,43),t=P.tail*DEG;inFrame(a2[0],a2[1],t,0,0,()=>{part(d,l=>poly(l,[[1,2],[5,1],[8-P.vx,8-P.vy],[4-P.vx,9-P.vy]]),
SCARF,{tidy:!1}),part(d,l=>poly(l,[[-5,-2.4],[6,-1],[6,3],[-5,1.6]]),SCARF,{tidy:!1});for(let i of[-3,0,3])rect(d,i,-1+(i>0?1:0),1,2,GOLD[1])})}if(on.includes("monocle")&&!P.tide){
let[x,y,z]=turned(P,eyeAt(P)[0],eyeY(P));if(z>.12){let[u,v]=B(P,40,53);line(d,x+3,y+3,lerp3(x,u,.5)+3,lerp3(y,v,.5)+2,GOLD[1],1),line(d,lerp3(x,u,.5)+3,lerp3(y,v,.5)+2,u,v,GOLD[1],
1);for(let i=0;i<40;i++){let a2=i*TAU/40;rect(d,x+.4+Math.cos(a2)*4.4*Math.max(.7,z),y+.4+Math.sin(a2)*4.4,1,1,a2>3&&a2<5?GOLD[2]:GOLD[1])}}}if(on.includes("ring")){let a2=swing(P,
62.4,43.6);inFrame(a2[0],a2[1],P.tail*DEG,0,0,()=>{part(d,l=>blob(l,[[-8.4,-2],[-7,-4.6],[0,-3],[7,-3.6],[8.6,-.6],[7,2.4],[0,3.4],[-7,1.6]]),["#c9cbe6","#ffffff","#ffffff"],{tidy:!1});
for(let i of[-6,0,5.4])poly(d,[[i-1,-2.6],[i+1.6,-2.4],[i+1.6,1.8],[i-1,1.8]],REDS[1])})}if(on.includes("flowers")){let a2=swing(P,63,43.4);inFrame(a2[0],a2[1],P.tail*DEG,0,0,()=>{
part(d,l=>poly(l,[[-6,-1.6],[6,-.6],[6,1.6],[-6,.8]]),GREEN,{tidy:!1}),[[-7.4,-.8,"#ff9db0"],[-2.6,.6,WHITE],[2.4,.8,"#ffd166"],[7,.2,"#c79bff"]].forEach(([x,y,c])=>{part(d,l=>ell(
l,x,y,2.6,2.6),[c,c,c],{tidy:!1}),rect(d,x,y,1,1,c==="#ffd166"?"#f0703a":"#ffc94d")})})}if(on.includes("bow")){let a2=swing(P,63.4,43);inFrame(a2[0],a2[1],P.tail*DEG,0,0,()=>{part(
d,l=>{poly(l,[[0,0],[-7,-4.4],[-7,3.6]]),poly(l,[[0,0],[7,-4.4],[7,3.6]])},REDS,{tidy:!1}),part(d,l=>ell(l,0,-.2,1.8,1.8),REDS,{tidy:!1})})}if(onFloor(P)&&under.forEach((c,i)=>{d[7904+
i]=c}),hero&&P.dy>-4){let w=Math.sin(TAU*f/48)*.8,q=1-clamp2(P.face,0,1);part(d,l=>blob(l,[[31.4+11*q,27.4+q],[38+9*q,26.6+2*q],[47+4*q,29+2*q],[54+q,35],[59.4,44],[60+w,52],[53+w,
54.6],[48+6*q,48],[41+11*q,39],[34+13*q,32.6]].map(([x,y])=>B(P,x,y))),REDS,{n:2});{let[x,y]=B(P,32.6+12*q,30.4+q);part(d,l=>ell(l,x,y,1.6,1.6),GOLD,{tidy:!1})}}o.onHim?.(d,P);{let q=9*
(1-clamp2(P.face));fin(d,P,43+4*(1-clamp2(P.face/.42)),48.6,52.4+3*(1-clamp2(P.face/.42))+P.n1x,54.4+P.n1y,SKIN,7)}o.over?.(d,P)});for(let i=0;i<d.length;i++)d[i]===INK&&(d[i]=NAVY)}
let SCARF=["#5a3fa8","#8b62e0","#b496f5"];function mask(d,P,dir,EYE,bare){let l=eyeAt(P).map(a3=>turned(P,a3,eyeY(P)+1.2)),xs=l.filter(p=>p[2]>0).map(p=>p[0]),a2=Math.min(...xs)-4-
(xs.length<2&&dir>0?3:0),b=Math.max(...xs)+4+(xs.length<2&&dir<0?3:0),y=l[0][1],t=B(P,50,34);P.face>.3&&(line(d,b,y-1,t[0],t[1]+2,INK,1),line(d,b,y,t[0],t[1]+3,REDS[1],1));let e2=d.
slice(),box=(m,x,y2,w,h)=>Math.abs(P.rot)<.02?rect(m,x,y2,w,h):poly(m,[[x-.5,y2-.5],[x+w-.5,y2-.5],[x+w-.5,y2+h-.5],[x-.5,y2+h-.5]]);part(d,m=>box(m,a2,y-4,b-a2+1,9),REDS,{tidy:!1});
let st=Math.abs(P.rot)<.02?1:.5;for(let v=Math.round(y-3);v<=y+3;v+=st)for(let u=Math.round(a2)+1;u<Math.round(b);u+=st){let[p,q]=at(u,v).map(Math.round),i=(q+20)*104+p+16;e2[i]!==
bare[i]&&(e2[i]===INK||e2[i]===WHITE||e2[i]===EYEGLOW)?d[i]=EYE===INK||P.eye==="wide"?e2[i]:INK:d[i]=Math.round(u+v)%9<2?"#e6f7ff":"#a9dcf7"}let s=P.face<.3?b+2:b+1;if(part(d,m=>box(
m,s,y-12,3,17),GOLD,{tidy:!1}),st===1)rect(d,s,y-12,3,2,REDS[1]);else for(let i=0;i<3;i++)line(d,s+i,y-12,s+i,y-11,REDS[1])}let EYEGLOW="#6ff5e4";function eye(d,x,y,e2,P,s,C,z,SKIN){
x=Math.round(x)-1,y=Math.round(y);let lx2=clamp2(Math.round(P.lx),-1,1),ly=clamp2(Math.round(P.ly),-1,1),w=z<.45?2:3,p=l=>{for(let[i,j]of l)put(d,x+(s>0?i:2-i),y+j,C)},ball=(dx,dy,h)=>{
rect(d,x+dx,y-1+dy,w,h,C),C===INK&&rect(d,x+dx,y-1+dy,1,1,WHITE)};e2==="calm"?ball(lx2,ly,4):e2==="open"?ball(lx2,ly-1,5):e2==="wide"?(part(d,l=>ell(l,x+1,y+.3,3.1,3.4),[WHITE],{tidy:!1}),
rect(d,x+lx2+(w>2,0),y-1+ly,2,3,INK)):e2==="shut"?p([[-1,0],[0,1],[1,1],[2,1],[3,0]]):e2==="happy"?p([[-1,1],[0,0],[1,-1],[2,0],[3,1]]):e2==="half"?(rect(d,x+lx2,y,w,2,C),rect(d,x-
1,y-1,5,1,C)):e2==="mad"?(ball(0,0,3),p([[-2,-4],[-1,-3],[0,-3],[1,-2]].map(([i,j])=>[3-i-1,j]))):e2==="sad"?(ball(0,0,3),p([[-1,-4],[0,-3],[1,-3],[2,-2]].map(([i,j])=>[i,j]).map(([
i,j])=>[i+1,j]))):e2==="x"&&p([[-1,-2],[3,-2],[0,-1],[2,-1],[1,0],[0,1],[2,1],[-1,2],[3,2]])}let pull=(a2,k,P,m)=>{let wide=bump(k,.06,.3,.7,.9),up=bump(k,0,.2,.3,.5),out=go(k,.3,.82);
P.mouth=Math.max(P.mouth,1.5*wide),P.fat=Math.max(P.fat,.05*up),P.lean=lerp3(P.lean,-3,wide),P.eye=k<.45?"shut":"calm",P.face=Math.max(P.face,bump(k,0,.16,.84,1));let[x,y]=tip(P),[
tx,ty]=a2.at;return{x:lerp3(x+13,tx,out),y:lerp3(y+5,ty,go(k,.55,.9)),size:k<.2?0:1,beak:!0}};Object.assign(ITEMS,{shrimp:(d,x,y)=>{part(d,l=>curve(l,[[x-3,y-1],[x-5,y-8],[x+4,y-9],
[x+4,y-3]],3.2,4.6),["#d9603f","#ff8f6b","#ffc2a0"],{tidy:!1}),line(d,x+4,y-7,x+1,y-11,"#d9603f"),put(d,x+4,y-4,INK);for(let[i,j]of[[-3,-5],[-1,-7],[1,-7]])put(d,x+i,y+j,"#d9603f")},
krill:(d,x,y)=>{for(let[i,j]of[[-3,-8],[0,-9],[3,-8],[-1,-7],[2,-7]])rect(d,x+i-1,y+j,3,1,"#ff8f6b"),put(d,x+i-1,y+j-1,"#d9603f");part(d,l=>poly(l,[[x-6,y-6],[x+7,y-6],[x+4,y+.9],[
x-3,y+.9]]),BLUE,{tidy:!1}),rect(d,x-4,y-4,9,1,WHITE)},kelp:(d,x,y)=>{for(let s of[-3,0,3])part(d,l=>curve(l,[[x+s*.5,y],[x+s-3,y-4],[x+s+3,y-7],[x+s*1.2,y-11+Math.abs(s)]],3,1.6),
GREEN,{tidy:!1})},sushi:(d,x,y)=>{part(d,l=>rect(l,x-5,y-4,11,5),["#d9cfae",PAPER,WHITE],{tidy:!1}),part(d,l=>blob(l,[[x-7,y-4],[x-4,y-8],[x+4,y-8],[x+7,y-4],[x,y-3.4]]),["#d9603f",
"#ff8f6b","#ffc2a0"],{tidy:!1}),rect(d,x-1,y-7,3,8,"#23352c")},cone:(d,x,y)=>{part(d,l=>poly(l,[[x-3,y-6],[x+4,y-6],[x+1,y+.9],[x,y+.9]]),["#b9783a","#e6b06a","#f8d9a2"],{tidy:!1}),
part(d,l=>ell(l,x+.5,y-9,4,3.6),["#6cb8e8","#a9e0ff",WHITE]),put(d,x-1,y-10,"#ff6b8a"),put(d,x+2,y-8,GOLD[1])},shell:(d,x,y)=>{part(d,l=>blob(l,[[x-6,y-4],[x-4,y-9],[x,y-10.6],[x+4,
y-9],[x+6,y-4],[x+2,y+.9],[x-2,y+.9]]),["#d9798f","#ffb9c6","#ffe6ea"]);for(let i of[-3,0,3])line(d,x+i*.3,y-1,x+i,y-8,"#d9798f")},bottle:(d,x,y)=>{part(d,l=>{rect(l,x-5,y-4,9,5),rect(
l,x+4,y-3,3,3)},["#4f9f8a","#9fe0cb","#e2fff4"],{tidy:!1}),rect(d,x+7,y-3,2,3,WOOD[1]),rect(d,x-3,y-3,6,3,PAPER),rect(d,x-2,y-2,4,1,"#8f8bb8")},boat:(d,x,y)=>{line(d,x,y-4,x,y-14,WOOD[0]),
part(d,l=>poly(l,[[x+1,y-13],[x+6,y-6],[x+1,y-6]]),REDS,{tidy:!1}),part(d,l=>poly(l,[[x-1,y-11],[x-1,y-6],[x-5,y-6]]),FUR,{tidy:!1}),part(d,l=>poly(l,[[x-7,y-4],[x+8,y-4],[x+5,y+.9],
[x-4,y+.9]]),WOOD,{tidy:!1})},duck:(d,x,y)=>{part(d,l=>{blob(l,[[x-4,y-5],[x,y-5],[x+4,y-5],[x+6,y-7],[x+5,y],[x,y+.9],[x-4,y]]),ell(l,x-2,y-7,2.8,2.8)},GOLD),rect(d,x-7,y-7,3,1,"#\
f0703a"),put(d,x-3,y-8,INK)},starfish:(d,x,y)=>{part(d,l=>poly(l,[0,1,2,3,4,5,6,7,8,9].map(i=>{let a2=-Math.PI/2+i*Math.PI/5,r2=i%2?2.6:6.4;return[x+.5+Math.cos(a2)*r2,y-4.4+Math.sin(
a2)*r2]})),["#d9702b","#ff9d4d","#ffd09a"]),put(d,x-1,y-5,INK),put(d,x+2,y-5,INK)},clam:(d,x,y,k=.2)=>{part(d,l=>blob(l,[[x-7,y-4],[x,y-3],[x+7,y-4],[x+4,y+.9],[x-4,y+.9]]),["#8b62\
e0","#b496f5","#dccfff"],{tidy:!1}),ell(d,x,y-4.6,1.6,1.6,WHITE),part(d,l=>blob(l,[[x-7,y-5-k*6],[x-4,y-9-k*9],[x,y-10-k*9],[x+4,y-9-k*9],[x+7,y-5-k*6],[x,y-6-k*7]]),["#8b62e0","#b\
496f5","#dccfff"],{tidy:!1})},umbrella:(d,x,y)=>{line(d,x,y-10,x,y,WOOD[1]),part(d,l=>blob(l,[[x-9,y-9],[x-5,y-14],[x,y-16],[x+5,y-14],[x+9,y-9],[x,y-10]]),REDS)},anchor:(d,x,y)=>part(
d,l=>{ell(l,x,y-11,2,2),rect(l,x,y-10,2,10),rect(l,x-3,y-8,7,2),curve(l,[[x-6,y-4],[x-4,y+1],[x+5,y+1],[x+7,y-4]],2,2)},GREY,{tidy:!1}),pen:(d,x,y)=>{part(d,l=>line(l,x-5,y,x+3,y-8,
1,3),BLUE,{tidy:!1}),rect(d,x-6,y,2,2,INK)},book:(d,x,y)=>{part(d,l=>rect(l,x-5,y-6,11,7),["#5a3fa8","#8b62e0","#b496f5"],{tidy:!1}),rect(d,x-4,y,10,1,PAPER),rect(d,x-2,y-4,5,1,GOLD[1])},
bowl:(d,x,y)=>{part(d,l=>poly(l,[[x-8,y-6],[x+8,y-6],[x+5,y+.9],[x-5,y+.9]]),REDS,{tidy:!1}),rect(d,x-3,y-3,6,1,WHITE)},gone:()=>{}});let SEA=["#3568b8","#5b9bec","#a9d1ff"],FOAM="\
#dff5ff",splash=(d,k,x,w=14,n=10,y=55)=>{if(!(k<0||k>18))for(let i=0;i<n;i++){let s=(i/(n-1)-.5)*2,late=3*hash(i+11),t=(k-late)/(9+7*hash(i+5));if(t<=0||t>=1)continue;let px=x+s*(w*
.5+w*(.4+.6*hash(i+23))*t),py=y-(5+17*hash(i+3)*(1-.4*Math.abs(s)))*arc(t);drop(d,px,py,i%3?"#8fd6ff":WHITE)}},pool=(d,x,w,k=1,y=56)=>{k<=.05||(ell(d,x,y,w*k,1.9,SEA[0]),ell(d,x,y-
.4,w*k*.85,1.1,"#7cc7ff"))},ring=(d,x,y,r2,c="#a9e0ff")=>{let n=Math.max(8,r2*7|0);for(let i=0;i<n;i++)raw(d,x+Math.cos(i*TAU/n)*r2,y+Math.sin(i*TAU/n)*r2,c)},airy=(d,x,y,r2)=>{if(r2<
.7)return raw(d,x,y,FOAM);ring(d,x,y,r2,"#a9e0ff"),r2>1.8&&(raw(d,x-r2*.4,y-r2*.5,WHITE),raw(d,x-r2*.5,y-r2*.2,WHITE))},notes=(d,f,x,y,n=3,dir=-1)=>{for(let i=0;i<n;i++){let k=(f+i*
48/n)%48;k<40&&art(d,x+dir*k*.45+Math.sin(k/5)*2,y-k*.5,i%2?[".##",".#.",".#.","##.","##."]:[".####",".#..#",".#..#","##.##","##.##"],{"#":["#ffd166","#a9e0ff","#ff9db0"][i%3]})}},
lines=(d,P,f)=>{let[x,y]=tip(P),n=f%6<3?0:1;for(let[i,j,r2]of[[-4,-8,[".#","#."]],[-8,-4,["##.","..#"]],[-10,1,["##"]],[-7,6,["..#","##."]]])art(d,x+i-n,y+j,r2,{"#":"#cfc8ff"})},shout2=(d,x,y,t,k,c="\
#a9e0ff")=>grow(d,k,x+9,y+5,l=>part(l,m=>word(m,x,y,t,1),[c,c,c],{tidy:!1}));LETTERS.T=["###",".#.",".#.",".#.",".#."],LETTERS.U=["#.#","#.#","#.#","#.#","###"],LETTERS.S=["###","#\
..","###","..#","###"],LETTERS.P=["###","#.#","###","#..","#.."];let BABIES=[[["#3546c4","#4f6bff","#8ea4ff"],"#f7f9ff",INK],[["#1d2030","#33384c","#5a6180"],WHITE,WHITE],[["#6b7aa\
6","#9fb0d9","#d6e0f7"],"#eef3ff",INK],[["#b3bfd6","#eaf0fa","#ffffff"],WHITE,INK],[["#c95574","#f58ba0","#ffc0c9"],"#fff4ef",INK]],baby=(d,x,y,f=0,o={})=>{let[c,belly,ey]=BABIES[(o.
kind||0)%5],s=f%8<4?1:0,u=o.up||0,h=o.walk?s:0,t=(o.walk?s:f%24<12?0:1)+(o.open?1:0);x=Math.round(x),y=Math.round(y)-u,still(()=>{if(o.jet){let k=clamp2(o.jet),n=Math.round(6*k);for(let j=0;j<
n;j++)raw(d,x+1,y-9-h-j,j%2?"#8fd6ff":WHITE);if(n>2)for(let[i,j]of[[-2,1],[-1,0],[1,0],[2,1],[3,3],[-3,3]])raw(d,x+1+i,y-9-h-n+j,"#8fd6ff")}let p=part(d,l=>{blob(l,[[x-6,y-3],[x-5,
y-7-h],[x,y-8.6-h],[x+4,y-6],[x+6,y-2.6],[x+3,y+.9],[x-3,y+.9]]),rect(l,x+5,y-5-t,3,4+t),rect(l,x+4,y-7-t,2,2),rect(l,x+8,y-8-t,2,3),rect(l,x+6,y-6-t,3,2)},c,{tidy:!1});for(let v=y-
2;v<=y;v++)for(let q=x-6;q<x+2;q++)p[(v+20)*104+q+16]&&raw(d,q,v,belly);o.kind%5===2&&(line(d,x-7,y-4-h,x-12,y-7-h,INK),line(d,x-7,y-5-h,x-12,y-8-h,PAPER)),o.kind%5===1&&rect(d,x-1,
y-6-h,2,1,WHITE),o.open&&rect(d,x-5,y-2,2,2,"#7b2340"),o.shut?rect(d,x-4,y-4-h,2,1,ey):rect(d,x-4,y-5-h,1,2,ey),o.gear&&o.gear(d,x-2,y-8-h)})},A={},add=(id,group,name,def)=>{A[id]=
{group,name,len:48,...def}},EGG="Easter eggs",pose=(a2,k)=>Object.fromEntries(Object.entries(a2).map(([n,v])=>[n,(REST[n]||0)+(v-(REST[n]||0))*k])),breathe=f=>({sq:wave(f,1)>.3?.036:
0,tail:5*wave(f,1,.1)}),onHat=o=>hatOf(o)?{party:9,crown:5,octopus:8,tophat:7}[hatOf(o)]??6:0,NEAR={n1x:2,n1y:-15},WIDEUP={n1x:2,n1y:-15,n2x:-7,n2y:-13},crawl=(f,v,n,lift)=>{let fn=k=>{
k=(k%n+n)%n;let h=n/2;return k<h?[v*(k-h/2),0]:[v*(h/2-(k-h)),-lift*arc((k-h)/h)]},[a2,b]=fn(f),[c,e2]=fn(f+n/2);return{n1x:a2-3,n1y:b,n2x:c-1,n2y:e2}},settle=r2=>{let m=-99;for(let[
x,y]of SHAPE)m=Math.max(m,43+(x-38)*Math.sin(r2)+(y-43)*Math.cos(r2));return LOW-m},jetTop=P=>{let[x,y]=hole(P);return[x,y-22*P.sp-3]},slapping=(f,...at2)=>{let t=0;for(let s of at2)
t+=-26*bump(f,s-7,s-2,s-1,s)+58*bump(f,s-1,s+1,s+4,s+10);return t},slapped=(d,f,...at2)=>{for(let s of at2){dust(d,f-s,72,5);let k=f-s;if(k>=0&&k<5)for(let[i,j]of[[-9,-5],[0,-9],[9,
-6]])raw(d,70+i*(1+k*.15),46+j*(1+k*.15),WHITE)}};add("idle","Waiting","Lies there",{pose:f=>({track:1,...breathe(f)})}),add("sway","Waiting","Wags his tail",{len:96,pose:f=>{let k=bump(
f,10,18,70,82);return{...breathe(f),tail:16*Math.sin(TAU*f/24)*k,face:REST.face-.85*bump(f,24,32,58,66),eye:f>25&&f<29||f>59&&f<63?"shut":"calm"}}}),add("stare","Waiting","Looks at\
 you",{len:96,pose:f=>{let k=bump(f,6,16,80,92);return{...breathe(f),face:REST.face*(1-k),eye:f>28&&f<31||f>60&&f<63?"shut":k>.5?"open":"calm",lean:4*bump(f,40,48,70,78)}}}),add("q\
uiet","Waiting","Holds his breath",{len:96,pose:f=>{let k=bump(f,4,16,74,82),o=bump(f,78,81,86,90);return{fat:.07*k,sq:.05*o,mouth:.22*o,eye:k>.3?"shut":"calm",tail:3*wave(f/2,1)}},
fx:(d,f,P)=>{let[x,y]=tip(P),k=f-80;k>0&&k<15&&airy(d,x-3-k*.3,y-k*1.1,1.2+k*.06)}}),add("spout","Small moments","Blows a fountain",{len:64,once:1,pose:f=>{let a2=bump(f,2,12,14,17),
k=bump(f,15,21,46,56);return{fat:.06*a2,sq:.08*a2-.05*k,sp:k*(1+.06*wave(f,5)),tail:-14*k,mouth:0,smile:k>.5,eye:a2>.4?"shut":k>.3?"happy":"calm"}}}),add("yawn","Small moments","Ya\
wns",{len:56,once:1,pose:f=>{let k=bump(f,4,16,32,44);return{mouth:1.25*k,lean:9*k,sq:-.05*k,tail:-12*k,n1x:2*k,eye:k>.25?"shut":"calm"}}}),add("banana","Small moments","Does the b\
anana",{len:72,once:1,pose:f=>{let k=bump(f,4,14,52,64),s=k>.95?wave(f,3):0;return{...pose(WIDEUP,k),lean:20*k+1.5*s,tail:-34*k-4*s,eye:k>.5?"happy":"calm",smile:k>.5}}}),add("bubb\
les","Small moments","Blows bubbles",{len:80,once:1,pose:f=>{let n=[6,22,38].map(s=>bump(f,s,s+4,s+6,s+10)).reduce((a2,b)=>Math.max(a2,b));return{mouth:.28*n,fat:.05*n,lean:5*bump(
f,4,10,60,70),ly:f>48&&f<70?-1:0,eye:f>46&&f<70?"open":"calm"}},fx:(d,f)=>{[[6,3],[22,4.4],[38,2.6]].forEach(([s,r2],i)=>{let k=f-s-3,e2=28+i*3;if(k<0)return;let x=13-k*.35+2*Math.
sin(k/6+i),y=44-k*1.25;if(k<e2)airy(d,x,y,r2*clamp2(k/7,.2));else if(k<e2+4)for(let j=0;j<6;j++)raw(d,x+Math.cos(j)*(r2+k-e2),y+Math.sin(j)*(r2+k-e2),FOAM)})}}),add("song","Small m\
oments","Sings",{len:96,pose:f=>{let m=bump(f,4,14,30,38)+bump(f,48,56,80,90);return{...breathe(f),lean:7*m,mouth:(.55+.12*wave(f,4))*m,eye:m>.3?"shut":"calm",n1y:-4*m,tail:-10*m}},
fx:(d,f,P)=>{if(P.mouth>.3){let[x,y]=tip(P);for(let i=0;i<3;i++){let r2=(f+i*8)%24*.7;if(r2>3)for(let a2=-5;a2<=5;a2++)raw(d,x+2-r2*Math.cos(a2*.11),y-1+r2*Math.sin(a2*.11),r2>12?"\
#6d8fd0":"#a9e0ff")}}notes(d,f,10,30,2)}}),add("itch","Small moments","Has an itchy back",{len:80,once:1,pose:f=>{let k=go(f,6,18)-go(f,60,74),r2=Math.PI*k,w=k>.98?wave(f,6):0;return{
rot:r2+.16*w,dy:k>0&&k<1?settle(r2)-5*arc(k):k?settle(r2)+0:0,dx:2*w,tail:62*k+10*w,n1y:-5*k+2*w,n2y:-5*k-2*w,eye:k>.7?"happy":k>.02?"wide":"calm"}},fx:(d,f)=>{dust(d,f-18,38,16),dust(
d,f-74,38,16)}});let crab=(d,x,y,f,up)=>{let s=f%6<3?1:0;for(let i of[-4,-2,3,5])line(d,x+i,y-1,x+i+(i<0?-1:1)*(1+s),y,REDS[0]);part(d,l=>{ell(l,x+.5,y-3,4.6,2.6),rect(l,x-7,y-6-(up?
2:0),3,3),rect(l,x+6,y-6-(up?2:0),3,3)},REDS,{tidy:!1}),put(d,x-1,y-6,INK),put(d,x+2,y-6,INK)};add("crab","Small moments","Lets a crab go first",{len:128,once:1,pose:f=>{let n=f>58&&
f<70;return{...breathe(f),face:keys(f,[4,.42],[14,.8],[50,.2],[80,-.5],[104,-.8],[122,.42]),eye:n?"wide":"open",ly:1,tail:8*wave(f,1),lean:10*bump(f,40,50,84,96),n1y:-13*bump(f,44,
52,72,80)}},fx:(d,f)=>{let x=keys(f,[0,-26],[44,14],[58,32],[70,32],[122,92]);crab(d,x,55,f>58&&f<70?0:f,f>60&&f<69)}}),add("sneeze","Small moments","Sneezes out of the top",{len:56,
once:1,pose:f=>{let k=bump(f,4,18,20,22),s=bump(f,20,22,26,34);return{fat:.08*k,lean:8*k-8*s,sp:1.35*bump(f,20,22,24,30),jet:2.6,mouth:.3*k+.5*s,sq:.16*s,tail:30*s-10*k,eye:f>6&&f<
30?"shut":f<44&&f>29?"wide":"calm"}},fx:(d,f)=>{splash(d,f-24,40,20,12,30),splash(d,f-32,38,26,12)}}),add("shower","Small moments","Takes a shower",{len:96,bg:(d,f)=>pool(d,38,27),
pose:f=>{let s=wave(f,4);return{sp:.62+.05*wave(f,6),n1x:-3+4*s,n1y:-9-3*s,n2y:-3+2*s,tail:10*wave(f,2),lean:3,sq:.02*s,eye:"happy",smile:1}},fx:(d,f)=>{for(let i=0;i<9;i++){let k=(f+
i*7)%16;raw(d,22+i*23%38,18+k*2.2,i%2?"#8fd6ff":WHITE)}for(let[x,y,r2,o]of[[30,32,2.4,0],[50,38,2,12],[26,38,1.6,30],[44,31,2.8,20]]){let k=(f+o)%48;airy(d,x+Math.sin(k/6),y-k*.1,r2*
arc(k/48)+.5)}}}),add("load","Loading a model","Builds up pressure",{pose:f=>{let n=f%48,k=ramp(n,0,30),s=bump(n,32,34,40,46),w=n<32?k*Math.sin(n*2.4):0;return{fat:.15*k*(1-ramp(n,
32,36)),sp:1.1*s,jet:2.4,dx:w*.9,sq:.07*s,tail:-10*k+10*s,mouth:0,eye:n<32?k>.4?"mad":"calm":"happy"}},fx:(d,f)=>{let n=f%48;for(let i=0;i<3;i++)n>10+i*6&&n<32&&raw(d,40+(i-1)*2,24-
(n*1.3+i*5)%7,"#dcd8f0");splash(d,n-36,38,24,8),splash(d,n+12,38,24,8)}});let sheetOf=(d,x,y,a2)=>inFrame(x,y,a2,0,0,()=>{part(d,l=>poly(l,[[-3.4,-4],[3.6,-4],[3.6,4],[-3.4,4]]),["\
#d9cfae",PAPER,WHITE],{tidy:!1});for(let j of[-2,0,2])line(d,-1,j,2,j,"#8f8bb8")});add("gulp","Loading a model","Swallows old papers",{len:48,pose:f=>{let g=f%24,k=bump(g,0,5,11,14),
s=bump(g,14,17,19,23);return{mouth:1.15*k,lean:4*k,fat:.05*s+.02,sq:.04*s,tail:-8*k,eye:s>.4?"happy":"calm"}},held:(d,f)=>{let g=f%24;if(g<13){let t=g/12;sheetOf(d,lerp3(-9,26,t*t),
lerp3(37,47,t)-6*arc(t),t*3+(f>24?1:0))}},bg:(d,f)=>{for(let i=0;i<3;i++)rect(d,-14,51-i*3,11,5,INK),rect(d,-13,52-i*3,9,3,PAPER),rect(d,-13,54-i*3,9,1,"#d9cfae"),rect(d,-12,53-i*3,
5,1,"#8f8bb8")}});let dots=(d,f,P,k=1)=>bubble(d,0,6,17,9,(x,y)=>{for(let i=0;i<3;i++)rect(d,x+3+i*4,y+4-((f-i*4+48)%24<6?2:0),2,2,"#5b55a0")},k);add("think","Thinking","Has a deep\
 thought",{pose:f=>({...breathe(f),lean:5,ly:-1,lx:-1,eye:f%48>28&&f%48<31?"shut":"open"}),fx:(d,f,P)=>dots(d,f,P)}),add("ponder","Thinking","Blows a question mark",{len:72,pose:f=>{
let k=bump(f,4,12,56,66);return{sp:.16*k,ly:-1*k,face:REST.face*(1-.5*k),lean:2*k,eye:k>.5?"open":"calm",tail:6*wave(f/1.5,1)}},fx:(d,f)=>{let k=bump(f,8,20,52,64),y=20-14*k-Math.round(
wave(f,2));grow(d,k,41,23,l=>part(l,m=>art(m,37,y-5,[".#####.","##...##",".....##","...###.","...##..",".......","...##..","...##.."],{"#":1}),["#4aa8f0","#8fd6ff",WHITE],{tidy:!1,
ink:"#2a63b8"}))}}),add("pace","Thinking","Crawls up and down",{len:48,speed:.9,pose:f=>({...crawl(f,.9,16,5),lean:1.5*wave(f,3),tail:6*wave(f,3),ly:1,eye:"half"})}),add("sink","Th\
inking","Gets to the bottom of it",{len:96,pose:f=>{let k=bump(f,6,22,70,86);return{sq:.3*k,tail:46*k,eye:k>.6?f>50&&f<58?"open":"shut":"calm",n2x:-3*k}},fx:(d,f,P)=>{for(let i=0;i<
4;i++){let k=f-20-i*11;k>0&&k<26&&airy(d,13-k*.15+1.5*Math.sin(k/4),44-k*1.3,.8+i%2+k*.03)}}});let tap=(f,n)=>{let g=(f%n+n)%n;return g<2?1:g<3?.5:0};add("work","Writing the answer",
"Types with both fins",{bg:(d,f)=>laptop(d,-8,55,1,f,1),pose:f=>{let a2=tap(f,8),b=tap(f+4,8);return{dx:0,lean:2,n2x:-9-Math.floor(f/8)%3,n2y:-4+3*a2,n1x:-12,n1y:-5+3*b,ly:1,lx:-1,
tail:5*wave(f,2),eye:"calm"}}}),add("rush","Writing the answer","Types up a storm",{bg:(d,f)=>laptop(d,-8,55,1,f,1),pose:f=>{let a2=tap(f,4),b=tap(f+2,4);return{lean:2+2*a2,n2x:-9-
Math.floor(f/4)%3,n2y:-5+4*a2,n1x:-12,n1y:-6+4*b,sp:.3+.1*wave(f,6),tail:14*wave(f,4),eye:"mad"}},fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f+i*3)%12;k<8&&raw(d,-4+i*37%11-k*.6,48-k*2,
["#8fd6ff","#ffd166","#b496f5",WHITE][i])}}});let paper=(d,f)=>{part(d,l=>poly(l,[[-10,55.9],[11,55.9],[14,51],[-7,51]]),["#d9cfae",PAPER,WHITE],{tidy:!1});let n=f/48*3;for(let i=0;i<
3;i++){let k=clamp2(n-i);k>0&&line(d,9-i,52+i,9-i-13*k,52+i,"#8f8bb8")}},scribing=f=>{let n=f/16%1,i=Math.floor(f/16);return[8-13*(n<.85?n/.85:1-(n-.85)/.15),51+i+Math.round(Math.sin(
f*1.8)*.6)]};add("scribe","Writing the answer","Writes it down in ink",{bg:paper,pose:f=>{let[x]=scribing(f);return{dx:(x-8)*.22,lean:0,n2x:x-10,n2y:-6,ly:1,lx:-1,eye:"calm",tail:4*
wave(f,1)}},fx:(d,f)=>{let[x,y]=scribing(f);ITEMS.pen(d,x+5,y-1)}}),add("read","Using tools","Looks it up",{bg:(d,f,P)=>book(d,1,56,clamp2(Math.min(P._.age,P._.left)/7),f),pose:f=>({
dx:3,lean:1,lx:wave(f,2)>0?-1:0,ly:1,eye:"open",n2x:-3,n2y:-2-(f%24<5?3:0),tail:4*wave(f,1)})}),add("sonar","Using tools","Listens for an echo",{pose:f=>{let k=bump(f,0,3,7,10);return{
mouth:.3*k,lean:3*k,eye:f<12?"shut":f>32&&f<44?"open":"calm",lx:-1,tail:6*wave(f,1)}},fx:(d,f,P)=>{let[x,y]=tip(P),r2=f*.95;for(let q of[r2,r2-5])if(q>3&&q<25)for(let a2=-6;a2<=6;a2++)
raw(d,x+2-q*Math.cos(a2*.1),y-2+q*Math.sin(a2*.1),q>18?"#6d8fd0":"#a9e0ff");let e2=25-(f-27)*1.5;if(e2>4&&f>27)for(let a2=-3;a2<=3;a2++)raw(d,x+2-e2+Math.abs(a2)*.4,y-2+a2,"#ffd166");
f>25&&f<32&&star(d,-11,43,f>27&&f<30?2:1)}});let EATEN=["sock","key","boat","shoe"];add("dig","Using tools","It must be in here somewhere",{len:96,pose:f=>{let g=f%48,k=bump(g,2,9,
32,38),s=g>8&&g<18?Math.sin(g*1.8):0;return{mouth:1.45*k,lean:-2*k,sq:.03*s,fat:.04*s,tail:14*s,eye:g<20?k>.3?"shut":"calm":g<42?"open":"calm",lx:-1,ly:1}},held:(d,f,P)=>{let g=f%48;
if(g<16)return;let i=ITEMS[EATEN[f<48?0:1]],t=go(g,16,27),k=1-ramp(g,42,47);grow(d,k,lerp3(30,5,t),55,l=>i(l,lerp3(32,5,t),55-3*(1-ramp(g,24,29))))}}),add("wave","Needs you","Waves",
{pose:f=>({face:.1,lean:6,n1x:6+3*Math.sin(TAU*f/12),n1y:-17,n2y:0,tail:6*wave(f,2),smile:1,eye:f%48<30?"happy":"open"})}),add("horn","Needs you","Sounds the foghorn",{len:64,pose:f=>{
let k=bump(f,8,13,30,36),a2=bump(f,0,7,8,11);return{fat:.07*a2,lean:8*k+3*a2,mouth:1.05*k+.06*(k>.9?wave(f,8):0),sq:-.04*k,tail:-20*k,...pose(WIDEUP,k*.5),eye:k>.3||a2>.4?"shut":f>
40?"open":"calm"}},fx:(d,f,P)=>{P.mouth>.7&&lines(d,P,f),shout2(d,-13,14,"TOOT!",Math.min(ramp(f,11,15),1-ramp(f,46,54)))}}),add("slap","Needs you","Slaps his tail",{len:56,pose:f=>({
face:.45,tail:slapping(f,8,19,30),sq:.04*(bump(f,8,9,10,13)+bump(f,19,20,21,24)+bump(f,30,31,32,35)),eye:f>34?"open":"mad"}),fx:(d,f)=>slapped(d,f,8,19,30)}),add("ask","Needs you",
"Has a question",{pose:f=>({...breathe(f),lean:5+3*flip(f,24,8),eye:"open"}),fx:(d,f)=>bubble(d,2,3,11,11,(x,y)=>word(d,x+4,y+3,"?","#5b55a0"),1)}),add("knock","Needs you","Bumps i\
nto the glass",{len:56,pose:f=>{let k=[6,14,22].map(s=>bump(f,s-3,s,s+1,s+4)).reduce((a2,b)=>Math.max(a2,b));return{face:0,fat:.09*k,sq:.05*k,mouth:0,eye:k>.5?"shut":"open",lx:f>30?
flip(f,10):0,n1y:-12*bump(f,28,33,44,50),n2y:-10*bump(f,28,33,44,50),n2x:-4*bump(f,28,33,44,50)}},fx:(d,f)=>{for(let s of[6,14,22]){let k=f-s;if(k>=0&&k<5)for(let[i,j]of[[-22,-14],
[22,-14],[-25,0],[25,0],[0,-20]])for(let q=0;q<2;q++)raw(d,36+i*(1+k*.06)+q*Math.sign(i),42+j*(1+k*.06)+q*Math.sign(j),WHITE)}}}),add("party","Done","Leaps for joy",{len:64,once:1,
pose:f=>{let j=ramp(f,8,30),u=f>8&&f<30,h=u?arc(j):0,c=bump(f,2,6,7,9)+bump(f,30,32,34,42);return{dy:-22*h,rot:u?lerp3(.55,-.5,j)*Math.min(1,h*3):0,sq:.17*c,tail:u?34*Math.cos(j*Math.
PI):22*bump(f,30,32,34,42),...pose(WIDEUP,h),mouth:.5*h,eye:u||f>34&&f<56?"happy":"calm",smile:1}},bg:(d,f)=>pool(d,38,24,bump(f,28,32,44,56)),fx:(d,f)=>{splash(d,f-9,38,14,8),splash(
d,f-30,38,26,16),confetti(d,f,10,10,14),confetti(d,f,64,6,24)}}),add("dance","Done","Wobble dance",{len:48,pose:f=>{let s=wave(f,4),u=wave(f,2);return{lean:5+5*u,sq:.045*s,tail:-10-
16*u,n1x:4*u,n1y:-7-6*s,n2x:-4,n2y:-7+6*s,face:.4+.35*wave(f,1),eye:"happy",smile:1}},fx:(d,f)=>notes(d,f,8,30,3)}),add("proud","Done","A fountain of confetti",{len:64,pose:f=>{let k=bump(
f,6,12,44,54);return{lean:7*k,sp:1.05*k,tail:-18*k,n1x:4*k,n1y:-12*k,eye:k>.3?"happy":"calm",smile:k>.3}},fx:(d,f,P)=>{if(P.sp<.3)return;let[x,y]=jetTop(P);for(let i=0;i<14;i++){let t=(f*
1.4+i*11)%34/34,s=(hash(i)-.5)*2;rect(d,x+s*(6+26*t),y+2-14*arc(Math.min(1,t*1.5))*(t<.67?1:0)+46*Math.max(0,t-.3)**1.5,i%3?1:2,1,["#ff6b7d","#ffd166","#4fd18b","#6cc4ec","#b496f5"][i%
5])}}}),add("tantrum","Something failed","Blows his top",{len:48,pose:f=>{let s=wave(f,6);return{lean:3*s,tail:22*wave(f,3),n1y:-7+7*s,n2y:-7-7*s,n2x:-3,mouth:f%16<10?.8:.2,fat:.04,
eye:"mad"}},fx:(d,f,P)=>{f%16<10&&lines(d,P,f);let[x,y]=hole(P);smoke(d,f,x,y-2,-1e9,1e9,["#c9cbe6","#8a8c9c"]),smoke(d,f+4,x+4,y-1,-1e9,1e9,["#c9cbe6","#8a8c9c"])}}),add("dizzy","\
Something failed","Feels seasick",{pose:f=>({lean:5*wave(f,1),sq:.06+.03*wave(f,2),tail:26+8*wave(f,1,.2),mouth:.15,eye:"x"}),fx:(d,f,P)=>{let[x,y]=crown(P);stars3(d,f,x+3,y-5,11)}}),
add("faint","Something failed","Goes belly up",{len:72,once:1,pose:f=>{let k=go(f,6,18)-go(f,56,70),r2=Math.PI*k;return{rot:r2,dy:k?settle(r2)-(k<1?8*arc(k):0):0,tail:62*k,n1x:6*k,
n1y:-5*k-2*bump(f,26,28,29,32),n2x:-4*k,n2y:-4*k,eye:f<7?"wide":f<58?"x":"calm",mouth:.15*k}},fx:(d,f)=>{dust(d,f-18,38,18);for(let i=0;i<3;i++){let k=f-26-i*9;k>0&&k<20&&airy(d,24+
2*Math.sin(k/4),34-k*1.2,1+i*.4)}}}),add("sulk","Something failed","Makes his own rain",{pose:f=>({sq:.12+(wave(f,1)>.4?.02:0),tail:52,sp:.3+.05*wave(f,4),jet:1,ly:1,eye:f%48>36&&f%
48<40?"shut":"sad"}),bg:(d,f)=>pool(d,36,30),fx:(d,f)=>{for(let i=0;i<8;i++){let k=(f*1+i*6)%16,x=24+i*19%34;raw(d,x,25+k*1.8,"#8fd6ff"),raw(d,x,26+k*1.8,"#5b9bec")}}}),add("sleep",
"Asleep","Sleeps like a log",{len:96,pose:f=>{let b=Math.sin(TAU*f/48);return{sq:.13+.03*b,tail:44-3*b,eye:"shut",n2x:-2}},fx:(d,f,P)=>{zz(d,f%48,14,32)}}),add("snore","Asleep","Sn\
ores up a feather",{len:96,pose:f=>{let g=f%48,k=bump(g,4,10,18,26);return{sq:.1-.05*bump(g,26,40,46,48),tail:40,sp:.28*k,eye:"shut",mouth:.1*k}},fx:(d,f,P)=>{let g=f%48,y=keys(g,[
0,25],[5,26],[14,6],[48,25]),a2=Math.sin(g/5)*.7;inFrame(42+4*Math.sin(g/48*TAU),y,a2,0,0,()=>part(d,l=>blob(l,[[-5,0],[0,-1.8],[5,-.6],[2,1.4],[-3,1.2]]),FUR,{tidy:!1}))}}),add("w\
ake","Waking up","Wakes up all at once",{once:1,pose:f=>{let k=1-go(f,2,7),j=f>3&&f<17?arc((f-3)/14):0;return{sq:.13*k+.1*bump(f,16,18,20,26),tail:44*k-30*j,dy:-9*j,sp:.7*bump(f,4,
7,9,15),...pose(WIDEUP,j),eye:f<3?"shut":f<32?"wide":"calm",lx:f>18?flip(f,5,2):0,mouth:.3*j}},fx:(d,f)=>{splash(d,f-10,40,18,8,34),dust(d,f-17,38,14)}}),add("stretch","Waking up",
"Has a long stretch",{len:72,once:1,pose:f=>{let k=1-go(f,4,18),a2=bump(f,16,28,40,50),b=bump(f,44,52,58,68);return{sq:.13*k+.1*a2,tail:44*k+40*a2-30*b,n1x:6*a2,n2x:-7*a2,lean:16*b,
...b>0?pose(WIDEUP,b):{},mouth:.8*b,eye:f<14||a2>.4||b>.4?"shut":"calm"}}}),add("hearts","You click","Likes you a lot",{len:56,once:1,pose:f=>{let k=bump(f,2,9,40,52);return{face:REST.
face*(1-k),lean:4*k,tail:12*k*Math.sin(f/1.8),n1y:-5*k*(1+Math.sin(f/1.8))*.5,smile:k>.3,eye:k>.5?"happy":"calm"}},fx:(d,f)=>hearts(d,f,36,24)}),add("nuzzle","You click","Leans in",
{len:52,once:1,pose:f=>{let k=bump(f,2,10,36,48);return{dx:(-4+1.5*Math.sin(f/2.5))*k,lean:7*k,sq:.05*k,tail:-10*k,smile:1,eye:k>.4?"happy":"calm"}},fx:(d,f)=>hearts(d,f,14,30,2,14)}),
add("ruffle","You keep clicking","He is ticklish",{len:56,once:1,pose:f=>{let k=bump(f,0,4,42,52),s=Math.sin(f*.95)*k;return{lean:4*k+4*s,sq:.05*s,tail:18*s,n1y:-8*k+5*s,n2y:-8*k-5*
s,n2x:-3*k,mouth:.55*k,eye:k>.3?"happy":"calm",sp:.18*k*(f%10<5?1:0)}},fx:(d,f)=>{for(let i=0;i<3;i++)splash(d,f-8-i*11,40,12,5,28)}}),add("squirt","You keep clicking","Squirts bac\
k",{len:48,once:1,pose:f=>{let a2=bump(f,2,8,10,12),k=bump(f,11,13,26,30);return{fat:.07*a2,mouth:.3*k,lean:6*k+3*a2,dx:2*k,eye:f<32?"mad":f<44?"happy":"calm",smile:f>32}},fx:(d,f,P)=>{
let[x,y]=tip(P);part(d,l=>{for(let i=0;i<26;i++){let t=i/25,on=f-12-i*.35,off=f-27-i*.35;on>0&&off<0&&rect(l,x+1-t*28,y-14*arc(t*.7)+3*t,2,i%5<3?3:2)}},["#4aa8f0","#8fd6ff",WHITE],
{tidy:!1,ink:"#2a63b8"}),f>16&&f<38&&splash(d,(f-16)%11*1.4,-11,4,5,44)}}),add("drag","You pick it up","Swims in your hand",{pose:f=>({dy:-9,rot:5*DEG*wave(f,2),tail:18*wave(f,4)+14,
n1x:2,n1y:-6+6*wave(f,4),n2x:-4,n2y:-6-5*wave(f,4),eye:"wide",lx:flip(f,12),noshadow:1})}),add("fall","You pick it up","Whales do not fly",{pose:f=>({dy:-9,rot:10*DEG+3*DEG*wave(f,
4),tail:20+12*wave(f,6),n1x:3,n1y:-14+3*wave(f,8),n2x:-6,n2y:-12-3*wave(f,8),mouth:.7,eye:"wide",noshadow:1})}),add("land","You pick it up","Lands like a pancake",{len:56,once:1,pose:f=>{
let k=1-go(f,18,30),w=f>=18?.07*Math.sin((f-18)*.9)*(1-ramp(f,18,46)):0;return{dy:0,sq:.34*k*(f<2?.5:1)+w,tail:48*k,n1x:4*k,n2x:-5*k,eye:f<16?"x":f<34?"wide":"calm"}},fx:(d,f)=>dust(
d,f-1,38,22)}),add("walk","Getting around","Crawls on his fins",{len:48,speed:1.2,pose:f=>({...crawl(f,1.2,16,5),lean:2*wave(f,3),sq:f%8<3?.035:0,tail:8*wave(f,3,.1)})});let surf=(d,f,k=1)=>{
let y=x=>56-k*(5.4*Math.exp(-(((x-20)/11)**2))+4*Math.exp(-(((x-38)/22)**2))+.8*Math.sin((x+f*2.4)/4));part(d,l=>{for(let x=1;x<74;x++){let t=Math.round(y(x)*Math.min(1,1)+Math.max(
0,(6-x)*.8)+Math.max(0,(x-66)*.7));t<=56&&rect(l,x,t,1,57-t)}},SEA,{ink:"#2a63b8",tidy:!1});for(let x=5;x<68;x+=1)(x+f*2)%9<4&&raw(d,x,Math.round(y(x))+1,FOAM);for(let i=0;i<6;i++){
let t=(f+i*4)%12;t<9&&drop(d,8-t*1.1+i,50-7*arc(t/9)+i%2,i%2?"#8fd6ff":WHITE)}};add("run","Getting around","Rides his own wave",{len:48,speed:2.8,pose:f=>({dy:-4+Math.round(wave(f,
3)*.8),rot:.1+.05*wave(f,3),tail:-8+10*wave(f,3),n1x:5,n1y:-8,n2x:-6,n2y:-7,eye:"happy",smile:1,noshadow:1}),fx:(d,f)=>surf(d,f)}),add("flee","Getting around","Flees",{len:48,speed:3,
pose:f=>{let g=f%12,j=arc(g/12);return{dy:-7*j,sq:g<2||g>10?.12:-.03,rot:lerp3(.16,-.16,g/12),tail:30*Math.cos(TAU*g/12),n1y:-10*j,n2y:-10*j,n2x:-5*j,mouth:.6,eye:"wide"}},fx:(d,f)=>{
for(let o of[0,5]){let k=(f+o)%12;k<8&&drop(d,58+k*2.4,30-4*arc(k/8)+o,"#8fd6ff"),k<7&&ell(d,60+k*2,54-k*.4,1.8-k*.2,1.8-k*.2,DUSTY)}}}),add("sneak","Getting around","Slides along \
quietly",{len:48,speed:.6,pose:f=>({...crawl(f,.6,24,3),sq:.2+.04*wave(f,2),tail:42+3*wave(f,2),eye:"open",lx:f%48>26?1:-1})}),add("jump","Getting around","Jumps",{len:36,once:1,pose:f=>{
let u=f>7&&f<25,j=ramp(f,7,25),h=u?arc(j):0,c=bump(f,0,5,6,8)+bump(f,24,26,27,34);return{dy:-20*h,sq:.18*c,rot:u?lerp3(.45,-.45,j)*Math.min(1,h*3):0,tail:u?26*Math.cos(j*Math.PI):10*
c,...pose(WIDEUP,h*.8),eye:u?"open":"calm"}},fx:(d,f)=>dust(d,f-25,38,16)});let SWIM=f=>{let s=Math.sin(TAU*f/24);return{dy:-13-Math.round(2*s),rot:.06*Math.cos(TAU*f/24),tail:26+24*
Math.sin(TAU*f/24+1),fluke:16*Math.sin(TAU*f/24-.2),n1x:4*s,n1y:-6-6*Math.cos(TAU*f/24),n2x:-5,n2y:-6-5*Math.cos(TAU*f/24),noshadow:1}};add("fly","Getting around","Swims through th\
e air",{len:48,speed:2.4,pose:f=>({...SWIM(f),eye:"calm"}),fx:(d,f)=>{for(let i=0;i<4;i++){let k=(f+i*6)%24;k<20&&airy(d,74+k*.3-i%2*4,34+i*4-k*.5,.6+i%2*.9)}}}),add("roll","Gettin\
g around","Rolls over and over",{len:48,speed:1.9,pose:f=>{let r2=-TAU*f/48;return{rot:r2,dy:settle(r2),tail:-46,n1x:0,n1y:-4,n2x:2,n2y:-4,eye:f%48>12&&f%48<36?"shut":"happy"}}}),add(
"roof","Getting around","Lies up there",{len:96,pose:f=>({...breathe(f),sq:.06+(wave(f,1)>.3?.03:0),face:keys(f,[0,.7],[18,.7],[28,.1],[56,.1],[66,.7]),ly:1,n2x:-5,n2y:0,tail:10*wave(
f,1),eye:f>40&&f<43?"shut":"open"})}),add("peek","Getting around","Peeks round the corner",{len:96,pose:f=>{let k=bump(f,8,20,70,82);return{dx:lerp3(6,-4,k),lean:6*k,face:REST.face+
.4*k,eye:f>40&&f<43?"shut":k>.5?"open":"calm",lx:k>.8?flip(f,14):0}}});let inMouth=n=>(d,f,P,o)=>{let[x,y]=tip(P);ITEMS[o?.item||n]?.(d,x-1,Math.min(55,y+5))},CARRY={mouth:.62,lean:3};
add("carry","Bringing you things","Brings you something",{speed:1.2,pose:f=>({...A.walk.pose(f),...CARRY,lean:3+2*wave(f,3)}),held:inMouth("gift")}),add("give","Bringing you things",
"Puts it down",{len:56,once:1,keep:1,pose:f=>{let k=1-go(f,22,32),l=bump(f,6,16,22,30);return{mouth:.62*k+.3*bump(f,14,18,20,26),lean:3*k-3*l,dx:-2*l,eye:f>30&&f<48?"happy":"calm",
smile:f>30,ly:l>.5?1:0}},held:(d,f,P,o)=>{if(f<23){let[x,y]=tip(P),t=go(f,8,21);ITEMS[o?.item||"gift"](d,lerp3(x-1,6,t),lerp3(Math.min(55,y+5),55,t))}},fx:(d,f,P,o)=>{f>22&&ITEMS[o?.
item||"gift"](d,6,55)}}),add("take","Bringing you things","Picks it up",{len:32,once:1,keep:1,pose:f=>({mouth:.62*go(f,2,12)+.4*bump(f,3,9,11,17),lean:3*go(f,14,26)-3*bump(f,3,9,13,
19),dx:-2*bump(f,3,9,13,19),eye:"calm"}),fx:(d,f,P,o)=>{f<11&&ITEMS[o?.item||"gift"](d,6,55)},held:(d,f,P,o)=>{if(f>10){let[x,y]=tip(P),t=go(f,11,22);ITEMS[o?.item||"gift"](d,lerp3(
6,x-1,t),lerp3(55,Math.min(55,y+5),t))}}});let meal=(id,name,item,after2)=>add(id,"Eating",name,{len:72,once:1,item,back:"gone",at:[6,55],pose:f=>{let a2=bump(f,4,12,20,24),c=f>24&&
f<46?Math.sin((f-24)*1.15):0,s=after2==="jet"?bump(f,50,54,60,68):0;return{mouth:1.5*a2+(after2==="burp"?.5*bump(f,52,54,58,62):0),dx:-6*bump(f,6,14,22,30),lean:-2*a2+7*bump(f,24,30,
44,50),sq:.035*c,fat:.05*bump(f,24,28,46,54),sp:.7*s,tail:-12*a2,eye:f>25?"happy":f>3?"open":"calm",smile:f>25,ly:f<20?1:0}},held:(d,f)=>{if(f<23){let t=go(f,13,22);ITEMS[item](d,lerp3(
6,32,t),lerp3(55,52,t))}},fx:(d,f,P)=>{if(after2==="burp"&&f>53&&f<70){let[x,y]=tip(P),k=f-53;airy(d,x-2-k*.5,y-k*1.1,1.4+k*.06)}after2==="jet"&&f>54&&inFrame(41+(f-54)*.5,22-26*arc(
clamp2((f-54)/17))+8*ramp(f,62,71),(f-54)*.3,0,0,()=>{line(d,-4,0,3,0,WHITE);for(let i of[-2,0])line(d,i,-2,i,2,WHITE);rect(d,3,-2,2,4,WHITE)}),after2==="love"&&hearts(d,f,30,22,3,
40)}});meal("eat","Eats a shrimp","shrimp","love"),meal("eat-krill","Eats a bowl of krill","krill","burp"),meal("eat-kelp","Eats seaweed","kelp","burp"),meal("eat-fish","Eats a fis\
h, returns the bones","fish","jet"),meal("eat-sushi","Eats sushi, is a little shocked","sushi","love"),meal("eat-cone","Eats an ice cream","cone","burp"),add("drink","Eating","Refi\
lls his tank",{len:88,once:1,keep:1,bg:(d,f)=>pool(d,2,14,ramp(f,0,8)*(1-ramp(f,30,50))),pose:f=>{let a2=bump(f,8,16,48,54),s=bump(f,60,63,74,82);return{mouth:.32*a2,dx:-3*a2,lean:-1*
a2,fat:.11*bump(f,16,48,60,64),sp:.9*s,tail:10*wave(f,2)*a2,eye:a2>.5||s>.3?"happy":"calm",smile:s>.3}},fx:(d,f,P)=>{let[x,y]=tip(P);if(f>16&&f<48)for(let i=0;i<6;i++){let t=(f+i*2)%
12/12;raw(d,lerp3(6-i,x+2,t),lerp3(55,y+2,t),i%2?"#8fd6ff":WHITE)}}}),add("hungry","Hungry","Thinks of shrimp",{len:96,pose:f=>{let k=bump(f,48,56,78,88);return{...breathe(f),face:REST.
face*(1-.9*k),mouth:f>10&&f<42&&f%16<7?.3:0,lean:4,eye:k>.5?"open":f<46?"sad":"calm"}},fx:(d,f)=>{let k=Math.min(ramp(f,2,9),1-ramp(f,86,93));bubble(d,-4,6,18,15,(x,y)=>ITEMS.shrimp(
d,x+8,y+12),k)}}),add("tummy","Hungry","An echo in his stomach",{len:56,pose:f=>{let s=f>8&&f<26?Math.sin(f*2):0;return{fat:.03*s,sq:.03*s,face:REST.face*(1-.6*bump(f,4,10,42,52)),
ly:1,eye:f>10&&f<42?"open":"sad"}},fx:(d,f)=>{for(let s of[8,15,22]){let k=f-s;if(k>=0&&k<7)for(let[x,r2]of[[13-k,[".#","#.",".#"]],[62+k,["#.",".#","#."]]])art(d,x,45,r2,{"#":"#cf\
c8ff"})}}}),add("beg","Hungry","Wears his empty bowl",{len:96,once:1,item:"bowl",at:[4,55],pose:f=>({lean:3*bump(f,24,30,70,78),face:REST.face*(1-.9*bump(f,34,42,70,78)),sp:.001,sq:.06*
bump(f,24,25,26,32),eye:f>24&&f<30?"shut":f>36&&f<74?"sad":"calm"}),fx:(d,f,P,o)=>{let[cx2,c0]=crown(P),cy2=c0-onHat(o),t=ramp(f,8,25),u=ramp(f,76,90),a2=Math.PI*(ease2(t)-ease2(u)),
x=f<76?lerp3(4,cx2+1,t):lerp3(cx2+1,4,u),y=f<76?lerp3(52,cy2-2,t)-16*arc(t):lerp3(cy2-2,52,u)-14*arc(u);inFrame(x,y,a2,0,0,()=>ITEMS.bowl(d,0,3))}}),add("wilt","Hungry","Has gone c\
ompletely flat",{len:112,once:1,pose:f=>{let k=go(f,4,26)*(1-go(f,92,104)),p=bump(f,58,60,74,76);return{sq:.46*k,tail:50*k,n2x:-4*k,n1x:4*k,eye:p>.5?"open":k>.3?"shut":"calm",lx:p>
.5?-1:0,mouth:.12*bump(f,6,10,20,26)}},fx:(d,f,P)=>{if(f>6&&f<26){let[x,y]=tip(P);for(let i=0;i<3;i++){let k=(f+i*4)%12;line(d,x-4-k,y+(i-1)*3,x-2-k,y+(i-1)*3,"#cfc8ff")}}}}),add("\
full","Looking after him","Full to the brim",{len:96,pose:f=>({fat:.1,sq:.04+(wave(f/2,2)>.2?.03:0),tail:8*wave(f/2,2),n1x:-2,n1y:-2-(f>40&&f<64?2+2*Math.sin(f):0),sp:.12*bump(f,76,
78,82,86),smile:1,eye:"happy"}),fx:(d,f)=>splash(d,f-80,40,10,5,26)}),add("grow","Looking after him","Grows a little",{len:56,once:1,pose:f=>{let k=bump(f,4,20,40,52),s=f>6&&f<30?Math.
sin(f*2):0;return{fat:.13*k+.02*s,sq:-.05*k,sp:.8*bump(f,26,30,38,46),...pose(WIDEUP,k*.7),tail:-20*k,eye:k>.4?"happy":"open",smile:1}},fx:(d,f)=>{for(let i=0;i<8;i++){let k=f-6-i*
3;k>0&&k<18&&star(d,38+30*Math.cos(i*2.4),52-k*2.2,k>5&&k<12?1:0)}confetti(d,f,40,2,30)}});let riding=(id,name,item,extra={})=>add(id,"Playing",name,{len:112,once:1,item,at:[5,55],
pose:f=>{let t=go(f,4,18),k=bump(f,22,32,84,94);return{mouth:0,sp:k*(.95+.22*wave(f,3)),lean:3*k,ly:k>.3?-1:f<20?1:0,eye:k>.3?"open":"calm",tail:10*wave(f,3)*k-26*bump(f,4,10,14,20),
...pose({n1y:-8,n2y:-6,n2x:-4},k),smile:k>.3,...extra.pose?.(f)||{}}},fx:(d,f,P)=>{let[tx,ty]=jetTop(P),u=ramp(f,8,22),w=ramp(f,86,102),a2=f<22?u:1,x=f<86?lerp3(5,tx+.5+2*wave(f,2)*
u,a2):lerp3(tx+.5,5,w),y=f<86?lerp3(55,ty+1,a2)-14*arc(a2):lerp3(ty+1,55,w*w)-6*arc(w);ITEMS[item](d,x,y,item==="ball"?Math.min(f,105)/5-21:void 0),extra.fx?.(d,f,P,x,y)}});riding(
"ball","Keeps the ball in the air","ball"),riding("duck","Rubber duck, rough sea","duck"),riding("boat","Is a dangerous sea","boat"),add("listen","Playing","Hears the sea",{len:96,
once:1,item:"shell",at:[5,55],pose:f=>{let k=bump(f,8,18,78,90);return{lean:-2*k,dx:-3*k,tail:8*wave(f,2)*k,eye:k>.5?f>60?"open":"shut":"calm",smile:1}},fx:(d,f)=>{if(ITEMS.shell(d,
5,55),f>18&&f<80)for(let i=0;i<3;i++){let r2=(f+i*8)%24*.5;if(r2>2)for(let a2=-4;a2<=4;a2++)raw(d,8+r2*Math.cos(a2*.16),46+r2*Math.sin(a2*.16)-2,"#ffb9c6")}f>58&&f<84&&notes(d,f,2,
40,2)}}),add("starry","Playing","Has a star on his head",{len:112,once:1,item:"starfish",at:[4,55],pose:f=>{let k=bump(f,28,34,80,92);return{face:REST.face*(1-.9*k),lean:3*k,ly:f>16&&
f<40?-1:f<14?1:0,eye:f>44&&f<84?"happy":"open",smile:k>.5,tail:10*wave(f,2)*k}},fx:(d,f,P,o)=>{let[cx2,c0]=crown(P),cy2=c0-onHat(o),u=f<28?ramp(f,6,26):f>86?1-ramp(f,88,104):1,x=lerp3(
4,cx2+1,u),y=lerp3(55,cy2+2,Math.sqrt(u))-(u>0&&u<1&&f%4<2?1:0);ITEMS.starfish(d,x,y),f>46&&f<82&&twinkle(d,f,[[14,18,0],[46,14,20],[24,8,34]])}}),add("anchored","Playing","Drops a\
nchor",{len:88,once:1,item:"anchor",at:[-2,55],pose:f=>{let k=f>16&&f<60?1:0,e2=bump(f,14,20,56,64),p=Math.sin(f*.6)*e2;return{face:lerp3(REST.face,1,e2),dx:2*bump(f,6,14,60,72)+1.5*
p,lean:3*e2+2*p,n1x:4*p,n2x:-3*p,tail:16*p,eye:k?f>44?"shut":"mad":f>60&&f<80?"sad":"calm"}},fx:(d,f,P)=>{let[x,y]=tip(P);if(f>10&&f<70)for(let i=0;i<7;i++){let t=i/6;i%2?rect(d,lerp3(
0,x,t),lerp3(45,y+1,t)+3*arc(t)*(1-.8*bump(f,13,19,57,63)),2,1,"#c3c6d4"):rect(d,lerp3(0,x,t),lerp3(45,y+1,t)+3*arc(t)*(1-.8*bump(f,13,19,57,63)),2,2,"#5a5b67")}ITEMS.anchor(d,-2,55)}}),
add("rainy","Playing","Sings in his own rain",{len:112,once:1,item:"umbrella",at:[4,55],pose:f=>{let k=bump(f,14,24,86,98),s=wave(f,2);return{sp:.8*k,lean:(5+3*s)*k,n2x:-8*k,n2y:-12*
k,n1y:-5*k*(1+s),tail:14*s*k,mouth:.35*k*(f%16<9?1:.3),eye:k>.4?"happy":"calm"}},bg:(d,f)=>pool(d,38,28,bump(f,24,40,84,100)),fx:(d,f,P)=>{let h=spot(P,()=>{let[x2,y2]=B(P,22.6,48);
return[x2-12,y2-8]}),u=go(f,10,20)*(1-go(f,90,100)),x=lerp3(4,h[0],u),y=lerp3(55,h[1]+4,u);if(ITEMS.umbrella(d,x,y),P.sp>.4)for(let i=0;i<12;i++){let t=(f*2+i*7)%40,x2=2+i*29%68,y0=8+
t;y0<54&&!(x2<18&&y0>18)&&(raw(d,x2,y0,"#8fd6ff"),raw(d,x2,y0+1,"#5b9bec"))}f>26&&f<90&&notes(d,f,14,24,2)}});let mirrored=(d,x,on,fn)=>{if(!on)return fn(d);let t=layer(),c=Math.round(
x)+16;fn(t);for(let y=0;y<80;y++)for(let q=0;q<104;q++){let v=t[y*104+q],m=2*c-q;v&&m>=0&&m<104&&(d[y*104+m]=v)}},POD=[[4,0],[-9,1]];add("call","Using subagents","Calls his pod",{len:72,
once:1,keep:1,pose:f=>{let k=bump(f,2,8,24,30);return{lean:7*k,mouth:.7*k,eye:k>.3?"shut":"happy",tail:-14*k+8*wave(f,2)*(1-k),smile:1}},fx:(d,f,P)=>{if(P.mouth>.4){let[x,y]=tip(P);
for(let i=0;i<2;i++){let r2=(f+i*8)%16*.9;if(r2>3)for(let a2=-5;a2<=5;a2++)raw(d,x+2-r2*Math.cos(a2*.12),y-1+r2*Math.sin(a2*.12),"#a9e0ff")}}POD.forEach(([x,k],i)=>{let t=ramp(f,26+
i*6,52+i*6),u=lerp3(-32-i*6,x,t);t>0&&mirrored(d,u,t<1,l=>baby(l,u,55,f+i*3,{kind:k,walk:t<1,jet:t>=1?bump(f,58+i*4,61+i*4,64+i*3,70):0}))})}}),add("crew","Using subagents","Swims \
with his pod",{len:48,speed:1.2,keep:1,pose:f=>({...crawl(f,1.2,16,5),dx:-19,sq:f%8<3?.035:0,tail:8*wave(f,3),eye:"happy",smile:1}),fx:(d,f)=>[[68,0],[81,2]].forEach(([x,k],i)=>baby(
d,x-4,55,f+i*3,{kind:k,walk:1}))}),add("teach","Using subagents","Teaches them to spout",{len:72,keep:1,pose:f=>{let k=bump(f,4,8,14,20);return{sp:.7*k,tail:-8*k,eye:f>26&&f<62?"ha\
ppy":"calm",ly:f>26?1:0,smile:1}},fx:(d,f)=>POD.forEach(([x,k],i)=>{let t=28+i*13;baby(d,x,55,f,{kind:k,jet:bump(f,t,t+3,t+8,t+12),up:f>t&&f<t+10?1:0,shut:f>t&&f<t+11})})}),add("th\
anks","Using subagents","Gives them a shower",{len:72,once:1,keep:1,pose:f=>{let k=bump(f,4,12,54,66);return{lean:-2*k,n2x:-7*k,n2y:-8*k,mouth:.15*k,sp:.5*k,eye:"happy",smile:1}},fx:(d,f)=>{
POD.forEach(([x,k],i)=>{let t=ramp(f,50+i*3,71);baby(d,lerp3(x,-34,t),55,f,{kind:k,walk:t>0,up:f<48&&(f+i*6)%12<6?2:0,open:f<48})}),f>10&&f<56&&hearts(d,f,-2,40,3,12,12)}});let ship=(d,x,y,f=0)=>{
let b=Math.sin(f/5);part(d,l=>poly(l,[[x-12,y-6-b],[x-8,y-5],[x+7,y-5],[x+12,y-8+b],[x+8,y+.9],[x-8,y+.9]]),WOOD,{tidy:!1});for(let[i,h]of[[-5,13],[3,17]])line(d,x+i,y-5,x+i,y-5-h,
WOOD[0]),part(d,l=>blob(l,[[x+i-4,y-3-h],[x+i+4,y-3-h],[x+i+5,y-9],[x+i,y-8],[x+i-5,y-9]]),FUR,{tidy:!1});rect(d,x+3,y-24,3,2,REDS[1]);for(let i of[-5,-1,3])put(d,x+i,y-2,GOLD[1])};
add("dick",EGG,"Call him Ishmael",{len:144,once:1,keep:1,pose:f=>{let k=bump(f,4,12,120,134);return{track:0,face:keys(f,[2,.42],[14,1],[30,1],[70,.2],[100,-.6],[132,.42]),dy:0,lean:3*
wave(f,1)*k,sp:.4*bump(f,60,64,72,80),eye:f>40&&f<56?"half":f>60&&f<80?"happy":"open",ly:f>30&&f<110?-1:0,tail:10*wave(f,1),noshadow:k>.3}},post:(d,f)=>{let k=ramp(f,2,12)*(1-ramp(
f,132,143));if(k<=0)return d;for(let x=1;x<103;x++){let e2=Math.min(1,x/10,(104-x)/10),y=Math.round(56-7*k*e2+Math.sin((x+f*1.2)/5)*1.2*k)+20;for(let q=y;q<=76;q++)d[q*104+x]=q===y?
FOAM:q-y>3?SEA[0]:SEA[1]}let sx=keys(f,[12,-26],[58,0],[80,8],[128,98]),t=layer(),lift=26*bump(f,58,76,88,108);f>10&&f<132&&ship(t,sx,49-lift,f);let s=layer();if(f>40&&f<60){let a2=Math.
sin(f)>0?1:0;rect(s,sx+9,38-lift,2,3,INK),rect(s,sx+9-a2*2,37-lift-a2,3,1,INK)}for(let i=0;i<d.length;i++)t[i]&&(d[i]===void 0||!0)&&!(d[i]===FOAM||d[i]===SEA[1]||d[i]===SEA[0])&&(d[i]=
t[i]),s[i]&&(d[i]=s[i]);return d}}),add("ship",EGG,"So that is where it went",{len:128,once:1,keep:1,pose:f=>{let a2=bump(f,6,26,30,33),s=bump(f,32,35,48,56);return{fat:.1*a2+.03*(a2>
.5?Math.sin(f*2):0),lean:6*a2,mouth:1.6*s,sq:.06*s,dx:5*bump(f,32,36,60,80),tail:24*s-14*a2,eye:f>10&&f<46?"shut":f>46&&f<100?"wide":"calm"}},held:(d,f)=>{if(f>32&&f<48){let t=go(f,
32,47);ship(d,lerp3(44,-2,t),lerp3(56,52,arc(t)),f)}},fx:(d,f)=>{if(f>=48&&f<118){let x=keys(f,[48,-2],[60,-4],[100,-4],[118,-34]);ship(d,x,55,f)}f>34&&f<50&&splash(d,f-34,6,16,10)}}),
add("jonah",EGG,"Somebody lives in there",{len:128,once:1,keep:1,pose:f=>{let k=bump(f,6,18,100,114);return{mouth:1.6*k,lean:3*k,face:1,eye:f>30&&f<90?"half":k>.3?"shut":"calm",tail:5*
wave(f,1)}},held:(d,f)=>{if(bump(f,14,24,92,102)<.2)return;let g=f%8<4?1:0;ell(d,26,48,7+g,5,"#a8562e"),ell(d,26,48.5,5,3.6,"#e09a4a"),rect(d,22,52,9,1,WOOD[0]),rect(d,23,47,2,5,INK),
rect(d,23,45,2,2,"#ffd9b0"),f>50&&f<78&&f%8<4?rect(d,21,45,2,1,INK):rect(d,21,48,2,1,INK),rect(d,28,49,1,3,PAPER),rect(d,28,47-g*0,1,2,f%6<3?"#ffe08a":"#ffb545")},fx:(d,f)=>{f>48&&
f<82&&shout2(d,0,28,"SHUT!",Math.min(ramp(f,48,52),1-ramp(f,76,82)),"#ffd166")}});let pot=(d,x,y,a2=0)=>inFrame(x,y,a2,0,0,()=>{for(let[i,c]of[[-3,"#ff9db0"],[0,"#b496f5"],[3,"#ff6\
b8a"]])line(d,i,-2,i,-6,"#46b06a"),rect(d,i-1,-8-(i?0:1),3,3,c),put(d,i,-7-(i?0:1),GOLD[1]);part(d,l=>poly(l,[[-5,-2],[6,-2],[4,5.9],[-3,5.9]]),["#a8562e","#d97b45","#f2a878"],{tidy:!1})});
add("petunia",EGG,"Oh no, not again",{len:128,once:1,keep:1,pose:f=>{let u=go(f,2,16),k=u*(1-ramp(f,88,94));if(f<94)return{dy:-12*k,rot:.22*k+.05*wave(f,2)*k,tail:-30*k+8*wave(f,4)*
k,...pose(WIDEUP,k*(.8+.2*wave(f,6))),eye:f<14||f<60?"open":"wide",lx:f>30&&f<60?flip(f,12):0,ly:f>60?1:0,mouth:f>74?.5:0,noshadow:k>.2};let q=go(f,93,97)*(1-go(f,104,120));return{
sq:.36*q,tail:48*q,eye:f<110?"x":"calm"}},bg:(d,f)=>{if(!(f<10||f>92))for(let i=0;i<9;i++){let y=58-(f*4+i*23)%82,x=-13+i*37%96;y>-19&&line(d,x,y,x,Math.min(58,y+6),"#cfc8ff88")}},
fx:(d,f)=>{f>14&&f<92&&pot(d,-4,keys(f,[14,-30],[32,26],[80,28],[92,50])+2*wave(f,1),.15*wave(f,2)),f>=92&&f<118&&grow(d,1-ramp(f,110,118),-4,55,l=>{pot(l,-4,50)}),dust(d,f-93,38,22)}});
let cliff=(d,k)=>grow(d,k,38,56,l=>part(l,m=>blob(m,[[8,57],[14,50],[22,48],[30,45],[38,46],[46,44],[54,49],[62,50],[68,57]]),["#4a4d5e","#6b6f84","#979cb3"],{n:2}));add("leap",EGG,
"Free at last",{len:112,once:1,keep:1,pose:f=>{let j=ramp(f,24,74),u=f>24&&f<74,a2=u?arc(j):0;return{dx:f<24?11*go(f,4,20):f<74?lerp3(11,-24,j):-24*(1-go(f,82,104)),dy:-30*a2,rot:u?
lerp3(.8,-.8,j)*Math.min(1,a2*3):0,tail:u?30*Math.cos(j*Math.PI):6*wave(f,3),sq:.15*(bump(f,18,22,23,25)+bump(f,74,76,78,84)),...pose(WIDEUP,a2),eye:u?"happy":"calm",smile:1}},bg:(d,f)=>{
let k=bump(f,0,12,90,108);if(k>.05){for(let i=0;i<9;i++)raw(d,-8+i*11,6+i*7%15,"#ffe08a");cliff(d,k)}},fx:(d,f)=>{let k=bump(f,6,14,88,102),up=bump(f,26,34,66,76);k>.1&&grow(d,k,21,
46,l=>{baby(l,21,45,f,{kind:4,shut:up>.5}),up>.3&&part(l,m=>rect(m,15,41-7*up,2,6*up+2),BABIES[4][0],{tidy:!1})}),splash(d,f-24,50,12,9),splash(d,f-74,12,16,12)}});let bird=(d,x,y,f,c)=>{
let u=f%6<3;part(d,l=>{ell(l,x,y,2.6,2),rect(l,x+2,y-1,3,2),u?poly(l,[[x,y],[x+3,y-5],[x+3,y]]):poly(l,[[x,y],[x+3,y+5],[x+3,y]])},c,{tidy:!1}),rect(d,x-5,y,2,1,GOLD[1]),put(d,x-2,
y-1,INK)};add("birds",EGG,"Over capacity",{len:144,once:1,keep:1,pose:f=>{let k=go(f,34,56)*(1-go(f,104,122));return{dy:-14*k+(k>.9?Math.round(wave(f,2)):0),sq:.1*k+.08*bump(f,122,
124,126,134),tail:26*k,n1y:-2*k,eye:k>.3?"happy":f>16&&f<36?"open":"calm",smile:1,ly:f>16&&f<34?-1:0,noshadow:k>.1}},fx:(d,f,P)=>{let C=[["#d9702b","#ff9d4d","#ffd09a"],["#b8344a",
"#f0616a","#ffb0ac"],["#d9702b","#ff9d4d","#ffd09a"],["#2c7a4b","#46b06a","#8fdc95"]],up=-30*(1-go(f,4,26))-34*go(f,122,142),dy=P.dy;[[12,2],[28,-6],[46,-5],[62,3]].forEach(([x,y],i)=>{
let by=y+12+dy+up+Math.round(Math.sin(f/4+i)*.8);if(f>26&&f<122){let[bx,b2]=[[20,40],[29,28],[45,28],[57,42]][i];line(d,x+1,by+3,bx,b2+dy,"#e8d9b0")}bird(d,x,by,f+i*2,C[i])})}}),add(
"balloon",EGG,"Too much air",{len:144,once:1,keep:1,pose:f=>{let k=go(f,6,40)*(1-go(f,84,92)),up=go(f,34,66);if(f<84)return{fat:.3*k,dy:-16*up,rot:.1*wave(f,1)*up,tail:-14*k,n1y:-8*
k,n1x:4*k,n2x:-6*k,n2y:-8*k,eye:f>34?"wide":"shut",mouth:0,noshadow:up>.1,lx:flip(f,12),ly:up>.4?1:0};let j=ramp(f,84,116),a2=TAU*2*ease2(j);if(f<116)return{fat:.3*(1-go(f,84,104)),
dx:18*Math.sin(j*TAU*1.5)*(1-j*.2)*Math.min(1,j*5),dy:lerp3(-16,0,j*j)-6*Math.abs(Math.sin(j*9))*(1-j),rot:-a2,mouth:.5*(1-j),tail:20,n1y:-8*(1-j),n2y:-8*(1-j),eye:"x",noshadow:1};
let q=go(f,115,119)*(1-go(f,122,138));return{sq:.3*q,tail:40*q,eye:f<128?"x":"calm"}},fx:(d,f,P)=>{if(f>84&&f<112)for(let i=0;i<5;i++){let t=f-i*1.5;ell(d,38+P.dx+14*Math.cos(f*.5+
i),42+P.dy+8*Math.sin(f*.5+i),1.6-i*.2,1.6-i*.2,"#cfc8ff")}dust(d,f-116,38,20)}});let BOW=["#ff6b7d","#ff9d4d","#ffd166","#4fd18b","#6cc4ec","#b496f5"];add("rainbow",EGG,"An old fa\
vourite",{len:128,once:1,keep:1,pose:f=>{let k=bump(f,4,16,104,122),s=Math.floor(f/4)%2;return{dy:-12*k+(k>.9?-s*2:0),tail:26*k+12*(s?1:-1)*k,n1y:-6*k*s,n2y:-6*k*(1-s),n2x:-4*k,rot:0,
eye:k>.4?"happy":"calm",smile:1,noshadow:k>.1}},bg:(d,f,P)=>{let n=Math.round(46*bump(f,14,34,90,112));for(let x=0;x<n;x++)for(let i=0;i<6;i++){let w=Math.floor((x+f)/6)%2;rect(d,88-
x,28+P.dy+6+i*2+w,1,2,BOW[i])}if(f>14&&f<110)for(let i=0;i<6;i++){let x=(f*3+i*27)%108-20,y=[-12,2,50,14,-4,40][i];star(d,x,y,(f+i*3)%12<6?2:1,WHITE)}},fx:(d,f)=>{f>20&&f<104&&notes(
d,f,6,20,2)}}),add("caught",EGG,"It was this big",{len:128,once:1,keep:1,pose:f=>{let p=f>28&&f<62,s=p?Math.sin(f*.7)*bump(f,28,32,57,61):0,l=bump(f,72,78,108,118);return{n2x:-8*bump(
f,6,14,64,72)-6*l,n2y:-10*bump(f,6,14,64,72)-11*l,n1x:4*l,n1y:-14*l,dx:(1+2*s)*bump(f,26,30,58,62),lean:6*bump(f,26,30,58,62)+3*s+5*l,tail:16*s,face:REST.face*(1-.9*l),eye:p?"mad":
l>.4?"happy":f>20&&f<28?"wide":"calm",mouth:.5*(bump(f,2,5,9,14)+bump(f,60,64,67,72)),smile:1}},bg:(d,f)=>pool(d,-4,11,bump(f,0,10,112,124)),fx:(d,f,P)=>{let k=bump(f,4,12,62,70);if(k>
.1){let[x,y]=spot(P,()=>{let[a2,b2]=B(P,22.6,48);return[a2-11,b2-6]}),b=f>28&&f<62?3:0;line(d,x+3,y+3,x-3*k,y-12*k+b,WOOD[1],2),f<62&&line(d,x-3*k,y-12*k+b,-4+(b?2*Math.sin(f):0),54,
"#dcd8f0"),b&&splash(d,f%10*1.6,-4,7,5)}let t=ramp(f,62,76);if(f>61&&f<116){let x=lerp3(-4,4,t),y=lerp3(54,55,t)-22*arc(t);inFrame(x,y,t<1?t*TAU:0,0,0,()=>{part(d,l=>{ell(l,0,-1,2.4,
1.6),rect(l,2,-2,2,3)},GOLD,{tidy:!1}),put(d,-1,-1,INK)})}splash(d,f-62,-4,10,8)}}),add("orchestra",EGG,"The deepest voice",{len:128,once:1,keep:1,pose:f=>{let b=bump(f,0,10,116,127),
g=bump(f,40,48,98,108);return{...breathe(f),lean:9*g+2*b,mouth:(.6+.25*wave(f,5))*g,n2x:-7*g,n2y:(-10-3*wave(f,3))*g,n1x:4*g,n1y:-12*g,tail:-10*g,eye:f>20&&f<106?"shut":"calm"}},bg:(d,f)=>{
let k=bump(f,4,16,108,122);if(k>.05)for(let y=-19;y<55;y++){let w=6+(y+19)*.34;for(let x=Math.round(38-w*k);x<=38+w*k;x++)(x+y)%2&&raw(d,x,y,"#ffe9a088")}},fx:(d,f,P)=>{let k=bump(
f,8,16,112,122);if(k>.2){let[x,y]=spot(P,()=>{let p=turned(P,42*clamp2((P.face-.5)*2),51+2*clamp2((P.face-.5)*2),19);return[p[0]+5,p[1]]});grow(d,k,x,y,l=>{part(l,m=>{poly(m,[[x,y],
[x-5,y-3],[x-5,y+3]]),poly(m,[[x,y],[x+5,y-3],[x+5,y+3]])},REDS,{tidy:!1})})}if(f>44&&f<104&&(lines(d,P,f),notes(d,f,4,26,3)),f>104)for(let i=0;i<5;i++){let t=f-104-i*2;if(t>0&&t<20){
let x=-8+i*8,y=Math.min(55,-10+t*5);rect(d,x,y-2,2,2,"#ff4d6d"),put(d,x,y,"#46b06a")}}}});let cape=(P,f,c=REDS)=>d=>{let a2=spot(P,()=>B(P,31,31)),b=spot(P,()=>B(P,47,33)),s=Math.sin(
TAU*f/12)*1.6;part(d,l=>blob(l,[a2,[a2[0]+6,a2[1]-3],b,[b[0]+12,b[1]-3+s],[b[0]+25,b[1]+1-s],[b[0]+23,b[1]+9+s],[b[0]+8,b[1]+8]]),c,{n:2})};add("hero","Playing","Captain Tide",{len:48,
speed:3,pose:f=>({...SWIM(f),dy:-13+Math.round(wave(f,1)),rot:.04*wave(f,1),n2x:-12,n2y:-8,n1x:4,n1y:-4,tail:40+6*wave(f,2),nohat:1,tide:1,eye:"mad",noshadow:1}),mid:(d,f,P)=>cape(
P,f)(d),fx:(d,f,P)=>{for(let i=0;i<3;i++){let x=(f*5+i*40)%120-30,y=[-12,8,50][i];x>-14&&x<76&&line(d,x,y,x+8,y,"#dcd8f088")}}});let flake=(d,x,y,n)=>art(d,x-2,y-2,n?["#.#.#",".###\
.","#####",".###.","#.#.#"]:["..#..",".#.#.","#.#.#",".#.#.","..#.."],{"#":"#dff5ff"}),ICE=["#7fb9e6","#c3e8ff","#ffffff"];add("frozen","In winter","His fountain freezes",{len:136,
once:1,keep:1,pose:f=>{let k=bump(f,6,14,26,28),l=bump(f,40,48,88,96),t=bump(f,72,73,75,78)+bump(f,82,83,85,88);return{sp:k,ly:l>.3?-1:0,lx:l>.3?1:0,sq:.05*t+.06*bump(f,102,104,106,
114),lean:-2*t,tail:-30*bump(f,66,71,72,74)-30*bump(f,76,81,82,84)+0,eye:f<28?"happy":f<40?"shut":f<100?"open":f<116?"shut":"calm",smile:f<26}},fx:(d,f)=>{if(f<26||f>118)return;let g=f>
86?ramp(f,88,100):0;for(let i=0;i<1;i++)if(f<88)part(d,l=>{rect(l,38,5,4,23),blob(l,[[31,10],[34,3],[40,1],[46,3],[49,10],[45,7],[40,8],[35,7]]);for(let[u,n]of[[-8,6],[-5,4],[5,5],
[8,7]])rect(l,40+u,8,1,n)},ICE,{tidy:!1,ink:"#4a86b8"}),f%24<8&&star(d,35,6,f%24>2&&f%24<6?2:1,WHITE),f>73&&line(d,39,15,41,18,"#4a86b8"),f>83&&line(d,41,18,38,22,"#4a86b8");else for(let j=0;j<
12;j++){let t=f-88,px=40+(hash(j)-.5)*(8+t*2.6),py=Math.min(54,23-j*1.7+t*t*.22-t*.8*hash(j+4));1-ramp(f,110,118)>.3&&part(d,l=>rect(l,px,py-1,j%3?2:3,2),ICE,{tidy:!1,ink:"#4a86b8"})}}});
let SNOW=["#a9bfe0","#f7fbff","#ffffff"];add("snowwhale","In winter","Builds a snow whale",{len:120,once:1,keep:1,pose:f=>{let n=[10,28,46].map(s=>bump(f,s,s+5,s+7,s+12)).reduce((a2,b)=>Math.
max(a2,b)),l=bump(f,72,80,98,108);return{lean:2*n+4*l,dx:-2*n,n2x:-8*n,n2y:-6*n,n1y:-10*l,eye:l>.4?"happy":"calm",smile:l>.4,tail:10*wave(f,3)*l}},bg:(d,f)=>{let g=1-ramp(f,108,119),
a2=go(f,12,20),b=go(f,30,38),c=go(f,48,54);grow(d,g,-3,55,l=>{if(grow(l,a2,-3,55,m=>part(m,q=>blob(q,[[-13,50],[-12,45],[-6,41],[0,42],[5,47],[6,53],[3,55.9],[-10,55.9]]),SNOW)),grow(
l,b,6,50,m=>part(m,q=>{curve(q,[[3,52],[8,53],[10,49],[9,44]],4,2.4),poly(q,[[9,45],[4,40],[7,39],[10,42],[13,38],[15,40]])},SNOW)),c>.1&&(grow(l,c,-8,47,m=>{rect(m,-10,46,2,2,INK),
line(m,-12,50,-6,50,"#7d9cc8")}),f>82&&f<104))for(let j=0;j<5;j++)raw(l,-4+j%2,39-j,j%2?"#8fd6ff":WHITE)})}}),add("skate","In winter","Slides on his belly",{len:48,speed:2.6,bg:(d,f)=>{
for(let i=0;i<4;i++){let x=(f*2.6+i*31.2)%124.8-20,n=Math.min(6,(x+14)/2,(84-x)/2);n>1&&rect(d,x,57,n,1,"#bfe6ff")}},pose:f=>({lean:5+3*wave(f,1),sq:.03,...pose(WIDEUP,.7+.2*wave(f,
2)),tail:10*wave(f,1,.25),dx:2*wave(f,1),mouth:.4,eye:f%48<24?"wide":"happy"})}),add("off","Switched off","Goes to bed",{len:64,once:1,hold:1,pose:f=>{let a2=bump(f,2,10,16,24),k=go(
f,26,42);return{mouth:1.1*a2,lean:8*a2,sq:.13*k,tail:44*k,eye:a2>.3||k>.4?"shut":"calm"}}}),add("scared","Together","Sees it coming",{len:48,pose:f=>({face:.6,dx:2+.8*Math.sin(f*2.1),
lean:-2,sq:.05,tail:-26+3*Math.sin(f*2.1),n1y:-5,n2x:-4,n2y:-9,mouth:.2,eye:"wide",lx:-1}),fx:(d,f)=>{for(let o of[0,24]){let k=(f+o)%48;k<20&&drop(d,46+(o?4:0),28+k*.8)}}}),add("d\
own","Together","Is hit and goes over",{len:40,once:1,hold:1,pose:f=>{let k=go(f,3,16),r2=Math.PI*k;return{rot:r2,dy:k?settle(r2)-(k<1?10*arc(k):0):0,dx:4*k,tail:62*k,n1x:6*k,n1y:-5*
k,n2x:-4*k,n2y:-4*k,sq:.1*bump(f,0,2,3,6),eye:f<5?"shut":"x",mouth:.15*k}},fx:(d,f)=>dust(d,f-16,40,18)}),add("getup","Together","Turns the right way up",{len:44,once:1,pose:f=>{let k=1-
go(f,8,22),r2=Math.PI*k,w=f<9?wave(f,6)*ramp(f,0,4):0;return{rot:r2+.12*w,dy:k?settle(r2)-(k<1?8*arc(k):0):0,dx:4*k,tail:62*k+14*w,n1x:6*k,n1y:-5*k,n2x:-4*k,n2y:-4*k,sq:.12*bump(f,
21,23,25,32),eye:f<8?"x":f<34?"wide":"calm",lx:f>24?flip(f,6,2):0}},fx:(d,f)=>{dust(d,f-22,38,16),splash(d,f-26,40,10,6,28)}}),add("slip","Together","Loses his footing",{len:64,once:1,
pose:f=>{let u=bump(f,3,9,11,16),l=bump(f,14,17,34,46),w=f>1&&f<16?Math.sin(f*1.9):0,s=f>46&&f<58?Math.sin(f*1.8)*(1-ramp(f,46,58)):0,r2=.5*u;return{rot:r2,dy:r2>.02?settle(r2)-3*u:
0,sq:.36*l+.08*bump(f,0,2,3,5),tail:34*u+46*l+14*s,n1x:5*w*u+5*l,n1y:-13*u+4*w*u,n2x:-6*u-6*l,n2y:-12*u-4*w*u,lean:3*s,face:REST.face,mouth:0,eye:f>1&&f<16?"wide":f<30&&f>15?"x":f<
46&&f>29?"half":"calm",lx:f<16?flip(f,4):0}},fx:(d,f)=>{dust(d,f-15,14,5),dust(d,f-15,60,5);let k=f-16;k>0&&k<26&&stars3(d,k,32,26,9)}}),add("diving","Together","Dives off",{len:24,
once:1,hold:1,pose:f=>{let k=go(f,6,16);return{sq:.16*bump(f,0,4,5,8),dy:-12*k,rot:-.3*k+.2*bump(f,6,9,10,15),tail:-24*k,...pose(WIDEUP,k),mouth:.4*k,eye:k>.3?"happy":"open",noshadow:k>
.3}}}),add("takeoff","Together","Swims up into the air",{len:28,once:1,pose:f=>{let k=go(f,7,27),c=bump(f,0,5,7,11),q=SWIM(f+20);return{...pose(q,k),noshadow:k>.4,rot:.25*bump(f,7,
13,17,25)+q.rot*k,sq:.18*c,tail:30*bump(f,4,8,9,13)+q.tail*k,eye:"calm"}},fx:(d,f)=>splash(d,f-8,38,18,10)}),add("touchdown","Together","Flops down again",{len:32,once:1,pose:f=>{let k=1-
go(f,0,11),q=SWIM(f);return{...pose(q,k),noshadow:k>.4,sq:.22*bump(f,9,12,14,26)-.04*bump(f,20,24,25,30),tail:q.tail*k+26*bump(f,9,12,14,26),eye:f>9&&f<18?"shut":"calm"}},fx:(d,f)=>dust(
d,f-11,38,20)}),add("heropose","Together","Captain Tide is here",{len:48,pose:f=>({lean:16+(wave(f,1)>.3?1:0),tail:22,dx:-3,n1x:-3,n1y:-9,n2x:-8,n2y:-12,nohat:1,eye:"mad",smile:1,tide:1}),
mid:(d,f,P)=>cape(P,f)(d)});for(let k of["itch","faint","roll","party","jump","leap","balloon","flee","land","down","getup"]){let was=A[k].post;A[k].post=(d,f,P,o)=>{for(let i=7904;i<
d.length;i++)d[i]?.length===7&&d[i]!==DUSTY&&(d[i]=i<8008?INK:null);return was?was(d,f,P,o):d}}for(let a2 of Object.values(A)){let own2=a2.pose,L=a2.len,open=(f,o)=>(own2(a2.once?clamp2(
f,0,L-1):(f%L+L)%L,o).mouth||0)>.2;a2.pose=(f,o)=>{let p=own2(f,o),face2=p.face??REST.face,k=0;for(let j=-14;j<=14&&k<1;j++)open(f+j,o)&&(k=Math.max(k,1-ramp(Math.abs(j),5,14)));return a2.
once&&!open(0,o)&&(k=Math.min(k,ramp(f,0,6))),a2.once&&!open(L-1,o)&&(k=Math.min(k,1-ramp(f,L-7,L-1))),{...p,face:lerp3(face2,Math.max(face2,1),ease2(k))}}}let EXTRA={baby,water,airy,
ship,tip,hole},seal=d=>{let gap=i=>!d[i],shut=(i,but)=>[1,-1,104,-104].every(k=>i+k===but||!gap(i+k));for(let y=1;y<79;y++)for(let x=1;x<103;x++){let i=y*104+x;if(gap(i)){if(shut(i))
d[i]=INK;else for(let k of[1,104])if(gap(i+k)&&i+k+104<d.length&&shut(i,i+k)&&shut(i+k,i)){d[i]=d[i+k]=INK;break}}}return d},fpsOf=id=>A[id].fps||16,ANIMS=Object.keys(A),total=(id,cycles=1,inHand)=>(A[id].
item?PULL*(A[id].back==="gone"?1:2)-(inHand?PULL:0):0)+A[id].len*cycles;function poseAt(id,f,o={}){let a2=A[id],L=a2.len,n=o.cycles||1,P={...REST},phase="loop",g=f,it=null,k=1;if(P.
o=o,a2.item&&o.inHand&&(f+=PULL),a2.item&&(f<PULL?(phase="in",k=f/PULL):f>=PULL+L*n?(phase="out",k=Math.max(0,1-(f-PULL-L*n+1)/PULL)):g=f-PULL),phase==="loop")g=a2.once?Math.min(g,
L-1):(g%L+L)%L,Object.assign(P,a2.pose(g,o));else{let q={...REST,...a2.pose(phase==="in"?0:L-1,o)},m=go(k,.55,1);for(let key in REST)P[key]=lerp3(REST[key],q[key],m);P.sit=q.sit,it=
pull(a2,k,P,m)}P.eye||(P.eye=phase==="loop"&&!a2.once&&(g%48===30||g%48===31)?"shut":"calm"),P.track&&o.lx!==void 0&&(P.lx=o.lx,P.ly=o.ly);let before=phase==="loop"?{...REST,...a2.
pose(a2.once?Math.max(0,g-2):(g-2+L)%L,o)}:P;return P.vx=clamp2((P.dx+(P.hx-before.hx)-before.dx)*.8,-4,4),P.vy=clamp2((P.dy+P.hy-(before.dy+before.hy))*.6,-4,4),P._={id,g,f,phase,
it,k,age:f-(a2.item?PULL:0),left:total(id,n)-1-f},P}let HANDED=["call","teach","crew","thanks","carry","give","take"],sizeOf=(a2,P,o)=>o.coming!==void 0&&!a2.item&&!o.item?o.coming:
a2.item||o.steady||a2.keep?1:Math.min(1,(P._.left+1)/6,(P._.age+1)/6);function render(P,o={}){let d=layer(),{g,phase,it,f}=P._,a2=A[P._.id],now2=phase==="loop",size=sizeOf(a2,P,o),
props=fn=>{if(size>=1)return fn(d);let t=layer();fn(t),pieces2(d,t,size)};M=[1,0,0,1,0,0],now2&&a2.bg&&props(l=>a2.bg(l,g,P,o));let thing=l=>still(()=>{it&&it.size!==0&&ITEMS[phase===
"out"&&a2.back||a2.item](l,it.x,it.y)}),him=(l,w)=>figure(l,P,{...o,f,held:now2&&a2.held?l2=>still(()=>a2.held(l2,g,P,o)):it?.beak?thing:null,onHead:now2&&a2.onHead?(l2,X)=>a2.onHead(
l2,X,g,P,o):null,behind:it?.under?thing:now2&&a2.mid?l2=>a2.mid(l2,g,P,o):null}),own2=layer();return P.zoom<1?grow(own2,P.zoom,SHADE+P.dx,43+P.dy,him):him(own2),seal(own2).forEach(
(c,i)=>{c&&(d[i]=c)}),it&&!it.under&&!it.beak&&it.size!==0&&grow(d,it.size??1,it.x,it.y,thing),now2&&a2.fx&&props(l=>a2.fx(l,g,P,o)),o.shadow!==!1&&!P.noshadow&&shadow(d,SHADE+P.dx+
(P.sx||0),Math.max(5,WIDE+Math.min(0,P.dy)*.3),1+P.dy/40),now2&&a2.post&&!o.nopost?a2.post(d,g,P,o):d}let around=(P,o)=>{let{id,g,phase,it}=P._,a2=A[id],under=layer(),over=layer();
if(phase==="loop"?(a2.bg?.(under,g,P,o),a2.fx?.(over,g,P,o)):it&&it.size!==0&&ITEMS[phase==="out"&&a2.back||a2.item](over,it.x,it.y),phase==="loop"&&a2.post){let p={...P},was=render(
p,{...o,nopost:1});a2.post(was.slice(),g,p,o).forEach((c,i)=>{c&&c!==was[i]&&(over[i]=c)})}return[under,over]},draw=(id,f,o)=>render(poseAt(id,f,o),o),paint2=(canvas,d)=>{let x=canvas.
getContext("2d"),img=x.createImageData(104,80);for(let i=0;i<d.length;i++)if(d[i]){let c=d[i],j=i*4;img.data[j]=parseInt(c.slice(1,3),16),img.data[j+1]=parseInt(c.slice(3,5),16),img.
data[j+2]=parseInt(c.slice(5,7),16),img.data[j+3]=c.length>7?parseInt(c.slice(7,9),16):255}x.putImageData(img,0,0)};class Mascot{constructor(canvas,opts={}){this.canvas=canvas,canvas.
width=104,canvas.height=80,this.opts=opts,this.still=opts.still??matchMedia("(prefers-reduced-motion: reduce)").matches,this.onframe=null,this.id="idle",this.t0=performance.now(),this.
last=-1,this.o={},this.end=null,this.blend=0;let tick=now2=>{this.raf=requestAnimationFrame(tick),this.step(now2)};this.raf=requestAnimationFrame(tick)}play(id,o={}){if(!A[id])throw new Error(
"No animation called "+id);this.end?.(!1),this.from=this.pose;let p=this.pose?._;return p&&p.left>5&&id!==this.id&&(this.rest={l:around(this.pose,{...this.opts,...this.o}),n:5}),this.
blend=this.pose?6:0,this.id=id,this.o={cycles:1,...o},this.forever=o.cycles===0,this.forever&&(this.o.cycles=1e6),this.t0=performance.now(),this.last=-1,new Promise(r2=>{this.end=ok=>{
this.end=null,r2(ok)}})}look(x,y){this.lx=x,this.ly=y}step(now2){let f=Math.floor((now2-this.t0)/1e3*fpsOf(this.id)*(this.opts.speed||1));if(f===this.last||f<0)return;let n=f-this.
last;this.last=f;let a2=A[this.id],len=total(this.id,this.o.cycles,this.o.inHand);if(!this.forever&&f>=len){if(a2.hold)f=len-1;else{let end=this.end;if(end&&(end(!0),this.end||this.
last===-1))return;f=a2.once?len-1:f%len}a2.hold&&this.end?.(!0)}let o={...this.opts,...this.o};this.lx!==void 0&&(o.lx=this.lx,o.ly=this.ly);let P=poseAt(this.id,this.still?a2.item?
PULL+20:a2.once?Math.min(20,a2.len-1):20:f,o);if(this.blend>0&&this.from&&!this.still){let t=ease2(1-this.blend/7);for(let k in REST){let v=this.from[k];k==="rot"&&(v-=Math.round((v-
P[k])/TAU)*TAU),P[k]=lerp3(v,P[k],t)}this.blend-=1}this.pose=P;let d=render(P,o);if(this.rest&&!this.still){let{l,n:n2}=this.rest;pieces2(d,l[0],n2/6,!0),pieces2(d,l[1],n2/6),--this.
rest.n<1&&(this.rest=null)}paint2(this.canvas,d),this.onframe?.(n,f)}destroy(){cancelAnimationFrame(this.raf)}}let kit2={REST,INK,WHITE,PAPER,layer,part,inked,ell,rect,line,blob,poly,
still,lerp:lerp3,ease:ease2,clamp:clamp2,wave,ITEMS,frame:(id,f,o={})=>{let was=o.from,k=was?.P?o.mix:1;MIRROR=o.flip??o.dir>0;try{let P=poseAt(id,f,o);if(k<1){let e2=ease2(k);for(let key in REST){
let v=was.P[key];key==="rot"&&(v-=Math.round((v-P[key])/TAU)*TAU),P[key]=lerp3(v,P[key],e2)}}if(k<1){was.P.shades&&!P.shades&&(P.shades=was.P.shades*(1-k)),was.P.birdshades&&k<.6&&
(P.birdshades=1);let w=was.P.wig;w&&!P.wig&&(P.wig=(d2,X,front)=>{let[u,v]=at(X(26),20);grow(d2,1-k,u,v,l=>w(l,X,front))})}let last=was?.P?._.id,d=render(P,k<1&&last!==id&&!(HANDED.
includes(last)&&HANDED.includes(id))?{...o,coming:k}:o);return k<1&&was.P._.left>5&&was.P._.id!==id&&(was.rest??=around(was.P,was.o),pieces2(d,was.rest[0],1-k,!0),pieces2(d,was.rest[1],
1-k)),d.P=P,d.o=o,d}finally{MIRROR=!1}},crop:fn=>{let l=layer();fn(l);let x0=104,y0=80,x1=0,y1=0;l.forEach((c,i)=>{if(!c)return;let x=i%104,y=i/104|0;x0=Math.min(x0,x),x1=Math.max(
x1,x),y0=Math.min(y0,y),y1=Math.max(y1,y)});let px=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)px.push(l[y*104+x]);return{w:x1-x0+1,h:y1-y0+1,px}},picture:(w,h,fn)=>{let l=layer();
fn(l);let px=[],a2=16-(w>>1),b=20-h+2;for(let y=0;y<h;y++)for(let x=0;x<w;x++)px.push(x+a2>=0?l[(y+b)*104+x+a2]:null);return{w,h,px}},task:(d,i,x,y,f)=>{let n=i%3;if(n===0)part(d,l=>rect(
l,x-4,y,7,1),GREY,{tidy:!1}),part(d,l=>line(l,x-4,y-1,x-6,y-6,1,2),GREY,{tidy:!1}),f%12<7&&put(d,x-4,y-4,"#8fd6ff");else if(n===1)part(d,l=>{rect(l,x-5,y-1,9,2)},["#8b62e0"],{tidy:!1}),
rect(d,x-4,y-2,3,1,PAPER),rect(d,x,y-2,3,1,PAPER),f%24<5&&line(d,x-1,y-2,x-1+f%24-2,y-5,WHITE);else{let u=x-2+Math.round(2*Math.sin(f/6));part(d,l=>{rect(l,u-2,y-4,4,4),line(l,u+2,
y,u+4,y+1)},["#a9e0ff"],{tidy:!1})}},infoOf:()=>Object.fromEntries(ANIMS.map(k=>[k,{name:A[k].name,group:A[k].group,once:!!A[k].once}])),introOf:id=>A[id]?.item?PULL:0,outroOf:id=>A[id]?.
item&&A[id].back!=="gone"?PULL:0,...EXTRA},api={id:ID,name:NAME,OUTFITS,SLOTS:SLOTS2,COLOURS:COLOURS2,CREW:[],fpsOf,A,ANIMS,ITEMS,W:104,H:80,OX:16,OY:20,FPS:16,FLOOR:55,PULL,total,
draw,layer,paint:paint2,Mascot,kit:kit2};typeof module<"u"?module.exports=api:(root.PIXEL_MASCOTS??={})[ID]=api})(typeof globalThis<"u"?globalThis:this);let rnd3=n=>Math.random()*n,
smooth=t=>t*t*(3-2*t),HIGH=36,DROPS=["#8fd6ff","#5b9bec","#fff"],SCENES={lonely:async s=>{let p=s.pet,u=s.u,on=s.ground,note=(x,y2,big2)=>s.bit(x,y2,{text:"♪",color:big2?"#b9c6ff":
"#8fd6ff",size:big2?30:15,to:[[-10,-26,1],[6,-60,0]],ms:1500});await s.walk(s.inside(p.x,60)),s.shade(.35),await s.play("song"),s.set("stare"),await s.wait(1300),await s.play("song"),
s.set("sink"),await s.wait(2400);let T=9500,y=Math.max(30*u,on.y-158*u),big=s.actor("song",T,t=>({x:lerp2(s.w+210*u,-210*u,t),y:y+8*Math.sin(t*9),fade:.5*Math.min(1,t*6,(1-t)*6)}),
{colour:"abyss",outfit:"plain"},3.4);await s.wait(T*.34),s.shake(4);for(let i=0;i<4;i++)note(s.w*(.62-i*.1),y+20*u,!0),await s.wait(260);s.set("knock"),await s.wait(900);let mine=s.
play("song");for(let i=0;i<3;i++)note(p.x+p.dir*24*u,on.y-26*u),await s.wait(420);await mine,await big,s.shade(0),await s.play("hearts")},tide:async s=>{let p=s.pet,u=s.u,on=s.ground,
back=p.x,y=Math.max(70,on.y*.45);s.set("stare"),await s.wait(700),s.say("Excuse me. I have to do something.",2500),await s.wait(1600),await s.duck(),await s.wait(900);let T=2600,at=null;
s.every(70,()=>{at&&s.bit(at.x+30*u,at.y+rnd3(16*u),{color:DROPS[rnd3(3)|0],size:5,to:[[40,70,0]],ms:700})}),await s.actor("hero",T,t=>at={x:lerp2(s.w+80,-120,t),y:y-60*Math.sin(t*
Math.PI),turn:.12*Math.cos(t*Math.PI)},{colour:p.colour,outfit:"plain"}),at=null,await s.wait(1e3),await s.rise(),await s.walk(back),s.set("peek"),s.say("Did I miss anything?",4e3),
await s.wait(2600)},pop:async s=>{let p=s.pet,u=s.u,on=s.ground,n=6,hits=0;await s.walk(s.inside(p.x,110));let x0=p.x+p.dir*24*u,all=[],air=s.play("bubbles");for(let i=0;i<n;i++){await s.
wait(420);let dx=(rnd3(2)-1)*130,r2=i%3;all.push(s.actor("bubble"+r2,7500,t=>({x:s.inside(x0+dx*smooth(t)+12*Math.sin(t*14+i),24),y:on.y-14*u-(on.y+20)*t*.96,fade:Math.min(1,t*14,(1-
t)*10)}),{onclick:at=>(hits++,s.burst(at.x,at.y,DROPS,9,34,4),!0)}))}if(await air,s.set("stare"),await s.all(all),hits<n){s.say(hits?`${hits} of ${n}. The rest got away.`:"Those we\
re my best bubbles.",3500),await s.play("sink");return}s.found(),s.say("All of them. I am a little bit proud.",4e3),await s.play("proud")},wall:async s=>{s.pet.dir=s.pet.x<s.w/2?-1:
1,await s.play("dizzy"),s.say("There is glass here. There is always glass.",3500),await s.play("knock")},space:async s=>{s.say("It is just like the sea. But nobody has shrimp.",4e3),
await s.play("starry"),await s.play("balloon")}},{kit,COLOURS:SKINS,W:PIC_W,H:PIC_H,OX:LEFT,OY:TOP,FLOOR:GROUND,FPS:RATE,A:ANIM}=PIXEL_MASCOTS.moby,own=PIXEL_MASCOTS.moby,{lerp:lerp2}=kit,
SNOWY=["winter","santa","scarf"],LOOKS=own.SLOTS,SOLO=Object.fromEntries([4,5.4,7].map((r2,i)=>["bubble"+i,()=>{let l=kit.layer();return kit.ell(l,36.5,20.5,r2+.5,r2+.5,"#3f7fe0"),
kit.ell(l,36.5,20.5,r2-.5,r2-.5,"#c9ecffb0"),kit.rect(l,36-r2*.55,20-r2*.5,2,1,kit.WHITE),kit.rect(l,36-r2*.6,20-r2*.5,1,2,kit.WHITE),l}])),KIDS=["blue","orca","narwhal","beluga","\
pink"];Object.assign(own,{about:"A small whale. Everything you lose is probably in him",feet:{x:38+LEFT,y:GROUND+1+TOP},body:{w:42,h:30,over:8,reach:33},turn:"flip",faces:-1,anims:kit.
infoOf(),draw:(id,f,o)=>SOLO[id]?SOLO[id](f):kit.frame(id,f,o),intro:kit.introOf,outro:kit.outroOf,fps:id=>ANIM[id]?.fps||RATE,states:{idle:["idle","idle","sway","roof","stare"],quiet:[
"quiet","roof"],moment:["spout","yawn","banana","bubbles","song","itch","crab","sneeze","shower","ball","duck"],thinking:["think","ponder","sink","pace"],writing:["work","rush","sc\
ribe"],tool:["read","sonar","dig"],subagents:["teach"],calling:["call"],thanks:["thanks"],compacting:["gulp","load"],waiting:["wave","horn","slap","ask","knock"],done:["party","dan\
ce","proud"],failed:["tantrum","dizzy","faint","sulk"],asleep:["sleep","snore"],waking:["wake","stretch"],tap:["hearts","nuzzle","ruffle"],tickle:["ruffle","squirt"],hungry:["hungr\
y","tummy","beg","wilt"],full:["full"],kick:["slap"],growing:["grow"],hello:["wave"],meet:["wave","song","nuzzle","dance"],give:["give"],take:["take"],drag:["drag"],air:["fall"],land:[
"land"],scared:["scared"],slip:["slip"],faint:["down"],revive:["getup"],shout:["horn"],stomp:["slap"],party:["dance"],leap:["diving"],hero:["heropose"],takeoff:["takeoff"],touchdown:[
"touchdown"]},moves:Object.fromEntries([["walk"],["run"],["carry"],["sneak"],["roll",{level:2}],["fly",{level:3}],["flee",{hidden:!0}],["hero",{hidden:!0}],["skate",{wear:SNOWY,ice:!0}]].
map(([k,more])=>[k,{id:k,speed:ANIM[k].speed,...more}])),heavy:.5,pranks:{lullaby:4},foods:[{id:"shrimp",name:"Shrimp",eat:"eat"},{id:"krill",name:"Bowl of krill",eat:"eat-krill"},
{id:"kelp",name:"Kelp",eat:"eat-kelp"},{id:"fish",name:"Fish",eat:"eat-fish"},{id:"sushi",name:"Sushi",eat:"eat-sushi",level:3},{id:"cone",name:"Ice cream",eat:"eat-cone",level:4}].
map(f=>({...f,skip:!0})),things:[{id:"shell",name:"Seashell",use:"listen",quick:!0},{id:"bottle",name:"Message in a bottle",use:"stare",says:!0},{id:"boat",name:"Toy boat",use:"boa\
t",quick:!0},{id:"duck",name:"Rubber duck",use:"duck",quick:!0},{id:"ball",name:"Beach ball",use:"ball",quick:!0},{id:"starfish",name:"Starfish",use:"starry",quick:!0},{id:"anchor",
name:"Anchor",use:"anchored",quick:!0},{id:"umbrella",name:"Umbrella",use:"rainy",quick:!0},{id:"clam",name:"A clam",gives:"friend"},{id:"gift",name:"Present",use:"party",gives:"sn\
ack"},{id:"book",name:"Book",use:"read"}],thing:id=>kit.crop(l=>kit.ITEMS[id](l,30,50)),wear:[{id:"plain",name:"Just whale"},{id:"sailor",name:"Sailor hat",level:2},{id:"bow",name:"\
Bow on his tail",level:2},{id:"snorkel",name:"Snorkel",level:3},{id:"scarf",name:"Tail scarf",level:3},{id:"winter",name:"Bobble hat",level:3,season:"winter"},{id:"tophat",name:"To\
p hat",level:4},{id:"monocle",name:"Monocle",level:4},{id:"santa",name:"Santa hat",level:4},{id:"ring",name:"Life ring",level:5},{id:"party",name:"Party hat",level:5},{id:"flowers",
name:"Flowers on his tail",level:6},{id:"pirate",name:"Pirate hat",level:6},{id:"octopus",name:"Octopus",level:7},{id:"viking",name:"Viking helmet",level:7},{id:"crown",name:"King \
of whales",level:8},{id:"tide",name:"Captain Tide",level:9},{id:"sub",name:"Yellow submarine",level:10}],colours:[{id:"blue",name:"Blue"},{id:"orca",name:"Orca",level:2},{id:"belug\
a",name:"Beluga",level:3},{id:"coral",name:"Coral",level:4},{id:"narwhal",name:"Narwhal",level:5},{id:"mint",name:"Lagoon",level:6},{id:"abyss",name:"Deep sea",level:7}].map(c=>({swatch:SKINS[c.
id][0][1],...c})),slots:LOOKS,slotNames:{neck:"Face and tail"},dress:(outfit,colour)=>({outfit,colour}),secrets:[{id:"dick",name:"Call him Ishmael",hint:"Somebody has been looking \
for him for years"},{id:"ship",name:"So that is where it went",hint:"He has eaten something large"},{id:"jonah",name:"Somebody lives in there",hint:"There is a light on"},{id:"petu\
nia",name:"Oh no, not again",hint:"He gets to think about life, briefly"},{id:"leap",name:"Free at last",hint:"One big jump, one small friend"},{id:"birds",name:"Over capacity",hint:"\
Too many people came at once"},{id:"balloon",name:"Too much air",hint:"He holds his breath for too long"},{id:"rainbow",name:"A song you cannot get rid of",hint:"It was everywhere \
in 2011"},{id:"caught",name:"It was this big",hint:"He went fishing"},{id:"orchestra",name:"The deepest voice",hint:"A great evening at the opera"},{id:"lonely",name:"Somebody answ\
ers",hint:"He sings every night, to nobody",play:SCENES.lonely},{id:"tide",name:"Who was that whale?",hint:"He is never there when it happens",play:SCENES.tide},{id:"pop",name:"Eve\
ry last bubble",hint:"Do not let one of them get away",play:SCENES.pop,byHand:!0},{id:"wall",name:"Whale meets glass",hint:"Throw him at the side of the window, hard",on:"wall",play:SCENES.
wall},{id:"space",name:"The sea above the sea",hint:"Throw him straight up, out of sight",on:"space",play:SCENES.space},{id:"frozen",name:"It was colder than he thought",hint:"He n\
eeds something warm to wear",wear:SNOWY},{id:"snowwhale",name:"A whale made of snow",hint:"He needs something warm to wear",wear:SNOWY}],achievements:[{id:"spout-25",name:"Thar he \
blows",how:"See his fountain 25 times",when:{count:"anim:spout",of:25}},{id:"krill-10",name:"Only 40 million to go",how:"Give him 10 bowls of krill",when:{count:"feed:krill",of:10}},
{id:"bottles-5",name:"Pen pals",how:"Give him 5 bottles",when:{count:"item:bottle",of:5}},{id:"clams-5",name:"A whole pod",how:"Open 5 clams",when:{count:"item:clam",of:5}},{id:"ha\
ts",name:"A hat for every wave",how:"Try on every hat",when:{each:LOOKS.head.map(c=>"wear:"+c)}},{id:"bath",name:"Bath time",how:"Give him the duck, the boat and the ball",when:{each:[
"item:duck","item:boat","item:ball"]}},{id:"thrown",name:"Not a flying fish",how:"Throw him into the glass and into space",when:{secretsOf:["wall","space"]}},{id:"inside",name:"Wha\
t is in there?",how:"Find out what he has swallowed",when:{secretsOf:["ship","jonah"]}},{id:"kinds",name:"Seven seas",how:"Try on all of his colours",when:{each:["blue","orca","bel\
uga","coral","narwhal","mint","abyss"].map(c=>"colour:"+c)}}],sayings:["It says: send shrimp.","I ate it. By accident.","It is your own message. You wrote it on Tuesday.","Dear wha\
le, please give the boat back.","It is empty. That is also an answer.","I looked into it, deeply. It is deep."],little:{names:KIDS,w:32,h:22,feet:{x:16,y:21},gap:22,scale:1,speed:20,
fps:RATE,total:(i,state)=>state==="happy"?24:48,draw:(i,state,f,{dir}={})=>({...kit.picture(32,22,l=>{let air=state==="jumping",glad=state==="happy"||state==="done";kit.baby(l,1,0,
f,{kind:i%5,walk:state==="walking"||air,open:glad&&f%12<7,up:state==="happy"?Math.round(2*Math.abs(Math.sin(f/3))):0,jet:glad?kit.clamp(Math.sin(f/24*Math.PI)*1.6):0}),state==="wor\
king"&&kit.task(l,i,-9,0,f)}),flip:dir>0})}}),PIXEL_MASCOTS.moby.acts=[{id:"spout",name:"There he blows",play:"spout"},{id:"dive",name:"Belly flop",play:async s=>{let p=s.pet,on=s.
ground,y=p.y,x=p.x,high=Math.min(80*s.u,y-p.high-8);s.show(x,y),s.set("fall"),await s.carry(480,t=>{p.y=y-high*(1-(1-t)**2)}),await s.carry(280,t=>{p.y=y-high*(1-t*t)}),s.land(on,x),
s.quake(.8),s.burst(x,y-3*s.u,["#c9ecff","#8fd0f5","#ffffff"],26,90,s.u*2),await s.play("land")}},{id:"dance",name:"Dance",play:"dance"},{id:"song",name:"Sing something",play:async s=>{
await s.prank("lullaby")||await s.play("song")}}]})(HOME);var packs=["cobble","rollo","bruno","gus","moby"].map(id=>{let p=PIXEL_MASCOTS[id];return p.achievements=[...common(p),...p.
achievements||[]],p.colours||=[],p});export{CHOICES,DEFAULTS,MAX_HELPERS,MAX_LEVEL,MAX_THINGS,World,achievementsOf,allowed,cleanSave,cleanSettings,common,createMascots,style_default as css,inSeason,isOn,levelOf,mergeSaves,
packs,paint,progress,putOn,reached,secretsOf};
