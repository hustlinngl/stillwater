// One check for every promise Wander makes: node tools/test-way.js
const { chromium } = require('playwright'),
  path = require('path'),
  build = require('./page');
(async () => {
  const page = build(path.join(__dirname, '../src'), 'window.__ev=(s)=>eval(s);');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: { width: 640, height: 400 } });
  const p = await c.newPage();
  let bad = 0;
  p.on('pageerror', (e) => (bad++, console.log('ERR', e.message)));
  const open = async () => {
    await p.goto(page.url);
    await p.waitForFunction(() => window.__ev);
    await p.evaluate(() => window.__ev('R3.render=()=>{};cutsOn=false;0'));
  };
  const ev = (s) =>
    p.evaluate((s) => {
      try {
        return window.__ev(s);
      } catch (e) {
        return 'EX ' + e.stack.slice(0, 300);
      }
    }, s);
  const T = async (n, s) => {
    const v = await ev(`(()=>{${s}})()`);
    if (v !== true) bad++;
    console.log(v === true ? 'ok  ' : 'FAIL', n, v === true ? '' : v);
  };
  await open();
  const HELP = `
    window.quiet=()=>{spI=spN=0;for(const e of E)e.on=false;phase='fight';P.inv=0;P.dash=-1;P.cool=0;P.x=P.y=0;view.title=0;banT=9};
    window.fresh=(f)=>{way=NEWWAY();news=[];roam=true;f&&f();reset();quiet()};
    window.put=(t,x,y,hp)=>{spawnOne(t);const e=E.filter(e=>e.on).sort((a,b)=>b.uid-a.uid)[0];e.x=x;e.y=y;e.t=1;e.sink=0;e.st=1;e.cd=99;e.g=0;if(hp)e.hp=hp;return e};
    window.run_=(n)=>{for(let i=0;i<n;i++)step(1/60)};
    window.tap=()=>{wayPress();M.tt=0;wayRelease()};
    window.hold=(n)=>{wayPress();M.used=false;M.tt=.2;run_(n);wayRelease()};
    window.aim=(e,u)=>{e.st=2;e.wind=1;e.t=u;const d=Math.hypot(P.x-e.x,P.y-e.y);e.ax=(P.x-e.x)/d;e.ay=(P.y-e.y)/d};0`;
  await ev(HELP);
  // the button
  await T('one press leaps through the nearest person and cuts them', 'fresh();const e=put(0,200,0,1),f=put(0,-500,0,1);tap();run_(20);return e.cuts===1&&f.cuts===0||[e.cuts,f.cuts,P.x]');
  await T('holding puts the sword away and they fall', 'fresh();put(0,200,0,1);tap();run_(20);hold(60);run_(60);return way.across===1&&!E.some(e=>e.on)||[way.across,pend]');
  await T('a hold never leaps', 'fresh();put(0,200,0,1).cuts=1;pend=1;put(0,300,200,1);const x=P.x;hold(20);return P.x===x||P.x');
  await T('nobody is counted among the four hundred', 'const a=prog.across;fresh();const e=put(0,90,0,1);e.cuts=1;P.drawn=true;pend=1;finishSheathe();run_(60);return prog.across===a&&way.across===1');
  await T('the moon stops time on a hold with nothing cut', 'fresh(()=>way.far=5);put(0,300,0,1);P.moon=1;hold(3);return P.still>0||P.still');
  await T('time cannot be stopped when nobody is left', 'fresh(()=>way.far=5);P.moon=1;hold(3);return P.still===0||P.still');
  // every weapon
  const arm = (k, u = -1) => `fresh(()=>{way.worn[0]={k:${k},d:1,l:1,a:[],u:${u},n:0}});`;
  await T('spear: reaches farther than the sword', `${arm(0)}const a=leapRange();${arm(1)}return leapRange()>a*1.5`);
  await T('great sword: cuts all around the landing', `${arm(2)}const e=put(0,200,0,1),f=put(0,300,90,1),h=put(0,300,-90,1);tap();run_(20);return e.cuts===1&&f.cuts===1&&h.cuts===1||[e.cuts,f.cuts,h.cuts]`);
  await T('twin blades: one press, two people', `${arm(3)}const e=put(0,180,0,1),f=put(0,330,160,1);tap();run_(45);return e.cuts===1&&f.cuts===1||[e.cuts,f.cuts]`);
  await T('twin blades: the second leap never goes into red', `${arm(3)}const e=put(0,180,0,1),f=put(2,330,160,3);tap();run_(3);f.st=2;f.wind=1;f.t=.75;f.ax=-1;f.ay=0;P.inv=0;const h=P.hp;run_(12);return P.dash<0&&f.cuts===0||[P.dash,f.cuts]`);
  await T('bow: cuts from afar and steps back', `${arm(4)}const e=put(0,500,0,1),f=put(0,650,0,1);tap();run_(20);return e.cuts===1&&f.cuts===1&&P.x<-60||[e.cuts,f.cuts,P.x]`);
  await T('bell: the ring cuts, the leap does not', `${arm(5)}const e=put(0,200,0,1),f=put(0,330,120,1);tap();run_(8);const a=e.cuts;run_(50);return a===0&&e.cuts===1&&f.cuts===1||[a,e.cuts,f.cuts]`);
  for (const k of [0, 1, 2, 3, 4, 5]) await T('a warden can be beaten with weapon ' + k, `${arm(k)}const e=put(5,220,0,1);e.g=Math.PI;for(let i=0;i<8&&!e.cuts;i++){tap();run_(40)}return e.cuts>0||e.cuts`);
  // named things
  await T('every named thing says what it does and changes something', 'return NAMED.every(([k,n,w,key])=>{way=NEWWAY();const it=makeItem(3,k,4);it.u=NAMED.findIndex(q=>q[3]===key);way.worn[slotOf(k)]=it;way.far=9;roam=true;learn();return KINDS[k]&&w.length<70&&ps[key]===1})');
  await T('Nine Rivers: three arrows', `${arm(4, 8)}const y=(a)=>put(0,Math.cos(a)*400,Math.sin(a)*400,1),e=y(0),f=y(.24),h=y(-.24);e.x=380;tap();run_(10);return e.cuts&&f.cuts&&h.cuts?true:[e.cuts,f.cuts,h.cuts]`);
  await T("Ferryman's Coat: saves you once a valley", "fresh(()=>{way.worn[2]={k:7,d:4,l:1,a:[],u:14,n:0}});P.hp=1;hurt(1,0);const a=state==='play'&&P.hp===1;P.inv=0;hurt(1,0);return a&&state==='over'||[a,state]");
  // skills
  await T('how you carry them decides which skill grows', 'fresh(()=>way.far=5);const go=(by)=>{const e=put(0,90,0,1);e.cuts=1;e.by=by;P.drawn=true;pend=1;finishSheathe();run_(70)};[0,1,2,3,4].forEach(go);return way.xp.every(v=>v===1)||way.xp');
  await T('a skill not found yet teaches the blade instead', 'fresh();teach(SK.moon);return way.xp[4]===0&&way.xp[1]===1||way.xp');
  await T('a new passive is on at once, and is announced', "fresh();way.xp[0]=0;learn();const a=bn[16];while(lv[0]<5)teach(0);return !a&&bn[16]===1&&news.some(n=>n[0]==='Sure Foot')||[a,bn[16],news]");
  await T('skills stop at thirty', 'way.xp=[1e6,1e6,1e6,1e6,1e6];learn();return lv.every(l=>l===30)&&level()===146||[lv,level()]');
  await T('growing never makes you weaker', "way=NEWWAY();way.far=9;roam=true;let was=null;for(let x=0;x<900;x+=9){way.xp=[x,x,x,x,x];learn();const n=[grow.reach,1/grow.draw,grow.turn,grow.moon,grow.lotus,grow.edge,lives(),Object.keys(ps).length];if(was&&n.some((v,i)=>v<was[i]-1e-9))return[x,was,n];was=n}return true");
  await T('deeper things are better in every slot', 'for(let k=0;k<9;k++){let w=0;for(let d=0;d<6;d++){const m=mainOf({k,d,l:4,a:[],u:-1,n:0});if(m<w)return[k,d];w=m}}return true');
  // finding
  await T('whoever keeps a valley always leaves something, twice the first time', "fresh();trip.step=4;wayWave();spI=spN;for(const e of E)e.on=false;const a=chief.name;stepDone();return a==='Ferryman'&&way.finds.length===2&&way.far===2&&way.at===2||[a,way.finds,way.far]");
  await T('the first thing you ever find is a new weapon', 'for(let i=0;i<200;i++){way=NEWWAY();learn();const it=rollFind([1,1]);if(!(it.k>0&&it.k<6&&it.d>0))return it}return true');
  await T('named things only come from far down', 'way=NEWWAY();way.drawn=5;for(let d=0;d<6;d++)for(let i=0;i<60;i++){const it=makeItem(4,i%9,d);if((it.u>=0)!==(d>3)||(it.u>=0&&NAMED[it.u][0]!==it.k))return it}return true');
  await T('rarer is rarer', 'way=NEWWAY();way.drawn=5;learn();const n=[0,0,0,0,0,0];for(let i=0;i<40000;i++)n[rollDepth(1)]++;return n.every((v,i)=>v>0&&(!i||i<2||v<n[i-1]))&&n[5]<200||n');
  await T('the tide: when it is in, the next find is sunken or deeper', 'way=NEWWAY();way.drawn=5;learn();for(let i=0;i<300;i++){way.tide=1;const it=rollFind([1,0]);if(it.d<3||way.tide!==0)return[it.d,way.tide]}return true');
  await T('giving back brings the tide in', 'way=NEWWAY();const it=makeItem(1,1,3);way.bag=[it];giveUp(it);return way.bag.length===0&&way.tide>.2||way.tide');
  await T('a full bag lets the weakest go, never the best', 'way=NEWWAY();const b=makeItem(9,0,5);stow(b);for(let i=0;i<80;i++)stow(makeItem(2,i%9,i%3));return way.bag.length===BAG&&way.bag.includes(b)||way.bag.length');
  await T('drawing: hold to sink, hold to wear', "fresh();way.drawn=5;way.finds=[[2,1]];const o=rollFind;rollFind=()=>makeItem(2,1,2);reset();rollFind=o;const a=phase==='draw';run_(5);wayPress();run_(400);const s=D.stage;wayRelease();run_(40);wayPress();run_(40);wayRelease();run_(60);return a&&s===2&&way.worn[0].k===1&&way.worn[0].d===2&&phase!=='draw'||[a,s,way.worn[0],phase]");
  await T('drawing: a tap keeps it in the bag', "fresh();way.drawn=5;way.finds=[[2,1]];const o=rollFind;rollFind=()=>makeItem(2,1,2);reset();rollFind=o;run_(5);wayPress();run_(400);wayRelease();run_(40);tap();run_(5);return way.worn[0].k===0&&way.bag.length===1&&way.bag[0].k===1&&phase!=='draw'||[way.worn[0].k,way.bag.length,phase,D.stage]");
  await T('wearing something puts the old one in the bag', 'way=NEWWAY();way.worn[0]=makeItem(2,0,1);const it=makeItem(2,4,1);way.bag=[it];wear(it);return way.worn[0]===it&&way.bag.length===1&&way.bag[0].k===0||way.bag');
  await T('a thing wakes at thirty people and is stronger', 'fresh();const a=edgeOf(way.worn[0]);for(let i=0;i<30;i++)teach(1);return edgeOf(way.worn[0])>a*1.05&&itemName(way.worn[0]).endsWith(" II")||itemName(way.worn[0])');
  // the way
  await T('drowning loses nothing', "fresh();for(let i=0;i<9;i++)teach(1);way.finds=[[1,0]];const x=way.xp[1];P.hp=1;P.inv=0;hurt(1,0);const s=state;reset();return s==='over'&&way.xp[1]===x&&way.across===9&&way.drawn===1||[s,way]");
  await T('every keeper can be met, and attacks', "const o=[];for(let v=1;v<=14;v++){fresh(()=>{way.far=v;way.at=v});trip.step=4;wayWave();quiet();spawnOne(4);omen=0;const e=boss;e.st=1;e.sink=0;e.x=250;e.y=0;const s=new Set();for(let i=0;i<3000;i++){P.inv=.5;P.hp=9;P.x=P.y=0;updEnemies(1/60);omen=0;if(e.st===2)s.add(e.atk)}if(s.size<2)o.push([v,chief.name,[...s]])}return o.length===0||o");
  await T('five waves, a keeper, and on to the next valley by itself', "fresh();trip.step=0;phase='go';phT=2;banT=9;const seen_=[];for(let i=0;i<9000&&way.at===1;i++){step(1/60);if(phase==='fight'){for(const e of E)if(e.on&&e.st>0){e.on=false;if(e===boss)boss=null}P.inv=9;if(!seen_.includes(trip.step))seen_.push(trip.step)}}return seen_.join()==='1,2,3,4,5'&&way.at===2||[seen_,way.at]");
  await T('the sea does not end', "way=NEWWAY();return valleyName(12)==='Open sea'&&valleyName(30)==='Open sea 19'&&!!lordOf(400).name");
  // the story is untouched
  await T('the story plays by its own rules afterwards', "fresh(()=>{way.worn[0]=makeItem(9,5,5);way.xp=[900,900,900,900,900]});roam=false;prog=FRESH();reset();return P.max===4&&grow.reach===1&&grow.edge===1&&!arms.ring&&Object.keys(ps).length===0&&bn.every(v=>!v)&&wave===1||[P.max,grow,wave]");
  await T('leaving Wander for the title and back', "fresh();teach(1);toTitle();const a=state==='title'&&!roam&&$('wander').textContent.startsWith('Wander, level');openWay();return a&&roam&&$('way').classList.contains('on')&&$('wGo').textContent==='Go to Reedmouth'||[a,roam]");
  // saving
  await ev("fresh();way.across=77;way.xp=[5,60,7,8,9];way.far=4;way.at=3;way.worn[1]=makeItem(3,6,4);way.bag=[makeItem(2,4,2),makeItem(2,8,5)];way.tide=.4;window.was_=JSON.stringify(way);localStorage.setItem('was',was_);keepWay();0");
  await open();
  await ev(HELP);
  await T('everything is still there after a reload', "return JSON.stringify(way)===localStorage.getItem('was')||JSON.stringify(way)");
  for (const [n, v] of [
    ['broken save', '{oops'],
    ['silly save', '{"across":-5,"xp":"x","far":1e9,"at":-3,"worn":[{"k":7},{"k":99},5],"bag":[null,{"k":3,"d":44,"a":[[99,1],[0,7]],"u":2}],"finds":[["a"],3],"tide":9}'],
    ['null', 'null'],
    ['save from a number', '7'],
  ]) {
    await p.goto(page.empty);
    await p.evaluate((v) => localStorage.setItem('stillwater.wander', v), v);
    await open();
    await ev(HELP);
    await T('survives a ' + n, 'learn();roam=true;reset();run_(30);return way.across>=0&&way.worn[0].k===0&&way.at>=1&&way.at<=way.far&&way.tide<=1&&way.bag.every(it=>it.d<6&&it.a.every(g=>g[1]<=1))&&Number.isFinite(grow.edge)||JSON.stringify(way)');
  }
  console.log(bad ? bad + ' FAILED' : 'ALL PASS');
  await b.close();
  page.clean();
  process.exit(bad ? 1 : 0);
})();
