const Employee = require('../models/Employee');

/**
 * Generates a unique employee code in the format WS-XXXX.
 * Auto-increments based on the last employee code in the database.
 */
const generateEmployeeId = async () => {
  const lastEmployee = await Employee.findOne()
    .sort({ createdAt: -1 })
    .select('employeeCode');

  if (!lastEmployee || !lastEmployee.employeeCode) {
    return 'WS-0001';
  }

  const lastNumber = parseInt(lastEmployee.employeeCode.split('-')[1], 10);
  const nextNumber = lastNumber + 1;

  return `WS-${String(nextNumber).padStart(4, '0')}`;
};

module.exports = generateEmployeeId;
