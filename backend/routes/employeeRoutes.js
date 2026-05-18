const express = require('express');
const { body } = require('express-validator');
const {
  addEmployee,
  getAllEmployees,
  getEmployeeById,
  searchEmployees,
  updateEmployee,
  deleteEmployee,
} = require('../controllers/employeeController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const employeeValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('skills').isArray({ min: 1 }).withMessage('At least one skill is required'),
  body('performanceScore')
    .notEmpty().withMessage('Performance score is required')
    .isFloat({ min: 0, max: 100 }).withMessage('Performance score must be between 0 and 100'),
  body('experience').notEmpty().withMessage('Experience is required').isFloat({ min: 0 }).withMessage('Experience cannot be negative'),
];

// All routes are protected
router.use(protect);

router.route('/').get(getAllEmployees).post(employeeValidation, addEmployee);
router.get('/search', searchEmployees);
router.route('/:id').get(getEmployeeById).put(employeeValidation, updateEmployee).delete(deleteEmployee);

module.exports = router;
