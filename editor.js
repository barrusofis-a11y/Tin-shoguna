// Майстерня: створення героя, помічника й колоди на 30 карт.
const Editor = (() => {
  const root = document.querySelector('#app'); let h = null, open = 0, bal = '';
  const save = () => LS.set('draft', h), A = () => window.A;
  const list = () => {
    const own = Net.custom(), d = LS.get('draft'); root.className = 'page shop';
    root.innerHTML = `<header class="bar"><button class="btn sq" data-do="home" aria-label="До меню">←</button><h1>Майстерня героїв</h1></header>
      <p class="lead">Створіть свого бійця з нуля або візьміть за зразок готового. Готовий герой одразу з’явиться у виборі.</p>
      <div class="row"><button class="btn main" data-do="enew">Новий герой</button>${d ? `<button class="btn" data-do="edraft">Повернутися до чернетки: ${esc(d.name)}</button>` : ''}<button class="btn ghost" data-do="eimport">Вставити героя з тексту</button></div>
      <h2>Ваші герої</h2>${own.length ? `<div class="grid">${own.map(x => `<button class="pk" data-do="eopen" data-i="${esc(x.id)}">${face(x)}<b>${esc(x.name)}</b>${G.problems(x).length ? '<small>не готовий</small>' : ''}</button>`).join('')}</div>` : '<p class="dimt">Поки порожньо.</p>'}
      <h2>Взяти за зразок</h2><div class="grid">${A().base.map(x => `<button class="pk" data-do="ecopy" data-i="${x.id}">${face(x)}<b>${esc(x.name)}</b></button>`).join('')}</div>`;
  };
  const f = (id, label, html) => `<label class="f" for="${id}"><span>${label}</span>${html}</label>`;
  const inp = (path, v, max) => `<input id="e-${path}" data-e="${path}" value="${esc(v)}" maxlength="${max}" autocomplete="off">`;
  const num = (path, v, a, b) => `<input id="e-${path}" data-e="${path}" type="number" inputmode="numeric" min="${a}" max="${b}" value="${esc(v)}">`;
  const sel = (path, v, opts) => `<select id="e-${path}" data-e="${path}">${opts.map(([k, n]) => `<option value="${k}" ${k === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const ent = (o, g = x => x) => Object.entries(o).map(([k, v]) => [k, g(v)]);
  const reachOpts = [['false', 'Ближній'], ['true', 'Дальній']];
  const pic = (who, o) => `<div class="pic">${face(o)}<div>${f('p-' + who, 'Портрет із файлу', `<input id="p-${who}" type="file" accept="image/*" data-pic="${who}">`)}${o.img ? `<button class="btn ghost" data-do="enopic" data-i="${who}">Прибрати портрет</button>` : f(`e-${who}icon`, 'Або знак', sel(who === 'side' ? 'side.icon' : 'icon', o.icon, ent(G.ICONS)))}</div></div>`;
  function cardEd(c, i) {
    const sch = c.type === 'scheme', p = 'deck.' + i;
    if (i !== open) return `<button class="cr t-${c.type}" data-do="ecard" data-i="${i}"><b class="val">${sch ? ico('scheme') : c.value}</b><span><b>${esc(c.name)}</b><small>${esc(G.cardText(c).join(' ') || 'Без ефекту')}</small></span><i>×${c.count}</i></button>`;
    return `<div class="ce"><div class="fg">${f(`e-${p}.name`, 'Назва', inp(p + '.name', c.name, 32))}${f(`e-${p}.type`, 'Вид', sel(p + '.type', c.type, ent(G.TYPES)))}${sch ? '' : f(`e-${p}.value`, 'Сила', num(p + '.value', c.value, 0, 9))}${f(`e-${p}.boost`, 'Підсилення руху', num(p + '.boost', c.boost, 0, 5))}${f(`e-${p}.count`, 'Копій', num(p + '.count', c.count, 1, 6))}${f(`e-${p}.who`, 'Хто грає', sel(p + '.who', c.who, ent(G.WHO)))}</div>
      ${c.fx.map((e, k) => { const q = `${p}.fx.${k}`; return `<div class="fx"><div class="fg">${f(`e-${q}.op`, 'Ефект', sel(q + '.op', e.op, Object.entries(G.OPS).filter(([, o]) => !sch || o[2]).map(([n, o]) => [n, o[0]])))}${G.OPS[e.op][3] ? f(`e-${q}.n`, 'Скільки', num(q + '.n', e.n, 1, 6)) : ''}${sch ? '' : f(`e-${q}.when`, 'Коли', sel(q + '.when', e.when, ent(G.WHEN)))}${f(`e-${q}.cond`, 'Умова', sel(q + '.cond', e.cond, ent(G.COND, x => x[0]).filter(([n]) => !sch || n === 'always' || n === 'low')))}</div><button class="btn ghost" data-do="edelfx" data-i="${i}.${k}">Прибрати ефект</button></div>`; }).join('')}
      <div class="row">${c.fx.length < 3 ? `<button class="btn" data-do="eaddfx" data-i="${i}">Додати ефект</button>` : ''}<button class="btn" data-do="ecopycard" data-i="${i}">Дублювати</button><button class="btn ghost" data-do="edelcard" data-i="${i}">Видалити карту</button></div><div class="deck">${cardHtml(c)}</div></div>`;
  }
  function edit() {
    const a = document.activeElement?.id, y = scrollY; root.className = 'page editor';
    root.innerHTML = `<header class="bar"><button class="btn sq" data-do="shop" aria-label="До майстерні">←</button><h1>${esc(h.name)}</h1></header>
      <div class="cols"><section><h2>Герой</h2>${pic('hero', h)}<div class="fg">${f('e-name', 'Ім’я', inp('name', h.name, 28))}${f('e-title', 'Підпис', inp('title', h.title, 90))}${f('e-hp', 'Здоров’я', num('hp', h.hp, 6, 24))}${f('e-move', 'Рух', num('move', h.move, 1, 4))}${f('e-ranged', 'Бій', sel('ranged', h.ranged, reachOpts))}${f('e-color', 'Колір', `<input id="e-color" data-e="color" type="color" value="${h.color}">`)}${f('e-ability', 'Здібність', sel('ability', h.ability, ent(G.ABIL, x => x[0])))}</div><p class="info">${G.ABIL[h.ability][1]}</p>
        <h2>Помічник</h2><div class="fg">${f('e-side.count', 'Скільки', num('side.count', h.side.count, 0, 3))}${h.side.count ? f('e-side.name', 'Ім’я', inp('side.name', h.side.name, 24)) + f('e-side.hp', 'Здоров’я', num('side.hp', h.side.hp, 1, 10)) + f('e-side.ranged', 'Бій', sel('side.ranged', h.side.ranged, reachOpts)) : ''}</div>${h.side.count ? pic('side', h.side) : ''}</section>
      <section><h2>Колода <span id="cnt"></span></h2><div class="crs">${h.deck.map(cardEd).join('')}</div>${h.deck.length < 30 ? '<button class="btn" data-do="eaddcard">Додати карту</button>' : ''}</section></div>
      <footer class="foot"><div id="st"></div><div class="row"><button class="btn main" data-do="esave">Зберегти</button><button class="btn" data-do="ebal">Перевірити баланс</button><button class="btn ghost" data-do="eexport">Скопіювати як текст</button><button class="btn ghost" data-do="edel">Видалити героя</button></div></footer>`;
    status(); if (a) document.getElementById(a)?.focus({ preventScroll: true }); scrollTo(0, y);
  }
  function status() { const n = G.deckSize(h), p = G.problems(h); document.querySelector('#cnt').textContent = `${n} із 30`; document.querySelector('#st').innerHTML = p.length ? p.map(x => `<p class="bad">${esc(x)}</p>`).join('') : `<p>${bal || 'Герой готовий до бою.'}</p>`; }
  const put = (path, v) => { const k = path.split('.'), l = k.pop(); let o = h; for (const x of k) o = o[x]; o[l] = v; };
  const read = t => t.type === 'number' ? Number(t.value) : t.value === 'true' ? true : t.value === 'false' ? false : t.value;
  const begin = x => { h = G.clean(x); open = -1; bal = ''; save(); A().go('edit'); };
  const uid = () => 'my-' + rid(10).toLowerCase();
  async function picture(file, who) {
    try {
      const b = await createImageBitmap(file), c = document.createElement('canvas'), n = Math.min(b.width, b.height); c.width = c.height = 256;
      const x = c.getContext('2d'); x.fillStyle = '#17131c'; x.fillRect(0, 0, 256, 256); x.drawImage(b, (b.width - n) / 2, (b.height - n) * .2, n, n, 0, 0, 256, 256);
      (who === 'side' ? h.side : h).img = c.toDataURL('image/jpeg', .82); save(); edit();
    } catch { A().toast('Не вдалося прочитати це зображення. Спробуйте JPG або PNG.'); }
  }
  function balance() {
    const foes = A().base, tot = foes.length * 8; let i = 0, w = 0; const me = G.clean(h), hard = [], easy = [];
    const run = () => {
      const end = performance.now() + 30;
      while (i < tot && performance.now() < end) { const k = i % 8, x = foes[i >> 3], sw = k % 2, s = G.simulate(sw ? [x, me] : [me, x], k % 4 < 2 ? 'slum' : 'docks', (k >> 1) % 2), ok = s.win === sw; w += ok; x._w = (k ? x._w : 0) + ok; if (k === 7) (x._w <= 2 ? hard : x._w >= 6 ? easy : []).push(x.name); i++; }
      const st = document.querySelector('#st'); if (!st || A().scr !== 'edit') return;
      if (i < tot) { st.innerHTML = `<p>Боти б’ються: ${i} із ${tot}</p>`; return setTimeout(run); }
      const r = Math.round(w / tot * 100); bal = `Перемог у боях ботів: ${r}% зі ${tot}. ${r > 62 ? 'Герой засильний: зменште здоров’я або силу карт.' : r < 38 ? 'Герой заслабкий: додайте здоров’я або сили картам.' : 'Баланс добрий.'}${hard.length ? ' Важкі суперники: ' + esc(hard.join(', ')) + '.' : ''}${easy.length ? ' Легкі: ' + esc(easy.join(', ')) + '.' : ''}`; status();
    }; run();
  }
  return {
    list, edit, restore: () => { const d = LS.get('draft'); if (d) { h = G.clean(d); open = -1; } return !!d; },
    input(t) { if (!t.dataset.e || t.tagName === 'SELECT') return; put(t.dataset.e, read(t)); bal = ''; save(); status(); },
    change(t) {
      if (t.dataset.pic) { if (t.files[0]) picture(t.files[0], t.dataset.pic); return; }
      if (!t.dataset.e) return; put(t.dataset.e, read(t)); h = G.clean(h); bal = ''; save(); setTimeout(edit);
    },
    do: {
      enew: () => begin({ id: uid(), name: 'Новий герой', color: '#ff2b4a', hp: 14, move: 2, deck: [{ name: 'Удар', type: 'attack', value: 4, boost: 2, count: 6 }, { name: 'Важкий удар', type: 'attack', value: 5, boost: 1, count: 4 }, { name: 'Блок', type: 'defense', value: 4, boost: 1, count: 6 }, { name: 'Випад', type: 'both', value: 3, boost: 2, count: 6 }, { name: 'Перегрупування', type: 'scheme', boost: 3, count: 4, fx: [{ op: 'move', n: 2 }, { op: 'draw', n: 1 }] }, { name: 'Відпочинок', type: 'scheme', boost: 1, count: 4, fx: [{ op: 'heal', n: 2 }] }] }),
      edraft: () => { if (Editor.restore()) A().go('edit'); },
      ecopy: i => { const x = A().base.find(b => b.id === i); begin({ ...x, id: uid(), name: (x.name + ' 2').slice(0, 28) }); },
      eopen: i => begin(Net.custom().find(x => x.id === i)),
      ecard: i => { open = +i; edit(); document.querySelector('.ce')?.scrollIntoView({ block: 'nearest' }); },
      eaddcard: () => { h.deck.push({ name: 'Нова карта', type: 'attack', value: 3, boost: 2, count: 1, who: 'any', fx: [] }); open = h.deck.length - 1; save(); edit(); },
      ecopycard: i => { h.deck.splice(+i + 1, 0, G.clone(h.deck[i])); open = +i + 1; h = G.clean(h); save(); edit(); },
      edelcard: i => { h.deck.splice(+i, 1); open = -1; save(); edit(); },
      eaddfx: i => { h.deck[i].fx.push({ op: 'draw', n: 1, when: 'after', cond: 'always' }); save(); edit(); },
      edelfx: i => { const [a, b] = i.split('.'); h.deck[a].fx.splice(+b, 1); save(); edit(); },
      enopic: i => { (i === 'side' ? h.side : h).img = ''; save(); edit(); },
      esave: async () => { h = G.clean(h); const bad = G.problems(h).length, r = await Net.saveHero(h).catch(() => null); if (!r) return A().toast('Пам’ять браузера переповнена. Видаліть зайвих героїв або приберіть портрет.'); LS.set('draft', null); A().toast((r === 'db' ? 'Збережено в базі гри.' : 'Збережено на цьому пристрої.') + (bad ? ' Герой з’явиться у виборі, коли колода буде готова.' : '')); A().go('shop'); },
      ebal: () => { h = G.clean(h); if (G.deckSize(h) < 12) return A().toast('Спершу додайте карт.'); balance(); },
      eexport: () => navigator.clipboard.writeText(JSON.stringify(G.clean(h))).then(() => A().toast('Героя скопійовано як текст'), () => A().toast('Браузер не дав скопіювати')),
      eimport: () => A().modal('<h2>Вставити героя</h2><p>Вставте текст, скопійований у майстерні.</p><textarea id="imp" rows="6" aria-label="Текст героя"></textarea><button class="btn main" data-do="eimpok">Додати</button><button class="btn ghost" data-do="shut">Скасувати</button>'),
      eimpok: () => { try { const x = JSON.parse(document.querySelector('#imp').value); if (!Array.isArray(x.deck)) throw 0; begin({ ...x, id: uid() }); } catch { A().toast('Це не схоже на героя з майстерні.'); } },
      edel: () => A().modal(`<h2>Видалити героя «${esc(h.name)}»?</h2><p>Повернути його не вийде.</p><button class="btn main" data-do="edelok">Видалити</button><button class="btn" data-do="shut">Залишити</button>`),
      edelok: async () => { try { await Net.dropHero(h.id); LS.set('draft', null); A().go('shop'); } catch (e) { A().toast(Net.why(e)); } },
    },
  };
})();
