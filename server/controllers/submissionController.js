const { Submission, Loan, User } = require('../models');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { generateImageHash } = require('../utils/helpers');

// Placeholder AI validation - returns mock risk score and flags
const runAIVirtualValidation = async (payload) => {
  const { loanType, assetType, latitude, longitude, imageUrl } = payload;
  let riskScore = Math.floor(Math.random() * 40) + 10;
  if (latitude < 8 || latitude > 37 || longitude < 68 || longitude > 97) {
    riskScore += 25;
  }
  const duplicateCheck = Math.random() > 0.85;
  if (duplicateCheck) riskScore += 20;
  const objectDetected = Math.random() > 0.2;
  const geoMismatch = Math.random() > 0.9;
  if (geoMismatch) riskScore += 15;
  return {
    riskScore: Math.min(100, riskScore),
    duplicateCheck,
    objectDetected,
    geoMismatch,
  };
};

exports.createSubmission = async (req, res, next) => {
  try {
    const { loanId, latitude, longitude, timestamp } = req.body;
    const file = req.file;

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized.' });
    }
    if (!loanId || latitude === undefined || longitude === undefined || !timestamp) {
      return res.status(400).json({
        success: false,
        message: 'loanId, latitude, longitude, timestamp are required.',
      });
    }
    if (!file || !file.path) {
      return res.status(400).json({ success: false, message: 'Image or video file is required.' });
    }

    const loan = await Loan.findById(loanId);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found.' });
    if (loan.beneficiaryId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not your loan.' });
    }

    const imageUrl = '/uploads/' + path.basename(file.path);
    const buffer = fs.readFileSync(file.path);
    const imageHash = generateImageHash(buffer);

    const existingHash = await Submission.findOne({ imageHash, beneficiaryId: req.user._id });
    const duplicateCheck = !!existingHash;

    const aiResult = await runAIVirtualValidation({
      loanType: loan.loanType,
      assetType: loan.assetType,
      latitude: Number(latitude),
      longitude: Number(longitude),
      imageUrl,
    });

    const submission = await Submission.create({
      beneficiaryId: req.user._id,
      loanId,
      imageUrl,
      latitude: Number(latitude),
      longitude: Number(longitude),
      timestamp: new Date(timestamp),
      aiRiskScore: duplicateCheck ? Math.min(100, aiResult.riskScore + 30) : aiResult.riskScore,
      duplicateCheck: duplicateCheck || aiResult.duplicateCheck,
      objectDetected: aiResult.objectDetected,
      geoMismatch: aiResult.geoMismatch,
      imageHash,
    });

    const populated = await Submission.findById(submission._id)
      .populate('loanId')
      .populate('beneficiaryId', 'name mobile district');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

exports.getSubmissions = async (req, res, next) => {
  try {
    const { beneficiaryId, loanId, officerStatus, district, loanType, minRisk, maxRisk, page = 1, limit = 20 } = req.query;
    const query = {};

    if (beneficiaryId) query.beneficiaryId = beneficiaryId;
    if (loanId) query.loanId = loanId;
    if (officerStatus) query.officerStatus = officerStatus;

    if (district || loanType || minRisk !== undefined || maxRisk !== undefined) {
      const loanQuery = {};
      if (loanType) loanQuery.loanType = loanType;
      if (district) {
        const users = await User.find({ district: new RegExp(district, 'i'), role: 'beneficiary' }).distinct('_id');
        loanQuery.beneficiaryId = { $in: users };
      }
      const loanIds = await Loan.find(loanQuery).distinct('_id');
      query.loanId = { $in: loanIds };
      if (minRisk !== undefined) {
        query.aiRiskScore = query.aiRiskScore || {};
        query.aiRiskScore.$gte = Number(minRisk);
      }
      if (maxRisk !== undefined) {
        query.aiRiskScore = query.aiRiskScore || {};
        query.aiRiskScore.$lte = Number(maxRisk);
      }
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [submissions, total] = await Promise.all([
      Submission.find(query)
        .populate('beneficiaryId', 'name mobile district')
        .populate('loanId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10))
        .lean(),
      Submission.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: submissions,
      pagination: { page: parseInt(page, 10), limit: parseInt(limit, 10), total },
    });
  } catch (err) {
    next(err);
  }
};

exports.getSubmissionById = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('beneficiaryId', 'name mobile district')
      .populate('loanId')
      .populate('reviewedBy', 'name mobile');
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found.' });
    res.status(200).json({ success: true, data: submission });
  } catch (err) {
    next(err);
  }
};

exports.updateOfficerStatus = async (req, res, next) => {
  try {
    const { officerStatus, officerRemarks } = req.body;
    if (!['Pending', 'Approved', 'Rejected'].includes(officerStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid officerStatus.' });
    }

    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      {
        officerStatus,
        officerRemarks: officerRemarks || '',
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      },
      { new: true }
    )
      .populate('beneficiaryId', 'name mobile district')
      .populate('loanId');

    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found.' });
    res.status(200).json({ success: true, data: submission });
  } catch (err) {
    next(err);
  }
};

exports.getMySubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ beneficiaryId: req.user._id })
      .populate('loanId')
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json({ success: true, data: submissions });
  } catch (err) {
    next(err);
  }
};

exports.getOfficerSubmissions = async (req, res, next) => {
  try {
    const loanIds = await Loan.find({ assignedOfficerId: req.user._id }).distinct('_id');
    const { officerStatus, page = 1, limit = 20 } = req.query;
    const query = { loanId: { $in: loanIds } };
    if (officerStatus) query.officerStatus = officerStatus;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [submissions, total] = await Promise.all([
      Submission.find(query)
        .populate('beneficiaryId', 'name mobile district')
        .populate('loanId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10))
        .lean(),
      Submission.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: submissions,
      pagination: { page: parseInt(page, 10), limit: parseInt(limit, 10), total },
    });
  } catch (err) {
    next(err);
  }
};

exports.aiValidate = async (req, res, next) => {
  try {
    const { loanType, assetType, imageUrl, latitude, longitude, timestamp } = req.body;
    const result = await runAIVirtualValidation({
      loanType: loanType || 'Other',
      assetType: assetType || '',
      latitude: Number(latitude) || 0,
      longitude: Number(longitude) || 0,
      imageUrl: imageUrl || '',
    });
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};
