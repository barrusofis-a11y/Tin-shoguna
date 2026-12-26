// Малювання: карти, поле, портрети. Усе, що прийшло від людей, проходить через esc().
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const P = {
  attack: '<path d="M19 3l-9 9 2 2 9-9V3zM8 12l-2 2 2 2-5 5 1 1 5-5 2 2 2-2z"/>',
  defense: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  scheme: '<path d="M6 3h11a3 3 0 0 1 3 3v2h-4v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-1h4z"/><path d="M8.5 8h5M8.5 12h5" stroke="#0008" stroke-width="1.6"/>',
  heart: '<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7-10 13z"/>',
  step: '<path d="M4 6l7 6-7 6v-4l3-2-3-2zM12 6l8 6-8 6v-4l3-2-3-2z"/>',
  drone: '<path d="M9 9h6l2 3-2 4H9l-2-4z"/><path d="M8 10L4 7M16 10l4-3M8 15l-4 3M16 15l4 3" stroke="currentColor" stroke-width="1.5"/><path d="M1 6.500h6M17 6.500h6M1 18.500h6M17 18.500h6" stroke="currentColor" stroke-width="2"/>',
  flame: '<path d="M13 2c1 4 6 6 6 12a7 7 0 0 1-14 0c0-3 2-4 2-7 2 1 3 2 3 4 2-2 3-5 3-9z"/>',
  sand: '<path d="M3 5h18l-2 3H5zM6 10h13l-2 3H8zM9 15h8l-2 3h-4zM12 20h3l-2 2z"/>',
  shield: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 7l1.5 3.500L17 12l-3.5 1.500L12 17l-1.5-3.500L7 12l3.5-1.500z" fill="#0009"/>',
  amp: '<path d="M4 2h16v20H4z"/><circle cx="12" cy="14.5" r="5" fill="#0009"/><circle cx="12" cy="14.5" r="2"/><circle cx="12" cy="5.8" r="1.8" fill="#0009"/>',
  shard: '<path d="M12 1l6 9-4 13-8-9z"/><path d="M12 1l1 11 5-2M13 12l1 11" stroke="#0007" fill="none"/>',
  helm: '<path d="M6 11a6 6 0 0 1 12 0v9h-4v-6l-2-1-2 1v6H6z"/><path d="M5 6c1-5 13-5 14 0l-2-1c-2-2-8-2-10 0z"/>',
  fist: '<path d="M5 9l3-4 3 1 3-1 2 1.5 3 .5 1 5-2 5v4H8v-4l-3-3z"/><path d="M10 6v5M13 5.500V11M16 6.500V11M7 12h9" stroke="#0008" fill="none"/>',
  eye: '<path d="M1 12c5-8 17-8 22 0-5 8-17 8-22 0z"/><circle cx="12" cy="12" r="4" fill="#000a"/><circle cx="12" cy="12" r="1.5"/>',
  blade: '<path d="M21 2L9 14l-2-2zM6 13l5 5-2 1-2-1-4 4-1-1 4-4-1-2z"/>',
};
const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${P[n] || P.fist}</svg>`;
const typeIco = t => t === 'both' ? ico('attack') + ico('defense') : ico(t);
const face = (o, cls = '') => o.img ? `<img class="face ${cls}" src="${esc(o.img)}" alt="">` : `<span class="face glyph ${cls}">${ico(o.icon)}</span>`;

function cardHtml(c, o = {}) {
  const tag = o.do ? 'button' : 'div', txt = G.cardText(c);
  return `<${tag} class="card t-${c.type} ${o.sel ? 'sel' : ''} ${o.dim ? 'dim' : ''} ${o.cls || ''}" ${o.do ? `data-do="${o.do}" data-i="${o.i}" aria-pressed="${!!o.sel}"` : ''}>
    <span class="ctop"><b class="val">${c.type === 'scheme' ? ico('scheme') : c.value}</b><span class="cty">${typeIco(c.type)}</span></span>
    <strong>${esc(c.name)}</strong><span class="ctx">${txt.map(t => `<span>${esc(t)}</span>`).join('')}</span>
    <span class="cbt"><span>${c.who === 'any' ? '' : c.who === 'hero' ? 'герой' : 'помічник'}</span><span class="bst" title="Підсилення руху">${ico('step')}${c.boost}</span></span></${tag}>`;
}

// Поле створюється один раз на гру, далі змінюються лише класи й місця жетонів.
const Board = {
  el: null, key: '',
  make(s, H, me) {
    const m = G.map(s.map), R = 37, C = 2 * Math.PI * R;
    const ring = n => n.z.map((z, i) => `<circle class="ring" r="${R}" stroke="${m.zones[z]}" stroke-dasharray="${C / n.z.length} ${C}" stroke-dashoffset="${-C * i / n.z.length}"/>`).join('');
    const d = document.createElement('div'); d.className = 'board';
    d.innerHTML = `<svg viewBox="0 0 720 720" role="group" aria-label="Поле: ${esc(m.name)}">
      <defs><clipPath id="tk"><circle r="29"/></clipPath></defs>
      <image href="a/map_${m.id}.webp" width="720" height="720"/><rect width="720" height="720" fill="#0a0710" opacity=".5"/>
      <g class="edges">${m.edges.map(([a, b]) => `<path d="M${m.nodes[a].x} ${m.nodes[a].y}L${m.nodes[b].x} ${m.nodes[b].y}"/>`).join('')}</g>
      <g class="nodes">${m.nodes.map((n, i) => `<g class="node" data-do="node" data-i="${i}" transform="translate(${n.x} ${n.y})"><circle class="fill" r="${R}"/>${ring(n)}</g>`).join('')}</g>
      <g class="toks">${s.f.map(f => { const o = f.hero ? H[f.p] : H[f.p].side; return `<g class="tok ${f.hero ? '' : 'side'}" data-do="tok" data-i="${f.id}"><g class="in"><circle class="base" r="33"/>${o.img ? `<image href="${esc(o.img)}" x="-30" y="-30" width="60" height="60" clip-path="url(#tk)" preserveAspectRatio="xMidYMid slice"/>` : `<g transform="translate(-20 -20) scale(1.667)" fill="currentColor" color="${esc(H[f.p].color)}">${P[o.icon] || P.fist}</g>`}<circle class="rim" r="30"/><circle class="hpb" cx="23" cy="23" r="15"/><text x="23" y="29"></text></g></g>`; }).join('')}</g></svg>`;
    this.el = d; return d;
  },
  update(s, me, hl) {
    const m = G.map(s.map);
    this.el.querySelectorAll('.node').forEach((n, i) => { n.classList.toggle('go', hl.nodes.has(i)); });
    this.el.querySelectorAll('.tok').forEach((t, i) => {
      const f = s.f[i], n = m.nodes[f.at];
      t.style.transform = `translate(${n.x}px,${n.y}px)`; t.classList.toggle('dead', f.hp <= 0); t.classList.toggle('mine', f.p === me);
      t.classList.toggle('hit', hl.toks.has(i)); t.classList.toggle('act', hl.act === i); t.querySelector('text').textContent = f.hp;
    });
  },
};
