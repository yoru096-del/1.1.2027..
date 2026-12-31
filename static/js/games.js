
document.addEventListener("DOMContentLoaded", () => {

    const shells = document.querySelectorAll(".shell");
    const shellCount = document.getElementById("shellCount");
    const bottleMouth = document.getElementById("bottleMouth");
    const bottleShells = document.getElementById("bottleShells");
    const instruction = document.getElementById("instruction");
    const completionScreen = document.getElementById("completionScreen");
    const continueButton = document.getElementById("continueButton");

    let collectedShells = 0;
    let animating = false;

    function addShellToBottle(originalArt) {

        const shellContainer = document.createElement("span");

        shellContainer.classList.add("bottle-shell");

        shellContainer.appendChild(originalArt.cloneNode(true));

        bottleShells.appendChild(shellContainer);
    }

    function flyShellIntoBottle(shellButton) {

        return new Promise((resolve) => {

            const originalArt = shellButton.querySelector(".shell-art");

            const shellRect = originalArt.getBoundingClientRect();
            const mouthRect = bottleMouth.getBoundingClientRect();

            const flyingShell = originalArt.cloneNode(true);

            flyingShell.classList.add("flying-shell");

            flyingShell.style.left = `${shellRect.left}px`;
            flyingShell.style.top = `${shellRect.top}px`;

            document.body.appendChild(flyingShell);

            shellButton.style.visibility = "hidden";

            const endX =
                mouthRect.left + mouthRect.width / 2 - shellRect.width / 2;

            const endY =
                mouthRect.top + mouthRect.height / 2;

            const animation = flyingShell.animate(
                [
                    {
                        left: `${shellRect.left}px`,
                        top: `${shellRect.top}px`,
                        transform: "scale(1) rotate(0deg)",
                        opacity: 1
                    },
                    {
                        left: `${endX}px`,
                        top: `${endY}px`,
                        transform: "scale(0.8) rotate(180deg)",
                        opacity: 1
                    }
                ],
                {
                    duration: 1000,
                    easing: "cubic-bezier(0.42, 0, 0.58, 1)",
                    fill: "forwards"
                }
            );

            animation.onfinish = () => {

                flyingShell.remove();

                addShellToBottle(originalArt);

                resolve();
            };
        });
    }

    async function collectShell(shellButton) {

        if (
            shellButton.dataset.collected === "true" ||
            animating
        ) {
            return;
        }

        animating = true;

        shellButton.dataset.collected = "true";
        shellButton.disabled = true;

        await flyShellIntoBottle(shellButton);

        collectedShells++;

        shellCount.textContent = `${collectedShells} / 5`;

        if (collectedShells === 5) {

            instruction.textContent =
                "You've found every little treasure!";

            completionScreen.classList.add("show");

        } else {

            instruction.textContent =
                `${5 - collectedShells} more little treasures to find!`;
        }

        animating = false;
    }

    shells.forEach(shell => {

        shell.addEventListener("click", () => {
            collectShell(shell);
        });

    });

    continueButton.addEventListener("click", () => {
        window.location.href = "puzzle.html";
    });

    shellCount.textContent = "0 / 5";

});
