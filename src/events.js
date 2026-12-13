'use strict';
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const setCustom=ms=>{
  custom=true;
  customMs=clamp(Math.round(ms/10)*10,100,30000);
  update({ms:customMs});
};
const actions={
  scores:openScores,board:showBoard,results,removeScore,
  home,options,library,help,codes:()=>{if(challenge) codeText=encode(setup,challenge.seed);codes()},
  spot:i=>{spot=(spot+i+catalog.length)%catalog.length;$('#poster').innerHTML=poster();$('.circle'+(i<0?'.prev':':last-child')).focus({preventScroll:true})},
  style:i=>update({style:styles[i]}),
  mode:i=>{if(modeName(setup.mode)!==modes[i]) update({mode:[0,1,2,5][i]})},
  lives:i=>update({mode:i+2}),attack:i=>update({mode:i+5}),
  preset:i=>{
    const p=presets[i], m=setup.mode;
    const conflict=m===1 && (p.view || p.ms || p.tries!==1) || m>=2 && m<=4 && p.tries!==1;
    update({...p,mode:conflict?0:m},true);
  },
  group:bit=>update({groups:(setup.groups&bit)===bit?setup.groups&~bit:setup.groups|bit}),
  view:i=>update({view:i}),tries:i=>update({tries:i+1}),
  ms:ms=>update({ms},true),custom:()=>{setCustom(customMs);$('#seconds').focus();$('#seconds').select()},
  adjust:i=>setCustom(setup.ms+i), flash:()=>{flashMenu();measureRate()},flashTime:ms=>update({ms},true),
  step:i=>update({count:clamp(forecast().count+i,1,forecast().n)}),
  count:k=>update({count:k||null}),
  hud:i=>{
    profile.display[i]=!profile.display[i];
    saveProfile(profile);
    main.querySelector(`[data-action="hud:${i}"]`).setAttribute('aria-pressed',profile.display[i]);
  },
  use:i=>{challenge=null;update(profile.favorites[i].setup,true)},
  remove:i=>{profile.favorites.splice(i,1);saveProfile(profile);options()},
  generate:()=>{
    if(!setup.groups) {$('#feedback').textContent='Choose a category first.';return}
    codeText=encode(setup,randomSeed());
    $('#useCode input').value=codeText;
    $('#feedback').textContent='Select Use code below to play the same draw.';
    copy(codeText);
  },
  clear:()=>{challenge=null;codeText='';home()},
  filter:i=>{filter=i;library()},inspect,closeInspect,checksum:id=>copy(catalog[id].sha256),
  start:()=>start(),pause,resume:queueQuestion,confirm:confirmEnd,keep,answer,
  copyCode:()=>copy(round.code),
  practice:i=>start(practiceGroups()[i]),
  missed:()=>{review.missed=!review.missed;results()},
  sort:i=>{review.desc=review.sort===i?!review.desc:i>=2;review.sort=i;results()}
};
main.addEventListener('submit',e=>{
  e.preventDefault();
  const value=e.target.querySelector('input').value.trim();
  if(e.target.id==='saveScore') {
    saveScore(value);
  } else if(e.target.id==='favorite') {
    if(!setup.groups || !value || profile.favorites.some(f=>f.name===value)) {
      warn('Choose a category and enter a unique name.');
      return;
    }
    profile.favorites.push({name:value,setup:{...setup}});
    profile.favorites.sort((a,b)=>a.name.localeCompare(b.name));
    saveProfile(profile);
    options();
  } else if(e.target.id==='useCode') {
    try {
      challenge=parseCode(value);
      setup=profile.setup=challenge.setup;
      syncCustom();
      saveProfile(profile);
      home();
    } catch(err) {$('#feedback').textContent=err.message}
  }
});
main.addEventListener('input',e=>{
  const el=e.target;
  if(el.id==='search') {query=el.value;search()}
  if(el.id==='player') review.player=el.value;
  if(el.id==='boardSearch') {
    const term=fold(el.value);
    for(const b of main.querySelectorAll('.boardOption')) b.hidden=!fold(b.textContent).includes(term);
    $('#noBoards').hidden=!!main.querySelector('.boardOption:not([hidden])');
  }
  if(el.closest('#useCode')) codeText=el.value;
  if(el.dataset.select) {
    const id=Number(el.dataset.select);
    if(el.checked) review.selected.add(id); else review.selected.delete(id);
    const button=main.querySelector('[data-action="practice:0"]');
    button.textContent=`Selected (${review.selected.size})`;
    button.disabled=!review.selected.size;
  }
});
// Commit numeric edits without replacing a button between pointerdown and click.
let editPending=false;
main.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='scoreOrder') renderScores();
  if(!['count','seconds'].includes(el.id)) return;
  const value=el.valueAsNumber;
  if(Number.isFinite(value)) {
    const patch=el.id==='count'?{count:clamp(Math.round(value),1,catalog.length)}:
      {ms:customMs=clamp(Math.round(value*100)*10,100,30000)};
    if(Object.keys(patch).some(k=>patch[k]!==setup[k])) challenge=null;
    setup=profile.setup={...setup,...patch};
    saveProfile(profile);
  }
  if(!editPending) home();
  else {
    const refresh=()=>{if(page==='home' && main.contains(el)) home()};
    window.addEventListener('pointerup',()=>setTimeout(refresh,100),{once:true});
  }
});
window.addEventListener('pointerdown',e=>{
  editPending=!!e.target.closest('button');
  const button=e.target.closest('.answer');
  if(button && !button.disabled && e.isPrimary && e.button===0) {
    e.preventDefault();
    answer(Number(button.dataset.action.split(':')[1]));
  }
});
for(const event of ['pointerup','pointercancel']) window.addEventListener(event,()=>editPending=false);
main.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(!b || b.disabled || b.classList.contains('answer') && e.detail!==0) return;
  const [action,value]=b.dataset.action.split(':');
  actions[action](value===undefined?undefined:Number(value));
});
$('#notice').onclick=()=>$('#notice').hidden=true;
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.isComposing) return;
  const key=e.key, el=document.activeElement;
  if(el.matches('input:not([type=checkbox]),textarea,select')) {
    if(key==='Escape' || key==='Enter' && el.type==='number') {e.preventDefault();el.blur()}
    return;
  }
  if(e.repeat) {
    if(['Enter',' ','Escape','p','P','1','2','3','4','5','6'].includes(key)) e.preventDefault();
    return;
  }
  if(key==='Escape') {
    e.preventDefault();
    if(page==='confirm') keep();
    else if(page==='playing'||page==='paused') confirmEnd();
    else if(page==='inspect') closeInspect();
    else if(page==='scores' && $('.boardPicker[open]')) $('.boardPicker').open=false;
    else if(page==='scores' && review) results();
    else if(page!=='pending') home();
  } else if(key.toLowerCase()==='p' && ['paused','playing'].includes(page)) {
    e.preventDefault();
    if(page==='paused') queueQuestion(); else pause();
  } else if(page==='playing') {
    if(/^[1-6]$/.test(key)) {e.preventDefault();answer(Number(key)-1);return}
    if(el.matches('.answer') && (key==='Enter'||key===' ')) {
      e.preventDefault();
      answer(Number(el.dataset.action.split(':')[1]));
      return;
    }
    const buttons=[...document.querySelectorAll('.answer')];
    const stride=getComputedStyle($('.answers')).gridTemplateColumns.split(' ').length;
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-stride,ArrowDown:stride}[key];
    if(delta) {
      e.preventDefault();
      let i=buttons.indexOf(el);
      for(let k=0;k<6;k++) {
        i=i<0?0:(i+delta+6)%6;
        if(!buttons[i].disabled) {buttons[i].focus();return}
      }
      buttons.find(b=>!b.disabled)?.focus();
    }
  } else if(page==='home' && key==='Enter' && !el.matches('button,summary')) {e.preventDefault();start()}
});
measureRate();
home();
