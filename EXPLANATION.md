# شرح مفصل للكود - Authentication with Passport.js

## 📚 جدول المحتويات
1. [ما هو Passport.js؟](#passport)
2. [هيكل المشروع](#structure)
3. [شرح سطر بسطر](#line-by-line)
4. [دورة حياة الطلب (Request Lifecycle)](#lifecycle)
5. [كيف يعمل JWT؟](#jwt-explained)

---

## <a name="passport"></a>🔐 ما هو Passport.js؟

**Passport.js** هو middleware للمصادقة (Authentication) في Node.js

### لماذا نستخدم Passport؟
- ✅ سهل الاستخدام والتكوين
- ✅ يدعم أكثر من 500+ استراتيجية (Google, Facebook, Twitter, إلخ)
- ✅ مرن ويمكن تخصيصه
- ✅ يفصل منطق المصادقة عن منطق الأعمال

### الاستراتيجيات في هذا المشروع:

#### 1. **Local Strategy** (passport-local)
- تستخدم لتسجيل الدخول بالبريد الإلكتروني وكلمة المرور
- تتحقق من البيانات في قاعدة البيانات

#### 2. **JWT Strategy** (passport-jwt)
- تستخدم لحماية الـ routes
- تتحقق من صحة JWT Token

---

## <a name="structure"></a>📁 هيكل المشروع

```
saas/
├── config/
│   ├── database.js          # إعداد الاتصال بـ MongoDB
│   └── passport.js          # إعداد استراتيجيات Passport
├── controllers/
│   └── authController.js    # منطق التحكم في Auth
├── helpers/
│   ├── jwtHelper.js         # دوال JWT (generate, verify)
│   ├── responseHelper.js    # دوال الاستجابات الموحدة
│   └── validationHelper.js  # قواعد التحقق من البيانات
├── locales/
│   ├── ar.json              # ملف الترجمة العربية
│   └── en.json              # ملف الترجمة الإنجليزية
├── middlewares/
│   ├── authMiddleware.js    # middleware الحماية
│   ├── errorHandler.js      # معالج الأخطاء العام
│   └── validationMiddleware.js  # معالج نتائج التحقق
├── models/
│   └── User.js              # نموذج المستخدم
├── routes/
│   └── authRoutes.js        # مسارات المصادقة
├── .env                     # متغيرات البيئة
├── .gitignore
├── app.js                   # إعداد Express
├── server.js                # نقطة البداية
├── package.json
└── README.md
```

---

## <a name="line-by-line"></a>📖 شرح سطر بسطر

### 1. User Model (models/User.js)

```javascript
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [3, 'Name must be at least 3 characters']
  },
  // ...
});
```

**الشرح:**
- `mongoose.Schema`: نعرّف بنية البيانات
- `type: String`: نوع الحقل
- `required: [true, 'message']`: الحقل مطلوب مع رسالة خطأ
- `trim: true`: إزالة المسافات من البداية والنهاية
- `minlength: [3, 'message']`: الحد الأدنى للطول

---

```javascript
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

**الشرح:**
1. `pre('save')`: Middleware يعمل **قبل** حفظ المستخدم
2. `this.isModified('password')`: تحقق إذا تم تعديل كلمة المرور
3. `bcrypt.genSalt(10)`: إنشاء salt بقوة 10
4. `bcrypt.hash()`: تشفير كلمة المرور
5. `next()`: الانتقال لحفظ البيانات

**لماذا نشفر كلمة المرور؟**
- لا نحفظ كلمات المرور بشكل نصي (Plain Text) للأمان
- إذا تم اختراق قاعدة البيانات، لا يمكن قراءة كلمات المرور

---

```javascript
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
```

**الشرح:**
- `methods.comparePassword`: نضيف method للـ User model
- `bcrypt.compare()`: تقارن النص العادي مع المشفر
- ترجع `true` إذا متطابقة، `false` إذا لم تكن

**متى نستخدمها؟**
- عند تسجيل الدخول للتحقق من كلمة المرور

---

### 2. Passport Configuration (config/passport.js)

#### Local Strategy

```javascript
passport.use(
  'local',
  new LocalStrategy(
    {
      usernameField: 'email',
      passwordField: 'password',
      session: false,
      passReqToCallback: true
    },
    async (req, email, password, done) => {
      // ...
    }
  )
);
```

**الشرح:**
- `'local'`: اسم الاستراتيجية (نستخدمه لاحقاً في authenticate)
- `usernameField: 'email'`: نستخدم email بدلاً من username
- `passwordField: 'password'`: اسم حقل كلمة المرور
- `session: false`: لا نستخدم sessions (نستخدم JWT)
- `passReqToCallback: true`: نمرر req كمعامل أول

---

```javascript
const user = await User.findOne({ email }).select('+password');
```

**الشرح:**
- `findOne({ email })`: البحث عن مستخدم بهذا البريد
- `.select('+password')`: إضافة حقل password (لأنه `select: false` في Model)

---

```javascript
if (!user) {
  return done(null, false, { message: req.__('auth.invalid_credentials') });
}
```

**الشرح:**
- `done()`: callback function من passport
- `done(null, false, info)`:
  - `null`: لا يوجد خطأ
  - `false`: فشل المصادقة (لا يوجد user)
  - `info`: كائن يحتوي على معلومات إضافية (رسالة الخطأ)

---

```javascript
const isMatch = await user.comparePassword(password);
if (!isMatch) {
  return done(null, false, { message: req.__('auth.invalid_credentials') });
}
return done(null, user);
```

**الشرح:**
1. نتحقق من كلمة المرور باستخدام method من Model
2. إذا لم تتطابق، نرجع `false`
3. إذا تطابقت، نرجع `user`

---

#### JWT Strategy

```javascript
passport.use(
  'jwt',
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
      passReqToCallback: true
    },
    async (req, jwtPayload, done) => {
      // ...
    }
  )
);
```

**الشرح:**
- `jwtFromRequest`: كيفية استخراج التوكن
  - `fromAuthHeaderAsBearerToken()`: من `Authorization: Bearer TOKEN`
- `secretOrKey`: المفتاح السري لفك التشفير
- `jwtPayload`: البيانات المشفرة داخل التوكن (id, iat, exp)

---

```javascript
const user = await User.findById(jwtPayload.id);
if (!user) {
  return done(null, false, { message: req.__('auth.user_not_found') });
}
return done(null, user);
```

**الشرح:**
1. نستخرج `id` من التوكن
2. نبحث عن المستخدم في قاعدة البيانات
3. إذا وجدناه، نرجع `user`
4. إذا لم نجده، نرجع `false`

---

### 3. JWT Helper (helpers/jwtHelper.js)

```javascript
const generateToken = (userId) => {
  return jwt.sign(
    { 
      id: userId,
      iat: Math.floor(Date.now() / 1000)
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};
```

**الشرح:**
- `jwt.sign()`: إنشاء توكن
  - **Payload**: البيانات المشفرة `{ id, iat }`
    - `id`: معرف المستخدم
    - `iat`: وقت الإنشاء (issued at)
  - **Secret**: المفتاح السري
  - **Options**: `{ expiresIn: '7d' }` - ينتهي بعد 7 أيام

---

```javascript
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};
```

**الشرح:**
- `jwt.verify()`: فك تشفير التوكن والتحقق منه
- إذا كان صالح، يرجع payload
- إذا كان غير صالح أو منتهي، يرمي error

---

### 4. Auth Middleware (middlewares/authMiddleware.js)

```javascript
const protect = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      const error = new Error(info?.message || req.__('auth.token_required'));
      error.statusCode = 401;
      return next(error);
    }
    req.user = user;
    next();
  })(req, res, next);
};
```

**الشرح:**
1. `passport.authenticate('jwt')`: استخدام JWT strategy
2. إذا حدث خطأ، نمرره لـ error handler
3. إذا لم يتم العثور على user، نرجع خطأ 401
4. **الأهم:** `req.user = user` - نضيف المستخدم للـ request
5. `next()` - ننتقل للـ controller

**كيف نستخدمه؟**
```javascript
router.get('/profile', protect, getProfile);
```
- `protect` يعمل **قبل** `getProfile`
- إذا نجح التحقق، يصل الطلب للـ controller
- إذا فشل، يرجع خطأ

---

### 5. Global Error Handler (middlewares/errorHandler.js)

```javascript
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || req.__('errors.server_error');
  
  // معالجة أخطاء mongoose
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyPattern)[0];
    if (field === 'email') {
      message = req.__('auth.email_exists');
    }
  }
  
  return res.status(statusCode).json({
    success: false,
    message: message
  });
};
```

**الشرح:**
1. Express يتعرف على error handler من 4 معاملات: `(err, req, res, next)`
2. نستخرج `statusCode` و `message` من الخطأ
3. نعالج أخطاء mongoose الخاصة:
   - `11000`: Duplicate Key (email موجود)
   - `ValidationError`: فشل التحقق
   - `CastError`: معرف MongoDB غير صالح
4. نرسل استجابة موحدة

**كيف يعمل؟**
```javascript
// في controller
if (!user) {
  const error = new Error('User not found');
  error.statusCode = 404;
  return next(error);  // نمرر الخطأ لـ next()
}

