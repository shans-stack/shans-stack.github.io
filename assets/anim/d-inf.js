(() => {
  const scenes = [
    [
      [
        [["应用", "Application", "object", "读写请求", "Read and write"]],
        [["存储服务", "Storage service", "engine", "", ""]],
        [["节点 A", "Node A", "object", "", ""], ["节点 B", "Node B", "file", "", ""]]
      ],
      [["a0", "b0", "object"], ["b0", "c0", "object", 580], ["b0", "c1", "file", 750]],
    ],
    [
      [
        [["S3", "S3", "object", "对象", "Objects"], ["POSIX", "POSIX", "file", "文件", "Files"], ["KV Cache", "KV cache", "cache", "推理缓存", "Inference"]],
        [["键值引擎", "Key-value engine", "engine", "", ""]],
        [["持久数据", "Persistent data", "engine", "", ""]]
      ],
      [["a0", "b0", "object"], ["a1", "b0", "file", 200], ["a2", "b0", "cache", 400], ["b0", "c0", "object", 1000]],
    ],
    [
      [
        [["训练数据", "Training data", "object", "", ""], ["已有缓存", "Cached blocks", "cache", "", ""]],
        [["数据读取", "Dataset read", "object", "", ""], ["缓存读取", "Cache read", "cache", "", ""]],
        [["训练任务", "Training job", "object", "", ""], ["推理进程", "Inference worker", "cache", "", ""]]
      ],
      [["a0", "b0", "object"], ["a1", "b1", "cache"], ["b0", "c0", "object", 580], ["b1", "c1", "cache", 580]],
    ],
    [
      [
        [["租户 A", "Tenant A", "object", "", ""], ["租户 B", "Tenant B", "file", "", ""]],
        [["键空间 A", "Keyspace A", "object", "记录 K", "Record K"], ["键空间 B", "Keyspace B", "file", "记录 K", "Record K"]],
        [["共享集群", "Shared cluster", "engine", "", ""]]
      ],
      [["a0", "b0", "object"], ["a1", "b1", "file"], ["b0", "c0", "object", 580], ["b1", "c0", "file", 720]],
    ],
    [
      [
        [["写入请求", "Write request", "object", "", ""]],
        [["自适应引擎", "Adaptive I/O", "engine", "", ""]],
        [["数据片段", "Data fragments", "object", "", ""], ["校验片段", "Parity fragments", "parity", "", ""]]
      ],
      [["a0", "b0", "object"], ["b0", "c0", "object", 600], ["b0", "c1", "parity", 740]],
    ],
  ];
  const title = [["软件定义的数据平台", "A Software-Defined Data Platform"], ["多种接口共用键值底座", "Multiple Interfaces Share a Key-Value Engine"], ["训练与推理的数据路径", "Data Paths for Training and Inference"], ["共享集群上的租户边界", "Tenant Boundaries in a Shared Cluster"], ["按请求组织数据与保护", "Data Layout and Protection per Request"]];
  const note = ['示意，不代表实测数字', 'Illustrative, no measured figures'];
  const duration = 2900;
  const travel = 520;

  const playbackCues = [
    [{"s":0,"t":0.55,"label":["应用 → 存储服务","Application → Storage service"]},{"s":0.58,"t":1.31,"label":["存储服务 → 节点 A、节点 B","Storage service → Node A, Node B"]}],
    [{"s":0,"t":0.96,"label":["S3、POSIX、KV Cache → 键值引擎","S3, POSIX, KV cache → Key-value engine"]},{"s":1,"t":1.56,"label":["键值引擎 → 持久数据","Key-value engine → Persistent data"]}],
    [{"s":0,"t":0.55,"label":["训练数据 → 数据读取、已有缓存 → 缓存读取","Training data → Dataset read · Cached blocks → Cache read"]},{"s":0.58,"t":1.14,"label":["数据读取 → 训练任务、缓存读取 → 推理进程","Dataset read → Training job · Cache read → Inference worker"]}],
    [{"s":0,"t":0.55,"label":["租户 A → 键空间 A、租户 B → 键空间 B","Tenant A → Keyspace A · Tenant B → Keyspace B"]},{"s":0.58,"t":1.28,"label":["键空间 A、键空间 B → 共享集群","Keyspace A, Keyspace B → Shared cluster"]}],
    [{"s":0,"t":0.56,"label":["写入请求 → 自适应引擎","Write request → Adaptive I/O"]},{"s":0.6,"t":1.3,"label":["自适应引擎 → 数据片段、校验片段","Adaptive I/O → Data fragments, Parity fragments"]}]
  ];

  function mount(host, {onLayout, paused = false} = {}) {
    let playbackRate = .65;
    let manualFrame = false;
    const beatClock = window.SS.beatClock();
    const narrow = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, frame = 0, previous = null, elapsed = 0, packets = [], outcome;
    const svg = element('svg', {class: 'd-inf-scene', role: 'img'}, host);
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
      svg.setAttribute('aria-label', title[index][lang] + '. ' + note[lang]);
      packets = [];

      text(20, 28, 'Infinia', 'heading');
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
    return {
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
      },
      ratio,
      step: () => index,
    };
  }

  (window.SSAnim ||= {})['d-inf'] = {steps: 5, mount};
})();
