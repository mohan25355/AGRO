// Dashboard Component
let dashboardData = null;

function initDashboard() {
    renderDashboard();
}

function renderDashboard() {
    const component = document.getElementById('dashboardComponent');
    component.innerHTML = `
        <div class="max-w-6xl mx-auto">
            <div class="mb-8">
                <h2 class="text-3xl font-bold text-gray-800 mb-2" data-translate>Disease Analytics Dashboard</h2>
                <p class="text-gray-600" data-translate>Monitor crop disease trends and analysis statistics</p>
            </div>

            <!-- Loading State -->
            <div id="dashboardLoading" class="space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="loading-skeleton h-32 rounded-lg"></div>
                    <div class="loading-skeleton h-32 rounded-lg"></div>
                    <div class="loading-skeleton h-32 rounded-lg"></div>
                </div>
                <div class="loading-skeleton h-64 rounded-lg"></div>
                <div class="loading-skeleton h-48 rounded-lg"></div>
            </div>

            <!-- Dashboard Content -->
            <div id="dashboardContent" class="hidden">
                <!-- Stats Cards -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div class="stat-card bg-white rounded-lg shadow-lg p-6">
                        <div class="flex items-center">
                            <div class="bg-blue-100 p-3 rounded-lg">
                                <i class="fas fa-search text-2xl text-blue-600"></i>
                            </div>
                            <div class="ml-4">
                                <p class="text-gray-600 text-sm" data-translate>Total Analyses</p>
                                <p id="totalAnalyses" class="text-2xl font-bold text-gray-800">0</p>
                            </div>
                        </div>
                    </div>

                    <div class="stat-card bg-white rounded-lg shadow-lg p-6">
                        <div class="flex items-center">
                            <div class="bg-red-100 p-3 rounded-lg">
                                <i class="fas fa-bug text-2xl text-red-600"></i>
                            </div>
                            <div class="ml-4">
                                <p class="text-gray-600 text-sm" data-translate>Diseases Detected</p>
                                <p id="uniqueDiseases" class="text-2xl font-bold text-gray-800">0</p>
                            </div>
                        </div>
                    </div>

                    <div class="stat-card bg-white rounded-lg shadow-lg p-6">
                        <div class="flex items-center">
                            <div class="bg-green-100 p-3 rounded-lg">
                                <i class="fas fa-leaf text-2xl text-green-600"></i>
                            </div>
                            <div class="ml-4">
                                <p class="text-gray-600 text-sm" data-translate>Avg Health Score</p>
                                <p id="avgHealthScore" class="text-2xl font-bold text-gray-800">0%</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Disease Distribution Chart -->
                <div class="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h3 class="text-xl font-bold text-gray-800 mb-6" data-translate>Disease Distribution</h3>
                    <div class="chart-container">
                        <canvas id="diseaseChart" width="800" height="400"></canvas>
                    </div>
                </div>

                <!-- Recent Analyses -->
                <div class="bg-white rounded-lg shadow-lg p-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-6" data-translate>Recent Analyses</h3>
                    <div id="recentAnalyses" class="space-y-4">
                        <!-- Recent analyses will be populated here -->
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function loadDashboardData() {
    try {
        // Show loading state
        document.getElementById('dashboardLoading').classList.remove('hidden');
        document.getElementById('dashboardContent').classList.add('hidden');

        const response = await fetch('/dashboard/stats');
        const data = await response.json();

        if (response.ok) {
            dashboardData = data;
            populateDashboard();
        } else {
            throw new Error(data.error || 'Failed to load dashboard data');
        }
    } catch (error) {
        showError('Failed to load dashboard: ' + error.message);
        // Show empty state
        populateEmptyDashboard();
    }
}

function populateDashboard() {
    if (!dashboardData) {
        populateEmptyDashboard();
        return;
    }

    // Hide loading and show content
    document.getElementById('dashboardLoading').classList.add('hidden');
    document.getElementById('dashboardContent').classList.remove('hidden');

    // Update stats
    document.getElementById('totalAnalyses').textContent = dashboardData.total_predictions;
    document.getElementById('uniqueDiseases').textContent = Object.keys(dashboardData.disease_distribution).length;
    
    // Calculate average health score
    let totalHealthScore = 0;
    let count = 0;
    dashboardData.recent_predictions.forEach(pred => {
        if (pred.result && pred.result.health_score) {
            totalHealthScore += pred.result.health_score;
            count++;
        }
    });
    const avgHealthScore = count > 0 ? Math.round(totalHealthScore / count) : 0;
    document.getElementById('avgHealthScore').textContent = avgHealthScore + '%';

    // Create disease distribution chart
    createDiseaseChart();

    // Populate recent analyses
    populateRecentAnalyses();

    // Translate if needed
    if (currentLanguage !== 'en') {
        translatePage();
    }
}

function populateEmptyDashboard() {
    // Hide loading and show content
    document.getElementById('dashboardLoading').classList.add('hidden');
    document.getElementById('dashboardContent').classList.remove('hidden');

    // Show empty state
    document.getElementById('totalAnalyses').textContent = '0';
    document.getElementById('uniqueDiseases').textContent = '0';
    document.getElementById('avgHealthScore').textContent = '0%';

    // Empty chart
    const canvas = document.getElementById('diseaseChart');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#6b7280';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No data available yet', canvas.width / 2, canvas.height / 2);

    // Empty recent analyses
    document.getElementById('recentAnalyses').innerHTML = `
        <div class="text-center py-8 text-gray-500">
            <i class="fas fa-chart-bar text-4xl mb-4"></i>
            <p data-translate>No analyses performed yet</p>
            <p class="text-sm mt-2" data-translate>Start by scanning some crop images to see analytics here</p>
        </div>
    `;
}

function createDiseaseChart() {
    if (!dashboardData || !dashboardData.disease_distribution) return;

    const canvas = document.getElementById('diseaseChart');
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const diseases = Object.keys(dashboardData.disease_distribution);
    const counts = Object.values(dashboardData.disease_distribution);
    
    if (diseases.length === 0) {
        ctx.fillStyle = '#6b7280';
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No disease data available', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Simple bar chart
    const maxCount = Math.max(...counts);
    const barWidth = Math.min(60, (canvas.width - 100) / diseases.length);
    const chartHeight = canvas.height - 100;
    const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

    diseases.forEach((disease, index) => {
        const count = counts[index];
        const barHeight = (count / maxCount) * chartHeight;
        const x = 50 + index * (barWidth + 10);
        const y = canvas.height - 50 - barHeight;
        
        // Draw bar
        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Draw count on top of bar
        ctx.fillStyle = '#374151';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(count.toString(), x + barWidth / 2, y - 5);
        
        // Draw disease name (rotated)
        ctx.save();
        ctx.translate(x + barWidth / 2, canvas.height - 10);
        ctx.rotate(-Math.PI / 4);
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(disease.length > 15 ? disease.substring(0, 15) + '...' : disease, 0, 0);
        ctx.restore();
    });
}

function populateRecentAnalyses() {
    if (!dashboardData || !dashboardData.recent_predictions) {
        document.getElementById('recentAnalyses').innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <p data-translate>No recent analyses found</p>
            </div>
        `;
        return;
    }

    const recentAnalyses = dashboardData.recent_predictions.slice(0, 5);
    const html = recentAnalyses.map(analysis => {
        const result = analysis.result;
        const healthColor = getHealthScoreColor(result.health_score);
        
        return `
            <div class="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                        <div class="bg-red-100 p-2 rounded-lg">
                            <i class="fas fa-bug text-red-600"></i>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-800" data-translate>${result.disease}</h4>
                            <p class="text-sm text-gray-600">${formatDate(analysis.timestamp)}</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <p class="text-sm text-gray-600" data-translate>Health Score</p>
                        <p class="font-bold ${healthColor}">${result.health_score}%</p>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    document.getElementById('recentAnalyses').innerHTML = html || `
        <div class="text-center py-8 text-gray-500">
            <p data-translate>No recent analyses found</p>
        </div>
    `;
}

// Export functions
window.initDashboard = initDashboard;
window.loadDashboardData = loadDashboardData;
