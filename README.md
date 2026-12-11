# SupportDesk Pro — Customer Support Operations Dashboard

A dark-themed, responsive front-end portfolio application built with HTML, CSS and vanilla JavaScript.

## Features
- Overview dashboard with ticket KPIs and visual summaries
- Ticket creation with customer, email, subject, description, priority and status
- Ticket search, status tabs, priority filters and sorting
- Ticket detail view with status updates and internal notes
- Customer directory generated from ticket records
- Analytics for status, priority, resolution rate and customer counts
- CSV export and JSON backup/import
- Local data persistence with `localStorage`
- Responsive navigation and layouts

## Run locally (recommended: with the API)
1. Install Node.js 18 or later.
2. Download and extract the ZIP.
3. Open a terminal in the project folder.
4. Run `node server.js`.
5. Open `http://localhost:3000` in your browser.

The included Node.js server uses only built-in modules. Ticket records are persisted to `data.json` in the project folder.

You can also open `index.html` directly for a browser-only fallback. In that mode, data is stored in localStorage and the API features are unavailable.

## Technology
- HTML5
- CSS3
- Vanilla JavaScript
- Node.js built-in HTTP server
- JSON file persistence (`data.json`)
- Browser localStorage fallback and File APIs

## Important limitations
This is a learning/portfolio demo, not a production support platform. The API persists tickets to a local JSON file; it is not a hosted database. It does not include authentication, role permissions, real email delivery, real-time collaboration, or a connection to HubSpot or another CRM. Customer records and activity figures are fictional sample data.

## Suggested next steps for a production version
- Build a backend API and database
- Add authentication and role-based permissions
- Add server-side validation and audit logs
- Add automated tests
- Add real integrations and notification delivery

## Portfolio description
"Designed and built a responsive customer support dashboard using HTML, CSS, vanilla JavaScript and a lightweight Node.js API. Implemented ticket workflows, filtering, search, status management, internal notes, customer views, analytics, CSV export, JSON backup/import and local JSON-file persistence."
