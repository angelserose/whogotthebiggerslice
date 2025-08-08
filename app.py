from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import os
import base64
from PIL import Image
import io
import random
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Create uploads directory if it doesn't exist
UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Sample verdicts for fun responses
SAMPLE_VERDICTS = [
    "Verdict: Left Plate wins by 23% more greed",
    "Verdict: Right Plate is the true champion of carbs",
    "Verdict: Perfect Equality! But we don't believe it...",
    "Verdict: Left Plate clearly has commitment issues",
    "Verdict: Right Plate understands portion control (boring!)",
    "Verdict: Left Plate went full 'treat yourself' mode",
    "Verdict: Right Plate is playing it safe",
    "Verdict: Left Plate: 'I'll have what she's having'"
]

FUN_FACTS = [
    "Fun fact: The average person underestimates their portion size by 23% when they're hungry!",
    "Fun fact: 78% of pizza arguments are settled by the person who cut the slices.",
    "Fun fact: Studies show that red plates make food appear 40% more appetizing!",
    "Fun fact: The first pizza was created in Naples, Italy in 1889.",
    "Fun fact: Americans eat approximately 100 acres of pizza every day!",
    "Fun fact: The world's largest pizza was made in Rome in 2012 - it was 13,580 square feet!",
    "Fun fact: The most expensive pizza in the world costs $12,000 and includes caviar and lobster!",
    "Fun fact: Pizza was originally considered a poor man's food in Italy!"
]

def analyze_image_opencv(image_data):
    """
    Analyze image using OpenCV for food detection and portion comparison
    """
    try:
        # Convert base64 to numpy array
        image_bytes = base64.b64decode(image_data.split(',')[1])
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise ValueError("Could not decode image")
        
        # Convert to RGB for better color analysis
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        height, width = img.shape[:2]
        
        # Split image into left and right halves
        left_half = img_rgb[:, :width//2]
        right_half = img_rgb[:, width//2:]
        
        # Simple food detection based on color ranges
        def detect_food_pixels(half_img):
            food_pixels = 0
            total_pixels = half_img.shape[0] * half_img.shape[1]
            
            for y in range(half_img.shape[0]):
                for x in range(half_img.shape[1]):
                    r, g, b = half_img[y, x]
                    
                    # Food color detection (browns, reds, yellows, whites)
                    is_food = (
                        (r > 100 and g > 80 and b < 120) or  # Browns
                        (r > 150 and g > 100 and b < 100) or  # Reds
                        (r > 200 and g > 180 and b < 150) or  # Yellows
                        (r > 200 and g > 200 and b > 200)     # Whites
                    )
                    
                    if is_food:
                        food_pixels += 1
            
            return food_pixels, total_pixels
        
        # Analyze both halves
        left_food, left_total = detect_food_pixels(left_half)
        right_food, right_total = detect_food_pixels(right_half)
        
        total_food = left_food + right_food
        
        if total_food == 0:
            # No food detected, return random analysis
            left_percentage = random.randint(40, 60)
            right_percentage = 100 - left_percentage
        else:
            left_percentage = round((left_food / total_food) * 100)
            right_percentage = 100 - left_percentage
        
        difference = abs(left_percentage - right_percentage)
        
        return {
            'total_area': left_total + right_total,
            'food_area': total_food,
            'left_area': left_food,
            'right_area': right_food,
            'left_percentage': left_percentage,
            'right_percentage': right_percentage,
            'difference': difference
        }
        
    except Exception as e:
        print(f"Error analyzing image: {str(e)}")
        # Return random analysis if processing fails
        left_percentage = random.randint(40, 60)
        right_percentage = 100 - left_percentage
        difference = abs(left_percentage - right_percentage)
        
        return {
            'total_area': random.randint(100000, 500000),
            'food_area': random.randint(50000, 200000),
            'left_area': random.randint(20000, 100000),
            'right_area': random.randint(20000, 100000),
            'left_percentage': left_percentage,
            'right_percentage': right_percentage,
            'difference': difference
        }

@app.route('/analyze', methods=['POST'])
def analyze_image():
    """
    Main endpoint to analyze uploaded food images
    """
    try:
        # Get image data from request
        data = request.get_json()
        
        if not data or 'image' not in data:
            return jsonify({'error': 'No image data provided'}), 400
        
        image_data = data['image']
        
        # Analyze the image
        analysis = analyze_image_opencv(image_data)
        
        # Generate verdict based on analysis
        if analysis['left_percentage'] > analysis['right_percentage']:
            verdict = f"Verdict: Left Plate wins by {analysis['difference']}% more food!"
        elif analysis['right_percentage'] > analysis['left_percentage']:
            verdict = f"Verdict: Right Plate wins by {analysis['difference']}% more food!"
        else:
            verdict = "Verdict: Perfect Equality! But we don't believe it..."
        
        # Select random fun fact
        fun_fact = random.choice(FUN_FACTS)
        
        # Prepare response
        response = {
            'success': True,
            'verdict': verdict,
            'analysis': analysis,
            'fun_fact': fun_fact,
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(response)
        
    except Exception as e:
        print(f"Error processing request: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint
    """
    return jsonify({
        'status': 'healthy',
        'message': 'Who Got the Bigger Slice API is running!',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/', methods=['GET'])
def home():
    """
    Home endpoint with API info
    """
    return jsonify({
        'message': 'Who Got the Bigger Slice API',
        'endpoints': {
            'POST /analyze': 'Analyze food image and compare portions',
            'GET /health': 'Health check',
            'GET /': 'This info page'
        },
        'version': '1.0.0'
    })

if __name__ == '__main__':
    print("🍕 Who Got the Bigger Slice API is starting...")
    print("📡 Server will be available at: http://localhost:5000")
    print("🔗 Frontend can connect to: http://localhost:5000/analyze")
    app.run(debug=True, host='0.0.0.0', port=5000)
