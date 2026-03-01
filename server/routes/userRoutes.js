const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.use(protect);
router.use(authorize('admin'));

router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.post('/officers', userController.addOfficer);
router.post('/beneficiaries', userController.addBeneficiary);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
