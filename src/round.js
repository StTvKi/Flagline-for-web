'use strict';
class Round {
  constructor(c,questions,practice,code,hz) {
    this.c=c;
    this.questions=questions;
    this.planned=questions.length;
    this.limit=questions.reduce((n,q)=>n+q.limit,0);
    this.practice=practice;
    this.code=code;
    this.index=this.correct=this.streak=this.longest=this.points=this.total=0;
    this.cap=c.mode>=5?(c.mode-4)*60000:Infinity;
    this.lives=c.mode>=2 && c.mode<=4?c.mode-1:Infinity;
    this.hz=hz;
    this.frames=flash(c.ms)?framePlan(c.ms,hz).frames:0;
    this.paused=false;
    this.resetClock();
  }
  get current() {return this.questions[this.index]}
  get eligible() {
    // Browser callbacks cannot confirm actual panel refreshes.
    return !this.practice && this.c.style!=='Adaptive' && !this.frames && !(this.paused && this.c.style==='Competitive');
  }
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
    this.current.time=this.cap-this.total;
    this.total=this.cap;
    this.questions.length=++this.index;
    this.timeout=true;
    this.resetClock();
    return true;
  }
  answer(slot,now) {
    const q=this.current;
    if(!q || this.start===null || now<=this.start || !Number.isInteger(slot) || slot<0 || slot>5) return;
    if(this.expire(now)) return 'done';
    const pick=q.choices[slot];
    if(q.picks.includes(pick)) return;
    q.picks.push(pick);
    q.correct=q.id===pick;
    if(!q.correct && q.picks.length<this.c.tries) return 'retry';
    q.time=this.elapsed(now);
    q.points=Math.round(q.limit*credit(q)/100*speed(q.time));
    this.points+=q.points;
    this.total+=q.time;
    if(q.correct) this.correct++;
    else this.lives--;
    this.streak=q.correct && q.picks.length===1 ? this.streak+1 : 0;
    this.longest=Math.max(this.longest,this.streak);
    this.index++;
    this.resetClock();
    if(!this.lives) this.questions.length=this.index;
    return this.current?'next':'done';
  }
}

function study(c,history,rng,now=Date.now()) {
  return members(c.groups).map(id=>{
    const h=history[catalog[id].code];
    let weight=4;
    if(h) {
      const age=Math.max(0,now-h.last)/86400000;
      const confused=Math.min(5,Math.max(0,...Object.values(h.confusions)));
      weight=(1+h.errors*9+h.slow*2+h.retries*4+confused+Math.min(6,age/2))/(1+Math.min(h.mastery,10)*.8);
    }
    return {id, value:Math.floor(-Math.log((rng.pick(1000000)+1)/1000001)/weight*1e9)};
  }).sort((a,b)=>a.value-b.value).slice(0,c.count??Infinity).map(a=>a.id);
}
function learn(history,questions) {
  for(const q of questions) {
    const code=catalog[q.id].code;
    const h=history[code]??={seen:0,errors:0,slow:0,retries:0,mastery:0,confusions:{}};
    const first=q.correct && q.picks.length===1;
    h.seen++;
    h.last=Date.now();
    h.errors=h.errors*.65+Number(!q.correct);
    h.slow=h.slow*.65+Math.min(2,Math.max(0,(q.time-2000)/5000));
    h.retries=h.retries*.65+Math.max(0,q.picks.length-1);
    h.mastery=first && q.time<4000?h.mastery+1:0;
    if(first) for(const name in h.confusions) {
      if(--h.confusions[name]<=0) delete h.confusions[name];
    }
    for(const id of q.picks) if(id!==q.id) {
      const wrong=catalog[id].code;
      h.confusions[wrong]=(h.confusions[wrong]||0)+1;
    }
  }
}

const profileKey='flagline.web.v1';
const emptyProfile=()=>({setup:{...presets[0],style:'Casual',mode:0},display:[false,false,false,false],favorites:[],records:{},history:{}});
const positive=n=>Number.isFinite(n)&&n>=0;
const dictionary=d=>d && typeof d==='object' && !Array.isArray(d);
function validateProfile(p) {
  return valid(p?.setup) && Array.isArray(p.display) && p.display.length===4 && p.display.every(v=>typeof v==='boolean') &&
    Array.isArray(p.favorites) && p.favorites.every(f=>typeof f.name==='string' && valid(f.setup)) &&
    dictionary(p.records) && Object.values(p.records).every(r=>positive(r?.time)&&Number.isInteger(r.points)&&r.points>=0&&
      Number.isInteger(r.limit)&&r.limit>0&&r.points<=r.limit) &&
    dictionary(p.history) && Object.values(p.history).every(h=>dictionary(h)&&
      [h.last,h.seen,h.errors,h.slow,h.retries,h.mastery].every(positive)&&dictionary(h.confusions)&&Object.values(h.confusions).every(positive));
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
  return emptyProfile();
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
