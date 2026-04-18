// CONFIGURACIÓN (100% GRATIS) - Se lee desde el navegador para seguridad
let API_KEY = localStorage.getItem('GROQ_API_KEY') || "";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.1-8b-instant";

const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const messagesArea = document.getElementById('messagesArea');

// UI Elements for Setup
const setupOverlay = document.getElementById('setupOverlay');
const apiKeyInput = document.getElementById('apiKeyInput');
const startBot = document.getElementById('startBot');

// Verificar si necesitamos configurar la clave
if (!API_KEY) {
    setupOverlay.style.display = 'flex';
} else {
    setupOverlay.style.display = 'none';
}

// Guardar clave inicial
startBot.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (key.startsWith('gsk_')) {
        API_KEY = key;
        localStorage.setItem('GROQ_API_KEY', key);
        setupOverlay.style.display = 'none';
        alert("¡AlonsoChatBot activado con éxito!");
    } else {
        alert("Por favor, ingresa una clave válida de Groq (debe empezar con gsk_)");
    }
});

// Historial de la sesión para que el bot tenga memoria
let messages = [
    { role: "system", content: "Eres AlonsoChatBot, un asistente sumamente inteligente, divertido y muy amable. Responde siempre en español con un toque de elegancia." }
];

// UI Elements for Settings
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettings = document.getElementById('closeSettings');
const saveSettings = document.getElementById('saveSettings');
const clearChat = document.getElementById('clearChat');
const systemPromptInput = document.getElementById('systemPrompt');

// Open/Close Settings
settingsBtn.addEventListener('click', () => {
    settingsModal.style.display = 'flex';
});

closeSettings.addEventListener('click', () => {
    settingsModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.style.display = 'none';
});

// Save Settings
saveSettings.addEventListener('click', () => {
    const newPrompt = systemPromptInput.value.trim();
    if (newPrompt) {
        messages[0].content = newPrompt;
        settingsModal.style.display = 'none';
        alert("¡Configuración guardada!");
    }
});

// Clear Chat
clearChat.addEventListener('click', () => {
    if (confirm("¿Estás seguro de que quieres borrar toda la conversación?")) {
        messages = [messages[0]];
        messagesArea.innerHTML = `
            <div class="message bot glass-content">
                <p>¡Historial borrado! Soy AlonsoChatBot, ¿en qué puedo ayudarte?</p>
                <span class="time">Ahora</span>
            </div>
        `;
        settingsModal.style.display = 'none';
    }
});

async function getAIResponse(prompt) {
    if (!API_KEY) return "No has configurado tu clave API. Por favor, recarga la página.";

    messages.push({ role: "user", content: prompt });

    try {
        const response = await fetch(GROQ_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: MODEL,
                messages: messages,
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (data.choices && data.choices.length > 0) {
            const botText = data.choices[0].message.content;
            messages.push({ role: "assistant", content: botText });
            return botText;
        } else {
            return "Vaya, parece que hay un problema con la clave o la cuota. Revisa tu configuración.";
        }
    } catch (error) {
        return "Lo siento, ocurrió un error. Revisa tu conexión de red.";
    }
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender, 'glass-content');
    
    const now = new Date();
    const timeStr = now.getHours() + ':' + now.getMinutes().toString().padStart(2, '0');

    messageDiv.innerHTML = `
        <p>${text}</p>
        <span class="time">${timeStr}</span>
    `;

    messagesArea.appendChild(messageDiv);
    messagesArea.scrollTo({ top: messagesArea.scrollHeight, behavior: 'smooth' });
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    
    if (text) {
        addMessage(text, 'user');
        userInput.value = '';

        showTypingIndicator();
        const aiResponse = await getAIResponse(text);
        removeTypingIndicator();
        
        addMessage(aiResponse, 'bot');
    }
});

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typingIndicator';
    typingDiv.classList.add('message', 'bot', 'glass-content');
    typingDiv.innerHTML = `<p class="typing">Escribiendo<span>.</span><span>.</span><span>.</span></p>`;
    messagesArea.appendChild(typingDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}
