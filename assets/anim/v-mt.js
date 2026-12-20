/* 多租户：一套集群分给几家用户，数据路径、入口、上限和密钥各管各的：6 步动画（SVG，按时间写死的时间线，不依赖动画库）。
   接口同 assets/anim/rdma.js：
     var a = SSAnim['v-mt'].mount(容器元素, {paused:false, onLayout:function(宽高比, 是否手机版){}});
     a.show(i) 切到第 i 步（0 起）并从头播放；a.pause() / a.resume()；a.destroy()；a.ratio()；a.step()
   动画自己不带翻页控件和步骤说明，页面翻到哪一步就调 show(i)。
   宽度 640px 以下换成窄版排布；系统开了「减少动态效果」时每步只画一帧静态结果。
   画面文字有中英两套（EN 表，手机版放不下时用 ENM 表的短写法），跟着页面的 ss-lang 事件重画。
   样式在 assets/anim/v-mt.css，全部限定在 .ssa-v-mt 容器之内。 */
(function(){
var EN={"CNode 检查租户与来源 IP":"CNode checks tenant and source IP","租户 A QoS 队列":"Tenant A QoS queue","集群密钥服务":"Cluster key service","加密组 A · 密文":"Group A · ciphertext","加密组 B · 密文":"Group B · ciphertext","VMS · 租户 A":"VMS · Tenant A","租户 A 审计":"Tenant A audit","租户 B 审计":"Tenant B audit","租户 A 客户端":"Tenant A clients","租户 B 客户端":"Tenant B clients","其他网段":"Other subnet","租户 A 管理员":"Tenant A admin","VIP 池 A":"VIP pool A","VIP 池 B":"VIP pool B",
"CNode 1":"CNode 1","CNode 2":"CNode 2","CNode 3":"CNode 3","CNode 4":"CNode 4","共享的 DBox":"Shared DBoxes","租户 A":"Tenant A","租户 B":"Tenant B","默认租户":"Default tenant","/data":"/data","/logs":"/logs","审计记录":"Audit log",
"同名路径 /data，互不相通":"Same path /data, kept apart","每个租户有自己隔离的数据路径":"Each tenant has its own isolated data path",
"IP 在租户 A 的网段内：放行":"IP in tenant A's range: allowed","不在租户 A 的网段内：拒绝":"Not in tenant A's range: rejected","示例：VIP 池与来源 IP":"Example: VIP pool and source IP",
"VIP 池绑定指定 CNode 组":"VIP pools bind to CNode groups","数据仍在共享的 DBox 上":"The data stays on the shared DBoxes",
"租户 A 带宽限流":"Tenant A bandwidth throttling","上限":"Limit","示意，不代表实际限额":"Schematic; not a real limit",
"外部密钥管理（EKM）":"Key manager (EKM)","A 与 B 使用不同加密组":"A and B use distinct encryption groups","吊销 A 组密钥：A 的路径不可访问":"A group keys revoked: A paths blocked","内部密钥":"Internal key",
"租户 A 管理范围":"Tenant A admin scope","审计记录都存在默认租户":"All audit records go to the default tenant","VIP":"VIP",
"VAST 租户的数据路径、VIP 池、资源上限、加密组与审计":"VAST tenants: data paths, VIP pools, resource limits, encryption groups and audit"};
var ENM={"A 与 B 使用不同加密组":"Distinct encryption groups","租户 A 客户端":"Tenant A","租户 B 客户端":"Tenant B","租户 A 管理员":"A admin","外部密钥管理（EKM）":"EKM","IP 在租户 A 的网段内：放行":"In A's range: allowed","不在租户 A 的网段内：拒绝":"Not in A's range: rejected","示例：VIP 池与来源 IP":"Example: VIP pool and source IP","VIP 池绑定指定 CNode 组":"VIP pools bind to CNode groups","租户 A 带宽限流":"Tenant A bandwidth throttling","吊销 A 组密钥：A 的路径不可访问":"A group keys revoked: A paths blocked","租户 A 管理范围":"Tenant A admin scope","审计记录都存在默认租户":"Audit goes to default tenant","每个租户有自己隔离的数据路径":"Each tenant has its own data path","同名路径 /data，互不相通":"Same /data, kept apart","示意，不代表实际限额":"Schematic, not a real limit","数据仍在共享的 DBox 上":"Data stays on shared DBoxes","默认租户":"Default"};
var ARIA="VAST 租户的数据路径、VIP 池、资源上限、加密组与审计";
function lang(){return window.SS_LANG==='en'?'en':'zh'}
var NS='http://www.w3.org/2000/svg';
function mount(host,opts){
let playbackRate=.65,playbackLast=0,activeBeats=null;
let elapsed=0;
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
      return {T:4.4,list:[
        {s:.2,t:3.54,label:lang()==='en'?"Requests reach their own tenant directories":"请求抵达各自租户的目录"},
      ]};
    }
    case 1: {
      return {T:7,list:[
        {s:.2,t:3.24,label:lang()==='en'?"A request with a matching source IP is allowed":"匹配来源 IP 的请求获准"},
        {s:3.8,t:5.43,label:lang()==='en'?"The request from a different source is denied":"其他来源的请求被拒绝"},
      ]};
    }
    case 2: {
      return {T:3.6,list:[
        {s:.15,t:3.24,label:lang()==='en'?"Data reaches tenant directories through their assigned CNode groups":"数据沿绑定的 CNode 组抵达租户目录"},
      ]};
    }
    case 3: {
      return {T:9.5,list:[
        {s:.3,t:8.29,label:lang()==='en'?"Requests reach their tenants as the rate limiter drains":"限流队列放行，请求抵达各租户"},
      ]};
    }
    case 4: {
      return {T:9.5,list:[
        {s:.35,t:4.53,label:lang()==='en'?"Keys are assigned and authorized requests reach their directories":"配置密钥后，授权请求抵达各自目录"},
        {s:5.2,t:7.95,label:lang()==='en'?"Revoking one key group leaves the other tenant accessible":"撤销一组密钥后，另一租户仍可读写"},
      ]};
    }
    case 5: {
      return {T:7,list:[
        {s:.35,t:1.2,label:lang()==='en'?"The tenant administrator enters their own scope":"租户管理员进入自己的管理范围"},
        {s:1.6,t:4.97,label:lang()==='en'?"Audit entries from both paths reach the default tenant":"两边的审计记录都写入默认租户"},
      ]};
    }
    default: return null;
  }
}

