// ============================================
// PIXEL GOLDFISH BOWL
// A cute pixel art aquarium simulation
// ============================================

const canvas = document.getElementById('fishbowl');
const ctx = canvas.getContext('2d');

// Pixel size for the retro look
const PIXEL = 4;

// Bowl dimensions (in pixels, will be multiplied by PIXEL)
const BOWL_WIDTH = 200;
const BOWL_HEIGHT = 170;

// Set canvas size
canvas.width = BOWL_WIDTH * PIXEL;
canvas.height = BOWL_HEIGHT * PIXEL;

// Colors palette (pixel art style)
const COLORS = {
    // Water
    waterLight: '#6eb5ff',
    waterMid: '#4a9eff',
    waterDark: '#2d7dd2',
    waterSurface: '#8eccff',
    
    // Bowl glass
    glassHighlight: 'rgba(255, 255, 255, 0.4)',
    glassEdge: 'rgba(255, 255, 255, 0.2)',
    glassShadow: 'rgba(0, 50, 100, 0.15)',
    
    // Gravel
    gravel: ['#c9b896', '#a89070', '#d4c4a8', '#8b7355', '#bfae8e', '#e0d5c0'],
    
    // Plants
    plantDark: '#2d5a27',
    plantMid: '#3d7a37',
    plantLight: '#5a9a4a',
    
    // Castle
    castleMain: '#a0a0a0',
    castleLight: '#c0c0c0',
    castleDark: '#707070',
    castleWindow: '#2a2a4a',
    
    // Fish colors (base colors, will have variations)
    fishOrange: ['#ff6b35', '#ff8c42', '#ffb347'],
    fishGold: ['#ffd700', '#ffec8b', '#fff8dc'],
    fishRed: ['#dc143c', '#ff6b6b', '#ffa07a'],
    fishWhite: ['#ffffff', '#f0f0f0', '#e8e8e8'],
    
    // Bubbles
    bubble: 'rgba(255, 255, 255, 0.6)',
    bubbleHighlight: 'rgba(255, 255, 255, 0.9)',
    
    // Food
    food: '#8b4513'
};

// Game state
const state = {
    fishes: [],
    bubbles: [],
    food: [],
    plants: [],
    gravel: [],
    castle: null,
    time: 0
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

function drawPixel(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x) * PIXEL, Math.floor(y) * PIXEL, PIXEL, PIXEL);
}

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x) * PIXEL, Math.floor(y) * PIXEL, w * PIXEL, h * PIXEL);
}

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function randomInt(min, max) {
    return Math.floor(random(min, max + 1));
}

function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

// Check if point is inside the bowl (elliptical shape)
function isInsideBowl(x, y, margin = 0) {
    const centerX = BOWL_WIDTH / 2;
    const centerY = BOWL_HEIGHT / 2 + 8;
    const radiusX = BOWL_WIDTH / 2 - 16 - margin;
    const radiusY = BOWL_HEIGHT / 2 - 20 - margin;
    
    const normalizedX = (x - centerX) / radiusX;
    const normalizedY = (y - centerY) / radiusY;
    
    return (normalizedX * normalizedX + normalizedY * normalizedY) <= 1;
}

// ============================================
// BOWL RENDERING
// ============================================

