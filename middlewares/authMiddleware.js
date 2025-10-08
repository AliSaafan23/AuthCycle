// ===================================================================
// Auth Middleware - middleware للحماية والتحقق من الصلاحيات
// ===================================================================

const passport = require("../config/passport");

/**
 * middleware للحماية باستخدام JWT
 * - يتحقق من وجود التوكن في header
 * - يستخدم passport JWT strategy للتحقق
 * - إذا كان التوكن صالح، يضيف المستخدم إلى req.user
 * - إذا كان غير صالح، يرجع خطأ
 *
 * نستخدم هذا الـ middleware على الـ routes المحمية
 * مثال: router.get('/profile', protect, controller)
 */
const protect = (req, res, next) => {
  // استخدام passport.authenticate مع JWT strategy
  // { session: false } لأننا لا نستخدم sessions
  passport.authenticate("jwt", { session: false }, (err, user, info) => {
    // إذا حدث خطأ في عملية التحقق
    if (err) {
      return next(err);
    }

    // إذا لم يتم العثور على المستخدم (توكن غير صالح أو منتهي)
    if (!user) {
      // ترجمة رسالة الخطأ إذا كانت من passport-jwt
      let errorMessage;
      if (info?.message === "No auth token") {
        errorMessage = req.__("auth.token_required");
      } else if (info?.message) {
        // إذا كانت الرسالة مفتاح ترجمة، ترجمها
        errorMessage = req.__(info.message);
      } else {
        // رسالة افتراضية
        errorMessage = req.__("auth.token_required");
      }

      const error = new Error(errorMessage);
      error.statusCode = 401; // Unauthorized
      return next(error);
    }

    // إذا كان كل شيء صحيح، نضيف المستخدم إلى req.user
    // بحيث يمكن الوصول إليه في الـ controller
    req.user = user;

    // الانتقال للـ middleware أو controller التالي
    next();
  })(req, res, next);
};

// تصدير الـ middleware
module.exports = {
  protect,
};
