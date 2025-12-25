// Game State
let currentState = {
    step: 'landing',
    happinessScore: 0,
    musicPlaying: false
};

// Data
const letterText = "Hai Sayang... ❤️\n\nMaafin aku ya? Aku tau aku salah dan selalu bikin kamu marah. Aku nyesel banget sayang \n\nAku cuma mau kita cepet baikan lagi, maafin aku sayang yaa? \n\nSemoga website jelek ini bisa bikin kamu senyum....I Love You so much sayang! ❤️";

const quizQuestions = [
    { 
        q: "Kita pertama kali jalan bareng kemana?",
        options: ["Mall", "Taman Kota", "Bioskop", "Pantai"],
        correct: 1, // Change this index to match your real answer
        msg: "Yey! Inget kan? Waktu itu seru banget!"
    },
    {
        q: "Makanan pertama yg kita makan bareng?",
        options: ["Nasi Goreng", "Martabak", "bakso", "Seblak"],
        correct: 2,
        msg: "Hjadi laper akuu..."
    },
    {
        q: "Tanggal jadian kita?",
        options: ["12 Mei", "14 Februari", "7 Maret", "1 Januari"],
        correct: 2, 
        msg: "Good job! Kirain lupa 😝"
    }
];

// Navigation
function nextStep(stepId) {
    // Hide current
    document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    
    // Show next
    const nextScreen = document.getElementById(stepId);
    if(nextScreen) {
        nextScreen.classList.remove('hidden');
        setTimeout(() => nextScreen.classList.add('active'), 10);
        
        // Init specifics
        if(stepId === 'letter') startTypewriter();
        if(stepId === 'quiz') initQuiz();
        if(stepId === 'whatsapp-sim') initChat();
        if(stepId === 'puzzle') initPuzzle();
        if(stepId === 'mood-slider') initSlider();
    }
}

// Background Music
const audio = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicToggle');

if(musicBtn) {
    musicBtn.addEventListener('click', () => {
        if (audio.paused) {
            audio.play().catch(e => console.log("Audio play blocked", e));
            musicBtn.textContent = "⏸ Pause Music";
        } else {
            audio.pause();
            musicBtn.textContent = "🎵 Play Music";
        }
    });
}

// Floating Hearts
function createHeart() {
    const bg = document.getElementById('bgHearts');
    if(!bg) return;
    
    const heart = document.createElement('div');
    heart.classList.add('floating-heart');
    heart.innerHTML = '❤️';
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.animationDuration = Math.random() * 3 + 4 + 's';
    bg.appendChild(heart);
    
    setTimeout(() => heart.remove(), 8000);
}
setInterval(createHeart, 600);

// --- FEATURES ---

// 1. Typewriter
function startTypewriter() {
    const el = document.getElementById('typewriterText');
    if(!el) return;
    el.innerHTML = "";
    let i = 0;
    const speed = 50; 
    
    function type() {
        if (i < letterText.length) {
            el.innerHTML += letterText.charAt(i) === '\n' ? '<br>' : letterText.charAt(i);
            i++;
            setTimeout(type, speed);
        } else {
            document.getElementById('letterNextBtn').classList.remove('hidden');
        }
    }
    type();
}

// 2. Quiz
function initQuiz() {
    const container = document.getElementById('quizContainer');
    container.innerHTML = "";
    let qIndex = 0;
    
    function renderQ() {
        if(qIndex >= quizQuestions.length) {
            container.innerHTML = `<h3>Hebat! Inget semua! ❤️</h3><button class="btn-primary" onclick="nextStep('whatsapp-sim')">Lanjut Chat</button>`;
            return;
        }
        
        const q = quizQuestions[qIndex];
        let html = `<h3>${qIndex+1}. ${q.q}</h3>`;
        q.options.forEach((opt, idx) => {
            html += `<div class="quiz-opt" onclick="checkAnswer(${idx})">${opt}</div>`;
        });
        container.innerHTML = html;
    }

    window.checkAnswer = (idx) => {
        const q = quizQuestions[qIndex];
        if(idx === q.correct) {
            alert(q.msg); // Using alert for simplicity/modal
            qIndex++;
            currentState.happinessScore += 10;
            renderQ();
        } else {
            alert("Salah... coba inget lagi 🥺");
        }
    }
    
    renderQ();
}

