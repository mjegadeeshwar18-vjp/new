const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['investment', 'return'], required: true },
    amount: { type: Number, required: true },
    loanId: { type: mongoose.Schema.ObjectId, ref: 'LoanApplication', required: true },
    borrowerName: { type: String },
    date: { type: Date, default: Date.now },
    status: { type: String, default: 'completed' },
    interestRate: Number,
    tenure: Number,
    description: String,
});

module.exports = mongoose.model('Transaction', TransactionSchema);