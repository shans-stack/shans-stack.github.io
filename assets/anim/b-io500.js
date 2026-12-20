(function () {
  const id = 'b-io500';
  const ns = 'http://www.w3.org/2000/svg';

  const playbackCues = [
    [{"s":0.18,"t":0.94,"label":["IOR → 数据读写带宽、mdtest → 元数据操作","IOR → Write BW · mdtest → Metadata Ops"]},{"s":2.02,"t":2.78,"label":["pfind → 命名空间搜索","pfind → Namespace"]}],
    null,
    [{"s":0.18,"t":0.94,"label":["MPI 作业、INI 配置 → 参数预检","MPI Job, Configuration → Settings"]},{"s":1.1,"t":1.86,"label":["参数预检 → 执行并检查阶段","Validate → Check Phases"]},{"s":2.02,"t":2.78,"label":["执行并检查阶段 → 摘要含有效状态","Run and → Summary"]}],
    [{"s":0.18,"t":0.94,"label":["IOR 阶段 → BW · GiB/s、find（pfind） → MD · kIOPS","IOR Phases → BW · GiB/s · mdtest + find → MD · kIOPS"]},{"s":1.1,"t":1.86,"label":["BW · GiB/s、MD · kIOPS → 综合分数","BW · GiB/s, MD · kIOPS → Composite Score"]}],
    [{"s":0.18,"t":0.94,"label":["轮次 → 客户端规模、榜单类别 → 运行配置","Round → Client Scale · List Category → Run Configuration"]},{"s":1.1,"t":1.86,"label":["客户端规模、运行配置 → 比较条件","Client Scale, Run Configuration → Comparison Scope"]}]
  ];

  function mount(host, { onLayout, paused = false } = {}) {
    let playbackRate = .65;
    const beatClock = window.SS.beatClock();
    const narrow = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS(ns, 'svg');
    svg.classList.add(id + '-scene');
    svg.setAttribute('role', 'img');
    host.appendChild(svg);

    let mobile, width, height, updates, labels;
    let current = 0;
    let frame = 0;
    let elapsed = 0;
    let last = 0;
    const duration = 3600;

    function draw(tag, attributes) {
      const element = document.createElementNS(ns, tag);
      for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
      svg.appendChild(element);
      return element;
    }

    function label(x, y, pair, style = 'label') {
      const value = pair[window.SS_LANG === 'en' ? 1 : 0];
      labels.push(value.replaceAll('\n', ' '));
      const lines = value.split('\n');
      const elements = lines.map((line, index) => {
        const text = draw('text', { x, y: y + (index - (lines.length - 1) / 2) * 29, class: id + '-' + style });
        text.textContent = line;
        return text;
      });
      return elements[0];
    }

    function route(points, delay) {
      const path = draw('path', {
        d: 'M' + points.map(p => p.join(' ')).join(' L'),
        class: id + '-line'
      });
      const length = path.getTotalLength();
      const token = draw('rect', { width: 12, height: 8, rx: 2, class: id + '-token' });
      updates.push(t => {
        const progress = Math.max(0, Math.min(1, (t - delay) / 0.72));
        const point = path.getPointAtLength(length * progress);
        token.setAttribute('x', point.x - 6);
        token.setAttribute('y', point.y - 4);
        token.setAttribute('opacity', Math.max(0, Math.min(1, (t - delay) * 10, (delay + 0.95 - t) * 8)));
      });
      return path;
    }

    function graph(layers, edges, note) {
      const nodes = [];
      const count = layers.length;
      layers.forEach((layer, i) => layer.forEach((pair, j) => {
        nodes.push({
          pair, layer: i,
          x: mobile ? width / 2 + (j - (layer.length - 1) / 2) * 172 : width / 2 + (i - (count - 1) / 2) * (count === 4 ? 187 : 252),
          y: mobile ? 44 + (count === 1 ? 98 : i * 265 / (count - 1)) : 145 + (j - (layer.length - 1) / 2) * 100,
          w: mobile ? (layer.length === 1 ? 258 : 156) : (count === 4 ? 163 : 208),
          h: 65
        });
      }));
      edges.forEach(([from, to, style]) => {
        const a = nodes[from], b = nodes[to];
        const start = mobile ? [a.x, a.y + a.h / 2] : [a.x + a.w / 2, a.y];
        const end = mobile ? [b.x, b.y - b.h / 2] : [b.x - b.w / 2, b.y];
        const mid = mobile ? (start[1] + end[1]) / 2 : (start[0] + end[0]) / 2;
        const points = mobile
          ? [start, [start[0], mid], [end[0], mid], end]
          : [start, [mid, start[1]], [mid, end[1]], end];
        const path = route(points, 0.18 + a.layer * 0.92);
        if (style) path.classList.add(id + '-' + style);
        draw('path', { d: mobile
          ? `M${end[0] - 5} ${end[1] - 8}L${end[0]} ${end[1]}L${end[0] + 5} ${end[1] - 8}`
          : `M${end[0] - 8} ${end[1] - 5}L${end[0]} ${end[1]}L${end[0] - 8} ${end[1] + 5}`,
          class: id + '-line' });
      });
      nodes.forEach(({ pair, x, y, w, h, layer }) => {
        const rect = draw('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 5, class: id + '-box' });
        if (pair[2]) rect.classList.add(id + '-' + pair[2]);
        label(x, y, pair);
        if (layer && edges.length) {
          const arrival = layer * 0.92 - 0.08;
          updates.push(t => rect.setAttribute('opacity', Math.max(0.5, Math.min(1, 0.5 + (t - arrival) * 3))));
        }
      });
      if (note) label(width / 2, mobile ? 366 : 270, note, 'note');
    }

    const scenes = [
      () => graph([
        [['IOR', 'IOR'], ['mdtest', 'mdtest']],
        [['数据读写带宽', 'Read and\nWrite BW'], ['元数据操作', 'Metadata Ops']],
        [['pfind', 'pfind']], [['命名空间搜索', 'Namespace\nSearch']]
      ], [[0, 2], [1, 3], [4, 5]]),
      () => {
        const x = mobile ? [98, 262] : [267, 572];
        const y = mobile ? [131, 263] : [118, 217];
        const boxWidth = mobile ? 151 : 263;
        [['IOR', 'IOR'], ['mdtest', 'mdtest']].forEach((title, i) => label(x[i], 38, title));
        [
          [['每进程一个文件', 'File per rank'], ['每进程独立目录', 'Separate dirs']],
          [['进程共享文件', 'Shared file'], ['文件位于共享目录', 'Shared directory']]
        ].forEach((row, i) => {
          label(width / 2, y[i] - 47, i ? ['Hard', 'Hard'] : ['Easy', 'Easy'], 'note');
          row.forEach((pair, j) => {
            draw('rect', { x: x[j] - boxWidth / 2, y: y[i] - 26, width: boxWidth, height: 52, rx: 5, class: id + '-box' });
            label(x[j], y[i], pair);
          });
        });
      },
      () => graph([
        [['MPI 作业', 'MPI Job'], ['INI 配置', 'INI\nConfiguration']],
        [['参数预检', 'Validate\nSettings']],
        [['执行并检查阶段', 'Run and\nCheck Phases']],
        [['摘要含有效状态', 'Summary\nWith Validity']]
      ], [[0, 2], [1, 2], [2, 3], [3, 4]]),
      () => graph([
        [['IOR 阶段', 'IOR Phases'], ['计分的 mdtest、\nfind（pfind）', 'mdtest + find\n(scored)']],
        [['BW · GiB/s', 'BW · GiB/s'], ['MD · kIOPS', 'MD · kIOPS']],
        [['综合分数', 'Composite Score']]
      ], [[0, 2], [1, 3], [2, 4], [3, 4]], ['分项与综合均取几何平均', 'Geometric Means at Both Levels']),
      () => graph([
        [['轮次', 'Round'], ['榜单类别', 'List Category']],
        [['客户端规模', 'Client Scale'], ['运行配置', 'Run Configuration']],
        [['比较条件', 'Comparison Scope']]
      ], [[0, 2], [1, 3], [2, 4], [3, 4]])
    ];

    function ratio() { return width / height; }
    function paint(t) { updates.forEach(update => update(t)); }
    function stop() { cancelAnimationFrame(frame); frame = 0; }

    function playbackSpec() {
      const list = playbackCues[current];
      return list?.length ? {T: duration / 1000, list} : null;
    }

    function advancePlayback(delta) {
      return beatClock.advance(elapsed / 1000, (delta) / 1000 * playbackRate, playbackSpec()) * 1000;
    }

    function tick(now) {
      elapsed = Math.min(duration, elapsed + advancePlayback(Math.max(0, now - last)));
      last = now;
      paint(elapsed / 1000);
      frame = elapsed < duration ? requestAnimationFrame(tick) : 0;
    }

    function start() {
      if (paused || reduced.matches || frame || elapsed >= duration) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function show(index) {
      stop();
      current = Math.max(0, Math.min(scenes.length - 1, index));
      (elapsed = 0, beatClock.reset());
      updates = [];
      labels = [];
      svg.replaceChildren();
      scenes[current]();
      label(width / 2, height - 18, ['示意，不代表实测数字', 'Schematic · No Measured Values'], 'note');
      svg.setAttribute('aria-label', labels.join(' · '));
      paint(reduced.matches ? duration / 1000 : 0);
      start();
    }

    function redraw() { show(current); }
    function layout() {
      mobile = narrow.matches;
      width = mobile ? 360 : 800;
      height = mobile ? 410 : 312;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      onLayout?.(ratio(), mobile);
      redraw();
    }

    narrow.addEventListener('change', layout);
    reduced.addEventListener('change', redraw);
    document.addEventListener('ss-lang', redraw);
    layout();

    const controller = {
      time() { return elapsed / 1000; },
      seek(t) {
        const seconds = Math.max(0, Number.isFinite(t) ? t : 0);
        elapsed = (Math.min(seconds, duration / 1000)) * 1000;
        beatClock.reset();
        last = performance.now();
        paint(elapsed / 1000);
      },
      beats() {
        const spec = playbackSpec();
        return spec && {T: spec.T, list: spec.list.map(({s, t, label}) => ({s, t, label: label[window.SS_LANG === 'en' ? 1 : 0]}))};
      },
      setRate(multiplier) { playbackRate = .65 * multiplier; },
      show,
      pause() { paused = true; stop(); },
      resume() { paused = false; start(); },
      destroy() {
        stop();
        narrow.removeEventListener('change', layout);
        reduced.removeEventListener('change', redraw);
        document.removeEventListener('ss-lang', redraw);
        svg.remove();
        delete host.__anim;
      },
      ratio,
      step: () => current
    };
    host.__anim = controller;
    return controller;
  }

  window.SSAnim = window.SSAnim || {};
  window.SSAnim[id] = { steps: 5, mount };
}());
