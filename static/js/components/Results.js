// Results Component
let currentResult = null;

function showResults(result) {
    currentResult = result;
    renderResults();
}

function renderResults() {
    if (!currentResult) return;

    const component = document.getElementById('resultsComponent');
    const confidencePercent = formatConfidence(currentResult.confidence);
    const healthScoreColor = getHealthScoreColor(currentResult.health_score);
    const healthBarColor = getHealthScoreBarColor(currentResult.health_score);

    component.innerHTML = `
        <div class="max-w-6xl mx-auto">
            <!-- Back Button -->
            <div class="mb-6">
                <button onclick="showPage('upload')" class="flex items-center text-green-600 hover:text-green-700 transition-colors">
                    <i class="fas fa-arrow-left mr-2"></i>
                    <span data-translate>Back to Upload</span>
                </button>
            </div>

            <!-- Main Result Card -->
            <div class="disease-card rounded-lg shadow-lg p-8 mb-8 result-appear">
                <div class="grid md:grid-cols-2 gap-8">
                    <!-- Disease Information -->
                    <div>
                        <!-- Crop Type -->
                        ${currentResult.crop_type ? 
                        '<div class="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">' +
                            '<div class="flex items-center">' +
                                '<i class="fas fa-leaf text-2xl text-green-600 mr-3"></i>' +
                                '<div>' +
                                    '<p class="text-sm text-green-600 font-medium" data-translate>Identified Crop</p>' +
                                    '<p class="text-lg font-bold text-green-800" data-translate>' + currentResult.crop_type + '</p>' +
                                '</div>' +
                            '</div>' +
                        '</div>' : ''}
                        
                        <div class="flex items-center mb-4">
                            <i class="fas fa-bug text-3xl text-red-500 mr-4"></i>
                            <div>
                                <h2 class="text-2xl font-bold text-gray-800" data-translate>${currentResult.disease}</h2>
                                <p class="text-gray-600" data-translate>Detected Disease</p>
                            </div>
                        </div>
                        
                        <div class="mb-6">
                            <p class="text-gray-700 leading-relaxed" data-translate>${currentResult.description || 'This disease affects crop leaves and can impact yield if not treated properly.'}</p>
                        </div>

                        <!-- Confidence Score -->
                        <div class="bg-gray-50 rounded-lg p-4 mb-4">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-gray-700 font-medium" data-translate>Confidence Level</span>
                                <span class="text-2xl font-bold text-green-600">${confidencePercent}%</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-3">
                                <div class="bg-green-500 h-3 rounded-full transition-all duration-700" style="width: ${confidencePercent}%"></div>
                            </div>
                        </div>

                        <!-- Health Score -->
                        <div class="bg-gray-50 rounded-lg p-4">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-gray-700 font-medium" data-translate>Plant Health Score</span>
                                <span class="text-2xl font-bold ${healthScoreColor}">${currentResult.health_score}%</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-3">
                                <div class="${healthBarColor} h-3 rounded-full health-score-bar" style="width: ${currentResult.health_score}%"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Image Preview -->
                    <div class="flex flex-col items-center">
                        <img id="resultImage" src="${document.getElementById('previewImage').src}" 
                             alt="Analyzed Crop" class="max-w-full max-h-64 rounded-lg shadow-md mb-4">
                        
                        <!-- Action Buttons -->
                        <div class="flex space-x-3">
                            <button onclick="speakResult()" class="speech-button bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                <i class="fas fa-volume-up mr-2"></i>
                                <span data-translate>Read Aloud</span>
                            </button>
                            <button onclick="shareResult()" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                                <i class="fas fa-share mr-2"></i>
                                <span data-translate>Share</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Treatment Recommendations -->
            <div class="grid md:grid-cols-2 gap-8">
                <!-- Remedies -->
                <div class="bg-white rounded-lg shadow-lg p-6">
                    <div class="flex items-center mb-6">
                        <i class="fas fa-medicine-bottle text-2xl text-green-600 mr-3"></i>
                        <h3 class="text-xl font-bold text-gray-800" data-translate>Treatment Remedies</h3>
                    </div>
                    
                    <div class="space-y-4">
                        ${currentResult.remedies.map((remedy, index) => `
                            <div class="remedy-item p-4 rounded-lg">
                                <div class="flex items-start">
                                    <span class="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">${index + 1}</span>
                                    <p class="text-gray-700" data-translate>${remedy}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Preventive Tips -->
                <div class="bg-white rounded-lg shadow-lg p-6">
                    <div class="flex items-center mb-6">
                        <i class="fas fa-shield-alt text-2xl text-blue-600 mr-3"></i>
                        <h3 class="text-xl font-bold text-gray-800" data-translate>Preventive Measures</h3>
                    </div>
                    
                    <div class="space-y-4">
                        ${currentResult.preventive_tips.map((tip, index) => `
                            <div class="preventive-item p-4 rounded-lg">
                                <div class="flex items-start">
                                    <span class="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">${index + 1}</span>
                                    <p class="text-gray-700" data-translate>${tip}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <!-- Action Panel -->
            <div class="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
                <div class="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div class="mb-4 md:mb-0">
                        <h4 class="text-lg font-semibold text-green-800 mb-2" data-translate>Need More Help?</h4>
                        <p class="text-green-700" data-translate>Connect with our community or consult agricultural experts</p>
                    </div>
                    <div class="flex space-x-3">
                        <button onclick="showPage('community')" class="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors">
                            <i class="fas fa-users mr-2"></i>
                            <span data-translate>Join Community</span>
                        </button>
                        <button onclick="showPage('upload')" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            <i class="fas fa-camera mr-2"></i>
                            <span data-translate>Scan Another</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Translate if not in English
    if (window.getCurrentLanguage && window.getCurrentLanguage() !== 'en') {
        if (window.translatePage) {
            window.translatePage();
        }
    }
}

async function speakResult() {
    if (!currentResult) return;

    const textToSpeak = `
        ${currentResult.crop_type ? `Identified crop: ${currentResult.crop_type}. ` : ''}
        Disease detected: ${currentResult.disease}.
        Confidence level: ${formatConfidence(currentResult.confidence)} percent.
        Plant health score: ${currentResult.health_score} percent.
        Recommended treatments: ${currentResult.remedies.join('. ')}.
        Preventive measures: ${currentResult.preventive_tips.join('. ')}.
    `;

    try {
        const lang = window.getCurrentLanguage ? window.getCurrentLanguage() : 'en';
        await speakText(textToSpeak, lang);
    } catch (error) {
        showError('Text-to-speech failed: ' + error.message);
    }
}

function shareResult() {
    if (!currentResult) return;

    const shareText = `CropDoc Analysis Result:
Disease: ${currentResult.disease}
Confidence: ${formatConfidence(currentResult.confidence)}%
Health Score: ${currentResult.health_score}%
#CropDoc #AgricultureTech #SmartFarming`;

    if (navigator.share) {
        navigator.share({
            title: 'CropDoc Analysis Result',
            text: shareText,
            url: window.location.href
        }).catch(error => {
            console.log('Error sharing:', error);
            fallbackShare(shareText);
        });
    } else {
        fallbackShare(shareText);
    }
}

function fallbackShare(text) {
    // Copy to clipboard as fallback
    navigator.clipboard.writeText(text).then(() => {
        showSuccess('Result copied to clipboard!');
    }).catch(() => {
        showError('Unable to share result');
    });
}

// Export functions
window.showResults = showResults;
window.speakResult = speakResult;
window.shareResult = shareResult;
