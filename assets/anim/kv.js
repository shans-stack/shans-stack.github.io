/* 推理里的 KV Cache：动画模块（由 anim.html 改写，画面、配色、动效不变）。
   接口与 assets/anim/rdma.js 相同：
     var a = SSAnim['kv'].mount(容器元素, {paused:false, onLayout:function(宽高比, 是否手机版){}});
     a.show(i) / a.pause() / a.resume() / a.destroy() / a.ratio() / a.step()
   播放条接口（assets/topic.js 的播放条用，模块不提供时播放条只有暂停和重播）：
     a.beats() → {T: 本步一轮秒数, list: [{s: 这一段开始秒, t: 停在这一段时显示的那一刻, label}]}，没有分段时返回 null
     a.time() → 本步已播秒数；a.seek(t) → 从头重放到第 t 秒的画面（暂停时停在那一帧）
   动画自己不带翻页控件，页面翻到哪一步就调 show(i)。宽度 640px 以下换成上下排布；
   系统开了「减少动态效果」时每步只画一帧静态结果。文字有中英两套（EN 表 + T()），跟着 ss-lang 事件重画。
   样式在 assets/anim/kv.css，类名都在 .an-kv 之内。 */
(function(){
var EN={"当前输入 token":"Input token","首 token 已采样":"Token 1 sampled","回收 A":"Reclaim A","回收 B":"Reclaim B","A 未命中，重算":"A missed: recompute","按层缓存 token 的 K、V":"KV per token and layer","提示词": "Prompt", "输出": "Output", "计算": "Compute", "模型权重": "Model weights", "全注意力计算量": "Full-attention work", "开头不同：整段预填充": "Different start: full prefill", "开头相同：读缓存": "Same start: read the cache", "请求": "Prompt", "首 token": "Token 1", "预填充": "Prefill", "已出首 token": "Token 1 out", "示意，不代表实测数字": "Schematic, not measured", "4 个 token": "4 tokens", "8 个 token": "8 tokens", "12 个 token": "12 tokens", "16 个 token": "16 tokens", "预填充：整段读入": "Prefill: all at once", "解码：逐 token": "Decode token by token", "按层缓存 token 的 K、V": "KV per token and layer", "计算当前 token，读取历史 KV": "Current token + cached KV", "放不下，挤掉 A": "Full: evict A", "A 查不到，只能重算": "A missing: recompute", "又放不下，挤掉 B": "Full again: evict B", "A 只能重算": "A must recompute","累计 K/V 投影 token":"Tokens Processed for K/V","假设每轮重算":"If Recomputed","图中复用缓存":"Reuse as Shown"};
var ARIA=["提示词进 GPU 计算，KV Cache 存进显存、被复用、被挤掉的过程", "A prompt, the GPU with its KV cache and model weights, and the output: how KV cache is built and reused"];
function lang(){return window.SS_LANG==='en'?'en':'zh'}
function T(s){return lang()==='en'&&typeof s==='string'&&EN[s]!==undefined?EN[s]:s}
function F(zh,en){return lang()==='en'?en:zh}
function mount(host,opts){
let playbackRate=.65,playbackLast=0,activeBeats=null;
const playback=window.SS.beatClock();
function resetPlayback(){playback.reset();activeBeats=currentBeats()}
function settledIndex(position){return activeBeats?.list.findIndex(beat=>Math.abs(beat.t-position)<.001)??-1}
function advancePlayback(now,t){
  const dt=Math.min(.05,Math.max(0,(now-playbackLast)/1000||0))*playbackRate;
  playbackLast=now;
  return playback.advance(t,dt,activeBeats);
}
function currentBeats(){
  switch(step){
    case 0: {
      return {T:12.4,list:[
        {s:0,t:2.4,label:F('预填充，写入「我、想」的 K/V','Prefill and cache K/V for 我 and 想')},
        {s:2.65,t:3.65,label:F('采样输出「喝」','Sample 喝 from the prompt logits')},
        {s:4.1,t:6.65,label:F('送回「喝」，追加它的 K/V','Feed 喝 back in and append its K/V')},
        {s:7.1,t:8.65,label:F('当前查询读取「我、想、喝」的 K/V','Read K/V for 我, 想 and 喝 with the current query')},
        {s:9.65,t:11.1,label:F('用解码结果选出「茶」','Select 茶 from the decode output')}
      ]};
    }
    case 1: {
      return {T:8,list:[
        {s:0.3,t:2.82,label:lang()==='en'?"Compute and cache the keys and values for each layer":"计算各层的键和值并写入缓存"},
      ]};
    }
    case 2: {
      return {T:9.8,list:[
        {s:0.4,t:2.45,label:lang()==='en'?"Read past KV and append current KV":"读取历史 KV，追加当前 KV"},
        {s:2.6,t:4.65,label:lang()==='en'?"Read past KV and append current KV":"读取历史 KV，追加当前 KV"},
        {s:4.8,t:6.85,label:lang()==='en'?"Read past KV and append current KV":"读取历史 KV，追加当前 KV"},
        {s:7.0,t:9.05,label:lang()==='en'?"Read past KV and append current KV":"读取历史 KV，追加当前 KV"},
      ]};
    }
    case 4: {
      return {T:15.4,list:[
        {s:0.0,t:3.0,label:lang()==='en'?"Process the prompt and store KV":"提示词计算并写入 KV"},
        {s:3.45,t:6.45,label:lang()==='en'?"Process the prompt and store KV":"提示词计算并写入 KV"},
        {s:6.9,t:9.9,label:lang()==='en'?"Process the prompt and store KV":"提示词计算并写入 KV"},
        {s:10.35,t:13.35,label:lang()==='en'?"Process the prompt and store KV":"提示词计算并写入 KV"},
        {s:13.8,t:14.6,label:lang()==='en'?"Compare cache and attention work":"对比缓存与注意力开销"},
      ]};
    }
    case 5: {
      return {T:11.6,list:[
        {s:0.3,t:2.5,label:lang()==='en'?"Request A enters the cache":"请求 A 写入缓存"},
        {s:2.7,t:4.92,label:lang()==='en'?"Request B enters the cache":"请求 B 写入缓存"},
        {s:5.1,t:7.3,label:lang()==='en'?"Reclaim A and cache request C":"回收 A，缓存请求 C"},
        {s:8,t:10.25,label:lang()==='en'?"A misses and runs prefill again":"A 未命中，重新预填充"},
      ]};
    }
    default: return null;
  }
}

opts=opts||{};
/* ---------- 通用小引擎：SVG 构建、沿线移动、排队仿真、负载条平滑 ---------- */
const NS='http://www.w3.org/2000/svg';
host.classList.add('an-kv');host.innerHTML='';
const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','an-kv-scene');svg.setAttribute('role','img');host.appendChild(svg);
const btn=document.createElement('button');btn.className='netbtn';btn.type='button';btn.hidden=true;host.appendChild(btn);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mq=matchMedia('(max-width: 640px)');
const qs=new URLSearchParams(location.search);
let L,E={},S,step=0;

function el(tag,a,p){const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}
function tx(x,y,s,size,cls,anchor,p){const t=el('text',{x,y,'font-size':size,class:cls||''},p);if(anchor)t.setAttribute('text-anchor',anchor);t.textContent=T(s);return t}
function grp(show,p,dim){const g=el('g',{class:'vis'},p);if(show)g.dataset.show=show;if(dim)g.dataset.dim=dim;return g}
function rect(r,cls,p,rx){return el('rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:rx==null?12:rx,class:cls},p)}
const C=r=>({x:r.x+r.w/2,y:r.y+r.h/2});
const P=(x,y,st)=>({x,y,st});
function line(a,b,cls,p){return el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,class:'ln '+cls},p)}
function wire(pts,cls,p){const out=[];for(let i=1;i<pts.length;i++)out.push(line(pts[i-1],pts[i],cls,p));return out}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sm=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const fade=(t,t0,t1)=>clamp((t-t0)/(t1-t0),0,1);
function plen(pts){let s=0;for(let i=1;i<pts.length;i++)s+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);return s}
function along(o,pts,u){u=clamp(u,0,1);let d=u*plen(pts);
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b.x-a.x,b.y-a.y);
    if(d<=l||i===pts.length-1){const k=l?Math.min(1,d/l):0;o.x=a.x+(b.x-a.x)*k;o.y=a.y+(b.y-a.y)*k;return o}d-=l}return o}