// Express يستدعي errorHandler تلقائياً
```

---

### 6. Auth Controller (controllers/authController.js)

#### Register

```javascript
const register = async (req, res, next) => {
  const { name, email, password } = req.body;
  
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error(req.__('auth.email_exists'));
    error.statusCode = 400;
    return next(error);
  }
  
  const user = await User.create({ name, email, password });
  const token = generateToken(user._id);
  
  successResponse(res, 201, req.__('auth.register_success'), {
    user: { id: user._id, name: user.name, email: user.email },
    token
  });
};
```

**الشرح:**
1. نستخرج البيانات من `req.body`
2. نتحقق من عدم وجود البريد الإلكتروني
3. ننشئ المستخدم (كلمة المرور تُشفر تلقائياً)
4. ننشئ JWT token
5. نرسل استجابة نجاح

**ملاحظة:** لا نستخدم try-catch لأن لدينا global error handler

---

#### Login

```javascript
const login = (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      const error = new Error(info?.message || req.__('auth.invalid_credentials'));
      error.statusCode = 401;
      return next(error);
    }
    const token = generateToken(user._id);
    successResponse(res, 200, req.__('auth.login_success'), {
      user: { id: user._id, name: user.name, email: user.email },
      token
    });
  })(req, res, next);
};
```

**الشرح:**
1. نستخدم `passport.authenticate('local')` للتحقق
2. Passport يستدعي Local Strategy
3. إذا نجح، نحصل على `user`
4. ننشئ token ونرسل الاستجابة

**تسلسل الأحداث:**
```
Client → POST /login → passport.authenticate → Local Strategy
→ User.findOne → comparePassword → done(null, user)
→ Controller → generateToken → Response
```

---

#### Get Profile

```javascript
const getProfile = async (req, res, next) => {
  const user = await User.findById(req.user._id);
  
  if (!user) {
    const error = new Error(req.__('auth.user_not_found'));
    error.statusCode = 404;
    return next(error);
  }
  
  successResponse(res, 200, 'User profile retrieved successfully', {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  });
};
```

**الشرح:**
1. `req.user` موجود بفضل `protect` middleware
2. نبحث عن المستخدم في قاعدة البيانات
3. نرسل معلوماته

---

### 7. Localization (i18n)

#### إعداد i18n (app.js)

```javascript
i18n.configure({
  locales: ['ar', 'en'],
  directory: path.join(__dirname, 'locales'),
  defaultLocale: 'ar',
  header: 'accept-language'
});

