
(function(){
"use strict";

var SUPA_URL="https://lfsbbzunrattlkfssbjm.supabase.co";
var SUPA_KEY="sb_publishable_5QPnWPkwsW-OShMuXjQWTw_e7q7yhdI";
var VAPID_PUBLIC="BEysYfKYsnjwtr6opvc-yIA9csSVV4h2N1TksHLZl1gyDpFOJXh3vpW3c8c0dqnPAJoQyYS_XHg-MfOAsbo8vKc";
if(!window.supabase){console.error("Supabase JS não carregou.");return;}

var sb=window.supabase.createClient(SUPA_URL,SUPA_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
var currentUser=null,currentProfile=null,isAdmin=false,authMode="login",handling=false;
var baseSalvarPerfil=window.salvarPerfil;
var baseSalvarVenda=window.salvarVenda;

function esc(v){
  return String(v==null?"":v).replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c];
  });
}
function addStyle(){
  var s=document.createElement("style");
  s.textContent=
  ".cfhp-auth{position:fixed;inset:0;z-index:2000;background:linear-gradient(160deg,#dce9f3,#f7f9fb);display:flex;align-items:center;justify-content:center;padding:18px}"+
  ".cfhp-auth.hidden{display:none}.cfhp-auth-card{width:min(440px,100%);background:#fff;border:1px solid #d5e0e9;border-radius:26px;padding:20px;box-shadow:0 22px 60px rgba(32,66,94,.18)}"+
  ".cfhp-auth-logo{width:76px;height:76px;border-radius:22px;margin:0 auto 11px;display:block;border:2px solid #f2ca64;object-fit:cover;background:#17324b}"+
  ".cfhp-auth h2{margin:0;text-align:center;color:#17324b;font-size:25px}.cfhp-auth .lead{text-align:center;color:#71869a;font-size:13px;margin:5px 0 17px}"+
  ".cfhp-auth-tabs{display:grid;grid-template-columns:1fr 1fr;background:#edf3f8;border-radius:13px;padding:4px;margin-bottom:14px}.cfhp-auth-tab{height:42px;border:0;border-radius:10px;background:transparent;color:#60788c;font-weight:900}.cfhp-auth-tab.active{background:#fff;color:#17324b;box-shadow:0 4px 12px rgba(23,50,75,.09)}"+
  ".cfhp-auth-field{margin-bottom:10px}.cfhp-auth-field label{display:block;font-size:11px;font-weight:900;color:#5d7488;margin:0 0 5px;text-transform:uppercase}.cfhp-auth-field input{width:100%;height:48px;border:1px solid #cad9e4;border-radius:12px;background:#f8fbfd;padding:0 12px;outline:0;color:#193047}.cfhp-auth-msg{min-height:18px;font-size:12px;text-align:center;color:#60788c;margin:9px 0}.cfhp-auth-note{font-size:11px;color:#8093a2;text-align:center;line-height:1.45;margin-top:10px}"+
  ".cfhp-header-tools{display:flex;align-items:center;justify-content:flex-start;gap:6px;flex-wrap:wrap;margin-top:7px;position:relative;z-index:4}.cfhp-online-pill{position:absolute!important;top:calc(8px + env(safe-area-inset-top));right:14px;display:inline-flex;align-items:center;background:rgba(255,255,255,.12);color:#dceaf3;border:1px solid rgba(255,255,255,.18);padding:4px 8px;border-radius:999px;font-size:10px;font-weight:900;z-index:2}.cfhp-online-pill.ok{color:#c9f3df;background:rgba(39,139,97,.22)}.cfhp-header-timeoff{position:static;display:inline-flex;align-items:center;padding:5px 8px;border-radius:999px;background:rgba(255,218,112,.15);border:1px solid rgba(255,218,112,.3);color:#ffdf91;font-size:10px;font-weight:900;line-height:1.2;white-space:nowrap;pointer-events:none}.cfhp-header-logout{height:27px;padding:0 10px;border:1px solid rgba(255,255,255,.28);border-radius:999px;background:rgba(255,255,255,.13);color:#fff;font-size:10px;font-weight:900;white-space:nowrap;cursor:pointer}.cfhp-header-logout:active{background:rgba(255,255,255,.25)}"+
  ".cfhp-account{background:linear-gradient(145deg,#eef6fb,#fff);border:1px solid #d2e1ea;border-radius:16px;padding:12px;margin-bottom:12px}.cfhp-account-top{display:flex;justify-content:space-between;gap:10px;align-items:center}.cfhp-account small{display:block;color:#71869a}.cfhp-account strong{display:block;color:#17324b;margin-top:2px}"+
  ".cfhp-admin-team{display:grid;gap:10px}.cfhp-seller{border:1px solid #d7e2ea;border-radius:16px;padding:13px;background:#f9fbfc}.cfhp-seller-head{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.cfhp-seller-head strong{font-size:17px;color:#17324b}.cfhp-seller-metrics{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}.cfhp-seller-metrics div{background:#fff;border-radius:10px;padding:8px}.cfhp-seller-metrics small{display:block;color:#8294a2;font-size:9px;font-weight:900}.cfhp-seller-metrics b{display:block;color:#214866;margin-top:3px;font-size:13px}.cfhp-seller details{margin-top:9px}.cfhp-seller summary{cursor:pointer;color:#49697f;font-weight:900;font-size:12px}.cfhp-admin-edit{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}.cfhp-admin-edit label{font-size:9px;font-weight:900;color:#71869a}.cfhp-admin-edit input{width:100%;height:39px;border:1px solid #cedce6;border-radius:9px;padding:0 8px;background:#fff}"+
  ".cfhp-sync-warn{background:#fff5df;color:#8f6810;border:1px solid #eed291;padding:9px;border-radius:11px;font-size:11px;margin-top:8px}"+
  ".cfhp-filter-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.cfhp-filter-btn{height:42px;border:1px solid #cfdae3;background:#f5f8fb;border-radius:11px;color:#49677e;font-size:11px;font-weight:900}.cfhp-filter-btn.active{background:#17324b;color:#fff;border-color:#17324b}.cfhp-period-fields{display:grid;grid-template-columns:1fr 1fr auto;gap:7px;margin-top:9px;align-items:end}.cfhp-period-fields label{display:block;font-size:9px;font-weight:900;color:#71869a;margin-bottom:4px}.cfhp-period-fields input{width:100%;height:42px;border:1px solid #cedce6;border-radius:10px;padding:0 8px;background:#fff;color:#193047}.cfhp-period-fields .btn{height:42px}.cfhp-sale-detail{margin-top:8px;border-top:1px solid #dde6ed;padding-top:8px}.cfhp-sale-detail-row{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed #dce5ec;font-size:11px;color:#667e90}.cfhp-sale-detail-row:last-child{border-bottom:0}.cfhp-sale-detail-row strong{color:#17324b}.cfhp-seller-zero{font-size:11px;color:#8a9aa6;margin-top:8px}.cfhp-goal-control{margin-top:10px;background:#fff8e8;border:1px solid #efd58d;border-radius:13px;padding:10px}.cfhp-goal-control label{display:block;font-size:10px;font-weight:900;color:#8a6a16;margin-bottom:5px}.cfhp-goal-row{display:grid;grid-template-columns:1fr auto;gap:7px}.cfhp-goal-row input{height:42px;border:1px solid #ddc06c;border-radius:10px;padding:0 10px;background:#fff;color:#17324b;font-weight:900;min-width:0}.cfhp-goal-row .btn{height:42px}.cfhp-goal-current{font-size:11px;color:#7f6a2a;margin-top:6px}"+".cfhp-admin-goal-progress{height:13px;background:#e5edf3;border-radius:999px;overflow:hidden;margin:10px 0 7px;box-shadow:inset 0 1px 2px rgba(20,45,65,.08)}.cfhp-admin-goal-progress>div{height:100%;border-radius:999px;background:linear-gradient(90deg,#e6b83f,#28a36b);transition:width .45s ease}.cfhp-admin-goal-stats{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}.cfhp-admin-goal-stats>div{background:#fff;border:1px solid #eee2bf;border-radius:10px;padding:8px}.cfhp-admin-goal-stats small{display:block;font-size:9px;font-weight:900;color:#8a6a16}.cfhp-admin-goal-stats b{display:block;margin-top:3px;font-size:13px;color:#17324b}"+
  "@media(max-width:480px){.cfhp-filter-tabs{grid-template-columns:1fr 1fr}.cfhp-period-fields{grid-template-columns:1fr 1fr}.cfhp-period-fields .btn{grid-column:1/-1;width:100%}}@media(max-width:380px){.cfhp-admin-edit{grid-template-columns:1fr}}";
  s.textContent +=
    ".cfhp-commission-breakdown{display:grid;gap:7px;margin-top:9px}"+
    ".cfhp-commission-total{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;border-radius:12px;background:#17324b;color:#fff}"+
    ".cfhp-commission-total small{display:block;font-size:9px;font-weight:900;letter-spacing:.04em;color:#c3d2df}"+
    ".cfhp-commission-total strong{font-size:19px;color:#ffda70;white-space:nowrap}"+
    ".cfhp-commission-lines{display:grid;grid-template-columns:1fr 1fr;gap:7px}"+
    ".cfhp-commission-line{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;padding:9px 10px;background:#f7fafc;border:1px solid #e0e8ee;border-radius:11px}"+
    ".cfhp-commission-line b{display:block;font-size:10px;color:#25445d}"+
    ".cfhp-commission-line small{display:block;margin-top:3px;font-size:9px;color:#8193a1}"+
    ".cfhp-commission-line strong{font-size:12px;color:#18754f;white-space:nowrap}"+
    ".cfhp-commission-details{margin-top:9px;border-top:1px solid #dce6ed;padding-top:9px}"+
    ".cfhp-commission-details summary{cursor:pointer;font-size:11px;font-weight:900;color:#49697f}"+
    ".cfhp-commission-breakdown.compact .cfhp-commission-total strong{font-size:16px}"+
    "@media(max-width:380px){.cfhp-commission-lines{grid-template-columns:1fr}.cfhp-commission-line{padding:8px 9px}}";
  s.textContent += ".cfhp-timeoff-card{background:linear-gradient(145deg,#fffaf0,#fff);border:1px solid #efd99e;border-radius:17px;padding:13px;margin:10px 0}.cfhp-timeoff-balance{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#17324b;color:#fff;border-radius:13px;padding:13px}.cfhp-timeoff-balance strong{font-size:30px;color:#ffda70}.cfhp-timeoff-history{display:grid;gap:7px;margin-top:10px}.cfhp-timeoff-row{display:flex;justify-content:space-between;gap:9px;align-items:center;background:#f6f9fb;border:1px solid #dce6ed;border-radius:11px;padding:9px 10px;font-size:11px}.cfhp-timeoff-row b{white-space:nowrap}.cfhp-timeoff-positive{color:#18754f}.cfhp-timeoff-negative{color:#b3444b}.cfhp-timeoff-form{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.cfhp-timeoff-form .field{margin:0}.cfhp-timeoff-form .wide{grid-column:1/-1}.cfhp-timeoff-form input,.cfhp-timeoff-form select{width:100%;height:43px;border:1px solid #cad9e4;border-radius:10px;background:#fff;padding:0 10px;color:#193047}.cfhp-timeoff-form label{display:block;font-size:10px;font-weight:900;color:#5d7488;margin-bottom:4px}.cfhp-timeoff-person{padding:10px;border:1px solid #dce6ed;border-radius:12px;background:#f9fbfc;margin-top:8px}.cfhp-timeoff-person strong{color:#17324b}.cfhp-timeoff-person small{display:block;color:#71869a;margin-top:3px}@media(max-width:380px){.cfhp-timeoff-form{grid-template-columns:1fr}.cfhp-timeoff-form .wide{grid-column:auto}}";
  s.textContent += ".cfhp-admin-panel{display:none}.cfhp-admin-panel.active{display:block}.cfhp-admin-nav{position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;inset:auto 0 0 0!important;transform:none!important;margin:0 auto!important;width:100%;max-width:760px;height:calc(74px + env(safe-area-inset-bottom));padding:7px 7px env(safe-area-inset-bottom);display:none;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;background:linear-gradient(145deg,#17324b,#214866);z-index:1200;border-radius:20px 20px 0 0;box-shadow:0 -8px 28px rgba(22,49,73,.2)}.cfhp-admin-nav button{border:0;background:transparent;color:#b9cad6;border-radius:12px;font-size:10px;font-weight:900;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0}.cfhp-admin-nav button span:first-child{font-size:19px;line-height:1}.cfhp-admin-nav button.active{color:#ffda70;background:rgba(255,255,255,.08)}#screen-admin{padding-bottom:calc(92px + env(safe-area-inset-bottom))}@media(max-width:370px){.cfhp-admin-nav{height:calc(68px + env(safe-area-inset-bottom))}.cfhp-admin-nav button{font-size:9px}}";
  document.head.appendChild(s);
}
function injectUI(){
  var app=document.querySelector(".app");if(app){app.id="appRoot";app.style.display="none";}var nav=document.getElementById("bottomNav");if(nav)nav.style.display="none";
  var a=document.createElement("div");a.id="cfhpAuth";a.className="cfhp-auth";
  a.innerHTML='<div class="cfhp-auth-card">'+
    '<img class="cfhp-auth-logo" src="logo.png" alt="Calcula Fácil HP">'+
    '<h2>Calcula Fácil HP</h2><div class="lead">Entre para salvar vendas, metas e comissão online.</div>'+
    '<div class="cfhp-auth-tabs"><button id="cfhpTabLogin" class="cfhp-auth-tab active" onclick="CFHP.showAuthMode(\'login\')">Entrar</button><button id="cfhpTabSignup" class="cfhp-auth-tab" onclick="CFHP.showAuthMode(\'signup\')">Criar conta</button></div>'+
    '<div id="cfhpSignupName" class="cfhp-auth-field" style="display:none"><label>Nome</label><input id="cfhpAuthName" type="text" placeholder="Nome da vendedora"></div>'+
    '<div class="cfhp-auth-field"><label>Usuário</label><input id="cfhpAuthUsername" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Ex.: gislena"></div>'+
    '<div class="cfhp-auth-field"><label>Senha</label><input id="cfhpAuthPassword" type="password" autocomplete="current-password" placeholder="Sua senha"></div>'+
    '<button id="cfhpAuthButton" class="btn primary full" onclick="CFHP.submitAuth()">Entrar</button><div id="cfhpAuthMsg" class="cfhp-auth-msg"></div>'+
    '<div class="cfhp-auth-note">Cada vendedora usa sua própria conta. O administrador acompanha os resultados pelo mesmo aplicativo.</div></div>';
  document.body.appendChild(a);

  var hero=document.querySelector(".hero");
  if(hero){
    var p=document.createElement("div");p.id="cfhpOnlinePill";p.className="cfhp-online-pill";p.textContent="Conectando...";hero.appendChild(p);
    var f=document.createElement("div");f.id="cfhpHeaderTimeOff";f.className="cfhp-header-timeoff";f.textContent="Saldo de folga: —";
    var tools=document.createElement("div");tools.id="cfhpHeaderTools";tools.className="cfhp-header-tools";tools.appendChild(f);
    var brandText=hero.querySelector(".brand>div:last-child");if(brandText)brandText.appendChild(tools);
    var logout=document.createElement("button");logout.id="cfhpHeaderLogout";logout.type="button";logout.className="cfhp-header-logout";logout.textContent="Sair";logout.setAttribute("aria-label","Sair");logout.addEventListener("click",function(){if(window.CFHP&&typeof window.CFHP.logout==="function")window.CFHP.logout();});
    var photoWrap=document.getElementById("headerProfile");if(photoWrap)photoWrap.appendChild(logout);
  }

  var profile=document.getElementById("screen-profile");
  if(profile){
    var title=profile.querySelector(".pageTitle");
    var box=document.createElement("div");box.id="cfhpAccount";box.className="cfhp-account";
    box.innerHTML='<div class="cfhp-account-top"><div><small>USUÁRIO CONECTADO</small><strong id="cfhpAccountEmail">—</strong></div><button class="btn secondary" style="height:39px" onclick="CFHP.logout()">Sair</button></div><div id="cfhpSyncInfo" style="font-size:11px;color:#6f8394;margin-top:7px">Sincronização online ativa.</div>';
    title.insertAdjacentElement("afterend",box);
    var buttons=[].slice.call(profile.querySelectorAll("button"));
    var adm=buttons.find(function(b){return b.textContent.indexOf("Área ADM")>=0;});
    if(adm){adm.id="cfhpAdminBtn";if(adm.parentElement)adm.parentElement.id="cfhpAdminCard";}
    var claim=document.createElement("div");claim.id="cfhpClaimAdmin";claim.className="card";
    claim.innerHTML='<div class="sectionTitle">Ativar administração</div><div class="notice">Use o código mestre apenas na sua conta de administrador.</div><div class="dateBar" style="margin-top:9px"><input id="cfhpAdminCode" type="password" placeholder="Código mestre"><button class="btn dark" onclick="CFHP.claimAdmin()">Ativar</button></div>';
    var adminCard=document.getElementById("cfhpAdminCard");
    if(adminCard)adminCard.insertAdjacentElement("beforebegin",claim);else profile.appendChild(claim);
  }

  var salesScreen=document.getElementById("screen-sales");
  if(salesScreen && !document.getElementById("cfhpStoreGoalSeller")){
    var salesTitle=salesScreen.querySelector(".pageTitle");
    var storeCard=document.createElement("div");
    storeCard.id="cfhpStoreGoalSeller";
    storeCard.className="metaCard";
    storeCard.innerHTML=
      '<div class="metaTop"><div><div class="sectionTitle" style="margin-bottom:3px">Meta da loja</div><strong id="cfhpStoreGoalValue">R$ 0,00</strong></div><span class="badge" id="cfhpStoreGoalPct">0%</span></div>'+
      '<div class="progress"><div id="cfhpStoreGoalProgress"></div></div>'+
      '<div class="metaGrid">'+
        '<div class="metaMini"><small>VENDIDO PELA LOJA</small><strong id="cfhpStoreSold">R$ 0,00</strong></div>'+
        '<div class="metaMini"><small>FALTA PARA A LOJA</small><strong id="cfhpStoreRemaining">R$ 0,00</strong></div>'+
        '<div class="metaMini"><small>VENDAS DA EQUIPE</small><strong id="cfhpStoreSalesCount">0</strong></div>'+
        '<div class="metaMini"><small>SEU OBJETIVO</small><strong>Meta individual abaixo</strong></div>'+
      '</div>';
    salesTitle.insertAdjacentElement("afterend",storeCard);
    /* Saldo de folgas exibido em formato compacto no cabeçalho. */
  }

  var adminScreen=document.getElementById("screen-admin");
  if(adminScreen){
    var at=adminScreen.querySelector(".pageTitle");

    var filter=document.createElement("div");
    filter.id="cfhpAdminFilter";
    filter.className="card";
    filter.innerHTML=
      '<div class="sectionTitle">Consultar vendas</div>'+
      '<div class="cfhp-filter-tabs">'+
        '<button class="cfhp-filter-btn active" data-filter="today" onclick="CFHP.setAdminFilter(\'today\',this)">Hoje</button>'+
        '<button class="cfhp-filter-btn" data-filter="month" onclick="CFHP.setAdminFilter(\'month\',this)">Este mês</button>'+
        '<button class="cfhp-filter-btn" data-filter="period" onclick="CFHP.setAdminFilter(\'period\',this)">Período</button>'+
        '<button class="cfhp-filter-btn" data-filter="all" onclick="CFHP.setAdminFilter(\'all\',this)">Todas</button>'+
      '</div>'+
      '<div id="cfhpPeriodFields" class="cfhp-period-fields" style="display:none">'+
        '<div><label>De</label><input id="cfhpPeriodStart" type="date"></div>'+
        '<div><label>Até</label><input id="cfhpPeriodEnd" type="date"></div>'+
        '<button class="btn dark" onclick="CFHP.applyAdminPeriod()">Aplicar</button>'+
      '</div>'+
      '<div id="cfhpAdminFilterLabel" class="notice" style="margin-top:9px">Mostrando o movimento de hoje.</div>';

    var team=document.createElement("div");team.id="cfhpTeamCard";team.className="card";
    team.innerHTML='<div class="sectionTitle" id="cfhpTeamTitle">Todas as vendedoras — hoje</div><div id="cfhpTeamList" class="cfhp-admin-team"><div class="empty">Carregando vendedoras...</div></div>';

    var storeGoal=document.createElement("div");
    storeGoal.id="cfhpStoreGoalAdmin";
    storeGoal.className="card";
    storeGoal.innerHTML=
      '<div class="sectionTitle">Meta mensal da loja</div>'+
      '<div class="notice">Essa meta é da loja inteira. A meta individual de cada vendedor continua separada.</div>'+
      '<div class="field" style="margin-top:10px"><label>Valor da meta da loja</label><input class="plainInput" id="cfhpStoreGoalInput" type="number" min="1" step="1000" placeholder="Ex.: 150000"></div>'+
      '<button class="btn primary full" onclick="CFHP.saveStoreGoal()">💾 Salvar meta da loja e avisar equipe</button>'+
      '<div style="margin-top:13px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><strong style="font-size:12px;color:#49677e">PROGRESSO DA META GERAL</strong><strong id="cfhpStoreAdmProgressLabel" style="font-size:13px;color:#17324b">0%</strong></div><div class="cfhp-admin-goal-progress" role="progressbar" aria-label="Progresso da meta geral da loja" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="cfhpStoreAdmProgress" style="width:0%"></div></div></div>'+
      '<div class="metaGrid" style="margin-top:10px">'+
        '<div class="metaMini"><small>VENDIDO NO MÊS</small><strong id="cfhpStoreAdmSold">R$ 0,00</strong></div>'+
        '<div class="metaMini"><small>FALTA</small><strong id="cfhpStoreAdmRemaining">R$ 0,00</strong></div>'+
        '<div class="metaMini"><small>ATINGIDO</small><strong id="cfhpStoreAdmPct">0%</strong></div>'+
        '<div class="metaMini"><small>VENDAS</small><strong id="cfhpStoreAdmCount">0</strong></div>'+
      '</div>';

    var timeoffAdmin=document.createElement("div");
    timeoffAdmin.id="cfhpAdminTimeOff";
    timeoffAdmin.className="card";
    timeoffAdmin.innerHTML='<div class="sectionTitle">Banco de folgas — controle ADM</div><div class="notice">Registre folgas conquistadas ou utilizadas. Abaixo aparecem o saldo atual e todos os lançamentos de cada funcionário.</div><div class="cfhp-timeoff-form"><div class="field wide"><label>Funcionário</label><select id="cfhpTimeOffUser"><option value="">Carregando equipe...</option></select></div><div class="field"><label>Movimento</label><select id="cfhpTimeOffType"><option value="earned">Adicionar folga (+)</option><option value="used">Registrar folga utilizada (−)</option></select></div><div class="field"><label>Quantidade de dias</label><input id="cfhpTimeOffDays" type="number" min="1" step="1" value="1"></div><div class="field"><label>Data</label><input id="cfhpTimeOffDate" type="date"></div><div class="field"><label>Motivo / observação</label><input id="cfhpTimeOffReason" type="text" maxlength="240" placeholder="Ex.: Trabalho no feriado"></div><button class="btn primary full wide" onclick="CFHP.saveTimeOff()">Registrar movimentação</button></div><div class="sectionTitle" style="margin-top:14px">Folgas já registradas por funcionário</div><div id="cfhpAdminTimeOffHistory"><div class="empty">Carregando folgas registradas...</div></div>';

    var resetPasswordCard=document.createElement("div");
    resetPasswordCard.id="cfhpAdminResetPassword";
    resetPasswordCard.className="card";
    resetPasswordCard.innerHTML='<div class="sectionTitle">Redefinir senha do funcionário</div><div class="notice">Se alguém esquecer a senha, selecione o funcionário e cadastre uma nova. O usuário e todo o histórico continuam iguais.</div><div class="cfhp-timeoff-form"><div class="field wide"><label>Funcionário</label><select id="cfhpResetUser"><option value="">Carregando equipe...</option></select></div><div class="field"><label>Nova senha</label><input id="cfhpResetPassword" type="password" minlength="6" maxlength="72" autocomplete="new-password" placeholder="Mínimo de 6 caracteres"></div><div class="field"><label>Confirmar nova senha</label><input id="cfhpResetPasswordConfirm" type="password" minlength="6" maxlength="72" autocomplete="new-password" placeholder="Digite novamente"></div><button class="btn primary full wide" onclick="CFHP.resetEmployeePassword()">Salvar nova senha</button></div>';

    var goalsCard=document.createElement("div");
    goalsCard.id="cfhpAdminGoals";
    goalsCard.className="card";
    goalsCard.innerHTML='<div class="sectionTitle">Metas individuais e comissões</div><div class="notice">Cadastre as metas e as taxas de comissão de cada funcionário em um só lugar.</div><div id="cfhpAdminGoalsList"><div class="empty">Carregando metas e comissões...</div></div>';

    var commissionCard=document.createElement("div");
    commissionCard.id="cfhpCommissionBreakdown";
    commissionCard.className="card";
    commissionCard.innerHTML='<div class="sectionTitle">Comissão por forma de pagamento</div><div class="notice">Os valores acompanham o filtro de datas selecionado acima.</div><div class="cfhp-commission-breakdown"><div class="empty">Carregando comissões...</div></div>';

    at.insertAdjacentElement("afterend",storeGoal);
    storeGoal.insertAdjacentElement("afterend",timeoffAdmin);
    timeoffAdmin.insertAdjacentElement("afterend",resetPasswordCard);
    resetPasswordCard.insertAdjacentElement("afterend",filter);
    filter.insertAdjacentElement("afterend",commissionCard);
    commissionCard.insertAdjacentElement("afterend",team);
    team.insertAdjacentElement("afterend",goalsCard);
  }
  setupAdminWorkspace();
}
function setupAdminWorkspace(){
  var screen=document.getElementById("screen-admin");if(!screen||document.getElementById("cfhpAdminNav"))return;
  var profile=document.getElementById("screen-profile");
  var subtitle=screen.querySelector(".pageTitle p");if(subtitle)subtitle.textContent="Gestão completa da loja: vendas, equipe, metas, comissões e folgas.";
  var account=document.getElementById("cfhpAccount");
  var profileCard=profile&&profile.querySelector("#profilePhotoArea")?profile.querySelector("#profilePhotoArea").closest(".card"):null;
  var stats=screen.querySelector(".stats"),summary=screen.querySelector(".metaCard");
  var history=document.getElementById("admLista")?document.getElementById("admLista").closest(".card"):null;
  var panelDefs=[["sales","Vendas","📊"],["team","Equipe","👥"],["goals","Metas","🎯"],["timeoff","Folgas","🌴"],["profile","Perfil","👤"]];
  var panels={};
  panelDefs.forEach(function(def){var p=document.createElement("div");p.id="cfhpAdminPanel-"+def[0];p.className="cfhp-admin-panel";screen.appendChild(p);panels[def[0]]=p;});
  [stats,summary,document.getElementById("cfhpAdminFilter"),document.getElementById("cfhpCommissionBreakdown"),history].forEach(function(n){if(n)panels.sales.appendChild(n);});
  var team=document.getElementById("cfhpTeamCard");if(team)panels.team.appendChild(team);
  ["cfhpStoreGoalAdmin","cfhpAdminGoals"].forEach(function(id){var n=document.getElementById(id);if(n)panels.goals.appendChild(n);});
  var timeoff=document.getElementById("cfhpAdminTimeOff");if(timeoff)panels.timeoff.appendChild(timeoff);
  var reset=document.getElementById("cfhpAdminResetPassword");if(reset)panels.team.insertBefore(reset,panels.team.firstChild);
  if(account)panels.profile.insertBefore(account,panels.profile.firstChild);
  if(profileCard)panels.profile.appendChild(profileCard);
  var historyTitle=history&&history.querySelector(".sectionTitle");if(historyTitle)historyTitle.id="cfhpAdminSalesHistoryTitle";
  var nav=document.createElement("nav");nav.id="cfhpAdminNav";nav.className="cfhp-admin-nav";
  nav.innerHTML=panelDefs.map(function(d){return '<button type="button" data-admin-tab="'+d[0]+'" onclick="CFHP.adminTab(\''+d[0]+'\')"><span>'+d[2]+'</span><span>'+d[1]+'</span></button>';}).join("");
  document.body.appendChild(nav);
  adminTab("sales");
}
var activeAdminTab="sales";
function adminTab(name){
  if(!isAdmin)return;
  var allowed=["sales","team","goals","timeoff","profile"];if(allowed.indexOf(name)<0)name="sales";activeAdminTab=name;
  document.querySelectorAll(".cfhp-admin-panel").forEach(function(p){var active=p.id==="cfhpAdminPanel-"+name;p.classList.toggle("active",active);p.style.display=active?"block":"none";});
  document.querySelectorAll("#cfhpAdminNav [data-admin-tab]").forEach(function(b){b.classList.toggle("active",b.getAttribute("data-admin-tab")===name);});
  var area=document.querySelector(".content");if(area)area.scrollTo({top:0,behavior:"smooth"});
}
function syncAdminNavigation(name){
  var nav=document.getElementById("cfhpAdminNav");if(!nav)return;
  var show=!!(isAdmin&&name==="admin");nav.style.display=show?"grid":"none";
  if(show)adminTab(activeAdminTab||"sales");
}
function installNavigationBridge(){
  if(window.__cfhpNavBridge||typeof window.navigate!=="function")return;
  var original=window.navigate;window.navigate=function(name){original(name);syncAdminNavigation(name);if(name==="sales"&&!isAdmin)loadEmployeeTimeOff();};window.__cfhpNavBridge=true;
}
function setPill(t,ok){var e=document.getElementById("cfhpOnlinePill");if(e){e.textContent=t;e.classList.toggle("ok",!!ok);}}
function authMsg(t,err){var e=document.getElementById("cfhpAuthMsg");if(e){e.textContent=t||"";e.style.color=err?"#b3444b":"#60788c";}}
function formatTimeOffDate(v){return String(v||"").slice(0,10).split("-").reverse().join("/");}
function timeOffBalance(rows){return (rows||[]).reduce(function(sum,r){return sum+Number(r.days_delta||0);},0);}
function timeOffRowMarkup(r){
  var positive=Number(r.days_delta)>0;
  var days=Math.abs(Number(r.days_delta)||0);
  var action=positive?"Folga adicionada":"Folga utilizada";
  return '<div class="cfhp-timeoff-row"><div><b>'+esc(formatTimeOffDate(r.event_date))+' · '+action+'</b><div style="color:#71869a;margin-top:3px">'+esc(r.reason||"Sem observação")+'</div></div><b class="'+(positive?'cfhp-timeoff-positive':'cfhp-timeoff-negative')+'">'+(positive?'+':'−')+days+' '+(days===1?'dia':'dias')+'</b></div>';
}
async function loadEmployeeTimeOff(){
  if(!currentUser)return;
  var list=document.getElementById("cfhpEmployeeTimeOffHistory"),bal=document.getElementById("cfhpEmployeeTimeOffBalance"),header=document.getElementById("cfhpHeaderTimeOff");
  try{
    var r=await sb.from("cfhp_time_off_entries").select("id,days_delta,event_date,reason,created_at").eq("user_id",currentUser.id).order("event_date",{ascending:false}).order("created_at",{ascending:false});
    if(r.error)throw r.error;
    var rows=r.data||[],balance=timeOffBalance(rows);
    if(bal)bal.textContent=balance+" dia(s)";if(header)header.textContent="Saldo de folga: "+balance+" "+(balance===1?"folga":"folgas");
    if(list)list.innerHTML=rows.length?rows.map(timeOffRowMarkup).join(""):'<div class="empty">Nenhuma folga registrada ainda.</div>';
  }catch(e){console.error("Banco de folgas do funcionário:",e);if(list)list.innerHTML='<div class="empty">Não foi possível carregar suas folgas.</div>';if(bal)bal.textContent="—";if(header)header.textContent="Saldo de folga: indisponível";}
}
async function loadAdminTimeOff(){
  if(!isAdmin)return;
  var select=document.getElementById("cfhpTimeOffUser"),resetSelect=document.getElementById("cfhpResetUser"),history=document.getElementById("cfhpAdminTimeOffHistory");
  try{
    var [pr,entries]=await Promise.all([
      sb.from("cfhp_profiles").select("id,name,username,role").eq("app_code","cfhp").order("name"),
      sb.from("cfhp_time_off_entries").select("id,user_id,days_delta,event_date,reason,created_at").order("event_date",{ascending:false}).order("created_at",{ascending:false})
    ]);
    if(pr.error)throw pr.error;if(entries.error)throw entries.error;
    var profiles=pr.data||[],rows=entries.data||[];
    var dateInput=document.getElementById("cfhpTimeOffDate");if(dateInput&&!dateInput.value)dateInput.value=window.hojeISO();
    var employees=profiles.filter(function(p){return p.role!=="admin";});
    var employeeOptions='<option value="">Selecione o funcionário</option>'+employees.map(function(p){return '<option value="'+esc(p.id)+'" data-username="'+esc(p.username||"")+'">'+esc(p.name)+' ('+esc(p.username||"") +')</option>';}).join("");
    if(select){var old=select.value;select.innerHTML=employeeOptions;if(old)select.value=old;}
    if(resetSelect){var oldReset=resetSelect.value;resetSelect.innerHTML=employeeOptions;if(oldReset)resetSelect.value=oldReset;}
    if(history){
      if(!profiles.length){history.innerHTML='<div class="empty">Nenhum funcionário cadastrado.</div>';return;}
      history.innerHTML=profiles.filter(function(p){return p.role!=="admin";}).map(function(p){
        var own=rows.filter(function(x){return x.user_id===p.id;}),balance=timeOffBalance(own);
        return '<div class="cfhp-timeoff-person"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><strong>'+esc(p.name)+'</strong><b class="'+(balance>0?'cfhp-timeoff-positive':balance<0?'cfhp-timeoff-negative':'')+'">Saldo: '+balance+' '+(balance===1?'folga':'folgas')+'</b></div><small>'+(own.length?own.length+' registro(s) de folga':'Nenhuma folga registrada')+'</small>'+(own.length?'<div class="cfhp-timeoff-history">'+own.map(timeOffRowMarkup).join("")+'</div>':'')+'</div>';
      }).join("");
    }
  }catch(e){console.error("Banco de folgas ADM:",e);if(history)history.innerHTML='<div class="empty">Erro ao carregar o banco de folgas: '+esc(e.message||"")+'</div>';}
}
async function resetEmployeePassword(){
  if(!isAdmin){toast("Somente o ADM pode redefinir senhas.");return;}
  var uid=document.getElementById("cfhpResetUser").value;
  var password=document.getElementById("cfhpResetPassword").value||"";
  var confirmPassword=document.getElementById("cfhpResetPasswordConfirm").value||"";
  if(!uid){toast("Selecione o funcionário.");return;}
  if(password.length<6||password.length>72){toast("A nova senha deve ter entre 6 e 72 caracteres.");return;}
  if(password!==confirmPassword){toast("As senhas não conferem.");return;}
  if(!confirm("Confirma a redefinição da senha deste funcionário?"))return;
  try{
    var selected=document.getElementById("cfhpResetUser");
    var username=selected.options[selected.selectedIndex].getAttribute("data-username")||"";
    if(!username)throw new Error("Não foi possível identificar o usuário do funcionário.");
    var sessionResult=await sb.auth.getSession();
    var session=sessionResult.data&&sessionResult.data.session;
    if(sessionResult.error||!session||!session.access_token)throw new Error("Sua sessão expirou. Entre novamente.");
    var result=await sb.functions.invoke("cfhp-auth",{
      body:{action:"admin_reset_password",username:username,password:password},
      headers:{Authorization:"Bearer "+session.access_token}
    });
    if(result.error){
      var message=result.error.message||"Não foi possível redefinir a senha.";
      try{if(result.error.context&&typeof result.error.context.json==="function"){var detail=await result.error.context.json();if(detail&&detail.error)message=detail.error;}}catch(_){}
      throw new Error(message);
    }
    if(result.data&&result.data.error)throw new Error(result.data.error);
    if(!result.data||result.data.success!==true)throw new Error("O sistema não confirmou a alteração da senha.");
    document.getElementById("cfhpResetPassword").value="";
    document.getElementById("cfhpResetPasswordConfirm").value="";
    toast("Senha redefinida! Entregue a nova senha ao funcionário.");
  }catch(e){console.error("Redefinição de senha:",e);toast(e.message||"Não foi possível redefinir a senha.");}
}
async function saveTimeOff(){
  if(!isAdmin){toast("Somente o ADM pode alterar as folgas.");return;}
  var uid=document.getElementById("cfhpTimeOffUser").value;
  var type=document.getElementById("cfhpTimeOffType").value;
  var days=Number(document.getElementById("cfhpTimeOffDays").value||0);
  var date=document.getElementById("cfhpTimeOffDate").value;
  var reason=(document.getElementById("cfhpTimeOffReason").value||"").trim();
  if(!uid){toast("Selecione o funcionário.");return;}
  if(!Number.isInteger(days)||days<1){toast("Informe uma quantidade inteira de dias.");return;}
  if(!date){toast("Informe a data da movimentação.");return;}
  if(reason.length<2){toast("Informe o motivo da movimentação.");return;}
  try{
    if(type==="used"){
      var prior=await sb.from("cfhp_time_off_entries").select("days_delta").eq("user_id",uid);
      if(prior.error)throw prior.error;
      var balance=timeOffBalance(prior.data||[]);
      if(days>balance){toast("Saldo insuficiente. Disponível: "+balance+" dia(s).");return;}
    }
    var payload={user_id:uid,created_by:currentUser.id,days_delta:type==="used"?-days:days,event_date:date,reason:reason};
    var ins=await sb.from("cfhp_time_off_entries").insert(payload);
    if(ins.error)throw ins.error;
    document.getElementById("cfhpTimeOffDays").value="1";
    document.getElementById("cfhpTimeOffReason").value="";
    toast(type==="used"?"Folga utilizada registrada e descontada.":"Folga adicionada ao saldo.");
    await loadAdminTimeOff();
  }catch(e){console.error("Salvar folga:",e);toast("Não foi possível registrar: "+(e.message||"verifique sua conexão."));}
}
async function loadStoreProgress(){
  if(!currentUser)return null;
  try{
    var r=await sb.rpc("cfhp_store_progress");
    if(r.error)throw r.error;
    var x=Array.isArray(r.data)?r.data[0]:r.data;
    if(!x)return null;
    var goal=Number(x.monthly_goal||0),sold=Number(x.sold_month||0),remaining=Number(x.remaining||0),pct=Number(x.percent||0),count=Number(x.sales_count||0);
    var el=document.getElementById("cfhpStoreGoalValue");if(el)el.textContent=dinheiro(goal);
    el=document.getElementById("cfhpStoreSold");if(el)el.textContent=dinheiro(sold);
    el=document.getElementById("cfhpStoreRemaining");if(el)el.textContent=dinheiro(remaining);
    el=document.getElementById("cfhpStoreSalesCount");if(el)el.textContent=count;
    el=document.getElementById("cfhpStoreGoalPct");if(el)el.textContent=pct.toFixed(1).replace(".",",")+"%";
    el=document.getElementById("cfhpStoreGoalProgress");if(el)el.style.width=Math.min(100,pct)+"%";
    el=document.getElementById("cfhpStoreGoalInput");if(el && document.activeElement!==el)el.value=goal;
    el=document.getElementById("cfhpStoreAdmSold");if(el)el.textContent=dinheiro(sold);
    el=document.getElementById("cfhpStoreAdmRemaining");if(el)el.textContent=dinheiro(remaining);
    el=document.getElementById("cfhpStoreAdmPct");if(el)el.textContent=pct.toFixed(1).replace(".",",")+"%";
    el=document.getElementById("cfhpStoreAdmProgress");if(el)el.style.width=Math.max(0,Math.min(100,pct))+"%";
    el=document.getElementById("cfhpStoreAdmProgressLabel");if(el)el.textContent=pct.toFixed(1).replace(".",",")+"%";
    var progressTrack=document.querySelector("#cfhpStoreGoalAdmin [role=progressbar]");if(progressTrack)progressTrack.setAttribute("aria-valuenow",String(Math.max(0,Math.min(100,pct))));
    el=document.getElementById("cfhpStoreAdmCount");if(el)el.textContent=count;
    return {goal:goal,sold:sold,remaining:remaining,pct:pct,count:count};
  }catch(e){console.warn("Meta da loja",e);return null;}
}
async function saveStoreGoal(){
  if(!isAdmin){toast("Somente o administrador pode alterar a meta da loja.");return;}
  var input=document.getElementById("cfhpStoreGoalInput");
  var goal=Number(input&&input.value||0);
  if(!goal||goal<=0){toast("Digite uma meta da loja maior que zero.");return;}
  try{
    var r=await sb.rpc("cfhp_admin_set_store_goal",{p_goal:goal});
    if(r.error)throw r.error;
    await loadStoreProgress();
    toast("🏪 Meta da loja atualizada para "+dinheiro(goal)+".");
    try{
      var n=await sb.functions.invoke("cfhp-store-goal-notify",{body:{}});
      if(n.error)console.warn("Notificação da meta da loja",n.error);
      else toast("🔔 A nova meta foi enviada para a equipe.");
    }catch(e){console.warn("Notificação da meta da loja",e);}
  }catch(e){
    console.error(e);toast("Não foi possível alterar a meta da loja.");
  }
}
async function joinApp(name){
  try{await sb.auth.updateUser({data:{app:"cfhp",name:name||undefined}});}catch(e){}
  var r=await sb.rpc("cfhp_join",{p_name:name||null});if(r.error)throw r.error;return r.data;
}
async function loadProfile(){
  var r=await sb.from("cfhp_profiles").select("*").eq("id",currentUser.id).eq("app_code","cfhp").maybeSingle();
  if(r.error)throw r.error;
  if(!r.data){await joinApp(currentUser.user_metadata&&currentUser.user_metadata.name||currentUser.email.split("@")[0]);r=await sb.from("cfhp_profiles").select("*").eq("id",currentUser.id).eq("app_code","cfhp").single();if(r.error)throw r.error;}
  currentProfile=r.data;isAdmin=currentProfile.role==="admin";
  var local=window.getProfile();
  window.saveProfileData({nome:currentProfile.name||local.nome||"Vendedor",foto:local.foto||"",meta:Number(currentProfile.monthly_goal||40000),taxaVista:Number(currentProfile.commission_cash||1.3),taxaEntrada:Number(currentProfile.commission_entry||5),taxaPrazo:Number(currentProfile.commission_credit||1.3),taxaCheque:Number(currentProfile.commission_check||1.3)});
  window.renderHeader();window.carregarPerfilForm();updateRole();
  loadEmployeeTimeOff();
}
function updateRole(){
  var em=document.getElementById("cfhpAccountEmail");if(em)em.textContent=currentProfile&&(currentProfile.username||currentProfile.name)||"Conta conectada";
  var c=document.getElementById("cfhpClaimAdmin"),a=document.getElementById("cfhpAdminCard");
  if(c)c.style.display=isAdmin?"none":"block";if(a)a.style.display=isAdmin?"block":"none";
  ["metaInput","taxaVista","taxaEntrada","taxaPrazo","taxaCheque"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.disabled=!isAdmin;el.style.opacity=isAdmin?"1":".72";}
  });
}
function uuid(){return crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){var r=Math.random()*16|0,v=c==="x"?r:(r&3|8);return v.toString(16);});}
function validUuid(v){return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(v||""));}
function cloudRow(v){
  return {id:validUuid(v.cloud_id)?v.cloud_id:uuid(),user_id:currentUser.id,sale_date:v.date||window.hojeISO(),sold_at:v.timestamp||new Date().toISOString(),items:Array.isArray(v.items)?v.items:[],gross_total:Number(v.total||0),discount_amount:Number(v.discount||0),discount_percent:Number(v.percent||0),final_total:Number(v.final||0),payment_method:v.payment||"avista",entry_amount:Number(v.entry||0),remaining_amount:Number(v.remaining||0),installments:Number(v.installments||0),commission_amount:Number(v.commission||0),commission_cash_amount:Number(v.commissionCashAmount||0),commission_entry_amount:Number(v.commissionEntryAmount||0),commission_credit_amount:Number(v.commissionCreditAmount||0),commission_check_amount:Number(v.commissionCheckAmount||0)};
}
function localRow(r){
  return {id:"cloud-"+r.id,cloud_id:r.id,synced_user_id:r.user_id,date:r.sale_date,timestamp:r.sold_at,hora:new Date(r.sold_at).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),items:Array.isArray(r.items)?r.items:[],total:Number(r.gross_total||0),discount:Number(r.discount_amount||0),percent:Number(r.discount_percent||0),final:Number(r.final_total||0),payment:r.payment_method||"avista",entry:Number(r.entry_amount||0),remaining:Number(r.remaining_amount||0),installments:Number(r.installments||0),commission:Number(r.commission_amount||0),commissionCashAmount:Number(r.commission_cash_amount||0),commissionEntryAmount:Number(r.commission_entry_amount||0),commissionCreditAmount:Number(r.commission_credit_amount||0),commissionCheckAmount:Number(r.commission_check_amount||0)};
}
function syncInfo(ok){
  var e=document.getElementById("cfhpSyncInfo");if(e){e.textContent=ok?"✓ Vendas sincronizadas com o painel ADM.":"Sem internet: as vendas ficam neste aparelho e sincronizam depois.";e.className=ok?"":"cfhp-sync-warn";}setPill(ok?"Online":"Modo local",ok);
}
async function syncUp(){
  if(!currentUser||!navigator.onLine)return false;
  var sales=window.getSales(),changed=false,ok=true;
  for(var i=0;i<sales.length;i++){
    var v=sales[i];if(v.synced_user_id===currentUser.id&&validUuid(v.cloud_id))continue;
    try{var row=cloudRow(v),res=await sb.from("cfhp_sales").insert(row);if(res.error&&res.error.code!=="23505")throw res.error;v.cloud_id=row.id;v.synced_user_id=currentUser.id;changed=true;}catch(e){ok=false;console.warn(e);}
  }
  if(changed)window.saveSales(sales);syncInfo(ok);return ok;
}
async function loadEmployeeGoalAdjustment(){
  window.cfhpGoalAdjustment=0;
  if(!currentUser||!navigator.onLine||isAdmin)return 0;
  try{
    var month=monthRange();
    var r=await sb.from("cfhp_sales_adjustments").select("amount").eq("user_id",currentUser.id).lte("period_start",month.end).gte("period_end",month.start);
    if(r.error)throw r.error;
    window.cfhpGoalAdjustment=(r.data||[]).reduce(function(sum,row){return sum+Number(row.amount||0);},0);
    if(typeof window.atualizarPainelVendas==="function")window.atualizarPainelVendas();
    return window.cfhpGoalAdjustment;
  }catch(e){console.warn("Não foi possível carregar a correção da meta individual:",e);return 0;}
}
async function syncDown(){
  if(!currentUser||!navigator.onLine)return false;
  try{
    var r=await sb.from("cfhp_sales").select("*").eq("user_id",currentUser.id).order("sold_at",{ascending:true});if(r.error)throw r.error;
    var local=window.getSales(),unsynced=local.filter(function(v){return !(v.synced_user_id===currentUser.id&&validUuid(v.cloud_id));});
    window.saveSales((r.data||[]).map(localRow).concat(unsynced));window.atualizarPainelVendas();syncInfo(true);return true;
  }catch(e){console.warn(e);syncInfo(false);return false;}
}
async function handleSession(session){
  if(handling)return;handling=true;
  try{
    var auth=document.getElementById("cfhpAuth"),app=document.getElementById("appRoot");
    if(!session){currentUser=null;currentProfile=null;isAdmin=false;if(auth)auth.classList.remove("hidden");if(app)app.style.display="none";var nav=document.getElementById("bottomNav");if(nav)nav.style.display="none";setPill("Desconectado",false);handling=false;return;}
    currentUser=session.user;if(auth)auth.classList.add("hidden");if(app)app.style.display="flex";var nav=document.getElementById("bottomNav");if(nav)nav.style.display="grid";setPill(navigator.onLine?"Online":"Modo local",navigator.onLine);
    await loadProfile();await syncUp();await syncDown();await loadEmployeeGoalAdjustment();await loadStoreProgress();updateRole();await loadEmployeeTimeOff();
  }catch(e){console.error(e);authMsg("Não foi possível carregar sua conta: "+(e.message||e),true);}finally{handling=false;}
}
async function saveCloudProfile(){
  if(!currentUser)return;
  var p=window.getProfile(),r;
  if(isAdmin){
    r=await sb.rpc("cfhp_admin_update_profile",{p_user_id:currentUser.id,p_name:p.nome,p_goal:Number(p.meta||0),p_cash:Number(p.taxaVista||0),p_entry:Number(p.taxaEntrada||0),p_credit:Number(p.taxaPrazo||0),p_check:Number(p.taxaCheque||0)});
    if(r.error)throw r.error;currentProfile=r.data;
  }else{
    r=await sb.from("cfhp_profiles").update({name:p.nome}).eq("id",currentUser.id).select().single();
    if(r.error)throw r.error;currentProfile=r.data;
    await loadProfile();
  }
}
window.salvarPerfil=async function(){baseSalvarPerfil();try{await saveCloudProfile();toast("Perfil salvo no aparelho e na nuvem.");}catch(e){console.warn(e);toast("Perfil salvo neste aparelho. Vai sincronizar quando possível.");}};
window.salvarVenda=function(v){baseSalvarVenda(v);setTimeout(async function(){await syncUp();await loadStoreProgress();},0);};
window.excluirVenda=async function(id){
  var sales=window.getSales(),v=sales.find(function(x){return x.id===id;});if(!v)return;if(!confirm("Apagar esta venda?"))return;
  window.saveSales(sales.filter(function(x){return x.id!==id;}));window.atualizarPainelVendas();
  if(v.cloud_id&&currentUser&&navigator.onLine)await sb.from("cfhp_sales").delete().eq("id",v.cloud_id);
};
window.limparVendasDaData=async function(){
  var hoje=window.hojeISO(),inicio=document.getElementById("filtroDataInicio").value||hoje,fim=document.getElementById("filtroDataFim").value||hoje;
  if(inicio>fim){toast("A data inicial deve ser anterior ou igual à data final.");return}
  var sales=window.getSales(),count=sales.filter(function(v){var data=String(v.date||"");return data>=inicio&&data<=fim}).length;
  if(!count){toast("Não há vendas neste período.");return}
  var inicioBR=inicio.split("-").reverse().join("/"),fimBR=fim.split("-").reverse().join("/");
  if(!confirm("Apagar "+count+" venda(s) do período de "+inicioBR+" a "+fimBR+"? Esta ação não pode ser desfeita."))return;
  window.saveSales(sales.filter(function(v){var data=String(v.date||"");return data<inicio||data>fim;}));window.atualizarPainelVendas();
  if(currentUser&&navigator.onLine)await sb.from("cfhp_sales").delete().eq("user_id",currentUser.id).gte("sale_date",inicio).lte("sale_date",fim);
};
function daysLeft(){var d=new Date(),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),c=0;for(var day=d.getDate();day<=last;day++){if(new Date(d.getFullYear(),d.getMonth(),day).getDay()!==6)c++;}return Math.max(1,c);}
function range(){var d=new Date(),y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0");return {start:y+"-"+m+"-01",end:y+"-"+m+"-31"};}
function sum(p,sales){
  var total=sales.reduce(function(a,v){return a+Number(v.final_total||0);},0),comm=sales.reduce(function(a,v){return a+Number(v.commission_amount||0);},0),goal=Number(p.monthly_goal||0),missing=Math.max(0,goal-total);
  return {total:total,comm:comm,goal:goal,missing:missing,daily:missing/daysLeft(),pct:goal>0?total/goal*100:0,count:sales.length};
}
var adminFilterMode="today",adminPeriodStart="",adminPeriodEnd="",adminProfilesCache=[],adminSalesCache=[];

function todayRange(){var d=window.hojeISO();return {start:d,end:d,label:"Hoje"};}
function monthRange(){var d=new Date(),y=d.getFullYear(),n=d.getMonth()+1,m=String(n).padStart(2,"0"),last=new Date(y,n,0).getDate();return {start:y+"-"+m+"-01",end:y+"-"+m+"-"+String(last).padStart(2,"0"),label:"Este mês"};}
function currentAdminRange(){
  if(adminFilterMode==="today")return todayRange();
  if(adminFilterMode==="month")return monthRange();
  if(adminFilterMode==="period")return {start:adminPeriodStart||window.hojeISO(),end:adminPeriodEnd||window.hojeISO(),label:"Período"};
  return {start:null,end:null,label:"Todas as vendas"};
}
function filterLabel(r){
  if(adminFilterMode==="today")return "Mostrando o movimento de hoje.";
  if(adminFilterMode==="month")return "Mostrando todas as vendas deste mês.";
  if(adminFilterMode==="all")return "Mostrando todo o histórico disponível.";
  return "Mostrando de "+String(r.start).split("-").reverse().join("/")+" até "+String(r.end).split("-").reverse().join("/")+".";
}
async function fetchAllAdminSales(start,end,userId){
  var page=0,size=1000,all=[];
  while(true){
    var from=page*size,to=from+size-1;
    var q=sb.from("cfhp_sales").select("*").order("sold_at",{ascending:false}).range(from,to);
    if(start)q=q.gte("sale_date",start);
    if(end)q=q.lte("sale_date",end);
    if(userId)q=q.eq("user_id",userId);
    var r=await q;
    if(r.error)throw r.error;
    var batch=r.data||[];
    all=all.concat(batch);
    if(batch.length<size)break;
    page++;
  }
  return all;
}
function commissionParts(v,profiles){
  var total=Number(v.commission_amount||v.commission||0);
  var cash=Number(v.commission_cash_amount??v.commissionCashAmount??0);
  var entry=Number(v.commission_entry_amount??v.commissionEntryAmount??0);
  var credit=Number(v.commission_credit_amount??v.commissionCreditAmount??0);
  var check=Number(v.commission_check_amount??v.commissionCheckAmount??0);
  if(Math.abs(cash)+Math.abs(entry)+Math.abs(credit)+Math.abs(check)<0.005&&total>0){
    var method=v.payment_method||v.payment||"avista";
    if(method==="avista")cash=total;
    else if(method==="cartao")credit=total;
    else if(method==="cheque")check=total;
    else if(method==="crediario"){
      var profile=(profiles||[]).find(function(p){return p.id===v.user_id;})||{};
      var rawEntry=Math.max(0,Number(v.entry_amount??v.entry??0))*Math.max(0,Number(profile.commission_entry??5));
      var rawCredit=Math.max(0,Number(v.remaining_amount??v.remaining??0))*Math.max(0,Number(profile.commission_credit??1.3));
      entry=rawEntry+rawCredit>0?Math.round(total*rawEntry/(rawEntry+rawCredit)*100)/100:Math.round(total/2*100)/100;
      credit=Math.round((total-entry)*100)/100;
    }
  }
  return {cash:cash,entry:entry,credit:credit,check:check,total:total};
}
function summarizeCommissionByPayment(sales,profiles){
  var s={cashBase:0,cash:0,entryBase:0,entry:0,cardBase:0,card:0,carneBase:0,carne:0,checkBase:0,check:0,total:0};
  (sales||[]).forEach(function(v){
    var method=v.payment_method||v.payment||"avista",final=Number(v.final_total??v.final??0),entryBase=Number(v.entry_amount??v.entry??0),remaining=Number(v.remaining_amount??v.remaining??0),p=commissionParts(v,profiles);
    if(method==="avista"){s.cashBase+=final;s.cash+=p.cash;}
    else if(method==="cartao"){s.cardBase+=final;s.card+=p.credit;}
    else if(method==="cheque"){s.checkBase+=final;s.check+=p.check;}
    else if(method==="crediario"){s.entryBase+=entryBase;s.entry+=p.entry;s.carneBase+=remaining;s.carne+=p.credit;}
    s.total+=Number(v.commission_amount??v.commission??p.total);
  });
  return s;
}
function commissionBreakdownMarkup(sales,profiles,compact){
  var s=summarizeCommissionByPayment(sales,profiles);
  var rows=[
    ["À vista",s.cashBase,s.cash],
    ["Entrada do crediário",s.entryBase,s.entry],
    ["Cartão",s.cardBase,s.card],
    ["Saldo do carnê",s.carneBase,s.carne],
    ["Cheque",s.checkBase,s.check]
  ];
  return '<div class="cfhp-commission-breakdown'+(compact?' compact':'')+'">'+
    '<div class="cfhp-commission-total"><div><small>COMISSÃO TOTAL</small><strong>'+dinheiro(s.total)+'</strong></div><span style="font-size:10px;color:#c3d2df">'+(sales||[]).length+' venda(s)</span></div>'+
    '<div class="cfhp-commission-lines">'+rows.map(function(row){
      return '<div class="cfhp-commission-line"><div><b>'+row[0]+'</b><small>Base: '+dinheiro(row[1])+'</small></div><strong>'+dinheiro(row[2])+'</strong></div>';
    }).join('')+'</div></div>';
}
async function loadAdminData(){
  var team=document.getElementById("cfhpTeamList");
  if(team)team.innerHTML='<div class="empty">Carregando equipe...</div>';
  try{
    var r=currentAdminRange();
    var pr=await sb.from("cfhp_profiles").select("*").eq("app_code","cfhp").order("name");
    if(pr.error)throw pr.error;
    var allSales=await fetchAllAdminSales(r.start,r.end,null);
    var month=monthRange();
    var monthSales=[];
    try{
      monthSales=await fetchAllAdminSales(month.start,month.end,null);
    }catch(monthError){
      console.warn("Não foi possível carregar vendas do mês para a barra de metas:",monthError);
      monthSales=allSales;
    }
    var adjResult=await sb.from("cfhp_sales_adjustments").select("*").lte("period_start",month.end).gte("period_end",month.start);
    if(adjResult.error)throw adjResult.error;
    var monthAdjustments=adjResult.data||[];
    adminProfilesCache=pr.data||[];
    adminSalesCache=allSales;
    renderAdminSummary(adminProfilesCache,adminSalesCache,r);
    renderTeam(adminProfilesCache,adminSalesCache,r,monthSales,monthAdjustments);
    renderAdminGoals(adminProfilesCache,monthSales,monthAdjustments);
    renderSales(adminSalesCache,adminProfilesCache,"Vendas — "+r.label);
    await loadStoreProgress();
    await loadAdminTimeOff();
    var lab=document.getElementById("cfhpAdminFilterLabel");if(lab)lab.textContent=filterLabel(r);
  }catch(e){
    console.error("Erro ao carregar painel ADM:",e);
    var msg=String(e&& (e.message||e.details||e.hint)||"Falha desconhecida");
    if(team)team.innerHTML='<div class="empty">Falha ao carregar vendas: '+esc(msg)+'</div>';
    var breakdown=document.querySelector("#cfhpCommissionBreakdown .cfhp-commission-breakdown");
    if(breakdown)breakdown.innerHTML='<div class="empty">Falha ao carregar comissões: '+esc(msg)+'</div>';
  }
}
function renderAdminSummary(profiles,sales,r){
  var total=sales.reduce(function(a,v){return a+Number(v.final_total||0);},0);
  var discounts=sales.reduce(function(a,v){return a+Number(v.discount_amount||0);},0);
  var comm=sales.reduce(function(a,v){return a+Number(v.commission_amount||0);},0);
  document.getElementById("admVendedor").textContent=profiles.length+" vendedora(s)";
  document.getElementById("admVendaMes").textContent=dinheiro(total);
  document.getElementById("admFalta").textContent=dinheiro(discounts);
  document.getElementById("admComissao").textContent=dinheiro(comm);
  document.getElementById("admMeta").textContent=sales.length+" venda(s)";
  document.getElementById("admPct").textContent=sales.length?dinheiro(total/sales.length):dinheiro(0);
  document.getElementById("admDiaria").textContent=r.label;
  document.getElementById("admQtd").textContent=sales.length;
  document.getElementById("admProgress").style.width=sales.length?"100%":"0%";
  var stats=document.querySelectorAll("#screen-admin .stats .stat small");
  if(stats[0])stats[0].textContent="VENDEDORAS";
  if(stats[1])stats[1].textContent="TOTAL VENDIDO";
  if(stats[2])stats[2].textContent="DESCONTOS";
  if(stats[3])stats[3].textContent="COMISSÃO";
  var minis=document.querySelectorAll("#screen-admin .metaMini small");
  if(minis[0])minis[0].textContent="QUANTIDADE";
  if(minis[1])minis[1].textContent="MÉDIA POR VENDA";
  if(minis[2])minis[2].textContent="FILTRO";
  if(minis[3])minis[3].textContent="VENDAS";
  var breakdown=document.querySelector("#cfhpCommissionBreakdown .cfhp-commission-breakdown");
  if(breakdown)breakdown.outerHTML=commissionBreakdownMarkup(sales,profiles,false);
}
window.abrirAdmin=async function(){
  if(!isAdmin){toast("Esta conta não tem acesso de administrador.");return;}
  window.navigate("admin");
  adminFilterMode="today";
  var fields=document.getElementById("cfhpPeriodFields");if(fields)fields.style.display="none";
  document.querySelectorAll(".cfhp-filter-btn").forEach(function(b){b.classList.toggle("active",b.dataset.filter==="today");});
  await loadAdminData();
  adminTab("sales");
};
function renderTeam(profiles,sales,r,monthSales,adjustments){
  var list=document.getElementById("cfhpTeamList");if(!list)return;list.innerHTML="";
  var title=document.getElementById("cfhpTeamTitle");if(title)title.textContent="Equipe — "+r.label.toLowerCase();
  var employees=(profiles||[]).filter(function(p){return p.role!=="admin";});
  if(!employees.length){list.innerHTML='<div class="empty">Nenhum funcionário cadastrado.</div>';return;}
  employees.forEach(function(p){
    var own=sales.filter(function(v){return v.user_id===p.id;});
    var total=own.reduce(function(a,v){return a+Number(v.final_total||0);},0);
    var desc=own.reduce(function(a,v){return a+Number(v.discount_amount||0);},0);
    var comm=own.reduce(function(a,v){return a+Number(v.commission_amount||0);},0);
    var ownAdjustments=(adjustments||[]).filter(function(a){return a.user_id===p.id;});
    var adjustmentTotal=ownAdjustments.reduce(function(a,v){return a+Number(v.amount||0);},0);
    var displayedTotal=total+adjustmentTotal;
    var monthOwn=(monthSales||[]).filter(function(v){return v.user_id===p.id;});
    var monthSalesTotal=monthOwn.reduce(function(a,v){return a+Number(v.final_total||0);},0);
    var monthAdjustmentTotal=(adjustments||[]).filter(function(a){return a.user_id===p.id;}).reduce(function(a,v){return a+Number(v.amount||0);},0);
    var monthSold=monthSalesTotal+monthAdjustmentTotal,monthGoal=Number(p.monthly_goal||40000);
    var monthPct=monthGoal>0?monthSold/monthGoal*100:0,monthBarPct=Math.max(0,Math.min(100,monthPct));
    var monthMissing=Math.max(0,monthGoal-monthSold),dailyNeeded=monthMissing/workdaysRemainingThisMonth();
    var today=window.hojeISO(),todayTotal=monthOwn.filter(function(v){return String(v.sale_date||"").slice(0,10)===today;}).reduce(function(a,v){return a+Number(v.final_total||0);},0);
    var goalProgress='<div style="margin-top:10px;padding:9px;background:#fff8e8;border:1px solid #efd58d;border-radius:11px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:10px;color:#765d1c;font-weight:900"><span>PROGRESSO DA META DO MÊS</span><span>'+monthPct.toFixed(1).replace(".",",")+'%</span></div><div class="cfhp-admin-goal-progress"><div style="width:'+monthBarPct.toFixed(2)+'%;background:'+goalBarColor(monthPct)+'"></div></div><div style="font-size:11px;color:#6f6a58">Vendido: <b>'+dinheiro(monthSold)+'</b> · Falta: <b>'+dinheiro(monthMissing)+'</b></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px"><div style="background:#fff;border-radius:8px;padding:7px"><small style="display:block;font-size:9px;color:#8a6a16;font-weight:900">VENDIDO HOJE</small><b style="font-size:12px;color:#17324b">'+dinheiro(todayTotal)+'</b></div><div style="background:#fff;border-radius:8px;padding:7px"><small style="display:block;font-size:9px;color:#8a6a16;font-weight:900">PRECISA VENDER POR DIA</small><b style="font-size:12px;color:#17324b">'+dinheiro(dailyNeeded)+'</b></div></div></div>';
    var adjustmentNote=adjustmentTotal>0?'<div style="margin-top:6px;padding:7px 9px;border-radius:8px;background:#fff8e8;color:#8a6418;font-size:11px">Correção de vendas excluídas: <b>+'+dinheiro(adjustmentTotal)+'</b></div>':"";
    var card=document.createElement("div");card.className="cfhp-seller";
    var detail=own.length?'<div class="cfhp-sale-detail">'+own.map(function(v){var h="";try{h=new Date(v.sold_at).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});}catch(e){}return '<div class="cfhp-sale-detail-row"><span>'+esc(h)+' · '+esc(v.payment_method)+'</span><strong>'+dinheiro(v.final_total)+'</strong></div>';}).join("")+'</div>':'<div class="cfhp-seller-zero">Nenhuma venda registrada neste filtro.</div>';
    card.innerHTML='<div class="cfhp-seller-head"><div><strong>'+esc(p.name)+'</strong><div style="font-size:10px;color:#8092a1;margin-top:2px">Usuário: <b>'+esc(p.username||"—")+'</b></div></div><span class="badge">'+own.length+' venda(s)</span></div>'+
      '<div class="cfhp-seller-metrics"><div><small>VENDAS</small><b>'+own.length+'</b></div><div><small>TOTAL</small><b>'+dinheiro(displayedTotal)+'</b></div><div><small>DESCONTOS</small><b>'+dinheiro(desc)+'</b></div><div><small>COMISSÃO</small><b>'+dinheiro(comm)+'</b></div></div>'+goalProgress+adjustmentNote+detail+
      '<button class="btn secondary full" type="button" style="margin-top:9px;height:42px" data-view="'+esc(p.id)+'" aria-expanded="false">Ver histórico completo</button>'+
      '<div data-history-panel="'+esc(p.id)+'" hidden style="margin-top:10px"></div>';
    var historyButton=card.querySelector("[data-view]");
    historyButton.onclick=function(){toggleEmployeeHistory(historyButton,p.id,p.name,card.querySelector("[data-history-panel]"));};
    list.appendChild(card);
  });
}
function goalBarColor(percent){var value=Math.max(0,Math.min(100,Number(percent)||0));var hue=Math.round(value*1.2);return "hsl("+hue+", 76%, 43%)";}
function workdaysRemainingThisMonth(){var d=new Date(),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),count=0;for(var day=d.getDate();day<=last;day++){if(new Date(d.getFullYear(),d.getMonth(),day).getDay()!==6)count++;}return Math.max(1,count);}
function renderAdminGoals(profiles,monthSales,adjustments){
  var list=document.getElementById("cfhpAdminGoalsList");if(!list)return;
  var employees=(profiles||[]).filter(function(p){return p.role!=="admin";});
  if(!employees.length){list.innerHTML='<div class="empty">Nenhum funcionário cadastrado.</div>';return;}
  list.innerHTML=employees.map(function(p){
    var own=(monthSales||[]).filter(function(v){return v.user_id===p.id;});
    var salesTotal=own.reduce(function(a,v){return a+Number(v.final_total||0);},0);
    var ownAdjustments=(adjustments||[]).filter(function(a){return a.user_id===p.id;});
    var adjustmentTotal=ownAdjustments.reduce(function(a,v){return a+Number(v.amount||0);},0);
    var sold=salesTotal+adjustmentTotal;
    var goal=Number(p.monthly_goal||40000),pct=goal>0?sold/goal*100:0,barPct=Math.max(0,Math.min(100,pct));
    var missing=Math.max(0,goal-sold),daysRemaining=workdaysRemainingThisMonth(),dailyNeeded=missing/daysRemaining;
    var today=window.hojeISO(),todayTotal=own.filter(function(v){return String(v.sale_date||"").slice(0,10)===today;}).reduce(function(a,v){return a+Number(v.final_total||0);},0);
    var adjustmentLine=adjustmentTotal>0?'<div class="cfhp-goal-current" style="color:#9a6b16">Correção registrada: <b>+'+dinheiro(adjustmentTotal)+'</b><br><small>'+ownAdjustments.map(function(a){return esc(a.reason||"Ajuste")+' · '+String(a.period_start).split("-").reverse().join("/")+' a '+String(a.period_end).split("-").reverse().join("/");}).join("<br>")+'</small></div>':'';
    return '<div class="cfhp-timeoff-person"><strong>'+esc(p.name)+'</strong><div class="cfhp-goal-control"><label>META INDIVIDUAL MENSAL</label><div class="cfhp-goal-row"><input id="goal-'+esc(p.id)+'" type="number" min="1" step="1000" value="'+goal+'"><button class="btn primary" data-goal-save="'+esc(p.id)+'">Salvar meta</button></div><div class="cfhp-admin-goal-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(barPct)+'"><div style="width:'+barPct.toFixed(2)+'%;background:'+goalBarColor(pct)+'"></div></div><div class="cfhp-goal-current"><b>'+pct.toFixed(1).replace(".",",")+'%</b> da meta alcançada · Vendido: <b>'+dinheiro(sold)+'</b><br>Falta para a meta: <b>'+dinheiro(missing)+'</b></div><div class="cfhp-admin-goal-stats"><div><small>VENDIDO HOJE</small><b>'+dinheiro(todayTotal)+'</b></div><div><small>FALTA POR DIA</small><b>'+dinheiro(dailyNeeded)+'</b></div><div><small>DIAS DE TRABALHO RESTANTES</small><b>'+daysRemaining+'</b></div><div><small>META DO MÊS</small><b>'+dinheiro(goal)+'</b></div></div>'+adjustmentLine+'</div>'+
    '<div class="cfhp-admin-edit"><div><label>À VISTA %</label><input id="cash-'+esc(p.id)+'" type="number" min="0" step="0.01" value="'+Number(p.commission_cash||0)+'"></div><div><label>ENTRADA %</label><input id="entry-'+esc(p.id)+'" type="number" min="0" step="0.01" value="'+Number(p.commission_entry||0)+'"></div><div><label>CARTÃO / CARNÊ %</label><input id="credit-'+esc(p.id)+'" type="number" min="0" step="0.01" value="'+Number(p.commission_credit||0)+'"></div><div><label>CHEQUE %</label><input id="check-'+esc(p.id)+'" type="number" min="0" step="0.01" value="'+Number(p.commission_check||0)+'"></div></div><button class="btn secondary full" style="margin-top:8px" data-commission-save="'+esc(p.id)+'">Salvar comissões</button></div>';
  }).join("");
  list.querySelectorAll("[data-goal-save]").forEach(function(b){b.onclick=function(){var p=employees.find(function(x){return x.id===b.getAttribute("data-goal-save");});if(p)saveIndividualGoal(p.id,p.name);};});
  list.querySelectorAll("[data-commission-save]").forEach(function(b){b.onclick=function(){saveSeller(b.getAttribute("data-commission-save"));};});
}
function renderSales(sales,profiles,title){
  var map={};profiles.forEach(function(p){map[p.id]=p.name;});
  var t=document.getElementById("cfhpAdminSalesHistoryTitle");if(t)t.textContent=title;
  var l=document.getElementById("admLista");l.innerHTML="";
  if(!sales.length){l.innerHTML='<div class="empty">Nenhuma venda neste filtro.</div>';return;}
  sales.forEach(function(v){
    var row=document.createElement("div");row.className="saleRow";
    var when=String(v.sale_date).split("-").reverse().join("/");
    var h="";try{h=new Date(v.sold_at).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});}catch(e){}
    var methodLabel=({avista:"À vista",cartao:"Cartão",cheque:"Cheque",crediario:"Carnê/crediário"})[v.payment_method]||v.payment_method;
    var cp=commissionParts(v,profiles);
    var extra=v.payment_method==="crediario"?' · Comissão entrada '+dinheiro(cp.entry)+' + saldo '+dinheiro(cp.credit):'';
    row.innerHTML='<div class="saleTop"><span>'+esc(map[v.user_id]||"Vendedora")+' · '+when+' '+esc(h)+'</span><strong>'+dinheiro(v.final_total)+'</strong></div>'+
      '<div class="saleMeta">'+esc(methodLabel)+' · Desconto '+dinheiro(v.discount_amount||0)+' · Comissão '+dinheiro(v.commission_amount||0)+extra+'</div>';
    l.appendChild(row);
  });
}
async function toggleEmployeeHistory(button,uid,name,panel){
  if(!button||!panel)return;
  var isOpen=button.getAttribute("aria-expanded")==="true";
  if(isOpen){panel.hidden=true;button.setAttribute("aria-expanded","false");button.textContent="Ver histórico completo";return;}
  panel.hidden=false;button.setAttribute("aria-expanded","true");button.textContent="Fechar histórico";
  if(button.dataset.loaded==="true")return;
  panel.innerHTML='<div class="empty">Carregando histórico completo...</div>';
  try{
    var sales=await fetchAllAdminSales(null,null,uid);
    if(!sales.length){panel.innerHTML='<div class="empty">Nenhuma venda registrada para '+esc(name)+'.</div>';button.dataset.loaded="true";return;}
    var paymentLabels={avista:"À vista",cartao:"Cartão",cheque:"Cheque",crediario:"Carnê / crediário"};
    panel.innerHTML='<div class="cfhp-sale-detail">'+sales.map(function(v){
      var date=String(v.sale_date||v.sold_at||"").slice(0,10).split("-").reverse().join("/");
      var time="";try{time=new Date(v.sold_at).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});}catch(e){}
      var method=paymentLabels[v.payment_method]||v.payment_method||"Pagamento";
      return '<div class="cfhp-sale-detail-row" style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:9px 2px;border-bottom:1px solid #e4ebf0"><span>'+esc(date)+(time?' · '+esc(time):'')+'<small style="display:block;color:#71869a;margin-top:3px">'+esc(method)+' · Desconto '+dinheiro(v.discount_amount||0)+' · Comissão '+dinheiro(v.commission_amount||0)+'</small></span><strong>'+dinheiro(v.final_total)+'</strong></div>';
    }).join("")+'</div><div style="text-align:right;font-weight:900;margin-top:9px">Total: '+dinheiro(sales.reduce(function(sum,v){return sum+Number(v.final_total||0);},0))+'</div>';
    button.dataset.loaded="true";
  }catch(e){console.error("Histórico completo do funcionário:",e);panel.innerHTML='<div class="empty">Não foi possível carregar o histórico. Tente novamente.</div>';button.setAttribute("aria-expanded","false");button.textContent="Ver histórico completo";panel.hidden=true;}
}
async function viewSeller(uid,name){
  try{
    var sales=await fetchAllAdminSales(null,null,uid);
    renderSales(sales,[{id:uid,name:name}],"Histórico completo de "+name);
    document.getElementById("admLista").scrollIntoView({behavior:"smooth",block:"start"});
  }catch(e){console.error(e);toast("Não foi possível carregar as vendas.");}
}
async function setAdminFilter(mode,btn){
  adminFilterMode=mode;
  document.querySelectorAll(".cfhp-filter-btn").forEach(function(b){b.classList.remove("active");});
  if(btn)btn.classList.add("active");
  var fields=document.getElementById("cfhpPeriodFields");
  if(fields)fields.style.display=mode==="period"?"grid":"none";
  if(mode!=="period")await loadAdminData();
}
async function applyAdminPeriod(){
  var start=document.getElementById("cfhpPeriodStart").value,end=document.getElementById("cfhpPeriodEnd").value;
  if(!start||!end){toast("Escolha a data inicial e final.");return;}
  if(start>end){toast("A data inicial não pode ser maior que a final.");return;}
  adminPeriodStart=start;adminPeriodEnd=end;adminFilterMode="period";await loadAdminData();
}
async function saveIndividualGoal(uid,name){
  var input=document.getElementById("goal-"+uid);
  var goal=Number(input&&input.value||0);
  if(!goal||goal<=0){toast("Digite uma meta individual maior que zero.");return;}
  var r=await sb.rpc("cfhp_admin_update_profile",{p_user_id:uid,p_name:null,p_goal:goal,p_cash:null,p_entry:null,p_credit:null,p_check:null});
  if(r.error){console.error(r.error);toast("Erro ao salvar a meta individual.");return;}
  toast("🎯 Meta individual de "+name+" atualizada para "+dinheiro(goal)+".");
  await loadAdminData();
}
async function saveSeller(uid){
  function n(id){return Number(document.getElementById(id+"-"+uid).value||0);}
  var r=await sb.rpc("cfhp_admin_update_profile",{p_user_id:uid,p_name:null,p_goal:null,p_cash:n("cash"),p_entry:n("entry"),p_credit:n("credit"),p_check:n("check")});
  if(r.error){console.error(r.error);toast("Erro ao salvar comissão.");return;}toast("Comissão atualizada.");await loadAdminData();
}
async function claimAdmin(){
  var code=(document.getElementById("cfhpAdminCode").value||"").trim();if(!code){toast("Digite o código mestre.");return;}
  try{await sb.auth.updateUser({data:{app:"cfhp"}});var r=await sb.rpc("cfhp_claim_admin",{p_code:code});if(r.error)throw r.error;if(!r.data){toast("Código mestre inválido.");return;}await loadProfile();toast("🛡 Administração ativada nesta conta.");}catch(e){console.error(e);toast("Não foi possível ativar o ADM.");}
}
function b64(s){var pad="=".repeat((4-s.length%4)%4),raw=atob((s+pad).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from([].map.call(raw,function(c){return c.charCodeAt(0);}));}
window.ativarNotificacoes=async function(){
  if(!currentUser){toast("Entre na sua conta primeiro.");return;}if(!("Notification" in window)||!("serviceWorker" in navigator)){toast("Este aparelho não oferece notificações web.");return;}
  try{var p=await Notification.requestPermission();if(p!=="granted"){toast("Permissão de notificações não concedida.");return;}var reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID_PUBLIC)});var j=sub.toJSON(),r=await sb.from("cfhp_push_subscriptions").upsert({user_id:currentUser.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},{onConflict:"endpoint"});if(r.error)throw r.error;await reg.showNotification("🔔 Calcula Fácil HP",{body:"Notificações de meta ativadas neste aparelho.",icon:"icon-192.png",badge:"icon-192.png",tag:"cfhp-activated"});toast("Notificações ativadas.");}catch(e){console.error(e);toast("Não foi possível ativar as notificações neste aparelho.");}
};
async function logout(){await syncUp();await sb.auth.signOut();window.saveSales([]);location.reload();}
function showAuthMode(m){authMode=m;document.getElementById("cfhpTabLogin").classList.toggle("active",m==="login");document.getElementById("cfhpTabSignup").classList.toggle("active",m==="signup");document.getElementById("cfhpSignupName").style.display=m==="signup"?"block":"none";document.getElementById("cfhpAuthButton").textContent=m==="signup"?"Criar conta":"Entrar";authMsg("");}
async function submitAuth(){
  var username=(document.getElementById("cfhpAuthUsername").value||"").trim().toLowerCase(),pass=document.getElementById("cfhpAuthPassword").value||"",name=(document.getElementById("cfhpAuthName").value||"").trim();
  if(!username||!pass){authMsg("Preencha usuário e senha.",true);return;}
  if(authMode==="signup"&&!name){authMsg("Digite o nome da vendedora.",true);return;}
  if(pass.length<6){authMsg("A senha precisa ter pelo menos 6 caracteres.",true);return;}
  authMsg("Aguarde...");
  try{
    var result=await sb.functions.invoke("cfhp-auth",{body:{action:authMode,username:username,name:name,password:pass}});
    if(result.error){
      var message=result.error.message||"Não foi possível concluir a solicitação.";
      try{if(result.error.context&&typeof result.error.context.json==="function"){var detail=await result.error.context.json();if(detail&&detail.error)message=detail.error;}}catch(_){}
      throw new Error(message);
    }
    if(result.data&&result.data.error){authMsg(result.data.error,true);return;}
    if(!result.data||!result.data.session){authMsg("Conta criada. Entre usando seu usuário e sua senha.",true);return;}
    var saved=await sb.auth.setSession({access_token:result.data.session.access_token,refresh_token:result.data.session.refresh_token});
    if(saved.error)throw saved.error;
    await handleSession(saved.data.session);
  }catch(e){
    console.error(e);
    var m=e.message||"Não foi possível entrar.";
    if(/invalid login|invalid credentials/i.test(m))m="Usuário ou senha incorretos.";
    authMsg(m,true);
  }
}
window.CFHP={showAuthMode:showAuthMode,submitAuth:submitAuth,logout:logout,claimAdmin:claimAdmin,viewSeller:viewSeller,saveSeller:saveSeller,saveIndividualGoal:saveIndividualGoal,saveStoreGoal:saveStoreGoal,saveTimeOff:saveTimeOff,resetEmployeePassword:resetEmployeePassword,adminTab:adminTab,setAdminFilter:setAdminFilter,applyAdminPeriod:applyAdminPeriod,syncNow:async function(){await syncUp();await syncDown();await loadStoreProgress();},client:sb};

async function boot(){
  addStyle();injectUI();installNavigationBridge();var r=await sb.auth.getSession();await handleSession(r.data.session);
  sb.auth.onAuthStateChange(function(_e,session){setTimeout(function(){handleSession(session);},0);});
  window.addEventListener("online",async function(){setPill("Sincronizando...",false);await syncUp();await syncDown();});
  window.addEventListener("offline",function(){syncInfo(false);});
  setInterval(function(){if(currentUser&&navigator.onLine){syncUp();loadEmployeeTimeOff();}},45000);
}
boot();
})();