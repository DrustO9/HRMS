/**
 * Premium HRMS Data Seed File
 * Contains highly realistic organizational data including employees, departments, leave records, and audit logs.
 */

const INITIAL_ROLES = [
  { id: "r1", name: "employee", permissions: ["view_self", "request_leave"] },
  { id: "r2", name: "manager", permissions: ["view_self", "request_leave", "approve_team_leave", "view_team"] },
  { id: "r3", name: "hr_admin", permissions: ["view_self", "request_leave", "approve_team_leave", "view_team", "manage_employees", "view_reports", "view_audit_logs"] }
];

const INITIAL_DEPARTMENTS = [
  { id: "d1", name: "Engineering", headId: "emp-2" },
  { id: "d2", name: "Human Resources", headId: "emp-3" },
  { id: "d3", name: "Product Design", headId: "emp-4" },
  { id: "d4", name: "Sales & Marketing", headId: "emp-5" }
];

const INITIAL_EMPLOYEES = [
  {
    id: "emp-1",
    userId: "usr-1",
    employeeCode: "HRMS-101",
    firstName: "Sarah",
    lastName: "Jenkins",
    email: "sarah.jenkins@company.com",
    dob: "1994-06-15",
    joiningDate: "2022-03-10",
    departmentId: "d2", // HR
    managerId: "", // Reports to none (HR Director)
    role: "hr_admin",
    status: "active",
    phone: "+1 (555) 123-4567",
    salary: 95000,
    mfaEnabled: true,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120"
  },
  {
    id: "emp-2",
    userId: "usr-2",
    employeeCode: "HRMS-102",
    firstName: "David",
    lastName: "Chen",
    email: "david.chen@company.com",
    dob: "1988-11-23",
    joiningDate: "2021-01-15",
    departmentId: "d1", // Engineering Head
    managerId: "", // Reports to none
    role: "manager",
    status: "active",
    phone: "+1 (555) 987-6543",
    salary: 145000,
    mfaEnabled: true,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120"
  },
  {
    id: "emp-3",
    userId: "usr-3",
    employeeCode: "HRMS-103",
    firstName: "Elena",
    lastName: "Rostova",
    email: "elena.rostova@company.com",
    dob: "1991-04-05",
    joiningDate: "2023-05-20",
    departmentId: "d1", // Eng
    managerId: "emp-2", // Reports to David
    role: "employee",
    status: "active",
    phone: "+1 (555) 234-5678",
    salary: 110000,
    mfaEnabled: false,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120"
  },
  {
    id: "emp-4",
    userId: "usr-4",
    employeeCode: "HRMS-104",
    firstName: "Marcus",
    lastName: "Vance",
    email: "marcus.vance@company.com",
    dob: "1990-09-12",
    joiningDate: "2022-09-01",
    departmentId: "d3", // Design Head
    managerId: "", // Reports to none
    role: "manager",
    status: "active",
    phone: "+1 (555) 876-5432",
    salary: 125000,
    mfaEnabled: false,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120"
  },
  {
    id: "emp-5",
    userId: "usr-5",
    employeeCode: "HRMS-105",
    firstName: "Aisha",
    lastName: "Rahman",
    email: "aisha.rahman@company.com",
    dob: "1993-02-28",
    joiningDate: "2023-01-10",
    departmentId: "d4", // Sales Head
    managerId: "", // Reports to none
    role: "manager",
    status: "active",
    phone: "+1 (555) 345-6789",
    salary: 115000,
    mfaEnabled: true,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=120"
  },
  {
    id: "emp-6",
    userId: "usr-6",
    employeeCode: "HRMS-106",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@company.com",
    dob: "1995-12-04",
    joiningDate: "2024-02-15",
    departmentId: "d1", // Eng
    managerId: "emp-2", // Reports to David
    role: "employee",
    status: "on_leave",
    phone: "+1 (555) 456-7890",
    salary: 85000,
    mfaEnabled: false,
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120"
  },
  {
    id: "emp-7",
    userId: "usr-7",
    employeeCode: "HRMS-107",
    firstName: "Emily",
    lastName: "Watson",
    email: "emily.watson@company.com",
    dob: "1996-08-19",
    joiningDate: "2023-11-01",
    departmentId: "d3", // Design
    managerId: "emp-4", // Reports to Marcus
    role: "employee",
    status: "active",
    phone: "+1 (555) 567-8901",
    salary: 78000,
    mfaEnabled: false,
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120"
  },
  {
    id: "emp-8",
    userId: "usr-8",
    employeeCode: "HRMS-108",
    firstName: "Liam",
    lastName: "O'Connor",
    email: "liam.oconnor@company.com",
    dob: "1992-07-22",
    joiningDate: "2024-01-05",
    departmentId: "d4", // Sales
    managerId: "emp-5", // Reports to Aisha
    role: "employee",
    status: "terminated",
    phone: "+1 (555) 678-9012",
    salary: 72000,
    mfaEnabled: false,
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120"
  }
];

