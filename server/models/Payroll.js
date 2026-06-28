const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee reference is required'],
    },
    month: {
      type: Number,
      required: [true, 'Month is required'],
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: 2020,
    },
    basicSalary: {
      type: Number,
      required: [true, 'Basic salary is required'],
      min: 0,
    },
    allowances: {
      hra: { type: Number, default: 0 },
      transport: { type: Number, default: 0 },
      medical: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    deductions: {
      tax: { type: Number, default: 0 },
      pf: { type: Number, default: 0 },
      insurance: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    bonus: {
      type: Number,
      default: 0,
      min: 0,
    },
    netSalary: {
      type: Number,
      required: [true, 'Net salary is required'],
      min: 0,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'paid', 'cancelled'],
        message: '{VALUE} is not a valid payroll status',
      },
      default: 'pending',
    },
    paymentDate: {
      type: Date,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [300, 'Remarks cannot exceed 300 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// One payroll record per employee per month/year
payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });
payrollSchema.index({ status: 1 });
payrollSchema.index({ createdAt: -1 });

// Calculate net salary before saving
payrollSchema.pre('save', function (next) {
  const totalAllowances =
    (this.allowances.hra || 0) +
    (this.allowances.transport || 0) +
    (this.allowances.medical || 0) +
    (this.allowances.other || 0);

  const totalDeductions =
    (this.deductions.tax || 0) +
    (this.deductions.pf || 0) +
    (this.deductions.insurance || 0) +
    (this.deductions.other || 0);

  this.netSalary =
    this.basicSalary + totalAllowances + (this.bonus || 0) - totalDeductions;

  next();
});

module.exports = mongoose.model('Payroll', payrollSchema);
