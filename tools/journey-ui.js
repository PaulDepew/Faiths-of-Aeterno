// ---- One character across the three quizzes
const KEY='aeterno-character', FIELDS=['who','aether','people','faith','patron','hold'];
const el=(t,p={},...kids)=>{const x=Object.assign(document.createElement(t),p);x.append(...kids);return x}, esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cap=s=>s[0].toUpperCase()+s.slice(1), low=s=>s.replace(/^The /,'the '), list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1), church=k=>k=='hearth'||k=='heart';
const the=n=>low(n).startsWith('the ')?low(n):'the '+n;
// The sites sit side by side on one address, so they can share storage, pictures and links.
const near=/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname), ROOT=near?new URL('..',location.href).href:'https://pauldepew.github.io/';
const SITE={aether:{path:'Aether-Affinity/',tab:'Affinity',find:'Find your Aether affinity',done:'Aether affinity'},people:{path:'Suggested-Culture-Aeterno/',tab:'People',find:'Find your people',done:'People'},faith:{path:'Faiths-of-Aeterno/',tab:'Faith',find:'Find your faith',done:'Faith'}}, KINDS=Object.keys(SITE);
// The twelve elements, plus the two rare ones a DM can allow.
const AE={...Object.fromEntries(Object.entries(AET.E).map(([k,e])=>[k,{...e,always:AET.AB[k].always,perk:AET.AB[k].perk,order:e.side>0?'Order':'Chaos'}])),
 aether:{n:'Aether',g:'#fff6e2',t:'the Perfect Chord',m:'pure magic',tr:'Rare. Ask your DM',r:AET.RARE.aether[1],order:'Order',always:['Prestidigitation','Cantrip','Perform a small trick, such as cleaning an object, warming a meal or making a trinket.'],perk:['Perfect Chord','As a Magic action, for 1 minute you sense whether Aether is active within 30 feet of you. You do not learn what it does.']},
 malicor:{n:'Malicor',g:'#c2566e',t:'the Card That Burns',m:'pure destruction',tr:'Rare. Ask your DM',r:AET.RARE.malicor[1],order:'Chaos',always:['Thaumaturgy','Cantrip','Create a small wonder, such as a booming voice, a rumble of thunder or a flickering flame. It always carries a visible sign of rot.'],perk:['The Hunger','When you fail a D20 Test, you can reroll the d20 and must use the new roll. You then take 1d6 Necrotic damage, which cannot be reduced in any way.']}};
const valid={who:v=>typeof v=='string'&&v.trim()&&v.length<=60,aether:v=>Object.hasOwn(AE,v),people:v=>Object.hasOwn(PEO.L,v),faith:v=>Object.hasOwn(FAI.L,v),patron:v=>Object.hasOwn(FAI.P,v),hold:v=>v!==''&&+v>=0&&!!FAI.HOLD[+v]};
const clean=c=>{const o={};for(const f of FIELDS)if(c&&c[f]!=null&&valid[f](c[f]))o[f]=f=='hold'?+c[f]:c[f];if(o.patron&&!(o.faith&&FAI.SUB[o.faith].includes(o.patron)))delete o.patron;if(o.hold!=null&&!o.faith)delete o.hold;
  o.words={};for(const k of KINDS)if(Array.isArray(c?.words?.[k]))o.words[k]=c.words[k].filter(x=>Array.isArray(x)&&x.length==2).map(x=>x.map(String));
  o.done={};for(const k of KINDS){const d=c?.done?.[k];if(d)o.done[k]={pick:valid[k](d.pick)?d.pick:null,pct:Object.fromEntries(Object.entries(d.pct||{}).filter(([x,n])=>valid[k](x)&&n>=0&&n<=100))}}return o};
let mine={words:{},done:{}}, shared=null;
const load=()=>{try{mine=clean(JSON.parse(localStorage.getItem(KEY)))}catch{}return mine};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(mine))}catch{}};
// The character as a short line of text, for links between the sites and for sharing. Notes are never put in a link.
const pack=c=>FIELDS.map(f=>encodeURIComponent(c[f]??'').replace(/~/g,'%7E')).join('~');
const unpack=s=>{try{const v=s.split('~').map(decodeURIComponent);return clean(Object.fromEntries(FIELDS.map((f,i)=>[f,v[i]])))}catch{return clean({})}};
const link=k=>ROOT+SITE[k].path+(mine.who||KINDS.some(x=>mine[x])?'#c='+pack(mine)+'~'+KINDS.filter(x=>mine.done[x]).join('.'):'');
// The living map of the world, where a finished character can walk the roads. It sits at another address, so the character goes in the link.
const MAP='https://lostamongpines.com/', travel=()=>`<a class="j-go" href="${esc(`${MAP}#/travel/${pack({...mine,patron:patronOf(mine)})}`)}">Travel the Map</a>`;
const missing=c=>KINDS.filter(k=>!c[k]);
/** Save part of the character. fresh: the player has just chosen it, so it replaces what was there. */
function put(part,fresh=true){
  load(); for(const f in part){if(!fresh&&(f=='words'?mine.words[Object.keys(part.words)[0]]:mine[f]!=null))continue;
    if(f=='words')Object.assign(mine.words,part.words);else if(part[f]==null||part[f]==='')delete mine[f];else mine[f]=part[f]}
  if('faith' in part&&fresh&&!('patron' in part)){delete mine.patron;delete mine.hold}
  mine=clean(mine);store();refresh();
}
/** A quiz has given its suggestion. This is what opens its part of the encyclopedia. pct: how well every entry matched. */
function finish(kind,pick,pct){load();mine.done[kind]={pick,pct};mine=clean(mine);store();refresh()}
const opened=k=>!!mine.done[k];
// ---- How the three lean on each other. Every tie is used in both directions: 3 points if it is a strong one, 1.5 if not.
const tieOf=(o,f,k)=>{const n=o?Object.keys(o[f]):[],i=n.findIndex(x=>x==k);return i<0?0:i<o.s?3:1.5};
const holy=(o,f)=>Math.max(tieOf(o,'f',f),church(f)?Math.min(1.5,tieOf(o,'f',f=='hearth'?'heart':'hearth')):0);
function lean(kind,k,c){
  if(kind=='aether')return (c.people?tieOf(PEO.AFF[k],'ties',c.people):0)+(c.faith?holy(FAI.AFF[k],c.faith):0);
  if(kind=='people')return (c.aether?tieOf(PEO.AFF[c.aether],'ties',k):0)+(c.faith?holy(FAI.CUL[k],c.faith):0);
  return (c.aether?tieOf(FAI.AFF[c.aether],'f',k):0)+(c.people?tieOf(FAI.CUL[c.people],'f',k):0);
}
const nameOf=(kind,k)=>kind=='aether'?AE[k].n:kind=='people'?PEO.L[k].n:FAI.L[k].n, short=(kind,k)=>kind=='faith'?(church(k)?'Reverent Church':FAI.L[k].s):nameOf(kind,k), glow=(kind,k)=>(kind=='aether'?AE:kind=='people'?PEO.L:FAI.L)[k].g;
const options=(kind,now='')=>'<option value="">I do not know yet</option>'+Object.keys(kind=='aether'?AE:kind=='people'?PEO.L:FAI.L).map(k=>`<option value="${k}"${k==now?' selected':''}>${esc(kind=='aether'?`${AE[k].n}, ${AE[k].m}`:kind=='faith'&&church(k)?FAI.L[k].n+(k=='hearth'?' (duty)':' (passion)'):nameOf(kind,k))}</option>`).join('');
const emblem=k=>{const u=EMB(k);return u.startsWith('images/')?ROOT+SITE.faith.path+u:u}, elementArt=k=>emblem(k=='aether'?'sages':k=='malicor'?'dread1':'s_'+k), painting=k=>`${ROOT}${SITE.faith.path}images/patrons/${k}.webp`, face=k=>FAI.ART[k]?painting(k).replace('.webp','-face.webp'):emblem(k), peopleArt=k=>`${ROOT}${SITE.people.path}images/${k}.webp`, faceArt=k=>`${ROOT}${SITE.people.path}images/${k}-face.webp`;
/** The patron to show when a faith was chosen from a list and not through the quiz. */
const patronOf=c=>c.patron||[...FAI.SUB[c.faith]].sort((x,y)=>score(y,c)-score(x,c))[0];
const score=(p,c)=>(/^[sh]_/.test(p)&&p.slice(2)==c.aether?3:FAI.AFF[c.aether]?.p.split(' ').includes(p)?1.5:0)+(FAI.CUL[c.people]?.p.split(' ').includes(p)?1.5:0)+(FAI.P[p][0]==c.faith?.5:0);

