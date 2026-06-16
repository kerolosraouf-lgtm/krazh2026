const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const Servant = require('../models/Servant'); // 🔹 تم إضافة استدعاء موديل الخدام هنا

// مسار توليد الـ QR Code
router.get('/qr/:studentId', attendanceController.generateStudentQR);

// مسار تسجيل الحضور عند المسح الكاميرا
router.post('/scan', attendanceController.scanAttendance);

// 🔹 المسار الجديد والمعدل لاستقبال طلبات تسجيل الدخول (POST)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. البحث عن الخادم في قاعدة البيانات باستخدام البريد الإلكتروني
        const servant = await Servant.findOne({ email });

        // 2. التحقق من وجود الخادم ومطابقة كلمة المرور (مقارنة نصية بسيطة بناءً على السيد داتا)
        if (!servant || servant.password !== password) {
            return res.status(401).json({ message: 'خطأ في اسم الخادم أو كلمة المرور ❌' });
        }

        // 3. إذا كانت البيانات صحيحة، يتم إرسال نجاح الطلب مع بيانات الخادم
        res.json({
            message: 'تم تسجيل الدخول بنجاح! 🎉',
            servant: {
                _id: servant._id,
                name: servant.name,
                email: servant.email,
                role: servant.role
            }
        });

    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ message: 'حدث خطأ داخلي في السيرفر ❌' });
    }
});

module.exports = router;