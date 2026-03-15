/* ═══════════════════════════════════════════
   TETRIS – Game Engine
   ═══════════════════════════════════════════ */

// ── Constants ─────────────────────────────
const COLS = 10;
const ROWS = 20;
const CELL = 30;  // px per cell on game canvas
const PREVIEW_CELL = 20;

const COLORS = {
    I: '#00e5ff',
    O: '#ffea00',
    T: '#b040e0',
    S: '#00e676',
    Z: '#ff1744',
    J: '#2979ff',
    L: '#ff9100'
};

const GLOW = {
    I: 'rgba(0,229,255,0.5)',
    O: 'rgba(255,234,0,0.5)',
    T: 'rgba(176,64,224,0.5)',
    S: 'rgba(0,230,118,0.5)',
    Z: 'rgba(255,23,68,0.5)',
    J: 'rgba(41,121,255,0.5)',
    L: 'rgba(255,145,0,0.5)'
};

// Shapes defined as arrays of rotations; each rotation is a 2D matrix
const SHAPES = {
    I: [
        [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
        [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
        [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
        [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]]
    ],
    O: [
        [[1, 1], [1, 1]]
    ],
    T: [
        [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
        [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
        [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
        [[0, 1, 0], [1, 1, 0], [0, 1, 0]]
    ],
    S: [
        [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
        [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
        [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
        [[1, 0, 0], [1, 1, 0], [0, 1, 0]]
    ],
    Z: [
        [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
        [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
        [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
        [[0, 1, 0], [1, 1, 0], [1, 0, 0]]
    ],
    J: [
        [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
        [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
        [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
        [[0, 1, 0], [0, 1, 0], [1, 1, 0]]
    ],
    L: [
        [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
        [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
        [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
        [[1, 1, 0], [0, 1, 0], [0, 1, 0]]
    ]
};

const PIECE_TYPES = Object.keys(SHAPES);

// SRS wall kick data (for T,S,Z,J,L)
const WALL_KICKS = {
    '0>1': [[-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '1>0': [[1, 0], [1, 1], [0, -2], [1, -2]],
    '1>2': [[1, 0], [1, 1], [0, -2], [1, -2]],
    '2>1': [[-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '2>3': [[1, 0], [1, -1], [0, 2], [1, 2]],
    '3>2': [[-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '3>0': [[-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '0>3': [[1, 0], [1, 1], [0, -2], [1, -2]]
};

const I_WALL_KICKS = {
    '0>1': [[-2, 0], [1, 0], [-2, 1], [1, -2]],
    '1>0': [[2, 0], [-1, 0], [2, -1], [-1, 2]],
    '1>2': [[-1, 0], [2, 0], [-1, -2], [2, 1]],
    '2>1': [[1, 0], [-2, 0], [1, 2], [-2, -1]],
    '2>3': [[2, 0], [-1, 0], [2, -1], [-1, 2]],
    '3>2': [[-2, 0], [1, 0], [-2, 1], [1, -2]],
    '3>0': [[1, 0], [-2, 0], [1, 2], [-2, -1]],
    '0>3': [[-1, 0], [2, 0], [-1, -2], [2, 1]]
};

// ── Scoring ───────────────────────────────
const LINE_POINTS = [0, 100, 300, 500, 800];

// ── DOM Elements ──────────────────────────
const gameCanvas = document.getElementById('gameCanvas');
const gameCtx = gameCanvas.getContext('2d');
const holdCanvas = document.getElementById('holdCanvas');
const holdCtx = holdCanvas.getContext('2d');
const nextCanvases = [0, 1, 2].map(i => {
    const c = document.getElementById('nextCanvas' + i);
    return { canvas: c, ctx: c.getContext('2d') };
});
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const linesEl = document.getElementById('lines');

// ── Game State ────────────────────────────
let board = [];
let currentPiece = null;
let holdPiece = null;
let holdUsed = false;
let nextQueue = [];
let bag = [];
let score = 0;
let level = 1;
let linesCleared = 0;
let gameRunning = false;
let gamePaused = false;
let gameOver = false;
let dropInterval = 1000;
let lastDrop = 0;
let animationId = null;
let lockDelay = 500;
let lockTimer = 0;
let lockStarted = false;

// ── Board Helpers ─────────────────────────
function createBoard() {
    const b = [];
    for (let r = 0; r < ROWS; r++) {
        b.push(new Array(COLS).fill(null));
    }
    return b;
}

// ── Bag Randomizer (7-bag) ────────────────
function fillBag() {
    bag = [...PIECE_TYPES];
    for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
    }
}

function nextPieceType() {
    if (bag.length === 0) fillBag();
    return bag.pop();
}

function fillQueue() {
    while (nextQueue.length < 3) {
        nextQueue.push(nextPieceType());
    }
}

// ── Piece Object ──────────────────────────
function createPiece(type) {
    const rotations = SHAPES[type];
    const shape = rotations[0];
    return {
        type,
        rotation: 0,
        shape,
        x: Math.floor((COLS - shape[0].length) / 2),
        y: type === 'I' ? -1 : 0
    };
}

function getShape(type, rotation) {
    const rots = SHAPES[type];
    return rots[rotation % rots.length];
}

// ── Collision Detection ───────────────────
function collides(shape, px, py) {
    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c]) {
                const nx = px + c;
                const ny = py + r;
                if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
                if (ny >= 0 && board[ny][nx]) return true;
            }
        }
    }
    return false;
}

// ── Movement ──────────────────────────────
function movePiece(dx, dy) {
    const nx = currentPiece.x + dx;
    const ny = currentPiece.y + dy;
    if (!collides(currentPiece.shape, nx, ny)) {
        currentPiece.x = nx;
        currentPiece.y = ny;
        if (dy === 0) resetLock(); // horizontal move resets lock
        return true;
    }
    return false;
}

function rotatePiece(dir) {
    const type = currentPiece.type;
    const rots = SHAPES[type];
    if (rots.length === 1) return; // O-piece
    const oldRot = currentPiece.rotation;
    const newRot = (oldRot + dir + rots.length) % rots.length;
    const newShape = rots[newRot];

    // Try basic rotation
    if (!collides(newShape, currentPiece.x, currentPiece.y)) {
        currentPiece.shape = newShape;
        currentPiece.rotation = newRot;
        resetLock();
        return;
    }

    // Wall kicks
    const kickKey = oldRot + '>' + newRot;
    const kicks = type === 'I' ? I_WALL_KICKS[kickKey] : WALL_KICKS[kickKey];
    if (kicks) {
        for (const [kx, ky] of kicks) {
            if (!collides(newShape, currentPiece.x + kx, currentPiece.y - ky)) {
                currentPiece.x += kx;
                currentPiece.y -= ky;
                currentPiece.shape = newShape;
                currentPiece.rotation = newRot;
                resetLock();
                return;
            }
        }
    }
}

function hardDrop() {
    let dropped = 0;
    while (movePiece(0, 1)) dropped++;
    score += dropped * 2;
    lockPiece();
}

function getGhostY() {
    let gy = currentPiece.y;
    while (!collides(currentPiece.shape, currentPiece.x, gy + 1)) {
        gy++;
    }
    return gy;
}

// ── Lock Piece ────────────────────────────
function resetLock() {
    lockStarted = false;
    lockTimer = 0;
}

function lockPiece() {
    const { shape, type, x, y } = currentPiece;
    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c]) {
                const by = y + r;
                const bx = x + c;
                if (by < 0) {
                    endGame();
                    return;
                }
                board[by][bx] = type;
            }
        }
    }
    clearLines();
    holdUsed = false;
    spawnPiece();
}

// ── Line Clear ────────────────────────────
function clearLines() {
    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r].every(cell => cell !== null)) {
            board.splice(r, 1);
            board.unshift(new Array(COLS).fill(null));
            cleared++;
            r++; // recheck this row
        }
    }
    if (cleared > 0) {
        linesCleared += cleared;
        score += LINE_POINTS[cleared] * level;
        level = Math.floor(linesCleared / 10) + 1;
        dropInterval = Math.max(50, 1000 - (level - 1) * 80);
        updateStats();
        // Flash effect
        document.querySelector('.board-wrapper').classList.add('flash');
        setTimeout(() => document.querySelector('.board-wrapper').classList.remove('flash'), 300);
    }
}

// ── Spawn ─────────────────────────────────
function spawnPiece() {
    fillQueue();
    const type = nextQueue.shift();
    fillQueue();
    currentPiece = createPiece(type);
    resetLock();
    if (collides(currentPiece.shape, currentPiece.x, currentPiece.y)) {
        endGame();
    }
    drawNextPieces();
}

// ── Hold ──────────────────────────────────
function holdCurrentPiece() {
    if (holdUsed) return;
    holdUsed = true;
    const type = currentPiece.type;
    if (holdPiece) {
        const prev = holdPiece;
        holdPiece = type;
        currentPiece = createPiece(prev);
    } else {
        holdPiece = type;
        spawnPiece();
    }
    drawHoldPiece();
}

// ── Drawing ───────────────────────────────
function drawCell(ctx, x, y, type, size, alpha = 1) {
    const color = COLORS[type];
    const glow = GLOW[type];

    ctx.globalAlpha = alpha;

    // Shadow / glow
    ctx.shadowColor = glow;
    ctx.shadowBlur = 8;

    // Main cell
    ctx.fillStyle = color;
    const pad = 1;
    ctx.beginPath();
    roundRect(ctx, x * size + pad, y * size + pad, size - pad * 2, size - pad * 2, 4);
    ctx.fill();

    // Highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x * size + pad + 2, y * size + pad + 2, size - pad * 2 - 4, 3);

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
}

function drawBoard() {
    gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    // Grid lines
    gameCtx.strokeStyle = 'rgba(255,255,255,0.03)';
    gameCtx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
        gameCtx.beginPath();
        gameCtx.moveTo(c * CELL, 0);
        gameCtx.lineTo(c * CELL, ROWS * CELL);
        gameCtx.stroke();
    }
    for (let r = 1; r < ROWS; r++) {
        gameCtx.beginPath();
        gameCtx.moveTo(0, r * CELL);
        gameCtx.lineTo(COLS * CELL, r * CELL);
        gameCtx.stroke();
    }

    // Locked cells
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c]) {
                drawCell(gameCtx, c, r, board[r][c], CELL);
            }
        }
    }
}

function drawGhost() {
    if (!currentPiece) return;
    const gy = getGhostY();
    const { shape, type, x } = currentPiece;
    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c]) {
                const dy = gy + r;
                if (dy >= 0) {
                    drawCell(gameCtx, x + c, dy, type, CELL, 0.18);
                }
            }
        }
    }
}

function drawCurrentPiece() {
    if (!currentPiece) return;
    const { shape, type, x, y } = currentPiece;
    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c]) {
                const dy = y + r;
                if (dy >= 0) {
                    drawCell(gameCtx, x + c, dy, type, CELL);
                }
            }
        }
    }
}