app.use(i18n.init);
```

**الشرح:**
- `locales`: اللغات المدعومة
- `directory`: مجلد ملفات الترجمة
- `defaultLocale`: اللغة الافتراضية
- `header`: يقرأ اللغة من `Accept-Language` header

---

#### استخدام الترجمة

```javascript
// في controller
message: req.__('auth.register_success')

// في locales/ar.json
{
  "auth": {
    "register_success": "تم تسجيل الحساب بنجاح"
  }
}

// في locales/en.json
{
  "auth": {
    "register_success": "Account registered successfully"
  }
}
```

**كيف يعمل؟**
1. Client يرسل `Accept-Language: ar`
2. i18n middleware يقرأ الـ header
3. `req.__('key')` يرجع الترجمة المناسبة

---

## <a name="lifecycle"></a>🔄 دورة حياة الطلب

### Request Flow for Register

```
┌──────────────────────────────────────────────────────────┐
│ 1. Client                                                │
│    POST /api/auth/register                               │
│    Body: { name, email, password }                       │
│    Header: Accept-Language: ar                           │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 2. Express Middlewares (app.js)                          │
│    - cors()                                              │
│    - express.json() → parse body                         │
│    - i18n.init → set language                            │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 3. Router (routes/authRoutes.js)                         │
│    POST /register → [validations, validate, register]    │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 4. Validation Middleware                                 │
│    - registerValidation → check data                     │
│    - validate → check results                            │
│    ✅ Pass → next()                                       │
│    ❌ Fail → errorResponse(400, errors)                   │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 5. Auth Controller                                       │
│    - Check if email exists                               │
│    - User.create() → triggers pre('save')                │
│    - Password gets hashed                                │
│    - generateToken(user._id)                             │
│    - successResponse(201, message, data)                 │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 6. Response to Client                                    │
│    {                                                     │
│      success: true,                                      │
│      message: "تم تسجيل الحساب بنجاح",                   │
│      data: { user, token }                               │
│    }                                                     │
└──────────────────────────────────────────────────────────┘
```

---

### Request Flow for Login

```
┌──────────────────────────────────────────────────────────┐
│ 1. Client                                                │
│    POST /api/auth/login                                  │
│    Body: { email, password }                             │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 2. Express Middlewares                                   │
│    - parse body                                          │
│    - set language                                        │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 3. Router                                                │
│    POST /login → [validations, validate, login]          │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 4. Validation Middleware                                 │
│    - Check email & password format                       │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 5. Auth Controller - passport.authenticate('local')      │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 6. Passport Local Strategy                               │
│    - User.findOne({ email }).select('+password')         │
│    - user.comparePassword(password)                      │
│    - bcrypt.compare(entered, hashed)                     │
│    ✅ Match → done(null, user)                            │
│    ❌ No match → done(null, false, info)                  │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 7. Back to Controller                                    │
│    - Receive user from passport                          │
│    - generateToken(user._id)                             │
│    - successResponse(200, message, {user, token})        │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 8. Response                                              │
│    { success: true, message: "...", data: {...} }        │
└──────────────────────────────────────────────────────────┘
```

---

### Request Flow for Protected Route (Profile)

```
┌──────────────────────────────────────────────────────────┐
│ 1. Client                                                │
│    GET /api/auth/profile                                 │
│    Header: Authorization: Bearer JWT_TOKEN               │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 2. Express Middlewares                                   │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 3. Router                                                │
│    GET /profile → [protect, getProfile]                  │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 4. Protect Middleware - passport.authenticate('jwt')     │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 5. Passport JWT Strategy                                 │
│    - Extract token from Authorization header             │
│    - jwt.verify(token, secret)                           │
│    - Decode payload → { id, iat, exp }                   │
│    - User.findById(payload.id)                           │
│    ✅ Found → done(null, user)                            │
│    ❌ Not found → done(null, false, info)                 │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 6. Back to Protect Middleware                            │
│    - req.user = user                                     │
│    - next()                                              │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 7. GetProfile Controller                                 │
│    - Access req.user (added by protect middleware)       │
│    - User.findById(req.user._id)                         │
│    - successResponse(200, message, {user})               │
└─────────────────┬────────────────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────────────────┐
│ 8. Response                                              │
│    { success: true, data: { user: {...} } }              │
└──────────────────────────────────────────────────────────┘
```

---

## <a name="jwt-explained"></a>🔑 كيف يعمل JWT؟

### بنية JWT Token

JWT يتكون من 3 أجزاء مفصولة بنقطة:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYxN2Y4YjdhYmNmODZjZDc5OTQzOTAxMSIsImlhdCI6MTYzNTc2MjU1MCwiZXhwIjoxNjM2MzY3MzUwfQ.8K7wZ9jJ4vH6x2N3mL5pQ9rT8sY4uV1wX0zA7bC6dE9

HEADER.PAYLOAD.SIGNATURE
```

