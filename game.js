
// ==========================================
// G1637: GLACIER TACHOMETER
// Enhanced Graphics + Sound + Animations
// ==========================================

const menu = document.getElementById("menu");
const levels = document.getElementById("levels");
const instructions = document.getElementById("instructions");
const gameScreen = document.getElementById("gameScreen");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let currentLevel = 1;
let running = false;
let governor = false;

let rpm1 = 55;
let rpm2 = 55;
let timeLeft = 30;
let elapsed = 0;

let angle1 = 0;
let angle2 = 0;

let animationId = null;
let lastTime = 0;

let tokenX = 500;
let gustTimer = 4;
let gustActive = false;
let gustDuration = 0;
let shieldActive = false;

let gameResult = "";
let visualTime = 0;
let screenShake = 0;
let warningActive = false;
let soundEnabled = true;

const keys = {};

let snow = [];
let particles = [];

// ==========================================
// SNOW PARTICLES
// ==========================================

function createSnow() {
    snow = [];

    for (let i = 0; i < 130; i++) {
        snow.push({
            x: Math.random() * 1000,
            y: Math.random() * 600,
            speed: 20 + Math.random() * 65,
            size: 1 + Math.random() * 3,
            opacity: 0.3 + Math.random() * 0.7
        });
    }
}

createSnow();

// ==========================================
// SOUND SYSTEM
// ==========================================

let audioContext = null;

function initAudio() {
    if (!soundEnabled) return;

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    try {
        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            // Audio may be blocked by browser policy; the game should still run.
            audioContext.resume().catch(() => {});
        }
    } catch (error) {
        // Keep sound optional when the browser cannot initialize audio.
        audioContext = null;
    }
}

function playTone(frequency, duration, type = "sine", volume = 0.12) {
    if (!soundEnabled || !audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
        frequency,
        audioContext.currentTime
    );

    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function playStartSound() {
    playTone(440, 0.15, "sine", 0.12);

    setTimeout(() => {
        playTone(660, 0.2, "sine", 0.12);
    }, 130);
}

function playWarningSound() {
    playTone(750, 0.16, "square", 0.07);

    setTimeout(() => {
        playTone(580, 0.16, "square", 0.07);
    }, 180);
}

function playWindSound() {
    if (!soundEnabled || !audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sawtooth";

    oscillator.frequency.setValueAtTime(
        180,
        audioContext.currentTime
    );

    oscillator.frequency.linearRampToValueAtTime(
        65,
        audioContext.currentTime + 1.4
    );

    gain.gain.setValueAtTime(0.001, audioContext.currentTime);

    gain.gain.linearRampToValueAtTime(
        0.045,
        audioContext.currentTime + 0.25
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 1.8
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1.8);
}

function playShieldSound() {
    playTone(950, 0.12, "sine", 0.1);
    setTimeout(() => playTone(1250, 0.15, "sine", 0.08), 90);
}

function playVictorySound() {
    playTone(523, 0.25, "sine", 0.12);

    setTimeout(() => playTone(659, 0.25, "sine", 0.12), 180);
    setTimeout(() => playTone(784, 0.35, "sine", 0.12), 360);
    setTimeout(() => playTone(1046, 0.5, "sine", 0.12), 580);
}

function playFailureSound() {
    playTone(300, 0.3, "sawtooth", 0.09);

    setTimeout(() => playTone(200, 0.5, "sawtooth", 0.08), 250);
}

function playClickSound() {
    playTone(650, 0.08, "sine", 0.06);
}

// ==========================================
// SCREEN MANAGEMENT
// ==========================================

function hideScreens() {
    menu.classList.add("hidden");
    levels.classList.add("hidden");
    instructions.classList.add("hidden");
    gameScreen.classList.add("hidden");
}

function showMenu() {
    running = false;

    cancelAnimationFrame(animationId);

    hideScreens();
    menu.classList.remove("hidden");
}

function showLevels() {
    hideScreens();
    levels.classList.remove("hidden");
}

function showInstructions() {
    hideScreens();
    instructions.classList.remove("hidden");
}

// ==========================================
// START OR RESTART GAME
// ==========================================

function startGame(level) {
    initAudio();
    playStartSound();

    cancelAnimationFrame(animationId);

    currentLevel = level;

    rpm1 = 55;
    rpm2 = 55;

    governor = false;

    timeLeft = level === 1 ? 30 : 45;
    elapsed = 0;
    visualTime = 0;

    angle1 = 0;
    angle2 = 0;

    tokenX = 500;

    gustTimer = 4;
    gustActive = false;
    gustDuration = 0;
    shieldActive = false;

    screenShake = 0;
    warningActive = false;

    gameResult = "";

    particles = [];

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    running = true;

    hideScreens();
    gameScreen.classList.remove("hidden");

    lastTime = performance.now();

    animationId = requestAnimationFrame(gameLoop);
}

// ==========================================
// KEYBOARD CONTROLS
// ==========================================

document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
        e.preventDefault();
    }

    if (e.code === "KeyM" && !e.repeat) {
        soundEnabled = !soundEnabled;

        if (soundEnabled) {
            initAudio();
            playClickSound();
        }
    }

    keys[e.code] = true;

    if (
        e.code === "Space" &&
        !e.repeat &&
        running &&
        currentLevel === 1
    ) {
        governor = !governor;
        playClickSound();
    }

    if (
        e.code === "KeyG" &&
        !e.repeat &&
        running &&
        currentLevel === 2
    ) {
        governor = !governor;
        playClickSound();
    }

    if (
        e.code === "KeyR" &&
        !e.repeat &&
        !gameScreen.classList.contains("hidden")
    ) {
        startGame(currentLevel);
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.code] = false;
});

