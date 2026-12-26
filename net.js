// Онлайн без власного сервера й акаунтів. Кожен хід шифрується ключем із коду кімнати
// і лягає «збереженим» повідомленням на кілька публічних MQTT-серверів одразу.
const LS = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem('tin_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { v === null ? localStorage.removeItem('tin_' + k) : localStorage.setItem('tin_' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');
const pause = ms => new Promise(r => setTimeout(r, ms));

const Net = {
  web: true, len: 6, db: null, state: 'wait', slow: false, link: null, me: LS.get('me') || rid(12), rooms: [], clients: [], room: null, cb: null,
  init(changed) {
    LS.set('me', this.me); this.changed = changed; this.sweep();
    setTimeout(() => { this.slow = true; if (this.state === 'wait') changed(); }, 9000);
    for (const b of BROKERS) {
      const c = mqtt.connect(b.url, { username: b.username, password: b.password, clientId: 'tin_' + rid(14), clean: true, keepalive: 20, reconnectPeriod: 2500, connectTimeout: 9000 });
      this.clients.push(c);
      c.on('connect', () => { this.status(); if (this.room) this.attach(c); this.clearOld(c); });
      c.on('close', () => this.status()); c.on('error', () => {});
      c.on('message', (t, m) => this.hear(t, m));
    }
    // Телефон присипляє з'єднання у фоні: після повернення відкриваємо його заново.
    let hid = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { hid = Date.now(); return; }
      if (Date.now() - hid > 10000) this.clients.forEach(c => c.end(true, () => c.reconnect()));
    });
    addEventListener('online', () => this.clients.forEach(c => c.connected || c.reconnect()));
  },
  status() {
    const on = this.clients.some(c => c.connected);
    if (on) { clearTimeout(this.off); this.off = null; const was = this.link; this.link = true; this.db = this; this.state = 'on'; if (was !== true) this.changed(); return; }
    if (this.link) this.off ??= setTimeout(() => { this.link = false; this.changed(); }, 3000); // коротких обривів не показуємо
  },
  note() {
    if (this.state === 'on') return '';
    return this.slow ? '<div class="note"><h2>Немає зв’язку</h2><p>Перевірте інтернет або вимкніть VPN. Гра сама пробує з’єднатися далі.</p></div>' : '<div class="note"><p>З’єднуюся…</p></div>';
  },
  why() { return 'Немає зв’язку. Перевірте інтернет і спробуйте ще раз.'; },
  invite: code => location.origin + location.pathname + '#' + code,
  invited() { const c = location.hash.slice(1).toUpperCase(); return /^[A-Z2-9]{6}$/.test(c) ? c : null; },

  // ---------- кімната: g — учасники, s — стан бою; у кожного зростаючий номер n ----------
  async open(code) {
    if (this.room?.code === code) return this.room;
    this.drop(); const raw = t => crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    const key = await crypto.subtle.importKey('raw', await raw('key:' + code), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const id = Array.from(new Uint8Array(await raw('room:' + code)).slice(0, 12), x => x.toString(16).padStart(2, '0')).join('');
    const kept = LS.get('room_' + code, {});
    this.room = { code, key, base: 'tin-shoguna/1/' + id, g: kept.g || null, s: kept.s || null };
    this.clients.forEach(c => c.connected && this.attach(c)); return this.room;
  },
  attach(c) { const r = this.room; c.subscribe([r.base + '/g', r.base + '/s', r.base + '/ask'], { qos: 1 }, () => { if (this.room !== r) return; this.send('g', c); this.send('s', c); c.publish(r.base + '/ask', this.me); }); },
  drop() { const r = this.room; if (r) this.clients.forEach(c => c.connected && c.unsubscribe([r.base + '/g', r.base + '/s', r.base + '/ask'])); this.room = null; },
  async send(k, only) {
    const r = this.room, v = r?.[k]; if (!v) return;
    const iv = crypto.getRandomValues(new Uint8Array(12)), body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, r.key, new TextEncoder().encode(JSON.stringify(v))));
    const out = new Uint8Array(12 + body.length); out.set(iv); out.set(body, 12);
    for (const c of only ? [only] : this.clients) if (c.connected) c.publish(r.base + '/' + k, out, { qos: 1, retain: true });
  },
  async hear(topic, msg) {
    const r = this.room; if (!r || !topic.startsWith(r.base)) return; const k = topic.slice(r.base.length + 1);
    if (k === 'ask') { if (String(msg) !== this.me) { clearTimeout(this.re); this.re = setTimeout(() => { this.send('g'); this.send('s'); }, 300); } return; }
    if (msg.length < 30 || (k !== 'g' && k !== 's')) return; let v;
    try { v = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: msg.slice(0, 12) }, r.key, msg.slice(12)))); } catch { return; } // чуже або пошкоджене
    if (this.room !== r || !Number.isFinite(v?.n)) return; this.take(k, v);
  },
  take(k, v) {
    const r = this.room, old = r[k];
    if (old && (v.n < old.n || (v.n === old.n && !(k === 'g' && v.d?.guest < old.d?.guest)))) return false; // двоє зайшли водночас: лишається менший номер
    r[k] = v; LS.set('room_' + r.code, { g: r.g, s: r.s, at: Date.now() }); this.tell(k); return true;
  },
  tell(k) { const v = this.room?.[k]; if (v && this.cb) k === 'g' ? this.cb.g(v.d) : v.d && this.cb.s(v.d); },
  async slim(h) { // портрети з майстерні зменшуємо, щоб кімната важила мало
    const one = async src => { if (!src?.startsWith('data:') || src.length < 16000) return src; try { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d').drawImage(i, 0, 0, 160, 160); return c.toDataURL('image/jpeg', .75); } catch { return ''; } };
    const x = G.clone(h); x.img = await one(x.img); if (x.side?.img) x.side.img = await one(x.side.img); return x;
  },
  async create(hero, map) {
    const code = rid(6); await this.open(code); this.take('g', { n: 1, d: { st: 'open', host: this.me, guest: null, heroes: [await this.slim(hero), null], map, at: Date.now() } }); this.send('g'); return code;
  },
  async look(code) {
    const r = await this.open(code);
    for (let i = 0; i < 50 && !r.g; i++) await pause(100);
    if (r.g) await pause(500); // інші сервери могли зберегти новіше
    return r.g?.d || null;
  },
  async join(code, hero) {
    const r = await this.open(code), g = r.g?.d; if (!g || g.st !== 'open') throw { msg: 'Ця кімната вже зайнята.' };
    const heroes = [G.clean(g.heroes[0]), await this.slim(hero)];
    this.take('g', { n: r.g.n + 1, d: { ...g, heroes, guest: this.me, st: 'on' } }); this.send('g'); await pause(1500);
    if (r.g.d?.guest !== this.me) { LS.set('room_' + code, null); throw { msg: 'Хтось випередив вас: кімната вже зайнята.' }; }
    const s = G.newGame(heroes, g.map); this.take('s', { n: s.v, d: s }); this.send('s'); return { heroes, s };
  },
  watch(code, onGame, onState) { this.cb = { g: onGame, s: onState }; this.open(code).then(() => { this.tell('g'); this.tell('s'); }); },
  stop() { this.cb = null; this.drop(); },
  push(code, s, onErr) { if (this.room?.code === code) { this.take('s', { n: s.v, d: s }); this.send('s'); } onErr(null); },
  game(code) { return { delete: async () => { const r = await this.open(code); r.g = { n: 1e9, d: null }; await this.send('g'); await pause(400); this.wipe(r.base); LS.set('room_' + code, null); if (this.room === r) this.drop(); } }; },
  wipe(base, only) { for (const c of only ? [only] : this.clients) if (c.connected) for (const k of ['/g', '/s']) c.publish(base + k, '', { qos: 1, retain: true }); },
  async sweep() { // кімнати старші за тиждень прибираємо і з пристрою, і з серверів
    const old = []; try { for (const k of Object.keys(localStorage)) if (k.startsWith('tin_room_') && !(JSON.parse(localStorage[k]).at > Date.now() - 6048e5)) old.push(k.slice(9)); } catch { /* пам'ять недоступна */ }
    this.old = []; for (const c of old) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('room:' + c)); this.old.push('tin-shoguna/1/' + Array.from(new Uint8Array(h).slice(0, 12), x => x.toString(16).padStart(2, '0')).join('')); LS.set('room_' + c, null); }
  },
  clearOld(c) { this.old?.forEach(b => this.wipe(b, c)); },

  // ---------- власні герої живуть на пристрої ----------
  custom: () => LS.get('heroes', []).map(G.clean),
  async saveHero(h) { if (!LS.set('heroes', [...LS.get('heroes', []).filter(x => x.id !== h.id), h])) throw { code: 'full' }; return 'local'; },
  async dropHero(id) { LS.set('heroes', LS.get('heroes', []).filter(x => x.id !== id)); },
};
