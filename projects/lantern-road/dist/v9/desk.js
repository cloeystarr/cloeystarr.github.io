'use strict';
const Desk=(()=>{
const catalogue={
  print:['River negative','life'],copy:['Second print','life'],slip:['Bank slip','pay'],ledger:['Studio ledger','pay'],oath:['Signed affidavit','life']
};
const agenda={
  partner:'“Are you here because you want a life with me?”',marriage:'“You still want to marry me?”',
  explore:'“Can we have one night without promising the next ten years?”',unsure:'“Can you handle me not knowing what I want yet?”'
};
const requests={
  truth:'Ask what he kept',room:'Ask for space',kindness:'Ask him to call Mara',consistency:'Ask for a deadline',spark:'Ask if he wants you',
  money:'Demand the figures',intentions:'Ask why he came',curiosity:'Ask what he read'
};
const names={life:'Proof of life',pay:'Studio payoff'};
function start(){
  return {turn:0,items:{print:{at:'hand',risk:true},slip:{at:'hand'},ledger:{at:'chris',checked:true}},
    notes:{kept:[],ratings:{}},observed:{},seen:{},log:[],bond:'open',terms:{},line:{
    action:'Your ex died in April. Tonight he’s reaching for your only negative.',
    quote:'“Trade me the film for the ledger. Mara’s face is on there. They’ll find her.”',
    aside:'You buried him in that coat. He’s wearing it.'}};
}
function expose(s){return Object.keys(s.items).some(k=>s.items[k].at==='plate'&&s.items[k].risk)}
const held=(s,id)=>s.items[id]&&s.items[id].at!=='chris';
const riskyCopy=s=>held(s,'copy')&&s.items.copy.risk;
const slot=(s,kind)=>Object.keys(s.items).find(k=>catalogue[k][1]===kind&&s.items[k].at==='plate');
function outcome(s){
  const life=slot(s,'life'),pay=slot(s,'pay');
  if(expose(s))return ['Mara goes into hiding','Chris gets her on the last train. At dawn you find his half of the letter under your door. No return address.'];
  if(life&&pay)return ['The dead man testifies', (life==='oath'?'Chris signs his real name under the story.':'His face is on page one. At six, three more “dead” photographers call.')+(pay==='ledger'?' The studio’s accounts are frozen.':' The bank confirms the studio paid him to disappear.')+' Mara stays out of the picture.'];
  if(life)return ['Alive on page one','Chris turns up at his own memorial breakfast. The studio denies it paid him. Nobody has a second source.'];
  if(pay)return ['Follow the money','You run the accounts without his face. The studio calls the payee a clerical error. Chris is still legally dead.'];
  return ['The blank edition','You hold the story. Mara gets a night to move. At dawn the studio buys the rest of the print run.'];
}
function romance(s){
  if(s.bond==='apart')return 'He left when you asked.'+(held(s,'ledger')?' You keep the ledger.':'');
  if(expose(s))return 'Mara comes first. His chair stays empty.';
  if(s.promise==='call'&&s.bond!=='work'&&s.bond!=='close')return 'At the time you picked, your phone rings. “Hi,” he says. “It’s me.” He waits for you to laugh. “Yeah. I know. Low bar. I called.”';
  if(s.bond==='close'&&s.promise==='call')return 'He calls when he promised. “About last night.” A pause. “I need to see you again.”';
  if(s.bond==='close')return s.promise?'He comes back at the time you chose, carrying two forks and one piece of cake. This time he rings the bell.':'He waits by the stairs, his mouth still stained plum. “I want to try again. Properly. Can we?”';
  if(s.bond==='work')return 'Separate cabs. At nine he shows up with every receipt he promised.';
  if(s.promise)return 'He circles your invitation and writes “yes” in the little space beside it. You get to decide what that means.';
  if(s.bond==='near')return 'He stays through sunrise, his sleeve brushing yours at the table. Neither of you moves away.';
  return 'He leaves the rest of the noodles. You find two forks at the bottom of the bag.';
}
function say(s,action,quote,aside,tag,observed){
  s.line={action,quote,aside,tag};
  if(tag)s.observed[tag]=observed;
}
const countdown=s=>!s.block&&!s.done&&s.turn<3&&s.items.print.at==='hand';
function moves(s,k){
  if(s.done||!s.items[k])return [];
  const obj=s.items[k],name=catalogue[k][0],out=[];
  const add=(verb,text,cost,tip)=>out.push({verb,text,cost,tip});
  if(!obj.checked&&obj.at!=='chris')add('inspect','Inspect',0,'Turn it over. Reading is free.');
  if(obj.at==='chris'){
    if(k==='ledger'&&s.bond!=='apart')add('offer','Ask for ledger',0,'Learn his current terms.');
    if(k==='print'&&!s.items.copy&&s.bond!=='apart')add('borrow','Request a copy',1,'He’ll return a safe print if he can trust the desk.');
    if(k==='oath'&&s.bond!=='apart')add('sign','Ask him to sign again',1,'Remove the danger to Mara first.');
    return out;
  }
  if(k==='print'&&!s.items.copy)add('copy','Make a copy',1,'Keep a duplicate to print after you trade.');
  if(obj.risk)add('mask','Black out Mara',1,'Permanently hide her reflection on this piece only.');
  if(obj.at==='plate')add('return','Take off press',0,'Return this piece to your hand.');
  else if(k!=='slip'||obj.checked)add('place','Set in type',1,'Put '+name+' on the front page.'+(obj.risk?' Mara will be visible.':''));
  if(s.bond!=='apart'&&['print','copy','slip'].includes(k))add('give',k==='slip'?'Show Chris':k==='print'?(held(s,'ledger')?'Give back film':'Trade original'):'Give up copy',1,
    k==='slip'?'Confront him with the payee. He may sign.':k==='print'?'Give him the original for the ledger. He checks for loose copies.':'Let him keep this copy. He checks your source protection.');
  return out;
}
function socials(s){
  if(s.done||s.bond==='apart')return [];
  const a=[];
  const add=(verb,text,cost,tip)=>a.push({verb,text,cost,tip});
  if(!s.block&&countdown(s))add('stop','Cover his hand',1,'Stop him taking the film. He’ll ask what you want instead.');
  if(!s.items.oath||!held(s,'oath'))add('sign','Ask him to go on record',1,'He needs the film secured or proof of the payoff.');
  if(!['close','near','work'].includes(s.bond))add('near',s.invited?'Take his hand':'Pull him close',1,'Invite him to share the light table. He can refuse or help mask a print.');
  if(s.bond==='near')add('kiss','Ask for a kiss',1,'Only if both of you want it. He will put the work down.');
  if(s.bond!=='work')add('work','Keep it professional',0,'He steps back. You can still work together.');
  if(s.bond==='work')add('near','Invite him closer',1,'You can change your mind.');
  if(!s.terms[s.notes.must]&&s.notes.must)add('test',requests[s.notes.must],0,'Test your own requirement here. Observe his response.');
  if(s.notes.goal&&!s.seen['goal'+s.notes.goal])add('terms','Ask about the future',0,agenda[s.notes.goal]);
  if(s.notes.at&&!s.promise)add('meet','Offer a date to Chris',0,'Try your time and idea here in fiction. Nothing is sent.');
  add('leave','Send him away',0,'He leaves with his papers. You can still run the press.');
  return a;
}
function sign(s){
  if(expose(s)||riskyCopy(s)){

    say(s,'He caps the pen.','“No. You want my name? Get her face off that copy.”','He points to the reflection in the river.','kindness','He refused to identify the person who saved him.');
  }else if(held(s,'print')&&s.items.print.risk&&!s.confronted){

    say(s,'He turns the affidavit facedown.','“I’ll sign when the film is safe. Or show me they actually paid me.”','His thumb covers the account number.','truth','He asked for proof before he would admit taking the money.');
  }else{
    s.items.oath={at:'hand',checked:true};s.invited=s.bond==='open';
    say(s,'Chris signs. His legal death lasted seven months.','“There. You can ruin me now.”','He slides his chair closer. “I’d prefer if you stayed for it.”','consistency','He signed the statement after his condition was met.');
  }
}
function offer(s){
  if(s.bond==='apart')return say(s,'His chair is empty.','The bank slip is still on your desk.','Check the payee yourself.');
  const need=riskyCopy(s)?'Seal that second print.':held(s,'print')?'The original. For the whole book.':'Nothing else. Take it.';
  if(!held(s,'print')&&!riskyCopy(s))s.items.ledger.at='hand';
  say(s,'He taps the column of names.','“'+need+'”','“I don’t need the world thinking I’m dead. Just one guy with a corner office.”','intentions','He named what he wanted in return.');
}
function trade(s){
  if(held(s,'ledger')){
    s.owed=false;
    say(s,'He folds the photograph into his wallet.','“I’ll keep her out of it.”','You keep the ledger.','kindness','He offered to protect his source.');
  }else if(!held(s,'print')&&!riskyCopy(s)){
    s.owed=false;s.items.ledger.at='hand';
    s.invited=s.bond==='open';
    say(s,'He trades the ledger for the film.','“I had a whole speech prepared. And then you touched my hand.”','“Was the speech an apology?”  “It was getting there.”','consistency','He turned over his records when he said he would.');
  }else if(!held(s,'print')){
    s.owed=true;
    say(s,'He spots the loose print. Keeps the ledger.','“Baby. I taught you how to make copies.”','“Baby is absolutely fucking wild from a man with a death certificate.”','truth','He changed the deal when he discovered a copy.');
  }else say(s,'He tucks the copy inside his coat.','“The original too, E. I know what a contact print looks like.”','The ledger is still in his hand.','intentions','He was specific about what he needed.');
}
function doItem(s,verb,k){
  const obj=s.items[k];
  switch(verb){
    case 'offer':offer(s);break;
    case 'inspect':{
      obj.checked=true;
      const data={
        print:[obj.risk?'Today’s date. Chris, alive. Mara in the river’s reflection.':'Today’s date. Chris, alive. The reflection is blacked out.','“You still check the margins first.”','“Someone paid for your funeral. I’m checking everything.”','curiosity','He remembered how I work.'],
        copy:['Two names under the exposure. Yours and his.','“You never took me off the credit.”','“I took you off the Wi-Fi. One thing at a time.”','room','He noticed a change without demanding I undo it.'],
        slip:['Payee • Chris Starr AI. $11,600 after the fire.','“I can explain.”','“Oh good. I was gonna ask my group chat to do it.”','money','He accepted a payment I only learned about from a receipt.']
      };
      say(s,...data[k]);break;
    }
    case 'copy':
      s.items.copy={at:'hand',risk:obj.risk};
      say(s,'A second image blooms in the tray.',obj.risk?'“E. That’s two copies with her face on them.”':'“You took her out before you copied it.”','His hand hovers over the paper.','kindness','He checked whether someone else would be exposed.');break;
    case 'mask':
      obj.risk=false;
      if(s.owed&&!riskyCopy(s)&&s.bond!=='apart'){
        s.owed=false;s.items.ledger.at='hand';
        say(s,'Mara disappears under the ink. Chris stays in frame.','“She’s why I made it out alive.”','He sees the ink dry and hands over the ledger. As promised.','consistency','He delivered his records after the loose print was safe.');
      }else{
        say(s,'Mara disappears under the ink. Chris stays in frame.','“She’s why I made it out alive.”','“And who told her to tell me you didn’t?” He looks down. “I did.”','truth','He admitted asking someone to lie for him.');
      }
      break;
    case 'give':
      if(k==='slip'){
        obj.checked=true;s.confronted=true;
        if(!riskyCopy(s)&&!expose(s)){
          s.items.oath={at:held(s,'oath')?s.items.oath.at:'hand',checked:true};
          say(s,'He writes a sworn statement on the back of the payment advice.','“They paid me to stay dead. I spent half on her rent and half being a coward.”','He signs his full name. You keep both pieces.','money','He disclosed the amount and put his name to it.');
        }else sign(s);
      }else{obj.at='chris';trade(s);}
      break;
    case 'borrow':
      if(!s.items.copy&&!expose(s)&&!s.stolen){
        s.items.copy={at:'hand',risk:false};
        say(s,'He makes you a print, blacks out the reflection and writes the date.','“You asked me instead of going behind my back.”','“Yeah. I’m very evolved. Don’t push it.”','consistency','He found a way to share evidence and protect a source.');
      }else say(s,'He shuts the film case.',s.items.copy?'“You already made one.”':'“I’ll give you my word in writing. The negative stays with me.”','Ask him to go on record.','room','He declined and explained what he could offer.');
      break;
    case 'return':obj.at='hand';say(s,'The type comes apart. The evidence stays on your desk.','You can replace it or use it to bargain.','');break;
    case 'place':{
      const before=slot(s,catalogue[k][1]);if(before)s.items[before].at='hand';obj.at='plate';
      if(obj.risk&&s.bond==='apart'){
        say(s,'The reflection is still on the page.','','');
      }else if(obj.risk){

        if(held(s,'oath'))s.items.oath.at='chris';
        s.invited=false;
        say(s,'He calls Mara before the ink dries.','“Pack a bag. Now.”','He won’t testify with her face on the page. Black it out or pull the print.','kindness','He interrupted our deal to warn a person in danger.');
      }else say(s,catalogue[k][0]+' locked into the front page.',k==='oath'?'“My mum’s going to find out I’m alive via push notification.”':k==='ledger'?'“Page nine. That’s what they offered me to bring you in.”':k==='slip'?'“That’s my account. I’ll tell them what it bought.”':'“My obituary got twelve likes. This better do numbers.”',before?'The previous piece is back in your hand.':'The press will use this unless you move it.','truth','He acknowledged the evidence even when it implicated him.');
      break;
    }
    case 'sign':sign(s);break;
  }
}

function personal(s,J){
  const k=s.notes.must;
  s.terms[k]=true;
  const events={
    truth:['He opens his wallet. Your train ticket from June is still inside.','“I was at the platform. You were laughing with that guy.”','“My dentist?”  “Yeah. Lost seven months to a man in scrubs.”','He told me why he stayed away, after I asked.'],
    room:['Chris moves his chair across the desk.','“Here?”','He leaves the negative where it is. No deadline to hand it over.','He moved back when I asked and left the decision with me.'],
    kindness:['He calls Mara. Puts the phone on speaker at her request.','“Are you safe?”  “Yes. Is he with you?”','“Yeah.”  “E, he’s saved like forty drafts of that text.”','He checked in with the person affected.'],
    consistency:['He writes down a promise.','“One move. Then you get the ledger. Whether you take me back or not.”','He sets the book between you.','He gave me a clear deadline. I haven’t seen him deliver yet.'],
    spark:['He looks at your mouth and completely loses his place.','“Read that last line again?”','“It says subtotal.”  “Right. Yeah. Sorry. You asked if I want you.”','He was interested. I still get to decide what I want.'],
    money:['He unfolds the bank slip.','“Eleven thousand six hundred. I’ll show you what I spent.”','The bank’s seal matches the ledger.','He volunteered the figures and showed the record.'],
    intentions:['He takes a key out of his pocket. It’s yours.','“I came for the film. I packed a bag in case you asked me to stay.”','He puts the key on your side of the table.','He said what he wanted without making it my obligation.'],
    curiosity:['He quotes the first sentence of your essay. Then the last.','“The column about your dad. I cut it out.”','He unfolds it. There’s tape on the creases.','He remembered my work and asked to keep it.']
  };
  const [action,quote,aside,observed]=events[k];
  if(k==='room'){s.block=true;s.bond='work';s.invited=false;}
  if(k==='consistency'){
    if(!held(s,'ledger'))s.due=s.turn+1;
    else{say(s,'He signs a second copy for your lawyer.','“Nine o’clock. I’ll be there.”','You keep the original.',k,'He made a specific plan to turn up.');return;}
  }
  if(k==='money'){s.items.slip.checked=true;s.confronted=true;}
  if(k==='truth')s.block=true;
  if(k==='kindness'||k==='curiosity')s.block=true;
  if(['intentions','spark'].includes(k)&&s.bond==='open')s.invited=true;
  say(s,action,quote,aside,k,observed);
}
function social(s,verb,J){
  const n=s.notes;
  switch(verb){
    case 'test':personal(s,J);break;
    case 'terms':{
      s.seen['goal'+n.goal]=true;
      const answer={marriage:'“I did. I do. Jesus, that sounded a lot less insane before my funeral.”',partner:'“Yes. Like, the boring bits too. I miss arguing about what counts as a clean spoon.”',
        explore:'“I can do tonight. I need to tell you I still want more.”',unsure:'“Yeah. I’d rather have an honest maybe than a yes you regret by morning.”'}[n.goal];
      s.block=true;
      say(s,agenda[n.goal],answer,held(s,'print')?'He lets go of the film. The next move is yours.':'He looks you in the eye and waits.','intentions','He answered a direct question about what he wanted.');break;
    }
    case 'stop':s.block=true;
      say(s,'You pin the edge of the negative under your palm. His hand goes still beneath yours.','“I’m letting go. You’re the one still holding my hand.”','You are. Fuck.','room','He stopped reaching when I intervened.');break;
    case 'near':{
      if(expose(s)){say(s,'He pulls back.','“I want to. I’m also trying to keep someone alive.”','He reaches for the exposed photograph instead.','room','He said no and named the reason.');break;}
      s.block=true;s.bond='near';s.invited=false;
      const target=['copy','print'].find(k=>held(s,k)&&s.items[k].risk);
      if(target)s.items[target].risk=false;
      if(s.owed&&!riskyCopy(s)){s.owed=false;s.items.ledger.at='hand';}
      say(s,'You catch his lapel. He lets you draw him in until his knee slips between yours.','“E. If you keep looking at me like that I’m gonna forget why I’m here.”',
        target?'“Mara.”  “Right. Fuck.” He inks out her face on the '+catalogue[target][0].toLowerCase()+'.':'“Come any closer and I’m going to ask if I can kiss you.”','spark','He wanted to come closer. He waited for an invitation.');break;
    }
    case 'kiss':
      if(expose(s)){say(s,'He steps back.','“I can’t. Not while her face is up there.”','He looks at the exposed print.','room','He changed his mind and told me why.');break;}
      s.bond='close';s.block=true;
      say(s,'“Kiss me?”  “God, yes.”','The first kiss is careful. Then you hear the noise he makes when you pull back.','“Again,” he says against your mouth. The press bell rings. Neither of you picks up.','spark','We both wanted that kiss and asked first.');break;
    case 'work':s.bond='work';s.invited=false;
      say(s,'You put a chair between you. He moves his hands back onto the table.','“Work it is. Want me on the record?”','He’ll give a statement if Mara is safe.','room','He respected the change of pace and kept working.');
      if(!expose(s)&&!riskyCopy(s)&&(!held(s,'print')||!s.items.print.risk)&&!held(s,'oath')){s.items.oath={at:'hand',checked:true};s.line.aside='He signs his testimony and slides it across the table.';}break;
    case 'sign':sign(s);break;
    case 'meet':{
      const place=J.interests[n.interest][1];
      if(expose(s))return say(s,'He shakes his head.','“I have to get her out first.”','Your real-life time stays yours.','kindness','He turned down an invitation while someone needed help.');
      if(n.duration==='quick'||n.route==='friend'||n.route==='online'){
        s.promise='call';
        say(s,'He writes “call” beside your chosen time.','“I’ll call. If you hear a weird thump it’s me walking into a door.”','He clears the slot. You owe him nothing.','consistency','He adjusted the offer to fit the time available.');
      }else{
        s.promise='visit';say(s,'He circles the '+place+' on the listings page.','“Can we walk there? I’m trying to work up to holding your hand in public.”','He opens his diary and enters the time.','consistency','He put the invitation in his diary.');
      }
      s.block=true;break;
    }
    case 'leave':s.due=0;s.owed=false;s.bond='apart';s.block=true;s.invited=false;s.promise=false;
      say(s,'You ask him to leave. He slides the noodles over and gets his coat.','“I’m glad you’re alive,” you say.','He stops for a second. Then he goes. No last pitch.','room','He left when I asked him to.');break;
  }
}
function act(s,verb,k,J){
  if(s.done)return false;
  if(verb==='publish'){s.done=true;s.alert='';return true;}
  const option=(k?moves(s,k):socials(s)).find(x=>x.verb===verb);
  if(!option)return false;
  const previous=s.bond==='apart'?{...s.observed}:null;
  if(k)doItem(s,verb,k);else social(s,verb,J);
  if(s.bond==='apart'&&k){
    s.observed=previous;
    if(verb==='inspect'&&k==='copy')s.line.action='The exposure carries both your initials.';
    s.line.quote='';s.line.aside='Chris has left the room.';s.line.tag=null;
  }
  s.turn+=option.cost;
  s.alert='';
  if(s.due&&s.turn>=s.due&&s.bond!=='apart'){
    s.due=0;s.owed=false;s.items.ledger.at='hand';s.alert='As promised, Chris delivers the ledger.';s.observed.consistency='He gave me the ledger when he promised to.';
  }
  if(!s.block&&s.turn===3&&option.cost===1&&s.items.print.at==='hand'){
    s.stolen=true;s.items.print.at='chris';
    s.alert='Chris takes the original. “I warned you.” The bank slip can still force a statement.';
    s.observed.room='He took the film without my agreement.';
  }
  if(s.turn>=8)s.done=true;
  s.log.push({...s.line,event:option.text,alert:s.alert,turn:s.turn});
  return true;
}
return {catalogue,agenda,requests,names,start,slot,countdown,moves,socials,act,expose,outcome,romance,held};
})();
if(typeof module!=='undefined')module.exports=Desk;