// ==========================================
// // Clear held keys when the browser loses focus to prevent stuck controls.
function clearHeldKeys() {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
}

window.addEventListener("blur", clearHeldKeys);

document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearHeldKeys();
});

// Prevent arrow-key gameplay input from scrolling the page.
window.addEventListener("keydown", (e) => {
    if (
        !gameScreen.classList.contains("hidden") &&
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code)
    ) {
        e.preventDefault();
    }
});

// CANVAS BUTTON CLICKS
// ==========================================

canvas.addEventListener("click", (e) => {
    if (running || !gameResult) return;

    const rect = canvas.getBoundingClientRect();

    const x = (e.clientX - rect.left) * canvas.width / rect.width;
    const y = (e.clientY - rect.top) * canvas.height / rect.height;

    if (x > 320 && x < 680 && y > 400 && y < 465) {
        playClickSound();

        if (gameResult === "level1") {
            startGame(2);
        } else if (gameResult === "level2") {
            showMenu();
        } else if (gameResult === "failed") {
            startGame(currentLevel);
        }
    }
});

// ==========================================
// PARTICLE EFFECTS
// ==========================================

function createParticles(x, y, color, amount = 12) {
    for (let i = 0; i < amount; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 150,
            vy: (Math.random() - 0.5) * 150,
            life: 0.5 + Math.random() * 0.6,
            maxLife: 1.1,
            size: 2 + Math.random() * 4,
            color
        });
    }
}

