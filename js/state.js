/**
 * Premium HRMS State Management Engine
 * Handles client-side state, updates localStorage, manages roles, processes leave requests,
 * and maintains an append-only audit trail with simulated relational integrity.
 */

class HRMSState {
  constructor() {
    this.init();
  }

  init() {
    // Load from localStorage or seed from data.js variables
    this.employees = this.loadKey("hrms_employees", INITIAL_EMPLOYEES);
    this.departments = this.loadKey("hrms_departments", INITIAL_DEPARTMENTS);
    this.roles = this.loadKey("hrms_roles", INITIAL_ROLES);
    this.leaveRequests = this.loadKey("hrms_leave_requests", INITIAL_LEAVE_REQUESTS);
    this.leaveBalances = this.loadKey("hrms_leave_balances", INITIAL_LEAVE_BALANCES);
    this.auditLogs = this.loadKey("hrms_audit_logs", INITIAL_AUDIT_LOGS);
    this.onboarding = this.loadKey("hrms_onboarding", INITIAL_ONBOARDING);

    // Default current role session
    // We default to "emp-1" (Sarah Jenkins, HR Admin) as the starting user session
    this.currentUserSession = this.loadKey("hrms_current_user_session", {
      employeeId: "emp-1",
      role: "hr_admin"
    });

    this.saveAll();
  }

  loadKey(key, defaultValue) {
    const data = localStorage.getItem(key);
    try {
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.error(`Error loading key ${key}:`, e);
      return defaultValue;
    }
  }

  saveKey(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  saveAll() {
    this.saveKey("hrms_employees", this.employees);
    this.saveKey("hrms_departments", this.departments);
    this.saveKey("hrms_roles", this.roles);
    this.saveKey("hrms_leave_requests", this.leaveRequests);
    this.saveKey("hrms_leave_balances", this.leaveBalances);
    this.saveKey("hrms_audit_logs", this.auditLogs);
    this.saveKey("hrms_onboarding", this.onboarding);
    this.saveKey("hrms_current_user_session", this.currentUserSession);
  }

  // Session & Access control
  getCurrentUser() {
    return this.employees.find(emp => emp.id === this.currentUserSession.employeeId) || this.employees[0];
  }

  switchSessionUser(employeeId) {
    const targetEmp = this.employees.find(emp => emp.id === employeeId);
    if (!targetEmp) return false;
    
    this.currentUserSession = {
      employeeId: targetEmp.id,
      role: targetEmp.role
    };
    this.saveKey("hrms_current_user_session", this.currentUserSession);
    
    this.logAction(
      targetEmp.userId,
      `${targetEmp.firstName} ${targetEmp.lastName}`,
      "session_switch",
      "user",
      targetEmp.id,
      { before: null, after: { activeRole: targetEmp.role } }
    );
    
    return true;
  }

  // Audit trail (Security Phase 4.4)
  logAction(actorUserId, actorName, action, entityType, entityId, changes) {
    const newLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      actorUserId,
      actorName,
      action,
      entityType,
      entityId,
      changes,
      ipAddress: `192.168.2.${Math.floor(Math.random() * 200) + 10}`,
      createdAt: new Date().toISOString()
    };
    this.auditLogs.unshift(newLog); // New logs at the top
    this.saveKey("hrms_audit_logs", this.auditLogs);
  }