function drawPreview(ctx, canvas, type) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!type) return;
    const shape = SHAPES[type][0];
    const rows = shape.length;
    const cols = shape[0].length;
    const offsetX = (canvas.width - cols * PREVIEW_CELL) / 2;
    const offsetY = (canvas.height - rows * PREVIEW_CELL) / 2;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (shape[r][c]) {
                drawCell(ctx, c, r, type, PREVIEW_CELL);
            }
        }
    }
    ctx.restore();
}

function drawHoldPiece() {
    drawPreview(holdCtx, holdCanvas, holdPiece);
}

function drawNextPieces() {
    for (let i = 0; i < 3; i++) {
        const type = nextQueue[i] || null;
        drawPreview(nextCanvases[i].ctx, nextCanvases[i].canvas, type);
    }
}

function updateStats() {
    scoreEl.textContent = score;
    levelEl.textContent = level;
    linesEl.textContent = linesCleared;
}

// ── Game Loop ─────────────────────────────
function gameLoop(timestamp) {
    if (!gameRunning || gamePaused) {
        animationId = requestAnimationFrame(gameLoop);
        return;
    }

    // Auto drop
    if (timestamp - lastDrop > dropInterval) {
        if (!movePiece(0, 1)) {
            // Piece can't move down – start lock delay
            if (!lockStarted) {
                lockStarted = true;
                lockTimer = timestamp;
            }
        } else {
            resetLock();
        }
        lastDrop = timestamp;
    }

    // Lock delay
    if (lockStarted && timestamp - lockTimer > lockDelay) {
        if (!movePiece(0, 1)) {
            lockPiece();
        }
        resetLock();
    }

    // Draw
    drawBoard();
    drawGhost();
    drawCurrentPiece();
    updateStats();

    animationId = requestAnimationFrame(gameLoop);
}