opts=opts||{};
host.classList.add('ssa-v-mt');host.innerHTML='';
const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','ssa-scene');svg.setAttribute('role','img');host.appendChild(svg);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mq=matchMedia('(max-width: 640px)');
function T(s){if(lang()!=='en')return s;if(L&&L.mobile&&ENM[s]!==undefined)return ENM[s];return EN[s]!==undefined?EN[s]:s}
function el(tag,a,p){const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}
function tx(x,y,s,size,cls,anchor,p){const t=el('text',{x,y,'font-size':size,class:cls||''},p);if(anchor)t.setAttribute('text-anchor',anchor);t.textContent=T(s);return t}
function grp(show,p){const g=el('g',{class:'vis'},p);if(show)g.dataset.show=show;return g}
function box(r,p,cls,rx){return el('rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:rx==null?10:rx,class:cls||'box'},p)}
function poly(pts,cls,p){return el('path',{d:'M'+pts.map(q=>q.x+' '+q.y).join(' L'),class:'ln '+(cls||'')},p)}
const C=r=>({x:r.x+r.w/2,y:r.y+r.h/2});
const P=(x,y)=>({x,y});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function plen(pts){let s=0;for(let i=1;i<pts.length;i++)s+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);return s}
function at(pts,u){u=clamp(u,0,1);let d=u*plen(pts);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b.x-a.x,b.y-a.y);if(d<=l||i===pts.length-1){const k=l?Math.min(1,d/l):0;return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}}d-=l}return pts[pts.length-1]}
function cat(...ps){const o=[];ps.forEach(p=>p.forEach(q=>{const l=o[o.length-1];if(!l||l.x!==q.x||l.y!==q.y)o.push(q)}));return o}
let L=null,E,S,step=0,raf=0,paused=!!opts.paused,dead=false;
function pk(cls){const r=el('rect',{x:-L.pw/2,y:-L.ph/2,width:L.pw,height:L.ph,rx:4,class:'pkt '+(cls||'')},E.pk);const o={el:r};S.items.push(o);put(o,-99,-99,0);return o}
function dot(cls){const r=el('circle',{r:L.dr,cx:0,cy:0,class:'dot '+(cls||'')},E.pk);const o={el:r};S.items.push(o);put(o,-99,-99,0);return o}
function put(o,x,y,a){if(typeof x==='object'){a=y;y=x.y;x=x.x}o.el.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);o.el.style.opacity=a==null?1:a}
function run(o,pts,t,t0,dur,fo){fo=fo==null?0.3:fo;if(t<t0||t>t0+dur+fo){put(o,-99,-99,0);return -1}const u=(t-t0)/dur;if(u<=1){put(o,at(pts,u),1);return u}put(o,pts[pts.length-1],1-(t-t0-dur)/fo);return 1.5}
const dur=pts=>plen(pts)/L.sp;
/* ---------- 版式 ---------- */
function layout(mobile){
  if(!mobile)return {W:960,H:506,mobile:false,f:{lbl:20,sm:17,cap:18},pw:20,ph:15,dr:7,sp:300,cap:{x:944,y:14},bot:{x:480,y:482},
    cl:{A:{x:40,y:24,w:210,h:44},O:{x:375,y:24,w:210,h:44},B:{x:710,y:24,w:210,h:44}},
    vip:{A:{x:80,y:100,w:130,h:32},B:{x:750,y:100,w:130,h:32}},busY:154,
    cn:[110,280,680,850].map(x=>({x:x-75,y:176,w:150,h:42})),grpPad:10,
    fabY:262,fab:[35,925],store:{x:30,y:290,w:900,h:154},storeLbl:{x:46,y:306},audY:322,
    fold:{A:{x:60,y:334,w:270,h:96},D:{x:380,y:334,w:200,h:96},B:{x:630,y:334,w:270,h:96}},hdDy:18,ibDy:30,item:{dy:40,h:40},
    ekm:{x:370,y:456,w:220,h:40},ekmY:476};
  return {W:480,H:480,mobile:true,f:{lbl:17,sm:17,cap:17},pw:16,ph:12,dr:6,sp:220,cap:{x:470,y:12},bot:{x:240,y:452},
    cl:{A:{x:8,y:26,w:148,h:38},O:{x:166,y:26,w:148,h:38},B:{x:324,y:26,w:148,h:38}},
    vip:{A:{x:27,y:94,w:110,h:28},B:{x:343,y:94,w:110,h:28}},busY:138,
    cn:[62,174,306,418].map(x=>({x:x-50,y:152,w:100,h:36})),grpPad:6,
    fabY:226,fab:[8,472],store:{x:8,y:244,w:464,h:164},storeLbl:{x:20,y:258},audY:272,
    fold:{A:{x:16,y:284,w:148,h:110},D:{x:174,y:284,w:132,h:110},B:{x:316,y:284,w:148,h:110}},hdDy:16,ibDy:30,item:{dy:42,h:38},
    ekm:{x:150,y:422,w:180,h:34},ekmY:439};
}
const FX=f=>f.x+f.w/2;
/* 文件夹里的两个条目（默认租户只有一个） */
function items(k){const f=L.fold[k],n=k==='D'?1:2,pad=8,w=(f.w-pad*(n+1))/n;return Array.from({length:n},(_,i)=>({x:f.x+pad+i*(w+pad),y:f.y+L.item.dy,w,h:L.item.h}))}
function toFolder(k,j){const f=L.fold[k],it=items(k)[j],ib=f.y+L.ibDy;return [P(FX(f),f.y),P(FX(f),ib),P(C(it).x,ib),C(it)]}
function cnPath(i){const c=C(L.cn[i]);return [P(c.x,L.busY),P(c.x,c.y),P(c.x,L.fabY)]}
/* 客户端 k 经 VIP 池 v、CNode i 到文件夹 fk 的条目 j */
function route(k,v,i,fk,j){const c=L.cl[k],vp=L.vip[v],vx=C(vp).x;
  const head=k===v?[P(C(c).x,c.y+c.h),P(vx,vp.y)]:[P(C(c).x,c.y+c.h),P(C(c).x,(c.y+c.h+vp.y)/2),P(vx,(c.y+c.h+vp.y)/2),P(vx,vp.y)];
  return cat(head,[P(vx,vp.y+vp.h),P(vx,L.busY)],cnPath(i),[P(FX(L.fold[fk]),L.fabY)],toFolder(fk,j))}