function drawBowl() {
    const centerX = BOWL_WIDTH / 2;
    const centerY = BOWL_HEIGHT / 2 + 8;
    const outerRadiusX = BOWL_WIDTH / 2 - 8;
    const outerRadiusY = BOWL_HEIGHT / 2 - 12;
    const innerRadiusX = outerRadiusX - 4;
    const innerRadiusY = outerRadiusY - 4;
    
    // Draw glass outline (outer edge) - darker border
    for (let y = 15; y < BOWL_HEIGHT - 8; y++) {
        for (let x = 8; x < BOWL_WIDTH - 8; x++) {
            const normX = (x - centerX) / outerRadiusX;
            const normY = (y - centerY) / outerRadiusY;
            const distOuter = normX * normX + normY * normY;
            
            const normXInner = (x - centerX) / innerRadiusX;
            const normYInner = (y - centerY) / innerRadiusY;
            const distInner = normXInner * normXInner + normYInner * normYInner;
            
            // Glass thickness band
            if (distOuter <= 1 && distInner > 1) {
                // Glass edge gradient
                const edgeFactor = (distOuter - 0.85) / 0.15;
                if (edgeFactor > 0.7) {
                    drawPixel(x, y, '#7ab8d4'); // Outer dark edge
                } else if (edgeFactor > 0.3) {
                    drawPixel(x, y, '#a8d8ea'); // Mid glass
                } else {
                    drawPixel(x, y, '#c5e8f2'); // Inner light edge
                }
            }
        }
    }
    
    // Draw water inside the bowl
    for (let y = 18; y < BOWL_HEIGHT - 12; y++) {
        for (let x = 12; x < BOWL_WIDTH - 12; x++) {
            const normX = (x - centerX) / (innerRadiusX - 2);
            const normY = (y - centerY) / (innerRadiusY - 2);
            if (normX * normX + normY * normY <= 1) {
                // Water gradient from top to bottom
                const depth = (y - 18) / (BOWL_HEIGHT - 35);
                let color;
                if (depth < 0.08) {
                    color = COLORS.waterSurface;
                } else if (depth < 0.4) {
                    color = COLORS.waterLight;
                } else if (depth < 0.75) {
                    color = COLORS.waterMid;
                } else {
                    color = COLORS.waterDark;
                }
                drawPixel(x, y, color);
            }
        }
    }
    
    // Subtle shine highlights that follow the bowl curve
    // These are small accent highlights, not big bars
    for (let y = 45; y < 85; y++) {
        const progress = (y - 45) / 40;
        // Follow the ellipse curve on the left side
        const angle = Math.PI / 2 + progress * 0.6 - 0.3;
        const highlightX = centerX + Math.cos(angle) * (innerRadiusX - 6);
        const highlightY = centerY + Math.sin(angle) * (innerRadiusY - 6);
        
        if (y % 3 === 0) { // Dithered/pixelated look
            drawPixel(highlightX, highlightY - 20, 'rgba(255, 255, 255, 0.35)');
        }
    }
    
    // Small corner shine (subtle)
    drawPixel(centerX - innerRadiusX + 15, 40, 'rgba(255, 255, 255, 0.4)');
    drawPixel(centerX - innerRadiusX + 16, 41, 'rgba(255, 255, 255, 0.3)');
    drawPixel(centerX - innerRadiusX + 14, 41, 'rgba(255, 255, 255, 0.3)');
    
    // Bowl base/stand
    const baseLeft = centerX - 25;
    const baseRight = centerX + 25;
    for (let x = baseLeft; x < baseRight; x++) {
        drawPixel(x, BOWL_HEIGHT - 10, '#a0a0a0');
        drawPixel(x, BOWL_HEIGHT - 9, '#888888');
        drawPixel(x, BOWL_HEIGHT - 8, '#707070');
    }
    
    // Base edges
    drawPixel(baseLeft - 1, BOWL_HEIGHT - 9, '#909090');
    drawPixel(baseRight, BOWL_HEIGHT - 9, '#909090');
}

// ============================================
// GRAVEL
// ============================================

function initGravel() {
    state.gravel = [];
    for (let x = 30; x < BOWL_WIDTH - 30; x += 2) {
        const baseY = BOWL_HEIGHT - 25;
        const height = randomInt(3, 7);
        for (let h = 0; h < height; h++) {
            const y = baseY + h;
            if (isInsideBowl(x, y, 4)) {
                state.gravel.push({
                    x: x + random(-0.5, 0.5),
                    y: y,
                    color: randomChoice(COLORS.gravel),
                    size: randomInt(1, 3)
                });
            }
        }
    }
}

