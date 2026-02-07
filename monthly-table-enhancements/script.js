
// ===== v1.4.14 noUser (HARD) + Percent Color Mode + Readability (Monthly) =====
let chartType = 'line';
let chart; let quarterChart; let allData = [];
// Secure-context check for File System Access API
function isSecureContext(){ return location.protocol === 'https:' || location.hostname === 'localhost'; }
function initSecureBanner(){ const el=document.getElementById('secureMsg'); if(!isSecureContext()){ el.style.display='block'; el.textContent='เพื่อใช้งาน Link Auto File (File System Access API) อย่างเต็มรูปแบบ โปรดเปิดหน้าเว็บผ่าน HTTPS หรือ localhost บน Edge/Chrome'; document.getElementById('btnLinkAuto').disabled = true; } }
// DOM elements
const ctx = document.getElementById('workChart').getContext('2d');
const qctx = document.getElementById('quarterChart').getContext('2d');
const messageEl = document.getElementById('message');
document.getElementById('upload').addEventListener('change', handleFile);
// Utility formatters
const clockEl = document.getElementById('clock');
function updateClock(){ try{ const now=new Date(); clockEl.textContent = now.toLocaleString('th-TH',{dateStyle:'full',timeStyle:'medium', timeZone:'Asia/Bangkok'}); } catch(e){ clockEl.textContent = new Date().toString(); } }
setInterval(updateClock, 1000); updateClock();
// Admin login/logout — gate theme & color controls
const ADMIN_STORE_KEY = 'admin_users_v149';
let isAdmin = false; let adminUser = null; let admins = {};
const adminUserInput = document.getElementById('adminUser');
const adminPassInput = document.getElementById('adminPass');
const btnAdminLogin = document.getElementById('btnAdminLogin');
const btnAdminLogout = document.getElementById('btnAdminLogout');
const adminStatus = document.getElementById('adminStatus');
const btnAddUser = document.getElementById('btnAddUser');
async function hashText(txt){ const enc=new TextEncoder().encode(txt); const buf=await crypto.subtle.digest('SHA-256',enc); return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join(''); }
async function ensureDefaultAdmin(){ try{ const raw=localStorage.getItem(ADMIN_STORE_KEY); admins=raw?JSON.parse(raw):{}; if(!admins['KRP']){ admins['KRP'] = await hashText('Nn723115'); localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(admins)); } }catch(e){ console.error(e); } }
function setAdminControlsEnabled(on){ const ids=['btnDark','darkTintSelect','brandThemeSelect','chartTextColor','gridColor','paletteSelect','btnSaveSettings']; ids.forEach(id=>{ const el=document.getElementById(id); if(el){ el.disabled = !on; }}); btnAddUser.style.display = on ? 'inline-block' : 'none'; btnAdminLogout.disabled = !on; adminStatus.textContent = on ? `Logged in: ${adminUser}` : ''; }
btnAdminLogin.addEventListener('click', async ()=>{ await ensureDefaultAdmin(); const u=(adminUserInput.value||'').trim(); const p=adminPassInput.value; if(!u||!p){ alert('กรุณากรอกผู้ใช้และรหัสผ่าน'); return; } const h=await hashText(p); const stored=JSON.parse(localStorage.getItem(ADMIN_STORE_KEY)||'{}'); if(stored[u] && stored[u]===h){ isAdmin=true; adminUser=u; setAdminControlsEnabled(true); adminUserInput.value=''; adminPassInput.value=''; } else { alert('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'); } });
btnAdminLogout.addEventListener('click', ()=>{ isAdmin=false; adminUser=null; setAdminControlsEnabled(false); adminUserInput.value=''; adminPassInput.value=''; });
btnAddUser.addEventListener('click', async ()=>{ if(!isAdmin){ alert('กรุณา Login ผู้ดูแลระบบ'); return; } const u=prompt('ใส่ชื่อผู้ใช้สำหรับผู้ใช้สำรอง'); if(!u) return; const p=prompt('ใส่รหัสผ่านสำหรับผู้ใช้สำรอง'); if(!p) return; const h=await hashText(p); const stored=JSON.parse(localStorage.getItem(ADMIN_STORE_KEY)||'{}'); stored[u]=h; localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(stored)); alert('เพิ่มผู้ดูแลระบบสำรองเรียบร้อย'); });
// Toolbar
const btnLine = document.getElementById('btnLine'); const btnBar = document.getElementById('btnBar');
const btnDownload = document.getElementById('btnDownload'); const btnDownloadQuarter = document.getElementById('btnDownloadQuarter');
const btnClear = document.getElementById('btnClear'); const btnExportCSV = document.getElementById('btnExportCSV'); const btnExportXLSX = document.getElementById('btnExportXLSX');
const btnDark = document.getElementById('btnDark'); const darkTintSelect = document.getElementById('darkTintSelect'); const brandThemeSelect = document.getElementById('brandThemeSelect');
const displayUnitSelect = document.getElementById('displayUnitSelect');
const btnToggleDailyChart = document.getElementById('btnToggleDailyChart'); const btnToggleQuarterChart = document.getElementById('btnToggleQuarterChart');
const btnFontDown = document.getElementById('btnFontDown'); const btnFontUp = document.getElementById('btnFontUp');
const btnClearAllFilters = document.getElementById('btnClearAllFilters');
const btnCopyDaily = document.getElementById('btnCopyDaily'); const btnCopyMonthly = document.getElementById('btnCopyMonthly'); const btnCopyQuarterly = document.getElementById('btnCopyQuarterly'); const btnCopyTotal = document.getElementById('btnCopyTotal');
const copyScopeSelect = document.getElementById('copyScope');
const colWidthModeSelect = document.getElementById('colWidthMode');
btnLine.addEventListener('click', ()=> setChartType('line')); btnBar.addEventListener('click', ()=> setChartType('bar'));
btnDownload.addEventListener('click', ()=> downloadPNG(chart,'daily_chart.png')); btnDownloadQuarter.addEventListener('click', ()=> downloadPNG(quarterChart,'quarter_chart.png'));
btnClear.addEventListener('click', clearData); btnExportCSV.addEventListener('click', saveDataCSV); btnExportXLSX.addEventListener('click', saveDataXLSX);
displayUnitSelect.addEventListener('change', ()=>{ DISPLAY_UNIT = displayUnitSelect.value; updateTitlesForUnit(); renderAllTables(); saveSettings(); });
// Chart toggles
const dailyChartContainer=document.getElementById('dailyChartContainer'); const quarterChartContainer=document.getElementById('quarterChartContainer');
btnToggleDailyChart.addEventListener('click', ()=>{ const on=dailyChartContainer.style.display!=='none'; dailyChartContainer.style.display= on? 'none':'block'; });
btnToggleQuarterChart.addEventListener('click', ()=>{ const on=quarterChartContainer.style.display!=='none'; quarterChartContainer.style.display= on? 'none':'block'; });
// Font size controls
let fontPx = 12; // default
function applyFontPx(){ document.documentElement.style.setProperty('--fs', fontPx+'px'); }
btnFontDown.addEventListener('click', ()=>{ fontPx = Math.max(10, fontPx-1); applyFontPx(); renderAllTables(); });
btnFontUp.addEventListener('click', ()=>{ fontPx = Math.min(16, fontPx+1); applyFontPx(); renderAllTables(); });
applyFontPx();
// Column width mode toggle
colWidthModeSelect.addEventListener('change', ()=>{
 const mode=colWidthModeSelect.value; document.body.classList.toggle('cols-fixed', mode==='fixed'); document.body.classList.toggle('cols-auto', mode==='auto'); });
