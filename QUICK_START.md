# 🚀 دليل التشغيل السريع

## 📋 المتطلبات

قبل البدء، تأكد من تثبيت:
- Node.js (v14 أو أحدث)
- MongoDB (محلي أو MongoDB Atlas)
- Postman (للاختبار)

---

## ⚙️ خطوات التشغيل

### 1️⃣ تثبيت المكتبات

```bash
npm install
```

---

### 2️⃣ إنشاء ملف .env

أنشئ ملف `.env` في المجلد الرئيسي وأضف:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/auth_passport_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Default Language
DEFAULT_LANGUAGE=ar
```

**ملاحظة:** غيّر `JWT_SECRET` إلى قيمة قوية وعشوائية في بيئة الإنتاج!

---

### 3️⃣ تشغيل MongoDB

#### إذا كنت تستخدم MongoDB محلي:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

#### إذا كنت تستخدم MongoDB Atlas:
غيّر `MONGODB_URI` في ملف `.env` إلى connection string من Atlas

---

### 4️⃣ تشغيل السيرفر

#### Development Mode (مع auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

سترى رسالة:
```
✅ MongoDB Connected: localhost
====================================
🚀 Server is running!
====================================
📡 Port: 5000
🌍 Environment: development
🔗 URL: http://localhost:5000
====================================
```

---

## 🧪 اختبار الـ API

### اختبار سريع على Postman

#### 1. تسجيل مستخدم جديد

```
POST http://localhost:5000/api/auth/register
Content-Type: application/json
Accept-Language: ar
```

Body:
```json
{
  "name": "أحمد محمد",
  "email": "ahmed@example.com",
  "password": "123456"
}
```

الاستجابة:
```json
{
  "success": true,
  "message": "تم تسجيل الحساب بنجاح",
  "data": {
    "user": {
      "id": "...",
      "name": "أحمد محمد",
      "email": "ahmed@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR..."
  }
}
```

**احفظ التوكن من الاستجابة!**

---

#### 2. تسجيل الدخول

```
POST http://localhost:5000/api/auth/login
Content-Type: application/json
Accept-Language: ar
```

Body:
```json
{
  "email": "ahmed@example.com",
  "password": "123456"
}
```

---

#### 3. الحصول على معلومات المستخدم

```
GET http://localhost:5000/api/auth/profile
Authorization: Bearer YOUR_TOKEN_HERE
Accept-Language: ar
```

---

## 🌐 تغيير اللغة

للحصول على استجابات باللغة الإنجليزية:

```
Accept-Language: en
```

---

## 📁 هيكل المشروع

```
saas/
├── config/          # إعدادات (database, passport)
├── controllers/     # منطق الأعمال
├── helpers/         # دوال مساعدة
├── locales/         # ملفات الترجمة
├── middlewares/     # middlewares
├── models/          # نماذج قاعدة البيانات
├── routes/          # مسارات API
├── .env             # متغيرات البيئة
├── app.js           # إعداد Express
├── server.js        # نقطة البداية
└── package.json
```

---

## 🔍 استكشاف الأخطاء

### خطأ في الاتصال بـ MongoDB

```
❌ MongoDB Connection Error: connect ECONNREFUSED
```

**الحل:**
- تأكد من تشغيل MongoDB
- تحقق من `MONGODB_URI` في `.env`

---

### خطأ في التوكن

```json
{
  "success": false,
  "message": "رمز الوصول غير صالح"
}
```

**الحل:**
- تأكد من إرسال التوكن في header:
  ```
  Authorization: Bearer YOUR_TOKEN
  ```
- تأكد من نسخ التوكن كاملاً

---

### البريد الإلكتروني موجود مسبقاً

```json
{
  "success": false,
  "message": "البريد الإلكتروني مستخدم من قبل"
}
```

**الحل:**
- استخدم بريد إلكتروني مختلف
- أو قم بتسجيل الدخول بدلاً من التسجيل

---

## 📚 ملفات الشرح

- `README.md` - نظرة عامة ووثائق API
- `EXPLANATION.md` - شرح تفصيلي للكود سطر بسطر
- `POSTMAN_TESTS.md` - دليل اختبار كامل على Postman

---

## 🎯 الخطوات التالية

بعد إتمام التشغيل بنجاح، يمكنك:

1. ✅ إضافة features جديدة (update profile, delete account)
2. ✅ إضافة roles & permissions
3. ✅ إضافة refresh tokens
4. ✅ إضافة email verification
5. ✅ إضافة password reset

---

## 💡 نصائح

- احفظ التوكن في Postman Environment للراحة
- استخدم `NODE_ENV=production` في الإنتاج
- غيّر `JWT_SECRET` إلى قيمة قوية
- استخدم HTTPS في الإنتاج
- أضف rate limiting للأمان

---

## 📞 المساعدة

إذا واجهت أي مشكلة:
1. تحقق من console logs
2. راجع ملف `EXPLANATION.md` للفهم
3. تحقق من أن جميع المتغيرات في `.env` صحيحة

---

**تم بحمد الله! 🎉**

