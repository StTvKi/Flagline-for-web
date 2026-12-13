'use strict';
// The catalog order and all RNG calls are part of the FL1 / FL2 wire format.
const ALL = 59, EXTRAS = 58, GRID = 36;
const categories = [
  [1, 'Sovereign states', 100, 'SovereignState'], [2, 'Territories', 125, 'Territory'],
  [8, 'Islands', 135, 'Island'], [16, 'Regions', 140, 'Region'],
  [32, 'Disputed & historic', 150, 'DisputedHistoric'], [EXTRAS, 'All extras'], [ALL, 'Everything']
];
const levels = ['Easy', 'Medium', 'Hard', 'Extreme'];
const presets = [
  {groups:1, view:0, tries:1, count:10, ms:0},
  {groups:11, view:0, tries:1, count:25, ms:2000},
  {groups:ALL, view:1, tries:2, count:50, ms:1000},
  {groups:ALL, view:2, tries:1, count:null, ms:250}
];
const views = ['Full flag','Close-up','Tiny crop'];
const styles = ['Casual','Competitive','Adaptive'];
const modes = ['Classic','Reverse','Survival','Time Attack'];
const modeName = m => modes[m < 2 ? m : m < 5 ? 2 : 3];
const modeLabel = m => m < 2 ? modes[m] : m < 5 ? `Survival · ${m-1} ${m===2?'life':'lives'}` : `Time Attack · ${(m-4)*60} s`;
const ticks = [24,20,12,8,4,2,1];
const flashId = n => Math.round(n*1000/240);
const flash = ms => ticks.find(n=>flashId(n)===ms);
const msLabel = ms => Number(ms.toFixed(2))+' ms';
const exposure = ms => flash(ms) ? msLabel(flash(ms)*1000/240) : ms ? ms/1000+' s' : 'Unlimited';
function framePlan(ms,hz) {
  const target = flash(ms)*hz/240;
  const frames = Math.max(1,Math.round(target));
  return {frames, duration:frames*1000/hz, short:target<0.998};
}
function valid(s) {
  return s && styles.includes(s.style) && Number.isInteger(s.mode) && s.mode>=0 && s.mode<=6 &&
    Number.isInteger(s.groups) && s.groups>=0 && s.groups<=ALL && !(s.groups & ~ALL) &&
    [0,1,2].includes(s.view) && [1,2,3].includes(s.tries) &&
    (s.count===null || Number.isInteger(s.count) && s.count>=1 && s.count<=catalog.length) &&
    (s.ms===0 || !!flash(s.ms) || Number.isInteger(s.ms) && s.ms>=100 && s.ms<=30000 && s.ms%10===0);
}
function effective(s) {
  const c = {...s};
  if (c.mode===1) c.view=c.ms=0;
  if (!c.view || c.mode>=2 && c.mode<=4) c.tries=1;
  return c;
}
const members = groups => catalog.filter(f=>f.group & groups).map(f=>f.id);
const groupLabel = g => categories.find(row=>row[0]===g)?.[1] || categories.slice(0,5).filter(([bit])=>g&bit).length+' categories';
const bonus = ms => ms ? Math.max(0,Math.floor(60000/(Math.max(ms,250)+1000))-8) : 0;
const allowance = tries => 110-10*tries;
const multiplier = view => [100,160,220][view];
const limit = (f,c) => Math.round(f.base*multiplier(c.view)*allowance(c.tries)*(100+bonus(c.ms))/1e6);
const keyFor = c => [edition,c.style,c.mode,c.groups,c.view,c.tries,Math.min(c.count??Infinity,members(c.groups).length),c.ms].join('-');
const speed = ms => .75+.25/(1+Math.max(0,ms-1000)/4000);
const credit = q => q.correct ? [100,55,30][q.picks.length-1] : 0;
const beats = (a,b) => a.points*b.limit>b.points*a.limit || (a.points*b.limit===b.points*a.limit && a.time<b.time);

const u64 = n => BigInt.asUintN(64,n);
function randomSeed() {
  const [a,b] = crypto.getRandomValues(new Uint32Array(2));
  return BigInt(a)<<32n | BigInt(b);
}
class Rng {
  constructor(seed) {this.state=seed}
  pick(n) {
    let z = this.state = u64(this.state+0x9e3779b97f4a7c15n);
    z = u64((z ^ z>>30n)*0xbf58476d1ce4e5b9n);
    z = u64((z ^ z>>27n)*0x94d049bb133111ebn);
    return Number((z ^ z>>31n)%BigInt(n));
  }
  shuffle(ids) {
    for (let i=ids.length-1;i>0;i--) {
      const j=this.pick(i+1);
      [ids[i],ids[j]]=[ids[j],ids[i]];
    }
  }
}

