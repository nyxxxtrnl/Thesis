// ===============================
// Authentication Guard
// ===============================

const isLoggedIn = localStorage.getItem("empathLoggedIn") === "true";

if (!isLoggedIn) {
    window.location.href = "login.html";
}

function updateLiveDateTime() {
    const dateElement = document.getElementById('liveDateTime');
    if (!dateElement) return;

    const now = new Date();
    dateElement.textContent = `${now.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })} | ${now.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    })}`;
}

updateLiveDateTime();
setInterval(updateLiveDateTime, 1000);

// ===============================
// Theme Toggle
// ===============================

const themeToggleBtn = document.getElementById("themeToggleBtn");

function applyTheme(theme) {
    document.body.classList.toggle("dark-theme", theme === "dark");

    if (themeToggleBtn) {
        themeToggleBtn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    }
}

const savedTheme = localStorage.getItem("empathTheme") || "light";
applyTheme(savedTheme);

if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
        const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
        localStorage.setItem("empathTheme", nextTheme);
        applyTheme(nextTheme);
    });
}

// ===============================
// Session Timer
// ===============================

let hours = 0;
let minutes = 0;
let seconds = 0;

function updateTimer() {
    const timer = document.getElementById("timer");

    if (!timer) return;

    seconds++;

    if (seconds === 60) {
        seconds = 0;
        minutes++;
    }

    if (minutes === 60) {
        minutes = 0;
        hours++;
    }

    timer.innerHTML =
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

setInterval(updateTimer, 1000);

// Initialize the timer display immediately when the system opens
const timer = document.getElementById("timer");
if (timer) {
    timer.innerHTML = "00:00:00";
}

// ===============================
// Charts
// ===============================

function resetDashboardDisplay() {
    const dashboardFields = [
        currentEmotionValue,
        confidenceValueDashboard,
        stressLevelValue,
        detectedEmotionValue,
        detectedConfidenceValue,
        detectedStressValue,
        detectedRecommendation,
        liveMood,
        liveConfidence,
        liveCategory,
        liveReminder
    ];

    dashboardFields.forEach(field => {
        if (field) field.textContent = '';
    });

    if (liveInfoNote) liveInfoNote.textContent = 'Point your face toward the camera and wait for the analysis.';
    if (cameraMessage) cameraMessage.textContent = '';
    const recommendationVideoBox = document.getElementById('recommendationVideoBox');
    if (recommendationVideoBox) recommendationVideoBox.style.display = 'none';
}

function initCharts() {
    const emotionChart = document.getElementById('emotionChart');
    const stressChart = document.getElementById('stressChart');
    // Only render charts if we have detection history
    const history = getDetectionHistory();
    if (!history || history.length === 0) {
        // Show placeholder text instead of empty charts
        if (emotionChart && emotionChart.parentElement) {
            emotionChart.parentElement.querySelector('h3').textContent = 'Emotion History (no data yet)';
            emotionChart.style.display = 'none';
        }
        if (stressChart && stressChart.parentElement) {
            stressChart.parentElement.querySelector('h3').textContent = 'Stress Level History (no data yet)';
            stressChart.style.display = 'none';
        }
        // Hide dashboard stats too when no history
        const statsBoxes = document.querySelectorAll('.stats .box');
        statsBoxes.forEach(box => box.classList.add('no-data'));
        resetDashboardDisplay();
        return;
    }

    // Prepare data arrays from history
    const labels = history.map(item => new Date(item.t).toLocaleTimeString());
    const emotionValues = history.map(item => item.emotionLevel || 3);
    const stressValues = history.map(item => item.stressLevelValue || 2);

    if (emotionChart) {
        new Chart(emotionChart.getContext('2d'), {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Emotion',
                    data: emotionValues,
                    borderColor: '#6C4DFF',
                    backgroundColor: 'rgba(108,77,255,.2)',
                    borderWidth: 3,
                    tension: .4,
                    fill: true,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        min: 0,
                        max: 5
                    }
                }
            }
        });
    }

    if (stressChart) {
        new Chart(stressChart.getContext('2d'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Stress',
                    data: stressValues,
                    backgroundColor: '#9BE7A6',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 5
                    }
                }
            }
        });
    }
}

function getDetectionHistory() {
    try {
        const raw = localStorage.getItem('empathDetectHistory');
        if (!raw) return [];
        return JSON.parse(raw) || [];
    } catch (e) {
        return [];
    }
}

