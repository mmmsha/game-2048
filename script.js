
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

createGrid();
renderGrid();
