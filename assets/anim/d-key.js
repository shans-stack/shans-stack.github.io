(() => {
  const scenes = [
    [
      [
        [["示意键 K", "Example key K", "object", "", ""]],
        [["键值引擎", "Key-value engine", "engine", "", ""]],
        [["记录 K", "Record K", "object", "", ""], ["记录 L", "Record L", "idle", "未参与", "Idle"]]
      ],
      [["a0", "b0", "object"], ["b0", "c0", "object", 580]],
    ],
    [
      [
        [["租户 A", "Tenant A", "object", "", ""], ["租户 B", "Tenant B", "file", "", ""]],
        [["租户 A 的键", "Tenant A key", "object", "局部键 K", "Local key K"], ["租户 B 的键", "Tenant B key", "file", "局部键 K", "Local key K"]],
        [["键空间 A", "Keyspace A", "object", "记录 K", "Record K"], ["键空间 B", "Keyspace B", "file", "记录 K", "Record K"]]
      ],
      [["a0", "b0", "object"], ["a1", "b1", "file"], ["b0", "c0", "object", 580], ["b1", "c1", "file", 580]],
    ],
    [
      [
        [["租户", "Tenant", "engine", "", ""]],
        [["子租户 A", "Subtenant A", "object", "", ""], ["子租户 B", "Subtenant B", "file", "管理委派", "Delegated admin"]],
        [["数据集 A", "Dataset A", "object", "", ""], ["数据集 B", "Dataset B", "file", "", ""]]
      ],
      [["a0", "b0", "object"], ["a0", "b1", "file", 170], ["b0", "c0", "object", 600], ["b1", "c1", "file", 770]],
    ],
    [
      [
        [["租户 A 请求", "Request from A", "object", "", ""], ["租户 A 请求", "Request from A", "object", "", ""]],
        [["获准", "Authorized", "cache", "", ""], ["拒绝", "Denied", "fault", "", ""]],
        [["键空间 A", "Keyspace A", "object", "记录 K", "Record K"], ["键空间 B", "Keyspace B", "idle", "未访问", "No access"]]
      ],
      [["a0", "b0", "object"], ["a1", "b1", "fault"], ["b0", "c0", "cache", 580], ["b1", "c1", "idle"]],
    ],
    [
      [
        [["逻辑键", "Logical key", "object", "", ""]],
        [["哈希查找", "Hash lookup", "engine", "", ""]],
        [["节点 A", "Node A", "object", "片段 A", "Fragment A"], ["节点 B", "Node B", "file", "片段 B", "Fragment B"]]
      ],
      [["a0", "b0", "object"], ["b0", "c0", "object", 600], ["b0", "c1", "file", 770]],
    ],
    [
      [
        [["节点 A", "Node A", "object", "片段 A", "Fragment A"], ["节点 B", "Node B", "file", "片段 B", "Fragment B"], ["节点 C", "Node C", "idle", "未参与", "Idle"]],
        [["客户端", "Client", "engine", "", ""]]
      ],
      [["a0", "b0", "object"], ["a1", "b0", "file"]],
    ],
    [
      [
        [["S3", "S3", "object", "对象", "Objects"], ["POSIX", "POSIX", "file", "文件", "Files"], ["KV Cache", "KV Cache", "object", "推理缓存", "Inference"]],
        [["租户键空间", "Tenant keyspace", "engine", "", ""]],
        [["租户数据", "Tenant data", "engine", "QoS 资源份额", "QoS resource shares"]]
      ],
      [["a0", "b0", "object"], ["a1", "b0", "file", 200], ["a2", "b0", "object", 400], ["b0", "c0", "object", 1050]],
    ],
  ];
  const note = ['示意，不代表实测数字', 'Illustrative, no measured figures'];
  const duration = 2900;
  const travel = 520;

  const playbackCues = [
    [{"s":0,"t":0.55,"label":["键 K → 键值引擎","Key K → Key-value engine"]},{"s":0.58,"t":1.14,"label":["键值引擎 → 记录 K","Key-value engine → Record K"]}],
    [{"s":0,"t":0.55,"label":["租户 A → 租户 A 的键、租户 B → 租户 B 的键","Tenant A → Tenant A key · Tenant B → Tenant B key"]},{"s":0.58,"t":1.14,"label":["租户 A 的键 → 键空间 A、租户 B 的键 → 键空间 B","Tenant A key → Keyspace A · Tenant B key → Keyspace B"]}],
    [{"s":0,"t":1.33,"label":["租户 → 子租户 A、租户 → 子租户 B、子租户 A → 数据集 A、子租户 B → 数据集 B","Tenant → Subtenant A · Tenant → Subtenant B · Subtenant A → Dataset A · Subtenant B → Dataset B"]}],
    [{"s":0,"t":0.55,"label":["租户 A 请求 → 获准、拒绝","Request from A → Authorized, Denied"]},{"s":0.58,"t":1.14,"label":["获准 → 键空间 A","Authorized → Keyspace A"]}],
    [{"s":0,"t":0.56,"label":["逻辑键 → 哈希查找","Logical key → Hash lookup"]},{"s":0.6,"t":1.33,"label":["哈希查找 → 节点 A、节点 B","Hash lookup → Node A, Node B"]}],
    [{"s":0,"t":0.56,"label":["节点 A、节点 B → 客户端","Node A, Node B → Client"]}],
    [{"s":0,"t":0.96,"label":["S3、POSIX、KV Cache → 租户键空间","S3, POSIX, KV Cache → Tenant keyspace"]},{"s":1.05,"t":1.61,"label":["租户键空间 → 租户数据","Tenant keyspace → Tenant data"]}]
  ];

  function mount(host, {onLayout, paused = false} = {}) {
    let playbackRate = .65;
    let manualFrame = false;
    const beatClock = window.SS.beatClock();
    const narrow = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, frame = 0, previous = null, elapsed = 0, packets = [], outcome;
    const svg = element('svg', {class: 'd-key-scene', role: 'img'}, host);
    const ratio = () => narrow.matches ? 400 / 400 : 960 / 416;

    function element(name, attrs, parent = svg) {
      const child = document.createElementNS('http://www.w3.org/2000/svg', name);
      for (const [key, value] of Object.entries(attrs)) child.setAttribute(key, value);
      parent.append(child);
      return child;
    }

    function text(x, y, value, role, parent = svg) {
      const label = element('text', {x, y, 'data-role': role}, parent);
      label.textContent = value;
      return label;
    }

    function build() {
      const mobile = narrow.matches;
      const lang = window.SS_LANG === 'en' ? 1 : 0;
      const [width, height] = mobile ? [400, 400] : [960, 416];
      const [layers, links, arrival] = scenes[index];
      const nodes = new Map();
      const cardHeight = mobile ? 72 : 84;
      outcome = null;
      svg.replaceChildren();
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('aria-label', window.SS_TOPIC_CFG.steps[index].d[lang] + ' ' + note[lang]);
      packets = [];

      text(20, 28, lang ? 'Keys and Tenant Scopes' : '数据键与租户范围', 'figure-title');
      text(20, height - 19, note[lang], 'note');
      element('line', {x1: 20, y1: 51, x2: width - 20, y2: 51, 'data-role': 'rule'});
      element('line', {x1: 20, y1: height - 40, x2: width - 20, y2: height - 40, 'data-role': 'rule'});

      layers.forEach((layer, column) => {
        layer.forEach((data, row) => {
          const lane = row - (layer.length - 1) / 2;
          const cell = column - (layers.length - 1) / 2;
          const w = mobile ? [0, 208, 168, 116][layer.length] : 232;
          const x = width / 2 + (mobile ? lane * (layer.length === 3 ? 131 : 190) : cell * (layers.length === 3 ? 340 : 450));
          const y = (mobile ? 211 : 215) + (mobile ? cell * (layers.length === 3 ? 100 : 140) : lane * (layer.length === 3 ? 101 : 136));
          nodes.set('abc'[column] + row, {data, x, y, w});
        });
      });

      const routes = element('g', {'data-role': 'routes'});
      const markers = element('g', {'data-role': 'markers'});
      for (const [from, to, tone, delay = 0] of links) {
        const a = nodes.get(from), b = nodes.get(to);
        const idle = tone === 'idle';
        const start = mobile ? [a.x, a.y + cardHeight / 2] : [a.x + a.w / 2, a.y];
        const end = mobile ? [b.x, b.y - cardHeight / 2] : [b.x - b.w / 2, b.y];
        const mid = mobile ? (start[1] + end[1]) / 2 : (start[0] + end[0]) / 2;
        const bend = mobile ? `V${mid} H${end[0]}` : `H${mid} V${end[1]}`;
        const tip = idle ? (mobile ? [end[0], end[1] - 13] : [end[0] - 13, end[1]]) : end;
        const path = element('path', {d: `M${start.join(' ')} ${bend} L${tip.join(' ')}`, 'data-tone': tone}, routes);
        const [x, y] = tip;
        if (idle) {
          const stop = mobile ? `M${x - 5} ${y} h10` : `M${x} ${y - 5} v10`;
          element('path', {d: stop, 'data-role': 'stop'}, routes);
          continue;
        }
        const arrow = mobile ? `M${x - 4} ${y - 6} l4 6 4 -6` : `M${x - 6} ${y - 4} l6 4 -6 4`;
        element('path', {d: arrow, 'data-role': 'arrow'}, routes);
        const marker = element('rect', {width: 11, height: 11, rx: 2, opacity: 0, 'data-tone': tone}, markers);
        packets.push({path, length: path.getTotalLength(), marker, delay});
      }

      for (const [id, {data, x, y, w}] of nodes) {
        const sub = data[3 + lang];
        const box = element('g', {'data-role': 'node', 'data-tone': data[2] || 'engine'});
        element('rect', {x: x - w / 2, y: y - cardHeight / 2, width: w, height: cardHeight, rx: 7}, box);
        text(x, y - (sub ? (mobile ? 14 : 17) : 0), data[lang], 'label', box);
        if (sub) {
          const detail = text(x, y + (mobile ? 16 : 18), sub, 'detail', box);
          if (arrival?.[0] === id) outcome = {detail, final: sub, initial: arrival[1 + lang], time: arrival[3]};
        }
      }
      paint();
    }

    function paint() {
      const time = elapsed % duration;
      if (outcome) {
        const value = (reduced.matches && !manualFrame) || time >= outcome.time ? outcome.final : outcome.initial;
        if (outcome.detail.textContent !== value) outcome.detail.textContent = value;
      }
      if ((reduced.matches && !manualFrame)) {
        for (const {marker} of packets) marker.setAttribute('opacity', 0);
        return;
      }
      for (const {path, length, marker, delay} of packets) {
        const progress = (time - delay) / travel;
        const landed = time >= delay + travel && time <= delay + travel + 110;
        const opacity = landed ? .85 : Math.max(0, Math.min(1, progress * 8, (1 - progress) * 8));
        marker.setAttribute('opacity', opacity);
        if (!opacity) continue;
        const {x, y} = path.getPointAtLength(length * Math.min(1, progress));
        marker.setAttribute('x', x - 5.5);
        marker.setAttribute('y', y - 5.5);
      }
    }

    function playbackSpec() {
      const list = playbackCues[index];
      return list?.length ? {T: duration / 1000, list} : null;
    }

    function advancePlayback(delta) {
      return beatClock.advance(elapsed / 1000, (delta) / 1000 * playbackRate, playbackSpec()) * 1000;
    }

    function tick(now) {
      if (previous !== null) elapsed += advancePlayback(Math.max(0, now - previous));
      previous = now;
      paint();
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
    }

    function start() {
      if (!paused && !reduced.matches && !frame) frame = requestAnimationFrame(tick);
    }

    function motionChanged() {
      stop();
      paint();
      start();
    }

    function layoutChanged() {
      build();
      onLayout?.(ratio(), narrow.matches);
    }

    narrow.addEventListener('change', layoutChanged);
    reduced.addEventListener('change', motionChanged);
    document.addEventListener('ss-lang', build);
    build();
    start();
    const control = {
      time() { return (elapsed / 1000) % (duration / 1000); },
      seek(t) {
        const seconds = Math.max(0, Number.isFinite(t) ? t : 0);
        elapsed = (seconds % (duration / 1000)) * 1000;
        beatClock.reset();
        previous = performance.now();
        manualFrame = true;
        try { paint(); } finally { manualFrame = false; }
      },
      beats() {
        const spec = playbackSpec();
        return spec && {T: spec.T, list: spec.list.map(({s, t, label}) => ({s, t, label: label[window.SS_LANG === 'en' ? 1 : 0]}))};
      },
      setRate(multiplier) { playbackRate = .65 * multiplier; },
      show(i) {
        index = Math.max(0, Math.min(scenes.length - 1, i));
        (elapsed = 0, beatClock.reset());
        previous = null;
        build();
      },
      pause() { paused = true; stop(); },
      resume() { paused = false; start(); },
      destroy() {
        stop();
        narrow.removeEventListener('change', layoutChanged);
        reduced.removeEventListener('change', motionChanged);
        document.removeEventListener('ss-lang', build);
        svg.remove();
        delete host.__anim;
      },
      ratio,
      step: () => index,
    };
    host.__anim = control;
    return control;
  }

  (window.SSAnim ||= {})['d-key'] = {steps: 7, mount};
})();
