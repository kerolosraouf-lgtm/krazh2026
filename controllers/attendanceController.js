const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const QRCode = require('qrcode');
const mongoose = require('mongoose');
const https = require('https');

exports.generateStudentQR = async (req, res) => {
    try {
        const { studentId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(studentId)) {
            return res.status(400).json({ message: 'صيغة المعرف غير صحيحة' });
        }

        const student = await Student.findById(studentId);
        if (!student) return res.status(404).json({ message: 'المخدوم غير موجود' });

        const qrUrl = await QRCode.toDataURL(studentId);
        res.json({ qrUrl });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.scanAttendance = async (req, res) => {
    try {
        const { studentId, servantId } = req.body;

        if (!studentId || !servantId) {
            return res.status(400).json({ message: 'جميع الحقول مطلوبة' });
        }

        if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(servantId)) {
            return res.status(400).json({ message: 'صيغة المعرف غير صحيحة' });
        }

        const student = await Student.findById(studentId);
        if (!student) return res.status(404).json({ message: 'المخدوم غير مسجل' });

        const newAttendance = new Attendance({
            student: studentId,
            servant: servantId,
            status: 'حضور'
        });

        await newAttendance.save();

        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        const chatId = process.env.TELEGRAM_CHAT_ID;
        
        if (botToken && chatId) {
            const message = encodeURIComponent(`🚨 تسجيل حضور:\nالمخدوم: ${student.name}\nالفصل: ${student.class}`);
            const url = `https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${message}`;
            
            https.get(url, () => {}).on('error', () => {});
        }

        res.json({ message: `✅ تم تحضير المخدوم: ${student.name} بنجاح!` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getAttendanceReport = async (req, res) => {
    try {
        const { date } = req.query;
        const searchDate = date ? new Date(date) : new Date();
        const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));

        const attendanceList = await Attendance.find({
            date: { $gte: startOfDay, $lte: endOfDay }
        }).populate('student', 'name class');

        const presentIds = attendanceList.map(record => record.student._id.toString());
        const absentStudents = await Student.find({ _id: { $nin: presentIds } });

        res.json({
            present: attendanceList,
            absent: absentStudents
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};