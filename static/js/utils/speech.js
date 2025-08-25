// Speech synthesis utilities
let speechSynthesis = window.speechSynthesis;
let currentUtterance = null;

async function speakText(text, language = 'en') {
    return new Promise((resolve, reject) => {
        if (!speechSynthesis) {
            reject(new Error('Text-to-speech not supported in this browser'));
            return;
        }
        
        // Stop any current speech
        if (currentUtterance) {
            speechSynthesis.cancel();
        }
        
        // Create new utterance
        currentUtterance = new SpeechSynthesisUtterance(text);
        
        // Set language
        currentUtterance.lang = getLanguageCode(language);
        
        // Set voice properties
        currentUtterance.rate = 0.8;
        currentUtterance.pitch = 1.0;
        currentUtterance.volume = 1.0;
        
        // Find appropriate voice
        const voices = speechSynthesis.getVoices();
        const preferredVoice = findBestVoice(voices, language);
        if (preferredVoice) {
            currentUtterance.voice = preferredVoice;
        }
        
        // Event handlers
        currentUtterance.onend = () => {
            currentUtterance = null;
            resolve();
        };
        
        currentUtterance.onerror = (event) => {
            currentUtterance = null;
            reject(new Error(`Speech synthesis error: ${event.error}`));
        };
        
        // Start speaking
        speechSynthesis.speak(currentUtterance);
    });
}

function stopSpeaking() {
    if (speechSynthesis && currentUtterance) {
        speechSynthesis.cancel();
        currentUtterance = null;
    }
}

function isSpeaking() {
    return speechSynthesis && speechSynthesis.speaking;
}

function getLanguageCode(language) {
    const languageCodes = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'es': 'es-ES',
        'fr': 'fr-FR',
        'te': 'te-IN',
        'ta': 'ta-IN'
    };
    
    return languageCodes[language] || 'en-US';
}

function findBestVoice(voices, language) {
    const languageCode = getLanguageCode(language);
    
    // First, try to find exact match
    let voice = voices.find(v => v.lang === languageCode);
    
    // If not found, try language without region
    if (!voice) {
        const baseLang = languageCode.split('-')[0];
        voice = voices.find(v => v.lang.startsWith(baseLang));
    }
    
    // If still not found, try to find any voice that contains the language
    if (!voice) {
        voice = voices.find(v => v.lang.toLowerCase().includes(language));
    }
    
    // Prefer local voices over remote ones
    if (voice) {
        const localVoice = voices.find(v => 
            v.lang === voice.lang && v.localService === true
        );
        return localVoice || voice;
    }
    
    return null;
}

// Initialize voices (some browsers load them asynchronously)
function initializeVoices() {
    return new Promise((resolve) => {
        const voices = speechSynthesis.getVoices();
        if (voices.length > 0) {
            resolve(voices);
        } else {
            speechSynthesis.onvoiceschanged = () => {
                resolve(speechSynthesis.getVoices());
            };
        }
    });
}

// Speech recognition utilities (for future use)
let speechRecognition = null;

function initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window) {
        speechRecognition = new webkitSpeechRecognition();
    } else if ('SpeechRecognition' in window) {
        speechRecognition = new SpeechRecognition();
    }
    
    if (speechRecognition) {
        speechRecognition.continuous = false;
        speechRecognition.interimResults = false;
        speechRecognition.maxAlternatives = 1;
    }
    
    return speechRecognition !== null;
}

async function startVoiceInput(language = 'en') {
    return new Promise((resolve, reject) => {
        if (!speechRecognition) {
            reject(new Error('Speech recognition not supported'));
            return;
        }
        
        speechRecognition.lang = getLanguageCode(language);
        
        speechRecognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            resolve(transcript);
        };
        
        speechRecognition.onerror = (event) => {
            reject(new Error(`Speech recognition error: ${event.error}`));
        };
        
        speechRecognition.start();
    });
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initializeVoices();
    initializeSpeechRecognition();
});

// Export functions
window.speakText = speakText;
window.stopSpeaking = stopSpeaking;
window.isSpeaking = isSpeaking;
window.startVoiceInput = startVoiceInput;
