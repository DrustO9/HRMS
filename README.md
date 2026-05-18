# AuraHR — Premium Enterprise HRMS Platform Dashboard

A robust, enterprise-grade Human Resource Management System (HRMS) built from the ground up to solve organizational silos, streamline leave management, track employee lifecycles, and enforce highly audited security compliance on real company data.

## 🚀 Live Demo & Visual Highlights
This dashboard is built as an interactive **Single Page Application (SPA)** with **zero heavy dependencies**.
It runs natively in any standard browser and implements a mock client-side database persisting all states, creations, edits, approvals, and audits directly into `localStorage`.

---

## 💎 Core Architecture & Feature Matrix

### 1. Planning & PRD Compliance (Phase 1)
* **Employee Self-Service (US-01, US-04)**: Employees can submit leaves, check live remaining balances, view calendars, and cancel requests to refund balances.
* **Manager Review Panels (US-02)**: Managers see a dynamic, color-coded team calendar. They have an action checklist showing pending leaves in their team with detailed justifications and one-click approve/decline modals.
* **HR Directory CRUD (US-03)**: Complete search, filter, creation, and termination pipelines with salary disclosures protected under role filters.
* **Analytical reporting (US-05)**: Real-time attrition meters, active headcount department layouts, and leave utilization gradients.

### 2. Multi-Role RBAC Authorization (Phase 4 Security)
In the top-right header, we have built a **Viewing As Dropdown (Demo Session Switcher)**.
This allows stakeholders to seamlessly swap profiles in real-time to witness exact screen changes and route blockades:
* **HR Admin (Sarah Jenkins)**: Complete system-wide rights, Salary visibility, CRUD creation tools, full Audit logs tracking, and Onboarding checklists.
* **Manager (David Chen)**: Team scope visibility, approve/reject tools for reports, restricted access to audit ledgers.
* **Employee (Elena Rostova)**: Self scope restricted visibility. Accesses personal history, settings, and request forms. Attempts to view audit lists are blocked.

### 3. Deep Security & Compliance Patterns (Phase 4)
* **Simulated Column Encryption**: Shows active document uploads tagged with S3 `SSE-KMS` serverside envelope status.
* **GDPR Right to Portability (Settings)**: Allows any logged-in employee to click **Export Complete Dossier** to immediately download a complete formatted JSON package of their system state.
* **Append-Only Audit Ledger**: A strict, unalterable log ledger tracking every change. It records:
  * **Who** initiated the transaction
  * **What** action was taken (Create, Update, Delete, Export, Switch Role)
  * **When** it occurred (ISO timestamp)
  * **Where** (randomized internal IP address)
  * **Diff comparison**: Comparing exact JSON states *Before* and *After* side by side.
* **MFA Configuration**: Toggle multi-factor authenticator app links that update state records and audit log logs.

---

## 📦 File Structure

```
hrms-dashboard/
├── index.html            # Primary responsive HTML5 shell layout with SVG icons
├── css/
│   └── styles.css        # Premium typography, light/dark themes, and CSS grids
├── js/
│   ├── data.js           # Seeds of departments, employees, leaves, and logs
│   ├── state.js          # Relational state controller, LocalStorage sync, and Diff engines
│   └── app.js            # Router controllers, dynamic HTML rendering, and exporters
└── README.md             # Guide documentation
```

---

## ⚡ Instant Live Deployment Guide (Phase 6 Hosting)

Because this app is structured as a pure, lightweight, responsive client-side SPA with no complicated Webpack or NPM build compilers, **you can host it live on production servers completely free in under 60 seconds**:

### Option A: Hosting via Netlify (Highly Recommended)
1. Go to [Netlify](https://www.netlify.com/) and log in.
2. Click **Add new site** > **Deploy manually**.
3. Drag and drop the `hrms-dashboard` directory containing the files directly onto the browser window.
4. Netlify will deploy it instantly, configure HTTPS (TLS 1.3), and provide a live URL!

### Option B: Hosting via Vercel
1. Install Vercel CLI locally via PowerShell:
   ```powershell
   npm install -g vercel
   ```
2. Navigate inside the workspace directory:
   ```powershell
   cd C:\Users\nxtdr\.gemini\antigravity\scratch\hrms-dashboard
   ```
3. Type `vercel` and press enter to trigger an instant cloud upload setup!

### Option C: Hosting via GitHub Pages
1. Create a public repository on GitHub.
2. Push this folder's contents:
   ```bash
   git init
   git add .
   git commit -m "feat: initial premium hrms suite release"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
3. Go to **Repository Settings** > **Pages** and toggle the branch source to `main` (or `/root`). Click save to deploy!
