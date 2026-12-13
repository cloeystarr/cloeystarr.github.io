'use strict';
const Journal=(()=>{
// Only explicit personal choices go into the exports. No fictional character,
// intimacy, route or plot decision is used to infer a dating preference.
const goal={
  marriage:['Marriage','I’d like to get married if it’s right.','Do you see yourself getting married someday?'],
  partner:['Long-term commitment','I want someone to build a life with. Marriage is optional.','Are you looking for a committed relationship?'],
  explore:['Exploring','I want to date without promising a future yet.','I’m still working out what I want. How about you?'],
  unsure:['Still figuring it out','I don’t have an answer yet.','What would you want an ordinary week together to look like?']
};
const needs={
  truth:['Honesty','Tells me the uncomfortable part before I find it out myself.','Can you tell me what actually happened?'],
  kindness:['Kindness','Notices I’m having a rough day and asks what would help.','When things get hard, what helps you feel cared for?'],
  room:['Independence','Takes my no seriously the first time.','What time do you keep for yourself?'],
  consistency:['Reliability','Makes an actual plan and turns up. Calls if that changes.','When would you like to see each other again?'],
  spark:['Attraction','I want to kiss them. I feel free to change my mind.','I’m into you. How are you feeling about us?'],
  money:['Financial openness','Can talk about what a date costs without making it weird.','Want to pick something that works for both our budgets?'],
  curiosity:['Curiosity','Asks about the thing I stayed up all night making.','What’s something you’ve been working on lately?'],
  intentions:['Shared intentions','Can say what they’re looking for without making me guess.','What are you hoping for between us?']
};
const patterns={
  loop:['I see the same people every week.',['Try one unfamiliar place.','Ask a friend to bring someone new.']],
  full:['I want to date. I keep giving away the time.',['Pick a new time before I cancel.','Use fifteen minutes for a first contact. Keep my rest.']],
  nerves:['I put it off until I feel ready.',['Start with a message.','Try ten minutes and give myself permission to leave.']],
  mismatch:['I get attached before I know if we want the same thing.',['Ask early, even if I really like them.','Notice whether their actions match their words. Ask if I’m unsure.']],
  unsure:['I don’t know yet.',['Try a setting I’d enjoy anyway.','Ask someone I trust for an introduction.']]
};
const routes={friend:'Ask a friend',group:'Go to a gathering',online:'Try a dating app'};
const interests={
  books:['Books','book club','What’s the last book you stayed up for?'],
  making:['Making things','open studio','Are you making anything for fun right now?'],
  walks:['Long walks','walking group','Where’s your favorite place to walk?'],
  music:['Music','listening party','What song have you been playing on repeat?'],
  community:['Volunteering','community garden day','Is there a local project you’d recommend?'],
  games:['Games','game night','Which game could you teach me?']
};
const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const hours={morning:10,afternoon:14,evening:18};
const durations={quick:15,hour:60,long:120};
const report={did:'I reached out or attended.',booked:'I scheduled a visit.',move:'I need a different time.',switch:'I’d prefer a different setting.'};
function dateFor(day,hour,now=new Date()){
  const d=new Date(now);d.setHours(hours[hour],0,0,0);d.setDate(d.getDate()+(day-d.getDay()+7)%7);
  if(d<=now)d.setDate(d.getDate()+7);return d;
}
const format=d=>d.toLocaleString(undefined,{weekday:'long',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
function plan(s){
  const [interest,place,opener]=interests[s.interest];
  const d=new Date(s.at),minutes=durations[s.duration];
  if(!Number.isFinite(+d)||!minutes||s.kept.length!==3||new Set(s.kept).size!==3||!s.kept.includes(s.must))throw Error('Incomplete note.');
  const [action,then]={
    friend:['Ask a friend for one introduction. “Know anyone who’s into '+interest.toLowerCase()+' and open to meeting someone? Please check with them first.”','If both of us are interested, suggest two times for a short conversation.'],
    online:['Spend up to '+minutes+' minutes on a dating app. If I find someone I like who’s into '+interest.toLowerCase()+', try “'+opener+'”','If it’s mutual, offer a call or a public place to meet. Stop when my time is up.'],
    group:minutes===15?['Find one nearby '+place+' that welcomes newcomers. Check cost and access. Book the actual visit separately.','This is preparation. If no visit fits, ask a friend for an introduction.']:['Try a local '+place+' I’d enjoy anyway. Check travel time, cost and access. Say hello to one person.','If I enjoyed being there, go back once.']
  }[s.route];
  return {date:d.toISOString(),when:format(d),minutes,action,then,goal:goal[s.goal][1],question:goal[s.goal][2],needs:s.kept.map(k=>needs[k][0]),
    must:needs[s.must][0],evidence:s.kept.map(k=>needs[k][1]),ask:needs[s.must][2],pattern:patterns[s.pattern][0],backup:patterns[s.pattern][1][s.move],
    limit:'Look for a free option first. Keep time for rest and friends.',
    review:'What did I try? What did I actually observe? What am I guessing? What do I want to repeat or change?',report:report[s.report]};
}
function textPlan(p){
  return ['MY NEXT MOVE',p.when+' · '+p.minutes+' minutes (local time)',p.action,p.limit,p.then,'',
    'What I want',p.goal,p.question,'','What I want to notice',...p.needs.map((n,i)=>n+' · '+p.evidence[i]),'',
    'My nonnegotiable · '+p.must,p.ask,'','Where I get stuck',p.pattern,p.backup,'','One week later',p.review,p.report||''].join('\n')+'\n';
}
function calendar(p){
  const pad=n=>String(n).padStart(2,'0');
  const local=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(d.getHours())+pad(d.getMinutes())+'00';
  const a=new Date(p.date),r=new Date(a);r.setDate(r.getDate()+7);
  const esc=t=>t.replace(/[\\,;]/g,'\\$&').replace(/\n/g,'\\n');
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const event=(id,start,dur,title,text)=>['BEGIN:VEVENT','UID:'+id+'-'+Number(a)+'@private-plan.local','DTSTAMP:'+stamp,'DTSTART:'+local(start),'DTEND:'+local(new Date(+start+dur*60000)),'SUMMARY:'+title,'DESCRIPTION:'+esc(text),'END:VEVENT'];
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chloe Starr//My Next Move//EN',
    ...event('step',a,p.minutes,'My next move',p.action+'\n'+p.then),
    ...event('review',r,15,'One week later',p.review),'END:VCALENDAR'];
  const enc=new TextEncoder();
  return lines.map(line=>{
    let out='',n=0;
    for(const ch of line){
      const bytes=enc.encode(ch).length;
      if(n+bytes>75){out+='\r\n ';n=1;}
      out+=ch;n+=bytes;
    }
    return out;
  }).join('\r\n')+'\r\n';
}
return {goal,needs,patterns,routes,interests,days,hours,durations,report,dateFor,format,plan,textPlan,calendar};
})();
if(typeof module!=='undefined')module.exports=Journal;
