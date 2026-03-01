const { User, Loan, Submission } = require('../models');

exports.getStats = async (req, res, next) => {
  try {
    const [userCounts, loanCounts, submissionCounts, loanByType, fraudByType] = await Promise.all([
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),
      Loan.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Submission.aggregate([
        { $group: { _id: '$officerStatus', count: { $sum: 1 } } },
      ]),
      Loan.aggregate([
        { $group: { _id: '$loanType', count: { $sum: 1 } } },
      ]),
      Submission.aggregate([
        { $lookup: { from: 'loans', localField: 'loanId', foreignField: '_id', as: 'loan' } },
        { $unwind: '$loan' },
        { $match: { aiRiskScore: { $gte: 71 } } },
        { $group: { _id: '$loan.loanType', count: { $sum: 1 } } },
      ]),
    ]);

    const totalSubmissions = submissionCounts.reduce((s, x) => s + x.count, 0);
    const approved = submissionCounts.find((x) => x._id === 'Approved')?.count || 0;
    const rejected = submissionCounts.find((x) => x._id === 'Rejected')?.count || 0;
    const pending = submissionCounts.find((x) => x._id === 'Pending')?.count || 0;
    const fraudFlagged = await Submission.countDocuments({ aiRiskScore: { $gte: 71 } });

    const stats = {
      users: Object.fromEntries(userCounts.map((x) => [x._id, x.count])),
      loans: Object.fromEntries(loanCounts.map((x) => [x._id, x.count])),
      submissions: {
        total: totalSubmissions,
        approved,
        rejected,
        pending,
        fraudFlagged,
      },
      loanTypeDistribution: Object.fromEntries(loanByType.map((x) => [x._id, x.count])),
      fraudByLoanType: Object.fromEntries(fraudByType.map((x) => [x._id, x.count])),
    };

    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};

exports.exportSubmissionsCSV = async (req, res, next) => {
  try {
    const submissions = await Submission.find({})
      .populate('beneficiaryId', 'name mobile district')
      .populate('loanId')
      .populate('reviewedBy', 'name mobile')
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      'Submission ID',
      'Beneficiary Name',
      'Mobile',
      'District',
      'Loan Type',
      'Loan Amount',
      'Asset Type',
      'Latitude',
      'Longitude',
      'Timestamp',
      'AI Risk Score',
      'Duplicate',
      'Object Detected',
      'Geo Mismatch',
      'Officer Status',
      'Officer Remarks',
      'Reviewed By',
      'Created At',
    ];

    const escapeCsv = (v) => {
      const s = String(v ?? '');
      if (s.includes(',') || s.includes('"') || s.includes('\n')) return `"${s.replace(/"/g, '""')}"`;
      return s;
    };

    const rows = submissions.map((s) => [
      s._id,
      s.beneficiaryId?.name,
      s.beneficiaryId?.mobile,
      s.beneficiaryId?.district,
      s.loanId?.loanType,
      s.loanId?.loanAmount,
      s.loanId?.assetType,
      s.latitude,
      s.longitude,
      s.timestamp,
      s.aiRiskScore,
      s.duplicateCheck,
      s.objectDetected,
      s.geoMismatch,
      s.officerStatus,
      (s.officerRemarks || '').replace(/\n/g, ' '),
      s.reviewedBy?.name,
      s.createdAt,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=submissions-export.csv');
    res.send('\uFEFF' + csv);
  } catch (err) {
    next(err);
  }
};
