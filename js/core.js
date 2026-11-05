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
const click=()=>{if(prefs.sound)chime([1800],'square',0,.03,.03)};
const storage={get(k,f){try{return JSON.parse(localStorage.getItem('jakeos:'+k))??f}catch{return f}},set(k,v){try{localStorage.setItem('jakeos:'+k,JSON.stringify(v))}catch{}}};
const prefs=storage.get('prefs',{sound:false,wallpaper:0});
function savePrefs(){storage.set('prefs',prefs)}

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
const LINES=[['JQ-BIOS v26.11   (c) Querin Systems. All rights reserved, some wrongs too.',''],['',''],['CPU: Curiosity @ 4.2 GHz ................. ','OK'],['Memory test: 22 years .................... ','OK'],['Detecting cameras ....... ','Sony A7 III found'],['Detecting printers ...... ','A1 Mini found (spaghetti risk: low)'],['Detecting aircraft ...... ','student pilot, do not disturb'],['Preparing photography and project disks . ','READY'],['Coffee level ........................... ','<span class="warn">LOW, continuing anyway</span>'],['','']];
let biosRun=0;
async function bios(){const run=++biosRun;const log=$('#log');log.innerHTML='';for(const [a,b] of LINES){if(run!==biosRun)return;const d=document.createElement('div');log.appendChild(d);for(const ch of a){d.textContent+=ch;await new Promise(r=>setTimeout(r,5))}await new Promise(r=>setTimeout(r,b?180:50));d.innerHTML+=b}$('#choose').classList.add('on')}
let sel=0;const disks=$$('.disk');
addEventListener('keydown',e=>{if($('#bios').style.display==='none'||!$('#choose').classList.contains('on'))return;if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){sel=1-sel;disks.forEach((d,i)=>d.classList.toggle('sel',i===sel))}if(e.key==='Enter')boot(disks[sel].dataset.os);if(e.key==='1')boot('shutter');if(e.key==='2')boot('b95')});
disks.forEach(d=>d.onclick=()=>boot(d.dataset.os));
function boot(os){const b=$('#bios');if(b.classList.contains('off'))return;b.classList.add('off');chime([90],'sawtooth',0,.4,.05);setTimeout(()=>{b.style.display='none';startOS(os)},560)}
let TIMERS=[];
let shellEvents;
function teardown(){JAMP.preserve=true;shellEvents?.abort();TIMERS.forEach(clearTimeout);TIMERS=[];Object.keys(openWins).forEach(close);$$('.splash,.dd,#clipster,.lbx').forEach(s=>s.remove());const o=$('#os');o.className='';$('#desk').innerHTML='';$('#env').className='';o.querySelectorAll('.menubar,.taskbar,.startmenu,.shelf').forEach(e=>e.remove());JAMP.preserve=false;musicLayout()}
function reboot(){teardown();const b=$('#bios');b.classList.remove('off');b.style.display='block';$('#choose').classList.remove('on');bios()}
function switchOS(os){const url=new URL(location.href);url.search='?boot='+os;history.replaceState({},'',url);teardown();$('#bios').style.display='none';startOS(os)}

