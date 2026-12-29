/* The suit builder of the site. Pieces and rules: data.json, pictures: art.json, drop chances: odds.js. */
{
const HERE='suits/',HOST=document.getElementById('suit-host'),ROOT=HOST.attachShadow({mode:'open'});
ROOT.append(document.getElementById('suit-page').content.cloneNode(true));
const $=i=>ROOT.getElementById(i), clone=o=>JSON.parse(JSON.stringify(o)), hex=n=>'0x'+n.toString(16);
function el(t,a,...k){const e=document.createElement(t);for(const n in a||{}){if(n.startsWith('on'))e.addEventListener(n.slice(2),a[n]);else if(n==='class')e.className=a[n];else if(n in e&&n!=='for'&&n!=='list')e[n]=a[n];else e.setAttribute(n,a[n])}e.append(...k.flat().filter(x=>x!=null&&x!==false));return e}

/* The classes, with what each shard forbids them. A value with live and beta in it differs between the shards.
   free: a skill he may have that is not one of the eight that make the class. also: a skill that is not his own, but whose gear he may wear.
   kind: what his best suit is measured by (see worth). metal: leather is forbidden to him, so his mixes use metal. */
const same=a=>({live:a,beta:a}),HANDS=['shield','buckler'],one8=o=>({base:{str:150,int:150,dex:150},gun:'Weapon',guns:'weapons',back:'Back to the first suit',noType:[],noStat:same([]),noAr:[],...o});
const CLASSES={
 Bard:one8({main:'dex',kind:'bard',skills:[6,9,12,15,20,22,29,36],noType:['plate',...HANDS]}),
 Bladesinger:one8({main:'str',kind:'fight',metal:1,skills:[1,9,15,22,27,29,40,42],noType:['leather','studded',...HANDS],noStat:same(['int']),noItem:[0x1f02,0x9b10]}),
 Crafter:one8({main:'str',kind:'craft',skills:[4,7,8,11,34,37,44,45],free:{live:[],beta:[25,29]},also:{live:[25],beta:[]}}),
 Mage:one8({main:'int',kind:'mage',gun:'Staff',guns:'staves',skills:[0,3,16,23,25,26,32,46],noType:['plate',...HANDS,'bone','ringmail','chainmail'],noStat:same(['str','dex']),noAr:['beta']}),
 'Mystic Archer':one8({main:'dex',kind:'bow',gun:'Bow',guns:'bows',skills:[13,16,18,25,26,31,38,46],noType:['plate',...HANDS],noStat:same(['str']),noAr:['beta']}),
 Paladin:one8({main:'str',kind:'fight',metal:1,skills:[5,16,25,26,27,40,41,46],noType:['leather','studded','bone','ringmail'],noStat:same(['dex']),noItem:{live:[0x75b2],beta:[]}}),
 Powerplayer:one8({main:'str',kind:'fight',skills:'all'}),
 Ranger:one8({main:'dex',kind:'bow',free:[19],gun:'Bow',guns:'bows',skills:[2,10,13,18,19,31,35,38,39],noType:['plate',...HANDS],noStat:{live:[],beta:['str']}}),
 Thief:one8({main:'dex',kind:'bow',skills:{live:[14,21,24,28,30,33,47,48],beta:[21,24,27,30,33,47,48,57]},free:{live:[],beta:[14,28]},noType:{live:['chainmail','plate','shield'],beta:['bone','ringmail','chainmail','plate','shield']},noStat:same(['int'])}),
 Warrior:one8({main:'str',kind:'fight',skills:[1,5,17,27,40,41,42,43],noStat:same(['int'])})};
const GENERAL=[4,6,21,26,27,31];          // live lets every class wear gear for these skills
const onShard=(v,sh=shard)=>Array.isArray(v)?v:v&&v[sh]||[];
const skillsOf=(c,sh=shard)=>CLASSES[c].skills==='all'?skillIds(sh):onShard(CLASSES[c].skills,sh);
const noType=()=>onShard(C().noType),canShield=()=>!HANDS.every(x=>noType().includes(x)),mine=b=>!b.w||b.w.includes(S.cls),twoHands=p=>!!p&&B[p.o].s==='weapon'&&!B[p.o].l1;
const skillOk=i=>skillsOf(S.cls).includes(i)||onShard(C().free).includes(i)||onShard(C().also).includes(i)||shard==='live'&&GENERAL.includes(i);
const SLOTS=[['weapon','2','Bow'],['shield','2','Shield'],['feet','3','Feet'],['legs','4','Legs'],['shirt','5','Shirt'],['head','6','Head'],['hands','7','Gloves'],['ring','8','Ring'],['neck','10','Neck'],['waist','12','Belt'],['chest','13','Chest'],['wrist','14','Bracelet'],['over','17','Surcoat'],['ears','18','Earrings'],['arms','19','Sleeves'],['cloak','20','Cloak'],['robe','22','Robe'],['kilt','23','Kilt'],['plegs','24','Plate legs']];
const ZONES={'body':44,'arms':14,'head':14,'legs/feet':14,'neck':7,'hands':7};
const ELEM=['FireProtection','WaterProtection','AirProtection','EarthProtection','NecroProtection','HolyProtection'],CHARGE=['PoisonImmunity','MagicImmunity','SpellReflect'],PERM=['PermPoisonImmunity','PermMagicImmunity','Permmr','PhysicalProtection','HealingIncrease'];
const PLABEL={FireProtection:'Fire',WaterProtection:'Water',AirProtection:'Air',EarthProtection:'Earth',NecroProtection:'Necro',HolyProtection:'Holy',FreeAction:'Free Action',PermPoisonImmunity:'Poison protection',PermMagicImmunity:'Blackrock (magic immunity)',Permmr:'Moonstone (magic reflection)',PhysicalProtection:'Physical',HealingIncrease:'Healing bonus',PoisonImmunity:'Poison immunity charges',MagicImmunity:'Magic immunity charges',SpellReflect:'Reflection charges'};
const NAMEORDER=['AirProtection','EarthProtection','FreeAction','FireProtection','HealingIncrease','HolyProtection','NecroProtection','PermMagicImmunity','Permmr','PermPoisonImmunity','PhysicalProtection','WaterProtection',...CHARGE];
const levels=p=>ELEM.includes(p)?[25,50,65,75,85,95]:CHARGE.includes(p)?[15,20,25,30,35,40]:p==='FreeAction'?[1]:[1,2,3,4,5,6];
const STAT={dex:'DEX',int:'INT',str:'STR'};
const E=(o,x)=>({o,m:6,st:['dex',12],...x});
const coreOf=(c,sh=shard)=>skillsOf(c,sh).filter(i=>!onShard(CLASSES[c].free,sh).includes(i)),best=(c,sh=shard)=>Object.fromEntries(coreOf(c,sh).map(i=>[i,150]));
/* The first suit of the other classes: the best one the page finds for each on the beta, as made with the Best suit button. */
const SUITS=/*SUITS*/{
 "Bard":{weapon:{o:39696},feet:{o:5899,m:6,st:["dex",12]},legs:{o:5422,m:6,st:["dex",12]},shirt:{o:5399,m:6,st:["dex",12]},head:{o:5439,m:6,st:["dex",12],under:{o:5051,mat:50473}},hands:{o:5062,ar:30,st:["dex",12]},ring:{o:4234,m:6,st:["dex",12],pr:["FreeAction",1]},neck:{o:4229,m:6,st:["dex",12],pr:["PermPoisonImmunity",6]},waist:{o:5435,m:6,st:["dex",12]},chest:{o:10132,m:6,st:["dex",12]},wrist:{o:4230,m:6,st:["dex",12],pr:["FireProtection",95]},over:{o:5437,m:6,st:["dex",12]},ears:{o:4231,m:6,st:["dex",12],pr:["WaterProtection",95]},arms:{o:5076,ar:30,st:["dex",12]},cloak:{o:7938},robe:{o:30056,m:6,st:["dex",12]},kilt:{o:5398,m:6,st:["dex",12]}},
 "Bladesinger":{weapon:{o:30336,dm:30,st:["str",12]},feet:{o:5899,m:6,st:["str",12]},legs:{o:5422,m:6,st:["str",12]},shirt:{o:5399,m:6,st:["str",12]},head:{o:5439,m:6,st:["str",12],under:{o:5051,mat:50473}},hands:{o:9795,ar:30,st:["str",12]},ring:{o:4234,m:6,st:["str",12],pr:["PhysicalProtection",6]},neck:{o:4229,m:6,st:["str",12],pr:["FreeAction",1]},waist:{o:5435,m:6,st:["str",12]},chest:{o:10132,m:6,st:["str",12]},wrist:{o:4230,m:6,st:["str",12],pr:["PermPoisonImmunity",6]},over:{o:5437,m:6,st:["str",12]},ears:{o:4231,m:6,st:["str",12],pr:["FireProtection",95]},arms:{o:9815,ar:30,st:["str",12]},cloak:{o:5397,m:6,st:["str",12]},robe:{o:30056,m:6,st:["str",12]},kilt:{o:5398,m:6,st:["str",12]},plegs:{o:9799,ar:30,st:["str",12]}},
 "Crafter":{weapon:{o:30084},shield:{o:7032,ar:30,st:["str",12]},feet:{o:5899,m:6,st:["str",12]},legs:{o:5422,m:6,st:["str",12]},shirt:{o:5399,m:6,st:["str",12]},head:{o:5147,m:6,st:["str",12],under:{o:42975,mat:65304}},hands:{o:9795,ar:30,st:["str",12]},ring:{o:4234,m:6,st:["str",12],pr:["PermPoisonImmunity",6]},neck:{o:4229,m:6,st:["str",12],pr:["WaterProtection",95]},waist:{o:5435,m:6,st:["str",12]},chest:{o:10132,m:6,st:["str",12]},wrist:{o:4230,m:6,st:["str",12],pr:["PhysicalProtection",6]},over:{o:5437,m:6,st:["str",12]},ears:{o:4231,m:6,st:["str",12],pr:["HealingIncrease",6]},arms:{o:9815,ar:30,st:["str",12]},cloak:{o:5397,m:6,st:["str",12]},robe:{o:30056,m:6,st:["str",12]},kilt:{o:5398,m:6,st:["str",12]},plegs:{o:9799,ar:30,st:["str",12]}},
 "Mage":{weapon:{o:30130},feet:{o:5905,mat:65304},legs:{o:5082,ar:30,st:["int",12]},shirt:{o:9706,st:["int",12]},head:{o:12658,st:["int",12],under:{o:7609,mat:65304}},hands:{o:5077,ar:30,st:["int",12]},ring:{o:4234,st:["int",12],pr:["PermPoisonImmunity",6]},neck:{o:4232,st:["int",12],pr:["WaterProtection",95]},waist:{o:11112,mat:50473},chest:{o:5083,ar:30,st:["int",12]},wrist:{o:4230,st:["int",12],pr:["PhysicalProtection",6]},over:{o:5437,st:["int",12]},ears:{o:4231,st:["int",12],pr:["HealingIncrease",6]},arms:{o:5061,ar:30,st:["int",12]},cloak:{o:8970,mat:65304},robe:{o:47670},kilt:{o:5431,st:["int",12]}},
 "Mystic Archer":{weapon:{o:30293,dm:30,st:["dex",12]},feet:{o:5899,st:["dex",12]},legs:{o:5422,st:["dex",12]},shirt:{o:5399,st:["dex",12]},head:{o:5439,st:["dex",12],under:{o:42974,mat:50473}},hands:{o:5062,ar:30,st:["dex",12]},ring:{o:4234,st:["dex",12],pr:["FreeAction",1]},neck:{o:4229,st:["dex",12],pr:["PermPoisonImmunity",6]},waist:{o:10128,ar:30,st:["dex",12]},chest:{o:10132,st:["dex",12]},wrist:{o:4230,st:["dex",12],pr:["FireProtection",95]},over:{o:5437,st:["dex",12]},ears:{o:4231,st:["dex",12],pr:["WaterProtection",95]},arms:{o:5061,ar:30,st:["dex",12]},cloak:{o:5397,st:["dex",12]},robe:{o:30056,st:["dex",12]},kilt:{o:5398,st:["dex",12]}},
 "Paladin":{weapon:{o:30077},shield:{o:7107,mat:50451},feet:{o:5905,m:6,st:["str",12]},legs:{o:5422,m:6,st:["str",12]},shirt:{o:5399,m:6,st:["str",12]},head:{o:5439,m:6,st:["str",12],under:{o:9797,mat:50473}},hands:{o:9795,ar:30,st:["str",12]},ring:{o:4234,m:6,st:["str",12],pr:["PhysicalProtection",6]},neck:{o:4229,m:6,st:["str",12],pr:["FreeAction",1]},waist:{o:5435,m:6,st:["str",12]},chest:{o:10132,m:6,st:["str",12]},wrist:{o:4230,m:6,st:["str",12],pr:["PermPoisonImmunity",6]},over:{o:5437,m:6,st:["str",12]},ears:{o:4231,m:6,st:["str",12],pr:["FireProtection",95]},arms:{o:9815,ar:30,st:["str",12]},cloak:{o:5397,m:6,st:["str",12]},robe:{o:30056,m:6,st:["str",12]},kilt:{o:5398,m:6,st:["str",12]},plegs:{o:9799,ar:30,st:["str",12]}},
 "Powerplayer":{weapon:{o:30336,dm:30,st:["str",12]},shield:{o:7107,mat:50451},feet:{o:5905,m:6,st:["str",12]},legs:{o:5422,m:6,st:["str",12]},shirt:{o:5399,m:6,st:["str",12]},head:{o:5439,m:6,st:["str",12],under:{o:9797,mat:50473}},hands:{o:9795,ar:30,st:["str",12]},ring:{o:4234,m:6,st:["str",12],pr:["PhysicalProtection",6]},neck:{o:4229,m:6,st:["str",12],pr:["FreeAction",1]},waist:{o:5435,m:6,st:["str",12]},chest:{o:10132,m:6,st:["str",12]},wrist:{o:4230,m:6,st:["str",12],pr:["PermPoisonImmunity",6]},over:{o:5437,m:6,st:["str",12]},ears:{o:4231,m:6,st:["str",12],pr:["FireProtection",95]},arms:{o:9815,ar:30,st:["str",12]},cloak:{o:5397,m:6,st:["str",12]},robe:{o:30056,m:6,st:["str",12]},kilt:{o:5398,m:6,st:["str",12]},plegs:{o:9799,ar:30,st:["str",12]}},
 "Thief":{weapon:{o:221189,dm:30,st:["dex",12]},shield:{o:7027,ar:30,st:["dex",12]},feet:{o:5899,m:6,st:["dex",12]},legs:{o:5422,m:6,st:["dex",12]},shirt:{o:5399,m:6,st:["dex",12]},head:{o:5439,m:6,st:["dex",12],under:{o:42975,mat:28719}},hands:{o:5062,ar:30,st:["dex",12]},ring:{o:4234,m:6,st:["dex",12],pr:["FreeAction",1]},neck:{o:4229,m:6,st:["dex",12],pr:["PermPoisonImmunity",6]},waist:{o:5435,m:6,st:["dex",12]},chest:{o:10132,m:6,st:["dex",12]},wrist:{o:4230,m:6,st:["dex",12],pr:["FireProtection",95]},over:{o:5437,m:6,st:["dex",12]},ears:{o:4231,m:6,st:["dex",12],pr:["WaterProtection",95]},arms:{o:5076,ar:30,st:["dex",12]},cloak:{o:5397,m:6,st:["dex",12]},robe:{o:30056,m:6,st:["dex",12]},kilt:{o:5398,m:6,st:["dex",12]}},
 "Warrior":{weapon:{o:30336,dm:30,st:["str",12]},shield:{o:7107,mat:50451},feet:{o:5905,m:6,st:["str",12]},legs:{o:5422,m:6,st:["str",12]},shirt:{o:5399,m:6,st:["str",12]},head:{o:5439,m:6,st:["str",12],under:{o:5051,mat:50473}},hands:{o:9795,ar:30,st:["str",12]},ring:{o:4234,m:6,st:["str",12],pr:["PhysicalProtection",6]},neck:{o:4229,m:6,st:["str",12],pr:["FreeAction",1]},waist:{o:5435,m:6,st:["str",12]},chest:{o:10132,m:6,st:["str",12]},wrist:{o:4230,m:6,st:["str",12],pr:["PermPoisonImmunity",6]},over:{o:5437,m:6,st:["str",12]},ears:{o:4231,m:6,st:["str",12],pr:["FireProtection",95]},arms:{o:9815,ar:30,st:["str",12]},cloak:{o:5397,m:6,st:["str",12]},robe:{o:30056,m:6,st:["str",12]},kilt:{o:5398,m:6,st:["str",12]},plegs:{o:9799,ar:30,st:["str",12]}}}/*END*/;
const LOOKS={Mage:{hair:[0x203c,1150],beard:[0x204c,1150]},Bard:{hair:[0x203c,1141]},Bladesinger:{hair:[0x2047,1102]},Crafter:{skin:1045,hair:[0x203b,1109],beard:[0x204c,1109]},'Mystic Archer':{hair:[0x203c,1131]},Paladin:{hair:[0x203b,1134],beard:[0x204d,1134]},Powerplayer:{hair:[0x2047,1118]},Thief:{hair:[0x203b,1109]},Warrior:{skin:1045,hair:[0x2047,1109],beard:[0x204c,1109]}};
const firstSuit=c=>()=>({cls:c,shard:'beta',alt:null,link:null,base:{str:150,int:150,dex:150},skills:best(c,'beta'),look:LOOKS[c],id:null,name:c+' suit',note:'',slayer:'24',bows:null,slots:{...Object.fromEntries(SLOTS.map(([s])=>[s,null])),...clone(SUITS[c]||{})}});
const DEFAULTS={Ranger:()=>({cls:'Ranger',shard:'beta',alt:null,link:null,base:{str:150,int:150,dex:150},skills:best('Ranger','beta'),id:null,name:'Ranger suit',note:'',slayer:'24',bows:null,slots:{
 weapon:{o:0x7656,dm:30},feet:E(0x1711),legs:E(0x1539),shirt:E(0x1efd),head:E(0x1717,{under:{o:0x13bb,mat:0xc529}}),hands:{o:0x13d5,ar:30,st:['dex',12]},
 ring:E(0x108a,{pr:['FireProtection',95]}),neck:E(0x1088,{pr:['WaterProtection',95]}),waist:E(0x27a0),chest:E(0x2794),wrist:E(0x1086,{pr:['FreeAction',1]}),over:E(0x1ffd),
 ears:E(0x1087,{pr:['PermPoisonImmunity',6]}),arms:{o:0x13d4,ar:30,st:['dex',12]},cloak:E(0x1515),robe:E(0x7568),kilt:E(0x1537),plegs:null}})};
for(const c in CLASSES)DEFAULTS[c]??=firstSuit(c);
const DEFAULT=c=>({buffs:[],...DEFAULTS[c||S.cls]()});

let D,ART,B={},M={},S=DEFAULTS.Ranger(),view=null,work={},open=null,draft=null,past=[],saved={},db=null,dbState='wait',atlasPx,ready=false,killing=null;

/* ---------- the two shards: each has its own pieces, names, colours and rules ---------- */
const DATA={};let shard='';
function use(s){if(s===shard)return;shard=s;({D,B,M,ramps}=DATA[s]);tint.clear()}
const arStep=()=>shard==='live'?1:5;     // live gives an armour ending of 1 to 6 now (5 to 30 on its older pieces), beta 5 to 30
const C=()=>CLASSES[S.cls],noAr=()=>C().noAr.includes(shard),noStat=()=>onShard(C().noStat);
function carry(slots,from,to){           // the same gear on the other shard, without whatever that shard doesn't have or allow
  const out={};use(from);const st0=arStep(),T0={hit:D.hit,onhit:D.onhit},M0=M;use(to);
  const one=p=>{if(!B[p.o])return null;const k=B[p.o].en===1?'hit':'onhit';
    if(p.mat){const m=Object.values(M).find(m=>m.n===M0[p.mat].n&&m.t===M0[p.mat].t);if(!m)return null;p.mat=m.o}
    if(p.ar&&B[p.o].en!==3&&!(st0===1&&p.ar>6))p.ar=p.ar/st0*arStep();
    if(p.hit){const a=T0[k][p.hit.n],b=D[k][p.hit.n];if(!b||a.n!==b.n)delete p.hit;else if(b.cp&&p.hit.v!=null){const V=hitVals(b,B[p.o].en);if(!V.includes(p.hit.v))p.hit.v=V.reduce((x,y)=>Math.abs(y-p.hit.v)<Math.abs(x-p.hit.v)?y:x)}}
    if(p.under)p.under=one(p.under)||undefined;clean(p);
    if(noAr())for(const q of[p,p.under])if(q)delete q.m;
    for(const q of[p,p.under])if(q){if(q.st&&noStat().includes(q.st[0]))delete q.st;if(q.sk&&!skillOk(q.sk[0]))delete q.sk}
    if(p.under&&barred(finish(p)).length)delete p.under;clean(p);return barred(finish(p)).length?null:p};
  for(const [s] of SLOTS)out[s]=slots[s]?one(clone(slots[s])):null;
  if(out.weapon&&!mine(B[out.weapon.o]))out.weapon=null;if(twoHands(out.weapon))out.shield=null;
  return out}
function setShard(to){
  if(S.shard===to)return;remember();const from=S.shard,cur=JSON.stringify(S.slots),L=S.link,full8=JSON.stringify(flat(S.skills))===JSON.stringify(flat(best(S.cls)));
  const stale=S.alt&&L&&L.to===to&&L.src!==cur&&L.out===JSON.stringify(S.alt);        // the copy was never touched, and what it was made from has changed
  let next=S.alt;if(!next||stale){next=carry(S.slots,from,to);S.link={to,src:cur,out:JSON.stringify(next)}}
  S.alt=clone(S.slots);S.slots=clone(next);S.shard=to;use(to);if(full8)S.skills=best(S.cls);open=null;draft=null;lists();render('sh-'+to)}
function drawShard(){
  $('sh-'+S.shard).checked=true;
  $('shard-t').textContent=S.shard==='live'?'The pieces and rules of the live shard.':'The pieces and rules of the beta.';
  const box=$('diff');box.replaceChildren();if(!S.alt)return;
  const here=S.shard,there=here==='live'?'beta':'live',N=(sh,slots)=>{use(sh);const o={};for(const [s] of SLOTS)if(slots[s]){const r=finish(slots[s]);o[s]={n:r.name,t:lines(r)}}use(here);return o},a=N(there,S.alt),b=N(here,S.slots),
    L=SLOTS.filter(([s])=>(a[s]&&a[s].n)!==(b[s]&&b[s].n)||(a[s]&&a[s].t)!==(b[s]&&b[s].t));
  const nm=there==='live'?'live':'the beta',both=x=>x?x.n+(x.t?' ('+x.t+')':''):'nothing';
  box.append(L.length?el('details',{class:'diff',open:true},el('summary',{},L.length+(L.length===1?' slot is':' slots are')+' different from '+nm),el('ul',{},L.map(([s,,n])=>el('li',{},s==='weapon'?C().gun:n,': ',el('s',{},both(a[s])),' → ',both(b[s]))))):
    el('p',{class:'why'},'He wears the same on both shards.'))}

/* ---------- the rules of an enchanted piece ---------- */
const base=p=>p&&B[p.o];
const table=p=>base(p).en===1?D.hit:D.onhit;
const ending=p=>p.hit&&table(p)[p.hit.n].p===2;
function clean(p){                       // drops whatever this kind of piece can't carry
  const b=base(p),k=b.en;if(p.mat&&(!b.mt||!M[p.mat]||M[p.mat].t!==b.mt))delete p.mat;if(!p.mat){delete p.q;delete p.fx}
  const keep={1:['hit','dm','st','hp'],2:['hit','ar','st','sk','hp'],3:['ar','st','sk','hp'],4:['m','st','sk','hp'],5:['pr','m','st','sk','hp']}[k]||[];
  for(const f of['hit','dm','ar','m','pr','st','sk','hp'])if(p[f]==null||!keep.includes(f)||p.mat)delete p[f];
  if(p.hit&&!table(p)[p.hit.n])delete p.hit;
  if(p.sk&&k===2&&!([21,26].includes(p.sk[0])&&p.sk[1]<=6))delete p.sk;
  if(p.sk&&k===3&&!(SHSK.includes(p.sk[0])&&SHAMT.includes(p.sk[1])))delete p.sk;
  if(p.st)delete p.sk;
  if((k===4||k===5)&&!p.st)delete p.hp;
  if(ending(p)){delete p.ar;delete p.dm}
  if(p.under){if(!b.hat)delete p.under;else clean(p.under)}
  return p}
const SHSK=[5,27,40,41,42,43],SHAMT=[2,5,7,10,12,15];      // a shield's own skills and their steps
const shName=a=>shard==='live'?a:Math.floor((a*2+1)/5);
const hpIndex=v=>Math.floor(Math.floor(v/2)/5);
function make(p){                        // the finished item: name, colour and every property
  const b=base(p),r={o:b.o,g:b.g,name:b.u||b.n,color:0,ar:b.ar||0,cv:b.cv||[],props:{},b:b.b,ar_mod:0,dmg_mod:0,maxhp_mod:0,lines:[]};
  for(const k in b.c)if(k!=='NormalRange')r.props[k]=b.c[k];
  const P=r.props,add=(m,t)=>{if(!t)return;r.name=m.p===1?t+' '+r.name:r.name+' '+t;if(m.col)r.color=m.col};
  if(b.u){r.color=p.col||P.EnchantColor||0;return r}
  if(p.mat){const m=M[p.mat];r.color=m.col;r.quality=p.q||craftQ(m.q);r.ar=Math.floor(r.ar*r.quality+1e-9);r.name=(p.q&&!p.x?'':'Exceptional ')+(r.name.startsWith(m.n+' ')?'':m.n+' ')+r.name;r.material=m.o;
    for(const k in m.c){let have=P[k]||0,add=m.c[k];if(have&&Math.abs(add)>Math.abs(have)&&k!=='MagicPenalty')add=-have;let v=have+add;if(k==='DefaultDex'&&v>0)v=0;P[k]=v}
    Object.assign(P,p.fx);return r}
  if(P.Enchanted){r.name=P.Enchanted+' '+r.name;r.color=P.EnchantColor||0}
  if(b.en===4&&(p.m||p.st||p.sk))r.color=p.hue||autoHue(p);
  if(p.hit){const h=table(p)[p.hit.n];add(h,h.n);if(b.en===1){r.hitscript=h.s;P.HitscriptNumber=+p.hit.n}else{P.OnHitScript=h.s;P.OnHitscriptNumber=+p.hit.n}
    if(h.k==='Spell'){P.HitWithSpell=h.id;P.EffectCircle=p.hit.c;P.ChanceOfEffect=p.hit.ch}
    else if(h.ty)P[b.en===1?'SlayType':'ProtectedType']=h.ty;else if(h.cp)P[h.cp]=p.hit.v}
  if(p.dm){r.dmg_mod=p.dm;add(D.mod.dmg,D.mod.dmg.l[p.dm/5])}
  if(p.ar){r.ar_mod=p.ar;add(D.mod.ar,D.mod.ar.l[Math.floor(p.ar/5)])}
  if(p.m){P.ArBonus=p.m;add(D.mod.ArBonus,D.mod.ArBonus.l[p.m])}
  if(p.pr){const m=D.mod[p.pr[0]];P[p.pr[0]]=p.pr[1];add(m,m.n||m.l[levels(p.pr[0]).indexOf(p.pr[1])+1])}
  if(p.hp){r.maxhp_mod=p.hp;add(D.mod.maxhp,D.mod.maxhp.l[hpIndex(p.hp)])}
  if(p.st){P[p.st[0]]=p.st[1];add(D.mod[p.st[0]],D.mod[p.st[0]].l[p.st[1]/2])}
  if(p.sk){P.skilladv=p.sk[0];P.skilladvamount=p.sk[1];add(D.mod['sk'+p.sk[0]],D.mod['sk'+p.sk[0]].l[b.en===3?shName(p.sk[1]):p.sk[1]])}
  if(P.Enchanted)r.color=P.EnchantColor||r.color;if(p.col)r.color=p.col;
  return r}
/* an exceptional piece by a level 6 Crafter with 150 Arms Lore: material quality x 1.5 */
const craftQ=q=>Math.floor(q*150+1e-6)/100;
const autoHue=p=>p.o*37%1169+1;
function finish(p){                      // a hat sewn over a helm: the helm stays, the hat gives look, name and bonuses
  const r=make(p);if(!p.under)return r;
  const u=make(p.under);
  return {...u,ar:Math.floor((base(p.under).ar||0)*2),quality:2,g:r.g,color:r.color||u.color,name:'a fortified '+r.name,ar_mod:u.ar_mod,maxhp_mod:r.maxhp_mod||u.maxhp_mod,props:{...u.props,...r.props},over:r.o,helm:u.name}}
function barred(r){                      // why this class can't put it on
  const c=C(),w=[];
  if(r.b&&noType().includes(r.b))w.push(HANDS.includes(r.b)?`A ${S.cls} can't carry a shield.`:`A ${S.cls} can't wear ${r.b} armour`+(r.over?', also not under a hat.':'.'));
  if(onShard(c.noItem).includes(r.g)||onShard(c.noItem).includes(r.o))w.push(`A ${S.cls} can't use ${r.name}.`);
  if(noAr()&&r.props.ArBonus)w.push(`A ${S.cls} can't wear a metal prefix (Iron to Adamantium).`);
  for(const s of noStat())if(r.props[s])w.push(`A ${S.cls} can't wear a ${STAT[s]} bonus.`);
  if(r.props.skilladv!=null&&!skillOk(r.props.skilladv))w.push(`A ${S.cls} can't wear a bonus to ${skillName(r.props.skilladv)}.`);
  return w}
function hands(slot,p){                  // a shield and a two-handed weapon don't go together
  if(slot==='shield'&&p&&twoHands(S.slots.weapon))return['Your '+finish(S.slots.weapon).name+' needs both hands. Take a one-handed weapon first.'];
  if(slot==='weapon'&&twoHands(p)&&S.slots.shield)return['This one needs both hands, and you are holding a shield. Take the shield off first.'];return[]}
const why=(slot,p)=>[...barred(finish(p)),...hands(slot,p)];
const skillName=i=>D.mod['sk'+i].t;
const lines=r=>lineList(r).join(' · ');
function lineList(r){
  const P=r.props,o=[],n=v=>(v>0?'+':'')+v;
  if(P.dex)o.push(n(P.dex)+' DEX');if(ownDex(r))o.push(n(P.DefaultDex)+' DEX from the piece itself');
  for(const s of['int','str'])if(P[s])o.push(n(P[s])+' '+STAT[s]);
  if(P.skilladv!=null)o.push(n(P.skilladvamount)+' '+skillName(P.skilladv));
  if(r.ar)o.push('AR '+(r.ar+r.ar_mod));
  if(P.ArBonus)o.push('+'+P.ArBonus+' AR everywhere');
  if(r.dmg_mod)o.push('+'+r.dmg_mod+' damage');
  if(r.maxhp_mod)o.push('+'+r.maxhp_mod+' durability');
  for(const k in PLABEL)if(P[k])o.push(PLABEL[k]+(ELEM.includes(k)?' '+P[k]+'%':k==='FreeAction'?'':' '+P[k]));
  if(P.MagicPenalty&&!skipsEff(r))o.push('Magic efficiency '+n(-P.MagicPenalty)+'%');
  if(P.BardicEfficiency)o.push('Bardic efficiency '+n(P.BardicEfficiency)+'%');
  const h=r.hitscript?D.hit[P.HitscriptNumber]:P.OnHitscriptNumber?D.onhit[P.OnHitscriptNumber]:null;
  if(h)o.push(hitText(h,P));
  const b=B[r.o];if(b.sp)o.push('speed '+b.sp+', damage '+b.dm);
  return o}
function hitText(h,P){return h.sp?`${h.sp}, circle ${P.EffectCircle}, ${P.ChanceOfEffect}% chance`:h.ty?(h.k==='Slayer'?'slays ':'guards against ')+h.ty:h.cp?`${h.n}: ${h.cp==='ChanceOfEffect'?P[h.cp]+'% chance':h.cp==='Poisonlvl'?'poison level '+P[h.cp]:'power '+P[h.cp]}`:h.n}
const ownDex=r=>{const d=r.props.DefaultDex||0;return d<0&&S.cls==='Mage'&&shard==='beta'?0:d};   // on the beta a Mage's gear costs him no DEX
const skipsEff=r=>S.cls==='Mage'&&D.mg.includes(r.g);   // a Mage's leather and studded pieces don't touch his magic efficiency
function worn(){const w={};for(const [s] of SLOTS)if(S.slots[s])w[s]=finish(S.slots[s]);return w}
/* Skill gear, as skilladvancerequip.src adds it up: each piece lifts the skill to its own ceiling and no further, the lowest ceiling first. */
const ceil=r=>{const P=r.props;let a=P.skilladvamount;if(P.WeapAdv)a=Math.trunc(a/5);if(P.SpecMult)a=Math.trunc(a/P.SpecMult);return{1:75,2:90,3:110,4:125,5:140}[a]||150};
function lift(own,rs){const b=Math.trunc(own);let g=0;for(const r of [...rs].sort((x,y)=>ceil(x)-ceil(y)))if(b+g<ceil(r))g=Math.min(ceil(r)-b,g+r.props.skilladvamount);return g}
const skillIds=(sh=shard)=>Object.keys(DATA[sh].D.mod).filter(k=>/^sk\d+$/.test(k)).map(k=>+k.slice(2)).sort((a,b)=>a-b);
const round1=v=>Math.round(v*10)/10;
/* The class level, as IsFromThatClasse in classes.inc works it out from the skills in effect. */
function classLevel(skills,gains){
  const core=coreOf(S.cls),free=onShard(C().free),every=C().skills==='all',n=core.length;let pts=0,all=0,lv=0;
  for(const i of skillIds()){const v=round1((skills[i]||0)+(gains[i]||0));if(!free.includes(i))all+=v;if(core.includes(i))pts+=v}
  pts=round1(pts);all=round1(all);
  if(pts>=75*n&&(every||pts>=Math.trunc(all*n*7.5*.01)))for(lv=1;pts>=(75+15*lv)*n&&(every?lv<6:pts>=Math.trunc(all*n*(7.5+lv)*.01));)lv++;
  return{lv,pts,all,n}}
function totals(w){
  const own=S.base,t={arBonus:0,skills:{},p:{}},mx=k=>Math.max(0,...L.map(r=>r.props[k]||0)),sum=k=>L.reduce((a,r)=>a+(r.props[k]||0),0),L=Object.values(w);
  t.dexBonus=sum('dex')+L.reduce((a,r)=>a+ownDex(r),0);t.intBonus=sum('int');t.strBonus=sum('str');for(const s of['dex','int','str'])t[s]=(own[s]||0)+t[s+'Bonus'];
  const mage=S.cls==='Mage',pen=Math.min(100,L.filter(r=>!skipsEff(r)).reduce((a,r)=>a+(r.props.MagicPenalty||0),0))-(mage?Math.trunc(t.intBonus/10):0);t.arBonus=sum('ArBonus');
  const by={};for(const r of L)if(r.props.skilladv!=null)(by[r.props.skilladv]??=[]).push(r);
  for(const i in by)t.skills[i]=lift(S.skills[i]||0,by[i]);t.level=classLevel(S.skills,t.skills).lv;
  let ar=0;for(const z in ZONES)ar+=Math.max(0,...L.filter(r=>r.cv.includes(z)).map(r=>Math.floor(r.ar)+r.ar_mod))*ZONES[z]/100;
  if(w.shield)ar+=Math.max(1,.005*(Math.floor(w.shield.ar)+w.shield.ar_mod)*((S.skills[5]||0)+(t.skills[5]||0)));      // more of a shield counts with more Parrying
  t.ar=Math.floor(ar+1e-9)+t.arBonus;
  t.p={earth:mx('EarthProtection'),water:mx('WaterProtection'),fire:mx('FireProtection'),air:mx('AirProtection'),necro:mx('NecroProtection'),holy:mx('HolyProtection'),physical:mx('PhysicalProtection'),poison:mx('PermPoisonImmunity'),healing:mx('HealingIncrease'),magicefficiency:-pen||0,mageequippedint:mage?t.intBonus:'Not mage',freeaction:mx('FreeAction'),bardicefficiency:sum('BardicEfficiency'),magicimmunity:mx('PermMagicImmunity'),magicreflection:mx('Permmr'),tempmagicimmunity:sum('MagicImmunity'),tempmagicreflection:sum('SpellReflect'),temppoisonimmunity:sum('PoisonImmunity')};
  if(w.weapon&&B[w.weapon.o].sp)t.swing=15000/((t.dex+100)*B[w.weapon.o].sp);
  return t}
/* What his weapon does in a second to a monster without armour, as the beta's hitscriptinc.inc and omegaattack.inc work it out: misses are in it, slayers and hit effects are not. */
const WSK={Swords:40,Mace:41,Fencing:42,Archery:31,Throwing:57,Wrestling:43};
function dps(t,w,b=t){
  const r=w.weapon,x=r&&B[r.o];if(!x||!x.sp)return 0;
  const a=LOOT[shard].data.base[x.o],lv=t.level,c=lv?S.cls:'',e=i=>(S.skills[i]||0)+(t.skills[i]||0),avg=(...k)=>k.reduce((q,i)=>q+e(i),0)/k.length,small=n=>1+.15*Math.max(0,lv-n);let d=avgDice(x.dm)+r.dmg_mod;
  if(a==='Archery'){d*=(1+b.str*.0015)*(1+b.dex*.0005)*(c==='Ranger'?1+avg(31,2)*.007:c==='Bard'?1+avg(...coreOf(c))*.007:c==='Powerplayer'?1+avg(31,27)*.003:c==='Mystic Archer'?1+avg(31,16)*.004:1);if(c==='Ranger'||c==='Mystic Archer')d*=small(3)}
  else if(a==='Throwing'){d*=(1+b.dex*.0007)*1.1*(c==='Thief'?(1+avg(57,27)*.007)*small(3):c==='Powerplayer'?1+avg(57,27)*.003:1)}
  else d*=(1+b.str*.005)*(c==='Warrior'||c==='Powerplayer'?1+avg(1,27)*.005:c==='Bladesinger'?1+avg(1,27)*.00375:c==='Paladin'?1+avg(16,27)*.002:1)*(!c||c==='Mage'?1:['Warrior','Powerplayer','Paladin','Bladesinger'].includes(c)?small(3):small(4));
  const sk=c==='Mage'||c==='Bard'?Math.min(...coreOf(c).map(e)):e(WSK[a]);
  return d*Math.max(.1,sk/214.29*(1+.0238*lv))*(b.dex+100)*x.sp/15000}

/* ---------- buffs ----------
   Five things can be raised, and each holds one buff at a time (TempModConflicts in dotempmods.inc): STR, DEX, INT, all three together, and armour.
   Whatever is there first stays. A form (Shapeshift, Liche) needs both "all three" and armour free, and keeps both.
   The amounts are the scripts' own; both shards count the same, except for the Ranger's scrolls, some potions, and Shapeshift's armour (beta: its full bonus, live: half). */
const T3=Math.trunc,STAFF=0x75b2;
const mageBonus=t=>S.cls==='Mage'?1+.25*t.level:1;
const spellAmt=t=>{const a=5+T3(((S.skills[25]||0)+(t.skills[25]||0))/7);return Math.max(1,S.cls==='Mage'?T3(T3(a*mageBonus(t))*(100+t.p.magicefficiency)/100):a)};
const scrollAmt=t=>{const f=T3(((S.skills[18]||0)+(t.skills[18]||0))/10);return Math.max(1,t.level*10+(shard==='live'?15:T3(Math.max(0,f-1)/2)))};   // live always +15, beta 0 to 14: the middle
const all=a=>['all',{str:a,dex:a,int:a}],one=(k,a)=>[k,{[k]:a}],nagash=a=>[all(a),one('str',a),one('dex',a),one('int',a),one('ar',T3(a/1.25))];
const DRUID=['Mage','Mystic Archer','Powerplayer'],HOLY=['Paladin','Powerplayer'],CASTS=['Mage','Mystic Archer','Paladin','Powerplayer'],times=(t,mage)=>!t.level?1:S.cls==='Mage'?mage:3;
const own='Your own spells',pot='Potions, the strongest there are',grpB='From someone else in your group',scr='Your own scrolls';
const BUFFS={
 eb:{n:'Earth Blessing',k:own,c:DRUID,f:t=>[all(T3(spellAmt(t)*times(t,1.5)))]},
 staff:{n:'Nagash staff',k:own,c:'Mage',need:w=>!w.weapon||w.weapon.o!==STAFF?'you are not holding Nagash\'s staff':'',f:t=>nagash(spellAmt(t))},
 shift:{n:'Shapeshift',k:own,c:DRUID,f:t=>{const a=T3(spellAmt(t)*times(t,1.25));return[['form',{str:a,dex:a,int:a,ar:shard==='live'?T3(a/2):a}]]}},
 sera:{n:'Seraphim\'s Will',k:own,c:HOLY,f:t=>[all(spellAmt(t)*times(t,1))]},
 enl:{n:'Enlightenment',k:own,c:HOLY,f:t=>{const a=spellAmt(t)*times(t,1);return[one('dex',a),one('str',a),one('int',a),one('ar',T3(a*.5)+1)]}},
 bless:{n:'Bless',k:own,c:CASTS,f:t=>[all(spellAmt(t))]},
 agi:{n:'Agility',k:own,c:CASTS,f:t=>[one('dex',spellAmt(t))]},str:{n:'Strength',k:own,c:CASTS,f:t=>[one('str',spellAmt(t))]},cun:{n:'Cunning',k:own,c:CASTS,f:t=>[one('int',spellAmt(t))]},
 prot:{n:'Protection',k:own,c:CASTS,f:t=>[one('ar',T3(spellAmt(t)/2))]},ap:{n:'Arch Protection',k:own,c:CASTS,f:t=>[one('ar',T3(spellAmt(t)/1.5))]},
 liche:{n:'Liche',k:own,c:'Mage',f:(t,b)=>{const m=mageBonus(t);return[['form',{str:-T3(T3(b.str/2)/m),dex:-T3(T3(b.dex/2)/m),int:T3(b.int*m)}]]}},
 sbless:{n:'Scroll of Bless',k:scr,c:'Ranger',f:t=>{const a=scrollAmt(t);return[all(a),one('ar',T3(a/1.7))]}},
 sagi:{n:'Scroll of Agility',k:scr,c:'Ranger',f:t=>[one('dex',scrollAmt(t))]},sstr:{n:'Scroll of Strength',k:scr,c:'Ranger',f:t=>[one('str',scrollAmt(t))]},scun:{n:'Scroll of Cunning',k:scr,c:'Ranger',f:t=>[one('int',scrollAmt(t))]},
 mstaff:{n:'Nagash staff, used by a Mage',k:grpB,f:()=>nagash(92)},          // a level 6 Mage with 42% magic efficiency
 glory:{n:'Song of Glory',k:grpB,f:()=>[all(75)]},haste:{n:'Song of Haste',k:grpB,f:()=>[one('str',75),one('dex',75),one('int',75)]},defense:{n:'Song of Defense',k:grpB,f:()=>[one('ar',54)]},   // from a level 6 Bard
 homeric:{n:'Homeric Might',k:pot,f:()=>[all(75)]},pagi:{n:'Greater Agility',k:pot,f:()=>[one('dex',shard==='live'?75:55)]},pstr:{n:'Greater Strength',k:pot,f:()=>[one('str',shard==='live'?75:55)]},
 phandel:{n:'Phandel\'s Fantastic Intellect',k:pot,f:()=>[one('int',shard==='live'?75:135)]},mego:{n:'Mego\'s Invulnerability',k:pot,f:()=>[one('ar',54)]}};
/* Best buffs for a Mage: measured on a beta test server for the Mage rework. */
const ownBuff=X=>!X.c||[].concat(X.c).includes(S.cls),POTS=['Potions',['homeric','pagi','pstr','phandel','mego']];
const PRESETS={Mage:w=>[['Best buffs',w.weapon&&w.weapon.o===STAFF?['eb','staff']:['eb','agi','str','cun','ap']],...(shard==='beta'?[['Best, with an INT potion',w.weapon&&w.weapon.o===STAFF?['eb','phandel','staff']:['eb','phandel','agi','str','ap']]]:[]),['Most mana',['cun','liche']]],
 Ranger:()=>[['Best buffs',['mstaff']],['Your own scrolls',['sbless','sagi','sstr','scun']],POTS],
 Bard:()=>[['Best buffs',['mstaff']],['Your own songs',['glory','haste','defense']],POTS],
 'Mystic Archer':()=>[['Best buffs',['mstaff']],['Your own spells',['shift','agi','str','cun']],POTS],
 Paladin:()=>[['Best buffs',['mstaff']],['Your own spells',['sera','enl']],POTS],
 Powerplayer:()=>[['Best buffs',['mstaff']],['Your own spells',['shift','enl']],POTS]};
PRESETS.Bladesinger=PRESETS.Bard;const presets=()=>PRESETS[S.cls]||(()=>[['Best buffs',['mstaff']],POTS]);
const buffIds=()=>(S.buffs||[]).filter(i=>BUFFS[i]&&ownBuff(BUFFS[i]));
const amounts=o=>{const k=Object.entries(o),f=([s,v])=>(v<0?'−':'+')+Math.abs(v)+' '+(STAT[s]||'AR');return o.str>0&&o.str===o.dex&&o.str===o.int?'+'+o.str+' STR, DEX and INT'+(o.ar?', +'+o.ar+' AR':''):k.map(f).join(', ')};
function buffed(t,w){                    // what he has with the buffs on, and what each one did
  const b={str:t.str,dex:t.dex,int:t.int,ar:t.ar},on={},log=[],GN={str:'STR',dex:'DEX',int:'INT',all:'Bless',ar:'armour'};
  for(const id of buffIds()){const X=BUFFS[id],no=X.need&&X.need(w),l={id,got:{},lost:[]};log.push(l);
    if(no){l.lost.push('Does nothing: '+no+'.');continue}
    for(const [g,add] of X.f(t,b)){const G=g==='form'?['all','ar']:[g],by=G.find(x=>on[x]);
      if(by){l.lost.push([GN[by],on[by]]);continue}
      for(const x of G)on[x]=X.n;for(const s in add){b[s]+=add[s];l.got[s]=(l.got[s]||0)+add[s]}}
    l.lost=Object.entries(l.lost.reduce((a,[g,n])=>((a[n]??=[]).push(g),a),{})).map(([n,g])=>(Object.keys(l.got).length?'Its '+g.join(' and ')+' part does nothing: ':'Does nothing: ')+n+' was first.')}
  if(t.swing)b.swing=15000/((b.dex+100)*B[w.weapon.o].sp);
  b.on=log.some(l=>Object.keys(l.got).length);b.log=log;return b}
const full=w=>{const t=totals(w),b=buffed(t,w);if(b.on){const{str,dex,int,ar,swing}=b;t.buffed={str,dex,int,ar,swing}}return t};
function drawBuffs(b,w){
  const set=(L,id)=>{remember();S.buffs=L;render(id)},L=buffIds(),same=x=>JSON.stringify(x)===JSON.stringify(L);
  $('buff-p').replaceChildren(...presets()(w).map(([n,x],i)=>el('button',{id:'bp-'+i,class:same(x)?'go':'','aria-pressed':String(same(x)),onclick:()=>set(x,'bp-'+i)},n)),el('button',{id:'bp-none',disabled:!L.length,onclick:()=>set([],'buff-a')},'No buffs'));
  $('buff-l').replaceChildren(...b.log.map((l,i)=>{const X=BUFFS[l.id],mv=(d)=>{const n=[...L];n.splice(i,1);n.splice(i+d,0,l.id);set(n,'b'+(d<0?'u':'d')+(i+d))};
    return el('li',{},el('div',{},el('b',{},X.n),Object.keys(l.got).length?el('span',{class:'got'},amounts(l.got)):null,l.lost.map(x=>el('span',{class:'lost'},x)),l.id==='shift'&&l.got.ar&&shard==='live'?el('span',{class:'lost'},'Its armour is still half on live. On beta it is +'+l.got.str+' AR.'):null),
      el('div',{class:'mv'},el('button',{id:'bu'+i,disabled:!i,'aria-label':'Put '+X.n+' earlier',title:'Earlier',onclick:()=>mv(-1)},'↑'),el('button',{id:'bd'+i,disabled:i===L.length-1,'aria-label':'Put '+X.n+' later',title:'Later',onclick:()=>mv(1)},'↓'),el('button',{id:'bx'+i,'aria-label':'Take '+X.n+' off',title:'Take off',onclick:()=>set(L.filter(x=>x!==l.id),'buff-a')},'✕')))}));
  const by={};for(const i in BUFFS)if(ownBuff(BUFFS[i])&&!L.includes(i))(by[['glory','haste','defense'].includes(i)&&['Bard','Bladesinger'].includes(S.cls)?'Your own songs':BUFFS[i].k]??=[]).push(opt(i,BUFFS[i].n+(i==='mstaff'?' (level 6, efficiency 42%)':['glory','haste','defense'].includes(i)?' (level 6 Bard)':''),''));
  const a=$('buff-a');a.replaceChildren(opt('','Choose one',''),...Object.entries(by).map(([k,o])=>grp(k,o)));a.onchange=()=>{if(a.value)set([...L,a.value],'buff-a')}}

/* ---------- pictures ---------- */
let ramps;const tint=new Map();let itemPx;
function ramp(h){if(h<=1169)return i=>ramps[(h-1)*32+i];const s=D.hx[h]||DATA.beta.D.hx[h];if(!s)return null;const a=u16(s);return i=>a[i]}
function u16(s){const b=atob(s),a=new Uint16Array(b.length/2);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(2*i)|b.charCodeAt(2*i+1)<<8;return a}
function pic(g,h,item){const key=(item?'i':'')+g+':'+h;if(tint.has(key))return tint.get(key);
  const [x,y,w,ht,dx,dy,part]=(item?ART.ipos:ART.pos)[g],c=el('canvas',{width:w,height:ht}),q=c.getContext('2d'),d=(item?itemPx:atlasPx).getImageData(x,y,w,ht),a=d.data,r=h?ramp(h):null;
  if(r)for(let i=0;i<a.length;i+=4)if(a[i+3]&&(!part||a[i]===a[i+1]&&a[i]===a[i+2])){const v=r(a[i]>>3);a[i]=(v>>10&31)*255/31;a[i+1]=(v>>5&31)*255/31;a[i+2]=(v&31)*255/31}
  q.putImageData(d,0,0);const o={c,dx,dy};if(tint.size>400)tint.clear();tint.set(key,o);return o}
function drawDoll(w,cv=$('doll'),bare=$('norobe').checked){
  const q=cv.getContext('2d'),look={skin:1002,hair:[0x203b,1118],...S.look};q.clearRect(0,0,262,324);q.drawImage(ART.img.frame,0,0);
  const put=(g,h)=>{const p=pic(g,h);q.drawImage(p.c,8+p.dx,19+p.dy)};put(0,look.skin);
  const v={...w};if(bare)delete v.robe;
  const R=v.robe&&v.robe.g,openRobe=[0x9985,0x9986,0xa412].includes(R);
  const hide={feet:!!v.plegs,legs:!!v.plegs,chest:R&&!openRobe,arms:R&&!openRobe,head:R&&(R===0x7816||R===0x3173||R>=0x2683&&R<=0x2687||R===0x204e||R===0x204f)};
  let order=['cloak','shirt','legs','feet','plegs','arms','chest','over','ring','wrist','hands','kilt','robe','waist','neck','hair','ears','head','weapon','shield'];
  if(v.arms&&v.arms.g===0x1410)order.splice(order.indexOf('arms'),2,'chest','arms');
  if(v.cloak&&[0x2fb7,0x3171].includes(v.cloak.g)){order=order.filter(s=>s!=='cloak');order.splice(order.indexOf('robe')+1,0,'cloak')}
  for(const s of order){if(s==='hair'){if(!hide.head)put(...look.hair);if(look.beard)put(...look.beard);continue}if(v[s]&&!hide[s])put(v[s].g,v[s].color)}
  q.font='15px Cinzel,serif';q.fillStyle='#d8c9a8';q.textAlign='center';q.fillText(S.cls+' ('+buffed(totals(w),w)[C().main]+' '+STAT[C().main]+')',114,284)}
function drawProts(t){
  const cv=$('prots'),bg=ART.img[shard==='live'?'protsLive':'prots'];cv.width=bg.width;cv.height=bg.height;const q=cv.getContext('2d');q.drawImage(bg,0,0);
  for(const [k,x,y,f,suf] of D.vals){const v=t.p[k];let cx=x;          // black, not the game's own colours, so they can be read here
    
    for(const ch of v+suf){if(ch===' '){cx+=8;continue}const [sx,sw]=D.font[ch],c=el('canvas',{width:sw||1,height:20}),z=c.getContext('2d');z.drawImage(ART.img.font,-sx,0);z.globalCompositeOperation='source-in';z.fillStyle='#000';z.fillRect(0,0,sw,20);q.drawImage(c,cx,y);cx+=sw}}
  $('prots').setAttribute('aria-label','Protection window: '+D.vals.map(v=>v[0]+' '+t.p[v[0]]+v[4]).join(', '))}

/* ---------- the ten protections together: what he has now, and the two best mixes ---------- */
const GOALS=[['Fire','fire',95],['Water','water',95],['Air','air',95],['Earth','earth',95],['Necro','necro',95],['Holy','holy',95],['Poison','poison',6],['Physical','physical',6],['Free Action','freeaction',1],['Healing bonus','healing',6]];
const jewels=a=>Object.fromEntries(['ring','neck','wrist','ears'].map((s,i)=>[s,{o:DEFAULTS.Ranger().slots[s].o,pr:a[i],st:[C().main,12],...(noAr()?{}:{m:6})}]));
/* Silver Dragon boots: Fire 85 and Free Action. Angel belt (sleeves on live, which has no such belt): Holy 75 and healing 2. What is under the hat costs him no stat. */
const MIXES={Ranger:{four:{t:'Four at 95%',helm:[0x13bb,0xc513],j:[['AirProtection',95],['WaterProtection',95],['EarthProtection',95],['NecroProtection',95]]},
 ten:{t:'All ten at once',helm:[0x13bb,0xc529],j:[['HealingIncrease',6],['WaterProtection',95],['PhysicalProtection',6],['PermPoisonImmunity',6]]}},
 Mage:{four:{t:'Four at 95%',helm:[0x1db9,0x702d],j:[['AirProtection',95],['WaterProtection',95],['EarthProtection',95],['NecroProtection',95]]},
  ten:{t:'All ten at once',helm:[0x1db9,0x702f],hands:[0x13c6,0x702b],j:[['HealingIncrease',6],['WaterProtection',95],['PhysicalProtection',6],['PermPoisonImmunity',6]]}}};
for(const c in CLASSES)MIXES[c]??=c==='Thief'?MIXES.Mage:MIXES.Ranger;
const holy=()=>C().metal?(B[0x2b68]?{waist:{o:0x2b68,mat:0xc51c}}:{arms:{o:0x1410,mat:0xc51c}}):B[0x2790]?{waist:{o:0x2790,mat:0xff17}}:{arms:{o:0x13c5,mat:0xff17}};      // a metal belt or arms for who can't wear leather
function mix(k){const m=MIXES[S.cls][k],c=S.slots.head,h=c&&base(c).hat&&!c.mat?clone(c):{o:0x1717,st:[C().main,12],...(noAr()?{}:{m:6})};h.under={o:m.helm[0],mat:m.helm[1]};
  return {...clone(S.slots),...jewels(m.j),head:h,feet:{o:0x1711,mat:0xff18},...(m.hands&&{hands:{o:m.hands[0],mat:m.hands[1]}}),...holy()}}
/* ---------- his stats and skills, laid out like the game's .editcharacter window ---------- */
const SKLABEL={2:'Animal Lore',3:'Item Identification',4:'Arms Lore',15:'Discordance (Enticement)'};
const numBox=(id,min,max,step,get,put)=>el('input',{id,type:'number',min,max,step,inputMode:step<1?'decimal':'numeric',onfocus:e=>e.target.select(),onchange:e=>{
  const x=e.target.value===''?NaN:+e.target.value,v=Number.isFinite(x)?Math.max(min,Math.min(max,Math.round(x/step)*step)):get(),n=step<1?round1(v):v;
  if(n!==get()){remember();put(n)}e.target.value=n;render()}});
function buildChar(){                    // the boxes; made again only for another class or shard, so typing and Tab are left alone
  const core=coreOf(S.cls);
  $('stats').replaceChildren(...['str','dex','int'].map(s=>el('label',{for:'c-'+s},el('span',{},s[0].toUpperCase()+s.slice(1)),numBox('c-'+s,10,300,1,()=>S.base[s],v=>{S.base={...S.base,[s]:v}}),el('small',{id:'n-'+s}))));
  const every=C().skills==='all';$('sk-t').textContent=(every?'Every skill counts for a '+S.cls+'.':'The eight '+S.cls+' skills are in bold.')+' 0 to 150, tenths allowed.';$('sk-max').textContent=every?'All skills 150':S.cls+' skills 150, all others 0';
  $('skills').replaceChildren(...skillIds().map(i=>el('label',{class:'sk'+(core.includes(i)?' core':''),for:'k-'+i},el('span',{},SKLABEL[i]||skillName(i)),numBox('k-'+i,0,150,.1,()=>S.skills[i]||0,v=>{S.skills={...S.skills,[i]:v}}),el('small',{id:'g-'+i}))))}
function drawChar(w,t){
  const put=(id,v)=>{if(ROOT.activeElement!==$(id)||+$(id).value!==v)$(id).value=v};
  for(const s of['str','dex','int']){put('c-'+s,S.base[s]);const b=t[s+'Bonus'];$('n-'+s).textContent=b?(b>0?'+':'')+b+' gear = '+t[s]:''}
  for(const i of skillIds()){const own=S.skills[i]||0,rs=Object.values(w).filter(r=>r.props.skilladv===i),sum=rs.reduce((a,r)=>a+r.props.skilladvamount,0),g=t.skills[i]||0;put('k-'+i,own);
    $('g-'+i).textContent=!rs.length?'':g?'+'+g+' gear = '+round1(own+g)+(g<sum?' (of +'+sum+')':''):'+'+sum+' gear does nothing, it stops at '+Math.max(...rs.map(ceil))}
  const c=classLevel(S.skills,t.skills),k=c.lv+1,share=c.all?Math.floor(c.pts/c.all*1000)/10:0;
  $('lvl').textContent=c.lv?S.cls+', level '+c.lv:'Not a '+S.cls+' with these skills';$('lvl').className='lvl'+(c.lv?'':' no');
  $('lvl-t').textContent=C().skills==='all'?c.pts+' points in all '+c.n+' skills. '+(c.lv>=6?'That is the highest level.':'Level '+k+' needs '+(75+15*(k-1))*c.n+' points.'):c.pts+' points in the eight '+S.cls+' skills, '+share+'% of all your skill points. '+(c.lv>=6?'That is the highest level.':'Level '+k+' needs '+(75+15*(k-1))*c.n+' points and '+(7.5+k-1)*c.n+'%.')}
function drawGoals(t){
  const of=k=>{const w={},s=mix(k);for(const [n] of SLOTS)if(s[n])w[n]=finish(s[n]);return totals(w)},c=[t,of('four'),of('ten')];
  $('goal-t').textContent='No. Only jewelry goes up to 95%, each jewel holds one protection, and you have four jewelry slots. Without a jewel you get at most Fire 85, '+(C().metal?'and 65 in the other five.':'Holy 75 and 65 in the other four.');
  $('ghead').replaceChildren(el('tr',{},el('th',{scope:'col'},''),['Now',MIXES[S.cls].four.t,MIXES[S.cls].ten.t].map(x=>el('th',{scope:'col'},x))));
  const show=(k,v)=>k==='freeaction'?(v?'Yes':'No'):v+(['poison','physical','healing'].includes(k)?'':'%');
  $('gbody').replaceChildren(...GOALS.map(([n,k,g])=>el('tr',{},el('th',{scope:'row'},n),c.map(x=>el('td',{class:x.p[k]>=g?'ok':''},show(k,x.p[k])+(x.p[k]>=g?' ✓':''))))),
    ...[[STAT[C().main]+', no buffs',C().main],['AR, no buffs','ar']].map(([n,k])=>el('tr',{},el('th',{scope:'row'},n),c.map(x=>el('td',{},String(x[k]))))),
    el('tr',{},el('td',{},''),el('td',{},''),['four','ten'].map(k=>el('td',{},el('button',{id:'mix-'+k,'aria-label':'Put it on: '+MIXES[S.cls][k].t,onclick:()=>{remember();S.slots=mix(k);open=null;draft=null;render('mix-'+k)}},'Put it on')))))}

/* ---------- the best suit: tries every piece this class can get on this shard, slot by slot, until nothing gets better ----------
   Every class has its own first aim (AIM); only after that come the protections, in the order of WANT, and then armour. */
const WANT=[['freeaction',1,15],['poison',6,14],['fire',95,13],['water',95,12],['physical',6,11],['healing',6,10.5],['holy',95,10],['necro',95,10],['air',95,10],['earth',95,10]];
const REST=' Then Free Action, poison, the elements, physical and healing, then armour.';
const BEST={bow:'Weapon damage over time first, which means DEX.'+REST,mage:'Magic efficiency first, because it raises every spell, then INT.'+REST,bard:'Bardic efficiency first, because it raises every verse, then DEX.'+REST,craft:'STR first, for what you can carry and your hit points, and a pickaxe that brings home more ore.'+REST,
 fight:'How much damage you deal before you fall: your weapon, STR (damage and hit points), DEX (faster swings), and what your armour, shield and physical protection take off each blow.'+REST};
const avgDice=s=>{const m=/(\d+)d(\d+)(?:\+(\d+))?/.exec(s);return m?m[1]*(+m[2]+1)/2+(+m[3]||0):0};
const KIND=()=>C().kind;
function blow(t,w){                      // what is left of a blow of 100 after his parry, armour and physical protection
  const p=w.shield?Math.min(1,((S.skills[5]||0)+(t.skills[5]||0))*(1+.25*t.level)/750)*(Math.floor(w.shield.ar)+w.shield.ar_mod)/200:0;
  return Math.max(.05,1-p-.05*Math.sqrt(Math.max(0,t.ar)/5))*(1-.05*Math.min(19,t.p.physical))}
const AIM={mage:t=>t.p.magicefficiency*1e7+t.int*1e4,bard:(t,w)=>t.p.bardicefficiency*1e7+t.dex*1e4+dps(t,w)*10,craft:(t,w)=>t.str*1e4+(w.weapon&&w.weapon.props.MiningBonus||0)*1e5,
 bow:(t,w)=>{const r=w.weapon,b=r&&B[r.o];return t.dex*1e4+(b?(avgDice(b.dm)+r.dmg_mod)*b.sp*(t.dex+100)*10:0)+(S.cls==='Mystic Archer'?t.p.magicefficiency*40:0)},
 fight:(t,w)=>65000*Math.log((dps(t,w)||.001)*t.str/blow(t,w))+(CASTS.includes(S.cls)?t.p.magicefficiency*40:0)};
const worth=(t,w)=>AIM[KIND()](t,w)+WANT.reduce((s,[k,g,v])=>s+Math.min(1,t.p[k]/g)*v*50,0)+t.ar*10+t.dex*.5;
const print=r=>JSON.stringify([r.b==='shield'||r.b==='buckler',Math.floor(r.ar),r.cv,r.ar_mod,r.dmg_mod,Object.entries(r.props).filter(e=>!/^(EnchantColor|IsGMItem|Enchanted)$/.test(e[0])).sort(),B[r.o].sp,B[r.o].dm,B[r.o].l1,B[r.o].sp&&LOOT[shard].data.base[r.o],D.mg.includes(r.g)]);      // two pieces with the same print do the same
function bestSuit(){
  const stats=[C().main,...(KIND()==='fight'?['dex']:[])].filter(q=>!noStat().includes(q)),m=noAr()?{}:{m:6},like=[S.slots,DEFAULT().slots],fine=p=>{clean(p);const r=finish(p);return barred(r).length?null:[p,r]},P=[null,...ELEM.map(q=>[q,95]),['FreeAction',1],...PERM.map(q=>[q,6])],opts={};
  const once=L=>{const seen=new Set();return L.filter(([,r])=>{const k=print(r);return !seen.has(k)&&seen.add(k)})},all=Object.values(B).filter(b=>!b.nl&&mine(b)&&!noType().includes(b.b));
  for(const [s] of SLOTS){
    const rank=b=>{const i=like.findIndex(l=>l[s]&&l[s].o===b.o);return i<0?9:i};           // equal pieces: the one he already has
    const L=all.filter(b=>b.s===s).sort((a,b)=>rank(a)-rank(b)||(b.c.Enchanted==='Stygian')-(a.c.Enchanted==='Stygian')||a.o-b.o),o=[];
    for(const b of L){const k=b.en,add=p=>{const f=fine({o:b.o,...p});if(f)o.push(f)};
      if(k)for(const q of stats){const st=[q,12];
        if(k===5)for(const x of P)add({...m,st,...(x&&{pr:x})});else if(k===4)add({...m,st});else if(k===2)add({ar:6*arStep(),st});else if(k===3)add({ar:30,st});else if(k===1)add({dm:30,st})}
      else add({});
      if(b.mt)for(const x of D.mats)if(x.t===b.mt)add({mat:x.o})}
    opts[s]=once(o)}
  const helms=once(all.filter(h=>h.helm&&!h.u).flatMap(h=>D.mats.filter(x=>x.t===h.mt).map(x=>fine({o:h.o,mat:x.o}))).filter(Boolean)).map(x=>x[0]);
  opts.head=once([...opts.head,...opts.head.filter(([p])=>B[p.o].hat&&!p.mat).flatMap(([p])=>helms.map(u=>fine({...clone(p),under:{...u}}))).filter(f=>f&&f[0].under)]);      // every hat over every helm
  const climb=skip=>{const w={},sl={};let now=-1e99;
    for(let i=0,go=1;go&&i<6;i++){go=0;
      for(const [s] of SLOTS)if(!skip(s))for(const [p,r] of opts[s]){if(skip(s,p))continue;const old=w[s];w[s]=r;const v=worth(totals(w),w);if(v>now+1e-6){now=v;sl[s]=p;go=1}else if(old)w[s]=old;else delete w[s]}}
    return[now,sl]};
  let top=climb(s=>s==='shield');
  if(canShield()){const b=climb((s,p)=>s==='weapon'&&twoHands(p));if(b[0]>top[0])top=b}      // one hand and a shield, or both hands on the weapon
  return Object.fromEntries(SLOTS.map(([s])=>[s,top[1][s]?clone(top[1][s]):null]))}

/* ---------- the squares beside the paperdoll, in the client's own order and places; plate legs (top left) are ours, the client has no square for them ---------- */
const LEFT=['plegs','head','ears','neck','ring','wrist','over','hand1','hand2','talisman'],RIGHT=['robe','hands','chest','shirt','arms','legs','kilt','cloak','waist','feet'];
const SQNAME={hand1:'One-handed',hand2:'Two-handed',talisman:'Talisman'};
let W={},popFor=null;
const slotOf=k=>k==='hand2'&&canShield()&&!twoHands(S.slots.weapon)?'shield':k==='hand1'||k==='hand2'?'weapon':k==='talisman'?null:k;
const inSquare=k=>{if(k==='talisman')return null;if(k!=='hand1'&&k!=='hand2')return W[k];if(k==='hand2'&&W.shield)return W.shield;const r=W.weapon;return r&&!!B[r.o].l1===(k==='hand1')?r:null};
const slotName=k=>k==='hand2'&&canShield()?'Two-handed, or your shield':SQNAME[k]||k==='weapon'&&C().gun+' (2)'||SLOTS.find(s=>s[0]===k).slice(1).reverse().join(' (')+')';
function buildSquares(){
  const add=(k,x,y)=>$('box').append(el('button',{class:'sq',id:'sq-'+k,style:`left:${x}px;top:${y}px`,onmouseenter:()=>showPop(k),onmouseleave:hidePop,onfocus:()=>showPop(k),onblur:hidePop,
    onclick:()=>{if(matchMedia('(hover:hover)').matches)goTo(k);else showPop(k)}},el('canvas',{width:19,height:20})));
  LEFT.forEach((k,i)=>add(k,2,46+21*i));RIGHT.forEach((k,i)=>add(k,166,46+21*i))}
function goTo(k){const s=slotOf(k);if(!s)return;hidePop();open=s;draft=S.slots[s]?clone(S.slots[s]):null;render('row-'+s);$('row-'+s).scrollIntoView({block:'center'})}
function drawSquares(){for(const k of[...LEFT,...RIGHT]){const b=$('sq-'+k),q=b.firstChild.getContext('2d'),r=inSquare(k);
  q.clearRect(0,0,19,20);q.drawImage(ART.img.square,0,0);q.drawImage(ART.img.edge,0,0);
  if(r){const c=pic(r.g,r.color,1).c,w=Math.min(18,c.width),h=Math.min(18,c.height);q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(c,9-(w>>1),9-(h>>1),w,h)}
  b.setAttribute('aria-label',slotName(k)+': '+(r?r.name:'nothing'))}
  if(popFor)showPop(popFor)}
function showPop(k){
  const r=inSquare(k),p=$('pop'),kids=[],touch=!matchMedia('(hover:hover)').matches;popFor=k;
  for(const b of ROOT.querySelectorAll('.sq.on'))b.classList.remove('on');$('sq-'+k).classList.add('on');
  if(r){const c=pic(r.g,r.color,1).c,z=Math.min(3,240/c.width,170/c.height),v=el('canvas',{width:c.width,height:c.height,style:`width:${Math.round(c.width*z)}px`});v.getContext('2d').drawImage(c,0,0);kids.push(v)}
  kids.push(el('div',{class:'at'},slotName(k)),el('div',{class:'t'},r?r.name:'Nothing'));
  if(r)kids.push(el('ul',{},lineList(r).map(t=>el('li',{},t))),r.helm?el('div',{class:'at'},'Over: '+r.helm):null,el('div',{class:'at'},oddsText(S.slots[slotOf(k)])));
  if(slotOf(k))kids.push(touch?el('button',{onpointerdown:e=>{e.preventDefault();goTo(k)}},'Change this'):el('div',{class:'tip'},'Click the square to change it'));
  p.replaceChildren(...kids.filter(Boolean));p.hidden=false;
  const d=$('box').getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight,vw=document.documentElement.clientWidth;
  let x=d.left-w-14,y=d.top;                                     // left of him; without room there, to his right; on a phone, under him
  if(x<8)x=d.right+12;if(x+w>vw-8){x=Math.max(8,(vw-w)/2);y=d.bottom+6}
  if(y+h>innerHeight-8&&y===d.top)y=Math.max(8,innerHeight-8-h);
  const H=HOST.getBoundingClientRect();p.style.left=x-H.left+'px';p.style.top=y-H.top+'px'}
function hidePop(){popFor=null;$('pop').hidden=true;for(const b of ROOT.querySelectorAll('.sq.on'))b.classList.remove('on')}
addEventListener('keydown',e=>{if(e.key==='Escape')hidePop()});

/* ---------- the editor ---------- */
const opt=(v,t,cur,dis)=>el('option',{value:String(v),textContent:t,selected:String(v)===String(cur??''),disabled:!!dis});
const grp=(l,o)=>o.length?el('optgroup',{label:l},o):null;
const pick=(id,label,cur,kids,fn,x={})=>el('label',{class:x.wide?'wide':'',for:id},label,el('select',{id,disabled:!!x.off,onchange:e=>{fn(e.target.value);changed(id)}},kids));
function bases(slot,f){
  const L=Object.values(B).filter(b=>(b.s===slot||slot==='weapon'&&b.s==='shield'&&!canShield())&&!b.nl&&mine(b)&&(!f||f(b))),c=C(),G=c.guns,by={},cnt={};
  const lab=b=>{let t=(b.c.Enchanted?b.c.Enchanted+' ':'')+(b.u||b.n);const n=cnt[t]=(cnt[t]||0)+1;if(n>1)t+=' (look '+n+')';return t+(b.ar?' · AR '+b.ar:'')+(b.sp?' · speed '+b.sp+' · '+b.dm:'')};
  L.sort((a,b)=>(a.u||a.n).localeCompare(b.u||b.n)||a.o-b.o);
  for(const b of L){const k=b.b&&noType().includes(b.b)||onShard(c.noItem).includes(b.o)||onShard(c.noItem).includes(b.g)?'Not for a '+S.cls:b.u?'Unique pieces':b.en===3?'Shields':b.en===1?(b.c.Enchanted||'Plain')+' '+G:b.en===4?'Clothing':b.en===5?'Jewelry':'Armour';(by[k]??=[]).push([b,lab(b)])}
  return ['Stygian '+G,'Swift '+G,'Mystical '+G,'Plain '+G,'Shields','Clothing','Jewelry','Armour','Unique pieces','Not for a '+S.cls].map(k=>by[k]&&[k,by[k]]).filter(Boolean)}
function fields(p,pre){                 // one row of choices for one piece
  const b=base(p),k=b.en,o=[],c=C(),no=' (not for a '+S.cls+')',id=n=>pre+n,both='Two endings can\'t go together';
  if(b.mt)o.push(pick(id('mat'),'Where it comes from',p.mat,[opt('','Loot',p.mat??''),grp('Crafted in',D.mats.filter(m=>m.t===b.mt).map(m=>opt(m.o,matText(m),p.mat)))],v=>{delete p.q;delete p.fx;if(v)p.mat=+v;else delete p.mat},{wide:pre==='e-'}));
  if(p.q){o.push(pick(id('q'),'How well it is made','1',[opt('1','Quality '+p.q+', as you have it','1'),opt('','Exceptional, by a level 6 Crafter','1')],v=>{if(!v){delete p.q;delete p.fx}}))}
  if(p.mat||!k)return o;
  if(k===3)o.push(pick(id('ar'),'Ending (armour)',p.ar,[opt('','None',p.ar??''),...[5,10,15,20,25,30].map(v=>opt(v,(D.mod.ar.l[v/5]||'No name')+' (+'+v+')',p.ar))],v=>v?p.ar=+v:delete p.ar));
  if(k===1||k===2){
    const T=table(p),blockEnd=!!(p.ar||p.dm),G=kd=>Object.entries(T).filter(e=>e[1].k===kd).map(([n,h])=>opt(n,h.n+(h.sp?' ('+h.sp+')':h.ty?' ('+h.ty+')':'')+(h.p===2&&blockEnd?' – no, it already has an ending':''),p.hit&&p.hit.n,h.p===2&&blockEnd));
    o.push(pick(id('hit'),k===1?'Hit effect':'Effect when you are hit',p.hit&&p.hit.n,[opt('','None',p.hit?'x':''),grp(k===1?'Slayers':'Hunters',G(k===1?'Slayer':'RaceResistant')),grp('Spells',G('Spell')),grp('Effects',G('Effect')),grp('Greater effects',G('Greater'))].filter(Boolean),v=>{if(!v){delete p.hit;return}const h=T[v];p.hit={n:v};if(h.k==='Spell'){p.hit.c=8;p.hit.ch=50}else if(h.cp)p.hit.v=hitVals(h,k).slice(-1)[0]}));
    if(p.hit){const h=T[p.hit.n];
      if(h.k==='Spell'){o.push(pick(id('circ'),'Spell circle',p.hit.c,[1,2,3,4,5,6,7,8,9,10].map(v=>opt(v,'Circle '+v,p.hit.c)),v=>p.hit.c=+v));
        o.push(pick(id('chance'),'Chance to cast',p.hit.ch,[5,10,15,20,25,30,35,40,45,50,55,60,66,70,77,80,88,90,99,100].map(v=>opt(v,v+'%',p.hit.ch)),v=>p.hit.ch=+v))}
      else if(h.cp)o.push(pick(id('val'),h.cp==='ChanceOfEffect'?'Chance':h.cp==='Poisonlvl'?'Poison level':'Power',p.hit.v,hitVals(h,k).map(v=>opt(v,h.cp==='ChanceOfEffect'?v+'%':v,p.hit.v)),v=>p.hit.v=+v))}
    const key=k===1?'dm':'ar',m=D.mod[k===1?'dmg':'ar'],off=ending(p),arOpt=v=>opt(v,(m.l[Math.floor(v/5)]||'No name')+' (+'+v+')',p[key]);
    o.push(pick(id(key),off?'Ending – no, "'+T[p.hit.n].n+'" is already one':k===1?'Ending (damage)':'Ending (armour)',p[key],[opt('','None',p[key]??''),...(k===2&&arStep()===1?[grp('What drops now',[1,2,3,4,5,6].map(arOpt)),grp('Older pieces',[10,15,20,25,30].map(arOpt))]:[1,2,3,4,5,6].map(i=>arOpt(i*5)))],v=>v?p[key]=+v:delete p[key],{off}))}
  if(k===5){
    o.push(pick(id('pr'),'Protection',p.pr&&p.pr[0],[opt('','None',p.pr?'x':''),grp('Elements',ELEM.map(q=>opt(q,PLABEL[q],p.pr&&p.pr[0]))),grp('Always on',['FreeAction',...PERM].map(q=>opt(q,PLABEL[q],p.pr&&p.pr[0]))),grp('With charges',CHARGE.map(q=>opt(q,PLABEL[q],p.pr&&p.pr[0])))],v=>v?p.pr=[v,levels(v).slice(-1)[0]]:delete p.pr));
    if(p.pr){const q=p.pr[0],m=D.mod[q];o.push(pick(id('prl'),'Protection level',p.pr[1],levels(q).map((v,i)=>opt(v,(m.n||m.l[i+1])+(q==='FreeAction'?'':' ('+v+(ELEM.includes(q)?'%':CHARGE.includes(q)?' charges':'')+')'),p.pr[1])),v=>p.pr[1]=+v))}}
  if(k===4||k===5)o.push(pick(id('m'),'Metal prefix (AR)'+(noAr()?no:''),p.m,[opt('','None',p.m??''),...[1,2,3,4,5,6].map(i=>opt(i,D.mod.ArBonus.l[i]+' (+'+i+')',p.m))],v=>v?p.m=+v:delete p.m));
  const cur=p.st?p.st[0]:p.sk?'s'+p.sk[0]:'',sk=k===1?[]:k===2?[21,26]:k===3?SHSK:Object.keys(D.mod).filter(x=>x.startsWith('sk')).map(x=>+x.slice(2));
  const so=ok=>sk.filter(i=>skillOk(i)===ok).sort((a,b)=>skillName(a).localeCompare(skillName(b))).map(i=>opt('s'+i,skillName(i)+(ok?'':no),cur));
  o.push(pick(id('st'),k===1?'Stat':'Stat or skill (one of them)',cur,[opt('','None',cur),grp('Stats',['dex','int','str'].map(s=>opt(s,STAT[s]+(noStat().includes(s)?no:''),cur))),grp('Skills a '+S.cls+' can wear',so(true)),grp('Skills not for a '+S.cls,so(false))].filter(Boolean),v=>{delete p.sk;delete p.st;if(v[0]==='s'&&v!=='str')p.sk=[+v.slice(1),k===3?15:6];else if(v)p.st=[v,12]}));
  if(p.st)o.push(pick(id('stl'),'Prefix',p.st[1],[1,2,3,4,5,6].map(i=>opt(i*2,D.mod[p.st[0]].l[i]+' (+'+i*2+' '+STAT[p.st[0]]+')',p.st[1])),v=>p.st[1]=+v));
  if(p.sk)o.push(pick(id('skl'),'Prefix',p.sk[1],(k===3?SHAMT:k===2?[1,2,3,4,5,6]:[1,2,3,4,5,6,10]).map(i=>opt(i,(D.mod['sk'+p.sk[0]].l[k===3?shName(i):i]||'No name')+' (+'+i+')',p.sk[1])),v=>p.sk[1]=+v));
  const hoff=(k===4||k===5)&&!p.st;
  o.push(pick(id('hp'),hoff?'Durability – only next to a stat':'Durability',p.hp,[opt('','None',p.hp??''),...[1,2,3,4,5,6].map(i=>opt(i*5,(D.mod.maxhp.l[hpIndex(i*5)]||'No name')+' (+'+i*5+')',p.hp))],v=>v?p.hp=+v:delete p.hp,{off:hoff}));
  if(k===4&&(p.st||p.sk)&&!p.m&&!b.c.EnchantColor)o.push(el('label',{for:id('hue')},'Colour number (random in the game, 1 to 1169)',el('input',{id:id('hue'),type:'number',min:1,max:1169,value:p.hue||autoHue(p),style:'width:100%',onchange:e=>{delete p.col;p.hue=Math.max(1,Math.min(1169,Math.round(+e.target.value)||1));changed(id('hue'))}})));
  return o}
function hitVals(h,k){const m=h.m||1;if(h.cp==='Poisonlvl')return k===1?[1,2,3,4]:[1,2,3,4,5,6];const o=[];for(let i=1;i<=16;i++){const v=Math.round(i*m);if(h.cp==='ChanceOfEffect'&&v>100)break;o.push(v)}return o}
function matText(m){const o=[];for(const k in m.c)o.push(k==='DefaultDex'?'takes away '+m.c[k]+' DEX loss':k==='MagicPenalty'?'efficiency +'+-m.c[k]+'%':(PLABEL[k]||k.replace(/([a-z])([A-Z])/g,'$1 $2')).replace(/ \(.*/,'')+' '+m.c[k]);return m.n+(o.length?' ('+o.join(', ')+')':'')}
function editor(slot){
  const box=el('div',{class:'ed'}),p=draft,cur=S.slots[slot];
  if(p){const w=why(slot,p);if(w.length)box.append(el('div',{class:'warn',role:'alert'},el('b',{},'You can\'t wear this'),w.join(' ')+' You keep '+(cur?finish(cur).name:'this slot empty')+'.',el('div',{style:'margin-top:4px'},'You made: '+finish(p).name)))}
  const g=el('div',{class:'grid'}),L=bases(slot,null);
  g.append(pick('e-o','Piece',p?p.o:'',[opt('','Nothing',p?'x':''),...L.map(([k,a])=>grp(k,a.map(([b,t])=>opt(b.o,t,p&&p.o))))],v=>{if(!v){draft=null;return}draft={...(draft||{}),o:+v};delete draft.hue;delete draft.col;clean(draft)},{wide:true}));
  if(p){g.append(...fields(p,'e-'));
    const b=base(p);box.append(g);
    if(b.hat){
      box.append(el('label',{class:'tick',for:'e-fort'},el('input',{type:'checkbox',id:'e-fort',checked:!!p.under,onchange:e=>{if(e.target.checked)p.under=noType().includes('chainmail')?{o:0x1db9,mat:0x702f}:{o:0x13bb,mat:0xc529};else delete p.under;changed('e-fort')}}),'Fortified: this hat is sewn over a helm'));
      if(p.under){const u=p.under,h=el('div',{class:'grid'});
        h.append(pick('u-o','Helm under it',u.o,bases('head',x=>x.helm).map(([k,a])=>grp(k,a.map(([x,t])=>opt(x.o,t,u.o)))),v=>{u.o=+v}));
        h.append(...fields(u,'u-'));box.append(h,el('p',{class:'why'},'The hat gives the look, the name and its bonuses. The helm keeps its protections, and its armour counts double.'))}}
    if(p.mat)box.append(el('p',{class:'why'},'A crafted piece takes no prefix or suffix. '+(p.q?'Its armour is worked out from the quality it has.':'Its armour is worked out for an exceptional piece by a level 6 Crafter.')));
    if(!b.en)box.append(el('p',{class:'why'},'A unique piece always drops exactly like this. It takes no prefix or suffix.'));
    if(b.en===3)box.append(el('p',{class:'why'},'A shield adds armour with your Parrying: at 150, three quarters of its own number.'));
    box.append(oddsBox(p));
  }else box.append(g);
  box.append(el('div',{class:'acts'},el('button',{id:'e-done',onclick:()=>{open=null;draft=null;render()}},'Close')));
  return box}
function changed(id){
  if(draft)clean(draft);
  const bad=draft&&why(open,draft).length;
  if(!bad&&JSON.stringify(draft)!==JSON.stringify(S.slots[open])){remember();S.slots[open]=draft?clone(draft):null}
  render(id)}
function remember(){past.push(JSON.stringify(S));if(past.length>200)past.shift()}

/* ---------- how often a piece drops: the shard's own loot rolls (odds.js), followed through every branch that can still give exactly this piece ---------- */
const FREE=new Set(['HitWithSpell','SlayType','ProtectedType','OnHitScript','WeapAdv','isRare','isUncommon','isLegendary','isRareProt','isUncommonProt','Undyeable','ShieldAdv']),STOP={};
const oddsKept=new Map();
function rollOdds(b,want,lv){             // the chance that one magic piece of this type at this loot level comes out as wanted
  const L=LOOT[shard],d=L.data,way=[];let at=0,p=1,got;
  const go=w=>{let k;if(at<way.length)k=way[at].i;else{k=w.findIndex(x=>x>0);way.push({i:k,w})}p*=way[at].w[k];at++;return k};     // take one branch; the others come in later rounds
  const U=(lo,hi)=>({u:1,lo,hi,add:0,mul:1}),v=x=>{if(x&&x.u){const n=x.hi-x.lo+1;x.lo=x.hi=x.lo+go(Array(n).fill(1/n));return x.lo+x.add}return x};
  const cut=(x,c)=>{const n=x.hi-x.lo+1,y=Math.max(0,Math.min(n,c-x.add-x.lo));if(go([y/n,(n-y)/n])===0){x.hi=x.lo+y-1;return true}x.lo+=y;return false};      // is x below the whole number c?
  const lt=(a,c)=>a&&a.u&&!(c&&c.u)?cut(a,Math.ceil(c)):v(a)<v(c),le=(a,c)=>a&&a.u&&!(c&&c.u)?cut(a,Math.floor(c)+1):v(a)<=v(c),cfg=o=>new Proxy(o,{});
  const set=(k,x)=>{if(FREE.has(k))return;x=v(x);if(k==='hp'||k==='hitscript'||k==='OnHitscriptNumber'&&0)return;if(want[k]!==x)throw STOP;got.add(k)};
  const ids=(o,key,t)=>Object.keys(o).filter(k=>o[k][key]===t&&!(key==='hitscripttype'&&k==='36')).map(Number);       // 36 is rolled again by the shard
  const G={magiclevel:lv,hitscriptcfg:d.hit,onhitcfg:d.onhit,availspells:ids(d.hit,'hitscripttype','Spell'),availeffects:ids(d.hit,'hitscripttype','Effect'),availgreaters:ids(d.hit,'hitscripttype','Greater'),availspellonhit:ids(d.onhit,'onhitscripttype','Spell'),availeffectonhit:ids(d.onhit,'onhitscripttype','Effect'),availgreateronhit:ids(d.onhit,'onhitscripttype','Greater')};
  const H={v,is:x=>{x=v(x);return !!x},lt,le,gt:(a,c)=>!le(a,c),ge:(a,c)=>!lt(a,c),eq:(a,c)=>v(a)===v(c),ne:(a,c)=>v(a)!==v(c),
    add:(a,c)=>a&&a.u&&typeof c==='number'?(a.add+=c,a):v(a)+v(c),sub:(a,c)=>v(a)-v(c),mul:(a,c)=>v(a)*v(c),div:(a,c)=>{a=v(a);c=v(c);const q=a/c;return Number.isInteger(a)&&Number.isInteger(c)?Math.trunc(q):q},
    at:(o,i)=>{i=v(i);return Array.isArray(o)?o[i-1]:o[i]},get:(o,k)=>o===ITEM?k==='attribute'?d.base[b.o]||'':undefined:(o||{})[k],mem:set};
  const ITEM={},Bi={random:n=>U(0,v(n)-1),randomint:n=>U(0,v(n)-1),randomdicestr:t=>U(1,+String(t).slice(2)),cint:x=>x==null?0:Math.trunc(Number(v(x))||0),len:a=>a.length,lower:t=>String(t).toLowerCase(),
    getobjproperty:(i,k)=>b.c[k],setobjproperty:(i,k,x)=>set(k,x),getskillidbyattributeid:a=>d.attr[String(a).toLowerCase()],readconfigfile:()=>0};
  const F=L.rolls(G,Bi,H),start=F[{1:'applyweaponmodnew',2:'applyarmourmodnew',3:'applyshieldmodnew',4:'applyclothingmodnew',5:'applymiscmodnew',6:'applymiscskillmod'}[b.en]],need=Object.keys(want).length;
  let sum=0;
  for(let n=0;n<400000;n++){
    at=0;p=1;got=new Set();
    try{b.en===1||b.en===5?start(ITEM,ITEM):b.en===6?start(ITEM):start(ITEM,ITEM);if(got.size===need)sum+=p}catch(e){if(e!==STOP)throw e}
    way.length=at;for(let q;q=way[way.length-1];){do q.i++;while(q.i<q.w.length&&!(q.w[q.i]>0));if(q.i<q.w.length)break;way.pop()}
    if(!way.length)return sum}
  throw Error('too many branches')}
function oddsOf(p){                       // {kind, lv:[chance per loot level], best level, one in N, the monster it comes from most often}
  const b=base(p),key=shard+JSON.stringify([p.o,p.mat,p.hit,p.dm,p.ar,p.m,p.pr,p.st,p.sk,p.hp]);if(oddsKept.has(key))return oddsKept.get(key);
  const from=f=>{const x=LOOT[shard].data,L=x.drop[p.o]||[];let m=null;for(let i=0;i<L.length;i+=3){const c=L[i]*f(x.lv[L[i+1]]);if(c>0&&(!m||c>m.c))m={c,n:x.nm[L[i+2]]}}return m};
  let o;const want={};
  if(p.mat)o={kind:'made'};
  else if(b.nl||!LOOT[shard].data.drop[p.o])o={kind:'none'};
  else if(!b.en||b.u)o={kind:'fixed',from:from(()=>1)};
  else{
    if(p.hit){const h=table(p)[p.hit.n];want[b.en===1?'HitscriptNumber':'OnHitscriptNumber']=+p.hit.n;if(h.k==='Spell'){want.EffectCircle=p.hit.c;want.ChanceOfEffect=p.hit.ch}else if(h.cp)want[h.cp]=p.hit.v}
    if(p.dm)want.dmg_mod=p.dm;if(p.ar)want.ar_mod=p.ar;if(p.hp)want.maxhp_mod=p.hp;if(p.m)want.ArBonus=p.m;if(p.pr)want[p.pr[0]]=p.pr[1];if(p.st)want[p.st[0]]=p.st[1];if(p.sk){want.skilladv=p.sk[0];want.skilladvamount=p.sk[1]}
    if(!Object.keys(want).length)o={kind:'plain',from:from(l=>1-l.reduce((a,x)=>a+x,0))};
    else{const lv=[0];for(let i=1;i<=11;i++)lv.push(rollOdds(b,want,i));const top=lv.indexOf(Math.max(...lv));o=lv[top]>0?{kind:'magic',lv,top,from:from(l=>l.reduce((a,x,i)=>a+x*lv[i],0))}:{kind:'never'}}}
  oddsKept.set(key,o);return o}
const nice=n=>{if(n<10)return String(+n.toFixed(1));for(const [z,t] of[[1e18,' quintillion'],[1e15,' quadrillion'],[1e12,' trillion'],[1e9,' billion'],[1e6,' million']])if(n>=z*.9995)return String(+(n/z).toPrecision(3))+t;return Math.round(+n.toPrecision(3)).toLocaleString('en-US')};
const oneIn=c=>c>=.9995?'every one':'1 in '+nice(1/c),kills=f=>f?(f.c>=1?'every kill':'1 in '+nice(1/f.c)+' kills')+' of '+f.n:'';
function oddsText(p){
  const o=oddsOf(p),t={made:'Crafted, it doesn\'t drop like this',none:'Not in today\'s loot',never:'Can\'t drop like this today',fixed:o.from?'Drops: '+kills(o.from):'In the loot list, but no placed monster has it',plain:o.from?'Plain, no magic. Drops: '+kills(o.from):'Plain, no magic'}[o.kind]||'Drops: '+oneIn(o.lv[o.top])+' at loot level '+o.top+(o.from?' · '+kills(o.from):'');
  return p.under?'The hat: '+t+'. The helm under it: '+(s=>s[0].toLowerCase()+s.slice(1))(oddsText(p.under)):t}
function oddsBox(p){
  const o=oddsOf(p);if(o.kind!=='magic')return el('div',{class:'odds'},el('b',{},oddsText(p)+'.'));
  return el('div',{class:'odds'},el('p',{},el('b',{},oddsText(p))),
    el('p',{class:'why'},'The first number counts magic drops of this exact piece ('+(base(p).u||base(p).n)+'): so many have to drop before one looks like this. The second counts kills of the monster that gives the best chance for it. Chests and paragons are not counted.'),
    el('details',{},el('summary',{},'At every loot level'),el('table',{},el('tr',{},el('th',{},'Loot level'),el('th',{},'Exactly like this')),o.lv.map((c,i)=>i?el('tr',{},el('td',{},String(i)),el('td',{},c?oneIn(c):'Never')):null))))}

/* ---------- drawing the page ---------- */
function render(focus){
  if(!ready)return;
  keep();
  if(!view){drawHome();return}
  drawPick();
  drawShard();
  const w=worn(),c=C(),mn=c.main,t=totals(w);W=w;drawDoll(w);drawSquares();drawProts(t);drawGoals(t);drawChar(w,t);const b=buffed(t,w);drawBuffs(b,w);
  const fig=(k,v,big,sub)=>el('div',{class:'fig'+(big?' big':'')},el('dt',{},k),el('dd',{},v,sub&&el('small',{},sub))),was=(now,v)=>now!==v&&v+' without buffs';
  $('figs').replaceChildren(fig(STAT[mn],String(b[mn]),1,was(b[mn],t[mn])),fig('From your gear',(t[mn+'Bonus']<0?'':'+')+t[mn+'Bonus']+' '+STAT[mn]),fig('Class',t.level?S.cls+' level '+t.level:'Not a '+S.cls),fig('Armour (AR)',String(b.ar),0,was(b.ar,t.ar)),...(shard==='beta'&&t.swing?[fig('Damage per second',dps(t,w,b).toFixed(0),0,'on a monster without armour'+(w.weapon.props.ChanceOfEffect||w.weapon.hitscript&&D.hit[w.weapon.props.HitscriptNumber].k==='Spell'?', without the spells it casts':'')+(dps(t,w).toFixed(0)!==dps(t,w,b).toFixed(0)?', '+dps(t,w).toFixed(0)+' without buffs':''))]:[]),fig('Swing with this '+c.gun.toLowerCase(),t.swing?b.swing.toFixed(2)+' s':'No '+c.gun.toLowerCase(),0,t.swing&&was(b.swing.toFixed(2),t.swing.toFixed(2))),...['str','int','dex'].filter(s=>s!==mn&&(S.base[s]||t[s+'Bonus'])).map(s=>fig(STAT[s],S.base[s]?String(b[s]):'+'+b[s],0,was(b[s],t[s]))),Object.values(t.skills).some(Boolean)?fig('Skills from your gear',Object.entries(t.skills).filter(e=>e[1]).map(([k,v])=>'+'+v+' '+skillName(k)).join(', ')):'');
  $('gear').replaceChildren(...SLOTS.filter(([s])=>s!=='shield'||canShield()||S.slots.shield).map(([s,l,n])=>{const r=w[s],o=open===s;
    return el('li',{class:o?'open':''},el('button',{class:'row',id:'row-'+s,'aria-expanded':String(o),onclick:()=>{open=o?null:s;draft=o||!S.slots[s]?null:clone(S.slots[s]);render('row-'+s)}},el('span',{class:'sl'},(s==='weapon'?c.gun:n)+' ('+(s==='weapon'&&r&&B[r.o].l1?1:l)+')'),el('span',{class:'nm'+(r?'':' none')},r?r.name:'Nothing',r?el('span',{class:'pr'},(r.helm?'Over: '+r.helm+' · ':'')+lines(r)):null,r?el('span',{class:'od'},oddsText(S.slots[s])):null),el('span',{class:'ch'},o?'Close':'Change')),o?editor(s):null)}));
  $('undo').disabled=!past.length;$('def').textContent=c.back;$('best').textContent='Best '+S.cls+' suit';$('best-t').hidden=S.best!==JSON.stringify(S.slots);$('best-t').textContent=BEST[c.kind];$('shrine').hidden=shard==='live';
  if(ROOT.activeElement!==$('name'))$('name').value=S.name;if(ROOT.activeElement!==$('note'))$('note').value=S.note;
  $('slayer').value=S.slayer;for(const c of $('bows').querySelectorAll('input'))c.checked=S.bows.includes(+c.value);
  $('save').textContent=S.id&&saved[S.id]?'Save changes':'Save suit';
  if(focus&&$(focus))$(focus).focus({preventScroll:true})}
function say(t,bad){$('say').textContent=t;$('say').className=bad?'bad':''}
const fact=(d,sh)=>[d.totals&&d.totals.level&&'Level '+d.totals.level,d.totals&&d.totals[CLASSES[d.cls].main]+' '+STAT[CLASSES[d.cls].main],d.totals&&'AR '+d.totals.ar,d.totals&&d.totals.buffed&&'buffed '+d.totals.buffed[CLASSES[d.cls].main]+' '+STAT[CLASSES[d.cls].main]+' and AR '+d.totals.buffed.ar].filter(Boolean).join(' · ');
const suitsOf=c=>Object.entries(saved).filter(([,d])=>CLASSES[d.cls]&&(!c||d.cls===c)).sort((a,b)=>String(b[1].at).localeCompare(String(a[1].at)));
const noSuits=t=>dbState==='wait'?'Looking for your saved suits…':dbState==='off'?'This browser does not let the page save suits.':t;
/* the row of buttons under the name: one per saved suit of this class; the one he wears is lit */
const flat=x=>x&&typeof x==='object'?Array.isArray(x)?x.map(flat):Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!=null).map(k=>[k,flat(x[k])])):x;
const mark=d=>JSON.stringify(flat({shard:d.shard||'beta',slots:d.slots,base:{...CLASSES[d.cls].base,...d.base},skills:d.skills||DEFAULT(d.cls).skills,buffs:[...(d.buffs||[])].sort(),name:String(d.name||'').trim(),note:d.note||''}));
function drawPick(){
  const L=view?suitsOf(S.cls):[],box=$('pick'),was=ROOT.activeElement&&box.contains(ROOT.activeElement)&&ROOT.activeElement.id;box.hidden=!L.length;if(!L.length)return;
  box.replaceChildren(el('span',{},'Change to:'),...L.map(([id,d])=>{const on=S.id===id,ch=on&&mark(S)!==mark(d),n=String(d.name||'No name');
    return el('button',{id:'pick-'+id,'aria-pressed':String(on),title:n+' · '+fact(d)+(ch?' · you changed it since you saved it, press to go back to the saved one':on?' · you are wearing this one':''),onclick:()=>{if(on&&!ch){say('You are already wearing '+n+'.');return}load(id)}},n+(ch?' (changed)':''))}));
  if(was&&$(was))$(was).focus({preventScroll:true})}
