const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All admin routes require admin role
router.use(authenticateToken, authorizeRoles('admin'));

router.get('/dashboard', adminController.getDashboardStats);

// Student management
router.get('/students', adminController.getStudents);
router.put('/students/:id', adminController.updateStudent);
router.delete('/students/:id', adminController.deleteStudent);

// Company management
router.get('/companies', adminController.getCompanies);
router.put('/companies/:id', adminController.updateCompany);
router.patch('/companies/:id/verification', adminController.updateCompanyVerification);
router.delete('/companies/:id', adminController.deleteCompany);

// Internship management
router.get('/internships', adminController.getAllInternships);
router.patch('/internships/:id/status', adminController.updateInternshipStatus);
router.delete('/internships/:id', adminController.deleteInternship);

// Applications
router.get('/applications', adminController.getAllApplications);

// Reports
router.get('/reports', adminController.getReports);

// Announcements
router.get('/announcements', adminController.getAnnouncements);
router.post('/announcements', adminController.createAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);

module.exports = router;
