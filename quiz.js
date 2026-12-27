// The quiz itself. Lore is in lore.js, questions are in questions.js, emblems are in emblems.js.
{
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 9 story questions, 3 narrowing rounds, 2 patron questions, and one about how the faith is held.
const G=Q.length/3, STORY=9, FIN=STORY+F.length, N=FIN+3, art=EMBLEM, church=k=>k=='hearth'||k=='heart';
let ans=[], notes={}, at=-1, name='', aff='', cul='', fresh=false, set=null, seen=[];
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// The Church's two roads read as one name in a sentence.
const named=o=>list([...new Set(Object.keys(o).map(x=>low(church(x)?L[x].n:L[x].s)))]);
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1), low=s=>s.replace(/^The /,'the '), cap=s=>s[0].toUpperCase()+s.slice(1);
// A new quiz: three groups of story questions, none from the last quiz, with questions and answers in a new order.
function deal(){
  const g=mix([...Array(G).keys()].filter(i=>!seen.includes(i))).slice(0,3); seen=g;
  const q=mix(g.flatMap(i=>[i*3,i*3+1,i*3+2]));
  return {q,f:F.map(f=>Math.random()*f.v.length|0),p:q.map(i=>mix([...Q[i][1].keys()]).join('')),v:Math.random()*2|0};
}
const fits=(x,k)=>x[1]==k?3:x[2].split(' ').includes(k)?1.5:0;
const nudge=(o,k)=>{const i=o?Object.keys(o.f).indexOf(k):-1;return i<0?0:i<o.s?3:1.5};
const push=(af,cu,k)=>nudge(AFF[af],k)+nudge(CUL[cu],k);
// Ties resolve by the answers given, not by a fixed order.
function tie(a,n){let h=n*31+7;a.slice(0,STORY).forEach((v,i)=>h=(h*17+v*(i+3)+n*5)%997);return h}
function tally(a,st=set,af=aff,cu=cul){
  const s=Object.fromEntries(K.map(k=>[k,push(af,cu,k)])), cards=[], T=k=>tie(a,K.indexOf(k)); let win=null;
  const rank=()=>[...K].sort((x,y)=>s[y]-s[x]||T(x)-T(y));
  for(let i=0;i<FIN;i++){
    if(i<STORY){ if(a[i]==null)break; const x=Q[st.q[i]][1][a[i]]; K.forEach(k=>s[k]+=fits(x,k)) }
    else { const f=F[i-STORY], c=rank().slice(0,f.k).sort((x,y)=>T(x)*7%31-T(y)*7%31||T(x)-T(y)); cards[i]=c;
      if(a[i]==null)break; s[c[a[i]]]+=f.p;
      // The last narrowing round decides: whichever faith is chosen there comes first.
      if(i==FIN-1){win=c[a[i]];s[win]=Math.max(s[win],...K.filter(k=>k!=win).map(k=>s[k]+.5))} }
  }
  const order=rank(); if(win){order.splice(order.indexOf(win),1);order.unshift(win)}
  // The most any faith could score for this player, so the percentages always follow the order.
  const top=st.q.length/3*6+F.reduce((n,f)=>n+f.p,0)+Math.max(...K.map(k=>push(af,cu,k)));
  return {s,order,win,cards,pct:k=>Math.min(100,Math.round(s[k]/top*100))};
}
// The patron inside a faith. Affinity, culture and the road taken lean the scale, and the player's own choice decides.
const base=(k,p,af,cu)=>(p.slice(2)==af&&/^[sh]_/.test(p)?3:AFF[af]?.p.split(' ').includes(p)?1.5:0)+(CUL[cu]?.p.split(' ').includes(p)?1.5:0)+(church(k)&&P[p][0]==k?2:0);
const pq=(k,st=set)=>PQ[k][st.v%PQ[k].length];
function patron(a,st=set,af=aff,cu=cul){
  const k=tally(a,st,af,cu).win, all=Object.keys(P), T=p=>tie(a,all.indexOf(p)+20), s=Object.fromEntries(SUB[k].map(p=>[p,base(k,p,af,cu)]));
  const rank=l=>[...l].sort((x,y)=>s[y]-s[x]||T(x)-T(y));
  if(a[FIN]==null)return {k,order:rank(SUB[k])};
  const fit=pq(k,st)[1][a[FIN]][1].split(' '), size=Math.max(Math.min(4,SUB[k].length-1),fit.length+1);
  const cards=[...rank(fit),...rank(SUB[k].filter(p=>!fit.includes(p)))].slice(0,size).sort((x,y)=>T(x)-T(y));
  fit.forEach(p=>s[p]+=3); let win=null;
  if(a[FIN+1]!=null){win=cards[a[FIN+1]];s[win]+=9}
  return {k,cards,win,order:rank(SUB[k])};
}
window.faiths={tally,patron,deal,push,Q,F,K,FIN,N};

