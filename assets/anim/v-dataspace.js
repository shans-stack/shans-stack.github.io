(() => {
  const id = 'v-dataspace';
  const NS = 'http://www.w3.org/2000/svg';
  const steps = [
    ({mobile, width, label, box, track, tile, move}) => {
      const origin = [width / 2, mobile ? 70 : 65];
      const y = mobile ? 276 : 246;
      const xs = mobile ? [88, 262] : [206, 634];
      const title = [['本地客户端', 'Local Client'], ['远程客户端', 'Remote Client']];
      box(...origin, mobile ? 158 : 176, ['源集群', 'Origin Cluster']);
      tile(origin[0], origin[1] + 30);
      const lanes = xs.map((x, i) => {
        box(x, y, mobile ? 162 : 182, title[i]);
        const bend = origin[1] + (mobile ? 76 : 87);
        const route = track([[origin[0], origin[1] + 30], [origin[0], bend], [x, bend], [x, y - 30]], i ? 'wan' : 'line');
        label(x, bend - 12, i ? ['广域网', 'WAN'] : ['本地网络', 'Local Network']);
        const count = label(x, y + 59, ['完成读取：0', 'Reads Done: 0'], i ? 'lag' : 'ready');
        const leg = i ? 2 : 1;
        const request = move(route, 0.2, leg, true, true);
        const reply = move(route, leg + 0.12, leg * 2);
        return t => {
          const phase = t % (leg * 2 + 0.3);
          request(phase);
          reply(phase);
          const completed = Math.floor(t / (leg * 2 + 0.3)) + Number(phase >= leg * 2);
          count.textContent = T(['完成读取：', 'Reads Done: ']) + completed;
        };
      });
      return t => lanes.forEach(animate => animate(t));
    },
    ({mobile, box, track, tile, visible}) => {
      const origin = mobile ? [175, 63] : [420, 56];
      const siteX = mobile ? [86, 264] : [215, 625];
      const siteY = mobile ? 244 : 185;
      const cY = mobile ? 350 : 265;
      const paths = [['/shared', '/shared'], ['/datasets', '/datasets']];
      box(...origin, mobile ? 168 : 208, ['源路径 · A', 'Origin Path · A'], ['/research', '/research']);
      tile(origin[0], origin[1] + 31);
      const links = siteX.map((x, i) => {
        const site = i ? 'C' : 'B';
        box(x, siteY, mobile ? 151 : 208, ['卫星路径 · ' + site, 'Satellite Path · ' + site], paths[i]);
        box(x, cY, mobile ? 123 : 157, ['本地客户端', 'Local Client']);
        track([[x, siteY + 30], [x, cY - 30]]);
        const y = mobile ? 152 : 120;
        return track([[origin[0], origin[1] + 30], [origin[0], y], [x, y], [x, siteY - 30]], 'config');
      });
      return t => links.forEach((line, i) => visible(line, t >= 0.6 + i * 1.15));
    },
    diagramRead,
    diagramSync,
    diagramLease,
    ({mobile, label, box, track, tile, move}) => {
      const o = mobile ? [165, 55] : [146, 145];
      const b = mobile ? [87, 229] : [417, 65];
      const c = mobile ? [263, 229] : [417, 206];
      const app = mobile ? [87, 355] : [702, 65];
      const w = mobile ? 144 : 168;
      box(...o, w, ['源站点 A', 'Origin A']);
      box(...b, w, ['卫星 B', 'Satellite B']);
      box(...c, w, ['卫星 C', 'Satellite C']);
      box(...app, w, ['客户端写入', 'Client Write']);
      const first = track(mobile ? [[app[0], 325], [b[0], 259]]
        : [[618, app[1]], [501, b[1]]]);
      const middle = mobile ? [[b[0], 199], [b[0], 135], [o[0], 135], [o[0], 85]]
        : [[333, b[1]], [282, b[1]], [282, o[1]], [230, o[1]]];
      const idle = mobile ? [[o[0], 85], [o[0], 135], [c[0], 135], [c[0], 199]]
        : [[230, o[1]], [282, o[1]], [282, c[1]], [333, c[1]]];
      const accept = move(first, 0.6, 1.65);
      const intersite = track(middle);
      const forward = move(intersite, 1.65, 3.65);
      const commit = move(intersite, 4.05, 5.6, true, true);
      const acknowledge = move(first, 5.6, 6.55, true, true);
      track(idle, 'idle');
      const status = label(mobile ? 250 : o[0], o[1] + 55, ['原版本', 'Original Version']);
      const cached = tile(c[0], c[1] + 49);
      const stale = label(c[0], c[1] + 74, ['已缓存', 'Cached']);
      return t => {
        accept(t);
        forward(t);
        commit(t);
        acknowledge(t);
        const updated = t >= 3.65;
        status.textContent = T(t >= 6.55 ? ['客户端已确认', 'Client ACK']
          : updated ? ['源站已提交', 'Origin Committed'] : ['原版本', 'Original Version']);
        stale.textContent = updated ? T(['缓存失效', 'Cache Invalidated']) : T(['已缓存', 'Cached']);
        cached.classList.toggle(id + '-stale', updated);
      };
    },
    ({mobile, width, label, box, track, tile, move, visible}) => {
      const x0 = mobile ? 84 : 200, x1 = width - x0;
      const w = mobile ? 139 : 223;
      const options = [
        [mobile ? 103 : 88, ['全局访问', 'Global Access'], ['活动目录', 'Live Directory'], ['卫星缓存', 'Satellite Cache']],
        [mobile ? 290 : 226, ['异步复制', 'Async Replication'], ['源端快照', 'Snapshot'], ['远端恢复点', 'Recovery Point']]
      ];
      const motions = options.map(([y, title, src, dst], i) => {
        label(width / 2, y - 53, title, 'title');
        box(x0, y, w, src);
        box(x1, y, w, dst);
        const line = track([[x0 + w / 2, y], [x1 - w / 2, y]]);
        const start = i ? 3.7 : 1.6, end = i ? 5.8 : 3.5;
        const data = move(line, start, end);
        const req = i === 0 ? move(line, 0.4, 1.6, true, true) : null;
        for (const x of [x0, x1]) track([[x, y + 30], [x, y + 50]], 'config');
        tile(x0, y + 50);
        const copy = tile(x1, y + 50);
        return t => {
          data(t);
          req?.(t);
          visible(copy, t >= end);
        };
      });
      return t => motions.forEach(animate => animate(t));
    }
  ];

  const T = ([zh, en]) => window.SS_LANG === 'en' ? en : zh;

  function readRoute(mobile, box, track, lab, tile, lease) {
    const points = mobile ? [[175, 55], [175, 224], [175, 358]] : [[145, 142], [420, 142], [695, 142]];
    const [origin, satellite, client] = points;
    const w = mobile ? 192 : 178;
    box(...origin, w, ['源集群', 'Origin Cluster']);
    box(...satellite, w, ['卫星集群', 'Satellite Cluster']);
    box(...client, w, ['本地客户端', 'Local Client']);
    const status = lab(mobile ? 91 : satellite[0], satellite[1] + (mobile ? 61 : 62),
      lease ? ['读租约有效', 'Read Lease Valid'] : ['缓存未命中', 'Cache Miss']);
    const farPoints = mobile ? [[175, 85], [175, 194]] : [[234, 142], [331, 142]];
    const localPoints = mobile ? [[175, 254], [175, 328]] : [[509, 142], [606, 142]];
    const far = track(farPoints);
    const local = track(localPoints);
    lab(mobile ? 222 : 282, mobile ? 140 : 114, ['跨站点', 'Intersite']);
    tile(...farPoints[0]);
    const cachePoint = localPoints[0];
    const cached = tile(...cachePoint);
    return {far, local, status, cached, cachePoint};
  }

  function diagramRead({mobile, box, track, label, tile, move, visible}) {
    const {far, local, status, cached, cachePoint} = readRoute(mobile, box, track, label, tile, false);
    const prefetched = tile(cachePoint[0] + (mobile ? 22 : 0), cachePoint[1] + (mobile ? 0 : 23));
    const motions = [
      move(local, 0.4, 1.35, true, true),
      move(far, 1.35, 2.7, true, true),
      move(far, 2.7, 4.25),
      move(local, 4.25, 5.35),
      move(far, 4.65, 6.1)
    ];
    return t => {
      motions.forEach(animate => animate(t));
      visible(cached, t >= 4.25);
      visible(prefetched, t >= 6.1);
      status.textContent = T(t < 4.25 ? ['缓存未命中', 'Cache Miss']
        : t < 6.1 ? ['已缓存', 'Cached'] : ['已缓存及预取', 'Cached + Prefetched']);
    };
  }

  function diagramSync({mobile, width, box, label, track, tile, visible, move}) {
    const center = [width / 2, mobile ? 86 : 67];
    const siteY = mobile ? 287 : 227;
    const xs = mobile ? [86, 264] : [216, 624];
    box(...center, mobile ? 192 : 220, ['同步目标', 'Sync Target']);
    const versions = [label(center[0], center[1] - 44, ['', '']), label(width * 0.24, center[1] + 63, ['', ''])];
    const bend = mobile ? 201 : 146;
    const sites = xs.map((x, i) => {
      const site = i ? 'B' : 'A';
      box(x, siteY, mobile ? 155 : 196, ['站点 ' + site, 'Site ' + site]);
      const state = label(x, siteY + 56, ['初始版本', 'Initial Version']);
      const line = track([[x, siteY - 30], [x, bend], [center[0], bend], [center[0], center[1] + 30]], 'config');
      const send = move(line, 3.4 + i * 0.25, 5.1 + i * 0.25);
      return {state, send, version:tile(x, siteY + 30, i ? 'ready-tile' : 'lag-tile')};
    });
    const sync = label(width / 2, siteY + (mobile ? 86 : 62), ['', '']);
    return t => {
      sites.forEach(({state, send, version}, i) => {
        send(t);
        visible(version, t >= 0.7 + i * 0.85);
        state.textContent = T(t < 0.7 + i * 0.85 ? ['初始版本', 'Initial Version']
          : i ? ['B 的版本', 'Version B'] : ['A 的版本', 'Version A']);
      });
      sync.textContent = T(t < 3.4 ? ['同步前', 'Before Sync'] : t < 5.35 ? ['定期同步', 'Scheduled Sync'] : ['按较晚写入决定当前版', 'Later Write Wins']);
      versions[0].textContent = T(t < 5.35 ? ['初始版本', 'Initial Version'] : ['当前版本 B', 'Current: Version B']);
      versions[1].textContent = T(t < 5.35 ? ['', ''] : ['历史版本 A', 'History: Version A']);
    };
  }

  function diagramLease({mobile, box, track, label, tile, move}) {
    const {far, local, status, cached} = readRoute(mobile, box, track, label, tile, true);
    const stages = [
      ['读租约有效', 'Read Lease Valid'],
      ['缓存失效', 'Cache Invalidated'],
      ['缓存已刷新', 'Cache Refreshed']
    ];
    const motions = [
      move(local, 0.35, 1.25, true, true),
      move(local, 1.25, 2.25),
      move(local, 3.65, 4.6, true, true),
      move(far, 4.6, 5.65, true, true),
      move(far, 5.65, 6.8),
      move(local, 6.8, 7.75)
    ];
    return t => {
      motions.forEach(animate => animate(t));
      const stage = t < 3.05 ? 0 : t < 6.8 ? 1 : 2;
      status.textContent = T(stages[stage]);
      cached.classList.toggle(id + '-stale', stage === 1);
      if (stage !== 1) cached.style.fill = 'var(--l5)';
      else cached.style.removeProperty('fill');
    };
  }

  const playbackCues = [
    null,
    [{"s":0.6,"t":0.64,"label":["源路径映射到卫星 B","Map the Origin Path to Satellite B"]},{"s":1.75,"t":1.79,"label":["源路径映射到卫星 C","Map the Origin Path to Satellite C"]}],
    [{"s":0.4,"t":1.35,"label":["本地客户端 → 卫星集群","Local Client → Satellite Cluster"]},{"s":1.35,"t":2.7,"label":["卫星集群 → 跨站点","Satellite Cluster → Intersite"]},{"s":2.7,"t":4.25,"label":["跨站点 → 卫星集群","Intersite → Satellite Cluster"]},{"s":4.25,"t":6.14,"label":["卫星集群 → 本地客户端、跨站点 → 卫星集群","Satellite Cluster → Local Client · Intersite → Satellite Cluster"]}],
    [{"s":3.4,"t":5.39,"label":["站点 A、站点 B → 同步目标","Site A, Site B → Sync Target"]}],
    [{"s":0.35,"t":1.25,"label":["本地客户端 → 卫星集群","Local Client → Satellite Cluster"]},{"s":1.25,"t":2.29,"label":["卫星集群 → 本地客户端","Satellite Cluster → Local Client"]},{"s":3.65,"t":4.6,"label":["本地客户端 → 卫星集群","Local Client → Satellite Cluster"]},{"s":4.6,"t":5.65,"label":["卫星集群 → 跨站点","Satellite Cluster → Intersite"]},{"s":5.65,"t":6.8,"label":["跨站点 → 卫星集群","Intersite → Satellite Cluster"]},{"s":6.8,"t":7.79,"label":["卫星集群 → 本地客户端","Satellite Cluster → Local Client"]}],
    [{"s":0.6,"t":1.65,"label":["客户端写入 → 卫星 B","Client Write → Satellite B"]},{"s":1.65,"t":3.69,"label":["卫星 B → 源站点 A","Satellite B → Origin A"]},{"s":4.05,"t":5.6,"label":["源站点 A → 卫星 B","Origin A → Satellite B"]},{"s":5.6,"t":6.59,"label":["卫星 B → 客户端写入","Satellite B → Client Write"]}],
    [{"s":0.4,"t":1.6,"label":["卫星缓存 → 活动目录","Satellite Cache → Live Directory"]},{"s":1.6,"t":3.54,"label":["活动目录 → 卫星缓存","Live Directory → Satellite Cache"]},{"s":3.7,"t":5.84,"label":["源端快照 → 远端恢复点","Snapshot → Recovery Point"]}]
  ];

  function mount(host, opts = {}) {
    let playbackRate = .65;
    const beatClock = window.SS.beatClock();
    const layout = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS(NS, 'svg');
    svg.classList.add(id + '-scene');
    svg.setAttribute('role', 'img');
    host.replaceChildren(svg);

    let lines, nodes, tokens, frame;
    let step = 0, time = 0, last = 0, raf = 0, paused = !!opts.paused;
    let width, height;

    function draw(tag, attrs, style, parent) {
      const el = document.createElementNS(NS, tag);
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      if (style) el.classList.add(id + '-' + style);
      parent.append(el);
      return el;
    }

    function label(x, y, value, style = 'detail') {
      const el = draw('text', {x, y}, style, nodes);
      el.textContent = T(value);
      return el;
    }

    function box(x, y, w, title, detail) {
      draw('rect', {x: x - w / 2, y: y - 30, width: w, height: 60, rx: 6}, 'box', nodes);
      label(x, y + (detail ? -6 : 4), title, 'title');
      if (detail) label(x, y + 16, detail);
    }

    function track(points, style = 'line') {
      return draw('path', {d: 'M' + points.map(point => point.join(' ')).join(' L')}, style, lines);
    }

    function tile(x, y, style = 'tile') {
      const block = draw('rect', {x: -8, y: -6, width: 16, height: 12, rx: 2}, style, tokens);
      block.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      return block;
    }

    function visible(el, on) {
      el.style.opacity = Number(on);
    }

    function move(path, start, end, reverse = false, request = false) {
      const distance = path.getTotalLength();
      const block = request
        ? draw('circle', {r: 4}, 'request', tokens)
        : tile(0, 0);
      return t => {
        const p = (t - start) / (end - start);
        if (p < 0 || t > end + .12) {
          visible(block, 0);
          return;
        }
        const pt = path.getPointAtLength(distance * (reverse ? Math.max(0, 1 - p) : Math.min(1, p)));
        block.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
        visible(block, p >= 1 ? .85 : Math.min(1, p * 10, (1 - p) * 10));
      };
    }

    function playbackSpec() {
      const list = playbackCues[step];
      return list?.length ? {T: 9, list} : null;
    }

    function advancePlayback(delta) {
      return beatClock.advance(time, delta * playbackRate, playbackSpec());
    }

    function play(now) {
      time += advancePlayback(Math.min(0.05, Math.max(0, (now - last) / 1000)));
      last = now;
      frame(time % 9);
      raf = requestAnimationFrame(play);
    }

    function run() {
      if (paused || reduced.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(play);
    }

    function rebuild() {
      cancelAnimationFrame(raf);
      const mobile = layout.matches;
      width = mobile ? 350 : 840;
      height = mobile ? 420 : 328;
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      svg.setAttribute('aria-label', T(["跨站点全局访问的数据路径、缓存与恢复", "Cross-Site Global Access, Caching, and Recovery"]));
      svg.replaceChildren();
      lines = draw('g', {}, '', svg);
      nodes = draw('g', {}, '', svg);
      tokens = draw('g', {}, '', svg);
      frame = steps[step]({mobile, width, label, box, track, tile, move, visible});
      label(width / 2, height - 15, ['示意，不代表实测数字', 'Schematic, no measured figures'], 'note');
      frame(reduced.matches ? 8.5 : time % 9);
      opts.onLayout?.(width / height, mobile);
      run();
    }

    for (const query of [layout, reduced]) query.addEventListener('change', rebuild);
    document.addEventListener('ss-lang', rebuild);
    host.__anim = {
      time() { return time % 9; },
      seek(t) {
        const seconds = Math.max(0, Number.isFinite(t) ? t : 0);
        time = seconds % (9);
        beatClock.reset();
        last = performance.now();
        frame(time % 9);
      },
      beats() {
        const spec = playbackSpec();
        return spec && {T: spec.T, list: spec.list.map(({s, t, label}) => ({s, t, label: label[window.SS_LANG === 'en' ? 1 : 0]}))};
      },
      setRate(multiplier) { playbackRate = .65 * multiplier; },
      show(i) {
        step = Math.max(0, Math.min(steps.length - 1, i));
        (time = 0, beatClock.reset());
        rebuild();
      },
      pause() {
        paused = true;
        cancelAnimationFrame(raf);
      },
      resume() {
        if (!paused) return;
        paused = false;
        run();
      },
      destroy() {
        cancelAnimationFrame(raf);
        for (const query of [layout, reduced]) query.removeEventListener('change', rebuild);
        document.removeEventListener('ss-lang', rebuild);
        delete host.__anim;
        svg.remove();
      },
      ratio() { return width / height; },
      step() { return step; }
    };
    rebuild();
    return host.__anim;
  }

  (window.SSAnim ||= {})[id] = {steps: steps.length, mount};
})();