function drawGravel() {
    state.gravel.forEach(g => {
        drawRect(g.x, g.y, g.size, g.size, g.color);
    });
}

// ============================================
// PLANTS (Seaweed)
// ============================================

function initPlants() {
    state.plants = [];
    
    // Add a few seaweed plants - spread across the bigger bowl
    const plantPositions = [40, 60, 85, BOWL_WIDTH - 85, BOWL_WIDTH - 60, BOWL_WIDTH - 40];
    
    plantPositions.forEach(baseX => {
        const height = randomInt(25, 45);
        const segments = [];
        
        for (let i = 0; i < height; i++) {
            segments.push({
                offset: 0,
                width: Math.max(1, 4 - Math.floor(i / 12))
            });
        }
        
        state.plants.push({
            x: baseX,
            baseY: BOWL_HEIGHT - 25,
            height: height,
            segments: segments,
            swaySpeed: random(0.02, 0.04),
            swayAmount: random(3, 6),
            phase: random(0, Math.PI * 2)
        });
    });
}

function drawPlants() {
    state.plants.forEach(plant => {
        for (let i = 0; i < plant.height; i++) {
            const segment = plant.segments[i];
            const sway = Math.sin(state.time * plant.swaySpeed + plant.phase + i * 0.15) * plant.swayAmount * (i / plant.height);
            const x = plant.x + sway;
            const y = plant.baseY - i;
            
            if (isInsideBowl(x, y, 6)) {
                // Color gradient from dark at base to light at top
                let color;
                const heightRatio = i / plant.height;
                if (heightRatio < 0.3) {
                    color = COLORS.plantDark;
                } else if (heightRatio < 0.7) {
                    color = COLORS.plantMid;
                } else {
                    color = COLORS.plantLight;
                }
                
                drawRect(x, y, segment.width, 1, color);
            }
        }
    });
}

// ============================================
// CASTLE DECORATION
// ============================================

function initCastle() {
    state.castle = {
        x: BOWL_WIDTH / 2 - 15,
        y: BOWL_HEIGHT - 50
    };
}

function drawCastle() {
    const c = state.castle;
    const s = 1.8; // Scale factor for bigger castle
    
    // Main tower (center)
    drawRect(c.x + 6 * s, c.y, 12 * s, 22 * s, COLORS.castleMain);
    drawRect(c.x + 6 * s, c.y, 12 * s, 3 * s, COLORS.castleLight);
    
    // Battlements on main tower
    for (let i = 0; i < 6; i++) {
        drawRect(c.x + 6 * s + i * 2 * s, c.y - 3 * s, 1 * s, 3 * s, COLORS.castleMain);
    }
    
    // Left tower
    drawRect(c.x, c.y + 6 * s, 7 * s, 16 * s, COLORS.castleMain);
    drawRect(c.x, c.y + 6 * s, 7 * s, 2 * s, COLORS.castleLight);
    drawRect(c.x, c.y + 3 * s, 2 * s, 3 * s, COLORS.castleMain);
    drawRect(c.x + 3 * s, c.y + 3 * s, 2 * s, 3 * s, COLORS.castleMain);
    drawRect(c.x + 6 * s, c.y + 3 * s, 1 * s, 3 * s, COLORS.castleMain);
    
    // Right tower
    drawRect(c.x + 17 * s, c.y + 6 * s, 7 * s, 16 * s, COLORS.castleMain);
    drawRect(c.x + 17 * s, c.y + 6 * s, 7 * s, 2 * s, COLORS.castleLight);
    drawRect(c.x + 17 * s, c.y + 3 * s, 1 * s, 3 * s, COLORS.castleMain);
    drawRect(c.x + 19 * s, c.y + 3 * s, 2 * s, 3 * s, COLORS.castleMain);
    drawRect(c.x + 22 * s, c.y + 3 * s, 2 * s, 3 * s, COLORS.castleMain);
    
    // Door (archway)
    drawRect(c.x + 9 * s, c.y + 14 * s, 6 * s, 8 * s, COLORS.castleWindow);
    drawRect(c.x + 10 * s, c.y + 12 * s, 4 * s, 2 * s, COLORS.castleWindow);
    
    // Windows
    drawRect(c.x + 10 * s, c.y + 5 * s, 4 * s, 4 * s, COLORS.castleWindow);
    drawRect(c.x + 2 * s, c.y + 11 * s, 3 * s, 3 * s, COLORS.castleWindow);
    drawRect(c.x + 19 * s, c.y + 11 * s, 3 * s, 3 * s, COLORS.castleWindow);
    
    // Shadow
    drawRect(c.x + 3 * s, c.y + 22 * s, 18 * s, 2 * s, 'rgba(0,0,0,0.2)');
}

