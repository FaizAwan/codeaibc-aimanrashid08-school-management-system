// Single storage layer. Every screen talks ONLY to DB, so localStorage can be
// swapped for a real API later without touching the screens.
const STORAGE_KEY = 'sms_demo_v2';
let store = null;

function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); }

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) store = JSON.parse(raw);
  } catch (e) { store = null; }
  if (!store || store.__v !== 2) store = { __v: 2, audit: [] };
}

function uid() { return Date.now() * 100 + Math.floor(Math.random() * 100); }

function writeAudit(action, module, recordId, details) {
  store.audit.push({ id: uid(), at: new Date().toISOString(), action, module, recordId, details: details || '' });
}

const DB = {
  list(module) { return store[module] || []; },
  get(module, id) { return (store[module] || []).find(r => r.id === Number(id)); },
  create(module, data) {
    store[module] = store[module] || [];
    const rec = Object.assign({ id: uid(), createdAt: new Date().toISOString() }, data);
    store[module].push(rec);
    writeAudit('create', module, rec.id);
    persist();
    return rec;
  },
  update(module, id, data) {
    const rec = this.get(module, id);
    if (!rec) throw new Error('Record not found.');
    Object.assign(rec, data);
    writeAudit('update', module, rec.id);
    persist();
    return rec;
  },
  remove(module, id) {
    const rec = this.get(module, id);
    if (!rec) throw new Error('Record not found.');
    store[module] = store[module].filter(r => r.id !== Number(id));
    writeAudit('delete', module, Number(id));
    persist();
  },
  // Used for financial records that must never be erased.
  cancel(module, id, reason) {
    if (!reason || !reason.trim()) throw new Error('A reason is required to cancel a record.');
    const rec = this.get(module, id);
    if (!rec) throw new Error('Record not found.');
    if (rec.cancelled) throw new Error('This record is already cancelled.');
    rec.cancelled = true;
    rec.cancelReason = reason.trim();
    rec.cancelledAt = new Date().toISOString();
    writeAudit('cancel', module, rec.id, rec.cancelReason);
    persist();
  },
  exportAll() { return JSON.stringify(store, null, 2); },
  importAll(obj) {
    if (!obj || obj.__v !== 2) throw new Error('Not a valid CloudiSchool export file.');
    store = obj;
    persist();
  },
  auditLog() { return (store.audit || []).slice().reverse(); }
};

loadStore();