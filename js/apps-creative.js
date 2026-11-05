/* =========================================================
   BRIGHTROOM CLASSIC (photo library + develop parody)
   ========================================================= */
const ALB=()=>DATA.albums;
const PRESETS={'Moody Influencer':{exp:-.5,con:25,temp:-35,sat:-45,vig:60,grain:25},'2014 Filter Era':{exp:.3,con:-25,temp:55,sat:-15,vig:85,grain:45},'Wedding Beige':{exp:.45,con:-35,temp:40,sat:-60,vig:10,grain:0},'Crushed Blacks':{exp:-.25,con:70,temp:0,sat:15,vig:35,grain:10},'Teal & Orange (Every Movie)':{exp:0,con:30,temp:-25,sat:45,vig:40,grain:5},'Auto (Hope)':null,'Reset (Shame)':{exp:0,con:0,temp:0,sat:0,vig:0,grain:0}};
const SLIDERS=[['exp','Exposure',-2,2,.05],['con','Contrast',-100,100,1],['temp','Temp',-100,100,1],['sat','Saturation',-100,100,1],['vig','Vignette',0,100,1],['grain','Grain',0,100,1]];
function brMap(){const W=600,H=400,pr=([la,lo])=>[(lo+130)/170*W,(68-la)/62*H];let g='';for(let lo=-120;lo<=40;lo+=20){const x=pr([0,lo])[0];g+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`}for(let la=10;la<=60;la+=10){const y=pr([la,0])[1];g+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/><text x="4" y="${y-3}">${la}°N</text>`}
 const pins=ALB().map((a,i)=>{const [x,y]=pr(a.coords||[0,0]);const t=a.title;const left=x>W*.6;return `<g data-pin="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="cursor:pointer"><path d="M0 0 C-8 -11 -8 -21 0 -22 C8 -21 8 -11 0 0Z" fill="#e5484d" stroke="#fff" stroke-width="1.5"/><rect x="${left?-(t.length*6.2+22):8}" y="-26" width="${t.length*6.2+14}" height="19" rx="4" fill="#1d1d1d" opacity=".92"/><text x="${left?-(t.length*6.2+15):15}" y="-12.5" fill="#eee" font-size="11" font-family="DM Sans">${esc(t)}</text></g>`}).join('');
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="background:#1b2a35"><g stroke="#2f4656" stroke-width="1" fill="#4d6a7c" font-size="9" font-family="DM Sans">${g}</g>${pins}</svg>`}
function brightroom(from){
 if(OS!=='shutter'){switchOS('shutter')}
 if(openWins.br){focus(openWins.br);return}

 let N=ALB()[0].photos.length;let alb=0,cur=0,mod='Library';const S=storage.get('develop-preview',{exp:0,con:0,temp:0,sat:0,vig:0,grain:0});const rate=storage.get('photo-ratings',{}),flag={};DATA.albums.forEach((a,ai)=>a.photos.forEach((p,pi)=>flag[ai+'-'+pi]=photoPicked(p)));
 const el=win({id:'br',title:'Brightroom Classic',cls:'brc',w:1000,h:620,from,html:`
 <div class="br-top"><div class="br-id"><b>Brightroom</b> Classic · Jake Querin, licensed professional overthinker</div>
  <nav class="br-mod">${['Library','Develop','Map','Book','Slideshow'].map((m,i)=>`${i?'<i>|</i>':''}<button data-m="${m}" class="${i?'':'on'}">${m}</button>`).join('')}</nav></div>
 <div class="br-main">
  <aside class="br-left">
   <div class="br-panel" data-show="Library Map Book Slideshow"><h5>Navigator</h5><img class="br-nav" alt=""></div>
   <div class="br-panel" data-show="Library Map Book Slideshow"><h5>Collections</h5><div class="br-list br-cols">${ALB().map((a,i)=>`<button data-a="${i}" class="${i?'':'on'}">${esc(a.title)}<span>${a.photos.length}</span></button>`).join('')}<button data-joke="1">Rejects (do not open)<span>3,412</span></button></div></div>
   <div class="br-panel" data-show="Develop"><h5>Presets</h5><div class="br-list br-pre">${Object.keys(PRESETS).map(p=>`<button data-p="${p}">${p}</button>`).join('')}</div></div>
   <div class="br-panel" data-show="Develop"><h5>History</h5><div class="br-list br-hist-l" style="font-size:11px;color:#888"><div>Import (feeling optimistic)</div></div></div>
  </aside>
  <section class="br-center">
   <div data-show="Library" style="display:flex;flex-direction:column;flex:1;min-height:0">
    <div class="br-toolbar"><span>Library Filter:</span><button class="on" data-flt="all">None</button><button data-flt="rated">Rated</button><button data-flt="flag">Picked</button><span style="margin-left:auto">Sort: <b>Capture Time</b></span><span>View: <b>Grid · Loupe · Compare · Hope</b></span></div>
    <div class="br-grid"></div>
   </div>
   <div class="br-dev" data-show="Develop">
    <div class="br-stage"><div class="br-pic"><img alt=""><div class="br-ov br-temp"></div><div class="br-ov br-vig"></div><div class="br-ov br-grain"></div><span class="br-ba">After</span></div></div>
    <div class="br-devbar"><button class="br-btn br-before">Y|Y  Before / After</button><button class="br-btn br-copy">Copy settings</button><button class="br-btn br-sync">Sync to all</button><span style="margin-left:auto;color:#777" class="br-pname">Preset: none (raw dog)</span></div>
   </div>
   <div class="br-map" data-show="Map">${brMap()}<div class="banner">Map data © nobody. Coastlines omitted for legal and artistic reasons. Tap a pin to open the album.</div></div>
   <div class="br-book" data-show="Book"><div><div class="br-spread"><div><img alt="" class="bk1"><p>"the light was doing a thing"</p></div><div><img alt="" class="bk2"><p>"I took 400 of this exact photo"</p></div></div><p style="margin-top:18px;color:#aaa">Book module: print your photos like it's 2009. Estimated delivery: after your next birthday.</p><button class="br-btn" style="margin-top:10px" data-order>Order hardcover ($240, emotionally priceless)</button></div></div>
   <div data-show="Slideshow" style="flex:1;display:grid;place-items:center;text-align:center;color:#888"><div><p style="font-size:15px;margin-bottom:12px">Slideshow: one album, one ambient song you will skip.</p><button class="br-btn br-play">▶ Play slideshow</button></div></div>
  </section>
  <aside class="br-right">
   <div class="br-panel"><h5>Histogram</h5><canvas class="br-hist" width="236" height="84"></canvas><div class="br-exif"></div></div>
   <div class="br-panel" data-show="Library Map Book Slideshow"><h5>Metadata</h5><dl class="br-meta"><dt>Title</dt><dd class="md-t"></dd><dt>Rating</dt><dd class="md-r"></dd><dt>Captured</dt><dd class="md-d"></dd><dt>Camera</dt><dd class="md-c"></dd><dt>Lens</dt><dd class="md-l"></dd><dt>Place</dt><dd class="md-p"></dd><dt>Caption</dt><dd class="md-b"></dd><dt>Keywords</dt><dd class="br-kw"><span>probably overedited</span><span>one more</span></dd></dl></div>
   <div class="br-panel" data-show="Develop"><h5>Basic</h5><div style="display:flex;justify-content:space-between;margin-bottom:4px;color:#888"><span>Profile: <b style="color:#ddd">Jake Color</b></span><span>WB: <b style="color:#ddd">As Felt</b></span></div>${SLIDERS.map(([k,l,mn,mx,st])=>`<div class="br-sl"><label>${l}</label><input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="0"><output data-o="${k}">0</output></div>`).join('')}<button class="br-btn br-reset" style="width:100%;margin-top:4px">Reset (admit defeat)</button></div>
  </aside>
 </div>
 <div class="br-film"></div>`});
 if(el._w)return;el._w=1;const q=s=>el.querySelector(s),qa=s=>[...el.querySelectorAll(s)];
 const P=k=>ALB()[alb].photos[k],src=(k,w=300)=>w>700?P(k).lg:P(k).sm;let flt='all';
 function grid(){const ks=[...Array(N).keys()].filter(k=>flt==='all'||(flt==='rated'?rate[alb+'-'+k]:flag[alb+'-'+k]));
  q('.br-grid').innerHTML=ks.length?ks.map(k=>`<div class="br-cell ${k===cur?'sel':''}" data-k="${k}"><span class="br-no">${k+1}</span><button class="br-flag ${flag[alb+'-'+k]?'on':''}" data-f="${k}" title="Pick">⚑</button><img src="${src(k)}" alt=""><div class="br-stars">${[1,2,3,4,5].map(s=>`<button data-s="${s}" data-k="${k}" class="${(rate[alb+'-'+k]||0)>=s?'on':''}">★</button>`).join('')}</div></div>`).join(''):`<p style="grid-column:1/-1;padding:30px;text-align:center;color:#777">Nothing here. You have standards. Respect.</p>`;
  q('.br-film').innerHTML=[...Array(N).keys()].map(k=>`<button data-k="${k}" class="${k===cur?'on':''}"><img src="${src(k,150,100)}" alt=""></button>`).join('')}
 function select(k){cur=k;qa('.br-cell').forEach(c=>c.classList.toggle('sel',+c.dataset.k===k));qa('.br-film button').forEach(c=>c.classList.toggle('on',+c.dataset.k===k));q('.br-nav').src=src(k);q('.br-pic img').onload=hist;q('.br-pic img').src=src(k,1200,800);const A=ALB()[alb],p=P(k),x=p.exif||{};q('.md-t').textContent=`${A.title} #${k+1}`;q('.md-d').textContent=x.date||'a while ago';q('.md-c').textContent=(x.camera||'a camera').replace('ILCE-7M3','A7 III (ILCE-7M3)');q('.md-l').textContent=x.lens||'unknown, probably the kit lens';q('.md-p').textContent=A.place||'somewhere nice';q('.md-b').textContent=A.blurb||'';q('.br-exif').innerHTML=[x.iso&&'ISO '+x.iso,x.focal,x.aperture,x.shutter].filter(Boolean).map(t=>`<span>${t}</span>`).join('');q('.br-pic').style.setProperty('--ar',p.w/p.h);q('.md-r').textContent='★'.repeat(rate[alb+'-'+k]||0)||'unrated (it hurts)';hist()}
 function module(m){mod=m;qa('.br-mod button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));qa('[data-show]').forEach(x=>x.hidden=!x.dataset.show.split(' ').includes(m));if(m==='Slideshow')q('.br-play').focus();if(m==='Book'){q('.bk1').src=src(2,400,500);q('.bk2').src=src(5,400,500)}}
 function apply(){const img=q('.br-pic img');img.style.filter=`brightness(${Math.pow(2,S.exp*.7).toFixed(3)}) contrast(${1+S.con/100}) saturate(${Math.max(0,1+S.sat/100)})`;const t=q('.br-temp');t.style.background=S.temp>=0?'#ff8a1c':'#1c7bff';t.style.opacity=Math.abs(S.temp)/110;q('.br-vig').style.opacity=S.vig/100;q('.br-grain').style.opacity=S.grain/100;
  qa('.br-sl input').forEach(i=>{i.value=S[i.dataset.k];q(`[data-o=${i.dataset.k}]`).textContent=(i.dataset.k==='exp'?(S.exp>0?'+':'')+(+S.exp).toFixed(2):Math.round(S[i.dataset.k]))});hist()}
 function hist(){const img=q('.br-pic img'),c=q('.br-hist'),x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);if(!img.complete||!img.naturalWidth)return;try{const sample=document.createElement('canvas');sample.width=64;sample.height=64;const ctx=sample.getContext('2d',{willReadFrequently:true});ctx.filter=img.style.filter||'none';ctx.drawImage(img,0,0,64,64);const data=ctx.getImageData(0,0,64,64).data,bins=Array.from({length:3},()=>new Array(256).fill(0));for(let j=0;j<data.length;j+=4)for(let ch=0;ch<3;ch++)bins[ch][data[j+ch]]++;const peak=Math.max(1,...bins.flat());x.globalCompositeOperation='screen';bins.forEach((bin,ch)=>{x.fillStyle=['#e64c4c88','#49c86f88','#528fe088'][ch];x.beginPath();x.moveTo(0,H);bin.forEach((n,j)=>x.lineTo(j/255*W,H-Math.sqrt(n/peak)*(H-4)));x.lineTo(W,H);x.fill()});x.globalCompositeOperation='source-over'}catch{}}

 const hlog=t=>{const h=q('.br-hist-l');h.insertAdjacentHTML('afterbegin',`<div>${esc(t)}</div>`);while(h.children.length>6)h.lastChild.remove()};
 q('.br-map').onclick=e=>{const g=e.target.closest('[data-pin]');if(!g)return;const b=q(`.br-cols [data-a="${g.dataset.pin}"]`);b&&b.click();module('Library')};
 q('.br-mod').onclick=e=>{const b=e.target.closest('button');if(b)module(b.dataset.m)};
 q('.br-cols').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.joke){toast('The rejects folder is sealed. Blinking, blurry, and one thumb. They know what they did.');return}alb=+b.dataset.a;N=ALB()[alb].photos.length;cur=0;qa('.br-cols button').forEach(x=>x.classList.toggle('on',x===b));grid();select(0)};
 q('.br-toolbar').onclick=e=>{const b=e.target.closest('[data-flt]');if(!b)return;flt=b.dataset.flt;qa('[data-flt]').forEach(x=>x.classList.toggle('on',x===b));grid()};
 q('.br-grid').onclick=e=>{const s=e.target.closest('[data-s]');if(s){const k=alb+'-'+s.dataset.k;rate[k]=rate[k]==+s.dataset.s?0:+s.dataset.s;storage.set('photo-ratings',rate);grid();select(+s.dataset.k);if(rate[k]===5)toast('Five stars. Bold. Very bold.');return}const f=e.target.closest('[data-f]');if(f){const k=alb+'-'+f.dataset.f;togglePick(ALB()[alb].photos[+f.dataset.f]);flag[k]=photoPicked(ALB()[alb].photos[+f.dataset.f]);grid();return}const c=e.target.closest('.br-cell');if(c){const k=+c.dataset.k,now=Date.now();if(k===cur&&now-(el._lt||0)<500){module('Develop');return}el._lt=now;select(k)}};
 q('.br-grid').ondblclick=e=>{if(e.target.closest('.br-cell'))module('Develop')};
 q('.br-film').onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.k)};
 qa('.br-sl input').forEach(i=>i.oninput=()=>{S[i.dataset.k]=+i.value;q('.br-pname').textContent='Preset: custom (you think you know better)';apply()});
 qa('.br-sl input').forEach(i=>i.onchange=()=>hlog(`${i.previousElementSibling.textContent} ${i.value}`));
 q('.br-pre').onclick=e=>{const b=e.target.closest('button');if(!b)return;let p=PRESETS[b.dataset.p];if(!p){p={};SLIDERS.forEach(([k,,mn,mx])=>p[k]=+(mn+Math.random()*(mx-mn)*.6+(mx-mn)*.2*(k==='vig'||k==='grain'?0:0)).toFixed(2));p.exp=+(Math.random()*1.4-.7).toFixed(2)}Object.assign(S,p);q('.br-pname').textContent='Preset: '+b.dataset.p;hlog('Preset: '+b.dataset.p);apply()};
 q('.br-reset').onclick=()=>{Object.assign(S,PRESETS['Reset (Shame)']);hlog('Reset');apply()};
 const bb=q('.br-before');const setB=on=>{q('.br-pic').classList.toggle('before',on);q('.br-ba').textContent=on?'Before':'After';bb.classList.toggle('on',on)};
 bb.onclick=()=>setB(!q('.br-pic').classList.contains('before'));
 q('.br-copy').onclick=()=>copyText(JSON.stringify(S));
 q('.br-sync').textContent='Save preview settings';q('.br-sync').onclick=()=>{storage.set('develop-preview',S);toast('Preview settings saved in this browser. Originals are unchanged.')};
 q('[data-order]').textContent='Print contact sheet';q('[data-order]').onclick=()=>printAlbum(ALB()[alb].id);
 q('.br-play').onclick=()=>{const sh=document.createElement('div');sh.className='br-show';sh.innerHTML=`<img alt=""><p>Press Esc or click. Or don't. It's relaxing in here.</p>`;el.querySelector('.body').appendChild(sh);let k=0;const img=sh.querySelector('img');const go=()=>{img.style.opacity=0;setTimeout(()=>{img.src=src(k++%N,1200,800);img.style.opacity=1},400)};go();const iv=setInterval(go,2200);const end=()=>{clearInterval(iv);sh.remove();removeEventListener('keydown',kd)};const kd=e=>{if(e.key==='Escape')end()};addEventListener('keydown',kd);sh.onclick=end;el.addEventListener('appclose',end,{once:true})};
 el._album=(id,k=0)=>{const i=DATA.albums.findIndex(a=>a.id===id);if(i<0)return;q(`.br-cols [data-a="${i}"]`).click();select(k);module('Develop')};
 const syncPicks=()=>{DATA.albums.forEach((a,ai)=>a.photos.forEach((p,pi)=>flag[ai+'-'+pi]=photoPicked(p)));grid()};document.addEventListener('pickschange',syncPicks);el.addEventListener('appclose',()=>document.removeEventListener('pickschange',syncPicks));
 grid();select(0);module('Library');apply();
}

