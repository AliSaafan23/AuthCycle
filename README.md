# Authentication API with Passport.js

## المميزات
- ✅ تسجيل مستخدم جديد (Register)
- ✅ تسجيل الدخول (Login)
- ✅ الحصول على معلومات المستخدم (Profile)
- ✅ Passport.js (Local Strategy + JWT Strategy)
- ✅ Localization (Arabic & English)
- ✅ Global Error Handler
- ✅ Password Hashing مع bcrypt
- ✅ JWT Token Authentication

## التثبيت

```bash
npm install
```

## التشغيل

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### 1. Register (تسجيل مستخدم جديد)
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json
Accept-Language: ar

{
  "name": "أحمد محمد",
  "email": "ahmed@example.com",
  "password": "123456"
}
```

### 2. Login (تسجيل الدخول)
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json
Accept-Language: ar

{
  "email": "ahmed@example.com",
  "password": "123456"
}
```

### 3. Profile (الملف الشخصي)
```
GET http://localhost:5000/api/auth/profile
Authorization: Bearer YOUR_JWT_TOKEN
Accept-Language: ar
```

## اللغات المدعومة
- العربية (ar)
- الإنجليزية (en)

أضف `Accept-Language: ar` أو `Accept-Language: en` في headers للتحكم في اللغة.

