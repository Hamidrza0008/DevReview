const jwt = require("jsonwebtoken");

const generateToken = (userId, isAdmin = false, tokenVersion = 0) => {
    return jwt.sign(
        { id: userId, isAdmin: Boolean(isAdmin), tv: tokenVersion },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

module.exports = generateToken;