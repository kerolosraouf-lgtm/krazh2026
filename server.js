const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/api');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (email === "koko@church.com" && password === "123") {
        return res.json({
            message: "تم تسجيل الدخول بنجاح (وضع الأوفلاين)",
            servant: {
                _id: "local_servant_66000",
                name: "koko",
                email: "koko@church.com",
                role: "خادم عمل"
            }
        });
    } else {
        return res.status(401).json({ message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    }
});

app.use('/api', apiRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running securely on port ${PORT}`);
    console.log("🔑 يمكنك الدخول بـ koko@church.com 123");
});