const put=(o,q)=>{o.x=q.x;o.y=q.y};
/* 在 [t0,t1] 内沿 pts 平滑移动；之前停在起点，之后停在终点 */
function mv(o,pts,t,t0,t1){if(t<=t0)put(o,pts[0]);else if(t>=t1)put(o,pts[pts.length-1]);else along(o,pts,sm((t-t0)/(t1-t0)))}
const rev=pts=>pts.slice().reverse();
const cat=(...a)=>{const o=[];a.forEach(p=>p.forEach(q=>{const l=o[o.length-1];if(!l||l.x!==q.x||l.y!==q.y)o.push(q)}));return o};

/* 数据块与命令点 */
function pk(cls){const r=el('rect',{x:-L.pw/2,y:-L.ph/2,width:L.pw,height:L.ph,rx:4,class:'pkt '+(cls||'')},E.pk);
  const p={el:r,x:-99,y:-99,a:0,cp:false,base:'pkt '+(cls||'')};S.pk.push(p);return p}
function dot(){const r=el('circle',{r:L.dr||7,cx:0,cy:0,class:'cmddot'},E.pk);const p={el:r,x:-99,y:-99,a:0,dot:true};S.pk.push(p);return p}
function kill(p){p.el.remove();p.dead=true}

/* 负载条 */
function bar(x,y,w,h,p,cls){el('rect',{x,y,width:w,height:h,rx:Math.min(4,h/2),class:'track'},p);
  const f=el('rect',{x,y,width:0,height:h,rx:Math.min(4,h/2),class:'fill '+(cls||'')},p);return {f,w}}
function setBar(b,v,cls){b.f.setAttribute('width',(b.w*clamp(v,0,1)).toFixed(1));if(cls!=null)b.f.setAttribute('class','fill '+cls)}
function loadWord(v){return v>0.75?'占用很高':v>0.42?'占用升高':'占用较低'}

/* 排队仿真：数据块沿路线走，到站点由某个处理者一块一块处理 */
function station(id,route,svc,cap,next,q0){
  const i=route.findIndex(p=>p.st===id),p=route[i],q=route[i-1];const d=Math.hypot(p.x-q.x,p.y-q.y)||1;
  S.st[id]={id,p,dir:[(p.x-q.x)/d,(p.y-q.y)/d],svc,cap,cur:null,left:0,q:[],next,q0:q0||0};
}
function flow(route,speed,cls,hold){const p=pk(cls);p.pts=route;p.i=1;put(p,route[0]);p.mode='move';p.speed=speed;p.hold=hold||0.05;p.a=1;p.flow=true;return p}
const nextSt=p=>{for(let j=p.i;j<p.pts.length;j++)if(p.pts[j].st)return p.pts[j].st;return null};
function stLoad(id){const s=S.st[id];return S.pk.filter(p=>p.flow&&p.mode==='move'&&nextSt(p)===id).length+s.q.length+(s.cur?1:0)}
function canSpawn(route){const f=route.find(p=>p.st);return !f||stLoad(f.st)<S.st[f.st].cap}
function canRelease(s){return !s.next||stLoad(s.next)<S.st[s.next].cap}
function toward(p,x,y,d){const dx=x-p.x,dy=y-p.y,dist=Math.hypot(dx,dy);if(dist<=d){p.x=x;p.y=y;return true}p.x+=dx/dist*d;p.y+=dy/dist*d;return false}
function tickFlow(dt,arrive){
  for(const id in S.st){const s=S.st[id];
    if(s.cur){s.left-=dt;if(s.left<=0&&canRelease(s)){const p=s.cur;p.mode='move';p.i++;s.cur=null}}
    if(!s.cur&&s.q.length){const p=s.q.shift();s.cur=p;p.mode='svc';s.left=s.svc}}
  for(const p of S.pk){if(!p.flow||p.dead)continue;const d=p.speed*dt;
    if(p.mode==='move'){const tg=p.pts[p.i];
      if(!tg){p.mode='done';p.t0=S.t;arrive&&arrive(p);continue}
      if(tg.st){const s=S.st[tg.st];if(s.cur||s.q.length){const k=Math.min(s.q.length+1,L.qmax||99),sx=s.p.x-s.dir[0]*(s.q0+k*L.gap),sy=s.p.y-s.dir[1]*(s.q0+k*L.gap);
        if((p.x-sx)*s.dir[0]+(p.y-sy)*s.dir[1]>=-d){p.x=sx;p.y=sy;s.q.push(p);p.mode='q';p.sid=s.id;continue}}}
      if(toward(p,tg.x,tg.y,d)){if(tg.st){const s=S.st[tg.st];p.sid=s.id;if(!s.cur&&!s.q.length){s.cur=p;p.mode='svc';s.left=s.svc}else{s.q.push(p);p.mode='q'}}else p.i++}}
    else if(p.mode==='q'){const s=S.st[p.sid],k=Math.min(s.q.indexOf(p)+1,L.qmax||99);toward(p,s.p.x-s.dir[0]*(s.q0+k*L.gap),s.p.y-s.dir[1]*(s.q0+k*L.gap),d)}
    else if(p.mode==='svc'){const s=S.st[p.sid];toward(p,s.p.x,s.p.y,d);p.cp=true}
    else if(p.mode==='done'){p.cp=false;const age=S.t-p.t0-p.hold;p.a=age<0?1:Math.max(0,1-age/0.35);if(p.a<=0)kill(p)}
    if(p.mode==='move')p.cp=false}
}