// ---- The report: one list of blocks, shown as a page, as a picture and as text
const HUMAN='Your culture is where you were raised, not a bloodline. With your DM\u2019s approval, someone raised among another people may take that culture instead.';
const CLASSES=['Artificer','Barbarian','Bard','Cleric','Druid','Fighter','Monk','Paladin','Ranger','Rogue','Sorcerer','Warlock','Wizard'];
// How each pair fits. c needs only the two halves that are asked about; pk is the patron.
const ties=(c,pk)=>{const x=church(c.faith)&&(c.faith=='hearth'?'heart':'hearth'), f=o=>o&&(o.f[c.faith]||(x&&o.f[x]));return {ap:PEO.AFF[c.aether]?.ties[c.people],af:f(FAI.AFF[c.aether]),pf:f(FAI.CUL[c.people]),own:!!pk&&/^[sh]_/.test(pk)&&pk.slice(2)==c.aether}};
const pairAP=c=>{const A=AE[c.aether],P=PEO.L[c.people],{ap}=ties(c);return ap?`A natural fit: ${ap}.`:`${A.n} is rare among ${the(P.n)}. How did it first show itself, and did somebody try to hide it?`;};
const pairAF=(c,pk)=>{const A=AE[c.aether],Z=FAI.P[pk],{af,own}=ties(c,pk);return own?(c.faith=='order'?(c.aether=='lumen'?'Light belongs to the Dragon\u2019s own seat, which has stood empty for ages. You would be a miracle, or a threat.':`This is the element that ${Z[1]} carries. People will assume you came through the Rite of First Light.`):`This is the element of ${Z[1]}\u2019s own Song. Your teachers will say it was never a coincidence.`):af?`A natural fit: ${af}.`:`${A.n} is not what people expect to find here. Is it a gift from the one you pray to, or something you have to explain?`;};
const pairPF=(c,pk)=>{const P=PEO.L[c.people],{pf}=ties(c,pk);const more=[]; if(c.people=='empire'&&(church(c.faith)||c.faith=='thorn'))more.push('The Church of the Reverent Mother is outlawed in the Empire, and its believers are put to death. You are a hidden believer. Even your family may not know.');
  else if(c.people=='empire'&&!pf)more.push('The Empire has no patience for faiths besides its own, so you learned to keep this one quiet.');
  if(c.faith=='order'&&c.people!='empire')more.push(pk=='h_lumen'?'You were not born to the Empire\u2019s great families, but the Throne takes servants from many peoples.':'The Imperial Houses are families of the Empire Abantu. You would serve yours as a sworn retainer, a soldier, a scholar or a trusted guest.');
  if(c.people=='dova'&&pk=='hisui')more.push('Your own people dread this spirit as the Great Wyrm. Following it would be a terrible secret.');
  if(c.people=='caledoni'&&['dread','thorn'].includes(c.faith))more.push('Nowhere is this more dangerous than in the kingdom where you were raised.'); return [pf?`A natural fit: ${pf}.`:`This is not a common faith among ${the(P.n)}. Who brought it to you, and what did your family say?`,...more];};
