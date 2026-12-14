(()=>{
'use strict';
const api=window.ZEDALIT_API, events=window.ZEDALIT_EVENTS;
if(!api||!events)return;
const db=api.db;
const before=document.getElementById('leaderboard');
before.insertAdjacentHTML('beforebegin',`
<section class="card" id="dailyCard"><div class="label">КАЖДЫЙ ДЕНЬ</div><h2>📋 Ежедневные задания</h2><p class="muted">Выполняй задания и забирай кристаллы без регистрации. Прогресс хранится на этом устройстве.</p><div id="dailyTasks"></div><p class="result" id="dailyStatus">Ежедневные награды доступны без входа. Сохраняются на этом устройстве.</p></section>
<section class="card" id="promoCard"><div class="label">БОНУСЫ</div><h2>🎟 Промокод</h2><p class="muted">Один код можно активировать только один раз на аккаунт.</p><div style="display:flex;gap:8px;margin-top:12px"><input class="input" id="promoInput" maxlength="40" placeholder="Введи промокод"><button class="action" id="promoRedeem">Активировать</button></div><p class="result" id="promoStatus"></p></section>
<section class="card" id="seasonCard"><div class="label">СЕЗОННЫЙ РЕЙТИНГ</div><h2>🏅 Сезон ${new Date().toLocaleDateString('ru-RU',{month:'long',year:'numeric'})}</h2><p class="muted">Сезон обновляется каждый месяц. Публикуй результат в глобальном рейтинге, чтобы попасть сюда.</p><p class="muted" id="seasonStatus">Загрузка сезона...</p><div id="seasonRows"></div></section>
<section class="card" id="settingsCard"><div class="label">ОФОРМЛЕНИЕ</div><h2>🎨 Темы интерфейса</h2><p class="muted">Выбери оформление игры. Настройка сохраняется на этом устройстве.</p><select class="input" id="themeSelect" style="margin-top:10px"><option value="void">Космос</option><option value="ice">Лёд</option><option value="ember">Янтарь</option><option value="mint">Мята</option></select><p class="muted" id="cloudStatus">Облачное сохранение: ожидает входа в аккаунт.</p></section>
`);

/* Tabbed navigation: organize the existing screens without deleting features. */
const tabBar=document.createElement('nav');
tabBar.className='zed-tabs';
tabBar.setAttribute('aria-label','Разделы игры');
tabBar.innerHTML=[
 ['game','◆','Игра'],
 ['daily','☑','Задания'],
 ['ranking','🏆','Рейтинг'],
 ['promo','🎟','Бонусы'],
 ['profile','⚙','Профиль'],
 ['admin','🛡','Админ']
].map(([id,icon,label])=>'<button type="button" class="zed-tab" data-tab="'+id+'"><span>'+icon+'</span><small>'+label+'</small></button>').join('');
const tabPanels={};
const tabHost=document.createElement('main');
tabHost.className='zed-tab-host';
const makePanel=(id)=>{const el=document.createElement('section');el.className='zed-panel';el.dataset.panel=id;tabPanels[id]=el;tabHost.appendChild(el);return el};
const gamePanel=makePanel('game'),dailyPanel=makePanel('daily'),rankingPanel=makePanel('ranking'),promoPanel=makePanel('promo'),profilePanel=makePanel('profile'),adminPanel=makePanel('admin');
const page=document.querySelector('.wrap');
const hero=document.querySelector('.hero');
const grid=document.querySelector('.grid');
page.insertBefore(tabBar,hero);
page.insertBefore(tabHost,hero);
gamePanel.append(hero,grid);
const rightColumn=grid.children[1];
const accountCard=document.getElementById('account');
const adminPanelCard=document.getElementById('adminPanel');
const leaderboardCard=document.getElementById('leaderboard');
const statsCard=Array.from(rightColumn.children).find(el=>el.textContent.includes('СТАТИСТИКА'));
const dailyCard=document.getElementById('dailyCard');
const promoCard=document.getElementById('promoCard');
const seasonCard=document.getElementById('seasonCard');
const settingsCard=document.getElementById('settingsCard');
dailyPanel.appendChild(dailyCard);
promoPanel.appendChild(promoCard);
rankingPanel.append(leaderboardCard,seasonCard);
profilePanel.append(accountCard,settingsCard);
if(statsCard)profilePanel.appendChild(statsCard);
adminPanel.appendChild(adminPanelCard);
const adminTabButton=tabBar.querySelector('[data-tab="admin"]');
adminTabButton.hidden=true;
const syncAdminTab=()=>{
 const allowed=!adminPanelCard.hidden;
 adminTabButton.hidden=!allowed;
 if(!allowed&&tabPanels.admin&&!tabPanels.admin.hidden)activateTab('profile');
};
new MutationObserver(syncAdminTab).observe(adminPanelCard,{attributes:true,attributeFilter:['hidden']});
const footer=document.querySelector('.footer');
const activateTab=(id)=>{
 Object.entries(tabPanels).forEach(([key,panel])=>panel.hidden=key!==id);
 tabBar.querySelectorAll('.zed-tab').forEach(button=>{
  const active=button.dataset.tab===id;
  button.classList.toggle('active',active);
  button.setAttribute('aria-current',active?'page':'false');
 });
 localStorage.setItem('zedalit-active-tab',id);
 window.scrollTo({top:0,behavior:'smooth'});
};
syncAdminTab();
tabBar.addEventListener('click',event=>{
 const button=event.target.closest('[data-tab]');
 if(button)activateTab(button.dataset.tab);
});
const initialTab=localStorage.getItem('zedalit-active-tab');
activateTab(tabPanels[initialTab]?initialTab:'game');
const tabStyle=document.createElement('style');
tabStyle.textContent=`
.zed-tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px;position:sticky;top:0;z-index:20;margin:12px 0;padding:8px;background:#0c0b16ee;backdrop-filter:blur(14px);border:1px solid var(--line);border-radius:15px}
.zed-tab{min-width:0;border:1px solid transparent;border-radius:10px;padding:9px 3px;background:transparent;color:var(--muted);display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.zed-tab span{font-size:19px;line-height:1.2}.zed-tab small{font-size:11px;font-weight:700}
.zed-tab.active{background:#9b70ff22;border-color:#9b70ff77;color:#e5d7ff}
.zed-panel[hidden]{display:none!important}.zed-tab-host>.zed-panel{min-height:45vh}
.zed-panel>.hero{margin-top:0}.zed-panel>.grid{margin-top:0}
.zed-panel>.card{margin-top:14px}
@media(max-width:700px){.zed-tabs{position:sticky;top:0;gap:3px;padding:5px}.zed-tab{padding:8px 1px}.zed-tab small{font-size:10px}.zed-tab span{font-size:17px}}
`;
document.head.appendChild(tabStyle);

const style=document.createElement('style');
style.textContent=`
body[data-theme="ice"]{--bg:#071521;--panel:#10283a;--line:#24516b;--purple:#68d8ff;--muted:#a6c5d6;--green:#80f0d0}
body[data-theme="ember"]{--bg:#1a100b;--panel:#2b1b12;--line:#684027;--purple:#ffb45c;--muted:#c7a78e;--green:#b7e58c}
body[data-theme="mint"]{--bg:#081713;--panel:#10251f;--line:#285447;--purple:#75e0bd;--muted:#a0c9b9;--green:#a4f0b5}
body[data-theme="ice"] .hero,body[data-theme="ice"] .card{background:linear-gradient(145deg,#15364b,#0d1e2b)}
body[data-theme="ember"] .hero,body[data-theme="ember"] .card{background:linear-gradient(145deg,#3b2518,#21150f)}
body[data-theme="mint"] .hero,body[data-theme="mint"] .card{background:linear-gradient(145deg,#17352a,#0d1d18)}
`;
document.head.appendChild(style);
const $=id=>document.getElementById(id);
const fmt=n=>Math.floor(Number(n)||0).toLocaleString('ru-RU');
const seasonKey=()=>new Date().toISOString().slice(0,7);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function daily(){
 const s=api.getState();
 if(!s.daily||s.daily.date!==today())s.daily={date:today(),clicks:0,earned:0,buys:0,claimed:{}};
 s.daily.claimed=s.daily.claimed||{};
 return s.daily;
}
const tasks=[
 {id:'clicks_25',name:'Активный добытчик',desc:'Сделай 25 нажатий по ядру',goal:25,reward:100,key:'clicks'},
 {id:'earn_500',name:'Сбор энергии',desc:'Заработай 500 кристаллов',goal:500,reward:250,key:'earned'},
 {id:'buy_1',name:'Модернизация',desc:'Купи 1 улучшение',goal:1,reward:150,key:'buys'}
];
function renderDaily(){
 const d=daily();
 $('dailyTasks').innerHTML=tasks.map(t=>{
  const progress=Math.min(t.goal,d[t.key]||0),done=progress>=t.goal,claimed=!!d.claimed[t.id];
  return '<div class="item" style="margin-top:9px"><b>'+t.name+'</b><small>'+t.desc+'</small><div class="row"><span>'+fmt(progress)+' / '+fmt(t.goal)+'</span><b>+'+fmt(t.reward)+' ◆</b></div><div class="bar"><i style="width:'+Math.min(100,progress/t.goal*100)+'%"></i></div><button class="action full" data-claim="'+t.id+'" '+(!done||claimed?'disabled':'')+'>'+(claimed?'Получено сегодня':done?'Забрать награду':'Выполни задание')+'</button></div>';
 }).join('');
 $('dailyTasks').querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>claimTask(b.dataset.claim));
}
async function claimTask(id){
 const t=tasks.find(x=>x.id===id),d=daily();
 if(!t||d.claimed[id]||(d[t.key]||0)<t.goal)return;
 d.claimed[id]=true;
 api.addCrystals(t.reward);
 $('dailyStatus').textContent='Награда получена: +'+fmt(t.reward)+' кристаллов! Сохранено на этом устройстве.';
 renderDaily();
 api.publish();
}
events.on('click',()=>{daily().clicks++;renderDaily()});
events.on('earn',n=>{daily().earned+=Math.max(0,Math.floor(Number(n)||0));renderDaily()});
events.on('buy',()=>{daily().buys++;renderDaily()});
renderDaily();

let cloudTimer=null,cloudBusy=false;
async function cloudSave(){
 const user=api.getUser();
 if(!user||cloudBusy)return;
 cloudBusy=true;
 try{
  const {error}=await db.from('player_saves').upsert({user_id:user.id,save_data:api.getState(),updated_at:new Date().toISOString()},{onConflict:'user_id'});
  if(error)throw error;
  $('cloudStatus').textContent='☁ Облачное сохранение: синхронизировано.';
 }catch(e){$('cloudStatus').textContent='Облачное сохранение недоступно: '+e.message}
 finally{cloudBusy=false}
}
function scheduleCloudSave(){
 if(!api.getUser()||cloudTimer)return;
 cloudTimer=setTimeout(()=>{cloudTimer=null;cloudSave()},7000);
}
async function cloudLoad(){
 const user=api.getUser();
 if(!user||!db)return;
 $('cloudStatus').textContent='☁ Проверяем облачное сохранение...';
 try{
  const {data,error}=await db.from('player_saves').select('save_data,updated_at').eq('user_id',user.id).maybeSingle();
  if(error)throw error;
  const local=api.getState();
  if(data?.save_data){
   const remoteTime=new Date(data.updated_at||0).getTime();
   const localTime=Number(local.last)||0;
   if(remoteTime>localTime){api.loadSave(data.save_data);$('cloudStatus').textContent='☁ Загружен более свежий прогресс из облака.'}
   else {await cloudSave();$('cloudStatus').textContent='☁ Локальный прогресс сохранён в облаке.'}
  }else{await cloudSave()}
 }catch(e){$('cloudStatus').textContent='Не удалось синхронизировать: '+e.message}
}
events.on('save',scheduleCloudSave);
events.on('auth',({user})=>{
 if(user){cloudLoad();$('dailyStatus').textContent='Аккаунт подключён — награды доступны.';loadSeason()}
 else {$('cloudStatus').textContent='Облачное сохранение: войди в аккаунт.';$('dailyStatus').textContent='Бонусы доступны без входа. Локальный прогресс хранится на этом устройстве.'}
});
// The inline auth bootstrap may finish before this deferred script subscribes.
// Restore the session again after all feature listeners are registered.
window.ZEDALIT_AUTH_CLIENT?.auth.getSession().then(({data,error})=>{
 if(error){console.warn('ZEDALIT feature session restore failed',error);return}
 const sessionUser=data?.session?.user;
 const user=sessionUser&&!sessionUser.is_anonymous?sessionUser:null;
 if(user)window.ZEDALIT_EVENTS.emit('auth',{user,event:'FEATURE_SESSION_RESTORE'});
}).catch(error=>console.warn('ZEDALIT feature session restore failed',error));
window.addEventListener('beforeunload',()=>{if(api.getUser())cloudSave()});

$('promoRedeem').onclick=async()=>{
 const code=$('promoInput').value.trim().toUpperCase();
 if(!code){$('promoStatus').textContent='Введи промокод.';return}
 if(!api.getUser()){$('promoStatus').textContent='Сначала войди в аккаунт.';return}
 $('promoRedeem').disabled=true;$('promoStatus').textContent='Проверяем код...';
 try{
  // A one-time owner setup code is checked server-side before ordinary reward codes.
  const setup=await db.rpc('redeem_admin_setup_code',{p_code:code});
  if(setup.error)throw setup.error;
  if(setup.data===true){
   $('promoStatus').textContent='Администраторские права выданы! Перезапускаем приложение...';
   $('promoInput').value='';
   setTimeout(()=>location.reload(),1200);
   return;
  }
  const {data,error}=await db.rpc('redeem_promo_code',{p_code:code});
  if(error)throw error;
  const reward=Number(data)||0;
  api.addCrystals(reward);api.publish();
  $('promoStatus').textContent='Готово! Начислено '+fmt(reward)+' кристаллов.';
  $('promoInput').value='';
 }catch(e){$('promoStatus').textContent=e.message||'Не удалось активировать промокод.'}
 finally{$('promoRedeem').disabled=false}
};

async function loadSeason(){
 if(!db)return;
 const key=seasonKey();
 $('seasonStatus').textContent='Сезон '+key+' · загружаем таблицу...';
 try{
  const {data,error}=await db.from('season_scores').select('nickname,crystals,level,rebirths').eq('season_key',key).order('crystals',{ascending:false}).limit(100);
  if(error)throw error;
  $('seasonRows').innerHTML=data?.length?data.map((p,i)=>'<div class="row" style="padding:10px 4px;border-bottom:1px solid #ffffff12"><span>#'+(i+1)+'</span><b style="flex:1;text-align:left;color:#f5f1ff">'+escapeHtml(p.nickname)+'</b><span>💎 '+fmt(p.crystals)+'</span></div>').join():'<p class="muted">В этом сезоне пока нет результатов.</p>';
  $('seasonStatus').textContent='Сезон '+key+' · топ 100';
 }catch(e){$('seasonStatus').textContent='Сезонный рейтинг ждёт настройки базы: '+e.message}
}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function publishSeason(){
 const user=api.getUser();if(!user)return;
 const nickname=localStorage.getItem('zedalit-leaderboard-nickname')||'Player';
 const s=api.getState();
 try{
  const {error}=await db.from('season_scores').upsert({season_key:seasonKey(),user_id:user.id,nickname,crystals:Math.floor(s.crystals),level:api.level(),rebirths:s.rebirths,updated_at:new Date().toISOString()},{onConflict:'season_key,user_id'});
  if(error)throw error;
  await loadSeason();
 }catch(e){$('seasonStatus').textContent='Не удалось обновить сезон: '+e.message}
}
events.on('publish',publishSeason);
$('themeSelect').value=localStorage.getItem('zedalit-theme')||'void';
document.body.dataset.theme=$('themeSelect').value;
$('themeSelect').onchange=()=>{
 const theme=$('themeSelect').value;
 document.body.dataset.theme=theme;
 localStorage.setItem('zedalit-theme',theme);
};
})();
