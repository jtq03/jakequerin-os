/* =========================================================
   CHATJQT
   ========================================================= */
const REPLIES=[
 [/flightdeck|weather|metar|taf/i,"Flightdeck is a weather dashboard I built for flight training: live METARs and TAFs for Waterloo, London and Pearson, decoded into plain language. Type 'open flightdeck' in jqTerm, or tap the plane on the jPhone."],
 [/thock|fidget|wheel/i,"Thockwheel: a thumb roller that plays three keyboard switches in sequence like a tiny music box, with magnetic detents. Modelled entirely in Python. Slice Studio has it on the plate."],
 [/project|work|portfolio|case stud/i,"Highlights: Flightdeck (aviation weather app), Thockwheel (3D printed fidget), SafeSpace, Beyond the Seat, Design Different and the Eastwood Lions logo. Photoshoppe in Build 95 has them as layers."],
 [/photo|camera|shoot|lens|sony|lightroom|brightroom/i,"I shoot on a Sony A7 III and spend an unreasonable amount of time editing. Open Brightroom Classic in Shutter OS for the good ones. The rejects folder stays sealed."],
 [/hire|work with|job|available|freelance|price|rate|book|cost/i,"I'm not job hunting right now, but I say yes to interesting things: a shoot, a logo, a prototype, a weird 3D print. Fastest way in: "+DATA.site.email],
 [/3d|print|bambu|filament|slice/i,"Bambu A1 Mini, no AMS, lots of single-colour optimism. Gifts, fixes, enclosures, the occasional spaghetti. Slice Studio in Build 95 shows the full emotional journey."],
 [/fly|pilot|plane|aviation|cykf/i,"Working on my private pilot licence. It's mostly weather, radio calls, and staring at clouds with suspicion."],
 [/fun|fact|secret|weird|surprise|dance/i,"I used to compete in dance for Team Canada. Silver medal in Riesa, Germany, 2018. Yes, really. No, I will not demonstrate."],
 [/weak|flaw|bad at|worst/i,"I start too many projects at once. You are currently looking at one of them. It has 16 apps."],
 [/design|ux|ui|figma/i,"I think in flows, not screens. My favourite problem is making something complicated feel obvious. Photoshoppe in Build 95 has the projects as layers."],
 [/web|code|site|github|html|built/i,"This whole thing is hand-built HTML, CSS and JS, hosted myself. No site builders were harmed. Some were mildly inconvenienced."],
 [/keyboard|switch|electronic|solder/i,"Mechanical keyboards, macro pads, soldering. If it clicks loudly, I've probably opened it up."],
 [/lumeto|xr|vr|simulation/i,"I do marketing, UX and web at Lumeto, which builds AI-powered clinical simulation. A lot of my job is helping educators see the thing instead of reading about it."],
 [/contact|email|reach|linkedin/i,DATA.site.email+". I reply faster than my phone suggests."],
 [/who|about|you|jake|yourself/i,"Designer, photographer, marketer, and the family tech person. I work across marketing, UX and web, and I like making complicated things feel simple."],
 [/hello|hi|hey|sup/i,"Hey! Ask me about photos, projects, 3D printing, or why there's a fake phone on this desktop."]
];
const MODELS=[['Jake-4o','fast, mostly right'],['Jake-o1','thinks really hard, mostly about lunch'],['Jake-mini','tiny, confident, wrong'],['Jake-Turbo','third coffee edition']];
const THOUGHTS=['about lunch','about whether this is a trick question','about kerning','about a pun, then rejected it','about the 2018 dance finals','about how to sound humble'];
function chatjqt(from){
 const el=win({id:'chat',title:'ChatJQT',cls:'chat',w:480,h:580,from,html:`
 <div class="cq-top"><button class="cq-model">ChatJQT <span class="mn">Jake-4o</span> ▾</button><button class="cq-new">＋ New chat</button><div class="cq-menu">${MODELS.map(([m,d])=>`<button data-m="${m}">${m}<small>${d}</small></button>`).join('')}</div></div>
 <div class="msgs"><div class="cq-hello"><h2>What can I help you hire?</h2><div class="cq-sug">${[['Who are you?','the short version'],['Fun fact?','something weird'],['Can I hire you?','asking for a friend'],['Biggest weakness?','be honest']].map(([a,b])=>`<button>${a}<small>${b}</small></button>`).join('')}</div></div></div>
 <form><input placeholder="Ask ChatJQT anything about Jake" aria-label="Message"><button aria-label="send">↑</button></form>
 <div class="cq-disc">ChatJQT can make mistakes. Mostly about Jake's coffee intake.</div>`});
 if(el._w)return;el._w=1;const q=s=>el.querySelector(s);let model='Jake-4o';
 const msgs=q('.msgs'),inp=q('input');
 q('.cq-model').onclick=e=>{e.stopPropagation();q('.cq-menu').classList.toggle('on')};
 q('.cq-menu').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;model=b.dataset.m;q('.mn').textContent=model;q('.cq-menu').classList.remove('on')};
 el.addEventListener('click',e=>{if(!e.target.closest('.cq-menu,.cq-model'))q('.cq-menu').classList.remove('on')});
 q('.cq-new').onclick=()=>{msgs.innerHTML='';msgs.insertAdjacentHTML('beforeend','<div class="cq-hello"><h2>Fresh start. Same Jake.</h2></div>')};
 const send=t=>{if(!t.trim())return;q('.cq-hello')?.remove();msgs.insertAdjacentHTML('beforeend',`<div class="m me"></div>`);msgs.lastChild.textContent=t;inp.value='';
  const secs=model==='Jake-o1'?3:model==='Jake-mini'?0:1;msgs.insertAdjacentHTML('beforeend',`<div class="m ai"><span class="av"></span><div><div class="think">Thinking...</div><div class="ans"><span class="dots"><i></i><i></i><i></i></span></div></div></div>`);msgs.scrollTop=1e5;
  let r=(REPLIES.find(([re])=>re.test(t))||[0,"Good question. My brain is a lookup table in this prototype, so I'm stumped. In the real build this could run on an actual model fed with my resume and projects."])[1];
  if(model==='Jake-mini')r=r.split('. ')[0]+'. Source: trust me.';if(model==='Jake-Turbo')r=r.toUpperCase().replace(/\.$/,'!!!');
  const box=msgs.lastChild;setTimeout(()=>{const th=box.querySelector('.think');th.className='think done';th.textContent=`Thought for ${secs||0.2}s ${THOUGHTS[Math.floor(Math.random()*THOUGHTS.length)]}`;const a=box.querySelector('.ans');a.textContent='';const w=r.split(' ');let i=0;const iv=setInterval(()=>{a.textContent=w.slice(0,++i).join(' ');msgs.scrollTop=1e5;if(i>=w.length)clearInterval(iv)},model==='Jake-Turbo'?18:42)},400+secs*600)};
 q('form').onsubmit=e=>{e.preventDefault();send(inp.value)};
 el.querySelectorAll('.cq-sug button').forEach(b=>b.onclick=()=>send(b.firstChild.textContent));
 el._send=send;
}

