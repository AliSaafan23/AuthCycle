// ===================================================================
// Auth Controller - التحكم في عمليات المصادقة
// ===================================================================

const passport = require("../config/passport");
const User = require("../models/User");
const { generateToken } = require("../helpers/jwtHelper");
const { successResponse } = require("../helpers/responseHelper");

/**
 * =====================================================
 * @desc    تسجيل مستخدم جديد (Register)
 * @route   POST /api/auth/register
 * @access  Public (عام - لا يحتاج تسجيل دخول)
 * =====================================================
 */
const register = async (req, res, next) => {
  // استخراج البيانات من request body
  const { name, email, password } = req.body;

  // البحث عن المستخدم في قاعدة البيانات
  // للتأكد من عدم وجود مستخدم بنفس البريد الإلكتروني
  const existingUser = await User.findOne({ email });

  // إذا كان المستخدم موجوداً، نرجع خطأ
  if (existingUser) {
    const error = new Error(req.__("auth.email_exists"));
    error.statusCode = 400; // Bad Request
    return next(error);
  }

  // إنشاء مستخدم جديد
  // كلمة المرور سيتم تشفيرها تلقائياً بواسطة pre-save middleware في User Model
  const user = await User.create({
    name,
    email,
    password,
  });

  // إنشاء JWT Token للمستخدم الجديد
  const token = generateToken(user._id);

  // إرسال استجابة نجاح مع بيانات المستخدم والتوكن
  successResponse(
    res,
    201, // Created
    req.__("auth.register_success"),
    {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      token, // التوكن للاستخدام في الطلبات المحمية
    }
  );
};

/**
 * =====================================================
 * @desc    تسجيل الدخول (Login)
 * @route   POST /api/auth/login
 * @access  Public
 * =====================================================
 */
const login = (req, res, next) => {
  // استخدام passport.authenticate مع Local Strategy
  // { session: false } لأننا نستخدم JWT بدلاً من sessions
  passport.authenticate("local", { session: false }, (err, user, info) => {
    // إذا حدث خطأ في قاعدة البيانات
    if (err) {
      return next(err);
    }

    // إذا فشلت عملية التحقق (بيانات خاطئة)
    // user سيكون false والـ info يحتوي على رسالة الخطأ
    if (!user) {
      const error = new Error(
        info?.message || req.__("auth.invalid_credentials")
      );
      error.statusCode = 401; // Unauthorized
      return next(error);
    }

    // إذا نجحت عملية التحقق، نُنشئ توكن
    const token = generateToken(user._id);

    // إرسال استجابة نجاح
    successResponse(
      res,
      200, // OK
      req.__("auth.login_success"),
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
        token,
      }
    );
  })(req, res, next);
};

/**
 * =====================================================
 * @desc    الحصول على معلومات المستخدم الحالي (Profile)
 * @route   GET /api/auth/profile
 * @access  Private (يحتاج تسجيل دخول)
 * =====================================================
 *
 * ملاحظة: المستخدم موجود في req.user بفضل protect middleware
 */
const getProfile = async (req, res, next) => {
  // req.user تم إضافته بواسطة protect middleware
  // بعد التحقق من صحة JWT Token

  // الحصول على معلومات المستخدم الكاملة من قاعدة البيانات
  const user = await User.findById(req.user._id);

  // إذا لم يتم العثور على المستخدم (حالة نادرة)
  if (!user) {
    const error = new Error(req.__("auth.user_not_found"));
    error.statusCode = 404; // Not Found
    return next(error);
  }

  // إرسال معلومات المستخدم
  successResponse(res, 200, req.__("auth.profile_success"), {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
};

// تصدير الـ controllers
module.exports = {
  register,
  login,
  getProfile,
};
