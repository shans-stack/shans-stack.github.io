(function () {
  'use strict';

  const id = 'f-gpaas';
  const scenes = [
    {
      nodes: [
        [["GPU 目录", "GPU Catalog"], ["类型、份额与环境", "Type, share, environment"]],
        [["准入检查", "Admission"], ["权限、配额与容量", "Access, quota, capacity"]],
        [["资源池", "Resource Pool"], ["按规格分配", "Allocate by profile"]]
      ],
      caption: ["通过检查的申请进入资源分配", "Approved requests enter allocation"]
    },
    {
      nodes: [
        [["物理节点", "Physical Node"], ["进入可用库存", "Available inventory"]],
        [["分配记录", "Assignment"], ["节点标识绑定到租户", "Node ID assigned to tenant"]],
        [["租户主机", "Tenant Host"], ["直接运行任务", "Runs jobs on the host"]]
      ],
      caption: ["交付单位是一整台物理服务器", "One allocation, one physical server"]
    },
    {
      kind: "vm",
      nodes: [
        [["物理 GPU", "Physical GPU"], ["分配整卡", "Assigns whole GPU"]],
        [["直通 VM", "Passthrough VM"], ["来宾直接访问", "Direct guest access"]],
        [["物理 GPU", "Physical GPU"], ["承载 vGPU 实例", "Hosts instances"]],
        [["vGPU 实例", "vGPU Instance"], ["呈现虚拟设备", "Virtual device"]],
        [["vGPU VM", "VM With vGPU"], ["来宾使用虚拟设备", "Guest uses vGPU"]]
      ],
      signals: [[0, .2, "ok"], [1, .2, "ok"], [2, 1.16, "ok"]],
      caption: ["两种 GPU 配置方式", "Two GPU configuration options"]
    },
    {
      kind: "pod",
      nodes: [
        [["设备插件", "Device Plugin"], ["列出可用设备", "Lists devices"]],
        [["kubelet", "kubelet"], ["上报节点容量", "Reports capacity"]],
        [["Kubernetes API", "Kubernetes API"], ["记录节点资源", "Records capacity"]],
        [["Pod", "Pod"], ["申请 GPU", "Requests GPU"]],
        [["调度器", "Scheduler"], ["匹配并绑定", "Matches and binds"]],
        [["GPU 节点", "GPU Node"], ["分配 GPU", "Allocates GPU"]]
      ],
      signals: [[0, .1, "ok"], [1, 1, "ok"], [2, 1.9, "ok"], [3, 2.8, "ok"]],
      caption: ["先发布资源，再绑定并运行 Pod", "Capacity first, then bind and run"]
    },
    {
      kind: "parallel",
      nodes: [
        [["GPU 实例", "GPU Instance"], ["分配给租户", "Assigned to a tenant"]],
        [["模型端点", "Model Endpoint"], ["处理 API 请求", "Serves API calls"]],
        [["计算用量", "Compute Usage"], ["资源占用时长", "Allocation time"]],
        [["模型用量", "Model Usage"], ["输入与输出 Token", "Input/output tokens"]]
      ],
      signals: [[0, 0.2, "ok"], [1, 0.2, "alt"]],
      caption: ["两种交付方式各有用量口径", "Each service has its own unit"]
    }
  ];
  const routes = {
    parallel: [[0, 2], [1, 3]],
    vm: [[0, 1], [2, 3], [3, 4]],
    pod: [[0, 1], [1, 2], [3, 4], [4, 5]]
  };

  function layout(kind, mobile) {
    const xs = mobile ? [175, 175, 175] : [144, 440, 736];
    if (kind === 'vm') return mobile
      ? [[87, 45, 160], [87, 145, 160], [263, 45, 160], [263, 145, 160], [263, 245, 160]]
      : [[144, 64, 242], [736, 64, 242], [144, 164, 242], [440, 164, 242], [736, 164, 242]];
    if (kind === 'pod') return Array.from({length: 6}, (_, i) => mobile
      ? [i < 3 ? 87 : 263, 45 + i % 3 * 100, 160]
      : [xs[i % 3], i < 3 ? 64 : 164, 242]);
    if (kind === 'parallel') return mobile
      ? [[89, 94, 164], [261, 94, 164], [89, 273, 164], [261, 273, 164]]
      : [[157, 79, 244], [157, 201, 244], [723, 79, 244], [723, 201, 244]];
    return xs.map((x, i) => [x, mobile ? 77 + 108 * i : 140, mobile ? 254 : 242]);
  }

  const playbackCues = [
    [{"s":0.2,"t":1.08,"label":["GPU 目录 → 准入检查","GPU Catalog → Admission"]},{"s":1.16,"t":2.04,"label":["准入检查 → 资源池","Admission → Resource Pool"]}],
    [{"s":0.2,"t":1.08,"label":["物理节点 → 分配记录","Physical Node → Assignment"]},{"s":1.16,"t":2.04,"label":["分配记录 → 租户主机","Assignment → Tenant Host"]}],
    null,
    [{"s":0.1,"t":0.97,"label":["设备插件 → kubelet","Device Plugin → kubelet"]},{"s":1,"t":1.87,"label":["kubelet → Kubernetes API","kubelet → Kubernetes API"]},{"s":1.9,"t":2.77,"label":["Pod → 调度器","Pod → Scheduler"]},{"s":2.8,"t":3.68,"label":["调度器 → GPU 节点","Scheduler → GPU Node"]}],
    null
  ];

  function mount(host, options = {}) {
    let playbackRate = .65;
    let manualFrame = false;
    const beatClock = window.SS.beatClock();
    const mobile = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const size = () => mobile.matches ? [350, 410] : [880, 300];
    const ratio = () => size()[0] / size()[1];
    const local = pair => pair[window.SS.lang() === 'en' ? 1 : 0];
    const loop = () => current === 3 ? 4.8 : 3.9;
    let current = 0, elapsed = 0, last, frame, balls, wires, cards;
    let paused = Boolean(options.paused);

    function el(parent, tag, attrs, cls, value) {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val);
      if (cls) node.setAttribute('class', id + '-' + cls);
      if (value) node.textContent = value;
      parent.append(node);
      return node;
    }

    function text(parent, x, y, cls, pair, anchor = 'middle') {
      return el(parent, 'text', {x, y, 'text-anchor': anchor}, cls, local(pair));
    }

    function connect(svg, a, b) {
      const [ax, ay, aw] = a, [bx, by, bw] = b;
      const down = mobile.matches;
      const x1 = down ? ax : ax + aw / 2, x2 = down ? bx : bx - bw / 2;
      const y1 = down ? ay + 36 : ay, y2 = down ? by - 36 : by;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const d = down ? `M${x1} ${y1} V${my} H${x2} V${y2}`
        : `M${x1} ${y1} H${mx} V${y2} H${x2}`;
      const path = el(svg, 'path', {d}, 'line');
      const arrow = el(svg, 'path', {
        d: 'M-7 -4 L0 0 L-7 4',
        transform: `translate(${x2} ${y2}) rotate(${down ? 90 : 0})`
      }, 'line');
      return {path, arrow, length: path.getTotalLength()};
    }

    function draw() {
      const scene = scenes[current];
      const [w, h] = size();
      const points = layout(scene.kind, mobile.matches);
      const edges = routes[scene.kind] || [[0, 1], [1, 2]];
      host.replaceChildren();
      const svg = el(host, 'svg', {
        viewBox: `0 0 ${w} ${h}`, role: 'img',
        'aria-label': local(window.SS_TOPIC_CFG.steps[current].t) + '. ' + local(scene.caption)
      }, 'diagram');

      wires = edges.map(([from, to]) => ({...connect(svg, points[from], points[to]), to}));
      cards = scene.nodes.map(([label, detail], i) => {
        const [x, y, width] = points[i];
        const group = el(svg, 'g', {'data-node': i}, 'node');
        el(group, 'rect', {x: x - width / 2, y: y - 36, width, height: 72, rx: 4}, 'card');
        text(group, x, y - 5, 'title', label);
        text(group, x, y + 20, 'detail', detail);
        if (scene.kind === 'pod' && i === 5) {
          text(group, x, y + 31, 'detail', ['运行 Pod', 'Runs Pod']);
          group.querySelectorAll('text')[1].setAttribute('y', y + 13);
        }
        return group;
      });

      const signals = scene.signals || [[0, .2, 'ok'], [1, 1.16, 'ok']];
      balls = signals.map(([index, start, tone]) => ({
        ...wires[index], start, tone,
        dot: el(svg, 'rect', {width: 10, height: 10, rx: 2, 'data-tone': tone}, 'packet')
      }));
      text(svg, w / 2, h - 51, 'caption', scene.caption);
      text(svg, w / 2, h - 22, 'note', ['示意，不代表实测数字', 'Illustrative, not measured']);
      options.onLayout?.(ratio(), mobile.matches);
    }

    function render(time) {
      const still = (reduced.matches && !manualFrame);
      for (const card of cards) delete card.dataset.tone;
      for (const {path, arrow} of wires) {
        delete path.dataset.tone;
        delete arrow.dataset.tone;
      }
      for (const {path, arrow, length, from, to, start, tone, dot} of balls) {
        const progress = Math.max(0, Math.min(1, (time - start) / .84));
        const position = path.getPointAtLength(length * progress);
        dot.setAttribute('x', position.x - 5);
        dot.setAttribute('y', position.y - 5);
        dot.setAttribute('opacity', still ? 0 : Math.max(0, Math.min(1, progress * 8, (1 - progress) * 8)));
        if (progress > 0) {
          path.dataset.tone = tone;
          arrow.dataset.tone = tone;
        }
        if (progress === 1) {
          cards[to].dataset.tone = tone;
        }
      }
    }

    function playbackSpec() {
      const list = playbackCues[current];
      return list?.length ? {T: loop(), list} : null;
    }

    function advancePlayback(delta) {
      return beatClock.advance(elapsed, delta * playbackRate, playbackSpec());
    }

    function tick(now) {
      elapsed = (elapsed + advancePlayback(Math.max(0, now - last) / 1000)) % loop();
      last = now;
      render(elapsed);
      frame = requestAnimationFrame(tick);
    }

    function play() {
      cancelAnimationFrame(frame);
      if (paused || reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function rebuild() {
      draw();
      render(reduced.matches ? loop() - .1 : elapsed);
      play();
    }

    const api = {
      time() { return elapsed % loop(); },
      seek(t) {
        const seconds = Math.max(0, Number.isFinite(t) ? t : 0);
        elapsed = seconds % (loop());
        beatClock.reset();
        last = performance.now();
        manualFrame = true;
        try { render(elapsed); } finally { manualFrame = false; }
      },
      beats() {
        const spec = playbackSpec();
        return spec && {T: spec.T, list: spec.list.map(({s, t, label}) => ({s, t, label: label[window.SS_LANG === 'en' ? 1 : 0]}))};
      },
      setRate(multiplier) { playbackRate = .65 * multiplier; },
      show(i) {
        current = Math.max(0, Math.min(scenes.length - 1, i));
        (elapsed = 0, beatClock.reset());
        rebuild();
      },
      pause() {
        paused = true;
        cancelAnimationFrame(frame);
      },
      resume() {
        paused = false;
        play();
      },
      destroy() {
        api.pause();
        mobile.removeEventListener('change', rebuild);
        reduced.removeEventListener('change', rebuild);
        document.removeEventListener('ss-lang', rebuild);
        host.replaceChildren();
        delete host.__anim;
      },
      ratio,
      step: () => current
    };

    mobile.addEventListener('change', rebuild);
    reduced.addEventListener('change', rebuild);
    document.addEventListener('ss-lang', rebuild);
    host.__anim = api;
    rebuild();
    return api;
  }

  (window.SSAnim ||= {})[id] = {steps: 5, mount};
}());
