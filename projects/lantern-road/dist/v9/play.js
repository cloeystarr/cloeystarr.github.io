(()=>{
'use strict';
const D=Desk,J=Journal,$=id=>document.getElementById(id),board=$('desk'),drawer=$('drawer');
const saveKey='proof-of-life-v9';
let s=D.start(),past=[],focus='print',page='',off=false,blocked=false,selectedTag='',hint='';
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const each=(items,fn)=>Object.entries(items).map(([k,v])=>fn(k,v)).join('');
const tab=(key,txt,more='')=>'<button data-open="'+key+'" '+more+'>'+txt+'</button>';
const tap=(key,txt,more='')=>'<button data-action="'+key+'" '+more+'>'+txt+'</button>';
function save(){
  try{
    if(off){localStorage.removeItem(saveKey);localStorage.setItem(saveKey+'-off','1');}
    else{localStorage.removeItem(saveKey+'-off');localStorage.setItem(saveKey,JSON.stringify({s,past:past.slice(-45),focus}));}
  }catch{off=true;blocked=true;}
}
function record(){
  past.push({s:structuredClone(s),focus});if(past.length>45)past.shift();
}
function undo(){
  if(!past.length)return;
  ({s,focus}=past.pop());drawer.close();render();
}
const ratings=n=>n.kept.length===3&&n.must&&n.kept.every(k=>n.ratings[k]);
const complete=n=>ratings(n)&&n.goal&&n.pattern&&n.move!==undefined&&n.interest&&n.route&&n.at;
const sections=n=>[
  ['aim','My future',!!n.goal],['notes','My 3 needs',!!ratings(n)],['obstacle','My pattern',n.move!==undefined],['week','My invitation',!!n.at]
];
function booknav(){
  const n=s.notes,list=sections(n);
  return '<div class="booknav">'+list.map(([id,name,done])=>tab(id,(done?'✓ ':'')+name,'class="'+(done?'ok ':'')+(page===id&&drawer.open?'active':'')+'"')).join('')+'</div>';
}
function describe(k){
  const x=s.items[k];
  if(x.risk)return 'Mara visible';
  if(['print','copy'].includes(k))return 'Mara hidden';
  return k==='slip'?(x.checked?'$11,600 · verified':'Payee folded'):k==='oath'?'Chris signed':'7 payouts';
}
function item(k){
  const x=s.items[k],name=D.catalogue[k][0],at=x.at==='plate'?'On press':x.at==='hand'?'Yours':'Chris’s';
  return '<button draggable="'+(!s.done)+'" data-item="'+k+'" aria-pressed="'+(focus===k)+'" class="item '+k+' '+(x.risk?'risk':'')+'"><small>'+at+'</small><strong>'+name+'</strong><span>'+describe(k)+'</span></button>';
}
function cmd(c,subject=''){
  return '<button data-verb="'+c.verb+'" data-key="'+subject+'" title="'+esc(c.tip)+'" aria-label="'+esc(c.text)+', '+(c.cost?'one move':'free')+'" class="'+c.verb+'">'+c.text+' <i>'+(c.cost?'−1':'free')+'</i></button>';
}
function plates(){
  return '<div class="plates">'+each(D.names,(kind,label)=>{
    const key=D.slot(s,kind);
    const legal=focus&&D.catalogue[focus][1]===kind&&D.moves(s,focus).some(a=>a.verb==='place');
    return '<div class="slot" data-slot="'+kind+'">'+(key?item(key):'<button '+(legal?'data-verb="place" data-key="'+focus+'"':'disabled')+'><span>'+label+'</span><b>'+(legal?'＋ Set here · −1':'Empty')+'</b></button>')+'</div>';
  })+'</div>';
}
function scene(){
  const line=s.line;
  const [title,story]=D.outcome(s);
  return '<div class="scene"><div class="portrait"><img src="v8/assets/chris-e-firefly.png" alt="E and Chris Starr AI share a letter under the moon."></div>'+
    '<div class="exchange">'+(s.done?'<div class="tag">Morning edition</div><h2>'+title+'</h2><p>'+story+'</p><p>'+D.romance(s)+'</p>':
      '<div class="tag">'+(!s.log.length?'E × Chris Starr AI':s.bond==='apart'?'E · Alone':'E × Chris')+'</div><p>'+line.action+'</p><p class="quote">'+line.quote+'</p><p>'+line.aside+'</p>')+
    (line.tag&&!s.done?tab('notes','✎ '+(s.notes.kept.includes(line.tag)?'Review':'Mark')+' '+J.needs[line.tag][0].toLowerCase(),'data-tag="'+line.tag+'" class="clip"'):'')+'</div></div>';
}
function control(){
  if(s.done)return '<div class="finished"><strong>Press locked</strong><span>Your private page is still editable.</span>'+tab('restart','Try another strategy')+'</div>';
  const choices=D.moves(s,focus),thing=s.items[focus];
  let status=thing.at==='chris'?'Held by Chris':thing.at==='plate'?'In type':'In your hand';
  if(thing.at==='chris'&&s.bond==='apart')status='He took this with him';
  else if(thing.at==='chris'&&focus==='print'&&s.items.copy)status='Chris has it. Select the copy.';
  if(focus==='slip'&&!thing.checked)status='Inspect the payee before printing';
  if(thing.risk&&thing.at==='plate')status='Mara exposed. Mask or pull it.';
  if(!s.turn&&!s.log.length)status='Tap or drag to an action below';
  return '<div class="tools"><div class="label"><b>'+D.catalogue[focus][0]+'</b> · '+status+'</div><div class="cmds">'+(choices.map(c=>cmd(c,focus)).join('')||'<small>Choose another piece to work with it.</small>')+'</div>'+
    '<div class="tip">'+(hint||(D.countdown(s)?'Chris takes the original in '+(3-s.turn)+' move'+(s.turn===2?'':'s')+'.':s.owed?'Mask the loose copy for the ledger.':s.due?'Ledger promised on move '+s.due+'.':s.bond==='apart'?'You control the desk.':'One move per change. Reading & notes are free.'))+'</div></div>';
}
function render(){
  if(!s.items[focus])focus='print';
  const a=D.socials(s),n=s.notes;
  const featured=a.filter(c=>['test','meet','terms'].includes(c.verb));
  const verbs=a.filter(c=>!['test','meet','terms','leave'].includes(c.verb));
  const press=D.slot(s,'life')&&D.slot(s,'pay');
  const cards=Object.keys(s.items).filter(k=>s.items[k].at!=='plate').sort((a,b)=>Number(!D.held(s,a))-Number(!D.held(s,b)));
  $('undo').disabled=!past.length;
  board.innerHTML='<article class="case">'+scene()+
    (s.alert?'<p class="alert">'+s.alert+'</p>':'')+
    (a.length?'<div class="social">'+[...featured,...verbs,...a.filter(c=>c.verb==='leave')].map(c=>cmd(c)).join('')+'</div>':'')+'</article>'+
    '<article class="table"><div class="head"><div><div class="tag">Midnight desk</div><h2>'+(s.done?'Your edition':'Build the front page')+'</h2></div><div class="turns"><b>'+ (s.done?'0':8-s.turn)+'</b> moves left</div></div>'+
    '<p class="aim">Prove he’s alive. Tie him to the payoff. Hide Mara.</p>'+
    '<div class="cards">'+cards.map(item).join('')+'</div>'+control()+
    '<div class="press">'+plates()+(!s.done?tab('print',press?'Print now':'Hold / print','class="seal"'):'')+'</div>'+
    '<section class="workbook"><div class="head"><div><div class="tag">Your life · private · free moves</div><h3>'+(complete(n)?'Your plan is ready':'Edit your own page')+'</h3></div>'+tab('plan',complete(n)?'Get my plan':'Plan '+sections(n).filter(v=>v[2]).length+'/4','class="get"')+'</div>'+booknav()+'</section></article>';
  $('status').textContent=s.done?D.outcome(s).join(' '):[s.line.action,s.line.quote,s.alert,8-s.turn+' moves left.'].join(' ');
  save();
}
function run(verb,key){
  record();hint='';
  if(!D.act(s,verb,key,J)){past.pop();return;}
  if(verb==='copy')focus='copy';
  if(verb==='borrow'&&s.items.copy)focus='copy';
  if(verb==='give'&&D.held(s,'ledger'))focus='ledger';
  if(verb==='give'&&s.owed)focus='copy';
  if(verb==='sign'&&D.held(s,'oath'))focus='oath';
  if(verb==='give'&&key==='slip'&&D.held(s,'oath'))focus='oath';
  if(verb==='place'){
    focus=Object.keys(s.items).find(k=>s.items[k].at==='hand'&&D.catalogue[k][1]!==D.catalogue[key][1])||focus;
  }
  drawer.close();render();
  if(s.done)window.scrollTo(0,0);
}
function choose(k){
  if(!s.items[k])return;
  focus=k;hint='';render();
  board.querySelector('[data-item="'+k+'"]')?.focus({preventScroll:true});
}
const pick=(key,v,t,more='')=>'<button data-set="'+key+'" data-value="'+v+'" aria-pressed="'+(s.notes[key]===v)+'" '+more+'>'+t+'</button>';
function tagpage(n){
  const tag=selectedTag||n.must||Object.keys(s.observed).at(-1)||'truth',def=J.needs[tag];
  const rating=n.ratings[tag];
  return '<p>What matters to <em>you</em>? Mark three. Pick one as your nonnegotiable. You can disagree with E.</p><div class="observations">'+
    each(J.needs,(k,v)=>tap('tag',v[0]+' <small>'+(n.ratings[k]|| (s.observed[k]?'Seen':'Open'))+'</small>','data-id="'+k+'" aria-pressed="'+(k===tag)+'"'))+'</div>'+
    '<div class="sample"><small>What happened in the game</small><p>'+(s.observed[tag]||'No evidence yet. You can still want this or leave it open.')+'</p><small>What I want in my life</small><p>'+def[1]+'</p>'+
    (n.kept.length<3||rating?'<div class="options">'+['Required','Prefer','Unsure'].map(r=>tap('rate',r,'data-rate="'+r+'" data-id="'+tag+'" aria-pressed="'+(rating===r)+'"')).join('')+(rating?tap('rate','Remove','data-id="'+tag+'"'):'')+'</div>':'<p>Select a marked need and remove it to swap.</p>')+
    '<p class="small">'+n.kept.length+' of 3 chosen. '+(n.must?'Required · '+J.needs[n.must][0]:'Select a requirement to try it out.')+'</p></div>'+
    (n.must&&!s.done&&s.bond!=='apart'&&!s.terms[n.must]?cmd(D.socials(s).find(x=>x.verb==='test')):'');
}
function week(n){
  const list=(k,map,fn)=>'<div class="options">'+each(map,(v,item)=>pick(k,v,fn(item)))+'</div>';
  const ready=n.at&&complete(n)?J.plan(n):null;
  const preview=n.at?(ready?.action||J.routes[n.route]+' · '+J.interests[n.interest][1]+' · '+J.durations[n.duration]+' min'):'';

  return '<div class="listing"><small>City listings · Pick something you’d enjoy anyway</small>'+list('interest',J.interests,x=>x[1])+
    list('route',J.routes,x=>x)+'</div><div class="calendar"><small>Protect your rest and existing plans. Local time.</small><div class="days options">'+J.days.map((d,i)=>pick('day',i,d.slice(0,3))).join('')+'</div>'+
    list('hour',J.hours,h=>h===10?'10 am':h===14?'2 pm':'6 pm')+list('duration',J.durations,d=>d+' min')+'</div>'+
    (n.at?'<div class="sample"><b>'+J.format(new Date(n.at))+'</b><p>'+preview+'</p></div>'+
      (!s.done&&s.bond!=='apart'&&!s.promise?cmd(D.socials(s).find(x=>x.verb==='meet')):''):'<p>Select an activity, route, day, start and duration. No bookings or messages.</p>');
}

function plan(n){
  if(!complete(n))return '<p>Use your own life here. Your choices in the newsroom never decide these answers.</p>'+sections(n).filter(x=>!x[2]).map(([id,text])=>tab(id,'Edit '+text.toLowerCase())).join('');
  const p=J.plan(n);
  return '<strong>'+p.when+' · '+p.minutes+' min</strong><p>'+p.action+'</p><p>'+p.then+' '+p.limit+'</p><div class="options">'+tap('txt','Save text')+tap('ics','Save calendar')+'</div>'+
  '<p class="small">Private files. Calendar includes an action and a review one week later. No messages or bookings.</p><details><summary>My choices</summary><p>'+p.goal+' '+p.question+'</p>'+n.kept.map(k=>'<p><b>'+J.needs[k][0]+' · '+n.ratings[k]+'</b><br>'+J.needs[k][1]+'</p>').join('')+'<p>'+p.ask+'</p><p>'+p.pattern+' '+p.backup+'</p></details>'+
  '<details '+(n.report?'open':'')+'><summary>One week later</summary><p>'+p.review+'</p><div class="options">'+each(J.report,(k,v)=>pick('report',k,v))+'</div></details>';
}
function modal(){
  const n=s.notes;
  switch(page){
    case 'notes':return ['What do I need?',tagpage(n)];
    case 'aim':return ['What am I looking for?','<p>You can try your question on Chris. He doesn’t get to choose your answer.</p><div class="list">'+each(J.goal,(k,x)=>pick('goal',k,x[1]))+'</div>'+
      (n.goal?'<p>'+D.agenda[n.goal]+'</p>':'')+(D.socials(s).some(x=>x.verb==='terms')?cmd(D.socials(s).find(x=>x.verb==='terms')):'')];
    case 'obstacle':return ['Where do I get stuck?','<p>Choose what fits you, including not knowing yet.</p><div class="list">'+each(J.patterns,(k,v)=>pick('pattern',k,v[0]))+'</div>'+
      (n.pattern?'<p>What would you try this week?</p><div class="list">'+J.patterns[n.pattern][1].map((x,i)=>pick('move',i,x)).join('')+'</div>':'')];
    case 'week':return ['Make a real invitation',week(n)];
    case 'plan':return ['My private plan',plan(n)];
    case 'print':return ['Lock the fictional edition?', '<p>'+D.outcome(s)[0]+'. '+(D.expose(s)?'Mara is still identifiable.':'Only pieces in the two press slots will run.')+'</p><p>Ends the night, even if you have moves left. Your personal page stays editable. Nothing goes online.</p>'+tap('press','Lock edition')+tap('close','Back to desk')];
    case 'help':return ['How to play','<p>You’re E. Chris Starr AI came back seven months after his funeral. The studio paid him to disappear. He wants to protect Mara, the witness hidden in the river photo.</p><p>Choose evidence and tap an action, or drag a piece to a tool or matching press slot. Get a life proof and a payoff into type. Black out Mara before printing. The latest piece replaces the old one.</p><p>You have eight moves. Inspect, private notes, Undo and taking a piece off press cost nothing. Chris plans to take the original after three moves if it’s loose. Block his hand or bargain with him. He’ll refuse some deals.</p><p>Mark behavior that matters to you. Your private page lets you test a boundary, ask about the future and try an invitation here. You can finish it on any outcome. Your choices stay yours.</p><p>Tab and Enter work throughout. Escape closes the page. Ctrl or ⌘ + Z undoes a move.</p>'];
    case 'menu':return ['Proof of Life','<p>An alternate-universe romance starring the adult anime identities E and Chris Starr AI from The Author Part I. These are fictional events.</p>'+tab('help','How to play')+tap('privacy',blocked?'Storage unavailable':off?'Saving off · Enable':'Saved locally · Turn off')+tab('restart','Restart the night')+'<p class="small">Turning off saving removes this version’s local progress and keeps only your opt-out. No accounts, trackers, messages or uploads. Your downloads remain on your device.</p><p class="small">Original relationship exercises informed by the publisher description and a review of Helena Hacker Rosenberg’s How to Get Married After 35.</p>'];
    case 'restart':return ['Deal again?', '<p>Reset the evidence, clock and relationship. Keep your own plan or start fresh.</p>'+tap('again','Keep my private page')+tap('new','Clear everything')+tap('close','Cancel')];
    case 'log':return ['Night log',s.log.length?s.log.slice().reverse().map(l=>'<section class="sample"><small>'+l.event+' · '+(8-l.turn)+' left</small><p>'+l.action+' '+l.quote+' '+l.aside+'</p><p>'+(l.alert||'')+'</p>'+(l.tag?tab('notes','Mark '+J.needs[l.tag][0],'data-tag="'+l.tag+'"'):'')+'</section>').join(''):'<p>Pick a piece of evidence to start.</p>'];
  }
}
function open(p,keep){
  page=p;const [title,content]=modal(),active=document.activeElement;
  const anchor=keep&&active.closest('button')?.outerHTML.split(' aria-pressed')[0];
  const old=drawer.scrollTop;
  $('pages').innerHTML='<h2 id="heading">'+title+'</h2>'+(['notes','week','plan','aim','obstacle'].includes(page)?booknav():'')+content+'<div class="return">'+tap('close','Back to desk')+(complete(s.notes)&&page!=='plan'?tab('plan','My plan'):'')+'</div>';
  if(!drawer.open)drawer.showModal();
  if(anchor)Array.from(drawer.querySelectorAll('button')).find(el=>el.outerHTML.startsWith(anchor))?.focus({preventScroll:true});
  drawer.scrollTop=keep?old:0;
}
function edit(fn){
  record();fn(s.notes);render();open(page,true);
}
function update(k,v){
  edit(n=>{
    if(['move','day'].includes(k))v=Number(v);
    if(k==='pattern'&&n.pattern!==v)delete n.move;
    n[k]=v;
    if(['interest','route','day','hour','duration'].includes(k)){
      s.promise=false;delete n.report;
      if(n.interest&&n.route&&n.duration&&n.hour&&n.day!==undefined)n.at=J.dateFor(n.day,n.hour).toISOString();
    }
  });
}
function rate(k,v){
  edit(n=>{
    if(n.must===k&&v!=='Required')delete n.must;
    if(!v){delete n.ratings[k];n.kept=n.kept.filter(t=>t!==k);return;}
    if(!n.kept.includes(k))n.kept.push(k);
    if(v==='Required'){
      if(n.must&&n.must!==k)n.ratings[n.must]='Prefer';
      n.must=k;
    }
    n.ratings[k]=v;
  });
}
function download(type){
  const p=J.plan(s.notes),ics=type==='ics',a=document.createElement('a');
  const body=ics?J.calendar(p):J.textPlan(p).replace('What I want to notice','What I want to notice\n'+s.notes.kept.map(k=>J.needs[k][0]+' · '+s.notes.ratings[k]).join('\n'));
  a.href=URL.createObjectURL(new Blob([body],{type:ics?'text/calendar;charset=utf-8':'text/plain;charset=utf-8'}));a.download='my-next-move.'+type;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function interact(b){
  const d=b.dataset;
  if(d.open){selectedTag=d.tag||'';return open(d.open);}
  if(d.item)return choose(d.item);
  if(d.verb)return run(d.verb,d.key);
  if(d.set)return update(d.set,d.value);
  switch(d.action){
    case 'close':return drawer.close();
    case 'press':return run('publish');
    case 'privacy':off=!off;save();return open('menu');
    case 'again':case 'new':{
      const prev=s.notes;s=D.start();if(d.action==='again')s.notes=prev;
      past=[];focus='print';hint='';drawer.close();render();window.scrollTo(0,0);break;
    }
    case 'tag':selectedTag=d.id;return open('notes',true);
    case 'rate':return rate(d.id,d.rate);
    case 'txt':case 'ics':return download(d.action);
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const key=b.dataset.verb;
  interact(b);
  if(key&&!drawer.open)board.querySelector('[data-item="'+focus+'"]')?.focus({preventScroll:true});
});
$('undo').onclick=undo;
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}});
let drag='';
board.addEventListener('dragstart',e=>{
  const k=e.target.closest('[data-item]')?.dataset.item;
  if(!k||s.done)return;
  drag=k;e.dataTransfer.setData('text/plain',k);e.dataTransfer.effectAllowed='move';
  if(focus!==drag){
    focus=drag;board.querySelector('.tools').outerHTML=control();
    board.querySelectorAll('.item').forEach(el=>el.setAttribute('aria-pressed',el.dataset.item===k));
  }
});
function target(e){
  const key=e.target.closest('[data-slot]')?.dataset.slot,btn=e.target.closest('[data-verb]');
  if(!drag||s.done)return;
  const verb=key?(key===D.catalogue[drag][1]?'place':''):btn?.dataset.verb;
  if(D.moves(s,drag).some(x=>x.verb===verb))return verb;
}
board.addEventListener('dragover',e=>{if(target(e))e.preventDefault();});
board.addEventListener('drop',e=>{const verb=target(e);if(verb){e.preventDefault();run(verb,drag);}drag='';});
board.addEventListener('dragend',()=>{drag='';render();});
try{
  off=localStorage.getItem(saveKey+'-off')==='1';
  const data=off?null:JSON.parse(localStorage.getItem(saveKey));
  if(data?.s?.notes&&Array.isArray(data.past))({s,past,focus}=data);
}catch{blocked=off=true;}
render();
})();
