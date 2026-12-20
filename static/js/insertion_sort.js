document.addEventListener("DOMContentLoaded", function () {
    const barsContainer = document.getElementById("sorting-bars");
    const stepCounter = document.getElementById("step-counter");
    const arrayStatus = document.getElementById("array-status");
    const message = document.getElementById("sorting-message");
    const inputMessage = document.getElementById("input-message");

    const arraySize = document.getElementById("array-size");
    const customArray = document.getElementById("custom-array");

    const randomButton = document.getElementById("random-btn");
    const sortedButton = document.getElementById("sorted-btn");
    const nearlyButton = document.getElementById("nearly-btn");
    const duplicatesButton = document.getElementById("duplicates-btn");
    const customButton = document.getElementById("custom-btn");

    const previousButton = document.getElementById("previous-btn");
    const playButton = document.getElementById("play-btn");
    const nextButton = document.getElementById("next-btn");
    const resetButton = document.getElementById("reset-btn");
    const speedSelect = document.getElementById("speed-select");

    const CHARACTER_IMAGE = "/static/images/sprite_jessie.png";
    const BASE_MOVE_DURATION = 480;

    // Sprite sheet: 4 columns x 2 rows.
    // 1 Standing
    // 2 Preparing to jump
    // 3 Jumping
    // 4 Floating
    // 5 Landing
    // 6 Stepping right
    // 7 Stepping left
    // 8 Standing again
    const FRAME_POSITIONS = [
        [0, 0],
        [33.333, 0],
        [66.666, 0],
        [100, 0],
        [0, 100],
        [33.333, 100],
        [66.666, 100],
        [100, 100]
    ];

    const characterTimers = new Map();

    let startingArray = [];
    let history = [];
    let currentStep = 0;
    let timer = null;
    let isPlaying = false;

    const characterElements = new Map();

    // Area underneath the row for the selected key.
    const keyArea = document.createElement("div");
    keyArea.className = "insertion-key-area";
    barsContainer.insertAdjacentElement("afterend", keyArea);

    // -----------------------------------------
    // SPEED HELPER
    // -----------------------------------------

    function getStepDelay() {
        const selected = Number(speedSelect.value);
        return Number.isFinite(selected) && selected > 0 ? selected : 650;
    }

    function getMoveDuration() {
        // Keep animation slightly shorter than step delay so it settles cleanly
        return Math.min(BASE_MOVE_DURATION, Math.max(220, getStepDelay() - 90));
    }

    // -----------------------------------------
    // JESSIE SPRITE FUNCTIONS
    // -----------------------------------------

    function setJessieFrame(character, frameNumber) {
        const sprite = character.querySelector(".jessie-sprite");
        if (!sprite) return;

        const position = FRAME_POSITIONS[frameNumber - 1];
        if (!position) return;

        sprite.style.backgroundPosition = `${position[0]}% ${position[1]}%`;
    }

    function stopCharacterAnimation(character) {
        const animationTimer = characterTimers.get(character);

        if (animationTimer !== undefined) {
            clearTimeout(animationTimer);
            characterTimers.delete(character);
        }

        character.classList.remove("is-walking", "is-lifting");
        setJessieFrame(character, 1);
    }

    function resetCharacterMotion(character) {
        stopCharacterAnimation(character);
        character.style.transition = "none";
        character.style.transform = "translate(0, 0)";
    }

    function playJessieSequence(character, frames, totalDuration) {
        stopCharacterAnimation(character);

        let index = 0;
        const interval = Math.max(60, Math.floor(totalDuration / frames.length));

        function playNextFrame() {
            if (index < frames.length) {
                setJessieFrame(character, frames[index]);
                index++;

                const nextTimer = setTimeout(playNextFrame, interval);
                characterTimers.set(character, nextTimer);
            } else {
                setJessieFrame(character, 1);
                character.classList.remove("is-walking", "is-lifting");
                characterTimers.delete(character);
            }
        }

        playNextFrame();
    }

    // -----------------------------------------
    // PLAYBACK FUNCTIONS
    // -----------------------------------------

    function stopPlaying() {
        if (timer !== null) {
            clearTimeout(timer);
            timer = null;
        }

        isPlaying = false;
        playButton.textContent = "▶ Play";
    }

    function getSize() {
        let size = Number.parseInt(arraySize.value, 10);
        if (!Number.isInteger(size)) size = 6;

        size = Math.max(2, Math.min(20, size));
        arraySize.value = size;

        return size;
    }

    // -----------------------------------------
    // INSERTION SORT HISTORY (VIDEO-ACCURATE)
    // -----------------------------------------

    function buildHistory() {
        const values = [...startingArray];
        const ids = values.map((_, index) => index);
        const steps = [];

        function record(comparing, sortedCount, key, keyId, hole, codeLine, text) {
            steps.push({
                values: [...values],
                ids: [...ids],
                comparing: [...comparing],
                sortedCount,
                key,
                keyId,
                hole,
                codeLine,
                message: text
            });
        }

        record(
            [],
            1,
            null,
            null,
            -1,
            "line-loop",
            "Starting array. The first Jessie is considered sorted."
        );

        for (let i = 1; i < values.length; i++) {
            const key = values[i];
            const keyId = ids[i];

            // 1. Drop key straight down into the holding row (int key = arr[i];)
            values[i] = null;
            ids[i] = null;

            let j = i - 1;
            let hole = i;

            record(
                [],
                i,
                key,
                keyId,
                hole,
                "line-key",
                `Pick up ${key} (key = arr[${i}]). Jessie drops below the row.`
            );

            // 2. Simultaneous slide: taller element glides right while key glides left underneath
            while (j >= 0 && values[j] > key) {
                const shiftedVal = values[j];

                values[hole] = values[j];
                ids[hole] = ids[j];

                values[j] = null;
                ids[j] = null;

                const oldHole = hole;
                hole = j;

                record(
                    [oldHole],
                    i,
                    key,
                    keyId,
                    hole,
                    "line-shift",
                    `${shiftedVal} > ${key}: ${shiftedVal} slides right as ${key} glides left.`
                );

                j--;
            }

            // Optional brief check beat if stopped by a smaller/equal element (just like the video)
            if (j >= 0) {
                record(
                    [j],
                    i,
                    key,
                    keyId,
                    hole,
                    "line-while",
                    `${values[j]} ≤ ${key}: stop shifting.`
                );
            }

            // 3. Rise straight up into the open slot (arr[j + 1] = key;)
            values[hole] = key;
            ids[hole] = keyId;

            record(
                [hole],
                i + 1,
                null,
                null,
                -1,
                "line-insert",
                `Insert ${key} into position ${hole + 1}.`
            );
        }

        record(
            [],
            values.length,
            null,
            null,
            -1,
            "line-done",
            "Sorting complete! All characters are in ascending order."
        );

        return steps;
    }

    // -----------------------------------------
    // CHARACTER CREATION (WITH HEIGHT SCALING)
    // -----------------------------------------

    function getHeightScale(value) {
        if (startingArray.length === 0) return 1;
        const minVal = Math.min(...startingArray);
        const maxVal = Math.max(...startingArray);
        if (maxVal === minVal) return 1;

        // Scale smoothly between 0.72x (shortest) and 1.25x (tallest)
        const ratio = (value - minVal) / (maxVal - minVal);
        return 0.72 + ratio * 0.53;
    }

    function createCharacter(id, value) {
        const character = document.createElement("div");
        character.className = "character-item";
        character.dataset.characterId = id;

        const sprite = document.createElement("div");
        sprite.className = "sorting-character-image jessie-sprite";
        sprite.setAttribute("role", "img");
        sprite.setAttribute("aria-label", `Jessie ${value}`);

        sprite.style.backgroundImage = `url("${CHARACTER_IMAGE}")`;
        sprite.style.backgroundRepeat = "no-repeat";
        sprite.style.backgroundSize = "400% 200%";
        sprite.style.backgroundPosition = "0% 0%";

        // Scale sprite height relative to value while keeping feet anchored
        const scale = getHeightScale(value);
        sprite.style.transformOrigin = "bottom center";
        sprite.style.transform = `scale(${scale.toFixed(3)})`;

        character.appendChild(sprite);

        const number = document.createElement("span");
        number.className = "character-number";
        number.textContent = value;

        character.appendChild(number);

        return character;
    }

    function getCharacter(id, value) {
        if (!characterElements.has(id)) {
            characterElements.set(id, createCharacter(id, value));
        }
        return characterElements.get(id);
    }

    // -----------------------------------------
    // CHARACTER APPEARANCE & CODE HIGHLIGHT
    // -----------------------------------------

    function updateCharacterStyle(character, index, step, isKey) {
        character.classList.remove(
            "character-key",
            "character-comparing",
            "character-sorted",
            "character-normal"
        );

        if (isKey) {
            character.classList.add("character-key");
        } else if (step.comparing.includes(index)) {
            character.classList.add("character-comparing");
        } else if (
            currentStep === history.length - 1 ||
            index < step.sortedCount
        ) {
            character.classList.add("character-sorted");
        } else {
            character.classList.add("character-normal");
        }
    }

    function updateCodeHighlight(activeLineId) {
        document.querySelectorAll("[data-code-line]").forEach(el => {
            el.classList.toggle(
                "active-code-line",
                el.dataset.codeLine === activeLineId
            );
        });
    }

    // -----------------------------------------
    // RENDER CURRENT SORTING STEP
    // -----------------------------------------

    function renderStep() {
        const step = history[currentStep];
        const moveDuration = getMoveDuration();

        // Stop unfinished animations before measuring positions.
        characterElements.forEach(character => {
            resetCharacterMotion(character);
        });

        // Remember old character positions (FIRST).
        const oldPositions = new Map();
        characterElements.forEach((character, id) => {
            if (character.isConnected) {
                oldPositions.set(id, character.getBoundingClientRect());
            }
        });

        barsContainer.innerHTML = "";
        keyArea.innerHTML = "";

        const size = step.values.length;
        barsContainer.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
        keyArea.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;

        // Render the main character row.
        step.values.forEach((value, index) => {
            const slot = document.createElement("div");
            slot.className = "character-slot";

            if (value === null) {
                slot.classList.add("character-empty");
            } else {
                const id = step.ids[index];
                const character = getCharacter(id, value);
                updateCharacterStyle(character, index, step, false);
                slot.appendChild(character);
            }

            barsContainer.appendChild(slot);
        });

        // Render the selected key underneath the row.
        if (step.key !== null && step.hole >= 0) {
            const keySlot = document.createElement("div");
            keySlot.className = "character-key-slot";
            keySlot.style.gridColumn = String(step.hole + 1);

            const keyCharacter = getCharacter(step.keyId, step.key);
            updateCharacterStyle(keyCharacter, step.hole, step, true);

            keySlot.appendChild(keyCharacter);
            keyArea.appendChild(keySlot);
        }

        // Measure new positions (LAST), invert (INVERT), and animate (PLAY).
        characterElements.forEach((character, id) => {
            if (!character.isConnected) return;

            const oldRect = oldPositions.get(id);
            if (!oldRect) return;

            const newRect = character.getBoundingClientRect();
            const deltaX = oldRect.left - newRect.left;
            const deltaY = oldRect.top - newRect.top;

            if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) {
                return;
            }

            // Trigger sprite animation matching exact direction
            if (Math.abs(deltaY) > 20) {
                character.classList.add("is-lifting");
                playJessieSequence(character, [2, 3, 4, 5, 8], moveDuration);
            } else if (deltaX < -1) {
                // Moving right
                character.classList.add("is-walking");
                playJessieSequence(character, [6, 1, 6, 1], moveDuration);
            } else if (deltaX > 1) {
                // Moving left (key gliding underneath)
                character.classList.add("is-walking");
                playJessieSequence(character, [7, 1, 7, 1], moveDuration);
            }

            // Start from previous position
            character.style.transition = "none";
            character.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

            // Force reflow
            character.getBoundingClientRect();

            requestAnimationFrame(() => {
                character.style.transition =
                    `transform ${moveDuration}ms cubic-bezier(0.25, 1, 0.5, 1)`;
                character.style.transform = "translate(0, 0)";
            });
        });

        updateCodeHighlight(step.codeLine);

        // Update status UI
        stepCounter.textContent = `Step ${currentStep} / ${history.length - 1}`;

        const finished = currentStep === history.length - 1;
        arrayStatus.textContent = finished
            ? "Completed!"
            : currentStep === 0
                ? "Ready to sort"
                : "In progress";

        message.textContent = step.message;
        previousButton.disabled = currentStep === 0;
        nextButton.disabled = finished;
    }

    // -----------------------------------------
    // LOAD A NEW ARRAY
    // -----------------------------------------

    function loadArray(values) {
        stopPlaying();

        startingArray = [...values];
        currentStep = 0;
        history = buildHistory();

        inputMessage.textContent = "";

        characterElements.forEach(character => {
            resetCharacterMotion(character);
        });

        characterElements.clear();
        renderStep();
    }

    // -----------------------------------------
    // ARRAY GENERATORS
    // -----------------------------------------

    function makeRandomArray(size) {
        return Array.from(
            { length: size },
            () => Math.floor(Math.random() * 90) + 1
        );
    }

    randomButton.addEventListener("click", function () {
        loadArray(makeRandomArray(getSize()));
    });

    sortedButton.addEventListener("click", function () {
        const size = getSize();
        loadArray(Array.from({ length: size }, (_, i) => (i + 1) * 5));
    });

    nearlyButton.addEventListener("click", function () {
        const size = getSize();
        const values = Array.from({ length: size }, (_, i) => (i + 1) * 5);

        for (let i = 0; i < Math.min(2, size - 1); i++) {
            const position = Math.floor(Math.random() * (size - 1));
            [values[position], values[position + 1]] = [
                values[position + 1],
                values[position]
            ];
        }

        loadArray(values);
    });

    duplicatesButton.addEventListener("click", function () {
        const size = getSize();
        const choices = [5, 10, 10, 15, 15, 20];

        loadArray(
            Array.from(
                { length: size },
                () => choices[Math.floor(Math.random() * choices.length)]
            )
        );
    });

    // -----------------------------------------
    // CUSTOM ARRAY
    // -----------------------------------------

    customButton.addEventListener("click", function () {
        const text = customArray.value.trim();

        if (!text) {
            inputMessage.textContent = "Please enter numbers separated by commas.";
            return;
        }

        const parts = text.split(",").map(item => item.trim());

        if (
            parts.length < 2 ||
            parts.length > 20 ||
            parts.some(item => item === "" || !/^-?\d+$/.test(item))
        ) {
            inputMessage.textContent = "Enter 2–20 whole numbers separated by commas.";
            return;
        }

        const values = parts.map(Number);

        if (values.some(value => !Number.isSafeInteger(value))) {
            inputMessage.textContent = "Please enter valid whole numbers.";
            return;
        }

        arraySize.value = values.length;
        loadArray(values);
    });

    // -----------------------------------------
    // PREVIOUS AND NEXT
    // -----------------------------------------

    previousButton.addEventListener("click", function () {
        stopPlaying();
        if (currentStep > 0) {
            currentStep--;
            renderStep();
        }
    });

    nextButton.addEventListener("click", function () {
        stopPlaying();
        if (currentStep < history.length - 1) {
            currentStep++;
            renderStep();
        }
    });

    // -----------------------------------------
    // AUTOMATIC PLAYBACK
    // -----------------------------------------

    function advanceStep() {
        if (!isPlaying) return;

        if (currentStep < history.length - 1) {
            currentStep++;
            renderStep();
        }

        if (currentStep >= history.length - 1) {
            stopPlaying();
            return;
        }

        timer = setTimeout(advanceStep, getStepDelay());
    }

    playButton.addEventListener("click", function () {
        if (isPlaying) {
            stopPlaying();
            return;
        }

        if (currentStep >= history.length - 1) {
            currentStep = 0;
            renderStep();
        }

        isPlaying = true;
        playButton.textContent = "❚❚ Pause";
        timer = setTimeout(advanceStep, getStepDelay());
    });

    // -----------------------------------------
    // SPEED CONTROL
    // -----------------------------------------

    speedSelect.addEventListener("change", function () {
        if (isPlaying) {
            stopPlaying();
            isPlaying = true;
            playButton.textContent = "❚❚ Pause";
            timer = setTimeout(advanceStep, getStepDelay());
        }
    });

    // -----------------------------------------
    // RESET
    // -----------------------------------------

    resetButton.addEventListener("click", function () {
        stopPlaying();
        characterElements.forEach(character => {
            resetCharacterMotion(character);
        });

        currentStep = 0;
        renderStep();
    });

    // -----------------------------------------
    // INITIAL ARRAY
    // -----------------------------------------

    loadArray(makeRandomArray(getSize()));
});
