export const USER_ROLES = {
  SUPER_ADMIN: 'superadmin',
  HR: 'hr',
  EMPLOYEE: 'employee',
};

export const EMPLOYEE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  TERMINATED: 'terminated',
  ON_LEAVE: 'on-leave',
};

export const LEAVE_TYPES = [
  { value: 'sick', label: 'Sick Leave' },
  { value: 'casual', label: 'Casual Leave' },
  { value: 'annual', label: 'Annual Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'unpaid', label: 'Unpaid Leave' },
  { value: 'other', label: 'Other' },
];

export const LEAVE_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

export const STATUS_COLORS = {
  active: 'badge-success',
  inactive: 'badge-gray',
  terminated: 'badge-danger',
  'on-leave': 'badge-warning',
  present: 'badge-success',
  absent: 'badge-danger',
  late: 'badge-warning',
  'half-day': 'badge-warning',
  pending: 'badge-warning',
  approved: 'badge-success',
  rejected: 'badge-danger',
  paid: 'badge-success',
  cancelled: 'badge-danger',
  low: 'badge-gray',
  medium: 'badge-primary',
  high: 'badge-warning',
  urgent: 'badge-danger',
};