/* ---------- WINDOW MANAGER ---------- */
let Z=10,openWins={},activeWindow=null;
const workspace=()=>({left:6,top:OS==='shutter'?32:8,width:innerWidth-12,height:innerHeight-(OS==='shutter'?78:50)});
function zoomRect(){}
function win({id,title,cls='',w=620,h=460,x,y,html,menu=false,status,from,onClose}){
 if(openWins[id]){focus(openWins[id]);return openWins[id]}
 const r=workspace(),el=document.createElement('section');el.className='win '+cls;el.dataset.id=id;el.dataset.title=title;el.setAttribute('role','dialog');el.setAttribute('aria-label',title);el.tabIndex=-1;
 w=Math.min(w,r.width);h=Math.min(h,r.height);x=x??Math.max(r.left,(innerWidth-w)/2+(Object.keys(openWins).length%5)*20-30);y=y??r.top+Math.max(16,(r.height-h)/3)+(Object.keys(openWins).length%5)*18;
 Object.assign(el.style,{left:Math.min(x,innerWidth-w-6)+'px',top:Math.min(y,r.top+r.height-h)+'px',width:w+'px',height:h+'px'});
 el.innerHTML=`<header class="tb"><span class="t">${esc(title)}</span><div class="window-controls"><button class="min" aria-label="Minimize ${esc(title)}" title="Minimize">−</button><button class="max" aria-label="Maximize ${esc(title)}" title="Maximize">□</button><button class="x" aria-label="Close ${esc(title)}" title="Close">×</button></div></header>${menu?'<nav class="menu95 app-actions"><button data-action="overview">Overview</button><button data-action="zoom">Maximize / Restore</button><button data-action="close">Close</button></nav>':''}<div class="body">${html}</div>${status?`<div class="status95 sunk">${esc(status)}</div>`:''}<button class="resize-grip" aria-label="Resize ${esc(title)}" title="Drag to resize; use arrow keys to adjust" type="button">◢</button>`;
 $('#desk').appendChild(el);openWins[id]=el;el._onClose=onClose;
 el.querySelector('.x').onclick=()=>close(id);el.querySelector('.min').onclick=()=>minimize(id);el.querySelector('.max').onclick=()=>maximize(id);el.addEventListener('pointerdown',()=>focus(el),{capture:true});
 el.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{if(b.dataset.action==='close')close(id);if(b.dataset.action==='zoom')maximize(id);if(b.dataset.action==='overview')projectsApp()});
 el.querySelector('.tb').ondblclick=e=>{if(!e.target.closest('button'))maximize(id)};drag(el,el.querySelector('.tb'));resizeWindow(el);focus(el);click();return el
}
function close(id){const el=openWins[id];if(!el)return;el.dispatchEvent(new Event('appclose'));if(el._onClose)try{el._onClose()}catch{}el.remove();delete openWins[id];if(activeWindow===id)focusNext();renderTasks()}
function focusNext(){const next=Object.values(openWins).filter(w=>!w.hidden).sort((a,b)=>+b.style.zIndex-+a.style.zIndex)[0];activeWindow=null;if(next)focus(next)}
function focus(el){if(!el||!el.isConnected)return;el.hidden=false;activeWindow=el.dataset.id;if(Z>4000){Object.values(openWins).sort((a,b)=>+a.style.zIndex-+b.style.zIndex).forEach((w,i)=>w.style.zIndex=i+10);Z=Object.keys(openWins).length+10}el.style.zIndex=++Z;$$('.win').forEach(w=>w.classList.toggle('back',w!==el));renderTasks()}
const isTop=id=>activeWindow===id&&openWins[id]&&!openWins[id].hidden;
function minimize(id){const el=openWins[id];if(!el)return;el.hidden=true;if(activeWindow===id)focusNext();renderTasks()}
function maximize(id){const el=openWins[id];if(!el)return;focus(el);if(el.classList.contains('maximized')){Object.assign(el.style,el._restore);el.classList.remove('maximized')}else{el._restore={left:el.style.left,top:el.style.top,width:el.style.width,height:el.style.height};el.classList.add('maximized');fitMax(el)}const b=el.querySelector('.max');b.setAttribute('aria-label',(el.classList.contains('maximized')?'Restore ':'Maximize ')+el.dataset.title);b.title=el.classList.contains('maximized')?'Restore':'Maximize'}
function fitMax(el){const r=workspace();Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
function pointerGesture(handle,start,move){let state;const end=()=>{state=null;document.body.classList.remove('wm-dragging')};handle.addEventListener('pointerdown',e=>{if(e.button!==0)return;state=start(e);if(!state)return;e.preventDefault();handle.setPointerCapture(e.pointerId);document.body.classList.add('wm-dragging')});handle.addEventListener('pointermove',e=>{if(state)move(e,state)});handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);handle.addEventListener('lostpointercapture',end)}
function drag(el,h){pointerGesture(h,e=>{if(e.target.closest('button')||el.classList.contains('maximized')||MOB())return;return{x:e.clientX,y:e.clientY,left:el.offsetLeft,top:el.offsetTop}},(e,s)=>{const r=workspace();el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,s.left+e.clientX-s.x))+'px';el.style.top=Math.max(r.top,Math.min(r.top+r.height-28,s.top+e.clientY-s.y))+'px'})}
function resizeWindow(el){const h=el.querySelector('.resize-grip');const apply=(w,h)=>{const r=workspace();el.style.width=Math.min(innerWidth-el.offsetLeft-6,Math.max(Math.min(340,r.width),w))+'px';el.style.height=Math.min(r.top+r.height-el.offsetTop,Math.max(Math.min(230,r.height),h))+'px'};pointerGesture(h,e=>{if(el.classList.contains('maximized')||MOB())return;return{x:e.clientX,y:e.clientY,w:el.offsetWidth,h:el.offsetHeight}},(e,s)=>apply(s.w+e.clientX-s.x,s.h+e.clientY-s.y));h.onkeydown=e=>{if(!e.key.startsWith('Arrow')||el.classList.contains('maximized'))return;e.preventDefault();apply(el.offsetWidth+(e.key==='ArrowRight'?20:e.key==='ArrowLeft'?-20:0),el.offsetHeight+(e.key==='ArrowDown'?20:e.key==='ArrowUp'?-20:0))}}
function renderTasks(){if(typeof musicLayout==='function')musicLayout();const t=$('.tasks');if(!t)return;t.replaceChildren();Object.values(openWins).forEach(w=>{const b=document.createElement('button');b.className='task '+(isTop(w.dataset.id)?'on':'bevel');b.textContent=(w.hidden?'▱ ':'')+w.dataset.title;b.setAttribute('aria-label',(w.hidden?'Restore ':'Switch to ')+w.dataset.title);b.setAttribute('aria-pressed',String(isTop(w.dataset.id)));b.onclick=()=>isTop(w.dataset.id)?minimize(w.dataset.id):focus(w);t.appendChild(b)});const label=$('[data-active-app]');if(label)label.textContent=openWins[activeWindow]?.dataset.title||'Photo Studio'}
function tickClock(){$$('.clock').forEach(c=>c.textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}));TIMERS.push(setTimeout(tickClock,15000))}
addEventListener('resize',()=>Object.values(openWins).forEach(el=>{if(el.classList.contains('maximized'))fitMax(el);else{const r=workspace();el.style.width=Math.min(el.offsetWidth,r.width)+'px';el.style.height=Math.min(el.offsetHeight,r.height)+'px';el.style.left=Math.max(r.left,Math.min(el.offsetLeft,innerWidth-el.offsetWidth-6))+'px';el.style.top=Math.max(r.top,Math.min(el.offsetTop,r.top+r.height-el.offsetHeight))+'px'}}));
addEventListener('keydown',e=>{if(e.key==='F4'&&e.altKey&&activeWindow){e.preventDefault();close(activeWindow)}if(e.key==='m'&&e.ctrlKey&&e.shiftKey&&activeWindow){e.preventDefault();minimize(activeWindow)}if(e.key==='Escape'){$$('.dd,.lbx').forEach(el=>el._dismiss?el._dismiss():el.remove());$$('.menubar [data-m]').forEach(b=>{b.classList.remove('open');b.setAttribute('aria-expanded','false')})}});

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
function startOS(os){OS=os;shellEvents=new AbortController();const signal=shellEvents.signal;const o=$('#os');o.className='on '+(os==='shutter'?'shutter':'b95');openWins={};activeWindow=null;
 const d=$('#desk');d.innerHTML='';
 d.insertAdjacentHTML('beforeend',`<div class="desktop-title"><span>QUERIN SYSTEMS / ${os==='shutter'?'PHOTO STUDIO':'PROJECT WORKSPACE'}</span><h1>${os==='shutter'?'A way of seeing.':'Made with curiosity.'}</h1><p>${os==='shutter'?'Travel, light, and the things worth stopping for.':'Design, code, experiments, and a few things that click.'}</p></div>`);
 if(os==='shutter'){
  const mb=document.createElement('nav');mb.className='menubar';mb.setAttribute('aria-label','Photo Studio menu');mb.innerHTML=`<button class="logo" data-m="Studio" aria-label="Studio menu">${I.aperture}</button><button data-m="File">File</button><button data-m="Edit">Edit</button><button data-m="View">View</button><button data-m="Window">Window</button><button data-m="Help">Help</button><span data-active-app>Photo Studio</span><span class="clock"></span>`;o.appendChild(mb);
  const shelf=document.createElement('div');shelf.className='shelf';shelf.innerHTML='<span class="shelf-label">OPEN WINDOWS</span><div class="tasks"></div><button class="switch-os" data-switch>Build 95 ↗</button>';shelf.querySelector('[data-switch]').onclick=()=>switchOS('b95');o.appendChild(shelf);
  const menus=()=>({Studio:[['About the photographer',photographerApp],['Camera bag',cameraBag],['Listening room · Jamp',()=>jamp()],['-'],['Switch to Build 95',()=>switchOS('b95')],['Choose an OS…',reboot]],File:[['Photo library',photoLibrary],['Open light table',lightTable],['Travel map',photoMap],['Start slideshow',()=>slideShow()],['-'],['Close window',()=>activeWindow&&close(activeWindow)]],Edit:[['Copy album link',()=>copyText(location.origin+location.pathname+'?boot=shutter')],['Open develop playground',()=>brightroom()],['Reset photo picks…',()=>resetPicks()]],View:[['Contact sheets',photoLibrary],['Compare photographs',lightTable],['Next wallpaper',()=>{prefs.wallpaper=(prefs.wallpaper+1)%DATA.photos.length;savePrefs();applyWallpaper()}],['Toggle click sounds',()=>{prefs.sound=!prefs.sound;savePrefs();toast('Click sounds '+(prefs.sound?'on':'off'))}],['Screensaver',()=>slideShow()]],Window:[['Minimize active window',()=>activeWindow&&minimize(activeWindow)],['Maximize / restore',()=>activeWindow&&maximize(activeWindow)],['Bring all to front',()=>Object.values(openWins).forEach(focus)],['Tile windows',tileWindows],['-'],...Object.values(openWins).map(w=>[(w.hidden?'▱ ':'')+w.dataset.title,()=>focus(w)])],Help:[['Using this studio',()=>helpApp()],['Field notes',photoNotes],['Contact Jake',sayHi]]});
  mb.querySelectorAll('[data-m]').forEach(b=>b.onclick=e=>{e.stopPropagation();const was=b.classList.contains('open');$$('.dd').forEach(x=>x.remove());mb.querySelectorAll('button').forEach(x=>{x.classList.remove('open');x.setAttribute('aria-expanded','false')});if(was)return;b.classList.add('open');b.setAttribute('aria-expanded','true');const items=menus()[b.dataset.m],dd=document.createElement('div');dd.className='dd';dd.setAttribute('role','menu');dd.style.left=Math.min(b.offsetLeft,innerWidth-240)+'px';dd.innerHTML=items.map(([n],i)=>n==='-'?'<hr>':`<button role="menuitem" data-i="${i}">${esc(n)}</button>`).join('');dd.querySelectorAll('button').forEach(x=>x.onclick=()=>{dd.remove();b.classList.remove('open');b.setAttribute('aria-expanded','false');items[+x.dataset.i][1]()});o.appendChild(dd);dd.onkeydown=e=>{const bs=[...dd.querySelectorAll('button')],i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();bs[(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length].focus()}if(e.key==='Escape'){e.preventDefault();dd.remove();b.classList.remove('open');b.setAttribute('aria-expanded','false');b.focus()}};dd.querySelector('button')?.focus()});
  document.addEventListener('click',e=>{if(!e.target.closest('.dd,.menubar')){$$('.dd').forEach(x=>x.remove());mb.querySelectorAll('button').forEach(b=>{b.classList.remove('open');b.setAttribute('aria-expanded','false')})}},{signal});
  icons(DESK.shutter,'right');photoDesktop();applyWallpaper();TIMERS.push(setTimeout(()=>photoLibrary(),450));
 }else{
  const tb=document.createElement('nav');tb.className='taskbar';tb.setAttribute('aria-label','Build 95 taskbar');tb.innerHTML=`<button class="start bevel">${I.jq}Start</button><div class="tasks"></div><button class="switch-os" data-switch>Shutter OS ↗</button><div class="tray sunk"><span class="clock"></span></div>`;o.appendChild(tb);tb.querySelector('[data-switch]').onclick=()=>switchOS('shutter');
  const sm=document.createElement('div');sm.className='startmenu bevel';sm.innerHTML=`<div class="band"><b>Build</b>95</div>${DESK.b95.map(k=>`<button data-a="${k}">${I[APPS[k].i]}${esc(APPS[k].n)}</button>`).join('')}<hr><button data-switch>Switch to photo studio ↗</button><button data-choose>Choose an OS…</button>`;o.appendChild(sm);const startB=tb.querySelector('.start');startB.onclick=e=>{e.stopPropagation();sm.classList.toggle('on');startB.setAttribute('aria-expanded',String(sm.classList.contains('on')))};document.addEventListener('click',e=>{if(!e.target.closest('.startmenu,.start'))sm.classList.remove('on')},{signal});sm.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{sm.classList.remove('on');openApp(b.dataset.a)});sm.querySelector('[data-switch]').onclick=()=>switchOS('shutter');sm.querySelector('[data-choose]').onclick=reboot;
  icons(DESK.b95,'left');projectDesktop();TIMERS.push(setTimeout(()=>projectsApp(),450));
 }tickClock()
}
function tileWindows(){const wins=Object.values(openWins).filter(w=>!w.hidden),r=workspace(),cols=innerWidth<720?1:Math.ceil(Math.sqrt(wins.length)),rows=Math.ceil(wins.length/cols);wins.forEach((w,i)=>{w.classList.remove('maximized');Object.assign(w.style,{left:r.left+(i%cols)*r.width/cols+'px',top:r.top+Math.floor(i/cols)*r.height/rows+'px',width:r.width/cols-6+'px',height:r.height/rows-6+'px'})})}
function shutdown(){const s=document.createElement('div');s.className='splash';s.style.cssText='background:#000;color:#f28c28;font:700 clamp(20px,4vw,34px) Tahoma,sans-serif;text-align:center;padding:20px;z-index:20000;cursor:pointer';s.innerHTML='It\'s now safe to close this tab.<br><span style="font-size:.5em;color:#888">(or click to come back, we both know you will)</span>';s.onclick=()=>s.remove();document.body.appendChild(s)}
