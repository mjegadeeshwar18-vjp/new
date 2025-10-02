const express = require('express');
const { applyForLoan, getLoanOpportunities, investInLoan } = require('../controllers/loansController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/apply', protect, authorize('borrower'), applyForLoan);
router.get('/opportunities', protect, authorize('lender'), getLoanOpportunities);
router.post('/:id/invest', protect, authorize('lender'), investInLoan);

module.exports = router;