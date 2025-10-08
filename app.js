// ===================================================================
// Main Application File - ملف التطبيق الرئيسي
// ===================================================================

const express = require("express");
const cors = require("cors");
const i18n = require("i18n");
const path = require("path");
const passport = require("./config/passport");

// استيراد الـ middlewares
const { errorHandler, notFound } = require("./middlewares/errorHandler");

// استيراد الـ routes
const authRoutes = require("./routes/authRoutes");

// ==================================================
// إنشاء Express App
// ==================================================
const app = express();

// ==================================================
// إعداد i18n (Localization)
// ==================================================
const localesPath = path.join(__dirname, "locales");
console.log("i18n locales directory:", localesPath);

// إعداد i18n محسن
i18n.configure({
  locales: ["ar", "en"],
  directory: localesPath,
  defaultLocale: "ar",
  updateFiles: false,
  autoReload: false, // تعطيل autoReload لتجنب مشاكل القراءة
  queryParameter: "lang",
  header: "accept-language",
  cookie: null,
  register: global,
  // إعدادات مهمة لضمان العمل
  syncFiles: false,
  indent: 2,
  session: false,
  // إعدادات إضافية
  objectNotation: true,
  preserveLegacyCase: false,
});

console.log("i18n configured successfully");
console.log("Available locales:", i18n.getLocales());

// اختبار i18n للتأكد من عمله
i18n.setLocale("ar");
console.log("✅ i18n is working:", i18n.__("errors.validation_failed"));

// ==================================================
// Global Middlewares
// ==================================================

// 1. CORS - السماح بالطلبات من نطاقات مختلفة
app.use(cors());

// 2. Body Parser - لقراءة JSON من request body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. i18n - تفعيل الترجمة
app.use(i18n.init);

// 4. تحديد اللغة لكل طلب (بعد i18n.init)
app.use((req, res, next) => {
  let locale = req.query.lang || "ar"; // اللغة الافتراضية

  // إذا لم تكن هناك لغة في query parameter، نتحقق من header
  if (!req.query.lang && req.headers["accept-language"]) {
    const acceptLang = req.headers["accept-language"];
    // استخراج اللغة الأساسية من Accept-Language header
    if (acceptLang.includes("ar")) {
      locale = "ar";
    } else if (acceptLang.includes("en")) {
      locale = "en";
    }
  }

  req.setLocale(locale);

  next();
});
// 4. Passport - تفعيل passport للمصادقة
app.use(passport.initialize());

// ==================================================
// Routes
// ==================================================

// مسار ترحيبي (للتأكد من أن السيرفر يعمل)
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: req.__("welcome"),
    endpoints: {
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      profile: "GET /api/auth/profile (requires JWT token)",
    },
  });
});

// مسار اختبار الترجمة (للتطوير فقط)
if (process.env.NODE_ENV === "development") {
  app.get("/test-translation", (req, res) => {
    const testKey = req.query.key || "errors.validation_failed";

    res.json({
      success: true,
      message: "i18n Translation test results",
      data: {
        key: testKey,
        locale: req.getLocale(),
        translation: req.__(testKey),
        availableKeys: {
          errors: Object.keys(require("./locales/ar.json").errors),
          validation: Object.keys(require("./locales/ar.json").validation),
          auth: Object.keys(require("./locales/ar.json").auth),
        },
      },
    });
  });
}

// مسارات المصادقة
app.use("/api/v1/auth", authRoutes);

// ==================================================
// Error Handling Middlewares
// ==================================================

// 1. 404 Not Found - لمعالجة المسارات غير الموجودة
app.use(notFound);

// 2. Global Error Handler - لمعالجة جميع الأخطاء
app.use(errorHandler);

// تصدير التطبيق
module.exports = app;
