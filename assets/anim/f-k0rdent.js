(function () {
  const id = 'f-k0rdent';

  const scenes = [
    [[[["集群模板", "Cluster Template"], ["集群期望状态", "Desired cluster state"]], [["服务模板", "Service Template"], ["服务期望状态", "Desired service state"]]], [["k0rdent AI", "k0rdent AI"], ["持续调谐", "Continuous reconciliation"]], [[["运行环境", "Running Environment"], ["集群与服务", "Clusters and services"]]], false, ["实际状态", "Actual state"]],
    [[[["集群配置", "Cluster Configuration"], ["部署或更新", "Deploy or update"]]], [["KCM", "KCM"], ["管理集群", "Management cluster"]], [[["子集群 A", "Child Cluster A"], ["应用与作业", "Apps and jobs"]], [["子集群 B", "Child Cluster B"], ["应用与作业", "Apps and jobs"]]]],
    [[[["服务模板", "Service Template"], ["监控组件", "Monitoring component"]]], [["KSM", "KSM"], ["部署与更新服务", "Service rollout and updates"]], [[["子集群 A", "Child Cluster A"], ["监控服务", "Monitoring service"]], [["子集群 B", "Child Cluster B"], ["监控服务", "Monitoring service"]]]],
    [[[["租户 A", "Tenant A"], ["容器工作负载", "Container workloads"]], [["租户 B", "Tenant B"], ["虚拟机工作负载", "VM workloads"]]], [["k0rdent AI", "k0rdent AI"], ["GPU 分配与隔离", "GPU allocation and isolation"]], [[["租户 A 范围", "Tenant A Scope"], ["GPU 与网络", "GPU and network"]], [["租户 B 范围", "Tenant B Scope"], ["GPU 与网络", "GPU and network"]]], true],
    [[[["子集群 A", "Child Cluster A"], ["遥测", "Telemetry"]], [["子集群 B", "Child Cluster B"], ["遥测", "Telemetry"]]], [["KOF", "KOF"], ["可观测性与 FinOps", "Observability and FinOps"]], [[["集群健康", "Cluster Health"], ["指标、事件与日志", "Metrics, events, logs"]], [["租户用量", "Tenant Usage"], ["资源与成本视图", "Usage and cost views"]]]]
  ];

  const playbackCues = [
    [{"s":0.18,"t":0.98,"label":["集群模板 → k0rdent AI","Cluster Template → k0rdent AI"]},{"s":1.06,"t":1.86,"label":["服务模板 → k0rdent AI","Service Template → k0rdent AI"]},{"s":2.02,"t":2.82,"label":["k0rdent AI → 运行环境","k0rdent AI → Running Environment"]},{"s":3.02,"t":3.82,"label":["实际状态","Actual state"]}],
    [{"s":0.18,"t":0.98,"label":["集群配置 → KCM","Cluster Configuration → KCM"]},{"s":1.18,"t":1.98,"label":["KCM → 子集群 A","KCM → Child Cluster A"]},{"s":2.04,"t":2.84,"label":["KCM → 子集群 B","KCM → Child Cluster B"]}],
    [{"s":0.18,"t":0.98,"label":["服务模板 → KSM","Service Template → KSM"]},{"s":1.18,"t":1.98,"label":["KSM → 子集群 A","KSM → Child Cluster A"]},{"s":2.04,"t":2.84,"label":["KSM → 子集群 B","KSM → Child Cluster B"]}],
    [{"s":0.18,"t":0.98,"label":["租户 A → k0rdent AI","Tenant A → k0rdent AI"]},{"s":1.06,"t":1.98,"label":["租户 B → k0rdent AI → 租户 A 范围","Tenant B → k0rdent AI → Tenant A Scope"]},{"s":2.04,"t":2.84,"label":["k0rdent AI → 租户 B 范围","k0rdent AI → Tenant B Scope"]}],
    [{"s":0.18,"t":0.98,"label":["子集群 A → KOF","Child Cluster A → KOF"]},{"s":1.06,"t":1.86,"label":["子集群 B → KOF","Child Cluster B → KOF"]},{"s":2.02,"t":2.82,"label":["KOF → 集群健康","KOF → Cluster Health"]},{"s":2.88,"t":3.68,"label":["KOF → 租户用量","KOF → Tenant Usage"]}]
  ];

  function mount(host, opts = {}) {
    let playbackRate = .65;
    const beatClock = window.SS.beatClock();
    const compact = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add(id + '-scene');
    svg.setAttribute('role', 'img');
    host.replaceChildren(svg);

    let step = 0, ratio, timer, last, elapsed, paused = false, tracks;
    const say = labels => labels[window.SS.lang() === 'en' ? 1 : 0];
    const pair = (title, detail) => [say(title), say(detail)];

    function board() {
      cancelAnimationFrame(timer);
      (elapsed = 0, beatClock.reset());
      const mobile = compact.matches;
      const [width, height] = mobile ? [360, 366] : [770, 280];
      const [inputs, control, outputs, separate, feedback] = scenes[step];
      ratio = width / height;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

      const middle = mobile ? [56, 132, 248, 66] : [272, 97, 226, 66];
      const boxes = (nodes, end) => nodes.map((node, i) => {
        if (mobile) return nodes.length === 1 ? [80, end ? 256 : 18, 200, 66]
          : [12 + i * 172, end ? 256 : 18, 164, 66];
        return [end ? 548 : 14, nodes.length === 1 ? 97 : 41 + i * 112, 208, 66];
      });
      const before = boxes(inputs, false);
      const after = boxes(outputs, true);

      function card(node, box, featured = false) {
        const [x, y, w, h] = box;
        const [title, detail] = pair(...node);
        return `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}">
          <div class="${id}-card${featured ? ' ' + id + '-focus' : ''}">
            <span class="${id}-title">${title}</span>
            <span class="${id}-detail">${detail}</span>
          </div>
        </foreignObject>`;
      }
      function edge(box, incoming, slot = 0) {
        const [x, y, w, h] = box;
        return mobile ? [x + w / 2 + slot, incoming ? y : y + h]
          : [incoming ? x : x + w, y + h / 2 + slot];
      }
      function connect(start, end, split = false) {
        const [x, y] = start, [a, b] = end;
        if (mobile) {
          const lane = y + (b - y) * (split ? 0.64 : 0.5);
          return [start, [x, lane], [a, lane], end];
        }
        const lane = x + (a - x) * (split ? 0.64 : 0.5);
        return [start, [lane, y], [lane, b], end];
      }
      const routes = [];
      function route(points, start, tone, back = false) {
        const [x, y] = points.at(-1), [px, py] = points.at(-2);
        const angle = Math.atan2(y - py, x - px) * 180 / Math.PI;
        routes.push({ points, x, y, angle, start, tone, back });
      }
      const branch = (count, i) => count === 2 ? (i === 0 ? -1 : 1) * (mobile ? 54 : 16) : 0;
      before.forEach((box, i) => {
        route(connect(edge(box, false), edge(middle, true, branch(before.length, i))),
          0.18 + i * 0.88, separate && i ? 'alternate' : 'signal');
      });
      const rolloutStart = before.length === 2 && !separate ? 2.02 : 1.18;
      after.forEach((box, i) => {
        route(connect(edge(middle, false, branch(after.length, i)), edge(box, true), true),
          rolloutStart + i * 0.88, separate && i ? 'alternate' : 'signal');
      });
      if (feedback) {
        const points = mobile ? [[280, 289], [333, 289], [333, 165], [304, 165]]
          : [[652, 163], [652, 223], [385, 223], [385, 163]];
        route(points, 3.02, 'alternate', true);
      }

      const note = say(['示意，不代表实测数字', 'Schematic · No measured values']);
      const summary = [inputs.map(node => say(node[0])).join(' / '), say(control[0]),
        outputs.map(node => say(node[0])).join(' / ')].join(' → ');
      svg.setAttribute('aria-label', [summary, feedback ? say(feedback) : '', note].filter(Boolean).join('. '));
      svg.innerHTML = routes.map(({points, x, y, angle, tone, back}) => `
        <path class="${id}-route${back ? ' ' + id + '-return' : ''}${tone === 'alternate' ? ' ' + id + '-secondary' : ''}" d="M${points.map(point => point.join(' ')).join(' L')}"/>
        <path class="${id}-arrow${tone === 'alternate' ? ' ' + id + '-alternate' : ''}" d="M-7 -4L0 0L-7 4Z" transform="translate(${x} ${y}) rotate(${angle})"/>
      `).join('') + inputs.map((node, i) => card(node, before[i])).join('')
        + card(control, middle, true) + outputs.map((node, i) => card(node, after[i])).join('')
        + (feedback ? `<text class="${id}-label" x="${mobile ? 324 : 518}" y="${mobile ? 231 : 245}"
             text-anchor="${mobile ? 'end' : 'middle'}">${say(feedback)}</text>` : '')
        + `<text class="${id}-note" x="${width / 2}" y="${height - 12}" text-anchor="middle">${note}</text>`
        + routes.map(({tone}) => `<rect class="${id}-${tone}" width="10" height="8" rx="2" opacity="0"/>`).join('');

      const packets = svg.querySelectorAll(`rect.${id}-signal, rect.${id}-alternate`);
      tracks = Array.from(svg.querySelectorAll(`.${id}-route`), (line, i) => ({
        line, length: line.getTotalLength(), packet: packets[i], start: routes[i].start
      }));
      opts.onLayout?.(ratio, mobile);
      play();
    }

    function playbackSpec() {
      const list = playbackCues[step];
      return list?.length ? {T: 4, list} : null;
    }

    function advancePlayback(delta) {
      return beatClock.advance(elapsed, delta * playbackRate, playbackSpec());
    }

    function paintFrame() {
      for (const {line, length, packet, start} of tracks) {
        const progress = Math.max(0, Math.min(1, (elapsed - start) / 0.76));
        const point = line.getPointAtLength(progress * length);
        packet.setAttribute('x', point.x - 5);
        packet.setAttribute('y', point.y - 4);
        const landed = elapsed >= start + .76 && elapsed <= start + .88;
        packet.setAttribute('opacity', landed ? .85 : Math.min(1, progress * 8, (1 - progress) * 8));
      }
    }

    function animate(now) {
      elapsed = (elapsed + advancePlayback(Math.max(0, now - last) / 1000)) % 4;
      last = now;
      paintFrame();
      timer = requestAnimationFrame(animate);
    }
    function play() {
      if (paused || reduced.matches) return;
      last = performance.now();
      timer = requestAnimationFrame(animate);
    }

    for (const query of [compact, reduced]) query.addEventListener('change', board);
    document.addEventListener('ss-lang', board);
    board();
    const control = {
      time() { return elapsed % 4; },
      seek(t) {
        const seconds = Math.max(0, Number.isFinite(t) ? t : 0);
        elapsed = seconds % (4);
        beatClock.reset();
        last = performance.now();
        paintFrame();
      },
      beats() {
        const spec = playbackSpec();
        return spec && {T: spec.T, list: spec.list.map(({s, t, label}) => ({s, t, label: label[window.SS_LANG === 'en' ? 1 : 0]}))};
      },
      setRate(multiplier) { playbackRate = .65 * multiplier; },
      show(i) { step = Math.max(0, Math.min(scenes.length - 1, i)); board(); },
      pause() { paused = true; cancelAnimationFrame(timer); },
      resume() { if (paused) { paused = false; play(); } },
      destroy() {
        control.pause();
        for (const query of [compact, reduced]) query.removeEventListener('change', board);
        document.removeEventListener('ss-lang', board);
        svg.remove();
        delete host.__anim;
      },
      ratio() { return ratio; },
      step() { return step; }
    };
    host.__anim = control;
    return control;
  }

  (window.SSAnim ||= {})[id] = { steps: 5, mount };
})();
