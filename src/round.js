'use strict';
class Round {
  constructor(c,questions,practice,code,hz,seed=0n) {
    this.c=c;
    this.questions=questions;
    if(timeAttack(c)) this.seed=seed;
    else {
      this.planned=questions.length;
      this.limit=questions.reduce((n,q)=>n+q.limit,0);
    }
    this.practice=practice;
    this.code=code;
    this.index=this.correct=this.streak=this.longest=this.points=this.total=0;
    this.cap=timeAttack(c)?(c.mode-4)*60000:Infinity;
    this.lives=c.mode>=2 && c.mode<=4?c.mode-1:Infinity;
    this.hz=hz;
    this.frames=flash(c.ms)?framePlan(c.ms,hz).frames:0;
    this.paused=false;
    this.resetClock();
  }
  get current() {return this.questions[this.index]}
  get eligible() {return !this.practice && !this.paused}
  resetClock() {
    this.start=null;
    this.used=this.spent=this.presented=0;
  }
  paint(now,stamp) {
    if(this.start===null) {
      this.start=now;
      this.lastStamp=stamp;
    }
    if(this.frames && stamp>this.lastStamp && !this.hidden(now)) {
      this.lastStamp=stamp;
      // A delayed callback can be followed almost immediately by the next.
      // Count at most one interval per update, allowing 1 ms of clock jitter.
      const remaining=this.frames-this.used;
      if(this.presented+1<remaining || now-this.start>=remaining*1000/this.hz-1) this.presented++;
    }
  }
  elapsed(now) {return this.spent+(this.start===null?0:Math.max(0,now-this.start))}
  hidden(now) {
    return this.frames ? this.used+this.presented>=this.frames : this.c.ms>0 && this.elapsed(now)>=this.c.ms;
  }
  pause(now) {
    this.paused=true;
    this.spent=this.elapsed(now);
    if(this.start!==null && this.frames) this.used+=Math.max(1,this.presented);
    this.presented=0;
    this.start=null;
  }
  expire(now) {
    if(this.total+this.elapsed(now)<this.cap) return false;
    // A single answer completes a flag, so the current one is still unanswered.
    this.total=this.cap;
    this.questions.length=this.index;
    this.timeout=true;
    this.resetClock();
    return true;
  }
  answer(slot,now) {
    const q=this.current;
    if(!q || this.start===null || now<=this.start || !Number.isInteger(slot) || slot<0 || slot>5) return;
    if(this.expire(now)) return 'done';
    q.pick=q.choices[slot];
    q.correct=q.id===q.pick;
    q.time=this.elapsed(now);
    q.points=q.correct?Math.round(q.limit*speed(q.time)):0;
    this.points+=q.points;
    this.total+=q.time;
    if(q.correct) this.correct++;
    else this.lives--;
    this.streak=q.correct ? this.streak+1 : 0;
    this.longest=Math.max(this.longest,this.streak);
    this.index++;
    this.resetClock();
    if(!this.lives) this.questions.length=this.index;
    if(timeAttack(this.c) && !this.current) {
      // Continue the same challenge deterministically when the category runs out.
      const more=draw(this.c,++this.seed);
      if(more.length>1 && more[0].id===q.id) more.push(more.shift());
      this.questions.push(...more);
    }
    return this.current?'next':'done';
  }
}

const profileKey='flagline.web.v2';
const emptyProfile=()=>({setup:{...presets[0],mode:0},display:[false,false,false,false],favorites:[],records:{}});
// Copy preferences once. The previous game and its scores retain their own storage.
function previousProfile() {
  const convert=({mode,groups,view,count,ms})=>({mode,groups:groups===59?ALL:groups,view:view?1:0,count,ms});
  for(const key of ['flagline.web.v1','flagline.web.v1.backup']) {
    try {
      const old=JSON.parse(localStorage.getItem(key));
      if(!old) continue;
      const p={setup:convert(old.setup),display:old.display,records:{},
        favorites:old.favorites.map(f=>({name:f.name,setup:convert(f.setup)}))};
      if(validateProfile(p)) return p;
    } catch { /* Leave incompatible profiles untouched. */ }
  }
  return emptyProfile();
}
const positive=n=>Number.isFinite(n)&&n>=0;
const dictionary=d=>d && typeof d==='object' && !Array.isArray(d);
function validateProfile(p) {
  return valid(p?.setup) && Array.isArray(p.display) && p.display.length===4 && p.display.every(v=>typeof v==='boolean') &&
    Array.isArray(p.favorites) && p.favorites.every(f=>typeof f.name==='string' && valid(f.setup)) &&
    dictionary(p.records) && Object.values(p.records).every(r=>positive(r?.time)&&Number.isInteger(r.points)&&r.points>=0&&
      (r.limit===undefined ? Number.isSafeInteger(r.correct)&&r.correct>=0 :
        Number.isInteger(r.limit)&&r.limit>0&&r.points<=r.limit));
}
let lastSaved=null, storageBlocked=false;
function loadProfile() {
  try {
    for(const name of [profileKey,profileKey+'.backup']) {
      const data=localStorage.getItem(name);
      if(data===null) continue;
      try {
        const p=JSON.parse(data);
        if(!validateProfile(p)) continue;
        lastSaved=data;
        if(name!==profileKey) warn('Recovered the previous local backup.');
        return p;
      } catch { /* Try the backup. */ }
    }
    if(localStorage.getItem(profileKey)!==null || localStorage.getItem(profileKey+'.backup')!==null) {
      storageBlocked=true;
      warn('Saved data could not be read. Your original data has been kept.');
    }
  } catch {warn('Browser storage unavailable. Play will continue in memory.')}
  return previousProfile();
}
function saveProfile(p) {
  try {
    if(storageBlocked || !validateProfile(p)) throw Error();
    const data=JSON.stringify(p);
    if(lastSaved!==null) localStorage.setItem(profileKey+'.backup',lastSaved);
    // setItem replaces the whole profile atomically.
    localStorage.setItem(profileKey,data);
    lastSaved=data;
    return true;
  } catch {
    warn('Could not save in this browser. Check site storage permissions.');
    return false;
  }
}
