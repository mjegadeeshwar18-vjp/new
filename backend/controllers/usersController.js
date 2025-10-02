const User = require('../models/User');
const LoanApplication = require('../models/LoanApplication');
const Transaction = require('../models/Transaction');

// Hardcoded KYC test data
const kycTestData = {
    validPANs: {
      "ABCDE1234F": { cibilScore: 720, creditHistory: "Good payment history" },
      "FGHIJ5678K": { cibilScore: 750, creditHistory: "Excellent payment record" },
      "LMNOP9012Q": { cibilScore: 580, creditHistory: "Some delayed payments" },
      "QRSTU3456V": { cibilScore: 650, creditHistory: "Average payment history" }
    },
    testOTP: "123456"
};

// @desc    Get dashboard data based on user role
// @route   GET /api/users/dashboard
exports.getDashboardData = async (req, res) => {
    try {
        const user = req.user;
        let data = {};

        if (user.role === 'borrower') {
            const borrowerLoans = await LoanApplication.find({ borrowerId: user._id }).sort({ appliedDate: -1 });
            data.loans = borrowerLoans;
        } else if (user.role === 'lender') {
            const lenderTransactions = await Transaction.find({ userId: user._id });
            const totalInvested = lenderTransactions.filter(t => t.type === 'investment').reduce((sum, t) => sum + t.amount, 0);
            const totalReturns = lenderTransactions.filter(t => t.type === 'return').reduce((sum, t) => sum + t.amount, 0);
            const investments = lenderTransactions.filter(t => t.type === 'investment');

            data.totalInvested = totalInvested;
            data.totalReturns = totalReturns;
            data.investments = investments;
        }

        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Verify PAN number for KYC
// @route   POST /api/users/kyc/pan
exports.verifyPAN = async (req, res) => {
    const { panNumber } = req.body;
    const panData = kycTestData.validPANs[panNumber.toUpperCase()];

    if (panData) {
        const user = await User.findById(req.user.id);
        user.panNumber = panNumber.toUpperCase();
        user.creditScore = panData.cibilScore;
        await user.save();
        
        res.status(200).json({ success: true, data: { ...panData, panNumber: user.panNumber } });
    } else {
        res.status(404).json({ success: false, message: 'PAN not found in test database' });
    }
};

// @desc    Verify OTP for KYC
// @route   POST /api/users/kyc/otp
exports.verifyOTP = async (req, res) => {
    const { otp } = req.body;

    if (otp === kycTestData.testOTP) {
        const user = await User.findById(req.user.id);
        user.kycStatus = 'completed';
        user.kycVerified = true;
        await user.save();
        
        // Return updated user object
        const updatedUser = user.toObject();
        delete updatedUser.password;
        
        res.status(200).json({ success: true, message: 'OTP verified successfully', data: updatedUser });
    } else {
        res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
};