// Public marketing pages + demo auth screens. No real passwords or card data.
const PUBLIC_PAGES = ['home', 'about', 'features', 'services', 'pricing', 'contact', 'login', 'signup'];

function publicNav(active) {
  return `<header class="pubTop">
    <a class="brand" href="#pub/home">CloudiSchool</a>
    <button class="iconBtn pubMenuBtn" aria-label="Open menu">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </button>
    <nav class="pubNav">
      ${['home', 'about', 'features', 'services', 'pricing', 'contact'].map(p =>
        `<a href="#pub/${p}" class="${active === p ? 'active' : ''}">${p[0].toUpperCase() + p.slice(1)}</a>`).join('')}
      <a href="#pub/login" class="btn ghost">Sign in</a>
      <a href="#pub/signup" class="btn primary">Sign up</a>
    </nav>
  </header>`;
}
function publicFoot() {
  return `<footer class="pubFoot">
    <p>CloudiSchool demo - front end only. All data lives in this browser and is sample data.</p>
    <p><a href="#pub/home">Home</a> · <a href="#pub/pricing">Pricing</a> · <a href="#pub/contact">Contact</a></p>
  </footer>`;
}

const Public = {
  render(page) {
    if (!PUBLIC_PAGES.includes(page)) page = 'home';
    const root = document.getElementById('publicRoot');
    root.innerHTML = publicNav(page) + this[page]() + publicFoot();
    root.querySelector('.pubMenuBtn').addEventListener('click', () => root.querySelector('.pubNav').classList.toggle('open'));
    if (page === 'contact') this.bindContact();
    if (page === 'login') this.bindLogin();
    if (page === 'signup') this.bindSignup();
  },
  home() {
    return `<section class="hero">
      <h1>Run your whole school from one calm place</h1>
      <p>Students, fees, exams, attendance, payroll and more - 33 modules in one system, from PKR 6,000 per month.</p>
      <div class="heroActions"><a class="btn primary" href="#pub/signup">Start the demo</a><a class="btn ghost" href="#pub/pricing">See pricing</a></div>
    </section>
    <section class="pubGrid">
      <div class="card"><h3>Admissions to results</h3><p>Enrol students, keep attendance, record marks and print result cards.</p></div>
      <div class="card"><h3>Fees done right</h3><p>Challans, payments, scholarships and balances that always add up.</p></div>
      <div class="card"><h3>Staff and money</h3><p>Payroll, expenses and an audit trail nobody can quietly edit.</p></div>
      <div class="card"><h3>Multi-branch SaaS</h3><p>Tenants, plans and subscriptions, ready for many schools.</p></div>
    </section>`;
  },
  about() {
    return `<section class="pubPage"><h1>About</h1>
      <p>CloudiSchool is a demo school management system built with plain HTML, CSS and JavaScript. It shows how a complete front end - 33 modules, dashboards and printable reports - can run with no server at all.</p>
      <p>Right now every change you make is saved in your own browser. The natural next step is a Python and PostgreSQL backend, which the in-app "DYNAMIC?" page explains step by step.</p></section>`;
  },
  features() {
    return `<section class="pubPage"><h1>Features</h1><ul class="checkList">
      <li>Full CRUD for 33 modules, with search, filters, sorting and pagination</li>
      <li>Dashboard totals calculated live from your data</li>
      <li>Printable result cards, fee challans and module reports</li>
      <li>Cancel-with-reason for fees, payroll, expenses and subscriptions</li>
      <li>Automatic, read-only audit log of every change</li>
      <li>JSON export and import so you can back up the demo</li>
    </ul></section>`;
  },
  services() {
    return `<section class="pubPage"><h1>Services</h1><ul class="checkList">
      <li>Setup and data import for your existing spreadsheets</li>
      <li>Teacher and parent training sessions</li>
      <li>Custom report cards and certificate templates</li>
      <li>Ongoing support on every plan</li>
    </ul><p class="muted">These are the services a real deployment would offer; nothing here is charged in the demo.</p></section>`;
  },
  pricing() {
    const plans = DB.list('plans');
    return `<section class="pubPage"><h1>Pricing</h1>
      <p>Simple monthly plans in Pakistani rupees. No card details are collected in this demo.</p>
      <div class="priceGrid">${plans.map(p => `
        <div class="card price ${p.name === 'Growth' ? 'featured' : ''}">
          <h3>${esc(p.name)}</h3>
          <p class="priceNum">PKR ${esc(p.price)}<span class="muted"> / ${esc(p.billing.toLowerCase())}</span></p>
          <p>${esc(p.features)}</p>
          <a class="btn primary" href="#pub/signup">Choose ${esc(p.name)}</a>
        </div>`).join('')}
      </div></section>`;
  },
  contact() {
    return `<section class="pubPage narrow"><h1>Contact us</h1>
      <p>Messages go into the demo inbox (the Contact messages module) - nothing leaves your browser.</p>
      <form id="contactForm" class="card">
        <div class="field"><label for="cName">Your name</label><input class="input" id="cName" required></div>
        <div class="field"><label for="cEmail">Email</label><input class="input" id="cEmail" type="email" required></div>
        <div class="field"><label for="cMsg">Message</label><textarea class="input" id="cMsg" rows="4" required></textarea></div>
        <button class="btn primary" type="submit">Send message</button>
      </form></section>`;
  },
  bindContact() {
    document.getElementById('contactForm').addEventListener('submit', e => {
      e.preventDefault();
      try {
        DB.create('contactMessages', {
          name: document.getElementById('cName').value.trim(),
          email: document.getElementById('cEmail').value.trim(),
          date: new Date().toISOString().slice(0, 10),
          message: document.getElementById('cMsg').value.trim()
        });
        e.target.reset();
        showToast('Message saved to the demo inbox.', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  },
  login() {
    const roles = ['admin', 'teacher', 'student', 'parent'];
    return `<section class="pubPage narrow"><h1>Sign in</h1>
      <p class="muted">This is a demo - pick a role, no password is collected or stored.</p>
      <form id="loginForm" class="card">
        <div class="field"><label for="lName">Your name</label><input class="input" id="lName" value="Demo Admin" required></div>
        <div class="field"><label for="lRole">Role</label>
          <select class="select" id="lRole">${roles.map(r => `<option>${r}</option>`).join('')}</select></div>
        <button class="btn primary" type="submit">Enter the demo</button>
      </form>
      <p class="muted">No account? <a href="#pub/signup">Sign up</a>.</p></section>`;
  },
  bindLogin() {
    document.getElementById('loginForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('lName').value.trim() || 'Demo user';
      setUser({ name, role: document.getElementById('lRole').value });
      location.hash = '#app/dashboard';
    });
  },
  signup() {
    const roles = ['admin', 'teacher', 'student', 'parent'];
    return `<section class="pubPage narrow"><h1>Sign up</h1>
      <p class="muted">Creates a demo tenant in your browser. No passwords, no card details.</p>
      <form id="signupForm" class="card">
        <div class="field"><label for="sName">Your name</label><input class="input" id="sName" required></div>
        <div class="field"><label for="sSchool">School name</label><input class="input" id="sSchool" required></div>
        <div class="field"><label for="sEmail">Email</label><input class="input" id="sEmail" type="email" required></div>
        <div class="field"><label for="sRole">Role</label>
          <select class="select" id="sRole">${roles.map(r => `<option>${r}</option>`).join('')}</select></div>
        <button class="btn primary" type="submit">Create demo account</button>
      </form></section>`;
  },
  bindSignup() {
    document.getElementById('signupForm').addEventListener('submit', e => {
      e.preventDefault();
      try {
        const name = document.getElementById('sName').value.trim();
        const school = document.getElementById('sSchool').value.trim();
        const email = document.getElementById('sEmail').value.trim();
        const role = document.getElementById('sRole').value;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email.');
        DB.create('tenants', { name: school, plan: 'Trial plan', status: 'Trial' });
        DB.create('users', { name, email, role: role[0].toUpperCase() + role.slice(1) });
        setUser({ name, role });
        showToast('Demo account created.', 'success');
        location.hash = '#app/dashboard';
      } catch (err) { showToast(err.message, 'error'); }
    });
  }
};