const state=()=>({ans,notes,at,name,aff,cul,set,seen});
function save(){try{localStorage.setItem('aeterno-faith',JSON.stringify(state()))}catch{}}
function show(id){for(const x of['intro','quiz','wait','res'])$(x).hidden=x!=id;scrollTo(0,0);$('t-'+id).focus({preventScroll:true})}
function tint(o){const r=document.documentElement.style;r.setProperty('--a',L[o[0]].g);r.setProperty('--b',L[o[1]].g)}
const ASKP={hearth:'Whose voice would you listen for?',order:'Which of these could you say, and mean it?',sages:'Which lesson sounds the most like yours?',dread:'Which of these is closest to the truth?'}; ASKP.heart=ASKP.wyrd=ASKP.hearth;
const title=i=>i<STORY?Q[set.q[i]][0]:i<FIN?F[i-STORY].v[set.f[i-STORY]].q:i==N-1?'And how do you keep your faith?':i==FIN?pq(tally(ans).win)[0]:ASKP[tally(ans).win]||'Which of these is closest to you?';

// ---- The wheel of emblems, on the intro and before the result
const wall=(id,big)=>{$(id).innerHTML=K.map((k,i)=>`<i data-k="${k}" style="--i:${i};--c:${L[k].g}"><b style="background-image:url('${art(k)}')"></b></i>`).join('')+`<div class="big" style="--c:${L[big].g}"><img src="${art(big)}" class="on" alt=""><img alt=""><span>${L[big].n}</span></div>`};
function feature(id,k,pic=k,text=L[k].n){
  const w=$(id), b=w.querySelector('.big'), [x,y]=b.querySelectorAll('img'), on=x.classList.contains('on')?x:y, off=on==x?y:x;
  off.src=art(pic); off.classList.add('on'); on.classList.remove('on'); b.querySelector('span').textContent=text; b.style.setProperty('--c',L[k].g);
  w.querySelectorAll('i.lit').forEach(i=>i.classList.remove('lit')); w.querySelector(`[data-k=${k}]`).classList.add('lit');
}
const start=mix(K.filter(k=>k!='heart')); wall('faces',start[0]); $('faces').querySelector(`[data-k=${start[0]}]`).classList.add('lit');
if(!still){let n=0;setInterval(()=>{if(!$('intro').hidden&&!document.hidden){const k=start[++n%start.length];feature('faces',k);tint([k,start[(n+1)%start.length]])}},2600)}

// ---- Questions
function options(){
  if(at<STORY)return [...set.p[at]].map(i=>[+i,Q[set.q[at]][1][i][0]]);
  if(at<FIN)return tally(ans.slice(0,at)).cards[at].map((k,i)=>[i,F[at-STORY].v[set.f[at-STORY]].a[k]]);
  if(at==FIN)return pq(tally(ans).win)[1].map((x,i)=>[i,x[0]]);
  if(at==FIN+1)return patron(ans.slice(0,at)).cards.map((p,i)=>[i,P[p][9]]);
  return HOLD.map((x,i)=>[i,x[0]]);
}
function ask(){
  const o=options(), h=$('t-quiz'); h.textContent=title(at); h.classList.remove('go'); void h.offsetWidth; h.classList.add('go');
  $('count').textContent=`Question ${at+1} of ${N}`; $('stage').textContent=at<STORY?'Finding your leanings':at<FIN?'Narrowing it down':at<N-1?'Finding who answers':'One last thing';
  $('bar').setAttribute('aria-valuenow',at); $('bar').firstElementChild.style.clipPath=`inset(0 ${100-at/N*100}% 0 0)`;
  $('opts').innerHTML=o.map(([v,x])=>`<label class="opt"><input type="radio" name="a" id="a${v}" value="${v}"${ans[at]===v?' checked':''}><span>${esc(x)}</span></label>`).join('');
  $('note').value=notes[at]||''; $('need').textContent=''; dis();
  $('next').textContent=at==N-1?'See my faith':'Continue';
  if(at>2)tint(tally(ans.slice(0,at)).order); show('quiz'); save();
}
function dis(){$('next').setAttribute('aria-disabled',ans[at]==null)}

// ---- The reveal: emblems go dark one by one, from furthest to closest. Then the patron steps forward.
let timers=[];
function reveal(){
  if(still)return result();
  const o=tally(ans).order, n=o.length, p=patron(ans).win; tint(o); save(); wall('spin',o[n-1]); $('spin').querySelector('span').textContent=''; show('wait');
  timers=[...o].reverse().map((k,i)=>setTimeout(()=>{if(i<n-1){$('spin').querySelector(`[data-k=${k}]`).classList.add('out');if(i>7)feature('spin',o[n-2-i]);kick(1)}else{feature('spin',k);kick(5)}},300+i*180));
  timers.push(setTimeout(()=>{feature('spin',o[0],p,P[p][1]);kick(5)},4300),setTimeout(result,5700));
}

// ---- The result
let last=null;
const ONLY={hearth:1,heart:1,wyrd:1,sages:1,order:1,dread:1}; // faiths whose patrons are gods, spirits or houses, not ways of keeping it
const PICKHELP={hearth:'Most believers honor the whole Reverent Family and favor one of them. This is the one your answers point to.',wyrd:'Few people worship only one great spirit. This is the one your answers point to.',
 sages:'The faithful choose one of the twelve as their teacher. This is the one your answers point to.',order:'Eleven Imperial Houses rule in the Emperor\u2019s name, and everyone in the Empire answers to somebody. This is where your answers point.',
 dread:'These are three very different stories. This is the one your answers point to.',way:'Believers keep this faith in different ways. This is the one that sounds like you.'}; PICKHELP.heart=PICKHELP.hearth;
