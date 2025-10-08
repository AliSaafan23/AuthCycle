// ===================================================================
// Validation Helper - قواعد التحقق من صحة البيانات
// ===================================================================

const { body } = require('express-validator');

/**
 * قواعد التحقق من بيانات التسجيل (Register)
 * - نستخدم express-validator للتحقق من البيانات
 * - كل body() تتحقق من حقل معين في request body
 */
const registerValidation = [
  // التحقق من حقل الاسم
  body('name')
    .trim()                          // إزالة المسافات من البداية والنهاية
    .notEmpty()                      // يجب ألا يكون فارغاً
    .withMessage('validation.name_required')  // رسالة الخطأ (key من localization)
    .isLength({ min: 3 })            // الحد الأدنى للطول
    .withMessage('validation.name_min_length'),

  // التحقق من حقل البريد الإلكتروني
  body('email')
    .trim()
    .notEmpty()
    .withMessage('validation.email_required')
    .isEmail()                       // يجب أن يكون بريد إلكتروني صالح
    .withMessage('validation.email_invalid')
    .normalizeEmail(),               // تطبيع البريد الإلكتروني (تحويل لحروف صغيرة، إلخ)

  // التحقق من حقل كلمة المرور
  body('password')
    .notEmpty()
    .withMessage('validation.password_required')
    .isLength({ min: 6 })
    .withMessage('validation.password_min_length')
];

/**
 * قواعد التحقق من بيانات تسجيل الدخول (Login)
 * - نتحقق فقط من وجود البريد الإلكتروني وكلمة المرور
 * - لا نتحقق من التفاصيل (مثل الطول) لأن المستخدم موجود بالفعل
 */
const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('validation.email_required')
    .isEmail()
    .withMessage('validation.email_invalid')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('validation.password_required')
];

// تصدير قواعد التحقق
module.exports = {
  registerValidation,
  loginValidation
};

