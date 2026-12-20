(() => {
  const id = 'd-enc';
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
          "fscrypt 目录策略",
          "fscrypt Directory Policy"
        ],
        "blocks": "P",
        "tone": "meta"
      },
      {
        "title": [
          "文件 A",
          "File A"
        ],
        "detail": [
          "新建文件",
          "New File"
        ],
        "blocks": "",
        "tone": "data"
      },
      {
        "title": [
          "文件 B",
          "File B"
        ],
        "detail": [
          "新建文件",
          "New File"
        ],
        "blocks": "",
        "tone": "data"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "blocks": "P",
        "tone": "meta",
        "start": 0.4,
        "duration": 1.25
      },
      {
        "from": 0,
        "to": 2,
        "blocks": "P",
        "tone": "meta",
        "start": 0.4,
        "duration": 1.25
      }
    ],
    "updates": [
      {
        "node": 1,
        "at": 1.65,
        "detail": [
          "继承策略",
          "Inherits Policy"
        ],
        "blocks": "P",
        "tone": "meta"
      },
      {
        "node": 2,
        "at": 1.65,
        "detail": [
          "继承策略",
          "Inherits Policy"
        ],
        "blocks": "P",
        "tone": "meta"
      }
    ]
  },
  {
    "shape": "chain",
    "nodes": [
      {
        "title": [
          "应用",
          "Application"
        ],
        "detail": [
          "明文",
          "Plaintext"
        ],
        "blocks": "A",
        "tone": "data"
      },
      {
        "title": [
          "EXAScaler 客户端",
          "EXAScaler Client"
        ],
        "detail": [
          "加密 · 密钥在本机",
          "Encrypt · Key Stays Here"
        ],
        "blocks": "K",
        "tone": "meta"
      },
      {
        "title": [
          "存储目标",
          "Storage Target"
        ],
        "detail": [
          "写入目标",
          "Write to Target"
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
        "from": 1,
        "to": 2,
        "blocks": "•••",
        "tone": "meta",
        "start": 1.65,
        "duration": 1.25
      }
    ],
    "updates": [
      {
        "node": 2,
        "at": 2.9,
        "detail": [
          "密文",
          "Ciphertext"
        ],
        "blocks": "•••",
        "tone": "meta"
      }
    ]
  },
  {
    "shape": "chain",
    "nodes": [
      {
        "title": [
          "应用",
          "Application"
        ],
        "detail": [
          "等待读取",
          "Waiting for Data"
        ],
        "blocks": "",
        "tone": "idle"
      },
      {
        "title": [
          "EXAScaler 客户端",
          "EXAScaler Client"
        ],
        "detail": [
          "用本机密钥解密",
          "Decrypt with Local Key"
        ],
        "blocks": "K",
        "tone": "meta"
      },
      {
        "title": [
          "存储目标",
          "Storage Target"
        ],
        "detail": [
          "密文",
          "Ciphertext"
        ],
        "blocks": "•••",
        "tone": "meta"
      }
    ],
    "edges": [
      {
        "from": 2,
        "to": 1,
        "blocks": "•••",
        "tone": "meta",
        "start": 0.4,
        "duration": 1.25
      },
      {
        "from": 1,
        "to": 0,
        "blocks": "A",
        "tone": "data",
        "start": 1.65,
        "duration": 1.25
      }
    ],
    "updates": [
      {
        "node": 0,
        "at": 2.9,
        "detail": [
          "明文",
          "Plaintext"
        ],
        "blocks": "A",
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
          "目录已解锁",
          "Directory Unlocked"
        ],
        "blocks": "K",
        "tone": "meta"
      },
      {
        "title": [
          "进程 A",
          "Process A"
        ],
        "detail": [
          "允许读取",
          "Read Permitted"
        ],
        "blocks": "",
        "tone": "data"
      },
      {
        "title": [
          "进程 B",
          "Process B"
        ],
        "detail": [
          "权限拒绝",
          "Access Denied"
        ],
        "blocks": "",
        "tone": "failed"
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
        "tone": "failed",
        "start": 0.4,
        "duration": 1.25
      }
    ],
    "updates": [
      {
        "node": 1,
        "at": 1.65,
        "detail": [
          "明文",
          "Plaintext"
        ],
        "blocks": "A",
        "tone": "data"
      }
    ]
  },
  {
    "shape": "fork",
    "nodes": [
      {
        "title": "EXAScaler CSI",
        "detail": [
          "同一个 exaFS 目录",
          "One exaFS Directory"
        ],
        "blocks": "P",
        "tone": "meta"
      },
      {
        "title": [
          "卷 A",
          "Volume A"
        ],
        "detail": [
          "同一加密域",
          "Same Domain"
        ],
        "blocks": "",
        "tone": "data"
      },
      {
        "title": [
          "卷 B",
          "Volume B"
        ],
        "detail": [
          "同一加密域",
          "Same Domain"
        ],
        "blocks": "",
        "tone": "data"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "blocks": "P",
        "tone": "meta",
        "start": 0.4,
        "duration": 1.25
      },
      {
        "from": 0,
        "to": 2,
        "blocks": "P",
        "tone": "meta",
        "start": 0.4,
        "duration": 1.25
      }
    ],
    "updates": [
      {
        "node": 1,
        "at": 1.65,
        "detail": [
          "同一加密域",
          "Same Domain"
        ],
        "blocks": "P",
        "tone": "meta"
      },
      {
        "node": 2,
        "at": 1.65,
        "detail": [
          "同一加密域",
          "Same Domain"
        ],
        "blocks": "P",
        "tone": "meta"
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
      const height = narrow.matches ? 82 : 104;
      svg.replaceChildren();
      svg.setAttribute('viewBox', narrow.matches ? '0 0 360 320' : '0 0 900 342');
      const alt = window.SS_TOPIC_CFG.steps[current];
      const lang = Number(window.SS_LANG === 'en');
      svg.setAttribute('aria-label', alt.t[lang] + '. ' + alt.d[lang]);
      packets = scene.edges.map(edge => {
        const g = draw('g', {'data-tone': edge.tone});
        const path = draw('path', {d: route(targets[edge.from], targets[edge.to], height, scene.shape === 'dual'), class: id + '-link'}, g);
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
      [0.4,1.692, "客户端把加密策略关联到目录", "The client associates an encryption policy with the directory"]
    ],
    [
      [0.4,2.932, "客户端用密钥转换写入数据，存储接收密文", "The client encrypts writes and storage receives ciphertext"]
    ],
    [
      [0.4,2.932, "密文返回客户端，解密生成明文", "Ciphertext returns to the client and is decrypted"]
    ],
    [
      [0.4,1.692, "访问权限与解密条件分别检查", "Access permission and decryption conditions are checked"]
    ],
    [
      [0.4,1.692, "卷的目录按配置应用加密策略", "The volume directory applies its configured encryption policy"]
    ]
  ];

  (window.SSAnim ||= {})[id] = {steps: 5, mount};
})();
