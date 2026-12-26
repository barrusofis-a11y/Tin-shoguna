// Екрани й перебіг гри.
{
const $ = q => document.querySelector(q), root = $('#app'), over = $('#over');
const A = window.A = { scr: 'home', mode: null, pick: LS.get('pick', ['toni', 'vex']), slot: 0, map: 'slum', code: null, g: null, H: null, s: null, seat: 0, sel: null, atk: null, clash: 0, curtain: false, note: '', err: null, busy: false, logOpen: false };
const base = BASE.map(G.clean);
const roster = () => [...base, ...Net.custom().filter(h => !G.problems(h).length)];
const heroBy = id => roster().find(h => h.id === id) || base[0];
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 4200); };
A.toast = toast; A.roster = roster; A.base = base;

// ---------- меню ----------
function home() {
  const last = LS.get('online'), loc = LS.get('local');
  root.className = 'home';
  root.innerHTML = `<div class="poster"></div><div class="menu"><h1>Тінь <b>сьоґуна</b></h1><p>Тактична карткова дуель у неоновому місті</p><div class="acts">
    ${last ? `<button class="btn main" data-do="resume">Повернутися в кімнату ${esc(last.code)}</button>` : ''}${loc ? `<button class="btn ${last ? '' : 'main'}" data-do="reslocal">Продовжити гру</button>` : ''}
    <button class="btn ${last || loc ? '' : 'main'}" data-do="mode" data-i="bot">Проти бота</button><button class="btn" data-do="mode" data-i="net">Онлайн із другом</button><button class="btn" data-do="mode" data-i="hot">Удвох на одному екрані</button>
    <button class="btn ghost" data-do="shop">Майстерня героїв</button><button class="btn ghost" data-do="rules">Правила</button></div></div>`;
}
const traits = h => `<div class="traits"><span>${ico('heart')}${h.hp}</span><span>${ico('step')}${h.move}</span><span>${ico(h.ranged ? 'eye' : 'blade')}${h.ranged ? 'дальній бій' : 'ближній бій'}</span></div>`;
function setup() {
  const two = A.mode !== 'net', sl = two ? A.slot : 0, h = heroBy(A.pick[sl]), names = A.mode === 'bot' ? ['Ваш герой', 'Герой бота'] : A.mode === 'hot' ? ['Перший гравець', 'Другий гравець'] : ['Ваш герой'];
  root.className = 'setup';
  root.innerHTML = `<header class="bar"><button class="btn sq" data-do="home" aria-label="До меню">←</button><h1>${A.mode !== 'net' ? 'Оберіть героїв' : A.invited ? 'Вас викликали на бій' : 'Онлайн із другом'}</h1></header>${two ? '' : netStop()}
    <div class="cols"><section>${two ? `<div class="slots">${names.map((n, i) => `<button class="slot ${sl === i ? 'on' : ''}" data-do="slot" data-i="${i}">${face(heroBy(A.pick[i]))}<span><small>${n}</small><b>${esc(heroBy(A.pick[i]).name)}</b></span></button>`).join('')}</div>` : ''}
      <div class="grid">${roster().map(x => `<button class="pk ${x.id === h.id ? 'on' : ''}" data-do="pick" data-i="${esc(x.id)}" aria-pressed="${x.id === h.id}">${face(x)}<b>${esc(x.name)}</b></button>`).join('')}</div></section>
    <section class="side"><div class="hero" style="--c:${h.color}">${face(h)}<div><h2>${esc(h.name)}</h2><p>${esc(h.title)}</p>${traits(h)}</div></div>
      <p><b>${G.ABIL[h.ability][0]}.</b> ${G.ABIL[h.ability][1]}</p>
      <p>${h.side.count ? `<b>${esc(h.side.name)}${h.side.count > 1 ? ' ×' + h.side.count : ''}.</b> Здоров’я ${h.side.hp}, ${h.side.ranged ? 'дальній' : 'ближній'} бій.` : '<b>Без помічника.</b> Б’ється сам.'}</p>
      <button class="btn ghost" data-do="deck" data-i="${esc(h.id)}">Переглянути колоду</button>
      <h3>Поле</h3><div class="maps">${Object.entries(G.MAPS).map(([k, n]) => `<button class="mp ${A.map === k ? 'on' : ''}" data-do="map" data-i="${k}" aria-pressed="${A.map === k}"><img src="a/map_${k}.webp" alt=""><b>${n}</b></button>`).join('')}</div>
      ${two ? '<button class="btn main go" data-do="start">До бою</button>' : netBox()}</section></div>`;
}
// Чому онлайн зараз недоступний і що з цим робити; порожньо, коли все гаразд.
function netStop() {
  if (Net.note) return Net.note();
  if (Net.state === 'wait' && !Net.slow) return '<div class="note"><p>З’єднуюся з базою гри…</p></div>';
  if (Net.state !== 'on') return `<div class="note"><h2>${Net.state === 'wait' ? 'База гри не відповідає' : 'Увійдіть у Claude, щоб грати онлайн'}</h2><p>Найчастіше так буває, коли гру відкрито за посиланням у браузері без входу.</p>
    <ol><li><b>Це ваша гра?</b> Увійдіть у свій обліковий запис Claude або відкрийте гру в застосунку Claude, потім оновіть сторінку.</li><li><b>Вас запросив друг?</b> Попросіть його додати вашу пошту в меню Share з роллю Editor. Увійдіть у Claude з цією поштою й відкрийте гру знову.</li></ol>
    <a class="btn main" href="https://claude.ai/login" target="_blank" rel="noopener">Увійти в Claude</a></div>`;
  if (Net.canWrite === false) return '<div class="note"><h2>Ваш доступ: лише перегляд</h2><p>Щоб робити ходи, потрібна роль Editor. Попросіть власника гри відкрити меню Share, додати вашу пошту й обрати Editor. Потім оновіть цю сторінку.</p></div>';
  return '';
}
function netBox() {
  if (netStop()) return '';
  const rooms = Net.rooms.filter(r => r.host !== Net.me);
  if (A.invited) return `<button class="btn main go" data-do="join" data-i="${esc(A.invited)}">Прийняти бій</button><button class="btn ghost" data-do="uninvite">Створити свою кімнату</button>`;
  return `<button class="btn main" data-do="create" ${A.busy ? 'disabled' : ''}>Створити кімнату</button>
    <form class="join" data-form="join"><label for="code">Або код друга</label><input id="code" maxlength="${Net.len}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${'ABCDEF'.slice(0, Net.len)}" value="${esc(A.typed || '')}"><button class="btn">Увійти</button></form>
    ${rooms.length ? `<h3>Відкриті кімнати</h3>${rooms.map(r => { const x = G.clean(r.heroes?.[0]); return `<button class="room" data-do="join" data-i="${esc(r.code)}">${face(x)}<span><b>${esc(x.name)}</b><small>${esc(G.MAPS[r.map] || '')}</small></span><i>${esc(r.code)}</i></button>`; }).join('')}` : ''}`;
}
function lobby() {
  if (Net.invite) {
    root.className = 'lobby';
    root.innerHTML = `<h1>Запросіть суперника</h1>${face(A.g.heroes[0])}<p>Надішліть другові посилання. Він відкриє його, обере героя, і бій почнеться. Акаунт не потрібен.</p>
      ${navigator.share ? '<button class="btn main" data-do="share">Надіслати посилання</button>' : ''}<button class="btn ${navigator.share ? '' : 'main'}" data-do="copylink">Скопіювати посилання</button>
      <p class="info">Код кімнати: <b class="codes">${esc(A.code)}</b></p><button class="btn ghost" data-do="closeroom">Закрити кімнату</button>`;
    return;
  }
  root.className = 'lobby';
  root.innerHTML = `<h1>Кімната ${esc(A.code)}</h1><p class="code">${esc(A.code)}</p><p>Чекаю на другого гравця. Він відкриває цю саму гру, тисне «Онлайн із другом» і вводить код.</p>${face(A.g.heroes[0])}<p class="info">${Net.owner ? 'Друга треба один раз запросити: меню Share, його пошта, роль Editor. За звичайним посиланням він зможе лише дивитися.' : 'Другому гравцеві потрібна роль Editor у цій грі, її дає власник через меню Share.'}</p>
    <button class="btn main" data-do="copy">Скопіювати код</button><button class="btn ghost" data-do="closeroom">Закрити кімнату</button>`;
}
function rules() {
  root.className = 'page';
  root.innerHTML = `<header class="bar"><button class="btn sq" data-do="home" aria-label="До меню">←</button><h1>Правила</h1></header><article>
  <p class="lead">Зведіть здоров’я ворожого героя до нуля. Помічники можуть полягти, але гра триває, доки стоїть герой.</p>
  <h2>Ваш хід: дві дії</h2><ul><li><b>Маневр.</b> Візьміть карту. Можете скинути одну карту з руки й додати число в її кутку до руху. Потім посуньте кожного свого бійця.</li><li><b>Атака.</b> Зіграйте карту атаки проти ворога, якого можете дістати. Суперник потайки обирає захист або приймає удар, далі обидві карти відкриваються.</li><li><b>Задум.</b> Зіграйте карту з сувоєм і виконайте її текст.</li></ul>
  <h2>Хто кого дістає</h2><p>Ближній бій б’є лише сусіднє коло, з’єднане лінією. Дальній бій дістає ще й кожного, хто стоїть у колі того самого кольору. Коло з кількома кольорами належить до кількох зон.</p>
  <h2>Бій</h2><p>Сила атаки мінус сила захисту дає кількість ран. Атака виграна, якщо завдала хоча б однієї рани, інакше виграв захист. Ефекти «Одразу» спрацьовують першими, далі «Під час бою», порівняння сил і «Після бою». На кожному кроці першим діє захисник.</p>
  <h2>Рух</h2><p>Крізь своїх проходити можна, крізь ворогів ні. На одному колі стоїть один боєць.</p>
  <h2>Дві особливості гри</h2><ul><li><b>Друге дихання.</b> Коли герой уперше втрачає половину здоров’я, він одразу бере 2 карти.</li><li><b>Втома.</b> Порожня колода не перемішується. Кожне наступне взяття карти ранить героя: на 1, потім на 2, на 3 і далі.</li></ul>
  <h2>Рука й колода</h2><p>У колоді 30 карт, стартова рука 5. Наприкінці ходу лишайте не більше 7 карт.</p>
  <h2>Види карт</h2><div class="deck">${[base[11].deck[1], base[11].deck[4], base[11].deck[3], base[11].deck[6]].map(c => `<div>${cardHtml(c)}<b>${G.TYPES[c.type]}</b></div>`).join('')}</div></article>`;
}
function modal(html, cls = '') { over.className = 'on ' + cls; over.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; over.querySelector('button')?.focus({ preventScroll: true }); }
function shut() { over.className = ''; over.innerHTML = ''; }
A.modal = modal; A.shut = shut;
const deckView = h => modal(`<header class="bar"><h2>${esc(h.name)}: колода</h2><button class="btn sq" data-do="shut" aria-label="Закрити">×</button></header><div class="deck">${h.deck.map(c => `<div>${cardHtml(c)}<b>×${c.count}</b></div>`).join('')}</div>`, 'wide');