/* ---------- 主循环 ---------- */
function newSim(){S={t:0,pk:[],st:{},lv:{},tg:{},tau:{up:0.25,dn:0.45},cnt:{},v:{}}}
function lv(k){return S.lv[k]||0}
function tick(dt){
  S.t+=dt;const M=SC.modes[step];
  M.pre&&M.pre(dt);
  if(S.pk.some(p=>p.flow))tickFlow(dt,M.arrive);
  M.post&&M.post(dt);
  for(const k in S.tg){const tg=S.tg[k],cur=S.lv[k]||0,tau=tg>cur?S.tau.up:S.tau.dn;S.lv[k]=cur+(tg-cur)*(1-Math.exp(-dt/tau))}
  S.pk=S.pk.filter(p=>!p.dead);
}
function render(){
  for(const p of S.pk){if(p.dot){p.el.setAttribute('cx',p.x.toFixed(1));p.el.setAttribute('cy',p.y.toFixed(1))}
    else{p.el.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);p.el.setAttribute('class',p.base+(p.cp?' cp':''))}
    p.el.style.opacity=p.a}
  const M=SC.modes[step];M.render&&M.render();
}
function applyVis(){
  svg.setAttribute('data-step',step+1);
  const vb=(SC.vb&&SC.vb(step))||[0,0,L.W,L.H];svg.setAttribute('viewBox',vb.join(' '));
  svg.querySelectorAll('[data-show]').forEach(g=>g.classList.toggle('hid',!g.dataset.show.split(' ').includes(String(step+1))));
  svg.querySelectorAll('[data-dim]').forEach(g=>g.classList.toggle('dim',g.dataset.dim.split(' ').includes(String(step+1))));
  const b=SC.btn&&SC.btn(step);btn.hidden=!b;
  if(b){btn.textContent=T(b.label);btn.setAttribute('aria-label',T(b.aria||b.label));btn.style.left=((b.x-vb[0])/vb[2]*100)+'%';btn.style.top=((b.y-vb[1])/vb[3]*100)+'%'}
}
btn.addEventListener('click',()=>{SC.onBtn&&SC.onBtn(step);applyVis()});
let raf=0,paused=!!opts.paused,dead=false;
function loop(now){
  const dt=advancePlayback(now,S.t);
  if(dt>0){tick(dt);render();}
  raf=requestAnimationFrame(loop);
}
function run(){cancelAnimationFrame(raf);if(paused||dead||reduce)return;playbackLast=performance.now();raf=requestAnimationFrame(loop)}
function reset(i){
  step=i;cancelAnimationFrame(raf);
  if(S)S.pk.forEach(p=>p.el.remove());
  newSim();E.pk.style.opacity=1;
  SC.reset&&SC.reset();
  applyVis();
  SC.modes[i].enter&&SC.modes[i].enter();
}
function enter(i,target,beat=-1){
  reset(i);
  resetPlayback();
  if(beat>=0)target=activeBeats?.list[beat]?.t??target;
  const limit=target??(reduce?((SC.reduceAt||[])[i]||2):0);
  for(let t=0;t<limit;){const dt=Math.min(1/60,limit-t);tick(dt);t+=dt}
  render();run();
}
function build(){L=SC.layout(mq.matches);if(L.mobile)for(const k in L.f)if(L.f[k]<16.5)L.f[k]=16.5;/* 400 宽下最小字不低于 12px */svg.innerHTML='';E={};svg.setAttribute('viewBox',`0 0 ${L.W} ${L.H}`);SC.build();if(!E.pk)E.pk=el('g',{});
  svg.setAttribute('aria-label',ARIA[lang()==='en'?1:0]);if(opts.onLayout)opts.onLayout(L.W/L.H,L.mobile)}
function rebuild(){
  const position=paused&&true?(S.t):undefined,beat=settledIndex(position);
  build();enter(step,position,beat)}


