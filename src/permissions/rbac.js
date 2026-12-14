// Centralized Role-Based Access Control (RBAC) for MaskLens
// Matches navigation matrix (R1), role switcher (R2), and permission matrix (G2).

export const ROLES = {
  TELLER: 'teller',
  CSO: 'cso',
  BRANCH_MANAGER: 'branch_manager',
  DATA_ANALYST: 'data_analyst',
  AUDITOR: 'auditor',
  DBA: 'dba',
  SECURITY_ADMIN: 'security_admin',
};

export const ROLE_META = {
  [ROLES.TELLER]: {
    id: ROLES.TELLER,
    label: 'Teller',
    fullLabel: 'Teller / Cashier',
    initials: 'AK',
    userName: 'Arun Kumar',
    email: 'arun.kumar@bank.com',
    branch: 'Chennai Main',
    switchSubtitle: 'Chennai Main · Lookup only',
    bannerText: 'You can search customers in Chennai Main Branch. Sensitive IDs and cards are masked.',
    defaultRoute: '/overview',
  },
  [ROLES.CSO]: {
    id: ROLES.CSO,
    label: 'Customer Service Officer',
    fullLabel: 'Customer Service Officer',
    initials: 'MJ',
    userName: 'Meera Joshi',
    email: 'meera.joshi@bank.com',
    branch: 'Chennai Main',
    switchSubtitle: 'Chennai Main · Profiles & complaints',
    bannerText: 'You manage customer profiles and service complaints. Government IDs and card numbers stay masked.',
    defaultRoute: '/overview',
  },
  [ROLES.BRANCH_MANAGER]: {
    id: ROLES.BRANCH_MANAGER,
    label: 'Branch Manager',
    fullLabel: 'Branch Manager',
    initials: 'SB',
    userName: 'Suresh B',
    email: 'suresh.b@bank.com',
    branch: 'Chennai Main',
    switchSubtitle: 'Chennai Main · Branch reports & staff',
    bannerText: 'You oversee Chennai Main Branch reports, approvals, and staff activity. Other branches are blocked.',
    defaultRoute: '/overview',
  },
  [ROLES.DATA_ANALYST]: {
    id: ROLES.DATA_ANALYST,
    label: 'Data Analyst',
    fullLabel: 'Data Analyst',
    initials: 'NR',
    userName: 'Nikhil Rao',
    email: 'nikhil.rao@bank.com',
    branch: 'Head Office Analytics',
    switchSubtitle: 'Approved datasets & SQL queries',
    bannerText: 'You can run SELECT queries on approved datasets. Direct PII columns are hashed or redacted.',
    defaultRoute: '/overview',
  },
  [ROLES.AUDITOR]: {
    id: ROLES.AUDITOR,
    label: 'Auditor',
    fullLabel: 'Auditor / Compliance Officer',
    initials: 'MI',
    userName: 'Meena Iyer',
    email: 'meena.iyer@bank.com',
    branch: 'Compliance & Audit',
    switchSubtitle: 'Read-only logs & compliance',
    bannerText: 'You have read-only access to audit trails, verification checks, and compliance reports.',
    defaultRoute: '/overview',
  },
  [ROLES.DBA]: {
    id: ROLES.DBA,
    label: 'DBA',
    fullLabel: 'DBA / IT Administrator',
    initials: 'RM',
    userName: 'Rohan Mehta',
    email: 'rohan.mehta@bank.com',
    branch: 'Infrastructure Ops',
    switchSubtitle: 'Connections & discovery (no customer values)',
    bannerText: 'You manage database connections, schema discovery, and health. Customer sample values are always hidden.',
    defaultRoute: '/overview',
  },
  [ROLES.SECURITY_ADMIN]: {
    id: ROLES.SECURITY_ADMIN,
    label: 'Security Administrator',
    fullLabel: 'Security Administrator',
    initials: 'PN',
    userName: 'Priya Nair',
    email: 'priya.nair@bank.com',
    branch: 'All branches',
    switchSubtitle: 'Bank-wide · Policies, classification & access',
    bannerText: 'You manage classification, policies and access. MaskLens shows masked values only.',
    defaultRoute: '/overview',
  },
};

export const ROLE_LIST = [
  ROLE_META[ROLES.TELLER],
  ROLE_META[ROLES.CSO],
  ROLE_META[ROLES.BRANCH_MANAGER],
  ROLE_META[ROLES.DATA_ANALYST],
  ROLE_META[ROLES.AUDITOR],
  ROLE_META[ROLES.DBA],
  ROLE_META[ROLES.SECURITY_ADMIN],
];