const alphabet='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function encode(s,seed,version=flash(s.ms)?2:1) {
  const duration = version===2 ? flash(s.ms) : s.ms/10;
  const body = seed | BigInt(s.groups)<<64n | BigInt(s.view)<<70n | BigInt(s.tries)<<72n |
    BigInt(s.count||0)<<74n | BigInt(duration)<<83n | BigInt(s.mode)<<95n;
  let check=body | (version===2 ? 2n<<120n : 0n), crc=-1;
  for (let i=0;i<16;i++,check>>=8n) {
    crc ^= Number(check&255n);
    for (let k=0;k<8;k++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  const packed=body | BigInt(~crc&4095)<<98n;
  let code=`FL${version}-${edition}`;
  for(let i=21;i>=0;i--) {
    if(i%5===1 && i!==1) code+='-';
    code+=alphabet[Number(packed>>BigInt(i*5)&31n)];
  }
  return code;
}
function parseCode(code) {
  const clean=code.replace(/[\s-]/g,'').toUpperCase();
  const v=clean.startsWith('FL2')?2:1, prefix=`FL${v}${edition}`;
  if(!clean.startsWith(prefix)) throw Error('Different library or quiz version.');
  const bad=Error('Check the challenge code and try again.');
  const payload=clean.slice(prefix.length);
  if(payload.length!==22) throw bad;
  let value=0n;
  for(const ch of payload) {
    if(!alphabet.includes(ch)) throw bad;
    value=value*32n+BigInt(alphabet.indexOf(ch));
  }
  const read=(offset,mask)=>Number(value>>BigInt(offset)&BigInt(mask));
  const duration=read(83,4095), seed=u64(value);
  if(v===2 && !ticks.includes(duration) || v===1 && duration>0 && duration<10) throw bad;
  const setup={groups:read(64,63),view:read(70,3),tries:read(72,3),count:read(74,511)||null,
    ms:v===2?flashId(duration):duration*10,style:'Competitive',mode:read(95,7)};
  if(!valid(setup)||!setup.groups||encode(setup,seed,v).replaceAll('-','')!==clean) throw bad;
  return {setup,seed};
}

function edges(p,{x,y,w,h}) {
  const e=[0n,0n];
  for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) {
    const k=j*GRID+i, c=p[k];
    if(c===9) continue;
    if(i>x && p[k-1]!==9 && p[k-1]!==c) e[0]|=1n<<BigInt(p[k-1]*9+c);
    if(j>y && p[k-GRID]!==9 && p[k-GRID]!==c) e[1]|=1n<<BigInt(p[k-GRID]*9+c);
  }
  return e;
}
const full={x:0,y:0,w:GRID,h:GRID};
const fold = str => str.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const confusable = ['sl galapagos','am artsakh','hu kurdistan','gb-eng gb-nir','ro td','id mc',
  'gn ml','ci ie','lu nl','at lv','ae kw','bh qa','co ec ve','au nz','si sk','pl id mc',
  'it mx','ru si sk','ht li','ps jo eh','pe ca'].map(s=>s.split(' '));
const pop = n => {let count=0;while(n){count++;n&=n-1}return count};
function palette(count,min) {
  let mask=0;
  for(let i=0;i<9;i++) if(count[i]>=min) mask|=1<<i;
  return mask;
}
catalog.forEach((f,id)=>{
  f.id=id;
  [f.group,,f.base]=categories.find(row=>row[3]===f.category);
  f.search=[f.name,...f.aliases.split('|')].map(fold);
  f.exclude=new Set(confusable.filter(g=>g.includes(f.code)).flat());
  const p=f.pixels=new Uint8Array(GRID*GRID), count=new Uint16Array(10);
  let offset=0;
  for(const c of atob(f.grid)) {
    const b=c.charCodeAt(0), color=(b&15)?(b&15)-1:9, length=(b>>4)+1;
    count[color]+=length;
    p.fill(color,offset,offset+length);
    offset+=length;
  }
  if(offset!==p.length) throw Error('Invalid colour grid');
  f.colors=palette(count,7);
  f.allColors=palette(count,1);
  f.edges=edges(p,full);
});