// Filters
const startDateInput=document.getElementById('startDate'); const endDateInput=document.getElementById('endDate'); const employeeSelect=document.getElementById('employeeSelect');
const applyFilterBtn=document.getElementById('applyFilter'); const resetFilterBtn=document.getElementById('resetFilter');
const teamSelect=document.getElementById('teamSelect'); const subTeamSelect=document.getElementById('subTeamSelect'); const employeeSearch=document.getElementById('employeeSearch'); const sortOrderSelect=document.getElementById('sortOrder');
applyFilterBtn.addEventListener('click', ()=>{ renderAllTables(); });
resetFilterBtn.addEventListener('click', ()=>{ employeeSelect.selectedIndex=-1; setDefaultDateRange(); renderAllTables(); });
btnClearAllFilters.addEventListener('click', ()=>{ teamSelect.value='all'; subTeamSelect.value='all'; employeeSearch.value=''; sortOrderSelect.value='desc'; employeeSelect.selectedIndex=-1; setDefaultDateRange(); renderAllTables(); });
teamSelect && teamSelect.addEventListener('change', ()=> populateEmployeeSelect([...new Set(allData.map(d=>d.Name))]));
subTeamSelect && subTeamSelect.addEventListener('change', ()=> populateEmployeeSelect([...new Set(allData.map(d=>d.Name))]));
employeeSearch && employeeSearch.addEventListener('input', ()=> populateEmployeeSelect([...new Set(allData.map(d=>d.Name))]));
// Chart color controls
const chartTextColorInput=document.getElementById('chartTextColor'); const gridColorInput=document.getElementById('gridColor'); const paletteSelect=document.getElementById('paletteSelect');
let CHART_TEXT_COLOR=chartTextColorInput.value; let GRID_COLOR=gridColorInput.value; let CURRENT_PALETTE=paletteSelect.value||'vivid'; let DISPLAY_UNIT = displayUnitSelect.value || 'hour';
const PALETTES={ vivid:['#ff3b30','#34c759','#007aff','#ff9f0a','#af52de','#5ac8fa','#ff375f','#64d2ff','#ffd60a','#0a84ff'], ocean:['#2563eb','#06b6d4','#0ea5e9','#38bdf8','#60a5fa','#0284c7','#0891b2','#0ea5e9','#3b82f6','#67e8f9'], emerald:['#10b981','#22c55e','#84cc16','#4ade80','#34d399','#65a30d','#166534','#86efac','#bef264','#22c55e'], amber:['#f59e0b','#f97316','#fb923c','#fbbf24','#facc15','#ea580c','#fca5a5','#fdba74','#ffedd5','#fbd34d'], pastel:['#a78bfa','#93c5fd','#86efac','#fde68a','#fca5a5','#c4b5fd','#bfdbfe','#d9f99d','#fee2e2','#fecaca'] };
function getPalette(){ return PALETTES[CURRENT_PALETTE] || PALETTES.vivid; }
function applyChartColorsToOptions(opts){ opts.plugins=opts.plugins||{}; opts.plugins.legend=opts.plugins.legend||{}; opts.plugins.legend.labels=opts.plugins.legend.labels||{}; opts.plugins.legend.labels.color=CHART_TEXT_COLOR; opts.plugins.title=opts.plugins.title||{}; opts.plugins.title.color=CHART_TEXT_COLOR; opts.scales=opts.scales||{}; ['x','y'].forEach(ax=>{ opts.scales[ax]=opts.scales[ax]||{}; opts.scales[ax].ticks=opts.scales[ax].ticks||{}; opts.scales[ax].ticks.color=CHART_TEXT_COLOR; opts.scales[ax].grid=opts.scales[ax].grid||{}; opts.scales[ax].grid.color=GRID_COLOR; }); }
chartTextColorInput.addEventListener('input', ()=>{ if(!isAdmin){ chartTextColorInput.value=CHART_TEXT_COLOR; alert('ต้อง Login ผู้ดูแลระบบก่อนปรับสีข้อความกราฟ'); return; } CHART_TEXT_COLOR=chartTextColorInput.value; renderCharts(); });
gridColorInput.addEventListener('input', ()=>{ if(!isAdmin){ gridColorInput.value=GRID_COLOR; alert('ต้อง Login ผู้ดูแลระบบก่อนปรับสีกริด'); return; } GRID_COLOR=gridColorInput.value; renderCharts(); });
paletteSelect.addEventListener('change', ()=>{ if(!isAdmin){ paletteSelect.value=CURRENT_PALETTE; alert('ต้อง Login ผู้ดูแลระบบก่อนปรับพาเลต'); return; } CURRENT_PALETTE=paletteSelect.value; renderCharts(); });
// Team map
const TEAM_MAP={ 'BQST-Technician':{ 'A1':['Nirate Khonggraphan','Sorasit Khamkasin','Werayut Reunpot'], 'A2':['Taveesin Thaisanthia','Aumnat Kerdsuwan','Somkaet Noonet','Narongrit Punsorn'], 'B1':['Thawatchai Pulamool','Thongchai Pensuphap','Pitsanu Singho','Rattikan Baithiang'], 'B2':['Kritsada Piangket','Gampon Talabpech','Kongwan Prathumwan'], 'C1':['Sarawut Prathomjorho','Wittaya Jansuntorn','Arthid Suathes','Atiwit Ponlasen'], 'C2':['Tayawoot Sanaepood','Anan Nola','Chaiwat Aemwang','Ditee Pansing'] }, 'BQST-EO.':{ 'A1':['Wimonpuk Wichiarsat','Pornpen Poosodsang'], 'B1':['Wanwilai Sainum'], 'B2':['Janpen Khamlun'], 'C1':['Nuntanit Kanon'], 'C2':['Kanchana Rompikul'] } };
function getTeamOfName(name){ for(const t in TEAM_MAP){ for(const s in TEAM_MAP[t]){ if(TEAM_MAP[t][s].includes(name)) return {team:t, sub:s}; } } return null; }
let SUBTEAM_COLORS={ A1:'#ff3b30', A2:'#ff9f0a', B1:'#007aff', B2:'#34c759', C1:'#af52de', C2:'#5ac8fa' };
function buildSubteamColorControls(){ const wrap=document.createElement('div'); wrap.className='subteam-colors'; ['A1','A2','B1','B2','C1','C2'].forEach(code=>{ const lab=document.createElement('label'); lab.className='colorctl'; lab.innerHTML=`${code}: <input type="color" data-subteam="${code}" value="${SUBTEAM_COLORS[code]}">`; wrap.appendChild(lab); }); const paletteCtl=document.getElementById('paletteSelect'); if(paletteCtl) paletteCtl.parentElement.after(wrap); wrap.querySelectorAll('input[type=color]').forEach(inp=> inp.addEventListener('input', e=>{ if(!isAdmin){ e.target.value=SUBTEAM_COLORS[e.target.dataset.subteam]; alert('ต้อง Login ผู้ดูแลระบบก่อนปรับสีทีมย่อย'); return; } const code=e.target.dataset.subteam; SUBTEAM_COLORS[code]=e.target.value; renderCharts(); renderAllTables(); })); }
function getColorForName(name, idx){ const info=getTeamOfName(name); if(info && SUBTEAM_COLORS[info.sub]) return SUBTEAM_COLORS[info.sub]; const p=getPalette(); return p[idx % p.length]; }
// Column alias & normalization
const COL_ALIAS={ Name:['Name','ชื่อ','พนักงาน','employee','Employee'], Date:['Date','วันที่','วัน','date','DATE','วัน/เดือน/ปี','วันที่บันทึก'], Time:['ActionTime','นาทีงาน','เวลางาน(นาที)','เวลางาน','เวลา(นาที)','นาที','minutes','minute','min','ชั่วโมงงาน','ชั่วโมง','เวลา(ชั่วโมง)','hours','hour','hr','วินาที','เวลา(วินาที)','seconds','second','sec','s','มิลลิวินาที','เวลา(มิลลิวินาที)','milliseconds','millisecond','ms','วัน','เวลา(วัน)','days','day','สัปดาห์','เวลา(สัปดาห์)','weeks','week','wk','w','ไตรมาส','ไตรมาสงาน','quarter','Quarter','Q','q'] };
function findKey(obj,candidates){ const keys=Object.keys(obj||{}); for(const c of candidates){ const lc=c.toLowerCase(); const k=keys.find(key=> key && key.toLowerCase().trim()===lc); if(k) return k; } for(const c of candidates){ const lc=c.toLowerCase(); const k=keys.find(key=> key && key.toLowerCase().includes(lc)); if(k) return k; } return null; }
function resolveColumnKeys(rows){ const first=rows[0]||{}; const nameKey=findKey(first,COL_ALIAS.Name); const dateKey=findKey(first,COL_ALIAS.Date); const timeKey=findKey(first,COL_ALIAS.Time); if(!nameKey||!dateKey||!timeKey){ return {ok:false, nameKey, dateKey, timeKey, unit:'minute'}; } const tk=(timeKey||'').toLowerCase(); let unit='minute'; if(tk.includes('ชั่วโมง')||tk.includes('hour')||tk.includes('hr')) unit='hour'; else if(tk.includes('วินาที')||tk.includes('second')||tk.includes('sec')||tk==='s') unit='second'; else if(tk.includes('มิลลิวินาที')||tk.includes('millisecond')||tk.includes('ms')) unit='millisecond'; else if(tk==='วัน'||tk.includes('day')||tk.includes('days')) unit='day'; else if(tk.includes('สัปดาห์')||tk.includes('week')||tk.includes('weeks')||tk.includes('wk')||tk==='w') unit='week'; else if(tk.includes('ไตรมาส')||tk.includes('quarter')||tk==='q'||tk==='Q') unit='quarter'; else if(tk.includes('นาที')||tk.includes('minute')||tk.includes('min')) unit='minute'; return {ok:true, nameKey, dateKey, timeKey, unit}; }
function getFiscalQuarterLabel(date){ const m=date.getMonth(); if([6,7,8].includes(m)) return 'ไตรมาส1 (ก.ค.–ก.ย.)'; if([9,10,11].includes(m)) return 'ไตรมาส2 (ต.ค.–ธ.ค.)'; if([0,1,2].includes(m)) return 'ไตรมาส3 (ม.ค.–มี.ค.)'; return 'ไตรมาส4 (เม.ย.–มิ.ย.)'; }
function normalizeTimeValue(v,unit){ const num=Number.isFinite(v)?v:parseFloat(v); if(!Number.isFinite(num)) return 0; switch(unit){ case 'hour': return num*60; case 'minute': return num; case 'second': return num/60; case 'millisecond': return num/(1000*60); case 'day': return num*24*60; case 'week': return num*7*24*60; case 'quarter': return num*91*24*60; default: return num; } }
// Save/restore settings
const SETTINGS_KEY='app_settings_v1414';
function saveSettings(){ try{ if(!isAdmin){ alert('ต้อง Login ผู้ดูแลระบบก่อนบันทึกการตั้งค่า'); return; } const st={ theme: document.body.classList.contains('brand-company')?'company':'classic', palette: paletteSelect.value, chartTextColor: CHART_TEXT_COLOR, gridColor: GRID_COLOR, subteamColors: SUBTEAM_COLORS, team: teamSelect?teamSelect.value:'all', subteam: subTeamSelect?subTeamSelect.value:'all', search: employeeSearch?employeeSearch.value:'', darkTint: darkTintSelect.value, darkOn: document.body.classList.contains('dark-mode'), autoLinked: !!autoFileHandle, autoFileName: (autoFileHandle&&autoFileHandle.name)?autoFileHandle.name:(document.getElementById('linkedFileName')?.textContent||''), refreshInterval: refreshIntervalSelect?refreshIntervalSelect.value:'15', displayUnit: DISPLAY_UNIT, adminUser, fontPx, colWidthMode: colWidthModeSelect.value, pctColorMode: PCT_COLOR_MODE, monthlyMetric: MONTHLY_METRIC, denseMode: DENSE_MODE ? 1 : 0 }; localStorage.setItem(SETTINGS_KEY, JSON.stringify(st)); alert('บันทึกการตั้งค่าเรียบร้อย'); }catch(e){ console.error(e); } }
function restoreSettings(){ try{ const raw=localStorage.getItem(SETTINGS_KEY); if(!raw) return; const st=JSON.parse(raw); if(st.theme){ brandThemeSelect.value=st.theme; document.body.classList.toggle('brand-company', st.theme==='company'); document.body.classList.toggle('brand-classic', st.theme!=='company'); } if(st.palette){ CURRENT_PALETTE=st.palette; paletteSelect.value=st.palette; } if(st.chartTextColor){ CHART_TEXT_COLOR=st.chartTextColor; document.getElementById('chartTextColor').value=st.chartTextColor; } if(st.gridColor){ GRID_COLOR=st.gridColor; document.getElementById('gridColor').value=st.gridColor; } if(st.subteamColors){ SUBTEAM_COLORS=st.subteamColors; } if(st.team){ teamSelect.value=st.team; } if(st.subteam){ subTeamSelect.value=st.subteam; } if(typeof st.search==='string'){ employeeSearch.value=st.search; } if(st.darkTint){ darkTintSelect.value=st.darkTint; } if(st.darkOn){ document.body.classList.add('dark-mode'); } if(st.autoFileName){ const span=document.getElementById('linkedFileName'); span.style.display='inline'; span.textContent = st.autoFileName + ' (relink required)'; } if(st.refreshInterval){ refreshIntervalSelect.value=st.refreshInterval; } if(st.displayUnit){ DISPLAY_UNIT=st.displayUnit; displayUnitSelect.value=st.displayUnit; updateTitlesForUnit(); } if(st.fontPx){ fontPx = st.fontPx; applyFontPx(); } if(st.colWidthMode){ colWidthModeSelect.value=st.colWidthMode; document.body.classList.toggle('cols-fixed', st.colWidthMode==='fixed'); document.body.classList.toggle('cols-auto', st.colWidthMode==='auto'); } if(st.pctColorMode){ PCT_COLOR_MODE = st.pctColorMode; } if(st.monthlyMetric){ MONTHLY_METRIC = st.monthlyMetric; } if(st.denseMode){ DENSE_MODE = st.denseMode === 1 || st.denseMode === '1'; document.body.classList.toggle('dense', DENSE_MODE); } }catch(e){ console.error(e); } }
// Auto file link & refresh
let autoFileHandle=null; let autoTimer=null; let lastModifiedSeen=0;
const linkedFileName=document.getElementById('linkedFileName');
const btnLinkAuto=document.getElementById('btnLinkAuto'); const btnUnlinkAuto=document.getElementById('btnUnlinkAuto'); const btnRefreshAuto=document.getElementById('btnRefreshAuto'); const refreshIntervalSelect=document.getElementById('refreshIntervalSelect');
function setRefreshTimer(){ const mins=parseInt(refreshIntervalSelect.value||'15',10); if(autoTimer) clearInterval(autoTimer); autoTimer=setInterval(refreshFromLinkedFile, mins*60*1000); }
async function linkAutoFile(){ if(!isSecureContext()){ alert('ต้องเปิดผ่าน HTTPS หรือ localhost เพื่อใช้ File System Access API'); return; } if(!window.showOpenFilePicker){ alert('เบราว์เซอร์นี้ไม่รองรับ File System Access API.\nโปรดใช้ Chrome/Edge รุ่นใหม่'); return; } try{ const [fh]=await window.showOpenFilePicker({ startIn:'documents', types:[{description:'Data', accept:{'text/csv':['.csv'],'application/vnd.ms-excel':['.xls'],'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx']}}] }); autoFileHandle=fh; linkedFileName.style.display='inline'; linkedFileName.textContent = (fh.name||'linked file'); btnUnlinkAuto.style.display='inline-block'; btnRefreshAuto.style.display='inline-block'; await refreshFromLinkedFile(); setRefreshTimer(); }catch(e){ console.warn(e); } }
refreshIntervalSelect.addEventListener('change', ()=>{ if(autoFileHandle) setRefreshTimer(); });
async function refreshFromLinkedFile(){ if(!autoFileHandle) return; try{ const perm=await autoFileHandle.requestPermission({mode:'read'}); if(perm!=='granted'){ alert('ไม่ได้รับสิทธิ์อ่านไฟล์'); return; } const file=await autoFileHandle.getFile(); if(file.lastModified<=lastModifiedSeen) return; lastModifiedSeen=file.lastModified; const ext=(file.name||'').toLowerCase(); if(ext.endsWith('.csv')){ const text=await file.text(); const wb=XLSX.read(text,{type:'string'}); const ws=wb.Sheets[wb.SheetNames[0]]; const rows=XLSX.utils.sheet_to_json(ws); loadRowsIntoData(rows); } else { const buf=await file.arrayBuffer(); const wb=XLSX.read(new Uint8Array(buf),{type:'array'}); const ws=wb.Sheets[wb.SheetNames[0]]; const rows=XLSX.utils.sheet_to_json(ws); loadRowsIntoData(rows); } playBeep(); }catch(e){ console.error('Auto refresh error', e); } }
function unlinkAutoFile(){ if(autoTimer) clearInterval(autoTimer); autoTimer=null; autoFileHandle=null; linkedFileName.style.display='none'; btnUnlinkAuto.style.display='none'; btnRefreshAuto.style.display='none'; lastModifiedSeen=0; }
btnLinkAuto.addEventListener('click', linkAutoFile); btnUnlinkAuto.addEventListener('click', unlinkAutoFile); btnRefreshAuto.addEventListener('click', refreshFromLinkedFile);
function playBeep(){ try{ const ctx=new (window.AudioContext||window.webkitAudioContext)(); const osc=ctx.createOscillator(); const gain=ctx.createGain(); osc.type='sine'; osc.frequency.setValueAtTime(880, ctx.currentTime); gain.gain.setValueAtTime(0.001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime+0.02); gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+0.25); osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+0.3); }catch(e){ console.warn('Beep failed', e); } }
// File handling
function handleFile(e){ const file=e.target.files[0]; if(!file) return; const reader=new FileReader(); reader.onload=function(ev){ const wb=XLSX.read(new Uint8Array(ev.target.result),{type:'array'}); const ws=wb.Sheets[wb.SheetNames[0]]; const rows=XLSX.utils.sheet_to_json(ws); const cols=resolveColumnKeys(rows); if(!cols.ok){ messageEl.textContent='ไฟล์ไม่ถูกต้อง: ต้องมีคอลัมน์ (Name/ชื่อ) + (Date/วันที่) + (เวลา เช่น นาที/ชั่วโมง/วินาที/มิลลิวินาที/วัน/สัปดาห์/ไตรมาส)'; clearData(); return; } messageEl.textContent=''; loadRowsIntoData(rows, cols); }; reader.readAsArrayBuffer(file); }
function loadRowsIntoData(rows, cols){ const {nameKey, dateKey, timeKey, unit} = cols || resolveColumnKeys(rows); allData=rows.map(r=>({ Name:r[nameKey], Date:parseDate(r[dateKey]), ActionTime: normalizeTimeValue(r[timeKey], unit) })).filter(x=> x.Name && x.Date); populateEmployeeSelect([...new Set(allData.map(d=>d.Name))].sort()); setDefaultDateRange(); renderAllTables(); }
// Helpers
function parseDate(v){ if(!v) return null; if(typeof v==='number'){ return new Date((v-25569)*86400*1000); } const d=new Date(v); return isNaN(d)?null:d; }
function toISODate(d){ const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,'0'); const da=String(d.getDate()).padStart(2,'0'); return `${y}-${m}-${da}`; }
function minutesToDisplayUnit(m){ const num=Number.isFinite(m)?m:parseFloat(m); if(!Number.isFinite(num)) return 0; return DISPLAY_UNIT==='hour'? (num/60) : num; }
function unitTH(){ return DISPLAY_UNIT==='hour'?'ชั่วโมง':'นาที'; }
function hexToRgba(hex,a){ const h=hex.replace('#',''); const b=parseInt(h,16); const r=(b>>16)&255; const g=(b>>8)&255; const bl=b&255; return `rgba(${r},${g},${bl},${a})`; }
function updateTitlesForUnit(){ document.getElementById('dailyTitle').textContent=`ตารางรายวัน (${unitTH()})`; document.getElementById('monthlyTitle').textContent=`ตารางรายเดือน (${unitTH()} / วันทำงาน / เฉลี่ย/วัน / % เดือน)`; document.getElementById('quarterlyTitle').textContent=`ตารางรายไตรมาส (${unitTH()} / % ไตรมาส / วันทำงานเฉลี่ยต่อวัน)`; document.getElementById('totalTitle').textContent=`ตารางรวม${unitTH()}ทั้งหมด`; }
// ===== Readability helpers =====
function shortMonthLabel(date){
  const y = date.getFullYear();
  const mShort = date.toLocaleString('th-TH', { month: 'short' }); // เช่น "มิ.ย."
  return `${mShort} ${y}`;
}
// metric: unit | days | avg | pct
const MONTHLY_METRIC_KEY = 'monthly_metric_v1';
let MONTHLY_METRIC = localStorage.getItem(MONTHLY_METRIC_KEY) || 'pct';
const DENSE_KEY = 'table_dense_v1';
let DENSE_MODE = localStorage.getItem(DENSE_KEY) === '1';
if (DENSE_MODE) document.body.classList.add('dense');
function buildMonthlyMetricToggle(){
  const container = document.querySelector('#monthlyContainer');
  if (!container) return;
  // ลบ toggle เดิม (ถ้ามี)
  const old = container.querySelector('.metric-toggle');
  if (old) old.remove();
  const wrap = document.createElement('div');
  wrap.className = 'metric-toggle';
  const metrics = [
    { key:'unit', label: unitTH() },
    { key:'days', label:'วันทำงาน' },
    { key:'avg',  label:`เฉลี่ย/วัน (${unitTH()})` },
    { key:'pct',  label:'% เดือน' }
  ];
  metrics.forEach(m => {
    const btn = document.createElement('button');
    btn.className = 'btn' + (MONTHLY_METRIC===m.key ? ' active':'');
    btn.textContent = m.label;
    btn.addEventListener('click', () => {
      MONTHLY_METRIC = m.key;
      localStorage.setItem(MONTHLY_METRIC_KEY, MONTHLY_METRIC);
      // ปรับ active state
      wrap.querySelectorAll('.btn').forEach(b=> b.classList.remove('active'));
      btn.classList.add('active');
      renderMonthlyTable();
    });
    wrap.appendChild(btn);
  });
  const denseBtn = document.createElement('button');
  denseBtn.className = 'btn' + (DENSE_MODE ? ' active':'');
  denseBtn.textContent = 'โหมดแน่น';
  denseBtn.addEventListener('click', () => {
    DENSE_MODE = !DENSE_MODE;
    localStorage.setItem(DENSE_KEY, DENSE_MODE ? '1' : '0');
    document.body.classList.toggle('dense', DENSE_MODE);
  });
  wrap.appendChild(denseBtn);
  container.prepend(wrap);
}
// Filters helpers
function namePassesFilters(n){ const t=teamSelect?teamSelect.value:'all'; const s=subTeamSelect?subTeamSelect.value:'all'; const info=getTeamOfName(n); if(t!=='all' && (!info || info.team!==t)) return false; if(s!=='all' && (!info || info.sub!==s)) return false; const q=(employeeSearch?employeeSearch.value:'').trim().toLowerCase(); if(q && !String(n).toLowerCase().includes(q)) return false; return true; }
function setDefaultDateRange(){ if(allData.length===0) return; const min=new Date(Math.min(...allData.map(r=>r.Date.getTime()))); const max=new Date(Math.max(...allData.map(r=>r.Date.getTime()))); startDateInput.value=toISODate(min); endDateInput.value=toISODate(max); }
// Employee list
function populateEmployeeSelect(names){ const dataNames=[...new Set(names||[])]; const teamNames=new Set(); Object.values(TEAM_MAP).forEach(subs=>{ Object.values(subs).forEach(arr=> arr.forEach(n=> teamNames.add(n))); }); const allNames=[...new Set([...dataNames, ...teamNames])].sort(); employeeSelect.innerHTML=''; let added=new Set(); for(const team in TEAM_MAP){ if(teamSelect && teamSelect.value!=='all' && teamSelect.value!==team) continue; for(const sub in TEAM_MAP[team]){ const group=document.createElement('optgroup'); group.label=`${team} — ${sub}`; TEAM_MAP[team][sub].forEach(n=>{ if(namePassesFilters(n)){ const opt=document.createElement('option'); opt.value=n; opt.textContent=n; group.appendChild(opt); added.add(n); } }); employeeSelect.appendChild(group); } } const others=allNames.filter(n=> !added.has(n)); if(others.length){ const og=document.createElement('optgroup'); og.label='อื่น ๆ'; others.forEach(n=>{ if(namePassesFilters(n)){ const opt=document.createElement('option'); opt.value=n; opt.textContent=n; og.appendChild(opt); } }); employeeSelect.appendChild(og); } }
// Data filtering
function getFilteredData(){ const s=startDateInput.value? new Date(startDateInput.value):null; const e=endDateInput.value? new Date(endDateInput.value):null; const sel=Array.from(employeeSelect.selectedOptions).map(o=>o.value); return allData.filter(r=>{ const inDate=(!s || r.Date>=s) && (!e || r.Date<=e); let inEmp=(sel.length===0) || sel.includes(r.Name); if(!namePassesFilters(r.Name)) inEmp=false; return inDate && inEmp; }); }
// Copy scope helpers
function getDateOnlyData(){ const s=startDateInput.value? new Date(startDateInput.value):null; const e=endDateInput.value? new Date(endDateInput.value):null; return allData.filter(r=>{ const inDate=(!s || r.Date>=s) && (!e || r.Date<=e); return inDate; }); }
function getEmployeesOnlyData(){ const sel=Array.from(employeeSelect.selectedOptions).map(o=>o.value); if(sel.length===0){ alert('กรุณาเลือกพนักงานอย่างน้อย 1 คน'); return null; } return allData.filter(r=> sel.includes(r.Name)); }
function getDataByScope(){ const scope=copyScopeSelect.value; if(scope==='current') return getFilteredData(); if(scope==='date') return getDateOnlyData(); if(scope==='employees') return getEmployeesOnlyData(); return getFilteredData(); }
// Charts
function renderCharts(){ renderDailyChart(); renderQuarterChart(); }
function setChartType(type){ chartType=type; renderCharts(); }
function renderDailyChart(){ const d=getFilteredData(); const sum={}; d.forEach(r=>{ const iso=toISODate(r.Date); if(!sum[iso]) sum[iso]={}; if(!sum[iso][r.Name]) sum[iso][r.Name]=0; sum[iso][r.Name]+= r.ActionTime; }); const labelsISO=Object.keys(sum).sort(); const labels=labelsISO.map(iso=>{ const [y,m,dd]=iso.split('-'); return `${dd}/${m}`; }); const names=[...new Set(Object.values(sum).flatMap(o=> Object.keys(o)))]; const datasets=names.map((n,i)=>({ label:n, data: labelsISO.map(iso=> minutesToDisplayUnit(sum[iso][n]??0)), borderColor:getColorForName(n,i), backgroundColor:hexToRgba(getColorForName(n,i),.25), tension:.25, fill: chartType==='line'?false:true })); if(chart) chart.destroy(); let opts={ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'right', labels:{ usePointStyle:true, boxWidth:10 } }, title:{ display:true, text:`ชั่วโมงทำงานพนักงาน (รายวัน) — หน่วย ${unitTH()}` } }, scales:{ y:{ title:{ display:true, text:unitTH() } }, x:{ title:{ display:true, text:'วันที่ (dd/MM)' } } } }; applyChartColorsToOptions(opts); chart=new Chart(ctx,{ type:chartType, data:{labels, datasets}, options:opts }); }
function renderQuarterChart(){ const d=getFilteredData(); const sum={}; d.forEach(r=>{ const q=getFiscalQuarterLabel(r.Date); if(!sum[q]) sum[q]={}; if(!sum[q][r.Name]) sum[q][r.Name]=0; sum[q][r.Name]+= r.ActionTime; }); const labels=Object.keys(sum); const names=[...new Set(Object.values(sum).flatMap(o=> Object.keys(o)))]; const datasets=names.map((n,i)=>({ label:n, data: labels.map(q=> minutesToDisplayUnit(sum[q][n]??0)), borderColor:getColorForName(n,i), backgroundColor:hexToRgba(getColorForName(n,i),.25), tension:.25, fill: chartType==='line'?false:true })); if(quarterChart) quarterChart.destroy(); let opts={ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'right', labels:{ usePointStyle:true, boxWidth:10 } }, title:{ display:true, text:`ชั่วโมงทำงานพนักงาน (รายไตรมาส) — หน่วย ${unitTH()}` } }, scales:{ y:{ title:{ display:true, text:unitTH() } }, x:{ title:{ display:true, text:'ไตรมาส' } } } }; applyChartColorsToOptions(opts); quarterChart=new Chart(qctx,{ type:chartType, data:{labels, datasets}, options:opts }); }
// ===== Percent color mode (palette | dynamic) =====
const PCT_COLOR_MODE_KEY = 'pct_color_mode_v1';
let PCT_COLOR_MODE = localStorage.getItem(PCT_COLOR_MODE_KEY) || 'palette';
const TINT_GRADIENTS = {
  blue:    { start:'#06b6d4', end:'#2563eb' },
  emerald: { start:'#22c55e', end:'#16a34a' },
  amber:   { start:'#f59e0b', end:'#f97316' },
  violet:  { start:'#a78bfa', end:'#8b5cf6' }
};
function buildPctColorModeControl(){ const paletteCtl = document.getElementById('paletteSelect'); if(!paletteCtl) return; const wrap = document.createElement('div'); wrap.style.display='inline-flex'; wrap.style.alignItems='center'; wrap.style.gap='8px'; wrap.style.marginTop='6px'; const label = document.createElement('label'); label.className='label'; label.textContent = 'โหมดสีเปอร์เซ็นต์:'; const select = document.createElement('select'); select.style.minWidth='160px'; select.innerHTML = '<option value="palette">ตามธีม (Palette)</option><option value="dynamic">ไล่สีตามค่า (Dynamic)</option>'; select.value = PCT_COLOR_MODE; select.addEventListener('change', ()=>{ if(!isAdmin){ select.value = PCT_COLOR_MODE; alert('ต้อง Login ผู้ดูแลระบบก่อนปรับโหมดสีเปอร์เซ็นต์'); return; } PCT_COLOR_MODE = select.value; localStorage.setItem(PCT_COLOR_MODE_KEY, PCT_COLOR_MODE); renderMonthlyTable(); }); paletteCtl.parentElement.appendChild(wrap); wrap.appendChild(label); wrap.appendChild(select); }
function applyThemeByTintForPct(){ const tint = document.getElementById('darkTintSelect')?.value || 'blue'; return TINT_GRADIENTS[tint] || TINT_GRADIENTS.blue; }
document.getElementById('darkTintSelect')?.addEventListener('change', ()=>{ if(!isAdmin) return; if(PCT_COLOR_MODE==='palette') renderMonthlyTable(); });
// Render tables
function renderAllTables(){ renderCharts(); renderDailyTable(); renderMonthlyTable(); renderQuarterlyTable(); renderTotalTable(); }
function renderDailyTable(){ const th=document.querySelector('#dailyTable thead'); const tb=document.querySelector('#dailyTable tbody'); th.innerHTML=''; tb.innerHTML=''; const d=getFilteredData(); const sumByNameDayISO={}; const dayISOSet=new Set(); d.forEach(r=>{ const iso=toISODate(r.Date); dayISOSet.add(iso); if(!sumByNameDayISO[r.Name]) sumByNameDayISO[r.Name]={}; sumByNameDayISO[r.Name][iso]=(sumByNameDayISO[r.Name][iso]||0)+r.ActionTime; }); const daysISO=[...dayISOSet].sort(); const headerCells = daysISO.map(iso=>{ const [y,m,dd]=iso.split('-'); return `<th>${dd}/${m}</th>`; }).join(''); th.innerHTML = `<tr><th>ชื่อพนักงาน</th>${headerCells}<th>รวม${unitTH()}ทั้งหมด</th></tr>`; const rows=[]; Object.keys(sumByNameDayISO).forEach(n=>{ let totalMin=0; const cols = daysISO.map(iso=>{ const v=sumByNameDayISO[n][iso]??0; totalMin+=v; return minutesToDisplayUnit(v); }); rows.push({name:n, cols, total: minutesToDisplayUnit(totalMin)}); }); const order=(sortOrderSelect&&sortOrderSelect.value)||'desc'; rows.sort((a,b)=> order==='asc'? a.total-b.total : b.total-a.total); rows.forEach(r=>{ let html=`<tr><td>${r.name}</td>`; r.cols.forEach(v=> html+=`<td>${Number(v).toFixed(2)}</td>`); html+=`<td>${Number(r.total).toFixed(2)}</td></tr>`; tb.innerHTML+=html; }); }
function renderMonthlyTable(){ const th=document.querySelector('#monthlyTable thead'); const tb=document.querySelector('#monthlyTable tbody'); th.innerHTML=''; tb.innerHTML=''; const d=getFilteredData(); const sumByNameMonth={}; const workDaysByNameMonth={}; const monthSet=new Set(); const monthTotals={}; d.forEach(r=>{ const m = shortMonthLabel(r.Date); const dayISO=toISODate(r.Date); monthSet.add(m); sumByNameMonth[r.Name] = sumByNameMonth[r.Name]||{}; sumByNameMonth[r.Name][m] = (sumByNameMonth[r.Name][m]||0) + r.ActionTime; workDaysByNameMonth[r.Name] = workDaysByNameMonth[r.Name]||{}; workDaysByNameMonth[r.Name][m] = workDaysByNameMonth[r.Name][m]|| new Set(); workDaysByNameMonth[r.Name][m].add(dayISO); monthTotals[m] = (monthTotals[m]||0) + r.ActionTime; }); const months=[...monthSet];
 // ===== Header 2 ชั้น (เฉพาะเมตริกที่เลือก) =====
 const topHead=document.createElement('tr'); topHead.className='month-group'; const firstTh=document.createElement('th'); firstTh.textContent='ชื่อพนักงาน'; topHead.appendChild(firstTh); months.forEach(m=>{ const thm=document.createElement('th'); thm.textContent=m; thm.colSpan=1; topHead.appendChild(thm); }); const lastTh=document.createElement('th'); lastTh.textContent=`รวม${unitTH()}ทั้งหมด`; topHead.appendChild(lastTh);
 const subHead=document.createElement('tr'); subHead.className='subhead'; const emptyTh=document.createElement('th'); emptyTh.textContent=''; subHead.appendChild(emptyTh);
 const metricHeaderMap = { unit: unitTH(), days: 'วันทำงาน', avg: `เฉลี่ย/วัน (${unitTH()})`, pct: '% เดือน' };
 months.forEach(m=>{ const thMetric=document.createElement('th'); thMetric.textContent = metricHeaderMap[MONTHLY_METRIC]; subHead.appendChild(thMetric); });
 const thTotalSub=document.createElement('th'); thTotalSub.textContent=''; subHead.appendChild(thTotalSub);
 th.appendChild(topHead); th.appendChild(subHead);
 // ===== เตรียมข้อมูลแถว =====
 const rows=[]; const names=Object.keys(sumByNameMonth);
 names.forEach(n=>{ let totalMin=0; const cols=[]; months.forEach(m=>{ const minutes=sumByNameMonth[n][m]||0; const dc=workDaysByNameMonth[n][m]? workDaysByNameMonth[n][m].size : 0; const hOrMin=minutesToDisplayUnit(minutes); const avg=dc>0? (hOrMin/dc):0; const pct = monthTotals[m] ? (minutes / monthTotals[m] * 100) : 0; totalMin+=minutes; cols.push({ hOrMin, dc, avg, pct }); }); rows.push({name:n, cols, total: minutesToDisplayUnit(totalMin)}); });
 // ปรับความกว้างคอลัมน์ชื่ออัตโนมัติ
 const maxLen = names.reduce((acc,x)=> Math.max(acc, (x||'').length), 0); const px = Math.min(520, Math.max(180, Math.ceil(maxLen * fontPx * 0.70 + 40))); document.documentElement.style.setProperty('--monthly-name-min', px+'px'); const order=(sortOrderSelect&&sortOrderSelect.value)||'desc'; rows.sort((a,b)=> order==='asc'? a.total-b.total : b.total-a.total);
 const paletteGrad = applyThemeByTintForPct();
 rows.forEach(r=>{
   const tr=document.createElement('tr');
   const tdName=document.createElement('td'); tdName.textContent=r.name; tdName.style.textAlign='left'; tr.appendChild(tdName);
   months.forEach((m,idx)=>{
     const c=r.cols[idx];
     const tdM=document.createElement('td'); tdM.className='num';
     if (MONTHLY_METRIC === 'unit') {
       tdM.textContent = Number(c.hOrMin).toLocaleString('th-TH',{minimumFractionDigits:2, maximumFractionDigits:2});
     } else if (MONTHLY_METRIC === 'days') {
       tdM.textContent = String(c.dc);
     } else if (MONTHLY_METRIC === 'avg') {
       tdM.textContent = Number(c.avg).toLocaleString('th-TH',{minimumFractionDigits:2, maximumFractionDigits:2});
     } else { // pct
       tdM.className = 'num cell-pct';
       const pctNumber = Math.max(0, Math.min(100, c.pct));
       const pctText   = pctNumber.toFixed(1) + '%';
       const bar = document.createElement('div');
       bar.className = 'bar' + (PCT_COLOR_MODE==='dynamic' ? ' dynamic':'');
       bar.style.width = pctNumber + '%';
       if (PCT_COLOR_MODE === 'dynamic') {
         const pickColor = (p) => { if (p < 30) return { start:'#ef4444', end:'#f59e0b' }; if (p < 70) return { start:'#f59e0b', end:'#22c55e' }; return { start:'#22c55e', end:'#15803d' }; };
         const g = pickColor(pctNumber);
         bar.style.setProperty('--bar-start', g.start);
         bar.style.setProperty('--bar-end',   g.end);
         tdM.classList.toggle('low',  pctNumber < 30);
         tdM.classList.toggle('mid',  pctNumber >= 30 && pctNumber < 70);
         tdM.classList.toggle('high', pctNumber >= 70);
       } else {
         const g = paletteGrad || { start:'#22c55e', end:'#3b82f6' };
         bar.style.background = `linear-gradient(90deg, ${g.start}, ${g.end})`;
       }
       const val = document.createElement('div');
       val.className = 'val';
       val.textContent = pctText;
       val.setAttribute('data-tip', `${m} • ${pctText}`); // tooltip
       tdM.appendChild(bar);
       tdM.appendChild(val);
     }
     tr.appendChild(tdM);
   });
   const tdTotal=document.createElement('td'); tdTotal.style.textAlign='right'; tdTotal.textContent=Number(r.total).toLocaleString('th-TH',{minimumFractionDigits:2, maximumFractionDigits:2}); tr.appendChild(tdTotal);
   tb.appendChild(tr);
 });
}
function renderQuarterlyTable(){ const th=document.querySelector('#quarterlyTable thead'); const tb=document.querySelector('#quarterlyTable tbody'); th.innerHTML=''; tb.innerHTML=''; const d=getFilteredData(); const sumByNameQuarter={}; const quarterSet=new Set(); const quarterTotals={}; d.forEach(r=>{ const q=getFiscalQuarterLabel(r.Date); quarterSet.add(q); sumByNameQuarter[r.Name]=sumByNameQuarter[r.Name]||{}; sumByNameQuarter[r.Name][q]=(sumByNameQuarter[r.Name][q]||0)+r.ActionTime; quarterTotals[q]=(quarterTotals[q]||0)+r.ActionTime; }); const quarters=[...quarterSet]; th.innerHTML=`<tr><th>ชื่อพนักงาน</th>${quarters.map(q=>`<th>${q} (${unitTH()})</th><th>% ไตรมาส</th>`).join('')}<th>รวม${unitTH()}ทั้งหมด</th></tr>`; const rows=[]; Object.keys(sumByNameQuarter).forEach(n=>{ let totalMin=0; const cols=[]; quarters.forEach(q=>{ const minutes=sumByNameQuarter[n][q]||0; const hOrMin=minutesToDisplayUnit(minutes); const pct=quarterTotals[q]? (minutes/quarterTotals[q]*100) : 0; totalMin+=minutes; cols.push({hOrMin,pct}); }); rows.push({name:n, cols, total: minutesToDisplayUnit(totalMin)}); }); const order=(sortOrderSelect&&sortOrderSelect.value)||'desc'; rows.sort((a,b)=> order==='asc'? a.total-b.total : b.total-a.total); rows.forEach(r=>{ let html=`<tr><td>${r.name}</td>`; r.cols.forEach(c=>{ html+=`<td>${Number(c.hOrMin).toFixed(2)}</td><td>${Number(c.pct).toFixed(1)}%</td>`; }); html+=`<td>${Number(r.total).toFixed(2)}</td></tr>`; tb.innerHTML+=html; }); }
function renderTotalTable(){ const th=document.querySelector('#totalTable thead'); const tb=document.querySelector('#totalTable tbody'); th.innerHTML=`<tr><th>ชื่อพนักงาน</th><th>รวม${unitTH()}ทั้งหมด</th></tr>`; tb.innerHTML=''; const d=getFilteredData(); const sum={}; d.forEach(r=>{ sum[r.Name]=(sum[r.Name]||0)+r.ActionTime; }); const rows=Object.entries(sum).map(([n,v])=>({name:n,total: minutesToDisplayUnit(v)})); const order=(sortOrderSelect&&sortOrderSelect.value)||'desc'; rows.sort((a,b)=> order==='asc'? a.total-b.total : b.total-a.total); rows.forEach(r=>{ tb.innerHTML+=`<tr><td>${r.name}</td><td>${Number(r.total).toFixed(2)}</td></tr>`; }); }
// Copy TSV builders (respect copyScope)
function copyDailyTSV(){ const d=getDataByScope(); if(d===null) return; const sumByNameDayISO={}; const dayISOSet=new Set(); d.forEach(r=>{ const iso=toISODate(r.Date); dayISOSet.add(iso); sumByNameDayISO[r.Name]=sumByNameDayISO[r.Name]||{}; sumByNameDayISO[r.Name][iso]=(sumByNameDayISO[r.Name][iso]||0)+r.ActionTime; }); const daysISO=[...dayISOSet].sort(); let tsv = ['ชื่อพนักงาน', ...daysISO.map(iso=>{ const [y,m,dd]=iso.split('-'); return `${dd}/${m}`; }), `รวม${unitTH()}ทั้งหมด`].join('\t'); const names=Object.keys(sumByNameDayISO); const order=(sortOrderSelect&&sortOrderSelect.value)||'desc'; const rows=names.map(n=>{ let total=0; const cols=daysISO.map(iso=>{ const v=sumByNameDayISO[n][iso]||0; total+=v; return minutesToDisplayUnit(v).toFixed(2); }); return {n, total: minutesToDisplayUnit(total), cols}; }); rows.sort((a,b)=> order==='asc'? a.total-b.total : b.total-a.total); rows.forEach(r=>{ tsv+=`\n${r.n}\t${r.cols.join('\t')}\t${r.total.toFixed(2)}`; }); copyTSV(tsv); }
function copyMonthlyTSV(){ const d=getDataByScope(); if(d===null) return; const sumByNameMonth={}; const workDaysByNameMonth={}; const monthSet=new Set(); const monthTotals={}; d.forEach(r=>{ const m=shortMonthLabel(r.Date); const iso=toISODate(r.Date); monthSet.add(m); sumByNameMonth[r.Name]=sumByNameMonth[r.Name]||{}; sumByNameMonth[r.Name][m]=(sumByNameMonth[r.Name][m]||0)+r.ActionTime; workDaysByNameMonth[r.Name]=workDaysByNameMonth[r.Name]||{}; workDaysByNameMonth[r.Name][m]=workDaysByNameMonth[r.Name][m]||new Set(); workDaysByNameMonth[r.Name][m].add(iso); monthTotals[m]=(monthTotals[m]||0)+r.ActionTime; }); const months=[...monthSet]; let header=['ชื่อพนักงาน']; months.forEach(m=>{ header.push('เมตริก'); }); header.push(`รวม${unitTH()}ทั้งหมด`); let tsv=header.join('\t'); const names=Object.keys(sumByNameMonth); const order=(sortOrderSelect&&sortOrderSelect.value)||'desc'; const rows=names.map(n=>{ let total=0; const cols=[]; months.forEach(m=>{ const minutes=sumByNameMonth[n][m]||0; const days=workDaysByNameMonth[n][m]? workDaysByNameMonth[n][m].size : 0; const hOrMin=minutesToDisplayUnit(minutes); const avg=days>0? (hOrMin/days) : 0; const pct=monthTotals[m]? (minutes/monthTotals[m]*100) : 0; total+=minutes; let val=''; if(MONTHLY_METRIC==='unit') val=hOrMin.toFixed(2); else if(MONTHLY_METRIC==='days') val=String(days); else if(MONTHLY_METRIC==='avg') val=avg.toFixed(2); else val=`${pct.toFixed(1)}%`; cols.push(val); }); return {n, total: minutesToDisplayUnit(total), cols}; }); rows.sort((a,b)=> order==='asc'? a.total-b.total : b.total-a.total); rows.forEach(r=>{ tsv+=`\n${r.n}\t${r.cols.join('\t')}\t${r.total.toFixed(2)}`; }); copyTSV(tsv); }
function copyQuarterlyTSV(){ const d=getDataByScope(); if(d===null) return; const sumByNameQuarter={}; const quarterSet=new Set(); const quarterTotals={}; d.forEach(r=>{ const q=getFiscalQuarterLabel(r.Date); quarterSet.add(q); sumByNameQuarter[r.Name]=sumByNameQuarter[r.Name]||{}; sumByNameQuarter[r.Name][q]=(sumByNameQuarter[r.Name][q]||0)+r.ActionTime; quarterTotals[q]=(quarterTotals[q]||0)+r.ActionTime; }); const quarters=[...quarterSet]; let header=['ชื่อพนักงาน']; quarters.forEach(q=>{ header.push(`${q} (${unitTH()})`, '% ไตรมาส'); }); header.push(`รวม${unitTH()}ทั้งหมด`); let tsv=header.join('\t'); const names=Object.keys(sumByNameQuarter); const order=(sortOrderSelect&&sortOrderSelect.value)||'desc'; const rows=names.map(n=>{ let total=0; const cols=[]; quarters.forEach(q=>{ const minutes=sumByNameQuarter[n][q]||0; const hOrMin=minutesToDisplayUnit(minutes); const pct=quarterTotals[q]? (minutes/quarterTotals[q]*100) : 0; total+=minutes; cols.push(hOrMin.toFixed(2), `${pct.toFixed(1)}%`); }); return {n, total: minutesToDisplayUnit(total), cols}; }); rows.sort((a,b)=> order==='asc'? a.total-b.total : b.total-a.total); rows.forEach(r=>{ tsv+=`\n${r.n}\t${r.cols.join('\t')}\t${r.total.toFixed(2)}`; }); copyTSV(tsv); }
function copyTotalTSV(){ const d=getDataByScope(); if(d===null) return; const sum={}; d.forEach(r=>{ sum[r.Name]=(sum[r.Name]||0)+r.ActionTime; }); const names=Object.keys(sum); let tsv=['ชื่อพนักงาน', `รวม${unitTH()}ทั้งหมด`].join('\t'); const order=(sortOrderSelect&&sortOrderSelect.value)||'desc'; const rows=names.map(n=>({n, total: minutesToDisplayUnit(sum[n])})); rows.sort((a,b)=> order==='asc'? a.total-b.total : b.total-a.total); rows.forEach(r=>{ tsv+=`\n${r.n}\t${r.total.toFixed(2)}`; }); copyTSV(tsv); }
function copyTSV(tsv){ navigator.clipboard?.writeText(tsv).then(()=> alert('คัดลอกตารางแล้ว')).catch(()=>{ const ta=document.createElement('textarea'); ta.value=tsv; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); alert('คัดลอกตารางแล้ว'); }); }
btnCopyDaily.addEventListener('click', copyDailyTSV);
btnCopyMonthly.addEventListener('click', copyMonthlyTSV);
btnCopyQuarterly.addEventListener('click', copyQuarterlyTSV);
btnCopyTotal.addEventListener('click', copyTotalTSV);
// Actions
function downloadPNG(ch, filename){ if(!ch){ alert('ยังไม่มีกราฟ'); return; } const link=document.createElement('a'); link.href=ch.toBase64Image(); link.download=filename||'chart.png'; link.click(); }
function clearData(){ allData=[]; if(chart) chart.destroy(); if(quarterChart) chart.destroy(); ['daily','monthly','quarterly','total'].forEach(k=>{ const t=document.getElementById(`${k}Table`); t.querySelector('thead').innerHTML=''; t.querySelector('tbody').innerHTML=''; }); employeeSelect.innerHTML=''; startDateInput.value=''; endDateInput.value=''; }
function saveDataCSV(){ const headerUnit=unitTH(); let csv=`ชื่อพนักงาน,วันที่,${headerUnit}`; allData.forEach(row=>{ csv+=`\n${row.Name},${row.Date.toLocaleDateString('th-TH')},${minutesToDisplayUnit(row.ActionTime).toFixed(2)}`; }); const BOM='\ufeff'; const blob=new Blob([BOM+csv],{type:'text/csv;charset=utf-8'}); const link=document.createElement('a'); link.href=URL.createObjectURL(blob); link.download=`summary_${DISPLAY_UNIT}.csv`; link.click(); }
function saveDataXLSX(){ const headerUnit=unitTH(); const rows=allData.map(row=>({ 'ชื่อพนักงาน':row.Name, 'วันที่':row.Date.toLocaleDateString('th-TH'), [headerUnit]: Number(minutesToDisplayUnit(row.ActionTime).toFixed(2)) })); const ws=XLSX.utils.json_to_sheet(rows); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Summary'); const wbout=XLSX.write(wb,{bookType:'xlsx', type:'array'}); const blob=new Blob([wbout],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}); const link=document.createElement('a'); link.href=URL.createObjectURL(blob); link.download=`summary_${DISPLAY_UNIT}.xlsx`; link.click(); }
// Table selection buttons
const dailyContainer=document.getElementById('dailyContainer'); const monthlyContainer=document.getElementById('monthlyContainer'); const quarterlyContainer=document.getElementById('quarterlyContainer'); const totalContainer=document.getElementById('totalContainer');
function showOnlyTable(which){ const map={ daily:dailyContainer, monthly:monthlyContainer, quarterly:quarterlyContainer, total:totalContainer }; Object.values(map).forEach(el=> el && (el.style.display='none')); if(map[which]) map[which].style.display='block'; }
const btnShowDaily=document.getElementById('btnShowDaily'); const btnShowMonthly=document.getElementById('btnShowMonthly'); const btnShowQuarterly=document.getElementById('btnShowQuarterly'); const btnShowTotal=document.getElementById('btnShowTotal');
btnShowDaily.addEventListener('click', ()=> showOnlyTable('daily')); btnShowMonthly.addEventListener('click', ()=> showOnlyTable('monthly')); btnShowQuarterly.addEventListener('click', ()=> showOnlyTable('quarterly')); btnShowTotal.addEventListener('click', ()=> showOnlyTable('total'));
// Bootstrap
(async function(){ buildSubteamColorControls(); await ensureDefaultAdmin(); initSecureBanner(); restoreSettings(); updateTitlesForUnit(); buildPctColorModeControl(); buildMonthlyMetricToggle(); showOnlyTable('daily'); })();
const btnSave=document.getElementById('btnSaveSettings'); if(btnSave) btnSave.addEventListener('click', saveSettings);
