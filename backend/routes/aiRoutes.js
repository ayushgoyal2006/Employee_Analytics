const express = require('express');
const { getRecommendation, rankEmployees } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All AI routes are protected
router.use(protect);

router.post('/recommend', getRecommendation);
router.get('/rank', rankEmployees);

module.exports = router;
