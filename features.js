(()=>{
'use strict';
const api=window.ZEDALIT_API, events=window.ZEDALIT_EVENTS;
if(!api||!events)return;
const db=api.db;
const before=document.getElementById('leaderboard');
before.insertAdjacentHTML('beforebegin',`
<section class="card" id="globalNoticeCard"><div class="label">СООБЩЕНИЯ СЕРВЕРА</div><h2>📢 Новости ZEDALIT</h2><div id="globalNotices"><p class="muted">Загрузка объявлений...</p></div></section>
<section class="card" id="globalEventCard"><div class="label">ГЛОБАЛЬНОЕ СОБЫТИЕ</div><h2>🌍 Событие для всех</h2><div id="globalEventInfo"><p class="muted">Проверяем активные события...</p></div></section>
<section class="card" id="updateCard" hidden><div class="label">ОБНОВЛЕНИЕ ПРИЛОЖЕНИЯ</div><h2>⬆️ Доступна новая версия</h2><p id="updateNotes" class="muted"></p><a id="updateLink" class="action" href="#" target="_blank" rel="noopener">Скачать обновление</a></section>
<section class="card" id="dailyLoginCard"><div class="label">БОНУС ЗА ВХОД</div><h2>🎁 Ежедневная награда</h2><p class="muted">Раз в день получай 250 кристаллов за вход в аккаунт.</p><button class="action full" id="dailyLoginClaim">Забрать +250 ◆</button><p class="result" id="dailyLoginStatus"></p></section>
<section class="card" id="dailyCard"><div class="label">КАЖДЫЙ ДЕНЬ</div><h2>📋 Ежедневные задания</h2><p class="muted">Выполняй задания и забирай кристаллы без регистрации. Прогресс хранится на этом устройстве.</p><div id="dailyTasks"></div><p class="result" id="dailyStatus">Ежедневные награды доступны без входа. Сохраняются на этом устройстве.</p></section>
<section class="card" id="promoCard"><div class="label">БОНУСЫ</div><h2>🎟 Промокод</h2><p class="muted">Один код можно активировать только один раз на аккаунт.</p><div style="display:flex;gap:8px;margin-top:12px"><input class="input" id="promoInput" maxlength="40" placeholder="Введи промокод"><button class="action" id="promoRedeem">Активировать</button></div><p class="result" id="promoStatus"></p></section>
<section class="card" id="weeklyCard"><div class="label">НЕДЕЛЬНЫЙ ЧЕМПИОНАТ</div><h2>📆 Топ недели</h2><p class="muted" id="weeklyStatus">Загрузка рейтинга...</p><div id="weeklyRows"></div></section>
<section class="card" id="profileStatsCard"><div class="label">МОЙ ПРОФИЛЬ</div><h2>👤 Статистика игрока</h2><div id="profileStats"><p class="muted">Войди в аккаунт, чтобы увидеть профиль.</p></div></section>
<section class="card" id="achievementsCard"><div class="label">НАГРАДЫ</div><h2>🏅 Достижения</h2><div id="achievementRows"></div></section>
<section class="card" id="seasonCard"><div class="label">СЕЗОННЫЙ РЕЙТИНГ</div><h2>🏅 Сезон ${new Date().toLocaleDateString('ru-RU',{month:'long',year:'numeric'})}</h2><p class="muted">Сезон обновляется каждый месяц. Публикуй результат в глобальном рейтинге, чтобы попасть сюда.</p><p class="muted" id="seasonStatus">Загрузка сезона...</p><div id="seasonRows"></div></section>
<section class="card" id="settingsCard"><div class="label">ОФОРМЛЕНИЕ</div><h2>🎨 Темы интерфейса</h2><p class="muted">Выбери оформление игры. Настройка сохраняется на этом устройстве.</p><select class="input" id="themeSelect" style="margin-top:10px"><option value="void">Космос</option><option value="ice">Лёд</option><option value="ember">Янтарь</option><option value="mint">Мята</option></select><p class="muted" id="cloudStatus">Облачное сохранение: ожидает входа в аккаунт.</p></section>
<section class="card" id="desktopSettingsCard">
 <div class="label">WINDOWS DESKTOP</div><h2>🖥️ Настройки ПК</h2>
 <p class="muted" id="desktopAvailability">Дополнительные функции доступны в установленной Windows-версии ZEDALIT.</p>
 <div id="desktopControls" hidden>
  <div class="row"><span>Версия приложения</span><b id="desktopVersion">—</b></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0">
   <button class="action" id="desktopFullscreen">⛶ Полный экран</button>
   <button class="action secondary" id="desktopNotify">🔔 Тест уведомления</button>
  </div>
  <label class="muted" for="desktopZoom">Масштаб интерфейса: <b id="desktopZoomValue">100%</b></label>
  <input class="input" id="desktopZoom" type="range" min="80" max="140" step="5" value="100">
  <button class="action secondary full" id="desktopZoomReset">Сбросить масштаб</button>
  <hr style="border-color:var(--line);margin:16px 0">
  <h3>⬆️ Обновления</h3>
  <p class="muted">Проверка опубликованных релизов GitHub. Обновление устанавливается вручную после скачивания.</p>
  <button class="action full" id="desktopCheckUpdates">Проверить обновления</button>
  <p class="result" id="desktopUpdateStatus" aria-live="polite"></p>
  <a class="action full" id="desktopReleaseLink" href="https://github.com/ggad67228-ai/zedalit-grind-core.1/releases" target="_blank" rel="noopener" hidden>Открыть страницу релизов</a>
  <hr style="border-color:var(--line);margin:16px 0">
  <h3>⌨️ Горячие клавиши</h3>
  <div class="row"><span>Полный экран</span><b>F11 или Ctrl + Shift + F</b></div>
  <div class="row"><span>Увеличить</span><b>Ctrl + +</b></div>
  <div class="row"><span>Уменьшить</span><b>Ctrl + −</b></div>
  <div class="row"><span>Сброс масштаба</span><b>Ctrl + 0</b></div>
 </div>
</section>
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
const weeklyCard=document.getElementById('weeklyCard');
const profileStatsCard=document.getElementById('profileStatsCard');
const globalNoticeCard=document.getElementById('globalNoticeCard');
const globalEventCard=document.getElementById('globalEventCard');
const dailyLoginCard=document.getElementById('dailyLoginCard');
const updateCard=document.getElementById('updateCard');
const historyCard=document.createElement('section');
historyCard.className='card';historyCard.id='historyCard';
historyCard.innerHTML='<div class="label">АКТИВНОСТЬ</div><h2>🧾 История действий</h2><div id="historyRows"></div>';

const achievementsCard=document.getElementById('achievementsCard');
const settingsCard=document.getElementById('settingsCard');
dailyPanel.append(dailyLoginCard,dailyCard);
promoPanel.appendChild(promoCard);
rankingPanel.append(globalNoticeCard,globalEventCard,leaderboardCard,weeklyCard,seasonCard);
profilePanel.append(accountCard,profileStatsCard,achievementsCard,historyCard,settingsCard);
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
const weekKey=()=>{const d=new Date();const day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day);return d.toISOString().slice(0,10)};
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


function statsUpgradeCount(s){return Object.values(s.levels||{}).reduce((a,b)=>a+(Number(b)||0),0)}
const AVATAR_CHOICES=['👑','😎','👾','🐉','🦊','🐺','🔥','⚡','🌙','💎','🧊','🚀'];
function renderProfile(){
 const user=api.getUser(),s=api.getState();
 const nickname=user?.user_metadata?.nickname||localStorage.getItem('zedalit-leaderboard-nickname')||'Игрок';
 const avatar=user?.user_metadata?.avatar||localStorage.getItem('zedalit-avatar')||'👾';
 const accountLevel=Math.floor(Math.sqrt(Math.max(0,Number(s.clicks||0)+Number(s.earned||0))/250))+1;
 const stats=[['💎 Кристаллы',fmt(s.crystals)],['⭐ Уровень',fmt(api.level())],['✨ Всего заработано',fmt(s.earned)],['🖱 Кликов',fmt(s.clicks)],['🔄 Перерождений',fmt(s.rebirths)],['⚙ Улучшений',fmt(statsUpgradeCount(s))]];
 $('profileStats').innerHTML='<div class="item"><div style="display:flex;align-items:center;gap:14px"><div style="width:66px;height:66px;display:grid;place-items:center;border-radius:50%;font-size:38px;background:radial-gradient(circle,#9d72ff66,#30204d);border:2px solid #a47bff;box-shadow:0 0 18px #8b35ff55">'+avatar+'</div><div><b>'+escapeHtml(nickname)+'</b><small>'+(user?'Аккаунт подключён':'Гостевой профиль · данные на устройстве')+'</small><small>Уровень аккаунта '+fmt(accountLevel)+'</small></div></div><p class="muted" style="margin:14px 0 8px">Выбери аватар:</p><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px">'+AVATAR_CHOICES.map(a=>'<button type="button" class="action secondary" data-avatar="'+a+'" aria-label="Аватар '+a+'" style="font-size:23px;padding:8px;border-color:'+(a===avatar?'#b18aff':'transparent')+'">'+a+'</button>').join('')+'</div>'+stats.map(([a,b])=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'</div>';
 const achievements=[['Первый шаг','Сделай первый клик',s.clicks>=1],['Кликер','Сделай 100 кликов',s.clicks>=100],['Мастер кликов','Сделай 1 000 кликов',s.clicks>=1000],['Первая тысяча','Заработай 1 000 кристаллов',s.earned>=1000],['Энергетический магнат','Заработай 10 000 кристаллов',s.earned>=10000],['Инженер','Купи 5 улучшений',statsUpgradeCount(s)>=5],['Новая жизнь','Сделай первое перерождение',s.rebirths>=1]];
 $('achievementRows').innerHTML=achievements.map(a=>'<div class="row item" style="margin-top:7px"><span><b>'+a[0]+'</b><small>'+a[1]+'</small></span><b>'+(a[2]?'✅':'🔒')+'</b></div>').join('');
}
$('profileStats').addEventListener('click',async event=>{
 const button=event.target.closest('[data-avatar]');if(!button)return;
 const avatar=button.dataset.avatar;
 localStorage.setItem('zedalit-avatar',avatar);
 const user=api.getUser();
 if(user){
  button.disabled=true;
  try{const client=window.ZEDALIT_AUTH_CLIENT;if(!client)throw new Error('Авторизация не готова');const {error}=await client.auth.updateUser({data:{avatar}});if(error)throw error}
  catch(e){$('cloudStatus').textContent='Аватар сохранён на устройстве. Не удалось синхронизировать: '+e.message}
  finally{button.disabled=false}
 }
 renderProfile();
});
async function loadWeekly(){
 if(!db)return;
 $('weeklyStatus').textContent='Неделя с '+weekKey()+' · загружаем...';
 try{const {data,error}=await db.from('weekly_scores').select('nickname,crystals,level,rebirths').eq('week_key',weekKey()).order('crystals',{ascending:false}).limit(100);if(error)throw error;
 $('weeklyRows').innerHTML=data?.length?data.map((p,i)=>'<div class="row" style="padding:10px 4px;border-bottom:1px solid #ffffff12"><span>#'+(i+1)+'</span><b style="flex:1;text-align:left;color:#f5f1ff">'+escapeHtml(p.nickname)+'</b><span>💎 '+fmt(p.crystals)+'</span></div>').join(''):'<p class="muted">На этой неделе результатов пока нет.</p>';
 $('weeklyStatus').textContent='Неделя с '+weekKey()+' · топ 100';
 }catch(e){$('weeklyStatus').textContent='Не удалось загрузить топ недели: '+e.message}
}
let weeklyPublishAt=0;
async function publishWeekly(){
 const user=api.getUser();if(!user||!db)return;const now=Date.now();if(now-weeklyPublishAt<20000)return;weeklyPublishAt=now;
 const s=api.getState(),nickname=user.user_metadata?.nickname||localStorage.getItem('zedalit-leaderboard-nickname')||'Player';
 try{const {error}=await db.from('weekly_scores').upsert({week_key:weekKey(),user_id:user.id,nickname,crystals:Math.floor(s.crystals),level:api.level(),rebirths:s.rebirths,updated_at:new Date().toISOString()},{onConflict:'week_key,user_id'});if(error)throw error;await loadWeekly()}
 catch(e){$('weeklyStatus').textContent='Не удалось обновить результат: '+e.message}
}
let presenceTimer=null;
async function sendPresence(){if(!api.getUser()||!db)return;try{const {error}=await db.rpc('record_app_presence');if(error)throw error}catch(e){console.warn('Presence update failed:',e.message||e)}}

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
events.on('save',()=>{scheduleCloudSave();renderProfile();publishWeekly()});
events.on('click',renderProfile);events.on('earn',renderProfile);events.on('buy',renderProfile);
events.on('auth',({user})=>{
 if(user){cloudLoad();$('dailyStatus').textContent='Аккаунт подключён — награды доступны.';loadSeason();sendPresence();loadWeekly();renderProfile();if(presenceTimer)clearInterval(presenceTimer);presenceTimer=setInterval(sendPresence,60000)}
 else {if(presenceTimer)clearInterval(presenceTimer);presenceTimer=null;$('cloudStatus').textContent='Облачное сохранение: войди в аккаунт.';$('dailyStatus').textContent='Бонусы доступны без входа. Локальный прогресс хранится на этом устройстве.';renderProfile()}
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
events.on('publish',publishWeekly);

const APP_VERSION_CODE=57;
const historyKey='zedalit-action-history';
function addHistory(label,detail){
 const rows=JSON.parse(localStorage.getItem(historyKey)||'[]');
 rows.unshift({label,detail:String(detail||''),at:new Date().toISOString()});
 localStorage.setItem(historyKey,JSON.stringify(rows.slice(0,40)));
 renderHistory();
}
function renderHistory(){
 const rows=JSON.parse(localStorage.getItem(historyKey)||'[]');
 $('historyRows').innerHTML=rows.length?rows.map(x=>'<div class="row item" style="margin-top:7px"><span><b>'+escapeHtml(x.label)+'</b><small>'+escapeHtml(x.detail)+'</small></span><small>'+new Date(x.at).toLocaleString('ru-RU')+'</small></div>').join(''):'<p class="muted">История пока пустая. Действия будут появляться здесь.</p>';
}
events.on('click',()=>addHistory('Клик по ядру','Получение кристаллов'));
events.on('buy',id=>addHistory('Покупка улучшения',String(id)));
events.on('earn',n=>addHistory('Получены кристаллы','+'+fmt(n)));
events.on('auth',({user})=>{if(user)addHistory('Вход в аккаунт',user.user_metadata?.nickname||user.email||'Аккаунт')});
function renderAccountLevel(){
 const s=api.getState(),level=Math.floor(Math.sqrt(Math.max(0,Number(s.clicks||0)+Number(s.earned||0))/250))+1;
 const box=document.getElementById('accountLevelBadge');
 if(box)box.textContent='Уровень аккаунта '+level;
}
function addAccountLevelBadge(){
 const box=document.createElement('div');box.id='accountLevelBadge';box.className='muted';box.style.marginTop='8px';
 $('profileStats').prepend(box);renderAccountLevel();
}
async function loadGlobalContent(){
 if(!db)return;
 try{
  const {data,error}=await db.from('app_announcements').select('title,body,created_at').eq('active',true).order('created_at',{ascending:false}).limit(8);
  if(error)throw error;
  $('globalNotices').innerHTML=data?.length?data.map(n=>'<article class="item" style="margin-top:8px"><b>'+escapeHtml(n.title)+'</b><small>'+escapeHtml(n.body)+'</small></article>').join():'<p class="muted">Новых объявлений нет.</p>';
 }catch(e){$('globalNotices').textContent='Не удалось загрузить новости: '+e.message}
 try{
  const {data,error}=await db.from('global_game_event').select('*').eq('id',1).maybeSingle();
  if(error)throw error;
  const active=data?.active&&data.ends_at&&new Date(data.ends_at).getTime()>Date.now();
  window.ZEDALIT_GLOBAL_MULTIPLIER=active?Number(data.multiplier):1;
  $('globalEventInfo').innerHTML=active?'<b>'+escapeHtml(data.title)+'</b><p class="muted">Множитель добычи ×'+Number(data.multiplier).toFixed(2)+' · до '+new Date(data.ends_at).toLocaleString('ru-RU')+'</p>':'<p class="muted">Сейчас нет активных событий.</p>';
 }catch(e){window.ZEDALIT_GLOBAL_MULTIPLIER=1;$('globalEventInfo').textContent='Не удалось загрузить событие: '+e.message}
 try{
  const {data,error}=await db.from('app_release').select('*').eq('id',1).maybeSingle();
  if(error)throw error;
  if(data&&Number(data.version_code)>APP_VERSION_CODE&&/^https:\/\//.test(data.download_url||'')){
   updateCard.hidden=false;$('updateNotes').textContent='Версия '+data.version_name+'. '+(data.notes||'');
   $('updateLink').href=data.download_url;
   const forced=Number(data.min_version_code)>APP_VERSION_CODE;
   $('updateCard').querySelector('h2').textContent=forced?'⚠️ Требуется обновление':'⬆️ Доступна новая версия';
   $('updateCard').querySelector('.muted').textContent=(forced?'Для продолжения нужна новая версия. ':'')+'Версия '+data.version_name+'. '+(data.notes||'');
  }
 }catch(e){console.warn('Update check failed',e)}
}
$('dailyLoginClaim').onclick=async()=>{
 if(!api.getUser()){$('dailyLoginStatus').textContent='Сначала войди в аккаунт.';return}
 $('dailyLoginClaim').disabled=true;
 try{
  const {data,error}=await db.rpc('claim_daily_login');if(error)throw error;
  api.addCrystals(Number(data)||250);api.publish();
  $('dailyLoginStatus').textContent='Получено +'+fmt(data)+' кристаллов!';addHistory('Ежедневный бонус','+'+fmt(data)+' кристаллов');
 }catch(e){$('dailyLoginStatus').textContent=e.message||'Не удалось получить бонус.'}
 finally{$('dailyLoginClaim').disabled=false}
};
function addAdminGlobalTools(){
 const host=document.getElementById('adminPanel');
 if(!host||document.getElementById('adminGlobalTools'))return;
 const box=document.createElement('section');box.className='card';box.id='adminGlobalTools';
 box.innerHTML='<h2>🌐 Глобальное управление</h2><h3>Объявление всем игрокам</h3><input class="input" id="noticeTitle" maxlength="80" placeholder="Заголовок"><textarea class="input" id="noticeBody" maxlength="500" placeholder="Текст объявления"></textarea><button class="action full" id="noticeSend">Опубликовать объявление</button><h3>Глобальное событие</h3><input class="input" id="eventTitle" maxlength="80" placeholder="Название события"><div class="row"><input class="input" id="eventMultiplier" type="number" min="1" max="10" step=".5" value="2" aria-label="Множитель"><input class="input" id="eventMinutes" type="number" min="1" max="10080" value="60" aria-label="Длительность в минутах"></div><button class="action full" id="eventStart">Запустить событие</button><h3>Глобальное обновление</h3><input class="input" id="releaseCode" type="number" min="1" value="58" placeholder="Номер версии"><input class="input" id="releaseName" maxlength="30" value="1.1" placeholder="Название версии"><input class="input" id="releaseMin" type="number" min="1" value="57" placeholder="Минимальная версия"><input class="input" id="releaseUrl" type="url" placeholder="Постоянная HTTPS-ссылка на APK"><textarea class="input" id="releaseNotes" maxlength="500" placeholder="Что нового"></textarea><button class="action full" id="releaseSave">Опубликовать обновление</button><p class="muted" id="globalAdminStatus">Ссылку на APK нужно брать из постоянного публичного релиза, не из временного GitHub Actions.</p>';
 host.appendChild(box);
 $('noticeSend').onclick=async()=>{try{const {error}=await db.rpc('admin_create_announcement',{p_title:$('noticeTitle').value,p_body:$('noticeBody').value});if(error)throw error;$('globalAdminStatus').textContent='Объявление опубликовано.';$('noticeTitle').value='';$('noticeBody').value='';await loadGlobalContent()}catch(e){$('globalAdminStatus').textContent='Ошибка: '+e.message}};
 $('eventStart').onclick=async()=>{try{const {error}=await db.rpc('admin_set_global_event',{p_title:$('eventTitle').value,p_multiplier:Number($('eventMultiplier').value),p_minutes:Number($('eventMinutes').value),p_active:true});if(error)throw error;$('globalAdminStatus').textContent='Глобальное событие запущено.';await loadGlobalContent()}catch(e){$('globalAdminStatus').textContent='Ошибка: '+e.message}};
 $('releaseSave').onclick=async()=>{try{const {error}=await db.rpc('admin_set_app_release',{p_version_code:Number($('releaseCode').value),p_version_name:$('releaseName').value,p_min_version_code:Number($('releaseMin').value),p_download_url:$('releaseUrl').value.trim(),p_notes:$('releaseNotes').value});if(error)throw error;$('globalAdminStatus').textContent='Настройки обновления сохранены.';await loadGlobalContent()}catch(e){$('globalAdminStatus').textContent='Ошибка: '+e.message}};
}
addAdminGlobalTools();
loadGlobalContent();renderHistory();addAccountLevelBadge();
events.on('save',renderAccountLevel);

$('themeSelect').value=localStorage.getItem('zedalit-theme')||'void';
document.body.dataset.theme=$('themeSelect').value;
$('themeSelect').onchange=()=>{
 const theme=$('themeSelect').value;
 document.body.dataset.theme=theme;
 localStorage.setItem('zedalit-theme',theme);
};

/* Native Windows desktop features are exposed through a narrow preload bridge. */
const desktop=window.zedalitDesktop;
if(desktop){
 const controls=$('desktopControls');
 controls.hidden=false;
 $('desktopAvailability').textContent='Настройки Windows активны. Горячие клавиши работают в любом разделе.';
 const zoomSlider=$('desktopZoom');
 const zoomValue=$('desktopZoomValue');
 const applyZoomValue=value=>{
  const percent=Math.round(Number(value)*100);
  zoomSlider.value=String(percent);
  zoomValue.textContent=percent+'%';
 };
 desktop.getInfo().then(info=>{
  $('desktopVersion').textContent=info.version||'—';
  applyZoomValue(info.zoom||1);
 }).catch(()=>{});
 desktop.onZoomChanged(value=>applyZoomValue(value));
 zoomSlider.addEventListener('input',async()=>{
  try{const actual=await desktop.setZoom(Number(zoomSlider.value)/100);applyZoomValue(actual)}
  catch(e){$('desktopUpdateStatus').textContent='Не удалось изменить масштаб.'}
 });
 $('desktopZoomReset').onclick=async()=>{const actual=await desktop.setZoom(1);applyZoomValue(actual)};
 $('desktopFullscreen').onclick=async()=>{
  const active=await desktop.toggleFullscreen();
  $('desktopFullscreen').textContent=active?'↙ Оконный режим':'⛶ Полный экран';
 };
 $('desktopNotify').onclick=async()=>{
  const result=await desktop.notify({title:'ZEDALIT',body:'Уведомления Windows работают!'});
  $('desktopUpdateStatus').textContent=result.ok?'Тестовое уведомление отправлено.':result.message;
 };
 $('desktopCheckUpdates').onclick=async()=>{
  const button=$('desktopCheckUpdates'),status=$('desktopUpdateStatus'),link=$('desktopReleaseLink');
  button.disabled=true;status.textContent='Проверяем GitHub Releases...';link.hidden=true;
  try{
   const result=await desktop.checkUpdates();
   if(!result.ok)throw new Error(result.message||'Ошибка проверки');
   if(result.available){
    status.textContent='Найден релиз '+result.version+'. Открой страницу релиза, чтобы посмотреть установщик.';
    link.href=result.url;link.hidden=false;
   }else{
    status.textContent=result.message||'Новых опубликованных релизов пока нет.';
    link.href=result.releasesUrl||'https://github.com/ggad67228-ai/zedalit-grind-core.1/releases';link.hidden=false;
   }
  }catch(error){status.textContent=error.message||'Не удалось проверить обновления.'}
  finally{button.disabled=false}
 };
}else{
 $('desktopAvailability').textContent='Ты открыл веб-версию. Эти настройки доступны в установленном ZEDALIT для Windows.';
}
})();
