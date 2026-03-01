const { User, Loan, Submission } = require('../models');
const bcrypt = require('bcryptjs');
const { sanitize } = require('../utils/helpers');

exports.getUsers = async (req, res, next) => {
  try {
    const { role, district, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role) query.role = role;
    if (district) query.district = new RegExp(district, 'i');
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { mobile: new RegExp(search, 'i') },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [users, total] = await Promise.all([
      User.find(query).select('-password -refreshToken -otp -otpExpires').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit, 10)).lean(),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: users,
      pagination: { page: parseInt(page, 10), limit: parseInt(limit, 10), total },
    });
  } catch (err) {
    next(err);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshToken -otp -otpExpires');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.addOfficer = async (req, res, next) => {
  try {
    const { name, mobile, district, password } = req.body;
    if (!name || !mobile || !password) {
      return res.status(400).json({ success: false, message: 'Name, mobile and password are required.' });
    }
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10) {
      return res.status(400).json({ success: false, message: 'Invalid mobile number.' });
    }

    const existing = await User.findOne({ mobile: cleanMobile });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Mobile number already registered.' });
    }

    const user = await User.create({
      name: sanitize(name),
      mobile: cleanMobile,
      role: 'officer',
      district: sanitize(district || ''),
      password,
    });

    const userObj = await User.findById(user._id).select('-password -refreshToken -otp -otpExpires');
    res.status(201).json({ success: true, data: userObj });
  } catch (err) {
    next(err);
  }
};

exports.addBeneficiary = async (req, res, next) => {
  try {
    const { name, mobile, district, password } = req.body;
    if (!name || !mobile || !password) {
      return res.status(400).json({ success: false, message: 'Name, mobile and password are required.' });
    }
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10) {
      return res.status(400).json({ success: false, message: 'Invalid mobile number.' });
    }

    const existing = await User.findOne({ mobile: cleanMobile });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Mobile number already registered.' });
    }

    const user = await User.create({
      name: sanitize(name),
      mobile: cleanMobile,
      role: 'beneficiary',
      district: sanitize(district || ''),
      password,
    });

    const userObj = await User.findById(user._id).select('-password -refreshToken -otp -otpExpires');
    res.status(201).json({ success: true, data: userObj });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { name, district, role } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = sanitize(name);
    if (district !== undefined) updates.district = sanitize(district);
    if (role !== undefined && ['beneficiary', 'officer', 'admin'].includes(role)) updates.role = role;

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select('-password -refreshToken -otp -otpExpires');

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.status(200).json({ success: true, message: 'User deleted.' });
  } catch (err) {
    next(err);
  }
};
