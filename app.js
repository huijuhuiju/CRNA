let editingAccountUid = null;
// Editing a profile cannot reset another user's Firebase Auth password.
// Prevent the existing form from silently accepting a password it cannot save.
document.addEventListener('click', event => {
  if (event.target.closest('[data-edit-employee]')) setTimeout(() => {
    const input=document.querySelector('#account-password');
    if(input && editingAccountUid){input.value='';input.disabled=true;input.placeholder='此處無法重設密碼';input.title='人員資料編修不會變更登入密碼';}
  },0);
  if (event.target.closest('#cancel-account-edit')) setTimeout(() => {
    const input=document.querySelector('#account-password');if(input){input.disabled=false;input.title='';}
  },0);
},true);
document.addEventListener('submit',event=>{
  if(event.target.id==='account-form' && editingAccountUid && document.querySelector('#account-password')?.value){
    event.preventDefault();event.stopImmediatePropagation();
    toast('人員資料編修無法重設登入密碼；請使用 Firebase Authentication 處理。');
  }
},true);
document.addEventListener('reset',event=>{
  if(event.target.id==='account-form') setTimeout(()=>{
    const input=document.querySelector('#account-password');if(input){input.disabled=false;input.title='';}
  },0);
},true);
// 載入初期先提供安全預設值，避免歷年總覽在帳號資料初始化前中斷登入功能。
var accounts = [];
var activeAccount = null;
var courseSchedules = {};
function courseEscape(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
async function openCourseSchedule(){try{const data=await window.firebaseBackend.loadData();courseSchedules=data.courseSchedules||{};const schedule=Object.values(courseSchedules).sort((a,b)=>String(b.uploadedAt||'').localeCompare(String(a.uploadedAt||'')))[0];if(!schedule?.sheets?.length){toast('目前尚無可查閱的 CV course 班表資料。');return;}let modal=$('#course-view-modal');if(!modal){modal=document.createElement('div');modal.id='course-view-modal';modal.className='confirm-modal';modal.innerHTML='<div class="confirm-card course-view-card" role="dialog" aria-modal="true" aria-labelledby="course-view-title"><p class="eyebrow">CV COURSE SCHEDULE</p><h2 id="course-view-title">CV course 班表</h2><p id="course-view-meta" class="muted"></p><label>工作表<select id="course-sheet-select"></select></label><div id="course-sheet-table" class="course-sheet-table"></div><div class="confirm-actions"><button id="close-course-view" class="outline-button" type="button">關閉</button></div></div>';document.body.append(modal);$('#close-course-view').addEventListener('click',()=>modal.classList.add('hidden'));modal.addEventListener('click',event=>{if(event.target===modal)modal.classList.add('hidden')});}const uploadedAt=schedule.uploadedAt?new Intl.DateTimeFormat('zh-TW',{dateStyle:'medium',timeStyle:'short',hour12:false}).format(new Date(schedule.uploadedAt)):'未記錄';$('#course-view-meta').textContent=`${schedule.year||'—'} 年度｜${schedule.fileName||'未命名檔案'}｜上傳日期：${uploadedAt}`;const select=$('#course-sheet-select'),table=$('#course-sheet-table'),renderSheet=index=>{const sheet=schedule.sheets[index]||{rows:[]},rows=sheet.rows||[];table.innerHTML=rows.length?`<table><tbody>${rows.slice(0,200).map(row=>`<tr>${row.map(cell=>`<td>${courseEscape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>${rows.length>200?'<p class="muted">僅顯示前 200 列資料。</p>':''}`:'<p class="muted">此工作表沒有資料。</p>';};select.innerHTML=schedule.sheets.map((sheet,index)=>`<option value="${index}">${courseEscape(sheet.name||`工作表 ${index+1}`)}（${sheet.rows?.length||0} 列）</option>`).join('');select.onchange=()=>renderSheet(Number(select.value));renderSheet(0);modal.classList.remove('hidden');}catch(error){toast(`讀取 CV course 班表失敗：${error.message||error}`);}}
setTimeout(()=>document.addEventListener('hospital-calendars-updated',()=>$('#hospital-calendar-year')?.dispatchEvent(new Event('change'))),0);
setTimeout(()=>{const check=$('#marriage-leave-check'),fields=$('#marriage-leave-fields'),start=$('#marriage-start'),end=$('#marriage-end');if(!check||!fields)return;const sync=()=>{fields.classList.toggle('hidden',!check.checked);if(!check.checked){start.value='';end.value='';}refreshForm();};check.addEventListener('change',sync);[start,end].forEach(input=>input.addEventListener('change',refreshForm));document.addEventListener('submit',e=>{if(e.target.id!=='leave-form')return;e.preventDefault();e.stopImmediatePropagation();const alert=$('#form-alert'),userId=sessionUserId(),userName=sessionUserName(),marriageLeave=selectedMarriageLeave(),result=checkRequest(dateInput.value,endInput.value,planInput.value,userId);if(check.checked&&!marriageLeave){alert.textContent='請完整填寫婚假開始與結束日期。';alert.classList.remove('hidden');return;}if(!result.valid||endInput.value<dateInput.value||(marriageLeave&&(marriageLeave.start<dateInput.value||marriageLeave.end>endInput.value))){alert.textContent=marriageLeave&&(marriageLeave.start<dateInput.value||marriageLeave.end>endInput.value)?'婚假日期需包含在本次請假區間內。':'尚有規則未符合，請完成檢查後再送出。';alert.classList.remove('hidden');return;}alert.classList.add('hidden');apps.push({id:`a${Date.now()}`,user:userName,userId,applicantId:userId,plan:planInput.value,start:dateInput.value,end:endInput.value,days:result.days,status:'pending',submittedAt:new Date().toLocaleDateString('zh-TW'),note:$('#note').value.trim(),marriageLeave});save();e.target.reset();fields.classList.add('hidden');refreshForm();toast(`已送出 ${userName} 的預約申請。`);showView(isManager()?'director':'mine');},true);},0);
setTimeout(()=>{const cvCard=$('#course-file')?.closest('.integration-card');if(!cvCard||$('#hospital-calendar-card'))return;const card=document.createElement('section');card.id='hospital-calendar-card';card.className='card integration-card';card.innerHTML='<p class="eyebrow">HOSPITAL CALENDAR</p><h3>院方公告行事曆</h3><div class="compact-form"><input id="hospital-calendar-year" type="number" value="115" min="100" max="200" aria-label="院方年度" /><input id="hospital-calendar-pdf" type="file" accept="application/pdf" aria-label="上傳院方行事曆 PDF" /><input id="announced-holiday-start" type="date" aria-label="公告連假開始日期" /><input id="announced-holiday-end" type="date" aria-label="公告連假結束日期" /><input id="announced-holiday-label" placeholder="假期名稱，例如農曆年" /><button id="add-announced-holiday" class="outline-button" type="button">加入連假區間</button><button id="save-hospital-calendar" class="primary-button" type="button">儲存院方行事曆設定</button></div><p id="hospital-calendar-file-status" class="muted">請上傳每年院方公告行事曆 PDF，並確認連續 4 日以上假期。</p><div id="announced-holiday-list" class="person-results"></div><p class="muted">每梯最多人數固定為 2 位；婚假不計入長假天數，但仍以完整請假區間占用名額。</p>';cvCard.after(card);let events=[];const year=$('#hospital-calendar-year'),pdf=$('#hospital-calendar-pdf'),start=$('#announced-holiday-start'),end=$('#announced-holiday-end'),label=$('#announced-holiday-label'),list=$('#announced-holiday-list'),status=$('#hospital-calendar-file-status'),render=()=>{list.innerHTML=events.length?events.map((item,index)=>`<div class="person-match">${item.label||'院方公告連假'}：${formatDate(item.start)} 至 ${formatDate(item.end)} <button class="text-button" data-remove-holiday="${index}" type="button">移除</button></div>`).join(''):'<p class="muted">尚未設定連續 4 日以上院方公告假期。</p>';},load=()=>{const calendar=hospitalCalendars?.[year.value]||hospitalCalendars?.[String(year.value)]||{};events=(calendar.events||[]).filter(item=>item.start&&item.end);status.textContent=calendar.source?`目前資料來源：${calendar.source}`:'請上傳每年院方公告行事曆 PDF，並確認連續 4 日以上假期。';render();};year.addEventListener('change',load);pdf.addEventListener('change',()=>{status.textContent=pdf.files[0]?`已選擇：${pdf.files[0].name}；請新增 PDF 中連續 4 日以上的公告假期。`:status.textContent;});$('#add-announced-holiday').addEventListener('click',()=>{if(!start.value||!end.value||end.value<start.value){toast('請完整填寫公告假期起訖日期。');return;}if(rawDaysBetween(start.value,end.value)<4){toast('僅連續 4 日以上院方公告假期可排除長假天數。');return;}events.push({start:start.value,end:end.value,label:label.value.trim()||'院方公告連假'});start.value='';end.value='';label.value='';render();});list.addEventListener('click',e=>{const index=e.target.dataset.removeHoliday;if(index===undefined)return;events.splice(Number(index),1);render();});$('#save-hospital-calendar').addEventListener('click',async()=>{if(!isManager()){toast('只有主管可儲存院方行事曆。');return;}const excludedDates=[...new Set(events.flatMap(item=>datesInRange(item.start,item.end)))],calendar={source:pdf.files[0]?.name||(hospitalCalendars?.[year.value]?.source||''),events,excludedDates,maxPeoplePerCohort:2};try{await window.firebaseBackend.saveHospitalCalendar(year.value,calendar);hospitalCalendars[year.value]={...calendar,year:Number(year.value)};if(String(year.value)==='115')hospitalCalendar115=hospitalCalendars[year.value];toast('院方行事曆設定已同步至資料庫。');load();}catch(error){toast(error.message||'院方行事曆儲存失敗。');}});load();},0);
setTimeout(()=>{const card=$('#hospital-calendar-card'),year=$('#hospital-calendar-year'),pdf=$('#hospital-calendar-pdf'),save=$('#save-hospital-calendar'),status=$('#hospital-calendar-file-status');if(!card||!year||!pdf||!save||$('#upload-hospital-calendar'))return;save.textContent='儲存公告連假設定';save.classList.remove('primary-button');save.classList.add('outline-button');const upload=document.createElement('button'),view=document.createElement('a');upload.id='upload-hospital-calendar';upload.type='button';upload.className='primary-button';upload.textContent='上傳 PDF 並同步行事曆';view.id='view-hospital-calendar';view.className='outline-button hospital-calendar-view hidden';view.target='_blank';view.rel='noopener';view.textContent='查看已上傳 PDF';save.before(upload);save.after(view);const refreshLink=()=>{const calendar=hospitalCalendars?.[year.value]||hospitalCalendars?.[String(year.value)]||{};if(calendar.pdfUrl){view.href=calendar.pdfUrl;view.classList.remove('hidden');}else view.classList.add('hidden');};year.addEventListener('change',refreshLink);upload.addEventListener('click',async()=>{if(!isManager()){toast('只有主管可上傳院方行事曆 PDF。');return;}const file=pdf.files[0];if(!file){toast('請先選擇院方公告行事曆 PDF。');return;}try{upload.disabled=true;upload.textContent='上傳中…';status.textContent='正在上傳 PDF 並同步資料庫…';const uploaded=await window.firebaseBackend.uploadHospitalCalendarPdf(year.value,file),previous=hospitalCalendars?.[year.value]||hospitalCalendars?.[String(year.value)]||{},calendar={...previous,source:uploaded.fileName,pdfUrl:uploaded.pdfUrl,storagePath:uploaded.storagePath,pdfUploadedAt:uploaded.uploadedAt,year:Number(year.value),events:previous.events||[],excludedDates:previous.excludedDates||[],maxPeoplePerCohort:2};await window.firebaseBackend.saveHospitalCalendar(year.value,calendar);hospitalCalendars[year.value]=calendar;if(String(year.value)==='115')hospitalCalendar115=calendar;const when=new Intl.DateTimeFormat('zh-TW',{dateStyle:'medium',timeStyle:'short',hour12:false}).format(new Date(uploaded.uploadedAt));status.textContent=`完成：${uploaded.fileName} 已上傳並同步。上傳日期：${when}`;refreshLink();toast('院方行事曆 PDF 已上傳，可點選查看。');}catch(error){status.textContent=`上傳失敗：${error.message||error}`;}finally{upload.disabled=false;upload.textContent='上傳 PDF 並同步行事曆';}});refreshLink();},0);
setTimeout(()=>{const form=$('#account-form'),button=form?.querySelector('.primary-button');if(!form||!button)return;if(!$('#account-employment-status')){const label=document.createElement('label'),select=document.createElement('select'),cancel=document.createElement('button');label.className='account-status-label';label.textContent='人員狀態';select.id='account-employment-status';select.innerHTML='<option value="在職">在職</option><option value="育嬰留停">育嬰留停</option><option value="留職停薪">留職停薪</option><option value="離職">離職</option>';label.append(select);form.insertBefore(label,button);cancel.id='cancel-account-edit';cancel.className='outline-button hidden';cancel.type='button';cancel.textContent='取消修改';form.append(cancel);}const reset=()=>{editingAccountUid=null;form.reset();const password=$('#account-password'),id=$('#account-id');if(password){password.required=true;password.placeholder='初始密碼';}if(id)id.disabled=false;button.textContent='建立帳號';$('#cancel-account-edit')?.classList.add('hidden');};const start=uid=>{if(!isManager())return;const account=accounts.find(item=>item.uid===uid);if(!account)return;editingAccountUid=uid;$('#account-name').value=account.name||'';$('#account-id').value=account.id||'';$('#account-id').disabled=true;$('#account-role').value=account.jobTitle||'麻醉專科護理師';$('#account-employed-at').value=account.employedAt||'';$('#account-employment-status').value=account.employmentStatus||'在職';const password=$('#account-password');password.value='';password.required=false;password.placeholder='不變更密碼';button.textContent='儲存修改';$('#cancel-account-edit').classList.remove('hidden');$('#account-name').focus();};document.addEventListener('click',e=>{const edit=e.target.closest('[data-edit-employee]');if(edit)start(edit.dataset.editEmployee);if(e.target.id==='cancel-account-edit')reset();});form.addEventListener('submit',async e=>{if(!editingAccountUid)return;e.preventDefault();e.stopImmediatePropagation();if(!isManager()){toast('只有主管可修改人員資料。');return;}const name=$('#account-name').value.trim(),jobTitle=$('#account-role').value,employedAt=$('#account-employed-at').value,employmentStatus=$('#account-employment-status').value;if(!name||!employedAt){toast('請完整填寫姓名與到職日。');return;}try{await window.firebaseBackend.updateEmployee(editingAccountUid,{name,jobTitle,employedAt,employmentStatus});await loadFirebaseData();reset();toast('人員資料已同步更新。');}catch(error){toast(error.message||'人員資料更新失敗。');}},true);},0);
// Always provide a reliable close action for the CV course viewer, including
// on mobile browsers where a nested scroll area can otherwise intercept taps.
// Removing the dialog (rather than only adding a CSS class) also prevents a
// stale full-screen layer from remaining above the page on mobile Safari.
function closeCourseView() {
  const modal = $('#course-view-modal');
  if (modal) modal.remove();
}
document.addEventListener('click', event => {
  if (!event.target.closest('#close-course-view')) return;
  event.preventDefault();
  event.stopPropagation();
  closeCourseView();
});
// Use capture phase as well: on mobile, the scrollable timetable can consume
// the normal bubbling tap before it reaches the previous listener.
document.addEventListener('click', event => {
  if (!event.target.closest('#close-course-view')) return;
  event.preventDefault();
  closeCourseView();
}, true);
document.addEventListener('touchend', event => {
  if (!event.target.closest('#close-course-view')) return;
  event.preventDefault();
  closeCourseView();
}, { capture: true, passive: false });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeCourseView();
});
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('#close-course-view')) return;
  event.preventDefault();
  closeCourseView();
}, true);

