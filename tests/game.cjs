const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname,'..'));
const read=file=>fs.readFileSync(file,'utf8');
const cache=JSON.parse(read('src/previews.json'));
const catalog=JSON.parse(read('catalog.json')).map(f=>({...f,grid:cache[f.code].grid}));
const context=vm.createContext({catalog,edition:'25461E31',atob,assert,console,fixtures:read('tests/draws.txt')});
vm.runInContext(read('src/game.js'),context);
vm.runInContext(`
const lines=fixtures.trim().split('\\n');
let tested=0;
while(lines.length) {
  const [code,max]=lines.shift().split(' ');
  const {setup,seed}=parseCode(code);
  assert.equal(encode(setup,seed),code);
  const deck=draw(effective(setup),seed);
  assert.equal(deck.reduce((t,q)=>t+q.limit,0),+max);
  for(const q of deck) {
    const {x,y,w,h}=q.uv;
    assert.equal([q.id,x,y,w,h,q.limit,...q.choices].join(' '),lines.shift());
    assert.equal(new Set(q.choices).size,6);
    tested++;
  }
  assert.throws(()=>parseCode(code.slice(0,-1)+'?'));
}
console.log(tested,'questions match Flagline 0.6.1');
`,context);

vm.runInContext(read('src/round.js'),context);
vm.runInContext(`
assert.deepEqual(categories.map(([g])=>members(g).length),[195,29,45,17,13,104,299]);
assert.equal(fold('São Tomé'),fold('sao tome'));
const defaultSetup=emptyProfile().setup;
assert(valid(defaultSetup));
assert(!valid({...defaultSetup,groups:4}));
assert(!valid({...defaultSetup,count:300}));
assert(valid({...defaultSetup,groups:0}));
assert.equal(effective({...defaultSetup,view:1,tries:2,mode:1,ms:83}).ms,0);
assert.equal(effective({...defaultSetup,view:1,tries:3,mode:4}).tries,1);
assert.equal(speed(5000),.875);
assert.equal(speed(17000),.80);
assert(beats({points:501,limit:1002,time:1},{points:100,limit:200,time:2}));
assert(!beats({points:50000,limit:100001,time:1},{points:50000,limit:100000,time:2}));
const make=(extra={},hz=60,practice=false)=>{
  const c=effective({...defaultSetup,...extra});
  return new Round(c,draw(c,993n),practice,null,hz);
};
const right=r=>r.current.choices.indexOf(r.current.id);
const wrong=r=>(right(r)+1)%6;
for(const [hz,n] of [[60,5],[120,10],[144,12],[240,20]]) {
  const r=make({ms:83,view:1,tries:2},hz);
  assert.equal(r.frames,n);
  assert(!r.eligible);
  r.paint(10,10);
  r.paint(10+2000/hz,10+2000/hz);
  r.pause(10+2000/hz);
  r.paint(4000,4000);
  assert.equal(r.answer(wrong(r),4001),'retry');
  r.paint(4000+(n-3)*1000/hz,4000+(n-3)*1000/hz);
  assert(!r.hidden(4000+(n-3)*1000/hz));
  r.paint(4000+(n-2)*1000/hz,4000+(n-2)*1000/hz);
  assert(r.hidden(4000+(n-2)*1000/hz));
}
const retry=make({view:1,tries:3,ms:1000,count:1});
assert.equal(retry.answer(right(retry),2),undefined);
retry.paint(10,10);
assert.equal(retry.answer(wrong(retry),300),'retry');
assert.equal(retry.answer(wrong(retry),600),undefined);
retry.pause(810);
retry.paint(1810,1810);
assert(!retry.hidden(2009));
assert(retry.hidden(2010));
assert.equal(retry.answer(right(retry),6010),'done');
assert.equal(retry.total,5000);
assert.equal(retry.points,Math.round(retry.limit*.55*.875));
assert(retry.eligible);
const survival=make({mode:2});
survival.paint(0,0);
assert.equal(survival.answer(wrong(survival),1),'done');
assert.equal(survival.questions.length,1);
assert.equal(survival.limit,1000);
const attack=make({mode:5,style:'Competitive'});
attack.paint(0,0);
attack.answer(right(attack),1000);
attack.paint(1100,1100);
attack.pause(2100);
assert(!attack.eligible);
attack.paint(5000,5000);
assert.equal(attack.answer(right(attack),63000),'done');
assert.equal(attack.total,60000);
assert.equal(attack.limit,1000);
assert.equal(attack.questions.length,2);
assert.equal(attack.questions[1].time,59000);
const profile=emptyProfile();
learn(profile.history,retry.questions);
assert(validateProfile(profile));
const studied=study(defaultSetup,profile.history,new Rng(80n));
assert.equal(new Set(studied).size,10);
assert(!make({style:'Adaptive'}).eligible);
assert(!make({},60,true).eligible);
assert.equal(parseCode(encode({...defaultSetup,ms:100},12n,1)).setup.ms,100);
for(const t of ticks) {
  const code=encode({...defaultSetup,ms:flashId(t)},123n);
  assert.equal(parseCode(code).setup.ms,flashId(t));
}
console.log('Timing, mode, profile, challenge and scoring checks passed.');
`,context);