#### 1. Header (الترويسة)
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```
- `alg`: الخوارزمية المستخدمة (HS256 = HMAC SHA256)
- `typ`: نوع التوكن (JWT)

#### 2. Payload (البيانات)
```json
{
  "id": "617f8b7abcf86cd799439011",
  "iat": 1635762550,
  "exp": 1636367350
}
```
- `id`: معرف المستخدم (custom)
- `iat`: وقت الإنشاء (issued at)
- `exp`: وقت انتهاء الصلاحية (expiration)

#### 3. Signature (التوقيع)
```
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret
)
```
- يضمن أن التوكن لم يتم التلاعب به
- يتم إنشاؤه باستخدام المفتاح السري

### عملية التحقق من JWT

```javascript
// 1. Client يرسل التوكن
Authorization: Bearer eyJhbGci...

// 2. Server يستخرج التوكن
const token = req.headers.authorization.split(' ')[1];

// 3. jwt.verify() يتحقق من:
//    - هل التوقيع صحيح؟ (باستخدام JWT_SECRET)
//    - هل انتهت الصلاحية؟ (exp)

// 4. إذا صحيح، يرجع payload
const decoded = jwt.verify(token, JWT_SECRET);
// decoded = { id: "...", iat: ..., exp: ... }

// 5. نستخدم id للبحث عن المستخدم
const user = await User.findById(decoded.id);
```

### لماذا JWT آمن؟

1. **التوقيع الرقمي:** لا يمكن تعديل payload بدون معرفة JWT_SECRET
2. **Stateless:** لا نحتاج لحفظ sessions في server
3. **وقت انتهاء الصلاحية:** التوكن ينتهي تلقائياً

---

## 📌 ملخص التدفق الكامل

### 1. Register
```
Client → Validation → Controller → Hash Password → Save User → Generate JWT → Response
```

### 2. Login
```
Client → Validation → Passport Local Strategy → Compare Password → Generate JWT → Response
```

### 3. Protected Route
```
Client with JWT → Protect Middleware → Passport JWT Strategy → Verify Token → Controller → Response
```

---

## 🎯 النقاط المهمة

1. **Passport** يفصل منطق المصادقة عن controllers
2. **Global Error Handler** يعالج جميع الأخطاء في مكان واحد
3. **Localization** يسمح بتعدد اللغات بسهولة
4. **JWT** يوفر authentication stateless
5. **Middleware Pattern** يجعل الكود منظم وقابل لإعادة الاستخدام

---

## 🔗 المصادر

- [Passport.js Documentation](http://www.passportjs.org/)
- [JWT.io](https://jwt.io/)
- [bcrypt.js](https://github.com/dcodeIO/bcrypt.js)
- [express-validator](https://express-validator.github.io/)

