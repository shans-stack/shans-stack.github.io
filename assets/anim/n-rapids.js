(function () {
  const id = 'n-rapids';
  const ns = 'http://www.w3.org/2000/svg';
  const tr = label => label.split('|')[window.SS_LANG === 'en' && label.includes('|') ? 1 : 0];

  function svgElement(parent, tag, attrs, text = '') {
    const item = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
    if (text) item.textContent = text;
    parent.append(item);
    return item;
  }

  function mount(host, { paused = false, onLayout } = {}) {
    const narrow = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = svgElement(host, 'svg', { class: id + '-scene', role: 'img' });
    let step = 0, raf = 0, elapsed = 0, last = 0, width, height, motion;

    const frameClock = window.SS.beatClock();
    let playbackRate = 1, settled = null;
    const period = () => 4.9;
    const playhead = () => elapsed % period();

    function beats() {
      const phase = beatScenes[step];
      if (!phase) return null;
      const english = window.SS_LANG === 'en';
      return { T: period(), list: phase.map(([s, t, zh, en]) => ({ s, t, label: english ? en : zh })) };
    }

    function seek(seconds) {
      if (!Number.isFinite(seconds)) return;
      const t = Math.max(0, Math.min(period() - 0.00001, seconds));
      elapsed = t;
      frameClock.reset();
      svg.querySelectorAll('.' + id + '-ready').forEach(el => el.classList.remove(id + '-ready'));
      paint(elapsed);
    }

    function paint(time) {
      for (const { path, token, length, target, start, duration } of motion) {
        const progress = (time - start) / duration;
        const position = path.getPointAtLength(length * Math.min(1, Math.max(0, progress)));
        token.setAttribute('transform', 'translate(' + position.x + ' ' + position.y + ')');
        token.style.opacity = Math.max(0, Math.min(1, progress * 12, (1.14 - progress) * 12));
        if (target && progress >= 1) target.classList.add(id + '-ready');
      }
    }

    function tick(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      elapsed += frameClock.advance(playhead(), 0.65 * playbackRate * Math.min(0.08, dt), settled);
      const cycle = 4.9;
      if (elapsed >= cycle) {
        elapsed %= cycle;
        svg.querySelectorAll('.' + id + '-ready').forEach(el => el.classList.remove(id + '-ready'));
      }
      paint(elapsed);
      raf = requestAnimationFrame(tick);
    }

    function run() {
      if (paused || reduced.matches || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    function rebuild() {
      stop();
      const mobile = narrow.matches;
      width = mobile ? 360 : 900;
      height = mobile ? 440 : 328;
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      svg.setAttribute('aria-label', tr(scenes[step].caption));
      svg.dataset.step = step + 1;
      svg.replaceChildren();
      motion = [];
      const wiring = svgElement(svg, 'g', {});
      const cards = svgElement(svg, 'g', {});
      const pulses = svgElement(svg, 'g', { 'aria-hidden': 'true' });
      const boxes = Object.create(null);
      const add = (group, tag, attrs, text) => svgElement(group, tag, attrs, text);
      const label = (group, x, y, text, kind = 'label', anchor = 'middle') =>
        add(group, 'text', { x, y, class: id + '-' + kind, 'text-anchor': anchor, 'dominant-baseline': 'central' }, tr(text));

      function box(key, points, title, options = {}) {
        const [x, y] = mobile ? points.slice(2) : points;
        const w = (mobile ? options.mobileWidth : options.width) || (mobile ? 154 : 176);
        const h = options.height || 62;
        const left = x - w / 2, top = y - h / 2;
        const group = add(cards, 'g', { class: id + '-node', 'data-node': key });
        if (options.tone) group.classList.add(id + '-' + options.tone);
        add(group, 'rect', { x: left, y: top, width: w, height: h, rx: 7, class: id + '-card' });
        let titleY = options.note ? y - 11 : y;
        if (options.art) titleY = top + 20;
        label(group, x, titleY, title);
        if (options.note) label(group, x, y + 12, options.note, 'detail');
        if (options.art) options.art({ group, x, y, top, left, w, h, add, label });
        boxes[key] = { x, y, w, h, group };
      }

      function connect(from, to, options = {}) {
        const a = boxes[from], b = boxes[to];
        const style = options.style || 'data';
        const direction = mobile ? options.mobile : options.desktop;
        const horizontal = direction ? direction === 'h' : a.y === b.y;
        const sign = Math.sign(horizontal ? b.x - a.x : b.y - a.y);
        const offset = options.offset || 0;
        const [x1, y1, x2, y2] = horizontal
          ? [a.x + sign * a.w / 2, a.y + offset, b.x - sign * b.w / 2, b.y + offset]
          : [a.x + offset, a.y + sign * a.h / 2, b.x + offset, b.y - sign * b.h / 2];
        const mid = horizontal ? (x1 + x2) / 2 : (y1 + y2) / 2;
        const d = horizontal ? 'M' + x1 + ',' + y1 + 'H' + mid + 'V' + y2 + 'H' + x2
          : 'M' + x1 + ',' + y1 + 'V' + mid + 'H' + x2 + 'V' + y2;
        const path = add(wiring, 'path', { d, class: id + '-line ' + id + '-' + style });
        const dx = horizontal ? sign : 0, dy = horizontal ? 0 : sign;
        const tip = (back, side) => (x2 - back * dx - side * dy) + ',' + (y2 - back * dy + side * dx);
        add(wiring, 'polyline', {
          points: [tip(7, -4), tip(0, 0), tip(7, 4)].join(' '),
          class: id + '-arrow ' + id + '-' + style
        });
        if (options.start !== undefined) {
          travel(path, style, options.start, options.duration, b.group);
        }
      }

      function travel(path, style, start, duration = 0.74, target) {
        const signal = style === 'control';
        const token = add(pulses, signal ? 'circle' : 'rect', {
          ...(signal ? { r: 4.5 } : { x: -7, y: -4.5, width: 14, height: 9, rx: 2 }),
          class: id + '-token ' + id + '-' + style
        });
        motion.push({ path, token, length: path.getTotalLength(), target, start, duration });
      }

      scenes[step].draw({ box, connect, mobile, cards, add, label, travel });
      label(svg, width / 2, height - 19, '示意，不代表实测数字|Schematic, not measured', 'detail');
      if (onLayout) onLayout(width / height, mobile);
      elapsed = 0;
      frameClock.reset();
      settled = beats();
      paint(reduced.matches ? 4.5 : 0);
      run();
    }

    const media = [narrow, reduced];
    for (const query of media) query.addEventListener('change', rebuild);
    document.addEventListener('ss-lang', rebuild);
    const control = {
      show(i) {
        step = Math.max(0, Math.min(scenes.length - 1, i));
        rebuild();
      },
      pause() { paused = true; stop(); },
      resume() { paused = false; run(); },
      destroy() {
        stop();
        for (const query of media) query.removeEventListener('change', rebuild);
        document.removeEventListener('ss-lang', rebuild);
        svg.remove();
        delete host.__anim;
      },
      ratio() { return width / height; },
      beats,
      time: playhead,
      seek,
      setRate(multiplier) { if (Number.isFinite(multiplier) && multiplier > 0) playbackRate = multiplier; },
      step() { return step; }
    };
    host.__anim = control;
    rebuild();
    return control;
  }

  function table({ group, x, top, add, label }, rows) {
    rows.forEach(([category, quantity], row) => {
      const y = top + 41 + row * 23;
      [category, quantity].forEach((value, col) => {
        const cx = x - 26 + col * 52;
        add(group, 'rect', {
          x: cx - 24, y, width: 48, height: 21, rx: 2,
          class: col === 0 ? 'n-rapids-key' : 'n-rapids-value'
        });
        label(group, cx, y + 10, value, 'detail');
      });
    });
  }

  function dataTile({ group, x, top, add }, copy = false) {
    add(group, 'rect', {
      x: x - 25, y: top + 41, width: 50, height: 18, rx: 3,
      class: 'n-rapids-tile' + (copy ? ' n-rapids-copy' : '')
    });
  }

  const rows = [['A', '2'], ['B', '4'], ['A', '3']];
  const scenes = [
    {
      caption: '表格的字段列进入 cuDF，GPU 上仍按列组织|Table columns move to cuDF and remain column-oriented on the GPU',
      draw({ box, connect }) {
        box('frame', [258, 151, 180, 96], '输入表|Input Table', { height: 123, width: 200, art: art => table(art, rows) });
        box('device', [642, 151, 180, 292], 'cuDF', { height: 123, width: 200, art: art => table(art, rows) });
        connect('frame', 'device', { style: 'column', start: 0.35, duration: 0.78, offset: -9 });
        connect('frame', 'device', { start: 0.67, duration: 0.78, offset: 9 });
      }
    },
    {
      caption: '按类别对数量求和，生成每组一行的输出|Quantities sum by category to produce one row per group',
      draw({ box, connect }) {
        box('input', [160, 151, 180, 83], '类别 ／ 数量|Category / Qty', { height: 123, art: art => table(art, rows) });
        box('aggregate', [450, 151, 180, 205], 'cuDF', { note: '分组求和|Group and Sum' });
        box('output', [740, 151, 180, 326], '类别 ／ 合计|Category / Total', { height: 99, art: art => table(art, [['A', '5'], ['B', '4']]) });
        connect('input', 'aggregate', { start: 0.3 });
        connect('aggregate', 'output', { start: 1.15 });
      }
    },
    {
      caption: '代理先尝试 GPU，本例不支持该操作并回退 CPU|The proxy tries the GPU first. This operation falls back to the CPU',
      draw({ box, connect }) {
        box('api', [120, 154, 180, 66], 'pandas API');
        box('proxy', [340, 154, 180, 168], 'cudf.pandas', { note: '代理分派|Proxy Dispatch', tone: 'active' });
        box('gpu', [560, 154, 180, 269], 'cuDF', { note: '此操作不支持|Unsupported Here' });
        box('cpu', [780, 154, 180, 370], 'pandas', { note: '按需转换后执行|Convert If Needed', tone: 'miss' });
        connect('api', 'proxy', { style: 'control', start: 0.3 });
        connect('proxy', 'gpu', { start: 1.15 });
        connect('gpu', 'cpu', { style: 'miss', start: 2.02 });
      }
    },
    {
      caption: 'cuDF for Apache Spark 将物理计划中符合条件的算子交给 GPU|cuDF for Apache Spark runs eligible physical operators on the GPU',
      draw({ box, connect }) {
        box('plan', [120, 153, 180, 58], 'Spark 计划|Spark Plan');
        box('plugin', [340, 153, 180, 151], 'cuDF', { note: 'Spark 插件|Spark Plug-in' });
        box('gpu', [560, 153, 180, 244], 'GPU 扫描|GPU Scan', { note: '替换算子|Replaced', tone: 'active' });
        box('cpu', [780, 153, 180, 337], 'CPU 算子|CPU Operator', { note: '保留实现|Retained' });
        connect('plan', 'plugin', { style: 'control', start: 0.35 });
        connect('plugin', 'gpu', { style: 'control', start: 1.15 });
        connect('gpu', 'cpu', { style: 'control', start: 1.95 });
      }
    },
    {
      caption: 'GPU 运算之间留在设备端，CPU 路径可能触发转换与复制|Consecutive GPU operations keep data on device and the CPU path may require conversion and copying',
      draw({ box, connect }) {
        box('device', [142, 153, 180, 64], 'cuDF', { note: 'GPU 运算 A|GPU Operation A', tone: 'active' });
        box('next', [450, 153, 180, 187], 'GPU 运算 B|GPU Operation B', { height: 77, art: dataTile });
        box('host', [758, 153, 180, 310], 'CPU 算子|CPU Operator', { height: 77, art: art => dataTile(art, true) });
        connect('device', 'next', { start: 0.35 });
        connect('next', 'host', { style: 'miss', start: 1.25 });
      }
    }
  ];

  const beatScenes = [
    [
      [0.34,1.592, "列式输入进入 GPU 运算", "Columnar input enters GPU processing"]
    ],
    [
      [0.3,1.06, "输入表按键分组", "The input table is grouped by key"],
      [1.08,2.032, "分组聚合写成结果表", "Grouped aggregates become a result table"]
    ],
    [
      [0.3,1.06, "pandas 调用进入代理", "The pandas call reaches the proxy"],
      [1.08,2.01, "支持的操作沿 GPU 路径执行", "Supported work takes the GPU path"],
      [2.02,2.912, "其他操作回退到 CPU", "Other work falls back to the CPU"]
    ],
    [
      [0.34,1.11, "Spark 计划列出操作", "The Spark plan lists the operations"],
      [1.12,1.91, "支持的操作换成 GPU 实现", "Supported operations use GPU implementations"],
      [1.92,2.832, "其余操作保留原执行路径", "Other operations keep their original path"]
    ],
    [
      [0.34,1.22, "主机数据进入 GPU", "Host data enters the GPU"],
      [1.24,2.132, "GPU 输出返回调用方", "GPU output returns to the caller"]
    ]
  ];

  window.SSAnim = window.SSAnim || {};
  window.SSAnim[id] = { steps: scenes.length, mount };
})();