const labels=p=>p.startsWith('h_')?[['Office',P[p][3]],['House words',P[p][4]],[p=='h_lumen'?'Custom':'Its prince',P[p][6]]].concat(p=='h_lumen'?[]:[['Element',`${AFF[p.slice(2)].n}, ${AFF[p.slice(2)].tag}`]]):[['Stands for',P[p][3]],[P[p][0]=='wyrd'?'Form':P[p][0]=='sages'?'Song':'Symbol',P[p][4]],['How you keep it',P[p][6]]];
function culture(k,p){
  const c=CUL[cul]; if(!c)return null;
  const t=c.f[k], w=low(c.n).startsWith('the ')?low(c.n):'the '+c.n, body=[];
  body.push(t?`This is a natural fit for ${w}: ${t}.`:`This is not a common faith among ${w}. Who brought it to you, and what did your family say?`);
  if(cul=='empire'&&(church(k)||k=='thorn'))body.push('The Church of the Reverent Mother is outlawed in the Empire, and its believers are put to death. You are a hidden believer. Even your family may not know.');
  else if(cul=='empire'&&!t)body.push('The Empire has no patience for faiths besides its own, so you learned to keep this one quiet.');
  if(k=='order'&&cul!='empire')body.push(p=='h_lumen'?'You were not born to the Empire\u2019s great families, but the Throne takes servants from many peoples.':cul=='dova'?'Dova have served the Imperial Houses for ages. You would be sworn to yours, not born to it, and few would think to ask your opinion of it.':'The Imperial Houses are families of the Empire Abantu. You would serve yours as a sworn retainer, a soldier, a scholar or a trusted guest.');
  if(cul=='dova'&&p=='hisui')body.push('Be careful. Your own people dread this spirit as the Great Wyrm, and never speak its name lightly. Following it would be a terrible secret.');
  if(cul=='caledoni'&&(k=='dread'||k=='thorn'))body.push('Nowhere is this more dangerous than in the kingdom where you were raised.');
  body.push(`This gave a small push toward ${named(c.f)}.`);
  return {title:`Your people: ${c.n}`,body,g:L[Object.keys(c.f)[0]].g};
}
function affinity(k,p){
  const x=AFF[aff]; if(!x)return null;
  const t=x.f[k], own=p.slice(2)==aff, body=[];
  body.push(own&&k=='order'?(aff=='lumen'?'Light belongs to the Dragon\u2019s own seat, which has stood empty for ages. A child who carries it would be a miracle, or a threat.':`This is the element that ${P[p][1]} carries. People will assume you came through the Rite of First Light.`)
    :own&&k=='sages'?`This is the element of ${P[p][1]}\u2019s own Song. Your teachers will say that it was never a coincidence.`
    :t?`It suits this faith: ${t}.`:`${x.n} is not what people expect to find here. Is it a gift from the one you pray to, or something you have to explain?`);
  body.push(`${x.n} gave a small push toward ${named(x.f)}.`);
  return {title:`Your affinity: ${x.n}, ${x.tag}`,body,g:x.g};
}
// People with a tie to the Empire of Dawn also learn which Imperial House is nearest to them.
function house(k,p){
  if(k=='order'||(cul!='empire'&&k!='sages'))return null;
  const h=k=='sages'?p.slice(2):aff; if(!P['h_'+h])return cul=='empire'?{title:'Your Imperial House',body:['You grew up in the Empire, so one of its eleven Imperial Houses has a claim on you. Each carries one element of the Aether. Add your affinity to see which house matches it, or choose the one you like best from the list under the Divine Order below.']}:null;
  const e=P['h_'+h];
  return {id:'h_'+h,title:h=='lumen'?'The Dragon Throne':`${e[1]}, ${e[2]}`,body:[k=='sages'?`In the Empire of Dawn, ${h=='lumen'?`light belongs to the Throne itself, because it was ${P[p][1]}\u2019s`:`this is the house that ${P[p][1]} is said to have blessed`}.${cul=='empire'?' It has the first claim on you.':' If your story ever leads there, this is the gate to knock on.'}`:`${AFF[aff].n} is ${h=='lumen'?'the element of the Throne':'the element of this house'}, so it has the first claim on you, whatever you pray to in secret.`,`${e[3]}. ${e[4]} ${e[5]}`]};
}
const facts=e=>[[`What you do: ${e.rite[0]}`,e.rite[1]],['Where it comes from',e.hist],['How people know you',e.sign],['The law, and what others think',`${STAND[e.st][2]} ${e.seen}`],['Threads to other faiths',e.tie]];
// What a faith gives: [heading, main line, detail]
const gifts=k=>{const b=BLESS[k];return [[`Keepsake: ${b.keep}`,`${L[k].carry} It works as a Holy Symbol, if your class uses one.`],['Welcome',b.welcome],[`Once per Long Rest: ${b.name}`,b.text]]};
const lead=k=>{const p=[...SUB[k]].sort((x,y)=>base(k,y,aff,cul)-base(k,x,aff,cul))[0];return base(k,p,aff,cul)>(church(k)?2:0)?p:null};
const firsts=k=>L[k].r.split('. ').slice(0,2).join('. ')+'.';
const box=(id,b)=>{const x=$(id);x.hidden=!b;if(b)x.innerHTML=(b.id?`<div class="mini"><img src="${art(b.id)}" alt=""><h3>${b.title}</h3></div>`:`<h3${b.g?` style="color:${b.g}"`:''}>${b.title}</h3>`)+b.body.map(x=>`<p style="max-width:none">${x}</p>`).join('')};
$('wheel').innerHTML='<circle cx="100" cy="100" r="96" fill="none" stroke="#d9b65c" stroke-width=".8"/><circle cx="100" cy="100" r="82" fill="none" stroke="#d9b65c" stroke-width=".8"/>'+['lumen','pir','kryos','nox','hydor','adamas','aer','tempus','est','gaea','interitus','non'].map((a,i)=>`<g transform="rotate(${i*30} 100 100)"><path d="M100 5L104 11L100 17L96 11Z" fill="${AFF[a].g}"/><path d="M100 4V18" transform="rotate(15 100 100)" stroke="#d9b65c" stroke-width=".6"/></g>`).join('');
function result(){
  timers.forEach(clearTimeout);
  const r=tally(ans), k=r.win, e=L[k], pt=patron(ans), p=pt.win, z=P[p], st=STAND[e.st], hold=HOLD[ans[N-1]], who=name.trim();
  // Only one of the Church's two roads is ever suggested, and never beside the other.
  const subs=[]; for(const x of r.order.slice(1))if(subs.length<3&&!(church(x)&&(church(k)||subs.some(church))))subs.push(x);
  const run=pt.order.filter(x=>x!=p).slice(0,2), cu=culture(k,p), af=affinity(k,p), ho=house(k,p), ps=p.startsWith('h_')&&p!='h_lumen'?z[1]+', '+z[2]:`${z[1]}, ${z[2]}`;
  const asks=[...e.ask,z[8],hold[3]], nt=e.note||(p=='otsu'?'Kingdom law forbids the worship of Otsukimi, and its followers are cursed with a terrible hunger. Talk with your DM before you choose this one.':'');
  tint(r.order); last={r,k,e,p,z,st,hold,who,subs,run,cu,af,ho,ps,asks,nt};
  $('for').textContent=who?`What ${who} believes`:'What your character believes';
  $('t-res').textContent=e.n; $('st').textContent=st[0]+' in the Kingdom'; $('st').style.setProperty('--c',st[1]); $('kin').textContent=cap(e.t);
  $('read').textContent=e.r; $('quote').textContent=`\u201c${e.q[0]}\u201d`; $('by').textContent=cap(e.q[1]);
  $('art').src=art(k); $('art').alt=`Emblem of ${low(e.n)}`; $('art2').src=art(p); $('art2').alt=`Emblem of ${low(z[1])}`; 
  $('pick').textContent=`${e.pick}: ${z[1]}`; $('pickhelp').textContent=PICKHELP[k]||PICKHELP.way;
  $('patron').innerHTML=`<img src="${art(p)}" alt="" width="640" height="640"><div class="b"><div><h3 style="font-size:30px">${z[1]}</h3><p class="t">${cap(z[2])}</p></div><p>${z[5]}</p><dl>${labels(p).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="small" style="color:var(--soft)">${z[7]}</p></div>`;
  $('nextt').textContent=ONLY[k]?'Also close to you':'Other ways to keep it';
  $('next2').innerHTML=run.map(x=>`<div class="box mini" style="display:flex"><img src="${art(x)}" alt=""><p><b>${P[x][1]}</b>, ${P[x][2]}. ${P[x][3]}.</p></div>`).join('');
  $('dm').hidden=!nt; $('dm').innerHTML=nt?`<b>Talk to your DM</b><p>${nt}</p>`:'';
  $('believe').textContent=e.believe; $('facts').innerHTML=facts(e).map(([t,x])=>`<div class="box"><h3>${t}</h3><p>${x}</p></div>`).join('');
  $('holdt').textContent=`How you hold it: ${hold[1]}`; $('hold').textContent=hold[2]; $('cls').textContent=e.cls; $('say').innerHTML=e.say.map(x=>`<span>${x}</span>`).join('');
  $('gifts').innerHTML=gifts(k).map(([t,x],i)=>`<div class="box${i==2?' hot':''}"><h3>${t}</h3><p style="max-width:none">${x}</p></div>`).join(''); $('rule').textContent=BLESSRULE;
  $('asks').innerHTML=asks.map(x=>`<li>${x}</li>`).join('');
  box('culbox',cu||{title:'Who are your people?',body:[`Faith looks different from one people to the next. <a href="${OUT.culture}">Take the culture quiz</a>, then choose \u201cChange my answers\u201d and press Back to add your culture here.`]});
  box('affbox',af||{title:'Do you know your Aether affinity?',body:[`Everyone in Aeterno leans toward one element. <a href="${OUT.aether}">Take the Aether Affinity quiz</a>, then add it here the same way.`]});
  box('housebox',ho);
  $('subs').innerHTML=subs.map(x=>{const l=lead(x);return `<div class="box" style="--c:${L[x].g}"><img src="${art(x)}" alt="" width="320" height="320"><h3>${L[x].n}</h3><p>${firsts(x)}</p><p class="small" style="color:var(--soft)">${STAND[L[x].st][0]}. ${r.pct(x)}% match.${l?` You might look first at ${low(P[l][1])}.`:''}</p></div>`}).join('');
  $('rows').innerHTML=r.order.map((x,i)=>`<div class="row${i<4?' on':''}"><span>${L[x].s}</span><u><i style="width:${r.pct(x)}%;background:${L[x].g};animation-delay:${.2+i*.05}s"></i></u><span>${r.pct(x)}%</span></div>`).join('');
  const w=Object.keys(notes).map(Number).filter(i=>i<N&&notes[i]?.trim()).sort((a,b)=>a-b); last.w=w;
  $('words').hidden=!w.length; $('words').querySelector('dl').innerHTML=w.map(i=>`<dt>${esc(title(i))}</dt><dd>${esc(notes[i].trim())}</dd>`).join('');
  journey.put({faith:k,patron:p,hold:ans[N-1]},fresh); if(w.length)journey.put({words:{faith:w.map(i=>[title(i),notes[i].trim()])}},fresh); fresh=false;
  $('said').textContent=''; show('res'); save();
}
$('all').innerHTML=K.filter(k=>k!='heart').map(k=>{const e=L[k];return `<details><summary><img src="${art(k)}" alt="" loading="lazy" width="52" height="52"><span>${e.n}<small>${STAND[e.st][0]}. ${k=='hearth'?'The faith of the Kingdom':cap(e.t)}</small></span></summary><div class="txt"><p>${e.hist}</p><p>${e.believe}</p><p><b>${e.rite[0]}.</b> ${e.rite[1]}</p><p><b>How others see it.</b> ${e.seen}</p><p><b>What it gives you.</b> ${k=='hearth'?`By duty: ${BLESS.hearth.name}. ${BLESS.hearth.text} By passion: ${BLESS.heart.name}. ${BLESS.heart.text}`:`${BLESS[k].name}. ${BLESS[k].text}`} (Once per Long Rest.)</p>${e.note?`<p><b>Talk to your DM.</b> ${e.note}</p>`:''}<div class="two">${SUB[k].map(p=>`<div class="mini"><img src="${art(p)}" alt="" loading="lazy" width="64" height="64"><p><b>${P[p][1]}</b>, ${P[p][2]}. ${P[p][3]}. ${P[p][5]}</p></div>`).join('')}</div></div></details>`}).join('');
$('copytxt').onclick=async()=>{
  const {r,k,e,p,z,st,hold,who,subs,run,cu,af,ho,ps,asks,nt,w}=last, part=b=>b?['',b.title,...b.body]:[];
  const txt=[`${who?who+': ':''}${e.n}`,`${cap(e.t)}. ${st[0]} in the Kingdom.`,'',e.r,'',`${e.pick}: ${ps}`,z[5],...labels(p).map(([a,b])=>`${a}: ${b}`),`Also close: ${run.map(x=>P[x][1]).join(', ')}`,'',`What you believe: ${e.believe}`,'',...facts(e).map(([a,b])=>`${a}. ${b}`),'',`How you hold it: ${hold[1]}. ${hold[2]}`,'','What your faith gives you:',...gifts(k).map(([a,b])=>`${a}. ${b}`),BLESSRULE,'',`Things you might say: ${e.say.join(' ')}`,'',`Paths that come naturally: ${e.cls} ${z[7]}`,'','Questions to bring your character to life:',...asks.map(x=>'- '+x),...part(cu),...part(af),...part(ho),...(nt?['',`Talk to your DM: ${nt}`]:[]),'',`Close to: ${subs.map(x=>`${L[x].n} (${r.pct(x)}%)`).join(', ')}`,...(w.length?['','In my own words:',...w.map(i=>`${title(i)}\n${notes[i].trim()}`)]:[])].join('\n');
  try{await navigator.clipboard.writeText(txt);$('said').textContent='Text copied. Paste it into a message to your DM.'}
  catch{$('said').textContent='Your browser blocked copying. Select the text on this page, or take a screenshot.'}
};

