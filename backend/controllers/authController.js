const User = require('../models/User');

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
    try {
        const { name, email, username, phone, password, role } = req.body;

        // Create user
        const user = await User.create({
            name, email, username, phone, password, role
        });
        
        sendTokenResponse(user, 200, res);

    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
    const { username, password, role } = req.body;

    // Validate email & password
    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Please provide a username and password' });
    }

    // Check for user by username or email
    const user = await User.findOne({ $or: [{ username }, { email: username }], role }).select('+password');

    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    sendTokenResponse(user, 200, res);
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
exports.getMe = async (req, res, next) => {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, data: user });
};


// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = user.getSignedJwtToken();

    // Remove password from output
    const userObj = user.toObject();
    delete userObj.password;

    res.status(statusCode).json({
        success: true,
        token,
        user: userObj
    });
};