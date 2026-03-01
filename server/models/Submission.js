const mongoose = require('mongoose');

const OFFICER_STATUS = ['Pending', 'Approved', 'Rejected'];

const submissionSchema = new mongoose.Schema(
  {
    beneficiaryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    loanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Loan',
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    timestamp: {
      type: Date,
      required: true,
    },
    aiRiskScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    duplicateCheck: {
      type: Boolean,
      default: false,
    },
    objectDetected: {
      type: Boolean,
      default: false,
    },
    geoMismatch: {
      type: Boolean,
      default: false,
    },
    officerStatus: {
      type: String,
      enum: OFFICER_STATUS,
      default: 'Pending',
    },
    officerRemarks: {
      type: String,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    imageHash: {
      type: String,
      default: '',
    },
    syncedFromOffline: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

submissionSchema.index({ beneficiaryId: 1, createdAt: -1 });
submissionSchema.index({ loanId: 1 });
submissionSchema.index({ officerStatus: 1 });

module.exports = mongoose.model('Submission', submissionSchema);
