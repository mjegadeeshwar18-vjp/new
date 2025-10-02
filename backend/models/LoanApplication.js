const mongoose = require('mongoose');

const LenderInfoSchema = new mongoose.Schema({
    lenderId: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    lenderName: { type: String, required: true },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now }
});

const LoanApplicationSchema = new mongoose.Schema({
    borrowerId: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    borrowerName: { type: String, required: true },
    amount: { type: Number, required: true },
    category: { type: String, required: true },
    purpose: { type: String, required: true },
    tenure: { type: Number, required: true },
    interestRate: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'approved', 'partially_funded', 'funded', 'rejected'], default: 'pending' },
    fundedAmount: { type: Number, default: 0 },
    requiredAmount: { type: Number, required: true },
    appliedDate: { type: Date, default: Date.now },
    approvedDate: { type: Date },
    fundedDate: { type: Date },
    riskGrade: { type: String },
    monthlyEMI: { type: Number },
    lenders: [LenderInfoSchema]
});

module.exports = mongoose.model('LoanApplication', LoanApplicationSchema);