function drawSuits(){
  drawPick();
  const L=suitsOf(S.cls);
  $('suits').replaceChildren(...(L.length?L.map(([id,d])=>el('li',{},el('b',{},String(d.name||'No name')),el('div',{class:'d'},[fact(d),new Date(d.at).toLocaleString()].join(' · ')+(d.note?'\n'+d.note:'')),
    el('div',{class:'acts'},el('button',{onclick:()=>load(id)},S.id===id?'Change back to the saved one':'Change to this suit'),killing===id?el('button',{class:'go',onclick:()=>kill(id)},'Yes, delete it'):null,el('button',{onclick:()=>{killing=killing===id?null:id;drawSuits()}},killing===id?'Keep it':'Delete')))):
    [el('li',{class:'d'},noSuits('Nothing saved for this class yet. Dress your character, give the suit a name and press Save suit.'))]));
  if(!view&&ready)drawHome()}

/* ---------- the front page: one card per class ---------- */
const stateOf=c=>work[c]||(work[c]={S:DEFAULT(c),past:[]});
function stash(){if(view)work[view]={S,past}}
function drawHome(){
  const keep=[S,past];
  $('classes').replaceChildren(...Object.keys(CLASSES).map(c=>{
    S=stateOf(c).S;use(S.shard);const w=worn(),t=full(w),cv=el('canvas',{width:262,height:324});drawDoll(w,cv,false);const L=suitsOf(c);
    return el('div',{class:'card'},el('button',{class:'face',id:'go-'+c,'aria-label':'Dress the '+c,onclick:()=>go(c)},cv),el('div',{},el('h2',{},c),el('p',{class:'fact'},S.name+' · '+fact({cls:c,shard:S.shard,totals:t})),el('button',{class:'go',onclick:()=>go(c)},'Dress the '+c),
      el('ul',{class:'suits'},L.length?L.map(([id,d])=>el('li',{},el('b',{},String(d.name||'No name')),el('div',{class:'d'},fact(d)),el('div',{class:'acts'},el('button',{onclick:()=>load(id)},'Open')))):el('li',{class:'d'},noSuits('No saved '+c+' suits yet.')))))}));
  [S,past]=keep;}
