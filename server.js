
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ให้ Express อ่านไฟล์ทั้งหมดจากโฟลเดอร์หลัก
app.use(express.static(__dirname));

// เปิดหน้าเว็บไซต์
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// ตรวจสอบเซิร์ฟเวอร์
app.get("/health", (req, res) => {
    res.send("Server is running!");
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
