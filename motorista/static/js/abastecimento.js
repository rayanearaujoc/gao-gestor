/* ============================================================
   GAO — abastecimento.js
   Sheet único de "Registrar abastecimento", usado na página
   Abastecimentos e na pergunta do check-out.
   GAO_ABAST.open({entry, onSave, onDelete, onClose})
   Os lançamentos ficam no navegador (protótipo, sem back-end).
   ============================================================ */
(function(){
  var KEY='gao_abast6', TODAY='2026-10-26';
  var VEICULOS=['Iveco Daily','VW Delivery 9.170','Mercedes Accelo','Hyundai HR','Ford Cargo 816','Renault Master'];
  var TIPOS=['Diesel','Gasolina','Etanol'];
  var SEED=[
    {id:'s1',km:151240,d:'2026-10-24',veh:'Iveco Daily',tipo:'Diesel',valor:318.40,lit:51.4,rc:1},
    {id:'s2',km:150610,d:'2026-10-20',veh:'Iveco Daily',tipo:'Diesel',valor:296.80,lit:48.0,rc:1},
    {id:'s3',km:150020,d:'2026-10-15',veh:'Iveco Daily',tipo:'Diesel',valor:341.20,lit:55.0,rc:2},
    {id:'s4',km:149350,d:'2026-10-09',veh:'Iveco Daily',tipo:'Diesel',valor:287.60,lit:46.4,rc:1},
    {id:'s5',km:148790,d:'2026-10-03',veh:'Iveco Daily',tipo:'Diesel',valor:304.50,lit:49.0,rc:1}
  ];
  var fotos={};   /* id -> [dataURL]; só na sessão (não cabe no localStorage) */

  function read(){ var a=null; try{ a=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){} if(!a){ a=SEED.slice(); write(a); } return a; }
  function write(a){ try{ localStorage.setItem(KEY,JSON.stringify(a)); }catch(e){} }
  function sorted(a){ return a.slice().sort(function(x,y){ return x.d<y.d?1:(x.d>y.d?-1:0); }); }
  function brl(n){ return 'R$ '+Number(n).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}); }
  function lit(n){ return Number(n).toLocaleString('pt-BR',{minimumFractionDigits:0,maximumFractionDigits:2})+' L'; }
  function dmy(s){ var p=s.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; }
  /* veículo da viagem: o motorista já escolheu no início (gao_veiculo); o abastecimento feito no check-out usa esse veículo, sem pedir de novo */
  function veiculoPadrao(){ try{ var v=window.GAO&&GAO.load&&(GAO.load('gao_veiculo')||GAO.load('gao_vehicle')); if(v&&(v.model||v.plate)) return v.model||v.plate; }catch(e){} return 'Iveco Daily'; }

  var IC_X='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  var IC_RM='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  var IC_REC='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l3-2 3 2 3-2 3 2 3-2V2l-3 2-3-2-3 2-3-2-3 2z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>';
  var IC_FUEL='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h12"/><path d="M4 9h10"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/></svg>';
  var IC_CAM='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>';

  var wrap, st={};

  function dom(){
    if(wrap) return;
    wrap=document.createElement('div'); wrap.className='sheet-wrap'; wrap.id='abWrap';
    wrap.innerHTML=
      '<div class="sheet ab-sheet">'
      +'<div class="ab-head"><div class="sheet-top"><div class="ico">'+IC_FUEL+'</div><button class="sheet-x" id="abClose" type="button" aria-label="Fechar">'+IC_X+'</button></div>'
      +'<h2 id="abTitle">Registrar abastecimento</h2><p class="sub" id="abSub">Fotografe o recibo e confira os dados</p></div>'
      +'<div class="ab-body">'
      +'<p class="in-label" style="margin-top:4px">Foto do recibo <span class="req-tag">(obrigatória)</span></p>'
      +'<input type="file" accept="image/*" multiple id="abFile" hidden>'
      +'<div class="photo-grid" id="abGrid"></div>'
      +'<button type="button" class="photo-big" id="abBig"><span class="ph-ic">'+IC_CAM+'</span><span class="pt">Tirar ou adicionar foto</span><span class="ps">fotografe o recibo do abastecimento</span></button>'
      +'<button type="button" class="photo-add" id="abMore" hidden><i data-lucide="plus"></i> Adicionar outra foto</button>'
      +'<div class="ab-two field-gap">'
      +  '<div><p class="in-label">Valor (R$) <span class="req">*</span></p><input class="txt" id="abValor" inputmode="numeric" placeholder="0,00" autocomplete="off"></div>'
      +  '<div><p class="in-label">Litros <span class="req">*</span></p><input class="txt" id="abLit" inputmode="decimal" placeholder="0" autocomplete="off"></div>'
      +'</div>'
      +'<p class="in-label field-gap">Combustível <span class="req">*</span></p>'
      +'<select class="sup-select" id="abTipo"><option value="" disabled selected>Selecione o combustível</option>'+TIPOS.map(function(t){ return '<option>'+t+'</option>'; }).join('')+'</select>'
      +'<p class="in-label field-gap" id="abVehL">Veículo <span class="req">*</span></p>'
      +'<select class="sup-select" id="abVeh">'+VEICULOS.map(function(v){ return '<option>'+v+'</option>'; }).join('')+'</select>'
      +'<p class="in-label field-gap" id="abKmL">Km do veículo <span class="req">*</span></p>'
      +'<input class="txt" id="abKm" inputmode="numeric" placeholder="Ex: 150.946" autocomplete="off">'
      +'<p class="in-err" id="abKmE" hidden></p>'
      +'<p class="in-label field-gap">Data do abastecimento <span class="req">*</span></p>'
      +'<div class="ab-date"><div class="ab-date-v" aria-hidden="true"><span id="abDataT"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></div>'
      +'<input type="date" id="abData" max="'+TODAY+'" aria-label="Data do abastecimento"></div>'
      +'</div>'
      +'<div class="ab-foot">'
      +'<button class="cta" id="abSave" type="button" disabled>Salvar abastecimento</button>'
      +'<button class="cta cta-danger" id="abDel" type="button" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/></svg><span id="abDelT">Excluir abastecimento</span></button>'
      +'</div></div>';
    document.body.appendChild(wrap);
    var $=function(i){ return document.getElementById(i); };
    $('abClose').addEventListener('click',function(){ close(); });
    wrap.addEventListener('click',function(e){ if(e.target===wrap) close(); });
    $('abBig').addEventListener('click',function(){ $('abFile').click(); });
    $('abMore').addEventListener('click',function(){ $('abFile').click(); });
    $('abFile').addEventListener('change',function(e){
      var fs=[].slice.call(e.target.files), left=fs.length; if(!left) return;
      fs.forEach(function(f){ var r=new FileReader(); r.onload=function(){ st.fotos.push(r.result); if(--left===0){ renderFotos(); valida(); } }; r.readAsDataURL(f); });
      e.target.value='';
    });
    $('abTipo').addEventListener('change',function(){ st.tipo=this.value; valida(); });
    $('abValor').addEventListener('input',function(){ var d=this.value.replace(/\D/g,''); this.value=d?(parseInt(d,10)/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):''; valida(); });
    $('abLit').addEventListener('input',function(){ var v=this.value.replace(/[^\d,]/g,''), i=v.indexOf(','); if(i>=0) v=v.slice(0,i+1)+v.slice(i+1).replace(/,/g,'').slice(0,2); this.value=v; valida(); });
    $('abKm').addEventListener('input',function(){ this.value=this.value.replace(/\D/g,'').replace(/\B(?=(\d{3})+(?!\d))/g,'.'); valida(); });
    $('abData').addEventListener('input',function(){ dataTxt(); valida(); }); $('abData').addEventListener('change',function(){ dataTxt(); valida(); }); $('abVeh').addEventListener('change',valida);
    $('abSave').addEventListener('click',salvar);
    $('abDel').addEventListener('click',function(){
      var b=this;
      if(!b.classList.contains('arm')){ b.classList.add('arm'); document.getElementById('abDelT').textContent='Toque de novo para excluir'; clearTimeout(st.t); st.t=setTimeout(function(){ b.classList.remove('arm'); document.getElementById('abDelT').textContent='Excluir abastecimento'; },3000); return; }
      var a=read().filter(function(x){ return x.id!==st.id; }); write(a); delete fotos[st.id];
      var cb=st.onDelete, e0=st.entry; done(); if(cb) cb(e0);
    });
  }

  function dataTxt(){ var v=document.getElementById('abData').value, t=document.getElementById('abDataT'); t.textContent=v?dmy(v):'dd/mm/aaaa'; t.className=v?'':'ph'; }
  function num(v){ return parseFloat(String(v||'').replace(/\./g,'').replace(',','.')); }
  function marcaTipo(){ document.getElementById('abTipo').value=st.tipo||''; }
  function renderFotos(){
    var g=document.getElementById('abGrid');
    g.innerHTML=st.fotos.map(function(s,i){
      return '<div class="pthumb'+(s?'':' ph')+'">'+(s?'<img src="'+s+'" alt="Recibo '+(i+1)+'">':IC_REC)+'<button type="button" class="prm" data-rm="'+i+'" aria-label="Remover">'+IC_RM+'</button></div>'; }).join('');
    [].forEach.call(g.querySelectorAll('[data-rm]'),function(b){ b.addEventListener('click',function(){ st.fotos.splice(+b.getAttribute('data-rm'),1); renderFotos(); valida(); }); });
    document.getElementById('abBig').hidden=st.fotos.length>0; document.getElementById('abMore').hidden=st.fotos.length===0;
  }
  function kmInt(v){ return parseInt(String(v||'').replace(/\D/g,''),10); }
  /* o km não pode ser menor que o do último abastecimento do mesmo veículo (até a data informada) */
  function kmMinimo(){
    var veh=document.getElementById('abVeh').value, d=document.getElementById('abData').value, m=0;
    read().forEach(function(x){ if(x.id!==st.id && x.veh===veh && x.km && (!d||x.d<=d) && x.km>m) m=x.km; });
    return m;
  }
  function valida(){
    var km=kmInt(document.getElementById('abKm').value), min=kmMinimo(), kmBaixo=!isNaN(km) && km>0 && km<min;
    var ke=document.getElementById('abKmE'), kin=document.getElementById('abKm');
    ke.hidden=!kmBaixo; kin.classList.toggle('err',kmBaixo);
    if(kmBaixo) ke.textContent='Menor que o último registrado ('+min.toLocaleString('pt-BR')+' km)';
    var ok=!isNaN(km) && km>0 && !kmBaixo && st.fotos.length>0 && st.tipo && num(document.getElementById('abValor').value)>0 && num(document.getElementById('abLit').value)>0 && document.getElementById('abData').value && document.getElementById('abVeh').value;
    document.getElementById('abSave').disabled=!ok;
  }
  function salvar(){
    var $=function(i){ return document.getElementById(i); };
    var e={id:st.id||('a'+Date.now()),d:$('abData').value,veh:$('abVeh').value,km:kmInt($('abKm').value),tipo:st.tipo,valor:num($('abValor').value),lit:num($('abLit').value),rc:st.fotos.length};
    var a=read(), i=-1; a.forEach(function(x,k){ if(x.id===e.id) i=k; });
    if(i>=0) a[i]=e; else a.push(e);
    write(a); fotos[e.id]=st.fotos.filter(Boolean);
    var cb=st.onSave; done(); if(cb) cb(e,i>=0);
  }
  function done(){ wrap.classList.remove('open'); st.closed=true; }
  function close(){ if(st.closed) return; done(); if(st.onClose) st.onClose(); }

  function open(o){
    o=o||{}; dom();
    var $=function(i){ return document.getElementById(i); }, e=o.entry||null;
    st={entry:e,id:e&&e.id,onSave:o.onSave,onDelete:o.onDelete,onClose:o.onClose,closed:false,tipo:e?e.tipo:null,
        fotos:e?((fotos[e.id]||[]).concat(new Array(Math.max(0,e.rc-(fotos[e.id]||[]).length)).fill(null))):[]};
    $('abTitle').textContent=e?'Editar abastecimento':'Registrar abastecimento';
    $('abSub').textContent='Fotografe o recibo e confira os dados';
    $('abValor').value=e?e.valor.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):'';
    $('abLit').value=e?String(e.lit).replace('.',','):'';
    $('abKm').value=e&&e.km?e.km.toLocaleString('pt-BR'):''; $('abData').value=e?e.d:TODAY; dataTxt(); (function(){ var vv=e?e.veh:veiculoPadrao(), sel=$('abVeh'); if(vv&&![].some.call(sel.options,function(op){return op.value===vv;})){ var op=document.createElement('option'); op.textContent=vv; sel.appendChild(op); } sel.value=vv; var hv=!!o.hideVeh; sel.style.display=hv?'none':''; $('abVehL').style.display=hv?'none':''; })();   /* hideVeh: no check-out o veículo vem da viagem e o campo não aparece */
    var del=$('abDel'); del.hidden=!e; del.classList.remove('arm'); document.getElementById('abDelT').textContent='Excluir abastecimento';
    marcaTipo(); renderFotos(); valida();
    wrap.classList.add('open'); wrap.querySelector('.sheet').scrollTop=0;
    if(window.lucide&&lucide.createIcons) lucide.createIcons();
  }

  window.GAO_ABAST={open:open,list:function(){ return sorted(read()); },brl:brl,lit:lit,dmy:dmy,today:TODAY};
})();
