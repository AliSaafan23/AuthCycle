// ===================================================================
// ملف إعداد الاتصال بقاعدة البيانات MongoDB
// ===================================================================

const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config({ path: ".env" });

/**
 * دالة الاتصال بقاعدة البيانات
 * - تستخدم mongoose للاتصال بـ MongoDB
 * - تقرأ الـ connection string من ملف .env
 * - تعرض رسالة في حالة النجاح أو الفشل
 */

const connectDB = async () => {
  try {
    const DBAtlas = process.env.DATABASE.replace(
      "<PASSWORD>",
      process.env.DATABASE_PASSWORD
    );

    // الاتصال بقاعدة البيانات
    // mongoose.connect() ترجع Promise لذلك نستخدم await
    const conn = await mongoose.connect(DBAtlas, {
      // إعدادات الاتصال للتوافق مع الإصدارات الحديثة
      useNewUrlParser: true, // استخدام محلل URL الجديد
      useUnifiedTopology: true, // استخدام محرك الإدارة الموحد الجديد
    });

    // رسالة نجاح الاتصال
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // في حالة فشل الاتصال
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // إنهاء التطبيق في حالة فشل الاتصال بقاعدة البيانات
    process.exit(1);
  }
};

// تصدير الدالة لاستخدامها في server.js
module.exports = connectDB;
