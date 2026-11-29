const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const phraseInput = document.getElementById('phraseInput');
const sayButton = document.getElementById('sayButton');
const feedButton = document.getElementById('feedButton');
const biomeText = document.getElementById('biomeText');
const energyText = document.getElementById('energyText');
const hungerText = document.getElementById('hungerText');

// --- 1. SYMBOLIC SAFETY FILTER ---
const forbiddenWords = ["badword1", "badword2", "harmfulphrase"];
function containsForbiddenPhrase(text) {
    const lowerText = text.toLowerCase();
    return forbiddenWords.some(word => lowerText.includes(word));
}

// --- 2. THE COUNCIL OF NINE (Edencell Architecture) ---
const brainLanguage = new Edencell(4, 4, 1, 0.5);
const brainMood = new Edencell(2, 3, 1, 0.3);
const brainTempo = new Edencell(1, 3, 1, 0.4);
const brainConductor = new Edencell(3, 4, 1, 0.4);
const brainSolon = new Edencell(2, 2, 1, 0.2);
const brainRipple = new Edencell(2, 2, 1, 0.2);
const brainColor = new Edencell(2, 3, 1, 0.1);
const brainVisitor = new Edencell(2, 2, 1, 0.1);

// --- 3. GAME STATE ---
let time = 0;
let hunger = 100;
let typingTempo = 0.5;
let lastKeyTime = 0;
let keyIntervals = [];
let globalEnergy = 0.5;
let ambientColorHue = 0;
let currentDirection = 1;
let currentTimer = 10000;

const creatures = [
    { id: 'Solon', emoji: '🦑', x: 0, y: 0, baseY: 0, size: 50, speed: 0.5, phase: 0, facing: 1, shadow: 0, brain: brainSolon },
    { id: 'Lumen', emoji: '🐙', x: 0, y: 0, baseY: 0, size: 45, speed: 0.8, phase: 2, facing: 1, shadow: 0, brain: null },
    { id: 'Prism', emoji: '🐡', x: 0, y: 0, baseY: 0, size: 40, speed: 1.0, phase: 4, facing: 1, shadow: 0, brain: null },
    { id: 'Vertex', emoji: '🦀', x: 0, y: 0, baseY: 0, size: 35, speed: 0.6, phase: 6, facing: 1, shadow: 0, brain: null },
    { id: 'Ripple', emoji: '🐠', x: 0, y: 0, baseY: 0, size: 35, speed: 1.5, phase: 8, facing: 1, shadow: 0, brain: brainRipple }
];

let waterBubbles = [];
let foodPellets = [];
let speechBubbles = [];
let visitors = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - 100; // Adjust for top/bottom bars
    creatures.forEach((c, i) => {
        c.x = (canvas.width / 6) * (i + 1);
        c.baseY = canvas.height * (0.3 + Math.random() * 0.4);
        c.y = c.baseY;
        if (c.id === 'Vertex') c.baseY = canvas.height - 40; // Crab at bottom
    });
    initAmbientParticles();
}
window.addEventListener('resize', resizeCanvas);

// --- 4. SENSES & INPUT ---
phraseInput.addEventListener('input', () => {
    const now = performance.now();
    if (lastKeyTime > 0) {
        const interval = now - lastKeyTime;
        keyIntervals.push(interval);
        if (keyIntervals.length > 5) keyIntervals.shift();
        const avg = keyIntervals.reduce((a,b) => a+b, 0) / keyIntervals.length;
        typingTempo = Math.max(0, Math.min(1, 1 - (avg - 50) / 450));
    }
    lastKeyTime = now;
});

function getLanguageInputs(phrase) {
    const clean = phrase.replace(/\s/g, '');
    let c = [0, 0, 0, 0];
    for (let i = 0; i < Math.min(clean.length, 4); i++) {
        c[i] = clean.charCodeAt(i) / 255;
    }
    return c;
}

// --- 5. THE COGNITION LOOP ---
function think() {
    const hour = new Date().getHours();
    const isDay = (hour >= 6 && hour < 18) ? 1 : 0;
    
    // Primary sensory cells
    const langOut = brainLanguage.predict([0,0,0,0]); // Baseline
    const moodOut = brainMood.predict([hunger / 100, isDay]);
    const tempoOut = brainTempo.predict([typingTempo]);
    
    // Conductor
    globalEnergy = brainConductor.predict([langOut, moodOut, tempoOut]);
    globalEnergy = Math.max(0.1, Math.min(1.0, globalEnergy));
    
    // Ecosystem updates
    creatures[0].speed = 0.2 + brainSolon.predict([globalEnergy, currentDirection]) * 1.5;
    creatures[4].speed = 0.5 + brainRipple.predict([globalEnergy, hunger / 100]) * 2.0;
    ambientColorHue = brainColor.predict([globalEnergy, isDay]) * 360;
    
    // Visitor spawn logic
    if (Math.random() < 0.005 && brainVisitor.predict([Math.random(), globalEnergy]) > 0.7) {
        spawnVisitor();
    }
}