/* ---------- 画面 ---------- */
function build(){
  L=layout(mq.matches);svg.innerHTML='';E={};svg.setAttribute('viewBox',`0 0 ${L.W} ${L.H}`);
  const f=L.f,g=grp(null);
  /* 存储区 */
  E.store=box(L.store,g,'box soft',14);tx(L.storeLbl.x,L.storeLbl.y,'共享的 DBox',f.sm,'ttl','start',g);
  E.fab=poly([P(L.fab[0],L.fabY),P(L.fab[1],L.fabY)],'',g);
  E.drop={};['A','D','B'].forEach(k=>{E.drop[k]=poly([P(FX(L.fold[k]),L.fabY),P(FX(L.fold[k]),L.fold[k].y)],'',g)});
  E.fold={};E.items={};
  [['A','租户 A'],['D','默认租户'],['B','租户 B']].forEach(([k,s])=>{const fr=L.fold[k],o={};o.g=el('g',{class:'fold'},g);
    o.ib=poly([P(Math.min(FX(fr),...items(k).map(r=>C(r).x)),fr.y+L.ibDy),P(Math.max(FX(fr),...items(k).map(r=>C(r).x)),fr.y+L.ibDy)],'thin',o.g);
    items(k).forEach(r=>poly([P(C(r).x,fr.y+L.ibDy),P(C(r).x,r.y)],'thin',o.g));
    o.r=box(fr,o.g,'box',10);tx(fr.x+12,fr.y+L.hdDy,s,f.sm,'ttl','start',o.g);
    o.it=items(k).map((r,j)=>{const b=box(r,o.g,'box item',6);tx(C(r).x,C(r).y,k==='D'?'审计记录':(j?'/logs':'/data'),f.sm,'lbl','middle',o.g);return b});
    E.fold[k]=o});
  E.keyD=tx(FX(L.fold.D)+10,L.audY,'',f.sm,'violet-t','start',g);
  /* CNode 与总线 */
  E.cnV=L.cn.map((r,i)=>poly(cnPath(i),'',g));
  const cx=L.cn.map(r=>C(r).x);
  E.busA=poly([P(cx[0],L.busY),P(cx[1],L.busY)],'',g);E.busM=poly([P(cx[1],L.busY),P(cx[2],L.busY)],'',g);E.busB=poly([P(cx[2],L.busY),P(cx[3],L.busY)],'',g);
  E.grp=[[0,1],[2,3]].map(([a,b])=>{const p=L.grpPad,r={x:L.cn[a].x-p,y:L.cn[a].y-p,w:L.cn[b].x+L.cn[b].w-L.cn[a].x+2*p,h:L.cn[a].h+2*p};return box(r,grp('3 4',g),'box grpf',12)});
  E.cn=L.cn.map((r,i)=>{const b=box(r,g,'box',8);
    tx(C(r).x,C(r).y,'CNode '+(i+1),f.lbl,'lbl b7','middle',g);return b});
  const nodeEnd=i=>P(C(L.cn[i]).x,L.cn[i].y+L.cn[i].h);
  E.audit=[1,2].map(i=>[nodeEnd(i),P(nodeEnd(i).x,L.audY),P(FX(L.fold.D),L.audY),...toFolder('D',0)]);
  E.audit.forEach(p=>poly(p.slice(0,4),'thin dash',grp('6',g)));
  /* VIP 池与客户端 */
  const clientEnd=k=>P(C(L.cl[k]).x,L.cl[k].y+L.cl[k].h);
  const nodePath=(k,i,y)=>[clientEnd(k),P(clientEnd(k).x,y),P(C(L.cn[i]).x,y),P(C(L.cn[i]).x,L.cn[i].y)];
  const toData=(i,k,j)=>[nodeEnd(i),P(nodeEnd(i).x,L.fabY),P(FX(L.fold[k]),L.fabY),...toFolder(k,j)];
  E.vip={};['A','B'].forEach(k=>{
    const r=L.vip[k],vg=grp(k==='A'?'1 3 4 5':'1 3 4 5 6',g);
    poly([clientEnd(k),P(C(r).x,r.y)],'',vg);poly([P(C(r).x,r.y+r.h),P(C(r).x,L.busY)],'',vg);
    E.vip[k]=box(r,vg,'box vipc',r.h/2);tx(C(r).x,C(r).y,'VIP 池 '+k,f.sm,'st slate-t','middle',vg);
  });
  const gGate=grp('2',g);
  E.gateA=nodePath('A',0,L.busY);
  E.gateO=nodePath('O',0,L.busY-30);
  [E.gateA,E.gateO,nodePath('B',3,L.busY)].forEach(p=>poly(p,'',gGate));
  [0,3].forEach((i,k)=>tx(C(L.cn[i]).x,L.cn[i].y-15,'VIP 池 '+'AB'[k],f.sm,'slate-t st','middle',gGate));
  E.dataA=toData(0,'A',0);
  const gO=grp('2 6',g);
  E.cl={};[['A','租户 A 客户端'],['O','其他网段'],['B','租户 B 客户端']].forEach(([k,s])=>{const r=L.cl[k],gg=k==='O'?gO:g;E.cl[k]={b:box(r,gg,'box',10),t:tx(C(r).x,C(r).y,s,f.lbl,'lbl','middle',gg)}});
  const q=L.cn[0], qy=L.fabY-13;
  E.qEntry=route('A','A',0,'A',0).slice(0,6).concat([C(q),nodeEnd(0),P(C(q).x,qy)]);
  E.qExit=[P(C(q).x,qy),...toData(0,'A',0).slice(1)];
  const qg=grp('4',g);
  poly([P(C(q).x,qy),P(C(q).x-48,qy)],'thin',qg);
  tx(C(q).x+16,qy,'租户 A QoS 队列',f.sm,'st rose-t','start',qg);
  const vms=L.vip.A, ga=grp('6',g);
  E.admin=[clientEnd('A'),P(C(vms).x,vms.y)];
  poly(E.admin,'',ga);box(vms,ga,'box',8);tx(C(vms).x,C(vms).y,'VMS · 租户 A',f.sm,'st slate-t','middle',ga);
  E.auditReq=nodePath('O',1,L.busY-18);
  poly(E.auditReq,'',ga);
  /* 叉号 */
  const xm=(c,a)=>{const g2=el('g',{class:'xm'},g);poly([P(c.x-a,c.y-a),P(c.x+a,c.y+a)],'xmark',g2);poly([P(c.x-a,c.y+a),P(c.x+a,c.y-a)],'xmark',g2);return g2};
  E.xVip=xm(P(L.cn[0].x+L.cn[0].w-10,L.cn[0].y+5),7);E.xFa=xm(C(L.fold.A),L.fold.A.h*0.3);
  /* 密钥（第 5 步） */
  const gK=grp('5',g), x=L.W/2, m=L.mobile;
  const ek={x:x-86,y:m?70:35,w:172,h:32}, ks={x:x-86,y:m?113:90,w:172,h:33};
  E.keyIn=[P(x,ek.y+ek.h),P(x,ks.y)];
  poly(E.keyIn,'thin',gK);
  E.keyOut=[1,2].map(i=>[P(x,ks.y+ks.h),P(x,L.busY+10),P(C(L.cn[i]).x,L.busY+10),P(C(L.cn[i]).x,L.cn[i].y)]);
  E.ekmL=E.keyOut.map(p=>poly(p,'thin',gK));
  [[ek,'外部密钥管理（EKM）'],[ks,'集群密钥服务']].forEach(([r,s])=>{box(r,gK,'box',8);tx(C(r).x,C(r).y,s,f.sm,'lbl','middle',gK)});
  ['A','B'].forEach((k,i)=>{
    const r=L.fold[k], y=r.y+r.h-9;
    poly([P(r.x+5,y),P(r.x+r.w-5,y)],'thin dash',gK);
    tx(C(r).x,r.y+r.h+16,i?'加密组 B · 密文':'加密组 A · 密文',f.sm,'violet-t st','middle',gK);
  });
  E.cap=tx(L.cap.x,L.cap.y+(L.mobile?0:0),'',f.cap,'st','end');
  E.bot=tx(L.bot.x,L.bot.y,'',f.sm,'ink2-t','middle');
  E.pk=el('g',{});
  svg.setAttribute('aria-label',T(ARIA));
  if(opts.onLayout)opts.onLayout(L.W/L.H,L.mobile);
}
function cap(s,c){E.cap.textContent=T(s);E.cap.setAttribute('class','st '+(c||''))}
function bot(s,c){E.bot.textContent=T(s);E.bot.setAttribute('class','st '+(c||'ink2-t'))}
function reset(){
  svg.querySelectorAll('.ln').forEach(l=>l.classList.remove('lit','dead','hot','vio'));
  svg.querySelectorAll('.box').forEach(d=>d.classList.remove('on','ok','dead','hot','key','w'));
  Object.values(E.fold).forEach(o=>o.g.classList.remove('dim'));
  [E.xVip,E.xFa].forEach(x=>x.style.opacity=0);
  E.busM.style.opacity=1;E.keyD.textContent='';E.cl.A.t.textContent=T('租户 A 客户端');E.cl.O.t.textContent=T('其他网段');cap('');bot('');
}
const M=[];
/* 1：数据路径隔离 */
M[0]={enter(){cap('同名路径 /data，互不相通','slate-t');bot('每个租户有自己隔离的数据路径');S.v.a=pk();S.v.b=pk('b')},
 frame(t){const u=t%4.4,ra=route('A','A',1,'A',0),rb=route('B','B',2,'B',0);
  const pa=run(S.v.a,ra,u,0.2,Math.min(dur(ra),3)),pb=run(S.v.b,rb,u,0.5,Math.min(dur(rb),3));
  E.fold.A.it[0].classList.toggle('w',pa>1);E.fold.B.it[0].classList.toggle('w',pb>1)}};
