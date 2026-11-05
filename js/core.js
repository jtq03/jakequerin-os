/* =========================================================
   CORE: utils, sound, icons, BIOS, window manager, desktops
   ========================================================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const MOB=()=>innerWidth<720;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// photo() lives in apps-portfolio.js (real photos)
let toastT;function toast(m,ms=2600){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- sound ---------- */
let AC;function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC}
function chime(notes,type='sine',gap=0,dur=2.2,vol=.12){const A=ac();if(!A)return;const t0=A.currentTime+.05;notes.forEach((f,i)=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t0+i*gap);g.gain.linearRampToValueAtTime(vol,t0+i*gap+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+i*gap+dur);o.connect(g).connect(A.destination);o.start(t0+i*gap);o.stop(t0+i*gap+dur+.1)})}
const click=()=>chime([1800],'square',0,.03,.03);

/* ---------- icons ---------- */
const T=(bg,fg,txt,r=6,fs=12,extra='')=>`<svg viewBox="0 0 32 32"><rect x="2.5" y="2.5" width="27" height="27" rx="${r}" fill="${bg}" ${extra}/><text x="16" y="${16+fs*.36}" text-anchor="middle" font-family="DM Sans,Arial,sans-serif" font-weight="800" font-size="${fs}" fill="${fg}">${txt}</text></svg>`;
const I={
 aperture:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#111"/><g fill="#eee"><path d="M12 4 L16 9 L9 9Z"/><path d="M19 10 L17 16 L13 11Z"/><path d="M16 18 L9 18 L12 13Z"/><path d="M6 16 L5 10 L10 13Z"/></g></svg>`,
 br:T('#0b1d33','#5cbcff','Br',5,13,'stroke="#5cbcff" stroke-width="1.5"'),
 ps:T('#001e36','#31a8ff','Ph',5,13,'stroke="#31a8ff" stroke-width="1.5"'),
 il:T('#330000','#ff9a00','Il',5,13,'stroke="#ff9a00" stroke-width="1.5"'),
 pp:T('#00005b','#9999ff','Pc',5,13,'stroke="#9999ff" stroke-width="1.5"'),
 ad:T('#00005b','#d291ff','Ad',5,13,'stroke="#d291ff" stroke-width="1.5"'),
 id:T('#49021f','#ff3366','Id',5,13,'stroke="#ff3366" stroke-width="1.5"'),
 ac:T('#2b0000','#ff4040','Ac',5,13,'stroke="#ff4040" stroke-width="1.5"'),
 clout:`<svg viewBox="0 0 32 32"><defs><linearGradient id="clg" x1="0" x2="1"><stop offset="0" stop-color="#ff3d3d"/><stop offset=".5" stop-color="#ff8a3d"/><stop offset="1" stop-color="#b03dff"/></linearGradient></defs><rect x="2.5" y="2.5" width="27" height="27" rx="7" fill="#1d1d1d"/><path d="M9 22 C5 22 5 16 9.5 16 C9.5 11 16 10 17.5 14 C19 11 24.5 12 24 16.5 C27.5 17 27 22 23 22Z" fill="url(#clg)"/><text x="16" y="29" text-anchor="middle" font-size="5" fill="#fff" font-family="DM Sans" font-weight="800">$$$</text></svg>`,
 phone:`<svg viewBox="0 0 32 32"><rect x="9" y="2.5" width="14" height="27" rx="4" fill="#111"/><rect x="10.5" y="5" width="11" height="22" rx="2.5" fill="url(#phg)"/><defs><linearGradient id="phg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a76"/><stop offset=".5" stop-color="#c86dd7"/><stop offset="1" stop-color="#3a6ff7"/></linearGradient></defs><rect x="13.5" y="5.5" width="5" height="1.6" rx=".8" fill="#000"/></svg>`,
 chat:`<svg viewBox="0 0 32 32"><rect x="2.5" y="2.5" width="27" height="27" rx="7" fill="#1d1b17"/><g fill="none" stroke="#fff" stroke-width="1.6">${[0,60,120].map(a=>`<ellipse cx="16" cy="16" rx="8" ry="3.4" transform="rotate(${a} 16 16)"/>`).join('')}</g></svg>`,
 term:`<svg viewBox="0 0 32 32"><rect x="2.5" y="4" width="27" height="24" rx="4" fill="#0c0f14" stroke="#555"/><path d="M8 12 L12 16 L8 20" stroke="#7ee787" stroke-width="2" fill="none"/><path d="M14 21 H22" stroke="#7ee787" stroke-width="2"/></svg>`,
 jamp:`<svg viewBox="0 0 32 32"><rect x="2.5" y="2.5" width="27" height="27" rx="5" fill="#24242e" stroke="#d6c35a"/><path d="M18 5 L9 18 H15 L13 27 L23 13 H17Z" fill="#f2b705" stroke="#7a5a00"/></svg>`,
 paint:`<svg viewBox="0 0 32 32"><path d="M16 3 C8 3 3 9 3 15 C3 22 9 25 12 22 C14 20 12 18 15 18 C19 18 29 20 29 13 C29 7 23 3 16 3Z" fill="#f2e1c2" stroke="#000"/><circle cx="9" cy="13" r="2.4" fill="#d6261e"/><circle cx="14" cy="8" r="2.4" fill="#1f5fbf"/><circle cx="21" cy="8" r="2.4" fill="#2f8f46"/><circle cx="24" cy="14" r="2.4" fill="#f6c518"/></svg>`,
 wee:`<svg viewBox="0 0 32 32"><rect x="2.5" y="6" width="27" height="20" rx="8" fill="#fff" stroke="#34bdef" stroke-width="2"/><text x="16" y="19.5" text-anchor="middle" font-family="M PLUS Rounded 1c,DM Sans" font-weight="800" font-size="9" fill="#8c9399">Wee</text></svg>`,
 vision:`<svg viewBox="0 0 32 32"><path d="M3 12 C3 8 7 7 16 7 C25 7 29 8 29 12 V18 C29 23 25 24 21 22 C18 20 14 20 11 22 C7 24 3 23 3 18Z" fill="#cfd8e3" stroke="#555"/><path d="M5 12 C5 10 9 9.5 16 9.5 C23 9.5 27 10 27 12 V16 C27 19 24 20 21 18.5 C18 17 14 17 11 18.5 C8 20 5 19 5 16Z" fill="#20293a"/><path d="M8 11 C12 10.5 14 10.5 17 11" stroke="#7fb3e8" stroke-width="1.2" fill="none"/></svg>`,
 slice:`<svg viewBox="0 0 32 32"><rect x="4" y="3" width="24" height="26" rx="3" fill="#eef0f2" stroke="#333"/><rect x="7" y="6" width="18" height="3" fill="#333"/><path d="M14 9 H18 L16 13Z" fill="#12a36a"/><rect x="7" y="24" width="18" height="2" fill="#333"/><path d="M12 24 C12 19 13 16 16 16 C19 16 20 19 20 24Z" fill="#ff8a3d"/></svg>`,
 clip:`<svg viewBox="0 0 32 32"><path d="M10 4 C10 1 22 1 22 4 V9" stroke="#888" stroke-width="2" fill="none"/><path d="M7 9 H25 L28 28 H4Z" fill="#1c1c1e"/><circle cx="12.5" cy="17" r="3" fill="#fff"/><circle cx="19.5" cy="17" r="3" fill="#fff"/><circle cx="13" cy="17.5" r="1.4"/><circle cx="20" cy="17.5" r="1.4"/></svg>`,
 warn:`<svg viewBox="0 0 32 32"><path d="M16 3 L30 28 H2Z" fill="#ffd400" stroke="#000" stroke-width="1.5"/><path d="M16 11 V20" stroke="#000" stroke-width="3"/><circle cx="16" cy="24" r="1.8"/></svg>`,
 info:`<svg viewBox="0 0 32 32"><rect x="4" y="6" width="24" height="18" fill="#ddd" stroke="#000"/><rect x="7" y="9" width="18" height="12" fill="#5b56a0"/><rect x="10" y="24" width="12" height="3" fill="#aaa" stroke="#000"/><path d="M14 12h4v2h-4z M15 15h2v4h-2z" fill="#fff"/></svg>`,
 trash:`<svg viewBox="0 0 32 32"><rect x="8" y="9" width="16" height="19" fill="#ccc" stroke="#000"/><rect x="6" y="6" width="20" height="3" fill="#ddd" stroke="#000"/><path d="M12 12v13M16 12v13M20 12v13" stroke="#000"/></svg>`,
 bin:`<svg viewBox="0 0 32 32"><path d="M8 8 H24 L22 28 H10Z" fill="#dfe9f2" stroke="#000"/><ellipse cx="16" cy="8" rx="8" ry="2" fill="#fff" stroke="#000"/><path d="M13 14 L19 20 M19 14 L13 20" stroke="#3a6ea5" stroke-width="2"/></svg>`,
 power:`<svg viewBox="0 0 32 32"><circle cx="16" cy="17" r="10" fill="#fff" stroke="#000" stroke-width="2"/><path d="M16 4v12" stroke="#000" stroke-width="3"/><path d="M16 4v12" stroke="#d84a1b" stroke-width="1.5"/></svg>`,
 folder:`<svg viewBox="0 0 32 32"><path d="M3 8 H12 L14 10 H29 V26 H3Z" fill="#f2d16b" stroke="#000"/><path d="M3 12 H29" stroke="#c9a33c"/></svg>`,
 jq:`<svg viewBox="0 0 16 16" width="18" height="18"><rect x="1" y="1" width="6" height="6" fill="#d84a1b"/><rect x="9" y="1" width="6" height="6" fill="#4e9a3a"/><rect x="1" y="9" width="6" height="6" fill="#3a6ea5"/><rect x="9" y="9" width="6" height="6" fill="#f2b705"/></svg>`,
 eye:`<svg viewBox="0 0 16 16"><path d="M1 8 C3 4 13 4 15 8 C13 12 3 12 1 8Z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg>`
};

