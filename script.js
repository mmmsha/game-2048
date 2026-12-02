
const board = document.getElementById("board");
const size = 4;
let grid = [];
let score = 0;
let gameOver = false;
let previousGrid = null;
let previousScore = 0;
let recordSaved = false;
let animating = false;

function createGrid() {
    grid = [];

    for (let i = 0; i < size; i++) {
        grid.push([]);

        for (let j = 0; j < size; j++) {
            grid[i].push(0);
        }
    }
}

function renderGrid(mergedCells = []) {
    board.innerHTML = "";

    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            const tile = document.createElement("div");
            tile.className = "tile";

            if (grid[i][j] !== 0) {
                tile.textContent = grid[i][j];
                tile.className += " tile-" + grid[i][j];

                if (mergedCells.includes(i * size + j)) {
                    tile.className += " tile-merged";
                }
            }

            board.appendChild(tile);
        }
    }
}

function addRandomTiles(count) {
    for (let k = 0; k < count; k++) {
        const emptyCells = [];

        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (grid[i][j] === 0) {
                    emptyCells.push({ row: i, col: j });
                }
            }
        }

        if (emptyCells.length === 0) {
            return;
        }

        const index = Math.floor(Math.random() * emptyCells.length);
        const cell = emptyCells[index];

        grid[cell.row][cell.col] = Math.random() < 0.5 ? 2 : 4;
    }
}

function mergeLine(line) {
    let groups = line.map((value, index) => ({
        value: value,
        indexes: [index]
    })).filter(tile => tile.value !== 0);

    let points = 0;
    let merged = true;

    while (merged) {
        merged = false;
        const result = [];

        for (let i = 0; i < groups.length; i++) {
            if (i + 1 < groups.length &&
                groups[i].value === groups[i + 1].value) {

                const value = groups[i].value * 2;

                result.push({
                    value: value,
                    indexes: groups[i].indexes.concat(groups[i + 1].indexes)
                });

                points += value;
                merged = true;
                i++;
            } else {
                result.push(groups[i]);
            }
        }

        groups = result;
    }

    const values = groups.map(tile => tile.value);

    while (values.length < size) {
        values.push(0);
    }

    return {
        line: values,
        points: points,
        groups: groups
    };
}

function move(direction) {
    let changed = false;
    let points = 0;
    const movements = [];
    const mergedCells = [];

    for (let i = 0; i < size; i++) {
        const line = [];
        const positions = [];

        for (let j = 0; j < size; j++) {
            let row;
            let col;

            if (direction === "left") {
                row = i;
                col = j;
            } else if (direction === "right") {
                row = i;
                col = size - 1 - j;
            } else if (direction === "up") {
                row = j;
                col = i;
            } else if (direction === "down") {
                row = size - 1 - j;
                col = i;
            }

            line.push(grid[row][col]);
            positions.push({ row: row, col: col });
        }

        const result = mergeLine(line);
        points += result.points;

        for (let j = 0; j < size; j++) {
            if (line[j] !== result.line[j]) {
                changed = true;
            }

            const position = positions[j];
            grid[position.row][position.col] = result.line[j];
        }

        for (let j = 0; j < result.groups.length; j++) {
            const group = result.groups[j];
            const target = positions[j];
            const to = target.row * size + target.col;

            for (let index of group.indexes) {
                const source = positions[index];
                const from = source.row * size + source.col;

                movements.push({ from: from, to: to });
            }

            if (group.indexes.length > 1) {
                mergedCells.push(to);
            }
        }
    }

    return {
        changed: changed,
        points: points,
        movements: movements,
        mergedCells: mergedCells
    };
}

function animateMove(movements) {
    const cells = Array.from(board.children);

    for (let movement of movements) {
        const source = cells[movement.from];
        const target = cells[movement.to];
        const tile = source.cloneNode(true);

        tile.className += " tile-moving";

        tile.style.left = source.offsetLeft + "px";
        tile.style.top = source.offsetTop + "px";
        tile.style.width = source.offsetWidth + "px";
        tile.style.height = source.offsetHeight + "px";

        tile.style.setProperty(
            "--move-x",
            target.offsetLeft - source.offsetLeft + "px"
        );

        tile.style.setProperty(
            "--move-y",
            target.offsetTop - source.offsetTop + "px"
        );

        board.appendChild(tile);
    }

    for (let cell of cells) {
        cell.className = "tile";
        cell.textContent = "";
    }
}

function updateScore() {
    document.getElementById("score").textContent = score;
}

function saveGame() {
    const state = {
        grid: grid,
        score: score,
        previousGrid: previousGrid,
        previousScore: previousScore,
        gameOver: gameOver,
        recordSaved: recordSaved
    };

    localStorage.setItem("game2048", JSON.stringify(state));
}

function loadGame() {
    const savedGame = localStorage.getItem("game2048");

    if (savedGame === null) {
        startGame();
        return;
    }

    const state = JSON.parse(savedGame);

    grid = state.grid;
    score = state.score;
    previousGrid = state.previousGrid;
    previousScore = state.previousScore;
    gameOver = state.gameOver;
    recordSaved = state.recordSaved || false;

    updateScore();
    renderGrid();

    document.getElementById("undo").disabled = previousGrid === null;

    if (gameOver) {
        endGame();
    }
}

