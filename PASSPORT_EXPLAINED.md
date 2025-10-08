# 🛂 شرح Passport.js بالتفصيل

## 📖 المحتويات
1. [ما هو Passport.js؟](#what-is)
2. [المفاهيم الأساسية](#concepts)
3. [كيف يعمل Passport؟](#how-it-works)
4. [Strategies (الاستراتيجيات)](#strategies)
5. [تطبيق عملي](#practical)

---

## <a name="what-is"></a>🔐 ما هو Passport.js؟

**Passport.js** هو middleware للمصادقة (Authentication) في Node.js/Express

### لماذا نستخدمه؟

#### ❌ بدون Passport
```javascript
// كود معقد ومتكرر في كل controller
app.post('/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const isValid = await bcrypt.compare(req.body.password, user.password);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user._id }, SECRET);
  res.json({ token });
});

app.get('/profile', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token' });
  }
  try {
    const decoded = jwt.verify(token, SECRET);
    const user = await User.findById(decoded.id);
    res.json({ user });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});
```

#### ✅ مع Passport
```javascript
// كود منظم ونظيف
app.post('/login', 
  passport.authenticate('local', { session: false }),
  (req, res) => {
    const token = generateToken(req.user._id);
    res.json({ token });
  }
);

app.get('/profile',
  passport.authenticate('jwt', { session: false }),
  (req, res) => {
    res.json({ user: req.user });
  }
);
```

### المميزات

✅ **فصل المنطق:** منطق المصادقة منفصل عن business logic  
✅ **قابلية إعادة الاستخدام:** نكتب الكود مرة واحدة  
✅ **مرونة:** دعم 500+ استراتيجية (Google, Facebook, Twitter)  
✅ **سهولة الصيانة:** كود منظم وسهل القراءة  

---

## <a name="concepts"></a>🧩 المفاهيم الأساسية

### 1. Strategy (الاستراتيجية)

**Strategy** هي طريقة المصادقة (كيف نتحقق من هوية المستخدم)

أمثلة:
- **Local Strategy:** email + password
- **JWT Strategy:** التحقق من token
- **Google Strategy:** تسجيل دخول بـ Google
- **Facebook Strategy:** تسجيل دخول بـ Facebook

---

### 2. Verify Callback (دالة التحقق)

كل Strategy لديها **verify callback** - دالة نكتبها نحن للتحقق من البيانات

```javascript
passport.use(new Strategy(
  options,          // إعدادات
  verifyCallback    // دالة التحقق (نكتبها نحن)
));
```

مثال:
```javascript
passport.use(new LocalStrategy(
  { usernameField: 'email' },
  // هذه هي verify callback
  async (email, password, done) => {
    const user = await User.findOne({ email });
    if (!user) {
      return done(null, false, { message: 'User not found' });
    }
    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return done(null, false, { message: 'Wrong password' });
    }
    return done(null, user);  // نجح التحقق
  }
));
```

---

### 3. done() Function

`done()` هي callback function نستدعيها لإخبار Passport بنتيجة التحقق

**الصيغة:**
```javascript
done(error, user, info)
```

**الحالات:**

| الحالة | الاستدعاء | المعنى |
|--------|----------|--------|
| ✅ نجح التحقق | `done(null, user)` | لا يوجد خطأ، المستخدم صحيح |
| ❌ فشل التحقق | `done(null, false, info)` | لا يوجد خطأ، لكن المستخدم غير صحيح |
| 💥 خطأ في السيرفر | `done(error)` | حدث خطأ (مثل: خطأ في DB) |

**أمثلة:**

```javascript
// ✅ نجح - المستخدم موجود وكلمة المرور صحيحة
return done(null, user);

// ❌ فشل - المستخدم غير موجود
return done(null, false, { message: 'User not found' });

// ❌ فشل - كلمة المرور خاطئة
return done(null, false, { message: 'Wrong password' });

// 💥 خطأ - مشكلة في قاعدة البيانات
return done(new Error('Database error'));
```

---

### 4. authenticate() Method

`passport.authenticate()` تستخدم لتطبيق Strategy على route

**الصيغة:**
```javascript
passport.authenticate(strategyName, options, callback)
```

**مثال:**
```javascript
app.post('/login',
  passport.authenticate('local', { session: false }),
  (req, res) => {
    // إذا وصلنا هنا، معناه نجح التحقق
    // req.user موجود
  }
);
```

**مع Custom Callback:**
```javascript
app.post('/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      return res.status(401).json({ message: info.message });
    }
    // نجح التحقق
    const token = generateToken(user._id);
    res.json({ token });
  })(req, res, next);
});
```

---

## <a name="how-it-works"></a>⚙️ كيف يعمل Passport؟

### تسلسل الأحداث (Event Flow)

```
1. Request يصل للسيرفر
   ↓
2. passport.authenticate() يتم استدعاؤه
   ↓
3. Passport يختار Strategy المناسبة
   ↓
4. Strategy تستخرج البيانات من Request
   ↓
5. verify callback يتم استدعاؤها
   ↓
6. نحن نتحقق من البيانات في DB
   ↓
7. نستدعي done() بالنتيجة
   ↓
8. Passport يعالج النتيجة
   ↓
9. إذا نجح: req.user يتم ملؤه ويستمر الطلب
   إذا فشل: خطأ 401 يتم إرساله
```

---

### مثال عملي كامل

#### 1. تعريف Strategy

```javascript
// config/passport.js
passport.use('local', new LocalStrategy(
  {
    usernameField: 'email',
    passwordField: 'password',
    session: false
  },
  async (email, password, done) => {
    try {
      // خطوة 1: البحث عن المستخدم
      const user = await User.findOne({ email }).select('+password');
      
      // خطوة 2: التحقق من وجود المستخدم
      if (!user) {
        return done(null, false, { message: 'User not found' });
      }
      
      // خطوة 3: التحقق من كلمة المرور
      const isValid = await user.comparePassword(password);
      if (!isValid) {
        return done(null, false, { message: 'Wrong password' });
      }
      
      // خطوة 4: نجح التحقق
      return done(null, user);
      
    } catch (error) {
      // خطوة 5: معالجة الأخطاء
      return done(error);
    }
  }
));
```

#### 2. استخدام Strategy في Route

```javascript
// routes/authRoutes.js
router.post('/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    // التعامل مع الأخطاء
    if (err) {
      return next(err);
    }
    
    // التعامل مع فشل التحقق
    if (!user) {
      return res.status(401).json({
        success: false,
        message: info.message
      });
    }
    
    // نجح التحقق - إنشاء token
    const token = generateToken(user._id);
    
    res.json({
      success: true,
      data: { user, token }
    });
  })(req, res, next);
});
```

#### 3. التدفق الكامل

```
Client → POST /login { email, password }
         ↓
Express Middleware
         ↓
passport.authenticate('local')
         ↓
LocalStrategy verify callback
         ↓
User.findOne({ email })
         ↓
user.comparePassword(password)
         ↓
done(null, user)  ← نجح
         ↓
Back to authenticate callback
         ↓
(err, user, info) => { ... }
         ↓
Generate JWT Token
         ↓
Response → { success: true, token: "..." }
```

---

## <a name="strategies"></a>🎯 Strategies في هذا المشروع

### 1. Local Strategy

**الغرض:** تسجيل الدخول بـ email & password

**متى نستخدمها؟**
- عند تسجيل الدخول (Login)

**الكود:**
```javascript
passport.use('local', new LocalStrategy(
  {
    usernameField: 'email',      // نستخدم email بدلاً من username
    passwordField: 'password',   // اسم حقل كلمة المرور
    session: false,              // لا نستخدم sessions
    passReqToCallback: true      // نمرر req كمعامل
  },
  async (req, email, password, done) => {
    // منطق التحقق هنا
  }
));
```

**الخيارات:**

| الخيار | الوصف |
|--------|--------|
| `usernameField` | اسم حقل البريد الإلكتروني |
| `passwordField` | اسم حقل كلمة المرور |
| `session: false` | لا نحفظ session (نستخدم JWT) |
| `passReqToCallback` | نمرر `req` للـ callback |

**verify callback:**
```javascript
async (req, email, password, done) => {
  // المعاملات:
  // - req: كائن الطلب (بفضل passReqToCallback: true)
  // - email: القيمة من req.body.email
  // - password: القيمة من req.body.password
  // - done: callback للنتيجة
}
```

---

### 2. JWT Strategy

**الغرض:** حماية الـ routes والتحقق من Token

**متى نستخدمها؟**
- في الطلبات المحمية (Protected routes)
- للتحقق من أن المستخدم مسجل دخول

**الكود:**
```javascript
passport.use('jwt', new JwtStrategy(
  {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET,
    passReqToCallback: true
  },
  async (req, jwtPayload, done) => {
    // منطق التحقق
  }
));
```

**الخيارات:**

| الخيار | الوصف |
|--------|--------|
| `jwtFromRequest` | من أين نستخرج التوكن |
| `secretOrKey` | المفتاح السري لفك التشفير |
| `passReqToCallback` | نمرر `req` للـ callback |

**استخراج التوكن:**

```javascript
// من Authorization header: Bearer TOKEN
ExtractJwt.fromAuthHeaderAsBearerToken()

// من cookie
ExtractJwt.fromExtractors([
  (req) => req.cookies.token
])

// من query parameter: ?token=...
ExtractJwt.fromUrlQueryParameter('token')
```

**verify callback:**
```javascript
async (req, jwtPayload, done) => {
  // المعاملات:
  // - req: كائن الطلب
  // - jwtPayload: البيانات المشفرة { id, iat, exp }
  // - done: callback للنتيجة
  
  const user = await User.findById(jwtPayload.id);
  if (!user) {
    return done(null, false);
  }
  return done(null, user);
}
```

---

## <a name="practical"></a>💼 تطبيق عملي

### السيناريو 1: تسجيل دخول المستخدم

```javascript
// 1. Client يرسل طلب
POST /api/auth/login
Body: { "email": "user@example.com", "password": "123456" }

// 2. Route Handler
router.post('/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    // ...
  })(req, res, next);
});

// 3. Passport يستدعي Local Strategy
// 4. Strategy تستخرج email و password من req.body
// 5. verify callback يتم استدعاؤها

async (req, email, password, done) => {
  // email = "user@example.com"
  // password = "123456"
  
  const user = await User.findOne({ email });  // البحث في DB
  if (!user) {
    return done(null, false, { message: 'User not found' });
  }
  
  const isValid = await user.comparePassword(password);
  if (!isValid) {
    return done(null, false, { message: 'Wrong password' });
  }
  
  return done(null, user);  // ✅ نجح
}

// 6. النتيجة ترجع للـ authenticate callback
(err, user, info) => {
  if (!user) {
    return res.status(401).json({ message: info.message });
  }
  
  const token = generateToken(user._id);
  res.json({ token });
}
```

---

### السيناريو 2: الوصول لـ route محمي

```javascript
// 1. Client يرسل طلب
GET /api/auth/profile
Header: Authorization: Bearer eyJhbGci...

// 2. Route Handler
router.get('/profile', protect, getProfile);

// 3. protect middleware
const protect = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    req.user = user;  // ← نضيف المستخدم للـ request
    next();           // ← ننتقل للـ controller
  })(req, res, next);
};

// 4. Passport يستدعي JWT Strategy
// 5. Strategy تستخرج التوكن من Authorization header
// 6. jwt.verify() يفك تشفير التوكن
// 7. verify callback يتم استدعاؤها

async (req, jwtPayload, done) => {
  // jwtPayload = { id: "...", iat: ..., exp: ... }
  
  const user = await User.findById(jwtPayload.id);
  if (!user) {
    return done(null, false);
  }
  
  return done(null, user);  // ✅ نجح
}

// 8. النتيجة ترجع للـ protect middleware
// 9. req.user = user
// 10. next() → ننتقل لـ getProfile controller

const getProfile = (req, res) => {
  // req.user موجود بفضل protect middleware
  res.json({ user: req.user });
};
```

---

## 📊 مقارنة بين الاستراتيجيات

| | Local Strategy | JWT Strategy |
|---|---|---|
| **الغرض** | تسجيل الدخول | حماية Routes |
| **المدخلات** | email + password | JWT Token |
| **المخرجات** | User object | User object |
| **متى؟** | عند Login فقط | في كل طلب محمي |
| **تُستخدم في** | POST /login | GET /profile, etc. |

---

## 🎓 ملخص

### الخطوات الأساسية لاستخدام Passport

1. **تثبيت المكتبات**
   ```bash
   npm install passport passport-local passport-jwt
   ```

2. **تعريف Strategies**
   ```javascript
   passport.use('local', new LocalStrategy(...));
   passport.use('jwt', new JwtStrategy(...));
   ```

3. **تفعيل Passport في Express**
   ```javascript
   app.use(passport.initialize());
   ```

4. **استخدام في Routes**
   ```javascript
   // Login
   passport.authenticate('local')
   
   // Protected Route
   passport.authenticate('jwt')
   ```

---

## 💡 نصائح مهمة

✅ **استخدم `session: false`** إذا كنت تستخدم JWT  
✅ **استخدم `passReqToCallback: true`** للوصول إلى `req` في verify callback  
✅ **افصل Strategies** في ملف منفصل (`config/passport.js`)  
✅ **استخدم custom callback** للتحكم الكامل في الاستجابة  
✅ **عالج الأخطاء** في verify callback  

---

## 🔗 المصادر

- [Passport.js Official Docs](http://www.passportjs.org/docs/)
- [passport-local](https://www.passportjs.org/packages/passport-local/)
- [passport-jwt](https://www.passportjs.org/packages/passport-jwt/)

---

**انتهى الشرح! 🎉**