// ---- The result as one picture. Runs twice: once to find the height, once to paint.
const HEAD='"Goudy Bookletter 1911","Goudy Old Style",Georgia,serif', BODY='"Alegreya Sans",Candara,"Segoe UI",sans-serif';
function paint(x,H,pic){
  const {r,k,e,p,z,st,hold,who,subs,run,cu,af,ho,asks,nt,w}=last, W=1200, M=64, INK='#f0ece4', SOFT='#c0bac2', FULL=W-2*M, CW=526, RX=W-M-CW;
  const text=(s,X,y,wd,font,lh,col=INK)=>{x.font=font;x.fillStyle=col;x.textBaseline='alphabetic';
    for(const para of String(s).split('\n')){let line='';
      for(let word of para.split(' ')){
        while(x.measureText(word).width>wd){let n=word.length;while(n>1&&x.measureText(word.slice(0,n)).width>wd)n--;if(line){x.fillText(line,X,y+lh*.75);y+=lh;line=''}x.fillText(word.slice(0,n),X,y+lh*.75);y+=lh;word=word.slice(n)}
        const t=line?line+' '+word:word; if(x.measureText(t).width>wd){x.fillText(line,X,y+lh*.75);y+=lh;line=word}else line=t}
      x.fillText(line,X,y+lh*.75);y+=lh}
    return y};
  const path=(X,y,wd,h,rad)=>{x.beginPath();x.roundRect?x.roundRect(X,y,wd,h,rad):x.rect(X,y,wd,h)};
  const frame=(X,y,wd,h,rad,fill,stroke,lw=2)=>{path(X,y,wd,h,rad);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke()}};
  const seal=(q,X,y,d)=>x.drawImage(pic[q],X,y,d,d), disc=(X,y,d,c)=>{x.beginPath();x.arc(X,y,d,0,7);x.fillStyle=c;x.fill()};
  const head=(s,X,y,wd=FULL,c=INK)=>text(s,X,y,wd,`38px ${HEAD}`,46,c);
  // A titled box. Measured with invisible ink first, so that boxes side by side match in height.
  const inner=(X,y,wd,t,lines,c)=>{y=text(t,X+24,y+20,wd-48,`29px ${HEAD}`,38,c||INK)+2;for(const[s,f,lh,cl]of lines)y=text(s,X+24,y,wd-48,f||`22px ${BODY}`,lh||31,cl)+4;return y+16};
  const size=(...a)=>{x.globalAlpha=0;const b=inner(...a);x.globalAlpha=1;return b-a[1]};
  const boxes=(y,list)=>{const h=Math.max(...list.map((b,i)=>size(list.length>1&&i?RX:M,y,list.length>1?CW:FULL,...b)));list.forEach((b,i)=>{const X=list.length>1&&i?RX:M,wd=list.length>1?CW:FULL;frame(X,y,wd,h,14,'#2c2b31',b[2]||'#625e6b');inner(X,y,wd,...b)});return y+h+18};
  const block=b=>[b.title,b.body.map(s=>[s.replace(/<[^>]+>/g,'')]),b.g];
  x.fillStyle='#212024';x.fillRect(0,0,W,H);
  for(const [X,y,c] of[[80,40,e.g],[1130,760,L[subs[0]].g]]){const g=x.createRadialGradient(X,y,0,X,y,800);g.addColorStop(0,c+'44');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,W,H)}
  let y=text(who?`What ${who} believes`:'What your character believes',M,64,CW-20,`24px ${BODY}`,34);
  y=text(e.n,M,y+8,CW-20,`58px ${HEAD}`,64);
  y=text(cap(e.t),M,y+10,CW-20,`700 24px ${BODY}`,34,e.g);
  y=text(st[0]+' in the Kingdom',M,y,CW-20,`700 20px ${BODY}`,30,st[1]);
  y=text(e.r,M,y+12,CW-20,`24px ${BODY}`,35);
  const qy=y+20; y=text(`\u201c${e.q[0]}\u201d`,M+20,qy,CW-40,`26px ${HEAD}`,34);y=text(cap(e.q[1]),M+20,y+2,CW-40,`19px ${BODY}`,27,SOFT);x.fillStyle=e.g;x.fillRect(M,qy,3,y-qy);
  // The wheel of twelve elements, the faith's emblem, and the patron's over its edge
  const cx=RX+CW/2, cy=70+CW/2, R=CW/2-6; x.strokeStyle='#d9b65c';x.lineWidth=2;for(const q of[R,R*.855]){x.beginPath();x.arc(cx,cy,q,0,7);x.stroke()}
  ['lumen','pir','kryos','nox','hydor','adamas','aer','tempus','est','gaea','interitus','non'].forEach((a,i)=>{x.save();x.translate(cx,cy);x.rotate(i*Math.PI/6);x.translate(0,-R*.928);x.fillStyle=AFF[a].g;x.beginPath();x.moveTo(0,-15);x.lineTo(10,0);x.lineTo(0,15);x.lineTo(-10,0);x.fill();x.restore()});
  seal('F_'+k,cx-R*.78,cy-R*.78,R*1.56); {disc(cx+R*.7,cy+R*.7,R*.37,'#212024');seal(p,cx+R*.36,cy+R*.36,R*.68)}
  y=Math.max(y,70+CW+36)+44;
  x.fillStyle='rgba(41,40,46,.9)';x.fillRect(0,y,W,H-y);x.fillStyle='#45424d';x.fillRect(0,y,W,2);
  y=head(`${e.pick}: ${z[1]}`,M,y+44)+14;
  {const X=M+216,wd=FULL-240,go=Y=>{Y=text(cap(z[2]),X,Y+22,wd,`700 24px ${BODY}`,34,e.g);Y=text(z[5],X,Y+4,wd,`23px ${BODY}`,33)+6;for(const[a,b]of labels(p))Y=text(`${a}: ${b}`,X,Y+2,wd,`21px ${BODY}`,30);return text(z[7],X,Y+6,wd,`19px ${BODY}`,27,SOFT)+18};
   x.globalAlpha=0;const h=Math.max(go(y)-y,208);x.globalAlpha=1;frame(M,y,FULL,h,14,'#2c2b31',e.g);go(y);seal(p,M+24,y+24,166);y+=h+14}
  y=text(`Also close to you: ${run.map(q=>`${P[q][1]} (${P[q][3].toLowerCase()})`).join('; ')}.`,M,y,FULL,`21px ${BODY}`,30,SOFT);
  if(nt)y=boxes(y+16,[['Talk to your DM',[[nt]],e.g]]);
  y=head('What to know before you play',M,y+30)+14;
  y=boxes(y,[['What you believe',[[e.believe]],e.g]]);
  const f=[...facts(e).map(([t,b])=>[t,[[b]]]),[`How you hold it: ${hold[1]}`,[[hold[2]]]],['Paths that come naturally',[[e.cls],['None of this is a rule.',`19px ${BODY}`,27,SOFT]]],['Things you might say',e.say.map(s=>[s,`24px ${HEAD}`,33,e.g])]];
  for(let i=0;i<f.length;i+=2)y=boxes(y,f.slice(i,i+2));
  y=head('What your faith gives you',M,y+26)+14;
  const gf=gifts(k).map(([t,b],i)=>[t,[[b]],i==2?e.g:0]);y=boxes(y,gf.slice(0,2));y=boxes(y,[gf[2]]);y=text(BLESSRULE,M,y-4,FULL,`19px ${BODY}`,27,SOFT);
  y=head('Questions to bring your character to life',M,y+26)+12;
  for(const q of asks){const y0=y;y=text(q,M+20,y+4,FULL-20,`23px ${BODY}`,33)+4;x.fillStyle=e.g;x.fillRect(M,y0,4,y-y0);y+=12}
  const own=[cu,af].filter(Boolean).map(block); if(own.length)y=boxes(y+20,own);
  if(ho?.id)y=boxes(y+(own.length?0:20),[block({...ho,g:e.g})]);
  y=head('Faiths close to you',M,y+26)+14;
  const cw=(FULL-48)/3; let low_=y; subs.forEach((q,i)=>{const X=M+i*(cw+24);seal('F_'+q,X,y,110);let v=text(L[q].n,X+126,y+2,cw-126,`27px ${HEAD}`,33,L[q].g);v=text(STAND[L[q].st][0],X+126,v+2,cw-126,`19px ${BODY}`,26,SOFT);v=text(r.pct(q)+'% match',X+126,v,cw-126,`700 19px ${BODY}`,26);low_=Math.max(low_,v,y+110)});
  y=low_+34;
  y=head('Your closest matches',M,y)+14;
  r.order.slice(0,8).forEach((q,i)=>{const X=i%2?RX:M,Y=y+(i>>1)*42,b=i<4?'700 ':'',v=r.pct(q);text(L[q].s,X,Y,260,`${b}22px ${BODY}`,32);frame(X+264,Y+8,196,18,9,'#403e47');if(v)frame(X+264,Y+8,Math.max(18,v*1.96),18,9,L[q].g);x.textAlign='right';text(v+'%',X+CW,Y,90,`${b}22px ${BODY}`,32);x.textAlign='left'});
  y+=4*42+30;
  if(w.length){y=head('In your own words',M,y)+8;for(const i of w){y=text(title(i),M,y+8,FULL,`700 23px ${BODY}`,32);y=text(notes[i].trim(),M,y,FULL,`23px ${BODY}`,32)+8}y+=22}
  x.fillStyle='#45424d';x.fillRect(M,y,FULL,2);
  return text('Find your faith: pauldepew.github.io/Faiths-of-Aeterno',M,y+20,FULL,`21px ${BODY}`,30,SOFT)+34;
}
const pull=async src=>{const i=new Image();i.src=src;await i.decode();return i};
async function picture(){
  const need={[last.p]:last.p}; [last.k,...last.subs].forEach(q=>need['F_'+q]=q);
  const pic=Object.fromEntries(await Promise.all(Object.entries(need).map(async([a,b])=>[a,await pull(art(b))])));
  await Promise.all([`64px ${HEAD}`,`25px ${BODY}`,`700 25px ${BODY}`].map(f=>document.fonts?.load(f).catch(()=>{})));
  const c=document.createElement('canvas'),x=c.getContext('2d'); c.width=c.height=1;
  const H=Math.ceil(paint(x,6000,pic)), z=Math.min(1.5,Math.sqrt(15e6/(1200*H)));
  c.width=1200*z;c.height=H*z;x.scale(z,z);x.imageSmoothingQuality='high';paint(x,H,pic);
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('no image')),'image/png'));
}
let file=null, url='';
async function copyImage(){
  const say=t=>$('shot').textContent=t; say('Making your image\u2026'); $('saveimg').hidden=$('shareimg').hidden=true; $('prev').hidden=true;
  $('dlg').open||$('dlg').showModal();
  const job=picture(); let put=null;
  // The clipboard must be asked during the click, so it is given the image as a promise.
  try{put=navigator.clipboard.write([new ClipboardItem({'image/png':job})]).then(()=>true,()=>false)}catch{}
  let b; try{b=await job}catch(err){console.error(err);say('This browser could not make the image. Use \u201cCopy as text\u201d instead.');return}
  file=new File([b],`aeterno-faith-${last.k}.png`,{type:'image/png'}); URL.revokeObjectURL(url); url=URL.createObjectURL(b);
  const p=$('prev'); p.src=url; p.alt=`Your full result as an image: ${last.e.n}, ${last.z[1]}.`; p.hidden=false;
  $('saveimg').href=url; $('saveimg').download=file.name; $('saveimg').hidden=false;
  try{$('shareimg').hidden=!navigator.canShare?.({files:[file]})}catch{}
  const ok=put&&await Promise.race([put,new Promise(r=>setTimeout(r,4000,false))]);
  say(ok?'Copied. Paste it into a chat or message, or save it below.':'Your browser did not allow copying. Save the image below, or press and hold it (right-click on a computer) to copy or save.');
}
$('copy').onclick=$('copy2').onclick=copyImage;
$('shareimg').onclick=()=>navigator.share({files:[file]}).catch(()=>{});
$('closedlg').onclick=()=>$('dlg').close(); $('dlg').onclick=x=>{if(x.target==$('dlg'))$('dlg').close()};

