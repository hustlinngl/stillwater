// The menus: every button can really be pressed at every size, and everything works from the keyboard. node tools/test-menu.js
const { chromium } = require('playwright'),
  path = require('path'),
  build = require('./page');
const SIZES = [[320, 568], [390, 844], [768, 1024], [667, 375], [844, 390], [1024, 768], [1280, 720], [1920, 1080], [2560, 1080]];
(async () => {
  const page = build(path.join(__dirname, '../src'), 'window.__ev=(s)=>eval(s);');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let bad = 0;
  const say = (n, v) => {
    if (v !== true) bad++;
    console.log(v === true ? 'ok  ' : 'FAIL', n, v === true ? '' : JSON.stringify(v).slice(0, 400));
  };
  const open = async ([w, h], touch) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const p = await c.newPage();
    p.on('pageerror', (e) => (bad++, console.log('ERR', e.message)));
    await p.goto(page.url);
    await p.waitForFunction(() => window.__ev);
    const ev = (s) => p.evaluate((s) => { try { return window.__ev(`(()=>{${s}})()`); } catch (e) { return 'EX ' + e.stack.slice(0, 300); } }, s);
    await ev("R3.render=()=>{};cutsOn=false;const s=document.createElement('style');s.textContent='*{transition:none!important;animation:none!important}';document.head.append(s)");
    return { c, p, ev };
  };
  const RICH = `way.far=9;way.at=7;way.across=900;way.drawn=9;way.tide=.6;way.xp=[70,190,60,40,30];way.beat=LORDS.map(()=>1);way.worn=[makeItem(7,1,4),makeItem(5,6,3),makeItem(6,7,3),null];way.bag=[];for(let i=0;i<40;i++)way.bag.push(makeItem(1+i%9,i%9,i%6));
    prog.across=390;prog.kept=[1,1,1];prog.carry=0;prog.open=5;prog.night=4;check={wave:11,bn:Array(20).fill(0),night:4};refreshTitle();`;
  // is every button on this screen in view (after scrolling to it) and on top?
  const REACH = `const s=document.querySelector('.screen.on'),out=[];
    for(const b of s.querySelectorAll('button')){if(!b.getClientRects().length||b.disabled)continue;b.scrollIntoView({block:'nearest'});const q=b.getBoundingClientRect(),z=(b.closest('#wBody')||document.documentElement).getBoundingClientRect(),r={left:q.left,width:q.width,top:Math.max(q.top,z.top,0),low:Math.min(q.bottom,z.bottom,innerHeight)},x=r.left+r.width/2,y=(r.top+r.low)/2,t=document.elementFromPoint(x,y);
      if(!t||!(t===b||b.contains(t)))out.push([b.id||b.textContent.trim().slice(0,24)||b.dataset.it,Math.round(x),Math.round(y),t&&(t.id||t.className||t.tagName)])}
    if(document.documentElement.scrollWidth>innerWidth||s.scrollWidth>s.clientWidth+1)out.push(['wider than the screen',s.scrollWidth]);
    for(const e of s.querySelectorAll('h1,h2,h4,p,b,span')){if(!e.getClientRects().length||e.closest('button.slot'))continue;const r=e.getBoundingClientRect();if(r.right>innerWidth+1&&e.textContent)out.push(['off the edge',e.textContent.slice(0,30)])}
    return out.length?[s.id,...out]:true`;
  const PAGES = [
    ['title', ''],
    ['the story', 'openLake();lampsOn=true;drawLake()'],
    ['scenes', 'openExtras()'],
    ['settings', "$('prefs').click()"],
    ['gear', "openWay('gear')"],
    ['a card', "openWay('gear');pick=way.bag.find(i=>i.d===5);drawWay()", "[...document.querySelectorAll('#wCard button')].filter(b=>b.getClientRects().length).every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})||'card buttons'"],
    ['skills', "openWay('skills');openSkill=3;drawWay()"],
    ['valleys', "openWay('valleys')"],
    ['paused', "goWay();for(let i=0;i<30;i++)step(1/60);setPause(true)"],
    ['drowned', "roam=false;reset();P.hp=1;P.inv=0;phase='fight';hurt(1,0);show('over')"],
    ['morning', "roam=false;reset();dawn()"],
  ];
  const lane = async (sizes) => {
    for (const size of sizes) {
      const touch = size[0] < 900, { c, ev } = await open(size, touch);
      const wrong = [];
      for (const [name, go, own] of PAGES) {
        await ev(`roam=false;state='title';show('title');${RICH}${go}`);
        const v = await ev(own ? 'return ' + own : REACH);
        if (v !== true) wrong.push([name, v]);
      }
      say(`${size.join(' x ')}: all ${PAGES.length} screens, every button in reach`, wrong.length ? wrong : true);
      await c.close();
    }
  };
  await Promise.all([lane(SIZES.slice(0, 3)), lane(SIZES.slice(3, 6)), lane(SIZES.slice(6))]);

  // from the keyboard alone
  const { p, ev, c } = await open([1280, 720]);
  const T = async (n, s) => say(n, await ev(s));
  const key = (...k) => k.reduce((q, x) => q.then(() => p.keyboard.press(x)).then(() => p.waitForTimeout(60)), Promise.resolve());
  await T('a new player: one press on Story and it begins', "$('story').click();const r=state==='play'&&!roam;toTitle();return r");
  await T('a new player: one press on Wander and it begins', "seen.wander=1;$('wander').click();const r=state==='play'&&roam;toTitle();return r&&!roam");
  await ev(RICH);
  await p.waitForTimeout(80);
  await key('ArrowDown', 'Enter');
  await T('keys: down and Enter opens Wander', "return state==='extras'&&page==='way'||[state,page,document.activeElement.id]");
  await key('Escape');
  await T('keys: Escape goes back', "return state==='title'&&!roam||state");
  await ev("$('story').focus()");
  await key('Enter');
  await T('keys: Enter on Story opens the nights', "return page==='lake'||page");
  await key('Enter');
  await T('keys: Enter again continues where you were', "return state==='play'&&wave===11||[state,wave]");
  await key('p');
  await T('P pauses, and says where you are', "return state==='pause'&&$('pSub').textContent==='Night IV, wave 11 of 15'||$('pSub').textContent");
  await key('Enter');
  await T('Enter resumes', "return state==='play'||state");
  await ev('toTitle()');
  // walking with the arrows reaches everything
  for (const [name, go] of PAGES.slice(0, 5).concat(PAGES.slice(6, 8))) {
    await ev(`roam=false;state='title';show('title');${go}`);
    await T('arrows reach every button: ' + name, `const s=shown_(),all=[...s.querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.disabled),seen_=new Set(),q=[all[0]];while(q.length){const b=q.pop();if(seen_.has(b))continue;seen_.add(b);for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){b.focus();steer(...d);const n=document.activeElement;if(!seen_.has(n))q.push(n)}}return all.every(b=>seen_.has(b))||all.filter(b=>!seen_.has(b)).map(b=>b.id||b.textContent.trim().slice(0,20)||b.dataset.it)`);
  }
  // settings
  await T('settings: the switches work and are kept', "$('prefs').click();const q=(k)=>$('settings').querySelector('[data-set='+k+']');const was=[muted,musicOn,cutsOn];for(const k of ['sound','music','scenes'])q(k).click();const r=muted!==was[0]&&musicOn!==was[1]&&cutsOn!==was[2]&&localStorage.getItem('stillwater.muted')==='1'&&q('sound').textContent==='SoundOff'&&$('pause').querySelector('[data-set=sound]').textContent==='SoundOff';for(const k of ['sound','music','scenes'])q(k).click();cutsOn=false;return r");
  await T('settings: erasing asks twice, and only erases what it says', "way.across=900;prog.across=50;drawWipes();$('wWipe').click();const a=way.across;$('wWipe').click();const b=way.across===0&&prog.across===50;$('wipe').click();const d=prog.across;$('wipe').click();return a===900&&b&&d===50&&prog.across===0&&$('wipe').hidden");
  // the traveller
  await ev(RICH);
  await T('wearing something in the bag shows on the traveller', "openWay('gear');step(1/60);const a=hero3.kind;pick=way.bag.find(i=>i.k===4);const it=pick;drawWay();$('way').querySelector('[data-do=wear]').click();step(1/60);return way.worn[0]===it&&hero3.kind!==a&&hero3.kind.startsWith('hero4')||[a,hero3.kind]");
  await T('choosing a valley changes the weather', "wayTab='valleys';drawWay();$('way').querySelector('[data-valley=\"6\"]').click();step(1/60);return way.at===6&&act===1&&document.body.dataset.sky==='1'||[way.at,act]");
  await T('and the title is misty again', "closeExtras();step(1/60);return act===0&&document.body.dataset.sky==='0'&&hero3.kind==='hero'||[act,hero3.kind]");
  await c.close();
  console.log(bad ? bad + ' FAILED' : 'ALL PASS');
  await b.close();
  page.clean();
  process.exit(bad ? 1 : 0);
})();
