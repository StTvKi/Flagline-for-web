const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname,'..'));
const read=file=>fs.readFileSync(file,'utf8');
const cache=JSON.parse(read('src/previews.json'));
const catalog=JSON.parse(read('catalog.json')).map(f=>({...f,grid:cache[f.code].grid}));
const context=vm.createContext({catalog,edition:'D413FEBD',atob,assert,console,fixtures:read('tests/draws.txt')});
vm.runInContext(read('src/game.js'),context);
vm.runInContext(`
const lines=fixtures.trim().split('\\n');
let tested=0;
while(lines.length) {
  const [code,max]=lines.shift().split(' ');
  const {setup,seed}=parseCode(code);
  assert.equal(challengeCode(setup,seed),code);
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
console.log(tested,'questions match FL3 fixtures');
`,context);

vm.runInContext(read('src/round.js'),context);
vm.runInContext(`
assert.deepEqual(categories.map(([g])=>members(g).length),[195,29,44,16,13,50]);
assert.equal(members(ALL).length,347);
assert.equal(new Set(catalog.map(f=>f.name)).size,347);
assert(catalog.every(f=>f.licence && f.source && f.attribution && f.pixels.length===1296));
assert.deepEqual(['alaska','hawaii'].map(code=>catalog.find(f=>f.code===code).group),[4,4]);
assert.deepEqual([0,5000,2000,1000,500,250,100,4].map(bonus),[0,2,12,22,32,40,46,50]);
assert.deepEqual(presets.map(c=>limit(catalog[0],c)),[100,112,132,308]);
assert.equal(limit(catalog.find(f=>f.code==='alaska'),presets[3]),431);
assert.throws(()=>parseCode('FL1-25461E31-QBR00-0540Z-XQ5TK-1V58CGG'));
assert.deepEqual(views,['Full flag','Tiny crop']);
assert.equal(fold('São Tomé'),fold('sao tome'));
const defaultSetup=emptyProfile().setup;
const oldSetup={...defaultSetup,view:2,groups:59,style:'Casual',tries:3};
const oldData=JSON.stringify({setup:oldSetup,display:[true,false,true,false],favorites:[{name:'Previous',setup:oldSetup}]});
const localStorage={getItem:key=>key==='flagline.web.v1'?oldData:null};
const migrated=loadProfile();
assert.deepEqual(migrated.setup,{...defaultSetup,view:1,groups:ALL});
assert.deepEqual(migrated.favorites[0].setup,migrated.setup);
assert.equal(migrated.display[0],true);
assert(validateProfile(migrated));
assert(valid(defaultSetup));
assert(!valid({...defaultSetup,groups:64}));
assert(!valid({...defaultSetup,count:348}));
assert(valid({...defaultSetup,groups:0}));
assert.equal(effective({...defaultSetup,view:1,mode:1,ms:83}).ms,0);
assert(!valid({...defaultSetup,view:2}));
assert.equal(speed(5000),.875);
assert.equal(speed(17000),.80);
assert(beats({points:501,limit:1002,time:1},{points:100,limit:200,time:2}));
assert(!beats({points:50000,limit:100001,time:1},{points:50000,limit:100000,time:2}));
const make=(extra={},hz=60,practice=false)=>{
  const c=effective({...defaultSetup,...extra});
  return new Round(c,draw(c,993n),practice,null,hz,993n);
};
const right=r=>r.current.choices.indexOf(r.current.id);
const wrong=r=>(right(r)+1)%6;
for(const [hz,n] of [[60,5],[120,10],[144,12],[240,20]]) {
  const r=make({ms:83,view:1},hz);
  assert.equal(r.frames,n);
  assert(r.eligible);
  r.paint(10,10);
  r.paint(10+1000/hz,10+1000/hz);
  r.paint(10+2000/hz,10+2000/hz);
  r.pause(10+2000/hz);
  r.paint(4000,4000);
  assert(!r.eligible);
  for(let i=1;i<=n-3;i++) r.paint(4000+i*1000/hz,4000+i*1000/hz);
  assert(!r.hidden(4000+(n-3)*1000/hz));
  r.paint(4000+(n-2)*1000/hz,4000+(n-2)*1000/hz);
  assert(r.hidden(4000+(n-2)*1000/hz));
}
for(const [hz,ms] of [[60,17],[120,8],[144,8],[240,4]]) {
  const r=make({ms},hz);
  assert.equal(r.frames,1);
  // The reveal ran late. A new frame timestamp alone must not hide the flag.
  r.paint(99,100-1000/hz);
  r.paint(100,100);
  assert(!r.hidden(100));
  r.paint(100+1000/hz,100+1000/hz);
  assert(r.hidden(100+1000/hz));
  r.pause(200);
  r.paint(300,300);
  assert(r.hidden(300));
  assert.equal(r.answer(right(r),400),'next');
  r.paint(500,500);
  assert(!r.hidden(500));
}
const delayed=make({ms:33});
delayed.paint(0,0);
delayed.paint(50,50);
delayed.paint(51,50);
assert(!delayed.hidden(51));
delayed.paint(67,67);
assert(delayed.hidden(67));
const incorrect=make({view:1,count:1});
incorrect.paint(10,10);
assert.equal(incorrect.answer(wrong(incorrect),300),'done');
assert.equal(incorrect.points,0);
assert.equal(incorrect.answer(0,400),undefined);
const quick=make({view:1,ms:4,count:1});
quick.paint(10,10);
assert.equal(quick.answer(right(quick),5010),'done');
assert.equal(quick.limit,330);
assert.equal(quick.points,289);
assert(quick.eligible);
const survival=make({mode:2});
survival.paint(0,0);
assert.equal(survival.answer(wrong(survival),1),'done');
assert.equal(survival.questions.length,1);
assert.equal(survival.limit,1000);
const attack=make({mode:5});
attack.paint(0,0);
attack.answer(right(attack),1000);
attack.paint(1100,1100);
attack.pause(2100);
assert(!attack.eligible);
attack.paint(5000,5000);
assert.equal(attack.answer(right(attack),63000),'done');
assert.equal(attack.total,60000);
assert.equal(attack.questions.length,1);
assert.equal(attack.correct,1);
assert.equal(attack.questions[0].time,1000);
const timed={...defaultSetup,mode:6,groups:32,count:1};
assert.equal(effective(timed).count,null);
assert.equal(keyFor(timed),keyFor({...timed,count:50}));
assert.notEqual(keyFor(timed),keyFor({...timed,mode:5}));
assert.equal(parseCode(challengeCode(timed,993n)).setup.count,null);
assert(beats({correct:37,points:3500},{correct:36,points:3600},true));
assert(beats({correct:37,points:3501},{correct:37,points:3500},true));
const repeated=make(timed);
for(let i=0;i<37;i++) {
  repeated.paint(0,0);
  assert.equal(repeated.answer(right(repeated),3000),'next');
}
repeated.paint(0,0);
assert(!repeated.expire(8999));
assert(repeated.expire(9000));
assert.equal(repeated.questions.length,37);
assert.equal(repeated.correct,37);
assert.equal(repeated.longest,37);
assert.equal(repeated.total,120000);
const empty=make(timed);
empty.paint(0,0);
assert(empty.expire(120000));
assert.equal(empty.questions.length,0);
const profile=emptyProfile();
profile.records[keyFor(timed)]={correct:37,points:3500,time:120000};
assert(validateProfile(profile));
assert(!make({},60,true).eligible);
assert.equal(parseCode(challengeCode({...defaultSetup,ms:100},12n)).setup.ms,100);
for(const t of ticks) {
  const code=challengeCode({...defaultSetup,ms:flashId(t)},123n);
  assert.equal(parseCode(code).setup.ms,flashId(t));
}
console.log('Timing, mode, profile, challenge and scoring checks passed.');
`,context);

