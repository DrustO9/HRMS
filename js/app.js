/**
 * Premium HRMS SPA Application Logic Controller
 * Integrates state engine, handles page routing, renders dynamic HTML segments,
 * triggers charts, processes input filters, and exports data.
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. SELECTORS & INITIALIZATIONS
  const pages = document.querySelectorAll(".page-container");
  const navItems = document.querySelectorAll(".nav-item");
  const headerTitle = document.getElementById("header-title");
  const headerSubtitle = document.getElementById("header-subtitle");
  
  // Theme toggle
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const themeIconDark = document.getElementById("theme-icon-dark");
  
  // Demo switcher
  const sessionUserSelect = document.getElementById("session-user-select");
  
  // Modals
  const modalAddEmployeeOverlay = document.getElementById("modal-add-employee-overlay");
  const modalRequestLeaveOverlay = document.getElementById("modal-request-leave-overlay");
  const modalReviewLeaveOverlay = document.getElementById("modal-review-leave-overlay");
  
  // Active Router state
  let currentActivePage = "dashboard";

  // Initialize App
  function initApp() {
    setupTheme();
    populateSessionSwitcher();
    setupNavigation();
    setupEventListeners();
    renderActivePage();
  }

  // ==========================================
  // THEME MANAGEMENT (Dark / Light Mode)
  // ==========================================
  function setupTheme() {
    const savedTheme = localStorage.getItem("hrms_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeIcon(savedTheme);

    themeToggleBtn.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme");
      const targetTheme = currentTheme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", targetTheme);
      localStorage.setItem("hrms_theme", targetTheme);
      updateThemeIcon(targetTheme);
      
      // Log theme swap in audit log
      const activeUser = store.getCurrentUser();
      store.logAction(
        activeUser.userId,
        `${activeUser.firstName} ${activeUser.lastName}`,
        "update",
        "theme_setting",
        activeUser.id,
        { before: { theme: currentTheme }, after: { theme: targetTheme } }
      );
    });
  }

  function updateThemeIcon(theme) {
    if (theme === "dark") {
      themeToggleBtn.innerHTML = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="18.22" x2="5.64" y2="16.8"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    } else {
      themeToggleBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    }
  }

  // ==========================================
  // SESSION SWITCHER (Role & User Simulator)
  // ==========================================
  function populateSessionSwitcher() {
    sessionUserSelect.innerHTML = "";
    store.employees.forEach(emp => {
      const option = document.createElement("option");
      option.value = emp.id;
      option.textContent = `${emp.firstName} ${emp.lastName} (${emp.role.replace("_", " ")})`;
      
      // Select the current session user
      if (emp.id === store.currentUserSession.employeeId) {
        option.selected = true;
      }
      sessionUserSelect.appendChild(option);
    });

    sessionUserSelect.addEventListener("change", (e) => {
      const selectedEmpId = e.target.value;
      store.switchSessionUser(selectedEmpId);
      
      // Notify user of role swap
      const user = store.getCurrentUser();
      showToast(`Swapped view to: ${user.firstName} ${user.lastName} (${user.role.toUpperCase()})`);
      
      // Update UI components
      updateSidebarWidget();
      renderActivePage();
    });
  }

  function updateSidebarWidget() {
    const user = store.getCurrentUser();
    const widget = document.getElementById("sidebar-user-widget");
    widget.innerHTML = `
      <img src="${user.avatar}" alt="${user.firstName}" class="user-widget-avatar">
      <div class="user-widget-info">
        <span class="user-widget-name">${user.firstName} ${user.lastName}</span>
        <span class="user-widget-role">${user.role.replace("_", " ")}</span>
      </div>
    `;

    // Lock/Unlock sidebar items based on RBAC (Phase 4 Security compliance)
    const auditNavItem = document.getElementById("nav-audit-logs");
    if (user.role === "hr_admin") {
      auditNavItem.style.display = "flex";
    } else {
      auditNavItem.style.display = "none";
      // Redirect if user was viewing audits but is no longer allowed
      if (currentActivePage === "audit-logs") {
        navigateTo("dashboard");
      }
    }
  }

  // ==========================================
  // SPA ROUTER
  // ==========================================
  function setupNavigation() {
    navItems.forEach(item => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const targetPage = item.getAttribute("data-page");
        navigateTo(targetPage);
      });
    });

    // Handle initial hash routing
    const hash = window.location.hash.replace("#", "");
    if (hash && ["dashboard", "directory", "leaves", "onboarding", "reports", "audit-logs", "settings"].includes(hash)) {
      navigateTo(hash);
    } else {
      updateSidebarWidget();
    }
  }

  function navigateTo(pageId) {
    currentActivePage = pageId;
    window.location.hash = pageId;
    
    navItems.forEach(item => {
      if (item.getAttribute("data-page") === pageId) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    pages.forEach(page => {
      if (page.id === `page-${pageId}`) {
        page.classList.add("active");
      } else {
        page.classList.remove("active");
      }
    });

    // Close mobile menu if active
    document.getElementById("sidebar").classList.remove("active");

    renderActivePage();
  }

  // ==========================================
  // ACTIVE PAGE RENDER DISPATCHER
  // ==========================================
  function renderActivePage() {
    const user = store.getCurrentUser();
    
    // Update headers
    headerTitle.textContent = currentActivePage.replace("-", " ").toUpperCase();
    headerSubtitle.textContent = `Active Profile: ${user.firstName} ${user.lastName} (${user.role.replace("_", " ")})`;

    updateSidebarWidget();

    switch (currentActivePage) {
      case "dashboard":
        renderDashboard();
        break;
      case "directory":
        renderDirectory();
        break;
      case "leaves":
        renderLeaves();
        break;
      case "onboarding":
        renderOnboarding();
        break;
      case "reports":
        renderReports();
        break;
      case "audit-logs":
        renderAuditLogs();
        break;
      case "settings":
        renderSettings();
        break;
    }
  }

  // ==========================================
  // PAGE 1: DASHBOARD
  // ==========================================
  function renderDashboard() {
    const user = store.getCurrentUser();
    const stats = store.getStatistics();

    // 1. Set strip display role
    document.getElementById("strip-role-label").textContent = user.role.replace("_", " ");
    
    // 2. Render Stat boxes
    const statsGrid = document.getElementById("dashboard-stats-grid");
    statsGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Total Headcount</span>
          <span class="stat-value">${stats.totalEmployees}</span>
          <span class="stat-trend up">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
            +1 this month
          </span>
        </div>
        <div class="stat-icon-box indigo">
          <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Currently On Leave</span>
          <span class="stat-value">${stats.onLeave}</span>
          <span class="stat-trend neutral">Active Today</span>
        </div>
        <div class="stat-icon-box amber">
          <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Pending Approvals</span>
          <span class="stat-value">${stats.pendingApprovals}</span>
          <span class="stat-trend ${stats.pendingApprovals > 0 ? 'up' : 'neutral'}" style="color: ${stats.pendingApprovals > 0 ? 'var(--warning)' : 'var(--text-muted)'}">
            Requires review
          </span>
        </div>
        <div class="stat-icon-box rose">
          <svg viewBox="0 0 24 24"><polygon points="12 2 2 22 22 22 12 2"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r="1"/></svg>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">System Attrition</span>
          <span class="stat-value">${stats.attritionRate}</span>
          <span class="stat-trend down">Healthy boundary</span>
        </div>
        <div class="stat-icon-box emerald">
          <svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
        </div>
      </div>
    `;

    // 3. Render Department Bar Chart (CSS-based animations)
    const deptContainer = document.getElementById("dept-chart-container");
    deptContainer.innerHTML = "";
    
    const maxVal = Math.max(...Object.values(stats.departmentDistribution), 1);
    const colors = ["accent1", "accent2", "accent3", "accent4"];
    let colIdx = 0;

    Object.entries(stats.departmentDistribution).forEach(([deptName, count]) => {
      const percentage = (count / maxVal) * 100;
      const row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML = `
        <div class="bar-labels">
          <span class="bar-label-name">${deptName}</span>
          <span class="bar-label-val">${count} employees</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${colors[colIdx % colors.length]}" style="width: 0%;"></div>
        </div>
      `;
      deptContainer.appendChild(row);
      
      // Trigger width animation frame
      setTimeout(() => {
        row.querySelector(".bar-fill").style.width = `${percentage}%`;
      }, 50);
      
      colIdx++;
    });

    // 4. Render Recent approved leaves
    const recentLeavesList = document.getElementById("dashboard-recent-leaves");
    recentLeavesList.innerHTML = "";
    
    const approvedRequests = store.leaveRequests
      .filter(req => req.status === "approved")
      .slice(0, 3);

    if (approvedRequests.length === 0) {
      recentLeavesList.innerHTML = `<p style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px 0;">No recently approved leaves.</p>`;
    } else {
      approvedRequests.forEach(req => {
        const emp = store.employees.find(e => e.id === req.employeeId);
        if (!emp) return;
        
        const days = store.calculateWorkingDays(req.startDate, req.endDate);
        const item = document.createElement("div");
        item.className = "recent-item";
        item.innerHTML = `
          <div class="item-left">
            <img src="${emp.avatar}" alt="${emp.firstName}" class="table-avatar">
            <div class="item-details">
              <span class="item-title">${emp.firstName} ${emp.lastName}</span>
              <span class="item-subtitle">${req.leaveType.toUpperCase()} • ${req.startDate} to ${req.endDate}</span>
            </div>
          </div>
          <div class="item-right">
            <span class="status-badge approved">${days} Days</span>
          </div>
        `;
        recentLeavesList.appendChild(item);
      });
    }

    // 5. Render Leave Utilization Conic Chart
    const totalUtilizationDays = store.leaveRequests
      .filter(r => r.status === "approved" && r.leaveType !== "unpaid")
      .reduce((acc, curr) => acc + store.calculateWorkingDays(curr.startDate, curr.endDate), 0);
      
    document.getElementById("donut-total-days").textContent = totalUtilizationDays;

    const vD = stats.leaveTypesDistribution.vacation;
    const sD = stats.leaveTypesDistribution.sick;
    const pD = stats.leaveTypesDistribution.parental;
    const uD = stats.leaveTypesDistribution.unpaid;
    const totalRequests = (vD + sD + pD + uD) || 1;

    const vP = (vD / totalRequests) * 100;
    const sP = (sD / totalRequests) * 100;
    const pP = (pD / totalRequests) * 100;
    const uP = (uD / totalRequests) * 100;

    const donutChartFill = document.getElementById("donut-chart-fill");
    donutChartFill.style.background = `conic-gradient(
      var(--primary) 0% ${vP}%,
      var(--success) ${vP}% ${vP + sP}%,
      var(--warning) ${vP + sP}% ${vP + sP + pP}%,
      var(--info) ${vP + sP + pP}% 100%
    )`;
  }

  // ==========================================
  // PAGE 2: EMPLOYEE DIRECTORY
  // ==========================================
  let directorySearch = "";
  let directoryDept = "all";
  let directoryStatus = "all";

  function renderDirectory() {
    const user = store.getCurrentUser();
    
    // Check access level for onboarding (Phase 4 Security check)
    const addEmpBtn = document.getElementById("btn-add-employee");
    if (user.role === "hr_admin") {
      addEmpBtn.style.display = "inline-flex";
    } else {
      addEmpBtn.style.display = "none";
    }

    // Populate Department dropdown filter if empty
    const filterDept = document.getElementById("directory-filter-dept");
    if (filterDept.options.length <= 1) {
      store.departments.forEach(dept => {
        const opt = document.createElement("option");
        opt.value = dept.id;
        opt.textContent = dept.name;
        filterDept.appendChild(opt);
      });
    }

    // Render grid
    const gridContainer = document.getElementById("directory-grid-container");
    gridContainer.innerHTML = "";

    const filtered = store.employees.filter(emp => {
      // 1. Search filter
      const matchesSearch = 
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(directorySearch.toLowerCase()) ||
        emp.employeeCode.toLowerCase().includes(directorySearch.toLowerCase());
      
      // 2. Department filter
      const matchesDept = directoryDept === "all" || emp.departmentId === directoryDept;
      
      // 3. Status filter
      const matchesStatus = directoryStatus === "all" || emp.status === directoryStatus;

      return matchesSearch && matchesDept && matchesStatus;
    });

    if (filtered.length === 0) {
      gridContainer.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px;">No employees match the specified filters.</div>`;
      return;
    }

    filtered.forEach(emp => {
      const dept = store.departments.find(d => d.id === emp.departmentId);
      const manager = store.employees.find(e => e.id === emp.managerId);
      const activeUser = store.getCurrentUser();

      const card = document.createElement("div");
      card.className = "employee-card";
      
      // Role color tag
      let badgeStyle = "background-color: var(--primary-light); color: var(--primary);";
      if (emp.role === "hr_admin") badgeStyle = "background-color: var(--danger-light); color: var(--danger);";
      if (emp.role === "manager") badgeStyle = "background-color: var(--warning-light); color: var(--warning);";

      // Enable/Disable editing fields based on role: (Phase 5 Slice 2 Field-level security simulation)
      // HR Admin can view everything and edit. Employees can only edit their phone numbers in Settings.
      const canEditCard = activeUser.role === "hr_admin";

      card.innerHTML = `
        <span class="card-badge" style="${badgeStyle}">${emp.role.replace("_", " ")}</span>
        <img src="${emp.avatar}" alt="${emp.firstName}" class="card-avatar">
        <h4 class="card-name">${emp.firstName} ${emp.lastName}</h4>
        <span class="card-role-title">${dept ? dept.name : "Unassigned"}</span>
        
        <div class="card-meta-list">
          <div class="meta-item"><span class="meta-lbl">Employee ID</span><span class="meta-val">${emp.employeeCode}</span></div>
          <div class="meta-item"><span class="meta-lbl">Email</span><span class="meta-val" title="${emp.email}">${emp.email}</span></div>
          <div class="meta-item"><span class="meta-lbl">Status</span><span class="status-badge ${emp.status}">${emp.status.replace("_", " ")}</span></div>
          <div class="meta-item"><span class="meta-lbl">Manager</span><span class="meta-val">${manager ? `${manager.firstName} ${manager.lastName}` : "Direct Report"}</span></div>
          <div class="meta-item"><span class="meta-lbl">Joined On</span><span class="meta-val">${emp.joiningDate}</span></div>
          ${canEditCard ? `<div class="meta-item"><span class="meta-lbl">Salary</span><span class="meta-val" style="color: var(--success); font-weight: 700;">$${emp.salary.toLocaleString()}</span></div>` : ""}
        </div>

        <div class="card-footer-buttons">
          <button class="btn-secondary" onclick="window.location.hash='leaves'; store.switchSessionUser('${emp.id}'); document.getElementById('session-user-select').value='${emp.id}'; AuraHRNavTo('leaves');" style="font-size:12px; padding:6px;">View Leaves</button>
          ${canEditCard && emp.status !== "terminated" ? `<button class="btn-primary" id="btn-terminate-${emp.id}" style="background-color: var(--danger); border-color: var(--danger); font-size:12px; padding:6px; justify-content:center;">Terminate</button>` : ""}
        </div>
      `;

      gridContainer.appendChild(card);

      // Event listener for terminations
      if (canEditCard && emp.status !== "terminated") {
        document.getElementById(`btn-terminate-${emp.id}`).addEventListener("click", () => {
          if (confirm(`Are you absolutely sure you want to terminate ${emp.firstName} ${emp.lastName}'s employment? This action will write to secure audit ledgers.`)) {
            store.deleteEmployee(emp.id);
            showToast(`${emp.firstName} terminated.`);
            renderDirectory();
          }
        });
      }
    });
  }

  // Bind navigation helpers to window context so inline onclick works
  window.AuraHRNavTo = navigateTo;

  // ==========================================
  // PAGE 3: LEAVE MANAGEMENT & CALENDAR
  // ==========================================
  function renderLeaves() {
    const user = store.getCurrentUser();
    
    // 1. Render Personal balances widgets (US-04)
    const balanceStrip = document.getElementById("leave-balances-strip");
    const vacBal = store.getLeaveBalance(user.id, "vacation");
    const sickBal = store.getLeaveBalance(user.id, "sick");
    const parentBal = store.getLeaveBalance(user.id, "parental");

    balanceStrip.innerHTML = `
      <div class="leave-balance-mini">
        <div class="balance-header">Vacation Allowance</div>
        <div class="balance-value-big" style="color: var(--primary);">${vacBal} <span style="font-size: 16px;">Days</span></div>
        <div class="balance-type-desc">Available for rest and vacations.</div>
      </div>
      <div class="leave-balance-mini">
        <div class="balance-header">Sick Leave</div>
        <div class="balance-value-big" style="color: var(--success);">${sickBal} <span style="font-size: 16px;">Days</span></div>
        <div class="balance-type-desc">Reserved for health related leaves.</div>
      </div>
      <div class="leave-balance-mini">
        <div class="balance-header">Parental Leave</div>
        <div class="balance-value-big" style="color: var(--warning);">${parentBal} <span style="font-size: 16px;">Days</span></div>
        <div class="balance-type-desc">Maternity, paternity, adoption leave.</div>
      </div>
    `;

    // 2. Render Team calendar for May 2026 (US-02)
    renderCalendar();

    // 3. Render Pending Approvals (Manager team scope US-02/US-05)
    const approvalsCard = document.getElementById("leave-approvals-card");
    const approvalsList = document.getElementById("leave-approvals-list");

    if (user.role === "manager" || user.role === "hr_admin") {
      approvalsCard.style.display = "flex";
      approvalsList.innerHTML = "";

      // HR Admin sees all pendings. Manager only sees requests from their direct reports.
      const pendingLeaves = store.leaveRequests.filter(req => {
        if (req.status !== "pending") return false;
        
        if (user.role === "hr_admin") return true;
        
        // Check report relation
        const emp = store.employees.find(e => e.id === req.employeeId);
        return emp && emp.managerId === user.id;
      });

      document.getElementById("leave-approvals-count").textContent = `${pendingLeaves.length} Pending`;

      if (pendingLeaves.length === 0) {
        approvalsList.innerHTML = `<p style="font-size: 13px; color: var(--text-muted); padding: 12px 0; text-align: center;">No leaves require review.</p>`;
      } else {
        pendingLeaves.forEach(req => {
          const emp = store.employees.find(e => e.id === req.employeeId);
          if (!emp) return;

          const days = store.calculateWorkingDays(req.startDate, req.endDate);
          const row = document.createElement("div");
          row.className = "recent-item";
          row.style.cursor = "pointer";
          row.innerHTML = `
            <div class="item-left">
              <img src="${emp.avatar}" alt="${emp.firstName}" class="table-avatar">
              <div class="item-details">
                <span class="item-title">${emp.firstName} ${emp.lastName}</span>
                <span class="item-subtitle">${req.leaveType.toUpperCase()} • ${days} Days</span>
              </div>
            </div>
            <div class="item-right">
              <button class="btn-primary" id="btn-review-${req.id}" style="padding: 4px 10px; font-size:12px;">Review</button>
            </div>
          `;
          approvalsList.appendChild(row);

          document.getElementById(`btn-review-${req.id}`).addEventListener("click", () => {
            openReviewLeaveModal(req);
          });
        });
      }
    } else {
      approvalsCard.style.display = "none";
    }

    // 4. Render Personal Leaves request history (US-04)
    const historyTbody = document.getElementById("leaves-history-tbody");
    historyTbody.innerHTML = "";

    const myRequests = store.leaveRequests.filter(req => req.employeeId === user.id);

    if (myRequests.length === 0) {
      historyTbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">You have not submitted any leave requests yet.</td></tr>`;
    } else {
      myRequests.forEach(req => {
        const days = store.calculateWorkingDays(req.startDate, req.endDate);
        const reviewer = store.employees.find(e => e.id === req.reviewedBy);
        
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td style="font-family: monospace; font-size:12px;">${req.id}</td>
          <td><span style="font-weight: 600; text-transform: uppercase; font-size: 12px;">${req.leaveType}</span></td>
          <td>${req.startDate} to ${req.endDate}</td>
          <td style="font-weight: 600;">${days} Days</td>
          <td style="max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${req.reason}">${req.reason}</td>
          <td>${reviewer ? `${reviewer.firstName} ${reviewer.lastName}` : "—"}</td>
          <td><span class="status-badge ${req.status}">${req.status}</span></td>
          <td>
            ${["pending", "approved"].includes(req.status) ? 
              `<button class="btn-secondary" id="btn-cancel-${req.id}" style="padding: 4px 8px; font-size: 11px; background-color: var(--danger-light); color: var(--danger); border-color: transparent;">Cancel</button>` 
              : "—"
            }
          </td>
        `;
        historyTbody.appendChild(tr);

        const cancelBtn = document.getElementById(`btn-cancel-${req.id}`);
        if (cancelBtn) {
          cancelBtn.addEventListener("click", () => {
            if (confirm("Are you sure you want to cancel this leave request? Your balance will be credited.")) {
              const res = store.cancelLeaveRequest(req.id);
              if (res.success) {
                showToast("Request cancelled successfully.");
                renderLeaves();
                renderDashboard();
              } else {
                alert(res.message);
              }
            }
          });
        }
      });
    }
  }

  function renderCalendar() {
    const calendarGrid = document.getElementById("leaves-calendar-grid");
    calendarGrid.innerHTML = "";

    // Day headers
    const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    daysOfWeek.forEach(d => {
      const header = document.createElement("div");
      header.className = "calendar-day-header";
      header.textContent = d;
      calendarGrid.appendChild(header);
    });

    // Calendar for May 2026.
    // May 1 2026 starts on Friday (5)
    // May 2026 has 31 days.
    const startingPaddingDays = 5;
    const daysInMonth = 31;
    const todayNum = 18; // Simulated active date is May 18 2026.

    // 1. Render initial blank spacers
    for (let i = 0; i < startingPaddingDays; i++) {
      const spacer = document.createElement("div");
      spacer.className = "calendar-cell inactive";
      spacer.textContent = "";
      calendarGrid.appendChild(spacer);
    }

    // 2. Fetch approved leaves for May 2026
    const approvedMayLeaves = store.leaveRequests.filter(req => {
      if (req.status !== "approved") return false;
      
      const start = new Date(req.startDate);
      const end = new Date(req.endDate);
      const mayStart = new Date("2026-05-01");
      const mayEnd = new Date("2026-05-31");

      return start <= mayEnd && end >= mayStart;
    });

    // 3. Render actual day cells
    for (let day = 1; day <= daysInMonth; day++) {
      const cell = document.createElement("div");
      cell.className = "calendar-cell";
      cell.textContent = day;

      const dateStr = `2026-05-${day.toString().padStart(2, "0")}`;
      const cellDate = new Date(dateStr);

      // Verify today status
      if (day === todayNum) {
        cell.classList.add("today");
      }

      // Check matching approved leaves
      const matchingLeaves = approvedMayLeaves.filter(req => {
        const start = new Date(req.startDate);
        const end = new Date(req.endDate);
        return cellDate >= start && cellDate <= end;
      });

      if (matchingLeaves.length > 0) {
        cell.classList.add("has-leave");
        
        // Build tooltip content showing who is away
        const tooltip = document.createElement("div");
        tooltip.className = "calendar-tooltip";
        
        let tooltipText = "";
        matchingLeaves.forEach((req, idx) => {
          const emp = store.employees.find(e => e.id === req.employeeId);
          if (emp) {
            tooltipText += `${emp.firstName} ${emp.lastName} (${req.leaveType})${idx < matchingLeaves.length - 1 ? ", " : ""}`;
          }
        });
        tooltip.textContent = tooltipText;
        cell.appendChild(tooltip);
      }

      calendarGrid.appendChild(cell);
    }
  }

  // ==========================================
  // PAGE 4: ONBOARDING PORTAL (Slice 5)
  // ==========================================
  let selectedOnboardId = "";

  function renderOnboarding() {
    const user = store.getCurrentUser();
    const selectEmp = document.getElementById("onboarding-emp-select");
    
    // Only HR Admin or Super Admin has write rights to onboarding checklist (Security RBAC)
    const isAdmin = user.role === "hr_admin";

    // Rebuild employee select options if not already seeded
    selectEmp.innerHTML = "";
    
    // Only display active employees
    const onboardList = store.employees.filter(e => e.status !== "terminated");
    onboardList.forEach(emp => {
      const opt = document.createElement("option");
      opt.value = emp.id;
      opt.textContent = `${emp.firstName} ${emp.lastName} (${emp.employeeCode})`;
      if (selectedOnboardId === emp.id) {
        opt.selected = true;
      }
      selectEmp.appendChild(opt);
    });

    if (onboardList.length === 0) {
      document.getElementById("onboarding-split-container").innerHTML = `<p style="grid-column:1/-1; text-align:center; color:var(--text-muted); padding:40px;">No onboard records in list.</p>`;
      return;
    }

    if (!selectedOnboardId) {
      selectedOnboardId = onboardList[0].id;
    }

    const currentOnboardData = store.getOnboardingData(selectedOnboardId);
    const employeeInfo = store.employees.find(e => e.id === selectedOnboardId);

    if (!currentOnboardData || !employeeInfo) return;

    // 1. Set IT provisioning checkboxes
    const checklists = ["emailProvisioned", "slackInvited", "githubAccess", "vpnAccess", "welcomeKitSent"];
    checklists.forEach(key => {
      const checkbox = document.getElementById(`check-${key}`);
      checkbox.checked = currentOnboardData.checklist[key] || false;
      
      // RBAC lock
      checkbox.disabled = !isAdmin;
      
      // Update event listener on change
      checkbox.onchange = (e) => {
        store.updateOnboardingChecklist(selectedOnboardId, key, e.target.checked);
        showToast("Onboarding item updated successfully.");
      };
    });

    // 2. Render Encrypted Documents List
    const docsContainer = document.getElementById("onboarding-docs-container");
    docsContainer.innerHTML = "";

    currentOnboardData.documents.forEach(doc => {
      const isUploaded = doc.status === "uploaded";
      const row = document.createElement("div");
      row.className = `doc-upload-item ${isUploaded ? 'uploaded' : ''}`;
      row.innerHTML = `
        <div class="doc-upload-left">
          <div class="doc-status-icon ${isUploaded ? 'uploaded' : 'pending'}">
            ${isUploaded ? 
              `<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>` : 
              `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`
            }
          </div>
          <div class="doc-meta">
            <span class="doc-name">${doc.name}</span>
            <span class="doc-file-info">
              ${isUploaded ? `${doc.size} • Uploaded ${doc.uploadedAt}` : "Awaiting document upload"}
              ${doc.isEncrypted ? `<span class="doc-encryption-tag">SSE-KMS</span>` : ""}
            </span>
          </div>
        </div>
        <div class="doc-upload-right">
          <input type="file" id="fileinput-${doc.name.replace(/ /g, "")}" title="Upload Doc" onchange="AuraHRUploadDocSim('${employeeInfo.id}', '${doc.name}', this)">
          <button class="doc-upload-btn" onclick="document.getElementById('fileinput-${doc.name.replace(/ /g, "")}').click()">
            ${isUploaded ? "Replace" : "Upload File"}
          </button>
        </div>
      `;
      docsContainer.appendChild(row);
    });

    // Bind event selector
    selectEmp.onchange = (e) => {
      selectedOnboardId = e.target.value;
      renderOnboarding();
    };
  }

  // Simulation upload handler
  window.AuraHRUploadDocSim = function(employeeId, docName, inputElem) {
    if (inputElem.files && inputElem.files[0]) {
      const file = inputElem.files[0];
      const success = store.uploadDocument(employeeId, docName, file);
      if (success) {
        showToast(`Document [${docName}] securely uploaded and encrypted with AES-256.`);
        renderOnboarding();
      }
    }
  };

  // ==========================================
  // PAGE 5: REPORTS & ANALYTICS
  // ==========================================
  function renderReports() {
    const stats = store.getStatistics();
    const reportsGrid = document.getElementById("reports-stats-grid");

    reportsGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">System Active Headcount</span>
          <span class="stat-value" style="color: var(--primary);">${stats.totalEmployees}</span>
        </div>
        <div class="stat-icon-box indigo"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Audit Trails Recorded</span>
          <span class="stat-value" style="color: var(--info);">${store.auditLogs.length}</span>
        </div>
        <div class="stat-icon-box cyan"><svg viewBox="0 0 24 24"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/></svg></div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Pending Approval Requests</span>
          <span class="stat-value" style="color: var(--warning);">${stats.pendingApprovals}</span>
        </div>
        <div class="stat-icon-box amber"><svg viewBox="0 0 24 24"><polygon points="12 2 2 22 22 22 12 2"/></svg></div>
      </div>
    `;

    // Active vs terminated
    const activeCount = store.employees.filter(e => e.status !== "terminated").length;
    const termCount = store.employees.filter(e => e.status === "terminated").length;
    const totalEver = activeCount + termCount;

    document.getElementById("report-active-count").textContent = `${activeCount} Active`;
    document.getElementById("report-terminated-count").textContent = `${termCount} Terminated`;

    const activePct = totalEver > 0 ? (activeCount / totalEver) * 100 : 100;
    const termPct = totalEver > 0 ? (termCount / totalEver) * 100 : 0;

    document.getElementById("bar-active-percentage").style.width = `${activePct}%`;
    document.getElementById("bar-terminated-percentage").style.width = `${termPct}%`;

    // MFA Coverage rate calculation
    const activeWithMfa = store.employees.filter(e => e.status !== "terminated" && e.mfaEnabled).length;
    const activeTotal = store.employees.filter(e => e.status !== "terminated").length;
    const coverageRate = activeTotal > 0 ? Math.round((activeWithMfa / activeTotal) * 100) : 0;

    document.getElementById("mfa-coverage-rate").textContent = `${coverageRate}% Coverage`;
  }

  // PDF Ledger Simulation print
  document.getElementById("btn-trigger-pdf").addEventListener("click", () => {
    // Log export in audit ledger before printing (Phase 5 Slice 4 security requirement)
    const activeUser = store.getCurrentUser();
    store.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "export",
      "dossier_pdf",
      activeUser.id,
      { before: null, after: { format: "PDF", target: "System Print" } }
    );
    window.print();
  });

  // CSV Exporter (Phase 5 Slice 4)
  document.getElementById("btn-export-csv").addEventListener("click", () => {
    const activeUser = store.getCurrentUser();
    
    // Formulate CSV string
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Employee Code,First Name,Last Name,Email,Department,Role,Status,Joining Date,Annual Salary\n";

    store.employees.forEach(emp => {
      const dept = store.departments.find(d => d.id === emp.departmentId);
      const deptName = dept ? dept.name : "Unassigned";
      
      const row = [
        emp.employeeCode,
        emp.firstName,
        emp.lastName,
        emp.email,
        deptName,
        emp.role,
        emp.status,
        emp.joiningDate,
        emp.salary
      ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(",");
      
      csvContent += row + "\n";
    });

    // Log the CSV download in the append-only audit trail
    store.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "export",
      "employee_csv",
      activeUser.id,
      { before: null, after: { format: "CSV", recordCount: store.employees.length } }
    );

    // Trigger download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AuraHR_Employee_Ledger_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast("Employee CSV Ledger successfully exported and logged.");
  });

  // ==========================================
  // PAGE 6: AUDIT LEDGER VIEWER
  // ==========================================
  let auditSearch = "";
  let auditActionFilter = "all";

  function renderAuditLogs() {
    const container = document.getElementById("audit-logs-container");
    container.innerHTML = "";

    const filtered = store.auditLogs.filter(log => {
      const matchesSearch = 
        log.actorName.toLowerCase().includes(auditSearch.toLowerCase()) ||
        log.entityType.toLowerCase().includes(auditSearch.toLowerCase());
      
      const matchesAction = auditActionFilter === "all" || log.action === auditActionFilter;

      return matchesSearch && matchesAction;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 40px;">No audit trails match the criteria.</div>`;
      return;
    }

    filtered.forEach(log => {
      const card = document.createElement("div");
      card.className = "audit-card";
      
      // Formulate difference diff block in log
      let diffHtml = "";
      if (log.changes && (log.changes.before || log.changes.after)) {
        diffHtml += `<div class="audit-diff-viewer">`;
        
        const beforeKeys = log.changes.before ? Object.keys(log.changes.before) : [];
        const afterKeys = log.changes.after ? Object.keys(log.changes.after) : [];
        const allKeys = Array.from(new Set([...beforeKeys, ...afterKeys])).slice(0, 5); // Limit visual bloat

        allKeys.forEach(k => {
          const prevVal = log.changes.before ? JSON.stringify(log.changes.before[k]) : null;
          const newVal = log.changes.after ? JSON.stringify(log.changes.after[k]) : null;

          if (prevVal !== newVal) {
            diffHtml += `
              <div class="diff-line">
                <span class="diff-lbl">${k}:</span>
                <span class="diff-content">
                  ${prevVal ? `<span class="diff-old">${prevVal}</span>` : ""}
                  <span class="diff-arrow">→</span>
                  ${newVal ? `<span class="diff-new">${newVal}</span>` : ""}
                </span>
              </div>
            `;
          }
        });

        diffHtml += `</div>`;
      }

      card.innerHTML = `
        <div class="audit-meta-bar">
          <div class="audit-user-block">
            <span class="audit-actor">${log.actorName}</span>
            <span class="audit-action-tag ${log.action}">${log.action}</span>
          </div>
          <div class="audit-right-meta">
            <span class="audit-ip">${log.ipAddress}</span>
            <span class="audit-time">${new Date(log.createdAt).toLocaleString()}</span>
          </div>
        </div>
        <div class="audit-target-desc">
          Operated on <strong class="audit-target-entity">${log.entityType.toUpperCase()}</strong> (ID: ${log.entityId})
        </div>
        ${diffHtml}
      `;

      container.appendChild(card);
    });
  }

  // ==========================================
  // PAGE 7: SYSTEM SETTINGS
  // ==========================================
  function renderSettings() {
    const user = store.getCurrentUser();
    
    // Fill values
    document.getElementById("setting-first-name").value = user.firstName;
    document.getElementById("setting-last-name").value = user.lastName;
    document.getElementById("setting-email").value = user.email;
    document.getElementById("setting-phone").value = user.phone || "";
    document.getElementById("setting-avatar").value = user.avatar || "";
    
    // Toggle state
    document.getElementById("setting-mfa-toggle").checked = user.mfaEnabled || false;
  }

  // Save Settings
  document.getElementById("btn-save-settings").addEventListener("click", () => {
    const user = store.getCurrentUser();
    const updateData = {
      firstName: document.getElementById("setting-first-name").value,
      lastName: document.getElementById("setting-last-name").value,
      phone: document.getElementById("setting-phone").value,
      avatar: document.getElementById("setting-avatar").value
    };

    store.updateEmployee(user.id, updateData);
    showToast("Profile Settings successfully updated and logged.");
    
    // Refresh UI session switcher options
    populateSessionSwitcher();
    renderActivePage();
  });

  // MFA simulation trigger (Phase 4 Security implementation checklist)
  document.getElementById("setting-mfa-toggle").addEventListener("change", (e) => {
    const user = store.getCurrentUser();
    store.updateEmployee(user.id, { mfaEnabled: e.target.checked });
    
    if (e.target.checked) {
      showToast("Multi-Factor Authentication enabled. Authenticator app link secured.");
    } else {
      showToast("Multi-Factor Authentication disabled.");
    }
    renderActivePage();
  });

  // GDPR Dossier Export (Privacy CCPA compliance check)
  document.getElementById("btn-privacy-export").addEventListener("click", () => {
    const user = store.getCurrentUser();
    
    // Compile everything this user owns
    const dossier = {
      profileInfo: user,
      leaveBalances: store.getAllLeaveBalances(user.id),
      leaveRequests: store.leaveRequests.filter(r => r.employeeId === user.id),
      auditLogs: store.auditLogs.filter(l => l.actorUserId === user.userId),
      exportedAt: new Date().toISOString()
    };

    // Log dossier privacy export in append-only trail
    store.logAction(
      user.userId,
      `${user.firstName} ${user.lastName}`,
      "export",
      "privacy_dossier",
      user.id,
      { before: null, after: { regulation: "GDPR / DPDP Right to Portability" } }
    );

    // Trigger JSON file download
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dossier, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `AuraHR_GDPR_Dossier_${user.firstName}_${user.lastName}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("GDPR Dossier successfully exported.");
  });

  // ==========================================
  // MODALS CONTROL LOGIC & INPUTS
  // ==========================================
  function setupEventListeners() {
    const user = store.getCurrentUser();

    // 1. Mobile Sidebar toggle
    document.getElementById("mobile-sidebar-toggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("active");
    });

    // 2. Open Request Leave from Dashboard or Leaves Page
    const openLeaveForm = () => {
      // Set default dates to today
      const today = new Date().toISOString().split("T")[0];
      document.getElementById("leave-start-date").value = today;
      document.getElementById("leave-end-date").value = today;
      document.getElementById("leave-reason").value = "";
      modalRequestLeaveOverlay.classList.add("active");
    };

    document.getElementById("strip-btn-request").addEventListener("click", openLeaveForm);
    document.getElementById("leaves-btn-open-request").addEventListener("click", openLeaveForm);
    
    document.getElementById("strip-btn-balance").addEventListener("click", () => {
      navigateTo("leaves");
    });

    // Close Leave Request Modal
    document.getElementById("modal-leave-close").addEventListener("click", () => {
      modalRequestLeaveOverlay.classList.remove("active");
    });
    document.getElementById("btn-leave-cancel").addEventListener("click", () => {
      modalRequestLeaveOverlay.classList.remove("active");
    });

    // Submit Leave Request Flow
    document.getElementById("btn-leave-submit").addEventListener("click", () => {
      const type = document.getElementById("leave-type-select").value;
      const start = document.getElementById("leave-start-date").value;
      const end = document.getElementById("leave-end-date").value;
      const reason = document.getElementById("leave-reason").value.trim();

      if (!start || !end || !reason) {
        alert("Please complete all requested fields.");
        return;
      }

      const res = store.submitLeaveRequest({
        leaveType: type,
        startDate: start,
        endDate: end,
        reason: reason
      });

      if (res.success) {
        showToast("Leave request successfully submitted to supervisor.");
        modalRequestLeaveOverlay.classList.remove("active");
        renderLeaves();
        renderDashboard();
      } else {
        alert(res.message);
      }
    });

    // 3. Open Add Employee Modal (HR Admin only)
    document.getElementById("btn-add-employee").addEventListener("click", () => {
      // Populate department selector
      const deptSelect = document.getElementById("add-emp-dept");
      deptSelect.innerHTML = "";
      store.departments.forEach(d => {
        const o = document.createElement("option");
        o.value = d.id;
        o.textContent = d.name;
        deptSelect.appendChild(o);
      });

      // Populate manager selector
      const mgrSelect = document.getElementById("add-emp-manager");
      mgrSelect.innerHTML = '<option value="">None (Top Level)</option>';
      store.employees.filter(e => e.role === "manager" || e.role === "hr_admin").forEach(mgr => {
        const o = document.createElement("option");
        o.value = mgr.id;
        o.textContent = `${mgr.firstName} ${mgr.lastName} (${mgr.firstName === "David" ? "Engineering Head" : "Manager"})`;
        mgrSelect.appendChild(o);
      });

      // Clear values
      document.getElementById("add-emp-firstname").value = "";
      document.getElementById("add-emp-lastname").value = "";
      document.getElementById("add-emp-email").value = "";
      document.getElementById("add-emp-salary").value = "65000";

      modalAddEmployeeOverlay.classList.add("active");
    });

    document.getElementById("modal-add-emp-close").addEventListener("click", () => {
      modalAddEmployeeOverlay.classList.remove("active");
    });
    document.getElementById("btn-add-emp-cancel").addEventListener("click", () => {
      modalAddEmployeeOverlay.classList.remove("active");
    });

    // Submit Add Employee Flow
    document.getElementById("btn-add-emp-save").addEventListener("click", () => {
      const fName = document.getElementById("add-emp-firstname").value.trim();
      const lName = document.getElementById("add-emp-lastname").value.trim();
      const email = document.getElementById("add-emp-email").value.trim();
      const dob = document.getElementById("add-emp-dob").value;
      const join = document.getElementById("add-emp-joining").value;
      const dept = document.getElementById("add-emp-dept").value;
      const mgr = document.getElementById("add-emp-manager").value;
      const role = document.getElementById("add-emp-role").value;
      const sal = document.getElementById("add-emp-salary").value;

      if (!fName || !lName || !email || !join || !sal) {
        alert("Please complete all required fields (*).");
        return;
      }

      store.createEmployee({
        firstName: fName,
        lastName: lName,
        email: email,
        dob: dob,
        joiningDate: join,
        departmentId: dept,
        managerId: mgr,
        role: role,
        salary: Number(sal)
      });

      showToast("Employee profile generated. S3 folder initialized.");
      modalAddEmployeeOverlay.classList.remove("active");
      
      // Re-populate and render
      populateSessionSwitcher();
      renderDirectory();
      renderDashboard();
    });

    // 4. Directory Search & Filters key binds
    document.getElementById("directory-search-input").addEventListener("input", (e) => {
      directorySearch = e.target.value;
      renderDirectory();
    });

    document.getElementById("directory-filter-dept").addEventListener("change", (e) => {
      directoryDept = e.target.value;
      renderDirectory();
    });

    document.getElementById("directory-filter-status").addEventListener("change", (e) => {
      directoryStatus = e.target.value;
      renderDirectory();
    });

    // 5. Audit logs Search & Filters key binds
    document.getElementById("audit-search-input").addEventListener("input", (e) => {
      auditSearch = e.target.value;
      renderAuditLogs();
    });

    document.getElementById("audit-filter-action").addEventListener("change", (e) => {
      auditActionFilter = e.target.value;
      renderAuditLogs();
    });
  }

  // ==========================================
  // LEAVE REQUEST REVIEW (Manager Flow US-02/US-05)
  // ==========================================
  let activeReviewRequest = null;

  function openReviewLeaveModal(request) {
    activeReviewRequest = request;
    const emp = store.employees.find(e => e.id === request.employeeId);
    if (!emp) return;

    const days = store.calculateWorkingDays(request.startDate, request.endDate);
    const balance = store.getLeaveBalance(request.employeeId, request.leaveType);

    const body = document.getElementById("modal-review-body");
    body.innerHTML = `
      <div style="display:flex; align-items:center; gap:16px; margin-bottom:20px;">
        <img src="${emp.avatar}" alt="${emp.firstName}" style="width:54px; height:54px; border-radius:50%; object-fit:cover;">
        <div>
          <h4 style="font-size:16px; font-weight:700;">${emp.firstName} ${emp.lastName}</h4>
          <span style="font-size:12px; color:var(--text-muted); text-transform:uppercase;">${emp.employeeCode}</span>
        </div>
      </div>

      <div style="background-color:var(--bg-primary); border:1px solid var(--border-color); border-radius:var(--border-radius-md); padding:16px; display:flex; flex-direction:column; gap:10px; font-size:13px; margin-bottom:16px;">
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Leave Category:</span><strong style="text-transform:uppercase;">${request.leaveType}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Requested Dates:</span><strong>${request.startDate} to ${request.endDate}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Total Business Days:</span><strong style="color:var(--primary);">${days} Days</strong></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Current Leave Balance:</span><strong style="color:var(--success);">${balance} Days remaining</strong></div>
      </div>

      <div style="margin-bottom:16px;">
        <h5 style="font-size:12px; font-weight:600; color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Justification Reason</h5>
        <p style="font-size:13px; line-height:1.5; background-color:var(--bg-tertiary); padding:12px; border-radius:var(--border-radius-sm); border:1px solid var(--border-color);">${request.reason}</p>
      </div>

      <div class="form-group">
        <label class="form-label" for="review-comments">Supervisor Action Comments (Optional)</label>
        <textarea class="form-control" id="review-comments" placeholder="Include notes for rejection or handoff approvals..."></textarea>
      </div>
    `;

    modalReviewLeaveOverlay.classList.add("active");
  }

  // Bind close events
  document.getElementById("modal-review-close").addEventListener("click", () => {
    modalReviewLeaveOverlay.classList.remove("active");
  });

  // Approve click
  document.getElementById("btn-review-approve").addEventListener("click", () => {
    if (!activeReviewRequest) return;
    const res = store.approveLeaveRequest(activeReviewRequest.id);
    if (res.success) {
      showToast("Leave request successfully approved. Balance deducted.");
      modalReviewLeaveOverlay.classList.remove("active");
      renderLeaves();
      renderDashboard();
    } else {
      alert(res.message);
    }
  });

  // Reject click
  document.getElementById("btn-review-reject").addEventListener("click", () => {
    if (!activeReviewRequest) return;
    const comments = document.getElementById("review-comments").value.trim();
    const res = store.rejectLeaveRequest(activeReviewRequest.id, comments);
    if (res.success) {
      showToast("Leave request declined.");
      modalReviewLeaveOverlay.classList.remove("active");
      renderLeaves();
      renderDashboard();
    } else {
      alert(res.message);
    }
  });


  // ==========================================
  // PREMIUM NOTIFICATIONS & UTILITY TOAST
  // ==========================================
  function showToast(message) {
    // Check if toast container exists
    let toastContainer = document.getElementById("toast-container");
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.id = "toast-container";
      toastContainer.setAttribute("style", "position:fixed; bottom:24px; right:24px; z-index:999; display:flex; flex-direction:column; gap:10px;");
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement("div");
    toast.className = "stat-card";
    toast.setAttribute("style", "min-width: 320px; padding:16px 20px; border-left:4px solid var(--primary); background-color:var(--bg-secondary); border-radius:var(--border-radius-md); box-shadow:var(--shadow-lg); font-size:13px; font-weight:600; display:flex; align-items:center; justify-content:space-between; animation: slideInToast 0.25s ease-out;");
    
    toast.innerHTML = `
      <span>${message}</span>
      <button onclick="this.parentElement.remove()" style="color:var(--text-muted); font-size:11px; margin-left:12px;">✕</button>
    `;

    // Inject CSS keyframes if missing
    if (!document.getElementById("toast-keyframes")) {
      const style = document.createElement("style");
      style.id = "toast-keyframes";
      style.textContent = `
        @keyframes slideInToast {
          from { transform: translateX(100%) scale(0.9); opacity: 0; }
          to { transform: translateX(0) scale(1); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }

    toastContainer.appendChild(toast);

    // Auto dismiss after 5s
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(50px) scale(0.9)";
      toast.style.transition = "all 0.3s ease-in-out";
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 5000);
  }

  // Handle mock notifications
  document.getElementById("notification-btn").addEventListener("click", () => {
    const user = store.getCurrentUser();
    const stats = store.getStatistics();
    
    let notifMsg = "";
    if (user.role === "employee") {
      notifMsg = "Your leave request for Sick Leave on May 25 is currently PENDING review.";
    } else {
      notifMsg = stats.pendingApprovals > 0 ? 
        `You have ${stats.pendingApprovals} pending leave requests requiring supervisor review.` : 
        "No new system notifications today.";
    }

    alert(`[System Notifications]\n\n${notifMsg}`);
    document.getElementById("notif-badge-count").style.display = "none";
  });


  // RUN APPLICATION
  initApp();
});
