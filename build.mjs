// Run with Node 22+ from the repository root. No runtime dependencies.
// node build.mjs --art regenerates the torus and featured projects.
// node build.mjs --refresh fetches public GitHub data for the activity panels.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('assets',{recursive:true});
const write=(name,s)=>writeFileSync('assets/'+name+'.svg',s+'\n');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const bg='#06090c', ink='#edf8ff', blue='#9bd9ff', teal='#52e2cf', dim='#8aa6b3', hair='#22404a';
const mono="Consolas,'Liberation Mono',Menlo,'Courier New',monospace";
const serif="Georgia,'Times New Roman',serif";
const sans="Arial,'Liberation Sans',Helvetica,sans-serif";
const text=(x,y,s,col,value,f=mono,more='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${col}" font-family="${f}" ${more}>${esc(value)}</text>`;
const end='text-anchor="end"', mid='text-anchor="middle"';
const line=(x,y,u,v,c=hair,w=1)=>`<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const box=(x,y,w,h,c,r=0,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${a}/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
function page(w,h,title,body,style='',defs='',delay=0){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" text-rendering="geometricPrecision" role="img">
<title>${esc(title)}</title>
<defs>
<linearGradient id="ice" x2="1" y2="0"><stop stop-color="${teal}"/><stop offset="1" stop-color="${blue}"/></linearGradient>
<linearGradient id="border" x2="1" y2=".5"><stop stop-color="#397976"/><stop offset=".47" stop-color="#16393c"/><stop offset="1" stop-color="#255767"/></linearGradient>
${defs}</defs>
<style>
@keyframes appear{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
.panel{animation:appear .48s ease-out ${delay}s backwards}
${style}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<g class="panel">
${box(.7,.7,w-1.4,h-1.4,bg,10,'stroke="url(#border)" stroke-width="1.4"')}
${body}
</g></svg>`;
}
const label=(x,y,v)=>text(x,y,15,teal,v,mono,'letter-spacing="3.4"');
const header=(x,y,w,title,note='')=>label(x,y,title)+text(x+w,y,14,dim,note,mono,end)+line(x,y+16,x+w,y+16);
const {PI,sin,cos,hypot,pow}=Math;
const tau=2*PI;
// Integrate the rotation speeds from asciiart.eu/animations/ascii-spinning-donut.
// Start the wobble clock so both modulations integrate to zero across the loop.
const speedX=2, speedY=1, wobble=true;
const duration=tau/(.6*speedY), start=4*PI/3;
function torus(t){
  const now=start+t;
  const A=PI/2+.6*speedX*(t+(wobble ? .25*(cos(2*start)-cos(2*now)):0));
  const B=.6*speedY*(t+(wobble ? .2*(sin(1.5*now)-sin(1.5*start)):0));
  const cosA=cos(A),sinA=sin(A),cosB=cos(B),sinB=sin(B);
  const w=65,h=34,thetaSpacing=.07,phiSpacing=.02;
  const R1=1,R2=2,K2=5,K1=w*K2*3/(8*(R1+R2));
  const cells=Array(w*h).fill(' '),depth=new Float64Array(w*h);
  const ramp='.,-~:;=!*#$@';
  for(let theta=0;theta<tau;theta+=thetaSpacing){
    const ct=cos(theta),st=sin(theta),circleX=R2+R1*ct,circleY=R1*st;
    for(let phi=0;phi<tau;phi+=phiSpacing){
      const cp=cos(phi),sp=sin(phi);
      const x=circleX*(cosB*cp+sinA*sinB*sp)-circleY*cosA*sinB;
      const y=circleX*(sinB*cp-sinA*cosB*sp)+circleY*cosA*cosB;
      const z=K2+cosA*circleX*sp+circleY*sinA,ooz=1/z;
      const xp=Math.floor(w/2+K1*ooz*x);
      // The existing SVG cells are 5 units wide and 9.8 units tall.
      const yp=Math.floor(h/2-K1*ooz*y*5/9.8);
      if(xp<0||xp>=w||yp<0||yp>=h)continue;
      const L=cp*ct*sinB-cosA*ct*sp-sinA*st+cosB*(cosA*st-ct*sinA*sp);
      const idx=xp+w*yp;
      if(L>0 && ooz>depth[idx]){
        depth[idx]=ooz;
        cells[idx]=ramp[Math.floor(L*8)];
      }
    }
  }
  return many(h,y=>{
    let row=cells.slice(w*y,w*(y+1)).join('').trimEnd();
    if(!row)return '';
    return [...row.matchAll(/\S+/g)].map(({0:s,index:x})=>
      `<tspan x="${x*5}" y="${+(y*9.8+8).toFixed(1)}" textLength="${s.length*5}" lengthAdjust="spacingAndGlyphs">${s}</tspan>`).join('');
  });
}
function hero(small){
  const W=small?540:1000,H=small?643:394, count=small?126:188;
  const defs=`<linearGradient id="torus" gradientUnits="userSpaceOnUse" x1="55" y1="24" x2="254" y2="310"><stop stop-color="#cbf4ff"/><stop offset=".33" stop-color="#8cd6ff"/><stop offset=".7" stop-color="#53e2d0"/><stop offset="1" stop-color="#2f94a6"/></linearGradient>
  <radialGradient id="pool"><stop stop-color="#0d3740" stop-opacity=".48"/><stop offset="1" stop-color="#061821" stop-opacity="0"/></radialGradient>`;
  const frames=many(count,i=>`<text class="f" style="animation-delay:${(i*duration/count).toFixed(5)}s">${torus(i*duration/count)}</text>\n`);
  const css=`@keyframes wipe{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .wipe{animation:wipe .88s cubic-bezier(.32,.04,.23,1) backwards;transform-origin:0 0}
  .f{visibility:hidden;animation:show ${duration}s steps(1,end) infinite}.f:first-child{visibility:visible}
  @keyframes show{0%{visibility:visible}${(100/count).toFixed(6)}%,100%{visibility:hidden}}
  @keyframes blink{0%,60%,100%{opacity:1}75%,90%{opacity:.12}}.cursor{animation:blink 1.6s infinite}`;
  const x=small?38:468,y=small?404:118, right=W-40;
  let body=`<ellipse cx="${small?270:216}" cy="${small?205:218}" rx="205" ry="169" fill="url(#pool)"/>
  <g transform="translate(${small?'136 69':'70 66'}) scale(${small?.82:.91})" font-family="${mono}" font-weight="bold" font-size="8.9" xml:space="preserve" fill="url(#torus)" style="white-space:pre">${frames}</g>`;
  body+=text(28,38,20,teal,'>')+box(42,38,10,2,teal,0,'class="cursor"')+text(63,38,16,blue,'@the23rdtoaster');
  body+=text(x-3,y,small?48:54,ink,'Tejeshwar M',"'Times New Roman',Times,serif",'font-weight="400" letter-spacing="-.8" stroke="#06090c" stroke-width=".35"');
  body+=text(x,y+34,small?22:23,blue,'AI Systems & Architecture',serif,'font-style="italic"');
  body+=line(x,y+57,right,y+57)+line(x,y+57,x+50,y+57,teal,1.8);
  const rows=[['works in','machine learning · NLP'],['builds','LLM tools · web apps'],['off hours','CTFs · open source'],['works with','Python · C++ · JavaScript']];
  rows.forEach(([k,v],i)=>{
    const top=y+93+i*34;
    body+=`<g transform="translate(${x} ${top})"><clipPath id="strip${i}"><rect class="wipe" style="animation-delay:${.32+i*.15}s" x="0" y="-24" width="${right-x}" height="32"/></clipPath>
    <g clip-path="url(#strip${i})">${text(0,0,17,dim,k)}${text(128,0,18,ink,v)}</g></g>`;
  });
  write(small?'ai-systems-mobile':'ai-systems',page(W,H,'Tejeshwar M · @the23rdtoaster',body,css,defs));
}
const featured=[
  ['speculebot','SpeculeBot','LLM inference',
   ['When does speculative','decoding save energy for','English, Hindi, Tamil and','code-mixed prompts?'],
   ['Energy use in','multilingual','language','models.'],true],
  ['ai-docu','AI Docu','Document Q&A',
   ['Ask questions across PDFs,','notes and spreadsheets.','Answers cite passages from','your uploaded files.'],
   ['Ask questions.','Find the source','in your files.'],false],
  ['proddit','Proddit','Co-op game',
   ['Log eco-friendly habits','with a photo. Verified','check-ins restore health','for the whole squad.'],
   ['Green habits','and photo logs','keep your','squad alive.'],true]
];
function card([id,name,tag,desc,short,linked],m){
  const w=m?176:328,h=m?192:205,x=m?10:22;
  let s=text(x,m?34:51,m?25:33,ink,name,serif,'letter-spacing="-1"');
  if(linked&&!m) s+=`<path d="M${w-42} 44l16-16m-15 0h15v15" fill="none" stroke="${teal}" stroke-width="1.8"/>`;
  if(id==='ai-docu'){
    s+=text(w-x,m?29:42,m?13.5:16,teal,'HCLTech',sans,end+' font-weight="600"');
    if(m){
      s+=text(x,55,14,blue,tag)+text(x,71,13.5,dim,'(internship)');
    }else{
      s+=text(x,81,15,blue,tag)+text(x+118,81,14.5,dim,'(internship)');
    }
  }else s+=text(x,m?60:81,15,blue,tag);
  s+=line(x,m?80:96,w-x,m?80:96);
  (m?short:desc).forEach((str,i)=>{s+=text(x,(m?104:124)+i*(m?24:21.5),m?18:17,'#c3d5dc',str,sans)});
  write(id+(m?'-mobile':''),page(w,h,name,s,'','',.08+featured.findIndex(row=>row[0]===id)*.11));
}
function skillPanel(m,icons){
  const labels=["Python","C++","C","Java","JavaScript","HTML","CSS","Bash","Markdown","React","Vite","Node.js","FastAPI","Flask","scikit-learn","TensorFlow","SQLite","PostgreSQL","Supabase","Git","GitHub","VS Code","Linux","PowerShell","npm","Actions","Windows"];
  const w=m?540:1000,cols=9,h=m?565:296;
  let s=header(28,34,w-56,'TOOLKIT');
  icons.forEach((data,i)=>{
    const column=i%cols, row=Math.floor(i/cols);
    const gridRow=m ? row*2+(column>=5?1:0) : row;
    const x=m?70+100*(column<5?column:column-4.5):Math.round(20+(column+.5)*(w-40)/cols);
    const y=70+gridRow*(m?82:76),size=m?43:40;
    const art=data.replace(/<svg[^>]*>/,'').replace(/<\/svg>/,'').trim();
    s+=`<g style="animation:appear .36s ease-out ${(.12+i*.029).toFixed(3)}s backwards"><g transform="translate(${x-size/2} ${y}) scale(${size/256})" fill="none"><title>${labels[i]}</title>${art}</g>`;
    s+=text(x,y+size+19,m?14:13.5,'#b7cbd5',labels[i],sans,mid)+'</g>';
  });
  write(m?'kit-mobile':'kit',page(w,h,'Languages, frameworks and tools',s));
}

