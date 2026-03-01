const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', adminController.getStats);
router.get('/export/submissions', adminController.exportSubmissionsCSV);

module.exports = router;
