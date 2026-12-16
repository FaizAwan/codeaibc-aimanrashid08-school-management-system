// Router, sidebar, dashboard, role switcher, export/import, DYNAMIC page.
function getUser() { try { return JSON.parse(localStorage.getItem('sms_user')); } catch (e) { return null; } }
function setUser(u) { u ? localStorage.setItem('sms_user', JSON.stringify(u)) : localStorage.removeItem('sms_user'); }

const ROLE_MODULES = {
  admin: null,
  teacher: ['students', 'attendance', 'homework', 'exams', 'marks', 'timetable', 'subjects', 'notices'],
  student: ['timetable', 'homework', 'exams', 'marks', 'challans', 'library', 'notices'],
  parent: ['students', 'attendance', 'homework', 'exams', 'marks', 'challans', 'payments', 'notices']
};

function visibleModules() {
  const allow = ROLE_MODULES[getUser().role];
  return allow ? MODULES.filter(m => allow.includes(m.id)) : MODULES;
}

function buildSidebar() {
  const groups = {};
  visibleModules().forEach(m => { (groups[m.group] = groups[m.group] || []).push(m); });
  const current = location.hash.split('/')[2] || '';
  document.getElementById('sidebar').innerHTML = `
    <a class="sideLink ${current === '' ? 'active' : ''}" href="#app/dashboard">Dashboard</a>
    ${Object.keys(groups).map(g => `
      <div class="sideGroup"><p class="sideGroupTitle">${esc(g)}</p>
      ${groups[g].map(m => `<a class="sideLink ${current === m.id ? 'active' : ''}" href="#app/m/${m.id}">${esc(m.name)}</a>`).join('')}
      </div>`).join('')}
    <a class="sideLink dynamicSide" href="#app/dynamic">Do you want to make this DYNAMIC?</a>
    <a class="sideLink" href="#pub/home">Back to website</a>`;
}

function sum(arr, fn) { return arr.reduce((s, r) => s + (Number(fn(r)) || 0), 0); }

function renderDashboard() {
  const user = getUser();
  const students = DB.list('students');
  const att = DB.list('attendance');
  const attPct = att.length ? Math.round(att.filter(a => a.status === 'Present').length / att.length * 100) : 0;
  const challanTotal = sum(DB.list('challans'), r => r.amount);
  const paid = sum(DB.list('payments'), r => r.amount);
  const marks = DB.list('marks');
  const got = sum(marks, r => r.obtained), tot = sum(marks, r => r.total);
  const markPct = tot ? Math.round(got / tot * 100) : 0;
  const expenses = sum(DB.list('expenses'), r => r.amount);
  const netPay = sum(DB.list('payroll'), r => (r.basic + r.allowance - r.deduction));

  document.getElementById('content').innerHTML = `
    <div class="pageHead"><div><h2>Dashboard</h2>
      <p class="muted">Signed in as ${esc(user.name)} (${esc(user.role)}). Totals below are calculated live from the demo data.</p></div></div>

    <div class="banner card">
      <div><h3>Do you want to make this DYNAMIC?</h3>
      <p>Everything you see is stored only in this browser. Learn what a real backend adds.</p></div>
      <a class="btn primary" href="#app/dynamic">Yes, show me the upgrade</a>
    </div>

    <div class="kpiGrid">
      <div class="card kpi"><p class="kpiNum">${students.length}</p><p>Students</p></div>
      <div class="card kpi"><p class="kpiNum">${DB.list('teachers').length}</p><p>Teachers</p></div>
      <div class="card kpi"><p class="kpiNum">${attPct}%</p><p>Attendance</p></div>
      <div class="card kpi"><p class="kpiNum">${markPct}%</p><p>Average marks</p></div>
      <div class="card kpi"><p class="kpiNum">PKR ${challanTotal.toLocaleString()}</p><p>Challans issued</p></div>
      <div class="card kpi"><p class="kpiNum">PKR ${paid.toLocaleString()}</p><p>Fees collected</p></div>
      <div class="card kpi"><p class="kpiNum">PKR ${(challanTotal - paid).toLocaleString()}</p><p>Outstanding</p></div>
      <div class="card kpi"><p class="kpiNum">PKR ${(expenses + netPay).toLocaleString()}</p><p>Expenses and payroll</p></div>
    </div>

    <div class="card"><h3>Quick actions</h3><div class="quickLinks">
      <a class="btn ghost" href="#app/m/students">Students</a>
      <a class="btn ghost" href="#app/m/attendance">Attendance</a>
      <a class="btn ghost" href="#app/m/challans">Fee challans</a>
      <a class="btn ghost" href="#app/m/marks">Marks</a>
      <a class="btn ghost" href="#app/m/audit">Audit log</a>
    </div></div>`;
}

