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
    window.showToast = showToast;
    window.updateWalletDisplay = () => {
        const walletEl = document.getElementById('wallet-balance');
        if (walletEl) {
            walletEl.textContent = NexusBackend.userState.balanceGC.toLocaleString() + ' GC';
        }
    };

    // 2. Auth / Connect Wallet CTA
    const ctaBtn = document.querySelector('.cta-btn');
    function updateWalletDisplay() {
        const walletEl = document.getElementById('wallet-balance');
        if (walletEl) {
            walletEl.textContent = NexusBackend.userState.balanceGC.toLocaleString() + ' GC';
        }
    }
    // If already logged in on page load, update wallet display
    if (NexusBackend.userState.isLoggedIn) {
        updateWalletDisplay();
    }
    // Wallet action buttons (mock)
    document.querySelectorAll('.wallet-btn.deposit').forEach(btn => {
        btn.addEventListener('click', () => showToast('Deposit feature coming soon!', 'warning'));
    });
    document.querySelectorAll('.wallet-btn.history').forEach(btn => {
        btn.addEventListener('click', () => showToast('Transaction history loading...', 'success'));
    });
    ctaBtn.addEventListener('click', async () => {
        if(NexusBackend.userState.isLoggedIn) {
            showToast(`Already authenticated as ${NexusBackend.userState.username}. Balance: ${NexusBackend.userState.balanceGC.toLocaleString()} GC`, 'warning');
            return;
        }
        
        ctaBtn.innerText = "Synchronizing...";
        try {
            const user = await NexusBackend.connectAccount();
            ctaBtn.innerText = `${user.username} (${user.balanceGC.toLocaleString()} GC)`;
            ctaBtn.style.background = "linear-gradient(45deg, #00ff7f, #00b4d8)";
            ctaBtn.style.boxShadow = "0 0 20px rgba(0, 255, 127, 0.4)";
            updateWalletDisplay();
            showToast(`Network sync complete. Welcome, ${user.username}.`, 'success');
        } catch(e) {
            showToast(e, 'error');
            ctaBtn.innerText = "Play Now";
        }
    });

    // 3. Purchase Items (The Asset Cards)
    function getItemPrice(item) {
        const priceEl = item.querySelector('.accent');
        if (!priceEl) return 0;
        return parseInt(priceEl.innerText.replace(/,/g, '').replace(' GC', ''));
    }
    function getItemName(item) {
        const el = item.querySelector('h3');
        return el ? el.innerText : 'Unknown Item';
    }
    async function handlePurchase(item) {
        const name = getItemName(item);
        const price = getItemPrice(item);
        showToast(`Initiating smart contract for ${name}...`, 'warning');
        try {
            const res = await NexusBackend.purchaseItem(name, price);
            showToast(`Asset Purchased: ${name}! Remaining balance: ${res.balance.toLocaleString()} GC`, 'success');
            item.classList.add('owned');
            const accent = item.querySelector('.accent');
            if (accent) {
                accent.innerText = "OWNED";
                accent.style.color = "#00ff7f";
            }
            const badge = item.querySelector('.rarity-badge, .nft-badge');
            if (badge) badge.innerText = "OWNED";
            const overlay = item.querySelector('.nft-overlay');
            if (overlay) overlay.style.display = 'none';
            if (ctaBtn) {
                ctaBtn.innerText = `${NexusBackend.userState.username} (${res.balance.toLocaleString()} GC)`;
            }
            updateWalletDisplay();
        } catch(e) {
            showToast(e, 'error');
        }
    }
    document.querySelectorAll('.nft-item').forEach(item => {
        item.style.cursor = 'pointer';
        item.title = 'Click to Purchase';
        item.addEventListener('click', async () => {
            if (item.classList.contains('owned')) {
                showToast('You already own this item.', 'warning');
                return;
            }
            await handlePurchase(item);
        });
        const buyBtn = item.querySelector('.buy-btn');
        if (buyBtn) {
            buyBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (item.classList.contains('owned')) {
                    showToast('You already own this item.', 'warning');
                    return;
                }
                await handlePurchase(item);
            });
        }
    });

    // Spotlight buy button
    const spotlightBuy = document.querySelector('.spotlight-buy');
    if (spotlightBuy) {
        const spotlightItem = spotlightBuy.closest('.featured-spotlight');
        spotlightBuy.addEventListener('click', async () => {
            if (spotlightItem) {
                const name = spotlightItem.querySelector('h3')?.innerText || 'Featured Item';
                const priceEl = spotlightItem.querySelector('.price-tag');
                const price = priceEl ? parseInt(priceEl.innerText.replace(/,/g, '').replace(' GC', '')) : 0;
                showToast(`Initiating smart contract for ${name}...`, 'warning');
                try {
                    const res = await NexusBackend.purchaseItem(name, price);
                    showToast(`Asset Purchased: ${name}! Remaining balance: ${res.balance.toLocaleString()} GC`, 'success');
                    spotlightBuy.innerText = '✅ OWNED';
                    spotlightBuy.disabled = true;
                    spotlightBuy.style.opacity = '0.5';
                    if (ctaBtn) {
                        ctaBtn.innerText = `${NexusBackend.userState.username} (${res.balance.toLocaleString()} GC)`;
                    }
                    updateWalletDisplay();
                } catch(e) {
                    showToast(e, 'error');
                }
            }
        });
    }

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

    // 5. Category Pills filtering (real filtering)
    document.querySelectorAll('.pill').forEach(pill => {
        pill.addEventListener('click', (e) => {
            if(e.target.innerText === 'Full' || e.target.innerText === 'Registered' || e.target.innerText === 'Register') return;
            
            const parent = pill.parentElement;
            parent.querySelectorAll('.pill').forEach(p => {
                p.style.background = "rgba(255,255,255,0.05)";
                p.style.color = "";
                p.style.borderColor = "rgba(255,255,255,0.1)";
            });

            pill.style.background = "rgba(157, 78, 221, 0.2)";
            pill.style.borderColor = "var(--accent-purple)";
            pill.style.color = "var(--accent-glow)";

            const filter = pill.getAttribute('data-filter') || 'all';
            let visible = 0;
            document.querySelectorAll('.nft-item').forEach(item => {
                if (filter === 'all' || item.getAttribute('data-category') === filter) {
                    item.classList.remove('hidden-item');
                    visible++;
                } else {
                    item.classList.add('hidden-item');
                }
            });
            const countEl = document.getElementById('results-count');
            if (countEl) countEl.textContent = visible;
            showToast(`Showing ${visible} items in "${pill.innerText}"`, 'success');
        });
    });

    // 5b. Search functionality
    const searchInput = document.getElementById('market-search');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.toLowerCase().trim();
            let visible = 0;
            document.querySelectorAll('.nft-item').forEach(item => {
                const name = item.querySelector('h3')?.innerText.toLowerCase() || '';
                const game = item.querySelector('.nft-game')?.innerText.toLowerCase() || '';
                const matches = !query || name.includes(query) || game.includes(query);
                if (matches) {
                    item.classList.remove('hidden-item');
                    visible++;
                } else {
                    item.classList.add('hidden-item');
                }
            });
            const countEl = document.getElementById('results-count');
            if (countEl) countEl.textContent = visible;
        });
    }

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

    // --- Deal Timer Countdown (Marketplace)
    const dealTimer = document.getElementById('deal-timer');
    if (dealTimer) {
        const toSeconds = (str) => {
            const parts = String(str).split(':').map(Number);
            if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
            if (parts.length === 2) return parts[0] * 60 + parts[1];
            return 0;
        };
        const fromSeconds = (s) => {
            const hh = Math.floor(s / 3600);
            const mm = Math.floor((s % 3600) / 60);
            const ss = s % 60;
            const pad = (n) => String(n).padStart(2, '0');
            if (hh > 0) return `${pad(hh)}:${pad(mm)}:${pad(ss)}`;
            return `${pad(mm)}:${pad(ss)}`;
        };
        let total = toSeconds(dealTimer.textContent.trim());
        if (!total || total < 0) total = 4 * 3600 + 32 * 60 + 18;
        setInterval(() => {
            total = Math.max(0, total - 1);
            dealTimer.textContent = fromSeconds(total);
            if (total === 0) dealTimer.textContent = 'EXPIRED';
        }, 1000);
    }

    // --- TOURNAMENT PAGE ENHANCEMENTS (mock UI wiring) ---
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    // Live timer (mock): decreases every second
    const liveTimer = document.querySelector('[data-live-timer="1"]');
    if (liveTimer) {
        const toSeconds = (str) => {
            const parts = String(str).split(':').map(Number);
            if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
            if (parts.length === 2) return parts[0] * 60 + parts[1];
            return 0;
        };
        const fromSeconds = (s) => {
            const hh = Math.floor(s / 3600);
            const mm = Math.floor((s % 3600) / 60);
            const ss = s % 60;
            const pad = (n) => String(n).padStart(2, '0');
            if (hh > 0) return `${pad(hh)}:${pad(mm)}:${pad(ss)}`;
            return `${pad(mm)}:${pad(ss)}`;
        };

        let total = toSeconds(liveTimer.textContent.trim());
        if (!total) total = 29 * 60 + 18;

        setInterval(() => {
            total = Math.max(0, total - 1);
            liveTimer.textContent = fromSeconds(total);
        }, 1000);
    }

    // Countdown timers (Featured)
    $$('[data-countdown]').forEach((el) => {
        const raw = Number(el.getAttribute('data-countdown'));
        if (!Number.isFinite(raw)) return;

        const start = raw;
        const render = (s) => {
            const hh = Math.floor(s / 3600);
            const mm = Math.floor((s % 3600) / 60);
            const ss = s % 60;
            const pad = (n) => String(n).padStart(2, '0');
            if (hh > 0) el.textContent = `${pad(hh)}:${pad(mm)}:${pad(ss)}`;
            else el.textContent = `${pad(mm)}:${pad(ss)}`;
        };

        let remaining = start;
        render(remaining);
        setInterval(() => {
            remaining = Math.max(0, remaining - 1);
            render(remaining);
        }, 1000);
    });

    // Buttons - watch/join/register/reminder
    const toastFromData = (btn) => {
        const dataset = btn.dataset || {};
        if (dataset.action === 'watch-live') return `Opening broadcast (mock): LIVE tournament...`;
        if (dataset.category) return `Queueing you into ${dataset.category} tournaments... (mock)`;
        if (dataset.tourney) return `Registering for ${dataset.tourney}... (mock)`;
        if (dataset.watch) return `Launching stream: ${dataset.watch} (mock)`;
        if (dataset.reminder) return `Reminder set for: ${dataset.reminder} (mock)`;
        return 'Action triggered (mock).';
    };

    // Hero/Category/Match actions that are not handled by existing backend logic
    $$('[data-action]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            showToast(toastFromData(btn), 'success');
        });
    });

    $$('.btn-join[data-category]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            showToast(toastFromData(btn), 'warning');
        });
    });

    // Featured register buttons: use backend mock
    $$('.btn-register[data-tourney]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const tourney = btn.dataset.tourney;
            btn.disabled = true;
            const prevText = btn.textContent;
            btn.textContent = 'Registering...';
            try {
                const msg = await NexusBackend.registerTournament(tourney);
                showToast(msg, 'success');
                btn.textContent = 'Registered';
                btn.style.background = '#00ff7f';
                btn.style.color = '#05010a';
            } catch (e) {
                showToast(e, 'error');
                btn.disabled = false;
                btn.textContent = prevText;
            }
        });
    });

    // Secondary watch buttons (featured)
    $$('.btn-secondary[data-watch]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            showToast(toastFromData(btn), 'success');
        });
    });

    // Schedule reminder/watch
    $$('.reminder[data-reminder], .watch[data-watch], .watch-stream[data-watch]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            showToast(toastFromData(btn), 'success');
        });
    });

    // Bracket hover highlight
    $$('[data-bracket-match]').forEach((m) => {
        m.addEventListener('mouseenter', () => {
            m.style.borderColor = 'rgba(72,191,227,0.6)';
        });
        m.addEventListener('mouseleave', () => {
            m.style.borderColor = '';
        });
    });

    // FAQ accordion
    const faqRoot = $('#faq .faq');
    if (faqRoot) {
        const qButtons = $$('button.faq-q', faqRoot);
        const openOne = (idToOpen) => {
            qButtons.forEach((qbtn) => {
                const id = qbtn.getAttribute('data-faq');
                const a = document.getElementById(id);
                if (!a) return;
                a.style.display = (id === idToOpen) ? 'block' : 'none';
            });
        };

        qButtons.forEach((btn) => {
            const id = btn.getAttribute('data-faq');
            const a = document.getElementById(id);
            if (a) a.style.display = 'none';
        });

        qButtons.forEach((btn) => {
            btn.addEventListener('click', () => openOne(btn.getAttribute('data-faq')));
        });
    }

    // Community reactions + chat input + poll selection (mock)
    const tourChatInput = document.getElementById('chat-input');
    const chatSend = document.getElementById('chat-send');
    const chatBody = document.getElementById('chat-body');


    if (chatSend && chatInput && chatBody) {
        chatSend.addEventListener('click', () => {
            const text = chatInput.value.trim();
            if (!text) return;

            const div = document.createElement('div');
            div.className = 'chat-msg';
            const who = NexusBackend.userState.username ? `@${NexusBackend.userState.username}` : '@Guest';
            div.innerHTML = `<b>${who}</b> ${text}`;

            chatBody.appendChild(div);
            chatInput.value = '';
            showToast('Message sent to live chat (mock).', 'success');
        });

        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') chatSend.click();
        });
    }

    $$('.reaction[data-reaction]').forEach((btn) => {
        btn.addEventListener('click', () => {
            showToast(`Reaction sent: ${btn.dataset.reaction} (mock).`, 'success');
        });
    });

    $$('.poll-option[data-poll]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const pollChoice = btn.dataset.poll;
            showToast(`Poll vote recorded: ${pollChoice} (mock).`, 'success');
            $$('.poll-option').forEach((b) => (b.style.borderColor = 'rgba(255,255,255,0.1)'));
            btn.style.borderColor = 'var(--accent-glow)';
        });
    });

    // Sponsors slider auto-scroll + pause on hover
    const sponsorTrack = document.getElementById('sponsor-track');
    if (sponsorTrack) {
        let speed = 0.6;
        const wrapper = sponsorTrack.parentElement;
        const pause = () => (speed = 0);
        const resume = () => (speed = 0.6);

        wrapper.addEventListener('mouseenter', pause);
        wrapper.addEventListener('mouseleave', resume);

        const tick = () => {
            sponsorTrack.scrollLeft += speed;
            if (sponsorTrack.scrollLeft >= sponsorTrack.scrollWidth / 2) sponsorTrack.scrollLeft = 0;
            requestAnimationFrame(tick);
        };
        tick();
    }

});