function renderSessionSummary() {
    const history = getDetectionHistory();
    const emotionCount = document.getElementById('summaryEmotionCount');
    const averageStress = document.getElementById('summaryAverageStress');
    const recommendationCount = document.getElementById('summaryRecommendationCount');

    if (!emotionCount || !averageStress || !recommendationCount) return;

    emotionCount.textContent = history.length;
    recommendationCount.textContent = history.length;

    if (history.length === 0) {
        averageStress.textContent = 'No data yet';
        return;
    }

    const stressTotal = history.reduce((total, entry) => total + (entry.stressLevelValue || 0), 0);
    const averageStressLevel = stressTotal / history.length;
    averageStress.textContent = averageStressLevel <= 1.75
        ? 'Low'
        : averageStressLevel <= 3.5
            ? 'Medium'
            : 'High';
}

function renderDetectionHistory() {
    const timeline = document.getElementById('detectionHistoryTimeline');
    if (!timeline) return;

    const history = getDetectionHistory().slice().reverse();
    timeline.innerHTML = '';

    if (history.length === 0) {
        const emptyItem = document.createElement('div');
        emptyItem.className = 'timeline-item';
        emptyItem.innerHTML = '<strong>No detections yet</strong><span>Use Live Detection to create your first history entry.</span>';
        timeline.appendChild(emptyItem);
        return;
    }

    history.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'timeline-item';

        const timestamp = new Date(entry.t);
        const dateLabel = timestamp.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        const timeLabel = timestamp.toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit'
        });

        const title = document.createElement('strong');
        title.textContent = `${dateLabel} • ${timeLabel}`;
        const details = document.createElement('span');
        details.textContent = `${entry.emotionLabel || entry.emotion || 'Unknown'} • ${entry.confidence || 0}% confidence • ${entry.stress || 'Unknown'} stress`;
        item.append(title, details);
        timeline.appendChild(item);
    });
}

function saveDetectionResult(result) {
    try {
        const history = getDetectionHistory();
        const entry = {
            t: Date.now(),
            emotion: result.emotion,
            emotionLabel: result.moodLabel,
            emotionLevel: mapMoodToLevel(result.moodLabel),
            confidence: result.confidence,
            stress: result.stress,
            stressLevelValue: mapStressToLevel(result.stress)
        };
        history.push(entry);
        // keep recent 100 entries
        localStorage.setItem('empathDetectHistory', JSON.stringify(history.slice(-100)));
        renderDetectionHistory();
        renderSessionSummary();
    } catch (e) {
        console.error('Failed to save detection history', e);
    }
}

function mapMoodToLevel(label) {
    switch ((label || '').toLowerCase()) {
        case 'happy': return 5;
        case 'calm': return 4;
        case 'neutral': return 3;
        case 'sad': return 2;
        case 'angry': return 1;
        default: return 3;
    }
}

function mapStressToLevel(stress) {
    if (!stress) return 2;
    if (stress.toLowerCase() === 'low') return 1;
    if (stress.toLowerCase() === 'medium') return 3;
    if (stress.toLowerCase() === 'high') return 5;
    return 2;
}

// ===============================
// Camera Access
// ===============================

const heroFaceTrigger = document.getElementById('heroFaceTrigger');
const cameraPlaceholder = document.getElementById('cameraPlaceholder');
const cameraVideo = document.getElementById('cameraVideo');
const cameraMessage = document.getElementById('cameraMessage');
const liveInfoNote = document.getElementById('liveInfoNote');
const currentEmotionValue = document.getElementById('currentEmotionValue');
const confidenceValueDashboard = document.getElementById('confidenceValueDashboard');
const stressLevelValue = document.getElementById('stressLevelValue');
const detectedEmotionValue = document.getElementById('detectedEmotionValue');
const detectedConfidenceValue = document.getElementById('detectedConfidenceValue');
const detectedStressValue = document.getElementById('detectedStressValue');
const detectedRecommendation = document.getElementById('detectedRecommendation');
const liveMood = document.getElementById('liveMood');
const liveConfidence = document.getElementById('liveConfidence');
const liveCategory = document.getElementById('liveCategory');
const liveReminder = document.getElementById('liveReminder');
const detectAgainBtn = document.getElementById('detectAgainBtn');
let cameraStream = null;
let faceApiModelsLoaded = false;
const faceApiModelUrl = 'https://justadudewhohacks.github.io/face-api.js/models';