// ---------- гра ----------
const view = () => A.mode === 'hot' ? (A.s.ask ? A.s.ask.p : A.shown ?? 0) : A.seat;
const mine = () => A.s.ask && A.s.win === null && (A.mode === 'hot' || A.s.ask.p === A.seat);
function begin(mode, H, s, seat, code = null) {
  Object.assign(A, { mode, H, s, seat, code, scr: 'game', sel: null, atk: null, clash: s.clash?.n || 0, shown: mode === 'hot' ? null : seat, err: null, over: false });
  shut(); paint(); next();
}
function store() { if (A.code) return; LS.set('local', A.s.win === null ? { mode: A.mode, H: A.H, s: A.s, seat: A.seat } : null); }
function play(i) {
  try { A.s = G.act(A.s, A.H, i); } catch (e) { toast(e.message); return; }
  A.sel = null; A.atk = null; if (A.code) Net.push(A.code, A.s, e => { if (A.err !== e) { A.err = e; paint(); } }); else store();
  after();
}
function after() { showClash(); draw(); next(); }
let botT; function next() {
  clearTimeout(botT); if (A.scr !== 'game') return;
  if (A.s.win !== null) { if (!over.className) setTimeout(finish, 500); return; }
  if (A.mode === 'bot' && A.s.ask.p !== A.seat && !over.className) botT = setTimeout(() => { if (A.scr === 'game' && A.mode === 'bot' && A.s.ask?.p !== A.seat) play(G.bot(A.s, A.H)); }, 850);
  if (A.mode === 'hot' && A.shown !== A.s.ask.p && !over.className) modal(`${face(A.H[A.s.ask.p])}<h2>Передайте пристрій</h2><p>Далі діє ${esc(A.H[A.s.ask.p].name)}.${A.s.ask.kind === 'defend' ? ' На вас напали: оберіть захист.' : ''}</p><button class="btn main" data-do="curtain">Я на місці</button>`, 'curtain');
}
function finish() {
  if (A.scr !== 'game' || A.s.win === null || over.className) return; const w = A.H[A.s.win], me = A.mode === 'hot' ? null : A.s.win === A.seat;
  modal(`${face(w)}<h2>${me === null ? esc(w.name) + ' перемагає' : me ? 'Перемога!' : 'Поразка'}</h2><p>${me === null ? '' : esc(w.name) + ' лишається на ногах. '}Ходів зіграно: ${esc(A.s.tn)}.</p>${A.code && A.seat ? '<p>Реванш починає той, хто створив кімнату.</p>' : '<button class="btn main" data-do="again">Реванш</button>'}<button class="btn" data-do="look">Оглянути поле</button><button class="btn ghost" data-do="quit">До меню</button>`, 'end');
}
function showClash() {
  const c = A.s.clash; if (!c || c.n <= A.clash) return; A.clash = c.n;
  const a = A.H[c.p].deck[c.ac], d = c.dc === null ? null : A.H[1 - c.p].deck[c.dc];
  modal(`<div class="duel"><div><small>${esc(c.a)}</small>${cardHtml(a, { cls: c.off?.[c.p] ? 'off' : '' })}<b class="pow">${esc(c.av)}</b></div><div><small>${esc(c.t)}</small>${d ? cardHtml(d, { cls: c.off?.[1 - c.p] ? 'off' : '' }) : '<div class="card none">Без захисту</div>'}<b class="pow">${esc(c.dv)}</b></div></div>
    <p class="res">${c.d > 0 ? `${esc(c.t)} отримує ${G.pl(c.d, 'рану', 'рани', 'ран')}${c.dead ? ' і полягає' : ''}` : 'Удар відбито'}</p><button class="btn main" data-do="unclash">Далі</button>`, 'clash');
}
function highlight() {
  const s = A.s, h = { nodes: new Set(), toks: new Set(), act: null }; if (!mine()) return h; const a = s.ask, p = a.p;
  if (a.kind === 'action' && A.sel !== null) { const at = G.attacks(s, A.H, p, s.pl[p].hand[A.sel]); if (at.length) { pickAtk(at); h.act = A.atk; at.filter(x => x.f === A.atk).forEach(x => h.toks.add(x.target)); } }
  if (a.kind === 'moves') { const it = a.list.find(x => x.f === A.atk) || a.list[0]; A.atk = it.f; h.act = it.f; G.spots(s, it).forEach(n => h.nodes.add(n)); }
  if (a.kind === 'pick') a.opts.forEach(t => h.toks.add(t));
  if (a.kind === 'defend') h.act = s.c.t;
  return h;
}
function pickAtk(at) { if (!at.some(x => x.f === A.atk)) A.atk = at[0].f; }
function usable(i) { const s = A.s, a = s.ask, p = a.p; return a.kind === 'action' ? G.attacks(s, A.H, p, i).length > 0 || G.canScheme(s, A.H, p, i) : a.kind === 'defend' ? G.defends(s, A.H, i) : ['boost', 'discard'].includes(a.kind); }
const b = (d, t, o = {}) => `<button class="btn ${o.main ? 'main' : ''} ${o.cls || ''}" data-do="${d}" ${o.i !== undefined ? `data-i="${o.i}"` : ''}>${t}</button>`;
function panel() {
  const s = A.s, a = s.ask;
  if (A.err) return `<p>${esc(A.err)}</p>${b('retry', 'Надіслати ще раз', { main: 1 })}`;
  if (s.win !== null) return `<p>Гру завершено.</p>${A.code && A.seat ? '' : b('again', 'Реванш', { main: 1 })}${b('quit', 'До меню')}`;
  if (A.code && Net.link === false && !mine()) return '<p class="wait">Зв’язок утрачено, відновлюю. Гра збережена.</p>';
  if (!mine()) return `<p class="wait">${a.kind === 'defend' ? `${esc(A.H[a.p].name)} обирає захист…` : `Діє ${esc(A.H[a.p].name)}…`}</p>`;
  const p = a.p, hand = s.pl[p].hand, idx = A.sel === null ? null : hand[A.sel], c = idx === null ? null : A.H[p].deck[idx];
  const info = (A.code && Net.link === false ? '<p class="bad">Немає зв’язку: хід надійде супернику, щойно він відновиться.</p>' : '') + (c ? `<div class="pinfo"><b>${esc(c.name)}</b> ${G.cardText(c).map(esc).join(' ') || 'Без ефекту.'}</div>` : '');
  if (a.kind === 'action') {
    const left = `Лишилося дій: ${esc(s.left)}`;
    if (!c) return `<p><b>Ваш хід.</b> ${left}. Оберіть карту або зробіть маневр.</p>${b('maneuver', s.pl[p].deck.length ? 'Маневр: +1 карта і рух' : `Маневр: рух і втома −${s.pl[p].tired + 1}`, { main: 1 })}`;
    const at = G.attacks(s, A.H, p, idx), fs = [...new Set(at.map(x => x.f))]; let out = info;
    if (at.length) { pickAtk(at); if (fs.length > 1) out += `<div class="chips">Атакує: ${fs.map(f => `<button class="chip ${f === A.atk ? 'on' : ''}" data-do="atk" data-i="${f}">${esc(s.f[f].name)}</button>`).join('')}</div>`; out += at.filter(x => x.f === A.atk).map(x => b('attack', `Атакувати: ${esc(s.f[x.target].name)}`, { main: 1, i: x.target })).join(''); }
    else if (G.canScheme(s, A.H, p, idx)) out += b('scheme', 'Виконати задум', { main: 1 });
    else out += `<p class="dimt">${c.type === 'defense' ? 'Це карта захисту: вона стане в пригоді, коли на вас нападуть.' : c.type === 'scheme' ? 'Зараз цей задум не зіграти.' : 'Ніхто з ворогів не в межах досяжності.'}</p>`;
    return out + b('unsel', 'Назад');
  }
  if (a.kind === 'boost') return `${info || '<p>Можете скинути карту, щоб пройти далі.</p>'}${c ? b('boost', `Скинути: +${c.boost} до руху`, { main: 1 }) : ''}${b('noboost', 'Рухатися без підсилення', { main: !c })}`;
  if (a.kind === 'moves') { const it = a.list.find(x => x.f === A.atk) || a.list[0], f = s.f[it.f]; return `<p><b>${esc(f.name)}:</b> ${a.blink ? 'оберіть вільне місце в зоні' : `до ${G.pl(it.n, 'кроку', 'кроків', 'кроків')}`}. Торкніться кола на полі.</p>${a.list.length > 1 ? `<div class="chips">${a.list.map(x => `<button class="chip ${x.f === it.f ? 'on' : ''}" data-do="mover" data-i="${x.f}">${esc(s.f[x.f].name)}</button>`).join('')}</div>` : ''}${b('done', 'Завершити рух')}`; }
  if (a.kind === 'defend') return `<p><b>${esc(s.f[s.c.a].name)}</b> атакує: ${esc(s.f[s.c.t].name)}. Оберіть захист.</p>${info}${c ? b('defend', 'Захищатися цією картою', { main: 1 }) : ''}${b('nodef', 'Прийняти удар')}`;
  if (a.kind === 'pick') return `<p>${a.op === 'damage' ? `Кому завдати ${G.pl(a.n, 'рану', 'рани', 'ран')}?` : `Кого посунути до ${G.pl(a.n, 'кроку', 'кроків', 'кроків')}?`}</p>${a.opts.map(t => b('target', esc(s.f[t].name), { main: 1, i: t })).join('')}${a.skip ? b('skip', 'Пропустити') : ''}`;
  if (a.kind === 'discard') return `<p>У руці забагато карт. Скиньте до ${G.RULES.handMax}.</p>${info}${c ? b('discard', 'Скинути цю карту', { main: 1 }) : ''}`;
  return '';
}
const plate = p => { const h = A.H[p], P0 = A.s.pl[p], me = p === view(); return `<div class="plate ${me ? 'me' : 'foe'} ${A.s.ask?.p === p ? 'turn' : ''}">${face(h)}<div><b>${esc(h.name)}</b><div class="fs">${(fs => `<span>${ico('heart')}${esc(fs[0].hp)}/${esc(fs[0].max)}</span>${fs[1] ? `<span class="${fs.slice(1).some(f => f.hp > 0) ? '' : 'dead'}">${esc(h.side.name)}: ${fs.slice(1).map(f => esc(f.hp)).join(', ')}</span>` : ''}`)(A.s.f.filter(f => f.p === p).sort((x, y) => y.hero - x.hero))}</div></div><div class="cnt"><span>Рука <b>${P0.hand.length}</b></span><button data-do="pile" data-i="${p}">Колода <b>${P0.deck.length}</b></button></div></div>`; };
function paint() { // повна побудова екрана гри
  if (A.scr !== 'game') return;
  root.className = 'game';
  root.innerHTML = `<div class="top"><button class="btn sq" data-do="quit" aria-label="Вийти">←</button><div id="foe"></div><button class="btn sq" data-do="log" aria-label="Перебіг бою">${ico('scheme')}</button></div><div id="bd"></div><div class="dock"><div id="mep"></div><div id="act" aria-live="polite"></div><div id="hand"></div></div><aside id="log"></aside>`;
  $('#bd').append(Board.make(A.s, A.H, view())); draw();
}
function draw() {
  if (A.scr !== 'game' || !$('#bd')) return; const s = A.s, me = view(), hide = A.mode === 'hot' && A.shown !== me;
  const hand = s.pl[me].hand; if (A.sel !== null && A.sel >= hand.length) A.sel = null;
  Board.update(s, me, highlight());
  $('#foe').innerHTML = plate(1 - me); $('#mep').innerHTML = plate(me); $('#act').innerHTML = panel();
  const hb = $('#hand'), x = hb.scrollLeft;
  hb.innerHTML = hide ? '' : hand.map((i, k) => cardHtml(A.H[me].deck[i], { do: 'card', i: k, sel: k === A.sel, dim: mine() && !usable(i) })).join('') || '<p class="dimt">Рука порожня</p>'; hb.scrollLeft = x;
  $('#log').className = A.logOpen ? 'on' : ''; $('#log').innerHTML = `<h2>Перебіг бою</h2>${s.log.slice().reverse().map(l => `<p class="${l.p === me ? 'me' : 'foe'}">${esc(l.t)}</p>`).join('')}`;
  document.title = (mine() && A.mode === 'net' ? 'Ваш хід · ' : '') + 'Тінь сьоґуна';
}
function go(scr) { A.scr = scr; shut(); ({ home, setup, lobby, rules, game: paint, shop: Editor.list, edit: Editor.edit })[scr](); scrollTo(0, 0); }
A.go = go;

