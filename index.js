const cells = document.querySelectorAll(".cell");
const statusText = document.querySelector("#statusText");
const restartBtn = document.querySelector("#restartBtn");
const modeSelect = document.querySelector("#modeSelect");
const difficultySelect = document.querySelector("#difficultySelect");
const winConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

let options = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let difficulty = "easy";
let running = false;
let isAIMode = false;

// Enable difficulty selector based on mode
modeSelect.addEventListener("change", () => {
    isAIMode = (modeSelect.value === "ai");
    difficultySelect.disabled = !isAIMode; // Enable/Disable difficulty selector
    restartGame(); // Restart when mode changes
});

// Difficulty change event
difficultySelect.addEventListener("change", () => {
    difficulty = difficultySelect.value;
    restartGame(); // Restart game when difficulty changes
});

initializeGame();

function initializeGame() {
    cells.forEach(cell => cell.addEventListener("click", cellClicked));
    restartBtn.addEventListener("click", restartGame);
    modeSelect.dispatchEvent(new Event('change')); // Initialize on page load
    statusText.textContent = `${currentPlayer}'s turn`;
    running = true;
}

function cellClicked() {
    const cellIndex = this.getAttribute("cellIndex");

    if (options[cellIndex] !== "" || !running) return;

    updateCell(this, cellIndex);
    checkWinner();

    // If AI mode and it's now AI's turn
    if (isAIMode && currentPlayer === "O" && running) {
        setTimeout(aiMove, 500); // slight delay for realism
    }
}

function aiMove() {
    let index;

    if (difficulty === "easy") {
        index = getRandomMove();
    } else if (difficulty === "medium") {
        index = getMediumMove();
    } else {
        index = getBestMove(); // Minimax
    }

    const cell = cells[index];
    updateCell(cell, index);
    checkWinner();
}

function getRandomMove() {
    let emptyIndices = options
        .map((val, idx) => val === "" ? idx : null)
        .filter(idx => idx !== null);
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
}

function getMediumMove() {
    // Try to win
    for (let condition of winConditions) {
        const [a, b, c] = condition;
        const line = [options[a], options[b], options[c]];
        if (line.filter(v => v === "O").length === 2 && line.includes("")) {
            return condition[line.indexOf("")];
        }
    }

    // Try to block
    for (let condition of winConditions) {
        const [a, b, c] = condition;
        const line = [options[a], options[b], options[c]];
        if (line.filter(v => v === "X").length === 2 && line.includes("")) {
            return condition[line.indexOf("")];
        }
    }

    // Else random
    return getRandomMove();
}

function getBestMove() {
    let bestScore = -Infinity;
    let move;

    for (let i = 0; i < options.length; i++) {
        if (options[i] === "") {
            options[i] = "O";
            let score = minimax(options, 0, false);
            options[i] = "";
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(board, depth, isMaximizing) {
    const winner = checkMiniWinner(board);
    if (winner !== null) {
        if (winner === "O") return 10 - depth;
        if (winner === "X") return depth - 10;
        if (winner === "draw") return 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === "") {
                board[i] = "O";
                let score = minimax(board, depth + 1, false);
                board[i] = "";
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === "") {
                board[i] = "X";
                let score = minimax(board, depth + 1, true);
                board[i] = "";
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function checkMiniWinner(board) {
    for (let condition of winConditions) {
        const [a, b, c] = condition;
        if (board[a] && board[a] === board[b] && board[b] === board[c]) {
            return board[a];
        }
    }
    if (!board.includes("")) return "draw";
    return null;
}

function updateCell(cell, index) {
    options[index] = currentPlayer;
    cell.textContent = currentPlayer;
}

function changePlayer() {
    currentPlayer = (currentPlayer == "X") ? "O" : "X";
    statusText.textContent = `${currentPlayer}'s turn`;
}

function checkWinner() {
    let roundWon = false;
    let winningCells = [];

    for (let i = 0; i < winConditions.length; i++) {
        const condition = winConditions[i];
        const cellA = options[condition[0]];
        const cellB = options[condition[1]];
        const cellC = options[condition[2]];

        if (cellA === "" || cellB === "" || cellC === "") {
            continue;
        }
        if (cellA === cellB && cellB === cellC) {
            roundWon = true;
            winningCells = condition; // Store the winning cells
            break;
        }
    }

    if (roundWon) {
        statusText.textContent = `${currentPlayer}'s wins!`;
        highlightWinningLine(winningCells); // Highlight the winning line
        running = false;
    } else if (!options.includes("")) {
        statusText.textContent = `Draw!`;
        running = false;
    } else {
        changePlayer();
    }
}

function highlightWinningLine(winningCells) {
    // Get the positions of the first and last winning cells
    const firstCell = cells[winningCells[0]];
    const lastCell = cells[winningCells[2]];

    // Calculate the bounding rectangles of the first and last cells
    const rect1 = firstCell.getBoundingClientRect();
    const rect2 = lastCell.getBoundingClientRect();

    // Create and style the line element
    const line = document.createElement("div");
    line.classList.add("winning-line");

    // Calculate the line's length and angle
    const x1 = rect1.left + rect1.width / 2;
    const y1 = rect1.top + rect1.height / 2;
    const x2 = rect2.left + rect2.width / 2;
    const y2 = rect2.top + rect2.height / 2;

    const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

    // Style the line
    line.style.width = `${length}px`;
    line.style.transform = `rotate(${angle}deg)`;
    line.style.position = "absolute";
    line.style.left = `${x1}px`;
    line.style.top = `${y1}px`;
    line.style.borderTop = "4px solid black"; // Line color and thickness
    line.style.zIndex = "10"; // Ensure the line is on top

    // Append the line to the body
    document.body.appendChild(line);
}



function restartGame() {
    currentPlayer = "X";
    options = ["", "", "", "", "", "", "", "", ""];
    statusText.textContent = `${currentPlayer}'s turn`;
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove('winLine'); // Remove the winning line class from cells
    });
    running = true;

    // Remove the previously drawn winning line
    const winningLine = document.querySelector('.winning-line');
    if (winningLine) {
        winningLine.remove();
    }

    // If AI mode and it's the AI's turn
    if (isAIMode && currentPlayer === "O") {
        setTimeout(aiMove, 500);
    }
}