// ============================================
// FISH
// ============================================

function createFish(x, y) {
    const colorSchemes = [
        { body: COLORS.fishOrange, name: 'orange' },
        { body: COLORS.fishGold, name: 'gold' },
        { body: COLORS.fishRed, name: 'red' }
    ];
    
    const scheme = randomChoice(colorSchemes);
    const hasSpots = Math.random() > 0.6;
    const spotColor = scheme.name === 'gold' ? '#ff8c42' : '#ffffff';
    
    return {
        x: x || random(45, BOWL_WIDTH - 45),
        y: y || random(40, BOWL_HEIGHT - 55),
        targetX: random(45, BOWL_WIDTH - 45),
        targetY: random(40, BOWL_HEIGHT - 55),
        speed: random(0.4, 0.8),
        size: random(1.0, 1.6),
        direction: Math.random() > 0.5 ? 1 : -1,
        colors: scheme.body,
        hasSpots: hasSpots,
        spotColor: spotColor,
        tailPhase: random(0, Math.PI * 2),
        tailSpeed: random(0.15, 0.25),
        wobble: 0,
        scared: false,
        scaredTimer: 0,
        targetingFood: null
    };
}

function drawFish(fish) {
    const x = Math.floor(fish.x);
    const y = Math.floor(fish.y);
    const dir = fish.direction;
    const size = fish.size;
    
    // Tail animation
    const tailWag = Math.sin(state.time * fish.tailSpeed + fish.tailPhase) * 2;
    
    // Colors
    const bodyColor = fish.colors[0];
    const bodyLight = fish.colors[1];
    const bodyHighlight = fish.colors[2];
    
    // Scale factor
    const s = size;
    
    // Tail (animated)
    const tailX = x - dir * 6 * s + tailWag * dir * 0.5;
    drawPixel(tailX, y - 2 * s, bodyColor);
    drawPixel(tailX, y - 1 * s, bodyColor);
    drawPixel(tailX, y, bodyColor);
    drawPixel(tailX, y + 1 * s, bodyColor);
    drawPixel(tailX, y + 2 * s, bodyColor);
    drawPixel(tailX - dir, y - 1 * s, bodyColor);
    drawPixel(tailX - dir, y, bodyColor);
    drawPixel(tailX - dir, y + 1 * s, bodyColor);
    
    // Body (oval shape)
    drawRect(x - 4 * s * dir, y - 1 * s, 2 * s, 3 * s, bodyColor);
    drawRect(x - 2 * s * dir, y - 2 * s, 3 * s, 5 * s, bodyColor);
    drawRect(x + 1 * s * dir, y - 2 * s, 2 * s, 4 * s, bodyColor);
    
    // Body highlight
    drawPixel(x - 1 * s * dir, y - 1 * s, bodyLight);
    drawPixel(x, y - 1 * s, bodyLight);
    drawPixel(x - 1 * s * dir, y, bodyHighlight);
    
    // Dorsal fin (top)
    drawPixel(x - 1 * s * dir, y - 3 * s, bodyColor);
    drawPixel(x, y - 3 * s, bodyColor);
    
    // Bottom fin
    drawPixel(x - 1 * s * dir, y + 2 * s, bodyColor);
    
    // Eye
    const eyeX = x + 2 * s * dir;
    const eyeY = y - 1 * s;
    drawPixel(eyeX, eyeY, '#ffffff');
    drawPixel(eyeX + (dir > 0 ? 0.5 : -0.5), eyeY, '#000000');
    
    // Spots (if any)
    if (fish.hasSpots) {
        drawPixel(x - 2 * s * dir, y, fish.spotColor);
        drawPixel(x, y + 1 * s, fish.spotColor);
    }
    
    // Mouth
    drawPixel(x + 3 * s * dir, y, '#ff9999');
}

