import {writeFileSync, mkdirSync} from 'node:fs';
mkdirSync('assets',{recursive:true});
const write=(n,s)=>writeFileSync('assets/'+n+'.svg',s+'\n');
const pi=Math.PI, tau=pi*2, sin=Math.sin, cos=Math.cos;
let seed=923;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const fx=x=>+x.toFixed(3);
const red='#ff5867', ink='#100e13', white='#fff3e6', pink='#ff98a0', muted='#cbbfc1';
const mono="Consolas,'Liberation Mono','Courier New',monospace",serif="Georgia,'Times New Roman',serif",sans="Arial,Helvetica,sans-serif";
const txt=(x,y,s,c,v,font=sans,attrs='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-family="${font}" ${attrs}>${v}</text>`;
const path=(d,stroke,attrs='')=>`<path d="${d}" fill="none" stroke="${stroke}" ${attrs}/>`;
const circle=(x,y,r,c,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attrs}/>`;
const box=(x,y,w,h,r,c,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${a}/>`;
const star=(x,y,k,c=red)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 -1Q.06 -.08 .79 0Q.06 .08 0 1Q-.06 .08 -.79 0Q-.06 -.08 0 -1" fill="${c}"/>`;
const svg=(w,h,title,body,style='',defs='')=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${title}</title><defs>${defs}</defs>
<style>
@keyframes breathe{0%,100%{opacity:1}50%{opacity:.32}}
@keyframes orbit{to{transform:rotate(360deg)}}
@keyframes travel{to{stroke-dashoffset:-80}}
${style}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${body}
</svg>`;
// Sample five tapered, heart-shaped leaves into a monospaced grid.
function tone(x,y){
  let best=0;
  for(let i=0;i<5;++i){
    const a=i*tau/5, u=(x*cos(a)+y*sin(a))*1.22, v=(x*sin(a)-y*cos(a))*1.08;
    if(v<4 || v>124) continue;
    const tip=92, r=30, w=Math.abs(u);
    const edge=v>tip ? r+Math.sqrt(Math.max(0,r*r-(v-tip)**2)) : 60*Math.pow((v-2)/90,1.1);
    if(v>tip+r || w>edge || (v>tip && w<60-edge)) continue;
    const d=v>tip? r-Math.hypot(w-r,v-tip):Math.min(edge-w,Math.hypot(w,v-tip)*.95);
    const vein=w-.024*v;
    const light=.23+.26*(u<0?1:0)+.14*sin(v*.11+u*.09+i)+.11*sin(w*.21+v*.17);
    const fine=Math.cos((v-.68*w+.003*w*w)*.59)>.91&&w>3&&v<104;
    best=Math.max(best,d<3.2?.99:vein<.7?.15:vein<3?.93:fine?.72:light+.24*rand());
  }
  if(y>=0&&y<140){
    const stem=Math.abs(x-(.002*y*y-.135*y));
    if(stem<4.7-y/75) best=.99;
    else if(stem<8.5) best=0;
  }
  return best;
}
const cells=[];
for(let j=-26;j<=28;j++){
  let row='';
  for(let i=-42;i<=42;i++){
    let t=tone(i*3.15,j*5);
    row+=t<=0?' ':'..:;=+xX$#@'[Math.min(10,Math.floor(t*11))];
  }
  let a=row.search(/\S/);if(a<0)continue;
  row=row.slice(a).trimEnd();
  cells.push(`<text x="${fx((a-42)*3.15-1.57)}" y="${j*5+1.8}" textLength="${fx(row.length*3.15)}" lengthAdjust="spacingAndGlyphs">${row}</text>`);
}
const clover=`<g id="clover" xml:space="preserve" style="white-space:pre" font-family="${mono}" font-size="5.55" font-weight="bold">\n${cells.join('\n')}\n</g>`;
// Orthographic turn with a small pitch and a real edge at quarter turns.
const spin='@keyframes spin{'+range(49,i=>{
  const a=tau*i/48, t=a-.42*sin(2*a);
  return `${fx(100*i/48)}%{transform:scaleX(${fx(cos(t))}) skewY(${fx(Math.atan(.13*sin(t)))}rad)}`;
})+'}';
const crestStyle=spin+`
.wheel{animation:orbit 110s linear infinite}
.turn{animation:spin 9s linear infinite}
.ember{animation:breathe 3.5s ease-in-out infinite}
.cursor{animation:breathe 1.6s ease-in-out infinite}
@keyframes edge{0%,50%,100%{transform:translateX(0)}25%{transform:translateX(9px)}75%{transform:translateX(-9px)}}
.edge{animation:edge 9s linear infinite;opacity:.48}
@keyframes sweep{0%,20%{transform:translateX(-145px)}65%,100%{transform:translateX(165px)}}
.sweep{transform:translateX(-145px);animation:sweep 6s ease-in-out infinite}`;
const defs=`<radialGradient id="halo"><stop stop-color="#971b36" stop-opacity=".54"/><stop offset=".62" stop-color="#741024" stop-opacity=".23"/><stop offset="1" stop-color="#390816" stop-opacity="0"/></radialGradient>
<linearGradient id="blood" gradientUnits="userSpaceOnUse" x1="-80" y1="-110" x2="93" y2="123"><stop stop-color="#ff9b90"/><stop offset=".28" stop-color="#ff475b"/><stop offset=".46" stop-color="#ff7377"/><stop offset=".69" stop-color="#f62243"/><stop offset="1" stop-color="#ff8790"/></linearGradient>
<linearGradient id="glint"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".76"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
${clover}<mask id="shine" maskUnits="userSpaceOnUse" x="-152" y="-146" width="312" height="300"><use xlink:href="#clover" fill="white"/></mask>`;
const crest=circle(0,0,238,'url(#halo)')+
range(145,i=>{let a=tau*rand(),r=64+rand()*144;return circle(fx(r*cos(a)),fx(r*sin(a)),fx(.25+rand()*.8),i%3?red:white,`opacity="${fx(.17+rand()*.56)}"`)})+
circle(0,0,149,'none','stroke="#9c404d" stroke-width=".7" opacity=".56"')+
circle(0,0,141,'none','stroke="#ba5360" stroke-dasharray="1 5" opacity=".54"')+
`<g class="wheel">`+range(60,i=>path(`M0 -146V-${i%5?151:155}`,'#e45c69',`transform="rotate(${i*6})" opacity="${i%5?.32:.8}"`))+
range(5,i=>`<g transform="rotate(${72*i+19})">${star(0,-149,i===0?12:7,pink)}</g>`)+`</g>`+
range(9,i=>{let a=i*tau/9+.2,r=130+rand()*50;return `<g class="ember" style="animation-delay:-${i*.67}s">${star(fx(cos(a)*r),fx(sin(a)*r),fx(2+rand()*5),white)}</g>`})+
`<g transform="rotate(6)"><g class="edge"><g class="turn"><use xlink:href="#clover" fill="#98182e"/></g></g>
<g class="turn"><use xlink:href="#clover" fill="url(#blood)"/><g mask="url(#shine)"><rect class="sweep" x="-32" y="-145" width="64" height="295" fill="url(#glint)"/></g></g></g>`+star(0,0,10,white);
const bg=(w,h)=>box(0,0,w,h,16,ink)+box(.5,.5,w-1,h-1,16,'none','stroke="#39272f"');
const handle=(x,y)=>path(`M${x} ${y-13}l8 7-8 7`,red,'stroke-width="2.5"')+box(x+12,y-1,10,2,0,red,'class="cursor"')+txt(x+34,y,17,pink,'@the23rdtoaster',mono);
const name=(x,y,s)=>txt(x,y,s,white,'Tejeshwar <tspan font-style="italic">M</tspan><tspan fill="#ff5363">.</tspan>',serif,'letter-spacing="-2.6"');
const bio=(x,y)=>txt(x,y,22,white,'AI &amp; Data Science student',sans,'font-weight="600"')+txt(x,y+40,19,muted,'I’m studying how language models can use less')+txt(x,y+67,19,muted,'energy and run faster across languages.');
let hero=bg(900,370)+`<g transform="translate(703 182)">${crest}</g>`+handle(45,70)+name(40,158,76)+path('M45 189H479','#53313b')+path('M45 189H111',red,'stroke-width="2"')+bio(45,235);
write('profile',svg(900,370,'Tejeshwar M — AI and Data Science',hero,crestStyle,defs));
let small=bg(520,590)+`<g transform="translate(260 177)">${crest}</g>`+handle(35,375)+name(30,449,68)+bio(35,492);
write('profile-small',svg(520,590,'Tejeshwar M — AI and Data Science',small,crestStyle,defs));
const work=[
  ['inceptrix','Inceptrix','RESEARCH  /  LANGUAGE MODELS','How much time and energy can speculative decoding save','across languages? Our team’s experiment plan and baselines.',['How much time and energy can speculative','decoding save across languages? Our team’s','experiment plan and baselines.']],
  ['weatheraus','WeatherAUS','PYTHON  /  SCIKIT-LEARN','Predicting rain in Australia with logistic regression, from','filling gaps in weather records to evaluating a classifier.',['Predicting rain in Australia with logistic','regression, from filling gaps in weather','records to evaluating a classifier.']]
];
const artCss=`
@keyframes signal{0%,68%,100%{opacity:.35}18%,36%{opacity:1}}
@keyframes rain{0%{transform:translate(3px,-10px);opacity:0}30%,70%{opacity:1}100%{transform:translate(-6px,22px);opacity:0}}
.rain{animation:rain 1.65s linear infinite}
.wire{animation:travel 6s linear infinite}
.node{animation:signal 4s ease-in-out infinite}`;
const viz=i=>{
  const frame=box(-87,-64,174,128,10,'#1e111a')+
    range(13,n=>range(9,j=>circle(n*13-78,j*13-52,.8,'#6a3546')));
  if(!i){
    const nodes=[[-60,0],[-23,-28],[-23,28],[20,-42],[20,-14],[20,14],[20,42],[61,-14]];
    const links=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[4,7]];
    return frame+links.map(([i,j])=>path('M'+nodes[i]+'L'+nodes[j],'#91424d','stroke-width="1.5"')).join('')+
      path('M-60 0L-23 -28L20 -14H61',pink,'stroke-width="2.2" stroke-dasharray="10 70" class="wire"')+
      nodes.map(([x,y],i)=>box(x-7,y-7,14,14,3,'#321323',`stroke="${i===2||i===3||i===5||i===6?'#a74451':red}" stroke-width="1.8"`)+box(x-4,y-4,8,8,1.5,i===7?white:red,`class="node" style="animation-delay:${[-.2,.4,.4,1,1,1,1,1.6][i]}s"`)).join('');
  }
  return frame+range(11,i=>box(-66+i*12,50-[22,16,25,12,21,30,13,16,24,36,29][i],8,[22,16,25,12,21,30,13,16,24,36,29][i],1,'#793044'))+
    range(9,i=>path(`M${(i-4)*9} 0l-3 9`,pink,`class="rain" style="animation-delay:-${fx((i*1.23)%1.65)}s" stroke-linecap="round" stroke-width="2"`))+
    '<path d="M-34 -6a14 14 0 1 1 4 -27C-23 -56 13 -56 19 -31C46 -38 54 -6 33 -6Z" fill="#391723" stroke="#ff6670" stroke-width="2.5"/>'+star(44,-40,8,white)+star(-52,10,4,pink);
};
for(const [i,[slug,title,tag,l1,l2,mobile]] of work.entries()){
  for(const m of [false,true]){
    const w=m?520:900,h=m?254:182,x=m?26:248;
    const arrow=path(`M${w-58} 54l19-19m-19 0h19v19`,pink,'stroke-width="2.4" stroke-linejoin="round"');
    const ill=`<g transform="translate(${m?367:122} ${m?72:91}) scale(${m?.72:1})">${viz(i)}</g>`;
    const body=bg(w,h)+ill+arrow+
      txt(x,m?38:43,m?13:14,pink,m?tag.split('  /  ')[0]:tag,mono,'letter-spacing="1.6"')+
      txt(x,m?95:90,m?36:42,white,title,serif,'font-weight="bold" letter-spacing="-1"')+
      (m?mobile:[l1,l2]).map((v,j)=>txt(x,(m?157:125)+j*(m?31:25),m?21:18,muted,v)).join('');
    write(slug+(m?'-small':''),svg(w,h,title,body,artCss));
  }
}
// Compact stack with small geometric line icons.
const icons=[
 '<path d="M-11 3h-2q-4 0-4-6t4-6H1v-2H-9v-2q0-5 9-5t9 5v8q0 4-5 4h-9q-5 0-6 4" fill="currentColor"/><circle cx="-4" cy="-14" r="1.4" fill="#100e13"/>',
 '<path d="M0-17L15-9V9L0 17L-15 9V-9Z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M0-5a7 7 0 1 0 0 10M2 0h5M4.5-2.5v5M9 0h5M11.5-2.5v5" stroke="currentColor" fill="none" stroke-width="2.2"/>',
 '<path d="M-14-9L0-17 14-9 0-1ZM-14-5L-2 2V16L-14 9ZM2 2L14-5V9L2 16Z" fill="currentColor"/><path d="M-7-13L7-5M7-13L-7-5M-9-2V13M-14 2L-1 10" stroke="#100e13" stroke-width="2"/>',
 '<path d="M-13-4V7M-5-15V-4M-5 1V12M3-12V0M3 5V16M11-7V5" stroke="currentColor" stroke-width="5"/>',
 '<ellipse rx="18" ry="10" transform="rotate(-35)" fill="currentColor"/><ellipse cx="-9" cy="-8" rx="9" ry="6" transform="rotate(16)" fill="#ffc0a4"/><circle r="3" fill="#100e13"/>',
 '<path d="M0-17L17 0 0 17 -17 0Z" fill="currentColor"/><path d="M-7-10L7 4M-2-5V8" stroke="#100e13" stroke-width="2"/><g fill="#100e13"><circle cx="-2" cy="-5" r="3"/><circle cx="7" cy="4" r="3"/><circle cx="-2" cy="8" r="3"/></g>'
];
icons[0]+='<g transform="rotate(180)" opacity=".72">'+icons[0]+'</g>';
for(const m of [false,true]){
 const w=m?520:900,h=m?204:104;
 const stack=['Python','C++','NumPy','pandas','scikit-learn','Git'].map((s,i)=>{
   let x=m?(i%3+.5)*w/3:(i+.5)*w/6,y=m?(Math.floor(i/3)*98+39):40;
   return `<g transform="translate(${fx(x)} ${y})" color="${pink}">${icons[i]}</g>`+txt(fx(x),y+39,m?19:17,white,s,mono,'text-anchor="middle"');
 }).join('');
 write(m?'tools-small':'tools',svg(w,h,'Tools and languages',bg(w,h)+stack));
}
let preview=(m)=>['profile','inceptrix','weatheraus','tools'].map(n=>`<img style="display:block;margin-bottom:12px" src="assets/${n}${m?'-small':''}.svg">`).join('');
if(process.argv.includes('--preview')){
 writeFileSync('preview.html',`<body style="background:#0d1117;margin:0;display:flex;gap:12px"><div>${preview(false)}</div><div>${preview(true)}</div></body>`);
}
