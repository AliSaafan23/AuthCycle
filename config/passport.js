// ===================================================================
// Passport Configuration - إعداد استراتيجيات Passport
// ===================================================================

const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const User = require('../models/User');

/**
 * =====================================================
 * Local Strategy - استراتيجية تسجيل الدخول المحلية
 * =====================================================
 * 
 * تستخدم للتحقق من بيانات المستخدم (email & password) عند تسجيل الدخول
 * - تبحث عن المستخدم في قاعدة البيانات باستخدام البريد الإلكتروني
 * - تتحقق من صحة كلمة المرور
 * - ترجع المستخدم إذا كانت البيانات صحيحة
 */
passport.use(
  'local',  // اسم الاستراتيجية
  new LocalStrategy(
    {
      // إعدادات الاستراتيجية
      usernameField: 'email',      // اسم الحقل الخاص بالبريد الإلكتروني
      passwordField: 'password',   // اسم الحقل الخاص بكلمة المرور
      session: false,              // لا نستخدم sessions لأننا نستخدم JWT
      passReqToCallback: true      // تمرير request كمعامل أول للدالة
    },
    // دالة التحقق من بيانات المستخدم
    // req: كائن الطلب
    // email: البريد الإلكتروني المدخل
    // password: كلمة المرور المدخلة
    // done: دالة callback نستدعيها عند الانتهاء
    async (req, email, password, done) => {
      try {
        // البحث عن المستخدم في قاعدة البيانات
        // .select('+password') لأن حقل password له select: false في Model
        const user = await User.findOne({ email }).select('+password');

        // إذا لم يتم العثور على المستخدم
        if (!user) {
          return done(null, false, { 
            message: req.__('auth.invalid_credentials')  // رسالة خطأ مترجمة
          });
        }

        // التحقق من صحة كلمة المرور
        // comparePassword هي method عرفناها في User Model
        const isMatch = await user.comparePassword(password);

        // إذا كانت كلمة المرور غير صحيحة
        if (!isMatch) {
          return done(null, false, { 
            message: req.__('auth.invalid_credentials') 
          });
        }

        // إذا كانت جميع البيانات صحيحة، نرجع المستخدم
        // done(null, user) تعني: لا يوجد خطأ، والمستخدم هو user
        return done(null, user);

      } catch (error) {
        // في حالة حدوث خطأ في قاعدة البيانات
        return done(error);
      }
    }
  )
);

/**
 * =====================================================
 * JWT Strategy - استراتيجية التحقق من JWT Token
 * =====================================================
 * 
 * تستخدم للتحقق من صحة JWT Token في الطلبات المحمية
 * - تستخرج التوكن من header (Authorization: Bearer TOKEN)
 * - تفك تشفير التوكن وتتحقق من صحته
 * - تبحث عن المستخدم في قاعدة البيانات
 * - ترجع المستخدم إذا كان التوكن صالح
 */
passport.use(
  'jwt',  // اسم الاستراتيجية
  new JwtStrategy(
    {
      // إعدادات استخراج التوكن
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),  // استخراج من Authorization header
      secretOrKey: process.env.JWT_SECRET,  // المفتاح السري لفك التشفير
      passReqToCallback: true               // تمرير request كمعامل أول
    },
    // دالة التحقق من التوكن
    // req: كائن الطلب
    // jwtPayload: البيانات المشفرة داخل التوكن (id, iat, exp)
    // done: دالة callback
    async (req, jwtPayload, done) => {
      try {
        // البحث عن المستخدم باستخدام الـ id المشفر في التوكن
        const user = await User.findById(jwtPayload.id);

        // إذا لم يتم العثور على المستخدم
        if (!user) {
          return done(null, false, {
            message: req.__('auth.user_not_found')
          });
        }

        // إذا تم العثور على المستخدم، نرجعه
        return done(null, user);

      } catch (error) {
        // في حالة حدوث خطأ
        return done(error, false);
      }
    }
  )
);

/**
 * تصدير passport المُعد
 * - سنستخدمه في app.js لتفعيل passport
 * - سنستخدمه في middlewares للحماية
 */
module.exports = passport;

