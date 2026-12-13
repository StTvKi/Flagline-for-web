'use strict';
let until=0,confirmPaused=false;
async function start(practice=null) {
  if(!setup.groups) return;
  const token=++loadId;
  const s={...setup}, c=effective(s);
  if(practice) {
    c.style='Casual';
    if(c.mode!==1) c.mode=0;
  } else if(c.style==='Adaptive') practice=study(c,profile.history,new Rng(randomSeed()));
  const seed=(!practice && challenge)?challenge.seed:randomSeed();
  const code=c.style==='Competitive'?encode(s,seed):null;
  screen('loading','<section class="center"><h1>Preparing flags…</h1></section>',btn('home','Cancel'),'game');
  await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
  if(token!==loadId) return;
  const questions=draw(c,seed,practice);
  if(!questions.length) {home();warn('No suitable questions. Choose another category.');return}
  const ids=[...new Set(questions.flatMap(q=>c.mode===1?q.choices:[q.id]))];
  const images=new Map();
  async function prepare() {
    while(ids.length && token===loadId) {
      const id=ids.pop(),image=new Image();
      image.src=photo(catalog[id]);
      await image.decode();
      images.set(id,image);
    }
  }
  try {await Promise.all(Array.from({length:6},prepare))}
  catch {
    if(token===loadId) {home();warn('Could not decode the flag images. Try a shorter quiz.')}
    return;
  }
  if(token!==loadId) return;
  round=new Round(c,questions,!!practice,code,hz);
  round.images=images;
  review=null;
  screen('countdown',`<section class="center"><h1>Get ready</h1><div id="counter">3</div>
    <h2>${questions.length} ${questions.length===1?'flag':'flags'} &nbsp;/&nbsp; ${groupLabel(c.groups)} &nbsp;/&nbsp; ${modeLabel(c.mode)} &nbsp;/&nbsp; ${exposure(c.ms)}</h2>
    <p>Tap an answer or use keys 1–6</p>${round.frames?`<b>≈ ${hz} Hz · ${round.frames} ${round.frames===1?'frame':'frames'} · Unranked</b>`:''}</section>`,btn('home','Cancel'),'game');
  until=performance.now()+3000;
  frame=requestAnimationFrame(tick);
}
function paintFlag(canvas,id,u=full) {
  const image=round.images.get(id), w=image.naturalWidth/GRID,h=image.naturalHeight/GRID;
  const scale=Math.min(2,Math.max(1,600/(w*u.w)));
  canvas.width=Math.round(w*u.w*scale);
  canvas.height=Math.round(h*u.h*scale);
  const context=canvas.getContext('2d');
  context.drawImage(image,w*u.x,h*u.y,w*u.w,h*u.h,0,0,canvas.width,canvas.height);
  if(catalog[id].code!=='np') {
    context.strokeStyle='rgba(0,0,0,.10)';
    context.lineWidth=2;
    context.strokeRect(0,0,canvas.width,canvas.height);
  }
}
const endButton=()=>btn('confirm','End quiz');
function renderQuestion() {
  const r=round,q=r.current,c=r.c, reverse=c.mode===1, minimal=profile.display[3];
  const left=c.tries-q.picks.length;
  const view=reverse?'Reverse':views[c.view]+(c.view?` · ${left} ${left===1?'attempt':'attempts'} left`:'');
  const prompt=reverse?`<h1>${catalog[q.id].name}</h1>`:`<canvas aria-label="Flag to identify"></canvas><div id="hidden" hidden><h1>Flag hidden</h1>Choose your answer from memory.</div>`;
  const answers=q.choices.map((id,i)=>{
    const off=q.picks.includes(id);
    return btn('answer:'+i,`<span class="key">${off?'×':i+1}</span>${reverse?'<canvas></canvas>':`<span class="name">${catalog[id].name}</span>`}`,'answer',null,off);
  }).join('');
  screen('playing',`<section class="play ${reverse?'reverse':''}">
    ${minimal?'':`<div class="spread status"><strong>Flag ${r.index+1} of ${r.planned}</strong><b>${r.points} pts</b><span class="${q.picks.length?'bad':''}">${view}</span></div>`}
    <div class="progress"><div style="width:${100*(r.index+1)/r.planned}%"></div></div>
    <div class="prompt">${prompt}</div><div class="answers">${answers}</div>
    ${minimal?'':'<small class="keys">Click or press 1–6 &nbsp; · &nbsp; Arrow keys and Enter to select &nbsp; · &nbsp; P to pause</small>'}
    </section>`,`<span id="hud"></span>${btn('pause','Pause')}${endButton()}`,'game');
  if(reverse) document.querySelectorAll('.answer canvas').forEach((canvas,i)=>paintFlag(canvas,q.choices[i]));
  else paintFlag($('.prompt canvas'),q.id,q.uv);
  fitNames();
}
function fitNames() {
  if(page!=='playing') return;
  for(const label of document.querySelectorAll('.name,.prompt h1')) {
    label.style.fontSize='';
    let size=parseFloat(getComputedStyle(label).fontSize);
    while(size>10 && (label.scrollHeight>label.parentElement.clientHeight-6 || label.scrollWidth>label.clientWidth)) {
      label.style.fontSize=--size+'px';
    }
  }
}
function clocks(now) {
  const r=round, total=r.total+r.elapsed(now), [clock,correct,streak,minimal]=profile.display;
  const labels=[];
  if(isFinite(r.cap)) labels.push(((r.cap-total)/1000).toFixed(1)+' s left');
  if(isFinite(r.lives)) labels.push('Lives '+r.lives);
  if(!minimal) {
    if(clock) labels.push((total/1000).toFixed(2)+' s');
    if(correct) labels.push(r.correct+' correct');
    if(streak) labels.push(r.streak+' streak');
  }
  const hud=$('#hud'), text=labels.join(' · ');
  if(hud.textContent!==text) hud.textContent=text;
  if(r.hidden(now) && $('#hidden')?.hidden) {
    $('.prompt canvas').hidden=true;
    $('#hidden').hidden=false;
  }
}
function prepareFlash() {
  // Prepare the canvas, labels and HUD behind a cover. Give the browser a
  // full frame to finish this work before revealing the question and timing it.
  const play=$('.play');
  play.classList.add('flash');
  play.setAttribute('inert','');
  page='pending';
  clocks(performance.now());
  frame=requestAnimationFrame(()=>{
    frame=requestAnimationFrame(stamp=>{
      if(page!=='pending') return;
      if(document.hidden || !document.hasFocus()) {pause();return}
      play.removeAttribute('inert');
      page='playing';
      tick(stamp);
    });
  });
}
function tick(stamp) {
  const now=performance.now();
  if(page==='countdown' && now<until) {
    const text=String(Math.ceil((until-now)/1000));
    if($('#counter').textContent!==text) $('#counter').textContent=text;
  } else if(page==='countdown' || page==='pending') {
    if(document.hidden || !document.hasFocus()) {pause();return}
    renderQuestion();
    if(round.frames && round.start===null && !round.hidden(now)) {
      prepareFlash();
      return;
    }
  }
  if(page==='playing' || page==='confirm' && !confirmPaused) {
    if(round.expire(now)) {finish();return}
    round.paint(performance.now(),stamp);
    if(page==='playing') clocks(performance.now());
  } else if(page!=='countdown') return;
  frame=requestAnimationFrame(tick);
}
function queueQuestion() {
  cancelAnimationFrame(frame);
  page='pending';
  main.replaceChildren();
  frame=requestAnimationFrame(tick);
}
function answer(slot) {
  if(page!=='playing') return;
  const result=round.answer(slot,performance.now());
  if(result==='done') finish();
  else if(result==='next') queueQuestion();
  else if(result==='retry') {
    renderQuestion();
    clocks(performance.now());
  }
}
function pause() {
  if(!round || !['playing','pending','confirm','countdown'].includes(page)) return;
  cancelAnimationFrame(frame);
  const now=performance.now();
  if(round.expire(now)) {finish();return}
  round.pause(now);
  screen('paused',`<section class="center"><div class="pauseIcon"><i></i><i></i></div><h1>Quiz paused</h1>
  <p>Your time and the remaining flag display are frozen.</p>${btn('resume','Resume','primary')}
  ${round.c.style==='Competitive'?'<strong class="bad">Paused competition · This round is now unranked.</strong>':''}</section>`,endButton(),'game');
}
function confirmEnd() {
  confirmPaused=page==='paused';
  screen('confirm',`<section class="center"><h1>End this quiz?</h1>
  <p>Progress will be lost. ${confirmPaused?'':'The timer is still running.'}</p>
  <div class="row">${btn('keep',confirmPaused?'Go back':'Keep playing','primary')}${btn('home','End quiz')}</div></section>`,'','game');
}
function keep() {if(confirmPaused) pause();else queueQuestion()}
function focusLost() {
  if(page==='playing'||page==='pending'||page==='confirm'&&!confirmPaused) pause();
}
window.addEventListener('blur',focusLost);
window.addEventListener('pagehide',focusLost);
document.addEventListener('visibilitychange',()=>{if(document.hidden) focusLost()});
window.addEventListener('resize',fitNames);