function updateParticles(dt) {
    particles.forEach(p => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);

        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

// ==========================================
// GAME UPDATE
// ==========================================

function update(dt) {
    if (!running) return;

    elapsed += dt;
    visualTime += dt;

    // LEVEL 1
    if (currentLevel === 1) {
        if (keys["KeyA"]) rpm1 -= 45 * dt;
        if (keys["KeyD"]) rpm1 += 45 * dt;

        if (governor) {
            rpm1 += (65 - rpm1) * 2.5 * dt;
        } else {
            rpm1 += 8 * dt;
        }

        rpm2 += (rpm1 - rpm2) * 3 * dt;
    }

    // LEVEL 2
    if (currentLevel === 2) {
        if (keys["KeyA"]) rpm1 -= 55 * dt;
        if (keys["KeyD"]) rpm1 += 55 * dt;

        if (keys["ArrowLeft"]) rpm2 -= 55 * dt;
        if (keys["ArrowRight"]) rpm2 += 55 * dt;

        if (governor) {
            rpm1 += (65 - rpm1) * 2.5 * dt;
            rpm2 += (65 - rpm2) * 2.5 * dt;
        } else {
            rpm1 += 9 * dt;
            rpm2 += 11 * dt;
        }

        // SHIELD
        const previousShield = shieldActive;
        shieldActive = keys["Space"];

        if (shieldActive && !previousShield) {
            playShieldSound();
            createParticles(tokenX, 365, "#43ffba", 10);
        }

        // WIND SYSTEM
        gustTimer -= dt;

        if (gustTimer <= 0 && !gustActive) {
            gustActive = true;
            gustDuration = 2.5;
            gustTimer = 6;

            screenShake = 7;

            playWindSound();
            createParticles(300, 365, "#b4edff", 18);
        }

        if (gustActive) {
            gustDuration -= dt;

            if (!shieldActive) {
                tokenX += 105 * dt;
            }

            if (gustDuration <= 0) {
                gustActive = false;
            }
        } else {
            tokenX += 4 * dt;
        }

        if (tokenX >= 900) {
            endGame(false);
            return;
        }
    }

    rpm1 = Math.max(0, Math.min(140, rpm1));
    rpm2 = Math.max(0, Math.min(140, rpm2));

    // HIGH RPM WARNING SOUND
    const nowWarning = rpm1 >= 85 || rpm2 >= 85;

    if (nowWarning && !warningActive) {
        playWarningSound();
    }

    warningActive = nowWarning;

    // REDLINE CHECK
    if (rpm1 >= 110 || rpm2 >= 110) {
        endGame(false);
        return;
    }

    // FLYWHEEL ROTATION
    angle1 += rpm1 * 0.0008;
    angle2 += rpm2 * 0.0008;

    // SNOW ANIMATION
    snow.forEach(p => {
        p.y += p.speed * dt;
        p.x -= 15 * dt;

        if (gustActive) {
            p.x -= 100 * dt;
        }

        if (p.y > 600) {
            p.y = -5;
            p.x = Math.random() * 1000;
        }

        if (p.x < 0) p.x = 1000;
    });

    updateParticles(dt);

    // SCREEN SHAKE DECAY
    screenShake *= Math.pow(0.04, dt);

    // TIMER
    timeLeft -= dt;

    if (timeLeft <= 0) {
        timeLeft = 0;
        endGame(true);
        return;
    }
}

// ==========================================
// GRAPHIC HELPER FUNCTIONS
// ==========================================

function roundedRect(x, y, w, h, r, color) {
    ctx.fillStyle = color;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}

function text(str, x, y, size = 16, color = "white", align = "left") {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px Arial`;
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
}

function glowText(str, x, y, size, color, align = "center") {
    ctx.save();

    ctx.shadowColor = color;
    ctx.shadowBlur = 15;

    text(str, x, y, size, color, align);

    ctx.restore();
}

// ==========================================
// ENHANCED BACKGROUND
// ==========================================

function drawBackground() {
    // SKY
    const bg = ctx.createLinearGradient(0, 0, 0, 600);

    bg.addColorStop(0, "#07182d");
    bg.addColorStop(0.45, "#16415d");
    bg.addColorStop(1, "#061421");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1000, 600);

    // AURORA
    ctx.save();

    const auroraGlow = 0.06 + Math.sin(visualTime * 0.7) * 0.025;

    ctx.globalAlpha = auroraGlow;

    const aurora = ctx.createLinearGradient(0, 70, 0, 300);

    aurora.addColorStop(0, "#00ffd0");
    aurora.addColorStop(1, "transparent");

    ctx.fillStyle = aurora;

    ctx.beginPath();
    ctx.moveTo(0, 100);
    ctx.quadraticCurveTo(300, 30, 500, 150);
    ctx.quadraticCurveTo(750, 250, 1000, 90);
    ctx.lineTo(1000, 250);
    ctx.lineTo(0, 250);
    ctx.fill();

    ctx.restore();

    // STARS
    for (let i = 0; i < 45; i++) {
        const x = (i * 173) % 1000;
        const y = (i * 71) % 230;

        const alpha = 0.35 + Math.sin(visualTime * 2 + i) * 0.3;

        ctx.fillStyle = `rgba(220,245,255,${alpha})`;

        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
    }

    // DISTANT MOUNTAINS
    ctx.fillStyle = "#183b56";

    ctx.beginPath();
    ctx.moveTo(0, 310);
    ctx.lineTo(130, 125);
    ctx.lineTo(270, 310);
    ctx.lineTo(440, 155);
    ctx.lineTo(620, 310);
    ctx.lineTo(800, 115);
    ctx.lineTo(1000, 310);
    ctx.lineTo(1000, 600);
    ctx.lineTo(0, 600);
    ctx.fill();

    // MOUNTAIN SNOW CAPS
    ctx.fillStyle = "#d5f4ff";

    ctx.beginPath();
    ctx.moveTo(130, 125);
    ctx.lineTo(100, 180);
    ctx.lineTo(130, 160);
    ctx.lineTo(165, 195);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(440, 155);
    ctx.lineTo(405, 205);
    ctx.lineTo(440, 185);
    ctx.lineTo(475, 220);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(800, 115);
    ctx.lineTo(760, 175);
    ctx.lineTo(800, 150);
    ctx.lineTo(850, 190);
    ctx.fill();

    // NEAR MOUNTAINS
    ctx.fillStyle = "#285c78";

    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.lineTo(200, 240);
    ctx.lineTo(390, 380);
    ctx.lineTo(620, 235);
    ctx.lineTo(830, 380);
    ctx.lineTo(1000, 255);
    ctx.lineTo(1000, 600);
    ctx.lineTo(0, 600);
    ctx.fill();

    // ICE FLOOR
    const floor = ctx.createLinearGradient(0, 380, 0, 600);

    floor.addColorStop(0, "#27607a");
    floor.addColorStop(0.5, "#12364e");
    floor.addColorStop(1, "#061725");

    ctx.fillStyle = floor;
    ctx.fillRect(0, 380, 1000, 220);

    // ICE HIGHLIGHTS
    ctx.strokeStyle = "rgba(150,225,255,0.13)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 12; i++) {
        const x = (i * 113 + visualTime * 10) % 1050;

        ctx.beginPath();
        ctx.moveTo(x, 430 + i * 10);
        ctx.lineTo(x + 70, 430 + i * 10);
        ctx.stroke();
    }

    // SNOW
    snow.forEach(p => {
        ctx.globalAlpha = p.opacity;

        ctx.fillStyle = "#e6f8ff";

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

// ==========================================
// PANELS
// ==========================================

function drawPanel(x, y, w, h, title) {
    ctx.save();

    ctx.shadowColor = "rgba(0,220,255,0.15)";
    ctx.shadowBlur = 15;

    roundedRect(x, y, w, h, 12, "rgba(5,22,38,0.94)");

    ctx.restore();

    ctx.strokeStyle = "rgba(75,205,255,0.55)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.stroke();

    text(title, x + 15, y + 29, 17, "#65dfff");
}

// ==========================================
// ENHANCED GAUGES
// ==========================================

function drawGauge(x, y, rpm, label) {
    const pulse = 1 + Math.sin(visualTime * 4) * 0.025;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);

    // OUTER GLOW
    ctx.shadowColor = rpm >= 85 ? "#ffb54d" : "#35dfff";
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.arc(0, 0, 73, Math.PI, 0);

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#70dfff";
    ctx.stroke();

    ctx.shadowBlur = 0;

    // GAUGE BACKGROUND
    ctx.beginPath();
    ctx.arc(0, 0, 65, Math.PI, 0);

    ctx.lineWidth = 15;
    ctx.strokeStyle = "#29475b";
    ctx.stroke();

    // SAFE AREA
    ctx.beginPath();
    ctx.arc(0, 0, 65, Math.PI, Math.PI * 0.35);

    ctx.lineWidth = 15;
    ctx.strokeStyle = "#35d99a";
    ctx.stroke();

    // WARNING AREA
    ctx.beginPath();
    ctx.arc(0, 0, 65, Math.PI * 0.35, Math.PI * 0.15);

    ctx.lineWidth = 15;
    ctx.strokeStyle = "#f2c34c";
    ctx.stroke();

    // REDLINE AREA
    ctx.beginPath();
    ctx.arc(0, 0, 65, Math.PI * 0.15, 0);

    ctx.lineWidth = 15;
    ctx.strokeStyle = "#ff4f62";
    ctx.stroke();

    // NEEDLE
    const angle = Math.PI - (rpm / 130) * Math.PI;

    ctx.beginPath();
    ctx.moveTo(0, 0);

    ctx.lineTo(
        Math.cos(angle) * 48,
        -Math.sin(angle) * 48
    );

    ctx.lineWidth = 4;
    ctx.strokeStyle = "white";
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 8;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // CENTER
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);

    ctx.fillStyle = "#57e5ff";
    ctx.fill();

    const color = rpm >= 110 ? "#ff5555" :
        rpm >= 85 ? "#f4c34c" : "#48edab";

    text(label, 0, 30, 13, "#8bdfff", "center");
    text(Math.round(rpm) + " RPM", 0, 53, 18, color, "center");

    ctx.restore();
}

// ==========================================
// ENHANCED FLYWHEELS
// ==========================================

function drawFlywheel(x, y, angle) {
    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(angle);

    // FLOOR SHADOW
    ctx.save();

    ctx.rotate(-angle);

    ctx.fillStyle = "rgba(0,0,0,0.3)";

    ctx.beginPath();
    ctx.ellipse(0, 52, 62, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // OUTER GLOW
    ctx.shadowColor = "#42dfff";
    ctx.shadowBlur = 20;

    ctx.beginPath();
    ctx.arc(0, 0, 45, 0, Math.PI * 2);

    ctx.strokeStyle = "#65cce9";
    ctx.lineWidth = 9;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // FLYWHEEL SPOKES
    for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 4);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -42);

        ctx.lineWidth = 6;
        ctx.strokeStyle = "#a4eaff";
        ctx.stroke();

        // OUTER TEETH
        ctx.fillStyle = "#d5f7ff";
        ctx.fillRect(-4, -53, 8, 12);

        ctx.restore();
    }

    // HUB
    const hub = ctx.createRadialGradient(-4, -4, 2, 0, 0, 17);

    hub.addColorStop(0, "#b9f7ff");
    hub.addColorStop(0.5, "#22a9ce");
    hub.addColorStop(1, "#07516e");

    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);

    ctx.fillStyle = hub;
    ctx.fill();

    ctx.strokeStyle = "#baf5ff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // BOLTS
    for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;

        ctx.beginPath();

        ctx.arc(
            Math.cos(a) * 10,
            Math.sin(a) * 10,
            2,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "white";
        ctx.fill();
    }

    ctx.restore();
}

function drawMachines() {
    if (currentLevel === 1) {
        // CONNECTING SHAFT
        const shaft = ctx.createLinearGradient(450, 0, 565, 0);

        shaft.addColorStop(0, "#7ccde6");
        shaft.addColorStop(0.5, "#e3faff");
        shaft.addColorStop(1, "#4b9dbb");

        ctx.fillStyle = shaft;
        ctx.fillRect(455, 414, 110, 12);

        drawFlywheel(400, 420, angle1);
        drawFlywheel(620, 420, angle2);
    } else {
        drawFlywheel(340, 400, angle1);
        drawFlywheel(660, 400, angle2);

        glowText("LANE 01", 340, 475, 14, "#8be6ff");
        glowText("LANE 02", 660, 475, 14, "#8be6ff");
    }
}

// ==========================================
// PROGRESS BAR
// ==========================================

function drawProgress() {
    text("MISSION PROGRESS", 300, 545, 13, "#a9d9e9");

    roundedRect(300, 555, 400, 15, 7, "#263e50");

    const duration = currentLevel === 1 ? 30 : 45;
    const progress = Math.min(1, (duration - timeLeft) / duration);

    const bar = ctx.createLinearGradient(300, 0, 700, 0);

    bar.addColorStop(0, "#19a9d5");
    bar.addColorStop(1, "#39dfaa");

    roundedRect(300, 555, 400 * progress, 15, 7, bar);

    text(
        Math.ceil(timeLeft) + " SECONDS LEFT",
        500,
        535,
        14,
        "white",
        "center"
    );
}

// ==========================================
// LEVEL 1
// ==========================================

function drawLevel1() {
    drawPanel(20, 90, 245, 325, "MISSION BRIEFING");

    text("OBJECTIVE", 38, 145, 13, "#8bdfff");
    text("Control coupled", 38, 175, 16);
    text("flywheels.", 38, 199, 16);

    text("SAFE: 0 - 85 RPM", 38, 235, 13, "#39db9a");
    text("WARNING: 85 - 109", 38, 265, 13, "#f4c34c");
    text("REDLINE: 110 RPM", 38, 295, 13, "#ff6666");

    text("HOW TO WIN", 38, 345, 14, "#8bdfff");
    text("1. Press SPACE.", 38, 375, 13);
    text("2. Keep RPM safe.", 38, 398, 13);
    text("3. Survive 30 sec.", 38, 421, 13);

    drawPanel(755, 90, 225, 325, "CONTROL GUIDE");

    text("A  - Decrease RPM", 775, 160, 14);
    text("D  - Increase RPM", 775, 205, 14);
    text("SPACE - Governor", 775, 250, 14);
    text("R - Restart", 775, 295, 14);
    text("M - Sound ON/OFF", 775, 325, 13, "#8be6ff");

    text("TIP", 775, 365, 15, "#8bdfff");
    text("Keep governor ON", 775, 390, 13);
    text("for stable speed.", 775, 410, 13);

    drawGauge(400, 210, rpm1, "FLYWHEEL 01");
    drawGauge(620, 210, rpm2, "FLYWHEEL 02");

    drawMachines();

    text(
        governor ? "GOVERNOR ONLINE" : "GOVERNOR OFFLINE",
        500,
        500,
        16,
        governor ? "#39e6a5" : "#f4c34c",
        "center"
    );

    if (rpm1 >= 85 || rpm2 >= 85) {
        roundedRect(350, 90, 320, 35, 8, "#802c32");

        glowText(
            "WARNING: HIGH RPM!",
            510,
            114,
            16,
            "#ffffff"
        );
    }

    drawProgress();
}

// ==========================================
// ENERGY TOKEN
// ==========================================

function drawToken() {
    // BRIDGE
    const bridge = ctx.createLinearGradient(0, 390, 0, 430);

    bridge.addColorStop(0, "#a3eaff");
    bridge.addColorStop(0.4, "#4a839b");
    bridge.addColorStop(1, "#153e56");

    roundedRect(100, 390, 800, 24, 6, bridge);

    ctx.strokeStyle = "#d4f7ff";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(100, 402);
    ctx.lineTo(900, 402);
    ctx.stroke();

    // BRIDGE SUPPORTS
    for (let x = 160; x < 900; x += 150) {
        ctx.fillStyle = "#24546b";
        ctx.fillRect(x, 414, 15, 70);

        ctx.fillStyle = "#75b7d0";
        ctx.fillRect(x - 4, 414, 23, 5);
    }

    // CREVASSE
    ctx.fillStyle = "#041321";
    ctx.fillRect(900, 414, 100, 186);

    ctx.strokeStyle = "#ff6376";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(900, 365);
    ctx.lineTo(900, 435);
    ctx.stroke();

    // TOKEN GLOW
    const pulse = 1 + Math.sin(visualTime * 6) * 0.12;

    ctx.save();
    ctx.translate(tokenX, 365);
    ctx.scale(pulse, pulse);

    ctx.shadowColor = "#36edff";
    ctx.shadowBlur = 25;

    const tokenGradient = ctx.createRadialGradient(
        -5, -5, 2, 0, 0, 20
    );

    tokenGradient.addColorStop(0, "#ffffff");
    tokenGradient.addColorStop(0.4, "#8af5ff");
    tokenGradient.addColorStop(1, "#0795d1");

    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);

    ctx.fillStyle = tokenGradient;
    ctx.fill();

    ctx.restore();

    // SHIELD
    if (shieldActive) {
        ctx.save();

        ctx.shadowColor = "#43ffba";
        ctx.shadowBlur = 20;

        ctx.beginPath();
        ctx.arc(
            tokenX,
            365,
            32 + Math.sin(visualTime * 10) * 3,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle = "#43ffba";
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.restore();

        glowText("SHIELD ACTIVE", tokenX, 325, 12, "#43ffba");
    }

    glowText("ENERGY TOKEN", tokenX, 340, 12, "#b8f7ff");

    text("CREVASSE", 950, 455, 14, "#ff6677", "center");
}

// ==========================================
// LEVEL 2
// ==========================================

function drawLevel2() {
    drawPanel(15, 90, 225, 260, "LEVEL 02 OBJECTIVE");

    text("CONTROL BOTH LANES", 30, 145, 13, "#8bdfff");
    text("Keep both RPM safe.", 30, 177, 13);
    text("Protect the token.", 30, 205, 13);
    text("Survive 45 seconds.", 30, 233, 13, "#39e6a5");

    text("WIND STATUS", 30, 280, 13, "#8bdfff");

    text(
        gustActive ? "STRONG GUST!" : "CALM CONDITIONS",
        30,
        310,
        14,
        gustActive ? "#ff6677" : "#39e6a5"
    );

    drawPanel(760, 90, 225, 260, "CONTROLS");

    text("A / D: LANE 01", 780, 150, 14);
    text("LEFT / RIGHT:", 780, 185, 14);
    text("LANE 02", 780, 207, 14);
    text("G: AUTO GOVERNOR", 780, 245, 14);
    text("HOLD SPACE:", 780, 280, 14, "#39e6a5");
    text("TOKEN SHIELD", 780, 305, 14, "#39e6a5");
    text("M: SOUND ON/OFF", 780, 330, 12, "#8be6ff");

    drawGauge(390, 200, rpm1, "LANE 01");
    drawGauge(610, 200, rpm2, "LANE 02");

    drawMachines();

    // WIND EFFECT
    if (gustActive) {
        for (let i = 0; i < 15; i++) {
            const y = 350 + i * 9;
            const movement = visualTime * 200 + i * 80;
            const startX = 250 + (movement % 550);

            ctx.strokeStyle = "rgba(180,235,255,0.7)";
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(startX, y);
            ctx.lineTo(startX + 50, y - 4);
            ctx.stroke();
        }

        roundedRect(360, 85, 280, 35, 8, "#84313d");

        glowText(
            "WIND GUST! PROTECT TOKEN!",
            500,
            109,
            15,
            "white"
        );
    }

    drawToken();

    text(
        governor ? "AUTO GOVERNOR: ON" : "AUTO GOVERNOR: OFF",
        500,
        510,
        15,
        governor ? "#39e6a5" : "#f4c34c",
        "center"
    );

    drawProgress();
}

// ==========================================
// MAIN GAME DRAW
// ==========================================

function drawGame() {
    ctx.clearRect(0, 0, 1000, 600);

    ctx.save();

    // WIND SCREEN SHAKE
    if (gustActive && screenShake > 0.2) {
        ctx.translate(
            (Math.random() - 0.5) * screenShake,
            (Math.random() - 0.5) * screenShake
        );
    }

    drawBackground();

    glowText(
        "GLACIER TACHOMETER",
        500,
        35,
        26,
        "#8be6ff"
    );

    text(
        currentLevel === 1
            ? "LEVEL 01 | TRAINING CHAMBER"
            : "LEVEL 02 | GLACIER BRIDGE",
        500,
        62,
        14,
        "white",
        "center"
    );

    if (currentLevel === 1) {
        drawLevel1();
    } else {
        drawLevel2();
    }

    drawParticles();

    ctx.restore();

    // SOUND STATUS
    text(
        soundEnabled ? "SOUND: ON [M]" : "SOUND: OFF [M]",
        975,
        25,
        11,
        soundEnabled ? "#8be6ff" : "#ff8994",
        "right"
    );
}

// ==========================================
// END SCREEN
// ==========================================

function drawEndScreen(result) {
    drawGame();

    // DARK OVERLAY
    ctx.fillStyle = "rgba(2,10,20,0.90)";
    ctx.fillRect(0, 0, 1000, 600);

    // MAIN CARD
    roundedRect(220, 105, 560, 385, 18, "#102f47");

    const success =
        result === "level1" || result === "level2";

    ctx.save();

    ctx.shadowColor = success ? "#39e6a5" : "#ff5968";
    ctx.shadowBlur = 25;

    ctx.strokeStyle = success ? "#39e6a5" : "#ff5968";
    ctx.lineWidth = 3;

    ctx.strokeRect(220, 105, 560, 385);

    ctx.restore();

    if (result === "level1") {
        glowText("LEVEL 1 SUCCESSFULLY", 500, 160, 32, "#42efae");
        glowText("COMPLETED!", 500, 200, 32, "#42efae");

        text("TRAINING CHAMBER SECURED", 500, 255, 19, "white", "center");

        text(
            "Both flywheels survived below redline.",
            500, 290, 16, "#d8f4ff", "center"
        );

        text(
            "NEXT MISSION: GLACIER BRIDGE",
            500, 350, 19, "#8be6ff", "center"
        );

        roundedRect(320, 400, 360, 65, 10, "#087e9f");

        glowText(
            "CONTINUE TO LEVEL 2",
            500, 440, 20, "white"
        );

    } else if (result === "level2") {
        glowText("LEVEL 2 SUCCESSFULLY", 500, 160, 32, "#42efae");
        glowText("COMPLETED!", 500, 200, 32, "#42efae");

        text("GLACIER BRIDGE SECURED", 500, 255, 19, "white", "center");

        text(
            "Both machines remained stable.",
            500, 290, 16, "#d8f4ff", "center"
        );

        text(
            "Energy token successfully protected!",
            500, 325, 16, "#42efae", "center"
        );

        glowText(
            "ALL MISSIONS COMPLETED!",
            500, 365, 19, "#8be6ff"
        );

        roundedRect(320, 400, 360, 65, 10, "#087e9f");

        glowText(
            "RETURN TO MAIN MENU",
            500, 440, 20, "white"
        );

    } else {
        glowText("MISSION FAILED!", 500, 175, 36, "#ff6874");

        text(
            "Your machine or energy token was lost.",
            500, 260, 17, "white", "center"
        );

        text(
            "Try again and follow the mission guide.",
            500, 305, 16, "#ffcc65", "center"
        );

        roundedRect(320, 400, 360, 65, 10, "#a33a48");

        text(
            "RESTART LEVEL",
            500, 440, 20, "white", "center"
        );
    }
}

// ==========================================
// END GAME
// ==========================================

function endGame(success) {
    if (!running) return;

    running = false;

    if (!success) {
        gameResult = "failed";
        playFailureSound();
    } else if (currentLevel === 1) {
        gameResult = "level1";
        playVictorySound();
    } else {
        gameResult = "level2";
        playVictorySound();
    }

    cancelAnimationFrame(animationId);

    drawEndScreen(gameResult);
}

// ==========================================
// MAIN GAME LOOP
// ==========================================

function gameLoop(timestamp) {
    if (!running) return;

    const dt = Math.min(
        (timestamp - lastTime) / 1000,
        0.05
    );

    lastTime = timestamp;

    update(dt);

    // IMPORTANT: Prevent end screen from being overwritten
    if (!running) return;

    drawGame();

    animationId = requestAnimationFrame(gameLoop);
}

// ==========================================
// START
// ==========================================

showMenu();