/* =========================================================
   jqTERM
   ========================================================= */
let FILES={};
function buildFILES(){const S=DATA.site,P=DATA.projects;FILES={'about.txt':S.name+'. '+S.headline+'\n'+S.location+'\n\n'+S.bio.join('\n\n'),'skills.txt':S.skills.map(k=>'- '+k.name.toLowerCase()+'  '+k.blurb).join('\n'),'contact.txt':'email: '+S.email+(S.emailIsPlaceholder?' (placeholder)':'')+'\n'+S.links.map(l=>l.label.toLowerCase()+': '+l.url).join('\n')+'\nresponse time: faster than you think','photos.txt':DATA.albums.map(a=>`${a.title.padEnd(26)}${a.photos.length} photos  ${a.place||''}`).join('\n'),'secrets.txt':null,'projects/':P.map(p=>p.id+'/').join('  ')}}
function terminal(from){
 buildFILES();
 const el=win({id:'term',title:'jake@querin: ~ (zsh)',cls:'termw',w:640,h:420,from,html:`<div class="tm-out"></div><div class="tm-in"><span class="tm-p">jake@querin ~ %</span><input aria-label="terminal input" autocomplete="off" autocapitalize="off" spellcheck="false"></div>`});
 if(el._w)return;el._w=1;const out=el.querySelector('.tm-out'),inp=el.querySelector('input'),body=el.querySelector('.body');let hist=[],hi=0,vim=false;
 const P=(s,c='')=>{out.insertAdjacentHTML('beforeend',`<div class="tm-l ${c}">${s}</div>`);body.scrollTop=1e5};
 P(`<span class="tm-g">Last login: ${new Date().toDateString()} on ttys001</span>`);P(`Welcome to jqTerm. Type <span class="tm-y">help</span> to see what this thing can do.`);
 const NEO=`<span class="tm-m">     .-------.</span>       <span class="tm-p">jake</span>@<span class="tm-p">querin</span>
<span class="tm-m">   .'  _____  '.</span>     ---------------
<span class="tm-m">  /   /     \\   \\</span>    <span class="tm-d">OS</span>: Jake OS 22.0 (dual boot)
<span class="tm-m"> |   |  J Q  |   |</span>   <span class="tm-d">Host</span>: Toronto/Waterloo-ish
<span class="tm-m">  \\   \\_____/   /</span>    <span class="tm-d">Uptime</span>: 22 years
<span class="tm-m">   '._       _.'</span>     <span class="tm-d">Shell</span>: zsh (zesty shell)
<span class="tm-m">      '-----'</span>        <span class="tm-d">Packages</span>: 16 apps nobody asked for
                     <span class="tm-d">CPU</span>: Curiosity @ 4.2 GHz
                     <span class="tm-d">GPU</span>: Sony A7 III
                     <span class="tm-d">Memory</span>: every shortcut / 0 birthdays
                     <span style="background:#ff7b72">   </span><span style="background:#e3b341">   </span><span style="background:#7ee787">   </span><span style="background:#79c0ff">   </span><span style="background:#d2a8ff">   </span>`;
 const run=raw=>{const c=raw.trim();P(`<span class="tm-p">jake@querin ~ %</span> ${esc(c)}`);if(!c)return;hist.push(c);hi=hist.length;const [cmd,...a]=c.split(/\s+/);const arg=a.join(' ');
  if(vim){if(c===':q'||c===':q!'||c===':wq'){vim=false;P('Escaped vim. Few have done this. Put it on your resume.','tm-p')}else P('You are in vim. There is no escape. (try :q)','tm-r');return}
  switch(cmd){
   case 'help':P(`<span class="tm-y">Commands</span>
  help              this list
  ls                list files
  cat &lt;file&gt;        read a file
  open &lt;app&gt;        open an app (try: open apps)
  projects          list projects (open &lt;id&gt; to read one)
  neofetch          system info, but make it Jake
  whoami            existential question
  ping jake         check if Jake is awake
  git log           recent life commits
  sudo hire jake    you know what this does
  rm -rf doubts     recommended
  coffee            refuel
  vim               do not
  crash             definitely do not
  clear / exit / reboot`);break;
   case 'ls':P(Object.keys(FILES).map(f=>f.endsWith('/')?`<span class="tm-d">${f}</span>`:f==='secrets.txt'?`<span class="tm-r">${f}</span>`:f).join('   '));break;
   case 'cat':if(!arg)P('cat: needs a file. Like a cat needs a box.','tm-r');else if(arg==='secrets.txt')P('cat: secrets.txt: Permission denied. (it\'s a grocery list)','tm-r');else if(FILES[arg]!==undefined)P(esc(FILES[arg]));else if(/^projects\//.test(arg)&&projectById(arg.split('/')[1])){const pj=projectById(arg.split('/')[1]);P(`<span class="tm-y">${esc(pj.title)}</span>  ${esc(pj.kind)}${pj.year?' · '+pj.year:''}${pj.draft?' <span class="tm-r">[WIP]</span>':''}\n${esc(pj.summary)}\n<span class="tm-d">open ${pj.id}</span> to read the whole thing`)}else P(`cat: ${esc(arg)}: No such file. Try ls.`,'tm-r');break;
   case 'projects':P(DATA.projects.map(pj=>`<span class="tm-y">${pj.id.padEnd(18)}</span>${esc(pj.title)}${pj.draft?' <span class="tm-r">[WIP]</span>':''}`).join('\n')+'\n<span class="tm-d">open &lt;id&gt; to read one</span>');break;
   case 'open':{if(projectById(arg)){P(`opening ${esc(projectById(arg).title)}...`,'tm-g');caseStudy(arg,el.getBoundingClientRect());break}const k=Object.keys(APPS).find(k=>k===arg.toLowerCase()||APPS[k].n.toLowerCase().replace(/[^a-z]/g,'').startsWith(arg.toLowerCase().replace(/[^a-z]/g,''))&&arg);if(arg==='apps'||!arg){P('apps: '+Object.keys(APPS).filter(k=>!['reboot','dont'].includes(k)).join(', '),'tm-d')}else if(k){P(`opening ${APPS[k].n}...`,'tm-g');openApp(k,el.getBoundingClientRect())}else P(`open: no app called "${esc(arg)}". Try: open apps`,'tm-r');break}
   case 'neofetch':P(NEO);break;
   case 'whoami':P('jake. probably. some days it\'s just coffee in a hoodie.');break;
   case 'date':P(new Date().toString());break;
   case 'ping':P(`PING ${esc(arg||'jake')}: 56 data bytes\n64 bytes from jake: icmp_seq=0 time=2h 14m (typical)\n64 bytes from jake: icmp_seq=1 time=4s (he saw it was about a project)\n--- 2 packets, 0% loss, 100% enthusiasm ---`);break;
   case 'git':P(`<span class="tm-y">commit a1b2c3d</span> (HEAD -> main) rebuild portfolio from scratch, again
<span class="tm-y">commit 9f8e7d6</span> remove "highly organized student" from bio
<span class="tm-y">commit 5c4b3a2</span> add 16 apps. scope creep is a lifestyle
<span class="tm-y">commit 1a0b9c8</span> fix: Clipster would not stop talking (wontfix)
<span class="tm-y">commit 0000001</span> initial commit: born`);break;
   case 'sudo':if(/hire/.test(arg)){P('[sudo] password for recruiter: ********','tm-g');setTimeout(()=>P('Access granted.\nCompiling offer letter........ done\nAttaching portfolio........... done\nSending to '+DATA.site.email+'... <span class="tm-p">ready when you are</span>'),700)}else P(`nice try. sudo ${esc(arg)} is not in the sudoers file. this incident will be reported (to Clipster).`,'tm-r');break;
   case 'rm':if(/doubt/.test(arg))P(`removed 'doubts/impostor_syndrome.txt'\nremoved 'doubts/is_this_portfolio_too_much.txt'\nremoved 'doubts/what_if_they_hate_the_clip.txt'\n<span class="tm-p">0 doubts remaining. Feels good.</span>`);else if(arg.includes('/'))P('I\'m not falling for that.','tm-r');else P(`rm: ${esc(arg||'?')}: refusing. Everything here is load-bearing.`,'tm-r');break;
   case 'coffee':P(`      ( (\n       ) )\n    ........\n    |      |]\n    \\      /\n     \`----'\n<span class="tm-y">Coffee level: restored. Productivity: +40%. Hands: shaking.</span>`);break;
   case 'vim':case 'vi':case 'nano':if(cmd==='nano'){P('nano: respectable choice. Opening... just kidding, it\'s a prototype.')}else{vim=true;P('~\n~\n~   VIM - Vi IMproved, Jake edition\n~   you are now trapped\n~','tm-g')}break;
   case 'cd':P('There is nowhere else to go. This is the whole portfolio.');break;
   case 'crash':P('Segmentation fault (core dumped). Also your dignity.','tm-r');setTimeout(bsod,600);break;
   case 'clear':out.innerHTML='';break;
   case 'history':P(hist.map((h,i)=>`  ${i+1}  ${esc(h)}`).join('\n'));break;
   case 'echo':P(esc(arg));break;
   case 'reboot':reboot();break;
   case 'exit':close('term');break;
   case 'hello':case 'hi':P('hi :)');break;
   default:P(`zsh: command not found: ${esc(cmd)}. Type help.`,'tm-r')}
 };
 inp.addEventListener('keydown',e=>{if(e.key==='Enter'){run(inp.value);inp.value=''}else if(e.key==='ArrowUp'){hi=Math.max(0,hi-1);inp.value=hist[hi]||''}else if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||''}else if(e.key==='Tab'){e.preventDefault();const m=['help','neofetch','sudo hire jake','rm -rf doubts','cat about.txt','projects','open ','coffee','git log','ping jake'].find(x=>x.startsWith(inp.value));if(m)inp.value=m}});
 body.addEventListener('click',()=>inp.focus());if(!MOB())setTimeout(()=>inp.focus(),250);el._run=run;
}

