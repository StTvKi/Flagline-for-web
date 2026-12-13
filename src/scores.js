'use strict';
// Keep optional named scores independent of automatic records and learning history.
const scoresKey='flagline.scores.v1.'+edition;
const scoresButton=()=>btn('scores',icon('trophy')+'High scores','plain blue');
let boards=[],boardIndex=0;
function validScore(s) {
  return dictionary(s) && typeof s.id==='string' && typeof s.name==='string' && !!s.name.trim() &&
    valid(s.setup) && s.setup.groups && s.setup.style!=='Adaptive' && !flash(s.setup.ms) &&
    positive(s.finished) && Number.isFinite(new Date(s.finished).getTime()) && positive(s.time) &&
    [s.points,s.limit,s.correct,s.seen,s.planned,s.streak].every(Number.isSafeInteger) &&
    s.limit>0 && s.points>=0 && s.points<=s.limit && s.planned>0 && s.planned<=catalog.length &&
    s.streak>=0 && s.streak<=s.correct && s.correct<=s.seen && s.seen<=s.planned;
}
function readScores() {
  try {
    const entries=JSON.parse(localStorage.getItem(scoresKey)??'[]');
    if(Array.isArray(entries) && entries.every(validScore)) return entries;
  } catch { /* Preserve unreadable data. */ }
  warn('Could not read high scores in this browser. Saved scores were left untouched.');
  return null;
}
function writeScores(entries) {
  try {
    localStorage.setItem(scoresKey,JSON.stringify(entries));
    return true;
  } catch {
    warn('Could not save high scores. Check available space and browser storage permissions.');
    return false;
  }
}
function scoreForm() {
  if(!round.eligible) return '<small>Unranked rounds do not count towards high scores.</small>';
  if(review.savedId) return `<div class="row savedScore">${icon('trophy')}<strong>Score saved for <bdi>${escapeHtml(review.player)}</bdi></strong></div>`;
  return `<form id="saveScore">
    <label for="player">${icon('trophy')}Player name</label>
    <input id="player" placeholder="Enter your name" autocomplete="off" maxlength="40" required value="${escapeHtml(review.player)}">
    <button class="primary">Save score</button>
  </form>`;
}
function saveScore(name) {
  if(!round.eligible || review.savedId) return;
  if(!name) {warn('Enter a player name.');$('#player').focus();return}
  const entries=readScores();
  if(!entries) return;
  const r=round;
  const entry={...review.score,id:randomSeed().toString(16),name,finished:review.finished,setup:r.c,
    correct:r.correct,seen:r.questions.length,planned:r.planned,streak:r.longest};
  entries.unshift(entry);
  if(!writeScores(entries)) return;
  review.savedId=entry.id;
  review.player=name;
  openScores(entries);
}
function removeScore(i) {
  const entry=boards[boardIndex].rows[i];
  if(!window.confirm(`Remove this score for ${entry.name}? Your personal best will be kept.`)) return;
  const entries=readScores();
  if(!entries) return;
  const next=entries.filter(s=>s.id!==entry.id);
  if(!writeScores(next)) return;
  if(review?.savedId===entry.id) review.savedId=null;
  openScores(next,keyFor(entry.setup));
}
function boardLabel(c) {
  const n=Math.min(c.count??Infinity,members(c.groups).length);
  const groups=categories.find(([bit])=>bit===c.groups)?.[1] ||
    categories.slice(0,5).filter(([bit])=>bit&c.groups).map(([,name])=>name).join(', ');
  return `<span><strong>${c.style} · ${modeLabel(c.mode)} · ${levelFor(c)} · ${n} flag${n===1?'':'s'}</strong>
    <small>${groups} · ${views[c.view]} · ${exposure(c.ms)} · ${c.tries} attempt${c.tries===1?'':'s'}</small></span>`;
}
function openScores(entries=readScores(),key=keyFor(round?.c??effective(setup))) {
  if(!entries) return;
  const groups=new Map();
  for(const entry of entries) {
    const k=keyFor(entry.setup);
    if(!groups.has(k)) groups.set(k,{setup:entry.setup,rows:[]});
    groups.get(k).rows.push(entry);
  }
  boards=[...groups.values()];
  showBoard(Math.max(0,[...groups.keys()].indexOf(key)));
}
function showBoard(i) {
  boardIndex=i;
  const nav=review?btn('results','Back to results'):back();
  const title=`<div class="spread wrap"><h1>High scores</h1><small>Saved in this browser</small></div>`;
  if(!boards.length) {
    screen('scores',`<section class="panel leaderboard">${title}
      <div class="emptyScores">${icon('trophy')}<h2>No scores yet</h2>
      <p>Finish a ranked quiz, enter your name and select Save score.</p>${nav}</div></section>`,nav);
    return;
  }
  const board=boards[i];
  board.rows.sort((a,b)=>beats(a,b)?-1:beats(b,a)?1:0);
  const rank=board.rows.findIndex(s=>s.id===review?.savedId);
  const picker=`<details class="boardPicker">
    <summary>${boardLabel(board.setup)}<b>Setups (${boards.length})</b></summary>
    ${boards.length>5?'<input type="search" id="boardSearch" aria-label="Search setups" placeholder="Search setups">':''}
    <div class="list">${boards.map((b,j)=>btn('board:'+j,boardLabel(b.setup)+`<b>${b.rows.length}</b>`,'boardOption',i===j)).join('')}
    <p id="noBoards" hidden>No matching setups</p></div></details>`;
  const count=board.rows.length;
  screen('scores',`<section class="panel leaderboard">${title}${picker}
    <div class="spread wrap"><h2>${rank<0?count+' score'+(count===1?'':'s'):'Your rank · '+(rank+1)+' of '+count}</h2>
      <label>Sort by <select id="scoreOrder">
        <option>Rank</option><option>Points</option><option>Correct</option><option>Fastest</option><option>Streak</option><option>Newest</option>
      </select></label></div>
    <div class="list" id="scoreList"></div>
    <small>Ranked by percentage of maximum points, then by shortest time. Correct answers are shown out of all planned flags. Streak shows the longest run of correct first guesses.</small>
    </section>`,nav);
  renderScores();
  if(rank>=0) $('.myScore').scrollIntoView({block:'nearest'});
}
const scoreDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
function renderScores() {
  const rows=boards[boardIndex].rows.map((s,i)=>({s,i}));
  const value=[()=>0,s=>s.points,s=>s.correct,s=>-s.time,s=>s.streak,s=>s.finished][$('#scoreOrder').selectedIndex];
  rows.sort((a,b)=>value(b.s)-value(a.s));
  const labels=['Rank','Player','% of max','Points','Correct','Time','Streak'];
  const header=`<div class="scoreGrid scoreHead">${labels.map(t=>`<small>${t}</small>`).join('')}</div>`;
  $('#scoreList').innerHTML=header+rows.map(({s,i})=>{
    const stats=[pct(s).toFixed(2)+'%',s.points+' / '+s.limit,s.correct+' / '+s.planned,duration(s.time),s.streak];
    return `<div class="scoreGrid scoreRow${s.id===review?.savedId?' myScore':''}">
      <b class="rank${i===0?' winner':''}">${i+1}</b>
      <div class="player"><strong><bdi>${escapeHtml(s.name)}</bdi></strong><small>${scoreDate.format(s.finished)}</small></div>
      ${stats.map((v,k)=>`<div><small class="narrow">${labels[k+2]}</small><strong>${v}</strong>${k===2&&s.seen<s.planned?`<small>${s.seen} seen</small>`:''}</div>`).join('')}
      ${btn('removeScore:'+i,'×','plain',null,false,`aria-label="Remove score at rank ${i+1}" title="Remove score"`)}
    </div>`;
  }).join('');
  $('#scoreList').scrollTop=0;
}
