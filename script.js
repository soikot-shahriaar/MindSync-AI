// Mood Tracker Functionality
const moodOptions = document.querySelectorAll('.mood-option');
const moodResult = document.getElementById('moodResult');
const moodHistory = document.getElementById('moodHistory');

// Store mood history in localStorage
let moodHistoryData = JSON.parse(localStorage.getItem('moodHistory')) || [];

// Initialize mood history display
function displayMoodHistory() {
    if (moodHistoryData.length === 0) {
        moodHistory.innerHTML = '<p style="text-align: center; color: rgba(232, 232, 232, 0.6);">No mood entries yet. Select a mood to start tracking!</p>';
        return;
    }

    const recentMoods = moodHistoryData.slice(-7).reverse(); // Show last 7 entries
    moodHistory.innerHTML = '<h3>Recent Mood History</h3>';
    
    recentMoods.forEach(entry => {
        const historyItem = document.createElement('div');
        historyItem.className = 'mood-history-item';
        historyItem.innerHTML = `
            <div>
                <strong>${entry.mood}</strong>
                <span style="margin-left: 1rem; color: rgba(232, 232, 232, 0.6);">${entry.emoji}</span>
            </div>
            <div style="color: rgba(232, 232, 232, 0.6); font-size: 0.9rem;">
                ${entry.time}
            </div>
        `;
        moodHistory.appendChild(historyItem);
    });
}

// Mood selection handler
moodOptions.forEach(option => {
    option.addEventListener('click', function() {
        // Remove previous selection
        moodOptions.forEach(opt => opt.classList.remove('selected'));
        
        // Add selection to clicked option
        this.classList.add('selected');
        
        const mood = this.dataset.mood;
        const emoji = this.querySelector('.mood-emoji').textContent;
        
        // Get current time
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
        const dateString = now.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
        
        // Create mood entry
        const moodEntry = {
            mood: mood.charAt(0).toUpperCase() + mood.slice(1),
            emoji: emoji,
            time: `${dateString} at ${timeString}`,
            timestamp: now.getTime()
        };
        
        // Add to history
        moodHistoryData.push(moodEntry);
        if (moodHistoryData.length > 30) {
            moodHistoryData = moodHistoryData.slice(-30); // Keep only last 30 entries
        }
        localStorage.setItem('moodHistory', JSON.stringify(moodHistoryData));
        
        // Display result
        const responses = {
            excited: "That's wonderful! Your excitement is contagious. What's making you feel this way?",
            happy: "I'm so glad you're feeling happy! Let's celebrate this positive moment together.",
            calm: "Peace and tranquility - that's a beautiful state to be in. Enjoy this moment of serenity.",
            neutral: "A neutral mood is perfectly okay. Sometimes balance is exactly what we need.",
            anxious: "I understand anxiety can be challenging. Let's work through this together. Would you like to try a breathing exercise?",
            sad: "I'm here for you. It's okay to feel sad sometimes. Would you like to talk about what's on your mind?",
            overwhelmed: "Feeling overwhelmed is tough. Let's break things down into smaller, manageable steps. You're not alone in this."
        };
        
        moodResult.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                <span style="font-size: 2.5rem;">${emoji}</span>
                <div>
                    <h4 style="margin: 0; color: var(--ai-cyan);">You're feeling ${moodEntry.mood}</h4>
                    <p style="margin: 0; color: rgba(232, 232, 232, 0.7); font-size: 0.9rem;">${timeString}</p>
                </div>
            </div>
            <p style="color: var(--soft-silver); line-height: 1.6;">${responses[mood]}</p>
        `;
        moodResult.classList.add('show');
        
        // Update history display
        displayMoodHistory();
        
        // Scroll to result
        moodResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
});

// Initialize mood history on page load
displayMoodHistory();

// AI Chat Demo Functionality
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');

// AI responses based on keywords
const aiResponses = {
    greetings: [
        "Hello! I'm here to support you. How can I help you today?",
        "Hi there! I'm glad you're here. What's on your mind?",
        "Welcome! I'm your AI companion, ready to listen and support you."
    ],
    anxiety: [
        "I understand anxiety can be overwhelming. Let's try a simple breathing exercise: Inhale for 4 counts, hold for 4, exhale for 4. Repeat this a few times.",
        "Anxiety is tough, but remember - this feeling will pass. Would you like to try a grounding technique? Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste.",
        "It's okay to feel anxious. Let's work through this together. What specific situation is causing you anxiety right now?"
    ],
    sad: [
        "I'm sorry you're feeling sad. Your feelings are valid, and it's okay to not be okay. Would you like to talk about what's making you feel this way?",
        "Sadness is a natural emotion. Remember that you're not alone. Is there something specific that's been weighing on your mind?",
        "I'm here for you. Sometimes just acknowledging our feelings can help. What would make you feel a little better right now?"
    ],
    stress: [
        "Stress can be really challenging. Let's break down what's stressing you into smaller, manageable pieces. What's the biggest stressor right now?",
        "I hear you're feeling stressed. Remember to take things one step at a time. Would you like to try a quick mindfulness exercise?",
        "Stress is your body's response to pressure. Let's identify what we can control and what we can't. What's one small thing you can do right now to help?"
    ],
    default: [
        "I'm listening. Can you tell me more about that?",
        "That sounds important. How does that make you feel?",
        "I understand. What would be most helpful for you right now?",
        "Thank you for sharing that with me. Let's explore this together.",
        "I'm here to support you. What's the next step you'd like to take?"
    ]
};

// Function to detect message intent
function detectIntent(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.match(/\b(hi|hello|hey|greetings)\b/)) {
        return 'greetings';
    } else if (lowerMessage.match(/\b(anxious|anxiety|worried|worry|nervous|panic)\b/)) {
        return 'anxiety';
    } else if (lowerMessage.match(/\b(sad|sadness|depressed|down|unhappy|blue)\b/)) {
        return 'sad';
    } else if (lowerMessage.match(/\b(stress|stressed|overwhelmed|pressure|strain)\b/)) {
        return 'stress';
    }
    return 'default';
}

// Function to get AI response
function getAIResponse(message) {
    const intent = detectIntent(message);
    const responses = aiResponses[intent] || aiResponses.default;
    return responses[Math.floor(Math.random() * responses.length)];
}

// Function to add message to chat
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = isUser ? '<i class="bi bi-person-fill"></i>' : '<i class="bi bi-cpu"></i>';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    const p = document.createElement('p');
    p.textContent = content;
    messageContent.appendChild(p);
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Send message handler
function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Add user message
    addMessage(message, true);
    chatInput.value = '';
    
    // Simulate AI thinking delay
    setTimeout(() => {
        const aiResponse = getAIResponse(message);
        addMessage(aiResponse, false);
    }, 800);
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add some initial welcome messages when page loads
window.addEventListener('load', () => {
    setTimeout(() => {
        if (chatMessages.children.length === 1) {
            addMessage("I'm here to listen and support you. Feel free to share what's on your mind, or try asking about anxiety, stress, or how you're feeling.", false);
        }
    }, 1000);
});