// Sidebar navigation structure per role — matches R1.dc.html and per-role artboards
export function getRoleNavigation(roleId, pendingCount = 9) {
  switch (roleId) {
    case ROLES.TELLER:
      return [
        { type: 'link', path: '/overview', label: 'Overview', icon: 'home' },
        { type: 'group', label: 'Work' },
        { type: 'link', path: '/customer-lookup', label: 'Customer Lookup', icon: 'search' },
        { type: 'link', path: '/explain', label: 'Explain My Mask', icon: 'infoCircle' },
        { type: 'group', label: 'Account' },
        { type: 'link', path: '/settings', label: 'Settings', icon: 'sliders' },
      ];
    case ROLES.CSO:
      return [
        { type: 'link', path: '/overview', label: 'Overview', icon: 'home' },
        { type: 'group', label: 'Work' },
        { type: 'link', path: '/customer-profiles', label: 'Customer Profiles', icon: 'users' },
        { type: 'link', path: '/complaints', label: 'Complaints', icon: 'messageSquare' },
        { type: 'link', path: '/explain', label: 'Explain My Mask', icon: 'infoCircle' },
        { type: 'group', label: 'Account' },
        { type: 'link', path: '/settings', label: 'Settings', icon: 'sliders' },
      ];
    case ROLES.BRANCH_MANAGER:
      return [
        { type: 'link', path: '/overview', label: 'Overview', icon: 'home' },
        { type: 'group', label: 'Branch' },
        { type: 'link', path: '/branch-reports', label: 'Branch Reports', icon: 'barChart' },
        { type: 'link', path: '/staff-activity', label: 'Staff Activity', icon: 'activity' },
        { type: 'link', path: '/explain', label: 'Explain My Mask', icon: 'infoCircle' },
        { type: 'group', label: 'Account' },
        { type: 'link', path: '/settings', label: 'Settings', icon: 'sliders' },
      ];
    case ROLES.DATA_ANALYST:
      return [
        { type: 'link', path: '/overview', label: 'Overview', icon: 'home' },
        { type: 'group', label: 'Work' },
        { type: 'link', path: '/datasets', label: 'Approved Datasets', icon: 'layers' },
        { type: 'link', path: '/query', label: 'Query Workspace', icon: 'terminal' },
        { type: 'link', path: '/explain', label: 'Explain My Mask', icon: 'infoCircle' },
        { type: 'group', label: 'Account' },
        { type: 'link', path: '/settings', label: 'Settings', icon: 'sliders' },
      ];
    case ROLES.AUDITOR:
      return [
        { type: 'link', path: '/overview', label: 'Overview', icon: 'home' },
        { type: 'group', label: 'Govern' },
        { type: 'link', path: '/audit', label: 'Audit & Verification', icon: 'fileText' },
        { type: 'link', path: '/access-history', label: 'Access History', icon: 'activity' },
        { type: 'link', path: '/compliance-reports', label: 'Compliance Reports', icon: 'barChart' },
        { type: 'group', label: 'Account' },
        { type: 'link', path: '/settings', label: 'Settings', icon: 'sliders' },
      ];
    case ROLES.DBA:
      return [
        { type: 'link', path: '/overview', label: 'Overview', icon: 'home' },
        { type: 'group', label: 'Databases' },
        { type: 'link', path: '/connections', label: 'Database Connections', icon: 'database' },
        { type: 'link', path: '/discovery', label: 'Data Discovery', icon: 'compass' },
        { type: 'link', path: '/database-health', label: 'Database Health', icon: 'activity' },
        { type: 'group', label: 'Account' },
        { type: 'link', path: '/settings', label: 'Settings', icon: 'sliders' },
      ];
    case ROLES.SECURITY_ADMIN:
    default:
      return [
        { type: 'link', path: '/overview', label: 'Overview', icon: 'home' },
        { type: 'group', label: 'Protect' },
        {
          type: 'link',
          path: '/classification',
          label: 'Classification Review',
          icon: 'checkSquare',
          badge: pendingCount > 0 ? pendingCount : null,
        },
        { type: 'link', path: '/policies', label: 'Masking Policies', icon: 'shield' },
        { type: 'group', label: 'Govern' },
        { type: 'link', path: '/security-monitoring', label: 'Security Monitoring', icon: 'alertTriangle' },
        { type: 'link', path: '/audit', label: 'Audit & Verification', icon: 'fileText' },
        { type: 'link', path: '/users', label: 'User Management', icon: 'users' },
        { type: 'link', path: '/explain', label: 'Explain My Mask', icon: 'infoCircle' },
        { type: 'group', label: 'Account' },
        { type: 'link', path: '/settings', label: 'Settings', icon: 'sliders' },
      ];
  }
}

