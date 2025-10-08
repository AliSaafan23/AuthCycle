// ===================================================================
// Auth Routes - مسارات المصادقة
// ===================================================================

const express = require('express');
const router = express.Router();

// استيراد الـ controllers
const { register, login, getProfile } = require('../controllers/authController');

// استيراد الـ middlewares
const { protect } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');

// استيراد قواعد التحقق
const { 
  registerValidation, 
  loginValidation 
} = require('../helpers/validationHelper');

/**
 * =====================================================
 * Route: POST /api/auth/register
 * الوصف: تسجيل مستخدم جديد
 * الوصول: عام (Public)
 * =====================================================
 * 
 * كيف يعمل:
 * 1. registerValidation - مصفوفة من قواعد التحقق من express-validator
 * 2. validate - middleware يتحقق من نتائج التحقق
 * 3. register - controller ينفذ عملية التسجيل
 * 
 * إذا فشل التحقق، validate يرسل استجابة خطأ ولا يصل للـ controller
 */
router.post('/register', registerValidation, validate, register);

/**
 * =====================================================
 * Route: POST /api/auth/login
 * الوصف: تسجيل الدخول
 * الوصول: عام (Public)
 * =====================================================
 * 
 * كيف يعمل:
 * 1. loginValidation - التحقق من صحة البيانات المدخلة
 * 2. validate - التحقق من نتائج التحقق
 * 3. login - controller يستخدم passport للتحقق وإنشاء token
 */
router.post('/login', loginValidation, validate, login);

/**
 * =====================================================
 * Route: GET /api/auth/profile
 * الوصف: الحصول على معلومات المستخدم الحالي
 * الوصول: خاص (Private) - يحتاج JWT Token
 * =====================================================
 * 
 * كيف يعمل:
 * 1. protect - middleware يتحقق من صحة JWT Token
 *    - إذا كان صالح، يضيف المستخدم إلى req.user
 *    - إذا كان غير صالح، يرجع خطأ 401
 * 2. getProfile - controller يرجع معلومات المستخدم
 * 
 * يجب إرسال التوكن في header:
 * Authorization: Bearer YOUR_JWT_TOKEN
 */
router.get('/profile', protect, getProfile);

// تصدير الـ router
module.exports = router;

