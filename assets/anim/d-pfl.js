(() => {
  const id = 'd-pfl';
  const scenes = [
  {
    "shape": "fork",
    "nodes": [
      {
        "title": [
          "EXAScaler 客户端",
          "EXAScaler Client"
        ],
        "detail": [
          "全文件使用同一规则",
          "One Rule for All Offsets"
        ],
        "blocks": "A B",
        "tone": "data"
      },
      {
        "title": "OST 1",
        "detail": [
          "同一布局",
          "Same Layout"
        ],
        "blocks": "",
        "tone": "data"
      },
      {
        "title": "OST 2",
        "detail": [
          "同一布局",
          "Same Layout"
        ],
        "blocks": "",
        "tone": "data"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "blocks": "A",
        "tone": "data",
        "start": 0.4,
        "duration": 1.25
      },
      {
        "from": 0,
        "to": 2,
        "blocks": "B",
        "tone": "data",
        "start": 0.4,
        "duration": 1.25
      }
    ],
    "updates": [
      {
        "node": 1,
        "at": 1.65,
        "detail": [
          "同一布局",
          "Same Layout"
        ],
        "blocks": "A",
        "tone": "data"
      },
      {
        "node": 2,
        "at": 1.65,
        "detail": [
          "同一布局",
          "Same Layout"
        ],
        "blocks": "B",
        "tone": "data"
      }
    ]
  },
  {
    "shape": "fork",
    "nodes": [
      {
        "title": [
          "EXAScaler 客户端",
          "EXAScaler Client"
        ],
        "detail": [
          "复合布局",
          "Composite Layout"
        ],
        "blocks": "A | B C",
        "tone": "data"
      },
      {
        "title": [
          "组件 1",
          "Component 1"
        ],
        "detail": [
          "起点至边界",
          "Start to Boundary"
        ],
        "blocks": "A",
        "tone": "data"
      },
      {
        "title": [
          "组件 2",
          "Component 2"
        ],
        "detail": [
          "边界至末尾",
          "Boundary to End"
        ],
        "blocks": "B C",
        "tone": "meta"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "blocks": "A",
        "tone": "data",
        "start": 0.4,
        "duration": 1.25
      },
      {
        "from": 0,
        "to": 2,
        "blocks": "B C",
        "tone": "meta",
        "start": 0.4,
        "duration": 1.25
      }
    ],
    "updates": []
  },
  {
    "shape": "fork",
    "nodes": [
      {
        "title": [
          "EXAScaler 客户端",
          "EXAScaler Client"
        ],
        "detail": [
          "写入前段 A",
          "Write Early Block A"
        ],
        "blocks": "A",
        "tone": "data"
      },
      {
        "title": "OST 1",
        "detail": [
          "前段",
          "Early Range"
        ],
        "blocks": "",
        "tone": "data"
      },
      {
        "title": [
          "组件 2",
          "Component 2"
        ],
        "detail": [
          "待用",
          "Pending"
        ],
        "blocks": "",
        "tone": "idle"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "blocks": "A",
        "tone": "data",
        "start": 0.4,
        "duration": 1.25
      },
      {
        "from": 0,
        "to": 2,
        "blocks": "",
        "tone": "idle",
        "start": 0.4,
        "duration": 1.25
      }
    ],
    "updates": [
      {
        "node": 1,
        "at": 1.65,
        "detail": [
          "前段",
          "Early Range"
        ],
        "blocks": "A",
        "tone": "data"
      }
    ]
  },
  {
    "shape": "components",
    "nodes": [
      {"title": ["EXAScaler 客户端", "EXAScaler Client"], "detail": ["跨边界写入", "Write Across Boundary"], "blocks": "B C", "tone": "data"},
      {"title": "OST 1", "detail": ["前段组件", "Component 1"], "blocks": "A", "tone": "data"},
      {"title": "OST 2", "detail": ["后段组件", "Component 2"], "blocks": "", "tone": "meta"},
      {"title": "OST 3", "detail": ["后段组件", "Component 2"], "blocks": "", "tone": "meta"}
    ],
    "edges": [
      {"from": 0, "to": 1, "blocks": "", "tone": "idle", "start": 0.4, "duration": 1.25},
      {"from": 0, "to": 2, "blocks": "B", "tone": "meta", "start": 0.4, "duration": 1.25},
      {"from": 0, "to": 3, "blocks": "C", "tone": "meta", "start": 0.55, "duration": 1.25}
    ],
    "updates": [
      {"node": 2, "at": 1.65, "detail": ["后段组件", "Component 2"], "blocks": "B", "tone": "meta"},
      {"node": 3, "at": 1.8, "detail": ["后段组件", "Component 2"], "blocks": "C", "tone": "meta"}
    ]
  },
  {
    "shape": "fork",
    "nodes": [
      {
        "title": [
          "EXAScaler 客户端",
          "EXAScaler Client"
        ],
        "detail": [
          "同一个文件句柄",
          "One File Handle"
        ],
        "blocks": "",
        "tone": "data"
      },
      {
        "title": "OST 1",
        "detail": [
          "前段",
          "Early Range"
        ],
        "blocks": "A",
        "tone": "data"
      },
      {
        "title": [
          "后段组件",
          "Later Component"
        ],
        "detail": [
          "后续段",
          "Later Range"
        ],
        "blocks": "B | C",
        "tone": "meta"
      }
    ],
    "edges": [
      {
        "from": 1,
        "to": 0,
        "blocks": "A",
        "tone": "data",
        "start": 0.4,
        "duration": 1.25
      },
      {
        "from": 2,
        "to": 0,
        "blocks": "B C",
        "tone": "meta",
        "start": 0.7,
        "duration": 1.25
      }
    ],
    "updates": [
      {
        "node": 0,
        "at": 1.95,
        "detail": [
          "按偏移还原",
          "Reassembled by Offset"
        ],
        "blocks": "A B C",
        "tone": "data"
      }
    ]
  }
];
  const ns = 'http://www.w3.org/2000/svg';

  const mobile = '(max-width: 640px)';
  const schematic = ['示意，不代表实测数字', 'Schematic, not measured data'];

  // Single cards have more room than the two cards in a split row or column.
  const layouts = {
    pair: [[[247, 157, 236], [653, 157, 236]], [[180, 78, 230], [180, 219, 230]]],
    chain: [[[143, 157, 230], [450, 157, 230], [757, 157, 230]], [[180, 47, 230], [180, 147, 230], [180, 247, 230]]],
    fork: [[[238, 157, 252], [673, 79, 246], [673, 235, 246]], [[180, 63, 230], [91, 217, 160], [269, 217, 160]]],
    components: [[[238, 163, 252], [673, 54, 246], [673, 163, 246], [673, 272, 246]], [[180, 63, 230], [61, 217, 110], [180, 217, 110], [299, 217, 110]]],
    dual: [[[236, 79, 236], [236, 235, 236], [664, 79, 236], [664, 235, 236]], [[91, 63, 160], [269, 63, 160], [91, 217, 160], [269, 217, 160]]]
  };

  function mount(host, {onLayout, paused = false} = {}) {
    const narrow = matchMedia(mobile);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('role', 'img');
    host.classList.add(id);
    host.replaceChildren(svg);

    let current = 0, frame = 0, last = null, elapsed = 0, playing = !paused;
    let packets, cards, duration;
    const local = value => Array.isArray(value) ? value[window.SS_LANG === 'en' ? 1 : 0] : value;
    const ratio = () => narrow.matches ? 360 / 320 : 900 / 342;

    function draw(tag, attributes, parent = svg) {
      const el = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
      parent.appendChild(el);
      return el;
    }
    function label(x, y, value, role, parent) {
      const el = draw('text', {x, y, class: id + '-' + role}, parent);
      el.textContent = local(value);
      return el;
    }
    function blocks(value, parent) {
      const tokens = value ? value.split(' ') : [];
      const sizes = tokens.map(token => token === '|' ? 10 : Math.max(22, 11 + token.length * 9));
      let left = -(sizes.reduce((sum, width) => sum + width, 0) + (sizes.length - 1) * 4) / 2;
      tokens.forEach((token, index) => {
        const width = sizes[index];
        if (token === '|') {
          draw('path', {d: `M ${left + 5} -11 v 22`, class: id + '-boundary'}, parent);
        } else {
          draw('rect', {x: left, y: -11, width, height: 22, rx: 3, class: id + '-block'}, parent);
          label(left + width / 2, 0, token, 'token', parent);
        }
        left += width + 4;
      });
    }
    function route(a, b, height, separatePorts) {
      const [x, y, w] = a, [X, Y, W] = b;
      if (narrow.matches) {
        const direction = Math.sign(Y - y);
        const lane = separatePorts ? Math.sign(X - x) * 15 : 0;
        const entry = y + direction * height / 2, exit = Y - direction * height / 2;
        return `M ${x + lane} ${entry} V ${(entry + exit) / 2 + lane} H ${X + lane} V ${exit}`;
      }
      const direction = Math.sign(X - x);
      const lane = separatePorts ? Math.sign(Y - y) * 15 : 0;
      const entry = x + direction * w / 2, exit = X - direction * W / 2;
      return `M ${entry} ${y + lane} H ${(entry + exit) / 2 + lane} V ${Y + lane} H ${exit}`;
    }
    function makeCard([x, y, width], data, height) {
      const g = draw('g', {transform: `translate(${x} ${y})`});
      draw('rect', {x: -width / 2, y: -height / 2, width, height, rx: 5, class: id + '-card'}, g);
      label(0, -24, data.title, 'title', g);
      const detail = label(0, 0, data.detail, 'detail', g);
      const glyphs = draw('g', {transform: 'translate(0 23)'}, g);
      return {g, detail, glyphs, data, state: null};
    }
    function updateCard(card, state) {
      if (card.state === state) return;
      card.state = state;
      card.g.setAttribute('data-tone', state.tone);
      card.detail.textContent = local(state.detail);
      card.glyphs.replaceChildren();
      blocks(state.blocks, card.glyphs);
    }
    function render() {
      const scene = scenes[current], targets = layouts[scene.shape][Number(narrow.matches)];
      const height = narrow.matches ? 82 : scene.shape === 'components' ? 94 : 104;
      svg.replaceChildren();
      svg.setAttribute('viewBox', narrow.matches ? '0 0 360 320' : '0 0 900 342');
      const alt = window.SS_TOPIC_CFG.steps[current];
      const lang = Number(window.SS_LANG === 'en');
      svg.setAttribute('aria-label', alt.t[lang] + '. ' + alt.d[lang]);
      packets = scene.edges.map(edge => {
        const g = draw('g', {'data-tone': edge.tone});
        const path = draw('path', {d: route(targets[edge.from], targets[edge.to], height, scene.shape !== 'pair' && scene.shape !== 'chain'), class: id + '-link'}, g);
        const length = path.getTotalLength();
        if (edge.tone !== 'idle' && edge.tone !== 'failed') {
          const p = path.getPointAtLength(length - 8);
          const end = path.getPointAtLength(length);
          const angle = Math.atan2(end.y - p.y, end.x - p.x) * 180 / Math.PI;
          draw('path', {d: 'M -4 -4 L 2 0 L -4 4', transform: `translate(${p.x} ${p.y}) rotate(${angle})`, class: id + '-arrow'}, g);
        }
        return {edge, path, length, packet: null};
      });
      cards = scene.nodes.map((node, i) => makeCard(targets[i], node, height));
      packets.forEach(packet => {
        if (!packet.edge.blocks) return;
        const el = draw('g', {'data-tone': packet.edge.tone});
        blocks(packet.edge.blocks, el);
        packet.packet = el;
      });
      label(narrow.matches ? 180 : 450, narrow.matches ? 300 : 318, schematic, 'note');
      duration = Math.max(3.4, ...scene.edges.filter(edge => Number.isFinite(edge.start) && Number.isFinite(edge.duration))
        .map(edge => edge.start + edge.duration + 1.15));
      settled = beats();
      paint(reduced.matches ? duration : elapsed);
    }
    const frameClock = window.SS.beatClock();
    let playbackRate = 1, settled = null;
    const period = () => duration;
    const playhead = () => elapsed % period();

    function beats() {
      const phase = beatScenes[current];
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
      svg.style.opacity = 1;
      paint(elapsed);
    }

    function paint(time) {
      const scene = scenes[current];
      cards.forEach((card, index) => {
        const change = scene.updates.find(update => update.node === index && time >= update.at);
        updateCard(card, change || card.data);
      });
      for (const {edge, path, length, packet} of packets) {
        if (!packet) continue;
        const progress = (time - edge.start) / edge.duration;
        const landed = arrival(time, edge.start + edge.duration);
        const visible = landed || progress > 0 && progress < 1;
        packet.style.visibility = visible ? 'visible' : 'hidden';
        if (!visible) continue;
        const point = path.getPointAtLength(Math.min(progress, 1) * length);
        packet.setAttribute('transform', `translate(${point.x} ${point.y})`);
        packet.style.opacity = landed ? 0.9 : Math.min(1, 12 * progress, 12 * (1 - progress));
      }
    }
    function tick(now) {
      frame = 0;
      elapsed = (elapsed + frameClock.advance(playhead(), 0.65 * playbackRate * Math.min(0.08, Math.max(0, (now - (last ?? now)) / 1000)), settled)) % duration;
      last = now;
      const fade = Math.min(1, 0.5 + elapsed / 0.25, 0.5 + (duration - elapsed) / 0.25);
      svg.style.opacity = fade;
      paint(elapsed);
      start();
    }
    function start() {
      if (playing && !frame && !reduced.matches) frame = requestAnimationFrame(tick);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    }
    function show(i) {
      current = Math.max(0, Math.min(scenes.length - 1, i));
      elapsed = 0;
      frameClock.reset();
      last = null;
      svg.style.opacity = 1;
      render();
      start();
    }
    function layout() {
      render();
      onLayout?.(ratio());
    }
    function motion() {
      stop();
      show(current);
    }
    narrow.addEventListener('change', layout);
    reduced.addEventListener('change', motion);
    document.addEventListener('ss-lang', render);
    const api = {
      show,
      pause() { playing = false; stop(); },
      resume() { playing = true; start(); },
      destroy() {
        this.pause();
        narrow.removeEventListener('change', layout);
        reduced.removeEventListener('change', motion);
        document.removeEventListener('ss-lang', render);
        svg.remove();
        host.classList.remove(id);
        delete host.__anim;
      },
      ratio,
      beats,
      time: playhead,
      seek,
      setRate(multiplier) { if (Number.isFinite(multiplier) && multiplier > 0) playbackRate = multiplier; },
      step: () => current
    };
    host.__anim = api;
    show(0);
    return api;
  }

  const beatScenes = [
    [
      [0.4,1.692, "文件偏移沿同一固定布局落到条带", "File offsets follow one fixed stripe layout"]
    ],
    [
      [0.4,1.692, "用字节偏移区间切分布局组件", "Byte ranges define layout components"]
    ],
    [
      [0.4,1.692, "文件开头的数据写入较窄的条带", "Early file data lands on the narrow stripe"]
    ],
    [
      [0.4,1.832, "文件增长到后续偏移并启用新组件", "File growth activates the next layout component"]
    ],
    [
      [0.4,1.992, "依据读取偏移选择对应组件", "The read offset selects the corresponding component"]
    ]
  ];

  (window.SSAnim ||= {})[id] = {steps: 5, mount};
})();
