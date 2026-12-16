# CloudiSchool - School Management System (front-end demo)

Plain HTML, CSS and JavaScript. No framework, no server, no build step.

## Run
Double-click `index.html`. Everything works in the browser; data is saved in
localStorage (this browser only - it is a demo).

## Structure
- `index.html` - the single page (public site + app shells)
- `css/style.css` - design tokens and all styling
- `js/data.js` - the ONLY storage layer (DB.list/get/create/update/remove/cancel, audit log)
- `js/modules.js` - the 33 module definitions + sample data
- `js/crud.js` - generic CRUD engine (search, filter, sort, pagination, forms, modals, printing)
- `js/public.js` - public pages and demo login / sign up
- `js/app.js` - router, sidebar, dashboard, roles, export / import

## Swapping in a real backend
Every screen calls only `DB`. To go live, point those methods at a JSON API
(Python + PostgreSQL) and add real authentication - see the in-app "DYNAMIC?" page.

## Notes
- Demo only: no passwords or card details are collected.
- Financial modules (challans, payments, expenses, payroll, subscriptions,
  subscription payments) can only be Cancelled with a reason, never deleted.
- The audit log is written automatically and is read only.