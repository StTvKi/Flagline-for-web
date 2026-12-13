'use strict';
function options() {
  screen('options',`<section class="panel"><h1>Favourites &amp; display</h1>
  <h2>During a quiz</h2><div class="prefs">${['Running time','Correct answers','Current streak','Minimal view'].map((label,i)=>check('hud:'+i,label,profile.display[i])).join('')}</div>
  <p>Minimal view hides optional stats and keyboard hints. The Time Attack clock stays visible.</p>
  <form id="favorite"><h2>Saved setups</h2><input placeholder="Name this setup" aria-label="Setup name" maxlength="30" required><button class="primary">Save current setup</button></form>
  <div class="list">${profile.favorites.map(({name,setup:s},i)=>`<div class="favorite"><div><strong>${escapeHtml(name)}</strong><small>${s.style} · ${description(effective(s))}</small></div>${btn('use:'+i,'Use','primary')}${btn('remove:'+i,'Remove')}</div>`).join('')||'<p>Save a setup above to use it again.</p>'}</div>
  <p>Records, favourites and learning history stay in this browser on this device.</p></section>`);
}
function codes() {
  screen('codes',`<section class="panel codes"><h1>Challenge a friend</h1>
  <p>Same flags, order, choices and crops. Each player runs the quiz locally in Competitive.</p>
  <div class="hint"><div><h2>Create from your setup</h2>${description(effective(setup))}<p>Flag library ${edition} · Quiz version ${flash(setup.ms)?2:1}</p></div>${btn('generate','Generate &amp; copy','primary')}</div>
  <h2>Play a shared challenge</h2><form id="useCode"><input aria-label="Challenge code" placeholder="Paste a Flagline code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="100" value="${escapeHtml(codeText)}" required><button class="primary">Use code</button></form>
  <p id="feedback" role="status"></p><p>Everyone, including the creator, needs to select Use code. Changing a quiz setting releases the fixed draw.</p>
  ${challenge?btn('clear','Clear challenge'):''}</section>`);
}
function flashMenu() {
  screen('flash',`<section class="panel"><div class="spread"><h1>Flash duration</h1><b id="rate">${rateMeasured?'≈ '+hz+' Hz':'Measuring…'}</b></div>
    <p>Choose a brief glimpse. The six answers stay visible after the flag disappears.</p>
    <div class="flashRow"><small>Requested</small><small>Frames</small><small>Display target</small><small>Record eligibility</small></div>
    ${ticks.map(n=>{
      const ms=flashId(n),p=framePlan(ms,hz);
      return btn('flashTime:'+ms,`<strong>${exposure(ms)}</strong><span>${p.short?'—':p.frames}</span><span>${p.short?'Unavailable':msLabel(p.duration)}</span><span>${p.short?'Needs '+(240/n)+' Hz':'Unranked'}</span>`,'flashRow',setup.ms===ms,p.short);
    }).join('')}
    <p>83.33 ms fits 60, 120, 144 and 240 Hz. This browser can estimate frame intervals, but cannot confirm when a frame reached the screen. Flash rounds are unranked.</p></section>`);
}
function measureRate() {
  const samples=[];
  let last=0;
  function sample(stamp) {
    if(last && stamp>last) samples.push(stamp-last);
    last=stamp;
    if(samples.length<30) requestAnimationFrame(sample);
    else {
      hz=Math.min(500,Math.max(15,Math.round(1000/samples.sort((a,b)=>a-b)[15])));
      rateMeasured=true;
      if(page==='flash') flashMenu();
    }
  }
  requestAnimationFrame(sample);
}
function library() {
  screen('library',`<section class="panel library"><div class="spread"><h1>Flag library</h1>
  <input type="search" id="search" aria-label="Search by name" placeholder="Search by name" value="${escapeHtml(query)}"></div>
  <div class="filters solid">${categories.map(([bit,label])=>btn('filter:'+bit,label,'',filter===bit)).join('')}<small id="matches"></small></div>
  <div class="list" id="flags"></div></section>`);
  search();
}
function search() {
  const term=fold(query);
  const found=catalog.filter(f=>f.group&filter && f.search.some(s=>s.includes(term)));
  found.sort((a,b)=>Number(b.search.includes(term))-Number(a.search.includes(term)) || a.name.localeCompare(b.name,'en'));
  $('#matches').textContent=found.length+(found.length===1?' flag':' flags');
  $('#flags').innerHTML=found.map(f=>btn('inspect:'+f.id,`<img loading="lazy" alt="" src="${photo(f,true)}"><strong>${f.name}</strong><small>${f.variant}</small>`,'entry')).join('')||'<p>No matching flags</p>';
  $('#flags').scrollTop=0;
}
const link=(href,text)=>`<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${text}</a>`;
function inspect(id) {
  inspectReturn=page;
  scrollBack=$('.list')?.scrollTop||0;
  windowBack=scrollY;
  const f=catalog[id],q=page==='results'?round.questions.find(q=>q.id===id):null;
  const u=q?.uv, c=round?.c;
  const outline=u&&u!==full?`<span class="outline" style="left:${u.x/36*100}%;top:${u.y/36*100}%;width:${u.w/36*100}%;height:${u.h/36*100}%"></span>`:'';
  const creditLine=escapeHtml(f.attribution).replace(/\[([^\]]+)\]\((https:\/\/creativecommons.org\/[^)]+)\)/g,(_,name,url)=>link(url,name));
  screen('inspect',`<section class="panel inspect"><h1>${f.name}</h1>
  <div class="original" style="--ratio:${f.ratio}">${img(id,false)}${outline}</div>
  ${q?`<div>${q.picks.map((guess,i)=>`<strong class="${guess===id?'good':'bad'}">Guess ${i+1} &nbsp; ${catalog[guess].name}</strong>`).join('')||'Time expired'}</div>
  <p>${groupLabel(f.group)} · ${f.base} base × ${multiplier(c.view)/100} × ${allowance(c.tries)}% allowance × ${100+bonus(c.ms)}% display = ${q.limit} possible</p>
  <strong>${credit(q)}% guess credit · ${seconds(q.time)} · ${(100*speed(q.time)).toFixed(1)}% time credit · ${q.points} pts</strong>`:
  `<strong>${groupLabel(f.group)} · ${f.base} base points</strong>`}
  <p>${f.status} · ${f.variant} · ${f.ratio.toFixed(4)} ∶ 1</p>
  <p>${f.notes} · File checked ${f.verified}</p>
  ${btn('checksum:'+id,`SHA-256 &nbsp; ${f.sha256.slice(0,16)}… · Copy checksum`,'plain',null,false,`title="${f.sha256}"`)}
  <p>${creditLine} · ${link(f.source,'View source ↗')}</p>
  <small>Artwork is scaled for display and cropped during play. Adaptations of CC BY-SA images retain the same licence and version.</small>
  </section>`,btn('closeInspect','Back to '+inspectReturn));
}
function closeInspect() {
  if(inspectReturn==='library') library(); else results();
  $('.list').scrollTop=scrollBack;
  window.scrollTo(0,windowBack);
}
function help(tab=0) {
  const rows=[
    [
      ['Play your first quiz','Choose Casual, Classic and Easy, then Start quiz. After the countdown, tap an answer, press 1–6 or use the arrow keys and Enter.'],
      ['Choose what to see','Mix categories and choose a count or All. Full flags allow one guess. Crops allow up to three. Timed views hide only the flag. Retries keep both timers running.'],
      ['Try another mode','Reverse shows a name and six complete flags. Survival costs one life per error. Time Attack ends after 60 or 120 seconds, or when you finish the draw.'],
      ['Pause and resume','Press Pause or P to hide the question and freeze both clocks. Switching tabs also pauses. Any pause in Competitive rules out a record.'],
      ['Play a shared challenge','In Challenge codes, choose Generate & copy. Everyone selects Use code for the same questions, crops and choices. Editing settings releases the challenge.'],
      ['Learn from your results','Open a result to see your guesses. Practise misses, wrong first guesses, the slowest 20% or a selection. Adaptive prioritises difficult and overdue flags.']
    ],[
      ['Performance decides records','Performance is points earned divided by the full planned maximum, including unseen flags in Survival and Time Attack. The shorter time wins an exact tie.'],
      ['Base points','States earn 100, territories 125, islands 135, regions 140 and disputed or historic flags 150. Full flags pay ×1, close-ups ×1.6 and tiny crops ×2.2.'],
      ['Attempts and guesses','Allowing one, two or three attempts sets the maximum to 100%, 90% or 80%. A correct guess retains 100%, 55% or 30% respectively. A miss earns zero.'],
      ['Speed and memory','Full credit lasts one second. Up to 25% then fades with time. Short displays add up to 40%. Loading, countdown and pauses are excluded.'],
      ['Reading results','Points are rounded per flag. Streaks count consecutive first-try hits. Accuracy and first attempts use the flags you actually saw.'],
      ['High scores','After a ranked quiz, enter a name and select Save score. Open High scores and select Setups to compare players with the same settings. Each setup also keeps an automatic personal best in this browser. Practice, Adaptive, Flash and paused Competitive rounds are unranked.']
    ]
  ];
  screen('help',`<section class="panel"><div class="spread wrap"><h1>How to play</h1>${choices('help',['Getting started','Scoring &amp; records'],tab,'solid')}</div>
    <ol>${rows[tab].map(([title,text])=>`<li><h3>${title}</h3>${text}</li>`).join('')}</ol>
    <details><summary>About Flagline · Credits &amp; licences</summary><p>Web edition based on Flagline 0.6.1. The 299 designs are included for learning. Categories make no claim about political recognition. See each entry in the Flag library for its source and attribution.</p><pre>${escapeHtml(notices)}</pre></details></section>`);
}
