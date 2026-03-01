const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const upload = require('../middleware/upload');

router.post('/ai/validate', submissionController.aiValidate);

router.use(protect);

router.post('/', authorize('beneficiary'), upload.single('file'), submissionController.createSubmission);
router.get('/my', authorize('beneficiary'), submissionController.getMySubmissions);
router.get('/officer', authorize('officer'), submissionController.getOfficerSubmissions);
router.get('/', (req, res, next) => {
  if (req.user.role === 'admin') return submissionController.getSubmissions(req, res, next);
  if (req.user.role === 'officer') return submissionController.getOfficerSubmissions(req, res, next);
  return res.status(403).json({ success: false, message: 'Forbidden.' });
});
router.get('/:id', submissionController.getSubmissionById);
router.put('/:id/status', authorize('officer', 'admin'), submissionController.updateOfficerStatus);

module.exports = router;