/* =========================================================
   CREATIVE CLOUT (suite launcher) + PHOTOSHOPPE
   ========================================================= */
function clout(from){
 const el=win({id:'clout',title:'Creative Clout',cls:'cloutw',w:720,h:500,from,html:`
 <div class="cl-side"><div class="lg">${I.clout}Creative Clout</div><button class="on">Apps</button><button data-j="Files: 2,300 files named final_FINAL_v3.">Files</button><button data-j="Fonts: you have 4,000 installed and use 2.">Fonts</button><button data-j="Discover: tutorials for features you already pay for and will never use.">Discover</button><button data-j="Stock: $29.99 for a photo of a man pointing at a laptop.">Stock</button><button data-j="Billing: we would rather not talk about it.">Billing</button></div>
 <div class="cl-main">
  <div class="cl-ban"><b>Your free trial ends in 3 days.</b>Then it's $89.99/mo, forever. Cancelling costs $214. Have you considered: not cancelling?</div>
  <div class="cl-h">Installed</div>
  ${[['ps','Photoshoppe 2026','Design work, layered. Jake\'s projects live here.','Open','blue'],['il','Illustraitor','Vectors, curves, and drawing straight lines for 40 minutes.','Open',''],['id','InDesignated','For when a PDF needs 9 hours of kerning.','Open',''],['ac','Acrobatics Reader','Opens PDFs. Mostly updates itself.','Update','']].map(([k,n,d,b,c])=>`<div class="cl-row" data-app="${k}">${I[k]}<div class="tx"><b>${n}</b><span>${d}</span><div class="cl-prog" hidden><i></i></div></div><button class="cl-btn ${c}">${b}</button></div>`).join('')}
  <div class="cl-h">Available</div>
  ${[['pp','Premiere Procrastinate','Edit video. Or reorganize your timeline for 3 hours.','Install (148 GB)'],['ad','After Defeats','Motion graphics. Render time: yes.','Install']].map(([k,n,d,b])=>`<div class="cl-row" data-app="${k}">${I[k]}<div class="tx"><b>${n}</b><span>${d}</span><div class="cl-prog" hidden><i></i></div></div><button class="cl-btn">${b}</button></div>`).join('')}
 </div>`});
 if(el._w)return;el._w=1;const q=s=>el.querySelector(s);
 el.querySelectorAll('.cl-side [data-j]').forEach(b=>b.onclick=()=>toast(b.dataset.j));
 el.querySelectorAll('.cl-row').forEach(r=>r.querySelector('.cl-btn').onclick=()=>{const k=r.dataset.app,btn=r.querySelector('.cl-btn');
  if(k==='ps'){nag(()=>photoshoppe(btn.getBoundingClientRect()));return}
  if(k==='il'){toast('Illustraitor is drawing a straight line. Please wait 40 minutes.');return}
  if(k==='id'){toast('InDesignated is kerning. Please hold. Forever.');return}
  const p=r.querySelector('.cl-prog');p.hidden=false;btn.textContent=k==='ac'?'Updating 1 of 47':'Installing...';btn.disabled=true;requestAnimationFrame(()=>p.querySelector('i').style.width='99%');setTimeout(()=>{btn.textContent=k==='ac'?'Updating 2 of 47':'99%... forever';toast(k==='ac'?'Acrobatics Reader updated. It will need another update in 4 minutes.':'Stuck at 99%. This is a feature.')},3200)});
 function nag(then){const n=document.createElement('div');n.className='cl-nag';n.innerHTML=`<div><h3>Before you continue: upgrade to Clout Pro Max Ultra?</h3><p>Unlock AI features that rename your layers "Layer 1 copy 2" automatically.</p><div class="cl-tiers"><div><b>$89</b>Pro</div><div class="hot"><b>$189</b>Pro Max</div><div><b>a kidney</b>Ultra</div></div><div class="row"><button class="y">Upgrade</button><button class="n">Remind me in 4 seconds</button></div></div>`;el.querySelector('.body').appendChild(n);
  n.querySelector('.y').onclick=()=>{toast('Card declined. Honestly, good for you.');n.remove();then()};n.querySelector('.n').onclick=()=>{n.remove();then();TIMERS.push(setTimeout(()=>toast('It has been 4 seconds. Upgrade to Clout Pro Max Ultra?'),4000))}}
}

