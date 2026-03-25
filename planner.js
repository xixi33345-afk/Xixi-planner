'use strict';
const DEFAULT_ACTIVITIES = [
  { id: 'a1', name: '阶段性任务（比赛/剪视频/摄影等/读书）', short: '阶段性任务', emoji: '📷', color: '#4CAF50' },
  { id: 'a2', name: 'p图或者做摄影策划案', short: 'p图或者做摄影...', emoji: '🎨', color: '#2196F3' },
  { id: 'a3', name: '做游戏', short: '做游戏', emoji: '🎮', color: '#66BB6A' },
  { id: 'a4', name: '英语记录', short: '英语记录', emoji: '📝', color: '#42A5F5' },
  { id: 'a5', name: '阅读', short: '阅读', emoji: '📚', color: '#90A4AE' },
  { id: 'a6', name: '西班牙语', short: '西班牙语', emoji: '🌍', color: '#FFA726' },
  { id: 'a7', name: '背单词', short: '背单词', emoji: '📖', color: '#26C6DA' },
  { id: 'a8', name: '锻炼', short: '锻炼', emoji: '💪', color: '#5C6BC0' },
  { id: 'a9', name: '看英语笔记', short: '看英语笔记', emoji: '📓', color: '#EF5350' },
];
const BADGE_DEFS = [
  { id: 'streak_7',   type: 'streak', threshold: 7,   label: '7天坚持',   shape: 'shield', color: '#4FC3F7', glow: '#0288D1' },
  { id: 'streak_30',  type: 'streak', threshold: 30,  label: '30天坚持',  shape: 'shield', color: '#90CAF9', glow: '#1976D2' },
  { id: 'streak_50',  type: 'streak', threshold: 50,  label: '50天坚持',  shape: 'shield', color: '#B0BEC5', glow: '#607D8B' },
  { id: 'streak_100', type: 'streak', threshold: 100, label: '100天坚持', shape: 'shield', color: '#FFD700', glow: '#F9A825' },
  { id: 'hours_50',   type: 'hours',  threshold: 50,   label: '50小时',   shape: 'star',   color: '#90CAF9', glow: '#1976D2' },
  { id: 'hours_100',  type: 'hours',  threshold: 100,  label: '100小时',  shape: 'star',   color: '#64B5F6', glow: '#1565C0' },
  { id: 'hours_150',  type: 'hours',  threshold: 150,  label: '150小时',  shape: 'star',   color: '#B0BEC5', glow: '#607D8B' },
  { id: 'hours_200',  type: 'hours',  threshold: 200,  label: '200小时',  shape: 'star',   color: '#FFD700', glow: '#F9A825' },
  { id: 'hours_500',  type: 'hours',  threshold: 500,  label: '500小时',  shape: 'star',   color: '#FF8A65', glow: '#E64A19' },
  { id: 'days_7',     type: 'days',   threshold: 7,    label: '7天打卡',  shape: 'hex',    color: '#A5D6A7', glow: '#388E3C' },
  { id: 'days_30',    type: 'days',   threshold: 30,   label: '30天打卡', shape: 'hex',    color: '#81C784', glow: '#2E7D32' },
  { id: 'days_100',   type: 'days',   threshold: 100,  label: '100天打卡',shape: 'hex',    color: '#FFD54F', glow: '#F57F17' },
];
const EMOJIS = ['📷','🎨','🎮','📝','📚','🌍','📖','💪','📓','🎯','🎵','🏃','🧘','🍎','💻','✏️','🔬','🎭','🏋️','🤸'];
const COLORS = ['#4CAF50','#2196F3','#FF9800','#E91E63','#9C27B0','#00BCD4','#FF5722','#607D8B','#795548','#F44336','#3F51B5','#009688'];
const state = { tab: 'analytics', date: todayStr(), activities: [], logs: {}, checkedToday: {}, chart: null };
function todayStr() { return new Date().toISOString().split('T')[0]; }
function formatDate(str) {
  const d = new Date(str + 'T00:00:00');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}
