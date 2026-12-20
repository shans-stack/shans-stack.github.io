(function () {
  const id = 'b-goodput';
  const ns = 'http://www.w3.org/2000/svg';

  const playbackCues = [
    [{"s":0,"t":0.76,"label":["首个 Token 到达","First Token Arrives"]},{"s":0.76,"t":2.39,"label":["响应收齐，得到端到端耗时","Response Completes and End-to-End Latency Is Available"]}],
    [{"s":0.75,"t":1.02,"label":["相邻 Token 到达，得到 ITL","Consecutive Tokens Arrive and Define ITL"]},{"s":1.02,"t":2.39,"label":["输出结束，得到每 Token 平均耗时","Output Completes and Average Time per Token Is Available"]}],
    [{"s":0.18,"t":0.94,"label":["完成请求 A → 全部满足 SLO","Request A → Meets All SLOs"]},{"s":1.1,"t":1.86,"label":["全部满足 SLO → 计入有效吞吐","Meets All SLOs → Count in Goodput"]}],
    [{"s":0.18,"t":0.94,"label":["请求分布与门槛 → 负载点 A、负载点 B","Requests and Limits → Load Point A, Load Point B"]},{"s":1.1,"t":1.86,"label":["负载点 A → 汇总 A、负载点 B → 汇总 B","Load Point A → Summary A · Load Point B → Summary B"]}],
    null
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

    function line(x1, y1, x2, y2, style = 'line') {
      return draw('line', { x1, y1, x2, y2, class: id + '-' + style });
    }

    function timeline(gaps) {
      const x0 = mobile ? 51 : 98, x1 = width - x0;
      const span = x1 - x0;
      const [start, first, second, third, end] = [0, 0.32, 0.43, 0.77, 1].map(f => x0 + f * span);
      const y = mobile ? 160 : 123;
      function bracket(a, b, row, text) {
        line(a, row, b, row);
        line(a, row - 5, a, row + 5);
        line(b, row - 5, b, row + 5);
        label((a + b) / 2, row + 19, text);
      }
      line(start, y, end, y);
      const cursor = draw('rect', { y: y + 6, width: 3, height: 8, rx: 1, class: id + '-token' });
      updates.push(t => {
        cursor.setAttribute('x', start + span * Math.min(1, t / 2.35) - 1.5);
        cursor.setAttribute('opacity', t < 2.35 ? 1 : 0);
      });
      const ticks = gaps ? [first, second, third, end] : [start, first, end];
      ticks.forEach((x, i) => {
        const marker = draw('circle', { cx: x, cy: y, r: 5, class: id + '-token' });
        const arrive = (x - start) / span * 2.35;
        updates.push(t => marker.setAttribute('opacity', t >= arrive ? 1 : 0));
        if (gaps) label(x, y - 24, [String(i + 1), String(i + 1)]);
      });
      if (gaps) {
        label(width / 2, y - 58, ['输出 Token', 'Output Tokens']);
        bracket(second, third, y + 28, ['一次 ITL', 'One ITL']);
        bracket(first, end, y + 88, ['TPOT 取此段平均', 'Average per Token (TPOT)']);
      } else {
        label(start, y - 33, ['发出\n请求', 'Send\nRequest']);
        label(first, y - 33, ['首个\nToken', 'First\nToken']);
        label(end, y - 33, ['响应\n完成', 'Response\nComplete']);
        bracket(start, first, y + 29, ['TTFT', 'TTFT']);
        bracket(start, end, y + 89, ['端到端延迟', 'End-to-End Latency']);
      }
    }

    function loadWindow() {
      const x0 = mobile ? 31 : 158, x1 = width - x0;
      const marks = [
        { y: mobile ? 84 : 71, name: ['较低负载', 'Lower Load'], arrivals: [[0.23, true], [0.49, true], [0.72, true]] },
        { y: mobile ? 233 : 184, name: ['较高负载', 'Higher Load'], arrivals: [[0.34, true], [0.53, true], [0.76, false], [0.88, false]] }
      ];
      for (const { y, name, arrivals } of marks) {
        label(width / 2, y - 32, name);
        line(x0, y, x1, y);
        line(x0, y - 6, x0, y + 6);
        line(x1, y - 6, x1, y + 6);
        const done = label(width / 2 - 71, y + 33, ['完成数', 'Completed Count']);
        const met = label(width / 2 + 71, y + 33, ['达标数', 'Within-SLO Count']);
        const dots = arrivals.map(([at, pass]) => draw('circle', {
          cx: x0 + (x1 - x0) * at, cy: y, r: 6, class: id + '-' + (pass ? 'pass-dot' : 'miss-dot')
        }));
        const english = window.SS_LANG === 'en';
        updates.push(t => {
          const completed = arrivals.filter(([at]) => t >= at * 2.8);
          done.textContent = (english ? 'Completed ' : '完成 ') + completed.length;
          met.textContent = (english ? 'Within SLO ' : '达标 ') + completed.filter(([, pass]) => pass).length;
          dots.forEach((dot, i) => dot.setAttribute('opacity', i < completed.length ? 1 : 0));
        });
      }
      label(width / 2, mobile ? 354 : 271, ['两轮使用相同测量窗口', 'Equal Measurement Windows'], 'note');
    }

    const scenes = [
      () => timeline(false),
      () => timeline(true),
      () => graph([
        [['完成请求 A', 'Request A'], ['完成请求 B', 'Request B']],
        [['全部满足 SLO', 'Meets All SLOs', 'pass'], ['超过一项上限', 'Misses One SLO', 'miss']],
        [['计入有效吞吐', 'Count in Goodput', 'pass'], ['未计入', 'Excluded', 'miss']]
      ], [[0, 2], [1, 3], [2, 4], [3, 5]], ['同一组时延门槛', 'Same Latency Limits']),
      () => graph([
        [['请求分布与门槛', 'Requests and Limits']],
        [['负载点 A', 'Load Point A'], ['负载点 B', 'Load Point B']],
        [['汇总 A', 'Summary A'], ['汇总 B', 'Summary B']]
      ], [[0, 1], [0, 2], [1, 3], [2, 4]], ['每个点单独统计完成与达标', 'Count Completion and Attainment per Point']),
      () => loadWindow()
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
