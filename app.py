import os
import json
import uuid
from datetime import datetime
from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_cors import CORS
import requests
import base64
import random

app = Flask(__name__)
CORS(app)

# Configuration
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
GOOGLE_TRANSLATE_API_KEY = os.getenv('GOOGLE_TRANSLATE_API_KEY', 'your-api-key-here')

# Crop identification mapping
CROP_TYPES = {
    'tomato': ['Tomato Early Blight', 'Tomato Late Blight', 'Tomato Leaf Mold', 'Tomato Bacterial Spot'],
    'potato': ['Potato Late Blight', 'Potato Early Blight', 'Potato Common Scab'],
    'rice': ['Rice Brown Spot', 'Rice Blast', 'Rice Bacterial Blight'],
    'wheat': ['Wheat Rust', 'Wheat Septoria', 'Wheat Powdery Mildew'],
    'corn': ['Corn Northern Leaf Blight', 'Corn Southern Rust', 'Corn Gray Leaf Spot'],
    'apple': ['Apple Scab', 'Apple Fire Blight', 'Apple Cedar Rust'],
    'grape': ['Grape Downy Mildew', 'Grape Powdery Mildew', 'Grape Black Rot'],
    'cotton': ['Cotton Bacterial Blight', 'Cotton Fusarium Wilt', 'Cotton Root Rot']
}

# Load disease database
def load_diseases():
    try:
        with open('data/diseases.json', 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}

# Load storage data
def load_storage():
    try:
        with open('data/storage.json', 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"predictions": [], "community_posts": []}

# Save storage data
def save_storage(data):
    with open('data/storage.json', 'w') as f:
        json.dump(data, f, indent=2)

@app.route('/')
def index():
    return render_template('index.html')

def identify_crop_type():
    """Mock crop identification - randomly select a crop type for demo"""
    crop_types = list(CROP_TYPES.keys())
    return random.choice(crop_types)

@app.route('/predict', methods=['POST'])
def predict_disease():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Load diseases database
        diseases = load_diseases()
        
        # Step 1: Identify crop type from image
        identified_crop = identify_crop_type()
        
        # Step 2: Get diseases specific to identified crop
        crop_diseases = CROP_TYPES.get(identified_crop, [])
        available_diseases = [d for d in crop_diseases if d in diseases]
        
        # Fallback to all diseases if none found for the crop
        if not available_diseases:
            available_diseases = list(diseases.keys())
        
        if not available_diseases:
            return jsonify({'error': 'Disease database not available'}), 500
        
        # Step 3: Predict disease from crop-specific diseases
        predicted_disease = random.choice(available_diseases)
        disease_info = diseases[predicted_disease]
        
        # Generate mock confidence and health score
        confidence = round(random.uniform(0.75, 0.95), 2)
        health_score = round(random.uniform(60, 85), 0)
        
        # Create prediction result with crop identification
        result = {
            'crop_type': identified_crop.title(),
            'disease': predicted_disease,
            'confidence': confidence,
            'health_score': int(health_score),
            'remedies': disease_info.get('remedies', []),
            'preventive_tips': disease_info.get('preventive_tips', []),
            'description': disease_info.get('description', ''),
            'timestamp': datetime.now().isoformat()
        }
        
        # Store prediction
        storage = load_storage()
        prediction_record = {
            'id': str(uuid.uuid4()),
            'result': result,
            'timestamp': datetime.now().isoformat()
        }
        storage['predictions'].append(prediction_record)
        save_storage(storage)
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500

@app.route('/translate', methods=['POST'])
def translate_text():
    try:
        data = request.get_json()
        text = data.get('text', '')
        target_language = data.get('target_language', 'en')
        
        if not GOOGLE_TRANSLATE_API_KEY or GOOGLE_TRANSLATE_API_KEY == 'your-api-key-here':
            return jsonify({'error': 'Google Translate API key not configured'}), 500
        
        # Google Translate API call
        url = f"https://translation.googleapis.com/language/translate/v2?key={GOOGLE_TRANSLATE_API_KEY}"
        payload = {
            'q': text,
            'target': target_language,
            'format': 'text'
        }
        
        response = requests.post(url, data=payload)
        
        if response.status_code == 200:
            result = response.json()
            translated_text = result['data']['translations'][0]['translatedText']
            return jsonify({'translated_text': translated_text})
        else:
            return jsonify({'error': 'Translation service unavailable'}), 500
            
    except Exception as e:
        return jsonify({'error': f'Translation failed: {str(e)}'}), 500

@app.route('/dashboard/stats')
def dashboard_stats():
    try:
        storage = load_storage()
        predictions = storage.get('predictions', [])
        
        # Calculate statistics
        total_predictions = len(predictions)
        disease_counts = {}
        
        for pred in predictions:
            disease = pred['result']['disease']
            disease_counts[disease] = disease_counts.get(disease, 0) + 1
        
        # Get recent predictions
        recent_predictions = sorted(predictions, key=lambda x: x['timestamp'], reverse=True)[:10]
        
        stats = {
            'total_predictions': total_predictions,
            'disease_distribution': disease_counts,
            'recent_predictions': recent_predictions
        }
        
        return jsonify(stats)
        
    except Exception as e:
        return jsonify({'error': f'Failed to load dashboard stats: {str(e)}'}), 500

@app.route('/community/posts', methods=['GET', 'POST'])
def community_posts():
    try:
        storage = load_storage()
        
        if request.method == 'POST':
            data = request.get_json()
            post = {
                'id': str(uuid.uuid4()),
                'title': data.get('title', ''),
                'content': data.get('content', ''),
                'author': data.get('author', 'Anonymous'),
                'timestamp': datetime.now().isoformat(),
                'replies': []
            }
            storage['community_posts'].append(post)
            save_storage(storage)
            return jsonify(post)
        
        # GET request - return all posts
        posts = sorted(storage.get('community_posts', []), 
                      key=lambda x: x['timestamp'], reverse=True)
        return jsonify(posts)
        
    except Exception as e:
        return jsonify({'error': f'Community operation failed: {str(e)}'}), 500

@app.route('/community/posts/<post_id>/reply', methods=['POST'])
def add_reply(post_id):
    try:
        storage = load_storage()
        data = request.get_json()
        
        # Find the post
        post = None
        for p in storage['community_posts']:
            if p['id'] == post_id:
                post = p
                break
        
        if not post:
            return jsonify({'error': 'Post not found'}), 404
        
        reply = {
            'id': str(uuid.uuid4()),
            'content': data.get('content', ''),
            'author': data.get('author', 'Anonymous'),
            'timestamp': datetime.now().isoformat()
        }
        
        post['replies'].append(reply)
        save_storage(storage)
        
        return jsonify(reply)
        
    except Exception as e:
        return jsonify({'error': f'Failed to add reply: {str(e)}'}), 500

if __name__ == '__main__':
    # Ensure data directory exists
    os.makedirs('data', exist_ok=True)
    
    app.run(host='0.0.0.0', port=8000, debug=True)
