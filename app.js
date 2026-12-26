
const $ = id => document.getElementById(id);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

const money = n => new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: 'GTQ'
}).format(n);

const today = () => {
    const parts=new Intl.DateTimeFormat('en-US',{
      timeZone:'America/Guatemala',year:'numeric',month:'2-digit',day:'2-digit'
    }).formatToParts(new Date());
    const get=t=>parts.find(p=>p.type===t).value;
    return get('year')+'-'+get('month')+'-'+get('day');
};

const api = window.supabase.createClient(
    'https://vjiyudfdkvzvmhqbufcy.supabase.co',
    'sb_publishable_H23qJQk7JBrXDZANKBNdxQ_Txv5o7BH'
);

// V4: los aportes y pagos de fondos tienen flujos distintos.
let user,home, members=[],cats=[],methods=[],entries=[],budgets=[],groups=[],events=[],payments=[],monthGroups=[],installments=[];
let page='home',sub='monthly',editing=null,editingEvent=null,busy=false,organize=false,setting='expense',draft=null,drag=null;
let homeExpanded=new Set(),quickState=null,quickSaving=false,toastTimer=null;
let homeFilter='all',showAllMoves=false;
function getPref(key){try{return localStorage.getItem('mh6_'+key)==='1'}catch{return false}}
function savePref(key,on){try{localStorage.setItem('mh6_'+key,on?'1':'0')}catch{}}
let darkMode=getPref('dark'),privacyMode=getPref('privacy');
function applyAppearance(){document.documentElement?.classList.toggle('mh-dark',darkMode);document.querySelector('meta[name=theme-color]')?.setAttribute('content',darkMode?'#172822':'#f5f6f2')}
function toggleDark(){darkMode=!darkMode;savePref('dark',darkMode);applyAppearance()}
function togglePrivacy(){privacyMode=!privacyMode;savePref('privacy',privacyMode);render()}
const displayMoney=n=>privacyMode&&['home','report'].includes(page)?'Q ••••':money(n);
applyAppearance();
const round=n=>Math.round((Number(n)||0)*100)/100;
const month=()=>$('month').value+'-01';
const currentMonth=()=>today().slice(0,7)+'-01';
const nextMonth=()=>{let d=new Date(month()+'T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);return d.toISOString().slice(0,10)};
const defaultDate=()=>today().slice(0,7)===$('month').value?today():month();
$('month').value=today().slice(0,7);
const label=(list,id)=>list.find(x=>x.id===id)?.name||'—';
const category=id=>cats.find(c=>c.id===id);
const fund=c=>c?.mh_goal!=null;
const amountOf=e=>Number(e.amount)||0;
const groupName=id=>groups.find(g=>g.id===id)?.name||'Sin clasificar';
const groupOpts=id=>opts([{id:'',name:'Sin clasificar'},...groups],id||'');
const allExpense=()=>cats.filter(c=>c.type==='expense');
const ordered=a=>[...a].sort((a,b)=>(a.mh_order||0)-(b.mh_order||0)||a.name.localeCompare(b.name,'es'));
const activeCats=t=>ordered(cats.filter(c=>c.active&&c.type===t&&(t!=='expense'||installVisible(c))));
const sum=(a,fn)=>round(a.reduce((s,x)=>s+fn(x),0));
const spend=id=>sum(entries.filter(e=>e.type==='expense'&&(!id||e.category_id===id)),amountOf);
const income=()=>sum(entries.filter(e=>e.type==='income'),amountOf);
const covered=id=>sum(entries.filter(e=>e.type==='expense'&&(!id||e.category_id===id)),e=>Number(e.mh_fund_used)||0);
const monthEvents=()=>events.filter(e=>e.movement_date>=month()&&e.movement_date<nextMonth());
const contributions=id=>sum(monthEvents().filter(e=>e.kind==='contribution'&&(!id||e.category_id===id)),amountOf);
const releases=id=>sum(monthEvents().filter(e=>e.kind==='release'&&(!id||e.category_id===id)),amountOf);
const used=id=>round(spend(id)-covered(id)+contributions(id)-releases(id));
const rawBudget=id=>Number(budgets.find(b=>b.category_id===id)?.amount)||0;
const installment=c=>!!c?.mh_install_start;
const installData=id=>installments.find(x=>x.category_id===id);
const installEffective=c=>installment(c)&&month()>=c.mh_install_start;
const bval=id=>installEffective(category(id))?Number(installData(id)?.budget??0):rawBudget(id);
function installVisible(c){
 if(!installment(c))return true;
 if(!installEffective(c))return !!(rawBudget(c.id)||used(c.id)||spend(c.id));
 const x=installData(c.id);if(!x)return false;
 if(spend(c.id)||used(c.id))return true;
 if(Number(x.paid_before)>=Number(x.total))return false;
 if(month()>currentMonth())return Number(x.elapsed)<Number(c.mh_install_count)||Number(x.budget)>0;
 return true;
}
const showExpense=c=>installment(c)?installVisible(c):c.active||bval(c.id)||used(c.id);
const installRemaining=(c,x)=>Math.max(0,round(Number(x.total)-Number(x.paid_before)-Number(x.paid_month)));
function installDetails(c){
 if(!installEffective(c))return '';
 const x=installData(c.id);if(!x)return '';
 const total=Number(x.total),paid=Math.min(total,Math.max(0,round(Number(x.paid_before)+Number(x.paid_month)))),remaining=installRemaining(c,x);
 const count=Number(c.mh_install_count),quota=Number(c.mh_install_amount),paidCount=Math.min(count,Math.floor((paid+0.00001)/quota));
 const late=Number(x.arrears),future=month()>currentMonth(),after=Number(x.elapsed)>=count;
 let status=remaining<=0?'<span class="tag">Liquidado ✓</span>':late>0?'<span class="install-late">'+(future?'Atraso actual':'Cuota atrasada')+' · '+displayMoney(late)+'</span>':future?'<span class="tag">Programado</span>':Number(x.budget)-Number(x.paid_month)<=0?'<span class="tag">Al día ✓</span>':'<span class="tag">Cuota pendiente</span>';
 return '<div class="install-info">'+status+'<div class="muted">'+(after?'Plazo finalizado':'Cuota '+Math.min(count,Number(x.elapsed)+1)+' de '+count)+' · '+paidCount+' de '+count+' pagadas · '+displayMoney(remaining)+' por pagar en total</div>'+bar(paid,total)+'</div>';
}
function installSetting(c){
 const x=installData(c.id),total=round(Number(c.mh_install_amount)*Number(c.mh_install_count)),paid=Number(x?.paid_actual||0);
 return 'Cuotas · '+(paid>=total?'Liquidado ✓':money(c.mh_install_amount)+' × '+c.mh_install_count+' meses')+' · '+money(Math.max(0,round(total-paid)))+' pendientes';
}
const totalBudget=()=>sum(allExpense(),c=>bval(c.id));
const free=()=>round(income()-used());
const categoryFundEvents=id=>events.filter(e=>e.category_id===id||e.target_category_id===id);
function fundBalance(id,until=today(),excludeTx=null,excludeEvent=null){
    return round(sum(categoryFundEvents(id).filter(e=>e.movement_date<=until&&e.id!==excludeEvent),e=>e.target_category_id===id?amountOf(e):['opening','contribution'].includes(e.kind)?amountOf(e):-amountOf(e))
        -sum(payments.filter(e=>e.category_id===id&&e.transaction_date<=until&&e.id!==excludeTx),e=>Number(e.mh_fund_used)||0));
}
const fundList=()=>ordered(allExpense().filter(c=>fund(c)||categoryFundEvents(c.id).length||payments.some(e=>e.category_id===c.id)));
const fundTotal=()=>sum(fundList(),c=>fundBalance(c.id,asOf()));
function asOf(){return nextMonth()>today()?today():new Date(new Date(nextMonth()+'T12:00:00Z').getTime()-86400000).toISOString().slice(0,10)}
function historicalGroup(c){
    let h=month()<currentMonth()?monthGroups.find(x=>x.category_id===c.id):null;
    return h?{id:h.group_key,name:h.group_name}:{id:c.expense_group_id||'',name:groupName(c.expense_group_id)};
}
function groupedItems(items){
    let map=new Map();
    for(let c of ordered(items)){let g=historicalGroup(c);if(!map.has(g.id))map.set(g.id,{...g,items:[]});map.get(g.id).items.push(c)}
    return [...map.values()].sort((a,b)=>a.id===''?1:b.id===''?-1:a.name.localeCompare(b.name,'es'));
}
function msg(s){$('status').textContent=s}
async function q(p){let r=await p;if(r.error)throw Error(r.error.message);return r.data}
async function act(fn){if(busy)return;busy=true;$('month').disabled=true;msg('Procesando…');try{await fn();msg('')}catch(e){msg('Error: '+(/mh_fund_events|mh_month_groups|mh_fund_used|mh_reorder/.test(e.message)?'La V4 requiere aplicar migracion-v4.sql en Supabase. '+e.message:e.message));console.error(e)}finally{busy=false;$('month').disabled=false}}
function show(on){$('login').hidden=on;$('app').hidden=!on;$('nav').style.display=on?'flex':'none';$('nav').hidden=!on;document.querySelector('main').classList.toggle('has-nav',on)}
async function start(u){user=u;if(!u){v5Surface('login');return}if(!await v5RefreshContext())return;v5Surface('finance');await load()}
$('loginForm').onsubmit=e=>{e.preventDefault();act(async()=>{let d=await q(api.auth.signInWithPassword({email:$('email').value,password:$('password').value}));$('password').value='';await start(d.user)})};
function logout(){act(v5SignOut)}
async function allRows(make){let out=[];for(let i=0;;i+=500){let a=await q(make().range(i,i+499));out.push(...a);if(a.length<500)return out}}
async function load(){
    if(!user||!await v5RefreshContext()||v5Mode!=='finance')return;let h=home,m=month(),next=nextMonth();
    let result=await Promise.all([
        q(api.from('household_members').select('*').eq('household_id',h)),
        q(api.from('categories').select('*').eq('household_id',h).order('name')),
        q(api.from('payment_methods').select('*').eq('household_id',h).order('name')),
        allRows(()=>api.from('transactions').select('*').eq('household_id',h).gte('transaction_date',m).lt('transaction_date',next).order('transaction_date',{ascending:false}).order('id')),
        q(api.from('budgets').select('*').eq('household_id',h).eq('month',m)),
        q(api.from('expense_groups').select('*').eq('household_id',h).order('name')),
        allRows(()=>api.from('mh_fund_events').select('*').eq('household_id',h).order('movement_date').order('id')),
        allRows(()=>api.from('transactions').select('id,category_id,transaction_date,mh_fund_used').eq('household_id',h).gt('mh_fund_used',0).order('transaction_date').order('id')),
        allRows(()=>api.from('mh_month_groups').select('*').eq('household_id',h).eq('month',m).order('category_id'))
    ]);
    let plans=result[1].some(installment)?await q(api.rpc('mh_v51_installment_status',{p_home:h,p_month:m})):[];
    if(result[1].filter(installment).some(c=>!plans.some(x=>x.category_id===c.id)))throw Error('No se pudo cargar el cálculo de todas las cuotas. Actualiza los datos.');
    [members,cats,methods,entries,budgets,groups,events,payments,monthGroups]=result;installments=plans;render();
}
function clearDraft(){editing=editingEvent=null;draft=null}
$('month').onchange=()=>{if(!$('month').value)return;clearDraft();showAllMoves=false;act(load)};
function navGo(p){if(busy)return;go(p);window.scrollTo(0,0)}
function go(p){if(busy||v5Mode!=='finance')return;page=p;clearDraft();organize=false;render();if(['home','report','budget'].includes(p))act(load)}
function opts(a,v){return a.map(x=>'<option value="'+esc(x.id)+'" '+(String(x.id)===String(v??'')?'selected':'')+'>'+esc(x.name)+'</option>').join('')}
function navActive(){document.querySelectorAll('#nav button').forEach(b=>{let on=b.dataset.p===page;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')})}
const pnl=(b,g)=>'<div class="stat-grid"><div><small>Presupuesto</small><strong>'+money(b)+'</strong></div><div><small>Saldo disponible</small><strong class="'+(b-g<0?'bad':'good')+'">'+money(b-g)+'</strong></div></div>';
const bar=(u,b)=>'<div class="bar"><i style="width:'+Math.min(100,Math.max(0,u/Math.max(1,b)*100))+'%;background:'+(u>b?'#b63c39':'#27865e')+'"></i></div>';
const row=(n,v,cls='')=>'<div class="pair"><span>'+esc(n)+'</span><b class="'+cls+'">'+money(v)+'</b></div>';
function captureHomeGroups(){
 let old=[...document.querySelectorAll('details[data-home-group]')];
 if(old.length)homeExpanded=new Set(old.filter(x=>x.open).map(x=>x.dataset.homeGroup));
}
const quickRemaining=id=>round(bval(id)-used(id));
function quickButton(c){
 if(page!=='home'||month()!==currentMonth()||!c.active||bval(c.id)<=0||(installment(c)&&!installEffective(c)))return '';
 let remaining=quickRemaining(c.id),done=remaining<=0,title=done?'Sin saldo pendiente':(fund(c)?'Provisionar ':'Registrar gasto de ')+c.name+' por '+displayMoney(remaining);
 return '<button type="button" class="quick-plus'+(done?' completed':'')+'" aria-label="'+esc(title)+'" title="'+esc(title)+'" '+(done?'disabled':'onclick="openQuick(\''+esc(c.id)+'\')"')+'>'+(done?'✓':'+')+'</button>';
}
const v6Palette=[
 {color:'#527ce0',tint:'#e1ebff',tone:'#294a86'},
 {color:'#d86f55',tint:'#ffe9e0',tone:'#8e422d'},
 {color:'#8a70cb',tint:'#eee7fa',tone:'#5f4794'},
 {color:'#269c77',tint:'#dff3e8',tone:'#196747'},
 {color:'#d39a37',tint:'#fcf0d6',tone:'#805a1d'},
 {color:'#3d9bb6',tint:'#e0f2f7',tone:'#286178'},
 {color:'#cc6f9a',tint:'#fce6f0',tone:'#8a3b63'}
];
function v6GroupTheme(g){
 let id=String(g.id||'none'),hash=0;for(const ch of id)hash=(hash*31+ch.charCodeAt(0))>>>0;
 const known=[...new Set(groups.map(x=>String(x.id)).concat(''))].sort();const idx=known.indexOf(String(g.id||''));
 return v6Palette[(idx>=0?idx:hash)%v6Palette.length];
}
const v6Paths={
 house:'<path d="m3 10 9-7 9 7M5 9v11h14V9M10 20v-6h4v6"/>',
 wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M6 6 16 3l2 3M21 11h-5a2 2 0 0 0 0 4h5"/>',
 family:'<path d="M20.8 8.8c0 4.3-8.8 10-8.8 10s-8.8-5.7-8.8-10A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6Z"/>',
 fund:'<path d="M4 11a7 7 0 0 1 8-6l3-2v3a6 6 0 0 1 4 4h2v5h-3l-1 5h-3l-1-3h-3l-1 3H6l-1-5H3v-4h1ZM14 9h.1M3 10 1.5 9"/><path d="M9 8h3"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-5"/>',
 grid:'<rect x="4" y="4" width="6" height="6" rx="2"/><rect x="14" y="4" width="6" height="6" rx="2"/><rect x="4" y="14" width="6" height="6" rx="2"/><rect x="14" y="14" width="6" height="6" rx="2"/>',
 in:'<path d="M19 5 5 19M5 10v9h9"/>',
 out:'<path d="M5 19 19 5M10 5h9v9"/>',
 eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 eyeoff:'<path d="m3 3 18 18M9 5.5A11 11 0 0 1 12 5c7 0 10 7 10 7a17 17 0 0 1-4 4M6 6a18 18 0 0 0-4 6s3 7 10 7a11 11 0 0 0 4-.8"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>',
 chevrondown:'<path d="m6 9 6 6 6-6"/>',
 moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
 person:'<circle cx="12" cy="8" r="3.5"/><path d="M4 20v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/>'
};
const v6Icon=n=>'<svg class="v6-icon" viewBox="0 0 24 24" aria-hidden="true">'+(v6Paths[n]||v6Paths.grid)+'</svg>';
const v6Kind=g=>{let n=g.name.toLowerCase();return /casa|hogar|vivienda|fijo|servicio/.test(n)?'house':/ahorro|fondo|provisi/.test(n)?'fund':/cuota|deuda|préstamo|prestamo/.test(n)?'calendar':/famil|cami|hij|personal|salud/.test(n)?'family':'grid'};
const v6Style=g=>{const t=v6GroupTheme(g);return '--g:'+t.color+';--tint:'+t.tint+';--tone:'+t.tone};
function budgetRubric(c){
 let btn=quickButton(c),available=quickRemaining(c.id);
 return '<div class="line v6-rubric'+(btn?' quick-row':'')+'"><div class="quick-content"><div class="v6-rubric-top"><b>'+esc(c.name)+'</b><b class="v6-rubric-amount '+(available<0?'bad':'')+'">'+displayMoney(available)+'</b></div><div class="v6-rubric-meta"><span>'+displayMoney(used(c.id))+' / '+displayMoney(bval(c.id))+'</span><span>'+(available<0?'Excedido':'Disponible')+'</span></div>'+
 (fund(c)?'<div class="muted"><span class="tag">Provisión</span> Acumulado: '+displayMoney(fundBalance(c.id,asOf()))+'</div>':'')+installDetails(c)+'</div>'+btn+'</div>';
}
function grouped(items,editable){
 return groupedItems(items).map(g=>{
 let b=sum(g.items,c=>bval(c.id)),u=sum(g.items,c=>used(c.id));
 let eligible=editable?g.items.filter(c=>c.active):g.items.filter(c=>c.active||month()<currentMonth());
 let shown=page==='home'&&!editable?eligible.filter(c=>homeFilter==='all'||(homeFilter==='pending'?quickRemaining(c.id)>0:quickRemaining(c.id)<=0&&bval(c.id)>0)):eligible;
 if(page==='home'&&!editable&&homeFilter!=='all'&&!shown.length)return '';
 if(editable)return '<details class="expense-group v6-budget-group" style="'+v6Style(g)+'" open><summary><b>'+esc(g.name)+'</b><div class="muted">Presupuesto: '+money(b)+' · Utilizado: '+money(u)+' · Disponible: '+money(b-u)+'</div>'+bar(u,b)+'</summary>'+
 shown.map(c=>installEffective(c)?'<div class="line"><div class="pair"><b>'+esc(c.name)+' <span class="tag">Automático</span></b><b>'+money(bval(c.id))+'</b></div>'+installDetails(c)+'<small class="muted">Cuota mensual '+money(c.mh_install_amount)+' · Ajusta el plan en Ajustes.</small></div>':'<label>'+esc(c.name)+(fund(c)?' · Provisión':'')+'</label><input type="number" min="0" step="0.01" required inputmode="decimal" id="b'+esc(c.id)+'" value="'+bval(c.id)+'">').join('')+(eligible.length<g.items.length?'<small class="muted">Los rubros inactivos están incluidos en los totales.</small>':'')+'</details>';
 let ratio=b>0?Math.round(100*u/b):0,pending=eligible.filter(c=>quickRemaining(c.id)>0).length;
 return '<details class="expense-group v6-group" style="'+v6Style(g)+'" '+(page==='home'?'data-home-group="'+esc(g.id)+'" ':'')+(page==='home'&&homeExpanded.has(g.id)?'open':'')+'><summary><div class="v6-group-top"><span class="v6-group-icon">'+v6Icon(v6Kind(g))+'</span><span class="v6-group-copy"><b>'+esc(g.name)+'</b><small>'+pending+' pendiente'+(pending!==1?'s':'')+' · '+(b>0?ratio+'% utilizado':u>0?'Sin presupuesto':'Sin presupuesto')+'</small></span><span class="v6-group-value"><b>'+displayMoney(b-u)+'</b><small>Disponible</small></span><span class="v6-chevron">'+v6Icon('chevrondown')+'</span></div><div class="v6-group-bar"><i style="width:'+Math.min(100,Math.max(0,ratio))+'%;'+(u>b?'background:#b63c39':'')+'"></i></div></summary><div class="v6-group-list"><div class="v6-group-total">Presupuesto '+displayMoney(b)+' · Utilizado '+displayMoney(u)+'</div>'+
 shown.map(budgetRubric).join('')+(eligible.length<g.items.length?'<small class="muted">Los rubros inactivos están incluidos en los totales.</small>':'')+'</div></details>';
 }).join('')||'<div class="v6-empty">Sin rubros en esta vista.</div>';
}
function filterHome(val){homeFilter=val;render()}
function showLate(){
 homeFilter='all';render();
 const ids=new Set(allExpense().filter(c=>installEffective(c)&&Number(installData(c.id)?.arrears)>0&&showExpense(c)).map(c=>historicalGroup(c).id));
 let first=null;for(const d of document.querySelectorAll('details[data-home-group]'))if(ids.has(d.dataset.homeGroup)){d.open=true;homeExpanded.add(d.dataset.homeGroup);first||=d}
 first?.scrollIntoView({block:'center',behavior:'smooth'});
}
// Registro rápido desde Inicio. Mantiene el mes actual y confirma antes de guardar.
function quickToast(message,isError=false){
 const el=$('quickToast');if(!el)return;
 clearTimeout(toastTimer);el.textContent=message;el.classList.toggle('bad-toast',isError);
 el.hidden=false;toastTimer=setTimeout(()=>{el.hidden=true},4500);
}
function updateQuickConfirm(){
 const b=$('quickConfirm'),m=$('quickMethod'),state=quickState;
 if(!state||!b)return;
 b.disabled=quickSaving||(!state.provision&&!m?.value);
}
function closeQuick(){
 if(quickSaving)return;
 quickState=null;const d=$('quickDialog');if(d?.open)d.close();
}
async function openQuick(id){
 if(busy||quickSaving||quickState||page!=='home'||month()!==currentMonth())return;
 const c=category(id),remaining=quickRemaining(id);
 if(!c?.active||remaining<=0||bval(id)<=0||(installment(c)&&!installEffective(c)))return;
 const d=$('quickDialog'),activeMethods=methods.filter(m=>m.active);
 // Guatemala: coincide con la fecha del servidor incluso en otro huso horario.
 const date=today(),state={id,remaining,date,provision:fund(c),touched:false,scroll:window.scrollY||0};
 quickState=state;
 const recent=entries.filter(e=>e.category_id===id&&e.type==='expense'&&activeMethods.some(m=>m.id===e.payment_method_id)).sort((a,b)=>b.transaction_date.localeCompare(a.transaction_date)||String(b.created_at||'').localeCompare(String(a.created_at||'')));
 const preferred=recent[0]?.payment_method_id|| (activeMethods.length===1?activeMethods[0].id:'');
 $('quickTitle').textContent=state.provision?'Completar provisión':'Registrar gasto';
 $('quickBody').innerHTML='<p class="quick-name">'+esc(c.name)+'</p><p class="muted">'+esc(historicalGroup(c).name)+' · '+esc(date)+'</p><div class="quick-number">'+money(remaining)+'</div><div class="quick-breakdown">'+row('Presupuesto',bval(id))+row('Ya utilizado',used(id))+row('Disponible después',0,'good')+'</div>'+installDetails(c)+(state.provision?'<div class="projection"><b>Cuenta: '+esc(c.mh_account)+'</b><p class="muted">Se registra un aporte al fondo, no un gasto ejecutado.</p></div>':'<label for="quickMethod">Método de pago</label><select id="quickMethod" onchange="if(quickState)quickState.touched=true;updateQuickConfirm()" required><option value="">Selecciona un método</option>'+opts(activeMethods,preferred)+'</select><small class="muted" id="quickMethodHelp">'+(preferred?'Puedes cambiar el método antes de confirmar.':'Selecciona cómo hiciste el pago.')+'</small>');
 $('quickError').textContent='';
 $('quickConfirm').textContent=state.provision?'Confirmar provisión':'Confirmar gasto';
 $('quickCancel').disabled=false;
 updateQuickConfirm();d.showModal();
 if(!state.provision&&activeMethods.length>1){
  try{
   const rows=await q(api.from('transactions').select('payment_method_id,transaction_date,created_at,created_by').eq('household_id',home).eq('category_id',id).eq('type','expense').lt('transaction_date',new Date(new Date(date+'T12:00:00Z').getTime()+86400000).toISOString().slice(0,10)).order('transaction_date',{ascending:false}).order('created_at',{ascending:false}).order('id').range(0,29));
   if(quickState!==state||state.touched||quickSaving)return;
   const usable=rows.filter(e=>activeMethods.some(m=>m.id===e.payment_method_id));
   const chosen=usable.find(e=>e.created_by===user.id)||usable[0];
   if(chosen&&$('quickMethod')){$('quickMethod').value=chosen.payment_method_id;$('quickMethodHelp').textContent='Método utilizado anteriormente en este rubro. Puedes cambiarlo.';updateQuickConfirm()}
  }catch(err){console.warn('No se pudo sugerir el método de pago',err)}
 }
}
async function confirmQuick(ev){
 ev.preventDefault();const state=quickState;
 if(!state||quickSaving||busy)return;
 const method=state.provision?null:$('quickMethod')?.value;
 if(!state.provision&&!method){$('quickError').textContent='Selecciona el método de pago.';return}
 quickSaving=true;busy=true;$('month').disabled=true;
 $('quickCancel').disabled=true; if($('quickMethod'))$('quickMethod').disabled=true;
 $('quickError').textContent='';updateQuickConfirm();$('quickConfirm').textContent='Guardando…';
 let saved=false,refreshError=null;
 try{
   await q(api.rpc('mh_quick_pay',{p_home:home,p_category:state.id,p_expected:state.remaining,p_method:method||null,p_date:state.date}));
   saved=true;
   const name=category(state.id)?.name||'Rubro';const scroll=state.scroll;
   $('quickDialog').close();quickState=null;
   try{await load()}catch(e){refreshError=e}
   requestAnimationFrame(()=>window.scrollTo(0,scroll));
   quickToast((state.provision?'Provisión':'Gasto')+' registrado: '+name+' · '+money(state.remaining)+(refreshError?' — actualiza los datos.':''),!!refreshError);
 }catch(e){
   $('quickError').textContent=/mh_quick_pay|schema cache/.test(e.message)?'Falta activar el registro rápido en Supabase.':e.message;
 }finally{
   quickSaving=false;busy=false;$('month').disabled=false;
   if(!saved&&quickState===state){$('quickCancel').disabled=false;if($('quickMethod'))$('quickMethod').disabled=false;$('quickConfirm').textContent=state.provision?'Confirmar provisión':'Confirmar gasto';updateQuickConfirm()}
 }
}
const kindNames={contribution:'Provisión',opening:'Saldo inicial',release:'Liberación',transfer:'Traslado'};
function movements(limit=Infinity){
 let visible=entries.filter(e=>(category(e.category_id)?.active&&methods.find(m=>m.id===e.payment_method_id)?.active)||month()<currentMonth());
 let list=[...visible.map(e=>({...e,date:e.transaction_date,isEvent:false})),...monthEvents().map(e=>({...e,date:e.movement_date,isEvent:true}))].sort((a,b)=>b.date.localeCompare(a.date)||String(b.created_at||'').localeCompare(String(a.created_at||'')));
 let notice=visible.length<entries.length?'<p class="muted">Los movimientos ocultos por rubros o métodos inactivos se mantienen en los totales.</p>':'';
 return notice+(list.slice(0,limit).map(e=>{
 let title=label(cats,e.category_id)+(e.kind==='transfer'?' → '+label(cats,e.target_category_id):'');
 let extra=e.isEvent?kindNames[e.kind]+' · '+e.account:e.type==='income'?'Ingreso':('Gasto'+(Number(e.mh_fund_used)>0?' · '+displayMoney(e.mh_fund_used)+' desde provisión':''));
 const c=category(e.category_id),g=c?historicalGroup(c):{id:'',name:'Sin clasificar'},inc=!e.isEvent&&e.type==='income';
 return '<details class="line v6-move"><summary><span class="v6-move-icon" style="'+v6Style(g)+'">'+v6Icon(inc?'in':e.isEvent?'fund':v6Kind(g))+'</span><span class="v6-move-main"><b>'+esc(title)+'</b><small>'+esc(e.date)+' · '+esc(e.isEvent?kindNames[e.kind]:label(methods,e.payment_method_id))+'</small></span><span class="v6-move-value '+(inc?'good':(!e.isEvent?'bad':''))+'">'+(!e.isEvent?(inc?'+':'−'):'')+displayMoney(e.amount)+'</span>'+v6Icon('chevrondown')+'</summary><div class="v6-move-detail"><div class="muted">'+esc(extra)+' · '+esc(members.find(m=>m.user_id===e.created_by)?.display_name||'')+' '+esc(e.description)+'</div><div class="action-row"><button class="small alt" onclick="'+(e.isEvent?'editFund':'edit')+'(\''+esc(e.id)+'\')">Editar</button> <button class="small alt bad" onclick="'+(e.isEvent?'removeFund':'removeEntry')+'(\''+esc(e.id)+'\')">Eliminar</button></div></div></details>'
 }).join('')||'<div class="v6-empty">Sin movimientos visibles</div>')+(list.length>5&&page==='home'?'<button class="alt v6-more" onclick="showAllMoves=!showAllMoves;render()">'+(showAllMoves?'Mostrar menos':'Ver los '+list.length+' movimientos')+'</button>':'');
}
function v6Segments(){
 let t=totalBudget(),gs=groupedItems(allExpense().filter(showExpense)),positive=gs.map(g=>({g,u:Math.max(0,sum(g.items,c=>used(c.id)))})),total=sum(positive,o=>o.u),den=Math.max(t,total,1);
 return '<div class="v6-segments" aria-label="Utilización por categoría">'+positive.filter(o=>o.u>0).map(o=>'<span title="'+esc(o.g.name)+'" style="width:'+100*o.u/den+'%;background:'+v6GroupTheme(o.g).color+'"></span>').join('')+'<span class="v6-segment-rest" style="flex:1"></span></div>';
}
function v6Hero(report=false){
 let b=totalBudget(),u=used(),p=b>0?Math.round(100*u/b):0,available=b-u;
 return '<section class="hero v6-hero"><div class="v6-hero-top"><span>'+ (report?'Saldo libre del mes':'Presupuesto disponible')+'</span><button class="v6-eye" aria-label="'+(privacyMode?'Mostrar':'Ocultar')+' montos" onclick="togglePrivacy()" type="button">'+v6Icon(privacyMode?'eyeoff':'eye')+'</button></div><div class="big v6-balance">'+displayMoney(report?free():available)+'</div><div class="v6-hero-bottom"><div><small>Utilizado</small><b>'+displayMoney(u)+'</b></div><div><small>Presupuesto total</small><b>'+displayMoney(b)+'</b></div><span class="v6-percent">'+p+'%</span></div>'+v6Segments()+'</section>';
}
function v6Metrics(){
 const vals=[['Ingresos',income(),'in','income'],['Gastos ejecutados',spend(),'out','expense']];
 return '<div class="v6-metrics">'+vals.map(([n,v,i,cls])=>'<div class="v6-metric"><div class="v6-metric-label"><span class="v6-metric-icon '+cls+'">'+v6Icon(i)+'</span>'+n+'</div><b>'+displayMoney(v)+'</b></div>').join('')+'</div><div class="v6-cash"><span>Saldo libre del mes</span><b class="'+(free()<0?'bad':'')+'">'+displayMoney(free())+'</b></div><div class="v6-compact-stats"><span>Provisionado este mes <b>'+displayMoney(contributions())+'</b></span><span>Pagado desde fondos <b>'+displayMoney(covered())+'</b></span>'+(releases()?'<span>Dinero liberado <b>'+displayMoney(releases())+'</b></span>':'')+'</div>';
}
function v6Funds(){
 return '<button class="v6-fund-button" onclick="openFunds()"><span class="v6-fund-icon">'+v6Icon('fund')+'</span><span class="v6-fund-copy"><b>Provisiones acumuladas</b><small>Saldo al '+asOf()+'</small></span><b>'+displayMoney(fundTotal())+'</b>'+v6Icon('chevron')+'</button>';
}
function v6Late(){
 const late=allExpense().filter(c=>installEffective(c)&&showExpense(c)&&Number(installData(c.id)?.arrears)>0);
 const amount=sum(late,c=>Number(installData(c.id)?.arrears)||0);
 if(!amount)return '';
 return '<button class="v6-alert" onclick="showLate()">'+v6Icon('clock')+'<span><b>Cuota'+(late.length!==1?'s':'')+' atrasada'+(late.length!==1?'s':'')+'</b><small>'+displayMoney(amount)+' pendiente de meses anteriores</small></span>'+v6Icon('chevron')+'</button>';
}
function v6Weekly(){
 const values=[0,0,0,0,0];
 entries.filter(e=>e.type==='expense').forEach(e=>{let i=Math.min(4,Math.floor((Number(e.transaction_date.slice(8))-1)/7));if(i>=0)values[i]+=amountOf(e)});
 let max=Math.max(...values,1),days=new Date(new Date(nextMonth()+'T12:00:00Z').getTime()-86400000).getUTCDate(),labels=['1–7','8–14','15–21','22–28','29–'+days],count=days===28?4:5;
 return '<section class="v6-report-panel"><h2>Gasto ejecutado por semana</h2><div class="muted">Días del mes · '+displayMoney(spend())+'</div><div class="v6-week-chart" style="--cols:'+count+'">'+values.slice(0,count).map((a,i)=>'<div class="v6-week"><small>'+displayMoney(a)+'</small><span style="height:'+Math.max(2,a/max*73)+'%"></span><small>'+labels[i]+'</small></div>').join('')+'</div></section>';
}
function render(){
 captureHomeGroups();navActive();let v=$('view');
 if(page==='home'||page==='report'){
 const report=page==='report',items=allExpense().filter(showExpense);
 v.innerHTML=(report?'<h2 class="v6-page-title">Reportes</h2>':'')+v6Hero(report)+v6Metrics()+v6Funds()+(!report?v6Late():'')+(report?v6Weekly():'')+
 '<section class="v6-groups-section"><div class="v6-section-header"><h2>Presupuesto por grupo</h2><span class="muted">'+groupedItems(items).length+' grupos</span></div>'+
 (!report?'<div class="v6-filters" role="group" aria-label="Filtrar rubros">'+[['all','Todos'],['pending','Pendientes'],['paid','Pagados']].map(([k,n])=>'<button class="'+(homeFilter===k?'on':'')+'" aria-pressed="'+(homeFilter===k)+'" onclick="filterHome(\''+k+'\')">'+n+'</button>').join('')+'</div>':'')+
 grouped(items,false)+'<p class="muted v6-footnote">El utilizado incluye provisiones netas y gastos no cubiertos por fondos.</p></section><section class="v6-moves-section"><div class="v6-section-header"><h2>'+(report?'Movimientos':'Movimientos recientes')+'</h2></div>'+movements(report||showAllMoves?Infinity:5)+'</section>';
 }else if(page==='new')renderNew();
 else if(page==='budget'){
 v.innerHTML='<section><h2>Presupuesto</h2><div class="tabs"><button class="'+(sub==='monthly'?'':'alt')+'" onclick="budgetTab(\'monthly\')">Mensual</button><button class="'+(sub==='funds'?'':'alt')+'" onclick="budgetTab(\'funds\')">Provisiones</button></div>'+(sub==='monthly'?pnl(totalBudget(),used())+bar(used(),totalBudget())+'<button class="alt" onclick="copyBudget()">Copiar mes anterior</button><form onsubmit="setBudget(event)">'+grouped(allExpense().filter(showExpense),true)+'<button>Guardar presupuesto</button></form>': '<div class="hero fund-hero"><small>Total reservado al '+asOf()+'</small><div class="big">'+money(fundTotal())+'</div><small>Meta de aportes del mes</small><strong>'+money(sum(fundList().filter(c=>c.active&&fund(c)),c=>bval(c.id)))+'</strong></div>'+fundList().map(fundCard).join('')+'<button class="alt" onclick="newFund()">＋ Nueva provisión</button>')+'</section>';
 }else renderSettings();
}
function budgetTab(t){sub=t;render()}
function openFunds(){page='budget';sub='funds';clearDraft();render()}
function fundCard(c){
 let b=fundBalance(c.id,asOf()),goal=Number(c.mh_goal)||0,canAct=month()<=currentMonth();
 return '<div class="expense-group"><div class="pair"><b>'+esc(c.name)+'</b><small>'+esc(historicalGroup(c).name)+'</small></div><div class="muted">Cuenta: '+esc(c.mh_account||'Histórica')+(c.active?'':' · Inactivo')+'</div><div class="pair"><strong style="font-size:23px">'+money(b)+'</strong><small>Meta: '+(goal?money(goal):'—')+'</small></div>'+bar(b,goal)+row('Aporte presupuestado',bval(c.id))+row('Provisionado este mes',contributions(c.id))+row('Falta para meta',Math.max(0,goal-b))+(canAct&&fund(c)?'<div class="tabs">'+(c.active?'<button class="alt" onclick="fundAction(\'contribution\',\''+c.id+'\')">Provisionar</button><button class="alt" onclick="fundAction(\'expense\',\''+c.id+'\')">Pagar gasto</button>':'')+'</div><div class="tabs"><button class="alt" onclick="fundAction(\'release\',\''+c.id+'\')">Liberar</button><button class="alt" onclick="fundAction(\'transfer\',\''+c.id+'\')">Trasladar</button></div>'+(c.active?'<button class="small alt" onclick="fundAction(\'opening\',\''+c.id+'\')">Registrar saldo inicial</button>':''):'')+'<details><summary class="muted">Historial del fondo</summary>'+fundHistory(c.id)+'</details></div>';
}
function fundHistory(id){
 let a=[...categoryFundEvents(id).filter(e=>e.movement_date<=asOf()).map(e=>({date:e.movement_date,text:kindNames[e.kind]+(e.kind==='transfer'?' · '+label(cats,e.category_id===id?e.target_category_id:e.category_id):''),amount:(e.target_category_id===id||['opening','contribution'].includes(e.kind)?1:-1)*amountOf(e)})),...payments.filter(e=>e.category_id===id&&e.transaction_date<=asOf()).map(e=>({date:e.transaction_date,text:'Pago de gasto',amount:-Number(e.mh_fund_used)}))].sort((a,b)=>b.date.localeCompare(a.date));
 return a.map(e=>'<div class="line pair"><small>'+esc(e.date)+' · '+esc(e.text)+'</small><b class="'+(e.amount<0?'bad':'good')+'">'+money(e.amount)+'</b></div>').join('')||'<p class="muted">Sin movimientos</p>';
}
function fundAction(kind,id){clearDraft();page='new';draft={kind,id,date:defaultDate(),amount:kind==='contribution'?String(bval(id)||''):kind==='expense'?String(category(id).mh_goal||''):'',note:'',useFund:true};render()}
function newFund(){page='settings';setting='expense';organize=false;render();openRubricEditor(null,true)}
function edit(id){clearDraft();editing=id;page='new';render()}
function editFund(id){clearDraft();editingEvent=id;page='new';render()}
function initialDraft(){
 let e=entries.find(x=>x.id===editing),f=events.find(x=>x.id===editingEvent);
 if(f)return{kind:f.kind,id:f.category_id,target:f.target_category_id,date:f.movement_date,amount:String(f.amount),note:f.description};
 if(e)return{kind:e.type,id:e.category_id,date:e.transaction_date,amount:String(e.amount),method:e.payment_method_id,note:e.description,useFund:Number(e.mh_fund_used)>0,cover:String(e.mh_fund_used||0),manual:true};
 return {kind:'expense',id:'',date:defaultDate(),amount:'',note:'',useFund:true};
}
function chooseKind(k){readDraft();draft.kind=k;draft.id='';draft.target='';draft.useFund=true;draft.manual=false;draft.cover='';render()}
function readDraft(){if(!$('kind'))return;draft={...draft,kind:$('kind').value,id:$('cat')?.value||'',date:$('date').value,amount:$('amount').value,method:$('method')?.value||draft.method,note:$('note').value,target:$('target')?.value||'',useFund:$('useFund')?.checked??draft.useFund,cover:$('cover')?.value??draft.cover}}
function renderNew(){
 if(!draft)draft=initialDraft();let d=draft,kind=d.kind,tx=kind==='expense'||kind==='income';
 let list=kind==='income'?cats.filter(c=>c.type==='income'&&(c.active||c.id===d.id)):kind==='expense'?allExpense().filter(c=>c.id===d.id||(c.active&&installVisible(c))):fundList().filter(c=>fund(c)&&(c.active||c.id===d.id||['release','transfer'].includes(kind)));
 if(!list.some(c=>c.id===d.id))d.id='';
 let c=category(d.id);
 let kindOptions=[{id:'expense',name:'Gasto'},{id:'income',name:'Ingreso'},{id:'contribution',name:'Provisión'},{id:'opening',name:'Saldo inicial de provisión'},{id:'release',name:'Liberar provisión'},{id:'transfer',name:'Traslados entre provisiones'}];
 // No permitir convertir registro financiero existente en otra clase: editar dentro de su tipo.
 if(editing||editingEvent)kindOptions=kindOptions.filter(x=>x.id===kind);
 $('view').innerHTML='<section><h2>'+(editing||editingEvent?'Editar':'Nuevo')+' movimiento</h2><form id="movementForm" onsubmit="record(event)"><label>Tipo</label><select id="kind" onchange="chooseKind(this.value)">'+opts(kindOptions,kind)+'</select><label>Monto (Q)</label><input id="amount" type="number" min=".01" step=".01" inputmode="decimal" required value="'+esc(d.amount)+'" oninput="previewBalance()"><label>'+(kind==='income'?'Rubro de ingreso':tx?'Rubro de gasto':'Fondo de provisión')+'</label><select id="cat" required onchange="changeRubric()"><option value="">Selecciona un rubro</option>'+opts(ordered(list),d.id)+'</select><div id="balancePreview"></div>'+(kind!=='income'?'<label>Categoría asignada automáticamente</label><div class="read-only" id="autoGroup">'+esc(c?historicalGroup(c).name:'—')+'</div><div id="categoryPreview"></div>':'')+
 (kind==='transfer'?'<label>Fondo de destino</label><select id="target" required onchange="previewBalance()"><option value="">Selecciona el fondo</option>'+opts(fundList().filter(x=>x.active&&fund(x)&&x.id!==d.id),d.target)+'</select>':'')+
 '<label>Fecha (mes seleccionado)</label><input id="date" type="date" required min="'+month()+'" max="'+new Date(new Date(nextMonth()+'T12:00:00Z').getTime()-86400000).toISOString().slice(0,10)+'" value="'+esc(d.date)+'" onchange="previewBalance()">'+
 (kind==='expense'&&c&&fund(c)||kind==='expense'&&editing&&Number(entries.find(x=>x.id===editing)?.mh_fund_used)>0?'<div class="expense-group"><label class="checkline"><input type="checkbox" id="useFund" '+(d.useFund?'checked':'')+' onchange="draft.manual=false;previewBalance()"> Utilizar dinero provisionado</label><label>Monto desde el fondo (puedes ajustarlo)</label><input type="number" min="0" step=".01" id="cover" value="'+esc(d.cover||'')+'" oninput="draft.manual=true;previewBalance()"><div id="fundPreview"></div></div>':'')+
 (tx?'<label>Método de pago</label><select id="method" required><option value="">Selecciona un método</option>'+opts(methods.filter(x=>x.active||x.id===d.method),d.method)+'</select>':c?'<label>Cuenta de reserva</label><div class="read-only">'+esc(c.mh_account||'Histórica')+'</div>':'')+
 '<label>Descripción opcional</label><input id="note" value="'+esc(d.note)+'"><div id="projection"></div><button id="saveMove">Guardar movimiento</button><button type="button" class="alt" onclick="go(\'home\')">Cancelar</button></form></section>';
 previewBalance();
}
function changeRubric(){readDraft();draft.manual=false;draft.cover='';draft.useFund=true;renderNew()}
function previewBalance(){
 if(!$('kind'))return;let k=$('kind').value,id=$('cat').value,c=category(id),a=Number($('amount').value)||0,date=$('date').value,old=entries.find(e=>e.id===editing),oe=events.find(e=>e.id===editingEvent);
 let t=$('target')?.value,cover=0,available=c?fundBalance(c.id,date,editing,editingEvent):0;
 if($('cover')){let enabled=$('useFund').checked;let max=date>today()?0:Math.max(0,Math.min(a,available));$('cover').disabled=!enabled;$('cover').max=String(max);if(!draft.manual||!enabled)$('cover').value=String(enabled?max:0);cover=enabled?Number($('cover').value)||0:0;$('fundPreview').innerHTML=row('Fondo disponible en la fecha',available)+row('Pago desde la provisión',cover)+row('Pago con saldo libre',a-cover)+row('Fondo restante',available-cover)}
 let oldUsed=old?Number(old.amount)-Number(old.mh_fund_used||0):oe?.kind==='contribution'?Number(oe.amount):oe?.kind==='release'?-Number(oe.amount):0;
 let oldCat=old?.category_id||oe?.category_id;let oldExpense=old?.type!=='income';
 let cost=k==='expense'?a-cover:k==='contribution'?a:k==='release'?-a:0;
 let group=c?historicalGroup(c):null;
 if(c&&k!=='income'){
  let siblings=allExpense().filter(x=>historicalGroup(x).id===group.id),gb=sum(siblings,x=>bval(x.id)),gu=sum(siblings,x=>used(x.id));
  let ru=used(id)-(oldExpense&&oldCat===id?oldUsed:0),gu0=gu-(oldExpense&&siblings.some(x=>x.id===oldCat)?oldUsed:0);
  $('balancePreview').innerHTML=pnl(bval(id),ru)+bar(ru,bval(id))+installDetails(c);
  $('categoryPreview').innerHTML=pnl(gb,gu0)+bar(gu0,gb);
  let postR=round(bval(id)-ru-cost),postG=round(gb-gu0-cost);
  let proj='<div class="projection"><b>Después del movimiento</b>'+row('Saldo del rubro',postR,postR<0?'bad':'good')+row('Saldo categoría',postG,postG<0?'bad':'good')+row('Saldo libre del mes',free()+(oldExpense?oldUsed:0)-cost)+(postR<0||postG<0?'<p class="bad">⚠ Supera el presupuesto disponible.</p>':'')+'</div>';
  if(!['expense','income'].includes(k))proj+='<div class="projection">'+row('Fondo disponible',available)+row('Fondo después',available+(['contribution','opening'].includes(k)?a:-a))+(k==='opening'?'<small>Solo para dinero que ya estaba reservado antes; no consume presupuesto del mes.</small>':'')+'</div>';
  $('projection').innerHTML=proj;
 }else{$('balancePreview').innerHTML='';if($('categoryPreview'))$('categoryPreview').innerHTML='';$('projection').innerHTML=k==='income'?row('Saldo libre después',free()+a-(old?.type==='income'?Number(old.amount):0)):''}
 let error='';
 if(!date||date.slice(0,7)!==$('month').value)error='Selecciona una fecha del mes activo.';
 else if(k==='expense'&&installEffective(c)&&date>today())error='Registra el pago de la cuota cuando se haya realizado.';
 else if((!['expense','income'].includes(k)||cover>0)&&date>today())error='Los movimientos de provisión no pueden tener fecha futura.';
 else if(cover<0||cover>a||cover>available+0.001)error='El monto desde la provisión excede el saldo o el gasto.';
 else if(['release','transfer'].includes(k)&&a>available+0.001)error='No hay suficiente saldo en el fondo.';
 else if(k==='transfer'&&(!t||t===id))error='Selecciona otro fondo de destino.';
 else if(k==='contribution'&&a>free()+(oldExpense?oldUsed:0)+0.001)error='El saldo libre mensual no alcanza para este aporte.';
 if(error)$('projection').insertAdjacentHTML('beforeend','<p class="bad">'+esc(error)+'</p>');
 $('saveMove').disabled=!!error||!id||!(a>0);return !error;
}
function record(ev){ev.preventDefault();if(!previewBalance())return;readDraft();if(draft.kind==='opening'&&!editingEvent&&!confirm('Confirma que este dinero ya estaba reservado y no se ha registrado en otro fondo. El saldo inicial no descontará dinero del presupuesto mensual.'))return;act(async()=>{
 let d=draft,a=round(d.amount),c=category(d.id);if(!c||!(a>0))throw Error('Datos incompletos');
 if(['expense','income'].includes(d.kind)){
  let cover=d.kind==='expense'&&d.useFund&&$('cover')?round($('cover').value):0;
  let e={type:d.kind,amount:a,category_id:d.id,payment_method_id:d.method,transaction_date:d.date,description:d.note||'',mh_fund_used:cover,mh_fund_account:cover?(entries.find(x=>x.id===editing&&x.category_id===d.id)?.mh_fund_account||c.mh_account):null};
  if(!e.payment_method_id)throw Error('Selecciona un método de pago');
  if(editing)await q(api.from('transactions').update(e).eq('id',editing).eq('household_id',home).select('id').single());
  else await q(api.from('transactions').insert({...e,household_id:home,created_by:user.id}));
 }else{
  let e={kind:d.kind,category_id:d.id,target_category_id:d.kind==='transfer'?d.target:null,amount:a,movement_date:d.date,account:events.find(x=>x.id===editingEvent&&x.category_id===d.id)?.account||c.mh_account||'Histórica',target_account:d.kind==='transfer'?(events.find(x=>x.id===editingEvent&&x.target_category_id===d.target)?.target_account||category(d.target)?.mh_account):null,description:d.note||''};
  if(editingEvent)await q(api.from('mh_fund_events').update(e).eq('id',editingEvent).eq('household_id',home).select('id').single());
  else await q(api.from('mh_fund_events').insert({...e,household_id:home,created_by:user.id}));
 }
 clearDraft();page='home';await load();
})}
function removeEntry(id){if(!confirm('¿Eliminar movimiento? Si se pagó con un fondo, se devolverá el monto reservado.'))return;act(async()=>{await q(api.from('transactions').delete().eq('id',id).eq('household_id',home).select('id').single());await load()})}
function removeFund(id){if(!confirm('¿Eliminar movimiento de provisión? Se recalculará el saldo histórico.'))return;act(async()=>{await q(api.from('mh_fund_events').delete().eq('id',id).eq('household_id',home).select('id').single());await load()})}
function setBudget(ev){ev.preventDefault();act(async()=>{let a=activeCats('expense').filter(c=>!installEffective(c)&&$('b'+c.id)).map(c=>({household_id:home,category_id:c.id,month:month(),amount:round($('b'+c.id).value)}));if(a.length)await q(api.from('budgets').upsert(a,{onConflict:'household_id,category_id,month'}));await load()})}
function copyBudget(){if(!confirm('¿Cargar presupuesto anterior en el formulario?'))return;act(async()=>{let d=new Date(month()+'T12:00:00Z');d.setUTCMonth(d.getUTCMonth()-1);let a=await q(api.from('budgets').select('*').eq('household_id',home).eq('month',d.toISOString().slice(0,10)));if(!a.length)throw Error('No hay presupuesto anterior');activeCats('expense').forEach(c=>{if($('b'+c.id))$('b'+c.id).value=a.find(b=>b.category_id===c.id)?.amount||0})})}
function renderSettings(){
 let v=$('view'),h='<section class="v6-preferences"><h2>Ajustes</h2><div class="v6-pref-row"><span>'+v6Icon('moon')+' <b>Modo oscuro</b></span><label class="v6-switch"><input type="checkbox" aria-label="Modo oscuro" '+(darkMode?'checked':'')+' onchange="toggleDark()"><span></span></label></div><div class="v6-pref-row"><span>'+v6Icon('eyeoff')+' <b>Ocultar montos</b><small>En Inicio y Reportes</small></span><label class="v6-switch"><input type="checkbox" aria-label="Ocultar montos" '+(privacyMode?'checked':'')+' onchange="togglePrivacy()"><span></span></label></div></section><section><h2>Configuración de rubros</h2><div class="tabs">'+[['expense','Gastos'],['income','Ingresos'],['method','Pagos']].map(([k,n])=>'<button class="'+(setting===k?'':'alt')+'" onclick="settingsTab(\''+k+'\')">'+n+'</button>').join('')+'</div>';
 if(setting==='expense'){
 h+='<div class="pair"><b>Categorías de gastos</b><button class="small alt" onclick="addGroup()">＋ Categoría</button></div><div class="pair"><h3>Rubros de gasto</h3><button class="small '+(organize?'':'alt')+'" onclick="toggleOrganize()">'+(organize?'Listo ✓':'⠿ Organizar')+'</button></div><p class="muted">'+(organize?'Arrastra los seis puntos para mover o reordenar rubros. También puedes usar las flechas y el selector.':'Edita los rubros, crea provisiones o configura compras por cuotas.')+'</p>';
 h+=[...groups,{id:'',name:'Sin clasificar'}].map(g=>{
 let a=ordered(allExpense().filter(c=>(c.expense_group_id||'')===g.id));
 return '<div class="expense-group sort-group" data-group="'+esc(g.id)+'"><div class="pair"><b>'+esc(g.name)+'</b>'+(g.id?'<button class="small alt" onclick="renameGroup(\''+esc(g.id)+'\')">Editar</button>':'')+'</div>'+a.map((c,i)=>'<div class="sort-row line" data-item="'+esc(c.id)+'"><div class="pair"><div class="rubric-name">'+(organize?'<span tabindex="0" aria-label="Arrastrar '+esc(c.name)+'" class="handle" role="button">⠿</span>':'')+'<div><b class="'+(c.active?'':'inactive')+'">'+esc(c.name)+'</b><div class="muted">'+(fund(c)?'Provisionable · '+money(fundBalance(c.id)):installment(c)?installSetting(c):'Gasto normal')+(c.active?'':' · Inactivo')+'</div></div></div></div>'+(organize?'<div class="sort-actions"><button aria-label="Subir" class="small alt" '+(i===0?'disabled':'')+' onclick="shiftItem(\''+c.id+'\',-1)">↑</button><button aria-label="Bajar" class="small alt" '+(i===a.length-1?'disabled':'')+' onclick="shiftItem(\''+c.id+'\',1)">↓</button><select aria-label="Mover a categoría" onchange="moveItem(\''+c.id+'\',this.value)">'+groupOpts(g.id)+'</select></div>':'<div class="action-row"><button class="small alt" onclick="openRubricEditor(\''+c.id+'\')">Editar</button>'+(installment(c)?'':'<button class="small alt" onclick="toggleItem(\'expense\',\''+c.id+'\','+!c.active+')">'+(c.active?'Desactivar':'Activar')+'</button>')+'<button class="small alt bad" onclick="deleteItem(\'expense\',\''+c.id+'\')">Eliminar</button></div>')+'</div>').join('')+(a.length?'':'<p class="muted">Sin rubros · Arrastra aquí</p>')+'</div>';
 }).join('');
 h+='<button onclick="openRubricEditor(null)">＋ Nuevo rubro</button>';
 }else{
 let list=setting==='method'?methods:cats.filter(c=>c.type==='income');
 h+='<h3>'+(setting==='income'?'Rubros de ingreso':'Métodos de pago')+'</h3>'+list.map(c=>'<div class="line"><b class="'+(c.active?'':'inactive')+'">'+esc(c.name)+(c.active?'':' (inactivo)')+'</b><div class="action-row"><button class="small alt" onclick="renameItem(\''+setting+'\',\''+c.id+'\')">Editar nombre</button><button class="small alt" onclick="toggleItem(\''+setting+'\',\''+c.id+'\','+!c.active+')">'+(c.active?'Desactivar':'Activar')+'</button><button class="small alt bad" onclick="deleteItem(\''+setting+'\',\''+c.id+'\')">Eliminar</button></div></div>').join('')+'<label>Nuevo nombre</label><input id="addItemName"><button onclick="addItem(\''+setting+'\')">Agregar</button>';
 }
 v.innerHTML=h+'</section><div id="rubricEditor"></div><p class="muted version">Mi Hogar · V6.0</p>';
}
function settingsTab(s){setting=s;organize=false;render()}
function toggleOrganize(){organize=!organize;render()}
function openRubricEditor(id,asFund=false){
 let c=category(id)||{name:'',expense_group_id:null,mh_goal:asFund?'':null,mh_account:'',active:true};
 let locked=installment(c)&&Number(installData(c.id)?.paid_recorded||0)>0;
 let editor=$('rubricEditor'),disabled=locked?' disabled':'';
 editor.innerHTML='<section><h2>'+(id?'Editar rubro':'Nuevo rubro')+'</h2><form onsubmit="saveRubric(event,'+(id?"'"+id+"'":'null')+')"><label>Nombre</label><input id="rubricName" required value="'+esc(c.name)+'"><label>Categoría</label><select id="rubricGroup">'+groupOpts(c.expense_group_id)+'</select><label>Tipo de rubro</label><select id="rubricType" onchange="updateFundFields()"'+disabled+'><option value="normal">Gasto normal</option><option value="fund" '+(fund(c)||asFund?'selected':'')+'>Provisionable</option><option value="installment" '+(installment(c)?'selected':'')+'>Por cuotas (tiempo limitado)</option></select><div id="fundFields"><label>Meta acumulada (Q)</label><input id="fundGoal" type="number" min=".01" step=".01" value="'+esc(c.mh_goal??'')+'"><label>Cuenta de reserva</label><input id="fundAccount" placeholder="Ej. Cuenta de ahorro" value="'+esc(c.mh_account||'')+'"><p class="muted">El aporte mensual se configura en el presupuesto del mes. No se transfiere dinero automáticamente al banco.</p></div><div id="installFields"><label>Mes de la primera cuota</label><input type="month" id="installStart" value="'+esc((c.mh_install_start||month()).slice(0,7))+'" onchange="installPreview()"'+disabled+'><label>Número de cuotas mensuales</label><input id="installCount" type="number" min="1" max="600" step="1" inputmode="numeric" value="'+esc(c.mh_install_count??'')+'" oninput="installPreview()"'+disabled+'><label>Monto de cada cuota (Q)</label><input id="installAmount" type="number" min=".01" max="999999999.99" step=".01" inputmode="decimal" value="'+esc(c.mh_install_amount??'')+'" oninput="installPreview()"'+disabled+'><div id="installPreview" class="projection"></div><p class="muted">El presupuesto se genera automáticamente desde el mes inicial; los pagos de este rubro a partir de ese mes cuentan para la deuda. Las cuotas no pagadas se acumulan y se marcan como atrasadas al iniciar el siguiente mes.</p>'+(locked?'<p class="muted">El plan ya tiene pagos. Se conservan sus términos; puedes cambiar el nombre y la categoría.</p>':'')+'</div><button>Guardar rubro</button><button type="button" class="alt" onclick="$(\'rubricEditor\').innerHTML=\'\'">Cancelar</button></form></section>';
 updateFundFields();editor.scrollIntoView({block:'start',behavior:'smooth'});$('rubricName').focus({preventScroll:true});
}
function installPreview(){
 const start=$('installStart').value,n=Number($('installCount').value),a=Number($('installAmount').value);
 if(!start||!Number.isInteger(n)||n<1||n>600||!(a>0)){$('installPreview').innerHTML='<small>Completa los datos para calcular el plan.</small>';return}
 let d=new Date(start+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+n-1);
 $('installPreview').innerHTML=row('Total comprometido',round(n*a))+'<div class="pair"><span>Última cuota prevista</span><b>'+esc(d.toISOString().slice(0,7))+'</b></div>';
}
function updateFundFields(){
 let type=$('rubricType').value,on=type==='fund',inst=type==='installment',locked=$('rubricType').disabled;
 $('fundFields').hidden=!on;
 for(let id of ['fundGoal','fundAccount']){$(id).required=on;$(id).disabled=!on}
 $('installFields').hidden=!inst;
 for(let id of ['installStart','installCount','installAmount']){$(id).required=inst&&!locked;$(id).disabled=!inst||locked}
 if(inst)installPreview();
}
function saveRubric(ev,id){ev.preventDefault();act(async()=>{
 let name=$('rubricName').value.trim(),g=$('rubricGroup').value||null,type=$('rubricType').value,isFund=type==='fund',isInst=type==='installment',goal=isFund?round($('fundGoal').value):null,account=isFund?$('fundAccount').value.trim():null;
 if(!name||(isFund&&(!(goal>0)||!account)))throw Error('Completa el nombre, la meta y la cuenta');
 let data={name,expense_group_id:g,mh_goal:goal,mh_account:account};
 const old=category(id);
 if(isInst){
   let start=$('installStart').value,n=Number($('installCount').value),a=round($('installAmount').value);
   if(!/^\d{4}-\d{2}$/.test(start)||!Number.isInteger(n)||n<1||n>600||!(a>0)||a>999999999.99)throw Error('Completa el mes inicial, el número de cuotas y el monto mensual.');
   if(!installment(old)&&id&&!confirm('Desde '+start+', este rubro usará el presupuesto automático. Los gastos existentes desde ese mes se contabilizarán como pagos de las cuotas. ¿Continuar?'))return;
   Object.assign(data,{mh_install_start:start+'-01',mh_install_count:n,mh_install_amount:a,active:true});
 }else if(installment(old)){
   if(!confirm('¿Quitar el plan de cuotas? Solo se permite si todavía no tiene pagos.'))return;
   Object.assign(data,{mh_install_start:null,mh_install_count:null,mh_install_amount:null});
 }
 if(id)await q(api.from('categories').update(data).eq('id',id).eq('household_id',home).select('id').single());
 else await q(api.from('categories').insert({...data,household_id:home,type:'expense',active:true,mh_order:Math.max(0,...allExpense().filter(c=>c.expense_group_id===g).map(c=>Number(c.mh_order)||0))+1}));
 await load();
})}
function addGroup(){let n=prompt('Nombre de la categoría');if(!n?.trim())return;act(async()=>{await q(api.from('expense_groups').insert({household_id:home,name:n.trim()}));await load()})}
function renameGroup(id){let n=prompt('Nuevo nombre',groupName(id));if(!n?.trim())return;act(async()=>{await q(api.from('expense_groups').update({name:n.trim()}).eq('household_id',home).eq('id',id).select('id').single());await load()})}
function renameItem(k,id){let item=(k==='method'?methods:cats).find(c=>c.id===id);let n=prompt('Nuevo nombre',item.name);if(!n?.trim())return;act(async()=>{await q(api.from(k==='method'?'payment_methods':'categories').update({name:n.trim()}).eq('household_id',home).eq('id',id).select('id').single());await load()})}
function addItem(k){act(async()=>{let n=$('addItemName').value.trim();if(!n)throw Error('Escribe un nombre');await q(api.from(k==='method'?'payment_methods':'categories').insert({household_id:home,name:n,active:true,...(k==='method'?{}:{type:k})}));await load()})}
function toggleItem(k,id,active){if(!active&&!confirm('¿Desactivar este registro? Se conservará su historial.'))return;act(async()=>{await q(api.from(k==='method'?'payment_methods':'categories').update({active}).eq('id',id).eq('household_id',home).select('id').single());await load()})}
function deleteItem(k,id){let item=(k==='method'?methods:cats).find(x=>x.id===id);if(!item)return;if(!confirm('¿Eliminar definitivamente "'+item.name+'"? Solo se permite eliminar registros sin historial asociado.'))return;act(async()=>{let result=await q(api.rpc('delete_unused_household_item',{item_table:k==='method'?'payment_methods':'categories',item_id:id}));if(result===false)throw Error('No se puede eliminar. Puedes desactivarlo.');await load();if((k==='method'?methods:cats).some(x=>x.id===id))throw Error('No se pudo eliminar. Puedes desactivarlo.')})}
function moveItem(id,g,index=null){
 if(busy)return;let c=category(id);if(!c)return;
 let groupIds=[...new Set([...groups.map(g=>g.id),''])],old=c.expense_group_id||'',list=Object.fromEntries(groupIds.map(g=>[g,ordered(allExpense().filter(r=>(r.expense_group_id||'')===g&&r.id!==id))]));
 if(!list[g])return;list[g].splice(index===null?list[g].length:Math.max(0,Math.min(index,list[g].length)),0,c);
 let items=[...new Set([old,g])].flatMap(k=>list[k].map((r,pos)=>({id:r.id,group_id:k||null,pos})));
 act(async()=>{await q(api.rpc('mh_reorder',{p_home:home,p_items:items}));await load()})
}
function shiftItem(id,delta){let c=category(id),g=c.expense_group_id||'',list=ordered(allExpense().filter(r=>(r.expense_group_id||'')===g)),i=list.findIndex(r=>r.id===id);moveItem(id,g,i+delta)}
const view=$('view');
view.addEventListener('pointerdown',e=>{
 let h=e.target.closest('.handle');if(!h||!organize||busy||drag)return;e.preventDefault();
 let item=h.closest('[data-item]'),id=item.dataset.item,ghost=document.createElement('div');ghost.className='drag-ghost';ghost.textContent='⠿ '+category(id).name;document.body.appendChild(ghost);item.classList.add('dragging');drag={id,item,ghost,pid:e.pointerId,target:null,x:e.clientX,y:e.clientY,raf:null};h.setPointerCapture(e.pointerId);dragMove(e);
 const scroll=()=>{if(!drag)return;let dy=drag.y<90?-12:drag.y>innerHeight-145?12:0;if(dy){window.scrollBy(0,dy);findDrop(drag.x,drag.y)}drag.raf=requestAnimationFrame(scroll)};drag.raf=requestAnimationFrame(scroll);
});
function clearDrop(){document.querySelectorAll('.sort-target,.drop-before,.drop-after').forEach(x=>x.classList.remove('sort-target','drop-before','drop-after'))}
function findDrop(x,y){
 if(!drag)return;clearDrop();drag.target=null;let el=document.elementFromPoint(x,y),g=el?.closest('[data-group]');if(!g||!view.contains(g))return;g.classList.add('sort-target');
 let rows=[...g.querySelectorAll('[data-item]')].filter(r=>r.dataset.item!==drag.id),i=rows.findIndex(r=>y<r.getBoundingClientRect().top+r.offsetHeight/2);if(i<0)i=rows.length;
 if(rows[i])rows[i].classList.add('drop-before');else if(rows.length)rows[rows.length-1].classList.add('drop-after');drag.target={g:g.dataset.group,i};
}
function dragMove(e){if(!drag||drag.pid!==e.pointerId)return;drag.x=e.clientX;drag.y=e.clientY;drag.ghost.style.left=Math.max(6,e.clientX-35)+'px';drag.ghost.style.top=e.clientY-24+'px';findDrop(e.clientX,e.clientY)}
function dragEnd(e){if(!drag||drag.pid!==e.pointerId)return;let d=drag;drag=null;cancelAnimationFrame(d.raf);d.ghost.remove();d.item.classList.remove('dragging');clearDrop();if(e.type==='pointerup'&&d.target)moveItem(d.id,d.target.g,d.target.i)}
view.addEventListener('pointermove',dragMove);view.addEventListener('pointerup',dragEnd);view.addEventListener('pointercancel',dragEnd);view.addEventListener('lostpointercapture',dragEnd);
// V5: panel comercial independiente; los permisos reales se aplican en Supabase.
let v5Ctx=null,v5Mode='login',v5Homes=[],v5Selected=null,v5Filter='',v5PaymentId=null,v5Notice='';
const v5Field=(id,label,type='text',value='',attrs='')=>'<label for="'+id+'">'+esc(label)+'</label><input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'>';
const v5Val=id=>$(id).value;
const v5Status=h=>h.legacy?'Original · sin cobro':h.status==='suspended'?'Suspendido':h.price>0&&h.renewal&&h.renewal<today()?'Vencido':'Activo';
const v5Badge=h=>'<span class="v5-badge '+(h.status==='suspended'||v5Status(h)==='Vencido'?'v5-warn':'')+'">'+esc(v5Status(h))+'</span>';
const v5PasswordFields=(prefix,change=false)=> (change?v5Field(prefix+'current','Contraseña actual','password','','required autocomplete="current-password"'):'')+v5Field(prefix+'password',change?'Nueva contraseña':'Contraseña temporal','password','','required minlength="12" maxlength="72" autocomplete="new-password"')+v5Field(prefix+'confirm','Confirmar contraseña','password','','required minlength="12" maxlength="72" autocomplete="new-password"');
function v5ReadPass(prefix){const p=v5Val(prefix+'password');if(p!==v5Val(prefix+'confirm'))throw Error('Las contraseñas no coinciden.');if(p.length<12||new TextEncoder().encode(p).length>72)throw Error('Usa al menos 12 caracteres (máximo 72 bytes).');return p}
function v5ClearFinance(){
 home=null;members=cats=methods=entries=budgets=groups=events=payments=monthGroups=installments=[];homeExpanded.clear();homeFilter='all';showAllMoves=false;clearDraft();page='home';
 $('view').innerHTML='';if($('quickDialog')?.open)$('quickDialog').close();quickState=null;quickSaving=false;
}
function v5Surface(mode){
 v5Mode=mode;show(mode==='finance');$('login').hidden=mode!=='login';
 $('v5Gate').hidden=mode!=='gate';$('v5Console').hidden=!['admin','account'].includes(mode);
 if(mode!=='gate')$('v5Gate').innerHTML='';
 if(!['admin','account'].includes(mode))$('v5Console').innerHTML='';
}
function v5Gate(reason){
 v5ClearFinance();v5Homes=[];v5Selected=null;v5Surface('gate');
 const title=reason==='password'?'Crea tu contraseña personal':reason==='suspended'?'Acceso suspendido':'Acceso no disponible';
 const detail=reason==='password'?'Por seguridad, cambia la contraseña temporal que te asignaron. Después vuelve a ingresar con tu nueva contraseña.':reason==='suspended'?'Tu hogar está suspendido. Contacta al administrador para reactivar el servicio. Tu información no se elimina.':'Vuelve a iniciar sesión. Si el problema continúa, contacta al administrador.';
 $('v5Gate').innerHTML='<section><h2>'+title+'</h2><p class="muted">'+detail+'</p>'+(reason==='password'?'<form onsubmit="v5ChangePassword(event,\'gate\')">'+v5PasswordFields('gate',true)+'<button>Cambiar contraseña</button></form>':'')+'<button class="alt" onclick="logout()">Cerrar sesión</button></section>';
}
async function v5RefreshContext(){
 if(!user)return false;
 const c=await q(api.rpc('mh_v5_context'));
 v5Ctx=c;
 if(!c?.known||!c.session_ok||c.credential_busy){v5Gate('unavailable');return false}
 if(c.must_change){if(v5Mode!=='gate'||!$('gatepassword'))v5Gate('password');return false}
 if(c.status!=='active'){if(v5Mode!=='gate')v5Gate('suspended');return false}
 if(v5Mode==='admin'&&!c.admin){v5Gate('unavailable');return false}
 home=c.household_id;$('who').textContent=(c.display_name||'')+' · '+(c.household_name||'Mi hogar');
 $('v5AdminButton').hidden=!c.admin;
 if($('greeting'))$('greeting').textContent=c.display_name?'Hola, '+c.display_name:'Hola';
 if($('who'))$('who').textContent=c.household_name||'Mi hogar';
 return true;
}
async function v5Call(action,payload={}){
 let r=await api.functions.invoke('mi-hogar-admin',{body:{action,...payload}});
 if(r.error){
  let detail;try{detail=await r.error.context?.json()}catch{}
  throw Error(detail?.error||'No se pudo conectar con la administración. Verifica la función de Supabase.');
 }
 if(r.data?.error)throw Error(r.data.error);
 return r.data;
}
async function v5SignOut(){
 try{await api.auth.signOut({scope:'local'})}finally{
  user=null;v5Ctx=null;v5Homes=[];v5Selected=null;v5Filter='';v5Notice='';v5PaymentId=null;v5ClearFinance();v5Surface('login');
 }
}
function v5ChangePassword(e,prefix){
 e.preventDefault();act(async()=>{
  let current=v5Val(prefix+'current'),password=v5ReadPass(prefix);
  await v5Call('change_password',{current_password:current,password});
  await v5SignOut();$('v5LoginNotice').textContent='Contraseña actualizada. Ingresa nuevamente con tu nueva contraseña.';
 });
}
const v5Head=title=>'<div class="pair"><h2>'+esc(title)+'</h2><button class="small alt" onclick="v5Back()">Volver a Mi Hogar</button></div>';
const v5Note=()=>v5Notice?'<p class="v5-notice" role="status">'+esc(v5Notice)+'</p>':'';
function v5Back(){act(async()=>{v5Notice='';v5Homes=[];v5Selected=null;await start(user)})}
function v5OpenAdmin(){act(async()=>{if(!await v5RefreshContext())return;if(!v5Ctx.admin)throw Error('Acceso denegado.');v5Homes=(await v5Call('list')).homes||[];v5Selected=null;v5Filter='';v5Notice='';v5Surface('admin');v5RenderAdmin()})}
function v5OpenAccount(){act(async()=>{if(!await v5RefreshContext())return;v5Homes=v5Ctx.role==='owner'?(await v5Call('my_members')).homes||[]:[];v5Notice='';v5Surface('account');v5RenderAccount()})}
function v5HomeForm(){return '<section><h2>Crear hogar</h2><p class="muted">El cliente empieza con un espacio vacío y su propio acceso. No se envían correos.</p><form onsubmit="v5CreateHome(event)">'+v5Field('newname','Nombre del hogar','text','','required maxlength="120"')+v5Field('newdisplay','Nombre del titular','text','','required maxlength="120"')+v5Field('newemail','Correo de acceso','email','','required autocomplete="off"')+v5PasswordFields('new')+'<div class="grid">'+v5Field('newprice','Mensualidad (Q)','number','0','required min="0" step="0.01"')+v5Field('newrenewal','Próxima renovación','date','')+'</div><button>Crear hogar y usuario</button></form></section>'}
function v5List(){
 const filter=v5Filter.trim().toLowerCase();
 return v5Homes.filter(h=>!filter||[h.name,...h.members.flatMap(m=>[m.name,m.email])].some(v=>String(v||'').toLowerCase().includes(filter))).map(h=>'<button class="v5-client" onclick="v5Select(\''+esc(h.id)+'\')"><div class="pair"><b>'+esc(h.name)+'</b>'+v5Badge(h)+'</div><div class="muted">'+h.members.length+' usuario(s) · '+(h.legacy?'Hogar original':money(h.price)+' / mes')+'</div>'+(h.renewal?'<div class="muted">Renovación: '+esc(h.renewal)+'</div>':'')+'</button>').join('')||'<p class="muted">No hay hogares que coincidan.</p>';
}
function v5RenderAdmin(){
 const h=v5Homes.find(x=>x.id===v5Selected),paid=v5Homes.filter(x=>!x.legacy);
 if(h){$('v5Console').innerHTML=v5Head('Administración')+v5Note()+'<button class="alt" onclick="v5Select(null)">‹ Todos los hogares</button>'+v5Detail(h);return}
 $('v5Console').innerHTML=v5Head('Administración')+v5Note()+'<section class="hero"><div class="muted">Hogares comerciales</div><div class="big">'+paid.length+'</div><div class="grid"><div><span class="muted">Activos</span><h2>'+paid.filter(h=>v5Status(h)==='Activo').length+'</h2></div><div><span class="muted">Vencidos / suspendidos</span><h2>'+paid.filter(h=>v5Status(h)!=='Activo').length+'</h2></div></div><div class="pair"><span>Mensualidades activas</span><b>'+money(sum(paid.filter(h=>v5Status(h)==='Activo'),h=>h.price))+'</b></div></section><section><h2>Hogares</h2><input type="search" aria-label="Buscar hogar" placeholder="Buscar por hogar o correo" value="'+esc(v5Filter)+'" oninput="v5Filter=this.value;$(\'v5List\').innerHTML=v5List()"><div id="v5List">'+v5List()+'</div></section>'+v5HomeForm();
}
function v5Select(id){v5Selected=id;v5Notice='';v5PaymentId=null;v5RenderAdmin()}
function v5Members(h,admin){
 return '<section><h2>Usuarios del hogar</h2>'+h.members.map(m=>'<div class="line"><div class="pair"><strong>'+esc(m.name)+'</strong><span class="v5-badge">'+(m.role==='owner'?'Titular':'Miembro')+'</span></div><div class="muted">'+esc(m.email)+'</div><div class="muted">'+(m.busy?'Operación de contraseña pendiente':m.must_change?'Cambio de contraseña pendiente':'Cuenta configurada')+'</div>'+(!m.platform_admin&&m.id!==v5Ctx.user_id&&(admin||m.role==='member')?'<details><summary>Asignar nueva contraseña temporal</summary><form onsubmit="v5Reset(event,\''+esc(m.id)+'\',\''+esc(h.id)+'\')">'+v5PasswordFields('reset'+m.id)+'<button class="alt">Confirmar reinicio</button></form></details>':'')+'</div>').join('')+(h.status==='active'&&!admin&&v5Ctx.role==='owner'&&h.id===v5Ctx.household_id?'<details><summary>+ Crear miembro</summary><form onsubmit="v5AddMember(event,\''+esc(h.id)+'\')">'+v5Field('memberdisplay','Nombre','text','','required maxlength="120"')+v5Field('memberemail','Correo','email','','required autocomplete="off"')+v5PasswordFields('member')+'<button>Crear usuario</button></form></details>':'')+'</section>';
}
function v5SuggestedRenewal(h){let d=new Date((h.renewal&&h.renewal>today()?h.renewal:today())+'T12:00:00Z'),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+1);let max=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,max));return d.toISOString().slice(0,10)}
function v5Detail(h){
 const events={home_created:'Hogar creado',member_created:'Miembro creado',home_updated:'Datos comerciales actualizados',billing_payment:'Pago registrado',password_reset_started:'Reinicio solicitado',password_reset:'Contraseña temporal asignada',password_change_started:'Cambio solicitado',password_changed:'Contraseña cambiada',admin_bootstrapped:'Administrador habilitado'};
 return '<section><div class="pair"><h2>'+esc(h.name)+'</h2>'+v5Badge(h)+'</div><p class="muted">Solo datos de acceso y suscripción. Los movimientos financieros del hogar no están disponibles aquí.</p>'+(!h.legacy?'<form onsubmit="v5EditHome(event,\''+esc(h.id)+'\')">'+v5Field('editname','Nombre','text',h.name,'required maxlength="120"')+'<div class="grid">'+v5Field('editprice','Mensualidad (Q)','number',h.price,'required min="0" step="0.01"')+v5Field('editrenewal','Próxima renovación','date',h.renewal||'')+'</div><label for="editstatus">Estado de acceso</label><select id="editstatus"><option value="active" '+(h.status==='active'?'selected':'')+'>Activo</option><option value="suspended" '+(h.status==='suspended'?'selected':'')+'>Suspendido</option></select><button>Guardar cambios</button></form>':'<p>Tu hogar original conserva su acceso y no tiene cobro.</p>')+'</section>'+(!h.legacy?'<section><h2>Cobros manuales</h2><p class="muted">Registra un pago recibido fuera del app y actualiza la fecha de renovación. Un pago reactiva el acceso.</p><form onsubmit="v5Pay(event,\''+esc(h.id)+'\')">'+v5Field('payamount','Monto recibido (Q)','number',h.price,'required min="0.01" step="0.01"')+'<div class="grid">'+v5Field('paydate','Fecha del pago','date',today(),'required max="'+today()+'"')+v5Field('payrenewal','Nueva renovación','date',v5SuggestedRenewal(h),'required')+'</div>'+v5Field('paynote','Referencia opcional','text','','maxlength="250"')+'<button>Registrar pago recibido</button></form><h3>Historial de cobros</h3>'+(h.billing.map(b=>'<div class="line"><div class="pair"><b>'+money(b.amount)+'</b><span>'+esc(b.date)+'</span></div><div class="muted">Renovación: '+esc(b.renewal)+' · '+esc(b.note||'Sin referencia')+'</div></div>').join('')||'<p class="muted">Todavía no hay pagos registrados.</p>')+'</section>':'')+v5Members(h,true)+'<section><h2>Actividad administrativa</h2>'+(h.audit.map(a=>'<div class="line"><b>'+esc(events[a.event]||a.event)+'</b><div class="muted">'+esc(a.date.slice(0,10))+' · '+esc(a.actor)+(a.target?' · '+esc(a.target):'')+'</div></div>').join('')||'<p class="muted">Sin actividad.</p>')+'</section>';
}
function v5RenderAccount(){
 const h=v5Homes[0];
 $('v5Console').innerHTML=v5Head('Mi cuenta')+v5Note()+'<section><h2>'+esc(v5Ctx.display_name)+'</h2><p>'+esc(user.email||'')+'</p><div class="muted">'+esc(v5Ctx.household_name)+' · '+(v5Ctx.role==='owner'?'Titular':'Miembro')+'</div></section><section><h2>Cambiar contraseña</h2><form onsubmit="v5ChangePassword(event,\'account\')">'+v5PasswordFields('account',true)+'<button>Guardar nueva contraseña</button></form></section>'+(h?v5Members(h,false):'');
}
async function v5Reload(message){v5Notice=message;v5Homes=(await v5Call(v5Mode==='admin'?'list':'my_members')).homes||[];v5Mode==='admin'?v5RenderAdmin():v5RenderAccount()}
function v5CreateHome(e){e.preventDefault();act(async()=>{let p=v5ReadPass('new');await v5Call('create_home',{name:v5Val('newname'),display:v5Val('newdisplay'),email:v5Val('newemail'),password:p,price:Number(v5Val('newprice')),renewal:v5Val('newrenewal')||null});$('newpassword').value=$('newconfirm').value='';await v5Reload('Hogar creado. Comparte la contraseña temporal directamente con el cliente.')})}
function v5AddMember(e,id){e.preventDefault();act(async()=>{await v5Call('add_member',{home:id,display:v5Val('memberdisplay'),email:v5Val('memberemail'),password:v5ReadPass('member')});$('memberpassword').value=$('memberconfirm').value='';await v5Reload('Usuario creado. Tendrá que cambiar la contraseña al ingresar.')})}
function v5Reset(e,id,h){e.preventDefault();if(!confirm('¿Asignar nueva contraseña temporal? Se bloquearán las sesiones anteriores.'))return;act(async()=>{await v5Call('reset_password',{user:id,password:v5ReadPass('reset'+id)});$('reset'+id+'password').value=$('reset'+id+'confirm').value='';await v5Reload('Contraseña temporal asignada. El usuario deberá cambiarla.')})}
function v5EditHome(e,id){e.preventDefault();if(v5Val('editstatus')==='suspended'&&!confirm('¿Suspender este hogar? Los usuarios no podrán usar el app.'))return;act(async()=>{await v5Call('edit_home',{home:id,name:v5Val('editname'),price:Number(v5Val('editprice')),renewal:v5Val('editrenewal')||null,status:v5Val('editstatus')});await v5Reload('Datos comerciales actualizados.')})}
function v5Pay(e,id){e.preventDefault();if(!confirm('¿Confirmas que recibiste este pago fuera del app?'))return;act(async()=>{v5PaymentId||=crypto.randomUUID();await v5Call('payment',{home:id,amount:Number(v5Val('payamount')),date:v5Val('paydate'),renewal:v5Val('payrenewal'),note:v5Val('paynote'),request_id:v5PaymentId});v5PaymentId=null;await v5Reload('Pago registrado y acceso activo.')})}

act(async()=>{let d=await q(api.auth.getSession());if(d.session)await start(d.session.user)});
$('quickDialog')?.addEventListener('cancel',e=>{e.preventDefault();closeQuick()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user&&!quickState)act(async()=>{if(!await v5RefreshContext())return;if(v5Mode==='finance'&&['home','report','budget'].includes(page))await load()})});
setInterval(()=>{if(user&&!document.hidden&&!busy&&!quickState)act(v5RefreshContext)},45000);
