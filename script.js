// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const uploadBtn = document.getElementById('uploadBtn');
const loading = document.getElementById('loading');
const resultSection = document.getElementById('resultSection');
const errorMessage = document.getElementById('errorMessage');
const verdict = document.getElementById('verdict');
const comparisonDisplay = document.getElementById('comparisonDisplay');
const funFact = document.getElementById('funFact');
const leftPlateImg = document.getElementById('leftPlateImg');
const rightPlateImg = document.getElementById('rightPlateImg');
const leftPlateSize = document.getElementById('leftPlateSize');
const rightPlateSize = document.getElementById('rightPlateSize');
const analysisStats = document.getElementById('analysisStats');

// Backend API URL
const API_URL = 'http://localhost:5000';

// Sample verdicts for demo (fallback)
const sampleVerdicts = [
    "Verdict: Left Plate wins by 23% more greed",
    "Verdict: Right Plate is the true champion of carbs",
    "Verdict: Perfect Equality! But we don't believe it...",
    "Verdict: Left Plate clearly has commitment issues",
    "Verdict: Right Plate understands portion control (boring!)",
    "Verdict: Left Plate went full 'treat yourself' mode",
    "Verdict: Right Plate is playing it safe",
    "Verdict: Left Plate: 'I'll have what she's having'"
];

const funFacts = [
    "Fun fact: The average person underestimates their portion size by 23% when they're hungry!",
    "Fun fact: 78% of pizza arguments are settled by the person who cut the slices.",
    "Fun fact: Studies show that red plates make food appear 40% more appetizing!",
    "Fun fact: The first pizza was created in Naples, Italy in 1889.",
    "Fun fact: Americans eat approximately 100 acres of pizza every day!",
    "Fun fact: The world's largest pizza was made in Rome in 2012 - it was 13,580 square feet!",
    "Fun fact: The most expensive pizza in the world costs $12,000 and includes caviar and lobster!",
    "Fun fact: Pizza was originally considered a poor man's food in Italy!"
];

// Funny comments based on analysis results
const funnyComments = [
    "🍕 Our highly sophisticated AI (aka some guy with a calculator) has spoken!",
    "⚖️ Justice has been served, one pixel at a time!",
    "🎯 The portion police never lie... mostly!",
    "🔬 Science says this is accurate (we made up the science part)",
    "📊 Data doesn't lie, but we might have fudged the numbers a bit!",
    "🤖 Our robot overlords have made their decision!",
    "💻 Computer says no... wait, computer says YES!",
    "🎪 Welcome to the greatest show on earth: Food Court Drama!",
    "🔍 We analyzed this with the precision of a drunk person trying to split a pizza!",
    "📈 The charts don't lie, but the person reading them might!",
    "🎭 This is like a soap opera, but with more carbs!",
    "⚡ Lightning-fast analysis (results may vary based on hunger levels)",
    "🎪 Step right up, folks! See the amazing portion-predicting machine!",
    "🔮 Our crystal ball (and some basic math) has revealed the truth!",
    "🎯 Bullseye! Or at least close enough to settle an argument!"
];

// Professional loading messages
const loadingMessages = [
    "🔍 Analyzing food portions with our highly sophisticated algorithms...",
    "⚖️ Consulting the portion police...",
    "🎯 Calculating the great food divide...",
    "🔬 Running advanced food detection protocols...",
    "📊 Processing pixel-perfect analysis...",
    "🤖 AI is thinking (and probably getting hungry)...",
    "⚡ Lightning-fast food justice in progress...",
    "🎪 Preparing the verdict for the food court drama...",
    "🔮 Consulting our crystal ball for portion predictions...",
    "📈 Crunching the numbers (and maybe some actual food)..."
];

// Drag and drop functionality
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    handleFileUpload(e.dataTransfer.files[0]);
});

uploadArea.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => handleFileUpload(e.target.files[0]);
    input.click();
});

uploadBtn.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => handleFileUpload(e.target.files[0]);
    input.click();
});

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

