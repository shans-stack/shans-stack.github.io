(() => {
  'use strict';

  const EN = {
  "表元数据": "Table Metadata",
  "选定快照": "Snapshot",
  "固定可见范围": "Fix visibility",
  "清单列表与清单": "Manifest List + Manifests",
  "解析文件引用": "Resolve file refs",
  "引用的数据文件": "Referenced Files",
  "对该快照可见": "Visible to this snapshot",
  "目录指针": "Catalog Pointer",
  "指向元数据 A": "Points to metadata A",
  "指向元数据 B": "Points to metadata B",
  "表元数据 A": "Metadata A",
  "表元数据 B": "Metadata B",
  "A 记录的当前快照": "Current in A",
  "B 记录的当前快照": "Current in B",
    "示意，不代表实测数字": "Schematic, not measured",
    "表定义": "Table definition",
    "字段与位置": "Schema and location",
    "文件清单": "Manifest",
    "记录有效文件": "List active files",
    "登记文件": "Registered files",
    "属于当前表": "In the table",
    "新写入文件": "New file",
    "尚未登记": "Not registered",
    "读取器": "Reader",
    "打开当前表": "Open current table",
    "快照 A": "Snapshot A",
    "固定读取版本": "Pinned for this read",
    "文件 A": "Files in A",
    "沿用同一集合": "Same file set",
    "快照 B": "Snapshot B",
    "写入器准备中": "Writer preparing",
    "写入器": "Writer",
    "备好 B 的元数据": "Prepare B metadata",
    "当前指针": "Current pointer",
    "指向 B": "Points to B",
    "指向 A": "Points to A",
    "历史版本": "Retained version",
    "当前版本": "Current version",
    "新当前版本": "New current version",
    "待提交": "Awaiting commit",
    "周二事件查询": "Tuesday query",
    "筛选日期": "Filter by date",
    "文件统计": "File statistics",
    "比较日期上下界": "Check date bounds",
    "周二文件": "Tuesday file",
    "读行并筛选": "Read and filter rows",
    "周一文件": "Monday file",
    "跳过": "Skipped",
    "历史查询": "Historical query",
    "指定快照 A": "Select snapshot A",
    "仍保留": "Retained",
    "历史文件": "Historical files",
    "按清单读取": "Read listed files",
    "仍是当前版本": "Still current"
  };
  const scenes = [
    ["snapshot", [
      ["表元数据", "字段与位置", "list"],
      ["选定快照", "固定可见范围", "pointer"],
      ["清单列表与清单", "解析文件引用", "list"],
      ["引用的数据文件", "对该快照可见", "files", "good", "pending"]
    ], [[0, 1, 0], [1, 2, 720], [2, 3, 1440]]],
    ["context", [
      ["读取器", "打开当前表", "lines"],
      ["快照 A", "固定读取版本", "pointer", "good"],
      ["文件 A", "沿用同一集合", "files", "good", "pending"],
      ["快照 B", "写入器准备中", "pointer", "muted"]
    ], [[0, 1, 0], [1, 2, 780], [0, 3, 0, "off"]]],
    ["commit", [
      ["目录指针", "指向元数据 B", "pointer", "good", "pending", "指向元数据 A"],
      ["表元数据 A", "历史版本", "list", "data", "", "当前版本"],
      ["表元数据 B", "新当前版本", "list", "good", "pending", "待提交"],
      ["快照 A", "A 记录的当前快照", "files"],
      ["快照 B", "B 记录的当前快照", "files", "good"]
    ], [[0, 1, 0, "old"], [0, 2, 1400, "switch"], [1, 3, 0, "ref"], [2, 4, 0, "ref"]]],
    ["branch", [
      ["周二事件查询", "筛选日期", "lines"],
      ["文件统计", "比较日期上下界", "list"],
      ["周二文件", "读行并筛选", "rows", "good", "pending"],
      ["周一文件", "跳过", "rows", "muted"]
    ], [[0, 1, 0], [1, 2, 810, "good"], [1, 3, 0, "off"]]],
    ["context", [
      ["历史查询", "指定快照 A", "lines"],
      ["快照 A", "仍保留", "pointer", "good"],
      ["历史文件", "按清单读取", "files", "good", "pending"],
      ["快照 B", "仍是当前版本", "pointer", "muted"]
    ], [[0, 1, 0], [1, 2, 780], [0, 3, 0, "off"]]]
  ];

  const desktop = {
    snapshot: [[115, 153], [338, 153], [562, 153], [785, 153]],
    commit: [[145, 153], [450, 84], [450, 222], [755, 84], [755, 222]],
    chain: [[145, 153], [450, 153], [755, 153]],
    merge: [[242, 84], [242, 222], [658, 153]],
    fork: [[242, 153], [658, 84], [658, 222]],
    join: [[145, 84], [145, 222], [450, 153], [755, 153]],
    branch: [[145, 153], [450, 153], [755, 84], [755, 222]],
    context: [[145, 87], [450, 87], [755, 87], [450, 230]],
    lanes: [[240, 84], [660, 84], [240, 222], [660, 222]]
  };
  const mobile = {
    snapshot: [[180, 52], [180, 146], [180, 240], [180, 334]],
    commit: [[180, 62], [90, 194], [270, 194], [90, 325], [270, 325]],
    chain: [[180, 63], [180, 194], [180, 325]],
    merge: [[90, 102], [270, 102], [180, 276]],
    fork: [[180, 102], [90, 276], [270, 276]],
    join: [[90, 63], [270, 63], [180, 194], [180, 325]],
    branch: [[180, 63], [180, 194], [90, 325], [270, 325]],
    context: [[90, 63], [180, 194], [180, 325], [270, 63]],
    lanes: [[90, 102], [90, 276], [270, 102], [270, 276]]
  };
  const name = 'an-otf';
  const clamp = value => Math.max(0, Math.min(1, value));
  const T = text => window.SS_LANG === 'en' ? EN[text] : text;

  function mount(host, {onLayout, paused = false} = {}) {
    const small = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', name);
    svg.setAttribute('role', 'img');
    host.replaceChildren(svg);
    let index = 0, raf = 0, elapsed = 0, last = 0, duration, links, cards;

    function el(tag, attributes, parent = svg) {
      const item = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attributes)) item.setAttribute(key, value);
      parent.append(item);
      return item;
    }

    function text(x, y, content, kind, parent) {
      const item = el('text', {x, y, class: name + '-' + kind}, parent);
      item.textContent = content;
      return item;
    }

    function rect(x, y, width, height, parent, rx = 2) {
      return el('rect', {x, y, width, height, rx}, parent);
    }

    function marks(kind, x, y, parent) {
      const n = (left, top, width, height) => rect(x + left, y + top, width, height, parent);
      switch (kind) {
        case 'lines':
        case 'list':
          n(-23, -7, 46, 3);
          n(-23, -1, 37, 3);
          n(-23, 5, 30, 3);
          break;
        case 'rows':
        case 'cols':
        case 'select':
        case 'column':
        case 'index':
          for (let col = 0; col < 3; col++) {
            for (let row = 0; row < 3; row++) {
              if (kind === 'column' && col !== 1) continue;
              const cell = n(-23 + 16 * col, -8 + 6 * row, 13, 4);
              if (kind === 'select' && col !== 1) cell.setAttribute('data-tone', 'muted');
            }
          }
          break;
        case 'image':
          el('path', {d: `M${x - 23},${y + 7} l13,-12 8,6 10,-9 15,15 Z`}, parent);
          break;
        case 'pointer':
          n(-22, -2, 34, 4);
          el('path', {d: `M${x + 10},${y - 7} l12,7 -12,7 Z`}, parent);
          break;
        case 'vector':
          [6, 13, 9, 16, 5, 11].forEach((height, i) => n(-24 + 9 * i, 8 - height, 6, height));
          break;
        case 'stream':
          [0, 12, 28, 47].forEach(offset => n(-27 + offset, -4, 8, 8));
          break;
        case 'work':
          for (let i = 0; i < 5; i++) n(-28 + 12 * i, -4, 9, 8);
          break;
        case 'bundleA':
        case 'bundleB':
          n(-28, -7, 56, 14).setAttribute('class', name + '-outline');
          for (let i = 0; i < 3; i++) n(-23 + 16 * i, -3, 13, 6);
          break;
        default:
          for (let i = 0; i < 3; i++) n(-26 + 19 * i, -5, 14, 10);
      }
      if (kind.endsWith('A') || kind.endsWith('B')) parent.dataset.group = kind.slice(-1);
    }

    function route(a, b, vertical) {
      const axis = vertical ? 'y' : 'x', across = vertical ? 'x' : 'y';
      const extent = vertical ? 'h' : 'w';
      const direction = Math.sign(b[axis] - a[axis]);
      const start = a[axis] + direction * a[extent] / 2;
      const end = b[axis] - direction * b[extent] / 2;
      const mid = (start + end) / 2;
      const point = (along, cross) => vertical ? [cross, along] : [along, cross];
      return [
        point(start, a[across]), point(mid, a[across]),
        point(mid, b[across]), point(end, b[across])
      ];
    }

    function draw() {
      const [layout, nodes, edges] = scenes[index];
      const row = (small.matches ? mobile : desktop)[layout];
      const specs = nodes.map((node, i) => {
        const [x, y] = row[i];
        return {x, y, w: small.matches ? (x === 180 ? 204 : 150) : layout === "snapshot" ? 190 : 236, h: layout === "snapshot" ? 76 : 86};
      });
      const step = window.SS_TOPIC_CFG.steps[index];
      svg.setAttribute('aria-label', step.d[window.SS_LANG === 'en' ? 1 : 0]);
      svg.setAttribute('viewBox', small.matches ? '0 0 360 420' : '0 0 900 340');
      svg.replaceChildren();

      const wires = el('g', {'aria-hidden': 'true'});
      const bodies = el('g', {'aria-hidden': 'true'});
      const packets = el('g', {'aria-hidden': 'true'});
      links = edges.map(([from, to, start, type = 'data']) => {
        const a = specs[from], b = specs[to];
        const vertical = (small.matches || (layout === 'context' && (from === 3 || to === 3)))
          ? a.y !== b.y : a.x === b.x;
        const points = route(a, b, vertical);
        const group = el('g', {class: name + '-wire'}, wires);
        const path = el('path', {d: 'M' + points.map(p => p.join(',')).join(' L')}, group);
        const [x, y] = points[3];
        const sign = Math.sign(vertical ? b.y - a.y : b.x - a.x);
        const arrow = vertical
          ? `M${x - 4},${y - 7 * sign} L${x},${y} L${x + 4},${y - 7 * sign}`
          : `M${x - 7 * sign},${y - 4} L${x},${y} L${x - 7 * sign},${y + 4}`;
        el('path', {d: arrow, class: name + '-arrow'}, group);
        const offsets = type === 'batch' ? [0, 90, 180] : type === 'stream' ? [0, 390, 780, 1170] : [0];
        const moves = ['off', 'old', 'switch', 'ref'].includes(type) ? [] : offsets.map(delay => ({
          item: el('rect', {x: -5, y: -4, width: 10, height: 8, rx: 2, class: name + '-packet', 'data-tone': type}, packets),
          start: start + delay
        }));
        return {to, group, path, type, start, moves, length: path.getTotalLength()};
      });

      const transfer = 620;
      const arrivals = specs.map((_, i) => Math.max(0, ...links.filter(link => link.to === i)
        .flatMap(link => link.moves.map(move => move.start + transfer))));
      const commit = links.find(link => link.type === 'switch')?.start;
      cards = nodes.map(([label, detail, kind, tone = 'data', state = '', before], i) => {
        const {x, y, w, h} = specs[i];
        const card = el('g', {'data-tone': tone}, bodies);
        const outline = rect(x - w / 2, y - h / 2, w, h, card, 6);
        outline.setAttribute('class', name + '-node');
        const heading = T(label);
        const wrap = label === '清单列表与清单' && window.SS_LANG === 'en';
        if (wrap) {
          const [list, manifests] = heading.split(' + ');
          const title = text(x, y - 20, '', 'label', card);
          el('tspan', {x, y: y - 20}, title).textContent = list;
          el('tspan', {x, y: y}, title).textContent = '+ ' + manifests;
        } else text(x, y - 17, heading, 'label', card);
        const sub = text(x, y + (wrap ? 17 : 5), '', 'detail', card);
        const glyph = el('g', {class: name + '-marks'}, card);
        marks(kind, x, y + (wrap ? 30 : 24), glyph);
        const at = commit ?? arrivals[i];
        return {card, sub, glyph, state, before, detail, at};
      });
      text(small.matches ? 180 : 450, small.matches ? 400 : 313,
        T('示意，不代表实测数字'), 'note');
      duration = Math.max(...arrivals, commit ?? 0) + 1600;
      settled = beats();
    }

    const frameClock = window.SS.beatClock();
    let playbackRate = 1, settled = null;
    const period = () => duration / 1000;
    const playhead = () => (elapsed / 1000) % period();

    function beats() {
      const phase = beatScenes[index];
      if (!phase) return null;
      const english = window.SS_LANG === 'en';
      return { T: period(), list: phase.map(([s, t, zh, en]) => ({ s, t, label: english ? en : zh })) };
    }

    function arrival(time, end) {
      if (!settled || time < end) return false;
      const index = settled.list.findIndex(beat => end >= beat.s && end <= beat.t);
      return index >= 0 && time < (settled.list[index + 1]?.s ?? period());
    }

    function seek(seconds) {
      if (!Number.isFinite(seconds)) return;
      const t = Math.max(0, Math.min(period() - 0.00001, seconds));
      elapsed = t * 1000;
      frameClock.reset();
      paint(elapsed);
    }

    function paint(time) {
      for (const {group, type, start, moves, path, length} of links) {
        const active = type !== 'off' && (type !== 'old' || time < (links.find(link => link.type === 'switch')?.start ?? 0))
          && (type !== 'switch' || time >= start);
        group.dataset.tone = active ? type : 'off';
        for (const move of moves) {
          const progress = (time - move.start) / 620;
          const position = path.getPointAtLength(length * clamp(progress));
          move.item.setAttribute('transform', `translate(${position.x} ${position.y})`);
          move.item.style.opacity = arrival(time / 1000, (move.start + 620) / 1000) ? 0.9 : reduced.matches ? 0 : clamp(Math.min(progress * 7, (1 - progress) * 7));
        }
      }
      for (const {card, sub, glyph, state, before, detail, at} of cards) {
        const ready = time >= at;
        const label = T(!ready && before ? before : detail);
        if (sub.textContent !== label) sub.textContent = label;
        card.dataset.state = state === 'pending' && !ready ? 'pending' : state === 'cleared' && ready ? 'cleared' : '';
        glyph.style.opacity = card.dataset.state === 'pending' || card.dataset.state === 'cleared' ? 0.23 : 1;
      }
    }

    function loop(now) {
      elapsed = (elapsed + frameClock.advance(playhead(), 0.65 * playbackRate * (Math.max(0, Math.min(56, now - last))) / 1000, settled) * 1000) % duration;
      last = now;
      paint(elapsed);
      raf = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(raf);
      if (paused || reduced.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    function show(i) {
      index = i;
      elapsed = 0;
      frameClock.reset();
      draw();
      paint(reduced.matches ? duration - 1 : 0);
      start();
    }

    function ratio() {
      return small.matches ? 360 / 420 : 900 / 340;
    }

    function layoutChanged() {
      show(index);
      onLayout?.(ratio(), small.matches);
    }

    const redraw = () => show(index);
    small.addEventListener('change', layoutChanged);
    reduced.addEventListener('change', redraw);
    document.addEventListener('ss-lang', redraw);
    show(index);
    return {
      show,
      pause() { paused = true; cancelAnimationFrame(raf); },
      resume() { if (paused) { paused = false; start(); } },
      destroy() {
        cancelAnimationFrame(raf);
        small.removeEventListener('change', layoutChanged);
        reduced.removeEventListener('change', redraw);
        document.removeEventListener('ss-lang', redraw);
        svg.remove();
      },
      ratio,
      beats,
      time: playhead,
      seek,
      setRate(multiplier) { if (Number.isFinite(multiplier) && multiplier > 0) playbackRate = multiplier; },
      step: () => index
    };
  }

  const beatScenes = [
    [
      [0,0.652, "从目录查表的元数据指针", "Look up the table metadata pointer in the catalog"],
      [0.72,1.372, "根据表元数据确定快照", "Resolve the snapshot from table metadata"],
      [1.44,2.092, "快照确定本次可见文件", "The snapshot identifies the visible files"]
    ],
    [
      [0,0.652, "读者将查询固定到快照", "The reader pins the query to a snapshot"],
      [0.78,1.432, "读取该快照对应的文件集合", "Read the files belonging to that snapshot"]
    ],
    [
      [1.38,1.432, "目录指针原子切换到新元数据", "The catalog pointer switches atomically to the new metadata"]
    ],
    [
      [0,0.652, "依据文件统计量过滤候选文件", "Prune candidate files using file statistics"],
      [0.8,1.472, "扫描满足条件的文件并过滤行", "Scan matching files and filter their rows"]
    ],
    [
      [0,0.652, "选择仍保留的历史快照", "Select a retained historical snapshot"],
      [0.78,1.432, "读取该快照所引用的历史文件", "Read the historical files referenced by the snapshot"]
    ]
  ];

  window.SSAnim ||= {};
  window.SSAnim['otf'] = {steps: scenes.length, mount};
})();
