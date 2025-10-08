# دليل اختبار API على Postman

## إعداد Postman

### 1. المتغيرات (Variables)
أنشئ Environment جديد في Postman مع المتغيرات التالية:
```
baseUrl: http://localhost:5000
token: (فارغ - سيتم ملؤه تلقائياً بعد Login)
```

---

## الاختبارات (Tests)

### 🔹 1. اختبار التسجيل (Register)

**Method:** `POST`  
**URL:** `{{baseUrl}}/api/auth/register`  
**Headers:**
```
Content-Type: application/json
Accept-Language: ar
```

**Body (JSON):**
```json
{
  "name": "أحمد محمد",
  "email": "ahmed@example.com",
  "password": "123456"
}
```

**الاستجابة المتوقعة (201 Created):**
```json
{
  "success": true,
  "message": "تم تسجيل الحساب بنجاح",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "أحمد محمد",
      "email": "ahmed@example.com",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**حفظ التوكن تلقائياً في Postman:**
أضف هذا في تبويب Tests:
```javascript
if (pm.response.code === 201) {
    const response = pm.response.json();
    pm.environment.set("token", response.data.token);
}
```

---

### 🔹 2. اختبار تسجيل الدخول (Login)

**Method:** `POST`  
**URL:** `{{baseUrl}}/api/auth/login`  
**Headers:**
```
Content-Type: application/json
Accept-Language: ar
```

**Body (JSON):**
```json
{
  "email": "ahmed@example.com",
  "password": "123456"
}
```

**الاستجابة المتوقعة (200 OK):**
```json
{
  "success": true,
  "message": "تم تسجيل الدخول بنجاح",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "أحمد محمد",
      "email": "ahmed@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**حفظ التوكن تلقائياً:**
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.environment.set("token", response.data.token);
}
```

---

### 🔹 3. اختبار الملف الشخصي (Profile)

**Method:** `GET`  
**URL:** `{{baseUrl}}/api/auth/profile`  
**Headers:**
```
Authorization: Bearer {{token}}
Accept-Language: ar
```

**الاستجابة المتوقعة (200 OK):**
```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "أحمد محمد",
      "email": "ahmed@example.com",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

---

## اختبارات الأخطاء (Error Cases)

### ❌ 1. تسجيل بريد إلكتروني موجود مسبقاً

**Request:**
```json
POST {{baseUrl}}/api/auth/register
{
  "name": "محمد علي",
  "email": "ahmed@example.com",
  "password": "123456"
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "البريد الإلكتروني مستخدم من قبل"
}
```

---

### ❌ 2. بيانات تسجيل غير صالحة

**Request:**
```json
POST {{baseUrl}}/api/auth/register
{
  "name": "ab",
  "email": "invalid-email",
  "password": "12345"
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "طلب غير صالح",
  "errors": [
    {
      "field": "name",
      "message": "الاسم يجب أن يكون 3 أحرف على الأقل"
    },
    {
      "field": "email",
      "message": "البريد الإلكتروني غير صالح"
    },
    {
      "field": "password",
      "message": "كلمة المرور يجب أن تكون 6 أحرف على الأقل"
    }
  ]
}
```

---

### ❌ 3. بيانات دخول خاطئة

**Request:**
```json
POST {{baseUrl}}/api/auth/login
{
  "email": "ahmed@example.com",
  "password": "wrong-password"
}
```

**Response (401):**
```json
{
  "success": false,
  "message": "البريد الإلكتروني أو كلمة المرور غير صحيحة"
}
```

---

### ❌ 4. الوصول بدون توكن

**Request:**
```
GET {{baseUrl}}/api/auth/profile
(بدون Authorization header)
```

**Response (401):**
```json
{
  "success": false,
  "message": "الرجاء تسجيل الدخول للوصول إلى هذا المورد"
}
```

---

### ❌ 5. توكن غير صالح

**Request:**
```
GET {{baseUrl}}/api/auth/profile
Authorization: Bearer invalid-token-here
```

**Response (401):**
```json
{
  "success": false,
  "message": "رمز الوصول غير صالح"
}
```

---

## اختبار اللغة الإنجليزية

لاختبار الـ API باللغة الإنجليزية، غيّر header:
```
Accept-Language: en
```

**مثال:**
```json
POST {{baseUrl}}/api/auth/register
Header: Accept-Language: en

Response:
{
  "success": true,
  "message": "Account registered successfully",
  ...
}
```

---

## ملاحظات مهمة

1. **حفظ التوكن:** بعد Register أو Login، احفظ التوكن من الاستجابة
2. **استخدام التوكن:** أضف `Authorization: Bearer YOUR_TOKEN` في الطلبات المحمية
3. **تغيير اللغة:** استخدم `Accept-Language: ar` أو `en`
4. **MongoDB:** تأكد من تشغيل MongoDB قبل الاختبار

