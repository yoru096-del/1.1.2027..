document.addEventListener("DOMContentLoaded", () => {
    const puzzleBoard = document.getElementById("puzzleBoard");
    const pieceTray = document.getElementById("pieceTray");
    const progressCount = document.getElementById("progressCount");
    const puzzleInstruction = document.getElementById("puzzleInstruction");
    const completionScreen = document.getElementById("completionScreen");
    const continueButton = document.getElementById("continueButton");

    const totalPieces = 20;
    const columns = 4;
    const rows = 5;

    let placedPieces = 0;
    let activePiece = null;
    let originalSlot = null;
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function createBoard() {
        for (let i = 0; i < totalPieces; i++) {
            const cell = document.createElement("div");
            cell.classList.add("board-cell");
            cell.dataset.index = i;
            puzzleBoard.appendChild(cell);
        }
    }

    function createTray() {
        for (let i = 0; i < totalPieces; i++) {
            const slot = document.createElement("div");
            slot.classList.add("tray-slot");
            pieceTray.appendChild(slot);
        }
    }

    function createPiece(index) {
        const piece = document.createElement("div");
        piece.classList.add("puzzle-piece");
        piece.dataset.index = index;

        const correctColumn = index % columns;
        const correctRow = Math.floor(index / columns);

        const horizontalPosition =
            (correctColumn / (columns - 1)) * 100;

        const verticalPosition =
            (correctRow / (rows - 1)) * 100;

        piece.style.backgroundPosition =
            `${horizontalPosition}% ${verticalPosition}%`;

        return piece;
    }

    function fillTray() {
        const slots = pieceTray.querySelectorAll(".tray-slot");

        const shuffledNumbers = shuffle(
            Array.from({ length: totalPieces }, (_, index) => index)
        );

        shuffledNumbers.forEach((number, index) => {
            slots[index].appendChild(createPiece(number));
        });
    }

    function updateProgress() {
        progressCount.textContent =
            `${placedPieces} / ${totalPieces}`;
    }

    function startDragging(piece, event) {
        if (activePiece || piece.classList.contains("placed")) return;

        event.preventDefault();

        activePiece = piece;
        originalSlot = piece.parentElement;

        const rect = piece.getBoundingClientRect();

        pointerOffsetX = event.clientX - rect.left;
        pointerOffsetY = event.clientY - rect.top;

        piece.style.width = `${rect.width}px`;
        piece.style.height = `${rect.height}px`;
        piece.style.left = `${rect.left}px`;
        piece.style.top = `${rect.top}px`;

        piece.classList.add("dragging");
        document.body.appendChild(piece);
    }

    function movePiece(event) {
        if (!activePiece) return;

        activePiece.style.left =
            `${event.clientX - pointerOffsetX}px`;

        activePiece.style.top =
            `${event.clientY - pointerOffsetY}px`;
    }

    function resetPiece(piece) {
        piece.classList.remove("dragging");

        piece.style.position = "";
        piece.style.left = "";
        piece.style.top = "";
        piece.style.width = "";
        piece.style.height = "";
        piece.style.zIndex = "";
        piece.style.pointerEvents = "";
    }

    function dropPiece(event) {
        if (!activePiece) return;

        const piece = activePiece;
        const correctIndex = Number(piece.dataset.index);

        const target = document.elementFromPoint(
            event.clientX,
            event.clientY
        );

        const targetCell =
            target ? target.closest(".board-cell") : null;

        if (
            targetCell &&
            Number(targetCell.dataset.index) === correctIndex &&
            !targetCell.hasChildNodes()
        ) {
            resetPiece(piece);
            piece.classList.add("placed");

            targetCell.appendChild(piece);
            targetCell.classList.add("correct");

            placedPieces++;
            updateProgress();

            if (placedPieces === totalPieces) {
                puzzleInstruction.textContent =
                    "You've put every little piece together!";

                setTimeout(() => {
                    completionScreen.classList.add("show");
                }, 500);
            } else {
                puzzleInstruction.textContent =
                    "Wonderful! Keep putting the pieces together.";
            }
        } else {
            resetPiece(piece);
            originalSlot.appendChild(piece);
        }

        activePiece = null;
        originalSlot = null;
    }

    pieceTray.addEventListener("pointerdown", (event) => {
        const piece = event.target.closest(".puzzle-piece");
        if (!piece) return;
        startDragging(piece, event);
    });

    document.addEventListener("pointermove", movePiece);
    document.addEventListener("pointerup", dropPiece);

    document.addEventListener("pointercancel", () => {
        if (!activePiece) return;

        resetPiece(activePiece);
        originalSlot.appendChild(activePiece);

        activePiece = null;
        originalSlot = null;
    });

    continueButton.addEventListener("click", () => {
        window.location.href = "heart.html";
    });

    createBoard();
    createTray();
    fillTray();
    updateProgress();
});