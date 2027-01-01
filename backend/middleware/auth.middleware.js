const jwt = require("jsonwebtoken");
const Users = require("../models/Users");

const authMiddleware = async (req, res, next) => {
  try {

    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "No token found",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });

    if (decoded.tv !== undefined) {
      const user = await Users.findById(decoded.id).select("tokenVersion");
      if (!user || (user.tokenVersion ?? 0) !== decoded.tv) {
        return res.status(401).json({
          message: "Session expired. Please log in again.",
        });
      }
    }

    req.user = decoded;
    next();
  } catch (error) {

    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

const optionalAuth = (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (token) {
      req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    }
  } catch (error) {
    // invalid/expired token — treat the request as a guest
  }
  next();
};

module.exports = authMiddleware;
module.exports.optionalAuth = optionalAuth;