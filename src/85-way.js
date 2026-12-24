/* ───────────── the Wander page: the traveller as dressed, the bag, the skills, the valleys ───────────── */
let wayTab = 'gear',
  pick = null, // the thing being looked at
  openSkill = -1;
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${KINDS[k].icon}"/></svg>`;
const SLOTS = ['Weapon', 'Hat', 'Robe', 'Charm'];
// worth a look: stronger than what you wear there, or you wear nothing
const stronger = (it) => {
  const old = way.worn[slotOf(it.k)];
  return old !== it && (!old || mainOf(it) > mainOf(old) * 1.001);
};
const tile = (it, i, on) =>
  `<button type="button" class="tile d${it.d}" data-it="b${i}" aria-pressed="${on}" aria-label="${itemName(it)}, ${mainWords(it)}">${svg(it.k)}<i></i>${stronger(it) ? '<u></u>' : ''}</button>`;
function openWay(tab) {
  roam = true;
  state = 'extras';
  learn();
  if (tab) wayTab = tab;
  pick = null;
  openSkill = -1;
  drawWay();
  show('way');
}
const itemAt = (id) => (id[0] === 'w' ? way.worn[+id.slice(1)] : way.bag[+id.slice(1)]);
function card(it) {
  const old = way.worn[slotOf(it.k)],
    mine = old === it,
    next = WAKE.find((n) => it.n < n);
  return `<div class="card"><div><h4>${itemName(it)}</h4>
    <p class="from d${it.d}"><i></i><span>${DEPTH[it.d][0]} ${KINDS[it.k].name.toLowerCase()}, from ${valleyName(it.l)}</span></p>
    ${it.k < ARMS.length ? `<p>${ARMS[it.k].tap}</p>` : ''}${it.u >= 0 ? `<p><b>${NAMED[it.u][2]}</b></p>` : ''}
    ${mine ? `<p class="soft">${it.n} carried across. ${next ? 'Stronger at ' + next : 'Fully awake'}</p>` : ''}</div>
    <div class="rows">${compare(it, mine ? null : old)
      .map(([name, v, more, up]) => `<span>${name}</span><b>${v}</b><em class="${up < 0 ? 'bad' : ''}">${more}</em>`)
      .join('')}</div>
    <div class="row">${mine ? '' : '<button class="go" type="button" data-do="wear">Wear</button><button type="button" data-do="back">Give back</button>'}<button class="shut" type="button" data-do="close">Close</button></div></div>`;
}
function drawWay() {
  const tabs = { gear: 'Gear', skills: 'Skills', valleys: 'Valleys' };
  act = (way.at - 1) % 4; // the weather of wherever you are going
  $('wLevel').textContent = 'Level ' + level();
  $('wSub').textContent = way.across.toLocaleString('en') + ' carried across';
  $('wTabs').innerHTML = Object.keys(tabs)
    .map((k) => `<button type="button" data-tab="${k}" aria-pressed="${k === wayTab}">${tabs[k]}</button>`)
    .join('');
  $('wGo').textContent = 'Go to ' + valleyName(way.at);
  // on a phone the card is a sheet that comes up over the bag, so it waits to be asked
  const sheet = innerWidth <= 800 || innerHeight <= 520;
  if (wayTab === 'gear' && !pick && !sheet) pick = way.worn[0];
  $('wWorn').innerHTML = way.worn
    .map((it, i) =>
      it
        ? `<button type="button" class="slot" data-it="w${i}" aria-pressed="${wayTab === 'gear' && pick === it}"><span class="tile d${it.d}" style="opacity:1">${svg(it.k)}<i></i></span><div><b>${itemName(it)}</b><span>${mainWords(it)}</span></div></button>`
        : `<div class="slot soft"><div class="tile none">${svg(ARMS.length + i - 1)}</div><div><b>${SLOTS[i]}</b><span>Nothing yet</span></div></div>`,
    )
    .join('');
  let h = '';
  if (wayTab === 'gear') {
    const plainOnes = way.bag.filter((it) => it.d < 2 && !stronger(it)).length;
    h =
      `<div class="bagtop"><span class="soft">${way.bag.length ? `${way.bag.length} of ${BAG} in the bag` : 'The bag is empty'}</span>${way.drawn > 1 ? `<span class="tide">Tide<u><b style="width:${Math.round(way.tide * 100)}%"></b></u>${way.tide >= 1 ? 'In' : pc(way.tide)}</span>` : ''}</div>` +
      (way.bag.length
        ? `<div class="tiles">${way.bag.map((it, i) => tile(it, i, pick === it)).join('')}</div>`
        : '<p class="soft">Whoever keeps a valley always leaves something behind.</p>') +
      (way.drawn > 1 && way.bag.length
        ? `<p class="hintline">${way.tide >= 1 ? 'The tide is in: the next find is sunken or deeper.' : 'Give things back to fill the tide. When it is in, the next find is sunken or deeper.'}${plainOnes > 1 ? ` <button type="button" data-do="plain">Give back ${plainOnes} weak ones</button>` : ''}</p>`
        : '');
  } else if (wayTab === 'skills') {
    h = `<div class="know">${SKILLS.map((s, i) => {
      if (!found(i)) return '';
      const [l, u] = levelOf(i, way.xp[i]),
        next = s.pass.find((p) => p[0] > lv[i]),
        on = openSkill === i;
      return `<button type="button" data-skill="${i}" aria-expanded="${on}"><strong>${lv[i]}</strong><span class="nm">${s.name}${lv[i] > l ? ` <span class="soft">+${lv[i] - l} from gear</span>` : ''}</span><span class="pp">${s.pass.map((p) => `<i class="${p[0] <= lv[i] ? 'on' : ''}"></i>`).join('')}</span><span class="bar"><b style="width:${Math.round(u * 100)}%"></b></span>
        <span class="tx">${on ? 'Grows when you do this: ' + s.how[0].toLowerCase() + s.how.slice(1) : next ? `Level ${next[0]}, ${next[1]}. ${next[2]}` : 'Nothing left to learn'}</span>
        ${on ? s.pass.map((p) => `<span class="ps${p[0] <= lv[i] ? ' on' : ''}"><b>${p[0]}</b><span><b>${p[1]}</b> ${p[2]}</span></span>`).join('') : ''}</button>`;
    }).join('')}</div>${way.far < 4 ? '<p class="hintline">More skills turn up in the next valleys.</p>' : ''}`;
  } else {
    h = `<p class="hintline">Your edge is ${Math.round(grow.edge * 10)}. The numbers are what each valley asks for.</p><div class="lands">`;
    for (let v = way.far; v >= Math.max(1, way.far - 30); v--) {
      const q = lordOf(v),
        met = way.beat[LORDS.indexOf(q)];
      h += `<button type="button" data-valley="${v}" aria-pressed="${v === way.at}"><div><b>${valleyName(v)}</b><span>${met ? q.name : 'Not crossed yet'}</span></div><div class="gv">${met ? (q.gives.length > 2 ? q.gives.slice(0, 3) : q.gives).map(svg).join('') : ''}</div><div class="ed${grow.edge < hard(v) * 0.92 ? ' bad' : ''}">${Math.round(hard(v) * 10)}</div></button>`;
    }
    h += '</div>';
  }
  $('wBody').innerHTML = h;
  $('wCard').innerHTML = wayTab === 'gear' && pick ? card(pick) : '';
  $('way').classList.toggle('full', wayTab !== 'gear');
}
$('way').addEventListener('click', (e) => {
  const at = (s) => e.target.closest('[data-' + s + ']'),
    t = at('tab'),
    s = at('skill'),
    v = at('valley'),
    i = at('it'),
    d = at('do'),
    scroll = $('wBody').scrollTop;
  if (t) wayTab = t.dataset.tab;
  else if (s) openSkill = openSkill === +s.dataset.skill ? -1 : +s.dataset.skill;
  else if (v) way.at = +v.dataset.valley;
  else if (i) {
    pick = itemAt(i.dataset.it);
    wayTab = 'gear';
  } else if (d) {
    const it = pick,
      sheet = getComputedStyle($('wCard')).position === 'fixed';
    if (d.dataset.do === 'close') pick = null;
    else if (d.dataset.do === 'wear') {
      wear(it);
      S.clang();
      view.shine = 1;
      ripple(P.x, P.y, 2.2);
      if (sheet) pick = null; // out of the way, so you see it on
    } else {
      const n = way.bag.indexOf(it);
      if (d.dataset.do === 'back') giveUp(it);
      else for (const q of way.bag.filter((q) => q.d < 2 && !stronger(q))) giveUp(q);
      S.sink();
      pick = d.dataset.do === 'back' && !sheet ? way.bag[Math.min(n, way.bag.length - 1)] || null : null;
    }
  } else return;
  if (t) pick = null;
  keepWay();
  drawWay();
  $('wBody').scrollTop = t ? 0 : scroll;
  const again = t ? `[data-tab="${wayTab}"]` : s ? `[data-skill="${s.dataset.skill}"]` : v ? `[data-valley="${way.at}"]` : i ? `[data-it="${i.dataset.it}"]` : d ? '.tile[aria-pressed=true],.slot[aria-pressed=true]' : null,
    el = again && $('way').querySelector(again);
  if (el) el.focus({ preventScroll: !d });
});
function goWay() {
  roam = true;
  initAudio();
  palTo((way.at - 1) % 4, 0.6);
  news = [];
  reset();
}
$('wander').addEventListener('click', (e) => {
  e.currentTarget.blur();
  way.across ? openWay('gear') : goWay();
});
$('wGo').addEventListener('click', (e) => {
  e.currentTarget.blur();
  goWay();
});
$('oWay').addEventListener('click', () => {
  toTitle();
  openWay('gear');
});
