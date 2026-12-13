// Smoke-test the standalone file in an isolated, headless Chromium profile.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'flagline-check-'));
const chrome=spawn(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',[
  '--headless=new','--disable-background-networking','--no-first-run','--no-default-browser-check',
  '--remote-debugging-pipe','--user-data-dir='+temp,'about:blank'
],{stdio:['ignore','ignore','pipe','pipe','pipe']});
let serial=0,buffer='',sessionId,errors=[];
const requests=new Map();
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
chrome.stderr.on('data',d=>{if(String(d).includes('FATAL')) console.error(String(d))});
chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
  buffer+=chunk;
  const messages=buffer.split('\0');
  buffer=messages.pop();
  for(const message of messages) {
    const m=JSON.parse(message);
    if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description);
    if(m.id) {requests.get(m.id)(m);requests.delete(m.id)}
  }
});
function call(method,params={}) {
  return new Promise((resolve,reject)=>{
    const id=++serial;
    requests.set(id,m=>m.error?reject(Error(m.error.message)):resolve(m.result));
    chrome.stdio[3].write(JSON.stringify({id,sessionId,method,params})+'\0');
  });
}
async function js(expression) {
  const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description);
  return r.result.value;
}
const click=action=>js(`document.querySelector('[data-action="${action}"]').click()`);
const key=(key,extra={})=>call('Input.dispatchKeyEvent',{type:'keyDown',key,...extra});
const size=(width,height,mobile=false)=>call('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:1});
async function shot(name) {
  if(!process.env.SHOTS) return;
  const {data}=await call('Page.captureScreenshot',{captureBeyondViewport:true});
  fs.writeFileSync(path.join(process.env.SHOTS,name+'.png'),Buffer.from(data,'base64'));
}
async function wait(selector) {
  for(let i=0;i<120;i++) {
    if(await js(`!!document.querySelector('${selector}')`)) return;
    await pause(60);
  }
  throw Error('Timeout waiting for '+selector+' '+errors);
}
const bounds=()=>js(`[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,...Array.from(document.querySelectorAll('button,.name,.prompt')).filter(b=>b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2).map(b=>b.innerText)]`);
async function test() {
  const {targetId}=await call('Target.createTarget',{url:'about:blank'});
  sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Page.navigate',{url:pathToFileURL(path.resolve(__dirname,'../index.html')).href});
  await wait('.setup');
  const exposure=value=>js(`{const field=document.querySelector('#exposure');field.value='${value}';field.dispatchEvent(new Event('change',{bubbles:true}))}`);
  assert.doesNotMatch(await js("document.body.innerText"),/Play style|Adaptive|Casual|Close-up|All extras|Attempts|Flash/i);
  assert.equal(await js("document.querySelectorAll('.groups button').length"),6);
  assert.equal(await js("document.querySelectorAll('.views button').length"),2);
  const screens=[[1050,730],[800,610],[1440,900],[390,844,true],[320,568,true],[844,390,true]];
  for(const s of screens) {
    await size(...s);await pause(80);
    console.log('Setup',await bounds());
    await shot('home'+s[0]);
    assert(await js("document.documentElement.scrollWidth<=innerWidth"));
    if(!s[2]) assert(await js("document.documentElement.scrollHeight<=innerHeight"));
    if(s[0]===390 || s[0]===844) {
      await js("window.scrollTo(0,document.documentElement.scrollHeight)");
      await shot("controls"+s[0]);
      await js('window.scrollTo(0,0)');
    }
  }
  await size(390,844,true);
  await click('preset:2');
  assert.equal(await js("document.querySelector('#exposure').value"),'500');
  assert.equal(await js("document.querySelector('#count').value"),'50');
  await click('mode:1');await click('preset:3');
  assert(await js("!!document.querySelector('.reverse-info') && !document.querySelector('#exposure')"));
  assert.match(await js("document.querySelector('.launch').innerText"),/Extreme · 347 flags/);
  await click('mode:0');await click('preset:0');
  await click('help');await click('help:1');
  assert.match(await js("document.querySelector('ol').innerText"),/U.S. states 140/);
  await click('home');
  await click('scores');
  await wait('.emptyScores');
  await click('home');
  await click('library');
  await click('filter:4');
  assert.equal(await js("document.querySelector('#matches').textContent"),'50 flags');
  // Exercise the offscreen state previews as well as the ones in the viewport.
  await js("Promise.all(Array.from(document.querySelectorAll('#flags img'),img=>{img.loading='eager';return img.decode()})).then(()=>true)");
  assert.equal(await js("getComputedStyle(document.querySelector('#flags img')).backgroundColor"),'rgba(0, 0, 0, 0)');
  await shot('states');
  await js("document.querySelector('.entry').click()");
  assert.match(await js("document.querySelector('.inspect').innerText"),/Public domain/);
  await click('closeInspect');
  await click('filter:8');
  assert.equal(await js("document.querySelector('#matches').textContent"),'94 flags');
  await click('filter:63');
  assert.equal(await js("document.querySelector('#matches').textContent"),'347 flags');
  await js(`const search=document.querySelector('#search'); search.value='Sao Tome';search.dispatchEvent(new Event('input',{bubbles:true}))`);
  assert.match(await js(`document.querySelector('#flags').innerText`),/São Tomé/);
  await js(`document.querySelector('.entry').click()`);
  await shot('inspect');
  await click('closeInspect');await click('home');
  await click('options');
  await js(`document.querySelector('#favorite input').value='My setup';document.querySelector('#favorite').requestSubmit()`);
  await click('hud:0');await click('use:0');
  await click('codes');
  await js(`document.querySelector('#useCode input').value='FL3-D413FEBD-KZ800-00M0Z-XQ5TK-1V58CGG';document.querySelector('#useCode').requestSubmit()`);
  assert.match(await js('document.body.innerText'),/Challenge ready/);
  await click('start');await wait('.answer');
  await shot('phone');
  await key('1',{autoRepeat:true});
  assert.match(await js('document.body.innerText'),/Flag 1 of 10/);
  await key('4');await wait('.answer');
  assert.match(await js('document.body.innerText'),/Flag 2 of 10/);
  await js("window.dispatchEvent(new Event('blur'))");
  assert.equal(await js("document.querySelectorAll('.answer').length"),0);
  await click('resume');await wait('.answer');
  await click('confirm');await click('keep');await wait('.answer');
  for(const s of screens) {
    await size(...s);await pause(80);
    console.log('Quiz',await bounds());
    await shot('play'+s[0]);
    assert.deepEqual(await bounds(),[s[0],s[1],s[0],s[1]]);
    await js("document.querySelectorAll('.name').forEach(n=>n.textContent='South Georgia and the South Sandwich Islands');window.dispatchEvent(new Event('resize'))");
    assert.deepEqual(await bounds(),[s[0],s[1],s[0],s[1]]);
    if(s[0]===320) await shot('longnames');
  }
  await size(390,844,true);
  for(let i=0;i<9;i++) {await wait('.answer');await key('1')}
  await wait('.results');
  assert.match(await js('document.body.innerText'),/Paused · Unranked/);
  assert.equal(await js("getComputedStyle(document.querySelector('#review img')).backgroundColor"),'rgba(0, 0, 0, 0)');
  assert(await js("!document.querySelector('#saveScore')"));
  await shot('results');await click('sort:4');await click('missed');
  await js("document.querySelector('.reviewRow label input').click()");
  await click('practice:0');await wait('.answer');await key('1');
  await wait('.results');
  assert.match(await js('document.body.innerText'),/Practice complete/);
  assert(await js("!document.querySelector('#saveScore')"));
  await click('home');await click('mode:1');await click('count:10');await click('start');
  await wait('.reverse');
  for(const s of screens) {
    await size(...s);await pause(80);console.log('Reverse',await bounds());await shot('reverse'+s[0]);
    assert.equal(await js("document.querySelectorAll('.answer canvas').length"),6);
  }
  await key('Escape');await click('home');
  await size(390,844,true);
  await click('mode:0');
  await click('preset:3');await click('start');await wait('.answer');
  assert.match(await js('document.body.innerText'),/Flag 1 of 347/);
  await pause(350);
  await wait('#hidden:not([hidden])');
  await call('Emulation.setTouchEmulationEnabled',{enabled:true});
  const {x,y}=await js("const box=document.querySelector('.answer').getBoundingClientRect();({x:box.x+25,y:box.y+25})");
  await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await pause(90);
  assert.match(await js('document.body.innerText'),/Flag 2 of 347/);
  await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await pause(100);
  assert.match(await js('document.body.innerText'),/Flag 2 of 347/);
  await key('Escape');await click('home');
  await click('preset:0');await exposure('custom');
  await js("const num=document.querySelector('#seconds');num.value='1.28';num.dispatchEvent(new Event('change',{bubbles:true}))");
  assert.equal(await js("document.querySelector('#seconds').value"),'1.28');
  await exposure(83);
  assert.match(await js("document.querySelector('#timing').textContent"),/frame/);
  await shot('shortTime');
  await exposure(4);
  // Make drawing each flag take longer than one refresh. Observe the cover,
  // the exposed canvas and the memory prompt on consecutive browser updates.
  await js(`window.flashTest=(async()=>{
    const proto=CanvasRenderingContext2D.prototype, draw=proto.drawImage;
    proto.drawImage=function(...args) {
      draw.apply(this,args);
      const end=performance.now()+25;
      while(performance.now()<end) {}
    };
    const frames=[];
    const grey=getComputedStyle(document.querySelector('.sample')).backgroundColor;
    let covered=false, visible=0, interrupted=false;
    try {
      while(frames.length<10) {
        await new Promise(requestAnimationFrame);
        const canvas=document.querySelector('.prompt canvas');
        if(!canvas) continue;
        const play=canvas.closest('.play');
        const prompt=canvas.closest('.prompt');
        const field=getComputedStyle(prompt),cover=getComputedStyle(prompt,'::after');
        if(field.backgroundColor!==grey || cover.backgroundColor!==grey)
          throw Error('The grey field must stay visible before, during and after the flash');
        const masked=cover.content!=='none' && cover.opacity==='1' && play.hasAttribute('inert');
        if(masked && !interrupted) {
          interrupted=true;
          window.dispatchEvent(new Event('blur'));
          for(let i=0;i<3;i++) await new Promise(requestAnimationFrame);
          document.querySelector('[data-action="resume"]').click();
        } else if(masked) covered=true;
        else if(!canvas.hidden && canvas.clientHeight) visible++;
        else if(canvas.hidden) {
          frames.push({covered,visible});
          covered=false;
          visible=0;
          document.querySelector('.answer').click();
        }
      }
      return frames;
    } finally {proto.drawImage=draw}
  })();void 0`);
  await click('start');
  const flashes=await js('window.flashTest');
  assert(flashes.every(f=>f.covered && f.visible>=1),JSON.stringify(flashes));
  await wait('.results');
  assert(await js("!document.querySelector('#saveScore')"));
  await click('home');
  // No interruption on this one-frame run, so the score must be eligible.
  await click('group:1');await click('group:4');await click('count:10');
  await js("const count=document.querySelector('#count');count.value='1';count.dispatchEvent(new Event('change',{bubbles:true}))");
  await click('start');await wait('#hidden:not([hidden])');await shot('afterFlash');await key('1');
  await wait('.results');
  assert(await js("!!document.querySelector('#saveScore')"));
  await js("document.querySelector('.reviewRow button').click()");
  assert.match(await js("document.querySelector('.inspect').innerText"),/140 base × 1 × 150% display ≈ 210 possible/);
  await click('closeInspect');
  await js("document.querySelector('#player').value='Kai';document.querySelector('#saveScore').requestSubmit()");
  await wait('.myScore');
  assert.match(await js("document.querySelector('.boardPicker summary').textContent"),/U.S. states.*4.17 ms/);
  await js("window.confirm=()=>true");await click('removeScore:0');
  await click('results');await click('home');
  await click('preset:0');await click('group:1');
  assert(await js("document.querySelector('.start').disabled"));
  await click('group:1');
  await click('codes');
  await js("document.querySelector('#useCode input').value='FL3-D413FEBD-KZ800-00M0Z-XQ5TK-1V58CGG';document.querySelector('#useCode').requestSubmit()");
  await click('start');await wait('.answer');
  for(let i=0;i<10;i++){await wait('.answer');await key(i===0?'4':'1')}
  await wait('.results');
  assert.match(await js('document.body.innerText'),/New personal best/);
  await shot('saveScore');
  const player='Åse <img> & "Ola"';
  await js(`const player=document.querySelector('#player');player.value=${JSON.stringify(player)};
    player.dispatchEvent(new Event('input',{bubbles:true}))`);
  await click('sort:4');
  await click('scores');await click('results');
  assert.equal(await js("document.querySelector('#player').value"),player);
  await js(`const setItem=Storage.prototype.setItem;
    Storage.prototype.setItem=()=>{throw Error('Storage full')};
    document.querySelector('#saveScore').requestSubmit();
    Storage.prototype.setItem=setItem`);
  assert.match(await js("document.querySelector('#notice').innerText"),/Could not save high scores/);
  await js("document.querySelector('#notice').click();document.querySelector('#saveScore').requestSubmit()");
  await wait('.myScore');
  assert.equal(await js("document.querySelector('.player strong').textContent"),player);
  assert.equal(await js("document.querySelectorAll('.player img').length"),0);
  assert.match(await js("document.querySelector('.myScore').innerText"),/1 \/ 10\b/);
  await click('results');
  assert(await js("!!document.querySelector('.savedScore') && !document.querySelector('#saveScore')"));
  await call('Page.reload');await pause(500);await wait('.setup');
  assert.match(await js("document.querySelector('.difficulty b').textContent"),/pts/);
  await click('scores');
  assert.equal(await js("document.querySelector('.player strong').textContent"),player);
  await click('home');
  // Add a faster tie, a higher percentage and a different setup to the isolated profile.
  await js(`const storageKey=Object.keys(localStorage).find(k=>k.startsWith('flagline.scores.'));
    const [saved]=JSON.parse(localStorage.getItem(storageKey));
    localStorage.setItem(storageKey,JSON.stringify([saved,
      {...saved,id:'a',name:'Ada',time:saved.time/2},
      {...saved,id:'b',name:'Bo',points:900,correct:9,streak:6,time:saved.time+1},
      {...saved,id:'c',name:'Cam',setup:{...saved.setup,groups:11,mode:2},seen:2},
      ...[250,1000,1280,2000].map(ms=>({...saved,id:String(ms),setup:{...saved.setup,ms}}))
    ]))`);
  await click('scores');
  const names=()=>js("Array.from(document.querySelectorAll('.player strong'),el=>el.textContent)");
  assert.deepEqual(await names(),['Bo','Ada',player]);
  for(const s of screens) {
    await size(...s);await pause(80);
    await shot('scores'+s[0]);
    assert(await js("document.documentElement.scrollWidth<=innerWidth && document.querySelector('#scoreList').scrollWidth<=document.querySelector('#scoreList').clientWidth"));
  }
  await js("const order=document.querySelector('#scoreOrder');order.selectedIndex=3;order.dispatchEvent(new Event('change',{bubbles:true}))");
  assert.deepEqual(await names(),['Ada',player,'Bo']);
  await js("document.querySelector('.boardPicker summary').click()");
  await js("const findBoard=document.querySelector('#boardSearch');findBoard.value='survival';findBoard.dispatchEvent(new Event('input',{bubbles:true}))");
  assert.equal(await js("document.querySelectorAll('.boardOption:not([hidden])').length"),1);
  await click('board:1');
  assert.deepEqual(await names(),['Cam']);
  assert.match(await js("document.querySelector('summary').textContent"),/Sovereign states, Territories, Islands/);
  assert.match(await js("document.querySelector('.scoreRow').innerText"),/2 seen/);
  await js("window.confirm=()=>true");
  await click('removeScore:0');
  assert.deepEqual(await names(),['Bo','Ada',player]);
  await click('home');
  // Time Attack challenge without a count. Keep playing until timeout.
  await size(390,844,true);
  await click('codes');
  await js("document.querySelector('#useCode input').value='FL3-D413FEBD-WGX00-0000Z-XQ5TK-1V58CGG';document.querySelector('#useCode').requestSubmit()");
  assert(await js("!document.querySelector('#count,.counts')"));
  assert.doesNotMatch(await js("document.querySelector('.launch').innerText"),/possible|\d+ flags?/);
  await shot('timedSetup');
  await click('start');await wait('.answer');
  for(const digit of '4556633542661563225115311545146351312') {
    await key(digit);
    await wait('.answer');
  }
  assert.equal(await js("document.querySelector('.status strong').innerText"),'Flag 38');
  await js("const realNow=performance.now.bind(performance);performance.now=()=>realNow()+60000;void 0");
  await wait('.results');
  assert.deepEqual(await js("Array.from(document.querySelectorAll('.stats strong'),e=>e.innerText).slice(0,3)"),['37','0','100.0%']);
  assert.equal(await js("document.querySelectorAll('.reviewRow').length"),37);
  assert.doesNotMatch(await js("document.querySelector('.results').innerText"),/of \d+ flags|NaN|Time expired|\d+ \/ \d+/);
  await shot('timedResults');
  await js("document.querySelector('#player').value='Liv';document.querySelector('#saveScore').requestSubmit()");
  await wait('.myScore');
  assert.match(await js("document.querySelector('.myScore').innerText"),/100\.0%/);
  await call('Page.reload');await pause(500);await wait('.setup');
  assert.match(await js("document.querySelector('.difficulty b').textContent"),/37 correct/);
  await click('scores');
  assert.deepEqual(await names(),['Liv']);
  await click('home');
  await click('mode:0');
  assert.equal(await js("document.querySelector('#count').value"),'195');
  await js("const storageKey=Object.keys(localStorage).find(k=>k.startsWith('flagline.scores.'))");
  await js("localStorage.setItem(storageKey,'broken')");
  await click('scores');
  assert.equal(await js("localStorage.getItem(storageKey)"),'broken');
  assert.match(await js("document.querySelector('#notice').innerText"),/Could not read high scores/);
  assert.deepEqual(errors,[]);
  console.log('Browser checks passed.');
}
const timer=setTimeout(()=>{console.error('Test timeout',errors);process.exitCode=1;chrome.kill()},100000);
test().catch(err=>{console.error(err,errors);process.exitCode=1}).finally(()=>{
  clearTimeout(timer);
  chrome.kill();
});
chrome.on('exit',()=>{fs.rmSync(temp,{recursive:true,force:true,maxRetries:3});clearTimeout(timer)});