async function loadFaceApiModels() {
    if (!window.faceapi) return false;
    if (faceApiModelsLoaded) return true;

    try {
        showCameraMessage('Loading expression detection model...');
        await faceapi.nets.tinyFaceDetector.loadFromUri(faceApiModelUrl);
        await faceapi.nets.faceExpressionNet.loadFromUri(faceApiModelUrl);
        faceApiModelsLoaded = true;
        return true;
    } catch (err) {
        console.error('Face API model load failed:', err);
        return false;
    }
}

function mapExpressionResult(label, confidence) {
    const mapping = {
        happy: { emotion: '😊 Happy', stress: 'Low', moodLabel: 'Happy', category: 'Positive', recommendation: 'Keep breathing and stay present.', info: 'Your expression looks happy and relaxed.' },
        neutral: { emotion: '😐 Neutral', stress: 'Low', moodLabel: 'Neutral', category: 'Positive', recommendation: 'Continue staying poised and grounded.', info: 'Your expression looks neutral and balanced.' },
        sad: { emotion: '😔 Sad', stress: 'Medium', moodLabel: 'Sad', category: 'Negative', recommendation: 'Take a break and do something comforting.', info: 'Your expression looks sad. Please be kind to yourself.' },
        angry: { emotion: '😠 Angry', stress: 'High', moodLabel: 'Angry', category: 'Negative', recommendation: 'Pause, breathe, and let your body settle.', info: 'Your expression looks angry or frustrated.' },
        fearful: { emotion: '😧 Fearful', stress: 'High', moodLabel: 'Fearful', category: 'Negative', recommendation: 'Take a deep breath and remind yourself you are safe.', info: 'Your expression looks fearful or tense.' },
        disgusted: { emotion: '😒 Disgusted', stress: 'Medium', moodLabel: 'Disgusted', category: 'Negative', recommendation: 'Try to shift your focus to something calming.', info: 'Your expression looks displeased or uncomfortable.' },
        surprised: { emotion: '😲 Surprised', stress: 'Medium', moodLabel: 'Surprised', category: 'Neutral', recommendation: 'Take a moment to settle and reflect.', info: 'Your expression looks surprised or startled.' }
    };

    const base = mapping[label] || mapping.neutral;
    return { ...base, confidence };
}

async function detectExpressionWithFaceApi() {
    if (!cameraVideo || !window.faceapi || !faceApiModelsLoaded) return null;
    if (cameraVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !cameraVideo.videoWidth) return null;

    try {
        const detection = await faceapi
            .detectSingleFace(cameraVideo, new faceapi.TinyFaceDetectorOptions({
                inputSize: 416,
                scoreThreshold: 0.25
            }))
            .withFaceExpressions();

        if (!detection || !detection.expressions) return null;

        const [topExpression, topScore] = Object.entries(detection.expressions)
            .sort((a, b) => b[1] - a[1])[0];

        return mapExpressionResult(topExpression, Math.round(topScore * 100));
    } catch (err) {
        console.error('Face detection failed:', err);
        return null;
    }
}

function showCameraMessage(message) {
    if (!cameraMessage) return;
    cameraMessage.textContent = message;
}

function updateExpressionDisplay(result) {
    if (currentEmotionValue) currentEmotionValue.textContent = result.emotion;
    if (confidenceValueDashboard) confidenceValueDashboard.textContent = `${result.confidence}%`;
    if (stressLevelValue) stressLevelValue.textContent = result.stress;
    if (detectedEmotionValue) detectedEmotionValue.textContent = result.emotion;
    if (detectedConfidenceValue) detectedConfidenceValue.textContent = `${result.confidence}%`;
    if (detectedStressValue) detectedStressValue.textContent = result.stress;
    if (detectedRecommendation) detectedRecommendation.textContent = `${result.recommendation} (${result.category})`;
    if (liveMood) liveMood.textContent = result.moodLabel;
    if (liveConfidence) liveConfidence.textContent = `${result.confidence}%`;
    if (liveCategory) liveCategory.textContent = result.category;
    if (liveReminder) liveReminder.textContent = result.recommendation;
    updateVideoRecommendation(result.moodLabel);

    const detectedText = `${result.emotion} detected — ${result.info}`;
    if (cameraMessage) showCameraMessage(`${detectedText} (${result.confidence}% confidence)`);
    if (liveInfoNote) liveInfoNote.textContent = `Result: ${detectedText}`;

    // ensure live panel metric cards are visible now
    const panelDetails = document.querySelector('#liveDetectionPanel .panel-details');
    if (panelDetails) {
        const cards = panelDetails.querySelectorAll('.metric-card');
        cards.forEach(c => c.style.display = 'flex');
    }

    // persist and reveal dashboard data when detection occurs
    try {
        saveDetectionResult(result);
        // Reveal dashboard stats
        const statsBoxes = document.querySelectorAll('.stats .box');
        statsBoxes.forEach(box => box.classList.remove('no-data'));
        // Ensure charts re-render with new history
        initCharts();
    } catch (e) {
        // ignore
    }
}

