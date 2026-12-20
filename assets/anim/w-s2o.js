(function () {
  const id = 'w-s2o';
  const scenes = [
    ["对象快照的源是文件系统只读快照|An object snapshot starts from a read-only filesystem snapshot", "pair", [
      ["活动文件系统|Live filesystem", ["文件和目录|Files and directories"], "plain", 0],
      ["只读快照|Read-only snapshot", ["文件数据 · A、B|File data · A, B", "元数据|Metadata"], "key", 1.45]
    ], [[0, 1, "捕获时间点|Capture point", "signal", 0.4, 0]]],
    ["复用对象 A，上传元数据和数据 B|Reuse object A and upload metadata and data B", "pair", [
      ["只读快照|Read-only snapshot", ["数据 A、B|Data A, B", "快照元数据|Snapshot metadata"], "plain", 0],
      ["对象桶|Bucket", ["已有 A|A already present", ["收到 B|B received", "good", 1.45, 9, 1], ["收到元数据|Metadata received", "good", 2.1, 9, 2]], "key", 0]
    ], [[0, 1, "数据 B|Data B", "file", 0.4, -50], [0, 1, "元数据|Metadata", "meta", 1.05, 50]]],
    ["调用方提交定位符，目标集群据此选择桶中的快照|The caller supplies the locator and the target cluster selects the snapshot", "chain", [
      ["调用方|Caller", ["已保存的定位符|Saved locator"], "plain", 0],
      ["目标集群|Target cluster", ["按定位符选择|Select by locator"], "key", 0],
      ["对象桶|Object bucket", ["快照 A 的对象|Snapshot A objects"], "plain", 0]
    ], [[0, 1, "提交|Submit", "signal", 0.4, 0], [1, 2, "查找|Look up", "signal", 1.55, 0]]],
    ["从对象桶恢复，继承的对象留在桶内|Recover from the bucket, with inherited objects retained there", "pair", [
      ["对象桶|Bucket", ["文件数据和元数据|Data and metadata", "保留继承的对象|Inherited objects stay"], "plain", 0],
      ["WEKA 恢复端|Restore destination", [["读取指定快照|Reads selected snapshot", "plain", 0, 1.45, 0], ["文件系统已重建|Filesystem recreated", "good", 1.45, 9, 0]], "key", 0]
    ], [[0, 1, "按定位符恢复|Restore by locator", "file", 0.4, 0]]],
    ["分层和快照上传可使用同一对象桶|Tiering and snapshot uploads can use the same bucket", "join", [
      ["活动文件|Live files", ["数据放置|Data placement"], "plain", 0],
      ["只读快照|Snapshot", ["固定恢复点|Recovery point"], "plain", 0],
      ["同一对象桶|Shared bucket", ["文件数据和快照|File data and snapshots"], "key", 0]
    ], [[0, 2, "分层|Tiering", "file", 0.4, 0], [1, 2, "快照上传|Snapshot upload", "meta", 1.25, 0]]],
    ["对象桶保留恢复点，目标集群重建文件系统后应用接回|The bucket retains the recovery point and applications reconnect after the filesystem is recreated", "restart", [
      ["源实例|Source instances", [["上传完成|Upload complete", "plain", 0, 1.1, 0], ["已停止|Stopped", "paused", 1.1, 9, 0]], "muted", 0],
      ["对象桶|Object bucket", ["保留恢复点|Recovery point"], "key", 0],
      ["目标集群|Destination cluster", [["等待重建|Awaiting restore", "plain", 0, 2.65, 0], ["文件系统已重建|Filesystem recreated", "good", 2.65, 9, 0]], "plain", 0],
      ["应用|Application", [["访问暂停|Access paused", "plain", 0, 4.05, 0], ["已接回|Reconnected", "good", 4.05, 9, 0]], "plain", 0]
    ], [[1, 2, "按定位符重建|Restore by locator", "file", 1.6, 0], [2, 3, "", "signal", 3, 0]]],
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
        restart: mobile ? [[89, 55, 158], [271, 55, 158], [185, 216, 234], [185, 340, 234]] : [[120, 244, 200], [120, 111, 200], [458, 111, 202], [733, 111, 178]],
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
      [0.38,1.672, "选取文件数据和元数据的只读快照", "Select a read-only snapshot of files and metadata"]
    ],
    [
      [0.38,2.312, "文件数据与元数据写入对象桶", "File data and metadata land in the object bucket"]
    ],
    [
      [0.38,1.492, "快照完成后返回定位信息", "The completed snapshot returns its locator"],
      [1.54,2.632, "用定位信息选中恢复点", "The locator selects the recovery point"]
    ],
    [
      [0.38,1.672, "从对象快照重建文件系统", "Recreate the filesystem from the object snapshot"]
    ],
    [
      [0.38,2.332, "快照备份和日常分层使用各自的数据路径", "Snapshot backup and routine tiering take separate paths"]
    ],
    [
      [1.08,1.332, "上传完成后停用源系统", "Stop the source system after the upload completes"],
      [1.58,2.872, "从对象快照重建文件系统", "Recreate the filesystem from the object snapshot"],
      [2.98,4.272, "客户端重新连接到恢复的系统", "Clients reconnect to the restored system"]
    ]
  ];

  window.SSAnim = window.SSAnim || {};
  window.SSAnim[id] = {steps: 6, mount};
})();
