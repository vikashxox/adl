const { User } = require('../models');
const {
  generateOTP,
  generateTokens,
  setRefreshTokenCookie,
  verifyRefreshToken,
} = require('../utils/authHelpers');

exports.requestOTP = async (req, res, next) => {
  try {
    const { mobile } = req.body;
    if (!mobile) {
      return res.status(400).json({ success: false, message: 'Mobile number is required.' });
    }
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10) {
      return res.status(400).json({ success: false, message: 'Invalid mobile number.' });
    }

    let user = await User.findOne({ mobile: cleanMobile });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this mobile number. Please contact admin.',
      });
    }

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    // Simulated OTP - in production you would send SMS here
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DEV] OTP for ${cleanMobile}: ${otp}`);
    }

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully.',
      ...(process.env.NODE_ENV !== 'production' && { simulatedOtp: otp }),
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyOTP = async (req, res, next) => {
  try {
    const { mobile, otp } = req.body;
    if (!mobile || !otp) {
      return res.status(400).json({ success: false, message: 'Mobile and OTP are required.' });
    }
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);

    const user = await User.findOne({ mobile: cleanMobile }).select('+otp +otpExpires');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP.' });
    }
    if (user.otpExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP expired. Request a new one.' });
    }

    user.otp = undefined;
    user.otpExpires = undefined;
    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    setRefreshTokenCookie(res, refreshToken);

    const userObj = await User.findById(user._id).select('-password -refreshToken -otp -otpExpires');

    res.status(200).json({
      success: true,
      user: userObj,
      accessToken,
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    });
  } catch (err) {
    next(err);
  }
};

exports.refreshAccessToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Refresh token required.' });
    }

    const user = await verifyRefreshToken(token);
    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    setRefreshTokenCookie(res, refreshToken);

    res.status(200).json({
      success: true,
      accessToken,
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
};

exports.logout = async (req, res, next) => {
  try {
    if (req.user?._id) {
      await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
    }
    res.clearCookie('refreshToken');
    res.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshToken -otp -otpExpires');
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};