function updateFish(fish) {
    // Check if targeting food
    if (fish.targetingFood && state.food.length > 0) {
        const foodTarget = state.food.find(f => f === fish.targetingFood);
        if (foodTarget && !foodTarget.eaten) {
            fish.targetX = foodTarget.x;
            fish.targetY = foodTarget.y;
            
            // Eat food if close enough
            if (distance(fish.x, fish.y, foodTarget.x, foodTarget.y) < 5) {
                foodTarget.eaten = true;
                fish.targetingFood = null;
            }
        } else {
            fish.targetingFood = null;
        }
    }
    
    // Scared behavior
    if (fish.scared) {
        fish.scaredTimer--;
        if (fish.scaredTimer <= 0) {
            fish.scared = false;
            fish.speed = random(0.3, 0.6);
        }
    }
    
    // Move towards target
    const dx = fish.targetX - fish.x;
    const dy = fish.targetY - fish.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist > 2) {
        fish.x += (dx / dist) * fish.speed;
        fish.y += (dy / dist) * fish.speed;
        
        // Update direction based on movement
        if (Math.abs(dx) > 0.5) {
            fish.direction = dx > 0 ? 1 : -1;
        }
    } else {
        // Pick new target
        if (!fish.targetingFood) {
            fish.targetX = random(45, BOWL_WIDTH - 45);
            fish.targetY = random(35, BOWL_HEIGHT - 50);
            
            // Make sure target is inside bowl
            let attempts = 0;
            while (!isInsideBowl(fish.targetX, fish.targetY, 15) && attempts < 20) {
                fish.targetX = random(45, BOWL_WIDTH - 45);
                fish.targetY = random(35, BOWL_HEIGHT - 50);
                attempts++;
            }
        }
    }
    
    // Add slight wobble
    fish.wobble = Math.sin(state.time * 0.1 + fish.tailPhase) * 0.3;
    fish.y += fish.wobble * 0.1;
    
    // Keep fish inside bowl
    if (!isInsideBowl(fish.x, fish.y, 8)) {
        fish.targetX = BOWL_WIDTH / 2;
        fish.targetY = BOWL_HEIGHT / 2;
    }
}

// ============================================
// BUBBLES
// ============================================

function createBubble(x, y) {
    return {
        x: x || random(50, BOWL_WIDTH - 50),
        y: y || BOWL_HEIGHT - 35,
        size: randomInt(1, 4),
        speed: random(0.4, 1.0),
        wobblePhase: random(0, Math.PI * 2),
        wobbleSpeed: random(0.05, 0.1)
    };
}

function drawBubble(bubble) {
    const x = Math.floor(bubble.x);
    const y = Math.floor(bubble.y);
    
    if (bubble.size === 1) {
        drawPixel(x, y, COLORS.bubble);
    } else if (bubble.size === 2) {
        drawPixel(x, y, COLORS.bubble);
        drawPixel(x + 1, y, COLORS.bubble);
        drawPixel(x, y + 1, COLORS.bubble);
        drawPixel(x + 1, y + 1, COLORS.bubble);
        drawPixel(x, y, COLORS.bubbleHighlight);
    } else {
        drawPixel(x, y - 1, COLORS.bubble);
        drawPixel(x - 1, y, COLORS.bubble);
        drawPixel(x, y, COLORS.bubble);
        drawPixel(x + 1, y, COLORS.bubble);
        drawPixel(x, y + 1, COLORS.bubble);
        drawPixel(x - 1, y - 1, COLORS.bubbleHighlight);
    }
}

