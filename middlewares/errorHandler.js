const AppError = require("./appError"); // Fix the import path

exports.errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  const response = {
    success: false,
    status: err.status,
    message: req.__(err.message),
  };

  if (err.errors) {
    // ترجمة رسائل الأخطاء التفصيلية
    response.errors = err.errors.map((error) => ({
      field: error.field,
      message: req.__(error.message),
    }));
  }

  // إضافة معلومات debugging فقط في development (معطل حالياً)
  // if (process.env.NODE_ENV === "development") {
  //   response.stack = err.stack;
  //   response.translationInfo = {
  //     locale: req.getLocale(),
  //     i18nAvailable: typeof req.__ === "function",
  //   };
  // }

  res.status(err.statusCode).json(response);
};

exports.notFound = (req, res, next) => {
  next(new AppError(req.__("errors.route_not_found"), 404));
};
