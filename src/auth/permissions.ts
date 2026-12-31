/**
 * Every permission the API checks. Roles are dynamic (stored in MongoDB and
 * editable at runtime) and are built by picking from this list. Add a new
 * entry here whenever a new protected endpoint is added.
 */
export const PERMISSION_GROUPS = {
  inventory: {
    'inventory.read': 'View products and stock',
    'inventory.create': 'Add products',
    'inventory.update': 'Edit products',
    'inventory.delete': 'Delete products',
    'inventory.adjust': 'Manually adjust stock',
  },
  branch: {
    'branch.manage': 'Create, edit and deactivate branches',
  },
  stock: {
    'stock.read': 'View stock transfers and stock counts',
    'stock.transfer': 'Transfer stock between branches',
    'stock.count': 'Record physical stock counts (shortage)',
    'stock.report': 'View low-stock and shortage reports',
  },
  employee: {
    'employee.read': 'View employees',
    'employee.manage': 'Add, edit and deactivate employees',
  },
  attendance: {
    'attendance.read': 'View attendance, shifts, holidays and reports',
    'attendance.manage':
      'Edit attendance, punches, shifts and holidays; import punches',
    'attendance.device': 'Add and manage attendance machines',
  },
  loan: {
    'loan.read': 'View employee loans and advances',
    'loan.manage': 'Give loans/advances and record repayments',
  },
  leave: {
    'leave.apply': 'Apply for own leave',
    'leave.read': 'View all leave requests and balances',
    'leave.manage': 'Approve/reject leaves and manage leave types',
  },
  payroll: {
    'payroll.read': 'View salary slips',
    'payroll.manage': 'Generate, edit and pay salaries',
  },
  finance: {
    'finance.read': 'View expenses, other income and recurring expenses',
    'finance.manage': 'Add/edit expenses, income, categories and recurring',
    'finance.report': 'View profit & loss report',
  },
  bill: {
    'bill.read': 'View utility bills',
    'bill.manage': 'Add, pay and edit utility bills / prepaid recharges',
  },
  payment: {
    'payment.manage': 'Add/edit payment methods (Cash, Card, JazzCash...)',
  },
  customer: {
    'customer.read': 'View customers, udhaar balances and khata',
    'customer.manage': 'Add/edit customers and credit limits',
    'customer.collect': 'Receive udhaar payments from customers',
  },
  closing: {
    'closing.read': 'View day closing / cash drawer report',
    'closing.manage': 'Close and reopen the day',
  },
  fbr: {
    'fbr.manage': 'FBR settings per branch, status and re-sending',
  },
  partner: {
    'partner.read': 'View partners, shares, balances and statements',
    'partner.manage':
      'Manage partners, investments, withdrawals and profit distribution',
  },
  category: {
    'category.read': 'View categories',
    'category.manage': 'Create, edit and delete categories',
  },
  offer: {
    'offer.read': 'View discounts and offers',
    'offer.manage': 'Create, edit and delete discounts and offers',
  },
  purchase: {
    'purchase.read': 'View purchases',
    'purchase.create': 'Record purchases',
    'purchase.update': 'Edit purchase details',
    'purchase.delete': 'Delete purchases',
  },
  sale: {
    'sale.read': 'View sales and download invoices',
    'sale.create': 'Record sales',
    'sale.update': 'Edit sale details',
    'sale.delete': 'Delete (void) sales',
    'sale.summary': 'View sales summary / revenue',
  },
  role: {
    'role.read': 'View roles',
    'role.manage': 'Create, edit and delete roles',
  },
  user: {
    'user.read': 'View users',
    'user.manage': 'Create, edit and delete users',
  },
} as const;

type Groups = typeof PERMISSION_GROUPS;
export type Permission = {
  [G in keyof Groups]: keyof Groups[G];
}[keyof Groups];

export const ALL_PERMISSIONS = Object.values(PERMISSION_GROUPS).flatMap(
  (group) => Object.keys(group),
) as Permission[];