/* ---------- KV Cache：提示词 → GPU（计算、显存里的 KV Cache 区与模型权重）→ 输出 ---------- */
const SC={
layout(mobile){
  if(!mobile){
    const W=960,H=476;
    return {mobile,W,H,pw:24,ph:18,gap:26,dr:7,qmax:4,f:{ttl:22,lbl:20,st:18,sm:17,note:16,big:34,lane:22},
      P:{x:24,y:64,w:264,h:76},Pt:{x:24,y:44},tok:{x0:46,dx:30,rows:[84,120],lane:100,exit:[{x:288,y:100}]},
      O:{x:756,y:64,w:184,h:76},Ot:{x:756,y:44},out:{x0:778,dx:32,per:5,rows:[84,120],lane:100},
      gpu:{x:324,y:20,w:392,h:436},gt:{x:344,y:48},K:{x:440,y:64,w:176,h:72},kl:{x:456},phase:{x:470,y:172,a:'start'},
      kv:{x:344,y:236,w:352,h:128},kvl:{x:360,y:250},lane1:266,lane2:312,rows:[288,336],sx0:410,sdx:36,trunk:384,rl:358,kvNote:{x:520,y:250},
      wt:{x:344,y:380,w:352,h:56},
      toK:[{x:288,y:100},{x:440,y:100}],kToO:[{x:616,y:100},{x:756,y:100}],
      chart:{x:739,ty:188,rows:[226,266,306,346],bx:825,bw:115,bh:14},
      cum:{x:744,ty:196,lab:[236,296],bar:[254,314],bx:744,bw:196,bh:14,note:{x:744,y:354,a:'start'}},
      race:{lanes:[150,346],sep:248,lab:{x:32,dy:-58},src:{x:40,w:76,h:48},st:{x:400,w:96,h:48},stDy:-40,dst:{x:690,w:80,h:48},
        kvb:{w:110,h:40,dy:58},cnt:{x:870,ly:-16,ny:22},note:{x:32,y:458}}};
  }
  const W=480,H=560;
  return {mobile,W,H,pw:22,ph:16,gap:24,dr:6,qmax:3,f:{ttl:19,lbl:17,st:16,sm:16,note:16,big:26,lane:19},
    P:{x:16,y:44,w:300,h:76},Pt:{x:16,y:28},tok:{x0:36,dx:28,rows:[64,100],lane:82,exit:[{x:290,y:82},{x:290,y:120}]},
    O:{x:332,y:44,w:132,h:76},Ot:{x:332,y:28},out:{x0:350,dx:30,per:4,rows:[64,100],lane:82},
    gpu:{x:16,y:132,w:448,h:300},gt:{x:30,y:156},K:{x:200,y:150,w:180,h:60},kl:{x:214},phase:{x:32,y:220,a:'start'},
    kv:{x:28,y:236,w:424,h:128},kvl:{x:44,y:250},lane1:266,lane2:312,rows:[288,336],sx0:104,sdx:40,trunk:72,rl:52,kvNote:{x:280,y:250},
    wt:{x:28,y:376,w:424,h:44},
    toK:[{x:290,y:120},{x:290,y:150}],kToO:[{x:380,y:180},{x:398,y:180},{x:398,y:120}],
    chart:{x:16,ty:456,rows:[480,502,524,546],bx:99,bw:351,bh:10},
    cum:{x:16,ty:452,lab:[486,518],bar:[486,518],lx:16,bx:167,bw:297,bh:10,note:{x:464,y:452,a:'end'}},
    race:{lanes:[150,380],sep:268,lab:{x:16,dy:-84},src:{x:16,w:56,h:40},st:{x:200,w:72,h:40},stDy:-36,dst:{x:398,w:60,h:40},
      kvb:{w:96,h:36,dy:44},cnt:{x:428,ly:44,ny:76},note:{x:16,y:516}}};
},
build(){
  const f=L.f,Kc=C(L.K);
  E.overview=buildOverview();
  const main=grp('2 3 5 6');
  // 提示词与输出
  rect(L.P,'blk',main);E.Pt=tx(L.Pt.x,L.Pt.y,'提示词',f.lbl,'ttl','start',main);
  rect(L.O,'blk',main);tx(L.Ot.x,L.Ot.y,'输出',f.lbl,'ttl','start',main);
  // GPU
  rect(L.gpu,'frame',main,22);tx(L.gt.x,L.gt.y,'GPU',f.ttl,'ttl','start',main);
  wire(L.toK,'wire',main);wire(L.kToO,'wire',main);
  line({x:Kc.x,y:L.K.y+L.K.h},{x:Kc.x,y:L.kv.y},'wire',main);
  E.K=rect(L.K,'blk',main);tx(L.kl.x,Kc.y,'计算',f.lbl,'lbl','start',main);
  E.phase=tx(L.phase.x,L.phase.y,'',f.st,'st',L.phase.a,main);
  // KV Cache 区：两条横向小道 + 左侧竖道 + 两排格子
  const kg=grp(null,main);E.kvG=kg;
  E.kv=rect(L.kv,'blk',kg);tx(L.kvl.x,L.kvl.y,'KV Cache',f.sm,'violet-t st','start',kg);
  const sx=c=>L.sx0+c*L.sdx,last=sx(7);
  const thin=(a,b)=>line(a,b,'thin',kg);
  thin({x:L.trunk,y:L.lane1},{x:last,y:L.lane1});thin({x:L.trunk,y:L.lane1},{x:L.trunk,y:L.lane2});thin({x:L.trunk,y:L.lane2},{x:last,y:L.lane2});
  for(let r=0;r<2;r++)for(let c=0;c<8;c++){thin({x:sx(c),y:r?L.lane2:L.lane1},{x:sx(c),y:L.rows[r]});
    el('rect',{x:sx(c)-L.pw/2-3,y:L.rows[r]-L.ph/2-3,width:L.pw+6,height:L.ph+6,rx:5,class:'ghost'},kg)}
  E.rowLab=[0,1].map(r=>tx(L.rl,L.rows[r],'',f.sm,'st violet-t','middle',kg));
  E.kvNote=tx(L.kvNote.x,L.kvNote.y,'',f.sm,'st rose-t','start',kg);
  rect(L.wt,'blk',main);tx(L.wt.x+L.wt.w/2,L.wt.y+L.wt.h/2,'模型权重',f.lbl,'ink2-t st','middle',main);
  // 第 5 步小图
  const ch=L.chart,cg=grp('5');tx(ch.x,ch.ty,'全注意力计算量',f.sm,'lbl','start',cg);
  E.chart=[4,8,12,16].map((n,i)=>{tx(ch.x,ch.rows[i],n+' 个 token',f.note,'ink3-t','start',cg);
    return bar(ch.bx,ch.rows[i]-ch.bh/2,ch.bw,ch.bh,cg)});
  // 第 3 步小图：跟着动画累计，用缓存只算新 token，不用缓存每步重算整段前缀
  const cu=L.cum,ug=grp('3');tx(cu.x,cu.ty,'累计 K/V 投影 token',f.sm,'lbl','start',ug);
  E.cum=[['假设每轮重算','rose'],['图中复用缓存','sage']].map(([name,c],i)=>{
    tx(L.mobile?cu.lx:cu.x,cu.lab[i],name,f.note,'ink2-t','start',ug);
    return bar(cu.bx,cu.bar[i]-cu.bh/2,cu.bw,cu.bh,ug,c)});
  tx(cu.note.x,cu.note.y,'示意，不代表实测数字',f.note,'ink3-t',cu.note.a,ug);
  /* 第 4 步：两条线 */
  const R=L.race,race=grp('4');E.race={};
  [['M','开头不同：整段预填充'],['H','开头相同：读缓存']].forEach(([k,name],j)=>{
    const y=R.lanes[j],o={};E.race[k]=o;
    tx(R.lab.x,y+R.lab.dy,name,f.lane,'lbl','start',race).style.fontWeight=700;
    line({x:R.src.x+R.src.w,y},{x:R.dst.x,y},'ln '+(j?'rdma':'tcp'),race);
    rect({x:R.src.x,y:y-R.src.h/2,w:R.src.w,h:R.src.h},'ep',race,10);tx(R.src.x+R.src.w/2,y,'请求',f.sm,'lbl','middle',race);
    rect({x:R.dst.x,y:y-R.dst.h/2,w:R.dst.w,h:R.dst.h},'ep',race,10);tx(R.dst.x+R.dst.w/2,y,'首 token',f.sm,'lbl','middle',race);
    o.stn=rect({x:R.st.x-R.st.w/2,y:y-R.st.h/2,w:R.st.w,h:R.st.h},'stn',race,10);
    tx(R.st.x,y+R.stDy,'预填充',f.sm,'ink2-t','middle',race);
    tx(R.cnt.x,y+R.cnt.ly,'已出首 token',f.note,'ink3-t','middle',race);
    o.n=tx(R.cnt.x,y+R.cnt.ny,'0',f.big,'num '+(j?'sage-t':'rose-t'),'middle',race);
    o.route=[P(R.src.x+R.src.w+L.pw/2-2,y),P(R.st.x,y,k),P(R.dst.x+4,y)];o.y=y;
  });
  {const y=R.lanes[1],kb={x:R.st.x-R.kvb.w/2,y:y+R.kvb.dy,w:R.kvb.w,h:R.kvb.h};
   line({x:R.st.x,y:kb.y},{x:R.st.x,y:y+R.st.h/2},'ln wire',race);rect(kb,'blk kvon',race,10);
   tx(R.st.x,kb.y+kb.h/2,'KV Cache',f.note,'violet-t st','middle',race);
   E.race.kvPath=[{x:R.st.x,y:kb.y+kb.h/2},{x:R.st.x,y:kb.y},{x:R.st.x,y}];}
  line({x:L.mobile?16:32,y:R.sep},{x:L.W-(L.mobile?16:32),y:R.sep},'sep',race);
  tx(R.note.x,R.note.y,'示意，不代表实测数字',f.note,'ink3-t','start',race);
  E.pk=el('g',{});
  // 路线
  const Kin={x:Kc.x,y:Kc.y};
  E.tokPt=i=>({x:L.tok.x0+(i%8)*L.tok.dx,y:L.tok.rows[i<8?0:1]});
  E.tokPath=i=>{const p=E.tokPt(i);return cat([p,{x:p.x,y:L.tok.lane}],L.tok.exit,L.toK,[Kin])};
  E.slot=(r,c)=>({x:sx(c),y:L.rows[r]});
  E.kvPath=(r,c)=>cat([Kin,{x:Kc.x,y:L.K.y+L.K.h},{x:Kc.x,y:L.kv.y},{x:Kc.x,y:L.lane1}],r?[{x:L.trunk,y:L.lane1},{x:L.trunk,y:L.lane2},{x:sx(c),y:L.lane2}]:[{x:sx(c),y:L.lane1}],[E.slot(r,c)]);
  E.outPt=k=>({x:L.out.x0+(k%L.out.per)*L.out.dx,y:L.out.rows[k<L.out.per?0:1]});
  E.outPath=k=>{const p=E.outPt(k);return cat([Kin],L.kToO,[{x:L.mobile?398:L.O.x,y:L.out.lane},{x:p.x,y:L.out.lane},p])};
},
reset(){E.K.setAttribute('class','blk');E.kv.setAttribute('class','blk');E.phase.textContent='';E.kvNote.textContent='';
  E.rowLab.forEach(t=>t.textContent='');E.Pt.textContent=T('提示词');E.chart.forEach(b=>setBar(b,0));E.cum.forEach(b=>setBar(b,0));
  ['M','H'].forEach(k=>{E.race[k].n.textContent='0'})},
vb(i){if(!L.mobile||i===0||i===4)return null;if(i===3)return [0,9,480,560];if(i===2)return [0,-14,480,560];return [0,-50,480,560]},
reduceAt:[11.1,4,6.2,7,14,10],

/* 播放条的分段：s 是这一段开始的秒数，t 是停在这一段时显示的画面（取动作落定的那一刻，不停在方块半路）。第 4 步两路一直在跑，不分段。 */

modes:[]
};
function phase(s,cls){
  E.phase.textContent=T(s);E.phase.setAttribute('class','st '+(cls||''));
  E.phase.setAttribute('x',L.phase.x);E.phase.setAttribute('y',L.phase.y);
  if(step===2&&!L.mobile&&s==='计算当前 token，读取历史 KV'){
    E.phase.textContent='';
    const lines=lang()==='en'?['Current token + ','cached KV']:['计算当前 token，','读取历史 KV'];
    lines.forEach((text,i)=>{const t=el('tspan',{x:L.gpu.x+20,y:L.phase.y+i*24},E.phase);t.textContent=text});
  }
}
function kCls(c){E.K.setAttribute('class','blk'+(c?' '+c:''))}
const cyc=(t,T)=>t>T-0.6?Math.max(0,(T-t)/0.5):t<0.3?t/0.3:1;
/* 提示词的 n 个 token 沿线进入计算框，随后淡出。 */
function tokens(n,t0,v){return [...Array(n)].map((_,i)=>{const p=pk();return {p,i,t0:t0+(n-1-i)*0.05,path:E.tokPath(i)}})}
function runTok(list,t,dur,from){list.forEach(o=>{const u=t-o.t0;o.p.a=(from!=null&&t<from)?0:u<dur?1:1-fade(u,dur,dur+0.25);if(t<o.t0)put(o.p,o.path[0]);else mv(o.p,o.path,t,o.t0,o.t0+dur)})}
/* Overview of a single illustrative decode iteration. A cache read sends
   copies to attention. The original per-position entries stay in their slots. */
