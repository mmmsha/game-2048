
const board = document.getElementById("board");
const size = 4;
let grid = [];

function createGrid() {
    grid = [];

    for (let i = 0; i < size; i++) {
        grid.push([]);

        for (let j = 0; j < size; j++) {
            grid[i].push(0);
        }
    }
}

function renderGrid() {
    board.innerHTML = "";

    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            const tile = document.createElement("div");
            tile.className = "tile";

            if (grid[i][j] !== 0) {
                tile.textContent = grid[i][j];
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

createGrid();
addRandomTiles(Math.floor(Math.random() * 3) + 1);
renderGrid();
