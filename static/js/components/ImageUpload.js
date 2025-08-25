// Image Upload Component
let selectedFile = null;

function initImageUpload() {
    renderImageUpload();
    setupImageUploadEvents();
}

function renderImageUpload() {
    const component = document.getElementById('imageUploadComponent');
    component.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg p-8">
            <div class="mb-6">
                <h3 class="text-2xl font-semibold text-gray-800 mb-2" data-translate>Upload Crop Image</h3>
                <p class="text-gray-600" data-translate>Take a clear photo of the affected crop leaves for accurate diagnosis</p>
            </div>
            
            <div id="uploadArea" class="upload-area rounded-lg p-8 text-center cursor-pointer mb-6">
                <div id="uploadContent">
                    <i class="fas fa-cloud-upload-alt text-6xl text-gray-400 mb-4"></i>
                    <h4 class="text-xl font-medium text-gray-700 mb-2" data-translate>Drop your image here</h4>
                    <p class="text-gray-500 mb-4" data-translate>or click to browse files</p>
                    <div class="flex justify-center space-x-4">
                        <button id="browseBtn" class="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors">
                            <i class="fas fa-folder-open mr-2"></i><span data-translate>Browse Files</span>
                        </button>
                        <button id="cameraBtn" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            <i class="fas fa-camera mr-2"></i><span data-translate>Use Camera</span>
                        </button>
                    </div>
                </div>
                
                <div id="previewArea" class="hidden">
                    <img id="previewImage" src="" alt="Preview" class="max-w-full max-h-64 mx-auto rounded-lg shadow-md mb-4">
                    <div class="flex justify-center space-x-4">
                        <button id="analyzeBtn" class="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium">
                            <i class="fas fa-search mr-2"></i><span data-translate>Analyze Crop</span>
                        </button>
                        <button id="clearBtn" class="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors">
                            <i class="fas fa-trash mr-2"></i><span data-translate>Clear</span>
                        </button>
                    </div>
                </div>
            </div>
            
            <input type="file" id="fileInput" accept="image/*" class="hidden">
            <input type="file" id="cameraInput" accept="image/*" capture="environment" class="hidden">
            
            <!-- Sample Images -->
            <div class="mb-6">
                <h4 class="text-lg font-medium text-gray-800 mb-4" data-translate>Or try with sample images:</h4>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="sample-image cursor-pointer rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow" 
                         onclick="loadSampleImage('https://pixabay.com/get/g4a7e47e452632fd6eed2b0615758f7abc61c8759ac89e705a4e7ae53f628ee047d1b78024a63b3bcc78bd9135c2f7e373c9897f3e957c59d6cefc994f059032f_1280.jpg')">
                        <img src="https://pixabay.com/get/g4a7e47e452632fd6eed2b0615758f7abc61c8759ac89e705a4e7ae53f628ee047d1b78024a63b3bcc78bd9135c2f7e373c9897f3e957c59d6cefc994f059032f_1280.jpg" 
                             alt="Diseased Leaf 1" class="w-full h-24 object-cover">
                        <p class="p-2 text-sm text-gray-600 text-center" data-translate>Leaf Disease 1</p>
                    </div>
                    <div class="sample-image cursor-pointer rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow" 
                         onclick="loadSampleImage('https://pixabay.com/get/g546fe1d68f323f3a4a24b1d3fde1f83e8af7ed6e94b68307908b77f35f180cc04bd8d7dfa1be9f2cbdb9803beed00ca73252178995a5db3e3536512c0765fec8_1280.jpg')">
                        <img src="https://pixabay.com/get/g546fe1d68f323f3a4a24b1d3fde1f83e8af7ed6e94b68307908b77f35f180cc04bd8d7dfa1be9f2cbdb9803beed00ca73252178995a5db3e3536512c0765fec8_1280.jpg" 
                             alt="Diseased Leaf 2" class="w-full h-24 object-cover">
                        <p class="p-2 text-sm text-gray-600 text-center" data-translate>Leaf Disease 2</p>
                    </div>
                    <div class="sample-image cursor-pointer rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow" 
                         onclick="loadSampleImage('https://pixabay.com/get/g09ac181c33a94b0443e183f5eea054601aca0129562c435468615f83ebadaa245e90a370976d99b250f948c3d506df2acfa048be284e10445c1dc7d2d4bff574_1280.jpg')">
                        <img src="https://pixabay.com/get/g09ac181c33a94b0443e183f5eea054601aca0129562c435468615f83ebadaa245e90a370976d99b250f948c3d506df2acfa048be284e10445c1dc7d2d4bff574_1280.jpg" 
                             alt="Diseased Leaf 3" class="w-full h-24 object-cover">
                        <p class="p-2 text-sm text-gray-600 text-center" data-translate>Leaf Disease 3</p>
                    </div>
                    <div class="sample-image cursor-pointer rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow" 
                         onclick="loadSampleImage('https://pixabay.com/get/g37b32dbcad77f8bcf9038cb16b29401ccb52c804772d5afbd767838cc06f6ab07605a4d2c6577787dd09ffb023d0a320c642252c52a85d9e9843bde577810112_1280.jpg')">
                        <img src="https://pixabay.com/get/g37b32dbcad77f8bcf9038cb16b29401ccb52c804772d5afbd767838cc06f6ab07605a4d2c6577787dd09ffb023d0a320c642252c52a85d9e9843bde577810112_1280.jpg" 
                             alt="Diseased Leaf 4" class="w-full h-24 object-cover">
                        <p class="p-2 text-sm text-gray-600 text-center" data-translate>Leaf Disease 4</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function setupImageUploadEvents() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const cameraInput = document.getElementById('cameraInput');
    const browseBtn = document.getElementById('browseBtn');
    const cameraBtn = document.getElementById('cameraBtn');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const clearBtn = document.getElementById('clearBtn');

    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());

    // File input events
    fileInput.addEventListener('change', handleFileSelect);
    cameraInput.addEventListener('change', handleFileSelect);

    // Button events
    browseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });

    cameraBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cameraInput.click();
    });

    analyzeBtn.addEventListener('click', analyzeImage);
    clearBtn.addEventListener('click', clearImage);
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
}

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        showError('Please select a valid image file');
        return;
    }
    
    if (file.size > 16 * 1024 * 1024) {
        showError('File size must be less than 16MB');
        return;
    }
    
    selectedFile = file;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        showImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
}

