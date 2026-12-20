/* Topic animation. The page owns navigation and calls show() with a zero-based step. */
(function () {
  const EN = {
    "示意，不代表实测数字": "Schematic, not measured",
    "服务器 A": "Server A",
    "服务器 B": "Server B",
    "同一台 Leaf 转发两台服务器间的流量": "One leaf forwards traffic between both servers",
    "同一台 Leaf 转发": "Forwarded by one leaf",
    "跨 Leaf 路径可经任意一台相连的 Spine": "Cross-leaf traffic can use either connected spine",
    "跨 Leaf · 经一台 Spine": "Cross-leaf via one spine",
    "流 A 与流 B 分配到不同的 Spine": "Flows A and B use different spines",
    "流 A": "Flow A",
    "流 B": "Flow B",
    "下联并发使上联前的队列增长": "Concurrent downlink arrivals build a queue at the uplink",
    "共享上联": "Shared uplink",
    "上联队列": "Uplink queue",
    "按 GPU 位置划分轨道": "Rail Grouping by GPU Position",
    "轨道 A": "Rail A",
    "轨道 B": "Rail B"
  };
  const T = label => window.SS_LANG === 'en' ? (EN[label] ?? label) : label;
  const NS = 'http://www.w3.org/2000/svg';

  function mount(host, {paused = false, onLayout} = {}) {
    const narrow = matchMedia('(max-width: 640px)');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('role', 'img');
    svg.classList.add('an-topo');
    host.replaceChildren(svg);
    let index = 0, frame = 0, elapsed = 0, last = null;
    let tracks, wires, packets, labels, width, height;

    function draw(tag, attrs, parent = labels) {
      const element = document.createElementNS(NS, tag);
      for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
      parent.append(element);
      return element;
    }

    function text([x, y], label, style = 'label', anchor = 'middle') {
      const element = draw('text', {x, y, 'text-anchor': anchor, class: 'an-topo-' + style});
      element.textContent = T(label);
      return element;
    }

    function box([x, y], label, w = 132, style = '', h = 44) {
      draw('rect', {x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 3,
        class: style ? 'an-topo-node an-topo-' + style : 'an-topo-node'});
      text([x, y], label);
    }

    function link(points, tone = 'wire') {
      return draw('polyline', {points: points.map(p => p.join(',')).join(' '),
        class: 'an-topo-link an-topo-' + tone}, wires);
    }

    function block([x, y], tone = 'green', foreground = false) {
      return draw('rect', {x: x - 7, y: y - 6, width: 14, height: 12, rx: 2,
        class: 'an-topo-block an-topo-' + tone}, foreground ? labels : packets);
    }

    function send(path, {from = 0, to = 1, at = 0, duration = 1.8, rest = 0.55, tone = 'green'} = {}) {
      const packet = block([0, 0], tone);
      const length = path.getTotalLength();
      tracks.push(time => {
        const age = time - at;
        const progress = Math.max(0, Math.min(1, age / duration));
        const point = path.getPointAtLength(length * (from + (to - from) * progress));
        packet.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
        packet.style.opacity = Math.max(0, Math.min(1, age / .16, (duration + rest - age) / .18));
      });
    }

    function stream(path, options, count, gap) {
      for (let i = 0; i < count; i++) send(path, {...options, at: (options.at ?? 0) + i * gap});
    }

    function still(path, fraction, tone) {
      const {x, y} = path.getPointAtLength(fraction * path.getTotalLength());
      block([x, y], tone);
    }

    const frameClock = window.SS.beatClock();
    let playbackRate = 1, settled = null;
    const period = () => 6;
    const playhead = () => elapsed % period();

    function beats() {
      const phase = beatScenes[index];
      if (!phase) return null;
      const english = window.SS_LANG === 'en';
      return { T: period(), list: phase.map(([s, t, zh, en]) => ({ s, t, label: english ? en : zh })) };
    }

    function seek(seconds) {
      if (!Number.isFinite(seconds)) return;
      const t = Math.max(0, Math.min(period() - 0.00001, seconds));
      elapsed = t;
      frameClock.reset();
      paint(elapsed);
    }

    function paint(time) {
      for (const track of tracks) track(time);
    }

    function animate(now) {
      if (last !== null) elapsed += frameClock.advance(playhead(), 0.65 * playbackRate * Math.max(0, Math.min(.05, (now - last) / 1000)), settled);
      last = now;
      paint(elapsed % 6);
      frame = requestAnimationFrame(animate);
    }

    function stop() {
      cancelAnimationFrame(frame);
      last = null;
    }

    function play() {
      stop();
      if (!paused && !motion.matches) frame = requestAnimationFrame(animate);
    }

    function build() {
      const mobile = narrow.matches;
      const reduced = motion.matches && !beatScenes[index];
      width = mobile ? 360 : 900;
      height = mobile ? 520 : 360;
      svg.replaceChildren();
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('aria-label', T(SCENES[index][0]));
      svg.dataset.step = index + 1;
      tracks = [];
      wires = draw('g', {}, svg);
      packets = draw('g', {}, svg);
      labels = draw('g', {}, svg);
      const p = (x, y, smallX, smallY) => mobile ? [smallX, smallY] : [x, y];
      const caption = (label, y = 304, smallY = 452) => text(p(450, y, 180, smallY), label);
      SCENES[index][1]({p, mobile, reduced, box, link, block, text, send, stream, still, caption,
        queue(center, options) { return queue(center, options, tracks, block); }});
      text([width / 2, height - 22], '示意，不代表实测数字', 'note');
      elapsed = 0;
      frameClock.reset();
      settled = beats();
      paint(0);
      play();
      onLayout?.(width / height, mobile);
    }

    const controller = {
      show(i) { index = Math.max(0, Math.min(SCENES.length - 1, i)); build(); },
      pause() { paused = true; stop(); },
      resume() { if (paused) { paused = false; play(); } },
      destroy() {
        stop();
        narrow.removeEventListener('change', build);
        motion.removeEventListener('change', build);
        document.removeEventListener('ss-lang', build);
        svg.remove();
        delete host.__anim;
      },
      ratio() { return width / height; },
      beats,
      time: playhead,
      seek,
      setRate(multiplier) { if (Number.isFinite(multiplier) && multiplier > 0) playbackRate = multiplier; },
      step() { return index; }
    };
    narrow.addEventListener('change', build);
    motion.addEventListener('change', build);
    document.addEventListener('ss-lang', build);
    build();
    host.__anim = controller;
    return controller;
  }

  function queue(center, {depths}, tracks, block) {
    const cells = Array.from({length: Math.max(...depths.map(([, n]) => n))}, (_, i) => {
      const [x, y] = center;
      return block([x - i * 17, y], 'rose', true);
    });
    tracks.push(time => {
      const [, depth] = depths.findLast(([at]) => time >= at);
      cells.forEach((cell, i) => { cell.style.opacity = i < depth ? 1 : 0; });
    });
  }

  function clos({p, box, link}) {
    const a = p(80, 177, 180, 66), b = p(820, 177, 180, 437);
    const l = p(264, 177, 180, 161), r = p(636, 177, 180, 342);
    const top = p(450, 76, 69, 250), bottom = p(450, 278, 291, 250);
    box(a, '服务器 A', 112); box(b, '服务器 B', 112);
    box(l, 'Leaf A', 105); box(r, 'Leaf B', 105);
    box(top, 'Spine A', 105); box(bottom, 'Spine B', 105);
    link([a, l]); link([r, b]);
    return {a, b, l, r, top, bottom};
  }

  const SCENES = [
    ['同一台 Leaf 转发两台服务器间的流量', ({p, box, link, send, still, caption, reduced}) => {
      const a = p(123, 187, 180, 93), leaf = p(450, 187, 180, 249), b = p(777, 187, 180, 405);
      const route = link([a, leaf, b], 'green');
      box(a, '服务器 A', 136); box(leaf, 'Leaf', 118); box(b, '服务器 B', 136);
      caption('同一台 Leaf 转发');
      if (reduced) still(route, .72);
      else send(route, {duration: 3.2});
    }],
    ['跨 Leaf 路径可经任意一台相连的 Spine', scene => {
      const {p, link, text, send, still, reduced} = scene;
      const {a, b, l, r, top, bottom} = clos(scene);
      link([l, bottom, r]);
      const route = link([a, l, top, r, b], 'green');
      text(p(689, 85, 180, 479), '跨 Leaf · 经一台 Spine');
      if (reduced) { still(route, .36); still(route, .63); }
      else send(route, {duration: 3.8});
    }],
    ['流 A 与流 B 分配到不同的 Spine', scene => {
      const {p, link, text, stream, still, reduced} = scene;
      const {a, b, l, r, top, bottom} = clos(scene);
      const paths = [link([a, l, top, r, b], 'green'), link([a, l, bottom, r, b], 'rail')];
      text(p(450, 38, 69, 21), '流 A'); text(p(576, 278, 291, 21), '流 B');
      paths.forEach((path, i) => {
        const tone = i ? 'rail' : 'green';
        if (reduced) { still(path, .36, tone); still(path, .63, tone); }
        else stream(path, {at: .15 + i * .43, duration: 3.2, tone}, 3, .6);
      });
    }],
    ['下联并发使上联前的队列增长', ({p, mobile, box, link, text, stream, still, reduced, queue}) => {
      const a = p(105, 120, 85, 105), b = p(105, 243, 275, 105);
      const leaf = p(450, 181, 180, 286), spine = p(774, 181, 180, 412);
      const aPath = link([a, p(285, 120, 85, 181), p(285, 161, 141, 181), p(370, 161, 141, 246)], 'green');
      const bPath = link([b, p(285, 243, 275, 181), p(285, 201, 219, 181), p(370, 201, 219, 246)], 'rail');
      const uplink = link([p(530, 181, 180, 326), spine], 'rose');
      box(a, '服务器 A', 126); box(b, '服务器 B', 126);
      box(leaf, '', 160, '', 80); text(p(450, 157, 180, 264), 'Leaf');
      box(spine, 'Spine', 105);
      text(p(646, 209, 252, 355), '共享上联');
      text(p(448, 202, 180, 285), '上联队列');
      queue(p(510, 219, 218, 307), {depths: reduced ? [[0, 4]] : [[0, 0], [1.5, 1], [1.85, 2], [2.3, 3], [3, 4], [4.2, 3], [5.2, 2]]});
      if (reduced) still(uplink, .51);
      else {
        stream(aPath, {duration: 1.45}, 4, .48);
        stream(bPath, {at: .22, duration: 1.45, tone: 'rail'}, 4, .48);
        stream(uplink, {at: 1.6, duration: 1.2}, 4, .94);
      }
    }],
    ['按 GPU 位置划分轨道', ({p, box, text}) => {
      text(p(376, 74, 115, 94), '服务器 A');
      text(p(626, 74, 261, 94), '服务器 B');
      text(p(173, 143, 180, 163), '轨道 A');
      text(p(173, 237, 180, 319), '轨道 B');
      box(p(376, 143, 115, 210), 'NIC A', 118);
      box(p(626, 143, 261, 210), 'NIC A', 118);
      box(p(376, 237, 115, 366), 'NIC B', 118);
      box(p(626, 237, 261, 366), 'NIC B', 118);
    }]
  ];

  const beatScenes = [
    [
      [0,3.232, "服务器经叶交换机互相传输", "Servers exchange traffic through the leaf switch"]
    ],
    [
      [0,3.832, "报文经脊交换机到达另一台叶交换机", "Packets cross the spine to the destination leaf"]
    ],
    [
      [0.14,5.132, "不同流沿等价路径到达目的端", "Different flows reach their destinations on equal-cost paths"]
    ],
    null,
    null
  ];

  window.SSAnim = window.SSAnim || {};
  window.SSAnim.topo = {steps: SCENES.length, mount};
})();