/* the address follows the class, and the site opens a class by the address: #suits-mage */
const slug=c=>'suits-'+c.toLowerCase().replace(' ','-');
function settle(c){
  HOST.classList.toggle('open',!!c);document.getElementById('v-suits').classList.toggle('busy',!!c);
  const want=c?slug(c):'suit-builder';if(/^#suit/.test(location.hash)&&location.hash.slice(1)!==want)location.hash=want;scrollTo(0,0)}
window.openSuits=h=>{const c=Object.keys(CLASSES).find(c=>slug(c)===h)||null;if(ready&&c!==view)go(c)};
function go(c){
  stash();hidePop();view=c;open=null;draft=null;killing=null;
  if(c){({S,past}=stateOf(c));use(S.shard);lists();drawSuits()}
  $('home').hidden=!!c;for(const i of['edit','tools','home-b'])$(i).hidden=!c;$('title').textContent=c?c+' suit':'Choose your class';say('');render(c?null:'go-'+S.cls);settle(c)}
function lists(){                        // what depends on the class or the shard
  buildChar();
  const T=D.base.filter(b=>b.s==='weapon'&&mine(b)&&b.c.Enchanted==='Stygian'),g=C().gun.toLowerCase();
  if(!S.bows)S.bows=T.map(b=>b.o);
  $('test-t').textContent='Each ticked '+g+' is tested as Stygian of Devastation, and once more with the slayer below.';
  $('bows').replaceChildren(...T.map(b=>el('label',{class:'tick',for:'bow-'+b.o},el('input',{type:'checkbox',id:'bow-'+b.o,value:b.o,onchange:e=>{S.bows=S.bows.filter(x=>x!==b.o);if(e.target.checked)S.bows.push(b.o);keep()}}),b.n+' (speed '+b.sp+')'+(b.nl?', not in loot':''))));
  if(!D.hit[S.slayer]||D.hit[S.slayer].k!=='Slayer')S.slayer='24';
  $('slayer').replaceChildren(...Object.entries(D.hit).filter(h=>h[1].k==='Slayer').map(([n,h])=>opt(n,h.n+' ('+h.ty+')',S.slayer)))}
function load(id){const d=saved[id];if(!d||!CLASSES[d.cls])return;
  if(view!==d.cls)go(d.cls);
  const n={...DEFAULT(d.cls),alt:null,link:null,look:undefined,...clone({cls:d.cls,shard:d.shard||'beta',alt:d.alt||null,link:d.link||null,base:{...CLASSES[d.cls].base,...d.base},skills:d.skills||DEFAULT(d.cls).skills,look:d.look,name:d.name,note:d.note||'',slayer:d.slayer||'24',bows:d.bows||[],buffs:d.buffs||[],slots:d.slots||{}}),id};
  const tidy=(sl,sh)=>{for(const s in sl)if(sl[s]&&!DATA.beta.B[sl[s].o])sl[s]=null};tidy(n.slots,n.shard);if(n.alt)tidy(n.alt,n.shard==='live'?'beta':'live');
  remember();S=n;use(S.shard);open=null;draft=null;lists();render();drawSuits();say('You are wearing '+S.name+' now. Undo brings back what you had on.');scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
async function kill(id){killing=null;try{await db.doc('suits/'+id).delete();if(S.id===id)S.id=null;delete saved[id];say('Deleted.')}catch(e){say('Could not delete it. Try again.',1)}drawSuits();render()}
let busy=false;
async function save(fresh){
  if(busy)return;if(!db){say('This browser does not let the page save suits.',1);return}
  if(!S.name.trim()){say('Give the suit a name first.',1);$('name').focus();return}
  busy=true;const id=!fresh&&S.id||'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),w=worn(),t=full(w);
  if(fresh&&S.id&&saved[S.id]&&saved[S.id].name===S.name)S.name+=' (copy)';
  const doc=clone({v:2,cls:S.cls,shard:S.shard,alt:S.alt,link:S.link,base:S.base,skills:S.skills,look:S.look,name:S.name.trim(),note:S.note,slayer:S.slayer,bows:S.bows,buffs:buffIds(),slots:S.slots,items:Object.entries(w).map(([slot,r])=>({slot,objtype:hex(r.o),graphic:hex(r.g),color:r.color,name:r.name,ar_mod:r.ar_mod,dmg_mod:r.dmg_mod,maxhp_mod:r.maxhp_mod,hitscript:r.hitscript,material:r.material&&hex(r.material),quality:r.quality,props:r.props})),totals:t,at:new Date().toISOString()});
  say('Saving…');
  try{await db.doc('suits/'+id).set(doc);S.id=id;saved[id]=doc;say('Saved '+S.name+'. Its button is under the name.')}catch(e){say('Not saved: '+(e&&e.message||'try again')+'.',1)}
  busy=false;drawSuits();render()}

$('undo').onclick=()=>{if(past.length){say('');S=JSON.parse(past.pop());use(S.shard);lists();draft=open&&S.slots[open]?clone(S.slots[open]):null;render('undo')}};
$('save').onclick=()=>save(false);$('copy').onclick=()=>save(true);
$('def').onclick=()=>{remember();const d=DEFAULT();Object.assign(S,{name:/^Best [\w ]+ suit$/.test(S.name)?d.name:S.name,shard:d.shard,slots:d.slots,alt:null,link:null,base:d.base,skills:d.skills,look:d.look});use(S.shard);open=null;draft=null;lists();render('def')};
for(const k of['live','beta'])$('sh-'+k).onchange=()=>setShard(k);
$('home-b').onclick=()=>go(null);
$('to-skills').onclick=()=>{$('char').scrollIntoView();$('char-t').focus({preventScroll:true})};
$('sk-max').onclick=()=>{remember();S.skills=best(S.cls);render('sk-max')};
$('best').onclick=()=>{remember();const own=S.name===DEFAULT().name||/^Best [\w ]+ suit$/.test(S.name);S.slots=bestSuit();S.best=JSON.stringify(S.slots);if(own&&!S.id)S.name='Best '+S.cls+' suit';open=null;draft=null;render('best');say('You are wearing the best '+S.cls+' suit now. Undo brings your old gear back.')};
$('bare').onclick=()=>{remember();for(const [s] of SLOTS)S.slots[s]=null;open=null;draft=null;render('bare')};
$('norobe').onchange=()=>render();
$('name').oninput=e=>{S.name=e.target.value;keep();drawPick()};$('note').oninput=e=>{S.note=e.target.value;keep();drawPick()};
$('slayer').onchange=e=>{S.slayer=e.target.value;keep()};

/* ---------- nothing gets lost: every change is kept in this browser at once ---------- */
const KEEP='suit-builder-work',SAVED='suit-builder-saved',keptAt={},wrote={};let first={},keepT=0,draftT=0,drafting=false,lastKept='';
const plain=c=>JSON.stringify({...work[c].S,bows:null})===JSON.stringify({...DEFAULT(c),bows:null});
function whole(d,c){                       // a kept character, made whole again: missing fields filled, pieces that are gone taken off
  const b=DEFAULT(c),n={...b,alt:null,link:null,...clone(d),cls:c};n.base={...b.base,...n.base};n.skills??=b.skills;n.buffs??=[];if(!DATA[n.shard])n.shard='beta';
  const tidy=(sl,sh)=>{for(const s in sl||{})if(sl[s]&&!DATA.beta.B[sl[s].o])sl[s]=null};tidy(n.slots,n.shard);tidy(n.alt,n.shard==='live'?'beta':'live');return n}
function keepNow(){
  clearTimeout(keepT);if(!ready)return;stash();const out={};
  for(const c in work)if(work[c].past.length||!plain(c)){const j=JSON.stringify(work[c].S);if(j!==first[c]){keptAt[c]=new Date().toISOString();first[c]=j}out[c]={S:work[c].S,past:work[c].past.slice(-20),at:keptAt[c]||''}}
  const t=JSON.stringify({view,work:out});if(t===lastKept)return;lastKept=t;
  try{localStorage.setItem(KEEP,t)}catch(e){}}
const keep=()=>{clearTimeout(keepT);keepT=setTimeout(keepNow,250)};
addEventListener('pagehide',keepNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)keepNow()});

function connect(){
  try{saved=JSON.parse(localStorage.getItem(SAVED))||{};dbState='on'}catch(e){saved={};dbState='off'}
  const store=()=>localStorage.setItem(SAVED,JSON.stringify(saved));
  if(dbState==='on')db={doc:p=>{const id=p.split('/')[1];return{set:async d=>{const was=saved[id];saved[id]=d;try{store()}catch(e){if(was)saved[id]=was;else delete saved[id];throw Error('this browser has no room for it')}},delete:async()=>{delete saved[id];store()}}}};
  drawSuits();if(view)render()}
async function start(old){
  const J=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});
  try{const [beta,a]=await Promise.all([J(HERE+'data.json'),J(HERE+'art.json')]);ART=a;
    for(const [k,d] of[['beta',beta]])DATA[k]={D:d,B:Object.fromEntries(d.base.map(b=>[b.o,b])),M:Object.fromEntries(d.mats.map(m=>[m.o,m])),ramps:u16(d.h)}}catch(e){say('The pieces did not load. Reload the page.',1);return}
  use('beta');
  ART.img={};await Promise.all(['atlas','frame','prots','font','items','square','edge'].map(k=>{const i=new Image();i.src='data:image/png;base64,'+ART[k];ART.img[k]=i;return i.decode()}));
  const c=el('canvas',{width:ART.img.atlas.width,height:ART.img.atlas.height});atlasPx=c.getContext('2d',{willReadFrequently:true});atlasPx.drawImage(ART.img.atlas,0,0);
  const ic=el('canvas',{width:ART.img.items.width,height:ART.img.items.height});itemPx=ic.getContext('2d',{willReadFrequently:true});itemPx.drawImage(ART.img.items,0,0);
  buildSquares();
  const L=ROOT.querySelector('.left'),fit=()=>L.style.setProperty('--top',Math.min(12,innerHeight-L.offsetHeight-12)+'px');new ResizeObserver(fit).observe(L);addEventListener('resize',fit);
  for(const k of['win','panel'])$('char').style.setProperty('--'+k,'url(data:image/png;base64,'+ART[k]+')');
  let kept=null;try{kept=JSON.parse(localStorage.getItem(KEEP))}catch(e){}
  for(const src of[old,kept])for(const c in src&&src.work||{}){const x=src.work[c];if(!CLASSES[c]||!x||!x.S||!x.S.slots)continue;
    if(!work[c]){work[c]={S:whole(x.S,c),past:x.past||[]};first[c]=JSON.stringify(work[c].S)}if(x.at&&!keptAt[c])keptAt[c]=x.at}
  if(!(old&&old.work)&&kept)old=kept;
  ready=true;go(Object.keys(CLASSES).find(c=>'#'+slug(c)===location.hash)||null);document.fonts&&document.fonts.ready.then(()=>render());connect()}
start({});
}