const INITIAL_LEAVE_BALANCES = [
  { employeeId: "emp-1", leaveType: "vacation", balanceDays: 14.5, year: 2026 },
  { employeeId: "emp-1", leaveType: "sick", balanceDays: 8.0, year: 2026 },
  { employeeId: "emp-1", leaveType: "parental", balanceDays: 30.0, year: 2026 },
  
  { employeeId: "emp-2", leaveType: "vacation", balanceDays: 20.0, year: 2026 },
  { employeeId: "emp-2", leaveType: "sick", balanceDays: 10.0, year: 2026 },
  { employeeId: "emp-2", leaveType: "parental", balanceDays: 30.0, year: 2026 },

  { employeeId: "emp-3", leaveType: "vacation", balanceDays: 12.0, year: 2026 },
  { employeeId: "emp-3", leaveType: "sick", balanceDays: 5.5, year: 2026 },
  { employeeId: "emp-3", leaveType: "parental", balanceDays: 30.0, year: 2026 },

  { employeeId: "emp-4", leaveType: "vacation", balanceDays: 15.0, year: 2026 },
  { employeeId: "emp-4", leaveType: "sick", balanceDays: 7.0, year: 2026 },
  { employeeId: "emp-4", leaveType: "parental", balanceDays: 30.0, year: 2026 },

  { employeeId: "emp-5", leaveType: "vacation", balanceDays: 18.0, year: 2026 },
  { employeeId: "emp-5", leaveType: "sick", balanceDays: 6.0, year: 2026 },
  { employeeId: "emp-5", leaveType: "parental", balanceDays: 30.0, year: 2026 },

  { employeeId: "emp-6", leaveType: "vacation", balanceDays: 4.0, year: 2026 }, // John Doe is on leave, so less balance
  { employeeId: "emp-6", leaveType: "sick", balanceDays: 5.0, year: 2026 },
  { employeeId: "emp-6", leaveType: "parental", balanceDays: 30.0, year: 2026 },

  { employeeId: "emp-7", leaveType: "vacation", balanceDays: 15.0, year: 2026 },
  { employeeId: "emp-7", leaveType: "sick", balanceDays: 9.0, year: 2026 },
  { employeeId: "emp-7", leaveType: "parental", balanceDays: 30.0, year: 2026 },

  { employeeId: "emp-8", leaveType: "vacation", balanceDays: 0.0, year: 2026 },
  { employeeId: "emp-8", leaveType: "sick", balanceDays: 0.0, year: 2026 },
  { employeeId: "emp-8", leaveType: "parental", balanceDays: 0.0, year: 2026 }
];

const INITIAL_LEAVE_REQUESTS = [
  {
    id: "lr-1",
    employeeId: "emp-6",
    startDate: "2026-05-15",
    endDate: "2026-05-22",
    leaveType: "vacation",
    reason: "Family vacation to Hawaii",
    status: "approved",
    reviewedBy: "emp-2", // Reviewed by David (Manager)
    reviewedAt: "2026-05-10T14:22:00Z",
    createdAt: "2026-05-08T09:15:00Z"
  },
  {
    id: "lr-2",
    employeeId: "emp-3",
    startDate: "2026-05-25",
    endDate: "2026-05-27",
    leaveType: "sick",
    reason: "Scheduled wisdom teeth extraction",
    status: "pending",
    reviewedBy: null,
    reviewedAt: null,
    createdAt: "2026-05-17T11:30:00Z"
  },
  {
    id: "lr-3",
    employeeId: "emp-7",
    startDate: "2026-06-01",
    endDate: "2026-06-05",
    leaveType: "vacation",
    reason: "Attending friend's wedding out of state",
    status: "pending",
    reviewedBy: null,
    reviewedAt: null,
    createdAt: "2026-05-18T08:45:00Z"
  },
  {
    id: "lr-4",
    employeeId: "emp-8",
    startDate: "2026-04-10",
    endDate: "2026-04-12",
    leaveType: "unpaid",
    reason: "Personal urgent matters",
    status: "approved",
    reviewedBy: "emp-5", // Aisha
    reviewedAt: "2026-04-09T16:10:00Z",
    createdAt: "2026-04-08T10:05:00Z"
  },
  {
    id: "lr-5",
    employeeId: "emp-3",
    startDate: "2026-03-05",
    endDate: "2026-03-06",
    leaveType: "vacation",
    reason: "Extended weekend trip",
    status: "rejected",
    reviewedBy: "emp-2", // David
    reviewedAt: "2026-03-04T10:00:00Z",
    createdAt: "2026-03-02T13:40:00Z"
  }
];

