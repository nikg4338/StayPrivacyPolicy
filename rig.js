// The dog: pixel art drawn from small hand-made sprites, one frame at a time, like an old console game.
(() => {
  if (globalThis.__stayRig && globalThis.__stayDog?.()) return; // already here, and not left over from an older version
  const INK = { k: '#2B1710', o: '#E58A34', d: '#A4531C', h: '#F7B25E', c: '#FFF1D3', s: '#E2C79B', g: '#1F8A6B', y: '#FFD24A', t: '#F4807C', m: '#7D1F1A', w: '#FFFFFF', r: '#E0301E', q: '#C9BFB0', _: 'rgba(20,12,8,.22)' };
  const W = 46, H = 32, OX = 7, OY = 5; // the sheet, and where the dog's own 32 by 26 box starts in it. Row 25 is the ground.

  // ---- Heads. '.' is see-through; outlines are added by the code. ----
  const EARS = { up: ['..d.....h...', '..dd....oh..', '..ddd..ohh..', '..dddooohoo.'], back: ['............', '.dd...hh....', '.dddd.ohh...', '..dddooohoo.'], flick: ['........h...', '.d......oh..', '.ddd...ohh..', '..dddooohoo.'] };
  const FACE = ['.oooooohooo....', 'oooooooookko...', 'ooooooooowko...', 'oooooooookkoo..', 'ooooooccoocccck', 'oooooccccccccck'];
  const SHUT = ['.oooooohooo....', 'oooooooooooo...', 'oooooooookko...', 'ooooooookookoo.', 'ooooooccoocccck', 'oooooccccccccck'];
  const MOUTH = { shut: ['.oooocccckkkc..', '..oooocccccc...', '...ooooccc.....'], pant: ['.ooooccckkkkk..', '..ooooccmmtt...', '...ooooccctt...'], lick: ['.ooooccckkkkk..', '..ooooccmtt....', '...oooocctt....'] };
  const BARK = ['...d....h......', '.ddd...ohh.....', '..ddd..ohh.....', '..dddooohoo..kk', '.ooooooooooocck', 'ooooookkoocccc.', 'oooookoocccccc.', 'oooooooccccck..', 'ooooooccckkm...', '.ooooocckmmm...', '..ooooockmtt...', '...ooooccktcc..', '.....ooocccc...'];
  const TAIL = { a: ['..cc', '.coo', '.oo.', '.oo.', '.ooo', '..oo'], b: ['cc..', 'coo.', '.oo.', '.ooo', '..oo', '..oo'], back: ['cc.....', 'coooo..', '..ooooo', '....ooo'], low: ['c......', 'coo....', '.ooooo.', '...oooo'], down: ['...oo', '..ooo', '.ooo.', '.oo..', 'cc...', 'c....'], sitA: ['.c....', 'cc....', 'coo...', '.oooo.', '..oooo'], sitB: ['......', 'c.....', 'cc....', 'cooooo', '.ooooo'] };
  const SIT = ['...........oooo..', '..........oooooo.', '.........ooooooo.', '........oooooooo.', '.......oooooooooc', '......ooooooooocc', '.....oooooooooocc', '....oooddooooooc.', '...ooooooodooooo.', '...oooooooodoooo.', '..ooooooooodoooo.', '..ooooooooodooo..', '..oooooooooo.oo..', '..oooooccccc.cccc', '...ooooccccc.cccc'];

  // ---- Frames: body [x, y, width, tilt, arch], feet [near hind, near front, far hind, far front] as [from x, to x, to y] ----
  const G = 24, STAND = { b: [5, 12, 15, 0, 0], f: [[6, 6, G], [16, 16, G], [10, 10, G], [19, 19, G]], tail: ['a', 2, 7], head: [15, 0] };
  const with_ = (o) => ({ ...STAND, ...o });
  const FRAMES = {
    stand: STAND, standB: with_({ tail: ['b', 2, 7] }),
    low: with_({ b: [5, 13, 15, 0, 0], head: [15, 1] }), lowB: with_({ b: [5, 13, 15, 0, 0], head: [15, 1], tail: ['b', 2, 8] }),
    crouch: with_({ b: [4, 13, 15, 3, 0], f: [[5, 5, G], [15, 17, G], [9, 9, G], [18, 20, G]], tail: ['b', 1, 8], head: [13, 4] }),
    woof: with_({ b: [4, 14, 15, -5, 0], f: [[5, 6, G], [16, 19, 21], [9, 10, G], [19, 22, 20]], tail: ['a', 1, 9], head: [15, -4], bark: 1 }),
    woofB: with_({ b: [4, 14, 15, -4, 0], f: [[5, 6, G], [16, 18, 22], [9, 10, G], [19, 21, 21]], tail: ['b', 1, 9], head: [15, -3], bark: 2 }),
    settle: with_({ b: [5, 13, 15, -1, 0], tail: ['a', 2, 8], head: [15, 0], mouth: 'pant' }),
    run0: { b: [5, 12, 17, 0, 1], f: [[6, 1, 20], [18, 25, 21], [8, 3, 21], [20, 27, 19]], tail: ['back', -1, 10], head: [17, 0], air: 1 },
    run1: { b: [5, 11, 16, 2, 0], f: [[6, 3, 19], [17, 21, G], [9, 6, 20], [19, 24, 23]], tail: ['back', -2, 7], head: [16, 1] },
    run2: { b: [5, 11, 15, 1, -1], f: [[7, 9, 21], [16, 15, G], [9, 12, 21], [18, 19, G]], tail: ['back', -2, 8], head: [15, 1] },
    run3: { b: [6, 11, 13, 0, -2], f: [[8, 14, 22], [15, 10, 21], [10, 16, 21], [17, 12, 22]], tail: ['low', -1, 10], head: [14, 0], air: 1 },
    run4: { b: [5, 12, 14, -1, -1], f: [[7, 10, G], [16, 15, 21], [9, 13, G], [18, 19, 20]], tail: ['low', -2, 11], head: [14, -1] },
    run5: { b: [5, 12, 16, -2, 0], f: [[6, 3, G], [17, 21, 19], [8, 6, G], [19, 24, 18]], tail: ['back', -1, 10], head: [16, -1] },
    skid: with_({ b: [4, 14, 15, -3, 0], f: [[6, 9, G], [16, 21, G], [9, 13, G], [18, 24, G]], tail: ['a', 0, 9], head: [13, -1] }),
    up: with_({ b: [4, 14, 16, -5, 0], f: [[5, 1, G], [17, 23, 17], [7, 3, G], [19, 25, 15]], tail: ['low', -3, 15], head: [16, -3] }),
    fly: with_({ b: [4, 12, 17, 0, 1], f: [[5, -1, 19], [18, 25, 20], [7, 1, 20], [20, 27, 18]], tail: ['back', -2, 10], head: [17, 0] }),
    held: with_({ b: [5, 11, 15, 1, -1], tail: ['down', 0, 12], head: [15, 0] }),
  };

  // ---- Drawing ----
  function draw(g, f) { // f: a frame plus { ears, mouth, eyes, sway, lift, face, shade, dust, woof, breath }
    const px = new Array(W * H).fill('');
    const put = (x, y, c) => { x += OX; y += OY; if (c && x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = c; };
    const layer = (paint) => { // paints a part, then puts a dark line around it
      const own = new Map(), dot = (x, y, c) => { if (c && c !== '.') own.set(x + ',' + y, [x, y, c]); }; paint(dot);
      for (const [x, y] of own.values()) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!own.has((x + i) + ',' + (y + j))) put(x + i, y + j, 'k');
      for (const [x, y, c] of own.values()) put(x, y, c);
    };
    const stamp = (dot, rows, x, y) => rows.forEach((r, j) => [...r].forEach((c, i) => dot(x + i, y + j, c)));
    const up = f.lift || 0, lx = f.lean || 0; let [hx, hy] = f.sit ? [13, 0] : f.head; hy -= up; hx += lx;
    if (f.breath) hy += 1;
    if (f.shade) for (let x = f.air ? 7 : 4; x < (f.air ? 23 : 26); x++) put(x, 25 + 1, '_');
    if (f.bust) { /* just the head, for the toolbar icon */ } else if (f.sit) {
      layer((dot) => stamp(dot, TAIL[f.wag ? 'sitB' : 'sitA'], -1, 19));
      layer((dot) => stamp(dot, SIT, 4, 10));
    } else {
      const [bx, by0, bw, tilt, arch] = f.b, by = by0 - up;
      const [tn, tx, ty] = f.tail; layer((dot) => stamp(dot, TAIL[tn], tx + lx, ty - up));
      const back = (x) => { const k = (x - bx) / (bw - 1); return by + Math.round(tilt * k + arch * Math.sin(Math.PI * k)); };
      const leg = (dot, i, far) => {
        const [x0, x1, y1] = f.f[i], top = back(x0 + 1) + 5, end = y1 - (f.dangle ? 0 : up) , n = Math.max(1, end - top), sway = f.sway || 0;
        for (let y = top; y <= end; y++) { const k = (y - top) / n, x = Math.round(x0 + lx + (x1 - x0) * k + sway * k * k), paw = y > end - 2; for (let q = 0; q < 3; q++) dot(x + q, y, paw ? (far ? 's' : 'c') : far ? 'd' : 'o'); if (paw) dot(x + 3, y, far ? 's' : 'c'); }
      };
      layer((dot) => leg(dot, 2, true)); layer((dot) => leg(dot, 3, true));
      layer((dot) => {
        for (let x = bx; x < bx + bw; x++) { const e = Math.min(x - bx, bx + bw - 1 - x), t = back(x), a = e === 0 ? 2 : e === 1 ? 1 : 0, b = e === 0 ? 5 : e === 1 ? 6 : 7; for (let y = a; y < b; y++) dot(x + lx, t + y, y === a && e > 1 ? 'h' : y === 6 && e > 3 ? 'c' : 'o'); }
        leg(dot, 0); leg(dot, 1);
      });
    }
    // collar, then the head over it
    const nx = hx + 1, ny = hy + 12; for (let i = 0; i < 9; i++) { const j = i < 1 ? -1 : i < 3 ? 0 : i < 8 ? 1 : 0; for (let q = 0; q < 3; q++) put(nx + i, ny + j + q, 'g'); put(nx + i, ny + j + 3, 'k'); if (i === 8) for (let q = 0; q < 4; q++) put(nx + 9, ny + j + q, 'k'); }
    layer((dot) => {
      if (f.bark) stamp(dot, BARK, hx, hy);
      else { stamp(dot, EARS[f.ears || 'up'], hx, hy); stamp(dot, f.eyes === 'shut' ? SHUT : FACE, hx, hy + 4); stamp(dot, MOUTH[f.mouth || 'shut'], hx, hy + 10); }
    });
    const tagx = nx + 6 + (f.tagx || 0); layer((dot) => { dot(tagx, ny + 3, 'y'); dot(tagx + 1, ny + 3, 'y'); dot(tagx, ny + 4, 'y'); dot(tagx + 1, ny + 4, 'y'); });
    if (f.bark) for (const [x, y, i, j] of f.bark === 1 ? [[17, 4, 1, -1], [18, 8, 1, 0], [17, 12, 1, 1]] : [[19, 2, 1, -1], [20, 8, 1, 0], [19, 14, 1, 1]]) for (let n = 0; n < (f.bark === 1 ? 3 : 2); n++) { put(hx + x + i * n, hy + y + j * n, 'r'); put(hx + x + i * n + (j ? 0 : 0), hy + y + j * n + 1, 'r'); }
    if (f.dust) for (const [x, y, s] of f.dust === 1 ? [[28, 22, 2], [31, 24, 1], [30, 20, 1]] : [[31, 20, 2], [34, 23, 1], [29, 18, 1]]) for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) put(x + i, y + j, 'q');
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < px.length; i++) if (px[i]) { g.fillStyle = INK[px[i]]; const x = i % W; g.fillRect(f.face < 0 ? W - 1 - x : x, i / W | 0, 1, 1); }
  }

  // ---- Which frame to show, for each thing the dog does ----
  const RUN = ['run0', 'run1', 'run2', 'run3', 'run4', 'run5'];
  const WOOF = [['crouch', 0.1], ['woof', 0.08], ['woofB', 0.13], ['settle', 0.09]], WOOF_FOR = 0.4;
  const beat = (t, s, n = 2) => Math.floor(t / s + 1e-6) % n;
  const shows = {
    idle: (t) => ({ ...FRAMES[['stand', 'standB', 'lowB', 'low'][beat(t, 0.17, 4)]], mouth: beat(t, 0.34) ? 'pant' : 'lick', shade: 1 }),
    run: (t, r) => { const i = Math.floor(r.stride * 6) % 6; return { ...FRAMES[RUN[i]], ears: i > 1 && i < 4 ? 'up' : 'back', mouth: i % 3 ? 'pant' : 'lick', tagx: i % 2, shade: 1 }; },
    skid: (t) => ({ ...FRAMES.skid, ears: 'up', mouth: 'pant', dust: 1 + beat(t, 0.08), shade: 1 }),
    bark(t, r) { // two woofs, then a pant while it waits for you; the pauses get longer
      const pause = Math.min(1.2 + r.rounds * 0.45, 4.5), T = WOOF_FOR * 2 + pause; if (t - r.roundAt >= T) { r.roundAt += T; r.rounds++; }
      let s = Math.max(0, t - r.roundAt); if (s < WOOF_FOR * 2) { s %= WOOF_FOR; for (const [name, d] of WOOF) { if (s < d) return { ...FRAMES[name], shade: 1 }; s -= d; } return { ...FRAMES.settle, shade: 1 }; }
      s -= WOOF_FOR * 2; return { ...FRAMES[['stand', 'standB', 'lowB', 'low'][beat(s, 0.11, 4)]], mouth: beat(s, 0.11) ? 'pant' : 'lick', eyes: s > 0.66 && s < 0.77 ? 'shut' : '', shade: 1 };
    },
    held: (t, r) => ({ ...FRAMES.held, f: FRAMES.held.f.map(([a, , y], i) => [a, a + ((beat(t, 0.13) + i) % 2 ? 1 : 0), y - (i > 1 ? 1 : 0)]), dangle: 1, sway: Math.round(r.sway), lean: 0, mouth: 'shut', ears: r.sway > 2 || r.sway < -2 ? 'back' : 'up', tagx: Math.sign(Math.round(r.sway / 2)) }),
    leap: (t, r) => { const k = r.hopK; return k < 0.14 ? { ...FRAMES.crouch } : k < 0.46 ? { ...FRAMES.up, ears: 'back', mouth: 'pant' } : k < 0.82 ? { ...FRAMES.fly, ears: k < 0.6 ? 'back' : 'up', mouth: 'pant' } : { ...FRAMES.crouch }; },
    sit: (t, r) => { const a = r.act, s = a ? t - a.at : 0, kind = a?.kind; return { sit: 1, breath: r.breath && !a ? 1 : 0, wag: (kind === 'tail' || kind === 'tilt') && beat(s, 0.13) ? 1 : 0, eyes: kind === 'blink' ? 'shut' : '', ears: kind === 'ear' ? (beat(s, 0.09) ? 'flick' : 'up') : 'up', lift: kind === 'tilt' ? 1 : 0, mouth: kind === 'tilt' ? 'pant' : 'shut' }; },
  };

  // ---- One clock for every dog on the page ----
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const awake = new Set(); let ticking = 0, last = 0;
  function tick(now) {
    const dt = clamp((now - last) / 1000, 0.001, 0.05); last = now;
    for (const r of [...awake]) r.frame(dt);
    ticking = awake.size ? requestAnimationFrame(tick) : 0;
  }
  function wake(r) { awake.add(r); if (!ticking) { last = performance.now(); ticking = requestAnimationFrame(tick); } }

  function create(btn, mode, calm) {
    const sheet = document.createElement('canvas'); sheet.className = 'sprite'; sheet.width = W; sheet.height = H; sheet.setAttribute('aria-hidden', 'true'); btn.append(sheet);
    const g = sheet.getContext('2d'), small = btn.classList.contains('small'), BW = small ? 52 : 96, BH = small ? 42 : 77, UNIT = small ? 2 : 3;
    let state = mode, now = 0, startAt = 0, moves = null, face = 1, faceTo = 1, pos = null, timer = 0, gone = false, shown = '', placed = '', off = [0, 0, 1];
    const r = { stride: 0, rounds: 0, roundAt: 0, hopK: 0, act: null, breath: 0, sway: 0, vx: 0, frame, state: () => state, to, at, travel, hop, leave, stop, nudge: () => { if (state === 'sit' && !r.act && !calm) act('tilt', 1.3); } };

    function show() {
      const f = calm ? (state === 'bark' ? { ...FRAMES.woof, shade: 1 } : shows[state](0, r)) : shows[state](now - startAt, r); f.face = face;
      const key = JSON.stringify(f); if (key !== shown) { shown = key; draw(g, f); }
      // Every pixel of the drawing is a whole number of screen pixels, and movement snaps to that grid.
      const [x, y, s] = off, dpr = devicePixelRatio || 1, u = Math.round((s === 1 ? UNIT : clamp(Math.round(BW * s / 32), 2, 3)) * dpr) / dpr, snap = (v) => Math.round(v / u) * u;
      const css = `translate(${snap(x) + Math.round((BW * s - 32 * u) / 2) - (face < 0 ? W - 32 - OX : OX) * u}px,${snap(y) + Math.round(BH * s) - (OY + 26) * u}px)`, at = css + u;
      if (at !== placed) { placed = at; sheet.style.transform = css; sheet.style.width = W * u + 'px'; sheet.style.height = H * u + 'px'; }
    }
    function to(next) {
      if (next === state) return; state = next; startAt = now; r.act = null; r.breath = 0; clearTimeout(timer);
      if (next === 'bark') { r.rounds = 0; r.roundAt = 0; }
      if (calm) { face = faceTo; show(); } else wake(r);
    }
    function at(x, y, flip) { // where the dog belongs; how it gets there is up to travel() and hop()
      if (pos) r.vx += (x - pos.x) * 9; pos = { x, y }; btn.style.transform = `translate(${x}px,${y}px)`;
      faceTo = flip ? -1 : 1; if (moves?.hold || face === faceTo) return;
      face = faceTo; show();
    }
    function begin(m) { // the timeout covers a window that is covered up, where frames stop
      moves?.done(false); return new Promise((ok) => { const late = setTimeout(() => m.done(true), m.for * 1000 + 400); m.done = (v) => { clearTimeout(late); if (moves === m) moves = null; off = [0, 0, 1]; ok(v); }; m.t = 0; moves = m; show(); wake(r); });
    }
    // Run in from dx pixels away, then brake.
    function travel(dx, secs) { if (calm) return Promise.resolve(true); face = dx < 0 ? 1 : -1; to('run'); off = [dx, 0, 1]; return begin({ kind: 'travel', dx, for: secs, hold: true }); }
    // Jump here from somewhere else, changing size on the way.
    function hop(dx, dy, scale, then) { if (calm) { to(then); return Promise.resolve(true); } const d = Math.hypot(dx, dy); if (Math.abs(dx) > 20) face = dx < 0 ? 1 : -1; r.hopK = 0; to('leap'); off = [dx, dy, scale]; return begin({ kind: 'hop', dx, dy, scale, h: clamp(d * 0.24, 18, 84), for: clamp(0.4 + d / 1500, 0.44, 0.84), hold: true, then }); }
    // Trot off the nearest edge.
    function leave() { if (calm || !pos) return Promise.resolve(true); const right = pos.x + 48 > innerWidth / 2, dx = right ? innerWidth - pos.x + 40 : -pos.x - 140; face = faceTo = right ? 1 : -1; to('run'); return begin({ kind: 'leave', dx, for: clamp(Math.abs(dx) / 560, 0.4, 1.2) }); }
    function stop() { if (gone) return; gone = true; clearTimeout(timer); awake.delete(r); moves?.done(false); }
    function act(kind, secs) { r.act = { kind, for: secs, at: now - startAt }; r.breath = 0; clearTimeout(timer); wake(r); }
    function rest(n = 3 + Math.random() * 4 | 0) { // between tricks a sitting dog only breathes: one redraw every 0.8 seconds
      awake.delete(r); clearTimeout(timer);
      timer = setTimeout(() => {
        if (state !== 'sit' || gone) return;
        if (n <= 0) { const [k, s] = [['blink', 0.14], ['tail', 1.3], ['blink', 0.14], ['tilt', 1.5], ['ear', 0.36]][Math.random() * 5 | 0]; act(k, s); return; }
        if (!document.hidden) { r.breath ^= 1; show(); } rest(n - 1);
      }, 800);
    }

    function frame(dt) {
      if (gone || !btn.isConnected) return;
      now += dt;
      if (moves) {
        const m = moves; m.t += dt; const k = clamp(m.t / m.for, 0, 1);
        if (m.kind === 'travel') { // steady run, then a braking slide
          const b = clamp(0.3 / m.for, 0.15, 0.5), v = 1 / (1 - b * 0.62), q = (k - 1 + b) / b, x = k < 1 - b ? v * k : v * (1 - b) + (1 - v * (1 - b)) * (1 - (1 - q) ** 2.6);
          const px = m.dx * (1 - x); r.stride += Math.abs(px - (m.px ?? m.dx)) / 190; m.px = px; off = [px, 0, 1]; if (k >= 1 - b) to('skid');
        } else if (m.kind === 'leave') { const px = m.dx * (k * k * 0.4 + k * 0.6); r.stride += Math.abs(px - (m.px ?? 0)) / 170; m.px = px; off = [px, 0, 1]; }
        else { r.hopK = k; const a = clamp((k - 0.14) / 0.7, 0, 1), q = ease(a) * 0.4 + a * 0.6; off = [m.dx * (1 - q), m.dy * (1 - q) - m.h * 4 * a * (1 - a), mix(m.scale, 1, q)]; }
        if (k >= 1) { const { then } = m; m.done(true); if (then) to(then); if (gone) return; }
      }
      if (!moves?.hold) face = faceTo;
      r.vx *= Math.exp(-dt * 11); r.sway += (clamp(-r.vx * 0.006, -5, 5) - r.sway) * Math.min(1, dt * 14);
      const t = now - startAt; if (r.act && t > r.act.at + r.act.for) r.act = null;
      show();
      if (state === 'sit' && !r.act && !moves && t > 0.3) rest();
    }
    show(); if (!calm) wake(r);
    btn.addEventListener('pointerenter', r.nudge);
    return r;
  }
  globalThis.__stayRig = { create, draw, FRAMES, size: [W, H] };
})();