// Imported worksheets do not contain column widths.  Apply equal widths from
// the actual maximum column count so every CV course field stays aligned.
function equalizeCourseColumns() {
  document.querySelectorAll('#course-sheet-table table').forEach(table => {
    const tableViewport = table.closest('#course-sheet-table');
    if (tableViewport) {
      // Inline values intentionally win over legacy stylesheet rules that can
      // otherwise shrink the desktop sheet to a single visible row.
      tableViewport.style.setProperty('height', '330px', 'important');
      tableViewport.style.setProperty('min-height', '300px', 'important');
      tableViewport.style.setProperty('max-height', '430px', 'important');
      tableViewport.style.setProperty('flex', '0 0 330px', 'important');
    }
    const rows = [...table.querySelectorAll('tr')];
    const columnCount = Math.max(0, ...rows.map(row => row.children.length));
    if (!columnCount) return;
    const existing = table.querySelector('colgroup[data-equal-columns]');
    if (existing?.children.length === columnCount) return;
    existing?.remove();
    const colgroup = document.createElement('colgroup');
    colgroup.dataset.equalColumns = 'true';
    for (let index = 0; index < columnCount; index += 1) {
      const col = document.createElement('col');
      col.style.width = `${100 / columnCount}%`;
      colgroup.append(col);
    }
    table.prepend(colgroup);
    table.style.tableLayout = 'fixed';
    table.style.width = '100%';
  });
}
function moveCourseNotesBelowTable() {
  document.querySelectorAll('#course-sheet-table table').forEach(table => {
    const noteItems = [...table.querySelectorAll('tr')]
      .filter(row => {
        const cells = [...row.children];
        const first = cells[0]?.textContent.trim() || '';
        return cells.length > 1 && /^(?:※|[（(][一二三四五六七八九十])/u.test(first) && cells.slice(1).every(cell => !cell.textContent.trim());
      })
      .map(row => {
        const text = row.children[0].textContent.trim();
        row.remove();
        return text;
      });
    if (!noteItems.length) return;
    const holder = table.closest('#course-sheet-table');
    holder.querySelector('.course-sheet-notes')?.remove();
    const notes = document.createElement('section');
    notes.className = 'course-sheet-notes';
    notes.innerHTML = `<h3>班表注意事項</h3><ul>${noteItems.map(item => `<li>${courseEscape(item)}</li>`).join('')}</ul>`;
    holder.after(notes);
  });
}
new MutationObserver(() => { equalizeCourseColumns(); moveCourseNotesBelowTable(); }).observe(document.body, { childList: true, subtree: true });

document.addEventListener('click', async event => {
  const button = event.target.closest?.('[data-action="delete"][data-id]');
  if (!button) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (!isManager()) return;
  const id = button.dataset.id;
  const application = apps.find(item => item.id === id);
  if (!application) return;
  if (!confirm(`確定刪除 ${application.user} 的長假申請？此操作無法復原。`)) return;
  button.disabled = true;
  try {
    if (window.firebaseBackend?.enabled) await window.firebaseBackend.deleteLongLeaveApplication(id);
    apps = apps.filter(item => item.id !== id);
    leaveHistory = leaveHistory.filter(item => item.id !== id);
    renderAll();
    toast('申請已刪除，資料庫與歷年紀錄已同步移除。');
  } catch (error) {
    console.error('刪除長假申請失敗：', error);
    button.disabled = false;
    toast(error.message || '刪除申請失敗。');
  }
}, true);

const STORAGE_KEY = 'anesthesia-long-leave-v1';
const currentUser = { id: 'u1', name: '王小美', employedAt: '2025-03-01', probationPassed: true };
const sampleApplications = [
  { id: 'a1', user: '林安琪', userId: 'u2', plan: 'one', start: '2026-10-05', end: '2026-10-11', days: 7, status: 'pending', note: '' },
  { id: 'a2', user: '陳怡君', userId: 'u3', plan: 'one', start: '2026-10-06', end: '2026-10-12', days: 7, status: 'pending', note: '' },
  { id: 'a3', user: '張雅雯', userId: 'u4', plan: 'one', start: '2026-10-07', end: '2026-10-13', days: 7, status: 'pending', note: '' },
  { id: 'a4', user: '王小美', userId: 'u1', plan: 'one', start: '2026-08-10', end: '2026-08-16', days: 7, status: 'approved', note: '家庭旅遊' }
];
let apps = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || sampleApplications;
let leaveHistory = [];

// Firebase Storage now requires a billed Blaze project.  Keep the actual PDF in
// Google Drive and store only its controlled sharing URL in Realtime Database.
// This preserves the existing free Firebase + GitHub Pages setup.
setTimeout(() => {
  const card = $('#hospital-calendar-card');
  const year = $('#hospital-calendar-year');
  const pdfInput = $('#hospital-calendar-pdf');
  const status = $('#hospital-calendar-file-status');
  const oldUpload = $('#upload-hospital-calendar');
  const oldView = $('#view-hospital-calendar');
  const saveHolidays = $('#save-hospital-calendar');
  if (!card || !year || !status || $('#hospital-calendar-drive-url')) return;

  if (pdfInput) { pdfInput.value = ''; pdfInput.disabled = true; pdfInput.classList.add('hidden'); }
  if (oldUpload) oldUpload.classList.add('hidden');
  if (oldView) oldView.classList.add('hidden');
  if (saveHolidays) saveHolidays.textContent = '儲存公告連假設定';

  const driveUrl = document.createElement('input');
  const driveLabel = document.createElement('input');
  const saveDrive = document.createElement('button');
  const viewDrive = document.createElement('a');
  const help = document.createElement('p');
  driveUrl.id = 'hospital-calendar-drive-url';
  driveUrl.type = 'url';
  driveUrl.placeholder = '貼上 Google Drive PDF 共用連結';
  driveUrl.setAttribute('aria-label', 'Google Drive 行事曆連結');
  driveLabel.id = 'hospital-calendar-drive-label';
  driveLabel.placeholder = '檔案名稱或說明（選填）';
  driveLabel.setAttribute('aria-label', '行事曆檔案名稱');
  saveDrive.id = 'save-hospital-calendar-drive';
  saveDrive.type = 'button';
  saveDrive.className = 'primary-button';
  saveDrive.textContent = '儲存 Google Drive 行事曆連結';
  viewDrive.id = 'view-hospital-calendar-drive';
  viewDrive.className = 'outline-button hospital-calendar-view hidden';
  viewDrive.target = '_blank';
  viewDrive.rel = 'noopener';
  viewDrive.textContent = '查看院方行事曆 PDF';
  help.className = 'muted';
  help.textContent = '請先將 PDF 上傳至 Google Drive、設定共用權限後，貼上共用連結；系統只保存連結與公告連假資料。';
  const form = card.querySelector('.compact-form');
  form?.insertBefore(driveUrl, saveHolidays || null);
  form?.insertBefore(driveLabel, saveHolidays || null);
  form?.insertBefore(saveDrive, saveHolidays || null);
  status.after(help, viewDrive);

  const getCalendar = () => hospitalCalendars?.[year.value] || hospitalCalendars?.[String(year.value)] || {};
  const acceptedDriveUrl = value => {
    try {
      const url = new URL(value);
      return /^https:$/.test(url.protocol) && (url.hostname === 'drive.google.com' || url.hostname.endsWith('.drive.google.com') || url.hostname === 'docs.google.com' || url.hostname.endsWith('.docs.google.com'));
    } catch { return false; }
  };
  const refreshDrive = () => {
    const calendar = getCalendar();
    const link = calendar.driveUrl || calendar.pdfUrl || '';
    driveUrl.value = calendar.driveUrl || '';
    driveLabel.value = calendar.driveLabel || calendar.source || '';
    if (link) {
      viewDrive.href = link;
      viewDrive.classList.remove('hidden');
      const when = calendar.driveUpdatedAt || calendar.pdfUploadedAt || calendar.updatedAt;
      status.textContent = `已設定 Google Drive 行事曆：${calendar.driveLabel || calendar.source || '院方公告行事曆'}${when ? `；更新日期：${new Intl.DateTimeFormat('zh-TW', { dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(new Date(when))}` : ''}`;
    } else viewDrive.classList.add('hidden');
  };
  year.addEventListener('change', refreshDrive);
  saveDrive.addEventListener('click', async () => {
    if (!isManager()) { toast('只有主管可設定院方行事曆連結。'); return; }
    const link = driveUrl.value.trim();
    if (!acceptedDriveUrl(link)) { toast('請貼上有效的 Google Drive 或 Google 文件共用連結。'); return; }
    const previous = getCalendar();
    const updatedAt = new Date().toISOString();
    const calendar = {
      ...previous,
      year: Number(year.value),
      source: driveLabel.value.trim() || previous.source || `${year.value} 年度院方公告行事曆`,
      driveLabel: driveLabel.value.trim() || previous.driveLabel || `${year.value} 年度院方公告行事曆`,
      driveUrl: link,
      driveUpdatedAt: updatedAt,
      events: previous.events || [],
      excludedDates: previous.excludedDates || [],
      maxPeoplePerCohort: 2
    };
    try {
      saveDrive.disabled = true;
      saveDrive.textContent = '同步中…';
      await window.firebaseBackend.saveHospitalCalendar(year.value, calendar);
      hospitalCalendars[year.value] = calendar;
      if (String(year.value) === '115') hospitalCalendar115 = calendar;
      refreshDrive();
      document.dispatchEvent(new Event('hospital-calendars-updated'));
      toast('Google Drive 行事曆連結已同步至資料庫。');
    } catch (error) {
      const detail = error?.message || error?.code || '未知錯誤';
      status.textContent = `儲存失敗：${detail}`;
      toast(`行事曆連結未儲存：${detail}`);
    } finally {
      saveDrive.disabled = false;
      saveDrive.textContent = '儲存 Google Drive 行事曆連結';
    }
  });
  refreshDrive();
}, 0);

const $ = (s) => document.querySelector(s);
function addCollapsibleData(container, title){if(!container||container.parentElement?.classList.contains('data-disclosure'))return;const details=document.createElement('details'),summary=document.createElement('summary');details.className='data-disclosure';summary.textContent=title;details.append(summary);container.parentNode.insertBefore(details,container);details.append(container);}
setTimeout(()=>{addCollapsibleData($('#account-list'),'展開人員帳號資料');const cvStatus=$('#course-file-status'),cvInput=$('#course-file'),cvLabel=cvInput?.previousElementSibling;if(cvStatus&&cvInput&&cvLabel&&!cvStatus.parentElement?.classList.contains('data-disclosure')){const details=document.createElement('details'),summary=document.createElement('summary');details.className='data-disclosure';summary.textContent='CV course 班表上傳';cvStatus.parentNode.insertBefore(details,cvLabel);details.append(summary,cvLabel,cvInput,cvStatus);}},0);
setTimeout(()=>{const form=$('#account-form'),button=form?.querySelector('button');if(form&&!$('#account-employed-at')){const label=document.createElement('label'),input=document.createElement('input');label.className='account-employed-label';label.textContent='到職日';input.id='account-employed-at';input.type='date';input.required=true;input.setAttribute('aria-label','到職日');label.append(input);form.insertBefore(label,button);}},0);
setTimeout(()=>{const input=$('#course-file'),status=$('#course-file-status');if(!input||!status||$('#upload-course-schedule'))return;const button=document.createElement('button');button.id='upload-course-schedule';button.type='button';button.className='primary-button';button.textContent='上傳並同步班表';status.after(button);let selectedFile=null;const readCourseSchedule=async file=>{if(!window.XLSX)throw new Error('Excel 匯入元件尚未載入，請重新整理後再試。');const isCsv=file.name.toLowerCase().endsWith('.csv'),source=isCsv?await file.text():await file.arrayBuffer(),book=window.XLSX.read(source,{type:isCsv?'string':'array',cellDates:true}),sheets=book.SheetNames.map(name=>({name,rows:window.XLSX.utils.sheet_to_json(book.Sheets[name],{header:1,defval:'',raw:false,dateNF:'yyyy-mm-dd'}).filter(row=>row.some(cell=>String(cell).trim()!==''))})).filter(sheet=>sheet.rows.length);if(!sheets.length)throw new Error('班表檔案沒有可匯入的資料。');return {fileName:file.name,fileType:file.name.split('.').pop().toLowerCase(),sheets};};input.addEventListener('change',event=>{selectedFile=event.target.files[0]||null;status.textContent=selectedFile?`已選擇：${selectedFile.name}；請按「上傳並同步班表」。`:'尚未選擇檔案';});button.addEventListener('click',async()=>{if(!isManager()){toast('只有主管可上傳 CV course 班表。');return;}if(!selectedFile){toast('請先選擇 CV course 班表檔案。');return;}try{button.disabled=true;button.textContent='上傳中…';status.textContent='正在讀取並同步班表至資料庫…';const schedule=await readCourseSchedule(selectedFile),match=selectedFile.name.match(/(?:^|\D)(1\d{2})(?:\D|$)/),year=match?Number(match[1]):115,saved=await window.firebaseBackend.saveCourseSchedule(year,schedule),uploadedAt=new Intl.DateTimeFormat('zh-TW',{dateStyle:'medium',timeStyle:'short',hour12:false}).format(new Date(saved.uploadedAt));status.textContent=`完成：${year} 年度 CV course 班表已同步（${schedule.sheets.length} 個工作表）。上傳日期：${uploadedAt}`;toast('CV course 班表已上傳並同步資料庫。');}catch(error){status.textContent=`上傳失敗：${error.message||error}`;}finally{button.disabled=false;button.textContent='上傳並同步班表';}});},0);
const dateInput = $('#start-date'); const endInput = $('#end-date'); const planInput = $('#plan');
const bookingStart = iso(bookingStartDate()), bookingLimit = iso(bookingLimitDate()); [dateInput,endInput].filter(Boolean).forEach(input=>{input.min=bookingStart;input.max=bookingLimit;});
// Date-picker limits are not consistently shown by mobile browsers, so make
// the one-year boundary visible beside the request dates as well.
if (!$('#booking-window-hint')) {
  const hint = document.createElement('p');
  hint.id = 'booking-window-hint';
  hint.className = 'muted booking-window-hint';
  hint.textContent = `可預約日期：${formatDate(bookingStart)} 至 ${formatDate(bookingLimit)}（3 個月後至 1 年內）。`;
  dateInput.closest('.form-grid')?.after(hint);
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(apps)); if(!window.firebaseBackend?.enabled)return Promise.resolve(); return window.firebaseBackend.syncApplications(apps).then(()=>window.firebaseBackend.syncLeaveHistory(apps)).catch(error=>{console.error('Firebase 同步失敗：',error);toast('資料庫同步失敗，請確認網路後重新送出。');}); }
function parseDate(s) { return new Date(`${s}T00:00:00`); }
function addDays(date, n) { const d = new Date(date); d.setDate(d.getDate() + n); return d; }
function iso(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function daysBetween(start, end) { return Math.floor((parseDate(end) - parseDate(start)) / 86400000) + 1; }
function fiscalYear(date) { const d = parseDate(date); return d.getFullYear() + (d.getMonth() >= 6 ? 1 : 0); }
function fiscalLabel(year) { return `${year - 1911} 年度`; }
function formatDate(s) { const d = parseDate(s); return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`; }
function deadlineFor(start) {
  const d = parseDate(start), month = d.getMonth() - 3;
  const year = d.getFullYear() + Math.floor(month / 12), targetMonth = (month + 12) % 12;
  const lastDay = new Date(year, targetMonth + 1, 0).getDate();
  return new Date(year, targetMonth, Math.min(d.getDate(), lastDay), 23, 59, 59);
}
function bookingStartDate() { const start = new Date(); start.setHours(0,0,0,0); start.setMonth(start.getMonth() + 3); return start; }
function bookingLimitDate() { const limit = new Date(); limit.setHours(0,0,0,0); limit.setFullYear(limit.getFullYear() + 1); return limit; }
function isWithinBookingWindow(start, end = start) { const earliest = bookingStartDate(), limit = bookingLimitDate(); return !!start && !!end && parseDate(start) >= earliest && parseDate(end) >= earliest && parseDate(start) <= limit && parseDate(end) <= limit; }
function overlaps(a,b) { return a.start <= b.end && a.end >= b.start; }
function planName(p) { return p === 'one' ? '方案一' : '方案二'; }
function statusName(s) { return ({pending:'待審核',approved:'已核准',rejected:'已駁回',cancelled:'已取消',lottery:'抽籤待定'})[s] || s; }
function statusTag(s) { return `<span class="tag ${s}">${statusName(s)}</span>`; }
function hasThreeMonths(user) { return (Date.now() - parseDate(user.employedAt)) / 86400000 >= 90 || user.probationPassed; }
function checkRequest(start, end, plan, applicantId = currentUser.id) {
  const checks = []; if (!start || !end) return { valid:false, checks:[['neutral','請選擇開始與結束日期']] };
  const days = daysBetween(start,end); const fy = fiscalYear(start); const deadline = deadlineFor(start); const now = new Date();
  const inSameFY = fiscalYear(end) === fy; const planOk = plan === 'one' ? days >= 5 && days <= 9 : days >= 10 && days <= 18;
  const period = parseDate(start).getMonth() >= 6 ? 'jul-dec' : 'jan-jun';
  const mine = apps.filter(a => a.userId === applicantId && ['pending','approved','lottery'].includes(a.status) && fiscalYear(a.start) === fy);
  const existingPlan = mine[0]?.plan; const samePeriodApps = mine.filter(a => a.plan === 'one' && (parseDate(a.start).getMonth() >= 6 ? 'jul-dec' : 'jan-jun') === period); const samePeriod = samePeriodApps.length > 0; const samePeriodPending = samePeriodApps.some(a => a.status === 'pending'); const planTwoApps = mine.filter(a => a.plan === 'two'); const planTwoPending = planTwoApps.some(a => a.status === 'pending');
  checks.push([hasThreeMonths(activeAccount || currentUser) ? 'ok':'bad', '資格：任職滿 3 個月或試用期已滿']);
  checks.push([!activeAccount || activeAccount.employmentStatus === '在職' ? 'ok':'bad', !activeAccount || activeAccount.employmentStatus === '在職' ? '人員狀態：在職' : `人員狀態：${activeAccount.employmentStatus}，暫停提出申請`]);
  checks.push([planOk ? 'ok':'bad', `${planName(plan)}：${plan === 'one' ? '5–9' : '10–18'} 天（目前計算 ${days} 天）`]);
  checks.push([inSameFY ? 'ok':'bad', '申請日期須在同一院方年度內']);
  checks.push([!existingPlan || existingPlan === plan ? 'ok':'bad', '同一院方年度僅能選擇一種方案']);
  if (plan === 'one') checks.push([!samePeriod ? 'ok':'bad', !samePeriod ? `方案一的${period === 'jul-dec' ? '7–12 月' : '1–6 月'}時段尚未使用` : samePeriodPending ? `方案一：此時段已有審核中申請；如需重新申請，請先取消之前送出的申請` : `方案一：此人已使用${period === 'jul-dec' ? '7–12 月' : '1–6 月'}名額，本次不可再次申請`]);
  if (plan === 'two') checks.push([planTwoApps.length === 0 ? 'ok':'bad', planTwoApps.length === 0 ? '方案二於院方年度內尚未申請' : planTwoPending ? '方案二已有審核中申請；如需重新申請，請先取消之前送出的申請' : '方案二於院方年度內已使用']);
  checks.push([isManager() || now <= deadline ? 'ok':'bad', isManager() ? '主管送件不受截止日限制' : `送件截止：${deadline.getFullYear()}/${deadline.getMonth()+1}/${deadline.getDate()} 23:59`]);
  checks.push([$('#cv1-check').checked ? 'ok':'bad', '已確認不與 CV1 course 衝突']);
  return { valid: checks.every(c=>c[0] === 'ok'), checks, days, deadline };
}
function refreshForm() { const applicantId=sessionUserId(),result = checkRequest(dateInput.value,endInput.value,planInput.value,applicantId); const list = $('#check-list'); list.innerHTML = result.checks.map(([state,text])=>`<li><span class="check-dot ${state}"></span><span>${text}</span></li>`).join(''); if(dateInput.value && endInput.value && result.days > 0) $('#calculation').innerHTML=`<strong>${result.days} 天</strong> 預約區間 ${formatDate(dateInput.value)}–${formatDate(endInput.value)}`; else $('#calculation').innerHTML='<span>請選擇日期以計算長假天數</span>'; if(result.deadline) $('#deadline-copy').textContent = isManager() ? '主管送件不受截止日限制' : `本次申請最晚於 ${result.deadline.getFullYear()}/${result.deadline.getMonth()+1}/${result.deadline.getDate()} 23:59 送出`;
}
function renderMine() { const mine = apps.filter(a=>a.userId===sessionUserId()&&a.status!=='deleted'); const fy = fiscalYear(new Date().toISOString().slice(0,10)); const active = mine.filter(a=>fiscalYear(a.start)===fy && ['pending','approved','lottery'].includes(a.status)); const p1=active.filter(a=>a.plan==='one').length,p2=active.filter(a=>a.plan==='two').length; $('#my-summary').innerHTML=`<article class="summary-card"><span>方案一已申請</span><b>${p1} / 2</b></article><article class="summary-card"><span>方案二已申請</span><b>${p2} / 1</b></article><article class="summary-card"><span>目前院方年度</span><b>${fiscalLabel(fy)}</b></article><article class="summary-card"><span>提示</span><b style="font-size:14px;font-family:inherit">核准以正式班表為準</b></article>`; $('#my-applications').innerHTML=mine.length?mine.map(a=>`<tr><td>${formatDate(a.start)}<br>至 ${formatDate(a.end)}</td><td>${planName(a.plan)}</td><td>${a.days} 天</td><td>${statusTag(a.status)}</td><td>${a.status==='pending'?`<button class="mini-btn danger" data-cancel="${a.id}">取消申請</button>`:'—'}</td></tr>`).join(''):'<tr><td colspan="5">尚無申請資料</td></tr>';
}
function groupSize(app) { return apps.filter(a=>['pending','approved','lottery'].includes(a.status)&&overlaps(a,app)).length; }
function renderDirector() {
  const visibleApps=apps.filter(a=>a.status!=='deleted');
  const active=apps.filter(a=>['pending','lottery'].includes(a.status));
  const approved=apps.filter(a=>a.status==='approved');
  const groups=apps.filter(a=>['pending','lottery'].includes(a.status)&&groupSize(a)>2);
  const uniqueLottery=new Set(groups.map(a=>a.start.slice(0,7))).size;
  $('#pending-count').textContent=active.length;
  $('#approved-count').textContent=approved.length;
  $('#lottery-count').textContent=uniqueLottery;
  $('#confirmed-count').textContent=approved.length;
  $('#director-applications').innerHTML=visibleApps.map(a=>`<tr>
    <td><strong>${a.user}</strong><br><small class="muted">${a.note||'—'}</small></td>
    <td>${formatDate(a.start)}<br>– ${formatDate(a.end)}</td>
    <td>${planName(a.plan)}<br>${a.days} 天</td>
    <td>${groupSize(a)} 人 ${groupSize(a)>2?'<span class="tag lottery">需抽籤</span>':''}</td>
    <td>${statusTag(a.status)}</td>
    <td class="manager-only"><div class="row-actions">${a.status==='pending'||a.status==='lottery'?`<button class="mini-btn" data-action="approve" data-id="${a.id}">核准</button><button class="mini-btn danger" data-action="reject" data-id="${a.id}">駁回</button>`:'—'}</div></td>
    <td class="manager-only"><button class="mini-btn danger" data-action="delete" data-id="${a.id}">刪除</button></td>
  </tr>`).join('');
}

function actualLeaveDays(start, end, application) {
  return daysBetween(start, end, application.marriageLeaveRange || null);
}

function openActualLeaveEditor(application) {
  let modal = $('#actual-leave-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'actual-leave-modal';
    modal.className = 'confirm-modal hidden';
    modal.innerHTML = `<div class="confirm-card actual-leave-card" role="dialog" aria-modal="true" aria-labelledby="actual-leave-title">
      <p class="eyebrow">ACTUAL LEAVE RECORD</p>
      <h2 id="actual-leave-title">編修實際長假</h2>
      <p id="actual-leave-person" class="muted"></p>
      <form id="actual-leave-form" class="actual-leave-form">
        <label>實際開始日期<input id="actual-leave-start" type="date" required /></label>
        <label>實際結束日期<input id="actual-leave-end" type="date" required /></label>
        <div class="actual-leave-days"><span>實際長假天數</span><b id="actual-leave-days">0 天</b></div>
        <p id="actual-leave-error" class="login-error hidden" role="alert"></p>
        <p class="muted">原申請日期會保留在資料庫稽核紀錄；儲存後，主管管理、月曆與歷年長假使用狀況會改以實際日期與天數呈現。</p>
        <div class="confirm-actions"><button id="actual-leave-cancel" class="outline-button" type="button">取消</button><button class="primary-button" type="submit">儲存實際休假</button></div>
      </form>
    </div>`;
    document.body.append(modal);
    const form = $('#actual-leave-form');
    const refreshDays = () => {
      const app = apps.find(item => item.id === modal.dataset.applicationId);
      const start = $('#actual-leave-start').value, end = $('#actual-leave-end').value;
      $('#actual-leave-days').textContent = start && end && end >= start ? `${actualLeaveDays(start, end, app || {})} 天` : '0 天';
    };
    $('#actual-leave-start').addEventListener('input', refreshDays);
    $('#actual-leave-end').addEventListener('input', refreshDays);
    $('#actual-leave-cancel').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', event => { if (event.target === modal) modal.classList.add('hidden'); });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const id = modal.dataset.applicationId, application = apps.find(item => item.id === id);
      const start = $('#actual-leave-start').value, end = $('#actual-leave-end').value;
      const errorBox = $('#actual-leave-error'), today = iso(new Date());
      errorBox.classList.add('hidden');
      if (!application || !start || !end || end < start) {
        errorBox.textContent = '請確認實際起訖日期。';
        errorBox.classList.remove('hidden');
        return;
      }
      if (end >= today) {
        errorBox.textContent = '實際休假結束日期須早於今天，才能完成休後編修。';
        errorBox.classList.remove('hidden');
        return;
      }
      const days = actualLeaveDays(start, end, application);
      if (!confirm(`確認將 ${application.user} 的實際休假更新為 ${formatDate(start)} 至 ${formatDate(end)}，共 ${days} 天？`)) return;
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      try {
        apps = apps.map(item => item.id === id ? {
          ...item,
          requestedStart: item.requestedStart || item.start,
          requestedEnd: item.requestedEnd || item.end,
          requestedDays: item.requestedDays || item.days,
          start,
          end,
          days,
          actualEditedAt: new Date().toISOString(),
          actualEditedBy: activeAccount?.name || '主管'
        } : item);
        await save();
        modal.classList.add('hidden');
        renderAll();
        toast('實際休假已更新，並已同步至資料庫與歷年長假紀錄。');
      } catch (error) {
        errorBox.textContent = error.message || '儲存實際休假失敗。';
        errorBox.classList.remove('hidden');
      } finally {
        submit.disabled = false;
      }
    });
  }
  modal.dataset.applicationId = application.id;
  $('#actual-leave-person').textContent = `${application.user}｜原申請：${formatDate(application.requestedStart || application.start)} 至 ${formatDate(application.requestedEnd || application.end)}`;
  $('#actual-leave-start').value = application.start;
  $('#actual-leave-end').value = application.end;
  $('#actual-leave-days').textContent = `${actualLeaveDays(application.start, application.end, application)} 天`;
  $('#actual-leave-error').classList.add('hidden');
  modal.classList.remove('hidden');
}

document.addEventListener('click', event => {
  const button = event.target.closest?.('[data-edit-actual]');
  if (!button || !isManager()) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const application = apps.find(item => item.id === button.dataset.editActual);
  if (application) openActualLeaveEditor(application);
}, true);

function renderHistory(){const table=$('#history-records');if(!table)return;const profileList=Array.isArray(accounts)?accounts:[],system=apps.filter(a=>a.status==='approved').map(a=>({id:a.id,userId:a.userId,name:a.user,employeeNo:profileList.find(p=>p.uid===a.userId)?.id||'',plan:a.plan,start:a.start,end:a.end,days:a.days,approvedAt:a.approvedAt||'',source:'system'})),records=[...leaveHistory.filter(record=>!record.deleted&&!system.some(item=>item.id===record.id)),...system],visible=isManager()?records:records.filter(record=>record.userId===sessionUserId());table.innerHTML=visible.length?visible.sort((a,b)=>String(b.start||'').localeCompare(String(a.start||''))).map(record=>`<tr><td>${record.name||'未設定'}</td><td>${record.employeeNo||'—'}</td><td>${record.start&&record.end?`${formatDate(record.start)}<br>至 ${formatDate(record.end)}`:'—'}</td><td>${record.plan?planName(record.plan):'—'}</td><td>${record.days||'—'}</td><td>${record.approvedAt?String(record.approvedAt).slice(0,10):'—'}</td></tr>`).join(''):'<tr><td colspan="6">尚無歷年長假紀錄</td></tr>';}
let historySelectedYear=null;
function historySourceRecords(){const profileList=Array.isArray(accounts)?accounts:[],system=apps.filter(app=>app.status==='approved').map(app=>({id:app.id,userId:app.userId,name:app.user,employeeNo:profileList.find(person=>person.uid===app.userId)?.id||'',plan:app.plan,start:app.start,end:app.end,days:app.days,approvedAt:app.approvedAt||'',source:'system'})),records=[...leaveHistory.filter(record=>!record.deleted&&!system.some(item=>item.id===record.id)),...system];return (isManager()?records:records.filter(record=>record.userId===sessionUserId())).filter(record=>record.start&&record.end);}
renderHistory=function(){const view=$('#history-view');if(!view)return;const records=historySourceRecords(),years=[...new Set(records.map(record=>fiscalYear(record.start)))].sort((a,b)=>b-a),year=years.includes(historySelectedYear)?historySelectedYear:(years[0]||fiscalYear(iso(new Date()))),selected=records.filter(record=>fiscalYear(record.start)===year),people=[...new Map(selected.map(record=>[record.userId||record.name,{name:record.name||'未設定',employeeNo:record.employeeNo||accounts.find(account=>account.uid===record.userId)?.id||'—'}])).values()].sort((a,b)=>String(a.name).localeCompare(String(b.name),'zh-Hant')),monthly=Array.from({length:12},(_,month)=>selected.filter(record=>parseDate(record.start).getMonth()===month)),maxMonthly=Math.max(1,...monthly.map(items=>items.length)),halfCell=(person,secondHalf)=>{const entries=selected.filter(record=>record.name===person.name&&(parseDate(record.start).getMonth()>=6)===secondHalf);return entries.length?entries.map(record=>`${formatDate(record.start).slice(5)}–${formatDate(record.end).slice(5)}<small>${record.days||'—'} 天</small>${parseDate(record.start).getMonth()!==parseDate(record.end).getMonth()?'<em>跨月</em>':''}`).join('<br>'):'<span class="muted">—</span>';};view.innerHTML=`<div class="section-heading page-heading"><div><p class="eyebrow">LONG-LEAVE HISTORY</p><h2>歷年長假使用狀況</h2><p>依院方年度呈現每人 7–12 月與 1–6 月的使用情形；核准資料由 Firebase 自動同步。</p></div></div><section class="history-toolbar"><label>院方年度<select id="history-year">${years.length?years.map(item=>`<option value="${item}" ${item===year?'selected':''}>${fiscalLabel(item)}</option>`).join(''):`<option value="${year}">${fiscalLabel(year)}</option>`}</select></label><span>統計依休假開始月計算；跨月申請會以「跨月」標示。</span></section><div class="history-metrics"><article><span>使用人次</span><b>${selected.length}</b></article><article><span>使用天數</span><b>${selected.reduce((sum,record)=>sum+Number(record.days||0),0)}</b></article><article><span>使用人員</span><b>${people.length}</b></article></div><section class="history-chart-card"><div><p class="eyebrow">MONTHLY USAGE</p><h3>${fiscalLabel(year)} 每月長假使用人次</h3></div><div class="history-bars">${monthly.map((items,month)=>`<div class="history-bar"><strong>${items.length}</strong><i style="height:${Math.max(8,Math.round(items.length/maxMonthly*100))}%"></i><span>${month+1}月</span></div>`).join('')}</div></section><section class="card table-card history-grid-card"><table><thead><tr><th>人員</th><th>員工編號</th><th>7–12 月</th><th>1–6 月</th><th>年度天數</th></tr></thead><tbody>${people.length?people.map(person=>`<tr><td><strong>${person.name}</strong></td><td>${person.employeeNo}</td><td class="history-half">${halfCell(person,true)}</td><td class="history-half">${halfCell(person,false)}</td><td>${selected.filter(record=>record.name===person.name).reduce((sum,record)=>sum+Number(record.days||0),0)} 天</td></tr>`).join(''):'<tr><td colspan="5">本年度尚無核准的長假紀錄</td></tr>'}</tbody></table></section>`;$('#history-year')?.addEventListener('change',event=>{historySelectedYear=Number(event.target.value);renderHistory();});};
function renderAll(){renderMine();renderHistory();enrichMyTable();renderDirector();refreshForm();if($('#calendar-grid')&&calendarCursor)renderCalendar();if($('#account-list')&&Array.isArray(accounts))renderAccounts();if(typeof applyPermissions==='function')applyPermissions();}
function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800)}

/* 歷年長假：年度總覽、篩選與人員矩陣（以 Firebase 核准紀錄即時產生） */
let historySelectedPerson='all',historySelectedRole='all',historySelectedPlan='all';
const historyRoleRank={'技術主任':0,'麻醉專科護理師':1,'麻醉訓練專科護理師':2,'護理師':3,'事務員':4,'助理員':5,'服務員':6};
historySourceRecords=function(){const profileList=Array.isArray(accounts)?accounts:[],system=apps.filter(app=>app.status==='approved').map(app=>({id:app.id,userId:app.userId,name:app.user,employeeNo:profileList.find(person=>person.uid===app.userId)?.id||'',plan:app.plan,start:app.start,end:app.end,days:app.days,approvedAt:app.approvedAt||'',marriageLeave:app.marriageLeave||false,source:'system'})),records=[...leaveHistory.filter(record=>!record.deleted&&!system.some(item=>item.id===record.id)),...system];return (isManager()?records:records.filter(record=>record.userId===sessionUserId())).filter(record=>record.start&&record.end);};
function historyPersonKey(record){return record.userId||record.employeeNo||record.name||record.id}function historyInfo(record){const account=(accounts||[]).find(person=>person.uid===record.userId)||{};return{key:historyPersonKey(record),name:record.name||account.name||'未設定',employeeNo:record.employeeNo||account.id||'—',role:account.jobTitle||record.role||'未設定',startDate:account.startDate||''}}function historyFormatDate(value){return value?String(value).replaceAll('-','/'):'—'}function historyEscape(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
renderHistory=function(){const view=$('#history-view');if(!view)return;const records=historySourceRecords(),years=[...new Set(records.map(record=>fiscalYear(record.start)))].sort((a,b)=>b-a),year=years.includes(historySelectedYear)?historySelectedYear:(years[0]||fiscalYear(iso(new Date()))),annualRecords=records.filter(record=>fiscalYear(record.start)===year),allPeople=new Map();(isManager()?accounts.filter(account=>account.employmentStatus!=='deleted'):accounts.filter(account=>account.uid===sessionUserId())).forEach(account=>allPeople.set(account.uid||account.id,{key:account.uid||account.id,name:account.name||'未設定',employeeNo:account.id||'—',role:account.jobTitle||'未設定',startDate:account.startDate||''}));annualRecords.forEach(record=>{const person=historyInfo(record);if(!allPeople.has(person.key))allPeople.set(person.key,person)});const people=[...allPeople.values()].sort((a,b)=>(historyRoleRank[a.role]??99)-(historyRoleRank[b.role]??99)||String(a.startDate||'9999').localeCompare(String(b.startDate||'9999'))||a.name.localeCompare(b.name,'zh-Hant')),roles=[...new Set(people.map(person=>person.role).filter(Boolean))].sort((a,b)=>(historyRoleRank[a]??99)-(historyRoleRank[b]??99)||a.localeCompare(b,'zh-Hant'));if(!people.some(person=>person.key===historySelectedPerson))historySelectedPerson='all';if(!roles.includes(historySelectedRole))historySelectedRole='all';const visiblePeople=people.filter(person=>(historySelectedPerson==='all'||person.key===historySelectedPerson)&&(historySelectedRole==='all'||person.role===historySelectedRole)),visibleKeys=new Set(visiblePeople.map(person=>person.key)),selected=annualRecords.filter(record=>visibleKeys.has(historyPersonKey(record))&&(historySelectedPlan==='all'||record.plan===historySelectedPlan)),planOne=selected.filter(record=>String(record.plan).includes('一')).length,planTwo=selected.filter(record=>String(record.plan).includes('二')).length,usedPeople=new Set(selected.map(historyPersonKey)),monthly=Array.from({length:12},(_,month)=>selected.filter(record=>parseDate(record.start).getMonth()===month)),maxMonthly=Math.max(1,...monthly.map(items=>items.length)),cell=(person,secondHalf)=>{const entries=selected.filter(record=>historyPersonKey(record)===person.key&&((parseDate(record.start).getMonth()>=6)===secondHalf));if(!entries.length)return '<span class="history-empty">—</span>';return entries.map(record=>{const cross=parseDate(record.start).getMonth()!==parseDate(record.end).getMonth(),plan=String(record.plan).includes('二')?'plan-two':'plan-one';return `<div class="history-entry ${plan}"><b>${historyEscape(record.plan||'方案')}</b><span>${historyFormatDate(record.start)}–${historyFormatDate(record.end)}（${record.days||'—'}天）</span>${cross?'<em class="history-cross">跨月</em>':''}${record.marriageLeave?'<em class="history-marriage">含婚假</em>':''}</div>`}).join('')},detailRows=[...selected].sort((a,b)=>String(a.start).localeCompare(String(b.start))).map(record=>{const person=historyInfo(record);return `<tr><td>${historyEscape(person.name)}</td><td>${historyEscape(person.employeeNo)}</td><td>${historyEscape(person.role)}</td><td>${historyEscape(record.plan||'—')}</td><td>${historyFormatDate(record.start)} 至 ${historyFormatDate(record.end)}</td><td>${record.days||'—'}</td><td>${record.marriageLeave?'含婚假':'—'}</td><td>${historyFormatDate(record.approvedAt)}</td></tr>`}).join('')||'<tr><td colspan="8" class="empty-row">此篩選條件尚無核准紀錄</td></tr>';view.innerHTML=`<div class="history-toolbar history-filters"><div><p class="eyebrow">LONG-LEAVE HISTORY</p><h2>${year} 年度長假使用總覽</h2><span>院方年度：${year} 年 7 月至 ${year+1} 年 6 月；核准後自動同步。</span></div><div class="history-filter-grid"><label>院方年度<select id="history-year">${years.length?years.map(item=>`<option value="${item}" ${item===year?'selected':''}>${item} 年度</option>`).join(''):`<option value="${year}">${year} 年度</option>`}</select></label><label>人員<select id="history-person"><option value="all">全部人員</option>${people.map(person=>`<option value="${historyEscape(person.key)}" ${person.key===historySelectedPerson?'selected':''}>${historyEscape(person.name)}（${historyEscape(person.employeeNo)}）</option>`).join('')}</select></label><label>職稱<select id="history-role"><option value="all">全部職稱</option>${roles.map(role=>`<option value="${historyEscape(role)}" ${role===historySelectedRole?'selected':''}>${historyEscape(role)}</option>`).join('')}</select></label><label>方案<select id="history-plan"><option value="all">全部方案</option><option value="方案一" ${historySelectedPlan==='方案一'?'selected':''}>方案一</option><option value="方案二" ${historySelectedPlan==='方案二'?'selected':''}>方案二</option></select></label></div></div><section class="history-metrics history-metrics-wide"><article><span>核准梯次</span><b>${selected.length}</b></article><article><span>長假總天數</span><b>${selected.reduce((total,record)=>total+(Number(record.days)||0),0)}</b></article><article><span>方案一</span><b>${planOne}</b></article><article><span>方案二</span><b>${planTwo}</b></article><article><span>尚未使用人員</span><b>${visiblePeople.length-usedPeople.size}</b></article></section><section class="history-chart-card"><div><p class="eyebrow">MONTHLY VIEW</p><h3>月份使用梯次</h3><span>柱狀高度代表該月開始的核准長假；「跨月」表示結束日在其他月份。</span></div><div class="history-bars">${monthly.map((items,month)=>{const cross=items.filter(record=>parseDate(record.start).getMonth()!==parseDate(record.end).getMonth()).length;return `<div class="history-bar"><strong>${items.length}</strong><i style="height:${Math.max(8,items.length/maxMonthly*100)}%"></i><span>${month+1}月${cross?`・跨${cross}`:''}</span></div>`}).join('')}</div></section><section class="history-grid-card"><div class="history-section-title"><div><p class="eyebrow">PERSON MATRIX</p><h3>人員年度使用矩陣</h3></div><span>淺綠：方案一｜深綠：方案二｜標籤：跨月／含婚假</span></div><div class="history-table-wrap"><table class="history-matrix"><thead><tr><th>人員</th><th>員工編號</th><th>職稱</th><th>7–12 月</th><th>1–6 月</th><th>年度總天數</th><th>使用狀態</th></tr></thead><tbody>${visiblePeople.map(person=>{const personRecords=selected.filter(record=>historyPersonKey(record)===person.key);return `<tr><td><b>${historyEscape(person.name)}</b></td><td>${historyEscape(person.employeeNo)}</td><td>${historyEscape(person.role)}</td><td>${cell(person,true)}</td><td>${cell(person,false)}</td><td>${personRecords.reduce((total,record)=>total+(Number(record.days)||0),0)||'—'}</td><td><span class="history-status ${personRecords.length?'used':'unused'}">${personRecords.length?'已使用':'未使用'}</span></td></tr>`}).join('')||'<tr><td colspan="7" class="empty-row">此篩選條件沒有符合的人員</td></tr>'}</tbody></table></div></section><details class="data-disclosure history-detail"><summary>展開核准長假明細（${selected.length} 筆）</summary><div class="history-table-wrap"><table><thead><tr><th>人員</th><th>員工編號</th><th>職稱</th><th>方案</th><th>日期</th><th>天數</th><th>備註</th><th>核准日</th></tr></thead><tbody>${detailRows}</tbody></table></div></details>`;const bind=(selector,apply,coerce=value=>value)=>$(selector)?.addEventListener('change',event=>{apply(coerce(event.target.value));renderHistory()});bind('#history-year',value=>historySelectedYear=value,Number);bind('#history-person',value=>historySelectedPerson=value);bind('#history-role',value=>historySelectedRole=value);bind('#history-plan',value=>historySelectedPlan=value)};
if($('#history-view'))renderHistory();
function showView(view){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));$(`#${view}-view`).classList.add('active');document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));$('#page-title').textContent=({apply:'提出長假申請',mine:'我的長假申請',director:'審查狀態',rules:'規範與設定',calendar:'預約狀態',history:'歷年長假使用狀況',access:'帳號與資料串接'})[view];renderAll();}
document.querySelectorAll('.nav-link').forEach(btn=>btn.addEventListener('click',()=>showView(btn.dataset.view)));document.querySelector('[data-view-target]').addEventListener('click',()=>showView('apply'));[dateInput,endInput,planInput,$('#cv1-check')].forEach(el=>el.addEventListener('change',refreshForm));dateInput.addEventListener('change',()=>{endInput.min=dateInput.value||bookingStart;if(endInput.value&&endInput.value<dateInput.value)endInput.value=dateInput.value;refreshForm();});
$('#cv-course-link').addEventListener('click',e=>{e.preventDefault();openCourseSchedule();});
$('#leave-form').addEventListener('submit',e=>{e.preventDefault();const alert=$('#form-alert'),userId=sessionUserId(),userName=sessionUserName(),r=checkRequest(dateInput.value,endInput.value,planInput.value,userId);if(!r.valid||endInput.value<dateInput.value){alert.textContent='尚有規則未符合，請完成檢查後再送出。';alert.classList.remove('hidden');return;}alert.classList.add('hidden');apps.push({id:`a${Date.now()}`,user:userName,userId,applicantId:userId,plan:planInput.value,start:dateInput.value,end:endInput.value,days:r.days,status:'pending',submittedAt:new Date().toLocaleDateString('zh-TW'),note:$('#note').value.trim()});save();e.target.reset();refreshForm();toast(`已送出 ${userName} 的預約申請。`);showView(isManager()?'director':'mine');});
document.addEventListener('click',e=>{const cancel=e.target.dataset.cancel;if(cancel){apps=apps.map(a=>a.id===cancel?{...a,status:'cancelled'}:a);save();renderAll();toast('申請已取消，名額將不再列入抽籤。')}const action=e.target.dataset.action,id=e.target.dataset.id;if(action){apps=apps.map(a=>a.id===id?{...a,status:action==='approve'?'approved':'rejected'}:a);save();renderAll();toast(action==='approve'?'已核准並留下稽核紀錄。':'已駁回申請並通知申請人。');}});
$('#run-lottery').addEventListener('click',()=>{const candidates=apps.filter(a=>a.status==='pending');const crowded=candidates.filter(a=>groupSize(a)>2);if(!crowded.length){toast('目前沒有超過兩人的梯次，無須抽籤。');return;}const group=crowded.sort(()=>Math.random()-.5);const winners=new Set(group.slice(0,2).map(a=>a.id));apps=apps.map(a=>winners.has(a.id)?{...a,status:'approved',note:(a.note?'': '')+'（抽籤中籤）'}:group.some(g=>g.id===a.id)?{...a,status:'rejected',note:(a.note?'': '')+'（抽籤未中）'}:a);save();renderAll();toast('已完成示範抽籤；正式版將記錄抽籤批次與結果。');});
$('#reset-demo').addEventListener('click',()=>{apps=structuredClone(sampleApplications);save();renderAll();toast('已重設為示範資料。')});
const today = new Date(); const defaultStart = bookingStartDate(); const defaultEnd=addDays(defaultStart,6); dateInput.value=iso(defaultStart);endInput.value=iso(defaultEnd);endInput.min=dateInput.value; $('#fiscal-year-label').textContent=fiscalLabel(fiscalYear(dateInput.value));renderAll();

// Extension points for calendar, account, course, and personnel integrations.
var calendarCursor = new Date(today.getFullYear(), today.getMonth(), 1);
var calendarMode = 'month';
var activeAccount = null;
function sessionUserId(){return activeAccount?.uid||({staff:'u1',lin:'u2',chen:'u3',zhang:'u4',director:'m1'})[activeAccount?.id]||currentUser.id;}
function sessionUserName(){return activeAccount?.name||currentUser.name;}
const accountsKey = 'anesthesia-long-leave-accounts';
var accounts = JSON.parse(localStorage.getItem(accountsKey) || 'null') || [];
setTimeout(renderAll, 0);
const people = [
  { name:'王小美', id:'A001', employed:'2025/03/01', status:'試用期已滿', role:'麻醉專師' },
  { name:'林安琪', id:'A002', employed:'2024/08/15', status:'正式人員', role:'麻醉專師' },
  { name:'陳怡君', id:'A003', employed:'2023/05/01', status:'正式人員', role:'麻醉專師' },
  { name:'李主任', id:'M001', employed:'2018/07/01', status:'正式人員', role:'技術主任' }
];
function renderAccounts(){ const list=$('#account-list'); if(!list)return; list.innerHTML=accounts.map(a=>`<div class="account-row"><button class="account-select" type="button" data-edit-employee="${a.uid}" ${isManager()?'':'disabled'}><strong>${a.name}</strong> <small>${a.id}</small><br><small>${a.jobTitle||a.roleText||a.role}</small></button><select class="employment-status" data-employee-status="${a.uid}" ${isManager()?'':'disabled'}><option ${a.employmentStatus==='在職'?'selected':''}>在職</option><option ${a.employmentStatus==='育嬰留停'?'selected':''}>育嬰留停</option><option ${a.employmentStatus==='留職停薪'?'selected':''}>留職停薪</option><option ${a.employmentStatus==='離職'?'selected':''}>離職</option></select></div>`).join(''); }
document.addEventListener('change',async e=>{const uid=e.target.dataset.employeeStatus;if(!uid)return;if(!isManager()){toast('只有主管可變更人員狀態。');return;}try{await window.firebaseBackend.updateEmploymentStatus(uid,e.target.value);await loadFirebaseData();toast('人員狀態已同步更新。');}catch(error){toast(error.message||'人員狀態更新失敗。');}});
renderAccounts=function(){const list=$('#account-list');if(!list)return;const visible=accounts.filter(account=>account.employmentStatus!=='deleted');list.innerHTML=visible.length?visible.map(account=>{const canDelete=isManager()&&account.uid!==activeAccount?.uid;return `<div class="account-row"><button class="account-select" type="button" data-edit-employee="${account.uid}" ${isManager()?'':'disabled'}><strong>${account.name}</strong> <small>${account.id}</small><br><small>${account.jobTitle||account.roleText||account.role}</small></button><select class="employment-status" data-employee-status="${account.uid}" ${isManager()?'':'disabled'}><option ${account.employmentStatus==='在職'?'selected':''}>在職</option><option ${account.employmentStatus==='育嬰留停'?'selected':''}>育嬰留停</option><option ${account.employmentStatus==='留職停薪'?'selected':''}>留職停薪</option><option ${account.employmentStatus==='離職'?'selected':''}>離職</option></select>${isManager()?`<button class="mini-btn danger account-delete" type="button" data-remove-employee="${account.uid}" ${canDelete?'':'disabled'}>${canDelete?'刪除人員':'目前登入帳號'}</button>`:''}</div>`;}).join(''):'<p class="muted">目前沒有可顯示的人員帳號。</p>';};
const accountRoleOrder={技術主任:0,系統管理者:1,麻醉專科護理師:2,麻醉訓練專科護理師:3,護理師:4,事務員:5,助理員:6,服務員:7};const renderAccountsUnsorted=renderAccounts;renderAccounts=function(){accounts.sort((a,b)=>{const roleA=accountRoleOrder[a.jobTitle]??99,roleB=accountRoleOrder[b.jobTitle]??99;if(roleA!==roleB)return roleA-roleB;const dateA=a.employedAt||'9999-12-31',dateB=b.employedAt||'9999-12-31';if(dateA!==dateB)return String(dateA).localeCompare(String(dateB));return String(a.name||'').localeCompare(String(b.name||''),'zh-Hant');});renderAccountsUnsorted();};
const renderAccountsWithSorting=renderAccounts;renderAccounts=function(){renderAccountsWithSorting();document.querySelectorAll('#account-list [data-edit-employee]').forEach(button=>{const account=accounts.find(item=>item.uid===button.dataset.editEmployee);if(!account)return;const date=account.employedAt?formatDate(account.employedAt):'未設定';button.insertAdjacentHTML('beforeend',`<br><small class="employment-date">到職日：${date}</small>`);});};
document.addEventListener('click',async event=>{const button=event.target.closest('[data-remove-employee]');if(!button)return;if(!isManager()){toast('只有主管可刪除人員。');return;}const uid=button.dataset.removeEmployee,account=accounts.find(item=>item.uid===uid);if(!account||uid===activeAccount?.uid){toast('無法刪除目前登入的主管帳號。');return;}if(!window.confirm(`確定刪除「${account.name}（${account.id}）」？帳號將停用並自人員清單移除，既有長假紀錄會保留。`))return;try{await window.firebaseBackend.removeEmployee(uid);await loadFirebaseData();toast(`${account.name} 已刪除；既有長假紀錄已保留。`);}catch(error){toast(error.message||'刪除人員失敗。');}});
function enrichMyTable(){const rows=document.querySelectorAll('#my-applications tr'),mine=apps.filter(a=>a.userId===sessionUserId());rows.forEach((row,index)=>{const app=mine[index];if(app&&row.children.length===5){const cell=document.createElement('td');cell.textContent=app.submittedAt||'系統建檔';row.insertBefore(cell,row.children[0]);}});}
function isManager(){return !!activeAccount&&['技術主任','系統管理者','director','admin'].includes(activeAccount.role);}
function enrichReviewTable(manager){const table=$('#review-table');if(!table)return;table.classList.toggle('staff-review',!manager);const visibleApps=apps.filter(app=>app.status!=='deleted');document.querySelectorAll('#director-applications tr').forEach((row,index)=>{const app=visibleApps[index];if(!app)return;const status=row.children[4],canEditActual=app.status==='approved'&&app.end<iso(new Date());status.innerHTML=`${statusTag(app.status)}${app.checkPassed===false?'<br><span class="tag rejected">未檢核通過</span>':''}${app.approvedAt?`<br><small class="muted">核准日：${app.approvedAt}</small>`:''}${app.actualEditedAt?'<br><small class="muted">實際休假已編修</small>':''}`;if(manager&&row.children[5])row.children[5].innerHTML=`<div class="row-actions"><button class="mini-btn" data-action="approve" data-id="${app.id}">核准</button><button class="mini-btn danger" data-action="reject" data-id="${app.id}">駁回</button><button class="mini-btn" data-action="pending" data-id="${app.id}">改待審</button>${canEditActual?`<button class="mini-btn" data-edit-actual="${app.id}">編修實際休假</button>`:''}</div>`;});}
function applyPermissions(){const manager=isManager(),access=$('#access-nav'),login=$('#session-login'),logout=$('#session-logout'),reviewNav=$('#review-nav'),heading=$('#review-heading'),avatar=$('#session-avatar'),name=$('#session-name'),role=$('#session-role');if(access)access.style.display=manager?'':'none';document.querySelectorAll('.manager-only').forEach(el=>{if(!manager){el.style.display='none';return;}el.style.display=el.tagName==='TH'?'table-cell':el.tagName==='BUTTON'?'inline-block':'block';});if(reviewNav){reviewNav.style.display=manager?'':'none';reviewNav.innerHTML='<span>◫</span>主任管理';}if(heading)heading.textContent=manager?'主任管理':'審查狀態';if($('#director-view').classList.contains('active'))$('#page-title').textContent=manager?'主任管理':'審查狀態';if(login)login.classList.toggle('hidden',!!activeAccount);if(logout)logout.classList.toggle('hidden',!activeAccount);if(activeAccount){if(avatar)avatar.textContent=activeAccount.name.slice(0,1);if(name)name.textContent=activeAccount.name;if(role)role.textContent=activeAccount.jobTitle||activeAccount.roleText||activeAccount.role;}enrichReviewTable(manager);}
function eventFor(day){ return apps.filter(a=>['pending','approved','lottery'].includes(a.status)&&a.start<=day&&a.end>=day); }
function calendarTracks(monthStart,monthEnd){const visible=apps.filter(a=>['pending','approved','lottery'].includes(a.status)&&a.start<=monthEnd&&a.end>=monthStart).sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end)||String(a.user).localeCompare(String(b.user))),tracks=[],lanes=new Map();visible.forEach(event=>{let lane=tracks.findIndex(last=>last.end<event.start);if(lane<0)lane=tracks.length;tracks[lane]=event;lanes.set(event,lane);});return lanes;}
function renderMonth(year,month,compact=false){ const first=new Date(year,month,1), days=new Date(year,month+1,0).getDate(), offset=first.getDay(),monthStart=`${year}-${String(month+1).padStart(2,'0')}-01`,monthEnd=`${year}-${String(month+1).padStart(2,'0')}-${String(days).padStart(2,'0')}`,personKey=a=>a.user||a.userId||'未設定',people=[...new Set(apps.filter(a=>['pending','approved','lottery'].includes(a.status)&&a.start<=monthEnd&&a.end>=monthStart).map(personKey))].sort(),toneFor=e=>`person-tone-${people.indexOf(personKey(e))%5}`,lanes=calendarTracks(monthStart,monthEnd); let html=compact?'':'<div class="calendar-weekday">日</div><div class="calendar-weekday">一</div><div class="calendar-weekday">二</div><div class="calendar-weekday">三</div><div class="calendar-weekday">四</div><div class="calendar-weekday">五</div><div class="calendar-weekday">六</div>'; for(let i=0;i<offset;i++)html+=compact?'<span></span>':'<div class="calendar-day muted-day"></div>'; for(let d=1;d<=days;d++){const day=`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,events=eventFor(day).sort((a,b)=>lanes.get(a)-lanes.get(b)),leadEvent=events[0]; if(compact){html+=`<span class="${leadEvent?`has-event ${leadEvent.status} ${toneFor(leadEvent)}`:''}">${d}</span>`;}else{const laneCount=events.length?Math.max(...events.map(e=>lanes.get(e)))+1:0;html+=`<div class="calendar-day"><b>${d}</b><div class="calendar-event-lanes">${Array.from({length:laneCount},(_,lane)=>{const event=events.find(e=>lanes.get(e)===lane);return event?`<span class="calendar-event ${event.status} ${toneFor(event)}"><span class="calendar-event-name">${String(event.user||'').slice(0,3)}</span><span class="calendar-event-status"> · ${statusName(event.status)}</span></span>`:'<span class="calendar-event-placeholder"></span>';}).join('')}</div></div>`;}} return html; }
function renderCalendar(){ const grid=$('#calendar-grid'),title=$('#calendar-title'); if(!grid||!title)return; const y=calendarCursor.getFullYear(),m=calendarCursor.getMonth(); if(calendarMode==='month'){grid.classList.remove('year');title.textContent=`${y} 年 ${m+1} 月預約狀態`;grid.innerHTML=renderMonth(y,m);}else{grid.classList.add('year');title.textContent=`${y} 年全年預約狀態`;grid.innerHTML=Array.from({length:12},(_,i)=>`<article class="year-month"><h4>${i+1} 月</h4><div class="mini-calendar">${renderMonth(y,i,true)}</div></article>`).join('');}}
$('#calendar-prev').addEventListener('click',()=>{calendarCursor.setMonth(calendarCursor.getMonth()+(calendarMode==='month'?-1:-12));renderCalendar();});
$('#calendar-next').addEventListener('click',()=>{calendarCursor.setMonth(calendarCursor.getMonth()+(calendarMode==='month'?1:12));renderCalendar();});
$('#calendar-mode').addEventListener('change',e=>{calendarMode=e.target.value;renderCalendar();});
document.querySelectorAll('[data-title]').forEach(btn=>btn.addEventListener('click',()=>{$('#page-title').textContent=btn.dataset.title;}));
async function loadFirebaseData(){const data=await window.firebaseBackend.loadData();apps=data.applications;accounts=data.accounts;if(activeAccount){const refreshed=accounts.find(account=>account.uid===activeAccount.uid);if(refreshed)activeAccount=refreshed;}leaveHistory=data.leaveHistory||[];hospitalCalendars=data.hospitalCalendars||hospitalCalendars;hospitalCalendar115=hospitalCalendars[115]||hospitalCalendars['115']||hospitalCalendar115;people.splice(0,people.length,...data.accounts.map(a=>({name:a.name,id:a.id,employed:a.employedAt||'未設定',status:a.active?'啟用':'停用',role:a.jobTitle||a.roleText})));const managerPeople=$('#manager-person');if(managerPeople){const requestableRoles=new Set(['staff','director','admin','cvLeader']);managerPeople.innerHTML=data.accounts.filter(a=>a.active&&requestableRoles.has(a.role)).sort((a,b)=>String(a.jobTitle||'').localeCompare(String(b.jobTitle||''),'zh-Hant')||String(a.name||'').localeCompare(String(b.name||''),'zh-Hant')).map(a=>`<option value="${a.uid}">${a.name}（${a.id}）${a.jobTitle?`・${a.jobTitle}`:''}</option>`).join('')||'<option value="">請先建立人員帳號</option>';}const courseStatus=$('#course-file-status'),course=Object.values(data.courseSchedules||{}).sort((a,b)=>String(b.uploadedAt||'').localeCompare(String(a.uploadedAt||'')))[0];if(courseStatus&&course?.uploadedAt){const uploadedAt=new Intl.DateTimeFormat('zh-TW',{dateStyle:'medium',timeStyle:'short',hour12:false}).format(new Date(course.uploadedAt));courseStatus.textContent=`完成：${course.year} 年度 CV course 班表已同步（${course.sheets?.length||0} 個工作表）。上傳日期：${uploadedAt}`;}renderAll();document.dispatchEvent(new Event('hospital-calendars-updated'));}
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();const id=$('#login-id').value.trim(),pw=$('#login-password').value,errorBox=$('#login-error'),showError=message=>{errorBox.textContent=message;errorBox.classList.remove('hidden');};errorBox.classList.add('hidden');if(!window.firebaseBackend?.enabled){showError('系統正在連線，請稍後再試。');return;}try{activeAccount=await window.firebaseBackend.login(id,pw);await loadFirebaseData();$('#login-panel').classList.add('hidden');renderAll();toast(`已以${activeAccount.roleText||activeAccount.role}身分登入。`);}catch(error){activeAccount=null;const message=error.code==='auth/invalid-credential'?'登入失敗：員工編號／Email 或密碼不正確。':error.code==='auth/user-disabled'?'登入失敗：此帳號已停用，請聯絡主管。':(error.message||'登入失敗，請稍後再試。');showError(message);}});
['#login-id','#login-password'].forEach(selector=>$(selector).addEventListener('input',()=>$('#login-error').classList.add('hidden')));
$('#toggle-login-password').addEventListener('click',event=>{event.preventDefault();event.stopPropagation();const input=$('#login-password'),button=$('#toggle-login-password'),visible=input.type==='text';input.type=visible?'password':'text';button.classList.toggle('is-visible',!visible);button.textContent=visible?'🌷':'🌸';button.setAttribute('aria-pressed',String(!visible));button.setAttribute('aria-label',visible?'顯示密碼':'隱藏密碼');button.title=visible?'顯示密碼':'隱藏密碼';input.focus();});
$('#change-password-form')?.addEventListener('submit',async event=>{
  event.preventDefault();
  const password=$('#new-password').value,confirmation=$('#confirm-new-password').value,errorBox=$('#change-password-error');
  const showError=message=>{errorBox.textContent=message;errorBox.classList.remove('hidden');};
  errorBox.classList.add('hidden');
  if(password.length<6){showError('新密碼至少需要 6 個字元。');return;}
  if(password!==confirmation){showError('兩次輸入的新密碼不一致。');return;}
  try{
    await window.firebaseBackend.changeOwnPassword(password);
    const employeeNo=activeAccount?.id||'';
    event.target.reset();
    // Firebase has deliberately signed the employee out after the password
    // update.  Return to a clean login state so the new password is tested
    // immediately instead of leaving an old session visible on screen.
    activeAccount=null;
    $('#login-id').value=employeeNo;
    $('#login-password').value='';
    $('#login-panel').classList.remove('hidden');
    showView('apply');
    toast('密碼已更新，請以新密碼重新登入。');
  }catch(error){
    showError(error.code==='auth/requires-recent-login'?'為保障帳號安全，請先登出再以目前密碼重新登入後修改。':(error.message||'密碼修改失敗，請稍後再試。'));
  }
});
$('#session-login').addEventListener('click',()=>{$('#login-panel').classList.remove('hidden');});
$('#session-logout').addEventListener('click',async()=>{try{await window.firebaseBackend?.logout();}catch(error){console.error(error)}activeAccount=null;$('#login-password').value='';$('#login-panel').classList.remove('hidden');showView('apply');renderAll();toast('您已登出系統。');});
$('#account-form').addEventListener('submit',async e=>{e.preventDefault();if(!isManager()){toast('只有技術主任或系統管理者可建立人員帳號，請先以主管帳號登入。');return;}const name=$('#account-name').value.trim(),id=$('#account-id').value.trim(),jobTitle=$('#account-role').value,password=$('#account-password').value,employedAt=$('#account-employed-at')?.value;if(!employedAt){toast('請輸入到職日期。');return;}if(accounts.some(a=>a.id===id)){toast('此員工編號已存在。');return;}try{await window.firebaseBackend.createEmployee({name,employeeNo:id,jobTitle,password,employedAt});await loadFirebaseData();e.target.reset();toast('帳號已建立，可用員工編號與個人密碼登入。');}catch(error){toast(error.message||'建立帳號失敗。');}});
$('#course-file').addEventListener('change',e=>{const file=e.target.files[0];$('#course-file-status').textContent=file?`已選擇：${file.name}（原型僅預覽，尚未上傳至資料庫）`:'尚未選擇檔案';});
$('#person-search').addEventListener('input',e=>{const term=e.target.value.trim().toLowerCase(),out=$('#person-results');if(!term){out.innerHTML='<p class="muted">可查詢任職日、試用狀態、長假紀錄與權限。</p>';return;}const found=people.filter(p=>`${p.name}${p.id}`.toLowerCase().includes(term));out.innerHTML=found.length?found.map(p=>`<div class="person-match"><strong>${p.name}</strong>（${p.id}）<br>${p.role} · 任職 ${p.employed} · ${p.status}</div>`).join(''):'<p class="muted">查無符合的人員。</p>';});
document.addEventListener('click',e=>{const action=e.target.dataset.action,id=e.target.dataset.id;if(!action||!id||!isManager())return;apps=apps.map(a=>a.id===id?{...a,status:action==='approve'?'approved':action==='reject'?'rejected':'pending',approvedAt:action==='approve'?new Date().toLocaleDateString('zh-TW'):null}:a);save();renderAll();toast(action==='approve'?'已核准並記錄核准日期。':action==='reject'?'已駁回申請。':'已改回待審狀態。');});
$('#run-lottery').addEventListener('click',()=>{if(!isManager())return;apps=apps.map(a=>a.status==='approved'&&!a.approvedAt?{...a,approvedAt:new Date().toLocaleDateString('zh-TW')}:a);save();renderAll();});
var pendingManagerRequest = null;
$('#manager-request-form').addEventListener('submit',e=>{e.preventDefault();if(!isManager())return;const personId=$('#manager-person').value,person={u2:'林安琪',u3:'陳怡君',u4:'張雅雯'}[personId],start=$('#manager-start').value,end=$('#manager-end').value,plan=$('#manager-plan').value,days=start&&end?daysBetween(start,end):0,fy=start?fiscalYear(start):null,period=start&&parseDate(start).getMonth()>=6?'7–12 月':'1–6 月',reasons=[];if(!start||!end||end<start)reasons.push('結束日期不得早於開始日期。');if(!(plan==='one'?days>=5&&days<=9:days>=10&&days<=18))reasons.push(`${planName(plan)}天數需為 ${plan==='one'?'5–9':'10–18'} 天。`);const existing=fy?apps.filter(a=>a.userId===personId&&fiscalYear(a.start)===fy&&['pending','lottery','approved'].includes(a.status)):[];const otherPlan=existing.find(a=>a.plan!==plan),samePlan=existing.filter(a=>a.plan===plan);if(otherPlan)reasons.push(`此人本院方年度已申請${planName(otherPlan.plan)}，不可混用方案。`);if(plan==='one'&&samePlan.some(a=>(parseDate(a.start).getMonth()>=6?'7–12 月':'1–6 月')===period))reasons.push(`此人已申請方案一的${period}場次，不可重複申請。`);if(plan==='two'&&samePlan.length)reasons.push('此人本院方年度已申請方案二，不可重複申請。');const valid=reasons.length===0;pendingManagerRequest={personId,person,start,end,plan,days,checkPassed:valid,checkReasons:reasons};const history=existing.length?existing.map(a=>`${formatDate(a.start)}–${formatDate(a.end)}／${planName(a.plan)}／${statusName(a.status)}`).join('<br>'):'無同院方年度既有申請';$('#manager-confirm-summary').innerHTML=`<strong class="${valid?'result-pass':'result-fail'}">檢核${valid?'通過':'未通過'}</strong><br>申請人：${person}<br>方案：${planName(plan)}（${days} 天）<br>日期：${start&&end?`${formatDate(start)} 至 ${formatDate(end)}`:'尚未完整填寫'}<br>送件者：${activeAccount.name}<hr><strong>既有申請比對</strong><br>${history}<hr><strong>${valid?'檢核結果：符合規範':'未通過原因'}</strong><br>${valid?'可送出申請。':reasons.map(r=>`• ${r}`).join('<br>')}`;$('#manager-confirm').disabled=false;$('#manager-confirm').textContent='確認';$('#manager-confirm-modal').classList.remove('hidden');});
$('#manager-cancel').addEventListener('click',()=>{$('#manager-confirm-modal').classList.add('hidden');pendingManagerRequest=null;});
$('#manager-confirm').addEventListener('click',()=>{if(!pendingManagerRequest||!isManager())return;const r=pendingManagerRequest;apps.push({id:`a${Date.now()}`,user:r.person,userId:r.personId,applicantId:r.personId,plan:r.plan,start:r.start,end:r.end,days:r.days,status:'pending',checkPassed:r.checkPassed,checkReasons:r.checkReasons,managerCapacityOverride:!!r.managerCapacityOverride,managerCapacityDates:r.managerCapacityDates||[],submittedAt:new Date().toLocaleDateString('zh-TW'),note:`由 ${activeAccount.name} 代為提出${r.managerCapacityOverride?'（主管允許平日同職群超額）':''}`});save();$('#manager-confirm-modal').classList.add('hidden');$('#manager-request-form').reset();pendingManagerRequest=null;renderAll();toast(`已代 ${r.person} 送出長假申請。`);});

// Registered in capture phase to use the Firebase person UID instead of legacy demo IDs.
$('#manager-request-form').addEventListener('submit',e=>{if(!window.firebaseBackend?.enabled||!isManager())return;e.preventDefault();e.stopImmediatePropagation();const personId=$('#manager-person').value,account=accounts.find(a=>a.uid===personId),start=$('#manager-start').value,end=$('#manager-end').value,plan=$('#manager-plan').value,days=start&&end?daysBetween(start,end):0,reasons=[];if(!account){toast('請先在帳號管理建立人員帳號。');return;}if(!start||!end||end<start)reasons.push('結束日期不得早於開始日期。');if(!(plan==='one'?days>=5&&days<=9:days>=10&&days<=18))reasons.push(`${planName(plan)}天數需為 ${plan==='one'?'5–9':'10–18'} 天。`);const existing=apps.filter(a=>a.userId===personId&&fiscalYear(a.start)===fiscalYear(start)&&['pending','lottery','approved'].includes(a.status)),period=start&&parseDate(start).getMonth()>=6?'7–12 月':'1–6 月';if(existing.some(a=>a.plan!==plan))reasons.push('此人本院方年度已使用另一方案，不可混用。');if(plan==='one'&&existing.some(a=>a.plan==='one'&&(parseDate(a.start).getMonth()>=6?'7–12 月':'1–6 月')===period))reasons.push(`此人已使用方案一的${period}名額。`);if(plan==='two'&&existing.some(a=>a.plan==='two'))reasons.push('此人本院方年度已申請方案二。');if(start&&new Date()>deadlineFor(start))reasons.push(`已超過送件截止日 ${formatDate(iso(deadlineFor(start)))}。`);const managerCapacityDates=groupCapacityDates(start,end,personId),managerCapacityOverride=managerCapacityDates.length>0;pendingManagerRequest={personId,person:account.name,start,end,plan,days,checkPassed:reasons.length===0,checkReasons:reasons,managerCapacityOverride,managerCapacityDates};const capacityNotice=managerCapacityOverride?`<hr><strong class="result-fail">平日同職群人數提醒</strong><br>• ${managerCapacityDates.map(formatDate).join('、')} 已達 2 人上限。週六、日不計；主管可依人力狀況按「確認」允許送出。`:'';$('#manager-confirm-summary').innerHTML=`<strong class="${reasons.length?'result-fail':'result-pass'}">檢核${reasons.length?'未通過':'通過'}</strong><br>申請人：${account.name}<br>方案：${planName(plan)}（${days} 天）<br>日期：${start&&end?`${formatDate(start)} 至 ${formatDate(end)}`:'尚未完整填寫'}<br>送件者：${activeAccount.name}<hr><strong>${reasons.length?'未通過原因':'檢核結果'}</strong><br>${reasons.length?reasons.map(r=>`• ${r}`).join('<br>'):'可送出申請。'}${capacityNotice}`;$('#manager-confirm').disabled=false;$('#manager-confirm').textContent=managerCapacityOverride?'確認並允許超額':'確認';$('#manager-confirm-modal').classList.remove('hidden');},true);

// 115 年馬偕白班人員上班日曆：僅農曆年與院方連續四日以上假期不列入長假天數。
var hospitalCalendar115 = { year:115, source:'馬偕醫院上班日曆_115.01-12.pdf', maxPeoplePerCohort:2, excludedDates:['2026-02-15','2026-02-16','2026-02-17','2026-02-18','2026-02-19','2026-09-25','2026-09-26','2026-09-27','2026-09-28'], events:[{start:'2026-02-15',end:'2026-02-19',label:'農曆年'},{start:'2026-09-25',end:'2026-09-28',label:'院方連續假期'}] };
var hospitalCalendars = {115:hospitalCalendar115};
var rawDaysBetween = daysBetween;
function calendarForDate(day){return hospitalCalendars[String(parseDate(day).getFullYear()-1911)]||hospitalCalendar115;}
function selectedMarriageLeave(){if(!$('#marriage-leave-check')?.checked)return null;const start=$('#marriage-start')?.value,end=$('#marriage-end')?.value;return start&&end&&end>=start?{start,end}:null;}
daysBetween = function(start,end,marriageLeave=selectedMarriageLeave()){ if(!start||!end||end<start)return 0;let count=0;for(let day=parseDate(start);day<=parseDate(end);day=addDays(day,1)){const value=iso(day),excluded=new Set(calendarForDate(value)?.excludedDates||[]),isMarriage=marriageLeave&&value>=marriageLeave.start&&value<=marriageLeave.end;if(!excluded.has(value)&&!isMarriage)count++;}return count; };
function datesInRange(start,end){const days=[];for(let day=parseDate(start);day<=parseDate(end);day=addDays(day,1))days.push(iso(day));return days;}
function bookingGroupFor(userId){return accounts.find(a=>a.uid===userId)?.bookingGroup||null;}
function isWeekendDate(day){const weekday=parseDate(day).getDay();return weekday===0||weekday===6;}
// The two-person limit is a weekday staffing rule.  Saturday and Sunday are
// deliberately excluded, while the original booking groups remain intact.
function groupCapacityDates(start,end,userId){const group=bookingGroupFor(userId);if(!group||!start||!end)return [];return datesInRange(start,end).filter(day=>!isWeekendDate(day)).filter(day=>{const limit=Number(calendarForDate(day)?.maxPeoplePerCohort||2);return apps.filter(a=>['pending','approved','lottery'].includes(a.status)&&bookingGroupFor(a.userId)===group&&a.start<=day&&a.end>=day).length>=limit;});}
var baseCheckRequest = checkRequest;
checkRequest = function(start,end,plan,applicantId=currentUser.id){const result=baseCheckRequest(start,end,plan,applicantId),conflicts=groupCapacityDates(start,end,applicantId),earliest=bookingStartDate(),limit=bookingLimitDate(),withinBookingWindow=isWithinBookingWindow(start,end);result.checks.splice(-1,0,[withinBookingWindow?'ok':'bad',`預約日期限 ${earliest.getFullYear()}/${earliest.getMonth()+1}/${earliest.getDate()} 至 ${limit.getFullYear()}/${limit.getMonth()+1}/${limit.getDate()}（3 個月後至 1 年內）`]);if(bookingGroupFor(applicantId))result.checks.splice(-1,0,[conflicts.length?'bad':'ok',conflicts.length?'同職群平日每日可預約人數已達 2 人上限（週六、日不計）':'同職群平日每日預約人數未超過 2 人（週六、日不計）']);result.valid=result.checks.every(check=>check[0]==='ok');return result;};
var baseRefreshForm = refreshForm; refreshForm = function(){baseRefreshForm();document.querySelectorAll('#check-list li').forEach(item=>{const text=item.textContent||'';if(text.includes('申請日期須在同一院方年度內')||text.includes('同職群'))item.remove();if(text.includes('資格：任職滿 3 個月或試用期已滿')){const date=activeAccount?.employedAt;if(date){const passed=hasThreeMonths(activeAccount);item.lastElementChild.textContent=`資格：到職日 ${formatDate(date)}（${passed?'已滿 3 個月':'未滿 3 個月'}）`;}else item.lastElementChild.textContent='資格：尚未設定到職日或試用期狀態';}});};
function normalizeImportRow(row){const aliases={employeeNo:['員工編號','員工代號','員工號','工號','employeeNo','employeeid'],name:['姓名','name'],password:['密碼','password'],jobTitle:['職稱','職務','jobTitle','title'],employedAt:['到職日','到職日期','employedAt']},value=key=>{const found=Object.keys(row).find(column=>aliases[key].includes(String(column).replace(/\s/g,'')));return found===undefined?'':String(row[found]??'').trim();};return {employeeNo:value('employeeNo'),name:value('name'),password:value('password'),jobTitle:value('jobTitle'),employedAt:value('employedAt'),probationPassed:true};}
async function readStaffImport(file){if(file.name.toLowerCase().endsWith('.json')){const payload=JSON.parse(await file.text());return payload.employees||[];}if(file.name.toLowerCase().endsWith('.xlsx')){if(!window.XLSX)throw new Error('Excel 匯入元件尚未載入，請確認網路後重新整理。');const book=window.XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:true}),sheetName=book.SheetNames.find(name=>window.XLSX.utils.sheet_to_json(book.Sheets[name],{header:1,defval:''}).some(row=>row.includes('到職日')||row.includes('到職日期')))||book.SheetNames[0],rows=window.XLSX.utils.sheet_to_json(book.Sheets[sheetName],{defval:'',raw:false,dateNF:'yyyy-mm-dd'}),entries=rows.map(normalizeImportRow).filter(row=>row.employeeNo||row.name||row.password||row.jobTitle||row.employedAt);if(entries.every(row=>row.employedAt&&!row.password)){entries.forEach(row=>{const d=new Date(row.employedAt);if(!Number.isNaN(d))row.employedAt=d.toISOString().slice(0,10);});return entries;}const incomplete=entries.find(row=>!row.employeeNo||!row.name||!row.password||!row.jobTitle);if(incomplete)throw new Error('Excel 每筆資料都必須包含：員工編號、姓名、密碼、職稱。');return entries;}throw new Error('僅接受 .xlsx 或 .json 人員匯入檔。');}
$('#staff-import-file').addEventListener('change',async e=>{const file=e.target.files[0],status=$('#staff-import-status');if(!file)return;if(!isManager()){status.textContent='匯入未執行：只有技術主任或系統管理者可批次建立人員帳號，請先以主管帳號登入。';e.target.value='';return;}try{const entries=await readStaffImport(file);if(!entries.length)throw new Error('找不到人員資料。');if(entries.every(row=>row.employedAt&&!row.password)){status.textContent=`正在依員工編號更新 ${entries.length} 筆到職日…`;const result=await window.firebaseBackend.updateEmploymentDates(entries);await loadFirebaseData();status.textContent=`完成：已更新 ${result.updated} / ${result.total} 筆到職日。`;toast(status.textContent);return;}if(!confirm(`將建立 ${entries.length} 個 Firebase 帳號並寫入人員資料，是否繼續？`))return;status.textContent=`正在建立 ${entries.length} 個帳號，請勿關閉頁面…`;const results=await window.firebaseBackend.bulkCreateEmployees(entries,hospitalCalendar115),failed=results.filter(r=>!r.ok);await loadFirebaseData();status.textContent=failed.length?`完成；${results.length-failed.length} 筆成功、${failed.length} 筆需處理。`:`完成：已建立 ${results.length} 筆人員帳號並同步 115 年行事曆。`;toast(status.textContent);}catch(error){status.textContent=`匯入失敗：${error.message||error}`;}});
// Manager-assisted requests use the review dialog above.  A weekday capacity
// warning is recorded there and a manager may explicitly approve an override.

// CV Leader has a deliberately narrow permission: access to the CV upload card
// only.  Account, calendar and long-leave administration remain manager-only.
function isCourseUploader(){return !!activeAccount&&['技術主任','系統管理者','director','admin','CV Leader','cvLeader'].includes(activeAccount.role||activeAccount.jobTitle);}
const applyPermissionsWithCvLeader=applyPermissions;
applyPermissions=function(){
  applyPermissionsWithCvLeader();
  const cvLeader=isCourseUploader()&&!isManager();
  if(!cvLeader)return;
  $('#access-nav').style.display='';
  document.querySelectorAll('.nav-link').forEach(button=>{if(button.id!=='access-nav')button.style.display='none';});
  ['#account-management-card','#person-lookup-card','#connection-card','#hospital-calendar-card'].forEach(selector=>$(selector)?.style.setProperty('display','none'));
  $('#course-upload-card')?.style.setProperty('display','block');
  if(!$('#access-view').classList.contains('active'))showView('access');
};
if(typeof accountRoleOrder!=='undefined')accountRoleOrder['CV Leader']=1;

// The existing manager upload handler stays unchanged. This capture handler
// enables the same upload workflow for CV Leaders without granting any other
// administrative actions.
document.addEventListener('click',async event=>{
  const button=event.target.closest('#upload-course-schedule');
  if(!button||isManager()||!isCourseUploader())return;
  event.preventDefault();event.stopImmediatePropagation();
  const input=$('#course-file'),status=$('#course-file-status'),file=input?.files?.[0];
  if(!file){toast('請先選擇 CV course 班表檔案。');return;}
  try{
    button.disabled=true;button.textContent='上傳中…';
    const isCsv=file.name.toLowerCase().endsWith('.csv');
    const source=isCsv?await file.text():await file.arrayBuffer();
    const book=window.XLSX.read(source,{type:isCsv?'string':'array',cellDates:true});
    const sheets=book.SheetNames.map(name=>({name,rows:window.XLSX.utils.sheet_to_json(book.Sheets[name],{header:1,defval:'',raw:false,dateNF:'yyyy-mm-dd'}).filter(row=>row.some(cell=>String(cell).trim()!==''))})).filter(sheet=>sheet.rows.length);
    if(!sheets.length)throw new Error('班表檔案沒有可匯入的資料。');
    const match=file.name.match(/(?:^|\D)(1\d{2})(?:\D|$)/),year=match?Number(match[1]):115;
    const saved=await window.firebaseBackend.saveCourseSchedule(year,{fileName:file.name,fileType:file.name.split('.').pop().toLowerCase(),sheets});
    const uploadedAt=new Intl.DateTimeFormat('zh-TW',{dateStyle:'medium',timeStyle:'short',hour12:false}).format(new Date(saved.uploadedAt));
    status.textContent=`完成：${year} 年度 CV course 班表已同步（${sheets.length} 個工作表）。上傳日期：${uploadedAt}`;
    toast('CV course 班表已上傳並同步資料庫。');
  }catch(error){status.textContent=`上傳失敗：${error.message||error}`;}
  finally{button.disabled=false;button.textContent='上傳並同步班表';}
},true);

document.addEventListener('click',async event=>{
  const button=event.target.closest('#clear-trial-applications');
  if(!button)return;
  if(!isManager()){toast('只有主管可清空測試長假申請。');return;}
  const confirmation=window.prompt('此操作會永久清除所有目前長假申請與系統產生的歷年紀錄。\n請輸入「正式清空」以繼續：');
  if(confirmation!=='正式清空')return;
  try{
    button.disabled=true;button.textContent='清空中…';
    const result=await window.firebaseBackend.clearTrialLeaveData();
    await loadFirebaseData();
    toast(`已清空 ${result.applications} 筆長假申請及 ${result.history} 筆系統歷年紀錄。`);
  }catch(error){toast(error.message||'清空測試資料失敗。');}
  finally{button.disabled=false;button.textContent='清空測試申請';}
});
