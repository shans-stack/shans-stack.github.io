/* Agent fundamentals, with one worked example of a tool-use loop. */
(function(){
  const L=(zh,en)=>window.SS.lang()==='en'?en:zh;
  const settings={far:true};
  const labels={
    goal:['明确用户要达成的目标','Identify the user’s goal'],choose:['模型选择下一步','The model chooses the next action'],act:['运行程序调用工具','The runtime invokes the tool'],observe:['把结果带回模型','Return the observation to the model'],
    retrieve:['检索所缺的信息','Retrieve missing information'],compare:['计算和检查约束','Compute and check constraints'],create:['生成可用的成果','Produce a usable artifact'],execute:['在授权范围内执行动作','Act within granted permissions'],
    schema:['读取工具说明','Read the tool definition'],request:['模型提出带参数的调用','The model proposes a call with arguments'],dispatch:['运行程序检查并执行','The runtime validates and dispatches'],response:['把返回值加入任务上下文','Add the result to task context'],
    area:['模型选择酒店查询','Select hotel search'],offer:['运行程序返回候选位置','Return the candidate location'],route:['模型用返回的位置提出路线查询','Use the returned location in a route request'],
    retry:['结果超出约束，换一个候选','Constraint missed: try another candidate'],again:['核对新候选的路线','Check the new candidate’s route'],accept:['结果满足目标，保留候选','The result fits the goal; keep it'],
    more:['缺少证据时继续查询','Continue when evidence is missing'],answer:['条件满足时交付成果','Deliver when the goal is met'],stop:['权限或预算不足时说明缺口','Report gaps when access or budget runs out']
  };
  const areas={central:['中心区','Central area'],green:['公园区','Park area'],arts:['艺术区','Arts area']};
  const word=(dict,key)=>L(...dict[key]);
  const headings=[['目标、行动与反馈','Goal, Action and Feedback'],['Agent 能做什么？','What Can an Agent Do?'],['一次工具调用','One Tool Call'],['举例：Travel Agent','Example: Travel Agent'],['何时继续，何时结束？','When to Continue or Stop']];
  const seqs=[['goal','choose','act','observe'],['retrieve','compare','create','execute'],['schema','request','dispatch','response'],[],['more','answer','stop']];
  const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(i===3?'M3 19V8 M3 15h18v4 M6 12V8h4v4 M13 12V8h6v4':'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14')+'"/></svg>';
  function mount(host,{paused=false,onLayout}={}){
    const small=matchMedia('(max-width:640px)'),motion=matchMedia('(prefers-reduced-motion:reduce)');
    const root=document.createElement('div');root.className='ta-root';root.setAttribute('role','group');
    const header=document.createElement('div');header.className='ta-heading';
    const content=document.createElement('div');content.className='ta-graphic';
    const foot=document.createElement('div');foot.className='ta-foot';
    const note=document.createElement('small');
    const options=document.createElement('div');options.className='ta-options';
    const inspect=document.createElement('button');inspect.type='button';inspect.className='ta-inspect';inspect.setAttribute('aria-haspopup','dialog');
    foot.append(note,options,inspect);root.append(header,content,foot);
    const dialog=document.createElement('dialog');dialog.className='trip-dialog';
    const close=document.createElement('button');close.type='button';close.className='trip-close';close.onclick=()=>dialog.close();
    const title=document.createElement('h3'),body=document.createElement('div');dialog.append(close,title,body);host.replaceChildren(root,dialog);
    let scene=0,elapsed=0,last=null,raf=0,rate=1,result,frames,spec,period,shown='',visibleCalls=[],flight=null;
    const clock=window.SS.beatClock(),ratio=()=>small.matches?400/560:920/430;
    function history(key){
      if(scene!==3)return [];
      const counts={area:3,offer:4,route:5,retry:6,again:7,accept:result.calls.length-1};
      return result.calls.slice(0,counts[key]);
    }
    function stepsView(rows,i){
      return '<ol class="ta-work">'+rows.map(([title,detail],j)=>'<li class="'+(j<i?'past':j===i?'now':'later')+'"><i></i><div><b>'+title+'</b><span>'+detail+'</span></div></li>').join('')+'</ol>';
    }
    function goal(i){
      const roles=[L('用户目标','User goal'),L('模型','Model'),L('运行程序与工具','Runtime and tool'),L('新观察','Observation')];
      const captions=[L('用户给出要完成的任务与限制。','The user supplies a goal and constraints.'),
        L('模型依据目标和已有信息，选择回答、补问或调用工具。','The model uses the goal and context to answer, clarify or request a tool.'),
        L('运行程序核对请求，获准后让工具执行具体操作。','The runtime checks the request and dispatches an authorized operation.'),
        L('结果回到模型。证据不够，带着新信息再决定下一步。','The result returns to the model. If evidence is missing, it chooses another action.')];
      return '<div class="ta-cycle">'+roles.map((role,j)=>'<div class="'+(i===j?'active':'')+'"><i></i><b>'+role+'</b></div>').join('')+'</div><div class="ta-feedback '+(i===3?'active':'')+'">'+L('返回模型，进入下一轮决策','Return to the model for the next decision')+'</div><p class="ta-decision">'+captions[i]+'</p>';
    }
    function plan(i){
      return stepsView([
        [L('查资料','Retrieve'),L('搜索文档、数据库或外部服务，取回有出处的信息。','Search documents, databases or services for sourced information.')],
        [L('做判断','Evaluate'),L('调用计算工具比较候选，检验是否满足条件。','Use calculations to compare options and check constraints.')],
        [L('生成成果','Create'),L('把证据整理成答复、报告、代码或计划。','Turn evidence into an answer, report, code or plan.')],
        [L('执行操作','Act'),L('通过获准的工具改动系统；需要审批时先等用户决定。','Use authorized tools to change a system; wait for approval when required.')]
      ],i);
    }
    function toolbox(i){
      const exchanges=[
        [L('应用 → 模型','Application → Model'),L('可用工具','Available tool'),'search(query)',L('说明包括用途、参数和返回格式。','The definition supplies purpose, arguments and result format.')],
        [L('模型 → 运行程序','Model → Runtime'),L('调用请求','Tool request'),'search({query: "topic"})',L('模型给出工具名与参数，此时尚未执行。','The model supplies a tool name and arguments. Execution is still pending.')],
        [L('运行程序 → 工具','Runtime → Tool'),L('检查并执行','Validate and dispatch'),'search({query: "topic"})',L('检查参数和权限。通过后分派调用，失败则返回错误。','Check arguments and permission. Dispatch on success or return an error.')],
        [L('工具 → 运行程序 → 模型','Tool → Runtime → Model'),L('工具结果','Tool result'),'{items: […], source: …}',L('运行程序保留结果来源，把数据交给模型判断下一步。','The runtime keeps the source and returns the data for the next decision.')]
      ];
      const [who,what,value,why]=exchanges[i];
      return '<div class="ta-message"><small>'+who+'</small><h4>'+what+'</h4><code>'+value+'</code></div><p class="ta-decision">'+why+'</p>';
    }
    function chain(key){
      const second=key==='retry'||key==='again'||key==='accept'&&result.candidates.length>1;
      const c=result.candidates[second?1:0],id=c.hotel.hotel;
      const hasHotel=key!=='area',hasRoute=['route','again','accept'].includes(key);
      const location=L('位置 ','Location ')+id;
      const place=word(areas,c.hotel.area);
      const next=key==='area'?L('从主要活动片区开始找住宿','Start the search in an activity area'):
        key==='offer'?L('运行程序把位置交回模型，模型把它填入地图调用。','The runtime returns the location; the model uses it in the Maps request.'):
        key==='retry'?L('上一候选超过通勤偏好，改查另一片区','The first commute is too long; try another area'):
        key==='accept'?L('通勤在偏好范围内，加入草案','The commute fits; add the hotel to the draft'):
        L('最长单程 ','Longest commute: ')+Math.max(...c.commutes)+L(' 分钟；偏好上限 ',' min · preference: up to ')+result.prefs.maxCommute+L(' 分钟。',' min.');
      const list=c.commutes.join(' / ')+' min';
      return '<div class="ta-pair"><div class="ta-service">'+icon(3)+'<h4>'+L('酒店搜索','Hotel Search')+'</h4><small>'+L('输入','Input')+'</small><p>'+place+' · '+L('日期 · 预算','dates · budget')+'</p><small>'+L('返回','Returns')+'</small><p class="ta-value">'+(hasHotel?L('候选 ','Hotel ')+id+' · '+c.hotel.nightly+L(' / 晚',' / night')+'<br><span class="ta-location">'+location+'</span>':'…')+'</p></div>'+
        '<div class="ta-transfer" aria-hidden="true"><i></i><em>›</em></div>'+
        '<div class="ta-service">'+icon(1)+'<h4>'+L('地图路线','Map Routes')+'</h4><small>'+L('输入','Input')+'</small><p>'+('<span class="ta-origin">'+(hasRoute?location:'…')+'</span> → '+L('每天的首站','daily first stops'))+'</p><small>'+L('返回','Returns')+'</small><p class="ta-value">'+(hasRoute?list:'…')+'</p></div></div>'+
        '<p class="ta-decision">'+next+'</p>';
    }
    function outcomes(i){
      const branches=[
        [L('还缺信息','Evidence missing'),L('继续查询或补问','Query again or clarify')],
        [L('目标已满足','Goal met'),L('交付成果并说明依据','Deliver with the evidence')],
        [L('权限或预算受限','Access or budget limit'),L('停下，说明已完成与待定项','Stop and report the gaps')]
      ];
      return '<div class="ta-branch"><b>'+L('评估当前状态','Assess the current state')+'</b><ul>'+branches.map(([condition,action],j)=>'<li class="'+(i===j?'selected':'')+'"><small>'+condition+'</small><span>'+action+'</span></li>').join('')+'</ul></div>';
    }
    function draw(i,progress,settled){
      const key=frames[i].key,mark=i+'/'+settled;
      if(mark!==shown){
        shown=mark;
        const index=settled?i:Math.max(0,i-1),display=frames[index].key;
        content.innerHTML=[goal,plan,toolbox,()=>chain(display),outcomes][scene](index);
        flight=null;
        if(scene===3&&(key==='route'||key==='again')&&!settled){
          const pair=content.querySelector('.ta-pair'),source=pair.querySelector('.ta-location'),target=pair.querySelector('.ta-origin');
          const chip=document.createElement('span');chip.className='ta-address';chip.setAttribute('aria-hidden','true');chip.textContent=source.textContent;
          pair.append(chip);
          const base=pair.getBoundingClientRect(),a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
          flight={chip,fromX:a.left-base.left,fromY:a.top-base.top,dx:b.left-a.left,dy:b.top-a.top};
        }
        visibleCalls=history(display);
        inspect.hidden=!visibleCalls.length;
        inspect.textContent=L('查看调用','View calls')+' ('+visibleCalls.length+')';
        root.dataset.phase=display;
      }
      if(flight){
        const u=progress*progress*(3-2*progress),{chip,fromX,fromY,dx,dy}=flight;
        chip.style.transform='translate('+(fromX+dx*u)+'px,'+(fromY+dy*u)+'px)';
      }
      content.style.setProperty('--move',String(progress));
      content.classList.toggle('handoff',scene===3&&(key==='route'||key==='again')&&!settled);
    }
    function paint(){
      const t=elapsed%period;let i=frames.findLastIndex(f=>t>=f.s);if(i<0)i=0;
      const f=frames[i],u=Math.min(1,Math.max(0,(t-f.s)/(f.t-f.s)));
      draw(i,u,u>=1);
    }
    function reset(){
      result=scene===3?window.SSAnimData.trip.run(settings):null;
      const keys=scene===3?['area','offer','route',...(result.candidates.length>1?['retry','again']:[]),'accept']:seqs[scene];
      let at=0;frames=keys.map(key=>{const f={key,s:at,t:at+(key==='route'||key==='again'?1.35:.52)};at=f.t+1.02;return f});
      period=at+.7;spec={T:period,list:frames.map(f=>({s:f.s,t:f.t+.06,label:word(labels,f.key)}))};
      root.classList.toggle('ta-concept',scene!==3);
      header.textContent=L(...headings[scene]);note.textContent=scene===3?L('旅行规划示例 · 离线数据','Travel example · offline data'):'';
      close.textContent=L('关闭','Close');title.textContent=L('本次示例的工具调用','Tool Calls in This Example');dialog.setAttribute('aria-label',title.textContent);
      options.replaceChildren();options.hidden=scene!==3;
      if(scene===3){
        const names=[[L('合适','Fits'),false],[L('太远','Too far'),true]];
        const caption=document.createElement('span');caption.textContent=L('首选通勤','First commute');options.append(caption);
        for(const [name,value] of names){const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-pressed',String(settings.far===value));
          b.onclick=e=>{e.stopPropagation();settings.far=value;document.dispatchEvent(new Event('ss-trip-settings'))};options.append(b)}
      }
      elapsed=motion.matches?spec.list.at(-1).t:0;clock.reset();last=null;shown='';paint();onLayout?.(ratio(),small.matches);
    }
    function seek(t){if(Number.isFinite(t)){elapsed=Math.max(0,t)%period;last=null;clock.reset();shown='';paint()}}
    function changed(){reset();const k=scene===3?frames.findIndex(f=>f.key==='route'):frames.length-1;seek(spec.list[k].t);host.__bar?.refresh(k)}
    function tick(now){const dt=Math.min(.06,Math.max(0,(now-(last??now))/1000));last=now;elapsed+=clock.advance(elapsed%period,dt*.65*rate,spec);paint();raf=requestAnimationFrame(tick)}
    function stop(){cancelAnimationFrame(raf);raf=0;last=null}
    function run(){if(!raf&&!paused&&!dialog.open&&!motion.matches)raf=requestAnimationFrame(tick)}
    function showCalls(){
      body.replaceChildren();visibleCalls.forEach((c,i)=>{const d=document.createElement('details'),s=document.createElement('summary');d.open=i===visibleCalls.length-1;s.textContent=c.tool;d.append(s);
        for(const [name,data] of [[L('输入','Input'),c.input],[L('返回','Returns'),c.output]]){const h=document.createElement('strong'),pre=document.createElement('pre');h.textContent=name;pre.textContent=JSON.stringify(data,null,2);d.append(h,pre)}body.append(d)});
    }
    inspect.onclick=e=>{e.stopPropagation();stop();showCalls();dialog.showModal()};dialog.onclick=e=>e.stopPropagation();dialog.onclose=()=>{if(root.isConnected)run()};
    function resize(){onLayout?.(ratio(),small.matches)}
    function changeMotion(){stop();reset();run()}
    function language(){const t=elapsed;reset();seek(t)}
    document.addEventListener('ss-trip-settings',changed);document.addEventListener('ss-lang',language);small.addEventListener('change',resize);motion.addEventListener('change',changeMotion);
    reset();run();
    return host.__anim={show(i){scene=Math.max(0,Math.min(4,i));reset()},pause(){paused=true;stop()},resume(){paused=false;run()},
      destroy(){stop();document.removeEventListener('ss-trip-settings',changed);document.removeEventListener('ss-lang',language);small.removeEventListener('change',resize);motion.removeEventListener('change',changeMotion);host.replaceChildren();delete host.__anim},
      ratio,step:()=>scene,time:()=>elapsed%period,beats:()=>spec,seek,setRate(r){if(Number.isFinite(r)&&r>0)rate=r}};
  }
  (window.SSAnim||={}).agent={steps:5,mount};
})();