let PROJ=[];
const PCOLS=['#e2725b','#5f8f6e','#f2b705','#3a6ea5','#c86dd7','#2fa3a0','#e5484d','#8a6cff','#ff8a3d','#4a7c59'];
function buildPROJ(){const list=DATA.projects.filter(p=>p.apps.includes('photoshoppe'));const n=list.length,cols=n>6?4:3;
 PROJ=list.map((p,i)=>{const c=i%cols,r=Math.floor(i/cols),rows=Math.ceil(n/cols);return{id:p.id,t:p.title,k:p.kind+(p.year?' · '+p.year:''),d:p.summary,role:p.role,tools:(p.tools||[]).join(', '),col:PCOLS[i%PCOLS.length],img:p.cover?'media/'+p.cover:coverPH(p.title,PCOLS[i%PCOLS.length]),draft:p.draft,x:30+c*(840/cols)+(i*37%23)-8,y:95+r*(470/rows)+(i*53%29)-10,r:((i*7)%9)-4}})}
const TOOLS=[['move','V','Move Tool','<path d="M9 2 L9 16 M2 9 L16 9 M9 2 L7 4 M9 2 L11 4 M9 16 L7 14 M9 16 L11 14 M2 9 L4 7 M2 9 L4 11 M16 9 L14 7 M16 9 L14 11"/>','Auto-Select: <b>Layer</b>   ☑ Show Transform Controls   ☐ Show Self Control'],['eye','I','Eyedropper','<path d="M12 3 L15 6 L7 14 L4 14 L4 11Z M11 4 L14 7"/>','Sample Size: <b>Vibes</b>   Sample: <b>All Layers</b>   Show Sampling Ring: always, it\'s pretty'],['zoom','Z','Zoom Tool','<circle cx="8" cy="8" r="5"/><path d="M12 12 L16 16 M6 8 H10 M8 6 V10"/>','Click to zoom in. <b>Shift-click</b> to zoom out. Pinch? This isn\'t a phone.'],['hand','H','Hand Tool','<path d="M5 9 V5 C5 4 7 4 7 5 V8 M7 8 V3.5 C7 2.5 9 2.5 9 3.5 V8 M9 8 V4 C9 3 11 3 11 4 V9 M11 8 C11 7 13 7 13 8 V11 C13 14 11 16 8 16 C6 16 5 15 4 13 L2.5 10 C2 9 3.5 8 4.3 9 L5 10"/>','Scroll All Windows   <b>100%</b>   Fit Screen   Fill Screen   Fill Fridge'],['brush','B','Brush Tool','<path d="M14 2 L16 4 L9 11 L7 9Z M7 9 C4 9 4 12 2 15 C6 15 9 14 9 11"/>','Size: <b>8 px</b>   Hardness: 100%   Flow: <b>in the zone</b>'],['type','T','Type Tool','<path d="M3 4 V2 H15 V4 M9 2 V16 M6 16 H12"/>','Font: <b>Not Comic Sans</b>   Size: 40 pt   Kerning: emotionally'],['magic','J','Content-Aware Everything','<path d="M3 15 L12 6 M11 3 L12 5 L14 6 L12 7 L11 9 L10 7 L8 6 L10 5Z M15 10 L15.5 11 L16.5 11.5 L15.5 12 L15 13 L14.5 12 L13.5 11.5 L14.5 11Z"/>','Content-Aware Everything <b>(Beta)</b>: removes exes, adds sunsets. Click a layer.']];
function photoshoppe(from){
 if(!PROJ.length)buildPROJ();
 const el=win({id:'ps',title:'Photoshoppe 2026',cls:'psw',w:1060,h:660,from,html:`
 <div class="ps-menu"><svg class="ps-logo" viewBox="0 0 32 32">${I.ps.replace(/<\/?svg[^>]*>/g,'')}</svg>${['File','Edit','Image','Layer','Type','Select','Filter','3D','View','Window','Help','Regret'].map(m=>`<button data-mn="${m}" ${m==='Regret'?'style="color:#ff8a8a"':''}>${m}</button>`).join('')}</div>
 <div class="ps-opts"></div>
 <div class="ps-row">
  <div class="ps-tools">${TOOLS.map(([k,s,n,p])=>`<button data-t="${k}" title="${n} (${s})"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${p}</svg></button>`).join('')}<div class="ps-sw"><i class="fg"></i><i class="bgc"></i></div></div>
  <div class="ps-doc"><div class="ps-tabs"><span class="on">jake_portfolio_FINAL_final_v7.psd @ <b class="zl">66.7</b>% (RGB/8) *</span><span>Untitled-1</span><span>Untitled-1 copy</span></div>
   <div class="ps-wrap"><div class="ps-sizer"><div class="ps-art"><div class="ps-arthead">Things I make.<small>selected work · double-click a layer to open it · artboard 1 of 1</small></div><canvas class="ps-paint" width="900" height="600"></canvas><div class="ps-ego">you're doing<br>great sweetie</div></div></div></div>
   <div class="ps-status"><span class="zl2">66.67%</span>   Doc: 4.2M/1.21G   Scratch disks are full (of memes)</div></div>
  <div class="ps-panels">
   <div class="ps-ph"><b>Properties</b><span>Adjustments</span><span>Libraries</span></div>
   <div class="ps-props"></div>
   <div class="ps-ph"><b>Layers</b><span>Channels</span><span>Paths</span></div>
   <div class="ps-lctl"><span>Normal ▾</span><span>Opacity: 100%</span></div>
   <div class="ps-layers"></div>
   <div class="ps-lfoot"><span title="link">⛓</span><span title="fx">fx</span><span title="mask">◐</span><span title="new">＋</span><span title="delete">⌫</span></div>
  </div>
 </div>`});
 if(el._w)return;el._w=1;const q=s=>el.querySelector(s),qa=s=>[...el.querySelectorAll(s)];
 const art=q('.ps-art'),wrap=q('.ps-wrap'),sizer=q('.ps-sizer'),pc=q('.ps-paint').getContext('2d');
 let tool='move',zoom=.6,sel='p0',fg='#e2725b';
 const L=[{id:'curves',n:'Curves (do not touch)',vis:false,fx:'adj'},...PROJ.map((p,i)=>({id:'p'+i,n:p.t,vis:true,p})),{id:'ego',n:"Jake's self-esteem",vis:false},{id:'bg',n:'Background',vis:true,lock:true}];
 PROJ.forEach((p,i)=>art.insertAdjacentHTML('beforeend',`<div class="ps-layer" data-l="p${i}" style="left:${p.x}px;top:${p.y}px;transform:rotate(${p.r}deg);--c:${p.col};z-index:${10-i}"><i></i><img alt="" src="${p.img}" draggable="false"><h4>${esc(p.t)}${p.draft?' <span class="ps-draft">WIP</span>':''}</h4><p>${esc(p.k)}</p></div>`));
 function layers(){q('.ps-layers').innerHTML=L.map(l=>`<div class="ps-lr ${l.id===sel?'on':''}" data-l="${l.id}"><button class="ps-eye ${l.vis?'':'off'}" data-v="${l.id}">${I.eye}</button><span class="ps-th" style="${l.p?`background-image:url('${art.querySelector(`[data-l=${l.id}] img`).src}')`:l.id==='bg'?'background:#f3efe6':l.id==='ego'?'background:#ff3d7f':'background:linear-gradient(45deg,#222,#fff)'}"></span><span class="nm">${l.n}</span>${l.lock?'<span class="fx">locked</span>':l.fx?'<span class="fx">adj</span>':''}</div>`).join('')}
 function props(){const l=L.find(x=>x.id===sel);const p=l.p;q('.ps-props').innerHTML=p?`<h4>${esc(p.t)}</h4><div class="k">${esc(p.k)}</div><p style="margin:6px 0">${esc(p.d)}</p><div><span class="k">Role:</span> ${esc(p.role)}</div><div><span class="k">Tools:</span> ${esc(p.tools)}</div><button class="ps-open" data-open="${p.id}">Open case study ↗</button><div><span class="k">Swatch:</span> <span style="display:inline-block;width:10px;height:10px;background:${p.col};vertical-align:-1px"></span> ${p.col}</div>`:l.id==='curves'?'<h4>Curves</h4><p>An adjustment layer nobody remembers adding. Toggle at your own risk.</p>':l.id==='ego'?'<h4>Jake\'s self-esteem</h4><p>Hidden by default. Fragile. Handle with care.</p>':'<h4>Background</h4><p>Locked, like my opinions on kerning. Toggle to reveal the transparency grid of the void.</p>';qa('.ps-layer').forEach(x=>x.classList.toggle('sel',x.dataset.l===sel))}
 function vis(){L.forEach(l=>{if(l.p)art.querySelector(`[data-l=${l.id}]`).classList.toggle('off',!l.vis)});art.classList.toggle('curves',L[0].vis);q('.ps-ego').classList.toggle('on',L.find(l=>l.id==='ego').vis);art.classList.toggle('nobg',!L.find(l=>l.id==='bg').vis)}
 function setZoom(z){zoom=Math.max(.15,Math.min(3,z));art.style.transform=`scale(${zoom})`;art.style.setProperty('--z',zoom);sizer.style.width=900*zoom+'px';sizer.style.height=600*zoom+'px';q('.zl').textContent=(zoom*100).toFixed(1);q('.zl2').textContent=(zoom*100).toFixed(2)+'%'}
 function fit(){setZoom(Math.min((wrap.clientWidth-56)/900,(wrap.clientHeight-56)/600))}
 function setTool(t){tool=t;qa('.ps-tools button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));const T0=TOOLS.find(x=>x[0]===t);q('.ps-opts').innerHTML=`<b>${T0[2]}</b><span>${T0[4]}</span>`;wrap.style.cursor={move:'move',eye:'crosshair',zoom:'zoom-in',hand:'grab',brush:'crosshair',type:'text',magic:'copy'}[t]}
 function setFg(c){fg=c;q('.ps-sw .fg').style.background=c}
 q('.ps-props').onclick=e=>{const b=e.target.closest('[data-open]');if(b)caseStudy(b.dataset.open,b.getBoundingClientRect())};
 wrap.addEventListener('dblclick',e=>{const ly=e.target.closest('.ps-layer');if(ly&&tool==='move'){const p=PROJ[+ly.dataset.l.slice(1)];caseStudy(p.id,ly.getBoundingClientRect())}});
 q('.ps-tools').onclick=e=>{const b=e.target.closest('[data-t]');if(b)setTool(b.dataset.t)};
 q('.ps-layers').onclick=e=>{const v=e.target.closest('[data-v]');if(v){const l=L.find(x=>x.id===v.dataset.v);l.vis=!l.vis;if(l.id==='ego'&&l.vis)toast('Self-esteem layer visible. Do not merge down.');vis();layers();return}const r=e.target.closest('.ps-lr');if(r){sel=r.dataset.l;layers();props()}};
 const pt=e=>{const R=art.getBoundingClientRect();return[(e.clientX-R.left)/zoom,(e.clientY-R.top)/zoom]};
 let drag=null;
 wrap.addEventListener('pointerdown',e=>{const ly=e.target.closest('.ps-layer');const [x,y]=pt(e);
  if(tool==='move'&&ly){sel=ly.dataset.l;layers();props();drag={ly,x:e.clientX,y:e.clientY,l:parseFloat(ly.style.left),t:parseFloat(ly.style.top)};wrap.setPointerCapture(e.pointerId)}
  else if(tool==='hand'){drag={hand:1,x:e.clientX,y:e.clientY,sl:wrap.scrollLeft,st:wrap.scrollTop};wrap.setPointerCapture(e.pointerId)}
  else if(tool==='zoom'){setZoom(zoom*(e.shiftKey||e.altKey?.8:1.25));if(zoom>=3)toast('Max zoom. You can see the pixels judging you.')}
  else if(tool==='eye'){const c=ly?getComputedStyle(ly).getPropertyValue('--c').trim():'#f3efe6';setFg(c);toast(`${c} sampled. Very on-brand.`)}
  else if(tool==='brush'){drag={brush:1};pc.strokeStyle=fg;pc.lineWidth=8;pc.lineCap='round';pc.lineJoin='round';pc.beginPath();pc.moveTo(x,y);wrap.setPointerCapture(e.pointerId)}
  else if(tool==='magic'&&ly){const im=ly.querySelector('img');im.src=photo(Math.floor(Math.random()*9999),1600,900);layers();toast('Content-Aware Fill removed 1 ex and added 1 sunset.')}
  else if(tool==='magic'){toast('Click a layer. Content-Aware needs content. And awareness.')}
  else if(tool==='type'&&!e.target.closest('.ps-text')){const t=document.createElement('div');t.className='ps-text';t.contentEditable=true;t.textContent='Lorem Jakesum';t.style.cssText=`left:${x}px;top:${y-24}px;--c:${fg};z-index:30`;art.appendChild(t);setTimeout(()=>{t.focus();document.getSelection().selectAllChildren(t)},0)}
 });
 wrap.addEventListener('pointermove',e=>{if(!drag)return;if(drag.ly){drag.ly.style.left=drag.l+(e.clientX-drag.x)/zoom+'px';drag.ly.style.top=drag.t+(e.clientY-drag.y)/zoom+'px'}else if(drag.hand){wrap.scrollLeft=drag.sl-(e.clientX-drag.x);wrap.scrollTop=drag.st-(e.clientY-drag.y)}else if(drag.brush){const [x,y]=pt(e);pc.lineTo(x,y);pc.stroke()}});
 wrap.addEventListener('pointerup',()=>drag=null);
 const MJ={File:'File > Save As > jake_portfolio_FINAL_final_v8.psd. Progress.',Edit:'Edit > Undo: 47 states. All of them regret.',Image:'Image > Image Size: big enough, honestly.',Layer:'Layer > Merge Visible? Bold move. Denied.',Type:'Type > Font: you have 4,000. You will use 2.',Select:'Select > All > Life choices (1 selected).',Filter:'liq','3D':'3D: deprecated. Please enjoy the Print Viewer in Build 95 instead.',View:'View > Rulers: on. Guides: ignored.',Window:'Window > Workspace > Reset Essentials (it will not help).',Help:'Help: have you tried turning your career off and on again?',Regret:'Regret > History: you should have named your layers.'};
 q('.ps-menu').onclick=e=>{const b=e.target.closest('[data-mn]');if(!b)return;const m=MJ[b.dataset.mn];if(m==='liq'){art.classList.remove('liq');void art.offsetWidth;art.classList.add('liq');toast('Filter > Liquify > Jake. Applied to everything.')}else toast(m)};
 const kd=e=>{if(!isTop('ps')||e.target.isContentEditable||e.metaKey||e.ctrlKey)return;const t=TOOLS.find(x=>x[1].toLowerCase()===e.key.toLowerCase());if(t)setTool(t[0])};addEventListener('keydown',kd);el._onClose=()=>removeEventListener('keydown',kd);
 setFg(fg);layers();props();vis();setTool('move');requestAnimationFrame(fit);
}