function updateBubble(bubble) {
    bubble.y -= bubble.speed;
    bubble.x += Math.sin(state.time * bubble.wobbleSpeed + bubble.wobblePhase) * 0.3;
    
    // Remove bubble if it reaches the surface
    return bubble.y > 22 && isInsideBowl(bubble.x, bubble.y, 6);
}

// ============================================
// FOOD
// ============================================

function createFood(x, y) {
    return {
        x: x,
        y: y,
        targetY: random(70, 110),
        speed: random(0.15, 0.3),
        eaten: false,
        size: randomInt(3, 5),
        color: randomChoice(['#d4a574', '#c9956c', '#e8c4a0', '#bf8654']) // Fish food colors
    };
}

function drawFood(food) {
    if (food.eaten) return;
    
    const x = Math.floor(food.x);
    const y = Math.floor(food.y);
    const s = food.size;
    
    // Draw fish food pellet with pixel art style - bright orange/tan colors
    // Main body
    drawRect(x, y, s, s, food.color);
    
    // Outer glow/border for visibility
    drawRect(x - 1, y, 1, s, '#c97c3a');
    drawRect(x + s, y, 1, s, '#8b5a2b');
    drawRect(x, y - 1, s, 1, '#e8b878');
    drawRect(x, y + s, s, 1, '#8b5a2b');
    
    // Highlight (top-left)
    drawPixel(x, y, '#ffe4c4');
    
    // Shadow (bottom-right)
    drawPixel(x + s - 1, y + s - 1, '#8b4513');
}

function updateFood(food) {
    if (food.eaten) return false;
    
    // Sink slowly until reaching target depth
    if (food.y < food.targetY) {
        food.y += food.speed;
    }
    
    // Slight horizontal drift
    food.x += Math.sin(state.time * 0.05 + food.x) * 0.05;
    
    // Keep food inside bowl (less strict margin)
    return isInsideBowl(food.x, food.y, 0);
}

// ============================================
// INTERACTIONS
// ============================================

function addFish() {
    if (state.fishes.length < 10) {
        state.fishes.push(createFish());
    }
}

function feedFish() {
    // Drop 3-5 food pellets from the top of the water
    const numPellets = randomInt(3, 5);
    for (let i = 0; i < numPellets; i++) {
        const foodX = random(70, BOWL_WIDTH - 70);
        const foodY = random(45, 55); // Start near top of water but inside bowl
        const food = createFood(foodX, foodY);
        state.food.push(food);
        
        // Make fish target food
        if (state.fishes.length > 0) {
            const fish = state.fishes[i % state.fishes.length];
            fish.targetingFood = food;
        }
    }
}

function scatterFish() {
    state.fishes.forEach(fish => {
        fish.scared = true;
        fish.scaredTimer = randomInt(60, 120);
        fish.speed = random(1.5, 2.5);
        fish.targetingFood = null;
        
        // Pick random escape point
        fish.targetX = random(40, BOWL_WIDTH - 40);
        fish.targetY = random(30, BOWL_HEIGHT - 50);
        
        // Make sure it's inside the bowl
        let attempts = 0;
        while (!isInsideBowl(fish.targetX, fish.targetY, 18) && attempts < 20) {
            fish.targetX = random(40, BOWL_WIDTH - 40);
            fish.targetY = random(30, BOWL_HEIGHT - 50);
            attempts++;
        }
    });
    
    // Add some panic bubbles
    for (let i = 0; i < 8; i++) {
        state.bubbles.push(createBubble());
    }
}

// ============================================
// WEATHER SYSTEM
// ============================================

const weatherState = {
    current: 'sunny',
    types: ['sunny', 'rainy', 'snowy'],
    changeInterval: 15000, // Change weather every 15 seconds
    raindrops: [],
    snowflakes: []
};

