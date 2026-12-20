/* Small worked examples used by their respective topic pages. */
(function(){
  const SS=window.SS,L=SS.L;
  function cacheExample(box){
    const phases=[L('已缓存','Cached'),L('计算并追加','Compute and Append'),L('读取并输出','Attend and Output')];
    box.innerHTML='<h3>'+L('一次解码里的缓存','Cache During One Decode Step')+'</h3>'+
      '<p>'+L('示例把「我、想、喝」各当作一个 token。「喝」是上轮输出，也是本轮输入。','Here 我, 想 and 喝 each represent one illustrative token. The previous step emitted 喝, the input to this step.')+'</p>'+
      '<div class="example-choices"></div><div class="cache-sheet" aria-live="polite"></div>';
    const choices=box.querySelector('.example-choices'),sheet=box.querySelector('.cache-sheet');
    function select(k){
      Array.from(choices.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
      const rows=(k?['我','想','喝']:['我','想']).map((word,i)=>'<tr class="'+(i===2?'appended':'')+'"><th scope="row">'+word+'</th><td>K('+word+')</td><td>V('+word+')</td></tr>').join('');
      const notes=[L('这层缓存已有「我」和「想」的 K、V。','This layer has retained K and V for 我 and 想.'),
        L('为「喝」计算 Q、K、V。只把 K(喝) 和 V(喝) 追加到这一层的缓存。','Compute Q, K and V for 喝. Append K(喝) and V(喝) to this layer’s cache.'),
        L('Q(喝) 与可见的 K 计算权重，再对相应的 V 加权求和。模型后续计算后，本例预设下一 token 为「茶」。','Q(喝) scores the visible keys. The resulting weights combine their values. After subsequent model computations, the preset next token in this example is 茶.')];
      sheet.innerHTML='<table><caption>'+L('本层 KV Cache','KV Cache at This Layer')+'</caption><thead><tr><th>Token</th><th>Key</th><th>Value</th></tr></thead><tbody>'+rows+'</tbody></table><p>'+notes[k]+'</p>';
    }
    phases.forEach(function(label,i){
      const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>select(i);choices.append(b);
    });select(0);
  }

  SS.mountWorkedExample=function(id,art){
    if(id!=='kv')return;
    const box=document.createElement('aside');box.className='worked-example';
    art.querySelector('#step-3 .figbox').after(box);
    cacheExample(box);
  };
})();
