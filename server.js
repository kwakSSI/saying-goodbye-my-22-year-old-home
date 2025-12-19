// ===== 기본 서버 세팅 =====
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

// ===== 네이버 메일 정보 (여기만 수정) =====
const NAVER_USER = "hariri@naver.com"; // ← 너의 네이버 메일
const NAVER_APP_PASS = "T38W9FESSJHG";         // ← 방금 만든 앱 비밀번호

// ===== 메일 전송기 =====
const transporter = nodemailer.createTransport({
    host: "smtp.naver.com",
    port: 587,
    secure: false,
    auth: {
        user: NAVER_USER,
        pass: NAVER_APP_PASS
    }
});

// ===== 서버 살아있는지 확인 =====
app.get("/health", (req, res) => {
    res.json({ ok: true });
});

// ✅ 실제 전송: 프론트에서 {to, subject, text} 받아서 그대로 보냄
app.post("/send", async (req, res) => {
    const to = (req.body?.to || "").trim();
    const subject = (req.body?.subject || "").toString().trim();
    const text = (req.body?.text || "").toString();

    if (!to) return res.status(400).json({ ok: false, error: "to가 비어있음" });
    if (!subject) return res.status(400).json({ ok: false, error: "subject가 비어있음" });
    if (!text) return res.status(400).json({ ok: false, error: "text가 비어있음" });

    try {
        const info = await transporter.sendMail({
            from: `"외딴 집" <${NAVER_USER}>`,
            to,
            subject,
            text
        });

        res.json({ ok: true, messageId: info.messageId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, error: err.message });
    }
});


// ===== 메일 보내기 테스트 =====
app.post("/send-test", async (req, res) => {
    const to = (req.body?.to || "").trim();
    if (!to) {
        return res.status(400).json({ ok: false, error: "to 이메일이 비어있음" });
    }

    try {
        const info = await transporter.sendMail({
            from: `"외딴 집" <${NAVER_USER}>`,
            to: to,
            subject: "외딴 집 메일 발송 테스트",
            text: "이 메일이 도착하면 서버 → 네이버 SMTP 연결이 성공한 거야."
        });

        res.json({ ok: true, messageId: info.messageId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, error: err.message });
    }
});

// ===== 전시장(A안) 대비: 외부 접속 허용 =====
app.listen(PORT, "0.0.0.0", () => {
    console.log(`API server running on http://0.0.0.0:${PORT}`);
});
