/* GAO Gestor — cliente-form.js
   Modal em 4 etapas (Dados · Endereço · Logística · Revisão) de cadastrar/completar/editar cliente.
   Com CRM: nome, documento e telefone só para leitura. Endereço, WhatsApp para contato e rota são completados pelo gestor.
   O cliente vira Ativo quando tudo está preenchido; senão fica Pendente.
   Uso: GKCli.novo(cb) · GKCli.editar(dados, cb) */
(function(){
  var CATS=['Hospital','Hotel','Indústria'];
  var ROTAS=['Rota Hospitalar','Rota Centro','Rota Norte','Rota Sul','Rota Leste','Rota Oeste'];
  var CEPS={'74013010':['Avenida Goiás','Setor Central'],'74115030':['Avenida T-4','Setor Bueno'],'74125010':['Rua 9','Setor Oeste'],'74210010':['Rua 7','Setor Marista']};
  function ic(n,cls){ return '<i data-lucide="'+n+'" class="gk-ic '+(cls||'')+'"></i>'; }
  function campo(id,label,req,inner,err){ return '<div class="gk-field"><label class="gk-label" for="'+id+'">'+label+(req?'<span class="gk-req">*</span>':'')+'</label>'+inner+(err?'<span class="gk-error" hidden>'+err+'</span>':'')+'</div>'; }
  function inp(id,ph,extra){ return '<input class="gk-input" id="'+id+'" placeholder="'+(ph||'')+'" '+(extra||'')+'>'; }
  var STEPS=['Dados','Endereço','Logística','Revisão'];

  var html =
  '<div class="gk-overlay" id="ovCli"><div class="gk-scrim" data-close="ovCli"></div>'
  +'<div class="gk-modal is-form" role="dialog" aria-labelledby="clTitle">'
  +'<div class="gk-modal-head"><div class="gk-modal-title"><span class="gk-title-ic">'+ic('building-2')+'</span><h2 class="gk-h2" id="clTitle">Cadastrar cliente</h2></div><button class="gk-btn gk-btn-secondary gk-btn-icon gk-btn-sm" data-close="ovCli" aria-label="Fechar">'+ic('x')+'</button></div>'
  +'<div class="gk-stepper">'+STEPS.map(function(t,i){ return (i?'<span class="gk-stepper-sep"></span>':'')+'<button type="button" class="gk-stepper-i'+(i?'':' is-active')+'" data-go="'+(i+1)+'"><span class="gk-step">'+(i+1)+'</span>'+t+'</button>'; }).join('')+'</div>'
  +'<div class="gk-modal-body"><form class="gk-form" id="clForm" onsubmit="return false">'
  // 1 dados
  +'<div class="gk-pane" id="clP1">'
  +'<div class="gk-caption" id="clCrm" hidden style="display:flex;align-items:center;gap:var(--space-2)">'+ic('lock')+'Dados importados do CRM GAO. Somente leitura.</div>'
  +'<div class="gk-photo"><div class="gk-photo-slot" id="clFoto">'+ic('building-2','gk-ic-lg')+'</div>'
  +'<div class="gk-photo-actions"><div class="gk-photo-h">Foto do cliente</div><div class="gk-btns"><button class="gk-btn gk-btn-secondary gk-btn-sm" type="button" id="clFotoAdd">'+ic('upload')+'Enviar foto</button><button class="gk-btn gk-btn-ghost gk-btn-sm" type="button" id="clFotoRm" hidden>Remover</button></div><span class="gk-caption" id="clFotoCap">JPG ou PNG, até 5 MB.</span></div><input type="file" id="clFotoInput" accept="image/*" hidden></div>'
  +campo('clNome','Nome fantasia',true,inp('clNome','Ex.: Hospital Amparo','data-required'),'Informe o nome fantasia.')
  +campo('clRazao','Razão social',false,inp('clRazao','Ex.: Amparo Serviços de Saúde Ltda'))
  +'<div class="gk-field-row">'
  +campo('clDoc','Documento (CNPJ)',true,inp('clDoc','00.000.000/0000-00','data-required inputmode="numeric"'),'Informe o documento.')
  +campo('clTel','Telefone',true,inp('clTel','(62) 3000-0000','data-required type="tel" inputmode="tel"'),'Informe o telefone.')
  +'</div>'
  +campo('clCat','Categoria',true,'<input type="hidden" id="clCat" data-required><div id="clCatBox"></div>','Selecione a categoria.')
  +'<div class="gk-field-row">'
  +campo('clCrmId','Código CRM',false,inp('clCrmId','Ex.: 1024','inputmode="numeric"'))
  +campo('clEstId','Código Inventory',false,inp('clEstId','Ex.: 2048','inputmode="numeric"'))
  +'</div></div>'
  // 2 endereço
  +'<div class="gk-pane" id="clP2" hidden>'
  +'<div class="gk-field-row">'
  +campo('clCep','CEP',true,inp('clCep','74000-000','data-end inputmode="numeric"'),'Informe o CEP.')
  +campo('clNum','Número',true,inp('clNum','Ex.: 1200','data-end'),'Informe o número.')
  +'</div>'
  +campo('clRua','Logradouro',true,inp('clRua','Ex.: Avenida Goiás','data-end'),'Informe o logradouro.')
  +'<div class="gk-field-row">'
  +campo('clQd','Quadra',false,inp('clQd','Ex.: 12','inputmode="numeric"'))
  +campo('clLt','Lote',false,inp('clLt','Ex.: 5','inputmode="numeric"'))
  +'</div>'
  +campo('clBairro','Bairro',true,inp('clBairro','Ex.: Setor Central','data-end'),'Informe o bairro.')
  +'<div class="gk-field-row">'
  +campo('clCidade','Cidade',true,inp('clCidade','Goiânia','data-end'),'Informe a cidade.')
  +campo('clUf','UF',true,inp('clUf','GO','data-end maxlength="2"'),'Informe a UF.')
  +'</div>'
  +'<div class="gk-field" id="clMapaWrap" hidden><label class="gk-label">Localização no mapa</label>'
  +'<div class="gk-mapbox"><div id="clMapa"></div></div>'
  +'<span class="gk-caption">Confira a posição. Clique no mapa ou arraste o pin para ajustar.</span></div>'
  +'<input type="hidden" id="clLat"><input type="hidden" id="clLng">'
  +'</div>'
  // 3 logística
  +'<div class="gk-pane" id="clP3" hidden>'
  +'<div class="gk-field-row">'
  +campo('clWpp','WhatsApp para contato',false,inp('clWpp','(62) 99999-0000','type="tel" inputmode="tel"')+'<span class="gk-caption">Quem recebe os avisos de enxoval limpo e entregas.</span>')
  +campo('clRota','Rota',false,'<input type="hidden" id="clRota"><div id="clRotaBox"></div><span class="gk-caption">Cada cliente pertence a uma única rota.</span>')
  +'</div>'
  +'<div class="gk-field-row">'
  +campo('clIni','Início do atendimento',false,inp('clIni','','type="time"'))
  +campo('clFim','Fim do atendimento',false,inp('clFim','','type="time"'))
  +'</div></div>'
  // 4 revisão
  +'<div class="gk-pane" id="clP4" hidden>'
  +'<div class="gk-dl">'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Nome fantasia</div><div class="gk-dl-v" id="rvNome"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Razão social</div><div class="gk-dl-v" id="rvRazao"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Documento</div><div class="gk-dl-v" id="rvDoc"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Categoria</div><div class="gk-dl-v" id="rvCat"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Endereço</div><div class="gk-dl-v" id="rvEnd"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Códigos de referência</div><div class="gk-dl-v" id="rvIds"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">WhatsApp</div><div class="gk-dl-v" id="rvWpp"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Rota</div><div class="gk-dl-v" id="rvRota"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Janela de atendimento</div><div class="gk-dl-v" id="rvJan"></div></div>'
  +'<div class="gk-dl-row"><div class="gk-dl-l">Status</div><div class="gk-dl-v"><div class="gk-inline" style="justify-content:space-between;flex-wrap:nowrap;gap:var(--space-4)"><span class="gk-caption" id="clStatusDesc" style="display:block;font-weight:400"></span><span class="gk-inline" style="flex:none"><span id="clBadge"></span><span id="clSwWrap" hidden class="gk-inline"><input type="checkbox" class="gk-switch" id="clSw" checked><span class="gk-on" id="clSwTxt">Ativo</span></span></span></div></div></div>'
  +'</div>'
  +'<div class="gk-logrow" id="clLog" hidden style="margin-top:var(--space-4)"><span>'+ic('clock')+'Cliente criado em 22/10/2026</span><span>'+ic('clock')+'Última edição em 10/11/2026</span></div>'
  +'</div>'
  +'</form></div>'
  +'<div class="gk-modal-foot"><button class="gk-btn gk-btn-ghost" id="clBack">Cancelar</button><button class="gk-btn gk-btn-primary" id="clNext">Próximo</button></div>'
  +'</div></div>'
  +'<div class="gk-overlay" id="ovDelCli"><div class="gk-scrim" data-close="ovDelCli"></div><div class="gk-modal" role="dialog"><div class="gk-modal-body"><div class="gk-modal-icon is-bad">'+ic('trash-2')+'</div><h2 class="gk-h2">Excluir cliente?</h2><p id="clDelText"></p></div>'
  +'<div class="gk-modal-foot"><button class="gk-btn gk-btn-ghost" data-close="ovDelCli">Cancelar</button><button class="gk-btn gk-btn-danger" id="clDelOk">'+ic('trash-2')+'Excluir</button></div></div></div>';
  var wrap=document.createElement('div'); wrap.innerHTML=html; document.body.appendChild(wrap);
  var $=function(id){ return document.getElementById(id); };
  function mkSS(box,hid,ph,sp,items){
    $(box).innerHTML=GK.ssHTML(box+'Ss',ph,sp,items);
    return GK.searchSelect($(box).firstChild,function(v){ $(hid).value=v; var f=$(hid).closest('.gk-field'); f.classList.remove('is-error'); var e=f.querySelector('.gk-error'); if(e) e.hidden=true; dirty(); });
  }
  var ssCat=mkSS('clCatBox','clCat','Selecione','Buscar categoria',CATS), ssRota=mkSS('clRotaBox','clRota','Selecione','Buscar rota',ROTAS);
  var mode='novo', onSave=null, step=1, origem='manual', original='pendente', initial='', N=STEPS.length;

  function mask(id,fn){ $(id).addEventListener('input',function(){ this.value=fn(this.value); }); }
  function fone(s){ var v=s.replace(/\D/g,'').slice(0,11); return v.length<=2?(v.length?'('+v:''):v.length<=6?'('+v.slice(0,2)+') '+v.slice(2):v.length<=10?'('+v.slice(0,2)+') '+v.slice(2,6)+'-'+v.slice(6):'('+v.slice(0,2)+') '+v.slice(2,7)+'-'+v.slice(7); }
  function cnpj(s){ var v=s.replace(/\D/g,'').slice(0,14), o=''; for(var i=0;i<v.length;i++){ o+=v[i]; if(i===1||i===4)o+='.'; if(i===7)o+='/'; if(i===11)o+='-'; } return o; }
  function cep(s){ var v=s.replace(/\D/g,'').slice(0,8); return v.length>5?v.slice(0,5)+'-'+v.slice(5):v; }
  function soNum(s){ return s.replace(/\D/g,''); } function coord(s){ var v=s.replace(/[^0-9.\-]/g,''); return v.replace(/(?!^)-/g,''); }
  mask('clTel',fone); mask('clWpp',fone); mask('clDoc',cnpj); mask('clCep',cep); mask('clCrmId',soNum); mask('clEstId',soNum); mask('clNum',soNum); mask('clQd',soNum); mask('clLt',soNum);
  $('clUf').addEventListener('input',function(){ this.value=this.value.toUpperCase().replace(/[^A-Z]/g,''); });

  // CEP preenche o endereço (protótipo: base de exemplo de Goiânia)
  $('clCep').addEventListener('input',function(){
    var v=this.value.replace(/\D/g,''); if(v.length!==8) return;
    var r=CEPS[v]||['Avenida Anhanguera','Setor Central'];
    $('clRua').value=r[0]; $('clBairro').value=r[1]; $('clCidade').value='Goiânia'; $('clUf').value='GO'; $('clNum').focus();
  });

  function endCompleto(){ return ['clCep','clRua','clNum','clBairro','clCidade','clUf'].every(function(id){ return $(''+id+'').value.trim(); }) && $('clCep').value.replace(/\D/g,'').length===8; }

  function dados(){
    var d={ nome:$('clNome').value.trim(), razao:$('clRazao').value.trim(), doc:$('clDoc').value, tel:$('clTel').value, cat:$('clCat').value, crmId:$('clCrmId').value.trim(), estoqueId:$('clEstId').value.trim(), cep:$('clCep').value, logradouro:$('clRua').value.trim(), numero:$('clNum').value.trim(), quadra:$('clQd').value.trim(), lote:$('clLt').value.trim(), lat:$('clLat').value.trim(), lng:$('clLng').value.trim(), bairro:$('clBairro').value.trim(), cidade:$('clCidade').value.trim(), uf:$('clUf').value.trim(),
      wpp:$('clWpp').value, rota:$('clRota').value, ini:$('clIni').value, fim:$('clFim').value, origem:origem, foto:(function(){ var i=$('clFoto').querySelector('img'); return i?i.getAttribute('src'):null; })() };
    var falta=[]; if(!(d.nome&&d.doc&&d.tel&&d.cat)) falta.push('dados do cliente'); if(!endCompleto()) falta.push('endereço'); if(!d.wpp) falta.push('WhatsApp para contato'); if(!d.rota) falta.push('rota');
    d.falta=falta;
    d.status = ($('clSwWrap').hidden===false && !$('clSw').checked) ? 'inativo' : (falta.length ? 'pendente' : 'ativo');
    return d;
  }
  function snap(){ var d=dados(); return JSON.stringify([d.nome,d.razao,d.doc,d.tel,d.cat,d.crmId,d.estoqueId,d.cep,d.logradouro,d.numero,d.quadra,d.lote,d.lat,d.lng,d.bairro,d.cidade,d.uf,d.wpp,d.rota,d.ini,d.fim,d.status,d.foto]); }
  function dirty(){ if(mode==='editar' && step===N) $('clNext').disabled=(snap()===initial); }

  var BADGE={ativo:'<span class="gk-badge gk-badge-ok gk-badge-plain">Ativo</span>',pendente:'<span class="gk-badge gk-badge-warn gk-badge-plain">Pendente</span>',inativo:'<span class="gk-badge gk-badge-plain">Inativo</span>'};
  function dash(v){ return v||'<span class="gk-caption">—</span>'; }
  function revisao(){
    var d=dados();
    $('rvNome').textContent=d.nome||'—'; $('rvRazao').innerHTML=dash(d.razao); $('rvDoc').innerHTML=dash(d.doc); $('rvCat').innerHTML=dash(d.cat);
    $('rvEnd').innerHTML=dash(endCompleto()?(d.logradouro+', '+d.numero+(d.quadra?', Qd. '+d.quadra:'')+(d.lote?', Lt. '+d.lote:'')+', '+d.bairro+' – '+d.cidade+'/'+d.uf+' – <span style="white-space:nowrap">CEP '+d.cep+'</span>'+((d.lat&&d.lng)?', <span style="white-space:nowrap">'+d.lat+', '+d.lng+'</span>':'')):'');
    $('rvIds').innerHTML=dash([d.crmId?'CRM '+d.crmId:'',d.estoqueId?'Inventory '+d.estoqueId:''].filter(Boolean).join(' – '));
    $('rvWpp').innerHTML=dash(d.wpp); $('rvRota').innerHTML=dash(d.rota);
    $('rvJan').innerHTML=(d.ini&&d.fim)?(d.ini+' às '+d.fim):'<span class="gk-caption">—</span>';
    var sw=original!=='pendente' && mode==='editar';
    $('clSwWrap').hidden=!sw; $('clBadge').innerHTML=sw?'':BADGE[d.status];
    $('clStatusDesc').textContent = d.status==='pendente' ? ('Fica Pendente até completar: '+d.falta.join(', ')+'.') : (sw ? 'Ao inativar, o cliente deixa de receber comandas. O histórico é mantido.' : 'Tudo preenchido: o cliente será ativado e passa a receber comandas.');
    $('clSwTxt').textContent=$('clSw').checked?'Ativo':'Inativo'; $('clSwTxt').classList.toggle('off',!$('clSw').checked);
  }
  $('clSw').addEventListener('change',function(){ revisao(); dirty(); });

  function validar(n){
    var ok=true, sel = n===1 ? '#clP1 [data-required]:not(:disabled)' : '';
    if(!sel) return true;
    document.querySelectorAll(sel).forEach(function(i){ var bad=!i.value.trim(); var f=i.closest('.gk-field'); f.classList.toggle('is-error',bad); f.querySelector('.gk-error').hidden=!bad; if(bad&&ok){ i.focus(); ok=false; } });
    return ok;
  }
  function goto(n){
    if(n>step && !validar(step)) return;
    step=n; for(var i=1;i<=N;i++) $('clP'+i).hidden=i!==n;
    document.querySelectorAll('#ovCli .gk-stepper-i').forEach(function(b){ var i=+b.getAttribute('data-go'); b.classList.toggle('is-active',i===n); b.classList.toggle('is-done',i<n); b.querySelector('.gk-step').innerHTML = i<n ? ic('check') : i; });
    $('clBack').textContent = n===1 ? 'Cancelar' : 'Voltar';
    $('clNext').disabled=false;
    if(n===2) setTimeout(function(){ $('clMapaWrap').hidden=true; mapaVisivel(); },0);
    if(n===N) revisao();
    $('clNext').innerHTML = n<N ? 'Próximo'+ic('arrow-right') : (mode==='novo' ? 'Cadastrar cliente' : 'Salvar alterações');
    dirty(); GK.icons();
  }
  document.querySelectorAll('#ovCli .gk-stepper-i').forEach(function(b){ b.addEventListener('click',function(){ goto(+b.getAttribute('data-go')); }); });
  $('clBack').addEventListener('click',function(){ if(step===1) GK.close('ovCli'); else goto(step-1); });
  $('clNext').addEventListener('click',function(){ if(step<N){ goto(step+1); return; } var d=dados(); GK.close('ovCli'); GK.toast(mode==='novo'?'Cliente cadastrado':(original==='pendente'?'Cadastro do cliente concluído':'Alterações salvas')); if(onSave) onSave(d); });
  document.querySelectorAll('#clForm .gk-input,#clForm .gk-select').forEach(function(el){ el.addEventListener('input',function(){ var f=el.closest('.gk-field'); f.classList.remove('is-error'); var e=f.querySelector('.gk-error'); if(e) e.hidden=true; dirty(); }); el.addEventListener('change',dirty); });

  var fotoInput=$('clFotoInput'), fotoEl=$('clFoto');
  function setFoto(src){
    fotoEl.innerHTML=src?'<img src="'+src+'" alt="">':ic('building-2','gk-ic-lg'); fotoEl.classList.toggle('has-photo',!!src);
    $('clFotoRm').hidden=!src||origem==='crm'; $('clFotoAdd').innerHTML=src?'Trocar foto':ic('upload')+'Enviar foto'; $('clFotoAdd').hidden=(origem==='crm'); $('clFotoCap').hidden=(origem==='crm'); GK.icons(); dirty();
  }
  fotoEl.addEventListener('click',function(){ if(origem!=='crm') fotoInput.click(); }); $('clFotoAdd').addEventListener('click',function(){ fotoInput.click(); });
  fotoInput.addEventListener('change',function(){ var f=fotoInput.files&&fotoInput.files[0]; if(!f) return; var r=new FileReader(); r.onload=function(){ setFoto(r.result); }; r.readAsDataURL(f); });
  $('clFotoRm').addEventListener('click',function(){ fotoInput.value=''; setFoto(null); });
  function preencher(d){
    d=d||{}; origem=d.origem||'manual'; document.querySelectorAll('#clForm .gk-field').forEach(function(f){ f.classList.remove('is-error'); var e=f.querySelector('.gk-error'); if(e) e.hidden=true; });
    var m={clNome:'nome',clRazao:'razao',clDoc:'doc',clTel:'tel',clCat:'cat',clCrmId:'crmId',clEstId:'estoqueId',clCep:'cep',clRua:'logradouro',clNum:'numero',clQd:'quadra',clLt:'lote',clLat:'lat',clLng:'lng',clBairro:'bairro',clWpp:'wpp',clRota:'rota',clIni:'ini',clFim:'fim'};
    for(var id in m) $(id).value=d[m[id]]||'';
    $('clCidade').value=d.cidade||'Goiânia'; $('clUf').value=d.uf||'GO';
    ['clNome','clRazao','clDoc','clTel','clCrmId','clEstId'].forEach(function(id){ $(id).disabled=(origem==='crm'); }); $('clCrm').hidden=origem!=='crm';
    document.querySelectorAll('#clP1 .gk-field').forEach(function(f){ var r=f.querySelector('.gk-req'), i=f.querySelector('input,select'); if(r&&i) r.hidden=i.disabled; });
    ssCat.set($('clCat').value); ssRota.set($('clRota').value);
    $('clSw').checked=d.status!=='inativo'; original=d.status||'pendente'; setFoto(d.foto||null); manual=!!(d.lat&&d.lng); ultima=''; if($('clMapaWrap')) $('clMapaWrap').hidden=true;
  }

  // mapa com pin: aparece quando o endereço está completo. O mapa já dá zoom no endereço digitado e a pessoa só ajusta o pin se precisar.
  /* PROTÓTIPO: o artefato publicado não carrega mapas nem consulta serviços externos, então as ruas aqui são desenhadas pelo próprio código (rede de ruas de exemplo) e o endereço vira uma posição de exemplo.
     Em produção: Leaflet + tiles OpenStreetMap (sem chave de API) e o back-end devolve as coordenadas do endereço (geocodificação); o front só posiciona o pin e envia latitude/longitude. */
  var BASE=(document.currentScript&&document.currentScript.src||'').replace(/static\/js\/cliente-form\.js.*$/,'');
  var mapa=null, pin=null, rua=null, manual=false, ultima='', ZEND=17;
  var CENTRO=[-16.6869,-49.2648];
  var PIN_SVG='<svg viewBox="0 0 28 36" width="28" height="36"><path d="M14 1C7.1 1 1.5 6.4 1.5 13.1 1.5 22 14 35 14 35s12.5-13 12.5-21.9C26.5 6.4 20.9 1 14 1z" fill="var(--primary)" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13" r="4.5" fill="#fff"/></svg>';
  var L_OK='Confira a posição. Clique no mapa ou arraste o pin para ajustar.';
  var TH=12*Math.PI/180, CT=Math.cos(TH), ST=Math.sin(TH), MIN=120, MED=600, MAJ=2400;
  function leg(t){ var c=document.querySelector('#clMapaWrap .gk-caption'); if(c) c.textContent=t; }
  function end(){ return ['clRua','clNum','clBairro','clCidade','clUf','clCep'].map(function(i){ return $(i).value.trim(); }).join('|'); }
  function hash(n){ n=Math.imul(n^(n>>>15),2246822507); n=Math.imul(n^(n>>>13),3266489909); return ((n^(n>>>16))>>>0)/4294967296; }
  /* metros (Mercator) <-> eixos girados da malha de ruas */
  function uv(x,y){ return [x*CT+y*ST, -x*ST+y*CT]; }
  function xy(u,v){ return [u*CT-v*ST, u*ST+v*CT]; }
  function proj(lat,lng){ var p=L.CRS.EPSG3857.project(L.latLng(lat,lng)); return [p.x,p.y]; }
  function unproj(x,y){ var q=L.CRS.EPSG3857.unproject(L.point(x,y)); return [q.lat,q.lng]; }
  /* Camada de ruas desenhada em canvas: nítida em qualquer zoom. Avenidas mais largas e amarelas, ruas brancas, praças verdes e um rio. */
  function criarMalha(){
    var G=L.GridLayer.extend({ createTile:function(c){
      var t=document.createElement('canvas'), sz=this.getTileSize(); t.width=sz.x; t.height=sz.y; var g=t.getContext('2d');
      var R=6378137, w=2*Math.PI*R/Math.pow(2,c.z), mpp=w/256, x0=-Math.PI*R+c.x*w, y1=Math.PI*R-c.y*w;
      var px=function(x,y){ return [(x-x0)/mpp,(y1-y)/mpp]; };
      g.fillStyle='#edeff3'; g.fillRect(0,0,256,256);
      var cs=[[x0,y1],[x0+w,y1],[x0,y1-w],[x0+w,y1-w]].map(function(p){ return uv(p[0],p[1]); });
      var u0=Math.min.apply(0,cs.map(function(a){return a[0];})), u1=Math.max.apply(0,cs.map(function(a){return a[0];}));
      var v0=Math.min.apply(0,cs.map(function(a){return a[1];})), v1=Math.max.apply(0,cs.map(function(a){return a[1];}));
      var z=c.z;
      // praças e quadras verdes: algumas células entre as avenidas
      if(z>=14){ g.fillStyle='#d3e9d3';
        for(var i=Math.floor(u0/MED);i<=Math.ceil(u1/MED);i++) for(var j=Math.floor(v0/MED);j<=Math.ceil(v1/MED);j++){
          if(hash(i*7919+j*104729)>0.14) continue;
          var q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(function(a){ var m=xy(a[0]*MED,a[1]*MED); return px(m[0],m[1]); });
          g.beginPath(); g.moveTo(q[0][0],q[0][1]); for(var k=1;k<4;k++) g.lineTo(q[k][0],q[k][1]); g.fill(); } }
      // rio
      g.strokeStyle='#cfe3f6'; g.lineWidth=Math.max(3,70/mpp); g.lineCap='round'; g.beginPath();
      for(var uu=u0-MIN,f=true;uu<=u1+MIN;uu+=Math.max(MIN,mpp*6)){ var vv=3100+700*Math.sin(uu/2600), m=xy(uu,vv), p=px(m[0],m[1]); if(f){ g.moveTo(p[0],p[1]); f=false; } else g.lineTo(p[0],p[1]); }
      g.stroke();
      function linhas(passo,larg,cor,borda,eixo){
        var a=eixo?v0:u0, b=eixo?v1:u1, W=larg/mpp; if(W<0.6) return;
        for(var pass=0;pass<(borda?2:1);pass++){
          g.strokeStyle=pass===0&&borda?borda:cor; g.lineWidth=pass===0&&borda?W+2:W; g.lineCap='butt'; g.beginPath();
          for(var k=Math.floor(a/passo);k<=Math.ceil(b/passo);k++){
            var c0=k*passo, A=eixo?xy(u0-passo,c0):xy(c0,v0-passo), B=eixo?xy(u1+passo,c0):xy(c0,v1+passo), p=px(A[0],A[1]), q=px(B[0],B[1]);
            g.moveTo(p[0],p[1]); g.lineTo(q[0],q[1]); }
          g.stroke(); }
      }
      if(z>=15){ linhas(MIN,9,'#ffffff','#e0e3e9',false); linhas(MIN,9,'#ffffff','#e0e3e9',true); }
      linhas(MED,16,'#fff4c9','#ebd98f',false); linhas(MED,16,'#fff4c9','#ebd98f',true);
      linhas(MAJ,26,'#fbd48a','#e3b45e',false); linhas(MAJ,26,'#fbd48a','#e3b45e',true);
      return t; } });
    return new G({tileSize:256,minZoom:13,maxZoom:19});
  }
  function r6(n){ return (+n).toFixed(6); }
  function gravar(lat,lng){ $('clLat').value=r6(lat); $('clLng').value=r6(lng); dirty(); }
  function etiqueta(){
    var n=$('clRua').value.trim(); if(rua){ rua.remove(); rua=null; } if(!n||!pin) return;
    var q=pin.getLatLng(); rua=L.marker(q,{interactive:false,keyboard:false,icon:L.divIcon({className:'gk-rua',html:'<span style="transform:rotate(-'+(TH*180/Math.PI).toFixed(0)+'deg)">'+n.replace(/</g,'&lt;')+'</span>',iconSize:[0,0]})}).addTo(mapa);
  }
  function colocar(lat,lng){
    if(!pin){ pin=L.marker([lat,lng],{draggable:true,icon:L.divIcon({className:'gk-pin',html:PIN_SVG,iconSize:[28,36],iconAnchor:[14,35]})}).addTo(mapa);
      pin.on('dragend',function(){ var q=pin.getLatLng(); manual=true; gravar(q.lat,q.lng); etiqueta(); }); }
    else pin.setLatLng([lat,lng]);
    etiqueta();
  }
  /* Simula a busca do endereço: o CEP escolhe o bairro, o número escolhe o ponto na rua (sempre sobre uma rua da malha). */
  function localizar(){
    var cep=parseInt($('clCep').value.replace(/\D/g,''),10)||0, num=parseInt($('clNum').value.replace(/\D/g,''),10)||0;
    var o=proj(CENTRO[0],CENTRO[1]), c=uv(o[0],o[1]);
    var u=c[0]+(hash(cep)-.5)*5000, v=Math.round((c[1]+(hash(cep+1)-.5)*5000)/MIN)*MIN+((num%100)-50)*0; u=Math.round(u/MIN)*MIN+((num%MIN)-MIN/2);
    var m=xy(u,v), ll=unproj(m[0],m[1]);
    colocar(ll[0],ll[1]); gravar(ll[0],ll[1]); mapa.setView(ll,ZEND); leg(L_OK);
  }
  function agendar(){ if(!mapa||manual||!endCompleto()) return; var k=end(); if(k===ultima) return; ultima=k; localizar(); }
  function posicionar(){
    var la=parseFloat($('clLat').value), ln=parseFloat($('clLng').value); ultima=end();
    if(!isNaN(la)&&!isNaN(ln)){ colocar(la,ln); mapa.setView([la,ln],ZEND); leg(L_OK); }
    else { if(pin){ pin.remove(); pin=null; } localizar(); }
  }
  function carregarLeaflet(cb){
    if(window.L){ cb(); return; }
    var l=document.createElement('link'); l.rel='stylesheet'; l.href=BASE+'acompanhamento/static/vendor/leaflet.css'; document.head.appendChild(l);
    var sc=document.createElement('script'); sc.src=BASE+'acompanhamento/static/vendor/leaflet.js'; sc.onload=cb; document.head.appendChild(sc);
  }
  var abrindo=false;
  function mapaVisivel(){
    var ok=endCompleto(), wrap=$('clMapaWrap');
    if(!ok){ wrap.hidden=true; return; }
    if(!wrap.hidden || abrindo) return;
    wrap.hidden=false; abrindo=true;
    carregarLeaflet(function(){
      if(!mapa){
        mapa=L.map('clMapa',{zoomControl:false,attributionControl:false,minZoom:13,maxZoom:19,zoomSnap:1,wheelPxPerZoomLevel:90});
        criarMalha().addTo(mapa);
        L.control.zoom({position:'bottomright'}).addTo(mapa);
        mapa.on('click',function(e){ manual=true; colocar(e.latlng.lat,e.latlng.lng); gravar(e.latlng.lat,e.latlng.lng); leg(L_OK); });
        if(window.ResizeObserver) new ResizeObserver(function(){ if(mapa&&!wrap.hidden) mapa.invalidateSize(); }).observe($('clMapa'));
      }
      mapa.invalidateSize(); posicionar(); abrindo=false;
    });
  }
  document.querySelectorAll('#clP2 [data-end]').forEach(function(el){ el.addEventListener('input',function(){ setTimeout(function(){ mapaVisivel(); agendar(); },0); }); });
  var onDel=null;
  $('clDelOk').addEventListener('click',function(){ GK.close('ovDelCli'); GK.toast('Cliente excluído'); if(onDel) onDel(); });
  window.GKCli={
    excluir:function(nome,cb){ onDel=cb||null; $('clDelText').textContent=(nome||'Este cliente')+' será removido do cadastro e deixa de receber comandas. Para manter o histórico de entregas, inative o cliente em vez de excluir.'; GK.open('ovDelCli'); },
    novo:function(cb){ onSave=cb||null; mode='novo'; $('clTitle').textContent='Cadastrar cliente'; $('clLog').hidden=true; preencher({origem:'manual',status:'pendente'}); step=1; goto(1); GK.open('ovCli'); $('clNome').focus(); },
    editar:function(d,cb){ onSave=cb||null; mode='editar'; $('clTitle').textContent=(d.status==='pendente'?'Completar cadastro':'Editar cliente'); $('clLog').hidden=false; preencher(d); initial=snap(); var alvo=1; if(d.status==='pendente'){ var fl=dados().falta; alvo=fl.indexOf('dados do cliente')>=0?1:(fl.indexOf('endereço')>=0?2:3); } step=alvo; goto(alvo); GK.open('ovCli'); }
  };
  GK.popovers(); GK.icons();
})();
