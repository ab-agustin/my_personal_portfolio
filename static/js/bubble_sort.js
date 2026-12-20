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

    // ==========================================
    // STATIC SLINKY DOG IMAGE + STYLES
    // ==========================================

    const CHARACTER_IMAGE = "/static/images/sorting_slinky_dog.png";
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

        .slinky-slot {
            width: 100%;
            height: 195px;
            display: flex;
            align-items: flex-end;
            justify-content: center;
            min-width: 0;
        }

        .slinky-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-end;
            position: relative;
            will-change: transform;
        }

        .slinky-image {
            display: block;
            width: var(--slinky-w, 110px);
            height: var(--slinky-h, 125px);
            object-fit: contain;
            object-position: bottom center;
            background: transparent;
            transform-origin: center bottom;
            transform: scale(var(--slinky-scale, 1));
            user-select: none;
            pointer-events: none;
        }

        .slinky-shadow {
            width: 62%;
            height: 7px;
            margin-top: -2px;
            border-radius: 50%;
            background: rgba(15, 23, 42, 0.14);
            transition: background-color 0.2s ease, transform 0.2s ease;
        }

        .slinky-number {
            margin-top: 5px;
            padding: 3px 12px;
            border-radius: 7px;
            font-weight: 700;
            font-size: 14px;
            line-height: 1.3;
            transition: background-color 0.2s ease, color 0.2s ease,
                        transform 0.2s ease, box-shadow 0.2s ease;
        }

        /* Unsorted state */
        .slinky-normal .slinky-number {
            background-color: #bae6fd;
            color: #0c4a6e;
        }

        /* Comparing adjacent pair (Green, matching VisuAlgo Bubble Sort) */
        .slinky-comparing .slinky-number {
            background-color: #22c55e;
            color: #fff;
            transform: scale(1.1);
            box-shadow: 0 3px 10px rgba(34, 197, 94, 0.45);
        }

        .slinky-comparing .slinky-shadow {
            background: rgba(34, 197, 94, 0.35);
            transform: scaleX(1.15);
        }

        /* Swapping pair (Red/Coral highlight while gliding past each other) */
        .slinky-swapping .slinky-number {
            background-color: #ef4444;
            color: #fff;
            transform: scale(1.12);
            box-shadow: 0 3px 10px rgba(239, 68, 68, 0.45);
        }

        .slinky-swapping .slinky-shadow {
            background: rgba(239, 68, 68, 0.35);
            transform: scaleX(1.15);
        }

        /* Sorted state (Orange, locked from right to left) */
        .slinky-sorted .slinky-number {
            background-color: #f59e0b;
            color: #fff;
            box-shadow: 0 2px 6px rgba(245, 158, 11, 0.35);
        }

        .slinky-sorted .slinky-shadow {
            background: rgba(245, 158, 11, 0.28);
        }

        /* Legend styling */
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

        /* Single-turn bounce animations (preserves --slinky-scale) */
        .slinky-image.bounce-check {
            animation: slinky-check-hop 280ms ease-out 1;
        }

        .slinky-image.bounce-swap {
            animation: slinky-swap-bounce 420ms ease-out 1;
        }

        .slinky-image.bounce-complete {
            animation: slinky-celebrate 650ms ease-out 1;
        }

        @keyframes slinky-check-hop {
            0%, 100% { transform: translateY(0) scale(var(--slinky-scale, 1)); }
            45% { transform: translateY(-10px) scale(var(--slinky-scale, 1)); }
        }

        @keyframes slinky-swap-bounce {
            0%, 100% { transform: translateY(0) scale(var(--slinky-scale, 1)); }
            40% { transform: translateY(-20px) scale(calc(var(--slinky-scale, 1) * 1.05)); }
            75% { transform: translateY(-5px) scale(var(--slinky-scale, 1)); }
        }

        @keyframes slinky-celebrate {
            0%, 100% { transform: translateY(0) rotate(0deg) scale(var(--slinky-scale, 1)); }
            30% { transform: translateY(-20px) rotate(-4deg) scale(var(--slinky-scale, 1)); }
            65% { transform: translateY(-10px) rotate(4deg) scale(var(--slinky-scale, 1)); }
        }

        /* Compact Bubble Sort spacing matching Selection Sort */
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

            .slinky-slot {
                height: 150px;
            }

            .slinky-number {
                padding: 2px 6px;
                font-size: 0.75rem;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .slinky-image {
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
    // BUILD BUBBLE SORT HISTORY
    // ==========================================

    function buildHistory() {
        const values = [...startingArray];
        const ids = values.map((_, index) => index);
        const steps = [];

        function record(comparing, swapping, sortedFrom, action, codeLine, text) {
            steps.push({
                values: [...values],
                ids: [...ids],
                comparing: [...comparing],
                swapping: [...swapping],
                sortedFrom,
                action,
                codeLine,
                message: text
            });
        }

        // Initial state
        record(
            [], [], values.length, "idle", "line-outer",
            "Starting array. Slinky Dog will compare adjacent numbers in each pass."
        );

        for (let i = 0; i < values.length - 1; i++) {
            let swapped = false;

            // Start of pass
            record(
                [], [], values.length - i, "flag", "line-flag",
                `Pass ${i + 1}: Set swapped = False and scan unsorted elements.`
            );

            for (let j = 0; j < values.length - i - 1; j++) {
                // Compare adjacent elements j and j + 1
                record(
                    [j, j + 1], [], values.length - i, "compare", "line-compare",
                    `Compare ${values[j]} and ${values[j + 1]}.`
                );

                if (values[j] > values[j + 1]) {
                    const leftVal = values[j];
                    const rightVal = values[j + 1];

                    [values[j], values[j + 1]] = [values[j + 1], values[j]];
                    [ids[j], ids[j + 1]] = [ids[j + 1], ids[j]];
                    swapped = true;

                    // Swap adjacent elements (FLIP glides both Slinky Dogs)
                    record(
                        [], [j, j + 1], values.length - i, "swap", "line-swap",
                        `${leftVal} > ${rightVal}: Swap them so ${leftVal} moves right.`
                    );

                    record(
                        [], [j, j + 1], values.length - i, "flag-true", "line-swapped-true",
                        "Set swapped = True."
                    );
                }
            }

            // Lock the rightmost element of this pass as sorted
            const newlySortedIndex = values.length - i - 1;
            record(
                [], [], newlySortedIndex, "pass-done", "line-break",
                swapped
                    ? `${values[newlySortedIndex]} is now in its sorted position.`
                    : "No swaps occurred in this pass—array is already sorted!"
            );

            // Early exit optimization (matches VisuAlgo video)
            if (!swapped) {
                break;
            }
        }

        // Sorting complete
        record(
            [], [], 0, "complete", "line-done",
            "Sorting complete! All Slinky Dogs are in ascending order."
        );

        return steps;
    }

    // ==========================================
    // SLINKY DOG ELEMENT CREATION & STYLING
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

        barsContainer.style.setProperty("--slinky-w", `${width}px`);
        barsContainer.style.setProperty("--slinky-h", `${height}px`);
    }

    function clearBounceClasses(image) {
        if (!image) return;
        image.classList.remove(
            "bounce-check",
            "bounce-swap",
            "bounce-complete"
        );
    }

    function createSlinky(id, value) {
        const character = document.createElement("div");

        character.className = "slinky-item";
        character.dataset.characterId = id;

        const image = document.createElement("img");

        image.className = "slinky-image";
        image.src = CHARACTER_IMAGE;
        image.alt = `Slinky Dog with value ${value}`;
        image.draggable = false;

        const scale = getHeightScale(value);
        image.style.setProperty("--slinky-scale", scale.toFixed(3));

        // Remove bounce class immediately after single hop finishes
        image.addEventListener("animationend", function () {
            clearBounceClasses(image);
        });

        character.appendChild(image);

        const shadow = document.createElement("div");

        shadow.className = "slinky-shadow";
        character.appendChild(shadow);

        const number = document.createElement("span");

        number.className = "slinky-number";
        number.textContent = value;

        character.appendChild(number);

        return character;
    }

    function getSlinky(id, value) {
        if (!characterElements.has(id)) {
            characterElements.set(id, createSlinky(id, value));
        }

        return characterElements.get(id);
    }

    function updateSlinkyStyle(character, index, step) {
        character.classList.remove(
            "slinky-swapping",
            "slinky-comparing",
            "slinky-sorted",
            "slinky-normal"
        );

        if (step.swapping.includes(index)) {
            character.classList.add("slinky-swapping");
        } else if (step.comparing.includes(index)) {
            character.classList.add("slinky-comparing");
        } else if (
            currentStep === history.length - 1 ||
            index >= step.sortedFrom
        ) {
            character.classList.add("slinky-sorted");
        } else {
            character.classList.add("slinky-normal");
        }
    }

    function bounceSlinky(character, action) {
        const image = character?.querySelector(".slinky-image");
        if (!image) return;

        clearBounceClasses(image);
        void image.offsetWidth;

        if (action === "check") {
            image.classList.add("bounce-check");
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

        // Clear any previous bounce states before rendering new step
        characterElements.forEach(character => {
            clearBounceClasses(character.querySelector(".slinky-image"));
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

            slot.className = "slinky-slot";

            const id = step.ids[index];
            const slinky = getSlinky(id, value);

            updateSlinkyStyle(slinky, index, step);

            slot.appendChild(slinky);
            barsContainer.appendChild(slot);
        });

        // Animate Slinky Dogs that swapped slots
        characterElements.forEach((slinky, id) => {
            if (!slinky.isConnected) return;

            const oldRect = oldPositions.get(id);

            if (!oldRect) return;

            const newRect = slinky.getBoundingClientRect();

            const deltaX = oldRect.left - newRect.left;
            const deltaY = oldRect.top - newRect.top;

            if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return;

            slinky.style.transition = "none";
            slinky.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

            slinky.getBoundingClientRect();

            requestAnimationFrame(() => {
                slinky.style.transition =
                    `transform ${moveDuration}ms cubic-bezier(0.25, 1, 0.5, 1)`;

                slinky.style.transform = "translate(0, 0)";
            });
        });

        // Bounce ONLY the Slinky Dogs active in this turn:
        if (step.action === "compare" && step.comparing.length > 0) {
            step.comparing.forEach(idx => {
                const slinky = characterElements.get(step.ids[idx]);
                if (slinky) bounceSlinky(slinky, "check");
            });

        } else if (step.action === "swap" && step.swapping.length > 0) {
            step.swapping.forEach(idx => {
                const slinky = characterElements.get(step.ids[idx]);
                if (slinky) bounceSlinky(slinky, "swap");
            });

        } else if (step.action === "complete") {
            characterElements.forEach(slinky => {
                bounceSlinky(slinky, "complete");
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