function buildOverview(){
  const g=grp('1'),m=L.mobile,w=L.W;
  const left=m?20:96,right=w-left,mid=w/2;
  const top=m?72:56,boxW=m?176:230,boxH=64;
  const xIn=left+boxW/2,xOut=right-boxW/2;
  const modelY=m?208:169,modelH=m?91:82;
  const cacheY=m?382:313,cacheH=80;
  const modelLeft=m?44:208,modelW=w-2*modelLeft;
  const xs=[mid-(m?112:156),mid,mid+(m?112:156)];
  const inputRoute=[P(xIn,top+boxH),P(xIn,modelY-20),P(mid-56,modelY-20),P(mid-56,modelY)];
  const outputRoute=[P(mid+56,modelY),P(mid+56,modelY-20),P(xOut,modelY-20),P(xOut,top+boxH)];
  const feedback=[P(xOut,top),P(xOut,top-25),P(xIn,top-25),P(xIn,top)];
  const cachePaths=xs.map(x=>[P(x,modelY+modelH),P(x,cacheY+34)]);
  const text=(x,y,value,size,cls)=>tx(x,y,value,size,cls,'middle',g);
  function track(points,cls){return el('polyline',{points:points.map(p=>p.x+','+p.y).join(' '),class:'kv-route '+cls},g)}
  const inward=track(inputRoute,'input'),outward=track(outputRoute,'output'),back=track(feedback,'feedback');
  const tracks=cachePaths.map(p=>track(p,'cache'));
  const tips=xs.map(x=>el('path',{class:'kv-arrow'},g));
  const ioLabel=tx(left+6,cacheY-19,'',17,'violet-t st','start',g);

  rect({x:left,y:top,w:boxW,h:boxH},'blk',g,10);
  rect({x:right-boxW,y:top,w:boxW,h:boxH},'blk',g,10);
  text(xIn,top+16,F('模型输入','Model Input'),17,'ink3-t');
  text(xOut,top+16,F('已生成','Generated'),17,'ink3-t');
  const input=text(xIn,top+43,'',24,'ttl'),output=text(xOut,top+43,'',24,'sage-t st');
  rect({x:modelLeft,y:modelY,w:modelW,h:modelH},'blk',g,12);
  const stage=text(mid,modelY+26,'',22,'ttl');
  const work=text(mid,modelY+modelH-24,'',m?17:20,'ink2-t');
  rect({x:left,y:cacheY,w:right-left,h:cacheH},'blk kvon',g,12);
  text(mid,cacheY+17,F('一层的 KV Cache','KV Cache at One Layer'),17,'violet-t st');
  const words=['我','想','喝'];
  const slots=words.map((word,i)=>{
    const slot=el('g',{'data-position':word},g);
    const sw=m?104:146;
    rect({x:xs[i]-sw/2,y:cacheY+34,w:sw,h:34},'kv-slot',slot,6);
    tx(xs[i],cacheY+51,'KV('+word+')',18,'lbl','middle',slot);
    return slot;
  });
  text(mid,cacheY+cacheH+25,F('分词与输出均为示例','Illustrative Tokens and Outputs'),16,'ink3-t');
  const packet=el('circle',{r:7,class:'kv-pulse'},g);
  const copies=xs.map(()=>el('circle',{r:6,class:'kv-pulse kv-data'},g));
  function travel(node,path,time,start,end){
    const visible=time>=start&&time<end;
    node.style.opacity=visible?'1':'0';
    if(!visible)return;
    const pos=along({},path,sm((time-start)/(end-start)));
    node.setAttribute('cx',pos.x);node.setAttribute('cy',pos.y);
  }
  function draw(t){
    const decoded=t>=4.1;
    input.textContent=t>=4.9?'喝':(decoded?'…':'我　想');
    output.textContent=t>=10.8?'喝　茶':t>=3.45?'喝':'…';
    stage.textContent=decoded?F('解码','Decode'):F('预填充','Prefill');
    work.textContent=t<1.65?F('处理提示词「我 想」','Process the prompt 我 想'):
      t<2.65?F('保存提示词的 K、V','Store K and V for the prompt'):
      t<4.1?F('用最后位置的分数选出「喝」','Select 喝 from the final prompt logits'):
      t<5.6?F('把刚生成的「喝」作为输入','Feed the generated 喝 back in'):
      t<7.1?F('计算 Q(喝)、K(喝)、V(喝)','Compute Q(喝), K(喝), V(喝)'):
      t<9.65?F('Q(喝) 对可见 K/V 做注意力计算','Q(喝) attends to visible K/V'):
      F('后续层与输出层计算，选出「茶」','Remaining layers and output head select 茶');
    const occupied=[t>=2.28,t>=2.28,t>=6.48];
    slots.forEach((slot,i)=>{
      slot.style.visibility=occupied[i]?'visible':'hidden';
      slot.classList.toggle('reading',t>=7.1&&t<9.65);
    });
    inward.classList.toggle('active',t<1.65||t>=4.9&&t<5.6);
    outward.classList.toggle('active',t>=2.65&&t<4.1||t>=9.65);
    back.classList.toggle('active',t>=4.1&&t<5.6);
    const reading=t>=7.1&&t<9.65;
    const writing=t>=1.65&&t<2.65||t>=5.6&&t<7.1;
    ioLabel.textContent=reading?F('读取','Read'):writing?F('写入','Write'):'';
    tracks.forEach((line,i)=>{
      const active=reading||(i<2?t>=1.65&&t<2.65:t>=5.6&&t<7.1);
      line.classList.toggle('active',active);
      const x=xs[i],end=reading?modelY+modelH+2:cacheY-2,tail=end+(reading?9:-9);
      tips[i].setAttribute('d','M'+(x-5)+' '+tail+' L'+x+' '+end+' L'+(x+5)+' '+tail);
      tips[i].style.visibility=active?'visible':'hidden';
    });
    if(t<2.65)travel(packet,inputRoute,t,.25,1.35);
    else if(t<4.1)travel(packet,outputRoute,t,2.65,3.45);
    else if(t<4.9)travel(packet,feedback,t,4.1,4.9);
    else if(t<9.65)travel(packet,inputRoute,t,4.9,5.6);
    else travel(packet,outputRoute,t,9.9,10.8);
    copies.forEach((node,i)=>{
      if(t>=7.1){travel(node,rev(cachePaths[i]),t,7.22+i*.12,8.17+i*.12)}
      else if(i<2)travel(node,cachePaths[i],t,1.65,2.28);
      else travel(node,cachePaths[i],t,5.75,6.48);
    });
    g.dataset.phase=t<2.65?'prefill':t<4.1?'sample':t<7.1?'append':t<9.65?'read':'output';
  }
  return draw;
}