/* 2：按 VIP 池和客户端 IP 认出租户 */
M[1]={enter(){S.v.a=pk();S.v.o=pk('rej')},
 frame(t){const u=t%7,ra=cat(E.gateA,E.dataA);const pa=run(S.v.a,ra,u,0.2,Math.min(dur(ra),3));E.fold.A.it[0].classList.toggle('w',pa>1);
  const ro=E.gateO;
  run(S.v.o,ro,u,3.8,Math.min(dur(ro),1.6),0.6);
  const ok=u<3.6,rej=u>=3.8+Math.min(dur(ro),1.6);
  E.cn[0].classList.toggle('ok',ok&&u>0.5);E.cn[0].classList.toggle('hot',rej);E.xVip.style.opacity=rej?1:0;
  cap(u<3.6?'IP 在租户 A 的网段内：放行':'不在租户 A 的网段内：拒绝',u<3.6?'sage-t':'rose-t');bot('CNode 检查租户与来源 IP')}};
/* 3：VIP 池绑定 CNode 组 */
M[2]={enter(){E.busM.style.opacity=0;E.grp.forEach(g=>g.classList.add('on'));
  cap('VIP 池绑定指定 CNode 组','slate-t');bot('数据仍在共享的 DBox 上');S.v.a=pk();S.v.b=pk('b')},
 frame(t){const u=t%3.6,k=Math.floor(t/3.6)%2;
  const ra=route('A','A',k,'A',k),rb=route('B','B',2+k,'B',k);
  const pa=run(S.v.a,ra,u,0.15,Math.min(dur(ra),2.8));
  const pb=run(S.v.b,rb,u,0.4,Math.min(dur(rb),2.8));
  E.fold.A.it.forEach((item,j)=>item.classList.toggle('w',j===k&&pa>1));
  E.fold.B.it.forEach((item,j)=>item.classList.toggle('w',j===k&&pb>1))}};
