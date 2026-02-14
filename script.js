// Get canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state variables
let gameRunning = false;
let score = 0;
let gameSpeed = 5;
let frameCount = 0;
let groundOffset = 0;

// Bike object
const bike = {
    x: 150,
    y: 300,
    width: 60,
    height: 40,
    velocityY: 0,
    gravity: 0.6,
    jumpStrength: -12,
    isJumping: false,
    groundY: 300
};

// Array to store obstacles
let obstacles = [];

// Obstacle spawn timer
let obstacleSpawnTimer = 0;
const obstacleSpawnInterval = 100; // Frames between obstacles

// Keyboard input tracking
const keys = {};

// Event listeners for keyboard input
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    // Jump on spacebar
    if (e.key === ' ' && !bike.isJumping && gameRunning) {
        bike.velocityY = bike.jumpStrength;
        bike.isJumping = true;
    }
    
    // Prevent page scroll on arrow keys and space
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Restart button event
document.getElementById('restartBtn').addEventListener('click', restartGame);

// Initialize game
function init() {
    gameRunning = true;
    score = 0;
    gameSpeed = 5;
    frameCount = 0;
    groundOffset = 0;
    obstacles = [];
    obstacleSpawnTimer = 0;
    
    // Reset bike position
    bike.y = bike.groundY;
    bike.velocityY = 0;
    bike.isJumping = false;
    bike.x = 150;
    
    // Hide game over screen
    document.getElementById('gameOver').classList.add('hidden');
    
    // Start game loop
    gameLoop();
}

// Main game loop
function gameLoop() {
    if (!gameRunning) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw sky
    drawSky();
    
    // Draw ground
    drawGround();
    
    // Update bike position
    updateBike();
    
    // Draw bike
    drawBike();
    
    // Spawn and update obstacles
    updateObstacles();
    
    // Draw obstacles
    drawObstacles();
    
    // Check collisions
    checkCollisions();
    
    // Update score
    if (frameCount % 10 === 0) {
        score++;
    }
    
    // Display score
    displayScore();
    
    // Increase difficulty over time
    if (frameCount % 600 === 0 && gameSpeed < 10) {
        gameSpeed += 0.5;
    }
    
    // Update ground scroll
    groundOffset = (groundOffset + gameSpeed) % 40;
    
    frameCount++;
    
    // Continue loop
    requestAnimationFrame(gameLoop);
}

// Draw sky background
function drawSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw sun
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(700, 60, 35, 0, Math.PI * 2);
    ctx.fill();
    
    // Sun glow
    ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(700, 60, 50, 0, Math.PI * 2);
    ctx.fill();
}

// Draw scrolling ground
function drawGround() {
    const groundY = 340;
    
    // Ground base
    ctx.fillStyle = '#8B7355';
    ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
    
    // Grass on top
    ctx.fillStyle = '#5C8C3D';
    ctx.fillRect(0, groundY, canvas.width, 10);
    
    // Road stripes (scrolling)
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    for (let i = -groundOffset; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, groundY + 30);
        ctx.lineTo(i + 20, groundY + 30);
        ctx.stroke();
    }
}

// Update bike physics and position
function updateBike() {
    // Horizontal movement
    if (keys['ArrowRight']) {
        bike.x += 4;
    }
    if (keys['ArrowLeft']) {
        bike.x -= 4;
    }
    
    // Keep bike within canvas bounds
    if (bike.x < 0) bike.x = 0;
    if (bike.x > canvas.width - bike.width) bike.x = canvas.width - bike.width;
    
    // Apply gravity
    bike.velocityY += bike.gravity;
    bike.y += bike.velocityY;
    
    // Ground collision
    if (bike.y >= bike.groundY) {
        bike.y = bike.groundY;
        bike.velocityY = 0;
        bike.isJumping = false;
    }
}