const labels=pk=>{const Z=FAI.P[pk];return pk.startsWith('h_')?[['Office',Z[3]],['Words',Z[4]],[pk=='h_lumen'?'Custom':'Its prince',Z[6]]]:[['Stands for',Z[3]],[Z[0]=='wyrd'?'Form':Z[0]=='sages'?'Song':'Symbol',Z[4]],['How you keep it',Z[6]]]};
let sample={};
function report(c){
  const A=AE[c.aether], P=PEO.L[c.people], F=FAI.L[c.faith], G=PEO.GIFT[c.people], B=FAI.BLESS[c.faith], pk=patronOf(c), Z=FAI.P[pk], god=['hearth','heart','wyrd','sages','order'].includes(c.faith), who=c.who?.trim()||'', me=who||'This character', H=c.hold!=null?FAI.HOLD[c.hold]:null;
  const raised=c.people=='shadow'?'is one of the Shadowtouched':c.people=='exion'?'is one of the Exions':`was raised among ${the(P.n)}`;
  const verb=['folk','horizon','accord'].includes(c.faith)?'keeps':'follows', way=c.faith=='dread'?'':god?(c.faith=='order'?(pk=='h_lumen'?', and serves the Dragon Throne':`, and answers to ${Z[1]}`):`, and looks first to ${low(Z[1])}`):`, as ${low(Z[1])}`;
  const lead=`${me} ${raised}, leans toward ${A.n}, the element of ${A.m}, and ${verb} ${low(F.n)}${way}.`;
  // How each pair fits
  const {ap,af,pf,own}=ties(c,pk);
  const n=[ap,af,pf].filter(Boolean).length;
  const verdict=[`Nothing about ${who||'you'} belongs together, except in ${who?'this one person':'you'}. That is a story already. Decide which of the three was there first, and which one you had to fight for.`,'One pair fits easily, and the third pulls against it. That pull is where your story starts.','Most of this fits together well. Look at the pair that does not, because that is where people will ask questions.','Your people, your element and your faith all pull the same way. Nobody is surprised by you, so decide what would shake you.'][n];
  const fitAP=pairAP(c), fitAF=pairAF(c,pk), fitPF=pairPF(c,pk);
  // Classes that more than one part of the character mentions
  const said=[P.cls,F.cls,Z[7]], many=CLASSES.map(k=>[k,said.filter(t=>new RegExp('\\b'+k).test(t)).length]).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);
  const paths=many.length?`The ${list(many)} ${many.length>1?'come':'comes'} up more than once when people describe someone like you.`:'Nothing comes up twice, so you are free to surprise everyone.';
  const notes=[P.note||(P.sp=='Human'?HUMAN:''),F.note,pk=='otsu'?'Kingdom law forbids the worship of Otsukimi, and its followers are cursed with a terrible hunger.':'',['aether','malicor'].includes(c.aether)?`${A.n} is a rare affinity. It needs your DM\u2019s approval.`:'',F.st=='heresy'?'Your faith is a heresy in the Kingdom. Agree on who already knows.':''].filter(Boolean);
  const hk=c.faith=='order'?null:c.faith=='sages'?'h_'+pk.slice(2):c.people=='empire'&&FAI.P['h_'+c.aether]?'h_'+c.aether:null, h=hk&&FAI.P[hk];
  const key=c.people; sample[key]??=PEO.NAME[key]();
  const label=labels(pk);
  const words=KINDS.flatMap(k=>c.words?.[k]||[]);
  return {who,lead,title:who||`${P.n}, ${A.n}`,line:`${P.n} \u00b7 ${A.n} \u00b7 ${church(c.faith)?FAI.L[c.faith].n:F.s}`,g:P.g,g2:A.g,art:peopleArt(c.people),seals:[[elementArt(c.aether),A.n],[emblem(c.faith),F.n],[face(pk),Z[1]]],alt:P.look,
  blocks:[
   {h:'Who you are'},
   {b:[{t:`Your people: ${P.n}, ${P.t}`,l:[P.r],to:['people',c.people],g:P.g,img:faceArt(c.people)}]},
   {b:[{t:`Your element: ${A.n}, ${A.t}`,l:[A.r],s:`${A.tr}. An element of ${A.order}.`,to:['aether',c.aether],g:A.g,img:elementArt(c.aether)}]},
   {b:[{t:`Your faith: ${F.n}`,l:[F.r],s:`${FAI.STAND[F.st][0]} in the Kingdom.`,to:['faith',c.faith],g:F.g,img:emblem(c.faith)}]},
   {b:[{t:`${F.pick}: ${Z[1]}`,l:[Z[5],...label.map(([a,b])=>`${a}: ${b}`)],s:cap(Z[2]),to:['faith',c.faith,pk],g:F.g,img:face(pk)}]},
   {h:'How it fits together',p:verdict},
   {b:[{t:`${A.n} and ${the(P.n)}`,l:[fitAP],g:A.g},{t:`${A.n} and ${church(c.faith)?'the Church':low(F.s)}`,l:[fitAF],g:A.g}]},
   {b:[{t:`${cap(the(P.n))} and ${church(c.faith)?'the Church':low(F.s)}`,l:fitPF,g:P.g}]},
   ...(h?[{b:[{t:hk=='h_lumen'?'The Dragon Throne':`An Imperial House with a claim on you: ${h[1]}`,l:[c.faith=='sages'?(hk=='h_lumen'?`In the Empire of Dawn, light belongs to the Throne itself, because it was ${Z[1]}\u2019s.`:`In the Empire of Dawn, this is the house that ${Z[1]} is said to have blessed.`):`${A.n} is ${hk=='h_lumen'?'the element of the Throne':'the element of this house'}.`,`${h[3]}. ${h[4]} ${h[5]}`],g:FAI.L.order.g,img:emblem(hk)}]}]:[]),
   {h:'What goes on your character sheet',p:'All of this comes on top of your normal 5.5e background. If you already have the tool proficiency, choose another tool.'},
   {b:[{t:'Languages',l:[PEO.tongues(c.people)],s:G.more},{t:'Tool proficiency',l:[G.tool+'.'],s:`From your people.`}]},
   {b:[{t:`Always: ${A.always[0]}`,l:[A.always[2]],s:`${A.always[1]}, from ${A.n}.`},{t:`Keepsake: ${B.keep}`,l:[F.carry],s:'It works as a Holy Symbol, if your class uses one.'}]},
   {b:[{t:'Welcome',l:[B.welcome],s:'Your DM decides when this makes sense.'}]},
   {h:'Three gifts, once per Long Rest each'},
   {b:[{t:A.perk[0],l:[A.perk[1]],s:`From ${A.n}.`,g:A.g},{t:G.name,l:[G.text],s:`From ${the(P.n)}.`,g:P.g}]},
   {b:[{t:B.name,l:[B.text],s:`From ${low(F.n)}.`,g:F.g}]},
   {h:'What to know before you play'},
   {b:[{t:'Where your people come from',l:[P.hist]},{t:`What they believe: ${P.creed[0]}`,l:[P.creed[1]]}]},
   {b:[{t:'What your faith teaches',l:[F.believe]},{t:`What you do: ${F.rite[0]}`,l:[F.rite[1]]}]},
   {b:[{t:'How you look and dress',l:[P.look,P.dress]},{t:'How others see you',l:[P.seen,`${FAI.STAND[F.st][2]} ${F.seen}`]}]},
   {b:[...(H?[{t:`How you hold your faith: ${H[1]}`,l:[H[2]]}]:[]),{t:'Paths that come naturally',l:[paths],s:'None of this is a rule. Any class can be any of these.'},...(H?[]:[{t:'Things you might say',l:F.say}])]},
   {b:[{t:'Your name',l:[P.names.how],name:sample[key]},...(H?[{t:'Things you might say',l:F.say}]:[])]},
   ...(P.secret?[{b:[{t:'What only your people know',l:[P.secret],g:P.g}]}]:[]),
   {h:'Questions to bring this character to life'},
   {q:[`When did ${A.n} first show itself, and who among ${the(P.n)} saw it happen?`,`What would the people who raised you say, if they heard what you pray for?`,'If you had to give up one, would it be your people, your element or your faith?',P.ask[0],P.ask[1],Z[8],F.ask[1],...(H?[H[3]]:[])]},
   ...(notes.length?[{b:[{t:'Talk to your DM',l:notes,g:F.g}]}]:[]),
   ...(words.length?[{h:'In your own words'},{w:words}]:[])]};
}
const asText=r=>[r.title,r.line,'',r.lead,...r.blocks.flatMap(b=>b.h?['',b.h.toUpperCase(),...(b.p?[b.p]:[])]:b.b?b.b.flatMap(x=>['',x.t,...x.l,...(x.name?[`For example: ${x.name}`]:[]),...(x.s?[x.s]:[])]):b.q?b.q.map(x=>'- '+x):b.w.flatMap(([q,a])=>['',q,a]))].join('\n');
const boxes=b=>`<div class="j-two${b.length<2?' one':''}">${b.map(x=>`<div class="j-box${x.img?' pic':''}"${x.g?` style="--e:${x.g}"`:''}>${x.img?`<img src="${esc(x.img)}" alt="" width="120" height="120" loading="lazy">`:''}<div><h3>${esc(x.t)}</h3>${x.l.map(p=>`<p>${esc(p)}</p>`).join('')}${x.name?`<p class="j-name" aria-live="polite">${esc(x.name)}</p><button type="button" data-j="name">Another name</button>`:''}${x.s?`<p class="j-soft">${esc(x.s)}</p>`:''}${x.to&&opened(x.to[0])?`<p><a href="${at(...x.to)}">Read the full entry</a></p>`:''}</div></div>`).join('')}</div>`;
const asHTML=r=>r.blocks.map(b=>b.h?`<h2>${esc(b.h)}</h2>${b.p?`<p class="j-help">${esc(b.p)}</p>`:''}`:b.b?boxes(b.b):b.q?`<ol class="j-q">${b.q.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:`<dl class="j-w">${b.w.map(([q,a])=>`<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>`).join('');

// ---- The report as one picture. Painted twice: once to find the height, once for real.
const HEAD='"Goudy Bookletter 1911","Goudy Old Style",Georgia,serif', BODY='"Alegreya Sans",Candara,"Segoe UI",sans-serif';
function paint(x,H,r,pic){
  const W=1200,M=64,FULL=W-2*M,CW=526,RX=W-M-CW,INK='#f0ece4',SOFT='#c0bac2';
  const text=(s,X,y,wd,font,lh,col=INK)=>{x.font=font;x.fillStyle=col;x.textBaseline='alphabetic';for(const para of String(s).split('\n')){let line='';for(let word of para.split(' ')){while(x.measureText(word).width>wd){let n=word.length;while(n>1&&x.measureText(word.slice(0,n)).width>wd)n--;if(line){x.fillText(line,X,y+lh*.75);y+=lh;line=''}x.fillText(word.slice(0,n),X,y+lh*.75);y+=lh;word=word.slice(n)}const t=line?line+' '+word:word;if(x.measureText(t).width>wd){x.fillText(line,X,y+lh*.75);y+=lh;line=word}else line=t}x.fillText(line,X,y+lh*.75);y+=lh}return y};
  const path=(X,y,w,h,q)=>{x.beginPath();x.roundRect?x.roundRect(X,y,w,h,q):x.rect(X,y,w,h)};
  const disc=(img,X,y,d,ring)=>{x.beginPath();x.arc(X+d/2,y+d/2,d/2+7,0,7);x.fillStyle=ring;x.fill();x.save();x.beginPath();x.arc(X+d/2,y+d/2,d/2,0,7);x.clip();x.drawImage(img,X,y,d,d);x.restore()};
  const inner=(b,X,y,w)=>{const s=b.img?X+176:X+24,v=b.img?w-200:w-48;let t=text(b.t,s,y+20,v,`29px ${HEAD}`,37,b.g||INK)+3;for(const l of b.l)t=text(l,s,t,v,`22px ${BODY}`,31)+5;if(b.name)t=text(b.name,s,t,v,`27px ${HEAD}`,36,'#a8e4e8')+4;if(b.s)t=text(b.s,s,t,v,`19px ${BODY}`,27,SOFT)+4;return Math.max(t,b.img?y+160:0)+15};
  const row=(list,y)=>{const two=list.length>1,w=two?CW:FULL;x.globalAlpha=0;const h=Math.max(...list.map((b,i)=>inner(b,i?RX:M,y,w)-y));x.globalAlpha=1;list.forEach((b,i)=>{const X=i?RX:M;path(X,y,w,h,14);x.fillStyle='#2c2b31';x.fill();x.strokeStyle=b.g||'#625e6b';x.lineWidth=2;x.stroke();if(b.img){x.save();x.beginPath();x.arc(X+88,y+88,62,0,7);x.clip();x.drawImage(pic[b.img],X+26,y+26,124,124);x.restore()}inner(b,X,y,w)});return y+h+18};
  x.fillStyle='#212024';x.fillRect(0,0,W,H);
  for(const[X,y,c]of[[80,40,r.g],[1130,820,r.g2]]){const g=x.createRadialGradient(X,y,0,X,y,820);g.addColorStop(0,c+'44');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,W,H)}
  let y=text('A character of Aeterno',M,64,CW-20,`24px ${BODY}`,34);y=text(r.title,M,y+8,CW-20,`62px ${HEAD}`,66);y=text(r.line,M,y+12,CW-20,`700 24px ${BODY}`,34,r.g);y=text(r.lead,M,y+14,CW-20,`25px ${BODY}`,37);
  const A=pic[r.art],ph=CW*A.naturalHeight/A.naturalWidth;x.save();path(RX,64,CW,ph,16);x.clip();x.drawImage(A,RX,64,CW,ph);x.restore();path(RX,64,CW,ph,16);x.strokeStyle=r.g;x.lineWidth=4;x.stroke();
  r.seals.forEach(([s],i)=>disc(pic[s],RX+20+i*168,64+ph-74,148,'#212024'));y=Math.max(y,64+ph+100)+34;
  x.fillStyle='rgba(41,40,46,.9)';x.fillRect(0,y,W,H-y);x.fillStyle='#45424d';x.fillRect(0,y,W,2);y+=14;
  for(const b of r.blocks){
    if(b.h){y=text(b.h,M,y+26,FULL,`38px ${HEAD}`,46)+(b.p?0:12);if(b.p)y=text(b.p,M,y+4,FULL,`22px ${BODY}`,32,SOFT)+14}
    else if(b.b)y=row(b.b,y);
    else if(b.q)for(const q of b.q){const y0=y;y=text(q,M+20,y+4,FULL-20,`23px ${BODY}`,33)+4;x.fillStyle=r.g;x.fillRect(M,y0,4,y-y0);y+=12}
    else for(const[q,a]of b.w){y=text(q,M,y+8,FULL,`700 23px ${BODY}`,32);y=text(a,M,y,FULL,`23px ${BODY}`,32)+8}
  }
  x.fillStyle='#45424d';x.fillRect(M,y+18,FULL,2);return text('Build your own: pauldepew.github.io/Aether-Affinity',M,y+36,FULL,`21px ${BODY}`,30,SOFT)+34;
}
const pull=async s=>{const i=new Image();if(!s.startsWith('data:')&&new URL(s,location.href).origin!=location.origin)i.crossOrigin='anonymous';i.src=s;await i.decode();return i};
async function picture(r){
  const need=[...new Set([r.art,...r.seals.map(s=>s[0]),...r.blocks.flatMap(b=>(b.b||[]).map(x=>x.img)).filter(Boolean)])], pic=Object.fromEntries(await Promise.all(need.map(async s=>[s,await pull(s)])));
  await Promise.all([`62px ${HEAD}`,`25px ${BODY}`,`700 25px ${BODY}`].map(f=>document.fonts?.load(f).catch(()=>{})));
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=1;const H=Math.ceil(paint(x,9000,r,pic)),z=Math.min(1.5,Math.sqrt(15e6/(1200*H)));
  c.width=1200*z;c.height=H*z;x.scale(z,z);x.imageSmoothingQuality='high';paint(x,H,r,pic);return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('no image')),'image/png'));
}