// Search every candidate position at three scales. Stop on too many mismatches,
// including loss of a small but distinctive colour.
function ambiguous(a,b,{x,y,w,h}) {
  const groups=new Uint16Array(10), samples=[];
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
    const c=a.pixels[(y+j)*GRID+x+i];
    groups[c]++;
    samples.push({i,j,c});
  }
  if(palette(groups,3)&~b.allColors) return false;
  samples.sort((a,b)=>groups[a.c]-groups[b.c]);
  const lost=new Uint16Array(10), allowed=Math.floor(w*h/8);
  for(const scale of [4,3,5]) {
    const width=Math.round(w*scale/4),height=Math.round(h*scale/4);
    const offsets=samples.map(({i,j})=>Math.floor((j+.5)*height/h)*GRID+Math.floor((i+.5)*width/w));
    for(let top=0;top<=GRID-height;top++) {
      windowLoop: for(let left=0;left<=GRID-width;left++) {
        const start=top*GRID+left;
        let misses=0;
        lost.fill(0);
        for(let k=0;k<samples.length;k++) {
          const c=samples[k].c;
          if(c!==b.pixels[start+offsets[k]]) {
            lost[c]++;
            if(++misses>allowed || groups[c]>=3 && 2*lost[c]>groups[c]) continue windowLoop;
          }
        }
        return true;
      }
    }
  }
  return false;
}
function crop(f,rng,tiny) {
  const niue=f.code==='nu', avoid=f.family==='ensign'&&!niue || f.code==='hawaii';
  const bands=f.family==='bands', vertical=f.family==='vertical', p=f.pixels;
  let best=0,result=null;
  const count=new Uint16Array(10);
  for(let t=0;t<96;t++) {
    let w=8+rng.pick(8), h=9+rng.pick(9);
    if(bands) {h=14+rng.pick(6); w=7+rng.pick(5)}
    if(vertical) {w=14+rng.pick(6); h=7+rng.pick(5)}
    if(tiny) {
      w=bands?4+rng.pick(2):vertical?14+rng.pick(4):6+rng.pick(4);
      h=bands?14+rng.pick(4):vertical?4+rng.pick(2):6+rng.pick(4);
    }
    const x=rng.pick(GRID+1-w), y=rng.pick(GRID+1-h);
    if(avoid && x<GRID/2) continue;
    count.fill(0);
    let dx=0,dy=0;
    for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) {
      const k=j*GRID+i,c=p[k];
      count[c]++;
      if(i>x && p[k-1]!==c) dx++;
      if(j>y && p[k-GRID]!==c) dy++;
    }
    const mask=palette(count,3),nc=pop(mask);
    if(nc<2 || count[9]*4>w*h || niue && !(mask&32)) continue;
    const score=nc*20+((bands||vertical)&&nc>=3?55:0)+Math.min(dx,dy,16)*2+Math.min(dx+dy,40)+rng.pick(34);
    if(score>best) {best=score; result=[{x,y,w,h},mask]}
  }
  if(result) return result;
  const n=tiny?9:14, start=rng.pick(p.length);
  const origin=v=>Math.max(0,Math.min(GRID-n,v-Math.floor(n/2)));
  for(let i=0;i<p.length;i++) {
    const k=(i+start)%p.length,x=k%GRID,y=Math.floor(k/GRID);
    if(avoid && x<GRID/2 || p[k]===9) continue;
    for(const j of [x?k-1:k,y?k-GRID:k]) {
      if(p[j]!==9 && p[j]!==p[k]) return [{x:origin(x),y:origin(y),w:n,h:n},1<<p[k]|1<<p[j]];
    }
  }
  return null;
}
function question(id,pool,c,rng) {
  const a=catalog[id], region=c.view?crop(a,rng,c.view===2):[full,a.colors];
  if(!region) return null;
  const [uv,visible]=region, patch=c.view?edges(a.pixels,uv):a.edges;
  const candidates=[];
  for(const i of pool) {
    if(i===id) continue;
    const b=catalog[i],same=a.family===b.family;
    let score=pop(a.colors&b.colors)*4-pop(a.colors^b.colors)*2+(same?14:0)+(a.area===b.area?18:0)+rng.pick(15);
    if(c.view && (visible&b.colors)===visible && patch.every((e,j)=>(e&b.edges[j])===e)) score-=same?120:62;
    if(!a.exclude.has(b.code)) candidates.push({score,i});
  }
  candidates.sort((a,b)=>b.score-a.score || b.i-a.i);
  const choices=[id];
  for(const {i} of candidates) {
    if(!c.view || !ambiguous(a,catalog[i],uv)) choices.push(i);
    if(choices.length===6) break;
  }
  if(choices.length!==6) return null;
  rng.shuffle(choices);
  return {id,uv,choices,limit:limit(a,c),picks:[],time:0,points:0,correct:false};
}
function draw(c,seed,practice) {
  const rng=new Rng(seed), pool=members(c.groups), ids=[...(practice||pool)], questions=[];
  if(c.style!=='Adaptive' || !practice) rng.shuffle(ids);
  const size=practice?ids.length:c.count??pool.length;
  for(const id of ids) {
    for(let i=0;i<16;i++) {
      const q=question(id,pool,c,rng);
      if(q) {questions.push(q);break}
    }
    if(questions.length===size) break;
  }
  return questions;
}
