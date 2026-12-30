/* Night Arcade: the game list, and the wiring between the cabinet and each game.
   The cabinet page loads this file for the list. Each game loads it with data-game="<id>",
   and it then turns joystick and button messages into the keys that game already understands.
   To add a game: games/<id>/index.html, thumbs/<id>.webp, and one entry below. */
window.ARCADE=[
 {id:'six-crowns',name:'Six Crowns',tag:'Boss rush',col:'#d8503c',blurb:'Pick a weapon and take on six crowned bosses in one sand arena, with a new upgrade after every wave.',
  stick:'Move',lab:{j:'Fire',k:'Dash',l:'Skill'},keys:{j:'KeyJ',k:'Space',l:'KeyE'},own:true},
 {id:'oversteep',name:'Oversteep',tag:'Precision climber',col:'#d8503c',blurb:'Carry a kettle up ten floors of a collapsed house to Nana. No steering mid-air, so every jump counts.',
  stick:'Walk',lab:{j:'Jump'},note:'Hold J to charge a jump. Let go to leap.',keys:{j:'Space'}},
 {id:'pit-trader',name:'Pit Trader',tag:'Trading floor',col:'#ff4d6d',blurb:'It is 1986. Buy low and sell high on a shouting trading floor, chase the ticker and dodge margin calls.',
  stick:'Run',lab:{j:'Deal',k:'Shove',l:'Clear'},keys:{j:'Space',k:'ShiftLeft',l:'KeyQ'}},
 {id:'undertow',name:'Undertow',tag:'Push your luck',col:'#2f8fc4',blurb:'Dive changing caves for salvage and get back to the boat before your air runs out. The loan shark is waiting.',
  stick:'Swim',lab:{j:'Kick',k:'Flare',l:'Drop'},keys:{j:'Space',k:'KeyE',l:'KeyQ'}},
 {id:'night-shift',name:'Night Shift',tag:'Museum stealth',col:'#7a5cc8',blurb:'You are the only night guard, and the exhibits wake at midnight. Each one follows its own strange rule.',
  stick:'Walk',lab:{j:'Torch',k:'Run',l:'Flash'},note:'Hold J to shine and keep your aim while you walk. Tap J to leave the torch on.',keys:{k:'ShiftLeft',l:'Space'}},
 {id:'grudge',name:'Grudge',tag:'Lifelong duel',col:'#c8543c',blurb:'Fight the same rival on the same hill seven times, from age ten to eighty-one. He learns how you fight.',
  stick:'Move, guard',lab:{i:'Dash',j:'High',k:'Low',l:'Shove'},keys:{i:'Space',j:'KeyJ',k:'KeyK',l:'KeyL'}},
 {id:'the-house',name:'The House',tag:'Casino manager',col:'#b8344c',blurb:'Run a seaside casino for six nights. Read the gamblers, spot the cheats and keep the owners paid.',
  stick:'Point',lab:{i:'Pause',j:'Select',k:'Next',l:'Previous'},keys:{i:'Space',k:'KeyE',l:'KeyQ'},ptr:true},
 {id:'runway',name:'Runway',tag:'Backstage frenzy',col:'#ff5c93',blurb:'Dress five models before they are called, mend tears, dye pieces and slap away a rival’s thieving hand.',
  stick:'Point',lab:{j:'Pick, drop',k:'Rail left',l:'Rail right'},keys:{k:'KeyA',l:'KeyD'},ptr:true},
 {id:'getaway',name:'Getaway',tag:'Night driver',col:'#e8503c',blurb:'Learn a seaside town by day and do a few odd favours. By night, rob the casino and lose the police.',
  stick:'Drive',lab:{j:'Drift',k:'Boost',l:'Horn'},note:'Drifting fills your boost. The horn also calls in a favour.',keys:{j:'Space',k:'ShiftLeft',l:'KeyE'}},
 {id:'echo-squadron',name:'Echo Squadron',tag:'Fly with yourself',col:'#2fa894',blurb:'Every time you crash, your last flight comes back to fly beside you. Five sectors. Crash usefully.',
  stick:'Fly',lab:{j:'Fire',k:'Focus',l:'Destruct'},note:'Hold L to blow yourself up on purpose.',keys:{j:'Space',k:'ShiftLeft',l:'KeyE'}}
];
{
const id=document.currentScript?.dataset.game,G=window.ARCADE.find(g=>g.id===id);
if(G){
  // a game opened by its own address belongs in the cabinet
  if(window.parent===window&&!/[?&]bare/.test(location.search))location.replace('../../index.html#'+id);
  const up=m=>window.parent.postMessage({cab:1,...m},'*');
  // the cabinet is the only controller here, so games never switch to their own touch pads
  const mm=window.matchMedia.bind(window);window.matchMedia=q=>/pointer:\s*coarse/.test(q)?{matches:false,media:q,addEventListener(){},removeEventListener(){}}:mm(q);
  // phones only let sound start from a real touch, so wake it whenever one arrives
  const AX=window.AudioContext||window.webkitAudioContext,made=[];if(AX)window.AudioContext=window.webkitAudioContext=class extends AX{constructor(...a){super(...a);made.push(this)}};
  const wake=()=>{for(const a of made)if(a.state!=='running'&&a.state!=='closed')a.resume().catch(()=>{})};
  const CODES=/^(Key[WASDIJKL]|Arrow(Up|Down|Left|Right)|Enter|NumpadEnter|Escape)$/;
  for(const t of['keydown','keyup'])addEventListener(t,e=>{if(!e.isTrusted||e.ctrlKey||e.metaKey||e.altKey)return;e.stopImmediatePropagation();if(CODES.test(e.code)||e.code==='Space')e.preventDefault();if(!e.repeat)up({t:'key',code:e.code,d:t==='keydown'})},true);
  addEventListener('blur',e=>{if(e.target===window)e.stopImmediatePropagation()},true);

  const on={},sent={};const key=(code,d)=>{if(!!sent[code]===d)return;sent[code]=d;(document.body||document).dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code,key:code==='Space'?' ':code.replace('Key','').toLowerCase(),bubbles:true,cancelable:true}))};
  const tapKey=c=>{key(c,true);key(c,false)};
  const DIR={su:'KeyW',sd:'KeyS',sl:'KeyA',sr:'KeyD'},$=i=>document.getElementById(i);
  let ui=null,title=null,state='attract',opts=[],oi=0,sel=null,selI=-1,lastO=null,rep=0;
  const shown=e=>e&&!e.hidden&&e.getClientRects().length>0;
  const over=()=>[...document.querySelectorAll('.over')].find(shown);
  const atTitle=()=>shown(title);
  const nav=()=>atTitle()?(state==='own'?title:null):over();
  const playing=()=>!atTitle()&&!over();

  /* ---- the same start screen for every game ---- */
  function boot(){
    title=$('title');const st=document.createElement('style');
    st.textContent=`#cab{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;padding:3vh 20px 3.5vh;color:#fbeed3;background:linear-gradient(#100c1acc,#100c1a22 34%,#100c1a22 46%,#100c1a 64%);font:20px/1.35 "Pixelify Sans",monospace;pointer-events:none}
#cab[hidden]{display:none}#cab h1{font:400 clamp(70px,19vmin,150px)/.85 "Jersey 10",monospace;margin:0;color:#fbeed3;text-shadow:0 .05em 0 ${G.col},0 .1em 0 #100c1a}
#cab .t{color:#ffcf3f;font-size:22px;margin:14px auto 0;background:#100c1a;padding:2px 14px 4px;width:max-content}#cab .p{font:400 clamp(38px,8.5vmin,60px)/1 "Jersey 10",monospace;color:#ffcf3f;animation:cabB 1.1s steps(1) infinite}@keyframes cabB{60%{opacity:0}}
#cab .c{display:grid;gap:6px;justify-items:center}#cab .c div{font:400 38px/1 "Jersey 10",monospace;padding:7px 26px 10px;min-width:300px}#cab .c .on{background:#ffcf3f;color:#100c1a}
#cab .k{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 22px;margin-top:16px}#cab .k span{display:flex;align-items:center;gap:8px}#cab .k b{font:400 27px/34px "Jersey 10",monospace;width:34px;height:34px;border-radius:50%;color:#100c1a;box-shadow:0 3px 0 #000}#cab .n{color:#cdb9c4;font-size:18px;margin-top:9px;min-height:1.35em}
#title.cabHide{visibility:hidden!important}#title.cabHide *{visibility:hidden!important}
.cabSel{outline:4px solid #ffcf3f!important;outline-offset:4px!important}#full,#menuB{display:none!important}
#cabPt{position:fixed;left:0;top:0;z-index:9100;width:30px;height:36px;pointer-events:none;image-rendering:pixelated}#cabPt[hidden]{display:none}
@media (prefers-reduced-motion:reduce){#cab .p{animation:none}}`;
    document.head.append(st);
    const C={i:'#ffcf3f',j:'#ff5a6e',k:'#2fc4b2',l:'#a88cf0'},el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s)e.textContent=s;return e};
    ui=el('div');ui.id='cab';const a=el('div'),b=el('div');a.append(el('h1','',G.name),el('div','t',G.tag));const mid=el('div');mid.id='cabM';
    const k=el('div','k'),s0=el('span'),j=el('b','','+');j.style.background='#fbeed3';s0.append(j,G.stick);k.append(s0);
    for(const q of'jkli')if(G.lab[q]){const s=el('span'),c=el('b','',q.toUpperCase());c.style.background=C[q];s.append(c,G.lab[q]);k.append(s)}
    b.append(mid,k,el('div','n',G.note||''));ui.append(a,b);document.body.append(ui);
    pt=document.createElement('canvas');pt.id='cabPt';pt.width=10;pt.height=12;pt.hidden=true;const x=pt.getContext('2d');
    ['##........','#o#.......','#oo#......','#ooo#.....','#oooo#....','#ooooo#...','#oooooo#..','#oooo###..','#oo#o#....','##.#oo#...','....#o#...','.....#....'].forEach((r,y)=>[...r].forEach((c,i)=>{if(c!=='.'){x.fillStyle=c==='#'?'#100c1a':'#ffcf3f';x.fillRect(i,y,1,1)}}));document.body.append(pt);
    new MutationObserver(()=>{if(atTitle()&&!wasT){state='attract';draw()}wasT=atTitle();dress()}).observe(title,{attributes:true,attributeFilter:['hidden']});
    wasT=atTitle();draw();requestAnimationFrame(frame);up({t:'ready'})}
  let pt=null,wasT=true;
  function dress(){ui.hidden=!(atTitle()&&state!=='own');title.classList.toggle('cabHide',state!=='own')}
  function draw(){const m=$('cabM');if(state==='menu')m.replaceChildren(Object.assign(document.createElement('div'),{className:'c'})),m.firstChild.append(...opts.map((b,i)=>Object.assign(document.createElement('div'),{textContent:b.textContent,className:i===oi?'on':''})));
    else m.replaceChildren(Object.assign(document.createElement('div'),{className:'p',textContent:'Press start'}));dress()}
  function begin(){opts=[...title.querySelectorAll('button')].filter(b=>!b.hidden&&!b.disabled&&b.id!=='full');
    if(G.own){state='own';draw();return}if(opts.length<2){opts[0]?.click();return}
    const c=opts.findIndex(b=>b.id==='cont');oi=Math.max(0,c);state='menu';draw()}

  /* ---- menus: the joystick moves a highlight, J chooses ---- */
  const items=o=>[...o.querySelectorAll('button:not([disabled]),input:not([disabled])')].filter(e=>e.id!=='full'&&shown(e));
  function mark(e){if(sel)sel.classList.remove('cabSel');sel=e;if(e){e.classList.add('cabSel');e.scrollIntoView({block:'nearest'})}}
  function sync(){const o=nav();if(!o){if(sel)mark(null);lastO=null;return}
    const l=items(o);if(o!==lastO){lastO=o;o.scrollTop=0;const c=l.find(e=>e.classList.contains('card'));mark(c||l.find(e=>e.classList.contains('go'))||l[0]||null);if(!c)o.scrollTop=0}
    else if(!sel||!sel.isConnected||!l.includes(sel))mark(l[Math.min(Math.max(selI,0),l.length-1)]||null);selI=l.indexOf(sel)}
  function step(d){if(atTitle()&&state==='menu'){if(d==='u'||d==='d'){oi=(oi+(d==='d'?1:-1)+opts.length)%opts.length;draw();up({t:'tick'})}return}
    sync();const o=nav();if(!o)return;
    if(sel?.type==='range'&&(d==='l'||d==='r')){sel.value=+sel.value+(d==='r'?1:-1);sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));up({t:'tick'});return}
    const v={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[d],A=sel?.getBoundingClientRect();let best=null,bs=1e9;
    if(A)for(const e of items(o)){if(e===sel)continue;const R=e.getBoundingClientRect();
      const gap=v[0]?(v[0]>0?R.left-A.right:A.left-R.right):(v[1]>0?R.top-A.bottom:A.top-R.bottom);if(gap<-6)continue;
      const off=v[0]?Math.max(0,Math.max(R.top,A.top)-Math.min(R.bottom,A.bottom)):Math.max(0,Math.max(R.left,A.left)-Math.min(R.right,A.right));
      if(v[0]&&off>0)continue;const s=gap+off*2+Math.abs(v[0]?0:(R.left+R.right-A.left-A.right)/2)*.3;if(s<bs){bs=s;best=e}}
    if(best){mark(best);selI=items(o).indexOf(best);up({t:'tick'})}else if(v[1])o.scrollBy({top:v[1]*130})}
  function choose(){if(atTitle()){if(state==='attract'){begin();return}if(state==='menu'){opts[oi]?.click();return}}sync();sel?.click();sync()}
  function start(){if(atTitle()&&state!=='own'){choose();return}const o=nav();if(o){const g=[...o.querySelectorAll('.go')].find(e=>shown(e)&&!e.disabled);(g||sel)?.click();sync()}}
  const paused=()=>G.ptr&&!/pause/i.test($('hold')?.textContent||'pause');
  function pause(force){if(!playing()||force&&paused())return;tapKey(G.ptr?'Space':'Escape')}

  /* ---- pointer for the two games that need one ---- */
  let px=0,py=0,pv=0,lock=null,downAt=null,tp=null;
  const rect=()=>$('view').getBoundingClientRect(),W=400,H=240,toS=(x,y,r=rect())=>[r.left+x/W*r.width,r.top+y/H*r.height];
  function targets(){const r=rect(),l=[],add=(o,x,y,R)=>{const[a,b]=toS(x,y,r);l.push({o,x:a,y:b,R})};
    if(id==='the-house'){for(const p of house.s.folk)if(p.st!=='out')add(p,p.x,p.y-11,30);for(const t of house.s.tabs)add(t,t.x,t.y,26)}
    else{const s=runway.s;if(!s.held)for(const q of s.rail){const x=runway.railX(q);if(x>18&&x<382)add(q,x,44,46)}for(const q of s.pots)add(q,q.x,q.y+4,34)}
    for(const b of document.querySelectorAll('#app button:not([disabled])'))if(shown(b)){const R=b.getBoundingClientRect();l.push({o:b,x:(R.left+R.right)/2,y:(R.top+R.bottom)/2,R:34})}return l}
  const send=(t,x,y)=>{const e=document.elementFromPoint(x,y)||document.body;(t==='pointerdown'?e:$('view')).dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'mouse',pointerId:1,button:0,buttons:t==='pointerup'?0:1}))};
  function point(dt){const act=playing();pt.hidden=!act;if(!act)return;if(!px){px=innerWidth*.4;py=innerHeight*.5}
    const x=(on.sr?1:0)-(on.sl?1:0),y=(on.sd?1:0)-(on.su?1:0),m=Math.hypot(x,y);
    if(m){lock=null;pv=Math.min(1,pv+dt*3.2);const s=(230+760*pv)*dt/m;px+=x*s;py+=y*s}
    else if(tp)pv=0;else{pv=0;const l=targets();let t=lock&&l.find(q=>q.o===lock);if(!t){let d=1e9;for(const q of l){const e=Math.hypot((q.x-px)*(id==='runway'&&q.R===46?1:1),(q.y-py)*(q.R===46?.45:1));if(e<q.R&&e<d){d=e;t=q}}lock=t?.o||null}
      if(t){const k=Math.min(1,dt*16);px+=(t.x-px)*k;py+=(t.y-py)*k}}
    px=Math.max(4,Math.min(innerWidth-6,px));py=Math.max(4,Math.min(innerHeight-6,py));pt.style.transform=`translate(${Math.round(px)}px,${Math.round(py)}px)`;send('pointermove',px,py)}
  function press(d){if(d){downAt=[px,py];const e=document.elementFromPoint(px,py),b=e?.closest('button');if(b){if(!b.disabled)b.click();downAt=null;return}send('pointerdown',px,py)}else if(downAt){send('pointerup',...downAt);downAt=null}}

  /* ---- a finger on the glass (phones). d: 1 down, 2 moving, 0 up, 3 cancelled ---- */
  function tap(m){const{x,y,d}=m;if(d===1){tp={x,y,ly:y,far:false,ptr:G.ptr&&playing()};if(tp.ptr){px=x;py=y;lock=null;send('pointermove',px,py);press(true)}return}
    if(!tp)return;if(Math.hypot(x-tp.x,y-tp.y)>10)tp.far=true;if(tp.ptr){if(playing()){px=x;py=y}if(d!==2){if(tp.far&&downAt)downAt=[x,y];press(false);tp=null}return}
    const o=nav();if(d===2){if(tp.far&&o)o.scrollTop-=y-tp.ly;tp.ly=y;return}const far=tp.far;tp=null;if(far||d===3||playing())return;
    if(atTitle()&&state==='attract'){begin();return}if(atTitle()&&state==='menu'){[...document.querySelectorAll('#cab .c div')].forEach((e,i)=>{const r=e.getBoundingClientRect();if(y>=r.top&&y<=r.bottom&&x>=r.left&&x<=r.right)opts[i]?.click()});return}
    const e=document.elementFromPoint(x,y)?.closest('button,input');if(!e||e.disabled||!o?.contains(e))return;sync();mark(e);if(e.type==='range'){const r=e.getBoundingClientRect();e.value=+e.min+(x-r.left)/r.width*((+e.max||100)-+e.min);for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}else e.click();sync()}

  /* ---- small helpers for aiming ---- */
  function assist(){
    if(id==='six-crowns'){const s=sixCrowns.s,p=s.p;if(s.mode!=='fight'||!p)return;let b=null,d=1e9;for(const f of s.foes){if(f.dead||f.under)continue;const e=Math.hypot(f.x-p.x,f.y-p.y)-(f.boss?0:-20);if(e<d){d=e;b=f}}
      if(b){s.mouse.x+=(b.x-(window.sixCam?.()||0)-s.mouse.x)*.5;s.mouse.y+=(b.y-s.mouse.y)*.5}else if(on.sl||on.sr||on.su||on.sd){s.mouse.x=p.x-(window.sixCam?.()||0)+((on.sr?1:0)-(on.sl?1:0))*40;s.mouse.y=p.y+((on.sd?1:0)-(on.su?1:0))*40}}
if(id==='night-shift'){if(!playing())way=null;else if(!torch&&(on.sr||on.sl||on.sd||on.su))way=heading();if(torch)hold()}}
  /* Night Shift torch, all on one button. Hold: light on, aim held, and it stays on whatever is in the beam.
     Tap: leave it on (it then follows your walk), or switch it off. */
  let torch=null,way=null;const heading=()=>Math.atan2((on.sd?1:0)-(on.su?1:0),(on.sr?1:0)-(on.sl?1:0));
  function hold(){const n=nightshift,p=n.s.p,q=n.st[1];if(!playing()){letGo();return}
    const see=(e,w)=>{const x=e.x-p.x,y=e.y-p.y,d=Math.hypot(x,y);let a=Math.atan2(y,x)-torch.a;a=Math.atan2(Math.sin(a),Math.cos(a));return d<150&&d>4&&Math.abs(a)<w&&n.clear({x:p.x,y:p.y-8},{x:e.x,y:e.y-8})?d:0};
    if(torch.e&&!see(torch.e,3.2))torch.e=null;
    if(!torch.e){let m=1e9;for(const e of n.s.ex){const d=see(e,.45);if(d&&d<m){m=d;torch.e=e}}}
    if(torch.e)torch.a=Math.atan2(torch.e.y-p.y,torch.e.x-p.x);q.x=Math.cos(torch.a);q.y=Math.sin(torch.a)}
  function letGo(){const q=nightshift.st[1];q.x=q.y=0;torch=null}
  function beam(d){const n=nightshift;if(d){const p=n.s.p;torch={a:way??p.a,was:p.torch,t:performance.now(),e:null};if(!p.torch)n.toggle();hold();return}
    if(!torch)return;const tap=performance.now()-torch.t<230,on=tap?!torch.was:torch.was;letGo();if(n.s.p.torch!==on&&!(on&&n.s.p.flat))n.toggle()}

  function input(k,d){if(!!on[k]===d)return;on[k]=d;
if(k==='start'){if(d){if(!playing())start();else if(paused())tapKey('Space')}return}
    if(k==='esc'){on.esc=false;if(!d)return;if(playing()&&!paused()){clear();pause()}else if(atTitle()&&state!=='attract'){state='attract';mark(null);draw()}else up({t:'exit'});return}
    if(!playing()){if(d){if(DIR[k]){step(k[1]);rep=performance.now()+340}else if(k==='j')choose()}if(!d)release(k);return}
    if(G.ptr&&(DIR[k]||k==='j')){if(k==='j')press(d);return}
    if(id==='night-shift'&&k==='j'){beam(d);return}
    const c=DIR[k]||G.keys[k];if(c)key(c,d)}
  const release=k=>{const c=DIR[k]||G.keys[k];if(c&&sent[c])key(c,false);if(k==='j'&&downAt)press(false);if(torch)beam(false)};
  function clear(){for(const c in sent)if(sent[c])key(c,false);if(downAt)press(false);if(torch)beam(false)}
  let was=0,wasP=false;
  function frame(t){const dt=Math.min(.05,(t-was)/1000);was=t;const p=playing();
    if(p!==wasP){wasP=p;up({t:'mode',p});if(!p)clear();else for(const k in DIR)if(on[k]&&!G.ptr)key(DIR[k],true)}
    if(!p){sync();const d=['u','d','l','r'].find(k=>on['s'+k]);if(d&&t>rep&&rep){step(d);rep=t+(sel?.type==='range'?70:130)}}
    if(G.ptr)point(dt);assist();requestAnimationFrame(frame)}
  addEventListener('message',e=>{const m=e.data;if(!m||m.cab!==2||e.source!==window.parent)return;if(m.t==='in'||m.t==='tap')wake();if(m.t==='tap')tap(m);if(m.t==='in')input(m.k.startsWith('stick-')?'s'+m.k.slice(6):m.k,m.d);if(m.t==='pause'){clear();pause(true)}});
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot();
}
}