/* 4：上限——多出的请求排队 */
const NA=7,GAP=0.95;
M[3]={enter(){E.busM.style.opacity=0;cap('租户 A 带宽限流','ochre-t');bot('示意，不代表实际限额','ink3-t');S.v.a=[];for(let k=0;k<NA;k++)S.v.a.push(pk());S.v.b=[pk('b'),pk('b'),pk('b')]},
 frame(t){const per=9.5,u=t%per, end=E.qEntry.at(-1), travel=1.0;
  const slots=L.mobile?16:18;
  for(let k=0;k<NA;k++){
    const o=S.v.a[k], start=0.3+k*0.28, arrived=start+travel, release=1.3+k*GAP;
    if(u<arrived){run(o,E.qEntry,u,start,travel,0);continue}
    if(u<release){
      const ahead=Array.from({length:k},(_,j)=>j).filter(j=>u<1.3+j*GAP).length;
      const x=end.x-(ahead%3)*slots;
      put(o,x,end.y-Math.floor(ahead/3)*slots,1);continue;
    }
    const p=run(o,E.qExit,u,release,1.25);if(p>1)E.fold.A.it[0].classList.add('w');
  }
  for(let k=0;k<3;k++){const rb=route('B','B',2+(k%2),'B',k%2);run(S.v.b[k],rb,u,0.3+k*GAP*2.2,Math.min(dur(rb),2.6))}
  E.grp.forEach(g=>g.classList.add('on'));E.cn[0].classList.toggle('hot',u>1.5&&u<1.3+(NA-1)*GAP)}};