// ---------- онлайн ----------
function enter(code, g, seat) {
  A.mode = 'net'; A.code = code; A.g = g; A.seat = seat; A.invited = null; LS.set('online', { code, seat }); let open = false, first = null;
  // Кімната й стан бою приходять окремо і в будь-якому порядку: починаємо, коли є обидва.
  const ready = () => { if (!open && first && A.g?.heroes?.[1]) { open = true; begin('net', A.g.heroes.map(G.clean), first, seat, code); } };
  Net.watch(code, (d, cached) => {
    if (A.code !== code) return; if (!d) { if (!cached && A.scr === 'lobby') leave(); return; } A.g = d; if (d.st === 'open' && A.scr !== 'lobby') go('lobby'); ready();
  }, s => {
    if (A.code !== code) return; if (!open) { first = s; ready(); return; }
    if (s.v <= A.s.v) return; const fresh = A.s.win !== null && s.win === null; A.s = s; A.sel = null; A.atk = null;
    if (fresh) { A.clash = s.clash?.n || 0; shut(); paint(); next(); } else after();
  }, () => { A.err = 'З’єднання з кімнатою втрачено. Перезавантажте сторінку, гра збережена.'; if (A.scr === 'game') draw(); else toast(A.err); });
}
function leave() { Net.stop(); A.code = null; LS.set('online', null); go('home'); }
async function join(code) {
  code = code.trim().toUpperCase(); if (code.length !== Net.len) return toast(`Код кімнати має ${G.pl(Net.len, 'знак', 'знаки', 'знаків')}.`); if (A.busy) return; A.busy = true;
  try {
    const g = await Net.look(code);
    if (!g) toast('Кімнати з таким кодом немає.');
    else if (g.host === Net.me) enter(code, g, 0); else if (g.guest === Net.me) enter(code, g, 1);
    else if (g.st === 'open') { const r = await Net.join(code, heroBy(A.pick[0])); enter(code, { ...g, heroes: r.heroes, st: 'on' }, 1); }
    else { A.back = { code, g }; modal(`<h2>Кімната ${esc(code)} вже грає</h2><p>Якщо ви повертаєтеся з іншого пристрою, оберіть свого героя.</p>${g.heroes.map((h, i) => b('seat', esc(G.clean(h).name), { i, main: 1 })).join('')}${b('shut', 'Скасувати')}`); }
  } catch (e) { toast(e.msg || Net.why(e)); } A.busy = false;
}