/* The nine games happen in one town. These are the things that turn up in more than one of them.
   They are scenery only: nothing here can be touched, collected or bumped into. */
window.EGG=(()=>{
  const P={o:'#100c1a',r:'#d8404c',R:'#7c1c34',p:'#ff9a88',g:'#ffcf3f',G:'#a8641f',l:'#fff4ac',w:'#fbeed3',s:'#a8b8c0',S:'#4c5a6c',t:'#2fc4b2',T:'#18606c',b:'#5c98c8',B:'#1c3454',n:'#6c9850',N:'#2c5038',m:'#d8a030',M:'#8c5c18',k:'#eeb48a',v:'#6a4888',V:'#34203c',h:'#6b4434'};
  const A={
   kettle:['....ooo....','...oGGGo...','..oorroo...','.oprrrrRooo','oprrrrrRRro','orrrrrrRRo.','orrrrrrRRo.','.oRRRRRRo..','..oooooo...'],
   kite:['....o....','...ogo...','..oggro..','.ogggrro.','ogggGrrro','.orrRggo.','..orRgo..','...oro...','....o....','...w.....','....w....','...w.....'],
   crown:['o..o.o..o','og.ogo.go','oggogoggo','ogggrgggo','oGGGGGGGo','.ooooooo.'],
   bell:['....o....','...oGo...','..olggo..','.olgggGo.','.olgggGo.','.olgggGo.','olggggGGo','oGGGGGGGo','.ooohooo.'],
   jacket:['.....oso.....','....os.so....','..oommwmmoo..','.ommmwrwmmmo.','ommmmmrmmmmMo','ommMmmrmmMmMo','ommommrmmommo','ommommgmmommo','omoommmmMoomo','.o.ommgmMo.o.','...ommmmMo...','...ooooooo...'],
   trader:['..ooo..','.ohhho.','.okkko.','okokoko','ommkmmo','ommrmmo','.ommmo.'],
   ship:['..oo.......','.orrooooo..','osswwwbBwo.','oSwwwwwwwwo','.orroooooo.','..oo.......'],
   statue:['..ooo..','.owwso.','.owwso.','..oso..','.owwso.','owwwsso','owowsso','osowsoo','.owwso.','.owoso.','.owoso.','ooSSSoo'],
   hill:['bbbbbbbbgbbb','bbbbbbbgrbbb','bbbwbbbbwbbb','bbbbbbbwbbbb','bbnnbbwbbbbb','bnnnnbbbbbbb','bbnhbbobbobb','nnnhnnonnonn','nnnnnnnnnnnn','NNNNNNNNNNNN'],
   lost:['VVVVVVVV','VVVVVVVV','VvVVVVVV','VVVVVVvV','VVVVVVVV','VVvVVVVV','VVVVVVVV','VVVVVVVV','VVVVVVVV']};
  const L={H:['101','101','111','101','101'],A:['010','101','111','101','101'],L:['100','100','100','100','111'],C:['111','100','100','100','111'],Y:['101','101','010','010','010'],O:['111','101','101','101','111'],N:['110','101','101','101','101'],V:['101','101','101','101','010'],E:['111','100','110','100','111'],F:['111','100','110','100','100'],I:['1','1','1','1','1'],D:['110','101','101','101','110'],X:['101','101','010','101','101'],G:['111','100','101','101','111'],P:['111','101','111','100','100'],R:['110','101','110','101','101'],M:['101','111','111','101','101'],U:['101','101','101','101','111'],S:['111','100','111','001','111'],T:['111','010','010','010','010']};
  const px=(x,c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),w,h)};
  function put(x,k,X,Y,a=1){const o=x.globalAlpha;x.globalAlpha=o*a;A[k].forEach((r,j)=>{[...r].forEach((c,i)=>{if(P[c])px(x,P[c],X+i,Y+j)})});x.globalAlpha=o}
  function word(x,s,X,Y,c){for(const q of s){const m=L[q];if(!m){X+=3;continue}m.forEach((r,j)=>[...r].forEach((b,i)=>b==='1'&&px(x,c,X+i,Y+j)));X+=m[0].length+1}}
  // a picture in a brass frame
  function frame(x,k,X,Y){const h=A[k].length,w=A[k][0].length;px(x,P.o,X-3,Y-3,w+6,h+6);px(x,P.g,X-2,Y-2,w+4,h+4);px(x,P.G,X-1,Y-1,w+3,h+3);px(x,P.o,X-1,Y-1,w+2,h+2);put(x,k,X,Y)}
  // the Halcyon, at the end of its pier. Y is the waterline. lit: 0 dark, 1 open. built: how much of it exists
  function pier(x,X,Y,lit=1,built=1,ink='#1a1430',sign=true){for(let i=0;i<78;i+=6)px(x,ink,X+i,Y-6,1,8);px(x,ink,X,Y-7,78*Math.max(.45,built),2);if(built<1)return;
    px(x,ink,X+34,Y-19,36,12);px(x,ink,X+30,Y-15,44,8);for(let j=0;j<8;j++){const w=Math.round(9*Math.sqrt(1-(j/8)**2));px(x,ink,X+52-w,Y-19-j,w*2,1)}px(x,ink,X+52,Y-32,1,6);for(const a of[34,67]){px(x,ink,X+a,Y-24,4,8);px(x,ink,X+a+1,Y-27,2,3)}
    if(!lit)return;for(let i=0;i<9;i++)px(x,i%2?'#ffcf3f':'#ff8c50',X+33+i*4,Y-11,2,2);for(let i=0;i<7;i++)px(x,'#ffe88c',X+2+i*4.4,Y-9,1,1);px(x,'#ff5a6e',X+52,Y-33,2,1);if(sign)word(x,'HALCYON',X+39,Y-18,'#ffcf3f')}
  // a poster for it
  function poster(x,X,Y){px(x,P.o,X-1,Y-1,33,30);px(x,'#e8c48c',X,Y,31,28);px(x,'#e0784c',X+1,Y+1,29,17);px(x,'#ffcf6c',X+1,Y+12,29,6);px(x,'#2c6470',X+1,Y+18,29,2);x.save();x.beginPath();x.rect(X+1,Y+1,29,19);x.clip();pier(x,X-36,Y+19,1,1,'#3a1c40',false);x.restore();word(x,'HALCYON',X+2,Y+22,'#7c1c34')}
  return{put,word,frame,pier,poster}})();