// --- 6. PARTICLES & VISUALS ---
function initAmbientParticles() {
    waterBubbles = [];
    for (let i = 0; i < 30; i++) {
        waterBubbles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 4 + 1,
            speed: 0.2 + Math.random() * 0.5,
            phase: Math.random() * Math.PI * 2
        });
    }
}

function drawBackground(isDay, time) {
    // 1. Base Biome Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (isDay) {
        grad.addColorStop(0, '#0f3b5c');
        grad.addColorStop(1, '#051a26');
    } else {
        grad.addColorStop(0, '#0a0a1a');
        grad.addColorStop(1, '#02020a');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Ambient Color Wash (The Swishing Streaks)
    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
        const x = canvas.width / 2 + Math.sin(time * 0.0005 + i) * canvas.width * 0.4;
        const y = canvas.height / 2 + Math.cos(time * 0.0003 + i) * canvas.height * 0.4;
        const radius = canvas.width * 0.5;
        const radial = ctx.createRadialGradient(x, y, 0, x, y, radius);
        radial.addColorStop(0, `hsla(${ambientColorHue + i * 40}, 100%, 60%, 1)`);
        radial.addColorStop(1, 'transparent');
        ctx.fillStyle = radial;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // 3. Parallax God Rays
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 4; i++) {
        const sway = Math.sin(time * 0.0002 + i) * 50;
        ctx.fillStyle = isDay ? '#ffffff' : '#aaccff';
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.2 + i * 150 + sway, 0);
        ctx.lineTo(canvas.width * 0.4 + i * 150 + sway, 0);
        ctx.lineTo(canvas.width * 0.6 + i * 150 + sway, canvas.height);
        ctx.lineTo(canvas.width * 0.1 + i * 150 + sway, canvas.height);
        ctx.fill();
    }
    ctx.restore();

    // 4. Distant Parallax Mountains
    ctx.fillStyle = isDay ? '#0a1a2a' : '#050510';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    const offset = (time * 0.05) % canvas.width;
    for (let x = 0; x <= canvas.width + 200; x += 200) {
        ctx.quadraticCurveTo(x - offset + 100, canvas.height * 0.6, x - offset + 200, canvas.height);
    }
    ctx.fill();

    // 5. Seafloor
    ctx.fillStyle = isDay ? '#06121c' : '#02020a';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let x = 0; x <= canvas.width; x += 50) {
        ctx.lineTo(x, canvas.height - 30 + Math.sin(x * 0.02) * 20);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.fill();
}

