
document.addEventListener("DOMContentLoaded", () => {
    const scene = document.getElementById("scene");
    const matchstick = document.getElementById("matchstick");
    const matchHead = document.getElementById("matchHead");
    const strikingStrip = document.getElementById("strikingStrip");
    const candleTarget = document.getElementById("candleTarget");
    const flame = document.getElementById("flame");
    const instructionText = document.getElementById("instructionText");
    const smallInstruction = document.getElementById("smallInstruction");
    const birthdaySong = document.getElementById("birthdaySong");
    const continueButton = document.getElementById("continueButton");

    let dragging = false;
    let matchIsLit = false;
    let candleIsLit = false;
    let extinguished = false;

    let offsetX = 0;
    let offsetY = 0;
    let backupTimer = null;

    let audioContext = null;
    let analyser = null;
    let microphoneStream = null;
    let microphoneReady = false;

    let songFinished = false;
    let listening = false;

    let noiseFloor = 0;
    let blowThreshold = 0.008;
    let blowFrames = 0;
    let calibrationFrames = 0;

    const calibrationSamples = [];

    // =================================
    // MATCHSTICK DRAGGING
    // =================================

    matchstick.addEventListener("pointerdown", (event) => {
        if (candleIsLit || extinguished) return;

        dragging = true;

        const rect = matchstick.getBoundingClientRect();

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        matchstick.setPointerCapture(event.pointerId);
    });

    matchstick.addEventListener("pointermove", (event) => {
        if (!dragging || candleIsLit || extinguished) return;

        const sceneRect = scene.getBoundingClientRect();

        const x = event.clientX - sceneRect.left - offsetX;
        const y = event.clientY - sceneRect.top - offsetY;

        matchstick.style.left = `${x}px`;
        matchstick.style.top = `${y}px`;

        checkStrike();
        checkCandle();
    });

    matchstick.addEventListener("pointerup", () => {
        dragging = false;
    });

    matchstick.addEventListener("pointercancel", () => {
        dragging = false;
    });

    // =================================
    // COLLISION DETECTION
    // =================================

    function isTouching(elementA, elementB) {
        const a = elementA.getBoundingClientRect();
        const b = elementB.getBoundingClientRect();

        return (
            a.left < b.right &&
            a.right > b.left &&
            a.top < b.bottom &&
            a.bottom > b.top
        );
    }

    function checkStrike() {
        if (matchIsLit) return;

        if (isTouching(matchHead, strikingStrip)) {
            matchIsLit = true;
            matchstick.classList.add("lit");

            instructionText.textContent = "Your match is lit!";

            smallInstruction.textContent =
                "Now bring it close to the candle.";
        }
    }

    function checkCandle() {
        if (!matchIsLit || candleIsLit || extinguished) return;

        if (isTouching(matchHead, candleTarget)) {
            lightCandle();
        }
    }

    // =================================
    // LIGHT CANDLE
    // =================================

    async function lightCandle() {
        if (candleIsLit || extinguished) return;

        candleIsLit = true;

        flame.classList.add("lit");
        matchstick.style.display = "none";

        instructionText.textContent = "Make a wish...";

        smallInstruction.textContent =
            "Enjoy your birthday surprise.";

        // Automatically extinguish candle after 10 seconds.
        birthdaySong.addEventListener("ended", () => {
    songFinished = true;

    if (extinguished) return;

    instructionText.textContent = "Make a wish!";

    smallInstruction.textContent =
        "Blow gently towards your microphone to put out the candle.";

    // Start the 10-second countdown AFTER the song finishes.
    backupTimer = setTimeout(() => {
        extinguishCandle(true);
    }, 5000);

    startListeningWhenReady();
});

        // Start the song independently of the candle timer.
        birthdaySong.currentTime = 0;

        birthdaySong.play().catch((error) => {
            console.error("Song playback error:", error);

            smallInstruction.textContent =
                "Your candle is lit. Make a wish!";
        });

        // Prepare microphone.
        await prepareMicrophone();

        if (audioContext && audioContext.state === "suspended") {
            await audioContext.resume();
        }

        // If the song has already ended, start listening.
        if (songFinished) {
            startListeningWhenReady();
        }
    }

    // =================================
    // MICROPHONE SETUP
    // =================================

    async function prepareMicrophone() {
        if (microphoneReady) return true;

        if (!navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia) {
            return false;
        }

        try {
            microphoneStream =
                await navigator.mediaDevices.getUserMedia({
                    audio: {
                        echoCancellation: false,
                        noiseSuppression: false,
                        autoGainControl: false
                    }
                });

            audioContext = new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

            const microphoneSource =
                audioContext.createMediaStreamSource(microphoneStream);

            analyser = audioContext.createAnalyser();

            analyser.fftSize = 2048;
            analyser.smoothingTimeConstant = 0;

            microphoneSource.connect(analyser);

            microphoneReady = true;

            if (audioContext.state === "suspended") {
                await audioContext.resume();
            }

            if (songFinished) {
                startListeningWhenReady();
            }

            return true;

        } catch (error) {
            console.error("Microphone setup failed:", error);
            return false;
        }
    }

    // =================================
    // MICROPHONE VOLUME
    // =================================

    function getMicrophoneVolume() {
        if (!analyser) return 0;

        const samples = new Uint8Array(analyser.fftSize);

        analyser.getByteTimeDomainData(samples);

        let sum = 0;

        for (let i = 0; i < samples.length; i++) {
            const normalized = (samples[i] - 128) / 128;

            sum += normalized * normalized;
        }

        return Math.sqrt(sum / samples.length);
    }

    // =================================
    // SONG FINISHED
    // =================================

    birthdaySong.addEventListener("ended", () => {
        songFinished = true;

        if (!extinguished) {
            instructionText.textContent = "Make a wish!";

            smallInstruction.textContent =
                "Blow gently towards your microphone to put out the candle.";
        }

        startListeningWhenReady();
    });

    // =================================
    // START BLOW DETECTION
    // =================================

    function startListeningWhenReady() {
        if (
            !microphoneReady ||
            !songFinished ||
            listening ||
            extinguished ||
            !candleIsLit
        ) {
            return;
        }

        listening = true;

        calibrationFrames = 0;
        calibrationSamples.length = 0;
        blowFrames = 0;

        detectBlow();
    }

    // =================================
    // DETECT BLOW
    // =================================

    function detectBlow() {
        if (!listening || !analyser || extinguished) return;

        const volume = getMicrophoneVolume();

        // Calibrate background noise.
        if (calibrationFrames < 40) {
            calibrationSamples.push(volume);

            calibrationFrames++;

            if (calibrationFrames === 40) {
                const total = calibrationSamples.reduce(
                    (sum, value) => sum + value,
                    0
                );

                noiseFloor = total / calibrationSamples.length;

                blowThreshold = Math.max(
                    0.0075,
                    noiseFloor * 1.35 + 0.0015
                );
            }

            requestAnimationFrame(detectBlow);
            return;
        }

        if (volume > blowThreshold) {
            blowFrames++;
        } else {
            blowFrames = Math.max(0, blowFrames - 1);
        }

        if (blowFrames >= 8) {
            extinguishCandle(false);
            return;
        }

        requestAnimationFrame(detectBlow);
    }

    // =================================
    // EXTINGUISH CANDLE
    // =================================

    function extinguishCandle(automatic = false) {
        if (!candleIsLit || extinguished) return;

        extinguished = true;
        candleIsLit = false;
        listening = false;

        if (backupTimer) {
            clearTimeout(backupTimer);
            backupTimer = null;
        }

        flame.classList.remove("lit");

        instructionText.textContent = "Wish made!";

        smallInstruction.textContent =
            "May your birthday be filled with happiness.";

        // Stop the song only if he blows out the candle manually.
        // If the 10-second timer expires, let the song finish.
        if (!automatic) {
            birthdaySong.pause();
        }

        // Stop microphone.
        if (microphoneStream) {
            microphoneStream.getTracks().forEach(track => track.stop());
        }

        if (audioContext && audioContext.state !== "closed") {
            audioContext.close();
        }

        continueButton.hidden = false;
    }

    // =================================
    // CONTINUE BUTTON
    // =================================

    continueButton.addEventListener("click", () => {
        window.location.href = "games.html";
    });

    // =================================
    // REQUEST MICROPHONE PERMISSION
    // =================================

    document.addEventListener("pointerdown", () => {
        if (!microphoneReady && !candleIsLit && !extinguished) {
            prepareMicrophone();
        }
    }, { once: true });
});
s