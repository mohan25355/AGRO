// Main application logic
let currentLanguage = 'en';
let currentPage = 'upload';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    showPage('upload');
    
    // Language selector event
    document.getElementById('languageSelect').addEventListener('change', function() {
        currentLanguage = this.value;
        translatePage();
    });
});

function initializeApp() {
    // Initialize components
    initImageUpload();
    initDashboard();
    initCommunity();
    
    // Set active navigation
    updateNavigation();
}

function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(page => {
        page.classList.add('hidden');
    });
    
    // Show selected page
    document.getElementById(pageId + 'Page').classList.remove('hidden');
    currentPage = pageId;
    
    // Update navigation
    updateNavigation();
    
    // Load page-specific data
    switch(pageId) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'community':
            loadCommunityPosts();
            break;
    }
}

function updateNavigation() {
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active class to current page button
    const pageMap = {
        'upload': 0,
        'dashboard': 1,
        'community': 2
    };
    
    const navButtons = document.querySelectorAll('.nav-btn');
    if (navButtons[pageMap[currentPage]]) {
        navButtons[pageMap[currentPage]].classList.add('active');
    }
}

function showLoading() {
    document.getElementById('loadingModal').classList.remove('hidden');
    document.getElementById('loadingModal').classList.add('flex');
}

function hideLoading() {
    document.getElementById('loadingModal').classList.add('hidden');
    document.getElementById('loadingModal').classList.remove('flex');
}

function showError(message) {
    // Create error notification
    const errorDiv = document.createElement('div');
    errorDiv.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
    errorDiv.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(errorDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

function showSuccess(message) {
    // Create success notification
    const successDiv = document.createElement('div');
    successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
    successDiv.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-check-circle mr-2"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(successDiv);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.remove();
        }
    }, 3000);
}

async function translatePage() {
    // Get all translatable elements
    const translatableElements = document.querySelectorAll('[data-translate]');
    
    for (const element of translatableElements) {
        const originalText = element.getAttribute('data-original') || element.textContent;
        element.setAttribute('data-original', originalText);
        
        if (currentLanguage !== 'en') {
            try {
                const translatedText = await translateText(originalText, currentLanguage);
                element.textContent = translatedText;
            } catch (error) {
                console.error('Translation failed:', error);
            }
        } else {
            element.textContent = originalText;
        }
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

function formatConfidence(confidence) {
    return Math.round(confidence * 100);
}

function getHealthScoreColor(score) {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
}

function getHealthScoreBarColor(score) {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
}

// Export functions for global use
window.showPage = showPage;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.showError = showError;
window.showSuccess = showSuccess;
window.formatDate = formatDate;
window.formatConfidence = formatConfidence;
window.getHealthScoreColor = getHealthScoreColor;
window.getHealthScoreBarColor = getHealthScoreBarColor;
