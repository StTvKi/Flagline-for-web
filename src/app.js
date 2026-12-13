'use strict';
const $=selector=>document.querySelector(selector);
const main=$('main');
const escapeHtml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const photo=(f,small=false)=>'data:image/png;base64,'+(small?f.thumb:f.image);
const img=(id,small=true)=>`<img alt="" draggable="false" src="${photo(catalog[id],small)}">`;
const flagId=code=>catalog.findIndex(f=>f.code===code);
const seconds=t=>(t/1000).toFixed(3)+' s';
const pct=r=>100*r.points/r.limit;
const duration=ms=>`${Math.floor(ms/60000)}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}.${String(Math.floor(ms)%1000).padStart(3,'0')}`;
function warn(message) {
  $('#notice').textContent=message+'   ×';
  $('#notice').hidden=false;
}
let toastTimer;
function toast(text) {
  clearTimeout(toastTimer);
  $('#toast').textContent=text;
  toastTimer=setTimeout(()=>$('#toast').textContent='',3000);
}
async function copy(text) {
  try {await navigator.clipboard.writeText(text);toast('Copied to clipboard')}
  catch {window.prompt('Copy this text',text)}
}
let profile=loadProfile(), setup=profile.setup, challenge=null;
let page='',spot=flagId('jp'),custom=false,customMs=1500,codeText='',hz=60;
let query='',filter=ALL,inspectReturn='',scrollBack=0,windowBack=0;
let round,review,frame=0,loadId=0;
const durations=[0,5000,3000,2000,1000,750,500,250,...ticks.map(flashId)];
function syncCustom() {
  custom=!durations.includes(setup.ms);
  if(custom) customMs=setup.ms;
}
syncCustom();
const logo=`<div class="brand"><svg width="37" height="30" viewBox="0 0 37 30" aria-hidden="true"><path fill="#355c79" d="M8 0H37L31 8H6ZM5 11H30L35 19H3Z"/><path fill="#b7654b" d="M2 22H11L9 29H0Z"/></svg>Flagline</div>`;
const icon=(name)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${
  {library:'<path d="M2 2h8v8H2zM14 2h8v8h-8zM2 14h8v8H2zM14 14h8v8h-8z"/>',
  trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5m-5 3v6m-5 0h10"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 2v2"/>',
  0:'<path d="M4 2v21M4 3h17l-5 6 5 6H4" fill="currentColor"/>',
  1:'<circle cx="12" cy="12" r="5" stroke-width="4"/>',
  arrow:'<path d="M2 12h19m-8-8 8 8-8 8"/>'}[name]} </svg>`;
function btn(action,label,cls='',on=null,disabled=false,extra='') {
  return `<button type="button" data-action="${action}" class="${cls}" ${on===null?'':`aria-pressed="${on}"`} ${disabled?'disabled':''} ${extra}>${label}</button>`;
}
const check=(action,label,on,cls='')=>btn(action,`<i aria-hidden="true"></i>${label}`,'check '+cls,on);
const back=()=>btn('home','Back to setup');
function screen(name,content,nav=back(),cls='') {
  const change=page!==name, focus=document.activeElement?.dataset?.action;
  page=name;
  main.className=cls;
  main.innerHTML=`<header>${logo}<nav>${nav}</nav></header>${content}`;
  if(change) window.scrollTo(0,0);
  else if(focus) main.querySelector(`[data-action="${focus}"]`)?.focus({preventScroll:true});
}
const choices=(name,items,value,cls='')=>`<div class="row equal ${cls}">${items.map((label,i)=>btn(name+':'+i,label,'',value===i)).join('')}</div>`;
const description=c=>[modeLabel(c.mode),groupLabel(c.groups),views[c.view],c.ms?exposure(c.ms):'Always visible'].join(' · ');
function poster() {
  return `<div class="sample">${img(spot,false)}</div>
  <div class="explore"><div><small>FLAG EXPLORER</small><strong class="${catalog[spot].name.length>21?'long':''}">${catalog[spot].name}</strong></div>
  ${btn('spot:-1',icon('arrow'),'circle prev',null,false,'aria-label="Previous flag"')}${btn('spot:1',icon('arrow'),'circle',null,false,'aria-label="Next flag"')}</div>`;
}
function levelFor(setup) {
  const c=effective(setup);
  return levels[presets.findIndex(p=>{
    const preset=effective({...p,mode:c.mode});
    return Object.keys(p).every(k=>c[k]===preset[k]);
  })]||'Custom';
}
function forecast() {
  const c=effective(setup), pool=members(c.groups), n=pool.length, count=Math.min(n,c.count??n);
  const values=pool.map(i=>limit(catalog[i],c)).sort((a,b)=>a-b);
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const low=sum(values.slice(0,count)), high=sum(values.slice(n-count));
  const level=levelFor(setup);
  const best=profile.records[keyFor(c)];
  const record=['Personal best · '+level,!best?'Finish a quiz to set a record':timeAttack(c)?`${best.correct} correct · ${best.points} pts`:
      `${best.points} pts · ${pct(best).toFixed(2)}% · ${duration(best.time)}`];
  return {n,count,level,record,possible:low===high?high:low+'–'+high};
}
const customInput=()=>`<div class="stepper time">${btn('adjust:-100','−','',null,false,'aria-label="Subtract 0.10 seconds"')}<input id="seconds" title="Seconds (0.10–30.00)" aria-label="Seconds" type="number" inputmode="decimal" min=".10" max="30" step=".01" value="${(setup.ms/1000).toFixed(2)}">${btn('adjust:100','+','',null,false,'aria-label="Add 0.10 seconds"')}</div>`;
function timingLabel() {
  const ms=setup.ms, add=bonus(ms);
  let hint=custom?'Seconds · 0.10–30.00':'';
  if(flash(ms)) {
    const plan=framePlan(ms,hz);
    hint=`≈ ${msLabel(plan.duration)} · ${plan.frames} ${plan.frames===1?'frame':'frames'}`;
  }
  return [hint,add?'+'+add+'% points':''].filter(Boolean).join(' · ');
}
function home() {
  cancelAnimationFrame(frame);
  loadId++;
  round=review=null;
  const s=setup, c=effective(s), m=s.mode;
  const {n,count,level,record,possible}=forecast();
  const navigation=btn('options','Favourites &amp; display')+btn('codes','Challenge codes')+
    scoresButton()+btn('library',icon('library')+'Flag library','plain')+btn('help',icon('help')+'How to play','plain');
  const left=`<section class="left"><div id="poster">${poster()}</div>
    <h3>Game mode</h3>${choices('mode',modes,modes.indexOf(modeName(m)),'solid modes')}
    <div class="spread modehint">${m<2?(m?'Choose the flag that matches the name.':'Choose the name that matches the flag.'):
      m<5?'Lives'+choices('lives',[1,2,3],m-2,'solid'):'Time limit'+choices('attack',['60 s','120 s'],m-5,'solid')}</div>
    <div class="hint"><b>${challenge?'Challenge ready':'Competitive'}</b>One guess per flag. Pausing makes the round unranked.</div></section>`;
  const max=Math.max(1,n), presetsCount=max>50?[10,25,50]:max>25?[5,10,25]:[3,5,10];
  const details=m===1?`<div class="hint reverse-info"><h2>Reverse quiz</h2>All six flags stay visible until you answer.</div>`:
    `<div class="spread"><h3>Flag view</h3></div>
    ${choices('view',views.map((v,i)=>icon(i)+v),s.view,'views')}
    <div class="spread"><h3><label for="exposure">Show flag for</label></h3><small id="timing">${timingLabel()}</small></div>
    <div class="row times"><select id="exposure">${durations.map(ms=>`<option value="${ms}" ${!custom&&s.ms===ms?'selected':''}>${exposure(ms)}</option>`).join('')}
      <option value="custom" ${custom?'selected':''}>Custom…</option></select>
      ${custom?customInput():'<small>Answers stay visible</small>'}</div>`;
  const countOptions=timeAttack(c)?'' : `<div class="spread"><h3>Number of flags</h3><small>${s.count>n?`${n} available · ${s.count} requested`:''}</small></div>
    <div class="row counts"><div class="stepper">${btn('step:-1','−','',null,count<=1,'aria-label="One fewer flag"')}<input type="number" id="count" aria-label="Number of flags" min="1" max="${max}" value="${count}" inputmode="numeric" ${n?'':'disabled'}>${btn('step:1','+','',null,count>=n,'aria-label="One more flag"')}</div>
    ${[...presetsCount,null].map(k=>btn('count:'+(k||0),k||'All','',s.count===k,!n)).join('')}</div>`;
  const summary=timeAttack(c)?`${level} · ${(m-4)*60} s<b>Get as many right as you can</b>`:
    `${level} · ${count} flag${count===1?'':'s'}<b>${possible} pts possible</b>`;
  const right=`<section class="right"><div class="spread difficulty"><h2>Difficulty</h2><div><small>${record[0]}</small><b>${record[1]}</b></div></div>
    ${choices('preset',levels,levels.indexOf(level),'solid')}
    <div class="spread"><h3>Categories</h3>${check('group:'+ALL,'Select all &nbsp;('+catalog.length+')',s.groups===ALL,'plain')}</div>
    <div class="groups">${categories.map(([bit,name])=>check('group:'+bit,`${name}<small>${members(bit).length}</small>`,(s.groups&bit)===bit)).join('')}</div>
    ${details}
    ${countOptions}
    <div class="launch"><div class="spread">${n?summary:'<span class="bad">Select at least one category to play.</span>'}</div>
    ${btn('start','Start quiz'+icon('arrow'),'primary start',null,!n)}</div></section>`;
  screen('home',`<div class="setup">${left}${right}</div>`,navigation,'home');
}
function update(changes,resetTime=false) {
  if(Object.keys(changes).some(k=>changes[k]!==setup[k])) challenge=null;
  setup=profile.setup={...setup,...changes};
  if(resetTime) syncCustom();
  saveProfile(profile);
  home();
}