// ---- What appears on the pages
const CSS=`#intro,#wait{min-height:calc(100vh - 72px)!important}#j-bar{position:relative;z-index:5;display:flex;justify-content:center;gap:clamp(4px,1vw,10px);padding:12px max(3vw,8px);background:#1a191dcc;border-bottom:1px solid #45424d;font-size:16px;line-height:1.2}
#j-bar :is(a,button){all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 9px;align-items:center;min-height:46px;flex:1 1 0;max-width:230px;padding:5px 10px;border-radius:9px;border:1.5px solid #4b4853;color:#c0bac2;transition:border-color .2s,background .2s}
#j-bar i{font-style:normal;grid-row:span 2;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;border:1.5px solid #625e6b;font-weight:700;font-size:15px}
#j-bar small{font-size:14px}#j-bar b{color:#f0ece4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#j-bar .on{border-color:var(--c)}#j-bar .on i{background:var(--c);border-color:var(--c);color:#1c1b1f}#j-bar [aria-current]{background:#34323a}
#j-bar .all{border-color:#a8e4e8;background:#a8e4e81f}#j-bar .all i{background:#a8e4e8;border-color:#a8e4e8;color:#1c1b1f}
#j-bar :is(a,button):hover{border-color:#a8e4e8}#j-bar :is(a,button):focus-visible{outline:3px solid #a8e4e8;outline-offset:2px}
.j-next{border:1.5px solid #a8e4e8;border-radius:12px;background:#2c2b31;padding:18px 20px;display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between;margin-top:8px}.j-next h3{font-size:23px}.j-next p{max-width:46ch;color:#c0bac2;font-size:17px}
.j-go{display:inline-grid;place-items:center;min-height:48px;padding:12px 24px;border-radius:8px;background:#a8e4e8;color:#1c2326!important;font-weight:700;text-decoration:none;transition:transform .15s}.j-go.ghost{background:none;color:#a8e4e8!important;border:2px solid #a8e4e8;padding:10px 22px}.j-go:hover{transform:translateY(-2px)}
#j-full .in{max-width:1120px;margin:auto}#j-full h2{margin:clamp(34px,5vw,54px) 0 0}#j-full .j-help{margin-top:8px;color:#c0bac2}
.j-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center}.j-txt{display:grid;gap:16px}.j-line{font-weight:700;font-size:20px;color:var(--c)}.j-lead{font-size:21px}
.j-art{position:relative;padding-bottom:clamp(36px,5vw,64px)}.j-art>img{border-radius:14px;border:3px solid var(--c)}.j-seals{position:absolute;left:3%;right:3%;bottom:0;display:flex;gap:4%}.j-seals img{width:27%;border-radius:50%;box-shadow:0 0 0 6px #212024,0 8px 22px #0009;animation:pop .6s both}.j-seals img:nth-child(2){animation-delay:.15s}.j-seals img:nth-child(3){animation-delay:.3s}
.j-acts{display:flex;flex-wrap:wrap;gap:12px}.j-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}.j-two.one{grid-template-columns:minmax(0,1fr)}
.j-box{background:#2c2b31;border:1.5px solid var(--e,#625e6b);border-radius:10px;padding:20px}.j-box>div{display:grid;gap:8px;align-content:start;justify-items:start}.j-box h3{color:var(--e,inherit)}.j-box p{max-width:none}.j-box.pic{display:grid;grid-template-columns:120px minmax(0,1fr);gap:22px;align-items:start}.j-box.pic img{border-radius:50%;aspect-ratio:1;object-fit:cover}
.j-soft{color:#c0bac2;font-size:16px}.j-name{font:26px/1.3 "Goudy Bookletter 1911",Georgia,serif}.j-q{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:12px}.j-q li{border-left:4px solid var(--c);background:#2c2b31;border-radius:0 10px 10px 0;padding:14px 18px}
.j-w dt{font-weight:700;margin-top:16px}.j-w dd{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
.j-pick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 18px;margin-top:16px}.j-pick label{display:grid;gap:6px;font-weight:700}.j-pick :is(select,input){font:inherit;font-weight:400;width:100%;min-height:50px;padding:10px 12px;border:1.5px solid #625e6b;border-radius:8px;background:#2c2b31;color:#f0ece4}
#j-dlg{border:1px solid #625e6b;border-radius:14px;background:#2c2b31;color:#f0ece4;padding:24px;width:min(620px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto}#j-dlg::backdrop{background:#121115cc}#j-dlg img{border-radius:10px;border:1px solid #625e6b;max-height:52vh;object-fit:contain;object-position:top;background:#212024;margin-top:16px}#j-dlg .j-acts{margin-top:16px}
.j-link{all:unset;cursor:pointer;color:#a8e4e8;text-decoration:underline;font-weight:700}.j-link:focus-visible{outline:3px solid #a8e4e8;outline-offset:3px}.j-next .j-own{flex:1 1 100%;max-width:none;color:#f0ece4;border-bottom:1px solid #45424d;padding-bottom:12px}
.j-way{border:1.5px solid #625e6b;border-radius:12px;background:#2c2b31;padding:20px;margin-top:clamp(28px,4vw,44px);display:grid;gap:14px}.j-way p{color:#c0bac2;max-width:none}
#j-read .in{max-width:1120px;margin:auto}#j-read h2{margin:clamp(30px,4vw,46px) 0 0}#j-read a:not(.j-go,.j-card){color:#a8e4e8}#j-read .j-tabs a{color:#f0ece4!important}#j-read .j-help{margin-top:8px;color:#c0bac2}
.j-tabs{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}.j-tabs a{display:grid;align-content:center;min-height:48px;padding:8px 20px;border:1.5px solid #625e6b;border-radius:9px;color:#f0ece4;text-decoration:none;font-weight:700;line-height:1.2}.j-tabs small{font-weight:400;color:#c0bac2;font-size:14px}.j-tabs [aria-current]{border-color:#a8e4e8;background:#a8e4e81f}.j-tabs a:hover{border-color:#a8e4e8}
.j-find{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,230px);gap:14px}.j-find label{display:grid;gap:6px;font-weight:700}.j-find :is(input,select){font:inherit;font-weight:400;width:100%;min-height:50px;padding:10px 12px;border:1.5px solid #625e6b;border-radius:8px;background:#2c2b31;color:#f0ece4}
.j-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px;margin-top:18px}.j-card{display:grid;grid-template-columns:84px minmax(0,1fr);gap:16px;align-items:center;padding:14px;border:1.5px solid var(--e);border-radius:10px;background:#2c2b31;color:#f0ece4;text-decoration:none;line-height:1.35;transition:transform .15s,background .15s}a.j-card:hover{transform:translateY(-2px);background:#34323a}.j-card img{width:84px;height:84px;border-radius:50%;object-fit:cover}.j-card h3{color:var(--e);font-size:22px}.j-card p{font-size:16px;color:#c0bac2}.j-card .j-tag{margin-top:4px}
.j-tag{display:inline-block;color:#1c1b1f;background:#a8e4e8;border-radius:12px;padding:1px 10px;font-size:14px;font-weight:700;margin-right:6px}.j-tag.own{background:#f6dfa8}
.j-crumb{display:flex;flex-wrap:wrap;gap:8px 22px;margin-bottom:22px}.j-crumb a,.j-step a{font-weight:700;min-height:32px}
.j-head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center}.j-head.small{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}.j-head>div{display:grid;gap:14px;justify-items:start}.j-head>img{border-radius:14px;border:3px solid var(--c)}.j-head.small>img{border:0;border-radius:50%;max-width:340px;margin:auto}.j-head .j-line{color:var(--c)}.j-head blockquote{margin:0;padding-left:16px;border-left:3px solid var(--c)}
.j-choose{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.j-choose p{flex:1 1 100%;color:#c0bac2}.j-choose p b{color:#f0ece4}
.j-like{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:10px}.j-like li{border-left:4px solid var(--e);background:#2c2b31;border-radius:0 10px 10px 0;padding:10px 16px}
.j-step{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;border-top:1px solid #45424d;margin-top:34px;padding-top:18px}
@media(max-width:680px){.j-find,.j-head,.j-head.small{grid-template-columns:minmax(0,1fr)}.j-head>img{order:-1}.j-head.small>img{max-width:190px;margin:0}.j-tabs{gap:6px;margin:16px 0}.j-tabs a{flex:1 1 0;padding:6px 8px;text-align:center}.j-tabs small{font-size:13px}#j-bar{font-size:15px;padding:8px}#j-bar :is(a,button){padding:4px 6px;grid-template-columns:minmax(0,1fr);text-align:center;gap:1px}#j-bar i{display:none}#j-bar small{font-size:13px}.j-top,.j-two,.j-pick{grid-template-columns:minmax(0,1fr)}.j-art{order:-1}.j-box.pic{grid-template-columns:72px minmax(0,1fr);gap:14px}.j-next{justify-content:flex-start}}`;
const watchers=[];
// ---- The encyclopedia: an entry for every affinity, people, faith and patron.
// Each part opens once its own quiz has given a suggestion, so the suggestion always comes first.
const BOOK={aether:{one:'affinity',many:'affinities',tab:'Affinities',list:AE},people:{one:'people',many:'peoples',tab:'Peoples',list:PEO.L},faith:{one:'faith',many:'faiths',tab:'Faiths',list:FAI.L}};
const at=(kind,k,p)=>'#read='+[kind,k,p].filter(Boolean).join('.');
const full3=(kind,k)=>nameOf(kind,k)+(kind=='faith'&&church(k)?k=='hearth'?' (duty)':' (passion)':'');
const artOf=(kind,k)=>kind=='aether'?elementArt(k):kind=='people'?faceArt(k):emblem(k);
const sub3=(kind,k)=>kind=='aether'?`${cap(AE[k].t)}. ${AE[k].tr}.`:kind=='people'?`${PEO.L[k].n.endsWith(PEO.L[k].sp)?'':PEO.L[k].sp+'. '}${cap(PEO.L[k].t)}.`:`${FAI.STAND[FAI.L[k].st][0]}. ${cap(FAI.L[k].t)}.`;
const wayIn=()=>`<div class="j-way"><h3>Explore, and choose for yourself</h3><p>The quizzes only make suggestions. Read any entry, and build the combination you like best.</p><div class="j-acts">${KINDS.map(k=>opened(k)?`<a class="j-go${k==here?'':' ghost'}" href="${at(k)}">Read all ${Object.keys(BOOK[k].list).length} ${BOOK[k].many}</a>`:'').join('')}</div>${KINDS.every(opened)?'':`<p>${cap(list(KINDS.filter(k=>!opened(k)).map(k=>BOOK[k].many)))} open after ${KINDS.filter(k=>!opened(k)).length>1?'their quizzes':'that quiz'}.</p>`}</div>`;
/** Make an entry part of the character. Notes are the player's own words, so they stay. */
function choose(kind,k,p){const o={[kind]:k};if(kind=='faith')o.patron=p||patronOf({aether:mine.aether,people:mine.people,faith:k});put(o)}
/** One entry, as a head and the same kind of blocks that the report uses. */
function entry(kind,k,p){
  if(kind=='aether'){const A=AE[k],rare=['aether','malicor'].includes(k);return {t:A.n,line:`${cap(A.t)}. The element of ${A.m}.`,g:A.g,img:elementArt(k),r:A.r,blocks:[
    {h:'At a glance'},{b:[{t:'Core values',l:[rare?'This is a rare affinity. Ask your DM before you choose it.':A.tr+'.']},{t:A.order,l:[rare?`The purest form of ${A.order}.`:`An element of ${A.order}.${A.sub?` When it stands close behind another element: ${A.sub[0].toLowerCase()+A.sub.slice(1)}`:''}`]}]},
    {h:'What it gives you'},{b:[{t:`Always: ${A.always[0]}`,l:[A.always[2]],s:A.always[1]+'.'},{t:`Once per Long Rest: ${A.perk[0]}`,l:[A.perk[1]],g:A.g}]}]}}
  if(kind=='people'){const P=PEO.L[k],G=PEO.GIFT[k],nt=P.note||(P.sp=='Human'?HUMAN:'');return {t:P.n,line:`${P.n.endsWith(P.sp)?'':P.sp+'. '}${cap(P.t)}.`,g:P.g,img:peopleArt(k),alt:P.look,big:true,r:P.r,q:P.q,blocks:[
    {h:'Who they are'},{b:[{t:'Their history',l:[P.hist],g:P.g}]},{b:[{t:`What they believe: ${P.creed[0]}`,l:[P.creed[1]]},{t:'How others see them',l:[P.seen]}]},{b:[{t:'How they look',l:[P.look]},{t:'What they wear',l:[P.dress]}]},
    ...(powers(k).length?[{h:'The powers they know',p:'Few peoples keep only one faith. These names come up most often.'},{cards:powers(k)}]:[]),{h:'What they give you'},{b:[{t:'Languages',l:[PEO.tongues(k)],s:G.more},{t:'Tool proficiency',l:[G.tool+'.']}]},{b:[{t:`Once per Long Rest: ${G.name}`,l:[G.text],g:P.g}]},
    {h:'Playing one'},{b:[{t:'Names',l:[P.names.how,`For example: ${PEO.NAME[k]()}.`]},{t:'Paths that come naturally',l:[P.cls],s:'None of this is a rule. Any class can be any of these.'}]},{q:P.ask},
    ...(P.secret?[{b:[{t:'Something only they know',l:['This people keeps a secret from outsiders. If you choose them, it appears in your character report.']}]}]:[]),...(nt?[{b:[{t:'Talk to your DM',l:[nt]}]}]:[])]}}
  const F=FAI.L[k],S=FAI.STAND[F.st],B=FAI.BLESS[k],god=['hearth','heart','wyrd','sages','order','dread'].includes(k);
  if(p){const Z=FAI.P[p],el=/^[sh]_/.test(p)?p.slice(2):null;return {t:Z[1],line:cap(Z[2])+'.',g:F.g,...(FAI.ART[p]?{img:painting(p),alt:FAI.ART[p][0],big:true}:{img:emblem(p)}),r:Z[5],blocks:[{h:'At a glance'},{b:labels(p).slice(0,2).map(([t,x])=>({t,l:[x]}))},{b:[...labels(p).slice(2).map(([t,x])=>({t,l:[x]})),...(el?[{t:'Element',l:[`${AE[el].n}, the element of ${AE[el].m}.`],g:AE[el].g}]:[])]},
    {h:'Playing a follower'},{b:[{t:'Paths that come naturally',l:[Z[7]]},{t:'Something you might say',l:[`\u201c${Z[9].replace(/[\u201c\u201d]/g,'')}\u201d`]}]},{q:[Z[8]]},...(p=='otsu'?[{b:[{t:'Talk to your DM',l:['Kingdom law forbids the worship of Otsukimi, and its followers are cursed with a terrible hunger.']}]}]:[])]}}
  return {t:full3('faith',k),line:`${S[0]} in the Kingdom. ${cap(F.t)}.`,g:F.g,...(FAI.COVER[k]?{img:painting(FAI.COVER[k]),alt:FAI.ART[FAI.COVER[k]][0],big:true}:{img:emblem(k)}),r:F.r,q:F.q,blocks:[
    {h:'What they believe'},{b:[{t:'The teaching',l:[F.believe],g:F.g}]},{b:[{t:F.rite[0],l:[F.rite[1]]},{t:'Where it comes from',l:[F.hist]}]},{b:[{t:'How people know them',l:[F.sign]},{t:'The law, and what others think',l:[`${S[2]} ${F.seen}`]}]},{b:[{t:'Threads to other faiths',l:[F.tie]}]},
    {h:'What it gives you'},{b:[{t:`Keepsake: ${B.keep}`,l:[F.carry],s:'It works as a Holy Symbol, if your class uses one.'},{t:'Welcome',l:[B.welcome]}]},{b:[{t:`Once per Long Rest: ${B.name}`,l:[B.text],g:F.g}]},
    {h:god?k=='order'?'The houses you could serve':k=='dread'?'Three very different stories':'Who you could follow':'Ways to keep it',p:'Choose one to read more.'},{cards:FAI.SUB[k].map(x=>[at('faith',k,x),face(x),FAI.P[x][1],cap(FAI.P[x][2])+'.',x])},
    {h:'Playing a believer'},{b:[{t:'Paths that come naturally',l:[F.cls],s:'None of this is a rule. Any class can keep any faith.'},{t:'Things you might say',l:F.say}]},{q:F.ask},...(F.note?[{b:[{t:'Talk to your DM',l:[F.note]}]}]:[])]};
}
// The arch-wyrds and Dragon Sages that a people leans toward, as cards. A card is a link once the faiths are open.
const powers=k=>[...(k=='hird'?['hird']:[]),...(k=='empire'?FAI.SUB.sages:[]),...FAI.CUL[k].p.split(' ')].filter(x=>FAI.ART[x]).map(x=>x=='hird'?[at('faith','hird'),face(x),'The Hirdtree','The great wyrd whose roots stretch unseen across the world.',null]:[at('faith',FAI.P[x][0],x),face(x),FAI.P[x][1],`${cap(FAI.P[x][2])}. ${FAI.P[x][3]}.`,x]);
const cards=(l,g)=>`<div class="j-cards">${l.map(([h,img,t,s,x])=>{const open=opened('faith'),tag=open?'a':'div';return `<${tag} class="j-card"${open?` href="${h}"`:''} style="--e:${g}"><img src="${esc(img)}" alt="" width="84" height="84" loading="lazy"><div><h3>${esc(t)}</h3><p>${esc(s)}</p>${x&&mine.faith==FAI.P[x][0]&&patronOf(mine)==x?'<span class="j-tag own">Yours</span>':''}</div></${tag}>`}).join('')}</div>`;
// Entries that suit this one, strongest first: [kind, key, why]
function matches(kind,k){
  const a=o=>Object.entries(o||{}), by=(src,f)=>Object.keys(src).filter(x=>src[x][f][k]).map(x=>[x,src[x][f][k],tieOf(src[x],f,k)]).sort((x,y)=>y[2]-x[2]);
  if(kind=='aether')return [['people',a(PEO.AFF[k]?.ties)],['faith',a(FAI.AFF[k]?.f)]];
  if(kind=='people')return [['aether',by(PEO.AFF,'ties')],['faith',a(FAI.CUL[k]?.f)]];
  return [['aether',by(FAI.AFF,'f')],['people',by(FAI.CUL,'f')]];
}
const like=(kind,k)=>matches(kind,k).filter(x=>x[1].length).map(([o,l])=>`<h2>${cap(BOOK[o].many)} that suit ${kind=='people'?'them':'it'}</h2><ul class="j-like">${l.map(([x,why])=>`<li style="--e:${glow(o,x)}">${opened(o)?`<a href="${at(o,x)}"><b>${esc(full3(o,x))}</b></a>`:`<b>${esc(full3(o,x))}</b>`}: ${esc(why)}.</li>`).join('')}</ul>`).join('');
/** How this entry would sit beside what the character already has. */
function beside(kind,k,p){
  const c={aether:mine.aether,people:mine.people,faith:mine.faith,[kind]:k}, pk=c.faith?p||(mine.faith==c.faith&&mine.patron)||patronOf(c):null, b=[];
  if(kind!='faith'&&c.aether&&c.people)b.push({t:`${AE[c.aether].n} and ${the(PEO.L[c.people].n)}`,l:[pairAP(c)]});
  if(kind!='people'&&c.aether&&c.faith)b.push({t:`${AE[c.aether].n} and ${church(c.faith)?'the Church':low(FAI.L[c.faith].s)}`,l:[pairAF(c,pk)]});
  if(kind!='aether'&&c.people&&c.faith)b.push({t:`${cap(the(PEO.L[c.people].n))} and ${church(c.faith)?'the Church':low(FAI.L[c.faith].s)}`,l:pairPF(c,pk)});
  return b.length?`<h2>Beside the rest of your character</h2>${boxes(b)}`:'';
}
const isMine=(kind,k,p)=>mine[kind]==k&&(!p||patronOf(mine)==p);
function chooser(kind,k,p){
  const on=isMine(kind,k,p), name=p?FAI.P[p][1]:full3(kind,k), l=missing(mine), was=mine[kind]&&!on?(p&&mine.faith==k?FAI.P[patronOf(mine)][1]:full3(kind,mine[kind])):'';
  return `<div class="j-choose">${on?`<p role="status"><b>\u2713 ${esc(name)} is part of your character.</b></p>${l.length?`<a class="j-go" href="${esc(link(l[0]))}">${SITE[l[0]].find}</a>`:'<button type="button" class="j-go" data-j="open">See my whole character</button>'}`
    :`<button type="button" class="main" data-choose="${[kind,k,p].filter(Boolean).join('.')}">Choose ${esc(low(name))}</button>${was?`<p>This would replace ${esc(low(was))}.</p>`:''}`}</div>`;
}
let order='match', words='', hay={};
const flat=e=>[e.t,e.line,e.r,...e.blocks.flatMap(b=>b.b?b.b.flatMap(x=>[x.t,...x.l,x.s||'']):b.q||b.cards?.map(x=>x[2]+' '+x[3]+(x[4]?' '+FAI.P[x[4]][3]+' '+FAI.P[x[4]][5]:''))||[])].join(' ').toLowerCase();
const seenAll=kind=>Object.keys(BOOK[kind].list);
function drawCards(kind){
  const d=mine.done[kind], pct=d.pct||{}, find=words.toLowerCase().split(/\s+/).filter(Boolean);
  // Whole words first, so that "sea" does not find "sealed". Parts of words only when nothing else does.
  const search=test=>seenAll(kind).filter(k=>find.every(w=>test(hay[kind+k]??=flat(entry(kind,k)),w)));
  let l=search((t,w)=>new RegExp('(^|[^\\p{L}])'+w.replace(/[^\p{L}\p{N}]/gu,'\\$&')+'(s|es)?(?![\\p{L}])','u').test(t));if(!l.length)l=search((t,w)=>t.includes(w));
  l=order=='match'&&Object.keys(pct).length?l.sort((a,b)=>(b==d.pick)-(a==d.pick)||(pct[b]??-1)-(pct[a]??-1)):[...l].sort((a,b)=>nameOf(kind,a).replace(/^The /,'').localeCompare(nameOf(kind,b).replace(/^The /,'')));
  document.getElementById('j-cards').innerHTML=l.map(k=>`<a class="j-card" href="${at(kind,k)}" style="--e:${glow(kind,k)}"><img src="${esc(artOf(kind,k))}" alt="" width="84" height="84" loading="lazy"><div><h3>${esc(full3(kind,k))}</h3><p>${esc(sub3(kind,k))}</p>${mine[kind]==k?'<span class="j-tag own">Yours</span>':''}${d.pick==k?'<span class="j-tag">Suggested</span>':''}${pct[k]!=null?`<span class="j-soft">${pct[k]}% match</span>`:kind=='aether'&&['aether','malicor'].includes(k)?'<span class="j-soft">Rare, ask your DM</span>':''}</div></a>`).join('');
  document.getElementById('j-count').textContent=l.length?find.length?`${l.length} of ${seenAll(kind).length} ${BOOK[kind].many} mention that.`:'':'Nothing mentions that. Try another word.';
}
function drawRead(kind,k,p){
  const tabs=`<nav class="j-tabs" aria-label="Encyclopedia">${KINDS.map(x=>`<a href="${at(x)}"${x==kind?' aria-current="page"':''}>${BOOK[x].tab}${opened(x)?'':'<small>Locked</small>'}</a>`).join('')}</nav>`, back=`<button type="button" data-j="close">${hidden[0]?.id=='res'?'Back to my result':'Back to the quiz'}</button>`;
  read.style.setProperty('--c','#a8e4e8');
  if(!opened(kind)){read.innerHTML=`<div class="in"><h1 id="j-rt" tabindex="-1">Your suggestion comes first</h1>${tabs}<p class="j-help">Take the ${kind=='aether'?'affinity':kind=='people'?'culture':'faith'} quiz to open these entries. After that, you can read all of them and choose any one you like.</p><div class="j-acts" style="margin-top:20px">${kind==here?`<button type="button" class="main" data-j="close">${SITE[kind].find}</button>`:`<a class="j-go" href="${esc(link(kind))}">${SITE[kind].find}</a>${back}`}</div></div>`;return}
  if(!k){
    read.innerHTML=`<div class="in"><h1 id="j-rt" tabindex="-1">${cap(BOOK[kind].many)} of Aeterno</h1>${tabs}<p class="j-help">Read as many as you like. Any entry can become part of your character, whatever the quiz suggested.</p>
    <div class="j-find" style="margin-top:18px"><label>Search every entry<input id="j-words" type="search" placeholder="Try sea, honor or Rogue" autocomplete="off" value="${esc(words)}"></label><label>Order<select id="j-order"><option value="match">Best match first</option><option value="name"${order=='name'?' selected':''}>A to Z</option></select></label></div>
    <p class="j-help" id="j-count" role="status"></p><div class="j-cards" id="j-cards"></div><div class="j-acts" style="margin-top:28px">${back}<button type="button" data-j="open">${missing(mine).length?'My character so far':'See my whole character'}</button></div></div>`;
    drawCards(kind);return;
  }
  const e=entry(kind,k,p), ids=p?FAI.SUB[k]:seenAll(kind), i=ids.indexOf(p||k), side=d=>{const x=ids[(i+d+ids.length)%ids.length];return p?[at('faith',k,x),FAI.P[x][1]]:[at(kind,x),full3(kind,x)]}, [P,N]=[side(-1),side(1)], pct=!p&&mine.done[kind].pct[k], other=kind=='faith'&&church(k)?(k=='hearth'?'heart':'hearth'):null;
  read.style.setProperty('--c',e.g);
  read.innerHTML=`<div class="in"><nav class="j-crumb" aria-label="Where you are"><a href="${at(kind)}">All ${BOOK[kind].many}</a>${p?`<a href="${at('faith',k)}">${esc(full3('faith',k))}</a>`:''}</nav>
  <div class="j-head${e.big?'':' small'}"><div><h1 id="j-rt" tabindex="-1">${esc(e.t)}</h1><p class="j-line">${esc(e.line)}</p>${pct!=null&&pct!==false?`<p>${mine.done[kind].pick==k?'<span class="j-tag">Suggested</span>':''}${pct?pct+'% match with your answers':'Your answers did not point here, but you can still choose it.'}</p>`:''}<p class="j-lead">${esc(e.r)}</p>${e.q?`<blockquote>\u201c${esc(e.q[0])}\u201d<p class="j-soft">${esc(cap(e.q[1]))}</p></blockquote>`:''}${chooser(kind,k,p)}</div><img src="${esc(e.img)}" alt="${esc(e.alt||'')}"></div>
  ${other?`<p style="margin-top:22px;max-width:none">The Church has two roads, and each has its own blessing. This one is ${k=='hearth'?'duty':'passion'}. <a href="${at('faith',other)}">Read about the road of ${k=='hearth'?'passion':'duty'}</a>.</p>`:''}
  ${e.blocks.map(b=>b.cards?(b.h?`<h2>${esc(b.h)}</h2>`:'')+cards(b.cards,e.g):asHTML({blocks:[b]})).join('')}
  ${beside(kind,k,p)}${p?'':like(kind,k)}
  <div style="margin-top:34px">${chooser(kind,k,p)}</div>
  <div class="j-step"><a href="${P[0]}">\u2190 ${esc(P[1])}</a><a href="${N[0]}">${esc(N[1])} \u2192</a></div><div class="j-acts" style="margin-top:18px">${back}</div></div>`;
}
let shown=[];
function openRead(kind,k,p){
  if(!KINDS.includes(kind))kind=here;if(k&&!valid[kind](k))k=p=undefined;if(p&&!(kind=='faith'&&FAI.SUB[k].includes(p)))p=undefined;
  load();shown=[kind,k,p];pane(read);drawRead(kind,k,p);land('j-rt');
}
function mountRead(){
  read.addEventListener('click',e=>{const t=e.target.closest('[data-choose]');if(!t)return;const n=[...read.querySelectorAll('.j-choose')].indexOf(t.closest('.j-choose')),y=t.getBoundingClientRect().top;choose(...t.dataset.choose.split('.'));drawRead(...shown);const x=read.querySelectorAll('.j-choose')[n]?.querySelector('.j-go');x?.focus({preventScroll:true});if(x)scrollBy({top:x.getBoundingClientRect().top-y,behavior:'instant'})});
  read.addEventListener('input',e=>{if(e.target.id=='j-words')words=e.target.value;else if(e.target.id=='j-order')order=e.target.value;else return;drawCards(shown[0])});
}
let here=null, bar, full, read, dlg, main, hidden=[], file=null, url='';
const steps=()=>KINDS.map(k=>[k,mine[k]]), left=()=>missing(mine);
function drawBar(){
  bar.innerHTML=steps().map(([k,v],i)=>`<a href="${k==here?'#':esc(link(k))}" data-j="${k==here?'here':''}"${v?` class="on" style="--c:${glow(k,v)}"`:''}${k==here?' aria-current="page"':''}><i aria-hidden="true">${v?'\u2713':i+1}</i><small>${SITE[k].tab}</small><b>${v?esc(short(k,v)):'Not yet'}</b></a>`).join('')+`<button type="button" data-j="open"${left().length?'':' class="all"'}><i aria-hidden="true">\u2605</i><small>Character</small><b>${3-left().length} of 3</b></button>`;
}
function drawNext(){
  const l=left(), html=l.length?`<div><h3>Step ${4-l.length} of 3: ${SITE[l[0]].find.replace(/^F/,'f')}</h3><p>${3-l.length?`You have ${list(KINDS.filter(k=>mine[k]).map(k=>short(k,mine[k])))}. `:''}What you find here carries over, and nudges the next quiz.${l.length==1?' After that, you get one report about your whole character.':''}</p></div><a class="j-go" href="${esc(link(l[0]))}">${SITE[l[0]].find}</a>`
    :`<div><h3>Your character is complete</h3><p>${esc(list(KINDS.map(k=>short(k,mine[k]))))}. See how they fit together, with everything that goes on your sheet. Or send them out to walk the roads of Aeterno in 3D.</p></div><div class="j-acts"><button type="button" class="j-go" data-j="open">See my whole character</button>${travel().replace('j-go','j-go ghost')}</div>`;
  const s=mine.done[here]?.pick, own=s&&mine[here]&&mine[here]!=s;
  document.querySelectorAll('[data-journey-next]').forEach(x=>{x.className='j-next';x.innerHTML=(own?`<p class="j-own"><b>Your own choice: ${esc(full3(here,mine[here]))}.</b> The quiz suggested ${esc(low(full3(here,s)))}. <button type="button" class="j-link" data-j="suggested">Use the suggestion instead</button></p>`:'')+html});
  document.querySelectorAll('[data-journey-explore]').forEach(x=>{x.innerHTML=here&&opened(here)?wayIn():''});
}
function refresh(){if(bar){drawBar();drawNext()}for(const f of watchers)f(mine)}