function startGame() {
    if (animating) {
        return;
    }

    score = 0;
    gameOver = false;
    recordSaved = false;
    previousGrid = null;
    previousScore = 0;

    createGrid();
    addRandomTiles(Math.floor(Math.random() * 3) + 1);

    document.getElementById("game-over").hidden = true;
    document.getElementById("leaderboard").hidden = true;
    document.getElementById("controls").hidden = false;
    document.getElementById("undo").disabled = true;

    document.getElementById("record-form").reset();
    document.getElementById("record-form").hidden = false;
    document.getElementById("message").textContent = "Игра окончена";

    updateScore();
    renderGrid();
    saveGame();
}

function checkGameOver() {
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            if (grid[i][j] === 0) {
                return false;
            }

            if (j < size - 1 && grid[i][j] === grid[i][j + 1]) {
                return false;
            }

            if (i < size - 1 && grid[i][j] === grid[i + 1][j]) {
                return false;
            }
        }
    }

    return true;
}

function endGame() {
    gameOver = true;
    document.getElementById("game-over").hidden = false;
    document.getElementById("controls").hidden = true;
    document.getElementById("undo").disabled = true;

    if (recordSaved) {
        document.getElementById("record-form").hidden = true;
        document.getElementById("message").textContent = "ваш рекорд сохранен";
    }
}

function makeMove(direction) {
    if (gameOver || animating || !document.getElementById("leaderboard").hidden) {
        return;
    }

    const oldGrid = grid.map(row => row.slice());
    const result = move(direction);

    if (result.changed) {
        animating = true;
        previousGrid = oldGrid;
        previousScore = score;

        score += result.points;
        addRandomTiles(Math.floor(Math.random() * 2) + 1);

        gameOver = checkGameOver();
        saveGame();

        animateMove(result.movements);

        setTimeout(function () {
            updateScore();
            renderGrid(result.mergedCells);

            document.getElementById("undo").disabled = false;

            animating = false;

            if (gameOver) {
                endGame();
            }
        }, 170);
    } else if (checkGameOver()) {
        endGame();
        saveGame();
    }
}

function undoMove() {
    if (gameOver || animating || previousGrid === null ||
        !document.getElementById("leaderboard").hidden) {
        return;
    }

    grid = previousGrid;
    score = previousScore;

    previousGrid = null;
    previousScore = 0;

    document.getElementById("undo").disabled = true;

    updateScore();
    renderGrid();
    saveGame();
}

function getRecords() {
    const records = localStorage.getItem("records2048");

    if (records === null) {
        return [];
    }

    return JSON.parse(records);
}

function saveRecord(event) {
    event.preventDefault();

    if (!gameOver || recordSaved) {
        return;
    }

    const name = document.getElementById("player-name").value.trim();

    if (name === "") {
        return;
    }

    let records = getRecords();

    records.push({
        name: name,
        score: score,
        date: new Date().toLocaleDateString("ru-RU")
    });

    records.sort((a, b) => b.score - a.score);
    records = records.slice(0, 10);

    localStorage.setItem("records2048", JSON.stringify(records));

    recordSaved = true;
    document.getElementById("record-form").hidden = true;
    document.getElementById("message").textContent = "ваш рекорд сохранен";

    saveGame();
}

function showLeaderboard() {
    if (animating) {
        return;
    }

    const records = getRecords();
    const tbody = document.getElementById("records");

    tbody.innerHTML = "";

    for (let record of records) {
        const row = document.createElement("tr");

        for (let value of [record.name, record.score, record.date]) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        }

        tbody.appendChild(row);
    }

    document.getElementById("game-over").hidden = true;
    document.getElementById("leaderboard").hidden = false;
    document.getElementById("controls").hidden = true;
}

function closeLeaderboard() {
    document.getElementById("leaderboard").hidden = true;

    if (gameOver) {
        endGame();
    } else {
        document.getElementById("controls").hidden = false;
    }
}

document.addEventListener("keydown", function (event) {
    if (gameOver || !document.getElementById("leaderboard").hidden) {
        return;
    }

    if (event.key === "ArrowLeft") {
        event.preventDefault();
        makeMove("left");
    } else if (event.key === "ArrowRight") {
        event.preventDefault();
        makeMove("right");
    } else if (event.key === "ArrowUp") {
        event.preventDefault();
        makeMove("up");
    } else if (event.key === "ArrowDown") {
        event.preventDefault();
        makeMove("down");
    }
});

const controlButtons = document.querySelectorAll(".controls button");

for (let button of controlButtons) {
    button.addEventListener("click", function () {
        makeMove(button.dataset.direction);
    });
}

document.getElementById("restart").addEventListener("click", startGame);
document.getElementById("play-again").addEventListener("click", startGame);
document.getElementById("undo").addEventListener("click", undoMove);
document.getElementById("record-form").addEventListener("submit", saveRecord);
document.getElementById("show-leaderboard").addEventListener("click", showLeaderboard);
document.getElementById("close-leaderboard").addEventListener("click", closeLeaderboard);

loadGame();
