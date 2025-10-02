const User = require('../models/User');

// @desc    Get platform stats for admin
// @route   GET /api/admin/stats
exports.getPlatformStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeBorrowers = await User.countDocuments({ role: 'borrower' });
        const activeLenders = await User.countDocuments({ role: 'lender' });
        const kycCompletedCount = await User.countDocuments({ kycVerified: true });
        
        const kycCompletionRate = totalUsers > 0 ? ((kycCompletedCount / totalUsers) * 100).toFixed(1) : 0;
        
        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                activeBorrowers,
                activeLenders,
                kycCompletionRate
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get recent users for admin
// @route   GET /api/admin/users
exports.getRecentUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ joinDate: -1 }).limit(10);
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};