const selects=c=>`<div class="j-pick"><label>Character name<input id="j-who" maxlength="60" autocomplete="off" value="${esc(c.who||'')}"></label>${KINDS.map(k=>`<label>${SITE[k].done}<select id="j-${k}">${options(k,c[k])}</select></label>`).join('')}${c.faith?`<label>${esc(FAI.L[c.faith].pick)}<select id="j-patron">${FAI.SUB[c.faith].map(p=>`<option value="${p}"${p==patronOf(c)?' selected':''}>${esc(FAI.P[p][1])}</option>`).join('')}</select></label>`:''}</div>`;
function drawFull(){
  const c=shared||mine, l=missing(c), back=here?'Back to this quiz':'Close';
  if(l.length){
    full.innerHTML=`<div class="in"><h1 id="j-title" tabindex="-1">Your character so far</h1><p class="j-help">When all three are filled in, this page becomes one report about your whole character. You can take the quizzes in any order, or choose what you already know.</p>
    ${boxes(KINDS.map(k=>c[k]?{t:short(k,c[k]),l:[k=='aether'?`${cap(AE[c[k]].t)}. The element of ${AE[c[k]].m}.`:k=='people'?`${cap(PEO.L[c[k]].t)}.`:`${cap(FAI.L[c[k]].t)}.`],g:glow(k,c[k]),img:k=='aether'?elementArt(c[k]):k=='people'?faceArt(c[k]):emblem(c[k])}:{t:SITE[k].done,l:['Not chosen yet.']}))}
    <div class="j-acts" style="margin-top:20px">${l.map((k,i)=>k==here?`<button type="button" class="${i?'':'main'}" data-j="close">${SITE[k].find}</button>`:`<a class="j-go${i?' ghost':''}" href="${esc(link(k))}">${SITE[k].find}</a>`).join('')}<button type="button" data-j="close">${back}</button></div>
    <h2>Choose what you already know</h2>${selects(c)}${KINDS.some(opened)?wayIn():''}</div>`; return;
  }
  const r=report(c); full.style.setProperty('--c',r.g);
  full.innerHTML=`<div class="in"><div class="j-top"><div class="j-txt"><p>${shared?'Somebody shared this character with you':'A character of Aeterno'}</p><h1 id="j-title" tabindex="-1">${esc(r.title)}</h1><p class="j-line">${esc(r.line)}</p><p class="j-lead">${esc(r.lead)}</p>
   <div class="j-acts">${shared?'':travel()}<button type="button" class="${shared?'main':''}" data-j="image">Copy as image</button><button type="button" data-j="text">Copy as text</button><button type="button" data-j="link">Copy link</button></div><p class="j-soft" id="j-said" role="status"></p></div>
   <div class="j-art"><img src="${esc(r.art)}" alt="${esc(r.alt)}"><div class="j-seals">${r.seals.map(([s,n])=>`<img src="${esc(s)}" alt="Emblem: ${esc(n)}" title="${esc(n)}">`).join('')}</div></div></div>
   ${asHTML(r)}${shared?`<div class="j-acts" style="margin-top:36px"><a class="j-go" href="${esc(ROOT+SITE.aether.path)}">Build my own character</a></div>`:`<h2>Change a piece</h2><p class="j-help">Try another combination. The report updates as you choose.</p>${selects(c)}${KINDS.some(opened)?wayIn():''}<div class="j-acts" style="margin-top:24px">${travel()}<button type="button" data-j="image">Copy as image</button><button type="button" data-j="close">${back}</button><button type="button" data-j="reset">Start a new character</button></div>`}</div>`;
}
// The report and the encyclopedia each take the place of the quiz while they are open.
function pane(p){
  if(full.hidden&&read.hidden){hidden=[...main.children].filter(x=>x!=full&&x!=read&&x.matches('section')&&!x.hidden);hidden.forEach(x=>x.hidden=true)}
  for(const x of[full,read])x.hidden=x!=p;
}
// Links go to the top of the new page. The browser's Back button returns to where the reader was.
const spots={};let going=false;
const leave=()=>{spots[location.hash]=scrollY;going=true};
function land(id){const y=going?0:spots[location.hash]||0;going=false;document.getElementById(id)?.focus({preventScroll:true});scrollTo({top:y,behavior:'instant'})}
function openFull(){
  pane(full);drawFull();land('j-title');
}
function closeFull(){if(full.hidden&&read.hidden)return;full.hidden=read.hidden=true;shared=null;if(!hidden.some(x=>x.isConnected))hidden=[main.querySelector('#intro')].filter(Boolean);hidden.forEach(x=>x.hidden=false);refresh();const y=going?0:spots['']||0;going=false;scrollTo({top:y,behavior:'instant'})}
const strip=()=>history.replaceState(null,'',location.pathname+location.search);
function route(){
  const h=location.hash;
  if(h.startsWith('#c=')){const c=unpack(h.slice(3));load();for(const f of FIELDS)if(c[f]!=null&&mine[f]==null&&(!['patron','hold'].includes(f)||mine.faith==c.faith))mine[f]=c[f];for(const k of (h.split('~')[FIELDS.length]||'').split('.'))if(KINDS.includes(k))mine.done[k]??={pick:mine[k],pct:{}};mine=clean(mine);store();strip();refresh();return}
  if(h.startsWith('#character')){const c=h.startsWith('#character=')?unpack(h.slice(11)):null;shared=c&&pack(c)!=pack(mine)&&!missing(c).length?c:null;openFull();return}
  if(h.startsWith('#read')){shared=null;openRead(...h.slice(6).split('.'));return}
  closeFull();
}
async function copyImage(){
  const r=report(shared||mine), $=i=>dlg.querySelector('#'+i), say=t=>$('j-shot').textContent=t;say('Making your image\u2026');for(const i of['j-prev','j-save','j-share'])$(i).hidden=true;dlg.open||dlg.showModal();
  const job=picture(r);let put=null;
  // The clipboard must be asked during the click, so it is given the image as a promise.
  try{put=navigator.clipboard.write([new ClipboardItem({'image/png':job})]).then(()=>true,()=>false)}catch{}
  let b;try{b=await job}catch(e){console.error(e);say('This browser could not make the image. Use \u201cCopy as text\u201d instead.');return}
  file=new File([b],'aeterno-character.png',{type:'image/png'});URL.revokeObjectURL(url);url=URL.createObjectURL(b);const p=$('j-prev');p.src=url;p.alt=`The whole report as an image: ${r.title}, ${r.line}.`;p.hidden=false;$('j-save').href=url;$('j-save').download=file.name;$('j-save').hidden=false;
  try{$('j-share').hidden=!navigator.canShare?.({files:[file]})}catch{}
  const ok=put&&await Promise.race([put,new Promise(q=>setTimeout(q,5000,false))]);
  say(ok?'Copied. Paste it into a chat or message, or save it below.':'Your browser did not allow copying. Save the image below, or press and hold it (right-click on a computer) to copy or save.');
}
async function act(a){
  const said=t=>{const s=document.getElementById('j-said');if(s)s.textContent=t}, copy=async(t,ok)=>{try{await navigator.clipboard.writeText(t);said(ok)}catch{said('Your browser blocked copying. Select the text on this page, or take a screenshot.')}};
  if(a=='open'){leave();if(location.hash=='#character')openFull();else location.hash='character'}
  if(a=='close'||a=='here'){if(!full.hidden||!read.hidden){strip();going=false;closeFull()}}
  if(a=='image')copyImage();
  if(a=='text')copy(asText(report(shared||mine)),'Text copied. Paste it into a message to your DM.');
  if(a=='link')copy(`${ROOT}${SITE[here||'faith'].path}#character=${pack(shared||mine)}`,'Link copied. It opens this report for anyone. Your own notes are not in it.');
  if(a=='name'){const c=shared||mine;let s;do s=PEO.NAME[c.people]();while(s==sample[c.people]);sample[c.people]=s;full.querySelector('.j-name').textContent=s}
  if(a=='suggested'){const k=mine.done[here].pick;choose(here,k);drawNext()}
  // A new character starts from the first quiz, with the old answers cleared on all three pages.
  if(a=='reset'){mine={words:{},done:{}};store();try{for(const k of['aether-reading','aeterno-culture','aeterno-faith'])localStorage.removeItem(k)}catch{}const to=ROOT+SITE.aether.path;if(here=='aether'){strip();location.reload()}else location.href=to}
}
/** Put the journey on a page. kind: which quiz this page is. */
function mount(kind){
  here=kind;load();main=document.querySelector('main');document.head.append(el('style',{textContent:CSS}));
  bar=el('nav',{id:'j-bar',ariaLabel:'Your character, in three steps'});main.prepend(bar);
  full=el('section',{id:'j-full',className:'band',hidden:true});read=el('section',{id:'j-read',className:'band',hidden:true});main.append(full,read);mountRead();
  dlg=el('dialog',{id:'j-dlg'});dlg.setAttribute('aria-label','Your character as an image');dlg.innerHTML='<h2>Your character as an image</h2><p id="j-shot" role="status"></p><img id="j-prev" alt="" hidden><div class="j-acts"><a class="j-go" id="j-save" hidden>Save image</a><button type="button" id="j-share" hidden>Share</button><button type="button" id="j-shut">Close</button></div>';document.body.append(dlg);
  dlg.onclick=e=>{if(e.target==dlg||e.target.id=='j-shut')dlg.close();if(e.target.id=='j-share')navigator.share({files:[file]}).catch(()=>{})};
  document.addEventListener('click',e=>{if(e.target.closest('a[href^="#read"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)leave();const t=e.target.closest('[data-j]');if(!t||!t.dataset.j)return;if(t.dataset.j=='here')e.preventDefault();act(t.dataset.j)});
  full.addEventListener('change',e=>{const f=e.target.id.slice(2);if(!FIELDS.includes(f))return;put({[f]:e.target.value});const id=e.target.id,y=scrollY,was=missing(mine).length;drawFull();if(was)scrollTo(0,y);const again=document.getElementById(id);again?.focus({preventScroll:true});if(!was)again?.scrollIntoView({block:'center'})});
  // Another tab may have changed the character.
  addEventListener('storage',e=>{if(e.key==KEY){load();refresh()}});addEventListener('hashchange',route);
  refresh();route();
}
return {mount,put,finish,at,entry,powers:k=>powers(k),powerCards:k=>cards(powers(k),PEO.L[k].g),lean,options,pack,unpack,report,asText,patronOf,AE,get now(){return load()},onChange:f=>watchers.push(f),get open(){return !!full&&!full.hidden}};
