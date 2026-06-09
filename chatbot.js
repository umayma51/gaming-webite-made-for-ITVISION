// Chatbot Functionality
const chatbotFab = document.getElementById('chatbotFab');
const chatbotModal = document.getElementById('chatbotModal');
const closeChatbot = document.getElementById('closeChatbot');
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

// API Configuration (Replace with your actual API key)
// Option 1: OpenAI API
const OPENAI_API_KEY = 'sk-YOUR_OPENAI_API_KEY_HERE'; // Add your key
const OPENAI_MODEL = 'gpt-3.5-turbo';

// Option 2: Hugging Face API (Free)
const HF_API_KEY = 'hf_YOUR_HUGGING_FACE_KEY_HERE'; // Optional: Get free key from huggingface.co

// Toggle Chatbot Modal
chatbotFab.addEventListener('click', () => {
    chatbotModal.classList.toggle('active');
    if (chatbotModal.classList.contains('active')) {
        messageInput.focus();
    }
});

closeChatbot.addEventListener('click', () => {
    chatbotModal.classList.remove('active');
});

// Send Message on Button Click
sendBtn.addEventListener('click', sendMessage);

// Send Message on Enter Key
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Function to add message to chat
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = content;
    
    messageDiv.appendChild(messageContent);
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Function to show typing indicator
function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.id = 'typingIndicator';
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    
    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.className = 'typing-dot';
        typingDiv.appendChild(dot);
    }
    
    messageDiv.appendChild(typingDiv);
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Send Message Function
async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;

    // Clear input
    messageInput.value = '';
    sendBtn.disabled = true;

    // Add user message
    addMessage(message, true);

    // Show typing indicator
    showTypingIndicator();

    try {
        const response = await getAIResponse(message);
        removeTypingIndicator();
        addMessage(response, false);
    } catch (error) {
        removeTypingIndicator();
        addMessage(
            "Sorry, I'm having trouble responding. Please check your API configuration. (Make sure to add your OpenAI API key to chatbot.js)",
            false
        );
        console.error('Error:', error);
    }

    sendBtn.disabled = false;
    messageInput.focus();
}

// Get AI Response - Using OpenAI API
async function getAIResponse(userMessage) {
    // Check if API key is configured
    if (OPENAI_API_KEY === 'sk-YOUR_OPENAI_API_KEY_HERE') {
        return `Hi! To enable AI responses, please add your OpenAI API key to the chatbot.js file. 
        
Get a free API key at: https://platform.openai.com/api-keys

Once you have it, replace 'sk-YOUR_OPENAI_API_KEY_HERE' in chatbot.js with your actual key.`;
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: OPENAI_MODEL,
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful gaming assistant for a next-gen gaming platform. Answer questions about games, gaming strategies, marketplace items, tournaments, and gaming community. Keep responses concise and friendly.'
                },
                {
                    role: 'user',
                    content: userMessage
                }
            ],
            temperature: 0.7,
            max_tokens: 150
        })
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

// Alternative: Use Hugging Face API (Free, no key required for some models)
async function getAIResponseHF(userMessage) {
    const response = await fetch('https://api-inference.huggingface.co/models/gpt2', {
        headers: { Authorization: `Bearer ${HF_API_KEY}` },
        method: 'POST',
        body: JSON.stringify({ inputs: userMessage }),
    });

    const result = await response.json();
    return result[0].generated_text || 'Sorry, I could not generate a response.';
}

// Demo responses for testing (when API is not configured)
const demoResponses = {
    'hi': 'Hey! 👋 Welcome to Gaming Hub. What can I help you with?',
    'hello': 'Hi there! How can I assist you today?',
    'games': 'We have an amazing collection of next-gen multiplayer games! Would you like to know about specific titles?',
    'marketplace': 'Our marketplace has rare in-game loot, weapons, and cosmetics. Looking for something specific?',
    'tournament': 'We host exciting tournaments regularly! Join our community and compete with other gamers.',
    'strategy': 'Gaming strategy depends on the game! What game are you playing?',
    'default': 'That\'s interesting! Tell me more about gaming, our marketplace, or tournaments.'
};

// Override getAIResponse with demo for testing
async function getAIResponseDemo(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    
    for (const [key, value] of Object.entries(demoResponses)) {
        if (lowerMessage.includes(key)) {
            return value;
        }
    }
    
    return demoResponses.default;
}

// Uncomment the line below to use demo responses instead of API
// getAIResponse = getAIResponseDemo;

console.log('Chatbot loaded! To use AI responses, add your OpenAI API key to chatbot.js');