/* 5：示例中两个租户选用不同加密组 */
M[4]={enter(){S.v.in=dot('v');S.v.k=[dot('v'),dot('v')];S.v.a=pk();S.v.b=pk('b')},
 frame(t){const u=t%9.5,rv=u>4.65;
  E.ekmL.forEach((l,i)=>{l.classList.toggle('vio',!(rv&&i===0));l.classList.toggle('hot',rv&&i===0)});
  run(S.v.in,E.keyIn,u,0.35,0.6,0.15);
  ['A','B'].forEach((k,i)=>{run(S.v.k[i],E.keyOut[i],u,1.0+i*0.24,0.9,0.1);
    E.fold[k].r.classList.toggle('key',u>1.6&&!(rv&&k==='A'))});
  E.fold.A.r.classList.toggle('hot',rv);E.fold.A.g.classList.toggle('dim',rv);E.xFa.style.opacity=rv?1:0;
  const ra=route('A','A',1,'A',0),rb=route('B','B',2,'B',1);
  if(!rv){const pa=run(S.v.a,ra,u,1.8,Math.min(dur(ra),2.4));E.fold.A.it[0].classList.toggle('w',pa>1)}
  else{const cut=ra.slice(0,ra.length-3);run(S.v.a,cut,u,5.2,Math.min(dur(cut),2.2),0.5)}
  const pb=run(S.v.b,rb,u,rv?5.5:2.1,Math.min(dur(rb),2.4));E.fold.B.it[1].classList.toggle('w',pb>1);
  cap(rv?'吊销 A 组密钥：A 的路径不可访问':'A 与 B 使用不同加密组',rv?'rose-t':'violet-t')}};
