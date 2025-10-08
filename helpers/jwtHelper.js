// ===================================================================
// JWT Helper - مساعد للتعامل مع JWT Tokens
// ===================================================================

const jwt = require('jsonwebtoken');

/**
 * دالة لإنشاء JWT Token
 * - تأخذ معرف المستخدم وتنشئ token
 * - التوكن يحتوي على معرف المستخدم ووقت الإنشاء
 * 
 * @param {string} userId - معرف المستخدم في قاعدة البيانات
 * @returns {string} JWT token
 */
const generateToken = (userId) => {
  // jwt.sign() تنشئ التوكن
  // المعامل الأول: البيانات التي نريد تشفيرها (payload)
  // المعامل الثاني: المفتاح السري (من ملف .env)
  // المعامل الثالث: خيارات إضافية (مثل وقت انتهاء الصلاحية)
  return jwt.sign(
    { 
      id: userId,                    // معرف المستخدم
      iat: Math.floor(Date.now() / 1000)  // وقت الإنشاء (issued at)
    },
    process.env.JWT_SECRET,          // المفتاح السري
    { 
      expiresIn: process.env.JWT_EXPIRE  // وقت انتهاء الصلاحية (مثل: 7d = 7 أيام)
    }
  );
};

/**
 * دالة للتحقق من صحة JWT Token
 * - تفك تشفير التوكن وتتحقق من صحته
 * - ترجع البيانات المشفرة داخل التوكن
 * 
 * @param {string} token - التوكن المراد التحقق منه
 * @returns {object} البيانات المشفرة داخل التوكن
 * @throws {Error} إذا كان التوكن غير صالح أو منتهي الصلاحية
 */
const verifyToken = (token) => {
  try {
    // jwt.verify() تفك تشفير التوكن وتتحقق من صحته
    // إذا كان التوكن صالح، ترجع البيانات المشفرة (payload)
    // إذا كان غير صالح أو منتهي الصلاحية، ترمي error
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    // في حالة حدوث خطأ (توكن غير صالح، منتهي الصلاحية، إلخ)
    throw new Error('Invalid or expired token');
  }
};

// تصدير الدوال
module.exports = {
  generateToken,
  verifyToken
};