function renderDynamic() {
  document.getElementById('content').innerHTML = `
    <div class="pageHead"><div><h2>Do you want to make this DYNAMIC?</h2>
      <p class="muted">Here is the honest state of the demo today.</p></div></div>
    <div class="card"><h3>Where your data lives now</h3>
      <p>Every student, fee and mark you enter is saved in <strong>localStorage inside this browser only</strong>. Clear the browser, use another computer, and it is gone. There is one user (you), no real logins and no live server.</p></div>
    <div class="card"><h3>What dynamic means</h3>
      <p>A real Python + PostgreSQL backend means many users, real logins, one shared database on a live server, and data that survives any browser.</p></div>
    <div class="card"><h3>Upgrade steps</h3>
      <ol class="steps">
        <li>Keep every screen - they already talk to one storage file (js/data.js). Point DB methods at API calls instead of localStorage.</li>
        <li>Build the backend: Python (Flask or Django) exposing the same list, get, create, update and remove operations as JSON endpoints.</li>
        <li>Move data into PostgreSQL tables - students, classes, fees, users - with proper keys and relations.</li>
        <li>Add real authentication: hashed passwords, sessions, and roles (admin, teacher, student, parent) checked on the server.</li>
        <li>Deploy to a live server so every device sees the same data, then keep the audit log server-side.</li>
      </ol></div>
    <a class="btn primary" href="#app/dashboard">Back to dashboard</a>`;
}

function router() {
  const h = location.hash.replace(/^#/, '') || 'pub/home';
  document.getElementById('sidebar').classList.remove('open');
  if (h.startsWith('pub/')) {
    document.getElementById('appRoot').hidden = true;
    document.getElementById('publicRoot').hidden = false;
    Public.render(h.slice(4));
    return;
  }
  const user = getUser();
  if (!user) { location.hash = '#pub/login'; return; }
  document.getElementById('publicRoot').hidden = true;
  document.getElementById('appRoot').hidden = false;
  buildSidebar();
  const parts = h.split('/');
  if (parts[0] !== 'app') { location.hash = '#app/dashboard'; return; }
  if (parts[1] === 'm' && parts[2] && MODULE_MAP[parts[2]]) {
    crudState.search = ''; crudState.filter = ''; crudState.sort = null; crudState.page = 1;
    renderModule(parts[2]);
  } else if (parts[1] === 'dynamic') renderDynamic();
  else renderDashboard();
}

// ---- header wiring ----
document.getElementById('menuBtn').addEventListener('click', () =>
  document.getElementById('sidebar').classList.toggle('open'));

document.getElementById('logoutBtn').addEventListener('click', () => {
  setUser(null);
  location.hash = '#pub/home';
});

(function initRoleSwitch() {
  const sel = document.getElementById('roleSwitch');
  ['admin', 'teacher', 'student', 'parent'].forEach(r => sel.insertAdjacentHTML('beforeend', `<option>${r}</option>`));
  sel.value = getUser() ? getUser().role : 'admin';
  sel.addEventListener('change', () => {
    const u = getUser();
    if (!u) return;
    u.role = sel.value;
    setUser(u);
    location.hash = '#app/dashboard';
    router();
  });
})();

document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([DB.exportAll()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'cloudischool-data.json';
  a.click();
  URL.revokeObjectURL(a.href);
  showToast('Data exported as JSON.', 'success');
});

document.getElementById('importFile').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      DB.importAll(JSON.parse(reader.result));
      showToast('Data imported.', 'success');
      router();
    } catch (err) { showToast('Import failed: ' + err.message, 'error'); }
  };
  reader.readAsText(file);
  e.target.value = '';
});

window.addEventListener('hashchange', router);
router();