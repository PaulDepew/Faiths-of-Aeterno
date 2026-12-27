// Emblems, drawn in code to match the house crests: a disc, a double ring and one flat symbol.
// Each is [background, foreground, symbol]. The symbol fits a 100 x 100 square. The twelve house crests are images.
const EMBLEM=(()=>{
const T=Math.PI*2, xy=(r,a,cx=50,cy=50)=>[+(cx+r*Math.sin(a)).toFixed(1),+(cy-r*Math.cos(a)).toFixed(1)];
const ring=(n,f,off=0)=>[...Array(n)].map((_,i)=>f(T*i/n+off,i)).join('');
const c=(x,y,r,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`, p=(d,a='')=>`<path d="${d}" ${a}/>`;
const L=(d,w=3)=>p(d,`fill="none" stroke="F" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`), B=(d,w=2)=>p(d,`fill="none" stroke="B" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const star=(x,y,r,q=.4,n=5)=>p('M'+[...Array(n*2)].map((_,i)=>xy(i%2?r*q:r,T*i/n/2,x,y).join(' ')).join('L')+'Z');
const rays=(n,a,b,w=2.4,off=0)=>ring(n,t=>L(`M${xy(a,t)}L${xy(b,t)}`,w),off);
const rose=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${ring(5,a=>{const[u,v]=xy(12,a,0,0);return c(u,v,10,'stroke="B" stroke-width="1.6"')})}${ring(5,a=>{const[u,v]=xy(6,a,0,0);return c(u,v,6.4,'stroke="B" stroke-width="1.4"')},T/10)}${c(0,0,4.6,'stroke="B" stroke-width="1.4"')}${p('M-2 1A2.4 2.4 0 1 1 1 2','fill="none" stroke="B" stroke-width="1.2" stroke-linecap="round"')}</g>`;
const leaf=(x,y,r,l=9,w=3.4)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${l/1.4}" transform="rotate(${r} ${x} ${y})"/>`;
const waves=(y,n=3,g=9,w=3)=>[...Array(n)].map((_,i)=>L(`M${22+i*4} ${y+i*g}q7 -7 14 0t14 0t14 0t${14-i*8} 0`,w)).join('');
const flame='M50 16C54 30 70 38 70 56A20 20 0 0 1 30 56C30 46 38 42 40 32C46 36 48 28 50 16Z', heart='M50 70C28 54 32 38 41 38C46 38 49 41 50 45C51 41 54 38 59 38C68 38 72 54 50 70Z';
const eye=(x,y,w,h,r)=>p(`M${x-w} ${y}Q${x} ${y-h*2} ${x+w} ${y}Q${x} ${y+h*2} ${x-w} ${y}Z`)+c(x,y,r,'fill="B"')+c(x,y,r*.42);
const moon=(x,y,r)=>p(`M${x+r*.35} ${y-r*.937}A${r} ${r} 0 1 0 ${x+r*.35} ${y+r*.937}A${r} ${r} 0 0 1 ${x+r*.35} ${y-r*.937}Z`);
const paw=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="7.5" ry="6"/><ellipse cx="-8.6" cy="-4" rx="2.8" ry="3.8"/><ellipse cx="-3.2" cy="-8" rx="2.8" ry="4"/><ellipse cx="3.2" cy="-8" rx="2.8" ry="4"/><ellipse cx="8.6" cy="-4" rx="2.8" ry="3.8"/></g>`;
const kok=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-20" y="8" width="40" height="13" rx="6.5"/><rect x="-15" y="-7" width="30" height="13.5" rx="6.7"/><rect x="-10" y="-21" width="20" height="12.5" rx="6.2"/><circle cx="-4" cy="-15" r="1.6" fill="B"/><circle cx="4" cy="-15" r="1.6" fill="B"/></g>`;
const tree=L('M50 78V46M50 60L36 46M50 56L64 42M50 48L42 34M50 46L58 32',4)+ring(9,a=>{const[x,y]=xy(19,a,50,37);return c(x,y,7.4)})+c(50,37,13)+L('M50 70Q40 74 32 82M50 72Q50 80 48 84M50 70Q60 74 68 82',2.6);
const gear=(r,n=10)=>c(50,50,r)+ring(n,a=>{const[x,y]=xy(r+3,a);return `<rect x="${x-3.6}" y="${y-4.5}" width="7.2" height="9" rx="1" transform="rotate(${a/T*360} ${x} ${y})"/>`});
const horns='<path d="M50 72C40 72 38 58 40 48L60 48C62 58 60 72 50 72Z"/>';
const G={
// ---- Faiths
hearth:['#4d5a72','#f7f4ee',L('M50 58V84M50 74Q40 74 37 66M50 78Q60 77 63 69',3)+leaf(38,68,-50,9,4)+leaf(62,71,50,9,4)+rose(50,40,1.12)],
heart:['#6b3550','#fbe6ec',rose(50,34,.82)+L('M50 52C28 58 34 74 50 66C66 58 74 72 58 82M50 52C70 56 68 70 50 66C36 62 26 74 42 82',3.6)],
hird:['#24434a','#cfe6e2',tree],
accord:['#33502f','#dcebc0',L('M20 60L36 46Q42 41 48 46L62 58',8)+L('M80 60L64 46Q58 41 52 46L40 57',8)+B('M52 46L40 57M45 62L49 65M51 60L56 64',2)+L('M26 32Q50 20 74 32M30 74Q50 86 70 74',2.6)+leaf(38,26,60,8,3)+leaf(50,23,90,8,3)+leaf(62,26,120,8,3)+leaf(40,80,120,8,3)+leaf(50,83,90,8,3)+leaf(60,80,60,8,3)],
mirage:['#7a4a1c','#ffdfa4',eye(50,48,25,12,7.5)+L('M24 68q6 -5 12 0t12 0t12 0t12 0M30 76q5 -4 10 0t10 0t10 0t10 0M28 30q6 -5 12 0t12 0t12 0t8 0',2.6)],
folk:['#5b4a35','#efdcb4',kok(50,57,1.2)+L('M50 32V24',2.6)+leaf(45,22,-60,7,3)+leaf(56,20,50,7,3)],
wyrd:['#2f3f35','#e5d59c',p('M50 80C40 78 36 66 34 54C30 50 27 44 28 36C33 40 38 42 42 42L58 42C62 42 67 40 72 36C73 44 70 50 66 54C64 66 60 78 50 80Z')+c(42,56,3,'fill="B"')+c(58,56,3,'fill="B"')+p('M46 68L54 68L50 73Z','fill="B"')+L('M40 38C32 32 32 22 34 16M34 28L26 24M60 38C68 32 68 22 66 16M66 28L74 24',3.4)],
wave:['#174452','#a9e6e8',p('M18 66C24 34 52 20 72 34C82 42 78 56 66 54C60 53 58 46 63 43C52 40 44 52 50 66Z')+L('M20 74q8 -6 16 0t16 0t16 0t12 0',3.2)],
order:['#7d1f22','#f2c65f',c(50,51,10)+rays(12,14,18.5,2.4)+L(`M${xy(27,.95,50,51)}A27 27 0 1 1 ${xy(27,-.72,50,51)}`,6)+L(`M${xy(27,.42,50,51)}A27 27 0 0 1 ${xy(27,1,50,51)}`,2.6)+ring(17,(a,i)=>i<4||i>14?'':`<path d="M50 14.5L54.5 21.5H46.5Z" transform="rotate(${a/T*360} 50 51)"/>`)+`<g transform="translate(32 31) rotate(-37)">${p('M-7 -4C-3 -9 6 -9 12 -4.500L20 -3L21 0L11 1.500L18 5L5 7L-7 4Z')}${L('M-1 -7L-11 -13M4 -8L-3 -16',2.4)}${L('M7 7L3 12',1.8)}${c(6,-3.6,1.5,'fill="B"')}</g>`],
horizon:['#7c3f2a','#ffd79a',p('M28 60A22 22 0 0 1 72 60Z')+ring(5,(a,i)=>{const t=-T/4+T/2*(i+.5)/5;return L(`M${xy(27,t,50,60)}L${xy(34,t,50,60)}`,2.8)})+p('M50 34L62 66L50 78L38 66Z','stroke="B" stroke-width="2.4"')+B('M50 36V76',2)+L('M18 70H34M66 70H82M26 78H40M60 78H74',3)],
design:['#3b4757','#dfe7ee',c(50,50,17)+ring(8,a=>{const[x,y]=xy(22,a);return star(x,y,8,.45,5)})+c(50,50,9,'fill="B"')+c(50,50,4.4)],
sun:['#3a3560','#f6e3a2',c(42,50,13)+ring(12,a=>L(`M${xy(17,a,42,50)}L${xy(22,a,42,50)}`,2.4))+c(68,50,21,'fill="B"')+moon(66,50,19)],
thorn:['#1f1c20','#d98a90',rose(50,36,.86)+L('M50 52C48 62 54 70 48 84M58 32',3.2)+L('M36 60C60 56 62 70 40 72C60 72 66 80 50 84',2.6)+L('M42 58L38 53M57 62L63 59M43 72L37 68M58 78L64 77',2.4)],
sages:['#1e4a41','#e9d79a',ring(12,a=>{const d=a/T*360;return `<path d="M50 14Q57 22 50 31Q43 22 50 14Z" transform="rotate(${d} 50 50)"/>`})+c(50,50,10,'fill="none" stroke="F" stroke-width="2.4"')+c(50,50,4)],
dread:['#141316','#b9a9b0',p('M28 30Q50 20 72 30Q74 58 50 82Q26 58 28 30Z')+p('M34 42Q42 38 47 46Q40 52 34 42ZM66 42Q58 38 53 46Q60 52 66 42ZM50 52L46 62H54Z','fill="B"')+B('M42 69Q50 65 58 69',2.4)],
// ---- Paragons
mother:['#4d5a72','#eef1f6',rose(50,34,.82)+p('M24 56C30 52 36 58 42 60H58C64 58 70 52 76 56C74 68 64 76 58 78V86H42V78C36 76 26 68 24 56Z')+B('M42 60Q50 66 58 60M42 78H58',2)],
knight:['#8b2b2b','#fff4e4',p(flame,'transform="translate(0 4)"')+p('M50 46C56 54 58 58 56 66A8 8 0 0 1 43 64C42 56 48 54 50 46Z','fill="B"')],
librarian:['#2c3a5c','#dfe6fb',eye(33,50,14,8,4.6)+eye(67,50,14,8,4.6)+moon(50,28,8)+L('M34 70H66M40 76H60',2.4)],
smith:['#4a3427','#e8c08b',`<g transform="rotate(-35 50 50)"><rect x="46" y="40" width="8" height="42" rx="3"/><path d="M28 24H66L76 33L66 42H28Z"/></g>`+star(76,68,5)+star(30,72,4)],
watcher:['#57525f','#e9edf2',c(50,50,33,'fill="#121115"')+c(50,50,29,'fill="none" stroke="#8d8794" stroke-width="1.4"')+p('M50 30L54 36V54H46V36Z','fill="#e9edf2"')+p('M40 54H60V57.5H40ZM48 58H52V68H48Z','fill="#e9edf2"')+c(50,70,3,'fill="#e9edf2"')],
crone:['#2d3b2a','#d5cfa6',p('M42 82C46 70 36 62 40 48C42 40 38 34 34 28L40 32L41 22L46 34L51 18L54 34L63 22L60 36L70 30C64 38 60 42 60 50C60 62 56 70 60 82Z')+p('M43 50Q46 45 49 50Q46 56 43 50ZM52 50Q55 45 58 50Q55 56 52 50Z','fill="B"')+B('M47 64Q50 61 54 64',2)+L('M42 80L32 84M60 80L69 84',3)],
dancer:['#7a1f33','#ffd9c4',ring(10,a=>`<path d="M50 14C55 20 55 24 50 29C45 24 47 21 50 14Z" transform="rotate(${a/T*360} 50 50)"/>`)+p(heart,'transform="translate(0 -2)"')],
painter:['#2b2a55','#f3e6ff',star(50,38,14,.42)+star(32,58,9,.42)+star(68,56,10,.42)+star(48,72,7,.42)+star(28,36,4.5)+star(73,34,5)+star(63,75,4)],
explorer:['#1f4a5e','#f2ead2',p('M26 66H74L66 78H34Z')+L('M50 66V20',3.2)+p('M54 24Q80 40 54 58Z')+c(61,41,5.4,'fill="B"')+c(61,41,2.2)+p('M46 30Q26 44 46 58Z')+L('M18 84q8 -5 16 0t16 0t16 0t14 0',2.6)],
troubadour:['#3f2b52','#f2c98a',p('M22 50Q50 22 78 50H22Z')+L('M22 50Q50 78 78 50',3.4)+c(50,50,9,'fill="B"')+c(50,50,9,'fill="none" stroke="F" stroke-width="2.6"')+p('M50 41A9 9 0 0 1 50 59Z')+L('M36 30L32 22M50 26V17M64 30L68 22',3)+c(36,72,2.4)+c(50,76,2.4)+c(64,72,2.4)],
// ---- Arch-wyrds
koke:['#4a5240','#d9d7c0',p('M20 74C18 50 32 28 52 28C70 28 82 48 80 74Z')+p('M24 50C30 34 44 26 56 29C68 32 74 42 76 50C70 46 66 54 60 49C54 45 50 54 44 49C38 45 32 56 24 50Z','fill="#8fae5d"')+c(42,60,2.8,'fill="B"')+c(58,60,2.8,'fill="B"')+B('M44 68Q50 71 56 68',2.2)],
ingon:['#6b4415','#ffd98c',ring(14,a=>`<path d="M50 15L57 34H43Z" transform="rotate(${a/T*360} 50 50)"/>`)+c(50,50,20,'stroke="B" stroke-width="2"')+c(43,46,2.6,'fill="B"')+c(57,46,2.6,'fill="B"')+p('M44 54H56L50 61Z','fill="B"')+B('M50 60V64M50 64Q45 68 41 65M50 64Q55 68 59 65',2)],
hvit:['#38526a','#f6fbff',c(33,34,9)+c(67,34,9)+c(33,34,4,'fill="B"')+c(67,34,4,'fill="B"')+p('M50 26C72 26 76 48 70 60C66 72 58 78 50 78C42 78 34 72 30 60C24 48 28 26 50 26Z')+c(41,48,2.8,'fill="B"')+c(59,48,2.8,'fill="B"')+p('M44 60H56L50 67Z','fill="B"')+B('M50 66V71',2)],
koosh:['#3b6178','#eaf6f7',p('M50 40C44 26 28 22 14 30C24 32 28 36 30 42C24 42 20 44 18 48C28 47 36 50 42 56L50 78L58 56C64 50 72 47 82 48C80 44 76 42 70 42C72 36 76 32 86 30C72 22 56 26 50 40Z')+c(50,38,6)+p('M50 41L47 47H53Z','fill="B"')+L('M30 70q6 -5 12 0M60 72q6 -5 12 0',2.4)],
kudaa:['#23472f','#d6eeb5',p('M50 82C42 76 40 64 39 54L30 50L40 47Q50 42 60 47L70 50L61 54C60 64 58 76 50 82Z')+c(45,56,2.2,'fill="B"')+c(55,56,2.2,'fill="B"')+L('M43 44C36 38 34 28 34 16M36 32L24 28M35 24L26 16M57 44C64 38 66 28 66 16M64 32L76 28M65 24L74 16',3)+leaf(24,24,-40,7,3)+leaf(76,24,40,7,3)+leaf(50,34,0,8,3.2)],
herio:['#3b4440','#c8ded2',p('M18 48C20 28 36 18 50 18C64 18 80 28 82 48Q50 56 18 48Z')+c(36,36,4.4,'fill="B"')+c(54,30,5,'fill="B"')+c(67,40,3.6,'fill="B"')+p('M40 54H60C58 64 62 72 64 82H36C38 72 42 64 40 54Z')+c(46,64,2,'fill="B"')+c(54,64,2,'fill="B"')],
raythe:['#17181f','#a9b2cf',p('M24 18L38 32H62L76 18C80 40 74 54 62 62L50 82L38 62C26 54 20 40 24 18Z')+p('M34 44L45 49L37 52ZM66 44L55 49L63 52Z','fill="#ffcf6b"')+p('M45 70H55L50 76Z','fill="B"')],
whims:['#5a4330','#f3dcae',paw(50,52,1.25)+ring(8,a=>{const[x,y]=xy(33,a);return `<g transform="rotate(${a/T*360} ${x} ${y})">${paw(x,y,.42)}</g>`})],
hisui:['#123f36','#8fe0b2',L('M66 24C44 16 26 28 34 42C42 54 68 48 68 62C68 76 44 80 28 72',9)+B('M50 24L48 28M38 30L42 33M39 42L43 39M54 48L52 53M66 54L62 57M62 70L59 66M46 74L46 70',1.8)+p('M62 16L80 24L68 34L58 30Z')+c(69,24,1.8,'fill="B"')],
otsu:['#2a2440','#f4eefc',p('M24 16L42 34H58L76 16C80 44 70 66 50 82C30 66 20 44 24 16Z')+p('M32 46Q40 42 45 50Q37 52 32 46ZM68 46Q60 42 55 50Q63 52 68 46Z','fill="B"')+p('M46 68H54L50 74Z','fill="B"')+p('M50 26C55 32 55 36 50 41C45 36 45 32 50 26Z','fill="#c2566e"')+B('M30 58L38 60M31 63L39 64M70 58L62 60M69 63L61 64',1.8)],
manma:['#3f6b3a','#dff2a8',c(34,32,10)+c(66,32,10)+c(34,31,4,'fill="B"')+c(66,31,4,'fill="B"')+p('M50 34C74 34 84 50 80 62C77 74 64 78 50 78C36 78 23 74 20 62C16 50 26 34 50 34Z')+B('M28 54Q50 72 72 54',3)+c(46,46,1.4,'fill="B"')+c(54,46,1.4,'fill="B"')],
// ---- The Dragon Sages: one scale around each element
s_lumen:['#7a5a18','#ffeeb5',c(50,50,13)+rays(12,19,30,3)],
s_pir:['#7d2419','#ffc27a',p(flame,'transform="translate(0 3)"')+p('M50 48C55 56 57 60 55 66A7 7 0 0 1 44 65C43 58 48 56 50 48Z','fill="B"')],
s_kryos:['#30506b','#eaf6ff',ring(6,a=>`<g transform="rotate(${a/T*360} 50 50)">${L('M50 50V20M50 30L43 23M50 30L57 23M50 39L45 34M50 39L55 34',2.8)}</g>`)],
s_nox:['#1c1830','#cabaf2',moon(48,50,26)+star(66,44,7)+star(72,62,4)],
s_hydor:['#164a63','#a9e2f7',p('M50 16C62 32 70 42 70 54A20 20 0 0 1 30 54C30 42 38 32 50 16Z')+B('M38 54q6 -5 12 0t12 0M40 63q5 -4 10 0t10 0',2.8)],
s_adamas:['#6b2c4c','#ffd3e6',p('M50 16L74 40L50 84L26 40Z')+B('M26 40H74M50 16L40 40L50 84L60 40Z',2)],
s_aer:['#2f6166','#dcfbfb',L('M20 42H58A9 9 0 1 0 49 33M20 54H70A9 9 0 1 1 61 63M26 66H48A7 7 0 1 1 41 73',4)],
s_tempus:['#2a4268','#e3eeff',p('M56 14L30 54H48L42 86L70 44H52Z')],
s_est:['#7a4419','#ffd9ab',p('M50 18L78 34V66L50 82L22 66V34Z')+B('M22 34L50 50L78 34M50 50V82',2.4)+B('M36 26L64 42',1.6)],
s_gaea:['#4b3a22','#cfe79c',L('M50 82V44',3.6)+p('M50 52C32 52 24 40 24 26C40 26 50 36 50 52ZM50 46C50 30 60 20 76 20C76 36 66 46 50 46Z')+L('M34 82H66',3)],
s_interitus:['#1d4643','#a8ecdf',p('M50 20C68 20 74 34 72 46C71 53 66 55 64 60V68H36V60C34 55 29 53 28 46C26 34 32 20 50 20Z')+c(41,45,6,'fill="B"')+c(59,45,6,'fill="B"')+p('M50 52L46 59H54Z','fill="B"')+B('M45 62V68M50 62V68M55 62V68',1.8)+L('M36 78Q50 70 64 78',2.6)+leaf(33,76,-60,7,3)+leaf(67,76,60,7,3)],
s_non:['#0f0f18','#aab4f5',c(50,50,17,'fill="#000"')+c(50,50,17,'fill="none" stroke="F" stroke-width="2"')+L('M24 58C16 48 40 32 66 34M76 42C84 52 60 68 34 66',3)+star(27,28,3.4)+star(74,74,3)],
};
// ---- Ways of keeping the smaller faiths. They borrow the colors of their faith.
const house=p('M22 50L50 24L78 50H70V78H30V50Z');
const WAY={
hird1:L('M50 20V50M50 50Q34 54 22 74M50 50Q42 62 38 82M50 50V84M50 50Q58 62 62 82M50 50Q66 54 78 74',4)+leaf(40,28,-60,10,4)+leaf(60,28,60,10,4),
hird2:p('M16 74L42 28L54 48L62 38L84 74Z')+p('M42 28L50 42L43 46L36 42L33 44Z','fill="B"')+star(70,24,5)+star(24,32,4),
hird3:p('M50 34C46 24 34 22 24 28C32 30 36 34 38 40C34 42 32 46 30 52C38 48 44 50 48 56L50 66L52 56C56 50 62 48 70 52C68 46 66 42 62 40C64 34 68 30 76 28C66 22 54 24 50 34Z')+L('M36 74q7 -5 14 0t14 0',3)+c(50,20,2.6),
accord1:p('M22 50H78C78 68 66 78 50 78C34 78 22 68 22 50Z')+L('M38 42q-5 -6 0 -11t0 -10M50 42q-5 -6 0 -11t0 -10M62 42q-5 -6 0 -11t0 -10',3),
accord2:p('M36 84V62L24 48C21 43 27 39 31 43L38 50V26C38 20 46 20 46 26V44H48V20C48 14 56 14 56 20V44H58V25C58 19 66 19 66 25V48H68V34C68 28 75 28 75 34V58C75 68 70 74 66 78V84Z'),
accord3:'<ellipse cx="38" cy="58" rx="9" ry="14" transform="rotate(-8 38 58)"/><ellipse cx="62" cy="42" rx="9" ry="14" transform="rotate(8 62 42)"/>'+c(33,39,2.6)+c(38,37,2.6)+c(43,38,2.4)+c(57,22,2.4)+c(62,21,2.6)+c(67,23,2.6)+L('M38 76V84M62 60V70',2.4)+leaf(33,79,-55,7,3)+leaf(67,64,55,7,3),
mirage1:L('M36 40C36 24 64 24 64 41C64 52 50 52 50 62',6)+c(50,74,4.4)+L('M22 84q7 -4 14 0t14 0t14 0t14 0',2.4),
mirage2:p('M30 46H70V78H30Z')+L('M37 46V36A13 13 0 0 1 63 36V46',6)+c(50,58,5,'fill="B"')+p('M47 60H53V70H47Z','fill="B"'),
mirage3:c(62,34,11)+p('M14 72Q34 42 52 60Q66 72 86 60V74Q50 90 14 74Z')+B('M34 53Q44 62 40 80',2),
folk1:house+p('M43 78V62A7 7 0 0 1 57 62V78Z','fill="B"')+c(66,74,3,'fill="B"'),
folk2:kok(36,62,.8)+kok(66,54,.55)+L('M20 80H80',3),
folk3:p('M74 20C52 22 36 38 32 66L38 60C58 58 72 44 74 20Z')+B('M66 30Q48 42 40 58',2)+L('M34 64L28 80',3)+star(62,70,7)+star(44,24,4),
wave1:c(50,36,15)+c(50,36,10.5,'fill="none" stroke="B" stroke-width="2"')+waves(62,2,10,3.4),
wave2:L('M50 78A28 28 0 1 1 78 50A20 20 0 0 1 44 62A14 14 0 0 1 50 36A9 9 0 0 1 58 50',5),
wave3:p('M30 24H66A6 6 0 0 1 72 30V70H36A6 6 0 0 1 30 64Z')+B('M40 36H62M40 45H62M40 54H56',2.6)+L('M24 80q7 -5 14 0t14 0t14 0t12 0',2.8),
horizon1:p('M26 46C38 32 58 32 66 46L78 36V60L66 50C58 62 38 62 26 46Z')+c(37,44,2.2,'fill="B"')+waves(70,1,9,3.2),
horizon2:c(50,50,21,'fill="none" stroke="F" stroke-width="5"')+c(50,50,7)+rays(8,8,32,3.6),
horizon3:p('M50 34C42 28 30 27 20 30V70C30 67 42 68 50 74C58 68 70 67 80 70V30C70 27 58 28 50 34Z')+B('M50 36V72M28 40Q36 39 43 42M28 49Q36 48 43 51M72 40Q64 39 57 42M72 49Q64 48 57 51',2),
design1:gear(24)+star(50,50,17,.42).replace('/>',' fill="B"/>'),
design2:`<g transform="translate(-13 9) scale(.86)">${gear(20,9)}${c(50,50,8,'fill="B"')}</g><g transform="translate(37 -2) scale(.6)">${gear(20,8)}${c(50,50,8,'fill="B"')}</g>`,
design3:`<g transform="translate(8 0)">${gear(18,9)}${c(50,50,7,'fill="B"')}</g>`+L('M16 40H30M12 50H28M16 60H30M24 80H78',3),
sun1:p('M28 62A22 22 0 0 1 72 62Z')+ring(7,(a,i)=>{const t=-T/4+T/2*(i+.5)/7;return L(`M${xy(27,t,50,62)}L${xy(36,t,50,62)}`,3)})+L('M18 70H82M30 78H70',3),
sun2:moon(50,48,24)+star(66,40,6)+star(70,60,4)+L('M24 82H76',2.6),
sun3:c(38,50,17,'fill="none" stroke="F" stroke-width="5"')+c(62,50,17,'fill="none" stroke="F" stroke-width="5"')+ring(8,a=>L(`M${xy(3,a,38,50)}L${xy(7,a,38,50)}`,2))+moon(62,50,7),
thorn1:c(36,68,9)+c(64,62,9)+L('M43 68V32L71 26V62',5)+L('M55 29L58 20M63 27L70 20M43 46L36 42',2.6),
thorn2:house+`<g transform="translate(50 60) scale(.62)">${rose(0,0,1).replaceAll('"B"','"F"').replaceAll('r="10"','r="10" fill="B"')}</g>`,
thorn3:L('M50 16L52 84',5)+L('M50 34L36 26M51 46L66 38M51 58L36 52M52 70L66 62',3.6)+L('M34 80Q50 88 68 80',2.6),
dread1:p(flame,'transform="translate(-10 -8) scale(1.2)"')+p('M50 44C58 54 62 58 60 68A10 10 0 0 1 41 66C40 56 48 54 50 44Z','fill="B"'),
dread2:G.otsu[2].replace('#c2566e','#e07a90')+L('M20 60Q14 72 24 84M80 60Q86 72 76 84M30 72Q28 80 34 86M70 72Q72 80 66 86',2.8),
dread3:G.dread[2]+B('M56 20L48 36L58 46L49 60L55 82',3.6)
};
for(const k in WAY){const f=G[k.slice(0,-1)];G[k]=[f[0],f[1],WAY[k]]}
const svg=k=>{const[b,f,s]=G[k];return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="640" height="640"><circle cx="50" cy="50" r="49.5" fill="${b}"/><circle cx="50" cy="50" r="47.6" fill="none" stroke="${f}" stroke-width="2.2"/><circle cx="50" cy="50" r="44.6" fill="none" stroke="${f}" stroke-width=".7"/><g fill="${f}">${s.replaceAll('"F"',`"${f}"`).replaceAll('"B"',`"${b}"`)}</g></svg>`};
const memo={};
// An emblem as an image address, for pages and for the saved picture alike.
return k=>memo[k]??=k.startsWith('h_')?`images/house-${k.slice(2)}.webp`:'data:image/svg+xml,'+encodeURIComponent(svg(k));
})();