// ---------- кліки ----------
const D = {
  home: () => go('home'), rules: () => go('rules'), shop: () => go('shop'), shut,
  mode: i => { A.mode = i; A.slot = 0; go('setup'); }, slot: i => { A.slot = +i; setup(); }, map: i => { A.map = i; setup(); },
  pick: i => { A.pick[A.mode === 'net' ? 0 : A.slot] = i; LS.set('pick', A.pick); const y = scrollY; setup(); scrollTo(0, y); root.querySelector('.pk.on')?.focus({ preventScroll: true }); },
  deck: i => deckView(heroBy(i)), pile: i => deckView(A.H[+i]),
  start: () => { const H = A.pick.map(heroBy); begin(A.mode, H, G.newGame(H, A.map), 0); store(); },
  reslocal: () => { const l = LS.get('local'); begin(l.mode, l.H.map(G.clean), l.s, l.seat); },
  resume: async () => { const l = LS.get('online'); if (Net.state === 'wait') return toast('Ще з’єднуюся, спробуйте за мить.'); if (!Net.db) return toast('Онлайн зараз недоступний.'); try { const g = await Net.look(l.code); if (g) enter(l.code, g, l.seat); else { toast('Цієї кімнати вже немає.'); leave(); } } catch (e) { toast(Net.why(e)); } },
  create: async () => { if (A.busy) return; A.busy = true; try { const h = heroBy(A.pick[0]), code = await Net.create(h, A.map); A.code = code; A.g = { heroes: [h, null], st: 'open' }; go('lobby'); enter(code, A.g, 0); } catch (e) { toast(Net.why(e)); } A.busy = false; },
  join, seat: i => { shut(); enter(A.back.code, A.back.g, +i); },
  copy: () => navigator.clipboard.writeText(A.code).then(() => toast('Код скопійовано'), () => toast('Скопіюйте код вручну: ' + A.code)),
  share: () => navigator.share({ title: 'Тінь сьоґуна', text: 'Викликаю тебе на бій!', url: Net.invite(A.code) }).catch(() => {}),
  copylink: () => navigator.clipboard.writeText(Net.invite(A.code)).then(() => toast('Посилання скопійовано'), () => toast(Net.invite(A.code))),
  uninvite: () => { A.invited = null; history.replaceState(null, '', location.pathname); setup(); },
  closeroom: () => { const c = A.code; leave(); Net.game(c).delete().catch(() => {}); },
  card: i => { if (A.mode === 'hot' && A.shown !== view()) return; A.sel = A.sel === +i ? null : +i; A.atk = null; draw(); }, unsel: () => { A.sel = null; draw(); }, atk: i => { A.atk = +i; draw(); }, mover: i => { A.atk = +i; draw(); },
  maneuver: () => play({ t: 'maneuver' }), attack: i => play({ t: 'attack', card: cur(), f: A.atk, target: +i }), scheme: () => play({ t: 'scheme', card: cur() }),
  boost: () => play({ card: cur() }), noboost: () => play({ card: null }), done: () => play({ t: 'done' }), defend: () => play({ card: cur() }), nodef: () => play({ card: null }), target: i => play({ t: 'pick', target: +i }), skip: () => play({ t: 'skip' }), discard: () => play({ card: cur() }),
  node: i => { if (mine() && A.s.ask.kind === 'moves' && highlight().nodes.has(+i)) play({ t: 'move', f: A.atk, to: +i }); },
  tok: i => {
    if (!mine()) return; const a = A.s.ask; i = +i;
    if (a.kind === 'moves' && a.list.some(x => x.f === i)) { A.atk = i; return draw(); }
    if (a.kind === 'pick' && a.opts.includes(i)) return play({ t: 'pick', target: i });
    if (a.kind === 'action' && A.sel !== null) { const at = G.attacks(A.s, A.H, a.p, cur()); if (at.some(x => x.f === i)) { A.atk = i; return draw(); } if (at.some(x => x.f === A.atk && x.target === i)) return play({ t: 'attack', card: cur(), f: A.atk, target: i }); }
  },
  unclash: () => { shut(); draw(); next(); }, curtain: () => { A.shown = A.s.ask.p; shut(); paint(); },
  look: shut, log: () => { A.logOpen = !A.logOpen; draw(); }, retry: () => { A.err = null; draw(); Net.push(A.code, A.s, e => { A.err = e; draw(); }); },
  quit: () => { clearTimeout(botT); if (A.code) { const done = A.s.win !== null, c = A.code; Net.stop(); A.code = null; if (done) LS.set('online', null); } go('home'); },
  again: () => { shut(); const s = G.newGame(A.H, A.s.map, 1 - (A.s.first ?? A.s.win), A.s.v + 1); if (A.code) { A.s = s; A.clash = 0; A.sel = null; paint(); Net.push(A.code, s, e => { A.err = e; draw(); }); } else { begin(A.mode, A.H, s, A.seat); store(); } },
};
const cur = () => A.s.pl[A.s.ask.p].hand[A.sel];
document.addEventListener('click', e => {
  const t = e.target.closest('[data-do]'); if (!t || t.disabled) return;
  const f = D[t.dataset.do] || Editor.do[t.dataset.do]; if (f) f(t.dataset.i, t);
});
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.form === 'join') join($('#code').value); });
document.addEventListener('input', e => { if (e.target.id === 'code') A.typed = e.target.value = e.target.value.toUpperCase(); else Editor.input(e.target); });
document.addEventListener('change', e => Editor.change(e.target));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && over.querySelector('[data-do=shut]')) shut(); });

Net.init(() => { if (A.scr === 'game' && A.code && Net.web) draw(); if (A.scr === 'setup' && document.activeElement?.id !== 'code') setup(); if (A.scr === 'shop') Editor.list(); if (Net.state !== 'wait' && A.wantBack) { A.wantBack = false; D.resume(); } });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ scr: A.scr, code: A.code, mode: A.mode }));
const invited = () => { // відкрито за посиланням-запрошенням
  const c = Net.invited?.(); if (!c) return false;
  if (LS.get('online')?.code === c) { A.wantBack = true; go('home'); return true; }
  A.invited = c; A.mode = 'net'; go('setup'); return true;
};
if (Net.web) addEventListener('hashchange', () => { if (A.scr !== 'game') invited(); });
const start = d => { d = d || {}; if (invited()) return; if (d.scr === 'game' && !d.code && LS.get('local')) return D.reslocal(); if (d.code) A.wantBack = true; if (d.scr === 'edit' && Editor.restore()) return go('edit'); if (d.scr === 'setup') { A.mode = d.mode || 'bot'; return go('setup'); } go(d.scr === 'shop' || d.scr === 'rules' ? d.scr : 'home'); };
hot?.ready ? hot.ready(start) : start(hot?.data);
}
