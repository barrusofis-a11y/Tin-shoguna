// «Тінь сьоґуна»: правила гри. Чисті функції над станом у JSON, без звернень до сторінки.
const G = (() => {
  const RULES = { hand0: 5, handMax: 7, deck: 30, actions: 2 };

  // ---------- словники для карт, здібностей і редактора ----------
  const pl = (n, a, b, c) => { const d = n % 10, h = n % 100; return n + ' ' + (d === 1 && h !== 11 ? a : d >= 2 && d <= 4 && (h < 12 || h > 14) ? b : c); };
  const cards = n => pl(n, 'карту', 'карти', 'карт');
  const wounds = n => pl(n, 'рану', 'рани', 'ран');
  const steps = n => pl(n, 'крок', 'кроки', 'кроків');
  const TYPES = { attack: 'Атака', defense: 'Захист', both: 'Двобічна', scheme: 'Задум' };
  const WHO = { any: 'Будь-хто', hero: 'Лише герой', side: 'Лише помічник' };
  const WHEN = { now: 'Одразу', during: 'Під час бою', after: 'Після бою' };
  const COND = {
    always: ['завжди', ''],
    win: ['якщо ви виграли бій', 'якщо ви виграли бій'],
    lose: ['якщо ви програли бій', 'якщо ви програли бій'],
    near: ['якщо бійці поруч', 'якщо бійці стоять поруч'],
    far: ['якщо бійці не поруч', 'якщо бійці не стоять поруч'],
    ally: ['якщо поруч із ворогом є ваш інший боєць', 'якщо поруч із ворогом є ще один ваш боєць'],
    low: ['якщо у героя половина здоров’я чи менше', 'якщо у вашого героя половина здоров’я чи менше'],
  };
  // [назва в редакторі, текст у бою, текст у задумі | null, чи є число]
  const OPS = {
    power: ['+ до сили карти', n => `+${n} до сили цієї карти`, null, 1],
    weaken: ['− до сили карти ворога', n => `−${n} до сили карти ворога`, null, 1],
    cancel: ['скасувати ефекти карти ворога', () => 'скасуйте ефекти карти ворога', null, 0],
    draw: ['взяти карти', n => `візьміть ${cards(n)}`, n => `візьміть ${cards(n)}`, 1],
    discard: ['суперник скидає карти', n => `суперник скидає ${cards(n)} навмання`, n => `суперник скидає ${cards(n)} навмання`, 1],
    damage: ['завдати ран', n => `ворожий боєць отримує ${wounds(n)}`, n => `ворог у зоні вашого героя або поруч отримує ${wounds(n)}`, 1],
    storm: ['рани всім ворогам у зоні героя', n => `кожен ворог у зоні вашого героя отримує ${wounds(n)}`, n => `кожен ворог у зоні вашого героя отримує ${wounds(n)}`, 1],
    heal: ['зцілити героя', n => `герой відновлює ${n} здоров’я`, n => `герой відновлює ${n} здоров’я`, 1],
    move: ['рух', n => `ваш боєць проходить до ${steps(n)}`, n => `кожен ваш боєць проходить до ${steps(n)}`, 1],
    push: ['посунути ворога', n => `посуньте ворожого бійця до ${steps(n)}`, n => `посуньте ворога в зоні вашого героя або поруч до ${steps(n)}`, 1],
    blink: ['переставити бійця в межах зони', () => 'переставте свого бійця на вільне місце його зони', () => 'переставте героя на вільне місце його зони', 0],
    action: ['додаткова дія', n => `у свій хід отримайте ще ${pl(n, 'дію', 'дії', 'дій')}`, n => `отримайте ще ${pl(n, 'дію', 'дії', 'дій')}`, 1],
    recover: ['повернути карти з відбою', n => `поверніть у руку ${cards(n)} з верху відбою`, n => `поверніть у руку ${cards(n)} з верху відбою`, 1],
    revive: ['повернути помічника', () => 'полеглий помічник повертається поруч із героєм', () => 'полеглий помічник повертається поруч із героєм', 0],
  };
  const ABIL = {
    none: ['Без здібності', 'Покладається лише на колоду.'],
    spark: ['Іскра', 'На початку свого ходу можете завдати 1 рану ворогу в зоні героя.'],
    pack: ['Стрій', 'Ваші атаки мають +1 до сили, якщо поруч із ціллю стоїть ще один ваш боєць.'],
    slip: ['Легкий крок', 'Після кожної вашої атаки боєць, що атакував, може пройти до 2 кроків.'],
    watch: ['Спостереження', 'Після маневру візьміть ще 1 карту, якщо в зоні героя немає ворогів.'],
    regen: ['Загартування', 'На початку свого ходу герой відновлює 1 здоров’я, якщо поруч немає ворогів.'],
    armor: ['Обладунок', 'Перше поранення героя за хід менше на 1.'],
    third: ['Третя куля', 'Кожна третя атака героя пробиває захист: сила карти захисту дорівнює 0.'],
    aim: ['Приціл', 'Кожна друга вдала атака героя завдає ще 1 рану.'],
    phase: ['Фазовий зсув', 'Після маневру можете переставити героя на вільне місце його зони.'],
    fly: ['Крила', 'Герой рухається крізь ворогів.'],
    grit: ['Зуби на місці', 'Коли герой програє бій у захисті, візьміть 1 карту.'],
    sand: ['Зибучий пісок', 'Вороги, що починають маневр у зоні героя, проходять на 1 крок менше.'],
    amp: ['Підсилювач', 'Після вдалої атаки героя можете посунути ціль на 1 крок.'],
  };
  const fxText = (e, scheme) => {
    const o = OPS[e.op]; if (!o) return '';
    const body = (scheme && o[2] ? o[2] : o[1])(e.n), c = COND[e.cond][1];
    const s = c ? `${c}, ${body}` : body;
    return (scheme ? '' : WHEN[e.when] + ': ') + (scheme ? s[0].toUpperCase() + s.slice(1) : s) + '.';
  };
  const cardText = c => c.fx.map(e => fxText(e, c.type === 'scheme'));

  // ---------- поля ----------
  const DEFS = {
    slum: { name: 'Нетрі', gaps: [8, 14, 19, 25], seed: 7,
      zones: [['#ffc53d', 120, 120], ['#3fb7ff', 590, 130], ['#ff4d5e', 360, 350], ['#c17bff', 130, 590], ['#4be08a', 600, 580]], start: [[70, 640], [660, 70]] },
    docks: { name: 'Доки', gaps: [4, 12, 16, 28], seed: 23,
      zones: [['#3fb7ff', 300, 90], ['#ff4d5e', 630, 250], ['#ffc53d', 110, 330], ['#4be08a', 560, 580], ['#c17bff', 220, 620]], start: [[60, 80], [660, 640]] },
  };
  const hash = (a, b) => { let h = Math.imul(a * 73856093 ^ b * 19349663, 2654435761); h ^= h >>> 13; return Math.abs(Math.imul(h, 1274126177) >>> 8); };
  const built = {};
  function map(id) {
    if (built[id]) return built[id];
    const d = DEFS[id] || DEFS.slum, N = []; let k = 0;
    for (let r = 0; r < 6; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++, k++) {
      const x = (r % 2 ? 120 : 60) + c * 120 + hash(k, d.seed) % 25 - 12, y = 65 + r * 118 + hash(k, d.seed + 9) % 25 - 12;
      if (d.gaps.includes(k)) continue;
      const ds = d.zones.map((z, i) => [Math.hypot(z[1] - x, z[2] - y), i]).sort((a, b) => a[0] - b[0]);
      N.push({ x, y, z: ds.filter(q => q[0] - ds[0][0] < 48).slice(0, 3).map(q => q[1]) });
    }
    const E = [];
    N.forEach((a, i) => N.forEach((b, j) => { if (i < j && Math.hypot(a.x - b.x, a.y - b.y) < 160) E.push([i, j]); }));
    const deg = N.map((_, i) => E.filter(e => e.includes(i)).length);
    const keep = E.filter(([i, j]) => { if (hash(i * 31 + 1, j + d.seed) % 100 < 28 && deg[i] > 3 && deg[j] > 3) { deg[i]--; deg[j]--; return false; } return true; });
    const adj = N.map(() => []); keep.forEach(([i, j]) => { adj[i].push(j); adj[j].push(i); });
    const near = (x, y) => N.map((n, i) => [Math.hypot(n.x - x, n.y - y), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    return built[id] = { id, name: d.name, nodes: N, edges: keep, adj, zones: d.zones.map(z => z[0]), start: d.start.map(s => near(...s)) };
  }

  // ---------- запити до стану ----------
  const clone = o => JSON.parse(JSON.stringify(o));
  const hero = (s, p) => s.f.find(f => f.p === p && f.hero);
  const alive = (s, p) => s.f.filter(f => f.hp > 0 && (p === undefined || f.p === p));
  const at = (s, n) => s.f.find(f => f.hp > 0 && f.at === n);
  const isAdj = (s, a, b) => map(s.map).adj[a.at].includes(b.at);
  const sameZone = (s, a, b) => { const N = map(s.map).nodes; return N[a.at].z.some(z => N[b.at].z.includes(z)); };
  const card = (H, p, i) => H[p].deck[i];
  function reach(s, id, n) {
    const f = s.f[id], m = map(s.map), seen = { [f.at]: 0 }, q = [f.at], out = [];
    while (q.length) { const c = q.shift(); if (seen[c] >= n) continue;
      for (const x of m.adj[c]) { if (x in seen) continue; const o = at(s, x); if (o && o.p !== f.p && !f.fly) continue; seen[x] = seen[c] + 1; q.push(x); if (!o) out.push(x); } }
    return out;
  }
  function zoneSpots(s, id) { const N = map(s.map).nodes, z = N[s.f[id].at].z; return N.map((_, i) => i).filter(i => N[i].z.some(q => z.includes(q)) && !at(s, i)); }
  const spots = (s, it) => s.ask.blink ? zoneSpots(s, it.f) : reach(s, it.f, it.n);
  const targets = (s, id) => { const f = s.f[id]; return alive(s, 1 - f.p).filter(t => isAdj(s, f, t) || f.ranged && sameZone(s, f, t)).map(t => t.id); };
  const fits = (c, f, use) => (c.type === use || c.type === 'both' && use !== 'scheme') && (c.who === 'any' || (c.who === 'hero') === f.hero);
  // усі можливі атаки цією картою: [{f, target}]
  const attacks = (s, H, p, i) => alive(s, p).filter(f => fits(card(H, p, i), f, 'attack')).flatMap(f => targets(s, f.id).map(t => ({ f: f.id, target: t })));
  const canScheme = (s, H, p, i) => { const c = card(H, p, i); return c.type === 'scheme' && (c.who !== 'side' || alive(s, p).some(f => !f.hero)); };
  const defends = (s, H, i) => fits(card(H, s.ask.p, i), s.f[s.c.t], 'defense');

  // ---------- зміни стану ----------
  const say = (s, p, t) => { s.log.push({ p, t }); if (s.log.length > 60) s.log.shift(); };
  function hurt(s, H, id, n) {
    const f = s.f[id]; if (n <= 0 || f.hp <= 0 || s.win !== null) return 0;
    if (f.hero && H[f.p].ability === 'armor' && s.pl[f.p].armor !== s.tn) { s.pl[f.p].armor = s.tn; n--; if (!n) { say(s, f.p, `Обладунок захищає: ${f.name}`); return 0; } }
    f.hp = Math.max(0, f.hp - n);
    say(s, f.p, `${f.name}: −${n} здоров’я${f.hp ? '' : ', боєць полягає'}`);
    if (f.hero && !f.hp) { s.win = 1 - f.p; s.ask = null; s.q = []; return n; }
    const P = s.pl[f.p];
    if (f.hero && !P.wind && f.hp <= f.max / 2) { P.wind = true; const k = Math.min(2, P.deck.length); for (let i = 0; i < k; i++) P.hand.push(P.deck.pop()); say(s, f.p, `Друге дихання: ${f.name} бере ${cards(k)}`); }
    return n;
  }
  function draw(s, H, p, n) {
    const P = s.pl[p];
    for (let i = 0; i < n && s.win === null; i++) {
      if (P.deck.length) P.hand.push(P.deck.pop());
      else { P.tired++; say(s, p, `Колода порожня, втома: ${P.tired}`); hurt(s, H, hero(s, p).id, P.tired); }
    }
  }
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function newGame(H, mapId, first = Math.random() < .5 ? 0 : 1, v = 1) {
    const m = map(mapId), s = { v, map: m.id, turn: first, tn: 0, left: 0, q: [{ k: 'turn' }], ask: null, c: null, clash: null, win: null, log: [], pl: [], f: [] };
    H.forEach((h, p) => {
      const deck = shuffle(h.deck.flatMap((c, i) => Array(c.count).fill(i)));
      s.pl.push({ hand: deck.splice(-RULES.hand0), deck, disc: [], tired: 0, wind: false, armor: -1, atk: 0, hit: 0 });
      const add = (hero, n, name, o) => s.f.push({ id: s.f.length, p, hero, name, hp: o.hp, max: o.hp, move: h.move, ranged: !!o.ranged, fly: hero && h.ability === 'fly', at: m.start[p][n] });
      add(true, 0, h.name, h);
      for (let i = 0; i < h.side.count; i++) add(false, i + 1, h.side.count > 1 ? `${h.side.name} ${i + 1}` : h.side.name, h.side);
    });
    return run(s, H);
  }

  function condOk(s, st) {
    const e = st.e, p = st.p, h = hero(s, p);
    if (e.cond === 'always') return true;
    if (e.cond === 'low') return h.hp <= h.max / 2;
    if (!s.c) return false;
    if (e.cond === 'win') return s.c.won === p;
    if (e.cond === 'lose') return s.c.won === 1 - p;
    const me = s.f[p === s.f[s.c.a].p ? s.c.a : s.c.t], op = s.f[me.id === s.c.a ? s.c.t : s.c.a];
    if (e.cond === 'near') return isAdj(s, me, op);
    if (e.cond === 'far') return !isAdj(s, me, op);
    if (e.cond === 'ally') return alive(s, p).some(f => f.id !== me.id && isAdj(s, f, op));
    return false;
  }
  function effect(s, H, st) {
    const { e, p } = st, c = s.c, h = hero(s, p);
    if (c && c.off[p]) return;
    if (!condOk(s, st)) return;
    const mineA = c && s.f[c.a].p === p, me = c ? s.f[mineA ? c.a : c.t] : h, op = c ? s.f[mineA ? c.t : c.a] : null;
    const foes = () => alive(s, 1 - p).filter(t => isAdj(s, h, t) || sameZone(s, h, t)).map(t => t.id);
    switch (e.op) {
      case 'power': if (c) c.mod[p] += e.n; break;
      case 'weaken': if (c) c.mod[1 - p] -= e.n; break;
      case 'cancel': if (c) c.off[1 - p] = true; break;
      case 'draw': say(s, p, `${H[p].name}: +${cards(e.n)}`); draw(s, H, p, e.n); break;
      case 'discard': { const P = s.pl[1 - p], k = Math.min(e.n, P.hand.length); for (let i = 0; i < k; i++) P.disc.push(P.hand.splice(Math.floor(Math.random() * P.hand.length), 1)[0]); if (k) say(s, 1 - p, `${H[1 - p].name} скидає ${cards(k)}`); break; }
      case 'damage': if (c) hurt(s, H, op.id, e.n); else { const o = foes(); if (o.length) s.ask = { p, kind: 'pick', op: 'damage', n: e.n, opts: o }; } break;
      case 'storm': alive(s, 1 - p).filter(t => sameZone(s, h, t)).forEach(t => hurt(s, H, t.id, e.n)); break;
      case 'heal': { const k = Math.min(e.n, h.max - h.hp); h.hp += k; if (k) say(s, p, `${h.name}: +${k} здоров’я`); break; }
      case 'move': askMoves(s, p, c ? [me] : alive(s, p), () => e.n); break;
      case 'push': if (c) askMoves(s, p, [op], () => e.n); else { const o = foes(); if (o.length) s.ask = { p, kind: 'pick', op: 'push', n: e.n, opts: o }; } break;
      case 'blink': if (me.hp > 0) s.ask = { p, kind: 'moves', blink: true, list: [{ f: me.id, n: 0 }] }; break;
      case 'action': if (s.turn === p) s.left += e.n; break;
      case 'recover': { const P = s.pl[p], got = P.disc.splice(-e.n); P.hand.push(...got); if (got.length) say(s, p, `${H[p].name} повертає ${cards(got.length)} з відбою`); break; }
      case 'revive': { const d = s.f.find(f => f.p === p && !f.hero && f.hp <= 0), m = map(s.map); const spot = m.adj[h.at].find(n => !at(s, n)); if (d && spot !== undefined) { d.hp = d.max; d.at = spot; say(s, p, `${d.name} повертається`); } break; }
    }
  }
  function askMoves(s, p, fs, n) {
    const list = fs.filter(f => f.hp > 0).map(f => ({ f: f.id, n: n(f) })).filter(i => reach(s, i.f, i.n).length);
    if (list.length) s.ask = { p, kind: 'moves', list };
  }
  function step(s, H, st) {
    const t = s.turn;
    if (st.k === 'turn') {
      s.tn++; s.left = RULES.actions;
      const h = hero(s, t), ab = H[t].ability;
      if (ab === 'regen' && h.hp < h.max && !alive(s, 1 - t).some(f => isAdj(s, h, f))) { h.hp++; say(s, t, `${h.name}: +1 здоров’я`); }
      if (ab === 'spark') { const o = alive(s, 1 - t).filter(f => sameZone(s, h, f)).map(f => f.id); if (o.length) s.ask = { p: t, kind: 'pick', op: 'damage', n: 1, opts: o, skip: true }; }
    } else if (st.k === 'act') {
      if (s.left > 0) s.ask = { p: t, kind: 'action' };
      else if (s.pl[t].hand.length > RULES.handMax) s.ask = { p: t, kind: 'discard' };
      else { s.turn = 1 - t; s.q.push({ k: 'turn' }); }
    } else if (st.k === 'walk') askMoves(s, t, alive(s, t), f => Math.max(1, f.move + st.boost - (H[1 - t].ability === 'sand' && sameZone(s, hero(s, 1 - t), f) ? 1 : 0)));
    else if (st.k === 'watch') { const h = hero(s, t); if (s.pl[t].deck.length && !alive(s, 1 - t).some(f => sameZone(s, h, f))) draw(s, H, t, 1); }
    else if (st.k === 'phase') { const h = hero(s, t); if (zoneSpots(s, h.id).length) s.ask = { p: t, kind: 'moves', blink: true, list: [{ f: h.id, n: 0 }] }; }
    else if (st.k === 'abil') {
      const c = s.c, A = s.f[c.a], T = s.f[c.t], P = s.pl[A.p], ab = H[A.p].ability, win = c.won === A.p;
      if (ab === 'slip') askMoves(s, A.p, [A], () => 2);
      if (A.hero && win && ab === 'amp') askMoves(s, A.p, [T], () => 1);
      if (A.hero && win && ab === 'aim' && ++P.hit % 2 === 0) { say(s, A.p, `Приціл: ${A.name} б’є точно в ціль`); hurt(s, H, T.id, 1); }
      if (T.hero && win && T.hp > 0 && H[T.p].ability === 'grit' && s.pl[T.p].deck.length) draw(s, H, T.p, 1);
    } else if (st.k === 'fx') effect(s, H, st);
    else if (st.k === 'cmp') {
      const c = s.c, A = s.f[c.a], T = s.f[c.t], ac = card(H, A.p, c.ac), dc = c.dc === null ? null : card(H, T.p, c.dc);
      let av = ac.value + c.mod[A.p];
      if (H[A.p].ability === 'pack' && alive(s, A.p).some(f => f.id !== A.id && isAdj(s, f, T))) av++;
      av = Math.max(0, av); let dv = dc ? Math.max(0, dc.value + c.mod[T.p]) : 0;
      if (A.hero && H[A.p].ability === 'third' && ++s.pl[A.p].atk % 3 === 0 && dv) { dv = 0; say(s, A.p, 'Третя куля пробиває захист'); }
      const d = Math.max(0, av - dv);
      c.won = d > 0 ? A.p : T.p;
      const real = hurt(s, H, T.id, d);
      s.clash = { n: s.v, p: A.p, a: A.name, t: T.name, ac: c.ac, dc: c.dc, av, dv, d: real, off: c.off, dead: T.hp <= 0 };
      say(s, A.p, `${A.name} б’є «${ac.name}» (${av}), ${T.name} ${dc ? `відповідає «${dc.name}» (${dv})` : 'без захисту'}: ран ${real}`);
    } else if (st.k === 'toss') s.pl[st.p].disc.push(st.i); // карта задуму йде у відбій після своїх ефектів
    else if (st.k === 'endc') {
      const c = s.c; s.pl[s.f[c.a].p].disc.push(c.ac); if (c.dc !== null) s.pl[s.f[c.t].p].disc.push(c.dc); s.c = null;
    }
  }
  function run(s, H) {
    while (!s.ask && s.win === null) { if (!s.q.length) s.q.push({ k: 'act' }); step(s, H, s.q.shift()); }
    return s;
  }
  const take = (P, i) => { const k = P.hand.indexOf(i); if (k < 0) throw Error('Цієї карти немає в руці'); P.hand.splice(k, 1); };
  const need = (ok, m) => { if (!ok) throw Error(m || 'Так зробити не можна'); };

  // Єдина точка входу: намір гравця, якого зараз чекає гра.
  function act(s0, H, i) {
    const s = clone(s0), a = s.ask; need(a && s.win === null);
    const p = a.p, P = s.pl[p]; s.v++;
    if (a.kind === 'action') {
      if (i.t === 'maneuver') {
        s.left--; s.ask = null; say(s, p, `${H[p].name}: маневр`); draw(s, H, p, 1);
        if (s.win === null) s.ask = { p, kind: 'boost' };
      } else if (i.t === 'attack') {
        need(attacks(s, H, p, i.card).some(x => x.f === i.f && x.target === i.target)); take(P, i.card);
        s.left--; s.c = { a: i.f, t: i.target, ac: i.card, dc: null, mod: [0, 0], off: [false, false], won: null };
        say(s, p, `${s.f[i.f].name} атакує: ${s.f[i.target].name}`);
        s.ask = { p: 1 - p, kind: 'defend' };
      } else if (i.t === 'scheme') {
        need(canScheme(s, H, p, i.card)); take(P, i.card); s.left--; s.ask = null;
        const c = card(H, p, i.card); say(s, p, `${H[p].name}: задум «${c.name}»`);
        c.fx.forEach(e => s.q.push({ k: 'fx', e, p })); s.q.push({ k: 'toss', p, i: i.card });
      } else need(false);
    } else if (a.kind === 'boost') {
      let b = 0; s.ask = null;
      if (i.card !== null && i.card !== undefined) { take(P, i.card); P.disc.push(i.card); b = card(H, p, i.card).boost; say(s, p, `Підсилення руху: +${b}`); }
      s.q.push({ k: 'walk', boost: b }); if (H[p].ability === 'watch') s.q.push({ k: 'watch' }); if (H[p].ability === 'phase') s.q.push({ k: 'phase' });
    } else if (a.kind === 'moves') {
      if (i.t === 'done') s.ask = null;
      else {
        const it = a.list.find(x => x.f === i.f); need(it && spots(s, it).includes(i.to));
        s.f[i.f].at = i.to; a.list = a.list.filter(x => x !== it && s.f[x.f].hp > 0);
        if (!a.list.length) s.ask = null;
      }
    } else if (a.kind === 'defend') {
      if (i.card !== null && i.card !== undefined) { need(defends(s, H, i.card)); take(P, i.card); s.c.dc = i.card; }
      s.ask = null; const c = s.c, ap = 1 - p, dc = c.dc === null ? null : card(H, p, c.dc), ac = card(H, ap, c.ac);
      const put = w => { if (dc) dc.fx.filter(e => e.when === w).forEach(e => s.q.push({ k: 'fx', e, p })); ac.fx.filter(e => e.when === w).forEach(e => s.q.push({ k: 'fx', e, p: ap })); };
      put('now'); put('during'); s.q.push({ k: 'cmp' }); put('after');
      s.q.push({ k: 'abil' }, { k: 'endc' });
    } else if (a.kind === 'pick') {
      s.ask = null;
      if (i.t === 'skip') need(a.skip);
      else { need(a.opts.includes(i.target)); if (a.op === 'damage') hurt(s, H, i.target, a.n); else askMoves(s, p, [s.f[i.target]], () => a.n); }
    } else if (a.kind === 'discard') { take(P, i.card); P.disc.push(i.card); s.ask = null; }
    return run(s, H);
  }

  // ---------- бот: бачить лише те, що бачив би гравець ----------
  function dist(s, a, b) { const m = map(s.map), d = { [a]: 0 }, q = [a]; while (q.length) { const c = q.shift(); if (c === b) return d[c]; for (const x of m.adj[c]) if (!(x in d)) { d[x] = d[c] + 1; q.push(x); } } return 99; }
  const worth = c => c.fx.reduce((a, e) => a + ({ power: e.n, weaken: e.n, cancel: 1.5, draw: e.n * 1.2, discard: e.n * 1.2, damage: e.n * 1.6, storm: e.n * 1.7, heal: e.n, move: .6, push: .6, blink: .7, action: 1.6, recover: e.n, revive: 2 }[e.op] || 0) * (e.cond === 'always' ? 1 : .6), 0);
  function spotScore(s, H, f, n) {
    const me = { ...f, at: n }, foe = hero(s, 1 - f.p), foes = alive(s, 1 - f.p), low = f.hero && f.hp < f.max * .35;
    const armed = s.pl[f.p].hand.filter(i => fits(card(H, f.p, i), f, 'attack')).length;
    let v = 0; const d = dist(s, n, foe.at);
    if (f.ranged) { v += foes.some(t => sameZone(s, me, t)) ? 3 : 0; v += sameZone(s, me, foe) ? 3 : -d * .8; v -= foes.filter(t => isAdj(s, me, t) && !t.ranged).length * 2.5; }
    else v += foes.some(t => isAdj(s, me, t)) ? (armed ? 3 : -1) : 0, v -= d * (armed ? 1 : .4);
    if (low) v = d + (s.pl[f.p].hand.length > 3 ? v * .5 : 0);
    return v;
  }
  function bot(s, H) {
    const a = s.ask, p = a.p, P = s.pl[p], C = i => card(H, p, i), uniq = [...new Set(P.hand)], best = (l, f) => l.reduce((b, x) => { const v = f(x); return !b || v > b[1] ? [x, v] : b; }, null);
    if (a.kind === 'action') {
      const opts = [];
      for (const i of uniq) {
        for (const x of attacks(s, H, p, i)) { const t = s.f[x.target], c = C(i), v = c.value + worth(c) * .8 + (t.hero ? 1 : 0) + (c.value >= t.hp ? 3 : 0) - (s.pl[1 - p].hand.length > 1 ? 2 : 0); opts.push([{ t: 'attack', card: i, ...x }, v]); }
        if (canScheme(s, H, p, i)) { const c = C(i), h = hero(s, p); let v = worth(c) + .8; const near = alive(s, 1 - p).some(t => sameZone(s, h, t) || isAdj(s, h, t)); for (const e of c.fx) { if (['damage', 'storm', 'push'].includes(e.op) && !near) v -= 4; if (e.op === 'heal' && h.max - h.hp < e.n) v -= 3; if (e.op === 'revive' && !s.f.some(f => f.p === p && f.hp <= 0)) v -= 3; if (e.op === 'recover' && P.disc.length < e.n) v -= 3; if (e.op === 'draw' && P.deck.length < e.n) v -= 6; } opts.push([{ t: 'scheme', card: i }, v]); }
      }
      opts.push([{ t: 'maneuver' }, P.deck.length ? 2.4 + Math.max(0, 5 - P.hand.length) * .5 : -1]);
      return best(opts, o => o[1] + Math.random() * .8)[0][0];
    }
    if (a.kind === 'boost') {
      if (P.hand.length < 5) return { card: null };
      const h = hero(s, p), v0 = Math.max(...[h.at, ...reach(s, h.id, h.move)].map(n => spotScore(s, H, h, n)));
      const o = best(uniq, i => Math.max(...[h.at, ...reach(s, h.id, h.move + C(i).boost)].map(n => spotScore(s, H, h, n))) - C(i).value * .3 - worth(C(i)) * .3);
      return { card: o && o[1] > v0 + 1.2 ? o[0] : null };
    }
    if (a.kind === 'moves') {
      const it = a.list[0], f = s.f[it.f], sp = [f.at, ...spots(s, it)];
      const n = best(sp, x => (f.p === p ? 1 : -1) * spotScore(s, H, f, x) + Math.random() * .1)[0];
      return n === f.at ? (a.list.length > 1 ? botNext(s, H) : { t: 'done' }) : { t: 'move', f: f.id, to: n };
    }
    if (a.kind === 'defend') {
      const t = s.f[s.c.t], o = uniq.filter(i => defends(s, H, i));
      if (!o.length || !t.hero && Math.random() < .5 || t.hero && t.hp > 7 && P.hand.length < 3 && Math.random() < .4) return { card: null };
      return { card: best(o, i => { const c = C(i); return Math.min(c.value, 4) + worth(c) * .6 - (c.type === 'both' ? .8 : 0) + Math.random(); })[0] };
    }
    if (a.kind === 'pick') return { t: 'pick', target: best(a.opts, i => (s.f[i].hp <= a.n ? 9 : 0) + (s.f[i].hero ? 2 : 0))[0] };
    return { card: best(uniq, i => -C(i).value - worth(C(i)))[0] };
  }
  function botNext(s, H) { // перший боєць стоїть на місці, але інші ще можуть рушити
    for (const it of s.ask.list.slice(1)) { const f = s.f[it.f], cur = spotScore(s, H, f, f.at); let b = null; for (const n of spots(s, it)) { const v = spotScore(s, H, f, n); if (v > cur && (!b || v > b[1])) b = [n, v]; } if (b && f.p === s.ask.p) return { t: 'move', f: f.id, to: b[0] }; }
    return { t: 'done' };
  }
  function simulate(H, mapId, first) { let s = newGame(H, mapId, first), k = 0; while (s.win === null && k++ < 1500) s = act(s, H, bot(s, H)); return s; }

  // ---------- перевірка героя, що прийшов із бази чи з імпорту ----------
  const ICONS = { drone: 'Дрон', flame: 'Вогонь', sand: 'Пісок', shield: 'Щит', amp: 'Колонка', shard: 'Уламок даних', helm: 'Шолом', fist: 'Кулак', eye: 'Око', blade: 'Лезо' };
  const int = (v, a, b, d) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
  const str = (v, n, d) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n) || d;
  const one = (v, o, d) => (Array.isArray(o) ? o.includes(v) : Object.hasOwn(o, v)) ? v : d;
  const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
  const pic = v => typeof v === 'string' && v.length < 90000 && (/^a\/[a-z0-9_]+\.webp$/.test(v) || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) ? v : '';
  function clean(h) {
    h = h && typeof h === 'object' ? h : {}; const sd = h.side && typeof h.side === 'object' ? h.side : {};
    return {
      id: String(h.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40), name: str(h.name, 28, 'Без імені'), title: str(h.title, 90, ''), color: hex(h.color, '#b5394f'),
      hp: int(h.hp, 6, 24, 14), move: int(h.move, 1, 4, 2), ranged: !!h.ranged, ability: one(h.ability, ABIL, 'none'), icon: one(h.icon, ICONS, 'fist'), img: pic(h.img),
      side: { name: str(sd.name, 24, 'Помічник'), count: int(sd.count, 0, 3, 0), hp: int(sd.hp, 1, 10, 4), ranged: !!sd.ranged, icon: one(sd.icon, ICONS, 'drone'), img: pic(sd.img) },
      deck: (Array.isArray(h.deck) ? h.deck : []).slice(0, 30).map(c => {
        c = c && typeof c === 'object' ? c : {}; const type = one(c.type, TYPES, 'attack'), sch = type === 'scheme';
        return { name: str(c.name, 32, 'Карта'), type, value: sch ? 0 : int(c.value, 0, 9, 3), boost: int(c.boost, 0, 5, 2), count: int(c.count, 1, 6, 1), who: one(c.who, WHO, 'any'),
          fx: (Array.isArray(c.fx) ? c.fx : []).slice(0, 3).filter(e => e && Object.hasOwn(OPS, e.op) && !(sch && !OPS[e.op][2])).map(e => ({ op: e.op, n: int(e.n, 1, 6, 1), cond: sch ? (e.cond === 'low' ? 'low' : 'always') : one(e.cond, COND, 'always'),
            when: sch ? 'after' : ['power', 'weaken'].includes(e.op) ? (e.when === 'now' ? 'now' : 'during') : e.op === 'cancel' ? 'now' : ['win', 'lose'].includes(e.cond) ? 'after' : one(e.when, WHEN, 'after') })) };
      }),
    };
  }
  const deckSize = h => h.deck.reduce((a, c) => a + c.count, 0);
  function problems(h) {
    const out = [], n = deckSize(h); if (n !== RULES.deck) out.push(`У колоді ${n}, а потрібно ${RULES.deck}.`);
    const c = t => h.deck.filter(x => t.includes(x.type)).reduce((a, x) => a + x.count, 0);
    if (c(['attack', 'both']) < 8) out.push('Замало атак: потрібно щонайменше 8 атак або двобічних карт.');
    if (c(['defense', 'both']) < 6) out.push('Замало захисту: потрібно щонайменше 6 захисних або двобічних карт.');
    if (!h.side.count && h.deck.some(x => x.who === 'side')) out.push('Є карти «лише помічник», але помічника немає.');
    for (const x of h.deck) if (x.fx.some(e => ['power', 'weaken'].includes(e.op) && ['win', 'lose'].includes(e.cond))) out.push(`«${x.name}»: сила карти не може залежати від результату бою.`);
    return out;
  }
  return { RULES, TYPES, WHO, WHEN, COND, OPS, ABIL, ICONS, MAPS: Object.fromEntries(Object.entries(DEFS).map(([k, d]) => [k, d.name])), pl, map, cardText, newGame, act, bot, simulate, reach, spots, targets, attacks, canScheme, defends, alive, hero, clean, deckSize, problems, clone };
})();
if (typeof module !== 'undefined') module.exports = G;