// Draw the bike
function drawBike() {
    // Bike body
    ctx.fillStyle = '#E74C3C';
    ctx.fillRect(bike.x + 15, bike.y + 10, 30, 15);
    
    // Bike seat
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.moveTo(bike.x + 20, bike.y + 10);
    ctx.lineTo(bike.x + 30, bike.y + 5);
    ctx.lineTo(bike.x + 35, bike.y + 10);
    ctx.fill();
    
    // Handlebars
    ctx.strokeStyle = '#34495E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bike.x + 40, bike.y + 12);
    ctx.lineTo(bike.x + 48, bike.y + 8);
    ctx.stroke();
    
    // Front wheel
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.arc(bike.x + 45, bike.y + 30, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Front wheel spokes
    ctx.strokeStyle = '#7F8C8D';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
        const angle = (frameCount * 0.2 + i * Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(bike.x + 45, bike.y + 30);
        ctx.lineTo(
            bike.x + 45 + Math.cos(angle) * 8,
            bike.y + 30 + Math.sin(angle) * 8
        );
        ctx.stroke();
    }
    
    // Back wheel
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.arc(bike.x + 15, bike.y + 30, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Back wheel spokes
    ctx.strokeStyle = '#7F8C8D';
    for (let i = 0; i < 4; i++) {
        const angle = (frameCount * 0.2 + i * Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(bike.x + 15, bike.y + 30);
        ctx.lineTo(
            bike.x + 15 + Math.cos(angle) * 8,
            bike.y + 30 + Math.sin(angle) * 8
        );
        ctx.stroke();
    }
    
    // Rider (stick figure)
    ctx.strokeStyle = '#2C3E50';
    ctx.lineWidth = 2;
    
    // Head
    ctx.beginPath();
    ctx.arc(bike.x + 25, bike.y, 5, 0, Math.PI * 2);
    ctx.stroke();
    
    // Body
    ctx.beginPath();
    ctx.moveTo(bike.x + 25, bike.y + 5);
    ctx.lineTo(bike.x + 25, bike.y + 15);
    ctx.stroke();
    
    // Arms
    ctx.beginPath();
    ctx.moveTo(bike.x + 25, bike.y + 8);
    ctx.lineTo(bike.x + 42, bike.y + 10);
    ctx.stroke();
    
    // Legs
    ctx.beginPath();
    ctx.moveTo(bike.x + 25, bike.y + 15);
    ctx.lineTo(bike.x + 20, bike.y + 25);
    ctx.stroke();
}

// Update obstacles
function updateObstacles() {
    // Spawn new obstacles
    obstacleSpawnTimer++;
    if (obstacleSpawnTimer > obstacleSpawnInterval) {
        spawnObstacle();
        obstacleSpawnTimer = 0;
    }
    
    // Move obstacles left
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= gameSpeed;
        
        // Remove off-screen obstacles
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
        }
    }
}

// Spawn a new obstacle
function spawnObstacle() {
    const types = ['rock', 'box'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    obstacles.push({
        x: canvas.width,
        y: 310,
        width: 30,
        height: 30,
        type: type
    });
}

// Draw obstacles
function drawObstacles() {
    obstacles.forEach(obstacle => {
        if (obstacle.type === 'rock') {
            // Draw rock
            ctx.fillStyle = '#7F8C8D';
            ctx.beginPath();
            ctx.moveTo(obstacle.x + 15, obstacle.y);
            ctx.lineTo(obstacle.x + 30, obstacle.y + 20);
            ctx.lineTo(obstacle.x + 25, obstacle.y + 30);
            ctx.lineTo(obstacle.x + 5, obstacle.y + 30);
            ctx.lineTo(obstacle.x, obstacle.y + 20);
            ctx.closePath();
            ctx.fill();
            
            // Rock highlights
            ctx.fillStyle = '#95A5A6';
            ctx.beginPath();
            ctx.moveTo(obstacle.x + 15, obstacle.y);
            ctx.lineTo(obstacle.x + 20, obstacle.y + 10);
            ctx.lineTo(obstacle.x + 15, obstacle.y + 15);
            ctx.closePath();
            ctx.fill();
        } else {
            // Draw box
            ctx.fillStyle = '#D35400';
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            // Box details
            ctx.strokeStyle = '#E67E22';
            ctx.lineWidth = 2;
            ctx.strokeRect(obstacle.x + 2, obstacle.y + 2, obstacle.width - 4, obstacle.height - 4);
            
            ctx.strokeStyle = '#C0392B';
            ctx.beginPath();
            ctx.moveTo(obstacle.x, obstacle.y);
            ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(obstacle.x + obstacle.width, obstacle.y);
            ctx.lineTo(obstacle.x, obstacle.y + obstacle.height);
            ctx.stroke();
        }
    });
}

// Check for collisions
function checkCollisions() {
    obstacles.forEach(obstacle => {
        // Simple rectangle collision detection
        if (
            bike.x < obstacle.x + obstacle.width &&
            bike.x + bike.width > obstacle.x &&
            bike.y + bike.height - 5 < obstacle.y + obstacle.height &&
            bike.y + bike.height > obstacle.y
        ) {
            gameOver();
        }
    });
}

// Display score on canvas
function displayScore() {
    ctx.fillStyle = '#2C3E50';
    ctx.font = 'bold 28px Arial';
    ctx.fillText('Score: ' + score, 20, 40);
    
    // Display speed
    ctx.font = 'bold 18px Arial';
    ctx.fillText('Speed: ' + gameSpeed.toFixed(1), 20, 70);
}

// Game over function
function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Restart game
function restartGame() {
    init();
}

// Start the game on page load
init();
