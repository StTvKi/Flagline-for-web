'use strict';
const byTime=qs=>[...qs].sort((a,b)=>a.time-b.time);
function finish() {
  cancelAnimationFrame(frame);
  const r=round;
  r.images.clear();
  const score={points:r.points,time:Math.floor(r.total*1000)/1000};
  if(timeAttack(r.c)) score.correct=r.correct;
  else score.limit=r.limit;
  const key=keyFor(r.c),previous=r.eligible?profile.records[key]:null;
  const best=r.eligible && score.points>0 && (!previous || beats(score,previous,timeAttack(r.c)));
  let saved=false;
  if(best) {
    const next={...profile,records:{...profile.records,[key]:score}};
    saved=saveProfile(next);
    if(saved) profile=next;
  }
  review={sort:0,desc:false,missed:false,selected:new Set(),previous,score,best:best&&saved,
    finished:Date.now(),player:'',savedId:null};
  results();
}
function practiceGroups() {
  const qs=round.questions;
  return [[...review.selected].map(i=>qs[i].id),
    byTime(qs).reverse().slice(0,Math.ceil(qs.length/5)).map(q=>q.id),qs.filter(q=>!q.correct).map(q=>q.id)];
}
function results() {
  const r=round,qs=r.questions,n=qs.length,c=r.c;
  const {score,previous,best,missed,sort,desc}=review;
  const title=r.practice?'Practice complete':r.timeout?'Time’s up':n<r.planned?'Out of lives':'Quiz complete';
  const status=r.practice?'Unranked':!r.eligible?'Paused · Unranked':
    best?'New personal best':'Competitive';
  const signed=(x,k)=>(x>=0?'+':'')+x.toFixed(k);
  const timed=timeAttack(c);
  const delta=!previous?'':timed?` · ${signed(score.correct-previous.correct,0)} correct · ${signed(score.points-previous.points,0)} pts vs best`:
    ` · ${signed(pct(score)-pct(previous),2)} pp · ${signed((score.time-previous.time)/1000,3)} s vs best`;
  const nav=scoresButton()+(r.code?btn('copyCode','Copy challenge code'):'')+back();
  if(!n) {
    screen('results',`<section class="panel results"><h1>Time’s up</h1>
      <p>${description(c)} · No flags answered</p>${btn('start','Play again','primary')}</section>`,nav);
    return;
  }
  const times=byTime(qs);
  const median=(times[Math.floor(n/2)].time+times[Math.floor((n-1)/2)].time)/2;
  const accuracy=(100*r.correct/n).toFixed(1)+'%';
  const stats=timed?[['Correct',r.correct],['Incorrect',n-r.correct],['Accuracy',accuracy],['Points',r.points]]:
    [['Performance',pct(score).toFixed(2)+'%'],['Points',r.points+' / '+r.limit],['Correct',r.correct+' / '+r.planned],
      ['Accuracy',accuracy]];
  stats.push(['Total time',seconds(r.total)],['Per flag',seconds(qs.reduce((sum,q)=>sum+q.time,0)/n)]);
  const details=timed?`${n} ${n===1?'flag':'flags'} answered`:
    `${n} of ${r.planned} flags seen`;
  const cols=['No.','Flag name','<span class="wide">Your answer</span><span class="narrow">Answer</span>','Points','<span class="wide">Response time</span><span class="narrow">Time</span>'];
  const groups=practiceGroups();
  const actions=[`Selected (${groups[0].length})`,'Slowest 20%','Practice missed'];
  screen('results',`<section class="panel results">
    <div class="spread wrap"><h1>${title}</h1><b class="${!r.eligible&&!r.practice?'bad':''}">${status}${delta}</b></div>
    <div class="stats">${stats.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>
    ${scoreForm()}
    <div class="spread summary"><div>Median ${seconds(median)} &nbsp; Fastest ${seconds(times[0].time)} &nbsp; Slowest ${seconds(times[n-1].time)} &nbsp; Longest streak ${r.longest}</div>
    ${btn('missed',missed?'Show all':'Missed only','',missed)}</div>
    <small>${description(c)} · ${details}</small>
    <div class="columns sort">${cols.map((t,i)=>btn('sort:'+i,t+(sort===i?desc?' ↓':' ↑':''),'plain'+(sort===i?' blue':''))).join('')}</div>
    <div class="list" id="review">${reviewRows()}</div>
    <small>Practice · Select flags with the checkboxes or choose a group</small>
    <div class="practice">${actions.map((label,i)=>btn('practice:'+i,label,'',null,!groups[i].length)).join('')}${btn('start','Play again','primary')}</div>
    </section>`,nav);
}
function reviewRows() {
  const {sort,desc,missed,selected}=review;
  const rows=round.questions.map((q,i)=>({q,i})).filter(({q})=>!missed||!q.correct);
  rows.sort(({q:a,i},{q:b,i:j})=>{
    const diff=[i-j,catalog[a.id].name.localeCompare(catalog[b.id].name,'en'),catalog[a.pick].name.localeCompare(catalog[b.pick].name,'en'),a.points-b.points,a.time-b.time][sort];
    return (desc?-diff:diff)||i-j;
  });
  return rows.map(({q,i})=>{
    const f=catalog[q.id],u=q.uv;
    const crop=u===full?'':`<svg class="mini" viewBox="${u.x*f.ratio} ${u.y} ${u.w*f.ratio} ${u.h}"><image width="${36*f.ratio}" height="36" href="${photo(f,true)}"/></svg>`;
    return `<div class="reviewRow">
      <label><input type="checkbox" data-select="${i}" aria-label="Practise ${escapeHtml(f.name)}" ${selected.has(i)?'checked':''}></label>
      ${btn('inspect:'+i,`<small>${i+1}</small><strong>${img(q.id)}${crop}${f.name}</strong>
      <span class="${q.correct?'good':'bad'}">${q.correct?'✓':'×'} ${catalog[q.pick].name}</span>
      <span class="${q.correct?'good':'bad'}">${q.points} pts</span><span>${seconds(q.time)}</span>`,'columns')}
      </div>`;
  }).join('')||'<p>No missed flags.</p>';
}
