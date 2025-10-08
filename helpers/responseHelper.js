// ===================================================================
// Response Helper - مساعد لتوحيد شكل الاستجابات
// ===================================================================

/**
 * استجابة نجاح موحدة
 * - نستخدمها لإرجاع استجابة ناجحة بشكل موحد
 * - تتضمن: success flag، message، data، statusCode
 * 
 * @param {object} res - Express response object
 * @param {number} statusCode - رمز حالة HTTP (مثل: 200، 201)
 * @param {string} message - رسالة النجاح
 * @param {object} data - البيانات المراد إرجاعها (اختياري)
 */
const successResponse = (res, statusCode, message, data = null) => {
  // بناء كائن الاستجابة
  const response = {
    success: true,      // علامة النجاح
    message: message    // رسالة النجاح
  };

  // إضافة البيانات إذا كانت موجودة
  if (data) {
    response.data = data;
  }

  // إرسال الاستجابة مع رمز الحالة المناسب
  return res.status(statusCode).json(response);
};

/**
 * استجابة خطأ موحدة
 * - نستخدمها لإرجاع استجابة خطأ بشكل موحد
 * - تتضمن: success flag، message، errors (إن وجدت)، statusCode
 * 
 * @param {object} res - Express response object
 * @param {number} statusCode - رمز حالة HTTP (مثل: 400، 401، 500)
 * @param {string} message - رسالة الخطأ
 * @param {array} errors - قائمة الأخطاء التفصيلية (اختياري)
 */
const errorResponse = (res, statusCode, message, errors = null) => {
  // بناء كائن الاستجابة
  const response = {
    success: false,     // علامة الفشل
    message: message    // رسالة الخطأ
  };

  // إضافة قائمة الأخطاء التفصيلية إذا كانت موجودة
  if (errors) {
    response.errors = errors;
  }

  // إرسال الاستجابة مع رمز الحالة المناسب
  return res.status(statusCode).json(response);
};

// تصدير الدوال
module.exports = {
  successResponse,
  errorResponse
};

