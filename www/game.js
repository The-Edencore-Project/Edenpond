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
const brainAudio = new Edencell(2, 2, 1, 0.1);
const brainVisitor = new Edencell(2, 2, 1, 0.1);

// --- 3. GAME STATE ---
let time = 0;
let hunger = 100;
let typingTempo = 0.5;
let lastKeyTime = 0;
let keyIntervals = [];
let globalEnergy = 0.5;
let ambientColorHue = 0;

// Creatures: 60px size, ambient drift
const creatures = [
    { id: 'Solon', emoji: '🦑', x: 0, y: 0, baseY: 0, size: 60, speed: 0.4, phase: 0, facing: -1 },
    { id: 'Lumen', emoji: '🐙', x: 0, y: 0, baseY: 0, size: 60, speed: 0.6, phase: 2, facing: -1 },
    { id: 'Prism', emoji: '🐡', x: 0, y: 0, baseY: 0, size: 55, speed: 0.8, phase: 4, facing: -1 },
    { id: 'Vertex', emoji: '🦀', x: 0, y: 0, baseY: 0, size: 50, speed: 0.3, phase: 6, facing: -1 },
    { id: 'Ripple', emoji: '🐠', x: 0, y: 0, baseY: 0, size: 55, speed: 1.0, phase: 8, facing: -1 }
];

let waterBubbles = [];
let foodPellets = [];
let speechBubbles = [];
let visitors = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - 100;
    creatures.forEach((c, i) => {
        c.x = (canvas.width / 5) * i + Math.random() * 100;
        c.baseY = canvas.height * (0.3 + Math.random() * 0.4);
        c.y = c.baseY;
        if (c.id === 'Vertex') c.baseY = canvas.height - 40; 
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
    
    const langOut = brainLanguage.predict([0,0,0,0]);
    const moodOut = brainMood.predict([hunger / 100, isDay]);
    const tempoOut = brainTempo.predict([typingTempo]);
    
    globalEnergy = brainConductor.predict([langOut, moodOut, tempoOut]);
    globalEnergy = Math.max(0.1, Math.min(1.0, globalEnergy));
    
    const audioOut = brainAudio.predict([globalEnergy, isDay]);
    if (AudioEngine.isInitialized) {
        AudioEngine.setAmbientPitch(audioOut);
    }

    creatures[0].speed = 0.2 + brainSolon.predict([globalEnergy, -1]) * 0.8;
    creatures[4].speed = 0.5 + brainRipple.predict([globalEnergy, hunger / 100]) * 1.0;
    ambientColorHue = brainColor.predict([globalEnergy, isDay]) * 360;
    
    if (Math.random() < 0.003 && brainVisitor.predict([Math.random(), globalEnergy]) > 0.7) {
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
            phase: Math.random() * Math.PI * 2,
            driftX: Math.random() * 0.5 - 0.25
        });
    }
}

function drawBackground(isDay, time) {
    // 1. Rich Edenshore Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (isDay) {
        grad.addColorStop(0, '#0a2a4a');
        grad.addColorStop(1, '#051a26');
    } else {
        grad.addColorStop(0, '#1a0f2e'); // Deep purple night
        grad.addColorStop(1, '#05020a');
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
        const radius = canvas.width * 0.6;
        const radial = ctx.createRadialGradient(x, y, 0, x, y, radius);
        radial.addColorStop(0, `hsla(${ambientColorHue + i * 40}, 100%, 60%, 1)`);
        radial.addColorStop(1, 'transparent');
        ctx.fillStyle = radial;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // 3. Edenshore God Rays (Thick glowing cyan beams)
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) {
        const xOffset = (canvas.width / 5) * i + Math.sin(time * 0.0005 + i) * 30;
        const rayGrad = ctx.createLinearGradient(xOffset, 0, xOffset, canvas.height);
        rayGrad.addColorStop(0, isDay ? '#aaffff' : '#80ffff');
        rayGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(xOffset - 40, 0);
        ctx.lineTo(xOffset + 40, 0);
        ctx.lineTo(xOffset + 80, canvas.height);
        ctx.lineTo(xOffset - 80, canvas.height);
        ctx.fill();
    }
    ctx.restore();

    // 4. Distant Edenshore Pillars (Parallax silhouettes)
    ctx.fillStyle = isDay ? '#051a26' : '#0a0510';
    const offset = (time * 0.05) % canvas.width;
    for (let i = -1; i < 5; i++) {
        const px = (canvas.width / 4) * i - offset;
        ctx.beginPath();
        ctx.moveTo(px, canvas.height);
        ctx.lineTo(px + 20, canvas.height * 0.3);
        ctx.lineTo(px + 40, canvas.height * 0.3);
        ctx.lineTo(px + 60, canvas.height);
        ctx.fill();
    }

    // 5. Edenshore Glowing Seafloor
    ctx.strokeStyle = isDay ? '#0a3a5a' : '#2a1050';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        for (let x = 0; x <= canvas.width; x += 20) {
            const y = canvas.height - 40 + Math.sin(x * 0.02 + i + time * 0.001) * 15 + i * 10;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    // Solid seafloor base
    ctx.fillStyle = isDay ? '#04121c' : '#020105';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let x = 0; x <= canvas.width; x += 50) {
        ctx.lineTo(x, canvas.height - 20 + Math.sin(x * 0.02) * 10);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.fill();
}

