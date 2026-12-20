/* f-ws · bilingual SVG scenes for the shared topic player. */
(() => {
  const id = 'f-ws';
  const scenes = [
    {name: ["选择工作区规格","Choosing a Workspace Profile"], layout: 'merge',
      nodes: [
        {"title":["运行镜像","Runtime Image"],"detail":["交互工具与依赖","Tools + libraries"],"tone":"signal","parcel":true},
        {"title":["GPU 选项","GPU Options"],"detail":["可申请规格","Available sizes"],"tone":"policy"},
        {"title":["工作区规格","Workspace Profile"],"detail":["待选用","Available to select"],"result":["可重复申请","Reusable profile"]}
      ],
      links: [
        {"from":0,"to":2,"times":[0.45]},
        {"from":1,"to":2,"times":[1.6],"tone":"policy"}
      ]},
    {name: ["按项目分配资源","Allocating Resources by Project"], layout: 'chain',
      nodes: [
        {"title":["工作区申请","Request"],"detail":["规格与项目","Profile + project"],"tone":"signal","parcel":true},
        {"title":["项目规则","Project Rules"],"detail":["策略、配额","Policy + quota"],"tone":"policy"},
        {"title":["GPU 池","GPU Pool"],"detail":["检查可用容量","Check capacity"],"result":["容量已分配","Capacity allocated"]}
      ],
      links: [
        {"from":0,"to":1,"times":[0.45]},
        {"from":1,"to":2,"times":[1.85],"tone":"ready"}
      ]},
    {name: ["连接会话与数据","Connecting to the Session and Data"], layout: 'chain',
      nodes: [
        {"title":["开发工具","Development Tool"],"detail":["连接会话","Connect"]},
        {"title":["运行中的工作区","Live Workspace"],"detail":["执行代码","Run code"],"tone":"ready"},
        {"title":["持久卷","Work Volume"],"detail":["工作目录","Working directory"],"result":["工作文件已保存","Files saved"]}
      ],
      links: [
        {"from":0,"to":1,"times":[0.4,3.35]},
        {"from":1,"to":2,"times":[1.65,4.6],"tone":"ready"}
      ]},
    {name: ["结束会话并释放 GPU","Stopping the Session and Releasing GPUs"], layout: 'fork',
      nodes: [
        {"title":["工作区","Workspace"],"detail":["会话已停止","Session stopped"],"tone":"attention"},
        {"title":["GPU 池","GPU Pool"],"detail":["回收计算资源","Reclaim compute"],"result":["GPU 已释放","GPUs released"]},
        {"title":["持久卷","Work Volume"],"detail":["保留工作文件","Files retained"],"tone":"ready","parcel":true}
      ],
      links: [
        {"from":0,"to":1,"times":[0.7],"tone":"ready"}
      ]},
    {name: ["重新启动与挂载","Restarting and Remounting Storage"], layout: 'merge',
      nodes: [
        {"title":["GPU 池","GPU Pool"],"detail":["重新分配容量","Allocate again"],"tone":"ready"},
        {"title":["持久卷","Work Volume"],"detail":["原工作文件","Saved work files"],"tone":"signal","parcel":true},
        {"title":["新工作区","New Workspace"],"detail":["重新启动","New session"],"result":["工作卷已挂载","Volume mounted"]}
      ],
      links: [
        {"from":0,"to":2,"times":[0.45],"tone":"ready"},
        {"from":1,"to":2,"times":[1.75]}
      ]}
  ];

  const desktop = {
    chain: [[160, 167], [480, 167], [800, 167]],
    merge: [[265, 96], [265, 238], [704, 167]],
    fork: [[256, 167], [695, 96], [695, 238]],
    hub: [[142, 167], [450, 167], [792, 96], [792, 238]]
  };
  const compact = {
    chain: [[240, 59], [240, 181], [240, 303]],
    merge: [[124, 76, 208], [356, 76, 208], [240, 268]],
    fork: [[240, 76], [124, 268, 208], [356, 268, 208]],
    hub: [[240, 53], [240, 168], [124, 304, 208], [356, 304, 208]]
  };
  const clamp = n => Math.max(0, Math.min(1, n));
  const duration = 0.82;
  const cycle = 7;

  function mount(host, opts = {}) {
    const small = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', id + '-diagram');
    svg.setAttribute('role', 'img');
    host.replaceChildren(svg);

    let step = 0, frame = 0, elapsed = 0, previous = 0, ratio;
    let paused = !!opts.paused, tracks = [], cards = [];
    const tr = pair => pair[window.SS_LANG === 'en' ? 1 : 0];

    function add(tag, attrs, parent = svg) {
      const element = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
      parent.append(element);
      return element;
    }

    function label(x, y, pair, kind, parent) {
      const text = add('text', {x, y, class: id + '-' + kind}, parent);
      text.textContent = tr(pair);
      return text;
    }

    function draw() {
      const {name, layout, nodes, links} = scenes[step];
      const mobile = small.matches;
      const width = mobile ? 480 : 960, height = mobile ? 400 : 352;
      const half = mobile ? 39 : 45;
      const positions = (mobile ? compact : desktop)[layout];
      const boxes = positions.map(([x, y, w = mobile ? 340 : 248]) => ({x, y, w}));
      ratio = width / height;
      svg.replaceChildren();
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('aria-label', tr(name));
      svg.dataset.step = step + 1;

      tracks = links.map(({from, to, times = [], tone = 'signal', offset = 0, reverse = false, inactive = false}) => {
        const a = boxes[from], b = boxes[to];
        const direction = Math.sign(mobile ? b.y - a.y : b.x - a.x);
        const start = mobile ? [a.x + offset, a.y + half * direction] : [a.x + a.w / 2 * direction, a.y + offset];
        const end = mobile ? [b.x + offset, b.y - half * direction] : [b.x - b.w / 2 * direction, b.y + offset];
        const mid = mobile ? (start[1] + end[1]) / 2 : (start[0] + end[0]) / 2;
        const points = mobile ? [start, [start[0], mid], [end[0], mid], end] : [start, [mid, start[1]], [mid, end[1]], end];
        const path = add('path', {d: 'M' + points.map(p => p.join(' ')).join(' L'),
          class: id + '-line', 'data-tone': tone, 'data-inactive': inactive});
        const length = path.getTotalLength();
        if (!inactive) {
          const [x, y] = reverse ? start : end;
          const tail = -direction * (reverse ? -1 : 1) * 10;
          const arrow = mobile ? [[x - 5, y + tail], [x, y], [x + 5, y + tail]]
            : [[x + tail, y - 5], [x, y], [x + tail, y + 5]];
          add('polyline', {points: arrow.map(p => p.join(',')).join(' '), class: id + '-line', 'data-tone': tone});
        }
        return {to, from, times, tone, reverse, path, length};
      });

      cards = nodes.map(({title, detail, tone = 'neutral', result, parcel}, i) => {
        const {x, y, w} = boxes[i];
        const group = add('g', {class: id + '-node', 'data-tone': tone});
        add('rect', {x: x - w / 2, y: y - half, width: w, height: half * 2, rx: 6, class: id + '-card'}, group);
        label(x, y - 17, title, 'title', group);
        const status = label(x, y + 17, detail, 'detail', group);
        if (parcel) add('rect', {x: x + w / 2 - 23, y: y - half + 4,
          width: 12, height: 6, rx: 2, class: id + '-parcel'}, group);
        const incoming = tracks.filter(track => track.times.length && (track.reverse ? track.from : track.to) === i);
        const readyAt = Math.max(...incoming.map(track => track.times[0] + duration));
        return {group, status, detail, result, tone, readyAt};
      });

      tracks.forEach(track => {
        track.packets = track.times.map(() => add('rect', {x: -6, y: -5, width: 12, height: 10,
          rx: 2, class: id + '-packet', 'data-tone': track.tone, opacity: 0}));
      });
      label(width / 2, height - 20, ['示意，不代表实测数字', 'Schematic, not measured'], 'note');
      opts.onLayout?.(ratio, mobile);
    }

    const frameClock = window.SS.beatClock();
    let playbackRate = 1, settled = null;
    const period = () => 7;
    const playhead = () => elapsed % period();

    function beats() {
      const phase = beatScenes[step];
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
      tracks.forEach(({times, reverse, path, length, packets}) => {
        times.forEach((start, i) => {
          const progress = (time - start) / duration;
          const packet = packets[i];
          const p = clamp(progress);
          const point = path.getPointAtLength(length * (reverse ? 1 - p : p));
          packet.setAttribute('transform', `translate(${point.x} ${point.y})`);
          packet.setAttribute('opacity', arrival(time, start + duration) ? 0.9 : Math.min(clamp(progress * 9), clamp((1.14 - progress) * 8)));
        });
      });
      cards.forEach(({group, status, detail, result, tone, readyAt}) => {
        if (!result) return;
        const active = time >= readyAt;
        const text = tr(active ? result : detail);
        if (status.textContent !== text) {
          status.textContent = text;
          group.dataset.tone = active ? 'ready' : tone;
        }
      });
    }

    function tick(now) {
      elapsed += frameClock.advance(playhead(), 0.65 * playbackRate * Math.min(0.08, Math.max(0, now - previous) / 1000), settled);
      previous = now;
      paint(elapsed % cycle);
      frame = requestAnimationFrame(tick);
    }

    function play() {
      cancelAnimationFrame(frame);
      if (paused || reduced.matches) return;
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function redraw() {
      draw();
      paint(reduced.matches ? cycle : elapsed % cycle);
      play();
    }

    const events = [[small, 'change'], [reduced, 'change'], [document, 'ss-lang']];
    const controls = {
      show(i) {
        step = Math.max(0, Math.min(scenes.length - 1, i));
        elapsed = 0;
        frameClock.reset();
        settled = beats();
        redraw();
      },
      pause() { paused = true; cancelAnimationFrame(frame); },
      resume() { if (paused) { paused = false; play(); } },
      destroy() {
        controls.pause();
        events.forEach(([target, event]) => target.removeEventListener(event, redraw));
        svg.remove();
        delete host.__anim;
      },
      ratio: () => ratio,
      beats,
      time: playhead,
      seek,
      setRate(multiplier) { if (Number.isFinite(multiplier) && multiplier > 0) playbackRate = multiplier; },
      step: () => step
    };
    events.forEach(([target, event]) => target.addEventListener(event, redraw));
    redraw();
    host.__anim = controls;
    return controls;
  }

  const beatScenes = [
    [
      [0.44,1.432, "运行镜像加入工作空间配置", "The runtime image is included in the workspace profile"],
      [1.6,2.572, "GPU 选项加入可复用的工作空间配置", "GPU options complete the reusable workspace profile"]
    ],
    [
      [0.44,1.432, "项目申请进入资源分配", "The project request enters resource allocation"],
      [1.84,2.832, "工作空间获得所选 GPU 容量", "The workspace receives GPU capacity"]
    ],
    [
      [0.4,1.372, "连接到运行中的会话", "Connect to the active session"],
      [1.64,2.632, "会话将文件写入工作卷", "The session saves files to the work volume"],
      [3.34,4.332, "开发工具继续向会话提交操作", "The development tool sends more work to the session"],
      [4.58,5.572, "会话将后续工作文件保存到卷", "The session saves more work files to the volume"]
    ],
    [
      [0.68,1.672, "停止会话后返回 GPU 容量", "Stopping the session returns GPU capacity"]
    ],
    [
      [0.44,1.432, "GPU 容量重新分配给新会话", "GPU capacity is allocated to the new session"],
      [1.74,2.732, "新会话挂载持久工作卷", "The new session mounts the persistent work volume"]
    ]
  ];

  window.SSAnim = window.SSAnim || {};
  window.SSAnim[id] = {steps: 5, mount};
})();
