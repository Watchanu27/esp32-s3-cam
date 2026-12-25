
const express = require("express");
const path = require("path");

const app = express();

// Render จะกำหนด PORT ให้อัตโนมัติ
const PORT = process.env.PORT || 3000;

// เปิดโฟลเดอร์ public ให้เป็นหน้าเว็บไซต์
app.use(express.static(path.join(__dirname, "public")));

// ตรวจสอบสถานะเซิร์ฟเวอร์
app.get("/health", (req, res) => {
    res.status(200).send("Server is running!");
});

// เริ่ม Web Server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
