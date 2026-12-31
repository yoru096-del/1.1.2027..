document.addEventListener("DOMContentLoaded", () => {
    const unlockButton = document.getElementById("unlockButton");
    const keySection = document.getElementById("keySection");
    const treasureBox = document.getElementById("treasureBox");
    const letterPaper = document.getElementById("letterPaper");
    const endingText = document.getElementById("endingText");

    unlockButton.addEventListener("click", () => {
        unlockButton.disabled = true;
        unlockButton.textContent = "Unlocking...";

        keySection.style.opacity = "0";

        // Hide the key and open the box.
        setTimeout(() => {
            keySection.style.display = "none";
            treasureBox.classList.add("open");
        }, 500);

        // The separate folded letter flies out.
        setTimeout(() => {
            letterPaper.classList.add("fly-out");
        }, 1200);

        // The letter unfolds after its flight animation.
        setTimeout(() => {
            letterPaper.classList.add("unfolded");
            endingText.classList.add("hide");
        }, 3200);
    });
});