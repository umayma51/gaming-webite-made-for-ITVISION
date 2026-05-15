// -- Simulated Backend / State Management --
const NexusBackend = {
    userState: {
        isLoggedIn: false,
        username: "",
        balanceGC: 0,
        inventory: []
    },
    async connectAccount() {
        return new Promise(resolve => {
            setTimeout(() => {
                this.userState.isLoggedIn = true;
                this.userState.username = "CyberNinja" + Math.floor(Math.random() * 999);
                this.userState.balanceGC = 25000; // Starting mocked balance
                resolve(this.userState);
            }, 1000); // simulated network delay
        });
    },
    async purchaseItem(itemName, price) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (!this.userState.isLoggedIn) return reject("Access Denied: Please link your account first!");
                if (this.userState.balanceGC < price) return reject(`Transaction Failed: Insufficient funds. You need ${price} GC.`);
                
                this.userState.balanceGC -= price;
                this.userState.inventory.push(itemName);
                resolve({ success: true, balance: this.userState.balanceGC });
            }, 800);
        });
    },
    async registerTournament(tourneyName) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (!this.userState.isLoggedIn) return reject("Access Denied: Link account to register!");
                resolve(`Registration Confirmed for ${tourneyName}! Credentials sent to your neural link.`);
            }, 1000);
        });
    }
};

