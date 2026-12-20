(() => {
  const id = 'd-mds';
  const scenes = [
  {
    "shape":"chain","note":["服务处理请求，卷持久保存记录","MDS Handles Requests, MDT Stores Records"],"title":["MDS 提供服务，MDT 保存元数据","How the MDS and MDT Work Together"],
    "nodes": [
      {"title":["客户端","Client"],"detail":["文件系统请求","File System Request"],"tone":"neutral"},
      {"title":"MDS","detail":["元数据服务","Metadata Service"],"tone":"meta"},
      {"title":"MDT","detail":["目录 · 属性 · 布局","Names · Attributes · Layout"],"tone":"meta"}
    ],
    "edges": [
      {"from":0,"to":1,"tone":"meta"},
      {"from":1,"to":2,"tone":"meta"}
    ],
    "moves": [
      {"edge":0,"start":0.3,"end":1.15,"mark":"","reverse":false,"stop":1},
      {"edge":1,"start":1.15,"end":2.1,"mark":"","reverse":false,"stop":1}
    ]
  },
  {
    "shape":"chain","note":["目录项关联名称和文件记录","Directory Entries Link Names to File Records"],"title":["按路径查找文件","File Lookup by Path"],
    "nodes": [
      {"title":["客户端","Client"],"detail":["/logs/a.bin","/logs/a.bin"],"tone":"neutral"},
      {"title":"MDS","detail":["解析路径","Path Lookup"],"tone":"meta"},
      {"title":"MDT","detail":["/logs → a.bin","/logs → a.bin"],"tone":"meta"}
    ],
    "edges": [
      {"from":0,"to":1,"tone":"meta"},
      {"from":1,"to":2,"tone":"meta"}
    ],
    "moves": [
      {"edge":0,"start":0.3,"end":1,"mark":"","reverse":false,"stop":1},
      {"edge":1,"start":1,"end":1.75,"mark":"","reverse":false,"stop":1},
      {"edge":1,"start":2,"end":2.75,"mark":"","reverse":true,"stop":1},
      {"edge":0,"start":2.75,"end":3.5,"mark":"","reverse":true,"stop":1}
    ]
  },
  {
    "shape":"chain","change":1.85,"note":["文件布局记录数据对象的位置","The Layout Records Where the Objects Reside"],"title":["创建文件时分配布局","Layout Allocation at File Creation"],
    "nodes": [
      {"title":["客户端","Client"],"detail":["创建 a.bin","Create a.bin"],"tone":"neutral"},
      {"title":"MDS","detail":["分配对象","Assign Objects"],"tone":"meta"},
      {"title":"MDT","detail":["新文件记录","New File Record"],"tone":"meta","after":["布局：对象 A、B","Layout: Objects A and B"]}
    ],
    "edges": [
      {"from":0,"to":1,"tone":"meta"},
      {"from":1,"to":2,"tone":"meta"}
    ],
    "moves": [
      {"edge":0,"start":0.25,"end":0.95,"mark":"","reverse":false,"stop":1},
      {"edge":1,"start":1,"end":1.85,"mark":"","reverse":false,"stop":1},
      {"edge":0,"start":2.1,"end":3.05,"mark":"","reverse":true,"stop":1}
    ]
  },
  {
    "shape":"fan","note":["MDS 返回布局，供后续读取定位对象","The MDS Returns the Layout for Later Reads"],"title":["打开文件时取得布局","Retrieving the Layout at Open"],
    "nodes": [
      {"title":["客户端","Client"],"detail":["打开文件","Open File"],"tone":"neutral"},
      {"title":"MDS","detail":["回送布局","Returns Layout"],"tone":"meta"},
      {"title":"OSS","detail":["尚未读取","Read Pending"],"tone":"idle"}
    ],
    "edges": [
      {"from":0,"to":1,"tone":"meta"}
    ],
    "moves": [
      {"edge":0,"start":0.25,"end":1.3,"mark":"","reverse":false,"stop":1},
      {"edge":0,"start":1.35,"end":2.2,"mark":"","reverse":true,"stop":1}
    ]
  },
  {
    "shape":"fan","note":["打开走元数据路径，内容经 OSS 返回","Open Uses MDS and File Data Returns via OSS"],"title":["打开与读取走不同路径","Separate Paths for Open and Read"],
    "nodes": [
      {"title":["客户端","Client"],"detail":["打开后读取","Open, Then Read"],"tone":"neutral"},
      {"title":"MDS","detail":["回送布局","Returns Layout"],"tone":"meta"},
      {"title":"OSS","detail":["回送数据","Returns Data"],"tone":"data"}
    ],
    "edges": [
      {"from":0,"to":1,"tone":"meta"},
      {"from":0,"to":2,"tone":"data"}
    ],
    "moves": [
      {"edge":0,"start":0.25,"end":1.3,"mark":"","reverse":false,"stop":1},
      {"edge":0,"start":1.35,"end":2.2,"mark":"","reverse":true,"stop":1},
      {"edge":1,"start":2.55,"end":3.45,"mark":"","reverse":true,"stop":1}
    ]
  }
  ];
  const ns = 'http://www.w3.org/2000/svg';

  const cycle = 5.3;

  const playbackCues = [
    [{"s":0.3,"t":1.15,"label":["客户端 → MDS","Client → MDS"]},{"s":1.15,"t":2.14,"label":["MDS → MDT","MDS → MDT"]}],
    [{"s":0.3,"t":1,"label":["客户端 → MDS","Client → MDS"]},{"s":1,"t":1.79,"label":["MDS → MDT","MDS → MDT"]},{"s":2,"t":2.75,"label":["MDT → MDS","MDT → MDS"]},{"s":2.75,"t":3.54,"label":["MDS → 客户端","MDS → Client"]}],
    [{"s":0.25,"t":0.975,"label":["客户端 → MDS","Client → MDS"]},{"s":1,"t":1.89,"label":["MDS → MDT","MDS → MDT"]},{"s":2.1,"t":3.09,"label":["MDS → 客户端","MDS → Client"]}],
    [{"s":0.25,"t":1.325,"label":["客户端 → MDS","Client → MDS"]},{"s":1.35,"t":2.24,"label":["MDS → 客户端","MDS → Client"]}],
    [{"s":0.25,"t":1.325,"label":["客户端 → MDS","Client → MDS"]},{"s":1.35,"t":2.24,"label":["MDS → 客户端","MDS → Client"]},{"s":2.55,"t":3.49,"label":["OSS → 客户端","OSS → Client"]}]
  ];

  function mount(host, {onLayout, paused = false} = {}) {
    let playbackRate = .65;
    const beatClock = window.SS.beatClock();
    const narrow = matchMedia('(max-width: 640px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('role', 'img');
    host.classList.add(id);
    host.replaceChildren(svg);

    let step = 0, width, height, elapsed, last, frame;
    const T = label => Array.isArray(label) ? label[window.SS_LANG === 'en' ? 1 : 0] : label;
    function el(tag, attrs, parent = svg) {
      const item = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
      parent.appendChild(item);
      return item;
    }
    function label(x, y, copy, size, role, parent) {
      const item = el('text', {x, y, 'font-size':size, class:`${id}-${role}`}, parent);
      item.textContent = T(copy);
      return item;
    }
    function route(a, b, mobile, lane) {
      const [x, y, w, h] = a, [X, Y, W, H] = b;
      if (lane) {
        if (mobile) {
          const port = lane * 56, rail = 180 + lane * 128;
          const start = y + h/2, end = Y - H/2;
          return `M ${x+port} ${start} V ${start+14} H ${rail} V ${end-14} H ${X+port} V ${end}`;
        }
        const port = lane * 18, rail = y + lane * 56;
        const start = x + w/2, end = X - W/2;
        return `M ${start} ${y+port} H ${start+22} V ${rail} H ${end-22} V ${Y+port} H ${end}`;
      }
      if (mobile) {
        const start = y + h/2, end = Y - H/2;
        const port = x + Math.sign(X-x)*46, bend = (start+end)/2;
        return `M ${port} ${start} V ${bend} H ${X} V ${end}`;
      }
      const start = x + w/2, end = X - W/2;
      const port = y + Math.sign(Y-y)*15, bend = (start+end)/2;
      return `M ${start} ${port} H ${bend} V ${Y} H ${end}`;
    }

    let paint;
    function draw() {
      const mobile = narrow.matches;
      [width, height] = mobile ? [360,304] : [880,250];
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('aria-label', T(scenes[step].title));
      svg.replaceChildren();

      const {shape, nodes, edges, moves, note, afterNote, change, activate, failedEdge} = scenes[step];
      const boxes = mobile ? {
        chain:[[180,40,220,56],[180,132,220,56],[180,224,220,56]],
        fan:[[180,58,220,58],[91,200,152,58],[269,200,152,58]],
        hub:[[180,32,220,52],[180,118,220,52],[91,220,152,52],[269,220,152,52]],
        pair:[[180,56,220,58],[180,204,220,58]],
        rails:[[180,47,220,56],[180,218,220,56]]
      }[shape] : {
        chain:[[147,109,236,70],[440,109,236,70],[733,109,236,70]],
        fan:[[172,109,224,70],[721,56,226,68],[721,160,226,68]],
        hub:[[124,109,188,70],[405,109,192,70],[737,56,220,68],[737,160,220,68]],
        pair:[[180,109,224,70],[700,109,224,70]],
        rails:[[155,109,225,70],[725,109,225,70]]
      }[shape];

      const paths = edges.map(({from, to, tone, lane, label: name}, index) => {
        const group = el('g', {'data-tone':tone});
        const path = el('path', {d:route(boxes[from], boxes[to], mobile, lane), class:`${id}-link`}, group);
        const length = path.getTotalLength();
        const directions = new Set(moves.filter(move => move.edge === index).map(move => move.reverse));
        if (directions.size === 1) {
          const backwards = directions.has(true);
          const offset = length * (backwards ? .22 : .78);
          const tip = path.getPointAtLength(offset);
          const tail = path.getPointAtLength(offset+(backwards ? 2 : -2));
          const angle = Math.atan2(tip.y-tail.y, tip.x-tail.x)*180/Math.PI;
          el('polyline', {points:'-6,-4 0,0 -6,4', transform:`translate(${tip.x} ${tip.y}) rotate(${angle})`, class:`${id}-link`}, group);
        }
        if (name) label(mobile ? 180+lane*79 : 440, mobile ? 132 : 109+lane*78, name, mobile ? 14 : 17, 'route', group);
        return {group, path, length, tone};
      });

      const cards = nodes.map(({title, detail, tone}, index) => {
        const [x,y,w,h] = boxes[index];
        const group = el('g', {'data-tone':tone});
        el('rect', {x:x-w/2,y:y-h/2,width:w,height:h,rx:6,class:`${id}-node`}, group);
        label(x, y-(mobile ? 7 : 9), title, mobile ? 17 : 23, 'title', group);
        const summary = label(x, y+(mobile ? 14 : 16), detail, mobile ? 14 : 17, 'detail', group);
        return {group, summary};
      });

      const tokens = moves.map(({edge, mark}) => {
        const group = el('g', {'data-tone':paths[edge].tone, 'aria-hidden':'true'});
        const w = mobile ? 21 : 26, h = mobile ? 18 : 22;
        el('rect', {x:-w/2,y:-h/2,width:w,height:h,rx:4,class:`${id}-packet`}, group);
        if (mark) label(0, .5, mark, mobile ? 14 : 16, 'mark', group);
        return group;
      });
      const status = label(width/2, mobile ? 270 : 219, note, mobile ? 14 : 19, 'status');
      label(width/2, mobile ? 292 : 240, ['示意，不代表实测数字','Schematic, not measured'], mobile ? 14 : 16, 'note');
      let changed;
      paint = (time, still = false) => {
        const done = still || (change !== undefined && time >= change);
        if (done !== changed) {
          changed = done;
          cards.forEach(({group, summary}, i) => {
            const {detail, after, tone} = nodes[i];
            summary.textContent = T(done && after ? after : detail);
            group.dataset.tone = done && i === activate ? 'meta' : tone;
          });
          if (failedEdge !== undefined) paths[failedEdge].group.dataset.tone = done ? 'failed' : paths[failedEdge].tone;
          status.textContent = T(done && afterNote ? afterNote : note);
        }
        moves.forEach(({edge,start,end,reverse,stop}, i) => {
          const item = tokens[i], {path,length} = paths[edge];
          const u = still ? .85 : Math.max(0, Math.min(1, (time-start)/(end-start)));
          const opacity = still
            ? (moves.findLastIndex(move => move.edge === edge) === i && edge !== failedEdge ? 1 : 0)
            : Math.max(0, Math.min(1,(time-start)/.14,(end+.25-time)/.25));
          item.style.opacity = opacity;
          if (!opacity) return;
          const p = path.getPointAtLength(length*(reverse ? 1-u*stop : u*stop));
          item.setAttribute('transform', `translate(${p.x} ${p.y})`);
        });
      };
      (elapsed = 0, beatClock.reset());
      paint(0, reduced.matches);
      onLayout?.(width/height, mobile);
    }

    function playbackSpec() {
      const list = playbackCues[step];
      return list?.length ? {T: cycle, list} : null;
    }

    function advancePlayback(delta) {
      return beatClock.advance(elapsed, delta * playbackRate, playbackSpec());
    }

    function tick(now) {
      const delta = Math.min(.05, Math.max(0, (now-last)/1000));
      last = now;
      elapsed = (elapsed + advancePlayback(delta)) % cycle;
      paint(elapsed);
      frame = requestAnimationFrame(tick);
    }
    function start() {
      cancelAnimationFrame(frame);
      if (paused || reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    const rebuild = () => { draw(); start(); };
    narrow.addEventListener('change', rebuild);
    reduced.addEventListener('change', rebuild);
    document.addEventListener('ss-lang', rebuild);
    rebuild();

    const controller = {
      time() { return elapsed % cycle; },
      seek(t) {
        const seconds = Math.max(0, Number.isFinite(t) ? t : 0);
        elapsed = seconds % (cycle);
        beatClock.reset();
        last = performance.now();
        paint(elapsed, false);
      },
      beats() {
        const spec = playbackSpec();
        return spec && {T: spec.T, list: spec.list.map(({s, t, label}) => ({s, t, label: label[window.SS_LANG === 'en' ? 1 : 0]}))};
      },
      setRate(multiplier) { playbackRate = .65 * multiplier; },
      show(i) { step = Math.max(0, Math.min(scenes.length-1, i)); rebuild(); },
      pause() { paused = true; cancelAnimationFrame(frame); },
      resume() { if (!paused) return; paused = false; start(); },
      destroy() {
        controller.pause();
        narrow.removeEventListener('change', rebuild);
        reduced.removeEventListener('change', rebuild);
        document.removeEventListener('ss-lang', rebuild);
        delete host.__anim;
        host.replaceChildren();
        host.classList.remove(id);
      },
      ratio() { return width/height; },
      step() { return step; }
    };
    host.__anim = controller;
    return controller;
  }

  window.SSAnim ||= {};
  window.SSAnim[id] = {steps:5, mount};
})();
