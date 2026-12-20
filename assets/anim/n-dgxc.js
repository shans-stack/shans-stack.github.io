(function () {
  const id = 'n-dgxc';
  const sizes = [[780, 306], [360, 385]];
  const title = ["DGX Cloud", "DGX Cloud"];

  const playbackCues = [
    [{"s":0.5,"t":1.44,"label":["DGX Cloud → 云服务商","Cloud AI Factory → Cloud Providers"]},{"s":2.15,"t":3.09,"label":["云端 AI 工厂 → 云合作伙伴","Cloud AI Factory → Cloud Partners"]}],
    [{"s":0.35,"t":1.25,"label":["样本分片 A → 梯度交换","Data Shard A → Gradient Exchange"]},{"s":1.25,"t":2.19,"label":["训练网络 → 样本分片 B","Gradient Exchange → GPU Node B"]},{"s":2.4,"t":3.3,"label":["样本分片 B → 训练网络","GPU Node B → Gradient Exchange"]},{"s":3.3,"t":4.24,"label":["梯度交换 → 样本分片 A","Gradient Exchange → Data Shard A"]}],
    [{"s":0.3,"t":1.49,"label":["训练作业 → 集群检查、软件与恢复","Training Run → Cluster Checks, Ops & Recovery"]},{"s":1.85,"t":3.14,"label":["集群检查、软件与恢复 → 验证结果","Cluster Checks, Ops & Recovery → Validated Design"]}],
    [{"s":0.65,"t":1.79,"label":["已验证的方案 → 参考实现","Validated Design → Reference Implementation"]}],
    [{"s":0.35,"t":1.29,"label":["DGX Cloud → 训练与验证","DGX Cloud → Train & Validate"]},{"s":2.45,"t":3.39,"label":["DGX Cloud Lepton → GPU 算力发现","DGX Cloud Lepton → GPU Discovery"]}]
  ];

  function mount(host, {onLayout} = {}) {
    let playbackRate = .65;
    let manualFrame = false;
    const beatClock = window.SS.beatClock();
    const layout = matchMedia('(max-width: 640px)');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('role', 'img');
    host.classList.add(id + '-figure');
    host.replaceChildren(svg);

    let current = 0;
    let raf = 0;
    let last = 0;
    let time = 0;
    let paused = false;
    let effects = [];
    const size = () => sizes[Number(layout.matches)];
    const ratio = () => size()[0] / size()[1];
    const tr = ([zh, en]) => SS.L(zh, en);

    function el(tag, attrs, style, parent = svg) {
      const element = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
      if (style) element.setAttribute('class', style.split(' ').map(name => id + '-' + name).join(' '));
      parent.append(element);
      return element;
    }

    function text(x, y, words, style = 'label', parent = svg) {
      const item = el('text', {x, y}, style, parent);
      item.textContent = tr(words);
      return item;
    }

    function rect(x, y, width, height, style = 'panel', parent = svg) {
      return el('rect', {x, y, width, height, rx: 4}, style, parent);
    }

    function box([x, y, w, h], rows, style = '') {
      const group = el('g', {}, 'node');
      const panel = rect(x - w / 2, y - h / 2, w, h, style ? 'panel ' + style : 'panel', group);
      rows.forEach((words, i) => text(x, y + (i - (rows.length - 1) / 2) * 23,
        words, i === 0 ? 'label' : 'secondary', group));
      return panel;
    }

    function highlight(item, start, duration = 1.25) {
      effects.push((phase, still) => {
        item.classList.toggle(id + '-active', still || (phase >= start && phase < start + duration));
      });
    }

    function route(points, start, duration = 0.9, tone = '') {
      const d = 'M' + points.map(p => p.join(' ')).join(' L');
      const path = el('path', {d}, tone ? 'wire ' + tone : 'wire');
      if (start === undefined) return;
      const block = el('rect', {x: -5, y: -4, width: 10, height: 8, rx: 1}, 'block');
      const length = path.getTotalLength();
      effects.push((phase, still) => {
        const p = (phase - start) / duration;
        const point = path.getPointAtLength(length * Math.max(0, Math.min(1, p)));
        block.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
        const landed = p >= 1 && (p - 1) * duration <= .12;
        block.setAttribute('opacity', still ? 0 : landed ? .85 : Math.max(0, Math.min(1, p * 8, (1 - p) * 8)));
      });
    }

    function draw() {
      const [width, height] = size();
      svg.replaceChildren();
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      svg.setAttribute('aria-label', tr(window.SS_TOPIC_CFG?.steps[current]?.t || title));
      svg.dataset.step = current + 1;
      effects = [];
      text(layout.matches ? 14 : 42, 30, title, 'heading start');
      scenes[current](layout.matches);
      text(width / 2, height - 16, ['示意，不代表实测数字', 'Schematic, not measured'], 'note');
      paint();
    }

    function paint() {
      for (const effect of effects) effect(time % 5.4, (motion.matches && !manualFrame));
    }

    function playbackSpec() {
      const list = playbackCues[current];
      return list?.length ? {T: 5.4, list} : null;
    }

    function advancePlayback(delta) {
      return beatClock.advance(time, delta * playbackRate, playbackSpec());
    }

    function tick(now) {
      time += advancePlayback(Math.max(0, Math.min(0.05, (now - last) / 1000)));
      last = now;
      paint();
      raf = requestAnimationFrame(tick);
    }

    function start() {
      cancelAnimationFrame(raf);
      if (paused || motion.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function resize() {
      draw();
      onLayout?.(ratio(), layout.matches);
    }

    function changeMotion() {
      paint();
      start();
    }

    const cloud = ['DGX Cloud', 'DGX Cloud'];
    const training = ['训练作业', 'Training Run'];

    const scenes = [
      m => {
        const left = m ? [91, 282] : [155, 174];
        const right = m ? [269, 282] : [625, 174];
        const center = m ? [180, 122] : [390, 174];
        route(m ? [[180, 152], [180, 204], [91, 204], [91, 252]] : [[308, 174], [237, 174]], .5);
        route(m ? [[180, 152], [180, 204], [269, 204], [269, 252]] : [[472, 174], [543, 174]], 2.15);
        highlight(box([...center, 164, 60], [cloud, ['云端 AI 工厂', 'Cloud AI Factory']], 'accent'), 0, 3.6);
        highlight(box([...left, 164, 60], [['云服务商', 'Cloud Providers']]), 1.2);
        highlight(box([...right, 164, 60], [['云合作伙伴', 'Cloud Partners']]), 2.85);
      },
      m => {
        const [a, b, c] = m ? [[180, 100], [180, 204], [180, 307]]
          : [[142, 157], [390, 157], [638, 157]];
        const ab = m ? [[180, 129], [180, 175]] : [[229, 157], [303, 157]];
        const bc = m ? [[180, 233], [180, 278]] : [[477, 157], [551, 157]];
        route(ab, .35);
        route(bc, 1.25);
        route(bc.toReversed(), 2.4);
        route(ab.toReversed(), 3.3);
        highlight(box([...a, 174, 58], [['GPU 节点 A', 'GPU Node A'], ['样本分片 A', 'Data Shard A']]), 0, 1.25);
        highlight(box([...b, 174, 58], [['训练网络', 'Training Network'], ['梯度交换', 'Gradient Exchange']]), .8, 3.5);
        highlight(box([...c, 174, 58], [['GPU 节点 B', 'GPU Node B'], ['样本分片 B', 'Data Shard B']]), 1.9, 1.1);
      },
      m => {
        const [a, b, c, d] = m ? [[180, 83], [90, 194], [270, 194], [180, 311]]
          : [[133, 157], [390, 95], [390, 220], [647, 157]];
        [b, c].forEach(([x, y], i) => {
          route(m ? [[180, 108], [180, 132], [x, 132], [x, y - 25]]
            : [[211, 157], [260, 157], [260, y], [312, y]], .3 + i * .25);
          route(m ? [[x, y + 25], [x, 255], [180, 255], [180, 286]]
            : [[468, y], [522, y], [522, 157], [569, 157]], 1.85 + i * .35);
        });
        box([...a, 156, 50], [training]);
        highlight(box([...b, 156, 50], [['集群检查', 'Cluster Checks']]), 1);
        highlight(box([...c, 156, 50], [['软件与恢复', 'Ops & Recovery']]), 1.3);
        highlight(box([...d, 156, 50], [['验证结果', 'Validated Design']]), 2.65);
      },
      m => {
        const [a, b] = m ? [[180, 116], [180, 270]] : [[211, 156], [569, 156]];
        route(m ? [[180, 146], [180, 240]] : [[335, 156], [445, 156]], .65, 1.1);
        highlight(box([...a, 248, 60], [['已验证的方案', 'Validated Design']]), .15);
        highlight(box([...b, 248, 60], [['参考实现', 'Reference Implementation']]), 1.7);
      },
      m => {
        const lanes = [
          [cloud, ['训练与验证', 'Train & Validate']],
          [['DGX Cloud Lepton', 'DGX Cloud Lepton'], ['GPU 算力发现', 'GPU Discovery']]
        ];
        lanes.forEach(([a, b], i) => {
          const [x1, x2, w, y] = m ? [91, 266, 150, 114 + i * 149] : [228, 553, 220, 103 + i * 107];
          route([[x1 + w / 2, y], [x2 - w / 2, y]], .35 + i * 2.1);
          box([x1, y, w, 56], [a]);
          highlight(box([x2, y, w, 56], [b]), 1.05 + i * 2.1);
        });
      }
    ];

    layout.addEventListener('change', resize);
    motion.addEventListener('change', changeMotion);
    document.addEventListener('ss-lang', draw);
    resize();
    start();
    const controls = {
      time() { return time % 5.4; },
      seek(t) {
        const seconds = Math.max(0, Number.isFinite(t) ? t : 0);
        time = seconds % (5.4);
        beatClock.reset();
        last = performance.now();
        manualFrame = true;
        try { paint(); } finally { manualFrame = false; }
      },
      beats() {
        const spec = playbackSpec();
        return spec && {T: spec.T, list: spec.list.map(({s, t, label}) => ({s, t, label: label[window.SS_LANG === 'en' ? 1 : 0]}))};
      },
      setRate(multiplier) { playbackRate = .65 * multiplier; },
      show(i) {
        current = Math.max(0, Math.min(i, scenes.length - 1));
        (time = 0, beatClock.reset());
        draw();
        start();
      },
      pause() {
        paused = true;
        cancelAnimationFrame(raf);
      },
      resume() {
        if (!paused) return;
        paused = false;
        start();
      },
      destroy() {
        controls.pause();
        layout.removeEventListener('change', resize);
        motion.removeEventListener('change', changeMotion);
        document.removeEventListener('ss-lang', draw);
        svg.remove();
        host.classList.remove(id + '-figure');
        delete host.__anim;
      },
      ratio,
      step: () => current
    };
    host.__anim = controls;
    return controls;
  }

  window.SSAnim = window.SSAnim || {};
  window.SSAnim[id] = {steps: 5, mount};
})();
