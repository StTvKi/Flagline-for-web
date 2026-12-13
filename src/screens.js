'use strict';
function options() {
  screen('options',`<section class="panel"><h1>Favourites &amp; display</h1>
  <h2>During a quiz</h2><div class="prefs">${['Running time','Correct answers','Current streak','Minimal view'].map((label,i)=>check('hud:'+i,label,profile.display[i])).join('')}</div>
  <p>Minimal view hides optional stats and keyboard hints. The Time Attack clock stays visible.</p>
  <form id="favorite"><h2>Saved setups</h2><input placeholder="Name this setup" aria-label="Setup name" maxlength="30" required><button class="primary">Save current setup</button></form>
  <div class="list">${profile.favorites.map(({name,setup:s},i)=>`<div class="favorite"><div><strong>${escapeHtml(name)}</strong><small>${description(effective(s))}</small></div>${btn('use:'+i,'Use','primary')}${btn('remove:'+i,'Remove')}</div>`).join('')||'<p>Save a setup above to use it again.</p>'}</div>
  <p>Records and favourites stay in this browser on this device.</p></section>`);
}
function codes() {
  screen('codes',`<section class="panel codes"><h1>Challenge a friend</h1>
  <p>Same flags, order, choices and crops. Each player runs the quiz locally.</p>
  <div class="hint"><div><h2>Create from your setup</h2>${description(effective(setup))}<p>Flag library ${edition} · Quiz version 3</p></div>${btn('generate','Generate &amp; copy','primary')}</div>
  <h2>Play a shared challenge</h2><form id="useCode"><input aria-label="Challenge code" placeholder="Paste a Flagline code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="100" value="${escapeHtml(codeText)}" required><button class="primary">Use code</button></form>
  <p id="feedback" role="status"></p><p>Everyone, including the creator, needs to select Use code. Changing a quiz setting releases the fixed draw.</p>
  ${challenge?btn('clear','Clear challenge'):''}</section>`);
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
      if($('#timing')) $('#timing').textContent=timingLabel();
    }
  }
  requestAnimationFrame(sample);
}
function library() {
  screen('library',`<section class="panel library"><div class="spread"><h1>Flag library</h1>
  <input type="search" id="search" aria-label="Search by name" placeholder="Search by name" value="${escapeHtml(query)}"></div>
  <div class="filters">${check('filter:'+ALL,'All flags',filter===ALL)}
    ${categories.map(([bit,label])=>check('filter:'+bit,label,filter!==ALL && !!(filter&bit))).join('')}<small id="matches"></small></div>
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
function inspect(index) {
  inspectReturn=page;
  scrollBack=$('.list')?.scrollTop||0;
  windowBack=scrollY;
  const q=page==='results'?round.questions[index]:null;
  const id=q?.id??index, f=catalog[id];
  const u=q?.uv, c=round?.c;
  const outline=u&&u!==full?`<span class="outline" style="left:${u.x/36*100}%;top:${u.y/36*100}%;width:${u.w/36*100}%;height:${u.h/36*100}%"></span>`:'';
  const creditLine=escapeHtml(f.attribution).replace(/\[([^\]]+)\]\((https:\/\/creativecommons.org\/[^)]+)\)/g,(_,name,url)=>link(url,name));
  const credit=f.credit==='Flagpedia'?link('https://flagpedia.net/about','Flagpedia · Public domain'):
    f.licence.startsWith('CC ')?creditLine:creditLine+' · '+escapeHtml(f.licence);
  screen('inspect',`<section class="panel inspect"><h1>${f.name}</h1>
  <div class="mat"><div class="original" style="--ratio:${f.ratio}">${img(id,false)}${outline}</div></div>
  ${q?`<strong class="${q.correct?'good':'bad'}">Your answer · ${catalog[q.pick].name}</strong>
  <p>${groupLabel(f.group)} · ${f.base} base × ${multiplier(c.view)} × ${100+bonus(c.ms)}% display ≈ ${q.limit} possible</p>
  <strong>${seconds(q.time)} · ${q.correct?(100*speed(q.time)).toFixed(1)+'% speed credit':'Incorrect'} · ${q.points} pts</strong>`:
  `<strong>${groupLabel(f.group)} · ${f.base} base points</strong>`}
  <p>${f.status} · ${f.variant} · ${f.ratio.toFixed(4)} ∶ 1</p>
  <p>${f.notes} File checked ${f.verified}</p>
  ${btn('checksum:'+id,`SHA-256 &nbsp; ${f.sha256.slice(0,16)}… · Copy checksum`,'plain',null,false,`title="${f.sha256}"`)}
  <p>${credit} · ${link(f.source,'View source ↗')}</p>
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
      ['Pick a difficulty','Easy shows 10 full flags. Medium adds territories and islands with 25 flags at 2 seconds each. Hard draws 50 flags across all categories at 0.5 seconds each. Extreme uses tiny crops at 0.25 seconds across the full library.'],
      ['Give one answer','Tap a choice, press 1–6 or use the arrow keys and Enter. Classic asks for a name. Reverse asks for a flag and keeps all six flags visible.'],
      ['Play against a limit','Survival costs one life per error. In Time Attack, the clock replaces the preset flag count. Get as many right as you can in 60 or 120 seconds. Flags reshuffle if you finish the set.'],
      ['Choose a display time','Only the flag disappears. The answer choices stay visible. At 100 ms or less the browser estimates the nearest whole number of frames, at least one. All display times qualify for records.'],
      ['Pause and resume','Press P or Pause to hide the flag and freeze both clocks. Pausing or leaving the quiz makes the round unranked.'],
      ['Challenge a friend','Generate a code and select Use code on each device for the same questions, crops and choices. Changing settings releases the challenge.']
    ],[
      ['Time Attack','The player with the most correct answers wins. Points break ties. Only flags you answered count towards accuracy.'],
      ['Other modes','Performance is points earned divided by the full planned maximum, including unseen flags in Survival. The shorter time wins an exact tie.'],
      ['Base points',categories.map(([,name,base])=>name+' '+base).join(' · ')+'. Full flags use the base value. Tiny crops multiply it by 2.2.'],
      ['Display bonus','Shorter display times add up to 50% to the maximum. The setup shows the bonus for your chosen time. The maximum is rounded to the nearest point per flag.'],
      ['Answer speed','A correct answer within one second earns full points. After that, speed credit gradually drops towards 75%. Each answer is rounded to the nearest point. A wrong answer earns zero. Loading, countdowns and pauses are excluded.'],
      ['Records and review','Personal bests are automatic. Enter a name and choose Save score for the local leaderboard. Open a row to see its points or practise missed, slow or selected flags. Practice is unranked.']
    ]
  ];
  screen('help',`<section class="panel"><div class="spread wrap"><h1>How to play</h1>${choices('help',['Getting started','Scoring &amp; records'],tab,'solid')}</div>
    <ol>${rows[tab].map(([title,text])=>`<li><h3>${title}</h3>${text}</li>`).join('')}</ol>
    <details><summary>About Flagline · Credits &amp; licences</summary><p>Web edition based on Flagline 0.6.1. The ${catalog.length} designs are included for learning. Categories make no claim about political recognition. See each entry in the Flag library for its source and attribution.</p><pre>${escapeHtml(notices)}</pre></details></section>`);
}