// Route-level RBAC guards (enforced inside ProtectedRoute; unauthorized roles render AccessDenied A5)
export const ROUTE_PERMISSIONS = {
  '/overview': [ROLES.TELLER, ROLES.CSO, ROLES.BRANCH_MANAGER, ROLES.DATA_ANALYST, ROLES.AUDITOR, ROLES.DBA, ROLES.SECURITY_ADMIN],
  '/notifications': [ROLES.TELLER, ROLES.CSO, ROLES.BRANCH_MANAGER, ROLES.DATA_ANALYST, ROLES.AUDITOR, ROLES.DBA, ROLES.SECURITY_ADMIN],
  '/help': [ROLES.TELLER, ROLES.CSO, ROLES.BRANCH_MANAGER, ROLES.DATA_ANALYST, ROLES.AUDITOR, ROLES.DBA, ROLES.SECURITY_ADMIN],
  '/settings': [ROLES.TELLER, ROLES.CSO, ROLES.BRANCH_MANAGER, ROLES.DATA_ANALYST, ROLES.AUDITOR, ROLES.DBA, ROLES.SECURITY_ADMIN],
  '/navigation-matrix': [ROLES.SECURITY_ADMIN, ROLES.AUDITOR],

  // Teller
  '/customer-lookup': [ROLES.TELLER],

  // Customer Service Officer
  '/customer-profiles': [ROLES.CSO],
  '/complaints': [ROLES.CSO],

  // Branch Manager
  '/branch-reports': [ROLES.BRANCH_MANAGER],
  '/staff-activity': [ROLES.BRANCH_MANAGER],
  '/out-of-branch-blocked': [ROLES.BRANCH_MANAGER, ROLES.TELLER, ROLES.CSO],

  // Data Analyst
  '/datasets': [ROLES.DATA_ANALYST],
  '/query': [ROLES.DATA_ANALYST],

  // Explain My Mask
  '/explain': [ROLES.TELLER, ROLES.CSO, ROLES.BRANCH_MANAGER, ROLES.DATA_ANALYST, ROLES.SECURITY_ADMIN],

  // Auditor & Security Admin
  '/audit': [ROLES.AUDITOR, ROLES.SECURITY_ADMIN],
  '/access-history': [ROLES.AUDITOR],
  '/compliance-reports': [ROLES.AUDITOR],

  // DBA
  '/connections': [ROLES.DBA],
  '/discovery': [ROLES.DBA],
  '/database-health': [ROLES.DBA],

  // Security Admin
  '/classification': [ROLES.SECURITY_ADMIN],
  '/policies': [ROLES.SECURITY_ADMIN],
  '/security-monitoring': [ROLES.SECURITY_ADMIN],
  '/access-requests': [ROLES.SECURITY_ADMIN],
  '/users': [ROLES.SECURITY_ADMIN],
};

// Fine-grained action capabilities (explicitly prohibits raw customer PII for DBA and Security Admin too)
export const ACTION_CAPABILITIES = {
  canViewRawPii: () => false, // Core MaskLens invariant: no role views unmasked raw PII in MaskLens UI
  canManageConnections: (role) => role === ROLES.DBA,
  canRunDiscoveryScan: (role) => role === ROLES.DBA,
  canApproveClassification: (role) => role === ROLES.SECURITY_ADMIN,
  canManagePolicies: (role) => role === ROLES.SECURITY_ADMIN,
  canManageUsers: (role) => role === ROLES.SECURITY_ADMIN,
  canApproveAccessRequests: (role) => role === ROLES.SECURITY_ADMIN,
  canRequestAccess: (role) => [ROLES.TELLER, ROLES.CSO, ROLES.BRANCH_MANAGER, ROLES.DATA_ANALYST].includes(role),
  canRunSqlQueries: (role) => role === ROLES.DATA_ANALYST,
  canEditAuditSettings: (role) => role === ROLES.SECURITY_ADMIN,
  canEditDbConfig: (role) => role === ROLES.DBA || role === ROLES.SECURITY_ADMIN,
  canExportCompliance: (role) => role === ROLES.AUDITOR || role === ROLES.SECURITY_ADMIN,
};

export function canAccessRoute(role, path) {
  if (!role) return false;
  // Match base route prefix
  const normalized = '/' + (path.split('/')[1] || '');
  const allowed = ROUTE_PERMISSIONS[normalized];
  if (!allowed) return true;
  return allowed.includes(role);
}

export function getRouteDisplayName(path) {
  const seg = '/' + (path.split('/')[1] || '');
  const map = {
    '/overview': 'Overview',
    '/notifications': 'Notifications',
    '/help': 'Help Center',
    '/settings': 'Settings',
    '/customer-lookup': 'Customer Lookup',
    '/customer-profiles': 'Customer Profiles',
    '/complaints': 'Complaints',
    '/branch-reports': 'Branch Reports',
    '/staff-activity': 'Staff Activity',
    '/out-of-branch-blocked': 'Branch Reports',
    '/datasets': 'Approved Datasets',
    '/query': 'Query Workspace',
    '/explain': 'Explain My Mask',
    '/audit': 'Audit & Verification',
    '/access-history': 'Access History',
    '/compliance-reports': 'Compliance Reports',
    '/connections': 'Database Connections',
    '/discovery': 'Data Discovery',
    '/database-health': 'Database Health',
    '/classification': 'Classification Review',
    '/policies': 'Masking Policies',
    '/security-monitoring': 'Security Monitoring',
    '/access-requests': 'Access Requests',
    '/users': 'User Management',
    '/navigation-matrix': 'Navigation & Permissions',
  };
  return map[seg] || 'MaskLens';
}

