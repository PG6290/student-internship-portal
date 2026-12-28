const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

// All student routes require student role
router.use(authenticateToken, authorizeRoles('student'));

router.get('/profile', studentController.getProfile);
router.put('/profile', uploadResume.single('resume'), studentController.updateProfile);
router.post('/change-password', studentController.changePassword);
router.get('/applications', studentController.getMyApplications);
router.post('/applications', uploadResume.single('resume'), studentController.applyForInternship);
router.patch('/applications/:id/withdraw', studentController.withdrawApplication);

module.exports = router;
