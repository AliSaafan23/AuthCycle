// ===================================================================
// Server Entry Point - نقطة دخول السيرفر
// ===================================================================

// تحميل متغيرات البيئة من ملف .env
// يجب أن يكون هذا أول سطر في الملف
require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/database');

// ==================================================
// الاتصال بقاعدة البيانات
// ==================================================
connectDB();

// ==================================================
// تحديد رقم المنفذ (Port)
// ==================================================
const PORT = process.env.PORT || 5000;

// ==================================================
// تشغيل السيرفر
// ==================================================
const server = app.listen(PORT, () => {
  console.log(`
  ====================================
  🚀 Server is running!
  ====================================
  📡 Port: ${PORT}
  🌍 Environment: ${process.env.NODE_ENV || 'development'}
  🔗 URL: http://localhost:${PORT}
  ====================================
  `);
});

// ==================================================
// معالجة الأخطاء غير المتوقعة
// ==================================================

// معالجة Unhandled Promise Rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  // إغلاق السيرفر بشكل آمن
  server.close(() => {
    process.exit(1);
  });
});

// معالجة Uncaught Exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

// معالجة SIGTERM signal (للإيقاف الآمن)
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM RECEIVED. Shutting down gracefully...');
  server.close(() => {
    console.log('💥 Process terminated!');
  });
});