SC.modes[0]={render(){E.overview(S.t%12.4)}};
/* 2：按层缓存 token 的 K、V */
SC.modes[1]={enter(){const v=S.v;v.tk=tokens(8,0.3);v.kv=v.tk.map(o=>({p:pk('kv'),c:o.i,t0:o.t0+1.0,path:E.kvPath(0,o.i)}));E.kv.setAttribute('class','blk kvon')},
  pre(){const T=8,t=S.t%T,v=S.v;E.pk.style.opacity=cyc(t,T);runTok(v.tk,t,1.0);
    v.kv.forEach(o=>{o.p.a=t<o.t0?0:1;mv(o.p,o.path,t,o.t0,o.t0+1.1)});
    const pre=t>0.3&&t<2.6;kCls(pre?'ask':'');phase(pre||t<7.4?'按层缓存 token 的 K、V':'', 'violet-t')}};
/* 3：计算当前 token，读取历史 KV */
SC.modes[2]={enter(){const v=S.v;E.kv.setAttribute('class','blk kvon');
    E.Pt.textContent=T('当前输入 token');
    v.base=[...Array(8)].map((_,c)=>{const p=pk('kv');put(p,E.slot(0,c));p.a=1;return p});
    v.steps=[0,1,2,3].map(k=>{const t0=0.4+k*2.2,n=8+k;
      return {t0,input:{p:pk('out'),path:E.tokPath(k)},reads:[...Array(n)].map((_,j)=>({p:pk('kv'),t0:t0+j*0.03,path:rev(E.kvPath(j<8?0:1,j%8))})),
        out:{p:pk('out'),t0:t0+1.1,path:E.outPath(k)},nk:{p:pk('kv'),t0:t0+1.1,path:E.kvPath(1,k)}}})},
  pre(){const T=9.8,t=S.t%T,v=S.v;E.pk.style.opacity=cyc(t,T);
    v.steps.forEach(s=>{
      const u=t-s.t0;
      s.input.p.a=u<0?0:1-fade(u,0.9,1.05);
      mv(s.input.p,s.input.path,t,s.t0,s.t0+0.9);
      s.reads.forEach(o=>{const u=t-o.t0;o.p.a=u<0?0:u<0.9?1:1-fade(u,0.9,1.1);mv(o.p,o.path,t,o.t0,o.t0+0.9)});
      [s.out,s.nk].forEach(o=>{o.p.a=t<o.t0?0:1;mv(o.p,o.path,t,o.t0,o.t0+0.9)})});
    const busy=v.steps.some(s=>t>s.t0&&t<s.t0+1.2);kCls(busy?'ask':'');phase('计算当前 token，读取历史 KV','violet-t');
    /* 第 k 个新 token 出来时：不用缓存要重算 9+k 个位置，用缓存只算 1 个；按 4 步不用缓存的总量 42 归一 */
    let no=0,yes=0;v.steps.forEach((s,k)=>{const g=fade(t,s.t0+1.1,s.t0+1.5);no+=(9+k)*g;yes+=g});
    setBar(E.cum[0],no/42);setBar(E.cum[1],yes/42)}};
