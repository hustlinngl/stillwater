// One check for every promise the progress system makes: node tools/test-progress.js
const { chromium } = require('playwright'),
  path = require('path'),
  build = require('./page');
(async () => {
  const page = build(path.join(__dirname, '../src'), 'window.__ev=(s)=>eval(s);');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: { width: 640, height: 400 } });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  const open = async () => {
    await p.goto(page.url);
    await p.waitForFunction(() => window.__ev);
    await p.evaluate(() => window.__ev('R3.render=()=>{};aimPointer=()=>{};0'));
  };
  let bad = 0;
  const ev = (s) =>
    p.evaluate((s) => {
      try {
        return window.__ev(s);
      } catch (e) {
        return 'EX ' + e.stack.slice(0, 300);
      }
    }, s);
  const ok = (n, v) => {
    if (v !== true) bad++;
    console.log(v === true ? 'ok  ' : 'FAIL', n, v === true ? '' : v);
  };
  const T = (n, s) => ev(`(()=>{${s}})()`).then((v) => ok(n, v));
  await open();
  await ev(
    `window.fresh=()=>{prog=FRESH();cutsOn=false;reset();spI=0;spN=0;spT=99;for(const e of E)e.on=false;phase='fight';P.inv=0;P.dash=-1;view.title=0};window.put=(t,x,y,hp)=>{spawnOne(t);const e=E.filter(e=>e.on).sort((a,b)=>b.uid-a.uid)[0];e.x=x;e.y=y;e.t=1;e.sink=0;e.st=1;e.cd=99;e.g=0;if(hp)e.hp=hp;return e};window.run_=(n)=>{for(let i=0;i<n;i++)step(1/60)};window.aim=(e,u)=>{e.st=2;e.wind=1;e.t=u;const d=Math.hypot(P.x-e.x,P.y-e.y);e.ax=(P.x-e.x)/d;e.ay=(P.y-e.y)/d};0`,
  );
  await T(
    'killing three counts three',
    'fresh();for(let i=0;i<3;i++){put(0,i*90,100).cuts=1}P.drawn=true;pend=3;finishSheathe();run_(120);return prog.across===3&&run.across===3||[prog.across,run.across]',
  );
  await T(
    '20 across finds the first new lantern',
    "fresh();prog.across=19;carryAcross();return prog.fresh[0]===12&&run.news[0]==='New lantern: Featherweight'||[prog.fresh,run.news]",
  );
  await T('a new lantern is offered next time', 'offerBoons();return LAN.some(l=>l.b===12)&&prog.fresh.length===0||LAN.map(l=>l.b)');
  await T('lanterns not found yet are never offered', 'fresh();for(let i=0;i<400;i++){offerBoons();if(LAN.some(l=>l.b>=12))return LAN.map(l=>l.b)}return true');
  await T('count stops at 399', 'prog.across=398;for(let i=0;i<5;i++)carryAcross();return prog.across===399&&lastOne()');
  await T(
    'first boss leaves its keepsake and it is carried',
    "fresh();wave=5;put(4,100,0);const e=E.find(e=>e.on);e.hp=1;e.cuts=1;pend=1;finishSheathe();run_(60);return prog.kept[0]===1&&prog.carry===0&&run.news.includes('Kept: the Coin')||[prog.kept,run.news]",
  );
  await T(
    'coin: saves you once, not twice',
    "fresh();prog.kept[0]=1;prog.carry=0;reset();phase='fight';P.hp=1;P.inv=0;hurt(1,0);const a=state==='play'&&P.hp===1&&!run.coin;P.inv=0;hurt(1,0);return a&&state==='over'||[a,state]",
  );
  await T(
    'bell: moon is full at the start of each act, not between',
    'fresh();prog.kept[1]=1;prog.carry=1;reset();const a=P.moon;P.moon=0;nextWave();const c=P.moon;wave=5;nextWave();return a===1&&c===0&&P.moon===1||[a,c,P.moon]',
  );
  await T(
    'ring: a lantern before wave 1, then the night starts',
    "fresh();prog.kept[2]=1;prog.carry=2;reset();const a=phase==='boon'&&wave===0;takeBoon(LAN[0]);run_(120);return a&&wave===1&&phase==='fight'&&bn.reduce((s,v)=>s+v)===1||[a,wave,phase]",
  );
  await T(
    'night II: one more enemy winds up at the same time',
    "const most_=(n)=>{fresh();prog.open=5;prog.night=n;reset();wave=1;spI=spN=0;phase='fight';for(const e of E)e.on=false;for(let i=0;i<9;i++){const e=put(0,Math.cos(i*.7)*150,Math.sin(i*.7)*150);e.cd=0}P.x=P.y=0;P.inv=.5;let m=0;for(let i=0;i<20;i++){P.inv=.5;updEnemies(1/60);m=Math.max(m,E.filter(e=>e.on&&e.st===2).length)}return m};const a=most_(1),b=most_(2);return b===a+1||[a,b]",
  );
  await T('night III: three lives', 'fresh();prog.open=5;prog.night=3;reset();return P.hp===3&&P.max===3||P.hp');
  await T(
    'night IV: bigger waves',
    'fresh();prog.open=5;const n=(k)=>{prog.night=k;let s=0;for(let i=0;i<60;i++){startRun();wave=8;nextWave();s+=spN}return s};const a=n(3),b=n(4);return b>a*1.12&&b<a*1.4||[a,b]',
  );
  await T('night V: bosses hit harder from the start', 'prog.night=5;startRun();wave=5;return raging({hp:bossMax()})&&bossMax()===17||bossMax()');
  await T('winning opens the next night only', 'fresh();nightWon();const a=prog.open;nightWon();return a===2&&prog.open===2||[a,prog.open]');
  await T('Featherweight: six cuts weigh less', 'fresh();pend=6;const a=heft();bn[12]=1;return heft()<a*.75&&heft()>a*.5||[a,heft()]');
  await T(
    'Wide Return: a turned blow cuts those nearby',
    'fresh();bn[13]=1;P.x=P.y=0;const a=put(0,120,0),c=put(0,190,60),d=put(0,600,300);aim(a,.9);const w=put(0,-300,200);w.cuts=1;pend=1;P.sheath=.9;finishSheathe();return a.cuts===1&&c.cuts===1&&d.cuts===0||[a.cuts,c.cuts,d.cuts]',
  );
  await T(
    'Firm Grip: half the cuts survive a hit',
    'fresh();bn[14]=1;for(let i=0;i<6;i++)put(0,i*80-200,300).cuts=1;pend=6;P.inv=0;hurt(1,0);const k=pend;run_(2);return k===3&&pend===3&&P.drawn||[k,pend]',
  );
  await T('without it, a hit loses them all', 'fresh();for(let i=0;i<6;i++)put(0,i*80-200,300).cuts=1;pend=6;P.inv=0;hurt(1,0);return pend===0');
  await T(
    'Returned Arrow: the archer is cut',
    'fresh();bn[15]=1;const a=put(1,500,0);AR[0].on=true;AR[0].x=60;AR[0].y=0;AR[0].vx=-100;AR[0].vy=0;AR[0].t=0;sweep(0,0,120,0,0,999);return a.cuts===1&&!AR[0].on||a.cuts',
  );
  await T(
    'Open Water: a miss recovers at once',
    'fresh();P.hits=0;P.graze=P.bloom=false;P.line=LN[0];touchDown(0);const a=P.cool;bn[16]=1;touchDown(0);return a>=.2&&P.cool<.05||[a,P.cool]',
  );
  await T(
    'Second Bloom: lotuses return sooner',
    'fresh();bloom(LOTUS[0],0);const a=LOTUS[0].cd;bn[17]=1;bloom(LOTUS[0],0);return LOTUS[0].cd<a*.65||[a,LOTUS[0].cd]',
  );
  await T(
    'First Step: the leap after a sheathe is safe, the next is not',
    'fresh();bn[18]=1;P.first=true;P.x=P.y=0;M.wx=250;M.wy=0;wantDash(true);step(1/60);const a=P.safe&&!P.graze;run_(60);M.wx=0;wantDash(true);step(1/60);return a&&!P.safe||[a,P.safe,P.dash]',
  );
  await T(
    'High Water: six cuts leap farther',
    'fresh();pend=5;const a=leapRange();bn[19]=1;const c=leapRange();pend=6;return a===c&&leapRange()>a*1.3||[a,c,leapRange()]',
  );
  await T(
    'losing shows who came across',
    "fresh();prog.across=30;for(let i=0;i<4;i++)carryAcross();P.hp=1;P.inv=0;hurt(1,0);const t=$('oTale').textContent;return t.includes('4 carried across tonight. 34 of 400, 16 more to the next lantern.')||t",
  );
  await T(
    'the last ending needs 399 across and night III',
    "fresh();prog.open=5;const f=(n,a)=>{prog.across=a;prog.night=n;startRun();return finale()};return f(1,399)==='ending'&&f(2,399)==='ending'&&f(3,398)==='ending'&&f(3,399)==='last'&&f(5,399)==='last'",
  );
  await T(
    'winning wave 15 really plays it, then shows the morning',
    "fresh();prog.open=5;prog.night=3;prog.across=399;reset();wave=15;act=2;bossDone=false;phase='fight';spI=spN=0;for(const e of E)e.on=false;const ids=[];const o=playScene;playScene=(i,t,f)=>{ids.push(i);t()};for(let i=0;i<200&&state!=='dawn';i++)step(1/60);playScene=o;return ids.join()==='emperorOut,last'&&state==='dawn'&&prog.open===5||[ids,state]",
  );
  await T(
    'no more than one new lantern per offer, and never a repeat',
    'fresh();prog.across=399;for(let i=0;i<500;i++){offerBoons();const b=LAN.map(l=>l.b);if(b.filter(k=>k>=12).length>1||new Set(b).size<3)return b}return true',
  );
  await T('every new lantern can turn up', 'const s=new Set();for(let i=0;i<900;i++){offerBoons();LAN.forEach(l=>s.add(l.b))}return s.size===20||[...s]');
  await T(
    'the last ending completes the count',
    "fresh();cutsOn=true;prog.across=399;wave=15;won=false;bossDone=true;playScene('last',()=>{});const a=cut&&cut.id;for(let i=0;i<4000&&cut;i++)step(1/60);cutsOn=false;return a==='last'&&prog.done===1&&prog.across===400||[a,prog]",
  );
  await T(
    'leaving goes to the title and keeps the count',
    "fresh();prog.across=77;toTitle();return state==='title'&&$('across').textContent==='77 of 400 across'&&!$('across').hidden||[state,$('across').textContent]",
  );
  await ev('prog.across=123;prog.kept=[1,1,0];prog.carry=1;prog.open=3;prog.night=2;keep();0');
  await open();
  await T(
    'everything is still there after a reload',
    "return prog.across===123&&prog.carry===1&&prog.open===3&&prog.night===2&&$('begin').textContent==='Begin night II'||JSON.stringify(prog)",
  );
  for (const [n, v] of [
    ['broken save', '{oops'],
    ['silly numbers', '{"across":-5,"carry":9,"open":99,"night":50,"kept":"x","fresh":[1,500]}'],
    ['null', 'null'],
  ]) {
    await p.goto(page.empty);
    await p.evaluate((v) => localStorage.setItem('stillwater.progress', v), v);
    await open();
    await T('survives a ' + n, 'return prog.across>=0&&prog.carry===-1&&prog.open<=5&&prog.night<=prog.open&&prog.fresh.length===0||JSON.stringify(prog)');
  }
  await p.evaluate(() => {
    localStorage.setItem('stillwater.check', JSON.stringify({ wave: 6, bn: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }));
  });
  await open();
  await T('a saved act from before this update still works', 'cutsOn=false;reset(check);return wave===6&&bn[0]===1&&bn.length===20||[wave,check]');
  console.log(bad ? bad + ' FAILED' : 'ALL PASS');
  await b.close();
  page.clean();
  process.exit(bad ? 1 : 0);
})();