function initWeather() {
    const sky = document.getElementById('sky');
    const sun = document.getElementById('sun');
    const clouds = document.getElementById('clouds');
    const rain = document.getElementById('rain');
    const snow = document.getElementById('snow');
    
    // Create raindrops (more for larger window)
    for (let i = 0; i < 60; i++) {
        const raindrop = document.createElement('div');
        raindrop.className = 'raindrop';
        raindrop.style.left = `${Math.random() * 100}%`;
        raindrop.style.animationDelay = `${Math.random() * 1}s`;
        raindrop.style.animationDuration = `${0.8 + Math.random() * 0.5}s`;
        rain.appendChild(raindrop);
    }
    
    // Create snowflakes (more for larger window)
    for (let i = 0; i < 50; i++) {
        const snowflake = document.createElement('div');
        snowflake.className = 'snowflake';
        snowflake.style.left = `${Math.random() * 100}%`;
        snowflake.style.animationDelay = `${Math.random() * 5}s`;
        snowflake.style.animationDuration = `${4 + Math.random() * 3}s`;
        snowflake.style.width = `${6 + Math.random() * 6}px`;
        snowflake.style.height = snowflake.style.width;
        snow.appendChild(snowflake);
    }
    
    // Set initial weather
    setWeather('sunny');
    
    // Change weather periodically
    setInterval(() => {
        const newWeather = weatherState.types[Math.floor(Math.random() * weatherState.types.length)];
        setWeather(newWeather);
    }, weatherState.changeInterval);
}

function setWeather(type) {
    const sky = document.getElementById('sky');
    const sun = document.getElementById('sun');
    const clouds = document.getElementById('clouds');
    const rain = document.getElementById('rain');
    const snow = document.getElementById('snow');
    
    weatherState.current = type;
    
    // Reset classes
    sky.className = 'sky ' + type;
    
    // Update elements based on weather
    switch (type) {
        case 'sunny':
            sun.classList.remove('hidden');
            clouds.classList.remove('visible');
            rain.classList.remove('active');
            snow.classList.remove('active');
            break;
        case 'rainy':
            sun.classList.add('hidden');
            clouds.classList.add('visible');
            rain.classList.add('active');
            snow.classList.remove('active');
            break;
        case 'snowy':
            sun.classList.add('hidden');
            clouds.classList.add('visible');
            rain.classList.remove('active');
            snow.classList.add('active');
            break;
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

document.getElementById('addFish').addEventListener('click', addFish);
document.getElementById('feedFish').addEventListener('click', feedFish);
document.getElementById('scatterFish').addEventListener('click', scatterFish);

canvas.addEventListener('click', (e) => {
    scatterFish();
});

// ============================================
// MAIN GAME LOOP
// ============================================

function init() {
    initGravel();
    initPlants();
    initCastle();
    initWeather();
    
    // Add initial fish (a cute couple!)
    state.fishes.push(createFish(70, 70));
    state.fishes.push(createFish(130, 85));
    
    // Add some initial bubbles
    for (let i = 0; i < 5; i++) {
        state.bubbles.push(createBubble());
    }
}

function update() {
    state.time++;
    
    // Update fish
    state.fishes.forEach(updateFish);
    
    // Update bubbles
    state.bubbles = state.bubbles.filter(updateBubble);
    
    // Randomly add new bubbles
    if (Math.random() < 0.02) {
        state.bubbles.push(createBubble());
    }
    
    // Update food
    state.food = state.food.filter(f => updateFood(f) && !f.eaten);
}

function render() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw bowl and water
    drawBowl();
    
    // Draw gravel (behind everything)
    drawGravel();
    
    // Draw castle
    drawCastle();
    
    // Draw plants
    drawPlants();
    
    // Draw food
    state.food.forEach(drawFood);
    
    // Draw fish
    state.fishes.forEach(drawFish);
    
    // Draw bubbles (in front)
    state.bubbles.forEach(drawBubble);
}

function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

// Start the game
init();
gameLoop();

