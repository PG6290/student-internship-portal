const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All company routes require company role
router.use(authenticateToken, authorizeRoles('company'));

router.get('/profile', companyController.getProfile);
router.put('/profile', companyController.updateProfile);
router.get('/stats', companyController.getCompanyStats);
router.get('/internships', companyController.getCompanyInternships);
router.post('/internships', companyController.createInternship);
router.put('/internships/:id', companyController.updateInternship);
router.patch('/internships/:id/close', companyController.closeInternship);
router.delete('/internships/:id', companyController.deleteInternship);
router.get('/internships/:id/applications', companyController.getInternshipApplicants);
router.patch('/applications/:id/status', companyController.updateApplicationStatus);

module.exports = router;
