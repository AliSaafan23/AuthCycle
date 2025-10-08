const { validationResult } = require("express-validator");
const AppError = require("./appError"); // Fix the import path

exports.validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // إرسال مفاتيح الترجمة بدون ترجمة هنا
    // errorHandler سيتولى الترجمة
    const validationErrors = errors.array().map((error) => ({
      field: error.path,
      message: error.msg, // مفاتيح الترجمة كما هي
    }));

    const error = new AppError("errors.validation_failed", 422);
    error.errors = validationErrors;
    return next(error);
  }
  next();
};