// ---- Buttons and saving
// Before a quiz starts, take over whatever the other quizzes already know.
function sync(){if(at>=0||ans.length)return;const c=journey.now;if(c.who&&document.activeElement!=$('who')){name=c.who;$('who').value=name}aff=c.aether||'';cul=c.people||'';$('aff').value=aff;$('cul').value=cul}
journey.onChange(sync);
function go(){sync();at<0?show('intro'):at>=N?result():ask()}
const pickers={aff:[AFF,x=>`${x.n}, ${x.tag}`],cul:[CUL,x=>x.n]};
for(const i in pickers){const[o,f]=pickers[i];$(i).innerHTML='<option value="">I do not know yet</option>'+Object.entries(o).map(([k,x])=>`<option value="${k}">${f(x)}</option>`).join('');
  $(i).onchange=()=>{if(i=='aff')aff=$(i).value;else cul=$(i).value;ans.length=Math.min(ans.length,STORY);save();journey.put({[i=='aff'?'aether':'people']:$(i).value})}} // everything after the story questions depends on these
$('start').onclick=()=>{name=$('who').value;if(!set||!ans.length)set=deal();at=0;go()};
$('who').oninput=()=>{name=$('who').value;save();journey.put({who:name})};
$('who').onkeydown=x=>{if(x.key=='Enter')$('start').click()};
$('opts').onchange=x=>{const v=+x.target.value;if(ans[at]!==v){ans[at]=v;ans.length=at<STORY?Math.min(ans.length,Math.max(at+1,STORY)):at+1}$('need').textContent='';dis();save();kick(3)};
$('note').oninput=()=>{notes[at]=$('note').value;save()};
$('form').onsubmit=x=>{x.preventDefault();if(ans[at]==null){$('need').textContent='Choose the answer closest to yours to continue.';return}at++;if(at>=N){fresh=true;reveal()}else go()};
$('skip').onclick=result;
$('back').onclick=()=>{at--;go()};
$('change').onclick=()=>{at=0;go()};
$('again').onclick=()=>{ans=[];notes={};name='';$('who').value='';set=null;at=-1;save();go()};

