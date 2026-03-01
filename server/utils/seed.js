const mongoose = require('mongoose');
require('dotenv').config();
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { User, Loan, Submission } = require('../models');
const bcrypt = require('bcryptjs');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await User.deleteMany({});
    await Loan.deleteMany({});
    await Submission.deleteMany({});

    const admin = await User.create({
      name: 'System Admin',
      mobile: '9999999999',
      role: 'admin',
      district: 'Central',
      password: 'admin123',
    });

    const officers = await User.insertMany([
      { name: 'Officer One', mobile: '8888888881', role: 'officer', district: 'Mumbai', password: 'officer123' },
      { name: 'Officer Two', mobile: '8888888882', role: 'officer', district: 'Delhi', password: 'officer123' },
    ]);

    const beneficiaries = await User.insertMany([
      { name: 'Ramesh Kumar', mobile: '7777777701', role: 'beneficiary', district: 'Mumbai', password: 'ben123' },
      { name: 'Sita Devi', mobile: '7777777702', role: 'beneficiary', district: 'Mumbai', password: 'ben123' },
      { name: 'Amit Singh', mobile: '7777777703', role: 'beneficiary', district: 'Delhi', password: 'ben123' },
      { name: 'Priya Sharma', mobile: '7777777704', role: 'beneficiary', district: 'Delhi', password: 'ben123' },
      { name: 'Vijay Patel', mobile: '7777777705', role: 'beneficiary', district: 'Mumbai', password: 'ben123' },
    ]);

    const loans = await Loan.insertMany([
      { beneficiaryId: beneficiaries[0]._id, loanType: 'Self-Employment', loanAmount: 50000, assetType: 'Sewing Machine', sanctionDate: new Date('2024-01-15'), assignedOfficerId: officers[0]._id },
      { beneficiaryId: beneficiaries[0]._id, loanType: 'Education', loanAmount: 75000, assetType: 'Laptop', sanctionDate: new Date('2024-02-01'), assignedOfficerId: officers[0]._id },
      { beneficiaryId: beneficiaries[1]._id, loanType: 'Agriculture', loanAmount: 100000, assetType: 'Tractor Equipment', sanctionDate: new Date('2024-01-20'), assignedOfficerId: officers[0]._id },
      { beneficiaryId: beneficiaries[2]._id, loanType: 'MSME', loanAmount: 200000, assetType: 'Workshop Tools', sanctionDate: new Date('2024-02-10'), assignedOfficerId: officers[1]._id },
      { beneficiaryId: beneficiaries[3]._id, loanType: 'Housing', loanAmount: 300000, assetType: 'Construction Material', sanctionDate: new Date('2024-03-01'), assignedOfficerId: officers[1]._id },
      { beneficiaryId: beneficiaries[4]._id, loanType: 'Self-Employment', loanAmount: 60000, assetType: 'Mobile Shop Inventory', sanctionDate: new Date('2024-02-15'), assignedOfficerId: officers[0]._id },
    ]);

    await Submission.insertMany([
      { beneficiaryId: beneficiaries[0]._id, loanId: loans[0]._id, imageUrl: '/sample1.jpg', latitude: 19.0760, longitude: 72.8777, timestamp: new Date(), aiRiskScore: 15, duplicateCheck: false, objectDetected: true, geoMismatch: false, officerStatus: 'Approved', officerRemarks: 'Verified.', reviewedBy: officers[0]._id, reviewedAt: new Date() },
      { beneficiaryId: beneficiaries[1]._id, loanId: loans[2]._id, imageUrl: '/sample2.jpg', latitude: 19.0760, longitude: 72.8777, timestamp: new Date(), aiRiskScore: 45, duplicateCheck: false, objectDetected: true, geoMismatch: false, officerStatus: 'Pending' },
      { beneficiaryId: beneficiaries[2]._id, loanId: loans[3]._id, imageUrl: '/sample3.jpg', latitude: 28.7041, longitude: 77.1025, timestamp: new Date(), aiRiskScore: 78, duplicateCheck: true, objectDetected: true, geoMismatch: true, officerStatus: 'Rejected', officerRemarks: 'Geo mismatch.', reviewedBy: officers[1]._id, reviewedAt: new Date() },
    ]);

    console.log('Seed data created successfully.');
    console.log('Admin: 9999999999 / admin123');
    console.log('Officers: 8888888881, 8888888882 / officer123');
    console.log('Beneficiaries: 7777777701-7777777705 / ben123');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