const INITIAL_AUDIT_LOGS = [
  {
    id: "log-1",
    actorUserId: "usr-1", // Sarah (HR Admin)
    actorName: "Sarah Jenkins",
    action: "create",
    entityType: "employee",
    entityId: "emp-6",
    changes: { before: null, after: { firstName: "John", lastName: "Doe", email: "john.doe@company.com", status: "active", salary: 85000 } },
    ipAddress: "192.168.1.45",
    createdAt: "2024-02-15T09:30:00Z"
  },
  {
    id: "log-2",
    actorUserId: "usr-2", // David (Manager)
    actorName: "David Chen",
    action: "update",
    entityType: "leave_request",
    entityId: "lr-1",
    changes: { before: { status: "pending" }, after: { status: "approved", reviewedBy: "emp-2" } },
    ipAddress: "192.168.1.12",
    createdAt: "2026-05-10T14:22:00Z"
  },
  {
    id: "log-3",
    actorUserId: "usr-1", // Sarah (HR Admin)
    actorName: "Sarah Jenkins",
    action: "update",
    entityType: "employee",
    entityId: "emp-8",
    changes: { before: { status: "active" }, after: { status: "terminated" } },
    ipAddress: "192.168.1.45",
    createdAt: "2026-05-12T16:05:00Z"
  },
  {
    id: "log-4",
    actorUserId: "usr-3", // Elena
    actorName: "Elena Rostova",
    action: "create",
    entityType: "leave_request",
    entityId: "lr-2",
    changes: { before: null, after: { leaveType: "sick", startDate: "2026-05-25", endDate: "2026-05-27", reason: "Scheduled wisdom teeth extraction" } },
    ipAddress: "192.168.2.18",
    createdAt: "2026-05-17T11:30:00Z"
  }
];

const INITIAL_ONBOARDING = [
  {
    employeeId: "emp-3",
    documents: [
      { name: "National ID Proof", status: "uploaded", size: "2.4 MB", uploadedAt: "2023-05-15", isEncrypted: true },
      { name: "Tax Identification Certificate", status: "uploaded", size: "1.8 MB", uploadedAt: "2023-05-15", isEncrypted: true },
      { name: "Signed Employment Contract", status: "uploaded", size: "4.2 MB", uploadedAt: "2023-05-18", isEncrypted: true }
    ],
    checklist: {
      slackInvited: true,
      emailProvisioned: true,
      githubAccess: true,
      vpnAccess: true,
      welcomeKitSent: true
    }
  },
  {
    employeeId: "emp-6",
    documents: [
      { name: "National ID Proof", status: "uploaded", size: "3.1 MB", uploadedAt: "2024-02-12", isEncrypted: true },
      { name: "Tax Identification Certificate", status: "uploaded", size: "1.5 MB", uploadedAt: "2024-02-12", isEncrypted: true },
      { name: "Signed Employment Contract", status: "pending", size: null, uploadedAt: null, isEncrypted: false }
    ],
    checklist: {
      slackInvited: true,
      emailProvisioned: true,
      githubAccess: false,
      vpnAccess: false,
      welcomeKitSent: true
    }
  },
  {
    employeeId: "emp-7",
    documents: [
      { name: "National ID Proof", status: "uploaded", size: "2.8 MB", uploadedAt: "2023-10-28", isEncrypted: true },
      { name: "Tax Identification Certificate", status: "pending", size: null, uploadedAt: null, isEncrypted: false },
      { name: "Signed Employment Contract", status: "uploaded", size: "3.9 MB", uploadedAt: "2023-10-30", isEncrypted: true }
    ],
    checklist: {
      slackInvited: true,
      emailProvisioned: true,
      githubAccess: true,
      vpnAccess: true,
      welcomeKitSent: true
    }
  }
];
