const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loanController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.use(protect);

router.get('/', (req, res, next) => {
  if (req.user.role === 'officer') {
    req.query.officerId = req.user._id;
  }
  return loanController.getLoans(req, res, next);
});

router.get('/beneficiary/:beneficiaryId?', (req, res, next) => {
  if (req.user.role === 'admin' && req.params.beneficiaryId) {
    return loanController.getBeneficiaryLoans(req, res, next);
  }
  if (req.user.role === 'beneficiary') {
    return loanController.getBeneficiaryLoans(req, res, next);
  }
  return res.status(403).json({ success: false, message: 'Forbidden.' });
}, loanController.getBeneficiaryLoans);

router.get('/:id', loanController.getLoanById);

router.post('/', authorize('admin'), loanController.createLoan);
router.put('/:id', authorize('admin'), loanController.updateLoan);
router.delete('/:id', authorize('admin'), loanController.deleteLoan);

module.exports = router;