/* ---------- BIOS ---------- */
const LINES=[['JQ-BIOS v26.11   (c) Querin Systems. All rights reserved, some wrongs too.',''],['',''],['CPU: Curiosity @ 4.2 GHz ................. ','OK'],['Memory test: 22 years .................... ','OK'],['Detecting cameras ....... ','Sony A7 III found'],['Detecting printers ...... ','A1 Mini found (spaghetti risk: low)'],['Detecting aircraft ...... ','student pilot, do not disturb'],['Loading apps nobody asked for ........... ','16 found'],['Coffee level ........................... ','<span class="warn">LOW, continuing anyway</span>'],['','']];
let biosRun=0;
async function bios(){const run=++biosRun;const log=$('#log');log.innerHTML='';for(const [a,b] of LINES){if(run!==biosRun)return;const d=document.createElement('div');log.appendChild(d);for(const ch of a){d.textContent+=ch;await new Promise(r=>setTimeout(r,5))}await new Promise(r=>setTimeout(r,b?180:50));d.innerHTML+=b}$('#choose').classList.add('on')}
let sel=0;const disks=$$('.disk');
addEventListener('keydown',e=>{if($('#bios').style.display==='none'||!$('#choose').classList.contains('on'))return;if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){sel=1-sel;disks.forEach((d,i)=>d.classList.toggle('sel',i===sel))}if(e.key==='Enter')boot(disks[sel].dataset.os);if(e.key==='1')boot('shutter');if(e.key==='2')boot('b95')});
disks.forEach(d=>d.onclick=()=>boot(d.dataset.os));
function boot(os){const b=$('#bios');if(b.classList.contains('off'))return;b.classList.add('off');chime([90],'sawtooth',0,.4,.05);setTimeout(()=>{b.style.display='none';startOS(os)},560)}
let TIMERS=[];
function teardown(){TIMERS.forEach(clearTimeout);TIMERS=[];Object.keys(openWins).forEach(close);$$('.splash,.dd,#clipster').forEach(s=>s.remove());const o=$('#os');o.className='';$('#desk').innerHTML='';$('#env').className='';o.querySelectorAll('.menubar,.taskbar,.startmenu').forEach(e=>e.remove());jampStop()}
function reboot(){teardown();const b=$('#bios');b.classList.remove('off');b.style.display='block';$('#choose').classList.remove('on');bios()}