  // Employee CRUD (US-03)
  createEmployee(employeeData) {
    const activeUser = this.getCurrentUser();
    const newId = `emp-${Date.now()}`;
    const newUserId = `usr-${Date.now()}`;
    const employeeCode = `HRMS-${Math.floor(100 + Math.random() * 900)}`;

    const newEmployee = {
      id: newId,
      userId: newUserId,
      employeeCode,
      firstName: employeeData.firstName,
      lastName: employeeData.lastName,
      email: employeeData.email,
      dob: employeeData.dob,
      joiningDate: employeeData.joiningDate,
      departmentId: employeeData.departmentId,
      managerId: employeeData.managerId || "",
      role: employeeData.role || "employee",
      status: "active",
      phone: employeeData.phone || "",
      salary: Number(employeeData.salary) || 50000,
      mfaEnabled: false,
      avatar: employeeData.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120"
    };

    this.employees.push(newEmployee);

    // Initialize leave balances for the new employee (2026)
    const newBalances = [
      { employeeId: newId, leaveType: "vacation", balanceDays: 15.0, year: 2026 },
      { employeeId: newId, leaveType: "sick", balanceDays: 10.0, year: 2026 },
      { employeeId: newId, leaveType: "parental", balanceDays: 30.0, year: 2026 }
    ];
    this.leaveBalances.push(...newBalances);

    // Initialize onboarding checklist & docs
    const newOnboarding = {
      employeeId: newId,
      documents: [
        { name: "National ID Proof", status: "pending", size: null, uploadedAt: null, isEncrypted: false },
        { name: "Tax Identification Certificate", status: "pending", size: null, uploadedAt: null, isEncrypted: false },
        { name: "Signed Employment Contract", status: "pending", size: null, uploadedAt: null, isEncrypted: false }
      ],
      checklist: {
        slackInvited: false,
        emailProvisioned: false,
        githubAccess: false,
        vpnAccess: false,
        welcomeKitSent: false
      }
    };
    this.onboarding.push(newOnboarding);

    this.saveAll();

    // Log this action in audit trail
    this.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "create",
      "employee",
      newId,
      { before: null, after: newEmployee }
    );