// 3. Chat Sim
function initChat() {
    const chatBody = document.getElementById('chatBody');
    const chatOptions = document.getElementById('chatOptions');
    
    // Conversation with implicit next/jump logic
    // Using a simpler linear index + jump map
    const conversation = [
        { sender: 'bot', text: "Kamu masih marah ya sama aku? 😔" }, // 0
        { 
            type: 'choice', 
            options: [
                { label: "Masih dikit...", score: 5, jump: 2 },
                { label: "Lumayan kesel sih.", score: 0, jump: 3 }
            ]
        }, // 1
        { sender: 'bot', text: "Jangan marah dong... kan aku udah minta maaf beneran ❤️", jump: 4 }, // 2 (Good)
        { sender: 'bot', text: "Iya aku ngerti kok, aku salah banget. Tapi aku sayang kamu ❤️", jump: 4 }, // 3 (Bad)
        {
            type: 'choice',
            options: [
                { label: "Yaudah dimaafin...", score: 10, jump: 5 },
                { label: "Liat nanti deh.", score: 2, jump: 5 }
            ]
        }, // 4
        { sender: 'bot', text: "Makasih ya sayang... Aku janji gak ulangin lagi! ❤️\nMain puzzle yuk biar seneng?", action: 'finish' } // 5
    ];

    function playChat(index) {
        if(index >= conversation.length) return;
        const item = conversation[index];

        if(item.sender === 'bot') {
            // Typing
            const loading = document.createElement('div');
            loading.className = 'chat-msg msg-in';
            loading.innerHTML = '<i>Typing...</i>';
            chatBody.appendChild(loading);
            chatBody.scrollTop = chatBody.scrollHeight;

            setTimeout(() => {
                loading.remove();
                addMsg(item.text, 'in');
                
                // Next step
                let nextIdx = item.jump !== undefined ? item.jump : index + 1;
                if(item.action !== 'finish') {
                    playChat(nextIdx);
                } else {
                     setTimeout(() => {
                        chatOptions.innerHTML = `<button class="btn-primary" style="width:100%" onclick="nextStep('puzzle')">Main Puzzle ❤️</button>`;
                    }, 500);
                }
            }, 1000);
        } else if (item.type === 'choice') {
            chatOptions.innerHTML = '';
            item.options.forEach(opt => {
                const btn = document.createElement('div');
                btn.className = 'chat-btn';
                btn.textContent = opt.label;
                btn.onclick = () => {
                   addMsg(opt.label, 'out');
                   currentState.happinessScore += opt.score;
                   chatOptions.innerHTML = ''; // Clear buttons
                   playChat(opt.jump);
                };
                chatOptions.appendChild(btn);
            });
        }
    }

    function addMsg(text, type) {
        const div = document.createElement('div');
        div.className = `chat-msg msg-${type}`;
        div.innerText = text; // TextContent for security
        chatBody.appendChild(div);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    playChat(0);
}

// 4. Puzzle
function initPuzzle() {
    const grid = document.getElementById('puzzleGrid');
    grid.innerHTML = '';
    
    const colors = ['#ff4d6d', '#ff8fa3', '#ffb3c1', '#ff4d6d', '#ff8fa3', '#ffb3c1', '#ffccd5', '#ffe5ec', '#fff0f3'];
    // Randomize
    let pieces = colors.map((c, i) => ({ color: c })).sort(() => Math.random() - 0.5);
    
    pieces.forEach((p) => {
        const div = document.createElement('div');
        div.className = 'puzzle-piece';
        div.style.backgroundColor = p.color;
        div.textContent = "🧩"; 
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.justifyContent = 'center';
        div.style.fontSize = '2rem';
        div.onclick = () => {
            div.style.transform = 'rotate(360deg)';
            div.textContent = "❤️";
            checkPuzzleCompletion();
        };
        grid.appendChild(div);
    });
}

function checkPuzzleCompletion() {
    const done = document.querySelectorAll('.puzzle-piece');
    const allClicked = Array.from(done).every(d => d.textContent === "❤️");
    if(allClicked) {
        document.getElementById('puzzleNextBtn').classList.remove('hidden');
    }
}

// 5. Slider
function initSlider() {
    const slider = document.getElementById('loveSlider');
    const text = document.getElementById('sliderText');
    
    slider.addEventListener('input', (e) => {
        const val = e.target.value;
        if(val < 80) {
            text.textContent = "Kurang banyak ih... 🥺";
            if(val < 30) {
                 slider.value = 35; // Fight back
            }
        } else {
            text.textContent = "Nah gitu dong! Aku juga sayang kamu! ❤️";
            if(currentState.happinessScore < 100) currentState.happinessScore += 1;
        }
    });
}

window.revealTruth = (el) => {
    if(el.classList.contains('flipped')) return;
    
    const truths = [
        "Aku janji bakal lebih sabar lagi.",
        "Kamu itu orang paling spesial buat aku.",
        "Aku gak mau kehilangan kamu."
    ];
    const randomTruth = truths[Math.floor(Math.random() * truths.length)];
    
    el.textContent = randomTruth;
    el.classList.add('flipped');
};

// 6. Ending
window.calculateEnding = () => {
    nextStep('ending');
    const msg = document.getElementById('endingMessage');
    const title = document.getElementById('endingTitle');
    
    // Add confetti style
    const style = document.createElement('style');
    style.innerHTML = `@keyframes fall { to { transform: translateY(100vh) rotate(720deg); } }`;
    document.head.appendChild(style);

    if(currentState.happinessScore > 30) {
        title.innerHTML = "Makasih Sayang! ❤️";
        msg.innerHTML = "Aku seneng banget kamu udah mau maafin aku.<br>Kita mulai lagi dari awal ya? Love you forever! 🌹";
        startConfetti();
    } else {
        title.innerHTML = "Aku Tetep Sayang Kamu ❤️";
        msg.innerHTML = "Makasih udah mau main game gaje ini.<br>Aku bakal terus usaha buat bikin kamu senyum lagi.<br>I love you.";
        startConfetti(); // Confetti anyway to make it nice
    }
};

window.restart = () => {
    location.reload();
};

function startConfetti() {
    const colors = ['#ff4d6d', '#ff8fa3', '#fff0f3', '#ffc2d1'];
    for(let i=0; i<60; i++) {
        const conf = document.createElement('div');
        conf.style.position = 'fixed';
        conf.style.width = Math.random() * 10 + 5 + 'px';
        conf.style.height = Math.random() * 5 + 5 + 'px';
        conf.style.backgroundColor = colors[Math.floor(Math.random()*colors.length)];
        conf.style.left = Math.random() * 100 + 'vw';
        conf.style.top = '-20px';
        conf.style.zIndex = '9999';
        conf.style.opacity = Math.random();
        conf.style.animation = `fall ${Math.random()*3+2}s linear forwards`;
        document.body.appendChild(conf);
    }
}