/* ---------- WINDOW MANAGER ---------- */
let Z=10,openWins={};
function zoomRect(from,to){if(!from)return;for(let k=1;k<=7;k++){setTimeout(()=>{const t=k/7,r=document.createElement('div');r.className='zoomrect';r.style.borderColor=OS==='b95'?'#fff':'#000';Object.assign(r.style,{left:from.left+(to.left-from.left)*t+'px',top:from.top+(to.top-from.top)*t+'px',width:from.width+(to.width-from.width)*t+'px',height:from.height+(to.height-from.height)*t+'px'});document.body.appendChild(r);setTimeout(()=>r.remove(),70)},k*28)}}
function win({id,title,cls='',w=520,h=380,x,y,html,menu=false,status,from,onClose}){
 if(openWins[id]){focus(openWins[id]);return openWins[id]}
 const el=document.createElement('div');el.className='win '+cls;const vw=innerWidth,vh=innerHeight;w=Math.min(w,vw-24);h=Math.min(h,vh-(OS==='b95'?50:40));
 x=x??Math.max(8,(vw-w)/2+(Math.random()-.5)*100);y=y??Math.max(30,Math.min(vh-h-40,(vh-h)/2-10+(Math.random()-.5)*60));
 Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 el.innerHTML=`<div class="tb"><button class="x" aria-label="close">${OS==='b95'?'✕':''}</button><span class="t">${title}</span></div>${menu&&OS==='b95'?'<div class="menu95"><span><u>F</u>ile</span><span><u>E</u>dit</span><span><u>V</u>iew</span><span><u>H</u>elp</span></div>':''}<div class="body">${html}</div>${status&&OS==='b95'?`<div class="status95 sunk">${status}</div>`:''}${cls.includes('glass')?'<div class="grab"></div>':''}`;
 el.style.visibility='hidden';$('#desk').appendChild(el);openWins[id]=el;el.dataset.id=id;el._onClose=onClose;
 const to=el.getBoundingClientRect();zoomRect(from,to);setTimeout(()=>{el.style.visibility='visible'},from?210:0);
 el.querySelector('.x').onclick=e=>{e.stopPropagation();close(id)};el.addEventListener('pointerdown',()=>focus(el));
 drag(el,el.querySelector('.tb'));focus(el);click();renderTasks();return el}