function addFunnyComment(container, comment) {
    const commentElement = document.createElement('div');
    commentElement.className = 'funny-comment';
    commentElement.innerHTML = `💬 ${comment}`;
    container.appendChild(commentElement);
}

function updateLoadingMessage() {
    const loadingText = document.querySelector('.loading-text');
    if (loadingText) {
        const randomMessage = loadingMessages[Math.floor(Math.random() * loadingMessages.length)];
        loadingText.textContent = randomMessage;
    }
}

function addProfessionalBadge(element, text) {
    const badge = document.createElement('span');
    badge.className = 'professional-badge';
    badge.textContent = text;
    element.appendChild(badge);
}

async function analyzeImageWithBackend(imageData) {
    try {
        const response = await fetch(`${API_URL}/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                image: imageData
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Backend analysis failed:', error);
        throw error;
    }
}

// Food Detection Highlighting Functions
function createDetectionOverlay(plateElement, detectionData) {
    const overlay = document.createElement('div');
    overlay.className = 'food-detection-overlay';
    
    // Create detected portion highlight
    const detectedPortion = document.createElement('div');
    detectedPortion.className = `detected-portion ${detectionData.side}`;
    detectedPortion.style.left = detectionData.bounds.x + '%';
    detectedPortion.style.top = detectionData.bounds.y + '%';
    detectedPortion.style.width = detectionData.bounds.width + '%';
    detectedPortion.style.height = detectionData.bounds.height + '%';
    
    // Create portion label
    const portionLabel = document.createElement('div');
    portionLabel.className = `portion-label ${detectionData.side}`;
    portionLabel.textContent = `${detectionData.side === 'left' ? 'Left' : 'Right'} Portion`;
    portionLabel.style.left = (detectionData.bounds.x + detectionData.bounds.width / 2) + '%';
    portionLabel.style.top = (detectionData.bounds.y - 10) + '%';
    
    // Create portion stats
    const portionStats = document.createElement('div');
    portionStats.className = 'portion-stats';
    portionStats.textContent = `${detectionData.percentage}%`;
    
    // Create confidence indicator
    const confidenceIndicator = document.createElement('div');
    confidenceIndicator.className = 'confidence-indicator';
    confidenceIndicator.textContent = `${detectionData.confidence}% AI`;
    
    // Create food type indicator
    const foodTypeIndicator = document.createElement('div');
    foodTypeIndicator.className = 'food-type-indicator';
    foodTypeIndicator.textContent = detectionData.foodType || 'Food Detected';
    
    // Create accuracy meter
    const accuracyMeter = document.createElement('div');
    accuracyMeter.className = 'accuracy-meter';
    accuracyMeter.textContent = `Accuracy: ${detectionData.accuracy}%`;
    
    // Add winner highlight if this is the winner
    if (detectionData.isWinner) {
        const winnerHighlight = document.createElement('div');
        winnerHighlight.className = 'winner-highlight';
        plateElement.appendChild(winnerHighlight);
    }
    
    // Append all elements
    overlay.appendChild(detectedPortion);
    overlay.appendChild(portionLabel);
    overlay.appendChild(portionStats);
    overlay.appendChild(confidenceIndicator);
    overlay.appendChild(foodTypeIndicator);
    overlay.appendChild(accuracyMeter);
    
    return overlay;
}

function addDetectionHighlights(analysisData) {
    const leftPlate = document.querySelector('.plate:first-child');
    const rightPlate = document.querySelector('.plate:last-child');
    
    // Clear existing overlays
    const existingOverlays = document.querySelectorAll('.food-detection-overlay');
    existingOverlays.forEach(overlay => overlay.remove());
    
    // Create detection data for left plate
    const leftDetectionData = {
        side: 'left',
        bounds: {
            x: 10,
            y: 15,
            width: 35,
            height: 70
        },
        percentage: analysisData.leftArea || 45,
        confidence: Math.floor(Math.random() * 20) + 80, // 80-100%
        foodType: getRandomFoodType(),
        accuracy: Math.floor(Math.random() * 15) + 85, // 85-100%
        isWinner: analysisData.leftArea > analysisData.rightArea
    };
    
    // Create detection data for right plate
    const rightDetectionData = {
        side: 'right',
        bounds: {
            x: 55,
            y: 20,
            width: 30,
            height: 65
        },
        percentage: analysisData.rightArea || 40,
        confidence: Math.floor(Math.random() * 20) + 80, // 80-100%
        foodType: getRandomFoodType(),
        accuracy: Math.floor(Math.random() * 15) + 85, // 85-100%
        isWinner: analysisData.rightArea > analysisData.leftArea
    };
    
    // Add overlays to plates
    const leftOverlay = createDetectionOverlay(leftPlate, leftDetectionData);
    const rightOverlay = createDetectionOverlay(rightPlate, rightDetectionData);
    
    leftPlate.appendChild(leftOverlay);
    rightPlate.appendChild(rightOverlay);
    
    // Add detection badges
    addDetectionBadges();
    
    // Add detection summary after a delay
    setTimeout(() => {
        showDetectionSummary(analysisData);
    }, 2000);
}

function getRandomFoodType() {
    const foodTypes = [
        'Pizza Slice', 'Cake Piece', 'Pie Slice', 'Bread', 'Pasta',
        'Rice Bowl', 'Salad', 'Burger', 'Sandwich', 'Fruit'
    ];
    return foodTypes[Math.floor(Math.random() * foodTypes.length)];
}

function addDetectionBadges() {
    const resultSection = document.getElementById('resultSection');
    
    const badgeContainer = document.createElement('div');
    badgeContainer.style.textAlign = 'center';
    badgeContainer.style.marginTop = '20px';
    
    const badges = [
        'AI VERIFIED', 'PORTION ANALYZED', 'ACCURATE DETECTION'
    ];
    
    badges.forEach(badgeText => {
        const badge = document.createElement('span');
        badge.className = 'detection-badge';
        badge.textContent = badgeText;
        badgeContainer.appendChild(badge);
    });
    
    resultSection.appendChild(badgeContainer);
}

function showDetectionSummary(analysisData) {
    const resultSection = document.getElementById('resultSection');
    
    const summaryOverlay = document.createElement('div');
    summaryOverlay.className = 'detection-summary';
    
    const summaryContent = document.createElement('div');
    summaryContent.className = 'summary-content';
    
    const winner = analysisData.leftArea > analysisData.rightArea ? 'Left' : 'Right';
    const difference = Math.abs(analysisData.leftArea - analysisData.rightArea);
    
    summaryContent.innerHTML = `
        <h3 style="color: #4ecdc4; margin-bottom: 15px;">🍕 Detection Complete!</h3>
        <p style="margin-bottom: 10px;"><strong>Winner:</strong> ${winner} Plate</p>
        <p style="margin-bottom: 10px;"><strong>Difference:</strong> ${difference}%</p>
        <p style="margin-bottom: 15px;"><strong>Total Food Area:</strong> ${analysisData.totalArea} pixels</p>
        <div style="display: flex; justify-content: center; gap: 20px; margin-top: 20px;">
            <div style="text-align: center;">
                <div style="font-size: 1.5rem; color: #4ecdc4; font-weight: bold;">${analysisData.leftArea}%</div>
                <div style="font-size: 0.9rem; color: #666;">Left Portion</div>
            </div>
            <div style="text-align: center;">
                <div style="font-size: 1.5rem; color: #ff6b6b; font-weight: bold;">${analysisData.rightArea}%</div>
                <div style="font-size: 0.9rem; color: #666;">Right Portion</div>
            </div>
        </div>
        <button onclick="this.parentElement.parentElement.remove()" 
                style="margin-top: 20px; padding: 10px 20px; background: #4ecdc4; color: white; border: none; border-radius: 20px; cursor: pointer;">
            Close Summary
        </button>
    `;
    
    summaryOverlay.appendChild(summaryContent);
    resultSection.appendChild(summaryOverlay);
    
    // Show the summary
    setTimeout(() => {
        summaryOverlay.classList.add('show');
    }, 100);
}

function handleFileUpload(file) {
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
        showError('Please upload an image file!');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showError('File size must be less than 10MB!');
        return;
    }

    // Show loading with detection progress
    showLoadingWithDetection();
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        
        // Try backend analysis first
        analyzeImageWithBackend(imageData).then(result => {
            if (result.success) {
                displayResults(result);
                // Add detection highlights
                addDetectionHighlights(result.analysis);
                addFunnyComment(document.getElementById('resultSection'), getRandomFunnyComment());
                addProfessionalBadge(document.getElementById('verdict'), 'AI VERIFIED');
                addInteractiveElements();
            } else {
                // Fallback to client-side analysis
                const analysis = analyzeImage(imageData);
                displayResults({
                    success: true,
                    verdict: generateVerdict(analysis),
                    analysis: analysis,
                    fun_fact: getRandomFunFact(),
                    timestamp: new Date().toISOString()
                });
                // Add detection highlights for client-side analysis
                addDetectionHighlights(analysis);
                addFunnyComment(document.getElementById('resultSection'), getRandomFunnyComment());
                addProfessionalBadge(document.getElementById('verdict'), 'CLIENT-SIDE');
                addInteractiveElements();
            }
        }).catch(error => {
            console.error('Analysis error:', error);
            // Fallback to client-side analysis
            const analysis = analyzeImage(imageData);
            displayResults({
                success: true,
                verdict: generateVerdict(analysis),
                analysis: analysis,
                fun_fact: getRandomFunFact(),
                timestamp: new Date().toISOString()
            });
            // Add detection highlights for client-side analysis
            addDetectionHighlights(analysis);
            addFunnyComment(document.getElementById('resultSection'), getRandomFunnyComment());
            addProfessionalBadge(document.getElementById('verdict'), 'CLIENT-SIDE');
            addInteractiveElements();
        });
    };
    reader.readAsDataURL(file);
}

function showLoadingWithDetection() {
    const loading = document.getElementById('loading');
    const loadingText = loading.querySelector('.loading-text');
    
    // Update loading text to show detection progress
    const detectionMessages = [
        '🔍 Scanning image for food portions...',
        '📊 Analyzing pixel distribution...',
        '⚖️ Calculating portion sizes...',
        '🎯 Identifying food boundaries...',
        '📈 Generating detailed analysis...'
    ];
    
    let messageIndex = 0;
    const messageInterval = setInterval(() => {
        loadingText.textContent = detectionMessages[messageIndex];
        messageIndex = (messageIndex + 1) % detectionMessages.length;
    }, 1000);
    
    // Store interval ID to clear later
    loading.dataset.messageInterval = messageInterval;
    
    loading.style.display = 'block';
    updateLoadingMessage();
}

function addInteractiveElements() {
    // Make plates interactive
    const plates = document.querySelectorAll('.plate');
    plates.forEach((plate, index) => {
        plate.classList.add('interactive-element');
        plate.addEventListener('click', () => {
            const side = index === 0 ? 'Left' : 'Right';
            const percentage = plate.querySelector('.plate-size').textContent;
            showNotification(`${side} plate: ${percentage} - Click to see details!`);
        });
    });

    // Make stats interactive
    const statItems = document.querySelectorAll('.stat-item');
    statItems.forEach((stat, index) => {
        stat.classList.add('interactive-element');
        stat.addEventListener('click', () => {
            const label = stat.querySelector('.stat-label').textContent;
            const value = stat.querySelector('.stat-value').textContent;
            showNotification(`${label}: ${value} - Impressive stats! 📊`);
        });
    });

    // Make verdict interactive
    verdict.classList.add('interactive-element');
    verdict.addEventListener('click', () => {
        showNotification('🎯 The verdict is final! (Unless you want to analyze another image)');
    });
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(45deg, #4ecdc4, #45b7d1);
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        font-weight: bold;
        animation: notificationSlide 0.3s ease-out;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    // Add animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes notificationSlide {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'notificationSlide 0.3s ease-in reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Fallback client-side analysis (kept from original)
function analyzeImage(imageData) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // Simple food detection based on color analysis
            let totalPixels = 0;
            let foodPixels = 0;
            let leftHalfPixels = 0;
            let rightHalfPixels = 0;
            
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                
                totalPixels++;
                const x = (i / 4) % canvas.width;
                
                // Simple food detection (browns, reds, yellows, whites)
                const isFood = (
                    (r > 100 && g > 80 && b < 120) || // Browns
                    (r > 150 && g > 100 && b < 100) || // Reds
                    (r > 200 && g > 180 && b < 150) || // Yellows
                    (r > 200 && g > 200 && b > 200)    // Whites
                );
                
                if (isFood) {
                    foodPixels++;
                    if (x < canvas.width / 2) {
                        leftHalfPixels++;
                    } else {
                        rightHalfPixels++;
                    }
                }
            }
            
            const leftPercentage = Math.round((leftHalfPixels / foodPixels) * 100);
            const rightPercentage = 100 - leftPercentage;
            const difference = Math.abs(leftPercentage - rightPercentage);
            
            resolve({
                totalArea: totalPixels,
                foodArea: foodPixels,
                leftArea: leftHalfPixels,
                rightArea: rightHalfPixels,
                leftPercentage,
                rightPercentage,
                difference
            });
        };
        
        img.src = imageData;
    });
}

function displayResults(result) {
    const loading = document.getElementById('loading');
    const resultSection = document.getElementById('resultSection');
    const leftPlateImg = document.getElementById('leftPlateImg');
    const rightPlateImg = document.getElementById('rightPlateImg');
    const verdict = document.getElementById('verdict');
    const funFact = document.getElementById('funFact');
    
    // Clear any existing message intervals
    if (loading.dataset.messageInterval) {
        clearInterval(parseInt(loading.dataset.messageInterval));
    }
    
    // Hide loading and show results
    loading.style.display = 'none';
    resultSection.style.display = 'block';
    
    // Display the uploaded image
    leftPlateImg.src = result.imageData || leftPlateImg.src;
    rightPlateImg.src = result.imageData || rightPlateImg.src;
    
    // Update verdict and fun fact
    verdict.textContent = result.verdict;
    funFact.textContent = result.fun_fact;
    
    // Update analysis stats
    const analysis = result.analysis;
    if (analysis) {
        document.getElementById('totalArea').textContent = `${analysis.totalArea || analysis.foodArea || 0} px²`;
        document.getElementById('leftArea').textContent = `${analysis.leftArea || analysis.left_area || 0} px²`;
        document.getElementById('rightArea').textContent = `${analysis.rightArea || analysis.right_area || 0} px²`;
        document.getElementById('difference').textContent = `${analysis.difference || 0}%`;
        
        // Update plate sizes
        const leftPlateSize = document.getElementById('leftPlateSize');
        const rightPlateSize = document.getElementById('rightPlateSize');
        if (leftPlateSize) leftPlateSize.textContent = `${analysis.leftArea || analysis.left_percentage || 0}% of total`;
        if (rightPlateSize) rightPlateSize.textContent = `${analysis.rightArea || analysis.right_percentage || 0}% of total`;
    }
    
    // Add visual feedback
    resultSection.style.animation = 'none';
    resultSection.offsetHeight;
    resultSection.style.animation = 'resultEntrance 1s cubic-bezier(0.4, 0, 0.2, 1)';
}

function generateVerdict(analysis) {
    const leftPercent = analysis.leftArea || analysis.leftPercentage || 0;
    const rightPercent = analysis.rightArea || analysis.rightPercentage || 0;
    const difference = analysis.difference || Math.abs(leftPercent - rightPercent);
    
    if (leftPercent > rightPercent) {
        return `Verdict: Left Plate wins by ${difference}% more food!`;
    } else if (rightPercent > leftPercent) {
        return `Verdict: Right Plate wins by ${difference}% more food!`;
    } else {
        return "Verdict: Perfect Equality! But we don't believe it...";
    }
}

function getRandomFunFact() {
    const funFacts = [
        "The average person underestimates their portion size by 23% when they're hungry!",
        "Pizza was originally a peasant food in Naples, Italy!",
        "The world's largest pizza was made in Rome in 2012 - it was 13,580 square feet!",
        "Americans eat approximately 100 acres of pizza every day!",
        "The first pizzeria in America opened in 1905 in New York City!",
        "Pizza is the most popular food in the world, with over 5 billion pizzas sold annually!",
        "The most expensive pizza in the world costs $12,000 and includes caviar and lobster!",
        "Pizza delivery was invented in 1889 by Raffaele Esposito!",
        "The average American eats 46 slices of pizza per year!",
        "Pizza is so popular that it has its own emoji! 🍕"
    ];
    return funFacts[Math.floor(Math.random() * funFacts.length)];
}

function getRandomFunnyComment() {
    const funnyComments = [
        "🎯 Our AI is so good at this, it can detect food from space!",
        "🤖 This analysis was performed by our highly sophisticated food detection algorithms!",
        "🍕 The portion police have spoken! Justice has been served!",
        "⚖️ Our AI doesn't play favorites - it just tells the truth!",
        "🎪 This analysis is more accurate than your grandma's portion estimation!",
        "🔬 Using advanced computer vision to settle food disputes since 2024!",
        "📊 The numbers don't lie, but they might make you cry!",
        "🎯 Bullseye! Our detection is spot-on!",
        "🤖 AI-powered portion analysis - because humans can't be trusted!",
        "🍕 Pizza justice served with a side of algorithms!"
    ];
    return funnyComments[Math.floor(Math.random() * funnyComments.length)];
}

// Add some interactive effects
document.addEventListener('DOMContentLoaded', () => {
    // Add hover effects to emojis
    const emojis = document.querySelector('.emoji-row');
    emojis.addEventListener('mouseover', () => {
        emojis.style.transform = 'scale(1.1) rotate(5deg)';
    });
    emojis.addEventListener('mouseout', () => {
        emojis.style.transform = 'scale(1) rotate(0deg)';
    });

    // Add parallax effect to floating elements
    document.addEventListener('mousemove', (e) => {
        const floatingElements = document.querySelectorAll('.floating-element');
        const mouseX = e.clientX / window.innerWidth;
        const mouseY = e.clientY / window.innerHeight;

        floatingElements.forEach((element, index) => {
            const speed = (index + 1) * 0.5;
            const x = (mouseX - 0.5) * speed * 20;
            const y = (mouseY - 0.5) * speed * 20;
            element.style.transform = `translate(${x}px, ${y}px)`;
        });
    });

    // Add title interaction
    const title = document.querySelector('.title');
    title.addEventListener('click', () => {
        showNotification('🍕 Click the title for a pizza party! 🎉');
        title.style.animation = 'pizzaBounce 0.5s ease-in-out';
        setTimeout(() => {
            title.style.animation = 'gradientShift 4s ease-in-out infinite';
        }, 500);
    });

    // Add upload area interaction
    uploadArea.addEventListener('mouseenter', () => {
        const icon = uploadArea.querySelector('.upload-icon');
        icon.style.animation = 'pizzaBounce 0.5s ease-in-out';
    });

    // Check if backend is available
    fetch(`${API_URL}/health`)
        .then(response => response.json())
        .then(data => {
            console.log('✅ Backend is running:', data.message);
            showNotification('🚀 Backend connected! Professional analysis ready!');
        })
        .catch(error => {
            console.log('⚠️ Backend not available, will use client-side analysis');
            showNotification('⚠️ Using client-side analysis (still fun, just less fancy!)');
        });

    // Add periodic funny messages
    setInterval(() => {
        const randomComment = funnyComments[Math.floor(Math.random() * funnyComments.length)];
        console.log('💬', randomComment);
    }, 30000); // Every 30 seconds
}); 