    return newEmployee;
  }

  updateEmployee(employeeId, updateData) {
    const activeUser = this.getCurrentUser();
    const index = this.employees.findIndex(emp => emp.id === employeeId);
    if (index === -1) return null;

    const before = JSON.parse(JSON.stringify(this.employees[index]));
    
    // Apply updates
    this.employees[index] = {
      ...this.employees[index],
      ...updateData,
      // Enforce proper numeric type on salary if updated
      salary: updateData.salary !== undefined ? Number(updateData.salary) : this.employees[index].salary
    };

    const after = this.employees[index];
    this.saveAll();

    // Log to audit log
    this.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "update",
      "employee",
      employeeId,
      { before, after }
    );

    return after;
  }

  deleteEmployee(employeeId) {
    // Instead of hard deleting (which breaks DB integrity), we set status to "terminated"
    return this.updateEmployee(employeeId, { status: "terminated" });
  }

  // Helper: calculate working days excluding weekends (Phase 5 Slice 3)
  calculateWorkingDays(startDateStr, endDateStr) {
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
    if (start > end) return 0;

    let count = 0;
    const current = new Date(start);
    while (current <= end) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Exclude Sunday (0) and Saturday (6)
        count++;
      }
      current.setDate(current.getDate() + 1);
    }
    return count;
  }

  // Leave Balances and Requests (US-01, US-04)
  getLeaveBalance(employeeId, leaveType, year = 2026) {
    const record = this.leaveBalances.find(
      b => b.employeeId === employeeId && b.leaveType === leaveType && b.year === year
    );
    return record ? Number(record.balanceDays) : 0;
  }

  getAllLeaveBalances(employeeId, year = 2026) {
    return this.leaveBalances.filter(b => b.employeeId === employeeId && b.year === year);
  }

  submitLeaveRequest(leaveRequestData) {
    const activeUser = this.getCurrentUser();
    const { leaveType, startDate, endDate, reason } = leaveRequestData;
    
    const requestedDays = this.calculateWorkingDays(startDate, endDate);
    if (requestedDays <= 0) {
      return { success: false, message: "Invalid date range or only contains weekends." };
    }

    // Check balance (Except for unpaid)
    if (leaveType !== "unpaid") {
      const currentBalance = this.getLeaveBalance(activeUser.id, leaveType);
      if (currentBalance < requestedDays) {
        return { 
          success: false, 
          message: `Insufficient leave balance. You requested ${requestedDays} days, but only have ${currentBalance} days remaining.` 
        };
      }
    }

    const newRequest = {
      id: `lr-${Date.now()}`,
      employeeId: activeUser.id,
      startDate,
      endDate,
      leaveType,
      reason,
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      createdAt: new Date().toISOString()
    };

    this.leaveRequests.unshift(newRequest);
    this.saveAll();

    // Log audit log
    this.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "create",
      "leave_request",
      newRequest.id,
      { before: null, after: newRequest }
    );

    return { success: true, request: newRequest };
  }

  // Manager Actions: Approve/Reject (US-02, US-05)
  approveLeaveRequest(requestId) {
    const activeUser = this.getCurrentUser();
    const reqIndex = this.leaveRequests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return { success: false, message: "Request not found" };

    const request = this.leaveRequests[reqIndex];
    if (request.status !== "pending") {
      return { success: false, message: `Cannot approve. Current status is ${request.status}.` };
    }

    const requestedDays = this.calculateWorkingDays(request.startDate, request.endDate);

    // Deduct leave balance atomically (if not unpaid)
    if (request.leaveType !== "unpaid") {
      const balIndex = this.leaveBalances.findIndex(
        b => b.employeeId === request.employeeId && b.leaveType === request.leaveType && b.year === 2026
      );
      if (balIndex !== -1) {
        const previousBal = Number(this.leaveBalances[balIndex].balanceDays);
        if (previousBal < requestedDays) {
          return { success: false, message: "Employee balance is insufficient now. Decline recommended." };
        }
        this.leaveBalances[balIndex].balanceDays = Number((previousBal - requestedDays).toFixed(2));
      }
    }

    // Update leave request status
    const before = { ...request };
    request.status = "approved";
    request.reviewedBy = activeUser.id;
    request.reviewedAt = new Date().toISOString();

    // If employee is John Doe, let's also update their profile status to "on_leave" dynamically
    const empIndex = this.employees.findIndex(emp => emp.id === request.employeeId);
    if (empIndex !== -1) {
      this.employees[empIndex].status = "on_leave";
    }

    this.saveAll();

    // Log action
    this.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "update",
      "leave_request",
      requestId,
      { before, after: request }
    );

    return { success: true, request };
  }

  rejectLeaveRequest(requestId, comments = "") {
    const activeUser = this.getCurrentUser();
    const reqIndex = this.leaveRequests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return { success: false, message: "Request not found" };

    const request = this.leaveRequests[reqIndex];
    if (request.status !== "pending") {
      return { success: false, message: `Cannot reject. Current status is ${request.status}.` };
    }

    const before = { ...request };
    request.status = "rejected";
    request.reviewedBy = activeUser.id;
    request.reviewedAt = new Date().toISOString();
    request.rejectionComments = comments;

    this.saveAll();

    // Log action
    this.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "update",
      "leave_request",
      requestId,
      { before, after: request }
    );

    return { success: true, request };
  }

  cancelLeaveRequest(requestId) {
    const activeUser = this.getCurrentUser();
    const reqIndex = this.leaveRequests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return { success: false, message: "Request not found" };

    const request = this.leaveRequests[reqIndex];
    
    // Only employee can cancel their own, and only if pending or approved (then refund balance)
    if (request.employeeId !== activeUser.id) {
      return { success: false, message: "Unauthorized. You can only cancel your own leave requests." };
    }

    if (request.status === "cancelled" || request.status === "rejected") {
      return { success: false, message: `Leave already ${request.status}.` };
    }

    const before = { ...request };
    
    // Refund balance if approved
    if (request.status === "approved" && request.leaveType !== "unpaid") {
      const requestedDays = this.calculateWorkingDays(request.startDate, request.endDate);
      const balIndex = this.leaveBalances.findIndex(
        b => b.employeeId === request.employeeId && b.leaveType === request.leaveType && b.year === 2026
      );
      if (balIndex !== -1) {
        const prevBal = Number(this.leaveBalances[balIndex].balanceDays);
        this.leaveBalances[balIndex].balanceDays = Number((prevBal + requestedDays).toFixed(2));
      }
      
      // Update employee status back to active
      const empIndex = this.employees.findIndex(emp => emp.id === request.employeeId);
      if (empIndex !== -1) {
        this.employees[empIndex].status = "active";
      }
    }

    request.status = "cancelled";
    this.saveAll();

    // Log action
    this.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "update",
      "leave_request",
      requestId,
      { before, after: request }
    );

    return { success: true, request };
  }

  // Onboarding (Phase 5 Slice 5)
  getOnboardingData(employeeId) {
    return this.onboarding.find(o => o.employeeId === employeeId) || null;
  }

  updateOnboardingChecklist(employeeId, checklistKey, isChecked) {
    const activeUser = this.getCurrentUser();
    const index = this.onboarding.findIndex(o => o.employeeId === employeeId);
    if (index === -1) return false;

    const before = JSON.parse(JSON.stringify(this.onboarding[index]));
    this.onboarding[index].checklist[checklistKey] = isChecked;
    this.saveAll();

    this.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "update",
      "onboarding_checklist",
      employeeId,
      { before, after: this.onboarding[index] }
    );

    return true;
  }

  uploadDocument(employeeId, docName, fileObj) {
    const activeUser = this.getCurrentUser();
    const index = this.onboarding.findIndex(o => o.employeeId === employeeId);
    if (index === -1) return false;

    const onboardingRecord = this.onboarding[index];
    const docIndex = onboardingRecord.documents.findIndex(d => d.name === docName);

    const before = JSON.parse(JSON.stringify(onboardingRecord));
    const sizeMB = (fileObj.size / (1024 * 1024)).toFixed(1);

    const docUpdate = {
      name: docName,
      status: "uploaded",
      size: `${sizeMB} MB`,
      uploadedAt: new Date().toISOString().split("T")[0],
      isEncrypted: true // S3 SSE-KMS Simulation
    };

    if (docIndex !== -1) {
      onboardingRecord.documents[docIndex] = docUpdate;
    } else {
      onboardingRecord.documents.push(docUpdate);
    }

    this.saveAll();

    this.logAction(
      activeUser.userId,
      `${activeUser.firstName} ${activeUser.lastName}`,
      "upload",
      "document",
      employeeId,
      { before, after: onboardingRecord }
    );

    return true;
  }

  // Statistics & Reports helper
  getStatistics() {
    const activeEmployees = this.employees.filter(e => e.status !== "terminated");
    const terminatedEmployees = this.employees.filter(e => e.status === "terminated");
    const totalCount = activeEmployees.length;
    
    // Active leaves (employees with status === "on_leave")
    const onLeaveCount = activeEmployees.filter(e => e.status === "on_leave").length;
    
    // Pending leaves
    const pendingLeaveCount = this.leaveRequests.filter(r => r.status === "pending").length;

    // Attrition Rate = (Terminated Employees / Total Employees Active + Terminated) * 100
    const totalEver = totalCount + terminatedEmployees.length;
    const attritionRate = totalEver > 0 ? ((terminatedEmployees.length / totalEver) * 100).toFixed(1) : "0.0";

    // Dept distribution
    const departmentDistribution = {};
    activeEmployees.forEach(emp => {
      const dept = this.departments.find(d => d.id === emp.departmentId);
      if (dept) {
        departmentDistribution[dept.name] = (departmentDistribution[dept.name] || 0) + 1;
      }
    });

    // Leave Types count (for utilization report)
    const leaveTypesDistribution = { vacation: 0, sick: 0, parental: 0, unpaid: 0 };
    this.leaveRequests.filter(r => r.status === "approved").forEach(r => {
      if (leaveTypesDistribution[r.leaveType] !== undefined) {
        leaveTypesDistribution[r.leaveType]++;
      }
    });

    return {
      totalEmployees: totalCount,
      onLeave: onLeaveCount,
      pendingApprovals: pendingLeaveCount,
      attritionRate: `${attritionRate}%`,
      departmentDistribution,
      leaveTypesDistribution
    };
  }
}

// Instantiate state globally
const store = new HRMSState();