// ── Game Control ──────────────────────────
function startGame() {
    board = createBoard();
    score = 0;
    level = 1;
    linesCleared = 0;
    dropInterval = 1000;
    holdPiece = null;
    holdUsed = false;
    bag = [];
    nextQueue = [];
    gameOver = false;
    gameRunning = true;
    gamePaused = false;
    fillQueue();
    spawnPiece();
    drawHoldPiece();
    drawNextPieces();
    updateStats();
    overlay.classList.add('hidden');
    lastDrop = performance.now();
    if (animationId) cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(gameLoop);
}

function endGame() {
    gameRunning = false;
    gameOver = true;
    overlayTitle.textContent = 'KONEC IGRE';
    overlayText.textContent = 'Točke: ' + score + ' · ENTER / tapni za novo igro';
    overlay.classList.remove('hidden');
}

function togglePause() {
    if (!gameRunning || gameOver) return;
    gamePaused = !gamePaused;
    if (gamePaused) {
        overlayTitle.textContent = 'PAVZA';
        overlayText.textContent = 'P = nadaljevanje · R = nova igra';
        overlay.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
        lastDrop = performance.now();
    }
}

// ── Input ─────────────────────────────────
document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        if (!gameRunning || gameOver) {
            startGame();
            return;
        }
    }

    if (!gameRunning || gameOver) return;

    if (e.key === 'p' || e.key === 'P') {
        togglePause();
        return;
    }

    if (gamePaused) {
        if (e.key === 'r' || e.key === 'R') {
            startGame();
        }
        return;
    }

    switch (e.key) {
        case 'ArrowLeft':
            movePiece(-1, 0);
            break;
        case 'ArrowRight':
            movePiece(1, 0);
            break;
        case 'ArrowDown':
            if (movePiece(0, 1)) score += 1;
            lastDrop = performance.now();
            break;
        case 'ArrowUp':
            rotatePiece(1);
            break;
        case 'z': case 'Z':
            rotatePiece(-1);
            break;
        case ' ':
            e.preventDefault();
            hardDrop();
            break;
        case 'c': case 'C':
            holdCurrentPiece();
            break;
    }
});

