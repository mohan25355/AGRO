// Translation utilities
const translations = {};

async function translateText(text, targetLanguage) {
    if (targetLanguage === 'en') {
        return text;
    }
    
    // Check cache first
    const cacheKey = `${text}_${targetLanguage}`;
    if (translations[cacheKey]) {
        return translations[cacheKey];
    }
    
    try {
        const response = await fetch('/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: text,
                target_language: targetLanguage
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Cache the translation
            translations[cacheKey] = result.translated_text;
            return result.translated_text;
        } else {
            throw new Error(result.error || 'Translation failed');
        }
    } catch (error) {
        console.error('Translation error:', error);
        // Return original text as fallback
        return text;
    }
}

// Language names mapping
const languageNames = {
    'en': 'English',
    'hi': 'हिंदी',
    'es': 'Español', 
    'fr': 'Français',
    'te': 'తెలుగు',
    'ta': 'தமிழ்'
};

function getLanguageName(code) {
    return languageNames[code] || code;
}

// Initialize current language
let currentLanguage = 'en';

// Function to set current language
function setCurrentLanguage(lang) {
    currentLanguage = lang;
}

// Function to get current language
function getCurrentLanguage() {
    return currentLanguage;
}

// Common translations for quick access
const commonTranslations = {
    'en': {
        'Upload Crop Image': 'Upload Crop Image',
        'Analyze Crop': 'Analyze Crop',
        'Disease': 'Disease',
        'Confidence': 'Confidence',
        'Health Score': 'Health Score',
        'Remedies': 'Remedies',
        'Preventive Tips': 'Preventive Tips'
    },
    'hi': {
        'Upload Crop Image': 'फसल की तस्वीर अपलोड करें',
        'Analyze Crop': 'फसल का विश्लेषण करें',
        'Disease': 'रोग',
        'Confidence': 'विश्वास',
        'Health Score': 'स्वास्थ्य स्कोर',
        'Remedies': 'उपचार',
        'Preventive Tips': 'रोकथाम के उपाय'
    },
    'es': {
        'Upload Crop Image': 'Subir Imagen del Cultivo',
        'Analyze Crop': 'Analizar Cultivo',
        'Disease': 'Enfermedad',
        'Confidence': 'Confianza',
        'Health Score': 'Puntuación de Salud',
        'Remedies': 'Remedios',
        'Preventive Tips': 'Consejos Preventivos'
    }
};

function getCommonTranslation(text, language) {
    if (commonTranslations[language] && commonTranslations[language][text]) {
        return commonTranslations[language][text];
    }
    return text; // Return original text if no translation found
}

// Function to translate entire page
async function translatePage() {
    const elementsToTranslate = document.querySelectorAll('[data-translate]');
    
    for (let element of elementsToTranslate) {
        const originalText = element.textContent || element.innerText;
        if (originalText.trim()) {
            try {
                // First check common translations
                const commonTranslation = getCommonTranslation(originalText, currentLanguage);
                if (commonTranslation !== originalText) {
                    element.textContent = commonTranslation;
                } else if (currentLanguage !== 'en') {
                    // Use Google Translate API if available
                    const response = await fetch('/translate', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            text: originalText,
                            target_language: currentLanguage
                        })
                    });
                    
                    if (response.ok) {
                        const result = await response.json();
                        element.textContent = result.translated_text;
                    }
                }
            } catch (error) {
                console.log('Translation error:', error);
            }
        }
    }
}

// Export functions for global access
window.getCommonTranslation = getCommonTranslation;
window.getLanguageName = getLanguageName;
window.setCurrentLanguage = setCurrentLanguage;
window.getCurrentLanguage = getCurrentLanguage;
window.translatePage = translatePage;
window.currentLanguage = currentLanguage;guage][text];
    }
    return null;
}

// Export functions
window.translateText = translateText;
window.getLanguageName = getLanguageName;
window.getCommonTranslation = getCommonTranslation;
