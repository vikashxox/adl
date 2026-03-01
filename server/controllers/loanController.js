const { Loan, User, Submission } = require('../models');
const { sanitize } = require('../utils/helpers');

const LOAN_TYPES = ['Self-Employment', 'Education', 'Agriculture', 'MSME', 'Housing', 'Other'];

exports.getLoans = async (req, res, next) => {
  try {
    const { beneficiaryId, officerId, status, loanType, page = 1, limit = 20 } = req.query;
    const query = {};

    if (beneficiaryId) query.beneficiaryId = beneficiaryId;
    if (officerId) query.assignedOfficerId = officerId;
    if (status) query.status = status;
    if (loanType) query.loanType = loanType;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [loans, total] = await Promise.all([
      Loan.find(query).populate('beneficiaryId', 'name mobile district').populate('assignedOfficerId', 'name mobile district').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit, 10)).lean(),
      Loan.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: loans,
      pagination: { page: parseInt(page, 10), limit: parseInt(limit, 10), total },
    });
  } catch (err) {
    next(err);
  }
};

exports.getLoanById = async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate('beneficiaryId', 'name mobile district')
      .populate('assignedOfficerId', 'name mobile district');
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found.' });
    res.status(200).json({ success: true, data: loan });
  } catch (err) {
    next(err);
  }
};

exports.createLoan = async (req, res, next) => {
  try {
    const {
      beneficiaryId,
      loanType,
      loanAmount,
      assetType,
      sanctionDate,
      repaymentPeriod,
      interestRate,
      assignedOfficerId,
    } = req.body;

    if (!beneficiaryId || !loanType || !loanAmount || !assetType || !sanctionDate) {
      return res.status(400).json({
        success: false,
        message: 'beneficiaryId, loanType, loanAmount, assetType, sanctionDate are required.',
      });
    }
    if (!LOAN_TYPES.includes(loanType)) {
      return res.status(400).json({ success: false, message: 'Invalid loanType.' });
    }

    const beneficiary = await User.findById(beneficiaryId);
    if (!beneficiary || beneficiary.role !== 'beneficiary') {
      return res.status(400).json({ success: false, message: 'Invalid beneficiary.' });
    }

    const loan = await Loan.create({
      beneficiaryId,
      loanType,
      loanAmount: Number(loanAmount),
      assetType: sanitize(assetType),
      sanctionDate: new Date(sanctionDate),
      repaymentPeriod: repaymentPeriod ? Number(repaymentPeriod) : 12,
      interestRate: interestRate ? Number(interestRate) : 0,
      assignedOfficerId: assignedOfficerId || undefined,
    });

    const populated = await Loan.findById(loan._id)
      .populate('beneficiaryId', 'name mobile district')
      .populate('assignedOfficerId', 'name mobile district');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

exports.updateLoan = async (req, res, next) => {
  try {
    const allowed = [
      'loanType',
      'loanAmount',
      'assetType',
      'sanctionDate',
      'repaymentPeriod',
      'interestRate',
      'status',
      'assignedOfficerId',
    ];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) {
        if (key === 'sanctionDate') updates[key] = new Date(req.body[key]);
        else if (key === 'loanAmount' || key === 'repaymentPeriod' || key === 'interestRate')
          updates[key] = Number(req.body[key]);
        else updates[key] = req.body[key];
      }
    });
    if (updates.loanType && !LOAN_TYPES.includes(updates.loanType)) {
      return res.status(400).json({ success: false, message: 'Invalid loanType.' });
    }

    const loan = await Loan.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('beneficiaryId', 'name mobile district')
      .populate('assignedOfficerId', 'name mobile district');

    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found.' });
    res.status(200).json({ success: true, data: loan });
  } catch (err) {
    next(err);
  }
};

exports.deleteLoan = async (req, res, next) => {
  try {
    const loan = await Loan.findByIdAndDelete(req.params.id);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found.' });
    res.status(200).json({ success: true, message: 'Loan deleted.' });
  } catch (err) {
    next(err);
  }
};

exports.getBeneficiaryLoans = async (req, res, next) => {
  try {
    const id = req.user.role === 'admin' ? req.params.beneficiaryId : req.user._id;
    if (!id) return res.status(400).json({ success: false, message: 'Beneficiary ID required.' });

    const loans = await Loan.find({ beneficiaryId: id })
      .populate('assignedOfficerId', 'name mobile district')
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json({ success: true, data: loans });
  } catch (err) {
    next(err);
  }
};
