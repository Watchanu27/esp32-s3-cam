
(() => {
    const canvas = document.getElementById("garden");
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = 1;

    let rotation = 0;
    let targetRotation = 0;
    let dragging = false;
    let lastX = 0;
    let time = 0;

    // กลีบดอกไม้ที่ลอยอยู่
    const petals = Array.from({ length: 45 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 2 + Math.random() * 4,
        speed: 0.0007 + Math.random() * 0.0018,
        sway: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.55
    }));

    // ตำแหน่งดอกทิวลิปในช่อ
    const flowers = [
        { x: -0.38, y: -0.39, s: 0.88, c: "#f1a4b6", a: -0.25 },
        { x: -0.13, y: -0.58, s: 1.00, c: "#f5b5c4", a: 0.08 },
        { x: 0.18, y: -0.51, s: 0.94, c: "#e98da9", a: -0.08 },
        { x: 0.43, y: -0.35, s: 0.82, c: "#f4b2bd", a: 0.2 },
        { x: -0.55, y: -0.12, s: 0.75, c: "#d9799b", a: -0.22 },
        { x: -0.27, y: -0.18, s: 0.84, c: "#f3a6bb", a: 0.12 },
        { x: 0.08, y: -0.23, s: 0.88, c: "#ed91ac", a: -0.12 },
        { x: 0.34, y: -0.12, s: 0.82, c: "#f6b7c6", a: 0.18 },
        { x: 0.57, y: 0.02, s: 0.70, c: "#d9799b", a: 0.25 }
    ];

    // ปรับขนาด Canvas ให้คมชัด
    function resize() {
        const rect = canvas.getBoundingClientRect();

        dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    new ResizeObserver(resize).observe(canvas);
    resize();

    // ปรับเฉดสี
    function shade(hex, amount) {
        const n = parseInt(hex.slice(1), 16);

        const r = Math.max(0, Math.min(255,
            (n >> 16) + amount * 255));

        const g = Math.max(0, Math.min(255,
            ((n >> 8) & 255) + amount * 255));

        const b = Math.max(0, Math.min(255,
            (n & 255) + amount * 255));

        return `rgb(${r | 0}, ${g | 0}, ${b | 0})`;
    }

    // วาดกลีบดอกทิวลิป
    function drawPetal(x, y, scale, angle, color) {
        ctx.save();

        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(scale, scale);

        const gradient = ctx.createLinearGradient(
            0, -42, 0, 20
        );

        gradient.addColorStop(0, "#ffe0e5");
        gradient.addColorStop(0.35, color);
        gradient.addColorStop(1, shade(color, -0.22));

        ctx.fillStyle = gradient;
        ctx.strokeStyle = "#ffd9e044";
        ctx.lineWidth = 1.1;

        ctx.beginPath();

        ctx.moveTo(0, 20);

        ctx.bezierCurveTo(
            -27, 5,
            -25, -28,
            -8, -43
        );

        ctx.quadraticCurveTo(
            0, -50,
            8, -43
        );

        ctx.bezierCurveTo(
            25, -28,
            27, 5,
            0, 20
        );

        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    // วาดดอกไม้หนึ่งดอก
    function drawFlower(flower, cx, cy, unit, sway) {
        const x = cx + flower.x * unit;
        const y = cy + flower.y * unit;

        const stemEndY = cy +
            (flower.y + 0.98) * unit;

        // ก้านดอก
        ctx.save();

        ctx.lineCap = "round";
        ctx.strokeStyle = "#527c64";
        ctx.lineWidth = 3.2 * flower.s;

        ctx.beginPath();

        ctx.moveTo(x, y + 12 * flower.s);

        ctx.quadraticCurveTo(
            x + sway * 9,
            y + unit * 0.48,
            x + sway * 5,
            stemEndY
        );

        ctx.stroke();

        // ใบไม้ซ้าย
        ctx.fillStyle = "#527d65";

        ctx.beginPath();

        ctx.moveTo(x, y + unit * 0.46);

        ctx.quadraticCurveTo(
            x - 38 * flower.s,
            y + unit * 0.32,
            x - 48 * flower.s,
            y + unit * 0.58
        );

        ctx.quadraticCurveTo(
            x - 18 * flower.s,
            y + unit * 0.62,
            x,
            y + unit * 0.46
        );

        ctx.fill();

        // ใบไม้ขวา
        ctx.beginPath();

        ctx.moveTo(x + 2, y + unit * 0.65);

        ctx.quadraticCurveTo(
            x + 39 * flower.s,
            y + unit * 0.47,
            x + 48 * flower.s,
            y + unit * 0.7
        );

        ctx.quadraticCurveTo(
            x + 18 * flower.s,
            y + unit * 0.76,
            x + 2,
            y + unit * 0.65
        );

        ctx.fill();

        ctx.restore();

        // การขยับของดอกไม้
        const pulse = 1 +
            Math.sin(time * 0.025 + flower.x * 8) * 0.018;

        const scale = flower.s * unit / 100 * pulse;

        // กลีบดอกไม้ 4 กลีบ
        drawPetal(
            x, y, scale,
            flower.a - 0.48,
            flower.c
        );

        drawPetal(
            x - 11 * scale,
            y + 2 * scale,
            scale,
            flower.a - 0.12,
            flower.c
        );

        drawPetal(
            x + 11 * scale,
            y + 2 * scale,
            scale,
            flower.a + 0.12,
            flower.c
        );

        drawPetal(
            x, y + 7 * scale,
            scale * 0.88,
            flower.a + 0.48,
            shade(flower.c, -0.05)
        );

        // เกสร
        ctx.fillStyle = "#f8d18a";

        ctx.beginPath();

        ctx.ellipse(
            x,
            y + 8 * scale,
            3 * scale,
            5 * scale,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    // วาดกระดาษห่อช่อดอกไม้
    function drawWrapper(cx, cy, unit) {
        ctx.save();

        ctx.translate(cx, cy + unit * 0.78);
        ctx.rotate(rotation * 0.04);

        const gradient = ctx.createLinearGradient(
            -unit * 0.34,
            0,
            unit * 0.34,
            unit * 0.2
        );

        gradient.addColorStop(0, "#d6b5aa");
        gradient.addColorStop(0.5, "#f2d9cf");
        gradient.addColorStop(1, "#b98f91");

        ctx.fillStyle = gradient;
        ctx.strokeStyle = "#f8ded055";
        ctx.lineWidth = 1;

        ctx.beginPath();

        ctx.moveTo(-unit * 0.34, -unit * 0.18);

        ctx.quadraticCurveTo(
            0, -unit * 0.02,
            unit * 0.34, -unit * 0.18
        );

        ctx.lineTo(unit * 0.20, unit * 0.54);

        ctx.quadraticCurveTo(
            0, unit * 0.67,
            -unit * 0.20, unit * 0.54
        );

        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // ริบบิ้น
        ctx.fillStyle = "#b87b83";

        ctx.beginPath();

        ctx.moveTo(-unit * 0.11, unit * 0.25);

        ctx.quadraticCurveTo(
            0, unit * 0.42,
            unit * 0.11, unit * 0.25
        );

        ctx.lineTo(0, unit * 0.57);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    // วาดกลีบดอกไม้ที่ลอย
    function drawFloatingPetals() {
        petals.forEach(p => {
            p.y += p.speed;

            p.x += Math.sin(
                time * 0.012 + p.sway
            ) * 0.00035;

            if (p.y > 1.05) {
                p.y = -0.05;
                p.x = Math.random();
            }

            const px = p.x * width +
                Math.sin(time * 0.012 + p.sway) * 12;

            const py = p.y * height;

            ctx.save();

            ctx.translate(px, py);
            ctx.rotate(time * 0.006 + p.sway);

            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = "#f2a6bd";

            ctx.beginPath();

            ctx.ellipse(
                0, 0,
                p.size * 0.65,
                p.size * 1.3,
                0.5,
                0,
                Math.PI * 2
            );

            ctx.fill();
            ctx.restore();
        });
    }

    // ระบบแอนิเมชันหลัก
    function animate() {
        time++;

        ctx.clearRect(0, 0, width, height);

        const unit = Math.min(
            width * 0.78,
            height * 0.62,
            390
        );

        const cx = width / 2;
        const cy = height * 0.43;

        // หมุนอย่างนุ่มนวล
        rotation += (targetRotation - rotation) * 0.08;

        ctx.save();

        ctx.translate(cx, cy);
        ctx.rotate(rotation * 0.10);
        ctx.translate(-cx, -cy);

        // เงาช่อดอกไม้
        const shadow = ctx.createRadialGradient(
            cx, cy + unit * 0.95, 4,
            cx, cy + unit * 0.95,
            unit * 0.55
        );

        shadow.addColorStop(0, "#00000077");
        shadow.addColorStop(1, "#00000000");

        ctx.fillStyle = shadow;

        ctx.beginPath();

        ctx.ellipse(
            cx,
            cy + unit * 0.95,
            unit * 0.55,
            unit * 0.12,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // ดอกไม้
        flowers.forEach((flower, index) => {
            drawFlower(
                flower,
                cx,
                cy,
                unit,
                Math.sin(time * 0.018 + index) * 0.12
            );
        });

        // กระดาษห่อช่อ
        drawWrapper(cx, cy, unit);

        ctx.restore();

        // กลีบไม้ลอยด้านหน้า
        drawFloatingPetals();

        requestAnimationFrame(animate);
    }

    // เมาส์และหน้าจอสัมผัส
    canvas.addEventListener("pointerdown", event => {
        dragging = true;
        lastX = event.clientX;

        canvas.setPointerCapture(event.pointerId);
    });

    canvas.addEventListener("pointermove", event => {
        if (!dragging) return;

        const dx = event.clientX - lastX;

        lastX = event.clientX;

        targetRotation += dx * 0.012;
    });

    function stopDragging() {
        dragging = false;
    }

    canvas.addEventListener("pointerup", stopDragging);
    canvas.addEventListener("pointercancel", stopDragging);

    // หมุนด้วยล้อเมาส์
    canvas.addEventListener("wheel", event => {
        targetRotation += event.deltaY * 0.002;
        event.preventDefault();
    }, { passive: false });

    // เริ่มแอนิเมชัน
    requestAnimationFrame(animate);

})();
