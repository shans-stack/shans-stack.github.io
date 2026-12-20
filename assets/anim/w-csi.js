(function () {
  const prefix = 'ssa-w-csi';
  const scenes = [
    {"nodes":[[["Kubernetes","Kubernetes"],["卷管理","Volume Management"],"",""],[["CSI 插件","CSI Plugin"],["存储接口","Storage Interface"],"",""],[["文件系统","Filesystem"],["集群存储","Cluster Storage"],"store",""]],"routes":[[0,1,0,1,"control"],[1,2,1.08,1,"control"]]},
    {"nodes":[[["PVC","PVC"],["引用 StorageClass","References StorageClass"],"",""],[["CSI provisioner","CSI Provisioner"],["读取 PVC 与类别","Reads PVC and class"],"",""],[["WEKA CSI 驱动","WEKA CSI Driver"],["CreateVolume","CreateVolume"],"",""],[["StorageClass","StorageClass"],["驱动与卷参数","Driver and parameters"],"",""]],"routes":[[0,1,0,0.75,"control"],[1,2,0.8,1,"control"],[0,3,0,0,"reference","outside"]],"states":[[2,1.8,"收到创建卷请求|CreateVolume received","on"]],"layout":"claim"},
    {"nodes":[[["CSI provisioner","CSI Provisioner"],["登记 PV","Registers PV"],"",""],[["WEKA CSI 驱动","WEKA CSI Driver"],["创建目录","Creates directory"],"",""],[["后端目录","Backing Directory"],["指定文件系统","Selected Filesystem"],"store",""],[["PV","PV"],["底层目录的引用","Directory reference"],"",""],[["PVC","PVC"],["等待绑定","Waiting for binding"],"",""]],"routes":[[0,1,0,0.65,"control"],[1,2,0.65,0.65,"control"],[2,1,1.3,0.65,"signal"],[1,0,1.95,0.65,"signal"],[0,3,2.6,0.85,"signal","register"],[3,2,3.45,0,"reference","backing"],[3,4,4,0,"reference"]],"states":[[2,1.3,"目录已创建|Directory Created","on","G"],[1,1.95,"返回卷信息|Returns volume info","on"],[3,3.45,"PV 已登记|PV Registered","on"],[4,4,"控制面已绑定|Bound by control plane","on"]],"period":5.7,"layout":"provision"},
    {"layout":"side","nodes":[[["Pod","Pod"],["应用文件读写","Application I/O"],"",""],[["工作节点客户端","Worker Client"],["已挂载路径","Mounted Path"],"",""],[["后端卷","Backing Volume"],["文件数据","File Data"],"store","G"],[["CSI 控制器","CSI Controller"],["配置卷","Provisions Volumes"],"",""]],"routes":[[0,1,0,1],[1,2,1,1]],"states":[[3,0,"卷配置 · 无文件流量|Provisioning Only","idle"]]},
    {"layout":"options","nodes":[[["StorageClass","StorageClass"],["从三种后端选其一","Selects One Backing Type"],"",""],[["目录","Directory"],["已有文件系统内","Within a Filesystem"],"store","G"],[["可写快照","Writable Snapshot"],["可写时间点副本","Writable Point in Time"],"store","G"],[["文件系统","Filesystem"],["整个文件系统","Whole Filesystem"],"","G"]],"routes":[[0,1,0,1.1,"control"],[0,2,1.55,1.1,"control"],[0,3,3.1,1.1,"control"]],"period":5.25}
  ];

  function layout(scene, mobile) {
    const width = mobile ? 360 : 880;
    const height = mobile ? (scene.layout === 'provision' ? 502 : 410) : 310;
    const h = mobile ? 61 : 82;
    let positions;
    let widths;
    if (scene.layout === 'claim') {
      positions = mobile ? [[192,46],[192,143],[192,243],[192,341]]
        : [[144,97],[440,97],[736,97],[144,225]];
      widths = mobile ? [248,248,248,248] : [232,232,232,232];
    } else if (scene.layout === 'provision') {
      positions = mobile ? [[192,47],[192,142],[192,237],[192,332],[192,427]]
        : [[144,83],[440,83],[736,83],[440,222],[144,222]];
      widths = mobile ? [248,248,248,248,248] : [218,218,218,218,218];
    } else if (scene.layout === 'split') {
      positions = mobile
        ? [[90,57],[270,57],[90,175],[270,175],[180,319]]
        : [[116,93],[116,217],[407,93],[407,217],[727,155]];
      widths = mobile ? [156,156,156,156,232] : [196,196,208,208,246];
    } else if (scene.layout === 'options') {
      positions = mobile
        ? [[180,47],[211,134],[211,228],[211,322]]
        : [[183,155],[650,54],[650,154],[650,254]];
      widths = mobile ? [252,222,222,222] : [254,278,278,278];
    } else if (scene.layout === 'side') {
      if (scene.nodes.length === 3) {
        positions = mobile ? [[180,57],[90,185],[270,185]] : [[183,108],[440,108],[440,233]];
      } else {
        positions = mobile ? [[180,55],[90,181],[180,316],[270,181]] : [[169,104],[440,104],[711,104],[440,233]];
      }
      widths = mobile ? [236,154,scene.nodes.length === 3 ? 154 : 236,154] : [226,226,226,226];
    } else {
      const n = scene.nodes.length;
      positions = scene.nodes.map((_, i) => mobile
        ? [180, n === 4 ? 47 + i * 98 : 53 + i * 133]
        : [width * (i + .5) / n, 135]);
      widths = scene.nodes.map(() => mobile ? 252 : n === 4 ? 174 : 224);
    }
    return {width, height, boxes: positions.map(([x,y], i) => ({x,y,w:widths[i],h}))};
  }

  const playbackCues = [
    [{"s":0,"t":1.04,"label":["Kubernetes → CSI 插件","Kubernetes → CSI Plugin"]},{"s":1.08,"t":2.12,"label":["CSI 插件 → 文件系统","CSI Plugin → Filesystem"]}],
    [{"s":0,"t":0.775,"label":["PVC → CSI provisioner","PVC → CSI Provisioner"]},{"s":0.8,"t":1.84,"label":["CSI provisioner → WEKA CSI 驱动","CSI Provisioner → WEKA CSI Driver"]}],
    [{"s":0,"t":0.65,"label":["CSI provisioner → WEKA CSI 驱动","CSI Provisioner → WEKA CSI Driver"]},{"s":0.65,"t":1.3,"label":["WEKA CSI 驱动 → 后端目录","WEKA CSI Driver → Backing Directory"]},{"s":1.3,"t":1.95,"label":["后端目录 → WEKA CSI 驱动","Backing Directory → WEKA CSI Driver"]},{"s":1.95,"t":2.6,"label":["WEKA CSI 驱动 → CSI provisioner","WEKA CSI Driver → CSI Provisioner"]},{"s":2.6,"t":3.49,"label":["CSI provisioner → PV","CSI Provisioner → PV"]},{"s":4,"t":4.04,"label":["控制面已绑定","Bound by control plane"]}],
    [{"s":0,"t":0,"label":["卷配置 · 无文件流量","Provisioning Only"]},{"s":0,"t":1,"label":["Pod → 工作节点客户端","Pod → Worker Client"]},{"s":1,"t":2.04,"label":["工作节点客户端 → 后端卷","Worker Client → Backing Volume"]}],
    null
  ];

  function mount(host, opts = {}) {
    let playbackRate = .65;
    let manualFrame = false;
    const beatClock = window.SS.beatClock();
    const ns = 'http://www.w3.org/2000/svg';
    const mq = matchMedia('(max-width: 640px)');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('role', 'img');
    host.classList.add(prefix);
    host.replaceChildren(svg);
    let step = 0, width, height, routes, cards, states, period;
    let paused = !!opts.paused, alternatives = false, raf = 0, elapsed = 0, last = 0;

    function el(tag, attrs, parent = svg) {
      const node = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
      parent.append(node);
      return node;
    }

    function cls(name) {
      return prefix + '-' + name;
    }

    function pathPoints(a, b, outer, paired, mobile, options) {
      if (options) {
        const side = mobile ? -1 : 1;
        const rail = mobile ? 47 : 415;
        return [[a.x + side * a.w/2,a.y],[rail,a.y],[rail,b.y],[b.x - b.w/2,b.y]];
      }
      if (mobile && (outer === 'outside' || outer === 'register')) {
        return [[a.x-a.w/2,a.y],[36,a.y],[36,b.y],[b.x-b.w/2,b.y]];
      }
      if (!mobile && outer === 'register') {
        return [[a.x,a.y+a.h/2],[a.x,153],[b.x,153],[b.x,b.y-b.h/2]];
      }
      if (!mobile && outer === 'backing') {
        return [[a.x+a.w/2,a.y],[b.x,a.y],[b.x,b.y+b.h/2]];
      }
      if (outer === true) {
        return mobile
          ? [[a.x-a.w/2,a.y],[28,a.y],[28,b.y],[b.x-b.w/2,b.y]]
          : [[a.x,a.y+a.h/2],[a.x,231],[b.x,231],[b.x,b.y+b.h/2]];
      }
      const dx = b.x-a.x, dy = b.y-a.y;
      const shift = paired ? 8 : 0;
      if (dx && (!mobile || !dy)) {
        const sx = a.x+Math.sign(dx)*a.w/2, ex = b.x-Math.sign(dx)*b.w/2;
        const sy = a.y+Math.sign(dx)*shift, ey = b.y+Math.sign(dx)*shift;
        return [[sx,sy],[(sx+ex)/2,sy],[(sx+ex)/2,ey],[ex,ey]];
      }
      const sy = a.y+Math.sign(dy)*a.h/2, ey = b.y-Math.sign(dy)*b.h/2;
      const sx = a.x+Math.sign(dy)*shift, ex = b.x+Math.sign(dy)*shift;
      return [[sx,sy],[sx,(sy+ey)/2],[ex,(sy+ey)/2],[ex,ey]];
    }

    function render(time) {
      routes.forEach(({trace, arrow, packet, length, start, end}) => {
        const active = start <= time && time < end;
        const done = time >= end && (!alternatives || (motion.matches && !manualFrame) || time < end+.35);
        trace.classList.toggle(cls('done'), done || active);
        arrow.classList.toggle(cls('done'), done || active);
        if (!packet) return;
        const landed = time >= end && time <= end + .12;
        packet.style.opacity = active || landed ? 1 : 0;
        if (active || landed) {
          const p = trace.getPointAtLength(length * Math.min(1, (time-start)/(end-start)));
          packet.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
        }
      });
      cards.forEach((card, i) => {
        if (!card) return;
        const state = states[i].findLast(item => item[0] <= time);
        if (state === card.state) return;
        card.state = state;
        const detail = state ? state[1] : card.detail;
        const tone = state ? state[2] : '';
        const blocks = state && state[3] !== undefined ? state[3] : card.blocks;
        if (card.text.textContent !== detail) card.text.textContent = detail;
        card.group.setAttribute('data-state', tone);
        for (let j = 0; j < card.chips.length; j++) {
          card.chips[j].setAttribute('data-color', blocks[j] || '');
        }
      });
    }

    function playbackSpec() {
      const list = playbackCues[step];
      return list?.length ? {T: period, list} : null;
    }

    function advancePlayback(delta) {
      return beatClock.advance(elapsed, delta * playbackRate, playbackSpec());
    }

    function loop(now) {
      elapsed += advancePlayback(Math.min(.08, Math.max(0, (now-last)/1000)));
      last = now;
      render(elapsed % period);
      raf = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(raf);
      if (paused || motion.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    function build() {
      cancelAnimationFrame(raf);
      const scene = scenes[step], mobile = mq.matches;
      const lang = window.SS_LANG === 'en' ? 1 : 0;
      const {width: w, height: h, boxes} = layout(scene, mobile);
      width = w;
      height = h;
      alternatives = scene.layout === 'options';
      const note = ['示意，不代表实测数字','Schematic · No Measured Figures'][lang];
      svg.replaceChildren();
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.setAttribute('data-step', step+1);
      svg.setAttribute('aria-label', scene.nodes.filter(Boolean).map(n => n[0][lang] + ' · ' + n[1][lang]).join(' / ') + (lang ? '. ' : '。') + note);
      const wires = el('g', {});
      const components = el('g', {});
      const traffic = el('g', {});
      routes = scene.routes.map(([from,to,delay,duration,kind = 'data',outer]) => {
        const reverse = scene.routes.some(([a,b]) => a === to && b === from);
        const points = pathPoints(boxes[from],boxes[to],outer,reverse,mobile,scene.layout === 'options');
        const trace = el('path', {d: 'M' + points.map(p => p.join(' ')).join(' L'), class:cls('wire'), 'data-kind':kind}, wires);
        const length = trace.getTotalLength();
        const tip = trace.getPointAtLength(length - 2);
        const behind = trace.getPointAtLength(length - 9);
        const angle = Math.atan2(tip.y-behind.y,tip.x-behind.x)*180/Math.PI;
        const arrow = el('path', {d:'M-5 -3 L0 0 L-5 3 Z',transform:'translate(' + tip.x + ' ' + tip.y + ') rotate(' + angle + ')',class:cls('arrow'),'data-kind':kind}, traffic);
        const packet = kind === 'reference' ? null : el('rect', {x:-6,y:-4,width:12,height:8,rx:2,class:cls('packet'),'data-kind':kind}, traffic);
        return {trace,arrow,packet,length,start:delay,end:delay+duration};
      });

      cards = scene.nodes.map((node, i) => {
        if (!node) return null;
        const [label, detail, tone, blocks] = node;
        const {x,y,w,h} = boxes[i];
        const group = el('g', {class:cls('card'),'data-tone':tone}, components);
        el('rect', {x:x-w/2,y:y-h/2,width:w,height:h,rx:5,class:cls('body')}, group);
        el('text', {x,y:y-(mobile?12:16),class:cls('label')}, group).textContent = label[lang];
        const text = el('text', {x,y:y+(mobile?9:10),class:cls('detail')}, group);
        const chips = [-15,0,15].map(dx => el('rect',{x:x+dx-5,y:y+(mobile?19:24),width:10,height:7,rx:1.6,class:cls('chip')},group));
        return {group,text,chips,detail:detail[lang],blocks,state:null};
      });
      states = scene.nodes.map((_, i) => (scene.states || []).filter(item => item[0] === i).map(([,at,label,tone,blocks]) => [
        at, label.split('|')[lang], tone, blocks,
      ]));
      el('text', {x:w/2,y:h-19,class:cls('note')}).textContent = note;
      period = scene.period || Math.max(...routes.map(route => route.end)) + 1.15;
      (elapsed = 0, beatClock.reset());
      render(motion.matches ? period-.1 : 0);
      if (opts.onLayout) opts.onLayout(width/height, mobile);
      start();
    }

    mq.addEventListener('change', build);
    motion.addEventListener('change', build);
    document.addEventListener('ss-lang', build);
    const ctrl = {
      time() { return elapsed % period; },
      seek(t) {
        const seconds = Math.max(0, Number.isFinite(t) ? t : 0);
        elapsed = seconds % (period);
        beatClock.reset();
        last = performance.now();
        manualFrame = true;
        try { render(elapsed % period); } finally { manualFrame = false; }
      },
      beats() {
        const spec = playbackSpec();
        return spec && {T: spec.T, list: spec.list.map(({s, t, label}) => ({s, t, label: label[window.SS_LANG === 'en' ? 1 : 0]}))};
      },
      setRate(multiplier) { playbackRate = .65 * multiplier; },
      show(i) { step = Math.max(0, Math.min(scenes.length-1, i)); build(); },
      pause() { paused = true; cancelAnimationFrame(raf); },
      resume() { if (paused) { paused = false; start(); } },
      destroy() {
        cancelAnimationFrame(raf);
        mq.removeEventListener('change', build);
        motion.removeEventListener('change', build);
        document.removeEventListener('ss-lang', build);
        host.replaceChildren();
        host.classList.remove(prefix);
        delete host.__anim;
      },
      ratio() { return width/height; },
      step() { return step; },
    };
    host.__anim = ctrl;
    build();
    return ctrl;
  }

  window.SSAnim = window.SSAnim || {};
  window.SSAnim['w-csi'] = {steps:5,mount};
})();