/* =========================================================
   JAMP (skinnable music player parody) + chiptune engine
   ========================================================= */
/* A single persistent YouTube player follows you between workspaces. */
const JAMP={track:0,player:null,ready:false,surface:null,playing:false,loading:false,preserve:false};
let youtubePromise;
function youtubeAPI(){if(window.YT?.Player)return Promise.resolve();if(!youtubePromise)youtubePromise=new Promise((resolve,reject)=>{window.onYouTubeIframeAPIReady=resolve;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{youtubePromise=null;reject(new Error('YouTube could not be reached.'))};document.head.appendChild(s);setTimeout(()=>{if(!window.YT?.Player){youtubePromise=null;reject(new Error('YouTube is taking too long. Use the YouTube link to listen.'))}},15000)});return youtubePromise}
function jampStop(){JAMP.generation=(JAMP.generation||0)+1;JAMP.player?.destroy?.();JAMP.surface?.remove();clearInterval(JAMP.layoutTimer);Object.assign(JAMP,{player:null,surface:null,ready:false,playing:false,loading:false})}
function musicLayout(){const s=JAMP.surface;if(!s)return;const slot=openWins.jamp?.querySelector('.youtube-slot'),rslot=slot?.getBoundingClientRect(),rbody=openWins.jamp?.querySelector('.body').getBoundingClientRect(),full=slot&&isTop('jamp')&&!openWins.jamp.hidden&&rslot.top>=rbody.top&&rslot.bottom<=rbody.bottom&&$('#os').classList.contains('on');s.classList.toggle('mini',!full);if(full){const r=slot.getBoundingClientRect();Object.assign(s.style,{left:Math.round(r.left)+'px',top:Math.round(r.top)+'px',width:Math.round(r.width)+'px',height:Math.round(r.height)+'px',right:'auto',bottom:'auto'})}else{Object.assign(s.style,{left:'auto',top:'auto',right:'14px',bottom:OS==='shutter'?'54px':'44px',width:Math.min(340,innerWidth-28)+'px',height:(s.querySelector('.music-status').textContent?'326px':'288px')})}const t=DATA.music.tracks[JAMP.track];s.querySelector('.music-now').textContent=t.title+' · '+t.artist;const btn=s.querySelector('[data-toggle]');btn.textContent=JAMP.playing?'Pause':'Play';btn.setAttribute('aria-label',JAMP.playing?'Pause music':'Play music');openWins.jamp?.querySelectorAll('[data-track]').forEach(b=>b.classList.toggle('selected',+b.dataset.track===JAMP.track))}
async function musicPlay(i){JAMP.track=(i+DATA.music.tracks.length)%DATA.music.tracks.length;const track=DATA.music.tracks[JAMP.track];JAMP.usedFallback=false;if(JAMP.surface){delete JAMP.surface.dataset.youtubeError;delete JAMP.surface.dataset.playerState;JAMP.surface.querySelector('[data-watch]').href='https://www.youtube.com/watch?v='+track.video;JAMP.surface.querySelector('.music-status').textContent='';musicLayout()}if(JAMP.ready){JAMP.player.loadVideoById(track.video);return}if(JAMP.loading)return;JAMP.loading=true;const generation=JAMP.generation=(JAMP.generation||0)+1;
 if(!JAMP.surface){const s=document.createElement('aside');s.className='music-surface';s.setAttribute('aria-label','Now playing');s.innerHTML='<div class="music-widget-head"><span>JAMP / NOW PLAYING</span><button data-restore aria-label="Open Jamp playlist">↗</button><button data-stop aria-label="Close music player">×</button></div><div class="music-iframe-box"><div id="jamp-youtube"></div></div><div class="music-now"></div><div class="music-mini-controls"><button data-prev aria-label="Previous track">⏮</button><button data-toggle>Play</button><button data-next aria-label="Next track">⏭</button><a data-watch target="_blank" rel="noopener">YouTube ↗</a></div><div class="music-status" role="status"></div>';document.body.appendChild(s);JAMP.surface=s;s.querySelector('[data-restore]').onclick=()=>jamp();s.querySelector('[data-stop]').onclick=()=>{if(openWins.jamp)close('jamp');else jampStop()};s.querySelector('[data-toggle]').onclick=()=>{if(!JAMP.ready)return;JAMP.playing?JAMP.player.pauseVideo():JAMP.player.playVideo()};s.querySelector('[data-prev]').onclick=()=>musicPlay(JAMP.track-1);s.querySelector('[data-next]').onclick=()=>musicPlay(JAMP.track+1);JAMP.layoutTimer=setInterval(musicLayout,150)}
 JAMP.surface.querySelector('[data-watch]').href='https://www.youtube.com/watch?v='+track.video;JAMP.surface.querySelector('.music-status').textContent='Loading YouTube…';musicLayout();
 try{await youtubeAPI();if(!JAMP.surface||generation!==JAMP.generation)return;JAMP.player=new YT.Player('jamp-youtube',{host:'https://www.youtube.com',width:'100%',height:'100%',videoId:DATA.music.tracks[JAMP.track].video,playerVars:{playsinline:1,origin:location.origin,autoplay:1,rel:0},events:{onReady:e=>{JAMP.ready=true;JAMP.loading=false;JAMP.surface.querySelector('.music-status').textContent='';const f=e.target.getIframe();f.setAttribute('title','Jamp · YouTube music player');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');f.setAttribute('allow','autoplay; encrypted-media; fullscreen; picture-in-picture');e.target.playVideo()},onStateChange:e=>{if(JAMP.surface)JAMP.surface.dataset.playerState=e.data;JAMP.playing=e.data===1;if(e.data===0)musicPlay(JAMP.track+1);musicLayout()},onAutoplayBlocked:()=>{if(JAMP.surface)JAMP.surface.dataset.playerState='blocked';if(JAMP.surface)JAMP.surface.querySelector('.music-status').textContent='Press play in the video to start.'},onError:e=>{JAMP.playing=false;const t=DATA.music.tracks[JAMP.track];if(JAMP.surface)JAMP.surface.dataset.youtubeError=e.data;if([100,101,150].includes(e.data)&&t.fallback&&!JAMP.usedFallback){JAMP.usedFallback=true;JAMP.surface.querySelector('.music-status').textContent=t.fallbackLabel||'Alternative official upload';JAMP.surface.querySelector('[data-watch]').href='https://www.youtube.com/watch?v='+t.fallback;JAMP.player.loadVideoById(t.fallback);return}if(JAMP.surface){JAMP.surface.dataset.playerState='error';JAMP.surface.querySelector('.music-status').textContent='This upload cannot play here. Open YouTube or choose the next track.'}}}})}catch(e){JAMP.loading=false;if(JAMP.surface)JAMP.surface.querySelector('.music-status').textContent=e.message}
}
function jamp(from){const el=win({id:'jamp',title:'Jamp · Listening Room',cls:'listening-room',w:750,h:650,from,onClose:()=>{if(!JAMP.preserve)jampStop()},html:`<div class="listening-head"><span class="eyebrow">JAKE’S LISTENING ROOM</span><h2>Stay a little longer.</h2><p>A few favourites for whatever you’re working on.</p></div><div class="youtube-slot"><span>Choose a track below to start listening.</span></div><div class="music-queue-head"><b>The rotation / ${DATA.music.tracks.length} tracks</b><span>Minimize to keep listening ↘</span></div><div class="music-queue">${DATA.music.tracks.map((t,i)=>`<button data-track="${i}"><span>${String(i+1).padStart(2,'0')}</span><b>${esc(t.title)}${t.extra?' <small>ALSO IN ROTATION</small>':''}</b><span>${esc(t.artist)}</span><i>▷</i></button>`).join('')}</div><p class="music-footnote">Playback by YouTube. Some tracks may require opening YouTube. Music continues between desktops; closing the player stops it.</p>`});if(!el._w){el._w=1;el.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>musicPlay(+b.dataset.track))}musicLayout();return el}

/* =========================================================
   JPAINT
   ========================================================= */
const PAL=['#000000','#808080','#800000','#808000','#008000','#008080','#000080','#800080','#808040','#004040','#0080ff','#004080','#8000ff','#804000','#ffffff','#c0c0c0','#ff0000','#ffff00','#00ff00','#00ffff','#0000ff','#ff00ff','#ffff80','#00ff80','#80ffff','#8080ff','#ff0080','#ff8040'];
const PTOOLS=[['pencil','<path d="M3 13 L11 5 L13 7 L5 15 L3 15Z"/>'],['brush','<path d="M12 2 L14 4 L8 10 L6 8Z M6 8 C3 8 3 12 2 14 C5 14 8 13 8 10"/>'],['spray','<rect x="5" y="6" width="6" height="9"/><path d="M6 6 V4 H10 V6 M12 3 h1 M13 5 h1 M12 7 h1"/>'],['eraser','<path d="M3 11 L9 5 L14 10 L10 14 H6Z M6 8 L11 13"/>'],['fill','<path d="M4 8 L9 3 L14 8 L9 13Z M14 8 C15 10 15 12 14 13"/>'],['rect','<rect x="3" y="4" width="11" height="9"/>'],['line','<path d="M3 14 L14 3"/>'],['picker','<path d="M12 3 L14 5 L7 12 L5 12 L5 10Z"/>']];
function jpaint(from){
 const el=win({id:'paint',title:'untitled - JPaint',cls:'paintw',w:700,h:520,from,html:`
 <div class="pt-menu">${['File','Edit','View','Image','Colors','Help'].map(m=>`<button data-pm="${m}">${m}</button>`).join('')}<button data-pm="Send" style="margin-left:auto;font-weight:700">Send to Jake</button></div>
 <div class="pt-row"><div class="pt-tools">${PTOOLS.map(([k,p],i)=>`<button class="bevel ${i?'':'on'}" data-pt="${k}" title="${k}"><svg viewBox="0 0 17 17" fill="none" stroke="#000" stroke-width="1.3">${p}</svg></button>`).join('')}<div class="pt-sz sunk">${[2,4,8,14].map((s,i)=>`<button data-sz="${s}" class="${i===1?'on':''}"><i style="height:${Math.min(8,s/1.6)}px"></i></button>`).join('')}</div></div>
 <div class="pt-area sunk"><canvas width="900" height="600"></canvas></div></div>
 <div class="pt-pal"><div class="pt-cur sunk"><i class="fg"></i><i class="bgc"></i></div><div class="pt-cols">${PAL.map(c=>`<button data-c="${c}" style="background:${c}"></button>`).join('')}</div></div>`,status:'For Help, click Help Topics on the Help Menu. (There is no help.)'});
 if(el._w)return;el._w=1;const q=s=>el.querySelector(s);
 const cv=q('canvas'),x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,900,600);x.fillStyle='#c0c0c0';x.font='16px Tahoma';x.fillText('draw something. I will frame it. (probably)',14,26);
 let tool='pencil',size=4,fg='#000000',bgc='#ffffff',down=false,sx,sy,snap;
 const setFg=c=>{fg=c;q('.pt-cur .fg').style.background=c};setFg(fg);q('.pt-cur .bgc').style.background=bgc;
 q('.pt-tools').onclick=e=>{const b=e.target.closest('[data-pt]');if(b){tool=b.dataset.pt;el.querySelectorAll('[data-pt]').forEach(x=>{x.classList.toggle('on',x===b);x.classList.toggle('sunk',x===b);x.classList.toggle('bevel',x!==b)})}const z=e.target.closest('[data-sz]');if(z){size=+z.dataset.sz;el.querySelectorAll('[data-sz]').forEach(x=>x.classList.toggle('on',x===z))}};
 q('.pt-cols').onclick=e=>{const b=e.target.closest('[data-c]');if(b)setFg(b.dataset.c)};
 q('.pt-cols').oncontextmenu=e=>{const b=e.target.closest('[data-c]');if(b){e.preventDefault();bgc=b.dataset.c;q('.pt-cur .bgc').style.background=bgc}};
 const P=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*900/r.width,(e.clientY-r.top)*600/r.height]};
 function flood(px,py){const img=x.getImageData(0,0,900,600),d=img.data,i0=(Math.floor(py)*900+Math.floor(px))*4,t=[d[i0],d[i0+1],d[i0+2]];const f=parseInt(fg.slice(1),16),fc=[f>>16,f>>8&255,f&255];if(t.every((v,k)=>Math.abs(v-fc[k])<4))return;const st=[[Math.floor(px),Math.floor(py)]];const m=(i)=>Math.abs(d[i]-t[0])<40&&Math.abs(d[i+1]-t[1])<40&&Math.abs(d[i+2]-t[2])<40;let n=0;while(st.length&&n<600000){const [a,b]=st.pop();if(a<0||b<0||a>=900||b>=600)continue;const i=(b*900+a)*4;if(!m(i))continue;d[i]=fc[0];d[i+1]=fc[1];d[i+2]=fc[2];n++;st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}x.putImageData(img,0,0)}
 cv.addEventListener('pointerdown',e=>{const [a,b]=P(e);down=true;sx=a;sy=b;cv.setPointerCapture(e.pointerId);x.strokeStyle=tool==='eraser'?bgc:fg;x.fillStyle=fg;x.lineCap='round';x.lineJoin='round';x.lineWidth=tool==='pencil'?Math.max(1,size/2):tool==='eraser'?size*3:size*1.6;
  if(tool==='fill'){flood(a,b);down=false}else if(tool==='picker'){const p=x.getImageData(a,b,1,1).data;setFg('#'+[p[0],p[1],p[2]].map(v=>v.toString(16).padStart(2,'0')).join(''));down=false}else if(tool==='rect'||tool==='line'){snap=x.getImageData(0,0,900,600)}else{x.beginPath();x.moveTo(a,b);x.lineTo(a+.1,b);x.stroke()}});
 cv.addEventListener('pointermove',e=>{const [a,b]=P(e);el.querySelector('.status95').textContent=`${Math.round(a)}, ${Math.round(b)} px   ·   tool: ${tool}`;if(!down)return;
  if(tool==='spray'){for(let i=0;i<14;i++){const r=Math.random()*size*3,t=Math.random()*6.28;x.fillRect(a+Math.cos(t)*r,b+Math.sin(t)*r,1.4,1.4)}}
  else if(tool==='rect'||tool==='line'){x.putImageData(snap,0,0);x.beginPath();if(tool==='rect')x.strokeRect(sx,sy,a-sx,b-sy);else{x.moveTo(sx,sy);x.lineTo(a,b);x.stroke()}}
  else{x.lineTo(a,b);x.stroke()}});
 cv.addEventListener('pointerup',()=>down=false);
 q('.pt-menu').onclick=e=>{const b=e.target.closest('[data-pm]');if(!b)return;const m=b.dataset.pm;if(m==='File'){const a=document.createElement('a');a.download='masterpiece.png';a.href=cv.toDataURL();a.click();toast('Saved to C:\\Masterpieces\\masterpiece(47).png')}else if(m==='Edit'){x.fillStyle='#fff';x.fillRect(0,0,900,600);toast('Canvas cleared. A fresh start. Very brave.')}else if(m==='Send')toast('Sent to Jake! (to the void, it\'s a prototype. He would love it though.)');else if(m==='Image'){x.globalCompositeOperation='difference';x.fillStyle='#fff';x.fillRect(0,0,900,600);x.globalCompositeOperation='source-over';toast('Image > Invert Colors. Spooky.')}else if(m==='Help')toast('Help Topics: none found. You are on your own, artist.');else toast(m+': coming in JPaint 98.')};
}

/* =========================================================
   CLIPSTER (office assistant parody)
   ========================================================= */
const CLIPS=[["It looks like you're trying to hire Jake. Would you like help?",[['Yes, show me how','yes'],['No, just browsing','no'],["Don't show this tip again",'hide']]],["It looks like you're scrolling with intent. Want the short version of Jake?",[['Sure','short'],['I like the long version','no']]],["It looks like you opened a lot of windows. Have you considered: closing some?",[['Close everything','closeall'],['Never','no']]],["Fun fact: I am a binder clip. I hold things together. Like this portfolio. Barely.",[['Cute','no'],['Please leave','hide']]]];
let clipIdx=0;
function clipster(i=clipIdx,manual=false){let c=$('#clipster');if(!c){c=document.createElement('div');c.id='clipster';c.innerHTML=`<div class="cp-bub"></div><svg class="cp-body" viewBox="0 0 96 110"><path d="M30 34 C30 6 66 6 66 34" stroke="#b9bcc2" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M24 34 C24 14 72 14 72 34" stroke="#8d9097" stroke-width="3" fill="none"/><path d="M14 36 H82 L90 104 H6Z" fill="#1c1c1e"/><path d="M14 36 H82 L84 48 H12Z" fill="#2e2e32"/><g class="cp-brow"><path d="M28 56 L42 52 M54 52 L68 56" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><circle cx="36" cy="70" r="11" fill="#fff"/><circle cx="60" cy="70" r="11" fill="#fff"/><circle class="pu" cx="36" cy="71" r="5"/><circle class="pu" cx="60" cy="71" r="5"/><path d="M38 92 Q48 98 58 92" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;$('#os').appendChild(c);
  c.querySelector('.cp-body').onclick=()=>{clipIdx=(clipIdx+1)%CLIPS.length;clipster(clipIdx)};
  addEventListener('pointermove',e=>{const b=c.querySelector('.cp-body');if(!b)return;const r=b.getBoundingClientRect();c.querySelectorAll('.pu').forEach((p,k)=>{const cx=r.left+r.width*(k?.625:.375),cy=r.top+r.height*.64;const a=Math.atan2(e.clientY-cy,e.clientX-cx);p.setAttribute('transform',`translate(${Math.cos(a)*5} ${Math.sin(a)*5})`)})})}
 const [msg,opts]=CLIPS[i%CLIPS.length];const bub=c.querySelector('.cp-bub');bub.innerHTML=`<p>${msg}</p>${opts.map(([t,a])=>`<button data-a="${a}">${t}</button>`).join('')}`;c.classList.add('on');chime([660,990],'sine',.07,.3,.04);
 bub.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='yes'){bub.innerHTML='<p>Great! Opening the AI that replaced me. Rude, but fine.</p>';chatjqt();setTimeout(()=>openWins.chat&&openWins.chat._send&&openWins.chat._send('Can I hire you?'),600);TIMERS.push(setTimeout(()=>c.classList.remove('on'),3500))}
  else if(a==='short'){bub.innerHTML='<p>Designer. Photographer. Maker. Tech person. Team Canada dancer (once). Email: '+DATA.site.email+'. You\'re welcome.</p>';TIMERS.push(setTimeout(()=>c.classList.remove('on'),6000))}
  else if(a==='closeall'){Object.keys(openWins).forEach(close);bub.innerHTML='<p>Done. Ahh. Feng shui.</p>';TIMERS.push(setTimeout(()=>c.classList.remove('on'),2500))}
  else if(a==='hide'){bub.innerHTML='<p>Tip hidden. (For now. I always come back.)</p>';TIMERS.push(setTimeout(()=>c.classList.remove('on'),2200));TIMERS.push(setTimeout(()=>clipster(++clipIdx),45000))}
  else{bub.innerHTML='<p>Okay. I\'ll just be here. Clipped. Watching.</p>';TIMERS.push(setTimeout(()=>c.classList.remove('on'),2200));TIMERS.push(setTimeout(()=>clipster(++clipIdx),35000))}};
}

/* =========================================================
   EASTER EGGS + SMALL APPS
   ========================================================= */
function bsod(){const b=document.createElement('div');b.className='bsod';b.innerHTML=`<div class="sad">:(</div><p>Your portfolio ran into a problem and needs to restart. We're just collecting some error info, and then we'll restart for you.</p><p style="margin-top:18px" class="pc">0% complete</p><div class="qr"><i></i><div>For more information about this issue, visit jakequerin.com/oops<br><br>If you call a support person, give them this info:<br>Stop code: TOO_MUCH_PERSONALITY_EXCEPTION<br>What failed: clipster.sys (it was always clipster.sys)</div></div><p style="margin-top:20px;opacity:.7">Press any key or click to continue being impressed.</p>`;document.body.appendChild(b);chime([110,104],'sawtooth',.15,.6,.05);let p=0;const iv=setInterval(()=>{p=Math.min(100,p+Math.ceil(Math.random()*12));b.querySelector('.pc').textContent=p+'% complete'+(p===100?'. Just kidding, nothing was collected.':'');if(p>=100)clearInterval(iv)},350);const end=()=>{clearInterval(iv);b.remove();removeEventListener('keydown',end)};b.onclick=end;setTimeout(()=>addEventListener('keydown',end),300)}
function screensaver(){const s=document.createElement('div');s.className='ss';const cam=`<svg viewBox="0 0 80 60"><ellipse class="wing" cx="18" cy="14" rx="16" ry="10" fill="#fff" opacity=".9"/><ellipse class="wing" cx="62" cy="14" rx="16" ry="10" fill="#fff" opacity=".9"/><rect x="14" y="20" width="52" height="34" rx="6" fill="#2b2b2b" stroke="#aaa"/><rect x="22" y="16" width="14" height="6" rx="2" fill="#2b2b2b" stroke="#aaa"/><circle cx="40" cy="37" r="12" fill="#111" stroke="#aaa" stroke-width="2"/><circle cx="40" cy="37" r="6" fill="#3a6ea5"/><circle cx="37" cy="34" r="2" fill="#fff"/></svg>`;for(let i=0;i<14;i++){const f=document.createElement('div');f.className='fly';f.innerHTML=cam;f.style.left=(60+Math.random()*80)+'vw';f.style.top=(-30+Math.random()*60)+'vh';f.style.animationDuration=(7+Math.random()*7)+'s';f.style.animationDelay=(-Math.random()*12)+'s';f.style.width=(40+Math.random()*50)+'px';s.appendChild(f)}s.insertAdjacentHTML('beforeend','<p>Flying Cameras · click to wake</p>');s.onclick=()=>s.remove();document.body.appendChild(s)}
function aboutApp(from){const S=DATA.site;win({id:'about',title:'About This Jake',cls:'about',w:500,h:400,from,html:`<div style="width:64px;flex:none">${I.aperture}</div><div><h2>Jake OS 22.0</h2><p style="margin:4px 0 8px;color:#555">${esc(S.headline)}</p><dl>${S.facts.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}<dt>Uptime</dt><dd>22 years, no restarts</dd></dl><p style="margin-top:10px">${S.bio.map(esc).join('</p><p style="margin-top:8px">')}</p><p style="margin-top:10px"><button class="ab-hi" onclick="sayHi(this.getBoundingClientRect())">Say hi →</button></p><p style="margin-top:10px;font-size:12px;color:#666">™ and © Querin Systems. Not affiliated with any fruit.</p></div>`})}
function binApp(from,isTrash){win({id:'bin'+(isTrash?'t':'r'),title:isTrash?'Trash':'Recycle Bin',cls:'trash',w:440,h:300,from,html:isTrash?`<p><b>3,412 items</b> · rejected photos</p><p>Blurry, blinking, or just not it. They know what they did.</p><div class="files">${[0,1,2,3].map(k=>`<div><img alt="" src="${photo(700+k,200,150)}">DSC0${4410+k}_blink.ARW</div>`).join('')}</div>`:`<p><b>old_portfolio_2023.framer</b></p><p>Deleted: today. Reason: "highly organized student with exceptional abilities." We don't talk about it.</p><div class="files"><div>${I.folder}final_FINAL_v2</div><div>${I.folder}logo_ideas_bad</div><div>${I.warn}benchy_14.stl</div></div><button class="bevel" style="margin-top:14px;padding:4px 12px" onclick="toast('Restore failed. Some things should stay deleted.')">Restore</button>`})}
