const express = require('express');
const router = express.Router();
const internshipController = require('../controllers/internshipController');

// Public endpoints to browse internships
router.get('/', internshipController.getInternships);
router.get('/:id', internshipController.getInternshipById);

module.exports = router;
