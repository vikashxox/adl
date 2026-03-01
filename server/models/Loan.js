const mongoose = require('mongoose');

const LOAN_TYPES = ['Self-Employment', 'Education', 'Agriculture', 'MSME', 'Housing', 'Other'];
const LOAN_STATUS = ['Active', 'Closed', 'Defaulted'];

const loanSchema = new mongoose.Schema(
  {
    beneficiaryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    loanType: {
      type: String,
      enum: LOAN_TYPES,
      required: true,
    },
    loanAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    assetType: {
      type: String,
      required: true,
      trim: true,
    },
    sanctionDate: {
      type: Date,
      required: true,
    },
    repaymentPeriod: {
      type: Number,
      default: 12,
      min: 1,
    },
    interestRate: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: LOAN_STATUS,
      default: 'Active',
    },
    assignedOfficerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Loan', loanSchema);
