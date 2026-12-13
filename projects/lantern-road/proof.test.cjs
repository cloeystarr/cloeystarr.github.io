'use strict';
const assert=require('node:assert/strict');
const D=require('./dist/v9/desk.js'),J=require('./dist/v8/journal.js');
function play(commands,s=D.start()){
  for(const command of commands.split(' ')){
    const [verb,key]=command.split('/');
    assert(D.act(s,verb,key,J),command+' unavailable');
  }
  return s;
}
let s=play('copy/print give/print');
assert(s.owed&&s.items.copy.risk&&!D.held(s,'ledger'));
const priorTruth=s.observed.truth;
play('mask/copy',s);
assert.equal(s.observed.truth,priorTruth);
assert.equal(s.line.tag,'consistency');
play('place/copy place/ledger publish',s);
assert.equal(D.outcome(s)[0],'The dead man testifies');
assert.equal(s.turn,5);
s=play('give/print borrow/print');
assert(D.held(s,'ledger')&&!s.items.copy.risk);
s=play('sign sign sign');assert(s.stolen&&!D.held(s,'print')&&!s.items.oath);
play('sign',s);assert(D.held(s,'oath'));
s=play('inspect/print inspect/slip');assert.equal(s.turn,0);
play('give/slip place/oath place/print',s);
assert(!D.held(s,'oath')&&D.expose(s));
play('near',s);assert.equal(s.bond,'open');
play('mask/print near kiss',s);assert.equal(s.bond,'close');
s=D.start();s.notes.must='consistency';
play('test',s);assert.equal(s.turn,0);assert(!D.held(s,'ledger'));
play('stop',s);assert(D.held(s,'ledger'));
assert.match(s.observed.consistency,/promised/);
s=play('leave inspect/slip mask/print place/print place/slip publish');
assert.deepEqual(Object.keys(s.observed),['room']);assert.equal(D.outcome(s)[0],'The dead man testifies');
assert.equal(D.socials(s).length,0);
s=play('work mask/print place/print inspect/slip place/slip publish');
assert.equal(s.bond,'work');assert.equal(D.outcome(s)[0],'The dead man testifies');
s=play('stop give/slip give/slip give/slip give/slip give/slip give/slip give/slip');
assert(s.done&&s.turn===8);assert(!D.act(s,'near',null,J));
console.log('Passed evidence custody and redaction, refusal and consent, automatic intervention, promise delivery, leaving, working and press deadline.');