// ── Init ──────────────────────────────────
updateStats();

// ── Mobile Touch Controls ─────────────────
(function setupMobile() {
    // Tap overlay to start/restart
    overlay.addEventListener('click', () => {
        if (!gameRunning || gameOver) {
            startGame();
        }
    });

    // Helper: bind a button to an action, with optional repeat for held buttons
    function bindBtn(id, action, repeat = false) {
        const btn = document.getElementById(id);
        if (!btn) return;

        let interval = null;

        function start(e) {
            e.preventDefault();
            action();
            if (repeat) {
                interval = setInterval(action, 80);
            }
        }

        function stop(e) {
            e.preventDefault();
            if (interval) {
                clearInterval(interval);
                interval = null;
            }
        }

        btn.addEventListener('touchstart', start, { passive: false });
        btn.addEventListener('touchend', stop, { passive: false });
        btn.addEventListener('touchcancel', stop, { passive: false });
        // Also support mouse for testing
        btn.addEventListener('mousedown', start);
        btn.addEventListener('mouseup', stop);
        btn.addEventListener('mouseleave', stop);
    }

    bindBtn('btnLeft', () => {
        if (gameRunning && !gamePaused && !gameOver) movePiece(-1, 0);
    }, true);

    bindBtn('btnRight', () => {
        if (gameRunning && !gamePaused && !gameOver) movePiece(1, 0);
    }, true);

    bindBtn('btnDown', () => {
        if (gameRunning && !gamePaused && !gameOver) {
            if (movePiece(0, 1)) score += 1;
            lastDrop = performance.now();
        }
    }, true);

    bindBtn('btnRotate', () => {
        if (gameRunning && !gamePaused && !gameOver) rotatePiece(1);
    });

    bindBtn('btnDrop', () => {
        if (gameRunning && !gamePaused && !gameOver) hardDrop();
    });

    bindBtn('btnHold', () => {
        if (gameRunning && !gamePaused && !gameOver) holdCurrentPiece();
    });

    bindBtn('btnPause', () => {
        if (gameRunning && !gameOver) togglePause();
    });

    // Prevent scrolling when touching the game canvas
    gameCanvas.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    gameCanvas.addEventListener('touchstart', e => e.preventDefault(), { passive: false });

    // Prevent double-tap zoom on mobile controls
    document.getElementById('mobileControls')?.addEventListener('touchstart', e => {
        if (e.target.closest('.mobile-btn')) {
            e.preventDefault();
        }
    }, { passive: false });
})();
