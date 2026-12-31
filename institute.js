/* =========================================================
   COMPUTER INSTITUTE — Courses, 1,000-Q Quiz, Typing & ZType
   ========================================================= */
function renderInstituteCourses() {
    const grid = document.getElementById('institute-courses-grid');
    if (grid) {
        grid.innerHTML = INSTITUTE_COURSES.map(c => `
            <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                    <span class="text-2xl">${c.icon}</span>
                    <span class="font-bold text-sm text-brandNavy">${c.name}</span>
                </div>
                <button type="button" onclick="openWhatsApp('Namaste Asian Computer Institute! Inquiry about ${c.name}.')"
                        class="border border-slate-300 hover:bg-brandNavy hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg">
                    Ask
                </button>
            </div>
        `).join('');
    }
    const sel = document.getElementById('adm-course');
    if (sel) sel.innerHTML = INSTITUTE_COURSES.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
}

function switchInstituteTab(tab) {
    ['courses', 'quiz', 'typing', 'game'].forEach(t => {
        document.getElementById(`inst-tab-${t}`).classList.toggle('hidden', t !== tab);
        document.getElementById(`inst-btn-${t}`).className = t === tab
            ? 'bg-brandNavy text-white px-4 py-2 rounded-xl text-sm font-bold'
            : 'bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold';
    });
    if (tab === 'game') resizeZTypeCanvas();
    else if (ztRunning) stopZType('PAUSED');
}

function submitAdmissionRequest(e) {
    e.preventDefault();
    openWhatsApp(
        `*ADMISSION REQUEST - ASIAN COMPUTER INSTITUTE*\n` +
        `Student: ${document.getElementById('adm-name').value.trim()}\n` +
        `Phone: ${document.getElementById('adm-phone').value.trim()}\n` +
        `Course: ${document.getElementById('adm-course').value}\n` +
        `Time: ${document.getElementById('adm-time').value}`
    );
}

/* ---------- Demo Quiz Bank (Connected to questions.js) ---------- */
const QUIZ_META = window.LOKSEWA_QUESTIONS_META || {
    isDemo: true,
    targetTotal: 1000,
    badgeText: 'DEMO BANK • Uploading more questions up to 1,000 soon',
    note: 'Demo bank active — more questions will be uploaded soon.'
};
const QUIZ_BANK = Array.isArray(window.LOKSEWA_QUESTIONS) ? window.LOKSEWA_QUESTIONS : [];
let activeQuiz = [], quizTimer = null, quizSec = 0;

