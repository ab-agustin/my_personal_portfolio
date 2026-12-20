document.addEventListener("DOMContentLoaded", function () {
    // ==========================================
    // HTML ELEMENTS
    // ==========================================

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

    const codeLines = document.querySelectorAll(".code-line");

    // Hide the old standalone Buzz container, if present.
    const legacyCharacter = document.getElementById("selection-character-area");
    if (legacyCharacter) legacyCharacter.style.display = "none";

    // ==========================================
    // STATIC BUZZ IMAGE + STYLES
    // ==========================================

    const CHARACTER_IMAGE = "/static/images/sorting_buzz.png";
    const characterElements = new Map();

    const styleTag = document.createElement("style");

    styleTag.textContent = `
        #sorting-bars {
            display: grid !important;
            align-items: end !important;
            justify-items: center !important;
            gap: 8px !important;
            width: 100% !important;
            height: auto !important;
            min-height: 145px !important;
            padding: 8px 12px 2px !important;
            margin-bottom: 0 !important;
            box-sizing: border-box !important;
        }

        .buzz-slot {
            width: 100%;
            height: 195px;
            display: flex;
            align-items: flex-end;
            justify-content: center;
            min-width: 0;
        }

        .buzz-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-end;
            position: relative;
            will-change: transform;
        }

        .buzz-image {
            display: block;
            width: var(--buzz-w, 104px);
            height: var(--buzz-h, 125px);
            object-fit: contain;
            object-position: bottom center;
            background: transparent;
            mix-blend-mode: normal;
            transform-origin: center bottom;
            transform: scale(var(--buzz-scale, 1));
            user-select: none;
            pointer-events: none;
        }

        .buzz-shadow {
            width: 58%;
            height: 7px;
            margin-top: -2px;
            border-radius: 50%;
            background: rgba(15, 23, 42, 0.14);
            transition: background-color 0.2s ease, transform 0.2s ease;
        }

        .buzz-number {
            margin-top: 5px;
            padding: 3px 12px;
            border-radius: 7px;
            font-weight: 700;
            font-size: 14px;
            line-height: 1.3;
            transition: background-color 0.2s ease, color 0.2s ease,
                        transform 0.2s ease, box-shadow 0.2s ease;
        }

        .buzz-normal .buzz-number {
            background-color: #bae6fd;
            color: #0c4a6e;
        }

        .buzz-minimum .buzz-number {
            background-color: #ef4444;
            color: #fff;
            transform: scale(1.1);
            box-shadow: 0 3px 10px rgba(239, 68, 68, 0.45);
        }

        .buzz-minimum .buzz-shadow {
            background: rgba(239, 68, 68, 0.35);
            transform: scaleX(1.15);
        }

        .buzz-comparing .buzz-number {
            background-color: #22c55e;
            color: #fff;
            transform: scale(1.1);
            box-shadow: 0 3px 10px rgba(34, 197, 94, 0.45);
        }

        .buzz-comparing .buzz-shadow {
            background: rgba(34, 197, 94, 0.35);
            transform: scaleX(1.15);
        }

        .buzz-sorted .buzz-number {
            background-color: #f59e0b;
            color: #fff;
            box-shadow: 0 2px 6px rgba(245, 158, 11, 0.35);
        }

        .buzz-sorted .buzz-shadow {
            background: rgba(245, 158, 11, 0.28);
        }

        /* Single-turn bounce animations (preserves --buzz-scale) */
        .buzz-image.bounce-check {
            animation: buzz-check-hop 280ms ease-out 1;
        }

        .buzz-image.bounce-found {
            animation: buzz-small-bounce 380ms ease-out 1;
        }

        .buzz-image.bounce-swap {
            animation: buzz-swap-bounce 420ms ease-out 1;
        }

        .buzz-image.bounce-complete {
            animation: buzz-celebrate 650ms ease-out 1;
        }
.sorting-legend {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
            gap: 18px;
            margin-top: 8px;
            margin-bottom: 4px;
            font-size: 0.9rem;
            color: #334155;
        }

        .legend-item {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            font-weight: 500;
        }

        .legend-dot {
            width: 13px;
            height: 13px;
            border-radius: 4px;
            display: inline-block;
        }

        .legend-minimum {
            background-color: #ef4444;
        }

        .legend-comparing {
            background-color: #22c55e;
        }

        .legend-sorted {
            background-color: #f59e0b;
        }

        .legend-unsorted {
            background-color: #bae6fd;
            border: 1px solid #7dd3fc;
        }
            
        @keyframes buzz-check-hop {
            0%, 100% { transform: translateY(0) scale(var(--buzz-scale, 1)); }
            45% { transform: translateY(-10px) scale(var(--buzz-scale, 1)); }
        }

        @keyframes buzz-small-bounce {
            0%, 100% { transform: translateY(0) scale(var(--buzz-scale, 1)); }
            40% { transform: translateY(-16px) scale(calc(var(--buzz-scale, 1) * 1.04)); }
            75% { transform: translateY(-4px) scale(var(--buzz-scale, 1)); }
        }

        @keyframes buzz-swap-bounce {
            0%, 100% { transform: translateY(0) scale(var(--buzz-scale, 1)); }
            40% { transform: translateY(-22px) scale(calc(var(--buzz-scale, 1) * 1.05)); }
            75% { transform: translateY(-5px) scale(var(--buzz-scale, 1)); }
        }

        @keyframes buzz-celebrate {
            0%, 100% { transform: translateY(0) rotate(0deg) scale(var(--buzz-scale, 1)); }
            30% { transform: translateY(-20px) rotate(-4deg) scale(var(--buzz-scale, 1)); }
            65% { transform: translateY(-10px) rotate(4deg) scale(var(--buzz-scale, 1)); }
        }

        /* Compact Selection Sort spacing */
        .sorting-page:has(.sorting-visual-section) .sorting-visual-section {
            padding-bottom: 4px;
        }

        .sorting-page:has(.sorting-visual-section) #sorting-message {
            margin-top: 4px !important;
            margin-bottom: 4px !important;
        }

        .sorting-page:has(.sorting-visual-section) .sorting-bottom-section {
            margin-top: 25px;
        }

        @media (max-width: 600px) {
            #sorting-bars {
                min-height: 115px !important;
                gap: 3px !important;
            }

            .buzz-slot {
                height: 150px;
            }

            .buzz-number {
                padding: 2px 6px;
                font-size: 0.75rem;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .buzz-image {
                animation: none !important;
            }
        }
    `;

    document.head.appendChild(styleTag);

    // ==========================================
    // SPEED HELPERS
    // ==========================================

    function getStepDelay() {
        const selected = Number(speedSelect?.value);

        if (!Number.isFinite(selected) || selected <= 0) {
            return 500;
        }

        return selected; // 1000ms (Slow), 500ms (Moderate), 150ms (Fast)
    }

    function getMoveDuration() {
        return Math.min(350, Math.max(120, getStepDelay() - 40));
    }

    // ==========================================
    // SORTING VARIABLES & UI HELPERS
    // ==========================================

    let startingArray = [];
    let history = [];
    let currentStep = 0;
    let timer = null;
    let isPlaying = false;

    function highlightCodeLine(lineName) {
        codeLines.forEach(line => {
            line.classList.toggle(
                "active-code-line",
                line.dataset.codeLine === lineName
            );
        });
    }

    function stopPlaying() {
        if (timer !== null) {
            clearTimeout(timer);
            timer = null;
        }

        isPlaying = false;
        if (playButton) playButton.textContent = "▶ Play";
    }

    function getSize() {
        let size = Number.parseInt(arraySize?.value, 10);

        if (!Number.isInteger(size)) size = 6;

        size = Math.max(2, Math.min(20, size));
        if (arraySize) arraySize.value = size;

        return size;
    }

    // ==========================================
    // BUILD SELECTION SORT HISTORY
    // ==========================================

    function buildHistory() {
        const values = [...startingArray];
        const ids = values.map((_, index) => index);
        const steps = [];

        function record(comparing, minimum, sortedCount, action, codeLine, text, swappedIndices = []) {
            steps.push({
                values: [...values],
                ids: [...ids],
                comparing: [...comparing],
                minimum,
                sortedCount,
                action,
                codeLine,
                swappedIndices,
                message: text
            });
        }

        // Initial state
        record(
            [], -1, 0, "idle", "line-outer",
            "Starting array. Buzz will find the smallest number in each pass."
        );

        for (let i = 0; i < values.length - 1; i++) {
            // 1. Highlight outer loop: for i in range(len(array)):
            record(
                [], -1, i, "outer", "line-outer",
                `Pass ${i + 1}: Finding the smallest number for position ${i + 1}.`
            );

            // 2. Highlight min_index = i
            let minIndex = i;
            record(
                [], minIndex, i, "min", "line-min",
                `Set ${values[minIndex]} as the current minimum.`
            );

            for (let j = i + 1; j < values.length; j++) {
                // 3. Highlight inner loop: for j in range(i + 1, len(array)):
                record(
                    [j], minIndex, i, "inner", "line-inner",
                    `Checking position ${j + 1} (${values[j]}).`
                );

                // 4. Highlight comparison: if array[j] < array[min_index]:
                record(
                    [j], minIndex, i, "compare", "line-compare",
                    `Compare ${values[j]} with current minimum (${values[minIndex]}).`
                );

                // 5. Highlight update: min_index = j
                if (values[j] < values[minIndex]) {
                    minIndex = j;

                    record(
                        [], minIndex, i, "found", "line-update",
                        `${values[minIndex]} is smaller! Set ${values[minIndex]} as the new minimum.`
                    );
                }
            }

            // 6. Highlight swap: array[i], array[min_index] = array[min_index], array[i]
            if (minIndex !== i) {
                const oldValue = values[i];

                [values[i], values[minIndex]] = [values[minIndex], values[i]];
                [ids[i], ids[minIndex]] = [ids[minIndex], ids[i]];

                record(
                    [], i, i, "swap", "line-swap",
                    `Swap the minimum (${values[i]}) with ${oldValue}.`,
                    [i, minIndex]
                );
            } else {
                record(
                    [], i, i, "min", "line-swap",
                    `${values[i]} is already in the right spot. No swap needed.`
                );
            }

            // Mark position i as sorted (orange)
            record(
                [], -1, i + 1, "sorted", "line-outer",
                `${values[i]} is now considered sorted.`
            );
        }

        // 7. Highlight completion: # Sorting complete!
        record(
            [], -1, values.length, "complete", "line-done",
            "Sorting complete! All Buzz Lightyears are in ascending order."
        );

        return steps;
    }

    // ==========================================
    // BUZZ ELEMENT CREATION & STYLING
    // ==========================================

    function getHeightScale(value) {
        if (startingArray.length === 0) return 1;

        const minVal = Math.min(...startingArray);
        const maxVal = Math.max(...startingArray);

        if (maxVal === minVal) return 1;

        const ratio = (value - minVal) / (maxVal - minVal);

        return 0.88 + ratio * 0.24;
    }

    function applyResponsiveSpriteSize(count) {
        let width = 165;
        let height = 190;

        if (count > 7 && count <= 10) {
            width = 125;
            height = 155;
        } else if (count > 10 && count <= 14) {
            width = 100;
            height = 125;
        } else if (count > 14) {
            width = 75;
            height = 100;
        }

        barsContainer.style.setProperty("--buzz-w", `${width}px`);
        barsContainer.style.setProperty("--buzz-h", `${height}px`);
    }

    function clearBounceClasses(image) {
        if (!image) return;
        image.classList.remove(
            "bounce-check",
            "bounce-found",
            "bounce-swap",
            "bounce-complete"
        );
    }

    function createBuzz(id, value) {
        const character = document.createElement("div");

        character.className = "buzz-item";
        character.dataset.characterId = id;

        const image = document.createElement("img");

        image.className = "buzz-image";
        image.src = CHARACTER_IMAGE;
        image.alt = `Space ranger with value ${value}`;
        image.draggable = false;

        const scale = getHeightScale(value);
        image.style.setProperty("--buzz-scale", scale.toFixed(3));

        // Clean up bounce class immediately when the single hop finishes
        image.addEventListener("animationend", function () {
            clearBounceClasses(image);
        });

        character.appendChild(image);

        const shadow = document.createElement("div");

        shadow.className = "buzz-shadow";
        character.appendChild(shadow);

        const number = document.createElement("span");

        number.className = "buzz-number";
        number.textContent = value;

        character.appendChild(number);

        return character;
    }

    function getBuzz(id, value) {
        if (!characterElements.has(id)) {
            characterElements.set(id, createBuzz(id, value));
        }

        return characterElements.get(id);
    }

    function updateBuzzStyle(character, index, step) {
        character.classList.remove(
            "buzz-minimum",
            "buzz-comparing",
            "buzz-sorted",
            "buzz-normal"
        );

        if (index === step.minimum) {
            character.classList.add("buzz-minimum");
        } else if (step.comparing.includes(index)) {
            character.classList.add("buzz-comparing");
        } else if (
            index < step.sortedCount ||
            currentStep === history.length - 1
        ) {
            character.classList.add("buzz-sorted");
        } else {
            character.classList.add("buzz-normal");
        }
    }

    function bounceBuzz(character, action) {
        const image = character?.querySelector(".buzz-image");
        if (!image) return;

        clearBounceClasses(image);

        // Restart animation cleanly for this turn only
        void image.offsetWidth;

        if (action === "check") {
            image.classList.add("bounce-check");
        } else if (action === "found") {
            image.classList.add("bounce-found");
        } else if (action === "swap") {
            image.classList.add("bounce-swap");
        } else if (action === "complete") {
            image.classList.add("bounce-complete");
        }
    }

    // ==========================================
    // RENDER CURRENT STEP WITH SMOOTH SWAPS
    // ==========================================

    function renderStep() {
        const step = history[currentStep];
        const moveDuration = getMoveDuration();

        // Clear any leftover bounce states before rendering the new step
        characterElements.forEach(character => {
            clearBounceClasses(character.querySelector(".buzz-image"));
        });

        const oldPositions = new Map();

        characterElements.forEach((character, id) => {
            if (character.isConnected) {
                oldPositions.set(id, character.getBoundingClientRect());
            }
        });

        barsContainer.innerHTML = "";

        const size = step.values.length;

        applyResponsiveSpriteSize(size);

        barsContainer.style.gridTemplateColumns =
            `repeat(${size}, minmax(0, 1fr))`;

        step.values.forEach((value, index) => {
            const slot = document.createElement("div");

            slot.className = "buzz-slot";

            const id = step.ids[index];
            const buzz = getBuzz(id, value);

            updateBuzzStyle(buzz, index, step);

            slot.appendChild(buzz);
            barsContainer.appendChild(slot);
        });

        // Animate characters that changed position during a swap.
        characterElements.forEach((buzz, id) => {
            if (!buzz.isConnected) return;

            const oldRect = oldPositions.get(id);

            if (!oldRect) return;

            const newRect = buzz.getBoundingClientRect();

            const deltaX = oldRect.left - newRect.left;
            const deltaY = oldRect.top - newRect.top;

            if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return;

            buzz.style.transition = "none";
            buzz.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

            buzz.getBoundingClientRect();

            requestAnimationFrame(() => {
                buzz.style.transition =
                    `transform ${moveDuration}ms cubic-bezier(0.25, 1, 0.5, 1)`;

                buzz.style.transform = "translate(0, 0)";
            });
        });

        // Bounce ONLY the Buzz(es) whose turn it is on this step:
        if (step.action === "min" && step.minimum >= 0) {
            const buzz = characterElements.get(step.ids[step.minimum]);
            if (buzz) bounceBuzz(buzz, "check");

        } else if (step.action === "compare" && step.comparing.length > 0) {
            step.comparing.forEach(idx => {
                const buzz = characterElements.get(step.ids[idx]);
                if (buzz) bounceBuzz(buzz, "check");
            });

        } else if (step.action === "found" && step.minimum >= 0) {
            const buzz = characterElements.get(step.ids[step.minimum]);
            if (buzz) bounceBuzz(buzz, "found");

        } else if (step.action === "swap" && step.swappedIndices?.length > 0) {
            step.swappedIndices.forEach(idx => {
                const buzz = characterElements.get(step.ids[idx]);
                if (buzz) bounceBuzz(buzz, "swap");
            });

        } else if (step.action === "complete") {
            characterElements.forEach(buzz => {
                bounceBuzz(buzz, "complete");
            });
        }

        if (stepCounter) {
            stepCounter.textContent = `Step ${currentStep} / ${history.length - 1}`;
        }

        const finished = currentStep === history.length - 1;

        if (arrayStatus) {
            arrayStatus.textContent = finished
                ? "Completed!"
                : currentStep === 0
                    ? "Ready to sort"
                    : "In progress";
        }

        if (message) {
            message.textContent = step.message;
        }

        highlightCodeLine(step.codeLine);

        if (previousButton) previousButton.disabled = currentStep === 0;
        if (nextButton) nextButton.disabled = finished;
    }

    // ==========================================
    // LOAD ARRAY & GENERATORS
    // ==========================================

    function loadArray(values) {
        stopPlaying();

        startingArray = [...values];
        currentStep = 0;
        history = buildHistory();

        if (inputMessage) inputMessage.textContent = "";

        characterElements.clear();

        renderStep();
    }

    function makeRandomArray(size) {
        return Array.from(
            { length: size },
            () => Math.floor(Math.random() * 90) + 1
        );
    }

    randomButton?.addEventListener("click", function () {
        loadArray(makeRandomArray(getSize()));
    });

    sortedButton?.addEventListener("click", function () {
        const size = getSize();

        loadArray(
            Array.from({ length: size }, (_, i) => (i + 1) * 5)
        );
    });

    nearlyButton?.addEventListener("click", function () {
        const size = getSize();

        const values = Array.from(
            { length: size },
            (_, i) => (i + 1) * 5
        );

        for (let i = 0; i < Math.min(2, size - 1); i++) {
            const position = Math.floor(Math.random() * (size - 1));

            [values[position], values[position + 1]] =
                [values[position + 1], values[position]];
        }

        loadArray(values);
    });

    duplicatesButton?.addEventListener("click", function () {
        const size = getSize();

        const choices = [5, 10, 10, 15, 15, 20];

        loadArray(
            Array.from(
                { length: size },
                () => choices[Math.floor(Math.random() * choices.length)]
            )
        );
    });

    // ==========================================
    // CUSTOM ARRAY
    // ==========================================

    customButton?.addEventListener("click", function () {
        const text = customArray?.value.trim() || "";

        if (!text) {
            if (inputMessage) {
                inputMessage.textContent = "Please enter numbers separated by commas.";
            }
            return;
        }

        const parts = text.split(",").map(item => item.trim());

        if (
            parts.length < 2 ||
            parts.length > 20 ||
            parts.some(item => item === "" || !/^-?\d+$/.test(item))
        ) {
            if (inputMessage) {
                inputMessage.textContent = "Enter 2–20 whole numbers separated by commas.";
            }
            return;
        }

        const values = parts.map(Number);

        if (values.some(value => !Number.isSafeInteger(value))) {
            if (inputMessage) {
                inputMessage.textContent = "Please enter valid whole numbers.";
            }
            return;
        }

        if (arraySize) arraySize.value = values.length;

        loadArray(values);
    });

    // ==========================================
    // CONTROLS & PLAYBACK
    // ==========================================

    previousButton?.addEventListener("click", function () {
        stopPlaying();

        if (currentStep > 0) {
            currentStep--;
            renderStep();
        }
    });

    nextButton?.addEventListener("click", function () {
        stopPlaying();

        if (currentStep < history.length - 1) {
            currentStep++;
            renderStep();
        }
    });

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

    playButton?.addEventListener("click", function () {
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

    speedSelect?.addEventListener("change", function () {
        if (isPlaying) {
            stopPlaying();

            isPlaying = true;
            playButton.textContent = "❚❚ Pause";

            timer = setTimeout(advanceStep, getStepDelay());
        }
    });

    resetButton?.addEventListener("click", function () {
        stopPlaying();

        currentStep = 0;

        renderStep();
    });

    // ==========================================
    // INITIALIZE
    // ==========================================

    loadArray(makeRandomArray(getSize()));
});