function addDays(str, n) {
  const d = new Date(str + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}
function getLogsForDate(date) { return state.logs[date] || []; }
function getTotalHoursForDate(date) { return getLogsForDate(date).reduce((s, e) => s + (e.hours || 0), 0); }
function getTotalHoursAllTime() { return Object.values(state.logs).flat().reduce((s, e) => s + (e.hours || 0), 0); }
function getActiveDays() { return Object.keys(state.logs).filter(d => state.logs[d].length > 0).length; }
function getStreakDays() {
  let streak = 0, d = todayStr();
  while (true) {
    const logs = state.logs[d];
    if (logs && logs.some(e => e.hours > 0)) { streak++; d = addDays(d, -1); } else break;
  }
  return streak;
}
function getActivityById(id) { return state.activities.find(a => a.id === id); }
function getLogEntry(date, actId) { return (state.logs[date] || []).find(e => e.activityId === actId); }
function pad2(n) { return String(n).padStart(2, '0'); }
function save() {
  localStorage.setItem('planner_activities', JSON.stringify(state.activities));
  localStorage.setItem('planner_logs', JSON.stringify(state.logs));
  localStorage.setItem('planner_checked', JSON.stringify(state.checkedToday));
}
function load() {
  try {
    const acts = localStorage.getItem('planner_activities');
    if (acts) state.activities = JSON.parse(acts);
    else state.activities = JSON.parse(JSON.stringify(DEFAULT_ACTIVITIES));
    const logs = localStorage.getItem('planner_logs');
    if (logs) state.logs = JSON.parse(logs);
    const checked = localStorage.getItem('planner_checked');
    if (checked) state.checkedToday = JSON.parse(checked);
  } catch(e) { state.activities = JSON.parse(JSON.stringify(DEFAULT_ACTIVITIES)); }
  if (!state.logs[todayStr()]) seedSampleData();
}
function seedSampleData() {
  const today = todayStr();
  state.logs[today] = [
    { activityId: 'a1', hours: 5.1 },{ activityId: 'a2', hours: 3.1 },{ activityId: 'a3', hours: 2.0 },
    { activityId: 'a4', hours: 0.8 },{ activityId: 'a5', hours: 0.7 },{ activityId: 'a6', hours: 0.6 },
    { activityId: 'a7', hours: 0.3 },{ activityId: 'a8', hours: 0.3 },{ activityId: 'a9', hours: 0.1 },
  ];
  state.logs[addDays(today,-1)] = [{ activityId: 'a1', hours: 4.5 },{ activityId: 'a3', hours: 1.5 },{ activityId: 'a4', hours: 1.0 },{ activityId: 'a5', hours: 0.5 },{ activityId: 'a8', hours: 0.5 }];
  state.logs[addDays(today,-2)] = [{ activityId: 'a1', hours: 3.0 },{ activityId: 'a2', hours: 2.0 },{ activityId: 'a6', hours: 0.8 },{ activityId: 'a7', hours: 0.5 }];
  for (let i = 3; i <= 8; i++) state.logs[addDays(today,-i)] = [{ activityId: 'a1', hours: 2 + Math.random() * 3 }];
  save();
}
function lighten(hex, amt) {
  let c = parseInt(hex.slice(1), 16);
  let r = Math.min(255, (c >> 16) + amt), g = Math.min(255, ((c >> 8) & 0xff) + amt), b = Math.min(255, (c & 0xff) + amt);
  return `#${pad2(r.toString(16))}${pad2(g.toString(16))}${pad2(b.toString(16))}`;
}
function shieldSVG(color, glow) {
  return `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g${color.slice(1)}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:${lighten(color,30)};stop-opacity:1"/><stop offset="100%" style="stop-color:${color};stop-opacity:1"/></linearGradient><filter id="f${color.slice(1)}"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="${glow}" flood-opacity="0.4"/></filter></defs><path d="M30 4 L52 14 L52 34 C52 46 42 54 30 57 C18 54 8 46 8 34 L8 14 Z" fill="url(#g${color.slice(1)})" filter="url(#f${color.slice(1)})"/><path d="M30 9 L47 17.5 L47 33.5 C47 43 38.5 50 30 52.5 C21.5 50 13 43 13 33.5 L13 17.5 Z" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/></svg>`;
}
function starSVG(color, glow) {
  return `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gs${color.slice(1)}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:${lighten(color,30)};stop-opacity:1"/><stop offset="100%" style="stop-color:${color};stop-opacity:1"/></linearGradient><filter id="fs${color.slice(1)}"><feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="${glow}" flood-opacity="0.45"/></filter></defs><path d="M30 5 L35.5 21.5 L53 21.5 L39.5 31.5 L44.5 48 L30 38 L15.5 48 L20.5 31.5 L7 21.5 L24.5 21.5 Z" fill="url(#gs${color.slice(1)})" filter="url(#fs${color.slice(1)})"/><path d="M30 10 L34.5 23.5 L49 23.5 L37.5 32 L41.5 45.5 L30 38.5 L18.5 45.5 L22.5 32 L11 23.5 L25.5 23.5 Z" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/></svg>`;
}
function hexSVG(color, glow) {
  return `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gh${color.slice(1)}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:${lighten(color,30)};stop-opacity:1"/><stop offset="100%" style="stop-color:${color};stop-opacity:1"/></linearGradient><filter id="fh${color.slice(1)}"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="${glow}" flood-opacity="0.4"/></filter></defs><polygon points="30,5 52,17 52,43 30,55 8,43 8,17" fill="url(#gh${color.slice(1)})" filter="url(#fh${color.slice(1)})"/><polygon points="30,10 47,20 47,40 30,50 13,40 13,20" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/></svg>`;
}
function getBadgeSVG(badge) {
  if (badge.shape === 'shield') return shieldSVG(badge.color, badge.glow);
  if (badge.shape === 'star')   return starSVG(badge.color, badge.glow);
  return hexSVG(badge.color, badge.glow);
}
function getBadgeNumLabel(badge) {
  if (badge.type === 'streak' || badge.type === 'days')
    return `<span class="badge-num-val">${badge.threshold}</span><span class="badge-num-unit">DAYS</span>`;
  return `<span class="badge-num-val">${badge.threshold}</span><span class="badge-num-unit">HRS</span>`;
}
function computeUnlockedBadges() {
  const streak = getStreakDays(), totalHours = getTotalHoursAllTime(), totalDays = getActiveDays();
  return BADGE_DEFS.filter(b => {
    if (b.type === 'streak') return streak >= b.threshold;
    if (b.type === 'hours')  return totalHours >= b.threshold;
    if (b.type === 'days')   return totalDays >= b.threshold;
    return false;
  });
}
function destroyChart() { if (state.chart) { state.chart.destroy(); state.chart = null; } }
function buildChart(logs) {
  destroyChart();
  const canvas = document.getElementById('donutCanvas');
  if (!canvas) return;
  const entries = logs.filter(e => e.hours > 0);
  if (!entries.length) return;
  const acts = entries.map(e => getActivityById(e.activityId)).filter(Boolean);
  const data = entries.map(e => e.hours);
  const colors = acts.map(a => a.color);
  const total = data.reduce((s, v) => s + v, 0);
  const centerPlugin = {
    id: 'centerLabel',
    afterDraw(chart) {
      const { ctx, chartArea } = chart;
      const cx = (chartArea.left + chartArea.right) / 2, cy = (chartArea.top + chartArea.bottom) / 2;
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '500 11px Inter, sans-serif'; ctx.fillStyle = '#8E8E93';
      ctx.fillText('Today Total Invest', cx, cy - 22);
      ctx.font = '900 38px Inter, sans-serif'; ctx.fillStyle = '#1C1C1E';
      ctx.fillText(total.toFixed(1), cx, cy + 6);
      ctx.font = '500 12px Inter, sans-serif'; ctx.fillStyle = '#8E8E93';
      ctx.fillText('hours', cx, cy + 28); ctx.restore();
    }
  };
  state.chart = new Chart(canvas, {
    type: 'doughnut',
    data: { labels: acts.map(a => a.short), datasets: [{ data, backgroundColor: colors, borderWidth: 3, borderColor: '#fff', hoverOffset: 6 }] },
    options: {
      cutout: '68%',
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.label}  ${ctx.raw.toFixed(1)}h (${((ctx.raw/total)*100).toFixed(0)}%)` } } },
      animation: { animateRotate: true, duration: 900 },
    },
    plugins: [centerPlugin]
  });
}
function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll('.tab-item').forEach(el => el.classList.toggle('active', el.dataset.tab === tab));
  const names = { analytics: '分析', checkin: '打卡', achievements: '成就', profile: '我的' };
  document.getElementById('brandPage').textContent = names[tab] || tab;
  document.getElementById('headerActions').style.display = (tab === 'analytics') ? 'flex' : 'none';
  renderTab(tab);
}
function renderTab(tab) {
  destroyChart();
  const main = document.getElementById('appMain');
  main.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'tab-content';
  if (tab === 'analytics')         renderAnalytics(wrap);
  else if (tab === 'checkin')      renderCheckin(wrap);
  else if (tab === 'achievements') renderAchievements(wrap);
  else if (tab === 'profile')      renderProfile(wrap);
  main.appendChild(wrap);
}
function renderAnalytics(root) {
  const logs = getLogsForDate(state.date);
  const sorted = [...logs].sort((a, b) => b.hours - a.hours);
  const total = logs.reduce((s, e) => s + (e.hours || 0), 0);
  const isToday = state.date === todayStr();
  const unlocked = computeUnlockedBadges();
  const achDiv = document.createElement('div');
  achDiv.className = 'section';
  achDiv.innerHTML = `<div class="achievements-strip"><div class="achievements-head"><span class="achievements-title">我的成就</span><span class="achievements-count">${unlocked.length}</span></div><div class="badges-scroll">${BADGE_DEFS.slice(0,8).map(b => { const earned = unlocked.find(u => u.id === b.id); return `<div class="badge ${earned ? '' : 'locked'}"><div class="badge-icon">${getBadgeSVG(b)}<div class="badge-num">${getBadgeNumLabel(b)}</div></div><span class="badge-label">${b.label}</span></div>`; }).join('')}</div></div>`;
  root.appendChild(achDiv);
  const dailyDiv = document.createElement('div');
  dailyDiv.className = 'section';
  dailyDiv.innerHTML = `<div class="daily-card"><div class="daily-nav"><span class="daily-nav-title">每日投入</span><div class="daily-date-nav"><button class="btn-date-arrow" id="btnPrevDay">&#8249;</button><span class="daily-date-label">${formatDate(state.date)}${isToday ? ' 今' : ''}</span><button class="btn-date-arrow" id="btnNextDay" ${isToday ? 'disabled' : ''}>&#8250;</button></div><button class="btn-share" id="btnShare"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>分享</button></div><div class="chart-area" id="chartArea">${total > 0 ? `<div class="chart-wrap"><canvas id="donutCanvas" width="220" height="220"></canvas></div>` : `<div class="empty-chart"><div class="empty-chart-icon">📊</div><div class="empty-chart-text">今日暂无记录</div><div class="empty-chart-sub">前往打卡页面记录你的时间投入</div></div>`}</div>${sorted.length > 0 ? `<div class="activity-list"><div class="activity-grid">${sorted.map(entry => { const act = getActivityById(entry.activityId); if (!act) return ''; const pct = total > 0 ? Math.round((entry.hours / total) * 100) : 0; return `<div class="activity-item"><div class="activity-icon" style="background:${act.color}22">${act.emoji}</div><div class="activity-info"><div class="activity-name">${act.short}</div><div class="activity-row"><span class="activity-hours">${entry.hours.toFixed(1)}<span class="activity-hours-unit"> h</span></span><span class="activity-pct">${pct}%</span></div><div class="activity-bar"><div class="activity-bar-fill" style="width:${pct}%;background:${act.color}"></div></div></div></div>`; }).join('')}</div></div>` : ''}</div>`;
  root.appendChild(dailyDiv);
  requestAnimationFrame(() => {
    if (total > 0) buildChart(logs);
    document.getElementById('btnPrevDay')?.addEventListener('click', () => { state.date = addDays(state.date, -1); renderTab('analytics'); });
    document.getElementById('btnNextDay')?.addEventListener('click', () => { if (state.date < todayStr()) { state.date = addDays(state.date, 1); renderTab('analytics'); } });
    document.getElementById('btnShare')?.addEventListener('click', shareDay);
  });
}
function renderCheckin(root) {
  const today = todayStr();
  const todayLogs = getLogsForDate(today);
  const totalH = todayLogs.reduce((s, e) => s + e.hours, 0);
  const doneCount = state.activities.filter(a => { const e = getLogEntry(today, a.id); return e && e.hours > 0; }).length;
  const streak = getStreakDays();
  const now = new Date();
  const headerDiv = document.createElement('div');
  headerDiv.className = 'section';
  headerDiv.innerHTML = `<div class="checkin-header-card"><div class="checkin-header-date">📅 ${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日</div><div class="checkin-header-title">今日任务打卡</div><div class="checkin-stats"><div class="checkin-stat"><span class="checkin-stat-val">${totalH.toFixed(1)}<span style="font-size:14px;opacity:0.8">h</span></span><span class="checkin-stat-label">累计投入</span></div><div class="checkin-stat"><span class="checkin-stat-val">${doneCount}/${state.activities.length}</span><span class="checkin-stat-label">任务完成</span></div><div class="checkin-stat"><span class="checkin-stat-val">🔥${streak}</span><span class="checkin-stat-label">连续天数</span></div></div></div>`;
  root.appendChild(headerDiv);
  const listDiv = document.createElement('div');
  listDiv.className = 'section';
  listDiv.innerHTML = `<div class="checkin-section-title">任务列表</div>`;
  const taskContainer = document.createElement('div');
  taskContainer.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
  state.activities.forEach(act => {
    const entry = getLogEntry(today, act.id);
    const hours = entry ? entry.hours : 0;
    const isDone = hours > 0;
    const card = document.createElement('div');
    card.className = `task-card ${isDone ? 'done' : ''}`;
    card.innerHTML = `<div class="task-icon-wrap" style="background:${act.color}22">${act.emoji}</div><div class="task-info"><div class="task-name">${act.name}</div><div class="task-status ${isDone ? 'done-status' : ''}">${isDone ? '✓ 已打卡' : '点击记录时间'}</div></div><div class="task-right"><div class="task-hours-badge ${isDone ? 'has-hours' : ''}">${hours > 0 ? hours.toFixed(1)+'h' : '—'}</div><button class="btn-add-time" data-act-id="${act.id}">+</button></div>`;
    taskContainer.appendChild(card);
  });
  const addBtn = document.createElement('button');
  addBtn.className = 'btn-add-task'; addBtn.id = 'btnAddActivity';
  addBtn.innerHTML = `<span style="font-size:22px">＋</span> 添加新活动`;
  taskContainer.appendChild(addBtn);
  listDiv.appendChild(taskContainer);
  root.appendChild(listDiv);
  requestAnimationFrame(() => {
    root.querySelectorAll('.btn-add-time').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); openTimeModal(btn.dataset.actId); }));
    document.getElementById('btnAddActivity')?.addEventListener('click', openAddActivityModal);
  });
}
function renderAchievements(root) {
  const unlocked = computeUnlockedBadges();
  const streak = getStreakDays(), totalHours = getTotalHoursAllTime(), totalDays = getActiveDays();
  let nextBadge = null, nextProgress = 0;
  for (const b of BADGE_DEFS) {
    const cur = b.type === 'streak' ? streak : b.type === 'hours' ? totalHours : totalDays;
    if (cur < b.threshold) { nextBadge = b; nextProgress = Math.min(1, cur / b.threshold); break; }
  }
  const headerDiv = document.createElement('div');
  headerDiv.className = 'section';
  headerDiv.innerHTML = `<div class="achievements-page-header"><div class="ach-header-title">成就收藏馆</div><div class="ach-header-sub">解锁成就，见证你的成长之路</div>${nextBadge ? `<div class="ach-progress-row"><div class="ach-progress-bar-bg"><div class="ach-progress-bar-fill" style="width:${Math.round(nextProgress*100)}%"></div></div><span class="ach-progress-label">下一个: ${nextBadge.label}</span></div>` : `<div style="font-size:13px;opacity:0.7">🎉 已解锁全部成就！</div>`}</div>`;
  root.appendChild(headerDiv);
  const statsDiv = document.createElement('div');
  statsDiv.className = 'section';
  statsDiv.innerHTML = `<div class="stats-row"><div class="stat-mini-card"><div class="stat-mini-icon">🔥</div><div class="stat-mini-val">${streak}</div><div class="stat-mini-label">当前连续天</div></div><div class="stat-mini-card"><div class="stat-mini-icon">⏱️</div><div class="stat-mini-val">${totalHours.toFixed(0)}</div><div class="stat-mini-label">累计小时</div></div><div class="stat-mini-card"><div class="stat-mini-icon">📆</div><div class="stat-mini-val">${totalDays}</div><div class="stat-mini-label">打卡天数</div></div></div>`;
  root.appendChild(statsDiv);
  const groupNames = { streak: '连续坚持', hours: '时间积累', days: '打卡天数' };
  ['streak','hours','days'].forEach(g => {
    const defs = BADGE_DEFS.filter(b => b.type === g);
    const sec = document.createElement('div'); sec.className = 'section';
    sec.innerHTML = `<div class="badge-section-title">${groupNames[g]}</div><div class="badges-grid">${defs.map(b => { const earned = unlocked.find(u => u.id === b.id); const cur = b.type === 'streak' ? streak : b.type === 'hours' ? totalHours : totalDays; const pct = Math.min(100, Math.round((cur / b.threshold) * 100)); return `<div class="badge-grid-item ${earned ? '' : 'locked'}"><div class="badge-grid-icon">${getBadgeSVG(b)}<div class="badge-grid-num">${getBadgeNumLabel(b)}</div></div><div class="badge-grid-label">${b.label}${!earned ? `<br><span style="color:#C7C7CC;font-size:9px">${pct}%</span>` : '<br><span style="color:#34C759;font-size:9px">✓ 已解锁</span>'}</div></div>`; }).join('')}</div>`;
    root.appendChild(sec);
  });
}
function renderProfile(root) {
  const totalHours = getTotalHoursAllTime(), totalDays = getActiveDays(), streak = getStreakDays(), unlocked = computeUnlockedBadges();
  const profileDiv = document.createElement('div'); profileDiv.className = 'section';
  profileDiv.innerHTML = `<div class="profile-avatar-section"><div class="avatar">🧑</div><div class="profile-name">我的规划</div><div class="profile-subtitle">坚持就是胜利 · 已坚持${streak}天</div></div>`;
  root.appendChild(profileDiv);
  const statsDiv = document.createElement('div'); statsDiv.className = 'section';
  statsDiv.innerHTML = `<div class="profile-stats-row"><div class="profile-stat-item"><div class="profile-stat-val">${totalHours.toFixed(0)}</div><div class="profile-stat-label">累计小时</div></div><div class="profile-stat-item"><div class="profile-stat-val">${totalDays}</div><div class="profile-stat-label">打卡天数</div></div><div class="profile-stat-item"><div class="profile-stat-val">${unlocked.length}</div><div class="profile-stat-label">成就数量</div></div></div>`;
  root.appendChild(statsDiv);
  const calDiv = document.createElement('div'); calDiv.className = 'section';
  const today = todayStr();
  const calCells = [];
  for (let i = 27; i >= 0; i--) {
    const d = addDays(today, -i), h = getTotalHoursForDate(d);
    calCells.push(`<div class="cal-day ${i===0?'today':''} ${h>=8?'full-day':h>0?'has-data':''}" title="${d}: ${h.toFixed(1)}h">${new Date(d+'T00:00:00').getDate()}</div>`);
  }
  calDiv.innerHTML = `<div class="streak-calendar"><div class="calendar-title">📅 打卡日历（近28天）</div><div class="calendar-grid">${calCells.join('')}</div></div>`;
  root.appendChild(calDiv);
  const settingsDiv = document.createElement('div'); settingsDiv.className = 'section'; settingsDiv.style.paddingBottom = '16px';
  settingsDiv.innerHTML = `<div class="setting-list"><div class="setting-item" id="settingManageActs"><div class="setting-left"><span class="setting-icon">✏️</span><span class="setting-label">管理活动</span></div><span class="setting-arrow">›</span></div><div class="setting-item" id="settingResetData"><div class="setting-left"><span class="setting-icon">🗑️</span><span class="setting-label">清空所有数据</span></div><span class="setting-arrow">›</span></div></div>`;
  root.appendChild(settingsDiv);
  requestAnimationFrame(() => {
    document.getElementById('settingManageActs')?.addEventListener('click', openManageActivitiesModal);
    document.getElementById('settingResetData')?.addEventListener('click', () => { if (confirm('确定要清空所有数据吗？此操作不可恢复。')) { localStorage.clear(); load(); renderTab('profile'); showToast('数据已清空'); } });
  });
}
function openModal(html) {
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalBackdrop').classList.add('show');
  document.getElementById('modalSheet').classList.add('show');
}
function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('show');
  document.getElementById('modalSheet').classList.remove('show');
}
function openTimeModal(actId) {
  const act = getActivityById(actId); if (!act) return;
  const today = todayStr(), entry = getLogEntry(today, actId), cur = entry ? entry.hours : 0;
  openModal(`<div class="modal-title">${act.emoji} ${act.name}</div><div class="time-input-wrap"><div class="time-label">记录时间（小时）</div><input class="time-input" id="timeInput" type="number" min="0" max="24" step="0.1" value="${cur > 0 ? cur : ''}" placeholder="0.0"></div><div class="time-label" style="margin-bottom:8px">快速添加</div><div class="quick-btns">${[0.25,0.5,1,1.5,2,3,4,6].map(v => `<button class="btn-quick" data-val="${v}">+${v}h</button>`).join('')}</div><button class="btn-save" id="btnSaveTime">保存</button>${cur > 0 ? `<button class="btn-delete" id="btnDeleteTime">删除记录</button>` : ''}`);
  const input = document.getElementById('timeInput');
  document.querySelectorAll('.btn-quick').forEach(btn => btn.addEventListener('click', () => { input.value = Math.max(0, (parseFloat(input.value)||0) + parseFloat(btn.dataset.val)).toFixed(1); }));
  document.getElementById('btnSaveTime').addEventListener('click', () => {
    const val = parseFloat(input.value);
    if (isNaN(val) || val < 0) { showToast('请输入有效的时间'); return; }
    setLogEntry(today, actId, val); save(); closeModal(); renderTab(state.tab); showToast(`已记录 ${val.toFixed(1)}h`);
  });
  document.getElementById('btnDeleteTime')?.addEventListener('click', () => { setLogEntry(today, actId, 0); save(); closeModal(); renderTab(state.tab); showToast('记录已删除'); });
}
function openAddActivityModal() {
  let selEmoji = '🎯', selColor = COLORS[0];
  openModal(`<div class="modal-title">添加新活动</div><div class="time-label" style="margin-bottom:8px">活动名称</div><input class="text-input" id="actNameInput" placeholder="输入活动名称..." maxlength="20"><div class="time-label" style="margin-bottom:8px">选择图标</div><div class="emoji-picker" id="emojiPicker">${EMOJIS.map(e => `<button class="emoji-option ${e===selEmoji?'selected':''}" data-emoji="${e}">${e}</button>`).join('')}</div><div class="time-label" style="margin-bottom:8px">选择颜色</div><div class="color-picker" id="colorPicker">${COLORS.map(c => `<div class="color-option ${c===selColor?'selected':''}" data-color="${c}" style="background:${c}"></div>`).join('')}</div><button class="btn-save" id="btnSaveActivity">添加活动</button>`);
  document.querySelectorAll('.emoji-option').forEach(btn => btn.addEventListener('click', () => { selEmoji = btn.dataset.emoji; document.querySelectorAll('.emoji-option').forEach(b => b.classList.toggle('selected', b.dataset.emoji === selEmoji)); }));
  document.querySelectorAll('.color-option').forEach(el => el.addEventListener('click', () => { selColor = el.dataset.color; document.querySelectorAll('.color-option').forEach(b => b.classList.toggle('selected', b.dataset.color === selColor)); }));
  document.getElementById('btnSaveActivity').addEventListener('click', () => {
    const name = document.getElementById('actNameInput').value.trim();
    if (!name) { showToast('请输入活动名称'); return; }
    state.activities.push({ id: 'a_'+Date.now(), name, short: name.length > 8 ? name.slice(0,8)+'...' : name, emoji: selEmoji, color: selColor });
    save(); closeModal(); renderTab('checkin'); showToast('活动已添加');
  });
}
function openManageActivitiesModal() {
  openModal(`<div class="modal-title">管理活动</div><div style="display:flex;flex-direction:column;gap:10px;" id="manageList">${state.activities.map((a,i) => `<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;background:#F2F2F7;border-radius:12px;"><span style="font-size:22px">${a.emoji}</span><span style="flex:1;font-size:15px;font-weight:500;color:#1C1C1E">${a.name}</span><button class="btn-remove-act" data-idx="${i}" style="width:30px;height:30px;border-radius:50%;background:#FFE5E5;color:#FF3B30;font-size:18px;display:flex;align-items:center;justify-content:center;">×</button></div>`).join('')}</div><button class="btn-save" style="margin-top:20px" id="btnAddFromManage">+ 添加新活动</button>`);
  document.querySelectorAll('.btn-remove-act').forEach(btn => btn.addEventListener('click', () => { state.activities.splice(parseInt(btn.dataset.idx),1); save(); closeModal(); showToast('活动已删除'); }));
  document.getElementById('btnAddFromManage')?.addEventListener('click', () => { closeModal(); setTimeout(openAddActivityModal, 350); });
}
function setLogEntry(date, actId, hours) {
  if (!state.logs[date]) state.logs[date] = [];
  const idx = state.logs[date].findIndex(e => e.activityId === actId);
  if (hours <= 0) { if (idx >= 0) state.logs[date].splice(idx, 1); }
  else { if (idx >= 0) state.logs[date][idx].hours = hours; else state.logs[date].push({ activityId: actId, hours }); }
}
function shareDay() {
  const logs = getLogsForDate(state.date).sort((a,b) => b.hours - a.hours);
  const total = logs.reduce((s,e) => s + e.hours, 0);
  if (total === 0) { showToast('今日暂无记录'); return; }
  const text = `📊 ${formatDate(state.date)} 我的时间投入\n总计: ${total.toFixed(1)}h\n${logs.map(e => { const act = getActivityById(e.activityId); return act ? `${act.emoji} ${act.short}: ${e.hours.toFixed(1)}h` : ''; }).filter(Boolean).join('\n')}\n\n#个人规划 #时间管理`;
  if (navigator.share) navigator.share({ text }).catch(() => copyToClipboard(text));
  else copyToClipboard(text);
}
function copyToClipboard(text) { navigator.clipboard.writeText(text).then(() => showToast('已复制到剪贴板 ✓')).catch(() => showToast('分享失败')); }
let toastTimer;
function showToast(msg) {
  let toast = document.getElementById('appToast');
  if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; toast.id = 'appToast'; document.body.appendChild(toast); }
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
function init() {
  load();
  document.querySelectorAll('.tab-item').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  document.getElementById('modalBackdrop').addEventListener('click', closeModal);
  document.getElementById('btnReview').addEventListener('click', () => showToast(`🔥 连续${getStreakDays()}天 · 累计${getTotalHoursAllTime().toFixed(0)}h`));
  renderTab('analytics');
}
document.addEventListener('DOMContentLoaded', init);