function updateVideoRecommendation(moodLabel) {
    const videoBox = document.getElementById('recommendationVideoBox');
    const video = document.getElementById('recommendationVideo');
    const title = document.getElementById('recommendationVideoTitle');
    if (!videoBox || !video || !title) return;

    const searches = {
        Angry: 'guided breathing exercise for anger',
        Sad: 'gentle self care meditation for sadness',
        Fearful: 'calming grounding exercise for anxiety',
        Disgusted: 'short relaxation exercise',
        Surprised: 'quick calming breathing exercise',
        Happy: 'mindfulness gratitude exercise',
        Neutral: 'short mindfulness meditation'
    };
    const query = searches[moodLabel] || searches.Neutral;
    title.textContent = `${moodLabel || 'Wellbeing'} recommendation video`;
    video.src = `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(query)}`;
    videoBox.style.display = 'block';
}

async function runExpressionDetection() {
    if (!cameraStream) {
        const started = await startCamera();
        if (started) {
            await loadFaceApiModels();
            return runExpressionDetection();
        }
        return;
    }

    if (!faceApiModelsLoaded) {
        const modelsReady = await loadFaceApiModels();
        if (!modelsReady) {
            showCameraMessage('Expression model could not load. Check your internet connection and try again.');
            return;
        }
    }

    if (cameraVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !cameraVideo.videoWidth) {
        await new Promise(resolve => {
            const handleVideoReady = () => {
                cameraVideo.removeEventListener('loadeddata', handleVideoReady);
                resolve();
            };
            cameraVideo.addEventListener('loadeddata', handleVideoReady, { once: true });
            setTimeout(resolve, 2000);
        });
    }

    if (liveInfoNote) liveInfoNote.textContent = 'Detecting expression...';
    showCameraMessage('Analyzing expression...');

    const detections = [];
    for (let sample = 0; sample < 3; sample += 1) {
        const expression = await detectExpressionWithFaceApi();
        if (expression) detections.push(expression);
        if (sample < 2) await new Promise(resolve => setTimeout(resolve, 250));
    }

    if (detections.length === 0) {
        showCameraMessage('No face detected. Center your face and try again.');
        if (liveInfoNote) liveInfoNote.textContent = 'No reliable expression result yet.';
        return;
    }

    const strongestDetection = detections
        .sort((first, second) => second.confidence - first.confidence)[0];
    updateExpressionDisplay(strongestDetection);
}

async function triggerLiveDetection() {
    showPage('live-detection');
    const started = await startCamera();
    if (started) {
        const modelsReady = await loadFaceApiModels();
        if (!modelsReady) return;
        await runExpressionDetection();
    }
}

async function startCamera() {
    if (!isCameraReady()) return false;

    try {
        if (!cameraStream) {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
            cameraVideo.srcObject = cameraStream;
            await cameraVideo.play();
        }

        cameraVideo.style.display = 'block';
        cameraPlaceholder.classList.add('active');
        showCameraMessage('Camera active. Tap again to stop.');
        return true;
    } catch (err) {
        console.error('Camera error:', err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            showCameraMessage('Camera permission denied. Please allow access and try again.');
        } else if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') {
            showCameraMessage('No camera found. Connect a webcam and reload the page.');
        } else {
            showCameraMessage('Unable to access camera. Try another device or browser.');
        }
        return false;
    }
}

function isCameraReady() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showCameraMessage('Camera is not supported by this browser.');
        return false;
    }

    const isSecure = window.isSecureContext || location.protocol === 'https:' || location.hostname === 'localhost';
    if (!isSecure) {
        showCameraMessage('Camera requires HTTPS or localhost. Use a local web server or HTTPS.');
        return false;
    }

    return true;
}

function stopCamera() {
    if (!cameraStream) return;

    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
    cameraVideo.srcObject = null;
    cameraVideo.style.display = 'none';
    cameraPlaceholder.classList.remove('active');
    showCameraMessage('Camera stopped. Click to restart.');
}

if (cameraPlaceholder) {
    cameraPlaceholder.addEventListener('click', () => {
        if (cameraStream) {
            stopCamera();
        } else {
            startCamera();
        }
    });
    cameraPlaceholder.style.cursor = 'pointer';
}