/* 6：租户管理员只看自己的；审计记录统一存在默认租户 */
M[5]={enter(){E.cl.A.t.textContent=T('租户 A 管理员');E.cl.O.t.textContent=T('租户 A 客户端');
  S.v.admin=dot('v');S.v.req=[pk(),pk('b')];S.v.d=[dot('v'),dot('o')]},
 frame(t){const u=t%7;
  run(S.v.admin,E.admin,u,0.35,0.8,0.3);
  const a=E.auditReq,b=route('B','B',2,'B',1).slice(0,7);
  run(S.v.req[0],a,u,1.6,1.05,0.13);run(S.v.req[1],b,u,2.3,1.25,0.13);
  S.v.d.forEach((o,i)=>run(o,E.audit[i],u,2.7+i*0.95,1.25,0.3));
  E.fold.D.it[0].classList.toggle('w',u>=3.95);
  bot(u<2.7?'':u<3.65?'租户 A 审计':u<4.95?'租户 B 审计':'审计记录都存在默认租户','violet-t');
  cap(u<1.6?'租户 A 管理范围':'','slate-t')}};
/* ---------- 引擎 ---------- */
function applyVis(){svg.setAttribute('data-step',step+1);svg.querySelectorAll('[data-show]').forEach(g=>g.classList.toggle('hid',!g.dataset.show.split(' ').includes(String(step+1))))}
function newSim(){if(S)S.items.forEach(o=>o.el.remove());S={items:[],v:{}}}

