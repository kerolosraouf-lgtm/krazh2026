const mongoose = require('mongoose');

const servantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    telegramChatId: { type: String },
    role: { type: String, enum: ['أمين الخدمة', 'خادم فصل'], default: 'خادم فصل' }
});

module.exports = mongoose.model('Servant', servantSchema);