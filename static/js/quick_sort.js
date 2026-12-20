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

    const codeLines = document.querySelectorAll(".code-line");
    const characterElements = new Map();

    function getStepDelay() {
        const selected = Number(speedSelect?.value);
        if (!Number.isFinite(selected) || selected <= 0) return 500;
        return selected;
    }

    function getMoveDuration() {
        return Math.min(350, Math.max(120, getStepDelay() - 40));
    }

    let startingArray = [];
    let history = [];
    let currentStep = 0;
    let timer = null;
    let isPlaying = false;

    function highlightCodeLine(lineName) {
        codeLines.forEach(line => {
            line.classList.toggle("active-code-line", line.dataset.codeLine === lineName);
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

    function buildHistory() {
        const values = [...startingArray];
        const ids = values.map((_, index) => index);
        const steps = [];
        const sortedPositions = new Set();

        function record({
            activeRange = null,
            pivotIndex = -1,
            comparing = [],
            swapping = [],
            lessGroup = [],
            greaterGroup = [],
            action = "idle",
            codeLine = "line-quick-sort",
            text = ""
        }) {
            steps.push({
                values: [...values],
                ids: [...ids],
                activeRange: activeRange ? [...activeRange] : null,
                pivotIndex,
                comparing: [...comparing],
                swapping: [...swapping],
                lessGroup: [...lessGroup],
                greaterGroup: [...greaterGroup],
                sortedPositions: [...sortedPositions],
                action,
                codeLine,
                message: text
            });
        }

        record({
            action: "idle",
            codeLine: "line-quick-sort",
            text: "Starting array. The active partition will drop below while sorting."
        });

        function quickSort(low, high) {
            if (low > high) return;

            if (low === high) {
                sortedPositions.add(low);
                record({
                    activeRange: null,
                    action: "sorted",
                    codeLine: "line-condition",
                    text: `Only 1 element (${values[low]}) left. Marked as sorted.`
                });
                return;
            }

            const pivotValue = values[low];
            let storeIndex = low + 1;
            const lessGroup = [];
            const greaterGroup = [];

            // Active partition [low..high] drops down
            record({
                activeRange: [low, high],
                pivotIndex: low,
                action: "pivot",
                codeLine: "line-pivot",
                text: `Partition [${low}..${high}]: Set ${pivotValue} as pivot. store_index = ${storeIndex}.`
            });

            for (let i = low + 1; i <= high; i++) {
                record({
                    activeRange: [low, high],
                    pivotIndex: low,
                    comparing: [i],
                    lessGroup,
                    greaterGroup,
                    action: "compare",
                    codeLine: "line-compare",
                    text: `Compare ${values[i]} with pivot ${pivotValue}.`
                });

                if (values[i] < pivotValue) {
                    if (i !== storeIndex) {
                        const valI = values[i];
                        const valStore = values[storeIndex];
                        [values[i], values[storeIndex]] = [values[storeIndex], values[i]];
                        [ids[i], ids[storeIndex]] = [ids[storeIndex], ids[i]];

                        lessGroup.push(storeIndex);
                        const gIdx = greaterGroup.indexOf(storeIndex);
                        if (gIdx !== -1) greaterGroup[gIdx] = i;

                        record({
                            activeRange: [low, high],
                            pivotIndex: low,
                            swapping: [i, storeIndex],
                            lessGroup,
                            greaterGroup,
                            action: "swap",
                            codeLine: "line-swap",
                            text: `${valI} < ${pivotValue}: swap ${valI} with ${valStore}.`
                        });
                    } else {
                        lessGroup.push(storeIndex);
                        record({
                            activeRange: [low, high],
                            pivotIndex: low,
                            lessGroup,
                            greaterGroup,
                            action: "keep",
                            codeLine: "line-increment",
                            text: `${values[storeIndex]} < ${pivotValue}: stays on the left side.`
                        });
                    }
                    storeIndex++;
                } else {
                    greaterGroup.push(i);
                    record({
                        activeRange: [low, high],
                        pivotIndex: low,
                        lessGroup,
                        greaterGroup,
                        action: "keep",
                        codeLine: "line-loop",
                        text: `${values[i]} >= ${pivotValue}: stays on the right side.`
                    });
                }
            }

            const pivotFinal = storeIndex - 1;
            if (pivotFinal !== low) {
                [values[low], values[pivotFinal]] = [values[pivotFinal], values[low]];
                [ids[low], ids[pivotFinal]] = [ids[pivotFinal], ids[low]];

                record({
                    activeRange: [low, high],
                    pivotIndex: pivotFinal,
                    swapping: [low, pivotFinal],
                    action: "swap",
                    codeLine: "line-pivot-swap",
                    text: `Swap pivot ${pivotValue} into position ${pivotFinal}.`
                });
            }

            sortedPositions.add(pivotFinal);

            record({
                activeRange: null,
                action: "sorted",
                codeLine: "line-return",
                text: `Pivot ${values[pivotFinal]} is now sorted and locked.`
            });

            quickSort(low, pivotFinal - 1);
            quickSort(pivotFinal + 1, high);
        }

        quickSort(0, values.length - 1);

        record({
            activeRange: null,
            action: "complete",
            codeLine: "line-quick-sort",
            text: "Sorting complete! All Aliens are in ascending order."
        });

        return steps;
    }

    function getHeightScale(value) {
        if (startingArray.length === 0) return 1;
        const minVal = Math.min(...startingArray);
        const maxVal = Math.max(...startingArray);
        if (maxVal === minVal) return 1;
        return 0.88 + ((value - minVal) / (maxVal - minVal)) * 0.24;
    }

    function applyResponsiveSpriteSize(count) {
        let width = 120;
        let height = 140;
        if (count > 7 && count <= 10) {
            width = 95;
            height = 115;
        } else if (count > 10 && count <= 14) {
            width = 75;
            height = 95;
        } else if (count > 14) {
            width = 58;
            height = 75;
        }
        barsContainer.style.setProperty("--alien-w", `${width}px`);
        barsContainer.style.setProperty("--alien-h", `${height}px`);
    }

    function clearBounceClasses(sprite) {
        if (!sprite) return;
        sprite.classList.remove("bounce-check", "bounce-pivot", "bounce-swap", "bounce-complete");
    }

    function createAlien(id, value) {
        const character = document.createElement("div");
        character.className = "alien-item";
        character.dataset.characterId = id;

        const sprite = document.createElement("div");
        sprite.className = "alien-sprite-frame";
        sprite.setAttribute("role", "img");
        sprite.setAttribute("aria-label", `Alien with value ${value}`);
        sprite.style.setProperty("--alien-scale", getHeightScale(value).toFixed(3));
        sprite.addEventListener("animationend", () => clearBounceClasses(sprite));
        character.appendChild(sprite);

        const shadow = document.createElement("div");
        shadow.className = "alien-shadow";
        character.appendChild(shadow);

        const number = document.createElement("span");
        number.className = "alien-number";
        number.textContent = value;
        character.appendChild(number);

        return character;
    }

    function getAlien(id, value) {
        if (!characterElements.has(id)) {
            characterElements.set(id, createAlien(id, value));
        }
        return characterElements.get(id);
    }

    function updateAlienStyle(character, index, step) {
        character.classList.remove(
            "alien-pivot",
            "alien-comparing",
            "alien-less",
            "alien-greater",
            "alien-sorted",
            "alien-normal"
        );

        if (index === step.pivotIndex) {
            character.classList.add("alien-pivot");
        } else if (step.comparing.includes(index) || step.swapping.includes(index)) {
            character.classList.add("alien-comparing");
        } else if (step.lessGroup.includes(index)) {
            character.classList.add("alien-less");
        } else if (step.greaterGroup.includes(index)) {
            character.classList.add("alien-greater");
        } else if (currentStep === history.length - 1 || step.sortedPositions.includes(index)) {
            character.classList.add("alien-sorted");
        } else {
            character.classList.add("alien-normal");
        }
    }

    function bounceAlien(character, action) {
        const sprite = character?.querySelector(".alien-sprite-frame");
        if (!sprite) return;
        clearBounceClasses(sprite);
        void sprite.offsetWidth;
        if (action === "check") sprite.classList.add("bounce-check");
        else if (action === "pivot") sprite.classList.add("bounce-pivot");
        else if (action === "swap") sprite.classList.add("bounce-swap");
        else if (action === "complete") sprite.classList.add("bounce-complete");
    }

    function renderStep() {
        const step = history[currentStep];
        const moveDuration = getMoveDuration();

        characterElements.forEach(ch => clearBounceClasses(ch.querySelector(".alien-sprite-frame")));

        const oldPositions = new Map();
        characterElements.forEach((ch, id) => {
            if (ch.isConnected) oldPositions.set(id, ch.getBoundingClientRect());
        });

        barsContainer.innerHTML = "";
        const size = step.values.length;
        applyResponsiveSpriteSize(size);
        barsContainer.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;

        step.values.forEach((value, index) => {
            const slot = document.createElement("div");
            slot.className = "alien-slot";

            // Drop ONLY the active partition range [low..high]
            if (step.activeRange && index >= step.activeRange[0] && index <= step.activeRange[1]) {
                slot.classList.add("is-active");
            }

            const id = step.ids[index];
            const alien = getAlien(id, value);
            updateAlienStyle(alien, index, step);

            slot.appendChild(alien);
            barsContainer.appendChild(slot);
        });

        // Smooth FLIP glide for both swaps and active-partition vertical drop/rise
        characterElements.forEach((alien, id) => {
            if (!alien.isConnected) return;
            const oldRect = oldPositions.get(id);
            if (!oldRect) return;

            const newRect = alien.getBoundingClientRect();
            const deltaX = oldRect.left - newRect.left;
            const deltaY = oldRect.top - newRect.top;

            if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return;

            alien.style.transition = "none";
            alien.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
            alien.getBoundingClientRect();

            requestAnimationFrame(() => {
                alien.style.transition = `transform ${moveDuration}ms cubic-bezier(0.25, 1, 0.5, 1)`;
                alien.style.transform = "translate(0, 0)";
            });
        });

        if (step.action === "pivot" && step.pivotIndex >= 0) {
            const alien = characterElements.get(step.ids[step.pivotIndex]);
            if (alien) bounceAlien(alien, "pivot");
        } else if (step.action === "compare" && step.comparing.length > 0) {
            step.comparing.forEach(idx => {
                const alien = characterElements.get(step.ids[idx]);
                if (alien) bounceAlien(alien, "check");
            });
        } else if (step.action === "swap" && step.swapping.length > 0) {
            step.swapping.forEach(idx => {
                const alien = characterElements.get(step.ids[idx]);
                if (alien) bounceAlien(alien, "swap");
            });
        } else if (step.action === "complete") {
            characterElements.forEach(alien => bounceAlien(alien, "complete"));
        }

        if (stepCounter) stepCounter.textContent = `Step ${currentStep} / ${history.length - 1}`;
        const finished = currentStep === history.length - 1;
        if (arrayStatus) {
            arrayStatus.textContent = finished ? "Completed!" : (currentStep === 0 ? "Ready to sort" : "In progress");
        }
        if (message) message.textContent = step.message;
        highlightCodeLine(step.codeLine);

        if (previousButton) previousButton.disabled = currentStep === 0;
        if (nextButton) nextButton.disabled = finished;
    }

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
        return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 1);
    }

    randomButton?.addEventListener("click", () => loadArray(makeRandomArray(getSize())));
    sortedButton?.addEventListener("click", () => {
        const size = getSize();
        loadArray(Array.from({ length: size }, (_, i) => (i + 1) * 5));
    });
    nearlyButton?.addEventListener("click", () => {
        const size = getSize();
        const values = Array.from({ length: size }, (_, i) => (i + 1) * 5);
        for (let i = 0; i < Math.min(2, size - 1); i++) {
            const pos = Math.floor(Math.random() * (size - 1));
            [values[pos], values[pos + 1]] = [values[pos + 1], values[pos]];
        }
        loadArray(values);
    });
    duplicatesButton?.addEventListener("click", () => {
        const size = getSize();
        const choices = [5, 10, 10, 15, 15, 20];
        loadArray(Array.from({ length: size }, () => choices[Math.floor(Math.random() * choices.length)]));
    });

    customButton?.addEventListener("click", function () {
        const text = customArray?.value.trim() || "";
        if (!text) {
            if (inputMessage) inputMessage.textContent = "Please enter numbers separated by commas.";
            return;
        }
        const parts = text.split(",").map(item => item.trim());
        if (parts.length < 2 || parts.length > 20 || parts.some(item => item === "" || !/^-?\d+$/.test(item))) {
            if (inputMessage) inputMessage.textContent = "Enter 2–20 whole numbers separated by commas.";
            return;
        }
        const values = parts.map(Number);
        if (values.some(v => !Number.isSafeInteger(v))) {
            if (inputMessage) inputMessage.textContent = "Please enter valid whole numbers.";
            return;
        }
        if (arraySize) arraySize.value = values.length;
        loadArray(values);
    });

    previousButton?.addEventListener("click", () => {
        stopPlaying();
        if (currentStep > 0) {
            currentStep--;
            renderStep();
        }
    });

    nextButton?.addEventListener("click", () => {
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

    playButton?.addEventListener("click", () => {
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

    speedSelect?.addEventListener("change", () => {
        if (isPlaying) {
            stopPlaying();
            isPlaying = true;
            playButton.textContent = "❚❚ Pause";
            timer = setTimeout(advanceStep, getStepDelay());
        }
    });

    resetButton?.addEventListener("click", () => {
        stopPlaying();
        currentStep = 0;
        renderStep();
    });

    loadArray(makeRandomArray(getSize()));
});