const user='the23rdtoaster';
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const key=d=>d.toISOString().slice(0,7);
const monthsOf=date=>Array.from({length:12},(_,i)=>key(new Date(Date.UTC(+date.slice(0,4),+date.slice(5,7)-12+i,1))));
// These two profile totals are set manually. The monthly series stays live.
const displayTotals={commits:56,stars:10};
const languages={md:'Markdown',py:'Python',js:'JavaScript',jsx:'JavaScript',mjs:'JavaScript',ts:'TypeScript',tsx:'TypeScript',css:'CSS',html:'HTML',java:'Java',rs:'Rust',cpp:'C++',c:'C',go:'Go',rb:'Ruby',sh:'Shell',sql:'SQL',vue:'Vue'};
function aggregate(data){
  const period=monthsOf(data.asOf), counts=period.map(()=>0), days=new Set(),totals={};
  let active=0;
  for(const repo of data.projects){
    let any=false;
    for(const d of repo.commits){
      const i=period.indexOf(d.slice(0,7));
      if(i<0)continue;
      counts[i]++; days.add(d); any=true;
    }
    if(any)active++;
    if(repo.name===user)continue;
    for(const [path,n] of repo.files){
      const lang=languages[path.split('.').pop()];
      if(typeof lang==='string')totals[lang]=(totals[lang]||0)+n;
    }
  }
  const bytes=Object.values(totals).reduce((a,b)=>a+b,0);
  const mix=Object.entries(totals).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([lang,n])=>[lang,100*n/bytes]);
  const recent=data.projects.slice().sort((a,b)=>b.push.localeCompare(a.push)).slice(0,5);
  return {period,counts,days:days.size,active,mix,recent};
}
function stats(data,m){
  const {period,counts,days,active,mix,recent}=aggregate(data);
  const w=m?540:1000, pad=30, h=m?1160:670;
  const defs=`<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#80d7ff" stop-opacity=".48"/><stop offset="1" stop-color="#14dbc4" stop-opacity=".06"/></linearGradient>`;
  const range=period[0].slice(0,4)===period[11].slice(0,4)?period[11].slice(0,4):months[+period[0].slice(5)-1]+' '+period[0].slice(0,4)+' – '+months[+period[11].slice(5)-1]+' '+period[11].slice(0,4);
  let s=header(pad,40,w-2*pad,'COMMITS',range+'  /  monthly');
  const nums=[[displayTotals.commits,'commits'],[days,'active days'],[active,'active repos']];
  if(m){
    nums.forEach(([n,t],i)=>{
      const cx=100+170*i;
      s+=text(cx,118,44,ink,n,serif,mid)+text(cx,146,17,dim,t,mono,mid);
    });
  }else{
    s+=text(30,135,56,ink,displayTotals.commits,serif)+text(32,164,17,blue,'commits');
    s+=line(32,181,195,181);
    s+=text(32,211,16,dim,days+' active days')+text(32,237,16,dim,active+' active repos');
    s+=line(238,84,238,244);
  }
  const L=m?40:285,R=w-(m?60:68),Y=m?319:219,high=m?132:124;
  const ymax=Math.max(4,Math.ceil(Math.max(...counts)/4)*4);
  const px=i=>+(L+(R-L)*i/11).toFixed(2);
  for(let j=0;j<=4;j++){
    const y=Y-high*j/4;
    s+=line(L,y,R,y,j===0?'#34636b':'#17282f')+text(R+14,y+5,14,dim,ymax*j/4);
  }
  const pts=counts.map((n,i)=>[px(i),+(Y-high*n/ymax).toFixed(2)]);
  let curve='M'+pts[0].join(' ');
  pts.slice(1).forEach(([x,y],i)=>{
    const [a,b]=pts[i],mid=+((a+x)/2).toFixed(2);
    curve+=` C${mid} ${b} ${mid} ${y} ${x} ${y}`;
  });
  s+=`<path d="${curve}V${Y}H${L}Z" fill="url(#under)"/><path d="${curve}" stroke="url(#ice)" fill="none" stroke-width="2.4"/>`;
  pts.forEach(([x,y],i)=>{
    if(counts[i]>0)s+=dot(x,y,4.8,bg)+dot(x,y,3.1,i<6?teal:blue);
    if(!m||i%2===0||i===11)s+=text(x,Y+27,m?13:14,dim,months[+period[i].slice(5)-1],mono,mid);
  });
  const span=m?480:439, ty=m?413:310;
  s+=header(30,ty,span,'LEDGER','GitHub');
  if(!m)s+=line(500,291,500,592);
  [[displayTotals.stars,'STARS'],[data.repos,'REPOS'],[data.followers,'FOLLOWERS']].forEach(([v,k],i)=>{
    const x=30+Math.round(span*.355)*i;
    s+=text(x,ty+77,m?51:48,ink,v,serif)+text(x,ty+103,14,dim,k,mono,'letter-spacing="1.7"');
  });
  s+=text(30,ty+142,14,blue,'LANGUAGES · CODE & DOCS',mono,'letter-spacing="1.5"');
  mix.forEach(([k,n],i)=>{
    const y=ty+172+i*27;
    const bx=163,bw=span-205;
    s+=text(30,y,17,'#c0d8e2',k)+line(bx,y-6,bx+bw,y-6,hair,2)+box(bx,y-8,Math.max(1,bw*n/100),4,'url(#ice)',1)+text(30+span,y,16,dim,n.toFixed(1)+'%',mono,end);
  });
  const aliases={
    [user]:['the23rdtoaster','Profile dashboard'],
    'whoami':['whoami','Personal introduction'],
    'WeatherAUS---Logistic-Regression-Analysis':['WeatherAUS','Rain prediction with logistic regression'],
    'Inceptrix-Prototype-MSD':['Inceptrix-Prototype-MSD','SpeculeBot · multilingual inference'],
    'Proddit-v2':['Proddit-v2','Co-op conservation game']
  };
  const lx=m?30:530,ly=m?771:ty;
  s+=header(lx,ly,span,'LOG','recent pushes');
  const clip=(str,n)=>str.length>n?str.slice(0,n-1)+'…':str;
  recent.forEach(({push,name,summary},i)=>{
    const y=ly+51+i*(m?60:52),[title,desc]=Object.hasOwn(aliases,name)?aliases[name]:[name,summary||''];
    if(i===0)s+=box(lx,y-10,7,7,teal,1);
    s+=text(lx+16,y,m?17:15,dim,push.slice(5).replace('-','.'))+text(lx+83,y,m?19:17,ink,clip(title,32));
    s+=text(lx+83,y+21,m?16:14.5,dim,clip(desc,40));
  });
  s+=line(30,h-46,w-30,h-46);
  s+=text(30,h-18,m?13:14,dim,'Manual totals · commits and stars')+text(w-30,h-18,m?13:14,dim,m?'Chart excludes forks':'Chart · default branches, excluding forks',mono,end);
  write(m?'activity-mobile':'activity',page(w,h,'Public GitHub activity · '+range,s,'',defs,.1));
}
async function query(endpoint){
  const headers={Accept:'application/vnd.github+json'};
  if(process.env.GITHUB_TOKEN)headers.Authorization='Bearer '+process.env.GITHUB_TOKEN;
  const res=await fetch('https://api.github.com'+endpoint,{headers,signal:AbortSignal.timeout(25000)});
  if(!res.ok)throw Error('GitHub returned '+res.status+' for '+endpoint);
  return res.json();
}
async function pages(url){
  let list=[];
  for(let page=1;;page++){
    const rows=await query(url+'&per_page=100&page='+page);
    list=list.concat(rows);
    if(rows.length<100)return list;
  }
}
async function live(){
  const asOf=new Date().toISOString().slice(0,10);
  const since=monthsOf(asOf)[0]+'-01T00:00:00Z';
  const profile=await query('/users/'+user);
  const all=(await pages('/users/'+user+'/repos?type=owner')).filter(r=>!r.private&&r.owner.login===user);
  const data={asOf,repos:all.length,followers:profile.followers,projects:[]};
  for(const r of all.filter(r=>!r.fork)){
    if(!r.size && !r.language && !r.pushed_at)continue;
    const root='/repos/'+user+'/'+encodeURIComponent(r.name);
    let commits=[];
    try{commits=await pages(root+'/commits?author='+user+'&since='+since)}
    catch(e){if(/returned 409 /.test(e.message))continue;throw e}
    let files=[];
    if(r.name!==user){
      const tree=await query(root+'/git/trees/'+encodeURIComponent(r.default_branch)+'?recursive=1');
      if(tree.truncated)throw Error('Incomplete tree for '+r.name);
      files=tree.tree.filter(f=>f.type==='blob'&&!/(^|\/)(node_modules|vendor|dist|build|\.venv|venv|target)\//.test(f.path)).map(f=>[f.path,f.size]);
    }
    data.projects.push({name:r.name,summary:r.language||r.description||'',push:(r.name===user&&commits.length?commits[0].commit.committer.date:r.pushed_at).slice(0,10),files,
      commits:commits.filter(c=>c.author?.login===user).map(c=>c.commit.author.date.slice(0,10))});
  }
  return data;
}
const has=flag=>process.argv.includes(flag);
if(has('--art')){
  for(const m of [false,true]){hero(m);featured.forEach(f=>card(f,m))}
}
if(has('--icons')){
  const refs=JSON.parse(readFileSync('skill-icons.json','utf8'));
  const icons=[];
  for(const icon of refs){
    const obj=await query('/repos/tandpfun/skill-icons/git/blobs/'+icon.sha);
    if(obj.sha!==icon.sha) throw Error('Icon mismatch');
    icons.push(Buffer.from(obj.content,'base64').toString('utf8'));
  }
  for(const m of [false,true])skillPanel(m,icons);
}
if(has('--refresh')){
  const data=await live();
  for(const m of [false,true]) stats(data,m);
}