function renderQuizDemoBadge() {
    const badge = document.getElementById('quiz-demo-badge');
    if (!badge) return;
    if (QUIZ_META.isDemo) {
        badge.textContent = QUIZ_META.badgeText || `DEMO BANK • Target: ${QUIZ_META.targetTotal} Qs`;
        badge.title = QUIZ_META.note || '';
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function shuffleQuestionOptions(item) {
    const pairs = item.options.map((text, idx) => ({ text, isCorrect: idx === item.ans }));
    for (let i = pairs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    return {
        cat: item.cat,
        q: item.q,
        options: pairs.map(p => p.text),
        ans: pairs.findIndex(p => p.isCorrect)
    };
}

function startQuizSession() {
    renderQuizDemoBadge();
    const cat = document.getElementById('quiz-category').value;
    const len = parseInt(document.getElementById('quiz-length').value, 10) || 20;
    const pool = cat === 'All' ? [...QUIZ_BANK] : QUIZ_BANK.filter(q => q.cat === cat);
    const picked = pool.sort(() => Math.random() - 0.5).slice(0, Math.min(len, pool.length));
    activeQuiz = picked.map(shuffleQuestionOptions);

    const demoTag = QUIZ_META.isDemo ? ` (Demo — Target: ${QUIZ_META.targetTotal} Qs)` : '';
    document.getElementById('quiz-progress-text').textContent =
        `${activeQuiz.length} shown of ${QUIZ_BANK.length} loaded questions${demoTag}`;
    document.getElementById('quiz-score-box').classList.add('hidden');

    if (!activeQuiz.length) {
        document.getElementById('quiz-container').innerHTML =
            '<p class="text-sm text-slate-500">No demo questions in this category yet. Upload more to questions.js.</p>';
        return;
    }

    document.getElementById('quiz-container').innerHTML = activeQuiz.map((item, idx) => `
        <div class="bg-slate-50 border rounded-xl p-3.5">
            <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-[11px] font-bold text-slate-500 uppercase">${item.cat}</span>
                ${QUIZ_META.isDemo ? '<span class="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">DEMO</span>' : ''}
            </div>
            <p class="font-bold text-sm mb-2">${idx + 1}. ${item.q}</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${item.options.map((o, i) => `<label class="flex items-center gap-2 bg-white border rounded-lg px-3 py-1.5 text-sm cursor-pointer"><input type="radio" name="q${idx}" value="${i}"><span>${o}</span></label>`).join('')}
            </div>
            <p id="qf-${idx}" class="hidden text-xs font-bold mt-1.5"></p>
        </div>
    `).join('');

    clearInterval(quizTimer);
    quizSec = 0;
    quizTimer = setInterval(() => {
        quizSec++;
        const m = String(Math.floor(quizSec / 60)).padStart(2, '0');
        const s = String(quizSec % 60).padStart(2, '0');
        document.getElementById('quiz-timer-display').textContent = `⏱ ${m}:${s}`;
    }, 1000);
}

function submitQuiz() {
    clearInterval(quizTimer);
    let score = 0;
    activeQuiz.forEach((item, idx) => {
        const sel = document.querySelector(`input[name="q${idx}"]:checked`);
        const fb = document.getElementById(`qf-${idx}`);
        fb.classList.remove('hidden');
        if (sel && Number(sel.value) === item.ans) {
            score++;
            fb.textContent = '✅ Correct';
            fb.className = 'text-xs font-bold mt-1.5 text-emerald-700';
        } else {
            fb.textContent = `❌ Answer: ${item.options[item.ans]}`;
            fb.className = 'text-xs font-bold mt-1.5 text-brandRed';
        }
    });
    const box = document.getElementById('quiz-score-box');
    box.textContent = `Score: ${score} / ${activeQuiz.length}`;
    box.classList.remove('hidden');
}

/* ---------- Typing Club Studio (Advanced Typing Master) ---------- */
const PASSAGES = {
    home: 'fff jjj fjf jfj fjdk slak ghfj asdf jkl; fdsa ;lkj ask dad fall lad flask salad',
    top: 'rty uio ewr poi qwer tyui proper quiet writer tower route power quote',
    bottom: 'vbn m,. cxz ,./ cvbn mnbvxc zxcvbnm combat vibrant cabin banner',
    en1: 'Asian Printing Press and Training Center is located in Pacharauta Benauli Bara Nepal.',
    en2: 'Consistent daily practice builds accuracy and speed for Loksewa computer exams.',
    ne1: 'एशियन प्रिंटिंग प्रेस एण्ड ट्रेनिंग सेन्टर पचरौता सात बेनौली बारा नेपालमा छ।'
};
const LESSON_TITLES = {
    home: 'Lesson 1: Home Row Drills',
    top: 'Lesson 2: Top Row Reach',
    bottom: 'Lesson 3: Bottom Row Reach',
    en1: 'Passage: English #1 (Bara)',
    en2: 'Passage: English #2 (Loksewa)',
    ne1: 'Passage: Nepali #1 (Devanagari)'
};
const ROWS = [
    ['q','w','e','r','t','y','u','i','o','p'],
    ['a','s','d','f','g','h','j','k','l',';'],
    ['z','x','c','v','b','n','m',',','.','/'],
    [' ']
];
const FINGER_ZONES = {
    q:'fz-pinky', a:'fz-pinky', z:'fz-pinky', ';':'fz-pinky', '/':'fz-pinky',
    w:'fz-ring', s:'fz-ring', x:'fz-ring', '.':'fz-ring',
    e:'fz-middle', d:'fz-middle', c:'fz-middle', ',':'fz-middle',
    r:'fz-lindex', f:'fz-lindex', v:'fz-lindex', t:'fz-lindex', g:'fz-lindex', b:'fz-lindex',
    y:'fz-rindex', h:'fz-rindex', n:'fz-rindex', u:'fz-rindex', j:'fz-rindex', m:'fz-rindex',
    i:'fz-middle', k:'fz-middle', o:'fz-ring', l:'fz-ring', p:'fz-pinky',
    ' ':'fz-thumb'
};
const FINGER_LABELS = {
    'fz-pinky': 'Pinky Finger',
    'fz-ring': 'Ring Finger',
    'fz-middle': 'Middle Finger',
    'fz-lindex': 'Left Index',
    'fz-rindex': 'Right Index',
    'fz-thumb': 'Thumb (Space)'
};
let tTimer = null, tDur = 60, tLeft = 60, tStarted = false, tStreak = 0, tBestStreak = 0, tSound = true, tWrongFlash = '';
let audioCtx = null;

function playTone(freq, duration = 0.06, type = 'sine', gainVal = 0.06) {
    if (!tSound) return;
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = gainVal;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
}

function toggleTypingSound() {
    tSound = !tSound;
    const btn = document.getElementById('btn-typing-sound');
    if (btn) btn.textContent = tSound ? '🔊 Sound: ON' : '🔇 Sound: OFF';
}

function selectTypingLesson() {
    const key = document.getElementById('typing-lesson').value;
    const el = document.getElementById('typing-lesson-title');
    if (el) el.textContent = LESSON_TITLES[key] || 'Typing Drill';
    resetTypingTest();
}

function resetTypingTest() {
    clearInterval(tTimer);
    tDur = parseInt(document.getElementById('typing-duration').value, 10) || 60;
    tLeft = tDur; tStarted = false; tStreak = 0; tWrongFlash = '';
    const inp = document.getElementById('typing-input');
    if (inp) inp.value = '';
    document.getElementById('typing-timer').textContent = `${tLeft}s`;
    document.getElementById('typing-net-wpm').textContent = '0';
    document.getElementById('typing-gross-wpm').textContent = '0';
    document.getElementById('typing-acc').textContent = '100%';
    document.getElementById('typing-streak').textContent = '0';
    document.getElementById('typing-errors').textContent = '0';
    renderTyping();
}

function handleTypingInput() {
    if (!tStarted) {
        tStarted = true;
        tTimer = setInterval(() => {
            tLeft--;
            document.getElementById('typing-timer').textContent = `${tLeft}s`;
            if (tLeft <= 0) clearInterval(tTimer);
        }, 1000);
    }
    const key = document.getElementById('typing-lesson').value;
    const p = PASSAGES[key] || PASSAGES.en1;
    const v = document.getElementById('typing-input').value;
    const lastIdx = v.length - 1;
    if (lastIdx >= 0 && lastIdx < p.length) {
        if (v[lastIdx] === p[lastIdx]) {
            tStreak++;
            tBestStreak = Math.max(tBestStreak, tStreak);
            tWrongFlash = '';
            playTone(620 + Math.min(tStreak * 8, 280), 0.045, 'triangle', 0.04);
        } else {
            tStreak = 0;
            tWrongFlash = v[lastIdx].toLowerCase();
            playTone(170, 0.11, 'sawtooth', 0.06);
        }
    }
    renderTyping();
}

function renderTyping() {
    const key = document.getElementById('typing-lesson').value;
    const p = PASSAGES[key] || PASSAGES.en1;
    const v = document.getElementById('typing-input').value;
    let errs = 0, html = '';
    for (let i = 0; i < p.length; i++) {
        const ch = p[i] === ' ' ? '&nbsp;' : p[i];
        if (i < v.length) html += `<span class="tm-char ${v[i] === p[i] ? 'tm-correct' : (errs++, 'tm-wrong')}">${ch}</span>`;
        else if (i === v.length) html += `<span class="tm-char tm-current">${ch}</span>`;
        else html += `<span class="tm-char text-slate-400">${ch}</span>`;
    }
    document.getElementById('typing-prompt').innerHTML = html;

    const elapsedMin = Math.max((tDur - tLeft) / 60, 1 / 60);
    const gross = v.length ? Math.round((v.length / 5) / elapsedMin) : 0;
    const net = v.length ? Math.max(0, Math.round((v.length / 5) / elapsedMin - errs / elapsedMin)) : 0;
    const acc = v.length ? Math.max(0, Math.round(((v.length - errs) / v.length) * 100)) : 100;
    const pct = Math.min(100, Math.round((v.length / Math.max(1, p.length)) * 100));

    document.getElementById('typing-net-wpm').textContent = net;
    document.getElementById('typing-gross-wpm').textContent = gross;
    document.getElementById('typing-acc').textContent = `${acc}%`;
    document.getElementById('typing-streak').textContent = tStreak;
    document.getElementById('typing-errors').textContent = errs;
    document.getElementById('typing-progress-pct').textContent = `${pct}%`;
    document.getElementById('typing-progress-bar').style.width = `${pct}%`;

    const stars = acc >= 95 && pct >= 50 ? '★★★' : acc >= 88 ? '★★☆' : v.length ? '★☆☆' : '☆☆☆';
    document.getElementById('typing-stars').textContent = stars;

    const nextChar = p[v.length] || '';
    const next = nextChar.toLowerCase();
    const zone = FINGER_ZONES[next] || 'fz-lindex';
    document.getElementById('typing-finger-hint').textContent =
        `Next key: ${next === ' ' ? 'SPACE' : (nextChar || 'DONE')} • ${FINGER_LABELS[zone] || 'Guide'}`;

    const NEPALI_ROMAN_MAP = {
        q:'त्र', w:'ध', e:'भ', r:'च', t:'त', y:'थ', u:'ग', i:'क्ष', o:'ज', p:'ड',
        a:'ब', s:'क', d:'म', f:'ा', g:'न', h:'ज', j:'व', k:'प', l:'इ', ';':'स',
        z:'श', x:'ढ', c:'च', v:'ख', b:'द', n:'ल', m:'उ', ',':'छ', '.':'ण', '/':'य',
        ' ':'SPACE'
    };
    const isNepali = key === 'ne1';
    document.getElementById('qwerty-keyboard').innerHTML = ROWS.map(r => `
        <div class="flex justify-center gap-1 mb-1">
            ${r.map(k => {
                const z = FINGER_ZONES[k] || '';
                const isNext = k === next;
                const isWrong = k === tWrongFlash && !isNext;
                const label = k === ' ' ? 'SPACE' : (isNepali ? `${k.toUpperCase()}<span class="ml-1 text-[10px] opacity-80">${NEPALI_ROMAN_MAP[k] || ''}</span>` : k.toUpperCase());
                return `<span class="kbd-key ${z} ${k === ' ' ? 'min-w-[12rem]' : ''} ${isNext ? 'kbd-next' : ''} ${isWrong ? 'kbd-wrong-flash' : ''}">${label}</span>`;
            }).join('')}
        </div>
    `).join('') + (isNepali
        ? '<p class="text-[11px] text-slate-500 mt-2 text-center">Nepali Layout Guide: Traditional/Preeti-style QWERTY key mapping shown for visual reference (use OS Devanagari/Preeti input for matras &amp; conjuncts).</p>'
        : '');
}

/* ---------- Type Blaster (Arcade Typing Shooter) ---------- */
const ZT_WORDS = ['press', 'print', 'asian', 'nepal', 'bara', 'pixel', 'laser', 'frame', 'vinyl', 'flex', 'blast', 'orbit', 'speed', 'combo', 'loksewa'];
const ztCanvas = document.getElementById('ztype-canvas');
const ztCtx = ztCanvas.getContext('2d');
let ztRunning = false, ztFrame = null, ztScore = 0, ztWave = 1, ztCombo = 0, ztEnemies = [], ztLasers = [], ztParticles = [], ztLocked = null, ztSpawn = 0, ztShake = 0, ztSound = true;

function toggleZTSound() {
    ztSound = !ztSound;
    const btn = document.getElementById('btn-zt-sound');
    if (btn) btn.textContent = ztSound ? '🔊 SFX: ON' : '🔇 SFX: OFF';
}

function playZTSfx(freq, dur = 0.06, type = 'square') {
    if (!ztSound) return;
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = 0.045;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
}

function resizeZTypeCanvas() {
    ztCanvas.width = Math.max(300, ztCanvas.parentElement.clientWidth || 600);
    ztCanvas.height = 410;
}

function startZType() {
    resizeZTypeCanvas();
    ztRunning = true; ztScore = 0; ztWave = 1; ztCombo = 0;
    ztEnemies = []; ztLasers = []; ztParticles = []; ztLocked = null; ztSpawn = 0; ztShake = 0;
    document.getElementById('zt-score').textContent = '0';
    document.getElementById('zt-wave').textContent = '1';
    document.getElementById('zt-combo').textContent = '0x';
    document.getElementById('zt-overlay').classList.add('hidden');
    cancelAnimationFrame(ztFrame);
    ztFrame = requestAnimationFrame(loopZType);
}

function stopZType(msg) {
    ztRunning = false;
    cancelAnimationFrame(ztFrame);
    const ov = document.getElementById('zt-overlay');
    ov.classList.remove('hidden');
    ov.innerHTML = `<p class="text-2xl font-extrabold text-brandYellow mb-2">${msg} • Score: ${ztScore}</p><button type="button" onclick="startZType()" class="bg-brandRed text-white font-bold px-6 py-2.5 rounded-xl text-sm">↻ Relaunch Type Blaster</button>`;
}

function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 1.5 + Math.random() * 3.5;
        ztParticles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 26, color });
    }
}