function drawParticles() {
    // Draw Water Bubbles
    ctx.save();
    waterBubbles.forEach(b => {
        b.y -= b.speed;
        b.x += Math.sin(time * 0.001 + b.phase) * 0.5;
        if (b.y < 0) {
            b.y = canvas.height;
            b.x = Math.random() * canvas.width;
        }
        
        // Glossy Bubble Render
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(200, 240, 255, 0.1)';
        ctx.fill();
        // Highlight
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();
    });
    ctx.restore();

    // Draw Food Pellets
    ctx.save();
    for (let i = foodPellets.length - 1; i >= 0; i--) {
        const p = foodPellets[i];
        p.y += p.vy;
        p.x += p.vx;
        if (p.y > canvas.height - 20) {
            foodPellets.splice(i, 1);
            continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#a0522d';
        ctx.fill();
    }
    ctx.restore();
}

function drawCreatures() {
    creatures.forEach(c => {
        // Sine wave bobbing
        c.y = c.baseY + Math.sin(time * 0.002 + c.phase) * 15;
        
        // Side to side drift
        c.x += c.speed * currentDirection * 0.5;
        if (c.x > canvas.width + 50) c.x = -50;
        if (c.x < -50) c.x = canvas.width + 50;

        // Turn to face movement direction
        if (currentDirection > 0) c.facing = 1;
        else c.facing = -1;

        // Ground Shadow
        const shadowScale = 1 - (c.baseY / canvas.height);
        ctx.beginPath();
        ctx.ellipse(c.x, canvas.height - 20, c.size * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fill();

        // Squash & Stretch
        const wobble = Math.sin(time * 0.005 + c.phase) * 0.05;
        const puffed = c.id === 'Prism' ? 1 + globalEnergy * 0.5 : 1;

        // Render Emoji
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.facing * (1 + wobble) * puffed, (1 - wobble) * puffed);
        
        ctx.font = `${c.size}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = 0.8 + globalEnergy * 0.2;
        ctx.fillText(c.emoji, 0, 0);
        ctx.restore();
    });
}

function drawSpeechBubbles() {
    ctx.save();
    for (let i = speechBubbles.length - 1; i >= 0; i--) {
        const b = speechBubbles[i];
        b.y -= 0.5;
        b.life -= 1;
        
        if (b.life <= 0) {
            speechBubbles.splice(i, 1);
            continue;
        }

        // Glossy Bubble
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
        
        // Highlight
        ctx.beginPath();
        ctx.arc(b.x - b.radius * 0.4, b.y - b.radius * 0.4, b.radius * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fill();

        // Content (Text or Emoji)
        ctx.fillStyle = '#ffffff';
        if (b.isEmoji) {
            ctx.font = `${b.radius}px Arial`;
        } else {
            ctx.font = `bold 14px monospace`;
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.content, b.x, b.y);
    }
    ctx.restore();
}

function drawVisitors() {
    ctx.save();
    visitors.forEach(v => {
        v.x += v.speed * v.direction;
        ctx.font = `${v.size}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = 0.7;
        ctx.fillText(v.emoji, v.x, v.y);
    });
    
    // Cleanup
    visitors = visitors.filter(v => v.x > -200 && v.x < canvas.width + 200);
    ctx.restore();
}

function spawnSpeech(text, isEmoji, startX, startY) {
    speechBubbles.push({
        x: startX || canvas.width / 2,
        y: startY || canvas.height * 0.4,
        radius: isEmoji ? 25 : Math.min(80, text.length * 8),
        content: text,
        isEmoji: isEmoji,
        life: 150
    });
}

function spawnVisitor() {
    const isShark = Math.random() > 0.5;
    visitors.push({
        emoji: isShark ? '🦈' : '🐋',
        x: isShark ? canvas.width + 100 : -100,
        y: canvas.height * 0.2,
        size: isShark ? 120 : 180,
        speed: 1.5,
        direction: isShark ? -1 : 1
    });
    // The pond reacts
    spawnSpeech('💥', true);
}

// --- 7. MAIN LOOPS ---
function update(dt) {
    time += dt;
    hunger -= dt * 0.0001;
    hunger = Math.max(0, hunger);
    
    // Time & Biome
    const hour = new Date().getHours();
    const isDay = (hour >= 6 && hour < 18);
    biomeText.innerText = isDay ? "☀️ Day" : "🌙 Night";
    
    // Current changes
    currentTimer -= dt;
    if (currentTimer <= 0) {
        currentDirection *= -1;
        currentTimer = 8000 + Math.random() * 7000;
    }

    // AI Think
    think();

    // UI Updates
    energyText.innerText = `Council: ${(globalEnergy * 100).toFixed(0)}%`;
    hungerText.innerText = `🍤 ${Math.round(hunger)}`;
}

function draw() {
    const isDay = new Date().getHours() >= 6 && new Date().getHours() < 18;
    drawBackground(isDay, time);
    drawParticles();
    drawCreatures();
    drawVisitors();
    drawSpeechBubbles();
}

let lastTime = performance.now();
function gameLoop(now) {
    const dt = now - lastTime;
    lastTime = now;
    
    update(dt);
    draw();
    
    requestAnimationFrame(gameLoop);
}

// --- 8. INTERACTIONS ---
sayButton.addEventListener("click", () => {
    const inputText = phraseInput.value.trim();
    phraseInput.value = "";
    if (!inputText) return;

    if (containsForbiddenPhrase(inputText)) {
        spawnSpeech("I cannot say that.", false);
        return;
    }

    // Train the Language Cell
    const langVec = getLanguageInputs(inputText);
    for (let i = 0; i < 20; i++) brainLanguage.train(langVec, 1.0);

    // Spawn the bubble
    spawnSpeech(inputText, false, canvas.width / 2, canvas.height * 0.6);
    
    // Sparkles
    spawnSpeech('✳️', true, canvas.width / 2 - 40, canvas.height * 0.5);
    spawnSpeech('✳️', true, canvas.width / 2 + 40, canvas.height * 0.5);
});

feedButton.addEventListener("click", () => {
    hunger = Math.min(100, hunger + 30);
    
    // Drop 5 pellets
    for (let i = 0; i < 5; i++) {
        foodPellets.push({
            x: canvas.width / 2 + (Math.random() - 0.5) * 100,
            y: 0,
            vx: (Math.random() - 0.5) * 1,
            vy: 1 + Math.random() * 2
        });
    }
    
    // Positive reaction
    spawnSpeech('❤️', true, canvas.width / 2, canvas.height * 0.5);
});

// --- 9. BOOT ---
resizeCanvas();
requestAnimationFrame(gameLoop);