function loadSampleImage(imageUrl) {
    // Convert image URL to blob and then to file
    fetch(imageUrl)
        .then(response => response.blob())
        .then(blob => {
            const file = new File([blob], 'sample-image.jpg', { type: 'image/jpeg' });
            selectedFile = file;
            showImagePreview(imageUrl);
        })
        .catch(error => {
            console.error('Error loading sample image:', error);
            showError('Failed to load sample image');
        });
}

function showImagePreview(imageSrc) {
    document.getElementById('uploadContent').classList.add('hidden');
    document.getElementById('previewArea').classList.remove('hidden');
    document.getElementById('previewImage').src = imageSrc;
}

function clearImage() {
    selectedFile = null;
    document.getElementById('uploadContent').classList.remove('hidden');
    document.getElementById('previewArea').classList.add('hidden');
    document.getElementById('fileInput').value = '';
    document.getElementById('cameraInput').value = '';
}

async function analyzeImage() {
    if (!selectedFile) {
        showError('Please select an image first');
        return;
    }

    showLoading();

    try {
        const formData = new FormData();
        formData.append('image', selectedFile);

        const response = await fetch('/predict', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (response.ok) {
            hideLoading();
            showResults(result);
            showPage('results');
        } else {
            throw new Error(result.error || 'Analysis failed');
        }
    } catch (error) {
        hideLoading();
        showError(`Analysis failed: ${error.message}`);
    }
}

// Export functions
window.initImageUpload = initImageUpload;
window.loadSampleImage = loadSampleImage;