/* 4：开头相同就复用 */
SC.modes[3]={enter(){station('M',E.race.M.route,1.4,L.mobile?4:5,null,Math.max(0,L.race.st.w/2+L.pw/2+4-L.gap));station('H',E.race.H.route,0.45,L.mobile?4:5,null,Math.max(0,L.race.st.w/2+L.pw/2+4-L.gap));S.v.cyc=-1;S.v.kvs=[]},
  pre(dt){const v=S.v,T=10,c=Math.floor(S.t/T),t=S.t-c*T;
    if(c!==v.cyc){if(v.cyc>=0){S.pk.forEach(kill);S.pk=[];['M','H'].forEach(k=>{S.st[k].cur=null;S.st[k].q=[]})}v.cyc=c;S.cnt={M:0,H:0};v.spawnT=0;v.kvs=[];v.seen=new Set()}
    if(t<8.4){v.spawnT-=dt;if(v.spawnT<=0){v.spawnT+=0.8;['M','H'].forEach(k=>{if(canSpawn(E.race[k].route))flow(E.race[k].route,380,'',0.05)})}}
    const cur=S.st.H.cur;if(cur&&!v.seen.has(cur)){v.seen.add(cur);const p=pk('kv');v.kvs.push({p,t0:t})}
    v.kvs=v.kvs.filter(o=>{const u=t-o.t0;o.p.a=u<0.35?1:1-fade(u,0.35,0.45);mv(o.p,E.race.kvPath,u,0,0.35);if(u>0.45){kill(o.p);return false}return true});
    v.f=t>9.6?Math.max(0,(10-t)/0.4):t<0.4?t/0.4:1},
  arrive(p){S.cnt[p.pts===E.race.M.route?'M':'H']++},
  render(){const v=S.v;E.pk.style.opacity=v.f;['M','H'].forEach(k=>{const o=E.race[k];o.n.textContent=S.cnt[k]||0;o.n.style.opacity=v.f;o.stn.classList.toggle('on',k==='M'&&!!S.st.M.cur)})}};
