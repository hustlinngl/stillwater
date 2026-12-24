/* ───────────── the Wander page: what you carry, what you know, where you can go ───────────── */
let wayTab = 'bag',
  pick = null, // the thing being looked at
  openSkill = -1,
  wayWipe = 0;
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${KINDS[k].icon}"/></svg>`;
const tile = (it, id, on) =>
  `<button type="button" class="tile d${it.d}" data-it="${id}" aria-pressed="${on}" aria-label="${itemName(it)}, ${mainWords(it)}">${svg(it.k)}<i></i></button>`;
function openWay(tab) {
  roam = true;
  state = 'extras';
  learn();
  if (tab) wayTab = tab;
  pick = null;
  openSkill = -1;
  drawWay();
  show('way');
  $('wGo').focus({ preventScroll: true });
}
const itemAt = (id) => (id[0] === 'w' ? way.worn[+id.slice(1)] : way.bag[+id.slice(1)]);
function detail(it) {
  if (!it) return '<p class="soft">Whoever keeps a valley always leaves something behind.</p>';
  const old = way.worn[slotOf(it.k)],
    mine = old === it,
    next = WAKE.find((n) => it.n < n),
    L = [];
  if (it.k < ARMS.length) L.push(ARMS[it.k].tap);
  if (it.u >= 0) L.push(NAMED[it.u][2]);
  L.push(mainWords(it) + (old && !mine ? `<span class="soft">, yours ${mainShort(old)}</span>` : ''));
  for (const f of it.a) L.push(GIFTS[f[0]][3](gift(it, f)));
  return `<h3>${itemName(it)}</h3><p class="from d${it.d}"><i></i>${DEPTH[it.d][0]}${it.u >= 0 ? ' ' + KINDS[it.k].name.toLowerCase() : ''}, from ${valleyName(it.l)}</p>
    ${L.map((l) => `<p>${l}</p>`).join('')}
    <p class="soft">${it.n ? it.n + ' carried across with it. ' : ''}${next ? 'Wakes at ' + next : 'Fully awake'}</p>
    ${mine ? '<p class="soft">You are wearing it</p>' : `<div class="row"><button class="go" type="button" data-do="wear">Wear</button><button type="button" data-do="back">Give back</button></div>`}`;
}
function drawWay() {
  const tabs = { bag: 'Things', skills: 'Skills', valleys: 'Valleys' };
  $('wLevel').textContent = 'Level ' + level();
  $('wSub').textContent = way.across ? way.across.toLocaleString('en') + ' carried across' : 'There are other valleys';
  $('wTabs').innerHTML = Object.keys(tabs)
    .map((k) => `<button type="button" data-tab="${k}" aria-pressed="${k === wayTab}">${tabs[k]}</button>`)
    .join('');
  $('wGo').textContent = 'Go to ' + valleyName(way.at);
  $('wWipe').textContent = 'Start over';
  $('wWipe').hidden = !way.across;
  wayWipe = 0;
  let h = '';
  if (wayTab === 'bag') {
    const plainOnes = way.bag.filter((it) => it.d < 2).length;
    h = `<div class="bag"><div><div class="worn">${way.worn
      .map((it, i) => (it ? `<div>${tile(it, 'w' + i, pick === it)}<span>${KINDS[it.k].name}</span></div>` : `<div><div class="tile none">${svg(ARMS.length + i - 1)}</div><span>${WEAR[i - 1].name}</span></div>`))
      .join('')}</div>
      ${way.bag.length ? `<div class="tiles">${way.bag.map((it, i) => tile(it, 'b' + i, pick === it)).join('')}</div>` : ''}
      ${way.drawn > 1 ? `<div class="tide"><b style="width:${Math.round(way.tide * 100)}%"></b></div><p class="soft">${way.tide >= 1 ? 'The tide is in. The next find comes from far down.' : 'Give things back to bring the tide in. When it is, the next find comes from far down.'}</p>` : ''}
      ${plainOnes > 1 ? `<div class="row"><button type="button" data-do="plain">Give back everything drift and shallow (${plainOnes})</button></div>` : ''}
      </div><div class="detail" id="wDetail">${detail(pick || (way.bag.length || way.worn[1] || way.worn[2] || way.worn[3] || way.worn[0].k ? way.worn[0] : null))}</div></div>`;
  } else if (wayTab === 'skills') {
    h = `<div class="know">${SKILLS.map((s, i) => {
      if (!found(i)) return '';
      const [l, u] = levelOf(i, way.xp[i]),
        more = lv[i] - l,
        next = s.pass.find((p) => p[0] > lv[i]),
        on = openSkill === i;
      return `<button type="button" data-skill="${i}" aria-expanded="${on}"><b>${s.name}</b><em>${l}${more ? ' +' + more : ''}</em><u><i style="width:${Math.round(u * 100)}%"></i></u>
        <span>${on ? s.how : next ? `At ${next[0]}, ${next[1]}: ${next[2].toLowerCase()}` : 'Nothing left to learn'}</span>
        ${on ? s.pass.map((p) => `<span class="${p[0] <= lv[i] ? 'has' : 'not'}"><em>${p[0]}</em> <b>${p[1]}</b> ${p[2]}</span>`).join('') : ''}</button>`;
    }).join('')}</div>`;
  } else {
    h = `<div class="picks">`;
    for (let v = Math.max(1, way.far - 23); v <= way.far; v++) {
      const q = lordOf(v),
        met = way.beat[LORDS.indexOf(q)];
      h += `<button type="button" data-valley="${v}" aria-pressed="${v === way.at}"><b>${valleyName(v)}</b><span>${met ? q.name + '. Leaves ' + (q.gives.length > 2 ? 'any weapon' : q.gives.map((k) => KINDS[k].name.toLowerCase()).join(' or ')) : 'You have not met who keeps it'}</span><span class="${grow.edge >= hard(v) * 0.92 ? 'soft' : 'red'}">Asks for edge ${Math.round(hard(v) * 10)}</span></button>`;
    }
    h += '</div>';
  }
  $('wBody').innerHTML = h;
}
$('way').addEventListener('click', (e) => {
  const at = (s) => e.target.closest('[data-' + s + ']'),
    t = at('tab'),
    s = at('skill'),
    v = at('valley'),
    i = at('it'),
    d = at('do');
  if (t) wayTab = t.dataset.tab;
  else if (s) openSkill = openSkill === +s.dataset.skill ? -1 : +s.dataset.skill;
  else if (v) way.at = +v.dataset.valley;
  else if (i) pick = itemAt(i.dataset.it);
  else if (d) {
    const it = pick || way.worn[0];
    if (d.dataset.do === 'wear') {
      wear(it);
      S.clang();
    } else if (d.dataset.do === 'back') {
      const n = way.bag.indexOf(it);
      giveUp(it);
      S.sink();
      pick = way.bag[Math.min(n, way.bag.length - 1)] || null;
    } else {
      for (const q of way.bag.filter((q) => q.d < 2)) giveUp(q);
      S.sink();
      pick = null;
    }
  } else return;
  if (t) pick = null;
  keepWay();
  drawWay();
  const again = t ? `[data-tab="${wayTab}"]` : s ? `[data-skill="${s.dataset.skill}"]` : v ? `[data-valley="${way.at}"]` : i ? `[data-it="${i.dataset.it}"]` : null,
    el = again && $('way').querySelector(again);
  if (el) el.focus({ preventScroll: true });
  if (i && innerWidth < 800) $('wDetail').scrollIntoView({ block: 'nearest' });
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
  initAudio();
  way.across ? openWay('bag') : goWay();
});
$('wGo').addEventListener('click', (e) => {
  e.currentTarget.blur();
  goWay();
});
$('wBack').addEventListener('click', closeExtras);
$('oWay').addEventListener('click', () => {
  toTitle();
  openWay('bag');
});
$('wWipe').addEventListener('click', () => {
  if (!wayWipe++) return ($('wWipe').textContent = 'Erase all of Wander? Press again');
  way = NEWWAY();
  try {
    localStorage.removeItem('stillwater.wander');
  } catch (e) {}
  pick = null;
  learn();
  drawWay();
});