function loopZType() {
    if (!ztRunning) return;
    ztCtx.save();
    if (ztShake > 0) {
        ztCtx.translate((Math.random() - 0.5) * ztShake, (Math.random() - 0.5) * ztShake);
        ztShake *= 0.85;
    }
    ztCtx.fillStyle = '#070b14';
    ztCtx.fillRect(0, 0, ztCanvas.width, ztCanvas.height);

    ztCtx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let s = 0; s < 24; s++) {
        const sx = ((s * 97) % ztCanvas.width);
        const sy = ((s * 53 + performance.now() * 0.04) % ztCanvas.height);
        ztCtx.fillRect(sx, sy, 2, 2);
    }

    if (++ztSpawn > Math.max(38, 82 - ztWave * 4)) {
        ztSpawn = 0;
        const w = ZT_WORDS[Math.floor(Math.random() * ZT_WORDS.length)];
        ztEnemies.push({ rem: w, full: w, x: 70 + Math.random() * (ztCanvas.width - 140), y: 24, speed: 0.55 + ztWave * 0.14 });
    }

    for (let i = ztLasers.length - 1; i >= 0; i--) {
        const l = ztLasers[i];
        ztCtx.strokeStyle = '#38bdf8';
        ztCtx.lineWidth = 3;
        ztCtx.beginPath();
        ztCtx.moveTo(ztCanvas.width / 2, ztCanvas.height - 28);
        ztCtx.lineTo(l.x, l.y);
        ztCtx.stroke();
        l.life--;
        if (l.life <= 0) ztLasers.splice(i, 1);
    }

    ztCtx.font = 'bold 16px monospace';
    ztCtx.textAlign = 'center';
    for (let i = ztEnemies.length - 1; i >= 0; i--) {
        const e = ztEnemies[i];
        e.y += e.speed;
        const isLocked = e === ztLocked;
        ztCtx.fillStyle = isLocked ? 'rgba(250,204,21,0.18)' : 'rgba(15,23,42,0.85)';
        ztCtx.beginPath();
        ztCtx.roundRect(e.x - 46, e.y - 18, 92, 26, 8);
        ztCtx.fill();
        ztCtx.strokeStyle = isLocked ? '#facc15' : '#475569';
        ztCtx.lineWidth = 1.5;
        ztCtx.stroke();
        ztCtx.fillStyle = isLocked ? '#facc15' : '#ffffff';
        ztCtx.fillText(e.rem, e.x, e.y);
        if (e.y > ztCanvas.height - 38) {
            ztShake = 12;
            playZTSfx(120, 0.25, 'sawtooth');
            return stopZType('SHIP BREACHED');
        }
    }

    for (let i = ztParticles.length - 1; i >= 0; i--) {
        const p = ztParticles[i];
        p.x += p.vx; p.y += p.vy; p.life--;
        ztCtx.fillStyle = p.color;
        ztCtx.globalAlpha = Math.max(0, p.life / 26);
        ztCtx.fillRect(p.x, p.y, 4, 4);
        ztCtx.globalAlpha = 1;
        if (p.life <= 0) ztParticles.splice(i, 1);
    }

    const sx = ztCanvas.width / 2, sy = ztCanvas.height - 24;
    ztCtx.fillStyle = '#dc2626';
    ztCtx.beginPath();
    ztCtx.moveTo(sx, sy - 16);
    ztCtx.lineTo(sx - 16, sy + 12);
    ztCtx.lineTo(sx + 16, sy + 12);
    ztCtx.closePath();
    ztCtx.fill();

    ztCtx.restore();
    ztFrame = requestAnimationFrame(loopZType);
}