// Motes of colored light. They stir when an answer is chosen.
let stir=0; function kick(n){stir=Math.max(stir,n)}
if(!still){
  const c=$('motes'),x=c.getContext('2d'),R=Math.random; let W,H,last=0;
  const size=()=>{const d=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)}; size(); addEventListener('resize',size);
  const M=Array.from({length:48},(_,i)=>({x:R(),y:R(),r:1+R()*2.6,v:.008+R()*.02,t:R()*7,c:L[K[i%K.length]].g}));
  const frame=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;stir*=.96;x.clearRect(0,0,W,H);
    for(const m of M){m.t+=dt;m.y-=m.v*dt*(1+stir*5);m.x+=Math.sin(m.t*.7)*.006*dt*(1+stir*4);if(m.y<-.02){m.y=1.02;m.x=R()}
      x.fillStyle=m.c;x.globalAlpha=.12;x.beginPath();x.arc(m.x*W,m.y*H,m.r*3.2,0,7);x.fill();x.globalAlpha=.4+.3*Math.sin(m.t*1.6);x.beginPath();x.arc(m.x*W,m.y*H,m.r,0,7);x.fill()}
    requestAnimationFrame(frame)}; requestAnimationFrame(frame);
}

const good=s=>s&&s.q?.length==STORY&&s.q.every(i=>Q[i])&&s.f?.length==F.length&&s.f.every((i,j)=>F[j].v[i])&&s.p?.length==STORY&&s.p.every((p,i)=>[...p].sort().join('')==[...Q[s.q[i]][1].keys()].join(''))&&s.v>=0;
function boot(d){
  if(!d||!Array.isArray(d.ans))try{d=JSON.parse(localStorage.getItem('aeterno-faith'))}catch{}
  if(d&&Array.isArray(d.ans)){
    seen=Array.isArray(d.seen)?d.seen:[];name=d.name||'';aff=AFF[d.aff]?d.aff:'';cul=CUL[d.cul]?d.cul:'';$('who').value=name;$('aff').value=aff;$('cul').value=cul;
    if(good(d.set)){set=d.set;ans=d.ans.map(v=>v==null?null:+v);notes=d.notes||{};at=Math.min(d.at,N);
      // Saved answers must still make sense. If anything fails to resolve, start again.
      try{for(let i=0;i<at;i++){const keep=at;at=i;const ok=options().some(([v])=>v===ans[i]);at=keep;if(!ok)throw 0}}catch{at=-1;ans=[]}}
  }
  go();
}
const hot=window.claude?.hot; hot?.snapshot?.(state);
const begin=d=>{boot(d);journey.mount('faith')};
hot?.ready?hot.ready(begin):begin(hot?.data);
}