if (heroFaceTrigger) {
    heroFaceTrigger.addEventListener('click', triggerLiveDetection);
    heroFaceTrigger.style.cursor = 'pointer';
}

if (detectAgainBtn) {
    detectAgainBtn.addEventListener('click', runExpressionDetection);
}

function initLivePanel() {
    // hide detailed metric cards until first detection
    const panelDetails = document.querySelector('#liveDetectionPanel .panel-details');
    if (!panelDetails) return;
    const cards = panelDetails.querySelectorAll('.metric-card');
    cards.forEach(c => c.style.display = 'none');
}

document.addEventListener('DOMContentLoaded', initLivePanel);

// ===============================
// Chatbot
// ===============================

const chatInput = document.getElementById("chatInput");
const chatSendBtn = document.getElementById("chatSendBtn");
const chatMessages = document.getElementById("chatMessages");
const chatOptions = document.getElementById("chatOptions");

const chatMenuOptions = [
    { label: "Emotion check", value: "emotion check" },
    { label: "Stress tips", value: "stress tips" },
    { label: "Sleep support", value: "sleep support" },
    { label: "Mindfulness guide", value: "mindfulness guide" }
];

function addChatMessage(text, sender) {
    if (!chatMessages) return;

    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${sender}`;
    bubble.textContent = text;
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    if (window.innerWidth <= 700) {
        setTimeout(() => {
            const chatPanel = document.querySelector('.chat-window');
            if (chatPanel) {
                chatPanel.scrollTop = chatPanel.scrollHeight;
            }
        }, 50);
    }
}

function renderChatOptions() {
    if (!chatOptions) return;
    chatOptions.innerHTML = '';
    chatMenuOptions.forEach(option => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = option.label;
        button.addEventListener('click', () => {
            addChatMessage(option.label, 'user');
            handleChatOption(option.value);
            resetFeedbackTimer();
        });
        chatOptions.appendChild(button);
    });
}

function initializeChatPanel() {
    clearTimeout(feedbackTimer);
    if (chatInput) {
        chatInput.disabled = true;
        chatInput.placeholder = 'Choose one of the options above to start';
    }
    if (chatSendBtn) {
        chatSendBtn.disabled = true;
    }
    renderChatOptions();
}

// Floating FAB chat launcher handler (bind on load to be robust)
function bindChatFab() {
    const fab = document.getElementById('chatFab');
    if (!fab) return;
    // avoid double-binding
    if (fab._bound) return;
    fab._bound = true;
    fab.addEventListener('click', () => {
        if (typeof showPage === 'function') showPage('chatbot-assistant');
        initializeChatPanel();
    });
}

bindChatFab();
document.addEventListener('DOMContentLoaded', bindChatFab);

function handleChatOption(value) {
    if (!chatOptions || !chatSendBtn || !chatInput) return;

    const responses = {
        'emotion check': 'Let’s check your current emotion. Open Live Detection and focus on the camera, then press Detect Again.',
        'stress tips': 'Try a breathing routine: inhale 4 seconds, hold 4 seconds, exhale 6 seconds. Repeat this three times for calm.',
        'sleep support': 'A quiet bedtime routine helps. Dim the lights, avoid screens, and take slow, deep breaths before rest.',
        'mindfulness guide': 'Notice your breathing for 2 minutes. Breathe in, breathe out, and bring your attention back if your mind wanders.'
    };

    // Set chat context and enable user input for focused, system-related follow-up
    chatContext = value;
    addChatMessage(responses[value] || 'I’m here to support you with system-guided options.');
    chatOptions.innerHTML = '';
    if (chatInput) {
        chatInput.disabled = false;
        chatInput.placeholder = `You selected "${value}" — ask related questions or type 'options' to return.`;
    }
    if (chatSendBtn) {
        chatSendBtn.disabled = false;
    }
}

function getBotReply(message) {
    const text = message.toLowerCase();

    // If a chat context is active, prefer context-aware replies and keep conversation focused
    if (chatContext) {
        if (/options|menu|exit|end/.test(text)) {
            chatContext = null;
            renderChatOptions();
            if (chatInput) {
                chatInput.disabled = true;
                chatInput.placeholder = 'Choose one of the options above to start';
            }
            if (chatSendBtn) chatSendBtn.disabled = true;
            return 'Returned to options. Please select a topic.';
        }

        if (chatContext === 'emotion check') {
            if (/(check|detect|start|status|how am i)/.test(text)) {
                return 'To check your emotion, open Live Detection and press Detect Again. The system will analyze your expression.';
            }
            return 'For emotion checks, please ask about checking current emotion or say "options" to see other topics.';
        }

        if (chatContext === 'stress tips') {
            if (/(breath|breathe|relax|calm)/.test(text)) {
                return 'Try this breathing: inhale 4s, hold 4s, exhale 6s. Repeat three times and notice your heartbeat slowing.';
            }
            return 'For stress tips, ask about breathing, quick exercises, or say "options" to change topic.';
        }

        if (chatContext === 'sleep support') {
            return 'Sleep support: create a calm routine, avoid screens before bed, and try progressive muscle relaxation.';
        }

        if (chatContext === 'mindfulness guide') {
            return 'Mindfulness: focus on your breath for two minutes. If your mind wanders, gently bring attention back.';
        }
    }

    if (/(hello|hi|hey|kumusta)/.test(text)) {
        return "Hello! I’m here with you. What’s on your mind today?";
    }

    if (/(stress|overwhelmed|anxious|worried|panic|burnout)/.test(text)) {
        return "That sounds heavy. Try one slow breath in for 4 seconds, hold for 4, and breathe out for 6. If you want, tell me what feels hardest right now.";
    }

    if (/(sad|down|depressed|lonely|empty)/.test(text)) {
        return "I’m sorry you’re feeling that way. Please take a gentle break and talk to someone you trust. Even one small step matters today.";
    }

    if (/(angry|mad|frustrated|irritated)/.test(text)) {
        return "It makes sense to feel that way. Try stepping away for a moment, drinking some water, and taking a few slow breaths before responding.";
    }

    if (/(sleep|insomnia|rest|tired)/.test(text)) {
        return "A calm routine can help. Try dimming the lights, putting your phone away, and taking a few slow breaths before bed.";
    }

    if (/(breath|breathe|breathing|relax|calm)/.test(text)) {
        return "Let’s slow it down together. Breathe in for 4, hold for 4, and breathe out for 6. Repeat this three times.";
    }

    if (/(self-care|care|hobby|music|walk|exercise)/.test(text)) {
        return "A small self-care step can help. You could take a short walk, listen to calming music, or write down one thing you’re grateful for.";
    }

    if (/(help|support|need|suicide|harm|danger)/.test(text)) {
        return "I’m here to support you. If you feel unsafe or think you might hurt yourself, please contact emergency help or a trusted person immediately.";
    }

    if (/(thank|thanks)/.test(text)) {
        return "You’re welcome. I’m glad I could help.";
    }

    if (/(yes|no)/.test(text)) {
        return text.includes("yes")
            ? "Thank you! I’m happy to be helpful."
            : "Thank you for your honesty. I’ll keep improving.";
    }

    if (/(name|who are you|what are you)/.test(text)) {
        return "I’m Empath-AI, your support assistant.";
    }

    return "Thanks for sharing that. Let’s take it one step at a time. Would you like a quick breathing exercise or a small self-care idea?";
}

function sendChatMessage() {
    if (!chatInput || !chatMessages) return;
    const message = chatInput.value.trim();
    if (!message) return;

    addChatMessage(message, "user");
    chatInput.value = "";

    setTimeout(() => {
        addChatMessage(getBotReply(message), "bot");
    }, 500);
}

let feedbackTimer;
let feedbackAsked = false;

function askFeedback() {
    if (!chatMessages || feedbackAsked) return;

    feedbackAsked = true;
    addChatMessage("ARE MY CHATBOT IS HELPFUL? TYPE YES OR NO", "bot");
}

function resetFeedbackTimer() {
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(askFeedback, 30000);
}

if (chatSendBtn) {
    chatSendBtn.addEventListener("click", () => {
        sendChatMessage();
        resetFeedbackTimer();
    });
}

if (chatInput) {
    chatInput.addEventListener("input", resetFeedbackTimer);

    chatInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            sendChatMessage();
            resetFeedbackTimer();
        }
    });
}

initializeChatPanel();

// ===============================
// Logout
// ===============================

const profileLogoutBtn = document.getElementById("profileLogoutBtn");
const editProfileBtn = document.getElementById("editProfileBtn");
const profileNameInput = document.getElementById("profileNameInput");
const profileEmailInput = document.getElementById("profileEmailInput");
const profileGenderInput = document.getElementById("profileGenderInput");
const profileBirthdateInput = document.getElementById("profileBirthdateInput");
const profileAgeInput = document.getElementById("profileAgeInput");
const profileAddressInput = document.getElementById("profileAddressInput");
const profileContactInput = document.getElementById("profileContactInput");
const profilePhoto = document.getElementById("profilePhoto");
const profilePhotoInput = document.getElementById("profilePhotoInput");
const editPhotoBtn = document.getElementById("editPhotoBtn");
const saveProfileBtn = document.getElementById("saveProfileBtn");

let profileEditMode = false;

function setProfileEditMode(enabled) {
    profileEditMode = enabled;
    const editableFields = [
        profileNameInput,
        profileEmailInput,
        profileGenderInput,
        profileBirthdateInput,
        profileAgeInput,
        profileAddressInput,
        profileContactInput
    ];

    editableFields.forEach(field => {
        if (!field) return;
        field.disabled = !enabled;
    });

    if (saveProfileBtn) {
        saveProfileBtn.disabled = !enabled;
        saveProfileBtn.style.display = enabled ? 'inline-flex' : 'none';
    }
    if (editPhotoBtn) {
        editPhotoBtn.style.display = enabled ? 'inline-flex' : 'none';
    }
    if (editProfileBtn) editProfileBtn.textContent = enabled ? 'Cancel' : 'Edit Profile';
}

if (editProfileBtn) {
    editProfileBtn.addEventListener('click', () => {
        if (profileEditMode) {
            resetProfileFields();
        }
        setProfileEditMode(!profileEditMode);
    });
}

if (profileLogoutBtn) {
    profileLogoutBtn.addEventListener("click", () => {
        localStorage.removeItem("empathLoggedIn");
        window.location.href = "login.html";
    });
}

let savedUser = null;
let savedProfile = {};

try {
    savedUser = JSON.parse(localStorage.getItem("empathUser")) || null;
    savedProfile = JSON.parse(localStorage.getItem("empathProfile")) || {};
} catch (error) {
    console.error('Unable to load saved profile data:', error);
}

function collectProfileData() {
    return {
        email: profileEmailInput?.value.trim() || savedUser?.email || '',
        fullname: profileNameInput?.value.trim() || savedUser?.fullname || '',
        photo: profilePhoto?.src || savedProfile.photo || '',
        gender: profileGenderInput?.value || '',
        birthdate: profileBirthdateInput?.value || '',
        age: profileAgeInput?.value || '',
        address: profileAddressInput?.value || '',
        contact: profileContactInput?.value || ''
    };
}

async function syncProfileToBackend(profile) {
    if (!profile.email) return;

    try {
        await fetch('/api/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profile)
        });
    } catch (error) {
        console.warn('Backend unavailable; profile remains saved locally.', error);
    }
}

async function loadProfileFromBackend() {
    if (!savedUser?.email) return;

    try {
        const response = await fetch(`/api/profile?email=${encodeURIComponent(savedUser.email)}`);
        if (!response.ok) return;
        const data = await response.json();
        if (!data.profile) return;

        savedProfile = { ...savedProfile, ...data.profile };
        localStorage.setItem('empathProfile', JSON.stringify(savedProfile));
        loadSavedProfileFields();
    } catch (error) {
        console.warn('Backend unavailable; using locally saved profile.', error);
    }
}

function persistProfileData() {
    savedProfile = collectProfileData();
    localStorage.setItem("empathProfile", JSON.stringify(savedProfile));

    if (savedUser) {
        savedUser = {
            ...savedUser,
            fullname: profileNameInput?.value.trim() || savedUser.fullname,
            email: profileEmailInput?.value.trim() || savedUser.email
        };
        localStorage.setItem("empathUser", JSON.stringify(savedUser));
    }

    void syncProfileToBackend(savedProfile);
}

function loadSavedProfileFields() {
    if (savedUser) {
        if (profileNameInput) profileNameInput.value = savedUser.fullname || 'User';
        if (profileEmailInput) profileEmailInput.value = savedUser.email || 'user@example.com';
    }
    if (savedProfile.gender && profileGenderInput) profileGenderInput.value = savedProfile.gender;
    if (savedProfile.birthdate && profileBirthdateInput) profileBirthdateInput.value = savedProfile.birthdate;
    if (savedProfile.age && profileAgeInput) profileAgeInput.value = savedProfile.age;
    if (savedProfile.address && profileAddressInput) profileAddressInput.value = savedProfile.address;
    if (savedProfile.contact && profileContactInput) profileContactInput.value = savedProfile.contact;
    if (savedProfile.photo && profilePhoto) profilePhoto.src = savedProfile.photo;
}

function resetProfileFields() {
    if (savedUser) {
        if (profileNameInput) profileNameInput.value = savedUser.fullname || 'User';
        if (profileEmailInput) profileEmailInput.value = savedUser.email || 'user@example.com';
    }
    if (profileGenderInput) profileGenderInput.value = savedProfile.gender || '';
    if (profileBirthdateInput) profileBirthdateInput.value = savedProfile.birthdate || '';
    if (profileAgeInput) profileAgeInput.value = savedProfile.age || '';
    if (profileAddressInput) profileAddressInput.value = savedProfile.address || '';
    if (profileContactInput) profileContactInput.value = savedProfile.contact || '';
}

loadSavedProfileFields();
void loadProfileFromBackend();
setProfileEditMode(false);

if (editPhotoBtn && profilePhotoInput) {
    editPhotoBtn.addEventListener("click", () => {
        profilePhotoInput.click();
    });
}

if (profilePhotoInput) {
    profilePhotoInput.addEventListener("change", () => {
        const file = profilePhotoInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                profilePhoto.src = reader.result;
                persistProfileData();
            };
            reader.readAsDataURL(file);
        }
    });
}

if (saveProfileBtn) {
    saveProfileBtn.addEventListener("click", () => {
        persistProfileData();
        alert("Profile updated successfully.");

        setProfileEditMode(false);
    });
}

// ===============================
// Sidebar Navigation
// ===============================

const menuItems = document.querySelectorAll("aside ul li");
const pages = document.querySelectorAll('.page');
const headerTitle = document.querySelector('header h1');
const headerText = document.querySelector('header p');

function getLoggedInUserName() {
    try {
        const user = JSON.parse(localStorage.getItem('empathUser'));
        return user?.fullname?.trim() || 'User';
    } catch (error) {
        return 'User';
    }
}

function updateDashboardGreeting() {
    const greeting = document.getElementById('dashboardGreeting');
    if (greeting) greeting.textContent = `Welcome back, ${getLoggedInUserName()}!`;
}

const pageLabels = {
    dashboard: { title: 'Dashboard', text: '' },
    'live-detection': { title: 'Live Detection', text: 'Real-time emotion monitoring is active.' },
    'stress-management': { title: 'Stress Management', text: 'Support tools for your current mood.' },
    'chatbot-assistant': { title: 'Chat with EMI', text: 'EMI is ready to help — choose a topic.' },
    resources: { title: 'Resources', text: 'Helpful content for self-care and awareness.' },
    history: { title: 'History', text: 'See your recent progress and activity.' },
    profile: { title: 'Profile', text: 'View your account information and logout.' },
    settings: { title: 'Settings', text: 'Personalize your app experience.' }
};

function showPage(targetPage) {
    // map data-page keys to page element ids
    const pageMap = {
        dashboard: 'dashboardPanel',
        'live-detection': 'liveDetectionPanel',
        'stress-management': 'stressPanel',
        'chatbot-assistant': 'chatbotPanel',
        resources: 'resourcesPanel',
        history: 'historyPanel',
        profile: 'profilePanel',
        settings: 'settingsPanel'
    };

    const targetId = pageMap[targetPage] || 'dashboardPanel';

    menuItems.forEach(item => item.classList.toggle('active', item.dataset.page === targetPage));

    pages.forEach(page => page.classList.toggle('active', page.id === targetId));

    const label = pageLabels[targetPage] || pageLabels.dashboard;
    if (headerTitle && label) headerTitle.innerHTML = label.title;
    if (headerText && label) {
        headerText.textContent = targetPage === 'dashboard'
            ? `Welcome back, ${getLoggedInUserName()}!`
            : label.text;
    }
    updateDashboardGreeting();
    if (targetPage === 'history') renderDetectionHistory();
}

menuItems.forEach(item => {
    const key = item.dataset.page || 'dashboard';
    item.addEventListener('click', function () {
        showPage(key);
    });
});

renderDetectionHistory();
renderSessionSummary();
updateDashboardGreeting();

// ===============================
// View Activities Button
// ===============================

const activityBtn = document.querySelector(".recommendation button");

if (activityBtn) {
    activityBtn.addEventListener("click", () => {
        showPage('stress-management');
    });
}

// Initialize charts after DOM is ready and elements are bound
document.addEventListener('DOMContentLoaded', () => {
    resetDashboardDisplay();
    try { initCharts(); } catch (e) { console.warn('initCharts failed', e); }
});