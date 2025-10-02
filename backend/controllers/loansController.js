const LoanApplication = require('../models/LoanApplication');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

// Hardcoded test data from your app.js
const loanCategories = [
    { id: 1, name: 'Personal Loan', minAmount: 5000, maxAmount: 200000, baseRate: 12.0 },
    { id: 2, name: 'Business Loan', minAmount: 25000, maxAmount: 500000, baseRate: 14.0 },
    { id: 3, name: 'Education Loan', minAmount: 10000, maxAmount: 300000, baseRate: 10.5 },
    { id: 4, name: 'Medical Emergency', minAmount: 5000, maxAmount: 150000, baseRate: 11.0 },
    { id: 5, name: 'Home Improvement', minAmount: 15000, maxAmount: 250000, baseRate: 13.0 }
];

// @desc    Apply for a new loan
// @route   POST /api/loans/apply
exports.applyForLoan = async (req, res) => {
    try {
        const { categoryId, amount, tenure, purpose } = req.body;
        const user = req.user;

        const category = loanCategories.find(c => c.id === categoryId);
        if (!category) {
            return res.status(400).json({ success: false, message: "Invalid loan category" });
        }

        const riskPremium = user.creditScore ? (800 - user.creditScore) / 100 : 2;
        const interestRate = parseFloat((category.baseRate + riskPremium).toFixed(1));

        const monthlyRate = interestRate / 100 / 12;
        const emi = (amount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1);
        
        const riskGrade = user.creditScore >= 750 ? 'A' :
                         user.creditScore >= 700 ? 'A-' :
                         user.creditScore >= 650 ? 'B+' :
                         user.creditScore >= 600 ? 'B' : 'C';

        const newLoan = await LoanApplication.create({
            borrowerId: user._id,
            borrowerName: user.name,
            amount,
            category: category.name,
            purpose,
            tenure,
            interestRate,
            status: 'approved', // Auto-approved for demo
            fundedAmount: 0,
            requiredAmount: amount,
            approvedDate: new Date(),
            riskGrade,
            monthlyEMI: Math.round(emi)
        });

        res.status(201).json({ success: true, data: newLoan });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get loan opportunities for lenders
// @route   GET /api/loans/opportunities
exports.getLoanOpportunities = async (req, res) => {
    try {
        const opportunities = await LoanApplication.find({
            status: { $in: ['approved', 'partially_funded'] }
        }).sort({ appliedDate: -1 });
        res.status(200).json({ success: true, data: opportunities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Invest in a loan
// @route   POST /api/loans/:id/invest
exports.investInLoan = async (req, res) => {
    try {
        const { amount } = req.body;
        const loan = await LoanApplication.findById(req.params.id);
        const lender = req.user;

        if (!loan) {
            return res.status(404).json({ success: false, message: 'Loan not found' });
        }
        
        const remainingAmount = loan.requiredAmount - loan.fundedAmount;
        if (amount > remainingAmount) {
            return res.status(400).json({ success: false, message: 'Investment amount exceeds remaining required amount' });
        }
        
        loan.fundedAmount += amount;
        loan.lenders.push({
            lenderId: lender._id,
            lenderName: lender.name,
            amount: amount,
        });
        
        if (loan.fundedAmount >= loan.requiredAmount) {
            loan.status = 'funded';
            loan.fundedDate = new Date();
        } else {
            loan.status = 'partially_funded';
        }
        
        await loan.save();
        
        // Create transaction record
        await Transaction.create({
            userId: lender._id,
            type: 'investment',
            amount: amount,
            loanId: loan._id,
            borrowerName: loan.borrowerName,
            interestRate: loan.interestRate,
            tenure: loan.tenure,
        });

        res.status(200).json({ success: true, data: loan });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};