function loop(now){
  const dt=advancePlayback(now,elapsed);
  if(dt>0){elapsed+=dt;const t=elapsed;M[step].frame(t)}
  raf=requestAnimationFrame(loop);
}
function go(){cancelAnimationFrame(raf);if(paused||dead||reduce)return;playbackLast=performance.now();raf=requestAnimationFrame(loop)}
const STILL=[3.4,5.6,2.4,4.2,6.2,4.2];
function enter(i,target,beat=-1){step=i;cancelAnimationFrame(raf);newSim();reset();applyVis();M[i].enter();
  resetPlayback();
  if(beat>=0)target=activeBeats?.list[beat]?.t??target;elapsed=target??(reduce?STILL[i]:0);
  M[i].frame(elapsed);go()}
function rebuild(){
  const position=paused&&true?(elapsed):undefined,beat=settledIndex(position);
  build();enter(step,position,beat)}
mq.addEventListener('change',rebuild);
const onLang=()=>rebuild();document.addEventListener('ss-lang',onLang);
build();enter(0);
const ctrl={
  beats(){return activeBeats},
  time(){return elapsed},
  seek(t){if(Number.isFinite(t)&&t>=0)enter(step,t)},
  setRate(multiplier){if(Number.isFinite(multiplier)&&multiplier>0)playbackRate=.65*multiplier},
  show(i){enter(Math.max(0,Math.min(M.length-1,i)))},
  pause(){if(paused)return;paused=true;cancelAnimationFrame(raf)},
  resume(){if(!paused)return;paused=false;go()},
  destroy(){dead=true;cancelAnimationFrame(raf);mq.removeEventListener('change',rebuild);document.removeEventListener('ss-lang',onLang);host.innerHTML='';host.classList.remove('ssa-v-mt')},
  ratio(){return L.W/L.H},
  step(){return step}
};
host.__anim=ctrl;
return ctrl;
}
window.SSAnim=window.SSAnim||{};
window.SSAnim['v-mt']={steps:6,mount:mount};
})();
