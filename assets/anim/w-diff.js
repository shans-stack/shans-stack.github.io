(function () {
  const id = 'w-diff';
  const scenes = [
    ["以两个文件系统状态为比较端点|Use two filesystem states as comparison endpoints", "join", [
      ["端点 A|Endpoint A", ["快照|Snapshot"], "plain", 0],
      ["端点 B|Endpoint B", ["快照或活动状态|Snapshot or live"], "plain", 0],
      ["DiffList", ["比较两个状态|Compare the states"], "key", 0]
    ], [[0, 2, "", "signal", 0.4, 0], [1, 2, "", "signal", 0.68, 0]]],
    ["比较结果列出新增、修改和删除|The comparison lists creations, modifications, and deletions", "join", [
      ["较早状态|Earlier state", ["A、B|A, B"], "plain", 0],
      ["较晚状态|Later state", ["A′、C|A′, C"], "plain", 0],
      ["DiffList", [["修改 A|Modify A", "good", 1.45, 9, 0], ["删除 B|Delete B", "deleted", 1.65, 9, 1], ["新增 C|Create C", "good", 1.85, 9, 2]], "key", 0]
    ], [[0, 2, "", "signal", 0.4, 0], [1, 2, "", "signal", 0.4, 0]]],
    ["先提交比较端点，再收到处理令牌|Submit comparison endpoints, then receive processing tokens", "pair", [
      ["调用方|Caller", ["端点 A、B|Endpoints A and B", "请求并行度|Requested parallelism"], "plain", 0],
      ["Data Services", ["按并行度划分任务|Splits work by parallelism"], "key", 0]
    ], [[0, 1, "prepare", "signal", 0.4, -50], [1, 0, "令牌列表|Token list", "signal", 1.55, 50]]],
    ["使用令牌分批读取结果|Retrieve results in batches using processing tokens", "pair", [
      ["调用方|Caller", ["提交处理令牌|Sends processing tokens", ["已收到结果页|Result pages received", "good", 3.6, 9, 1]], "plain", 0],
      ["Data Services", ["结果页 A|Result page A", "结果页 B|Result page B"], "key", 0]
    ], [[0, 1, "getResults", "signal", 0.35, -50], [1, 0, "结果页|Pages", "signal", [1.45, 2.55], 50]]],
    ["增量备份使用两条路径读取变更和文件|Incremental backup receives change records and reads files separately", "join", [
      ["DiffList", ["变更记录|Change records"], "plain", 0],
      ["文件系统|Filesystem", ["所需文件内容|Selected file data"], "plain", 0],
      ["增量备份|Incremental backup", ["选择文件与删除项|Selects files and deletions"], "key", 0]
    ], [[0, 2, "变更列表|Change list", "signal", 0.4, 0], [1, 2, "文件内容|File data", "file", 1.55, 0]]]
  ];
  const NS = 'http://www.w3.org/2000/svg';
  let mounts = 0;

  function mount(host, {onLayout, paused = false} = {}) {
    const narrow = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const marker = id + '-arrow-' + ++mounts;
    let index = 0, ratio, frame, last, elapsed, layers, signals;
    const svg = document.createElementNS(NS, 'svg');
    svg.classList.add(id + '-scene');
    svg.setAttribute('role', 'img');
    host.replaceChildren(svg);

    function add(tag, attrs, parent = svg) {
      const node = document.createElementNS(NS, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      parent.append(node);
      return node;
    }

    function render() {
      const mobile = narrow.matches;
      const language = window.SS_LANG === 'en' ? 1 : 0;
      const t = value => value.split('|')[language] ?? value;
      const [caption, layout, cards, links] = scenes[index];
      const [width, height] = mobile ? [370, 430] : [848, 324];
      ratio = width / height;
      svg.replaceChildren();
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      svg.setAttribute('aria-label', t(caption));
      layers = [];
      signals = [];
      const defs = add('defs', {});
      const arrow = add('marker', {id: marker, viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 6, markerHeight: 6, orient: 'auto'}, defs);
      add('path', {d: 'M1 1 L7 4 L1 7', fill: 'none', stroke: 'context-stroke', 'stroke-width': 1.5}, arrow);

      const pair = (a, b) => mobile ? [[185, a, 234], [185, b, 234]] : [[199, 148, 240], [649, 148, 240]];
      const plan = {
        pair: pair(100, 305),
        chain: mobile ? [[185, 63, 234], [185, 202, 234], [185, 333, 234]] : [[140, 148, 218], [424, 148, 218], [708, 148, 218]],
        join: mobile ? [[96, 87, 164], [274, 87, 164], [185, 303, 244]] : [[159, 84, 230], [159, 225, 230], [683, 154, 250]],
        fork: mobile ? [[185, 88, 244], [96, 304, 164], [274, 304, 164]] : [[159, 154, 250], [683, 84, 230], [683, 225, 230]],
        versions: mobile ? [[96, 86, 164], [274, 86, 164], [65, 304, 100], [185, 304, 100], [305, 304, 100]] : [[159, 86, 230], [159, 224, 230], [690, 58, 218], [690, 155, 218], [690, 252, 218]]
      }[layout];
      const boxes = cards.map(([title, entries], i) => {
        const [x, y, w] = plan[i];
        const rows = entries.reduce((count, entry, j) => Math.max(count, (Array.isArray(entry) ? entry[4] : j) + 1), 0);
        return {x, y, w, h: 25 + (title ? 30 : 0) + rows * 23};
      });

      links.forEach(([a, b, label, kind = 'signal', delay = 0.4, shift = 0]) => {
        const from = boxes[a], to = boxes[b], vertical = mobile;
        const axis = vertical ? 'y' : 'x', cross = vertical ? 'x' : 'y', extent = vertical ? 'h' : 'w';
        const sign = Math.sign(to[axis] - from[axis]);
        const start = from[axis] + sign * (from[extent] / 2 + 5);
        const end = to[axis] - sign * (to[extent] / 2 + 5);
        const mid = (start + end) / 2;
        const lane = mobile ? shift : shift * 0.48;
        const u = from[cross] + lane;
        const fanIn = layout === 'join' && links.length === 2;
        const sharedBlock = layout === 'versions' && b === 3;
        const offset = (a === 0 ? -1 : 1) * (fanIn ? (mobile ? 45 : 17) : sharedBlock ? 19 : 0);
        const v = to[cross] + lane + offset;
        const pt = (along, across) => vertical ? across + ' ' + along : along + ' ' + across;
        const d = 'M' + pt(start, u) + ' L' + pt(mid, u) + ' L' + pt(mid, v) + ' L' + pt(end, v);
        const path = add('path', {d, class: id + '-path ' + id + '-' + kind, 'marker-end': 'url(#' + marker + ')'});
        if (label) {
          const x = mobile && shift ? (shift < 0 ? -10 : 10) : 0;
          const pos = vertical
            ? {x: fanIn ? u : (u + v) / 2 + x, y: mid - (fanIn ? 20 : 3)}
            : {x: fanIn ? (start + mid) / 2 : mid, y: (fanIn ? u : (u + v) / 2) - 13};
          const text = add('text', {...pos, 'text-anchor': mobile && shift ? (shift < 0 ? 'end' : 'start') : 'middle', class: id + '-link'});
          text.textContent = t(label);
        }
        if (kind === 'idle') return;
        for (const when of [].concat(delay)) {
          const block = kind === 'file' || kind === 'meta';
          const packet = block
            ? add('rect', {x: -6, y: -6, width: 12, height: 12, rx: 2, class: id + '-packet ' + id + '-' + kind})
            : add('circle', {r: 4.5, class: id + '-packet ' + id + '-signal'});
          signals.push({path, packet, length: path.getTotalLength(), delay: when});
        }
      });

      cards.forEach(([title, entries, tone = 'plain', appearance = 0], i) => {
        const {x, y, w, h} = boxes[i];
        const left = x - w / 2, top = y - h / 2;
        const group = add('g', {class: id + '-' + tone});
        layers.push([group, appearance, 9]);
        add('rect', {x: left, y: top, width: w, height: h, rx: 5, class: id + '-card'}, group);
        if (title) add('text', {x: left + 16, y: top + 24, class: id + '-title'}, group).textContent = t(title);
        entries.forEach((entry, j) => {
          const [value, style = 'plain', show = 0, hide = 9, row = j] = typeof entry === 'string' ? [entry] : entry;
          const line = add('text', {x: left + 16, y: top + (title ? 52 : 24) + 23 * row, class: id + '-row ' + id + '-' + style}, group);
          line.textContent = t(value);
          layers.push([line, show, hide]);
        });
      });
      add('text', {x: width / 2, y: height - 16, 'text-anchor': 'middle', class: id + '-note'}).textContent =
        t('示意，不代表实测数字|Illustrative. No measured values.');
      onLayout?.(ratio, mobile);
      paint(reduced.matches ? 5 : elapsed % 7);
    }

    const frameClock = window.SS.beatClock();
    let playbackRate = 1, settled = null;
    const period = () => 7;
    const playhead = () => elapsed % period();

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
      elapsed = t;
      frameClock.reset();
      paint(elapsed);
    }

    function paint(time) {
      for (const [node, show, hide] of layers) {
        const visible = time >= show && time < hide;
        const opacity = visible && show > 0 ? Math.min(1, (time - show) / 0.18) : Number(visible);
        node.setAttribute('opacity', opacity);
      }
      for (const {path, packet, length, delay} of signals) {
        const progress = (time - delay) / 1.05;
        const landed = arrival(time, delay + 1.05);
        const moving = !reduced.matches && progress >= 0 && progress < 1;
        packet.setAttribute('opacity', landed ? 0.9 : Number(moving));
        if (!landed && !moving) continue;
        const point = path.getPointAtLength(length * Math.min(progress, 1));
        packet.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
      }
    }

    function tick(now) {
      elapsed += frameClock.advance(playhead(), 0.65 * playbackRate * Math.min(0.08, Math.max(0, (now - last) / 1000)), settled);
      last = now;
      paint(elapsed % 7);
      frame = requestAnimationFrame(tick);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      render();
      if (paused || reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    const changes = [narrow, reduced];
    changes.forEach(query => query.addEventListener('change', refresh));
    document.addEventListener('ss-lang', refresh);
    const control = {
      show(i) { index = Math.max(0, Math.min(scenes.length - 1, i)); elapsed = 0; frameClock.reset(); settled = beats(); refresh(); },
      pause() { paused = true; cancelAnimationFrame(frame); },
      resume() { if (paused) { paused = false; refresh(); } },
      destroy() {
        cancelAnimationFrame(frame);
        changes.forEach(query => query.removeEventListener('change', refresh));
        document.removeEventListener('ss-lang', refresh);
        svg.remove();
        delete host.__anim;
      },
      ratio() { return ratio; },
      beats,
      time: playhead,
      seek,
      setRate(multiplier) { if (Number.isFinite(multiplier) && multiplier > 0) playbackRate = multiplier; },
      step() { return index; }
    };
    host.__anim = control;
    control.show(0);
    return control;
  }

  const beatScenes = [
    [
      [0.38,1.772, "选择用于比较的基准与目标状态", "Select the baseline and target states"]
    ],
    [
      [0.38,2.072, "差异结果显示新增、修改和删除", "Results identify additions, modifications, and deletions"]
    ],
    [
      [0.38,1.492, "提交待比较的状态", "Submit the states to compare"],
      [1.54,2.632, "服务返回用于查询的 Token", "The service returns query tokens"]
    ],
    [
      [0.34,1.42, "用查询 Token 请求结果", "Request results with the query token"],
      [1.44,2.52, "接收一页结果", "Receive a page of results"],
      [2.54,3.812, "继续分页并取得变更清单", "Continue through the pages to obtain the change list"]
    ],
    [
      [0.38,1.492, "差异清单进入下游任务", "Send the change list to the downstream job"],
      [1.54,2.632, "下游只读取选中的变化文件", "The downstream job reads the selected changes"]
    ]
  ];

  window.SSAnim = window.SSAnim || {};
  window.SSAnim[id] = {steps: 5, mount};
})();
