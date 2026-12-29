const SupportRequest = require("../models/Support");
const { validateEmail } = require("../utils/validate");

const ALLOWED_CATEGORIES = new Set(["bug", "feature", "feedback", "support"]);

const createSupportRequest = async (req, res) => {
  try {
    const { category, subject, message, name, email } = req.body;

    if (
      typeof category !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string" ||
      typeof name !== "string" ||
      typeof email !== "string" ||
      !category.trim() ||
      !subject.trim() ||
      !message.trim() ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedCategory = category.trim().toLowerCase();
    if (!ALLOWED_CATEGORIES.has(normalizedCategory)) {
      return res.status(400).json({
        success: false,
        message: "Invalid support category",
      });
    }

    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).json({
        success: false,
        message: emailError,
      });
    }

    const supportRequest = await SupportRequest.create({
      user: req.user.id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      category: normalizedCategory,
      subject: subject.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Support request submitted successfully",
      data: supportRequest,
    });
  } catch (error) {
    console.error("Create support request error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  createSupportRequest,
};