function drawParticles() {
    ctx.save();
    waterBubbles.forEach(b => {
        b.y -= b.speed;
        b.x += Math.sin(time * 0.001 + b.phase) * 0.5 + b.driftX;
        if (b.y < 0) {
            b.y = canvas.height;
            b.x = Math.random() * canvas.width;
        }
        
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(200, 240, 255, 0.1)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();
    });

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
        c.x -= c.speed * 0.4; // Ambient drift

        if (c.x < -100) {
            c.x = canvas.width + 100;
            c.baseY = canvas.height * (0.3 + Math.random() * 0.4);
            if (c.id === 'Vertex') c.baseY = canvas.height - 40;
        }

        c.y = c.baseY + Math.sin(time * 0.002 + c.phase) * 15;

        // Ground Shadow
        const shadowScale = 1 - (c.baseY / canvas.height);
        ctx.beginPath();
        ctx.ellipse(c.x, canvas.height - 20, c.size * 0.4 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fill();

        const wobble = Math.sin(time * 0.005 + c.phase) * 0.05;
        const puffed = c.id === 'Prism' ? 1 + globalEnergy * 0.3 : 1;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.facing * (1 + wobble) * puffed, (1 - wobble) * puffed);
        
        ctx.font = `${c.size}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = 0.9;
        ctx.fillText(c.emoji, 0, 0);
        ctx.restore();
    });
}

function drawSpeechBubbles() {
    ctx.save();
    for (let i = speechBubbles.length - 1; i >= 0; i--) {
        const b = speechBubbles[i];
        b.y -= 0.3; // Slow drift up
        b.life -= 1;
        
        if (b.life <= 0) {
            speechBubbles.splice(i, 1);
            continue;
        }

        // Overlapping glass bubble effect
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
        
        // Highlight
        ctx.beginPath();
        ctx.arc(b.x - b.radius * 0.4, b.y - b.radius * 0.4, b.radius * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();

        // Content
        ctx.fillStyle = '#ffffff';
        if (b.isEmoji) {
            ctx.font = `${b.radius}px Arial`;
        } else {
            ctx.font = `bold 12px monospace`;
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
    visitors = visitors.filter(v => v.x > -200 && v.x < canvas.width + 200);
    ctx.restore();
}

function spawnSpeech(text, isEmoji, startX, startY) {
    speechBubbles.push({
        x: startX || canvas.width / 2,
        y: startY || canvas.height * 0.4,
        radius: isEmoji ? 20 : Math.min(80, text.length * 8),
        content: text,
        isEmoji: isEmoji,
        life: 200
    });
    if (AudioEngine.isInitialized) AudioEngine.playPop();
}

function spawnVisitor() {
    const isShark = Math.random() > 0.5;
    visitors.push({
        emoji: isShark ? '🦈' : '🐋',
        x: isShark ? canvas.width + 100 : -100,
        y: canvas.height * 0.2,
        size: isShark ? 100 : 150,
        speed: 1.5,
        direction: isShark ? -1 : 1
    });
    spawnSpeech('💥', true);
    if (AudioEngine.isInitialized) AudioEngine.playChirp();
}

// --- 7. MAIN LOOPS ---
function update(dt) {
    time += dt;
    hunger -= dt * 0.0001;
    hunger = Math.max(0, hunger);
    
    const hour = new Date().getHours();
    const isDay = (hour >= 6 && hour < 18);
    biomeText.innerText = isDay ? "☀️ Day" : "🌙 Night";
    
    think();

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
    AudioEngine.init(); 
    const inputText = phraseInput.value.trim();
    phraseInput.value = "";
    if (!inputText) return;

    if (containsForbiddenPhrase(inputText)) {
        spawnSpeech("I cannot say that.", false);
        return;
    }

    const langVec = getLanguageInputs(inputText);
    for (let i = 0; i < 20; i++) brainLanguage.train(langVec, 1.0);

    spawnSpeech(inputText, false, canvas.width / 2, canvas.height * 0.6);
});

feedButton.addEventListener("click", () => {
    AudioEngine.init();
    hunger = Math.min(100, hunger + 30);
    if (AudioEngine.isInitialized) AudioEngine.playFeed();
    
    for (let i = 0; i < 5; i++) {
        foodPellets.push({
            x: canvas.width / 2 + (Math.random() - 0.5) * 100,
            y: 0,
            vx: (Math.random() - 0.5) * 1,
            vy: 1 + Math.random() * 2
        });
    }
    
    spawnSpeech('❤️', true, canvas.width / 2, canvas.height * 0.5);
});

// --- 9. BOOT ---
resizeCanvas();
requestAnimationFrame(gameLoop);
