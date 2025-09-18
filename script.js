const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreElement = document.getElementById('score');
const gameOverOverlay = document.getElementById('gameOver');
const gameOverText = document.getElementById('gameOverText');
const restartButton = document.getElementById('restartButton');

const gridSize = 20;
const canvasSize = canvas.width / gridSize;
const foodCount = 5;
const gameSpeed = 100; // Logic update interval in ms
const easingFactor = 0.3; // Determines how smooth the movement is

// --- Game State Variables ---
let logicalSnake, visualSnake, foods, score, direction, changingDirection;
let lastLogicUpdateTime = 0;
let gameLoopId = null;
let isGameOver = false;

// --- Food Generation ---
function generateSingleFood() {
    let newFood;
    while (true) {
        let validPosition = true;
        newFood = {
            x: Math.floor(Math.random() * canvasSize),
            y: Math.floor(Math.random() * canvasSize)
        };
        // Check against snake and other foods
        const onSnake = logicalSnake.some(seg => seg.x === newFood.x && seg.y === newFood.y);
        const onFood = foods.some(f => f.x === newFood.x && f.y === newFood.y);
        if (!onSnake && !onFood) break;
    }
    return newFood;
}

function initializeFoods() {
    foods = [];
    for (let i = 0; i < foodCount; i++) {
        foods.push(generateSingleFood());
    }
}

// --- Core Game Logic ---
function updateLogic() {
    if (isGameOver) return;

    changingDirection = false;
    const head = { x: logicalSnake[0].x, y: logicalSnake[0].y };

    switch (direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }

    // Wall collision
    if (head.x < 0 || head.x >= canvasSize || head.y < 0 || head.y >= canvasSize) {
        return handleGameOver();
    }

    // Self collision
    if (logicalSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        return handleGameOver();
    }

    logicalSnake.unshift(head);

    // Food collision
    const eatenFoodIndex = foods.findIndex(f => f.x === head.x && f.y === head.y);
    if (eatenFoodIndex > -1) {
        score++;
        scoreElement.textContent = score;
        foods.splice(eatenFoodIndex, 1);
        foods.push(generateSingleFood());
        // Add a new visual segment at the same position as the last one
        const lastVisualSegment = visualSnake[visualSnake.length - 1];
        visualSnake.push({ x: lastVisualSegment.x, y: lastVisualSegment.y });
    } else {
        logicalSnake.pop();
    }
}

// --- Drawing and Animation ---
function draw() {
    // Clear canvas
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw foods
    ctx.fillStyle = '#d9534f';
    foods.forEach(food => {
        ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
    });

    // Draw snake
    ctx.fillStyle = '#5cb85c';
    visualSnake.forEach(segment => {
        ctx.fillRect(segment.x, segment.y, gridSize, gridSize);
    });
}

function updateVisuals() {
    for (let i = 0; i < logicalSnake.length; i++) {
        const logicalSeg = logicalSnake[i];
        const visualSeg = visualSnake[i];
        
        const targetX = logicalSeg.x * gridSize;
        const targetY = logicalSeg.y * gridSize;

        // Lerp (linear interpolation) for smooth movement
        visualSeg.x += (targetX - visualSeg.x) * easingFactor;
        visualSeg.y += (targetY - visualSeg.y) * easingFactor;
    }
}

// --- Main Game Loop ---
function mainLoop(currentTime) {
    if (isGameOver) return;

    gameLoopId = requestAnimationFrame(mainLoop);

    if (currentTime - lastLogicUpdateTime > gameSpeed) {
        lastLogicUpdateTime = currentTime;
        updateLogic();
    }

    updateVisuals();
    draw();
}

// --- Controls and Game State ---
function changeDirection(event) {
    if (changingDirection) return;

    const keyPressed = event.key;
    const goingUp = direction === 'up';
    const goingDown = direction === 'down';
    const goingLeft = direction === 'left';
    const goingRight = direction === 'right';

    if ((keyPressed === 'ArrowUp' || keyPressed === 'w') && !goingDown) {
        direction = 'up';
        changingDirection = true;
    }
    if ((keyPressed === 'ArrowDown' || keyPressed === 's') && !goingUp) {
        direction = 'down';
        changingDirection = true;
    }
    if ((keyPressed === 'ArrowLeft' || keyPressed === 'a') && !goingRight) {
        direction = 'left';
        changingDirection = true;
    }
    if ((keyPressed === 'ArrowRight' || keyPressed === 'd') && !goingLeft) {
        direction = 'right';
        changingDirection = true;
    }
}

function handleGameOver() {
    isGameOver = true;
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
    gameOverText.textContent = `遊戲結束！你的分數是: ${score}`;
    gameOverOverlay.style.display = 'flex';
}

function restartGame() {
    gameOverOverlay.style.display = 'none';
    startGame();
}

function startGame() {
    // Reset state
    logicalSnake = [{ x: 10, y: 10 }];
    visualSnake = logicalSnake.map(seg => ({ x: seg.x * gridSize, y: seg.y * gridSize }));
    score = 0;
    direction = 'right';
    changingDirection = false;
    isGameOver = false;
    lastLogicUpdateTime = 0;
    scoreElement.textContent = score;

    initializeFoods();

    // Start loop
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    gameLoopId = requestAnimationFrame(mainLoop);
}

// --- Event Listeners ---
document.addEventListener('keydown', changeDirection);
restartButton.addEventListener('click', restartGame);

// --- Initial Start ---
startGame();