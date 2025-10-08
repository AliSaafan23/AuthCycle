// ===================================================================
// User Model - نموذج المستخدم في قاعدة البيانات
// ===================================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * تعريف Schema للمستخدم
 * - Schema هو بنية البيانات التي سيتم حفظها في MongoDB
 * - نحدد الحقول المطلوبة ونوع كل حقل والقيود عليه
 */
const userSchema = new mongoose.Schema(
  {
    // حقل الاسم
    name: {
      type: String,           // نوع البيانات: نص
      required: [true, 'Name is required'],  // مطلوب مع رسالة خطأ
      trim: true,             // إزالة المسافات من البداية والنهاية
      minlength: [3, 'Name must be at least 3 characters']
    },
    
    // حقل البريد الإلكتروني
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,           // يجب أن يكون فريداً (لا يتكرر)
      lowercase: true,        // تحويل إلى حروف صغيرة تلقائياً
      trim: true,
      // التحقق من صحة البريد الإلكتروني باستخدام regex
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email'
      ]
    },
    
    // حقل كلمة المرور (مشفرة)
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false           // لا يتم إرجاعها تلقائياً في الاستعلامات (للأمان)
    }
  },
  {
    // إضافة timestamps تلقائياً (createdAt, updatedAt)
    timestamps: true
  }
);

/**
 * Middleware يعمل قبل حفظ المستخدم في قاعدة البيانات
 * - نستخدمه لتشفير كلمة المرور قبل الحفظ
 * - pre('save') تعني: قبل عملية الحفظ
 */
userSchema.pre('save', async function (next) {
  // التحقق إذا كانت كلمة المرور قد تم تعديلها
  // إذا لم يتم تعديلها، لا نحتاج لتشفيرها مرة أخرى
  if (!this.isModified('password')) {
    return next();  // الانتقال للخطوة التالية دون تشفير
  }

  // تشفير كلمة المرور
  // bcrypt.genSalt(10) ينشئ "salt" بقوة 10
  // salt هو قيمة عشوائية تضاف لكلمة المرور قبل التشفير لزيادة الأمان
  const salt = await bcrypt.genSalt(10);
  
  // bcrypt.hash() تشفر كلمة المرور باستخدام الـ salt
  this.password = await bcrypt.hash(this.password, salt);
  
  next();  // الانتقال لحفظ المستخدم في قاعدة البيانات
});

/**
 * Method لمقارنة كلمة المرور المدخلة مع المشفرة في قاعدة البيانات
 * - نستخدمها عند تسجيل الدخول
 * - bcrypt.compare() تقارن النص العادي مع المشفر
 * @param {string} enteredPassword - كلمة المرور التي أدخلها المستخدم
 * @returns {boolean} true إذا كانت متطابقة، false إذا لم تكن متطابقة
 */
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Method لإرجاع بيانات المستخدم بدون كلمة المرور
 * - نستخدمها عند إرجاع معلومات المستخدم في الـ response
 * - نحذف الحقول الحساسة مثل كلمة المرور
 * @returns {object} بيانات المستخدم بدون معلومات حساسة
 */
userSchema.methods.toJSON = function () {
  const user = this.toObject();  // تحويل mongoose document إلى object عادي
  delete user.password;          // حذف كلمة المرور
  delete user.__v;               // حذف version key من mongoose
  return user;
};

// إنشاء Model من Schema وتصديره
// 'User' هو اسم الـ collection في قاعدة البيانات (سيصبح 'users')
module.exports = mongoose.model('User', userSchema);

