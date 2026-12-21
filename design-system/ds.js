/* Design System GAO – monta a página a partir de dados (tokens, trechos reais das telas e registro de componentes).
   Componente novo: incluir um item com add({...}). Os exemplos usam as classes reais do kit.css. */
(function(){
  var T=window.DS_TOKENS, S=window.DS_SNIPS||{};
  var root=document.getElementById('dsRoot');

  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function ic(n,c){ return '<i data-lucide="'+n+'" class="gk-ic'+(c?' '+c:'')+'"></i>'; }
  function el(tag,cls,html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
  function copy(txt){
    try{ if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(txt); }catch(e){}
    var t=document.createElement('textarea'); t.value=txt; t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t); t.select();
    try{ document.execCommand('copy'); }catch(e){} document.body.removeChild(t); return Promise.resolve();
  }
  function flash(node,txt){ var old=node.textContent; node.textContent=txt; clearTimeout(node._t); node._t=setTimeout(function(){ node.textContent=old; },1200); }
  /* trecho real da tela, com ajuste opcional (fn recebe o elemento) */
  function clean(d){ d.innerHTML=d.innerHTML.split(' · ').join('<span class="gk-sep" aria-hidden="true"></span>'); [].forEach.call(d.querySelectorAll('.gk-menu-btn'),function(e){ e.remove(); }); }
  function snip(k,fn){ var d=document.createElement('div'); d.innerHTML=S[k]||''; clean(d); if(fn) fn(d); return d.innerHTML; }
  function pick(k,sel,fn){ var d=document.createElement('div'); d.innerHTML=S[k]||''; var e=d.querySelector(sel); if(!e) return ''; if(fn) fn(e); return e.outerHTML; }

  /* ---------------- Fundamentos ---------------- */
  var CORES=[
    ['Ação e marca',['primary','primary-hover','primary-soft','primary-ink','read']],
    ['Superfícies, texto e bordas',['bg','card','row','fg','muted','ph','line','line-strong','scrim']],
    ['Status',['ok','ok-bg','ok-ink','warn','warn-bg','warn-ink','bad','bad-bg','bad-ink']],
    ['Menu lateral',['menu','menu-pop']]
  ];
  function secCores(){
    var by={}; T.color.forEach(function(c){ by[c.name]=c; }); T.menu.tokens.forEach(function(c){ c.menu=true; by[c.name]=c; });
    return CORES.map(function(g){
      return '<div class="ds-sub"><h3 class="gk-h3">'+g[0]+'</h3>'+(g[0]==='Menu lateral'?'<p class="gk-caption ds-note">'+esc(T.menu.note)+'</p>':'')+'<div class="ds-sw-grid">'+g[1].map(function(n){
        var c=by[n], m=c.menu;
        return '<button class="ds-sw" type="button" data-copy="'+(m?c.value.light:'var(--'+n+')')+'" title="'+esc(c.usage)+'">'
          +'<span class="ds-sw-c" style="background:'+(m?'linear-gradient(90deg,'+c.value.light+' 50%,'+c.value.dark+' 50%)':'var(--'+n+')')+'"></span>'
          +'<span class="ds-sw-b"><b>'+(m?'':'--')+n+'</b><code class="ds-sw-u">claro '+c.value.light+'</code><code>escuro '+c.value.dark+'</code></span></button>';
      }).join('')+'</div></div>';
    }).join('');
  }
  function secTipografia(){
    var h='<div class="ds-tbl">';
    T.type.forEach(function(g){ g.styles.forEach(function(s){
      h+='<div class="ds-trow"><div class="ds-trow-m"><b>'+s.name+'</b><span>'+parseInt(s.fontSize)+'/'+parseInt(s.lineHeight)+' – peso '+s.fontWeight+'</span></div>'
        +'<div style="font-size:'+s.fontSize+';line-height:'+s.lineHeight+';font-weight:'+s.fontWeight+'">'+esc(s.sample)+'</div>'
        +'<div class="ds-trow-u">'+esc(s.usage)+'</div></div>';
    }); });
    return h+'</div>';
  }
  function secIcones(){
    return '<div class="ds-ic-sizes"><div>'+ic('truck','gk-ic-sm')+'14</div><div>'+ic('truck')+'16</div><div>'+ic('truck','gk-ic-lg')+'18</div></div>'
      +'<div class="ds-ic-grid">'+T.icons.map(function(n){ return '<button class="ds-ic" type="button" data-copy="'+n+'">'+ic(n)+'<span>'+n+'</span></button>'; }).join('')+'</div>';
  }
  function secEspaco(){
    var h='<div class="ds-sub"><h3 class="gk-h3">Espaçamento</h3><div class="ds-tbl ds-spc">'+T.spacing.tokens.map(function(s){
      return '<div class="ds-spc-r"><b>'+s.name+'</b><span class="gk-caption">'+s.value+'</span><div class="ds-spc-bar"><i style="width:'+s.value+'"></i></div></div>'; }).join('')+'</div></div>';
    h+='<div class="ds-sub"><h3 class="gk-h3">Raios</h3><div class="ds-rad-grid">'+T.radius.tokens.map(function(r){
      return '<div class="ds-rad"><i style="border-radius:var(--'+r.name+')"></i><div><b>'+r.name+'</b><span>'+r.value+'</span></div></div>'; }).join('')+'</div></div>';
    h+='<div class="ds-sub"><h3 class="gk-h3">Altura dos controles</h3><div class="ds-stage"><div class="ds-stage-r" id="dsCtl">'
      +'<div><button class="gk-btn gk-btn-secondary gk-btn-sm" type="button">'+ic('filter')+'Pequeno</button><div class="gk-caption ds-m"></div></div>'
      +'<div><button class="gk-btn gk-btn-secondary" type="button">'+ic('filter')+'Padrão</button><div class="gk-caption ds-m"></div></div>'
      +'<div><button class="gk-btn gk-btn-secondary gk-btn-lg" type="button">'+ic('filter')+'Grande</button><div class="gk-caption ds-m"></div></div>'
      +'</div></div></div>';
    h+='<div class="ds-sub"><h3 class="gk-h3">Sombras</h3><div class="ds-shd-grid">'+T.shadow.tokens.map(function(s){
      return '<div class="ds-shd"><i style="box-shadow:var(--'+s.name+')"></i><div><b>'+s.name+'</b></div></div>'; }).join('')+'</div></div>';
    return h;
  }
  function secLogo(){
    function box(cls,img,name,style){ return '<div class="ds-logo"><div class="ds-logo-s '+cls+'"><img src="'+img+'" alt="" style="'+style+'"></div><div class="ds-logo-b"><b>'+name+'</b></div></div>'; }
    return '<div class="ds-logo-grid">'
      +box('is-blue','../static/img/logo-gao.svg','Logo completa sobre primary','height:42px;width:auto')
      +box('is-read','../static/img/logo-gao.svg','Logo completa sobre read','height:42px;width:auto')
      +box('is-blue','../static/img/flor.svg','Flor em branco','width:56px;height:56px;filter:brightness(0) invert(1)')
      +box('is-card','../static/img/flor.svg','Flor em azul','width:56px;height:56px')+'</div>';
  }
  /* ---- modo escuro: comparação lado a lado e contraste ---- */
  function lum(h){ h=h.replace('#',''); if(h.length===3) h=h.replace(/(.)/g,'$1$1'); var c=[0,2,4].map(function(i){ var v=parseInt(h.substr(i,2),16)/255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); }); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; }
  function ratio(a,b){ var x=lum(a), y=lum(b); if(x<y){ var t=x; x=y; y=t; } return (x+0.05)/(y+0.05); }
  function tok(n,th){ if(n.charAt(0)==='#') return n; var c=T.color.filter(function(k){ return k.name===n; })[0]; return c.value[th]; }
  var CONTRASTE=[['Texto principal','fg','card',4.5],['Texto secundário','muted','card',4.5],['Texto secundário sobre o fundo da página','muted','bg',4.5],['Placeholder do campo','ph','card',4.5],['Link e item ativo','primary','card',4.5],['Texto do botão primário','#ffffff','primary',4.5],['Badge de sucesso','ok-ink','ok-bg',4.5],['Badge de atenção','warn-ink','warn-bg',4.5],['Badge de erro','bad-ink','bad-bg',4.5],['Borda de campo e botão','line-strong','card',3]];
  function secContraste(){
    var h='<div class="ds-tbl">';
    CONTRASTE.forEach(function(r){
      var cel=['light','dark'].map(function(th){ var v=ratio(tok(r[1],th),tok(r[2],th)); var ok=v>=r[3];
        return '<div class="ds-ct"><b>'+v.toFixed(1).replace('.',',')+' : 1</b><span class="gk-badge gk-badge-plain '+(ok?'gk-badge-ok':'gk-badge-warn')+'">'+(ok?'Passa':'Abaixo')+'</span></div>'; });
      h+='<div class="ds-trow ds-trow-ct"><div class="ds-trow-m"><b>'+r[0]+'</b><span>'+(r[1].charAt(0)==='#'?'branco':'--'+r[1])+' sobre --'+r[2]+' – mínimo '+String(r[3]).replace('.',',')+' : 1</span></div>'+cel[0]+cel[1]+'</div>';
    });
    return h+'</div><p class="gk-caption ds-note">Taxa de contraste calculada a partir dos valores dos tokens (WCAG 2.1). Texto pede 4,5 : 1 e borda de controle 3 : 1.</p>';
  }
  function miniTema(th){
    return '<div class="ds-tm" data-theme="'+th+'"><b class="ds-tm-t">'+(th==='dark'?'Escuro':'Claro')+'</b>'
      +snip('inicio:hero')
      +'<div class="gk-card ds-tm-c"><div class="ds-tm-r"><b>Entregas de hoje</b><span class="gk-badge gk-badge-info">Em rota</span></div>'
      +'<div class="ds-tm-r"><span>Hospital Albert Einstein</span><span class="gk-badge gk-badge-ok">Entregue</span></div>'
      +'<div class="ds-tm-r"><span>Laboratório Central</span><span class="gk-badge gk-badge-warn">Aguardando coleta</span></div>'
      +'<div class="ds-tm-r"><span>Clínica Vida Plena</span><span class="gk-badge gk-badge-bad">Atrasada</span></div></div>'
      +'<div class="gk-input-wrap">'+ic('search')+'<input class="gk-input" placeholder="Busque por cliente ou rota"></div>'
      +'<div class="ds-tm-b"><button class="gk-btn gk-btn-primary" type="button">Cadastrar</button><button class="gk-btn gk-btn-secondary" type="button">Cancelar</button><button class="gk-btn gk-btn-danger" type="button">'+ic('trash-2')+'Excluir</button></div></div>';
  }
  function secModoEscuro(){
    var h='<div class="ds-sub"><div class="ds-pr">'
      +[['Neutros azulados','Fundo, card e linhas usam o azul-marinho da marca. Nada de cinza puro nem preto.'],
        ['Sem sombra nos cards','Card, tabela e stat se separam do fundo pela borda, não pela sombra.'],
        ['Stroke discreto','A linha de divisão (line) quase some; só o controle (line-strong) tem borda visível.'],
        ['Status mais suaves','Fundo bem escuro com texto claro da mesma cor, em vez do fundo pastel do claro.'],
        ['Menu mais escuro','O menu lateral fica mais escuro que o conteúdo e ganha uma borda fina.'],
        ['Faixa de destaque','A faixa azul do topo usa um azul liso (#1d3f8f), sem degradê.']].map(function(p){
        return '<div class="ds-pr-i"><b>'+p[0]+'</b><span>'+p[1]+'</span></div>'; }).join('')+'</div></div>'
      +'<div class="ds-sub"><h3 class="gk-h3">Claro e escuro lado a lado</h3><div class="ds-tm-g">'+miniTema('light')+miniTema('dark')+'</div></div>'
      +'<div class="ds-sub"><h3 class="gk-h3">Contraste</h3>'+secContraste()+'</div>';
    return h;
  }
  /* ---- app do motorista no celular ---- */
  function secCelular(){
    var M=T.mobile;
    var h='<p class="gk-caption ds-note">'+esc(M.note)+'</p><div class="ds-sub"><h3 class="gk-h3">Escala de fontes</h3><div class="ds-tbl">';
    M.type.forEach(function(s){
      var w=parseInt(s.weight.split('/').pop());
      h+='<div class="ds-trow"><div class="ds-trow-m"><b>'+s.name+' px</b><span>peso '+s.weight+'</span></div>'
        +'<div style="font-size:'+s.name+'px;line-height:'+(+s.name+8)+'px;font-weight:'+w+'">Rota Hospitalar</div>'
        +'<div class="ds-trow-u">'+esc(s.usage)+'</div></div>';
    });
    h+='</div></div><div class="ds-sub"><h3 class="gk-h3">Tamanhos de toque</h3><div class="ds-tbl">';
    M.controls.forEach(function(s){
      h+='<div class="ds-trow"><div class="ds-trow-m"><b>'+s.name+'</b></div><div><span class="gk-badge gk-badge-plain">'+s.value.replace('px',' px')+'</span></div><div class="ds-trow-u">'+esc(s.usage)+'</div></div>';
    });
    return h+'</div></div>';
  }
  /* ---- como usar e novidades ---- */
  function secComoUsar(){
    return '<ol class="ds-steps">'
      +'<li><b>Importe o kit.</b><span>Um único CSS traz os tokens e todos os componentes <code class="ds-code-i">gk-</code>.</span></li>'
      +'<li><b>Use as variáveis.</b><span>Cor, espaço, raio e altura vêm de <code class="ds-code-i">var(--token)</code>. Valor solto no CSS da tela não entra.</span></li>'
      +'<li><b>Ligue o modo escuro.</b><span>Atributo <code class="ds-code-i">data-theme="dark"</code> no <code class="ds-code-i">&lt;html&gt;</code>. Os tokens trocam sozinhos.</span></li>'
      +'<li><b>Falta um componente?</b><span>Fale com a gente para ele entrar no kit e valer para todas as telas.</span></li></ol>'
      +'<pre class="ds-code">&lt;link rel="stylesheet" href="static/css/kit.css"&gt;\n&lt;script src="static/js/kit-icons.js"&gt;&lt;/script&gt;\n&lt;script src="static/js/kit-ui.js"&gt;&lt;/script&gt;\n\n&lt;html lang="pt-BR" data-theme="dark"&gt;</pre>';
  }
  var NOVIDADES=[
    ['21/12/2026','Link de acompanhamento nas Telas, com todos os estados, a ajuda e o link expirado.'],
    ['21/12/2026','Modo escuro refeito em azul-marinho: neutros da marca, cards sem sombra e stroke mais discreto.'],
    ['21/12/2026','App do motorista com a escala de fontes (12, 13, 14, 16 e 20) e os tamanhos de toque do app em produção.'],
    ['21/12/2026','Fontes do gestor na escala do app em produção e padding lateral das células da tabela em 12 px.'],
    ['21/12/2026','Stroke dos controles mais escuro no claro (line-strong #b4bcc9), para melhorar o contraste.'],
    ['21/12/2026','Foco dos campos só com o stroke azul, sem sombra nem anel.'],
    ['21/12/2026','Cabeçalho da página fixo ao rolar; em subpáginas fica fixo o Voltar.'],
    ['21/12/2026','Menu e tema aplicados antes do primeiro desenho, sem piscar nem pular ao trocar de página.'],
    ['08/12/2026','Primeira versão do design system.']];
  function secNovidades(){
    return '<div class="ds-tbl">'+NOVIDADES.map(function(n){ return '<div class="ds-log-r"><span>'+n[0]+'</span><div>'+esc(n[1])+'</div></div>'; }).join('')+'</div>';
  }
  var FUNDAMENTOS=[
    {id:'cores',title:'Cores',kw:'cor paleta token tema primary status menu',render:secCores},
    {id:'modo-escuro',title:'Modo escuro',kw:'tema escuro dark contraste acessibilidade azul marinho wcag',render:secModoEscuro},
    {id:'tipografia',title:'Tipografia',kw:'fonte manrope texto título tamanho peso',render:secTipografia},
    {id:'celular',title:'App do motorista no celular',kw:'mobile celular toque 44 fonte 16 zoom iphone motorista tamanho',render:secCelular},
    {id:'icones',title:'Ícones',kw:'icone lucide traço',render:secIcones},
    {id:'espacamento',title:'Espaçamento, raios e sombras',kw:'espaço raio sombra altura controle tamanho',render:secEspaco},
    {id:'logo',title:'Logo e marca',kw:'marca identidade flor logotipo',render:secLogo}
  ];

  /* ---------------- Componentes ---------------- */
  var C=[];
  function add(o){ C.push(o); }
  var tick=0;
  function radios(){ tick++; return 'dsr'+tick; }

  var tabela5=function(carregando){ return snip('veiculos:tabela',function(d){
    var rows=d.querySelectorAll('tbody tr'); for(var i=5;i<rows.length;i++) rows[i].remove();
    [].forEach.call(d.querySelectorAll('.gk-empty,#vazio'),function(e){ e.remove(); });
    [].forEach.call(d.querySelectorAll('[hidden]'),function(e){ if(!e.classList.contains('gk-btn')) e.removeAttribute('hidden'); });
    var f=d.querySelector('.gk-tfoot span'); if(f) f.textContent='Mostrando 1–5 de 8';
    var w=d.querySelector('.gk-table-wrap'); if(carregando&&w) w.setAttribute('data-keep-load','');
  }); };
  var toolbarOnly=function(filtrado){ return snip('veiculos:toolbar',function(d){
    [].forEach.call(d.querySelectorAll('.gk-pop'),function(p){ p.remove(); });
    if(filtrado){ var b=d.querySelector('.gk-pop-anchor .gk-btn'); if(b) b.classList.add('is-filtered'); var c=d.querySelector('.gk-btn[hidden]'); if(c) c.removeAttribute('hidden'); }
  }); };
  var toolbarWrap=function(filtrado){ return '<div class="gk-table-wrap">'+toolbarOnly(filtrado)+'</div>'; };
  var vazioBusca=function(){ return snip('veiculos:vazio-busca',function(d){ var e=d.querySelector('.gk-empty'); if(e) e.removeAttribute('hidden'); }); };

  /* ===== Navegação ===== */
  add({id:'menu-lateral',group:'Navegação',title:'Menu lateral',kw:'menu sidebar navegação recolher gaveta perfil azul escuro tema',
    desc:'Menu da plataforma do gestor, azul-marinho nos dois temas: aberto, recolhido só com ícones, com o menu do perfil, no modo escuro ou como gaveta no celular.',
    screen:{pages:[{k:'inicio',l:'Início',src:'../inicio.html'}],
      states:[{l:'Aberto',view:'d'},{l:'Recolhido',view:'d',act:function(w){ var b=w.document.getElementById('gaoTg'); if(b) b.click(); }},{l:'Menu do perfil',view:'d',act:function(w){ var b=w.document.getElementById('gaoPc'); if(b) b.click(); }},{l:'Escuro',view:'d',act:function(w){ w.document.documentElement.setAttribute('data-theme','dark'); }},{l:'Celular',view:'m'},{l:'Gaveta no celular',view:'m',act:function(w){ var b=w.document.querySelector('.gao-burger'); if(b) b.click(); }}]},
    uso:['Desktop (a partir de 900 px): menu aberto com 248 px; o botão de menu no cabeçalho da página recolhe para 76 px, só ícones.','Recolhido, abre por cima ao passar o mouse, sem empurrar a página.','Abaixo de 900 px: menu escondido, abre como gaveta por cima do conteúdo com o fundo escurecido. A barra superior também é azul-marinho.','Azul-marinho nos dois temas (#14264d no claro, #0f1d3d no escuro), sempre mais escuro que o conteúdo. Item ativo com fundo branco translúcido e barra azul à direita.','Seções recolhíveis; a seção da página atual fica sempre aberta.','Rodapé com o usuário: abre Meu perfil, Modo escuro e Sair.','Tema e estado do menu são aplicados antes do primeiro desenho, sem piscar ao trocar de página.'],
    evitar:['Breadcrumb nas páginas principais (só nas subpáginas).','Menu fixo aberto no celular.']});

  add({id:'cabecalho',group:'Navegação',title:'Cabeçalho de página',kw:'título página header voltar breadcrumb periodo',
    desc:'Título da página, com ações à direita. Em subpáginas entra o Voltar e o caminho.',
    rows:[snip('veiculos:page-head'),snip('inicio:head-periodo',function(d){ var p=d.querySelector('.gk-pop'); if(p) p.remove(); }),snip('motorista:subhead')+snip('motorista:back')],
    uso:['Um título por página, sem subtítulo explicativo.','Subpágina: Voltar com seta e texto, sempre para a tela de onde a pessoa veio.','Ações da página ficam à direita.','Fica fixo ao rolar a página; em subpáginas, o que fica fixo é o Voltar.']});

  add({id:'cabecalho-fixo',group:'Navegação',title:'Cabeçalho fixo ao rolar',kw:'sticky fixo rolar scroll cabeçalho voltar topo',
    desc:'O cabeçalho da página acompanha a rolagem. Nas subpáginas, o Voltar é que fica no topo.',
    screen:{pages:[{k:'comandas',l:'Lista (Comandas)',src:'../comandas.html'},{k:'viagem',l:'Subpágina (Viagem)',src:'../viagem.html?v=1047'},{k:'motorista',l:'Subpágina (Motorista)',src:'../motorista.html'}],
      states:[{l:'Desktop',view:'d',act:function(w){ w.scrollTo(0,600); }},{l:'Celular',view:'m',act:function(w){ w.scrollTo(0,600); }}]},
    uso:['Título e ações da página não saem da tela ao rolar a lista.','Subpágina: o Voltar fica fixo no topo e o título rola com o conteúdo.','O fundo do cabeçalho é o da página (bg), para o conteúdo passar por baixo sem aparecer.'],
    evitar:['Cabeçalho alto que roube espaço da lista.','Mais de uma barra fixa no topo.']});

  add({id:'abas',white:true,group:'Navegação',title:'Abas',kw:'tabs abas contador',
    desc:'Troca de visão dentro da mesma página.',
    rows:['<div class="gk-tabs"><button class="gk-tab is-active" type="button">Resumo</button><button class="gk-tab" type="button">Viagens<span class="gk-count">128</span></button><button class="gk-tab" type="button">Ocorrências<span class="gk-count">3</span></button><button class="gk-tab" type="button">Multas<span class="gk-count">2</span></button></div>'],
    uso:['Rótulo curto; a aba ativa fica em azul.','Contador à direita do rótulo, quando ajuda.','Dentro de um card, no topo, com altura que facilita o clique.'],
    evitar:['Usar abas como filtro de dados.']});

  add({id:'paginacao',group:'Navegação',title:'Paginação',kw:'pager rodapé tabela página',
    desc:'Rodapé da tabela com o total exibido e as páginas.',
    rows:['<div class="gk-table-wrap"><div class="gk-tfoot"><span>Mostrando 1–10 de 48</span><div class="gk-pager"><button type="button" class="gk-btn gk-btn-ghost gk-btn-sm" aria-label="Anterior" disabled>'+ic('chevron-left')+'</button><button type="button" class="gk-btn gk-btn-ghost gk-btn-sm is-active">1</button><button type="button" class="gk-btn gk-btn-ghost gk-btn-sm">2</button><button type="button" class="gk-btn gk-btn-ghost gk-btn-sm">3</button><button type="button" class="gk-btn gk-btn-ghost gk-btn-sm" aria-label="Próxima">'+ic('chevron-right')+'</button></div></div></div>'],
    uso:['Texto "Mostrando 1–10 de 48" e as setas.','Seta desativada na primeira e na última página.','No celular a lista não tem paginação: rolagem infinita.']});

  add({id:'rodape',group:'Navegação',title:'Rodapé do sistema',kw:'footer rodapé suporte versão',
    desc:'Fecha a página com direitos, suporte e versão.',
    rows:[snip('veiculos:foot')],
    uso:['No fim da tela, não grudado no conteúdo.','Link para Suporte e versão do sistema.']});

  /* ===== Ações ===== */
  add({id:'botao',group:'Ações',title:'Botão',kw:'botão button primário secundário danger',
    desc:'Dispara a ação da tela. Com ícone sempre que a ação tiver um ícone no sistema.',
    rows:[
      '<button class="gk-btn gk-btn-primary" type="button"><i data-lucide="plus" class="gk-ic"></i>Cadastrar veículo</button>\n<button class="gk-btn gk-btn-secondary" type="button">Cancelar</button>\n<button class="gk-btn gk-btn-ghost" type="button">Limpar filtros</button>\n<button class="gk-btn gk-btn-danger" type="button"><i data-lucide="trash-2" class="gk-ic"></i>Excluir</button>',
      '<button class="gk-btn gk-btn-primary gk-btn-sm" type="button">Pequeno</button>\n<button class="gk-btn gk-btn-primary" type="button">Padrão</button>\n<button class="gk-btn gk-btn-primary gk-btn-lg" type="button">Grande</button>',
      '<button class="gk-btn gk-btn-primary" type="button" disabled>Desabilitado</button>\n<button class="gk-btn gk-btn-secondary" type="button" disabled>Desabilitado</button>\n<button class="gk-btn gk-btn-secondary is-filtered" type="button"><i data-lucide="filter" class="gk-ic"></i>Status<i data-lucide="chevron-down" class="gk-ic gk-caret"></i></button>\n<button class="gk-btn is-done" type="button"><i data-lucide="check" class="gk-ic"></i>Enviado</button>'],
    uso:['Um botão primário por área da tela.','Texto curto, no infinitivo.','Pequeno em tabela e barra de filtros, padrão na maioria das telas, grande no rodapé de painel e modal.','O botão "gordinho" ganha altura, não largura.','No foco só a borda escurece.'],
    evitar:['Dois botões primários lado a lado.','Texto em caixa alta.']});

  add({id:'botao-icone',white:true,group:'Ações',title:'Botão de ícone e ação de linha',kw:'ação linha olho lápis lixeira icon editar excluir fechar',
    desc:'Caixa quadrada com um ícone. Nas linhas de tabela mostra só o ícone, sem texto.',
    rows:[
      '<span class="gk-acts"><button class="gk-act" type="button" aria-label="Ver" title="Ver"><i data-lucide="eye" class="gk-ic"></i></button><button class="gk-act" type="button" aria-label="Editar" title="Editar"><i data-lucide="pencil" class="gk-ic"></i></button><button class="gk-act is-danger" type="button" aria-label="Excluir" title="Excluir"><i data-lucide="trash-2" class="gk-ic"></i></button></span>',
      '<button class="gk-btn gk-btn-secondary gk-btn-icon" type="button" aria-label="Mais ações"><i data-lucide="ellipsis" class="gk-ic"></i></button>\n<button class="gk-btn gk-btn-secondary gk-btn-icon gk-btn-sm" type="button" aria-label="Fechar"><i data-lucide="x" class="gk-ic"></i></button>\n<button class="gk-btn gk-btn-secondary gk-btn-icon gk-btn-round" type="button" aria-label="Adicionar"><i data-lucide="plus" class="gk-ic"></i></button>'],
    uso:['Ordem na linha: ver, editar, por último excluir ou desativar.','Caixa de 32 px com borda fina e ícone cinza de 14 px.','Sempre com aria-label e dica no hover.','Fechar modal e painel: botão de ícone secundário, com contorno.'],
    evitar:['Texto dentro do botão na tabela.','Ícone de outra biblioteca.']});

  add({id:'badge',white:true,group:'Ações',title:'Badge de status',kw:'badge selo status situação ativo inativo',
    desc:'Situação de um registro: fundo claro com texto escuro da mesma cor.',
    rows:[
      '<span class="gk-badge gk-badge-info">Em rota</span>\n<span class="gk-badge gk-badge-ok">Entregue</span>\n<span class="gk-badge gk-badge-warn">Aguardando coleta</span>\n<span class="gk-badge gk-badge-bad">Atrasada</span>\n<span class="gk-badge">Pendente</span>',
      '<span class="gk-badge gk-badge-ok gk-badge-plain">Ativo</span>\n<span class="gk-badge gk-badge-plain">Inativo</span>'],
    uso:['Azul para andamento, verde para concluído, âmbar para espera ou atenção, vermelho para erro, cinza para neutro.','Sem a bolinha (plain) em Ativo e Inativo.','Peso 600, caixa normal.']});

  add({id:'menu-acoes',white:true,group:'Ações',title:'Menu de ações',kw:'dropdown menu popover ações editar excluir',
    desc:'Lista de ações de um item, aberta por um botão.',pop:true,
    rows:['<div class="gk-pop-anchor"><button class="gk-btn gk-btn-secondary gk-btn-icon" type="button" aria-label="Mais ações"><i data-lucide="ellipsis" class="gk-ic"></i></button><div class="gk-pop gk-menu"><button class="gk-menu-item" type="button"><i data-lucide="pencil" class="gk-ic"></i>Editar</button><button class="gk-menu-item is-danger" type="button"><i data-lucide="trash-2" class="gk-ic"></i>Excluir</button></div></div>'],
    uso:['Ações de uma linha: botão de ícone que abre o menu.','Excluir por último, em vermelho.','Fecha com Esc ou ao clicar fora.']});

  add({id:'tooltip',group:'Ações',title:'Tooltip',kw:'dica hover tooltip',
    desc:'Dá nome a um botão só com ícone e mostra o valor de um ponto do gráfico.',
    rows:['<div class="gk-tip" style="position:static;opacity:1">Editar</div>\n<div class="gk-tip" style="position:static;opacity:1">12 comandas</div>'],
    uso:['Só texto curto ou valores, nunca frases explicativas.','Aparece no hover e no foco do teclado.']});

  add({id:'toast',group:'Ações',title:'Confirmação rápida (toast)',kw:'toast aviso sucesso mensagem',
    desc:'Confirma que cadastrou, salvou ou excluiu. Some sozinho.',toast:true,
    rows:['<div class="gk-toast"><span class="gk-toast-ic"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>Veículo cadastrado</div>'],
    uso:['Aparece embaixo, no centro, e some em poucos segundos.','Uma frase curta, no passado.']});

  /* ===== Formulário ===== */
  add({id:'campo-texto',white:true,group:'Formulário',title:'Campo de texto',kw:'input texto campo label erro textarea',
    desc:'Rótulo em cima, mensagem embaixo. O erro some quando a pessoa corrige.',
    rows:['<div class="gk-form" style="width:100%"><div class="gk-grid-2"><div class="gk-field"><label class="gk-label">Placa<span class="gk-req">*</span></label><input class="gk-input" placeholder="ABC-1D23"></div><div class="gk-field"><label class="gk-label">Modelo</label><input class="gk-input" value="Fiat Ducato"></div></div><div class="gk-grid-2"><div class="gk-field is-error"><label class="gk-label">Telefone<span class="gk-req">*</span></label><input class="gk-input" value="(62) 9"><span class="gk-error">Informe um telefone válido.</span></div><div class="gk-field"><label class="gk-label">E-mail</label><input class="gk-input" value="rayane@gao.com.br" disabled><span class="gk-help">O e-mail não pode ser alterado.</span></div></div><div class="gk-field"><label class="gk-label">Descrição</label><textarea class="gk-textarea" placeholder="O que aconteceu, em poucas palavras"></textarea></div></div>'],
    uso:['No máximo 2 campos por linha; o campo principal, como a placa, fica sozinho.','Asterisco vermelho em obrigatório.','Texto dentro do campo em 12 px.'],
    evitar:['Placeholder no lugar do rótulo.','Brilho azul no foco.']});

  add({id:'busca',white:true,group:'Formulário',title:'Busca',kw:'busca search lupa',
    desc:'Campo com lupa, na barra de filtros.',
    rows:['<div class="gk-input-wrap" style="width:320px;max-width:100%"><i data-lucide="search" class="gk-ic"></i><input class="gk-input" placeholder="Busque por placa ou modelo"></div>'],
    uso:['Ocupa o espaço que sobra na barra.','No celular ocupa a linha toda.']});

  add({id:'seletor',white:true,group:'Formulário',title:'Seletor',kw:'select dropdown lista escolha',
    desc:'Escolha em lista: o seletor do sistema no desktop e o nativo do aparelho no celular.',
    rows:['<div class="gk-form" style="width:100%"><div class="gk-grid-2"><div class="gk-field"><label class="gk-label">Tipo<span class="gk-req">*</span></label><select class="gk-select"><option>Van</option><option>Furgão</option><option>Caminhão</option></select></div><div class="gk-field"><label class="gk-label">Categoria</label><select class="gk-select" disabled><option>Escolha o tipo</option></select></div></div></div>'],
    uso:['Em formulário: rótulo em cima e largura total.','Em filtro: o rótulo vai dentro do botão.'],
    evitar:['Chips para escolher uma opção.']});

  function msEx(open){
    var items=['Hospital Santa Clara','Clínica Vida','Laboratório Central','Hotel Bela Vista','Maternidade São José'];
    var chips=open?['Hospital Santa Clara','Clínica Vida']:[];
    return '<div class="gk-ms" style="width:100%;max-width:420px"><div class="gk-ms-field">'+(chips.length?chips.map(function(n){ return '<span class="gk-ms-chip">'+n+'<button type="button" aria-label="Remover">'+ic('x')+'</button></span>'; }).join(''):'<span class="gk-ms-ph">Selecione os clientes</span>')+'</div>'+ic('chevron-down','gk-ms-chev')
      +(open?'<div class="gk-pop gk-menu"><div class="gk-ms-search"><div class="gk-input-wrap">'+ic('search')+'<input class="gk-input gk-input-sm" placeholder="Busque o cliente" autocomplete="off"></div></div><div class="gk-ms-list">'+items.map(function(n,i){ return '<label class="gk-check gk-menu-item"><input type="checkbox"'+(i<2?' checked':'')+'>'+n+'</label>'; }).join('')+'</div></div>':'')+'</div>';
  }
  add({id:'selecao-multipla',white:true,group:'Formulário',title:'Seleção múltipla',kw:'multiselect chips busca lista rotas',
    desc:'Várias opções num campo, com busca e chips.',msst:true,
    rows:[msEx(false),msEx(true)],
    uso:['A lista abre sempre para baixo, com a busca no topo e até 4 itens visíveis.','Itens escolhidos viram chips azuis dentro do campo.','Texto de exemplo em 12 px, igual ao dos inputs.']});

  add({id:'controles',white:true,group:'Formulário',title:'Checkbox, opção única e interruptor',kw:'checkbox radio switch interruptor segmento seg',
    desc:'Escolhas de marcar, de uma só opção e de ligar e desligar.',
    rows:[
      '<label class="gk-check"><input type="checkbox" checked>Entrega</label>\n<label class="gk-check"><input type="checkbox">Coleta</label>\n<label class="gk-check"><input type="checkbox" disabled>Desabilitado</label>',
      (function(){ var n=radios(); return '<div class="gk-radios"><label class="gk-radio"><input type="radio" name="'+n+'" checked>Entrega</label><label class="gk-radio"><input type="radio" name="'+n+'">Coleta</label></div>'; })(),
      snip('veiculos:status-row'),
      '<div class="gk-seg"><button type="button" class="is-active">Por gaiola</button><button type="button">Resumo por categoria</button></div>'],
    uso:['Em opção única, até 3 opções com texto curto; mais que isso, use o seletor.','Interruptor com o estado escrito ao lado (Ativo, Inativo).','Segmento para alternar duas visões da mesma lista.']});

  add({id:'senha',white:true,group:'Formulário',title:'Campo de senha',kw:'senha password olho regras',
    desc:'Com o olho para mostrar e as regras que ficam verdes ao cumprir.',
    rows:['<div class="gk-form" style="width:100%;max-width:360px"><div class="gk-field"><label class="gk-label">Nova senha<span class="gk-req">*</span></label><div class="gk-input-wrap"><i data-lucide="lock" class="gk-ic"></i><input class="gk-input has-eye" type="password" value="Senha1234"><button class="gk-eye" type="button" aria-label="Mostrar senha"><i data-lucide="eye" class="gk-ic"></i></button></div>'+snip('motoristas:pwrules',function(d){ var u=d.querySelector('.gk-pwrules'); u.classList.add('is-open'); [].forEach.call(u.querySelectorAll('li'),function(l,i){ if(i<3) l.classList.add('ok'); }); })+'</div></div>'],
    uso:['Abre em modal quando é para trocar a senha.','As regras aparecem embaixo do campo.']});

  add({id:'upload',white:true,group:'Formulário',title:'Envio de foto e de arquivo',kw:'upload foto arquivo dropzone anexo imagem progresso',
    desc:'Foto de perfil, arquivo por arrastar e anexo de imagens numa mensagem.',
    rows:[
      '<div class="gk-photo"><div class="gk-photo-slot"><i data-lucide="user" class="gk-ic gk-ic-lg"></i></div><div class="gk-photo-actions"><div class="gk-btns"><button class="gk-btn gk-btn-secondary gk-btn-sm" type="button"><i data-lucide="upload" class="gk-ic"></i>Enviar foto</button></div><span class="gk-caption">JPG ou PNG, até 5 MB.</span></div></div>',
      '<div style="width:100%">'+snip('multas:dropzone')+'<div class="gk-prog" style="margin-top:var(--space-3)"><i style="width:60%"></i></div></div>',
      '<div class="gk-attach"><div class="gk-attach-i"><img src="../static/img/le-jardin.jpg" alt=""><span>foto-1.jpg</span><button type="button" class="gk-btn gk-btn-ghost gk-btn-icon gk-btn-sm" aria-label="Remover"><i data-lucide="x" class="gk-ic"></i></button></div></div>\n<button class="gk-btn gk-btn-secondary" type="button"><i data-lucide="image" class="gk-ic"></i>Anexar imagem</button>'],
    uso:['Foto: círculo tracejado com ícone de pessoa, "Enviar foto" e a legenda do formato.','Arquivo: área para arrastar, com barra de andamento durante o envio.','Anexo: miniatura com nome e botão para remover; até 3 por mensagem.']});

  add({id:'quantidade',white:true,group:'Formulário',title:'Quantidade',kw:'quantidade qty mais menos',
    desc:'Campo numérico com botões de menos e mais.',
    rows:[snip('comandas:qty')],uso:['Número centralizado entre os dois botões.']});

  add({id:'secoes-form',white:true,group:'Formulário',title:'Seções e registro de criação',kw:'seção grupo status criado editado data',
    desc:'Agrupa campos e mostra quando o registro foi criado ou editado.',
    rows:['<div class="gk-fgroup" style="width:100%"><h3 class="gk-h3">Dados pessoais</h3><div class="gk-fgrid"><div class="gk-field"><label class="gk-label">Nome</label><input class="gk-input" value="Marina Alves"></div><div class="gk-field"><label class="gk-label">Telefone</label><input class="gk-input" value="(62) 99999-0000"></div></div></div>',snip('veiculos:logrow')],
    uso:['Título de seção em 13 px e peso 600.','Datas de criação e edição no fim do formulário, com ícone de relógio.']});

  /* ===== Filtros ===== */
  add({id:'barra-filtros',group:'Filtros',title:'Barra de filtros',kw:'filtros toolbar busca limpar',
    desc:'Busca e seletores na mesma linha, acima da tabela. "Limpar filtros" só aparece quando algo mudou.',wide:true,
    rows:[toolbarWrap(false),toolbarWrap(true)],
    uso:['No máximo quatro botões de filtro.','Todos os controles da barra têm a mesma altura.','No celular cada filtro ocupa a linha toda e abre como bottom sheet.'],
    evitar:['Filtros em chips.','Botão "Aplicar" para filtro simples.']});

  add({id:'popover-filtro',group:'Filtros',title:'Filtro com checkboxes',kw:'popover filtro checkbox aplicar limpar',
    desc:'Várias opções para restringir a lista.',pop:true,
    rows:[snip('veiculos:pop-filtro')],
    uso:['Abre abaixo do botão, com Limpar e Aplicar no rodapé.','Restringir por um valor só: menu de opções, não checkboxes.']});

  add({id:'periodo',group:'Filtros',title:'Seletor de período',kw:'período data personalizado de até',
    desc:'Tempo é sempre um seletor com opções prontas e Personalizado.',pop:true,
    rows:[snip('inicio:head-periodo',function(d){ var h=d.querySelector('h1'); if(h&&h.parentNode!==d.firstChild) h=h; if(h) h.parentNode.remove(); })],
    uso:['Opções prontas e Personalizado com De, Até e Aplicar.','Fica no cabeçalho da página.'],
    evitar:['Chips com datas soltas.']});

  add({id:'chips',group:'Filtros',title:'Chip de data e de filtro',kw:'chip data filtro aplicado',
    desc:'Mostra a data do dia ou o que já está filtrado.',
    rows:[snip('operacao:datechip')+'<span class="gk-chip">Status: <b>Ativo</b><button class="gk-chip-x" type="button" aria-label="Remover">'+ic('x','gk-ic-sm')+'</button></span>'],
    uso:['Chip de data: estático, sem seta, do tamanho dos botões de filtro.']});

  /* ===== Dados ===== */
  add({id:'tabela',group:'Dados',title:'Tabela',kw:'tabela table linhas loading vazio esqueleto',
    desc:'Lista de registros com barra de filtros, ações por linha e paginação.',wide:true,
    rows:[tabela5(false),tabela5(true),'<div class="gk-table-wrap">'+toolbarOnly(false)+vazioBusca()+'</div>','<div class="gk-table-wrap">'+toolbarOnly(false)+'<div class="gk-empty gk-empty-first"><span class="gk-empty-ic">'+ic('truck')+'</span><b>Nenhum veículo cadastrado</b><span>Cadastre o primeiro veículo para começar.</span><button type="button" class="gk-btn gk-btn-primary">'+ic('plus')+'Cadastrar veículo</button></div></div>'],
    uso:['Linha de 44 px; cabeçalho em caixa normal, sem espaçamento entre letras.','Clicar na linha abre o item; ações só com ícone, ver antes de excluir.','Carregando: esqueleto com brilho e linhas entrando em sequência.','Sem resultado: pede para ajustar a busca. Primeiro uso: estado vazio com a ação principal.','Título da tabela fica fora do card, sem subtítulo.','No celular cada linha vira um item de lista.'],
    evitar:['Coluna de checkbox quando não foi pedida.']});

  add({id:'cards-resumo',group:'Dados',title:'Cards de números',kw:'stats resumo indicador card hero destaque',
    desc:'Totais e indicadores no topo de uma lista ou perfil, com variação.',wide:true,
    rows:[snip('inicio:hero'),snip('inicio:stats'),snip('motorista:stats-grad')],
    uso:['Cada card tem no máximo 320 px e fica alinhado à esquerda.','Variação em verde ou vermelho com seta; card clicável mostra a seta no canto.','A faixa azul leva à Operação de hoje.']});

  add({id:'avisos',group:'Dados',title:'Avisos de ação',kw:'attn aviso atenção ação precisam',
    desc:'Cards baixos que chamam para uma ação.',wide:true,
    rows:[snip('operacao:attn')],
    uso:['Duas linhas: rótulo em cima; destaque e ação na mesma linha embaixo.','Não competem com a tabela e os gráficos.']});

  add({id:'graficos',group:'Dados',title:'Gráficos',kw:'gráfico area rosca colunas donut barra hover',
    desc:'Número ao longo do tempo ou total dividido em partes. Todos têm tooltip no hover.',wide:true,
    html:'<div class="gk-charts" style="width:100%"><div class="gk-card gk-chart"><div class="gk-chart-h"><div class="gk-stat-h"><span class="gk-stat-ic">'+ic('trending-up')+'</span>Taxa de entrega</div><span class="gk-chart-m">Média 97%</span></div><div class="js-area"></div></div><div class="gk-card gk-chart"><div class="gk-chart-h"><div class="gk-stat-h"><span class="gk-stat-ic">'+ic('package')+'</span>Situação das entregas</div><span class="gk-chart-m">44 comandas</span></div><div class="js-donut"></div></div></div><div class="gk-charts" style="width:100%;grid-template-columns:minmax(0,1fr)"><div class="gk-card gk-chart"><div class="gk-chart-h"><div class="gk-stat-h"><span class="gk-stat-ic">'+ic('truck')+'</span>Entregas e coletas</div><span class="gk-chart-m">+8% vs semana anterior</span></div><div class="js-bars"></div></div></div>',
    code:"GK.areaChart(el,{items:[{l:'Seg',v:96.5,t:'segunda, 07 dez',e:'28 comandas entregues'}],unit:'%',one:'%',min:90,max:100,dec:0});\nGK.donut(el,{unit:'comandas',one:'comanda',centro:{v:44,l:'liberadas'},parts:[{n:'Entregues',v:40,c:'var(--ok)'},{n:'Não entregues',v:4,c:'var(--bad)'}]});\nGK.barChart(el,{items:[{l:'Seg',v:12,p:10,t:'segunda, 07 dez',e:'+2 que no período anterior'}],unit:'comandas',one:'comanda'});",
    init:function(n){
      if(!window.GK||!GK.areaChart) return;
      var D=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'], F=['segunda, 07 dez','terça, 08 dez','quarta, 09 dez','quinta, 10 dez','sexta, 11 dez','sábado, 12 dez','domingo, 13 dez'];
      var rate=[96.2,97.1,95.8,98.4,97.6,99.0,98.2], vol=[14,18,16,21,19,9,6], prev=[12,16,17,18,20,8,7];
      GK.areaChart(n.querySelector('.js-area'),{items:D.map(function(d,i){ return {l:d,v:rate[i],t:F[i],e:(vol[i]*2)+' comandas entregues'}; }),unit:'%',one:'%',min:90,max:100,dec:0});
      GK.donut(n.querySelector('.js-donut'),{unit:'comandas',one:'comanda',centro:{v:44,l:'liberadas'},parts:[{n:'Entregues',v:40,c:'var(--ok)'},{n:'Não entregues',v:4,c:'var(--bad)'}]});
      GK.barChart(n.querySelector('.js-bars'),{items:D.map(function(d,i){ var df=vol[i]-prev[i]; return {l:d,v:vol[i],p:prev[i],t:F[i],e:df===0?'Igual ao período anterior':(df>0?'+'+df:'−'+(-df))+' que no período anterior'}; }),unit:'comandas',one:'comanda'});
    },
    uso:['Área para evolução, rosca para como um total se divide, colunas para volume por dia.','Hover mostra o valor; nunca tooltip fixo.','Em monitor grande a largura interna do gráfico é limitada.','Barra cinza nas colunas é o mesmo dia do período anterior.']});

  add({id:'andamento',white:true,group:'Dados',title:'Barra de andamento',kw:'meter prog progresso paradas andamento',
    desc:'Quanto já foi feito, dentro de uma célula de tabela ou de um envio.',
    rows:['<div class="gk-meter"><span>0 de 6</span><span class="gk-meter-b"><i style="width:0%"></i></span></div>\n<div class="gk-meter"><span>5 de 8</span><span class="gk-meter-b"><i style="width:63%"></i></span></div>\n<div class="gk-meter"><span>8 de 8</span><span class="gk-meter-b"><i style="width:100%"></i></span></div>','<div class="gk-prog" style="width:240px"><i style="width:60%"></i></div>'],
    uso:['Barra fina com o número ao lado, na coluna Paradas.','Barra de envio: azul, cresce da esquerda para a direita.']});

  add({id:'lista-dados',group:'Dados',title:'Lista de dados',kw:'dl kv dados detalhe lista definição',
    desc:'Pares rótulo e valor num detalhe.',white:true,
    rows:[snip('viagem:kv'),snip('motorista:hdr-meta')],
    uso:['Rótulo em cinza, valor em destaque.','Informações na mesma linha separadas pela barrinha cinza, nunca por bolinha.']});

  add({id:'estado-vazio',group:'Dados',title:'Estado vazio e alerta',kw:'vazio empty alerta aviso inline',
    desc:'Lista sem nada e avisos inline sobre uma condição da tela.',
    white:true,
    rows:['<div style="width:100%">'+vazioBusca()+'</div>',
      '<div class="gk-alert gk-alert-info" style="width:100%">'+ic('info')+'<div><b>Informação</b>As comandas de hoje já foram liberadas.</div></div>\n<div class="gk-alert gk-alert-ok" style="width:100%">'+ic('check')+'<div><b>Tudo certo</b>Comprovante enviado ao cliente.</div></div>\n<div class="gk-alert gk-alert-warn" style="width:100%">'+ic('triangle-alert')+'<div><b>Atenção</b>2 viagens estão paradas há mais de 30 minutos.</div></div>\n<div class="gk-alert gk-alert-bad" style="width:100%">'+ic('triangle-alert')+'<div><b>Erro</b>Não foi possível enviar a mensagem.</div></div>'],
    uso:['Estado vazio: ícone em quadrado azul claro, título, uma linha de apoio e a ação principal.','Alerta: uma cor por significado – azul informa, verde confirma, âmbar pede atenção, vermelho é erro.']});

  /* ===== Sobreposições ===== */
  add({id:'modal-confirmacao',group:'Sobreposições',title:'Modal de confirmação',kw:'modal confirmar excluir desativar',
    desc:'Confirma, desativa, exclui ou descarta.',frame:280,
    rows:[snip('veiculos:modal-confirma',function(d){ var p=d.querySelector('p'); if(p) p.textContent='O veículo QRT-4A21 será removido da lista. Essa ação não pode ser desfeita.'; }),snip('configuracoes:modal-off')],
    uso:['Ícone em círculo colorido: vermelho para excluir, âmbar para desativar, azul para informar.','Cancelar à esquerda, ação em vermelho à direita.','No celular o modal abre como bottom sheet.']});

  add({id:'modal-form',group:'Sobreposições',title:'Modal de formulário',kw:'modal formulário cadastro',
    desc:'Cadastro de uma etapa só.',frame:620,
    rows:[snip('veiculos:modal-form')],
    uso:['Ícone da entidade em caixinha azul clara antes do título.','Botão de fechar com contorno, no canto.','Na edição o botão salvar começa desabilitado e só liga quando algo muda.','Excluir fica fora do modal de edição.']});

  add({id:'modal-etapas',group:'Sobreposições',title:'Modal em etapas',kw:'modal etapas stepper passos',
    desc:'Cadastro longo dividido em etapas.',frame:660,
    rows:[snip('motoristas:modal-etapas')],
    uso:['Etapas compactas: bolinha de 20 px, ✓ verde ao concluir.','Fundo branco, sem faixa colorida.']});

  add({id:'painel-lateral',group:'Sobreposições',title:'Painel lateral',kw:'drawer painel lateral detalhe linha do tempo mapa',
    desc:'Detalhe de um registro por cima da página, com mapa e linha do tempo.',frame:680,
    rows:[snip('operacao:drawer')],
    uso:['Cadastro e detalhe com 3 a 12 campos ou com mapa e lista.','Fecha no X, no fundo escuro ou no Esc.']});

  add({id:'modal-operacao',group:'Sobreposições',title:'Modais de operação',kw:'modal ocorrência comprovante whatsapp enviar',
    desc:'Registrar ocorrência e enviar comprovante ao cliente.',frame:[800,520],
    rows:[snip('motorista:modal-ocorrencia'),snip('comprovantes:modal-env',function(d){ d.querySelector('.gk-avatar').textContent='HS'; d.querySelector('.gk-rcpt b').textContent='Hospital Santa Clara'; d.querySelector('.gk-rcpt span:not(.gk-avatar)').textContent='(62) 99999-0000'; d.querySelector('.gk-wa>div').textContent='Olá! Segue o comprovante da entrega de hoje, 08/12. Qualquer dúvida, é só responder esta mensagem.'; })],
    uso:['Ocorrência: atraso, falta ou elogio sobre um motorista.','Enviar comprovante: um modal só, com o texto pronto para copiar.']});

  /* ===== Padrões de página ===== */
  add({id:'central-ajuda',group:'Padrões de página',title:'Central de ajuda',kw:'suporte ajuda faq cta busca categorias feedback',
    desc:'Busca centralizada, categorias, perguntas em acordeão e contato.',wide:true,flush:true,
    rows:[snip('suporte:sup'),snip('suporte:feedback')],
    uso:['Largura máxima de 1120 px, centralizada.','Ao buscar, a lista mostra resultados de todas as categorias.','No fim, "Ainda tem uma dúvida?" com o cartão de contato.']});

  add({id:'perfil',group:'Padrões de página',title:'Perfil e configurações',kw:'perfil configurações abas card foto senha',
    desc:'Dados editáveis em abas dentro de um card.',wide:true,flush:true,
    rows:[snip('perfil:perfil',function(d){ var m=d.querySelector('.gk-page-head'); if(m) m.remove(); }),snip('configuracoes:tabs-card')],
    uso:['Abas horizontais dentro de um card, sem menu lateral próprio.','Foto com o mesmo componente do upload; senha em modal.']});

  add({id:'perfil-motorista',group:'Padrões de página',title:'Perfil do motorista',kw:'motorista perfil card pstrip',
    desc:'Cabeçalho de um registro com cards de resumo e histórico.',wide:true,flush:true,
    rows:[snip('motorista:perfil-card')],
    uso:['Card de perfil, depois cards de resumo e a tabela de histórico.']});

  var GRUPOS=['Navegação','Ações','Formulário','Filtros','Dados','Sobreposições','Padrões de página'];

  /* ===== Telas reais ===== */
  var GESTOR=[['login','Login'],['inicio','Início'],['operacao','Operação'],['viagens','Viagens'],['viagem','Viagem'],['comandas','Comandas'],['rotas','Rotas'],['motoristas','Motoristas'],['motorista','Motorista'],['veiculos','Veículos'],['clientes','Clientes'],['cliente','Cliente'],['multas','Multas'],['comprovantes','Comprovantes'],['mensagens','Mensagens'],['suporte','Suporte'],['configuracoes','Configurações'],['perfil','Meu perfil']];
  var MOTORISTA=[['login','Login'],['index','Início'],['carregar','Carregar'],['rota','Rota de entregas'],['entrega','Entrega'],['coleta-rota','Rota de coletas'],['coleta','Coleta'],['checkout','Check-out'],['comprovante','Comprovante'],['resumo','Resumo'],['historico','Histórico'],['abastecimentos','Abastecimentos'],['acidente','Acidente'],['perfil','Perfil'],['qrcode','QR code']];
  var TELAS=[
    {id:'telas-gestor',group:'Telas',title:'Plataforma do gestor',desc:'Telas reais do protótipo, interativas.',kw:'telas gestor login início operação viagens',screen:{pages:GESTOR.map(function(p){ return {k:p[0],l:p[1],src:'../'+p[0]+'.html'}; }),views:true},uso:['Alterne Desktop e Celular para ver a responsividade.','O tema segue o botão Modo escuro do menu.']},
    {id:'telas-motorista',group:'Telas',title:'App do motorista',desc:'Telas reais do app, em tamanho de celular.',kw:'telas motorista app mobile entrega coleta',screen:{pages:MOTORISTA.map(function(p){ return {k:p[0],l:p[1],src:'../motorista/'+p[0]+'.html'}; }),mobileOnly:true},uso:['Interativas: dá para navegar pelo fluxo dentro do quadro.']}
    ,{id:'telas-rastreio',group:'Telas',title:'Link de acompanhamento',desc:'Página pública que o cliente recebe pelo WhatsApp: mapa e painel de status. Fica fora do kit, com CSS próprio.',kw:'telas rastreio acompanhamento link cliente mapa whatsapp entrega coleta expirado ajuda',screen:{pages:[['caminho','A caminho'],['chegando','Chegando'],['chegou','Chegou'],['entregue','Entregue'],['semposicao','Sem posição'],['socoleta','Coleta: a caminho'],['coletachegando','Coleta: chegando'],['coletachegou','Coleta: chegou'],['coletada','Coleta: coletada'],['entregacoleta','Entrega e coleta: coleta a fazer'],['entregacoletada','Entrega e coleta: coletada'],['expirado','Link expirado']].map(function(p){ return {k:p[0],l:p[1],src:'../acompanhamento/index.html#'+p[0]}; }),
      states:[{l:'Desktop',view:'d'},{l:'Celular',view:'m'},{l:'Ajuda no celular',view:'m',act:function(w){ var b=w.document.getElementById(w.document.body.classList.contains('is-exp')?'helpBtn2':'helpBtn'); if(b) b.click(); }},{l:'Ajuda no desktop',view:'d',act:function(w){ var b=w.document.getElementById(w.document.body.classList.contains('is-exp')?'helpBtn2':'helpBtn'); if(b) b.click(); }}]},uso:['Sem modo escuro: é uma página pública, sempre clara.','No desktop o painel fica à esquerda (400 px); no celular, o mapa ocupa a tela e o painel é uma folha embaixo.','Composta por: mapa com marcador do caminhão (azul, cinza sem sinal), origem, pino de destino (verde ao entregar) e rota (sólida no percorrido, 40% no restante); botões Ajuda, centralizar e zoom; painel com status, título, barra, motorista (WhatsApp), comprovante e linha do tempo.']}
  ];

  /* ---------------- Montagem ---------------- */
  function codeOf(c){ return c.code||(c.rows||[c.html]).join('\n\n'); }

  function usoHtml(c){
    return '<div class="ds-uso"><div><h4>Uso</h4><ul class="is-ok">'+c.uso.map(function(u){ return '<li>'+ic('check')+'<span>'+u+'</span></li>'; }).join('')+'</ul></div>'
      +(c.evitar&&c.evitar.length?'<div><h4>Evitar</h4><ul class="is-no">'+c.evitar.map(function(u){ return '<li>'+ic('x')+'<span>'+u+'</span></li>'; }).join('')+'</ul></div>':'')+'</div>';
  }

  function stageHtml(c){
    var cls='ds-stage'+(c.white?' is-white':'')+(c.msst?' ds-msst':'')+(c.flush?' is-flush':'')+(c.pop?' ds-popst':'')+(c.toast?' ds-toast-s':'');
    if(c.html) return '<div class="'+cls+'">'+c.html+'</div>';
    if(c.frame) return c.rows.map(function(r,i){ return '<div class="ds-frame" style="height:'+(Array.isArray(c.frame)?c.frame[i]:c.frame)+'px"><div class="gk-overlay"><div class="gk-scrim"></div>'+r+'</div></div>'; }).join('');
    if(c.wide||c.flush) return '<div class="'+cls+'">'+c.rows.map(function(r){ return '<div class="ds-wide-r">'+r+'</div>'; }).join('')+'</div>';
    return '<div class="'+cls+'">'+c.rows.map(function(r){ return '<div class="ds-stage-r">'+r+'</div>'; }).join('')+'</div>';
  }

  function compNode(c){
    var node=el('article','ds-cmp'+(c.wide||c.frame||c.screen?' is-wide':''));
    var head='<div class="ds-cmp-h"><div><h3 class="gk-h2">'+c.title+'</h3>'+(c.desc?'<p>'+c.desc+'</p>':'')+'</div>'+(c.screen?'':'<button class="gk-btn gk-btn-secondary gk-btn-sm" type="button" data-code aria-expanded="false">'+ic('chevron-down')+'<span>Ver código</span></button>')+'</div>';
    var demo=c.screen?'<div class="ds-cmp-demo js-scr"></div>':'<div class="ds-cmp-demo">'+stageHtml(c)+'<div class="ds-code-w ds-hide"><pre class="ds-code">'+esc(codeOf(c))+'</pre><div style="margin-top:var(--space-2)"><button class="gk-btn gk-btn-secondary gk-btn-sm" type="button" data-copycode>'+ic('copy')+'<span>Copiar código</span></button></div></div></div>';
    node.innerHTML=head+demo+usoHtml(c);
    if(c.screen) screenInit(node.querySelector('.js-scr'),c.screen);
    var tg=node.querySelector('[data-code]');
    if(tg){
      var wrap=node.querySelector('.ds-code-w');
      tg.addEventListener('click',function(){ var open=wrap.classList.toggle('ds-hide')===false; tg.setAttribute('aria-expanded',open); tg.querySelector('span').textContent=open?'Ocultar código':'Ver código'; });
      node.querySelector('[data-copycode]').addEventListener('click',function(){ var s=this.querySelector('span'); copy(codeOf(c)).then(function(){ flash(s,'Copiado'); }); });
    }
    return node;
  }

  /* tela real dentro de um quadro, com Desktop e Celular */
  var screens=[];
  function themeTo(w){ try{ var d=w.document.documentElement; if(document.documentElement.getAttribute('data-theme')==='dark') d.setAttribute('data-theme','dark'); else d.removeAttribute('data-theme'); }catch(e){} }
  function screenInit(host,cfg){
    var st={page:cfg.pages[0],state:cfg.states?cfg.states[0]:null,view:cfg.mobileOnly?'m':(cfg.states?cfg.states[0].view:'d')};
    var bar=el('div','ds-scr-bar');
    if(cfg.pages.length>1){
      var sel=el('select','gk-select gk-input-sm ds-scr-sel'); sel.setAttribute('aria-label','Tela');
      sel.innerHTML=cfg.pages.map(function(p,i){ return '<option value="'+i+'">'+p.l+'</option>'; }).join('');
      sel.addEventListener('change',function(){ st.page=cfg.pages[+sel.value]; load(); }); bar.appendChild(sel);
    }
    var seg;
    if(cfg.states){
      seg=el('div','gk-seg'); seg.innerHTML=cfg.states.map(function(s,i){ return '<button type="button" data-i="'+i+'"'+(i?'':' class="is-active"')+'>'+s.l+'</button>'; }).join('');
      seg.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; [].forEach.call(seg.children,function(x){ x.classList.toggle('is-active',x===b); }); st.state=cfg.states[+b.getAttribute('data-i')]; st.view=st.state.view; load(); });
      bar.appendChild(seg);
    } else if(cfg.views){
      var mob0=window.innerWidth<720; if(mob0) st.view='m'; seg=el('div','gk-seg'); seg.innerHTML='<button type="button" data-v="d"'+(mob0?'':' class="is-active"')+'>Desktop</button><button type="button" data-v="m"'+(mob0?' class="is-active"':'')+'>Celular</button>';
      seg.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; [].forEach.call(seg.children,function(x){ x.classList.toggle('is-active',x===b); }); st.view=b.getAttribute('data-v'); load(); });
      bar.appendChild(seg);
    }
    var stage=el('div','ds-scr-st'), dev=el('div','ds-scr-dev'), fr=document.createElement('iframe'); fr.setAttribute('title','Tela');
    dev.appendChild(fr); stage.appendChild(dev); host.appendChild(bar); host.appendChild(stage);
    function size(){
      var mob=st.view==='m', w=mob?390:1280, h=mob?780:800, avail=stage.clientWidth-(mob?48:32), s=Math.min(1,avail/w);
      fr.style.width=w+'px'; fr.style.height=h+'px'; fr.style.transform='scale('+s+')';
      dev.style.width=(w*s)+'px'; dev.style.height=(h*s)+'px'; dev.className='ds-scr-dev'+(mob?' is-m':'');
    }
    function load(){
      size(); var src=st.page.src, act=st.state&&st.state.act;
      fr.onload=function(){ themeTo(fr.contentWindow); try{ var cd=fr.contentWindow.document, st=cd.createElement('style'); st.textContent='.trocar-proto,.proto{display:none!important}'; cd.head.appendChild(st); }catch(e){} if(act){ setTimeout(function(){ try{ act(fr.contentWindow); }catch(e){} },500); } };
      var cur=fr.getAttribute('src')||''; if(cur===src){ try{ fr.contentWindow.location.reload(); }catch(e){ fr.src=src; } } else if(cur.split('#')[0]===src.split('#')[0]){ fr.src=src; setTimeout(function(){ try{ fr.contentWindow.location.reload(); }catch(e){} },60); } else fr.src=src;
    }
    screens.push({fr:fr,size:size,host:host,started:false,start:function(){ if(this.started) return; this.started=true; load(); }});
  }
  var scrObs=('IntersectionObserver' in window)?new IntersectionObserver(function(list){ list.forEach(function(it){ if(it.isIntersecting){ screens.forEach(function(s){ if(s.host===it.target) s.start(); }); } }); },{rootMargin:'200px'}):null;
  window.addEventListener('resize',function(){ screens.forEach(function(s){ s.size(); }); });

  var entries=[];
  var heroHtml='<section class="ds-hero"><small>Plataforma do gestor e app do motorista</small><h1>Design System</h1>'
    +'<p>Fundamentos, componentes em todos os estados e as telas reais da GAO Logística.</p>'
    +'<div class="ds-hero-n"><div><b>'+FUNDAMENTOS.length+'</b><span>fundamentos</span></div><div><b>'+C.length+'</b><span>componentes</span></div><div><b>'+(GESTOR.length+MOTORISTA.length+1)+'</b><span>telas</span></div><div><b>Manrope</b><span>fonte</span></div></div></section>';
  root.appendChild(el('div',null,heroHtml).firstChild);

  var nav=document.getElementById('dsNav');
  function addGroup(name){ var g=el('div','ds-grp'); g.appendChild(el('div','ds-grp-t',name)); nav.appendChild(g);
    var gh=el('h2','gk-h1 ds-grp-h',name); root.appendChild(gh); g.gh=gh; return g; }
  function addEntry(g,group,it,body){
    var sec=el('section','ds-sec'); sec.id=it.id;
    if(!it.noHead) sec.innerHTML='<header><h2 class="gk-h1" style="font-size:16px;line-height:24px">'+it.title+'</h2></header>';
    if(typeof body==='string') sec.insertAdjacentHTML('beforeend','<div class="ds-sec-b">'+body+'</div>'); else sec.appendChild(body);
    root.appendChild(sec);
    var a=el('a','ds-link',it.title); a.href='#'+it.id; g.appendChild(a);
    entries.push({id:it.id,title:it.title,group:group,kw:(it.kw||''),sec:sec,link:a});
  }

  var gC=addGroup('Começar');
  addEntry(gC,'Começar',{id:'como-usar',title:'Como usar',kw:'instalar importar kit css tokens começar data-theme'},secComoUsar());
  addEntry(gC,'Começar',{id:'novidades',title:'Novidades',kw:'novidades changelog histórico versão mudanças atualizações'},secNovidades());
  var gF=addGroup('Fundamentos');
  FUNDAMENTOS.forEach(function(f){ addEntry(gF,'Fundamentos',f,f.render()); });
  GRUPOS.concat(['Telas']).forEach(function(gn){
    var list=(gn==='Telas'?TELAS:C.filter(function(c){ return c.group===gn; })); if(!list.length) return;
    var g=addGroup(gn);
    list.forEach(function(c){
      var holder=el('div','ds-holder'); var node=compNode(c); holder.appendChild(node);
      addEntry(g,gn,{id:c.id,title:c.title,noHead:true,kw:(c.kw||'')+' '+(c.desc||'')},holder);
      if(c.init) c.init(node);
      if(c.screen&&scrObs) scrObs.observe(node.querySelector('.js-scr'));
    });
  });
  var empty=el('div','ds-noresult','Nenhum resultado para a busca.'); empty.hidden=true; nav.appendChild(empty);
  if(!scrObs) screens.forEach(function(s){ s.start(); });

  /* cópia de token / ícone */
  root.addEventListener('click',function(e){
    var b=e.target.closest('[data-copy]'); if(!b) return;
    var lab=b.querySelector('.ds-sw-u')||b.querySelector('span');
    var old=lab.textContent; copy(b.getAttribute('data-copy')).then(function(){ lab.textContent='Copiado'; clearTimeout(b._t); b._t=setTimeout(function(){ lab.textContent=old; },1200); });
  });
  /* exemplos não navegam */
  root.addEventListener('click',function(e){ var a=e.target.closest('.ds-stage a, .ds-frame a, .ds-wide-r a'); if(a) e.preventDefault(); });

  function medir(){ var c=document.getElementById('dsCtl'); if(!c) return; [].forEach.call(c.children,function(d){ var b=d.querySelector('button'); d.querySelector('.ds-m').textContent=Math.round(b.getBoundingClientRect().height)+' px'; }); }

  /* busca */
  var q=document.getElementById('dsQ');
  function norm(s){ return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
  q.addEventListener('input',function(){
    var v=norm(q.value.trim()), n=0;
    entries.forEach(function(en){
      var hit=!v||norm(en.title+' '+en.kw).indexOf(v)>=0;
      en.sec.classList.toggle('ds-hide',!hit); en.link.classList.toggle('ds-hide',!hit); if(hit) n++;
    });
    [].forEach.call(nav.querySelectorAll('.ds-grp'),function(g){ var off=!g.querySelector('.ds-link:not(.ds-hide)'); g.classList.toggle('ds-hide',off); if(g.gh) g.gh.classList.toggle('ds-hide',off); });
    empty.hidden=n>0;
  });

  /* destaque do item visível */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(list){
      list.forEach(function(it){ if(it.isIntersecting){ entries.forEach(function(en){ en.link.classList.toggle('is-on',en.sec===it.target); }); } });
    },{rootMargin:'-20% 0px -70% 0px'});
    entries.forEach(function(en){ io.observe(en.sec); });
  }

  /* tema */
  var tb=document.getElementById('dsTheme');
  function rotuloTema(){ tb.querySelector('span').textContent=document.documentElement.getAttribute('data-theme')==='dark'?'Modo claro':'Modo escuro'; }
  tb.addEventListener('click',function(){
    var dark=document.documentElement.getAttribute('data-theme')==='dark';
    if(dark) document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme','dark');
    try{ localStorage.setItem('gao_theme',JSON.stringify(dark?'light':'dark')); }catch(e){}
    rotuloTema(); screens.forEach(function(s){ themeTo(s.fr.contentWindow); });
  });
  rotuloTema();

  /* menu no celular */
  var side=document.getElementById('dsSide'), scrim=document.getElementById('dsScrim');
  function menu(open){ side.classList.toggle('is-open',open); scrim.hidden=!open; }
  document.getElementById('dsMenu').addEventListener('click',function(){ menu(true); });
  scrim.addEventListener('click',function(){ menu(false); });
  nav.addEventListener('click',function(e){ if(e.target.closest('.ds-link')) menu(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') menu(false); });

  if(window.GK&&GK.icons) GK.icons(); else if(window.gkIcons) window.gkIcons();
  medir();
  window.addEventListener('load',function(){ medir(); setTimeout(function(){ [].forEach.call(document.querySelectorAll('[data-keep-load]'),function(w){ w.classList.add('is-loading'); }); },900); });
})();
