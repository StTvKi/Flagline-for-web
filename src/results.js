'use strict';
const mistakes=q=>q.picks.length-Number(q.correct);
const byTime=qs=>[...qs].sort((a,b)=>a.time-b.time);
function finish() {
  cancelAnimationFrame(frame);
  const r=round;
  r.images.clear();
  const score={points:r.points,limit:r.limit,time:Math.floor(r.total*1000)/1000};
  const key=keyFor(r.c),previous=r.eligible?profile.records[key]:null;
  const best=r.eligible && score.points>0 && (!previous || beats(score,previous));
  const next=JSON.parse(JSON.stringify(profile));
  learn(next.history,r.questions);
  if(best) next.records[key]=score;
  const saved=saveProfile(next);
  if(saved) {profile=next;setup=profile.setup}
  else profile.history=next.history;
  review={sort:0,desc:false,missed:false,selected:new Set(),previous,score,best:best&&saved,
    finished:Date.now(),player:'',savedId:null};
  results();
}
function practiceGroups() {
  const qs=round.questions;
  return [[...review.selected].sort((a,b)=>a-b),qs.filter(q=>q.picks[0]!==q.id).map(q=>q.id),
    byTime(qs).reverse().slice(0,Math.ceil(qs.length/5)).map(q=>q.id),qs.filter(q=>!q.correct).map(q=>q.id)];
}
function results() {
  const r=round,qs=r.questions,n=qs.length,c=r.c;
  const {score,previous,best,missed,sort,desc}=review;
  const title=c.style==='Adaptive'?'Adaptive training':r.practice?'Practice complete':r.timeout?'Time’s up':n<r.planned?'Out of lives':'Quiz complete';
  const status=r.practice?'Unranked':r.frames?'Browser timing · Unranked':!r.eligible?'Paused · Unranked':
    best?'New personal best':r.paused?'Paused · Casual':c.style;
  const signed=(x,k)=>(x>=0?'+':'')+x.toFixed(k);
  const delta=previous?` · ${signed(pct(score)-pct(previous),2)} pp · ${signed((score.time-previous.time)/1000,3)} s vs best`:'';
  const first=qs.filter(q=>q.picks[0]===q.id).length,times=byTime(qs);
  const median=(times[Math.floor(n/2)].time+times[Math.floor((n-1)/2)].time)/2;
  const stats=[['Performance',pct(score).toFixed(2)+'%'],['Points',r.points+' / '+r.limit],['Correct',r.correct+' / '+r.planned],
    ['First attempt',(100*first/n).toFixed(1)+'%'],['Total time',seconds(r.total)],['Per flag',seconds(r.total/n)]];
  const cols=['No.','Flag name','<span class="wide">Incorrect guesses</span><span class="narrow">Errors</span>','Points','<span class="wide">Response time</span><span class="narrow">Time</span>'];
  const groups=practiceGroups();
  const actions=[`Selected (${groups[0].length})`,'First guess wrong','Slowest 20%','Practice missed'];
  screen('results',`<section class="panel results">
    <div class="spread wrap"><h1>${title}</h1><b class="${!r.eligible&&!r.practice?'bad':''}">${status}${delta}</b></div>
    <div class="stats">${stats.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>
    ${scoreForm()}
    <div class="spread summary"><div>Median ${seconds(median)} &nbsp; Fastest ${seconds(times[0].time)} &nbsp; Slowest ${seconds(times[n-1].time)} &nbsp; Longest streak ${r.longest} &nbsp; Wrong guesses ${qs.reduce((a,q)=>a+mistakes(q),0)}</div>
    ${btn('missed',missed?'Show all':'Missed only','',missed)}</div>
    <small>${description(c)} · ${n} of ${r.planned} flags seen · ${(r.correct/n*100).toFixed(1)}% accuracy</small>
    <div class="columns sort">${cols.map((t,i)=>btn('sort:'+i,t+(sort===i?desc?' ↓':' ↑':''),'plain'+(sort===i?' blue':''))).join('')}</div>
    <div class="list" id="review">${reviewRows()}</div>
    <small>Practice · Select flags with the checkboxes or choose a group</small>
    <div class="practice">${actions.map((label,i)=>btn('practice:'+i,label,'',null,!groups[i].length)).join('')}${btn('start','Play again','primary')}</div>
    </section>`,scoresButton()+(r.code?btn('copyCode','Copy challenge code'):'')+back());
}
function reviewRows() {
  const {sort,desc,missed,selected}=review;
  const rows=round.questions.map((q,i)=>({q,i})).filter(({q})=>!missed||!q.correct);
  rows.sort(({q:a,i},{q:b,i:j})=>{
    const diff=[i-j,catalog[a.id].name.localeCompare(catalog[b.id].name,'en'),mistakes(a)-mistakes(b),a.points-b.points,a.time-b.time][sort];
    return (desc?-diff:diff)||i-j;
  });
  return rows.map(({q,i})=>{
    const f=catalog[q.id],u=q.uv;
    const crop=u===full?'':`<svg class="mini" viewBox="${u.x*f.ratio} ${u.y} ${u.w*f.ratio} ${u.h}"><image width="${36*f.ratio}" height="36" href="${photo(f,true)}"/></svg>`;
    const incorrect=q.picks.filter(id=>id!==q.id).map(id=>catalog[id].name).join(', ');
    return `<div class="reviewRow">
      <label><input type="checkbox" data-select="${q.id}" aria-label="Practise ${escapeHtml(f.name)}" ${selected.has(q.id)?'checked':''}></label>
      ${btn('inspect:'+q.id,`<small>${i+1}</small><strong>${img(q.id)}${crop}${f.name}</strong>
      <span class="${incorrect||!q.correct?'bad':'good'}">${incorrect||(q.correct?'First try':'Time expired')}</span>
      <span class="${q.correct?'good':'bad'}">${q.points} pts</span><span>${seconds(q.time)}</span>`,'columns')}
      </div>`;
  }).join('')||'<p>No missed flags.</p>';
}
