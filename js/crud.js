// Generic CRUD engine: one implementation powers all 33 modules.
const PAGE_SIZE = 6;
const crudState = { search: '', filter: '', sort: null, dir: 1, page: 1 };

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function cellValue(f, rec) { return esc(rec[f.key]); }

function listFor(mod) {
  if (mod.readonly) return DB.auditLog();
  return DB.list(mod.id);
}

function filteredRows(mod) {
  let data = listFor(mod).slice();
  const q = crudState.search.trim().toLowerCase();
  if (q) data = data.filter(r => mod.fields.some(f => String(r[f.key] || '').toLowerCase().includes(q)));
  const ff = mod.fields.find(f => f.type === 'select');
  if (ff && crudState.filter) data = data.filter(r => r[ff.key] === crudState.filter);
  if (crudState.sort) {
    const k = crudState.sort;
    data.sort((a, b) => {
      const x = a[k], y = b[k];
      if (!isNaN(x) && !isNaN(y)) return (x - y) * crudState.dir;
      return String(x).localeCompare(String(y)) * crudState.dir;
    });
  }
  return data;
}

function renderModule(id) {
  const mod = MODULE_MAP[id];
  const content = document.getElementById('content');
  const ff = mod.fields.find(f => f.type === 'select');
  content.innerHTML = `
    <div class="pageHead">
      <div>
        <h2>${esc(mod.name)}</h2>
        <p class="muted">${mod.readonly ? 'Written automatically by the system. Read only.' :
          mod.immutable ? 'Records are never erased. Use Cancel with a reason instead.' : ''}</p>
      </div>
      <div class="toolbar">
        <input type="search" id="crudSearch" class="input" placeholder="Search ${esc(mod.name.toLowerCase())}" aria-label="Search">
        ${ff ? `<select id="crudFilter" class="select" aria-label="Filter by ${esc(ff.label.toLowerCase())}">
          <option value="">All ${esc(ff.label.toLowerCase())}</option>
          ${ff.opts.options.map(o => `<option ${crudState.filter === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
        </select>` : ''}
        <button id="crudPrint" class="btn ghost">Print</button>
        ${mod.readonly ? '' : `<button id="crudAdd" class="btn primary">Add ${esc(mod.name.toLowerCase().replace(/s$/, ''))}</button>`}
      </div>
    </div>
    <div id="crudTableBox" class="card tableCard"></div>
    <p id="crudCount" class="muted small"></p>
    <div id="crudPager" class="pager"></div>`;

  document.getElementById('crudSearch').addEventListener('input', e => {
    crudState.search = e.target.value; crudState.page = 1; drawTable(mod);
  });
  const filterEl = document.getElementById('crudFilter');
  if (filterEl) filterEl.addEventListener('change', e => { crudState.filter = e.target.value; crudState.page = 1; drawTable(mod); });
  document.getElementById('crudPrint').addEventListener('click', () => printList(mod));
  if (!mod.readonly) document.getElementById('crudAdd').addEventListener('click', () => openForm(mod, null));
  drawTable(mod);
}

function drawTable(mod) {
  const box = document.getElementById('crudTableBox');
  const all = filteredRows(mod);
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  if (crudState.page > pages) crudState.page = pages;
  const pageRows = all.slice((crudState.page - 1) * PAGE_SIZE, crudState.page * PAGE_SIZE);

  if (!all.length) {
    box.innerHTML = `<div class="empty">
      <p>No records${crudState.search || crudState.filter ? ' match your search' : ' yet'}.</p>
      <p class="muted">${mod.readonly ? 'Actions will appear here automatically.' :
        'Use the Add button to create the first one.'}</p></div>`;
  } else {
    const th = mod.fields.map(f => `<th tabindex="0" role="button" data-sort="${esc(f.key)}">${esc(f.label)}
      ${crudState.sort === f.key ? (crudState.dir === 1 ? ' &#8593;' : ' &#8595;') : ''}</th>`).join('');
    const body = pageRows.map(r => `<tr>
      ${mod.fields.map(f => `<td>${cellValue(f, r)}</td>`).join('')}
      <td class="actions">
        <button class="btn tiny ghost" data-view="${r.id}">View</button>
        ${mod.readonly ? '' : `<button class="btn tiny ghost" data-edit="${r.id}">Edit</button>`}
        ${mod.readonly ? '' : mod.immutable
          ? (r.cancelled ? '' : `<button class="btn tiny warn" data-cancel="${r.id}">Cancel</button>`)
          : `<button class="btn tiny danger" data-del="${r.id}">Delete</button>`}
        ${extraActions(mod, r)}
      </td></tr>`).join('');
    box.innerHTML = `<div class="tableWrap"><table class="table">
      <thead><tr>${th}<th>Actions</th></tr></thead><tbody>${body}</tbody></table></div>`;
    box.querySelectorAll('th[data-sort]').forEach(el => {
      const act = () => {
        const k = el.dataset.sort;
        if (crudState.sort === k) crudState.dir *= -1; else { crudState.sort = k; crudState.dir = 1; }
        drawTable(mod);
      };
      el.addEventListener('click', act);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    });
    box.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => viewRecord(mod, Number(b.dataset.view))));
    box.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openForm(mod, Number(b.dataset.edit))));
    box.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => confirmDelete(mod, Number(b.dataset.del))));
    box.querySelectorAll('[data-cancel]').forEach(b => b.addEventListener('click', () => cancelRecord(mod, Number(b.dataset.cancel))));
    box.querySelectorAll('[data-card]').forEach(b => b.addEventListener('click', () => printResultCard(Number(b.dataset.card))));
    box.querySelectorAll('[data-challan]').forEach(b => b.addEventListener('click', () => printChallan(Number(b.dataset.challan))));
  }
  document.getElementById('crudCount').textContent = `${all.length} record${all.length === 1 ? '' : 's'}${
    all.length > PAGE_SIZE ? ` - showing page ${crudState.page} of ${pages}` : ''}`;
  const pager = document.getElementById('crudPager');
  pager.innerHTML = pages > 1 ? `
    <button class="btn ghost" id="pgPrev" ${crudState.page === 1 ? 'disabled' : ''}>Previous</button>
    <button class="btn ghost" id="pgNext" ${crudState.page === pages ? 'disabled' : ''}>Next</button>` : '';
  if (pages > 1) {
    pager.querySelector('#pgPrev').addEventListener('click', () => { crudState.page--; drawTable(mod); });
    pager.querySelector('#pgNext').addEventListener('click', () => { crudState.page++; drawTable(mod); });
  }
}

function extraActions(mod, r) {
  if (mod.id === 'marks') return `<button class="btn tiny ghost" data-card="${r.id}">Result card</button>`;
  if (mod.id === 'challans') return `<button class="btn tiny ghost" data-challan="${r.id}">Print</button>`;
  return '';
}

// ---------- modal helpers ----------
function openModal(html) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `<div class="overlay"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  root.querySelector('.overlay').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });
  const first = root.querySelector('input, select, textarea, button');
  if (first) first.focus();
  return root;
}
function closeModal() { document.getElementById('modalRoot').innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ---------- create / edit ----------
function openForm(mod, id) {
  const rec = id ? DB.get(mod.id, id) : null;
  const body = mod.fields.map(f => {
    const v = rec ? rec[f.key] : '';
    if (f.type === 'select') return `<div class="field"><label for="f_${f.key}">${esc(f.label)}</label>
      <select id="f_${f.key}" class="select">${f.opts.options.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
    if (f.type === 'textarea') return `<div class="field"><label for="f_${f.key}">${esc(f.label)}</label>
      <textarea id="f_${f.key}" class="input" rows="3">${esc(v)}</textarea></div>`;
    return `<div class="field"><label for="f_${f.key}">${esc(f.label)}</label>
      <input id="f_${f.key}" class="input" type="${f.type === 'number' ? 'number' : f.type === 'email' ? 'email' : f.type === 'date' ? 'date' : 'text'}" value="${esc(v)}"></div>`;
  }).join('');
  openModal(`<h3>${id ? 'Edit' : 'Add'} ${esc(mod.name.toLowerCase().replace(/s$/, ''))}</h3>
    <form id="crudForm">${body}
    <div class="modalActions">
      <button type="button" class="btn ghost" id="crudCancel">Cancel</button>
      <button type="submit" class="btn primary">Save</button>
    </div></form>`);
  document.getElementById('crudCancel').addEventListener('click', closeModal);
  document.getElementById('crudForm').addEventListener('submit', e => {
    e.preventDefault();
    try {
      const data = {};
      for (const f of mod.fields) {
        const el = document.getElementById('f_' + f.key);
        let v = el.value.trim();
        if (f.type === 'number') {
          v = Number(v);
          if (isNaN(v) || v < 0) throw new Error(`${f.label} must be a number of 0 or more.`);
        }
        if (!v) throw new Error(`${f.label} is required.`);
        if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Error(`${f.label} must be a valid email.`);
        data[f.key] = v;
      }
      if (mod.id === 'marks' && data.obtained > data.total) throw new Error('Marks obtained cannot exceed total marks.');
      if (mod.id === 'hostel' && data.occupants > data.capacity) throw new Error('Occupants cannot exceed capacity.');
      if (id) { DB.update(mod.id, id, data); showToast('Record updated.', 'success'); }
      else { DB.create(mod.id, data); showToast('Record created.', 'success'); }
      closeModal();
      drawTable(mod);
    } catch (err) { showToast(err.message, 'error'); }
  });
}

// ---------- read (detail view) ----------
function viewRecord(mod, id) {
  const rec = mod.readonly ? listFor(mod).find(r => r.id === id) : DB.get(mod.id, id);
  if (!rec) return showToast('Record not found.', 'error');
  const extra = rec.cancelled ? `<p class="badge warn">Cancelled - reason: ${esc(rec.cancelReason)}</p>` : '';
  openModal(`<h3>${esc(mod.name)} record</h3>
    <dl class="detail">${mod.fields.map(f => `<div><dt>${esc(f.label)}</dt><dd>${cellValue(f, rec)}</dd></div>`).join('')}</dl>
    <p class="muted small">Created: ${esc(rec.createdAt || '')}</p>${extra}
    <div class="modalActions"><button class="btn ghost" onclick="closeModal()">Close</button></div>`);
}

// ---------- delete with confirm ----------
function confirmDelete(mod, id) {
  const rec = DB.get(mod.id, id);
  openModal(`<h3>Delete this record?</h3>
    <p>This will permanently remove <strong>${esc(rec[mod.fields[0].key])}</strong> from ${esc(mod.name.toLowerCase())}.</p>
    <div class="modalActions">
      <button class="btn ghost" id="delNo">Keep it</button>
      <button class="btn danger" id="delYes">Delete</button>
    </div>`);
  document.getElementById('delNo').addEventListener('click', closeModal);
  document.getElementById('delYes').addEventListener('click', () => {
    try { DB.remove(mod.id, id); showToast('Record deleted.', 'success'); closeModal(); drawTable(mod); }
    catch (err) { showToast(err.message, 'error'); }
  });
}

// ---------- cancel with reason (immutable modules) ----------
function cancelRecord(mod, id) {
  openModal(`<h3>Cancel this record?</h3>
    <p>The record stays in the ledger, marked as cancelled. A reason is required.</p>
    <div class="field"><label for="cancelReason">Reason</label>
    <textarea id="cancelReason" class="input" rows="2" required></textarea></div>
    <div class="modalActions">
      <button class="btn ghost" id="canNo">Back</button>
      <button class="btn warn" id="canYes">Cancel record</button>
    </div>`);
  document.getElementById('canNo').addEventListener('click', closeModal);
  document.getElementById('canYes').addEventListener('click', () => {
    try { DB.cancel(mod.id, id, document.getElementById('cancelReason').value); showToast('Record cancelled.', 'success'); closeModal(); drawTable(mod); }
    catch (err) { showToast(err.message, 'error'); }
  });
}

// ---------- printable reports ----------
function printHTML(title, inner) {
  const sheet = document.getElementById('printSheet');
  sheet.innerHTML = `<h2>${esc(title)}</h2><p class="muted">Demo Public School - printed ${new Date().toLocaleString()}</p>${inner}`;
  sheet.hidden = false;
  window.print();
  sheet.hidden = true;
}
function printList(mod) {
  const rowsHtml = filteredRows(mod).map(r => `<tr>${mod.fields.map(f => `<td>${cellValue(f, r)}</td>`).join('')}</tr>`).join('');
  printHTML(mod.name, `<table class="table"><thead><tr>${mod.fields.map(f => `<th>${esc(f.label)}</th>`).join('')}</tr></thead><tbody>${rowsHtml}</tbody></table>`);
}
function printResultCard(marksId) {
  const m = DB.get('marks', marksId);
  if (!m) return showToast('Record not found.', 'error');
  const same = DB.list('marks').filter(x => x.student === m.student && x.exam === m.exam);
  const got = same.reduce((s, x) => s + Number(x.obtained), 0);
  const tot = same.reduce((s, x) => s + Number(x.total), 0);
  const pct = tot ? Math.round(got / tot * 100) : 0;
  const grade = pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F';
  printHTML(`Result card - ${m.student}`, `
    <p><strong>Exam:</strong> ${esc(m.exam)}</p>
    <table class="table"><thead><tr><th>Subject</th><th>Obtained</th><th>Total</th></tr></thead>
    <tbody>${same.map(x => `<tr><td>${esc(x.subject)}</td><td>${esc(x.obtained)}</td><td>${esc(x.total)}</td></tr>`).join('')}</tbody></table>
    <p><strong>Total:</strong> ${got} / ${tot} &nbsp; <strong>Percentage:</strong> ${pct}% &nbsp; <strong>Grade:</strong> ${grade}</p>`);
}
function printChallan(challanId) {
  const c = DB.get('challans', challanId);
  if (!c) return showToast('Record not found.', 'error');
  const paid = DB.list('payments').filter(p => p.student === c.student).reduce((s, p) => s + Number(p.amount), 0);
  const balance = Number(c.amount) - paid;
  printHTML(`Fee challan - ${c.student}`, `
    <table class="table"><tbody>
      <tr><th>Student</th><td>${esc(c.student)}</td></tr>
      <tr><th>Class</th><td>${esc(c.class)}</td></tr>
      <tr><th>Month</th><td>${esc(c.month)}</td></tr>
      <tr><th>Challan amount</th><td>PKR ${esc(c.amount)}</td></tr>
      <tr><th>Paid to date</th><td>PKR ${paid}</td></tr>
      <tr><th>Balance</th><td>PKR ${balance}</td></tr>
      ${c.cancelled ? `<tr><th>Status</th><td>Cancelled - ${esc(c.cancelReason)}</td></tr>` : ''}
    </tbody></table>`);
}

// ---------- toast ----------
let toastTimer = null;
function showToast(msg, cls) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + (cls || '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, 3200);
}