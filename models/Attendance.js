const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    servant: { type: mongoose.Schema.Types.ObjectId, ref: 'Servant', required: true },
    status: { type: String, default: 'حضور' },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Attendance', attendanceSchema);