const ROLE_ACCESS = {
  Dashboard: ['Admin', 'Site_Manager', 'Accountant', 'Supervisor', 'Mechanic', 'Heavy_Operator', 'Light_Driver'],
  Equipment: ['Admin', 'Site_Manager', 'Supervisor', 'Mechanic'],
  Sites: ['Admin', 'Site_Manager', 'Supervisor'],
  Staff: ['Admin', 'Site_Manager'],
  Maintenance: ['Admin', 'Site_Manager', 'Mechanic', 'Supervisor'],
  'Activity Log': ['Admin', 'Site_Manager', 'Supervisor'],
  Fuel: ['Admin', 'Site_Manager', 'Accountant', 'Supervisor'],
  Inventory: ['Admin', 'Mechanic', 'Site_Manager'],
  Finance: ['Admin', 'Accountant', 'Site_Manager'],
  Vendors: ['Admin', 'Accountant', 'Site_Manager'],
  Attendance: ['Admin', 'Site_Manager', 'Supervisor', 'Heavy_Operator', 'Light_Driver'],
  Inquiries: ['Admin', 'Site_Manager', 'Accountant'],
}

export function canAccess(role, module) {
  return ROLE_ACCESS[module]?.includes(role) ?? false
}

export function canManageFinance(role) {
  return ['Admin', 'Accountant'].includes(role)
}

export function canCreate(role) {
  return !['Heavy_Operator', 'Light_Driver'].includes(role)
}
