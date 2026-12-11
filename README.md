# SupportDesk Pro

**A Customer Support Ticket Management Dashboard**

SupportDesk Pro is a responsive customer support operations dashboard built with HTML, CSS, vanilla JavaScript, and Node.js. It demonstrates common customer support workflows, including ticket management, customer records, analytics, and data handling.

## Dashboard Preview

![SupportDesk Pro Dashboard](screenshots/dashboard.png)

## Key Features

- **Dashboard Overview** — Ticket KPIs and visual summaries.
- **Ticket Management** — Create, view, update, and delete support tickets.
- **Search & Filtering** — Search tickets and filter by status and priority.
- **Ticket Details** — Manage ticket status and add internal notes.
- **Customer Directory** — View customer records generated from ticket data.
- **Analytics** — Review ticket status, priority distribution, resolution rate, and customer counts.
- **Data Export** — Export ticket records as CSV.
- **Data Backup** — Import and export JSON backups.
- **Data Persistence** — Store ticket records locally using a Node.js API and JSON file.
- **Responsive Interface** — Dark-themed dashboard designed for different screen sizes.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Application logic and interactions |
| Node.js | Lightweight HTTP server and API |
| JSON | Local ticket data storage |
| LocalStorage | Browser-only fallback persistence |

## Getting Started

### Prerequisites

- Node.js 18 or later
- A modern web browser

### Installation

1. Download or clone this repository.
2. Open the project folder in your terminal.
3. Start the local server:

```bash
node server.js
```

4. Open the application:

```text
http://localhost:3000
```

The application uses Node.js built-in modules and does not require additional npm packages.

### Browser-only Mode

You can also open `index.html` directly in a browser.

In this mode, the application uses browser `localStorage` for data persistence. API functionality is unavailable.

## Project Structure

```text
supportdesk-pro/
├── app.js
├── data.json
├── index.html
├── README.md
├── server.js
└── styles.css
```

## Data & Architecture

The application uses a lightweight Node.js HTTP server to serve the frontend and provide ticket API endpoints.

Ticket records are stored locally in `data.json`. When the API is unavailable, the application falls back to browser `localStorage`.

## Project Scope & Limitations

SupportDesk Pro is an educational portfolio project and is not intended for production use.

Current limitations include:

- No user authentication or role-based permissions.
- No hosted database.
- No real email delivery or notification system.
- No real-time collaboration.
- No integration with HubSpot or other CRM platforms.
- Sample customer records and activity data are fictional.

## Potential Future Improvements

- Integrate a dedicated database.
- Implement authentication and role-based access.
- Add server-side validation and audit logging.
- Introduce automated testing.
- Add real CRM integrations and notification services.

## About This Project

SupportDesk Pro was built as a practical project to explore customer support workflows and frontend/backend development fundamentals.

It combines an interactive dashboard with ticket management, customer records, analytics, data export, and a lightweight Node.js API.

**Developer:** Toma Georgiev  
**GitHub:** [@x1no](https://github.com/x1no)