function close(id){const el=openWins[id];if(!el)return;if(el._onClose)try{el._onClose()}catch(e){}el.remove();delete openWins[id];renderTasks()}
function focus(el){if(el.style.zIndex==Z)return;el.style.zIndex=++Z;$$('.win').forEach(w=>w.classList.toggle('back',w!==el));renderTasks()}
const isTop=id=>openWins[id]&&openWins[id].style.zIndex==Z;
function drag(el,h){let sx,sy,ox,oy,on=false;h.addEventListener('pointerdown',e=>{if(MOB()||e.target.closest('.x'))return;on=true;sx=e.clientX;sy=e.clientY;ox=el.offsetLeft;oy=el.offsetTop;h.setPointerCapture(e.pointerId);h.style.cursor='grabbing'});h.addEventListener('pointermove',e=>{if(!on)return;el.style.left=ox+e.clientX-sx+'px';el.style.top=Math.max(26,oy+e.clientY-sy)+'px'});h.addEventListener('pointerup',()=>{on=false;h.style.cursor=''})}
function renderTasks(){const t=$('.tasks');if(!t)return;t.innerHTML='';Object.values(openWins).forEach(w=>{const b=document.createElement('button');b.className='task '+(w.style.zIndex==Z?'on':'bevel');b.textContent=w.querySelector('.t').textContent;b.onclick=()=>focus(w);t.appendChild(b)})}
function tickClock(){$$('.clock').forEach(c=>c.textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}));TIMERS.push(setTimeout(tickClock,15000))}