function fireTypeBlasterKey(k) {
    if (!ztRunning || document.getElementById('inst-tab-game').classList.contains('hidden')) return;
    if (!/^[a-z]$/.test(k)) return;
    if (!ztLocked) ztLocked = ztEnemies.find(en => en.rem.startsWith(k)) || null;
    if (ztLocked && ztLocked.rem.startsWith(k)) {
        const targetX = ztLocked.x, targetY = ztLocked.y;
        ztLasers.push({ x: targetX, y: targetY, life: 6 });
        ztLocked.rem = ztLocked.rem.slice(1);
        ztCombo++;
        ztScore += 10 + Math.min(ztCombo * 2, 30);
        playZTSfx(780 + Math.min(ztCombo * 25, 420), 0.05, 'triangle');
        if (!ztLocked.rem.length) {
            spawnParticles(targetX, targetY, '#facc15', 18);
            ztShake = 5;
            ztEnemies = ztEnemies.filter(en => en !== ztLocked);
            ztLocked = null;
            ztScore += 35;
            ztWave = 1 + Math.floor(ztScore / 260);
            playZTSfx(320, 0.14, 'sawtooth');
        }
        document.getElementById('zt-score').textContent = ztScore;
        document.getElementById('zt-wave').textContent = ztWave;
        document.getElementById('zt-combo').textContent = `${ztCombo}x`;
    } else {
        ztCombo = 0;
        document.getElementById('zt-combo').textContent = '0x';
    }
}

window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    fireTypeBlasterKey(e.key.toLowerCase());
});

const ztMobile = document.getElementById('zt-mobile-input');
if (ztMobile) {
    ztMobile.addEventListener('input', e => {
        const val = e.target.value;
        if (val) {
            fireTypeBlasterKey(val.slice(-1).toLowerCase());
            e.target.value = '';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderInstituteCourses();
    resetTypingTest();
    startQuizSession();
});