// -- Frontend Interactions & Events --
document.addEventListener('DOMContentLoaded', () => {

    // 1. Toast Notification System Integration
    const toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '✅';
        let label = type === 'error' ? 'SYSTEM ERROR' : type === 'warning' ? 'SYSTEM ALERT' : 'SUCCESS';
        
        toast.innerHTML = `<span style="font-weight:bold; font-size:0.9rem; color:var(--text-main); margin-bottom:5px; display:block;">${icon} ${label}</span>${message}`;
        toastContainer.appendChild(toast);
        
        // Remove after 3.5 seconds
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.5s ease forwards';
            setTimeout(() => toast.remove(), 500);
        }, 3500);
    }

    // 2. Auth / Connect Wallet CTA
    const ctaBtn = document.querySelector('.cta-btn');
    ctaBtn.addEventListener('click', async () => {
        if(NexusBackend.userState.isLoggedIn) {
            showToast(`Already authenticated as ${NexusBackend.userState.username}. Balance: ${NexusBackend.userState.balanceGC.toLocaleString()} GC`, 'warning');
            return;
        }
        
        ctaBtn.innerText = "Synchronizing...";
        try {
            const user = await NexusBackend.connectAccount();
            ctaBtn.innerText = `${user.username} (${user.balanceGC.toLocaleString()} GC)`;
            ctaBtn.style.background = "linear-gradient(45deg, #00ff7f, #00b4d8)"; // Success green/blue
            ctaBtn.style.boxShadow = "0 0 20px rgba(0, 255, 127, 0.4)";
            showToast(`Network sync complete. Welcome, ${user.username}.`, 'success');
        } catch(e) {
            showToast(e, 'error');
            ctaBtn.innerText = "Play Now";
        }
    });

    // 3. Purchase Items (The Asset Cards)
    document.querySelectorAll('.nft-item').forEach(item => {
        item.style.cursor = 'pointer';
        item.title = 'Click to Purchase';
        
        item.addEventListener('click', async () => {
            const name = item.querySelector('h3').innerText;
            const priceText = item.querySelector('.accent').innerText;
            const price = parseInt(priceText.replace(/,/g, '').replace(' GC', '')); // Convert "2,400 GC" to 2400

            showToast(`Initiating smart contract for ${name}...`, 'warning');
            
            try {
                const res = await NexusBackend.purchaseItem(name, price);
                showToast(`Asset Purchased: ${name}! Remaining balance: ${res.balance.toLocaleString()} GC`, 'success');
                
                // Update UI visually for bought item
                item.style.opacity = '0.5';
                item.querySelector('.accent').innerText = "OWNED";
                item.querySelector('.accent').style.color = "#00ff7f";
                
                // Update header user balance button
                ctaBtn.innerText = `${NexusBackend.userState.username} (${res.balance.toLocaleString()} GC)`;
            } catch(e) {
                showToast(e, 'error');
            }
        });
    });

    // 4. Register for Tournaments
    document.querySelectorAll('.tourney-card').forEach(card => {
        const btn = card.querySelector('button');
        const title = card.querySelector('h3').innerText;
        
        btn.addEventListener('click', async (e) => {
            e.stopPropagation(); // prevent parent clicks if any
            if(btn.innerText === 'Full') {
                showToast(`${title} bracket is already at maximum capacity!`, 'error');
                return;
            }
            if(btn.innerText === 'Registered') {
                showToast(`You are already queued for ${title}.`, 'warning');
                return;
            }

            showToast(`Reserving slot for ${title}...`, 'warning');
            try {
                const msg = await NexusBackend.registerTournament(title);
                showToast(msg, 'success');
                btn.innerText = "Registered";
                btn.style.background = "#00ff7f";
                btn.style.color = "#05010a";
            } catch(e) {
                showToast(e, 'error');
            }
        });
    });

    // 5. Category Pills filtering dummy effect
    document.querySelectorAll('.pill').forEach(pill => {
        pill.addEventListener('click', (e) => {
            // Ignore tournament buttons which share the .pill class in CSS
            if(e.target.innerText === 'Full' || e.target.innerText === 'Registered' || e.target.innerText === 'Register') return;
            
            // Reset all pills in that section
            const parent = pill.parentElement;
            parent.querySelectorAll('.pill').forEach(p => {
                p.style.background = "rgba(255,255,255,0.05)";
                p.style.color = "var(--text-main)";
                p.style.borderColor = "rgba(255,255,255,0.1)";
            });

            // Activate clicked
            pill.style.background = "rgba(157, 78, 221, 0.2)";
            pill.style.borderColor = "var(--accent-purple)";
            pill.style.color = "var(--accent-glow)";
            
            showToast(`Filtering database by category: ${pill.innerText}`, 'success');
        });
    });

    // 6. Generic Links & Buttons (Nav, Footer, News, View Schedule)
    document.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            // Allow actual navigation if href is a real page, else show mock toast
            if (href === '#' || !href) {
                e.preventDefault();
                const text = link.innerText.trim().replace('[ ', '').replace(' ]', '');
                showToast(`Routing to remote module: [ ${text} ]`, 'warning');
            }
        });
    });

    // 7. Interactive feedback on informational cards (Steps, Events, DLCs)
    const genericCards = [
        ...document.querySelectorAll('.step-card'), 
        ...document.querySelectorAll('.event-card'), 
        ...document.querySelectorAll('.work-card')
    ];
    genericCards.forEach(card => {
        card.style.cursor = 'crosshair';
        card.addEventListener('click', () => {
            showToast("Decrypting secure data file from Nexus servers...", 'success');
        });
    });

    // 8. GameBot Consultant Widget Logic
    const gamebotToggle = document.getElementById('gamebot-toggle');
    const gamebotChat = document.getElementById('gamebot-chat');
    const closeBotBtn = document.getElementById('close-bot');
    const sendBotBtn = document.getElementById('send-bot-btn');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    // Toggle Bot UI
    if (gamebotToggle && gamebotChat) {
        gamebotToggle.addEventListener('click', () => {
            gamebotChat.classList.remove('hidden');
            gamebotToggle.style.display = 'none';
        });

        closeBotBtn.addEventListener('click', () => {
            gamebotChat.classList.add('hidden');
            gamebotToggle.style.display = 'block';
        });

        // Handle sending messages
        const addMessage = (text, sender) => {
            const msgDiv = document.createElement('div');
            msgDiv.className = `message ${sender}`;
            msgDiv.innerHTML = text;
            chatMessages.appendChild(msgDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        };

        const processGameBotResponse = (userInput) => {
            const text = userInput.toLowerCase();
            let response = "";

            // Hardware specification evaluation logic
            if (text.includes("macbook") || text.includes("mac")) {
                response = `Based on your setup, you are running macOS. We need to focus on Apple Silicon/Metal compatible titles.<br><br>
                <strong>Performance Expectation:</strong> Good for optimized apps, but the native library is a bit smaller. You should have enough storage for 4-5 medium games.<br><br>
                <strong>Top Picks:</strong><br><br>
                • <strong>Baldur's Gate 3</strong> (RPG) - Runs natively and beautifully on M-series chips.<br>
                • <strong>Hades</strong> (Indie/Action) - Low storage impact, high performance.<br>
                • <strong>Resident Evil 4</strong> (Horror) - Apple Silicon optimized!`;
            } 
            else if (text.includes("4gb") || text.includes("i3") || text.includes("low")) {
                response = `Based on your specs, your system falls into the <strong>Low-end</strong> category.<br><br>
                <strong>Performance Expectation:</strong> Stick to older or lightweight games to ensure smooth performance.<br><br>
                <strong>Top Picks:</strong><br><br>
                • <strong>Valorant</strong> (Multiplayer/Shooter) - Highly optimized, runs on almost anything.<br>
                • <strong>Minecraft</strong> (Open World) - Turn down render distance and you're good.<br>
                • <strong>Need for Speed Heat</strong> (Racing) - On low settings, it is manageable.`;
            } 
            else if (text.includes("16gb") || text.includes("32gb") || text.includes("i7") || text.includes("ryzen") || text.includes("high")) {
                response = `Wow! Based on those specs, you have a solid <strong>High-end</strong> machine.<br><br>
                <strong>Performance Expectation:</strong> You can run almost anything on High/Ultra settings smoothly and should have space for plenty of AAA games!<br><br>
                <strong>Top Picks:</strong><br><br>
                • <strong>Cyberpunk 2077</strong> (Open World) - Turn on Ray Tracing!<br>
                • <strong>Forza Horizon 6</strong> (Racing) - Will look stunning on your PC.<br>
                • <strong>Elden Ring</strong> (RPG) - Smooth 60FPS boss fights.`;
            } 
            else if (text.includes("8gb")) {
                response = `Based on your specs (like 8GB RAM), your system is a solid <strong>Mid-range</strong> machine.<br><br>
                <strong>Performance Expectation:</strong> You can comfortably install about 4-5 large games and play perfectly on Medium-to-High 1080p settings.<br><br>
                <strong>Top Picks:</strong><br><br>
                • <strong>GTA V</strong> (Action/Open World) - Runs perfectly well on 8GB RAM.<br>
                • <strong>Fortnite</strong> (Multiplayer) - Great performance on medium settings.<br>
                • <strong>The Witcher 3</strong> (RPG) - Very playable.`;
            } 
            else if (text.includes("hello") || text.includes("hi") || text.includes("hey")) {
                response = `Hello there! 👋 I am GameBot. Please tell me your PC or MacBook specifications (like RAM, Processor, and OS), and I will recommend some incredible games!`;
            }
            else {
                response = "I couldn't detect specific hardware specs. Could you provide details like <strong>'8GB RAM, i5, Windows'</strong> or <strong>'MacBook M1 16GB'</strong>? This helps me calculate compatibility!";
            }

            setTimeout(() => addMessage(response, 'bot'), 600);
        };

        sendBotBtn.addEventListener('click', () => {
            const text = chatInput.value.trim();
            if(!text) return;
            
            addMessage(text, 'user');
            chatInput.value = '';
            
            // Bot "Thinking"
            setTimeout(() => {
                processGameBotResponse(text);
            }, 600);
        });

        chatInput.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') sendBotBtn.click();
        });
    }

    // -- Original 3D Hero Carousel effect --
    document.addEventListener('mousemove', (e) => {
        const x = (window.innerWidth / 2 - e.pageX) / 50;
        const y = (window.innerHeight / 2 - e.pageY) / 50;

        const centerCard = document.querySelector('.card-center');
        if(centerCard) {
            centerCard.style.transform = `translateZ(50px) rotateY(${x}deg) rotateX(${y}deg)`;
        }
    });

    document.addEventListener('mouseleave', () => {
        const centerCard = document.querySelector('.card-center');
        if(centerCard) {
            centerCard.style.transform = `translateZ(50px) rotateY(0deg) rotateX(0deg)`;
        }
    });

    // --- Custom Glowing Pointer Setup ---
    function initCustomCursor() {
        // Create cursor elements
        const dot = document.createElement('div');
        dot.className = 'cursor-dot';
        const outline = document.createElement('div');
        outline.className = 'cursor-outline';
        
        document.body.appendChild(dot);
        document.body.appendChild(outline);

        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let outlineX = mouseX;
        let outlineY = mouseY;

        // Ensure initially hidden on load before first movement
        dot.style.opacity = '0';
        outline.style.opacity = '0';

        window.addEventListener('mousemove', (e) => {
            if (dot.style.opacity === '0') {
                dot.style.opacity = '1';
                outline.style.opacity = '1';
                outlineX = e.clientX;
                outlineY = e.clientY;
            }
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Dot follows cursor immediately
            dot.style.left = `${mouseX}px`;
            dot.style.top = `${mouseY}px`;
        });

        // Smooth animation for the outline
        function animate() {
            // ease the outline towards mouse position
            let distX = mouseX - outlineX;
            let distY = mouseY - outlineY;
            
            outlineX += distX * 0.2;
            outlineY += distY * 0.2;
            
            outline.style.left = `${outlineX}px`;
            outline.style.top = `${outlineY}px`;
            
            requestAnimationFrame(animate);
        }
        animate();

        // Add hover effects for interactable elements
        const interactables = document.querySelectorAll('a, button, .glass-card, .carousel-card, .pill');
        interactables.forEach(el => {
            el.addEventListener('mouseenter', () => outline.classList.add('hover-state'));
            el.addEventListener('mouseleave', () => outline.classList.remove('hover-state'));
        });
    }

    initCustomCursor();

});