/* ---------- APP REGISTRY ---------- */
const APPS={
 brightroom:{n:'Brightroom Classic',s:'Brightroom',i:'br',f:f=>brightroom(f)},
 phone:{n:'jPhone',i:'phone',f:f=>jphone(f)},
 chat:{n:'ChatJQT',i:'chat',f:f=>chatjqt(f)},
 term:{n:'jqTerm',i:'term',f:f=>terminal(f)},
 jamp:{n:'Jamp',i:'jamp',f:f=>jamp(f)},
 about:{n:'About This Jake',i:'info',f:f=>aboutApp(f)},
 trash:{n:'Trash',i:'trash',f:f=>binApp(f,true)},
 clout:{n:'Creative Clout',i:'clout',f:f=>clout(f)},
 ps:{n:'Photoshoppe',i:'ps',f:f=>photoshoppe(f)},
 slice:{n:'Slice Studio',i:'slice',f:f=>slicer(f)},
 vision:{n:'Visión Pro Max',i:'vision',f:f=>vision(f)},
 wee:{n:'Wee Menu',i:'wee',f:f=>wee(f)},
 paint:{n:'JPaint',i:'paint',f:f=>jpaint(f)},
 clip:{n:'Clipster.exe',i:'clip',f:()=>clipster(0,true)},
 dont:{n:'DO_NOT_CLICK.exe',i:'warn',f:()=>bsod()},
 bin:{n:'Recycle Bin',i:'bin',f:f=>binApp(f,false)},
 reboot:{n:'Reboot',i:'power',f:()=>reboot()}
};
const DESK={shutter:['brightroom','phone','chat','term','jamp','about','trash','reboot'],b95:['clout','slice','vision','wee','paint','chat','term','jamp','clip','dont','bin','reboot']};
function icons(list,side){const d=$('#desk');const mobile=MOB();const top=side==='right'?36:10,bot=side==='right'?10:44;const per=Math.max(1,Math.floor((innerHeight-top-bot)/88));
 list.forEach((k,i)=>{const a=APPS[k],b=document.createElement('button');b.className='icon';b.innerHTML=I[a.i]+`<span>${a.s||a.n}</span>`;
  if(mobile){const cw=(innerWidth-8)/4,col=i%4,row=Math.floor(i/4);b.style.left=4+col*cw+(cw-86)/2+'px';b.style.top=(side==='right'?34:8)+row*90+'px'}
  else{const col=Math.floor(i/per),row=i%per;b.style.top=top+row*88+'px';b.style[side]=10+col*92+'px'}
  b.onclick=()=>{$$('.icon').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');a.f(b.getBoundingClientRect())};d.appendChild(b)})}

/* ---------- START AN OS ---------- */
let OS;
function startOS(os){OS=os;const o=$('#os');o.className='on '+(os==='shutter'?'shutter':'b95');openWins={};
 const sp=document.createElement('div');sp.className='splash '+(os==='shutter'?'shutter-splash':'b95-splash');
 if(os==='shutter'){sp.innerHTML=`<div class="card">${I.aperture}<h1>Shutter OS 9</h1><div>photography edition</div><div class="bar"><i></i></div></div>`;chime([174.6,261.6,349.2,440,523.3],'sine',0,3,.07)}
 else{sp.innerHTML=`<div class="sky"><div style="text-align:center"><h1>Build<sup>95</sup></h1><p>Starting Build 95... things I make edition</p></div></div><div class="stripe"></div>`;chime([523.3,659.3,784,1046.5,784,1046.5],'triangle',.13,1.4,.06)}
 document.body.appendChild(sp);TIMERS.push(setTimeout(()=>{sp.classList.add('hide');setTimeout(()=>sp.remove(),700)},2100));
 const d=$('#desk');
 if(os==='shutter'){
  d.insertAdjacentHTML('beforeend',`<div class="sticky deco" style="left:40px;top:60px">TODO:<br>update portfolio<br>(doing it rn)</div><div class="sticky deco" style="left:60px;top:200px;transform:rotate(3deg);background:#ffc4e1">single-click everything. double-click is for cowards.</div><button class="polaroid" style="left:230px;top:90px"><img alt="" src="${photo(4,300,300)}">golden hour, 2025</button>`);
  d.querySelector('.polaroid').onclick=e=>brightroom(e.currentTarget.getBoundingClientRect());
  const mb=document.createElement('div');mb.className='menubar';
  const MENUS={logo:[['About This Jake',()=>aboutApp()],['Screensaver: Flying Cameras',screensaver],['-'],['Restart...',reboot],['Shut Down',shutdown]],Finder:[['About Finder',()=>toast('Finder finds things. Mostly old screenshots.')]],File:[['New Album',()=>toast('New album created: "Untitled (17)". Very creative.')],['Open Brightroom',()=>brightroom()],['Print...',()=>toast('No printer found. The printer lives in Build 95.')]],Edit:[['Undo Last Life Choice',()=>toast('Nothing to undo. Bold.')],['Paste',()=>toast('Pasted: '+DATA.site.email+'')]],View:[['Clean Up Desktop',()=>toast('Desktop already clean. Suspiciously clean.')],['Show Hidden Files',()=>toast('secrets.txt is hidden for a reason.')]],Special:[['Empty Trash',()=>toast('Trash cannot be emptied. It is art now.')],['Eject',()=>toast('Nothing to eject. Ejecting self-doubt instead.')],['Restart',reboot]]};
  mb.innerHTML=`<button class="logo" data-m="logo">${I.aperture}</button>`+['Finder','File','Edit','View','Special'].map(m=>`<button data-m="${m}" ${m==='Finder'?'style="font-weight:600"':''}>${m}</button>`).join('')+`<span class="clock"></span>`;o.appendChild(mb);
  let openDD=null;const shut=()=>{$$('.dd').forEach(x=>x.remove());mb.querySelectorAll('button').forEach(b=>b.classList.remove('open'));openDD=null};
  mb.querySelectorAll('[data-m]').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=b.dataset.m;if(openDD===m){shut();return}shut();openDD=m;b.classList.add('open');const dd=document.createElement('div');dd.className='dd';dd.style.left=b.offsetLeft+'px';dd.innerHTML=MENUS[m].map(([n],i)=>n==='-'?'<hr>':`<button data-i="${i}">${n}</button>`).join('');dd.querySelectorAll('button').forEach(x=>x.onclick=()=>{shut();MENUS[m][+x.dataset.i][1]()});o.appendChild(dd)});
  addEventListener('click',shut);
  icons(DESK.shutter,'right');TIMERS.push(setTimeout(()=>brightroom(null),2300))
 }else{
  d.insertAdjacentHTML('beforeend',`<svg class="deco blueprint" viewBox="0 0 520 300" fill="none" stroke="#fff" stroke-width="1.2"><rect x="60" y="60" width="300" height="170" rx="14"/>${[0,1,2,3].map(c=>[0,1,2].map(r=>`<rect x="${85+c*62}" y="${80+r*48}" width="44" height="36" rx="4"/>`).join('')).join('')}<circle cx="410" cy="110" r="34"/><circle cx="410" cy="110" r="22" stroke-dasharray="4 4"/><path d="M60 260 H360 M60 254 V266 M360 254 V266"/><text x="190" y="280" fill="#fff" stroke="none" font-size="11" font-family="IBM Plex Mono">300.0 mm</text><path d="M380 60 V230 M374 60 H386 M374 230 H386"/><text x="392" y="150" fill="#fff" stroke="none" font-size="11" font-family="IBM Plex Mono">170</text><path d="M410 144 L470 200 H500" /><text x="440" y="215" fill="#fff" stroke="none" font-size="10" font-family="IBM Plex Mono">KNOB (VERY SATISFYING)</text></svg><div class="titleblock deco"><span>PROJECT</span><span>MACRO PAD, MK II</span><span>DRAWN BY</span><span>J. QUERIN</span><span>SCALE</span><span>1:1 (ish)</span><span>REV</span><span>95</span></div>`);
  const tb=document.createElement('div');tb.className='taskbar';tb.innerHTML=`<button class="start bevel">${I.jq}Start</button><div class="tasks"></div><div class="tray sunk"><span class="clock"></span></div>`;o.appendChild(tb);
  const sm=document.createElement('div');sm.className='startmenu bevel';
  const progs=DESK.b95.filter(k=>!['reboot','bin','dont'].includes(k));
  sm.innerHTML=`<div class="band"><b>Build</b>95</div>${progs.map(k=>`<button data-a="${k}">${I[APPS[k].i]}${APPS[k].n}</button>`).join('')}<hr><button data-x="run">${I.term}Run...</button><button data-x="reboot">${I.power}Reboot into Shutter OS</button><button data-x="off">${I.power}Shut Down...</button>`;o.appendChild(sm);
  const startB=tb.querySelector('.start');startB.onclick=e=>{e.stopPropagation();sm.classList.toggle('on');startB.classList.toggle('down')};
  addEventListener('click',e=>{if(!e.target.closest('.startmenu')){sm.classList.remove('on');startB.classList.remove('down')}});
  const r=()=>startB.getBoundingClientRect();
  sm.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{sm.classList.remove('on');startB.classList.remove('down');APPS[b.dataset.a].f(r())});
  sm.querySelector('[data-x=run]').onclick=()=>{sm.classList.remove('on');terminal(r())};sm.querySelector('[data-x=reboot]').onclick=reboot;sm.querySelector('[data-x=off]').onclick=shutdown;
  icons(DESK.b95,'left');TIMERS.push(setTimeout(()=>projectsApp(null),2300));TIMERS.push(setTimeout(()=>clipster(0),9000))
 }
 tickClock()}
function shutdown(){const s=document.createElement('div');s.className='splash';s.style.cssText='background:#000;color:#f28c28;font:700 clamp(20px,4vw,34px) Tahoma,sans-serif;text-align:center;padding:20px;z-index:20000;cursor:pointer';s.innerHTML='It\'s now safe to close this tab.<br><span style="font-size:.5em;color:#888">(or click to come back, we both know you will)</span>';s.onclick=()=>s.remove();document.body.appendChild(s)}