/* 5：KV 容量与全注意力计算量 */
SC.modes[4]={enter(){const v=S.v;v.r=-1;v.items=[];E.kv.setAttribute('class','blk kvon')},
  pre(){const v=S.v,N=[4,8,12,16];
    const compute=0.9, len=3.45, total=N.length*len+1.6;
    const t=S.t%total,r=Math.floor(t/len),u=t-r*len;
    E.pk.style.opacity=cyc(t,total);
    if(r>=4){for(let i=0;i<4;i++)setBar(E.chart[i],N[i]*N[i]/256);v.items.forEach(o=>o.p.a=0);phase('','');kCls('');return}
    const n=N[r];
    if(r!==v.r){v.items.forEach(o=>kill(o.p));v.items=[];v.r=r;
      const tk=tokens(n,0.3);tk.forEach(o=>v.items.push(Object.assign(o,{kind:'tok'})));
      tk.forEach(o=>v.items.push({kind:'kv',p:pk('kv'),t0:o.t0+0.95,path:E.kvPath(o.i<8?0:1,o.i%8)}));
      v.items.push({kind:'out',p:pk('out'),t0:0.3+0.95+compute,path:E.outPath(0)})}
    v.items.forEach(o=>{if(o.kind==='tok'){const w=u-o.t0;o.p.a=w<0.95?1:1-fade(w,0.95,1.2);mv(o.p,o.path,u,o.t0,o.t0+0.95)}
      else{o.p.a=u<o.t0?0:1;mv(o.p,o.path,u,o.t0,o.t0+(o.kind==='kv'?0.9:0.8))}});
    const busy=u>0.3+0.5&&u<0.3+0.95+compute;kCls(busy?'ask':'');phase(busy?'预填充':'',busy?'slate-t':'');
    for(let i=0;i<4;i++){const doneAt=0.3+0.95+compute;setBar(E.chart[i],i<r?N[i]*N[i]/256:i===r&&u>doneAt?N[i]*N[i]/256*fade(u,doneAt,doneAt+0.4):0)}}};
/* 6：回收无活跃引用的前缀，缓存未命中时重算。 */
SC.modes[5]={enter(){const v=S.v;E.kv.setAttribute('class','blk kvon');
    const req=(name,t0,row)=>{const tk=tokens(8,t0);return {name,t0,row,tk,kv:tk.map(o=>({p:pk('kv'),t0:o.t0+0.95,path:E.kvPath(row,o.i)}))}};
    v.R=[req('A',0.3,0),req('B',2.7,1),req('C',5.1,0),req('A',8.0,1)]},
  pre(){const T=11.6,t=S.t%T,v=S.v;E.pk.style.opacity=cyc(t,T);E.kvNote.style.opacity=cyc(t,T);
    const cur=[...v.R].reverse().find(r=>t>=r.t0-0.2)||v.R[0];E.Pt.textContent=F('提示词 '+cur.name,'Prompt '+cur.name);
    v.R.forEach((r,ri)=>{runTok(r.tk,t,0.95,r.t0-0.25);
      const evictAt=ri===0?5.7:ri===1?8.4:99;
      r.kv.forEach(o=>{o.p.a=t<o.t0?0:1-fade(t,evictAt,evictAt+0.34);mv(o.p,o.path,t,o.t0,o.t0+0.9)})});
    E.rowLab[0].textContent=t>=6.05?'C':t>=1.25&&t<5.7?'A':'';
    E.rowLab[1].textContent=t>=8.95?'A':t>=3.65&&t<8.4?'B':'';
    const ev1=t>=5.1&&t<6.05,ev2=t>=8.4&&t<8.95,re=t>=7.75&&t<10.5;
    E.kvNote.textContent=t>=4.95&&t<5.1?F('A、B 可回收','A/B reclaimable'):
      t>=2.55&&t<4.95?F('A 可回收','A reclaimable'):
      t>=5.1&&t<8.4?F('B 可回收','B reclaimable'):'';
    kCls(re?'on':(t>0.3&&t<2.55)||(t>2.7&&t<4.95)||(t>5.1&&t<7.4)?'ask':'');
    phase(ev1?'回收 A':ev2?'回收 B':re?'A 未命中，重算':'',ev1||ev2||re?'rose-t':'')}};

mq.addEventListener('change',rebuild);
const onLang=()=>rebuild();document.addEventListener('ss-lang',onLang);
build();newSim();
const N=SC.modes.length;
const ctrl={
  beats(){return activeBeats},
  time(){return S.t},
  seek(t){if(Number.isFinite(t)&&t>=0)enter(step,t)},
  setRate(multiplier){if(Number.isFinite(multiplier)&&multiplier>0)playbackRate=.65*multiplier},
  show(i){enter(Math.max(0,Math.min(N-1,i)))},
  pause(){paused=true;cancelAnimationFrame(raf)},
  resume(){if(!paused)return;paused=false;run()},
  destroy(){dead=true;cancelAnimationFrame(raf);mq.removeEventListener('change',rebuild);document.removeEventListener('ss-lang',onLang);host.innerHTML='';host.classList.remove('an-kv')},
  ratio(){return L.W/L.H},
  step(){return step},
  sim(){return {step,t:S.t,lv:S.lv,cnt:S.cnt,n:S.pk.length,q:Object.fromEntries(Object.entries(S.st).map(([k,s])=>[k,s.q.length+(s.cur?1:0)]))}}
};
host.__anim=ctrl;
return ctrl;
}
window.SSAnim=window.SSAnim||{};
window.SSAnim['kv']={steps:6,mount:mount};
})();
