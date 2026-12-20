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

    function getStepDelay() {
        const selected = Number(speedSelect?.value);
        if (!Number.isFinite(selected) || selected <= 0) return 500;
        return selected;
    }

    function getMoveDuration() {
        return Math.min(350, Math.max(120, getStepDelay() - 40));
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
    // BUILD HISTORY (3-LANE + CODE HIGHLIGHTING)
    // ==========================================

    function buildHistory() {
        const steps = [];
        const n = startingArray.length;

        const bars = startingArray.map((value, index) => ({
            id: index,
            value,
            x: index,
            y: 0,
            color: "normal"
        }));

        function record(text, status, codeLine = "line-merge-sort") {
            steps.push({
                items: bars.map(bar => ({ ...bar })),
                message: text,
                status,
                codeLine
            });
        }

        function setGroup(start, end, lane, color = "normal") {
            bars.forEach(bar => {
                if (bar.id >= start && bar.id <= end) {
                    bar.y = lane;
                    bar.color = color;
                }
            });
        }

        function arrangeGroup(group, start, lane, color = "normal") {
            group.forEach((bar, index) => {
                bar.x = start + index;
                bar.y = lane;
                bar.color = color;
            });
        }

        function mergeGroups(left, right, start, lane) {
            const merged = [];
            let i = 0;
            let j = 0;

            arrangeGroup(left, start, 1, "normal");
            arrangeGroup(right, start + left.length, 1, "normal");

            record(
                `Compare the groups [${left.map(b => b.value).join(", ")}] and [${right.map(b => b.value).join(", ")}].`,
                "Preparing to merge",
                "line-copy"
            );

            while (i < left.length && j < right.length) {
                const leftBar = left[i];
                const rightBar = right[j];

                leftBar.color = "compare";
                rightBar.color = "compare";

                record(
                    `Compare ${leftBar.value} and ${rightBar.value}.`,
                    "Comparing",
                    "line-compare"
                );

                let selected;
                if (leftBar.value <= rightBar.value) {
                    selected = leftBar;
                    i++;
                } else {
                    selected = rightBar;
                    j++;
                }

                selected.x = start + merged.length;
                selected.y = 2;
                selected.color = "merging";
                merged.push(selected);

                record(
                    `${selected.value} moves into position ${merged.length} of the merged group.`,
                    "Merging",
                    "line-place"
                );

                left.forEach(bar => {
                    if (!merged.includes(bar)) bar.color = "normal";
                });
                right.forEach(bar => {
                    if (!merged.includes(bar)) bar.color = "normal";
                });
            }

            while (i < left.length) {
                const selected = left[i++];
                selected.x = start + merged.length;
                selected.y = 2;
                selected.color = "merging";
                merged.push(selected);

                record(
                    `Move ${selected.value} into the merged group.`,
                    "Merging",
                    "line-rest"
                );
            }

            while (j < right.length) {
                const selected = right[j++];
                selected.x = start + merged.length;
                selected.y = 2;
                selected.color = "merging";
                merged.push(selected);

                record(
                    `Move ${selected.value} into the merged group.`,
                    "Merging",
                    "line-rest"
                );
            }

            arrangeGroup(merged, start, lane, "sorted");

            record(
                `Merged group: [${merged.map(b => b.value).join(", ")}].`,
                "Merged",
                "line-merge-call"
            );

            return merged;
        }

        function sortSection(start, end, sideLine) {
            const section = bars
                .filter(bar => bar.id >= start && bar.id <= end)
                .sort((a, b) => a.id - b.id);

            const length = section.length;

            setGroup(start, end, 1, "normal");

            record(
                `Now sorting the section: [${section.map(b => b.value).join(", ")}].`,
                "Sorting section",
                sideLine
            );

            let current = section;

            for (let width = 1; width < length; width *= 2) {
                const nextPass = [];

                for (let offset = 0; offset < length; offset += width * 2) {
                    const left = current.slice(offset, offset + width);
                    const right = current.slice(offset + width, offset + width * 2);
                    const groupStart = start + offset;

                    if (right.length === 0) {
                        arrangeGroup(left, groupStart, 1, "sorted");
                        nextPass.push(...left);
                    } else {
                        const merged = mergeGroups(left, right, groupStart, 1);
                        nextPass.push(...merged);
                    }
                }

                current = nextPass;
                arrangeGroup(current, start, 1, "sorted");

                record(
                    `The current section is now [${current.map(b => b.value).join(", ")}].`,
                    "Section progress",
                    "line-merge-def"
                );
            }

            arrangeGroup(current, start, 0, "sorted");

            record(
                `Section completed: [${current.map(b => b.value).join(", ")}].`,
                "Section sorted",
                "line-base"
            );

            return current;
        }

        record(
            "Starting array. The numbers are together before sorting begins.",
            "Original array",
            "line-merge-sort"
        );

        const middle = Math.ceil(n / 2);

        const firstHalf = sortSection(0, middle - 1, "line-left");
        const secondHalf = sortSection(middle, n - 1, "line-right");

        arrangeGroup(firstHalf, 0, 1, "normal");
        arrangeGroup(secondHalf, middle, 1, "normal");

        record(
            `Both sections are sorted. Now merge [${firstHalf.map(b => b.value).join(", ")}] and [${secondHalf.map(b => b.value).join(", ")}].`,
            "Final merge",
            "line-mid"
        );

        const finalResult = mergeGroups(firstHalf, secondHalf, 0, 1);

        arrangeGroup(finalResult, 0, 0, "sorted");

        record(
            `Merge Sort complete! [${finalResult.map(b => b.value).join(", ")}].`,
            "Completed",
            "line-merge-sort"
        );

        return steps;
    }

    // ==========================================
    // SPRITE CHARACTER CREATION & STYLING
    // ==========================================

    function getHeightScale(value) {
        if (startingArray.length === 0) return 1;
        const minVal = Math.min(...startingArray);
        const maxVal = Math.max(...startingArray);
        if (maxVal === minVal) return 1;
        return 0.88 + ((value - minVal) / (maxVal - minVal)) * 0.24;
    }

    function applyResponsiveSpriteSize(count) {
        let width = 100;
        let height = 115;

        if (count > 7 && count <= 10) {
            width = 80;
            height = 95;
        } else if (count > 10 && count <= 14) {
            width = 64;
            height = 78;
        } else if (count > 14) {
            width = 48;
            height = 60;
        }

        barsContainer.style.setProperty("--char-w", `${width}px`);
        barsContainer.style.setProperty("--char-h", `${height}px`);
        return { width, height };
    }

    function clearBounceClasses(sprite) {
        if (!sprite) return;
        sprite.classList.remove("bounce-check", "bounce-swap", "bounce-complete");
    }

    function createCharacter(id, value) {
        const item = document.createElement("div");
        item.className = "merge-item";
        item.dataset.characterId = id;
        item.style.position = "absolute";
        item.style.transform = "translateX(-50%)";

        const sprite = document.createElement("div");
        sprite.className = "merge-sprite-frame";
        sprite.setAttribute("role", "img");
        sprite.setAttribute("aria-label", `Value ${value}`);
        sprite.style.setProperty("--char-scale", getHeightScale(value).toFixed(3));
        sprite.addEventListener("animationend", () => clearBounceClasses(sprite));
        item.appendChild(sprite);

        const shadow = document.createElement("div");
        shadow.className = "merge-shadow";
        item.appendChild(shadow);

        const number = document.createElement("span");
        number.className = "merge-number";
        number.textContent = value;
        item.appendChild(number);

        return item;
    }

    function getCharacter(id, value) {
        if (!characterElements.has(id)) {
            characterElements.set(id, createCharacter(id, value));
        }
        return characterElements.get(id);
    }

    function bounceCharacter(ch, action) {
        const sprite = ch?.querySelector(".merge-sprite-frame");
        if (!sprite) return;
        clearBounceClasses(sprite);
        void sprite.offsetWidth;
        if (action === "check") sprite.classList.add("bounce-check");
        else if (action === "swap") sprite.classList.add("bounce-swap");
        else if (action === "complete") sprite.classList.add("bounce-complete");
    }

    // ==========================================
    // RENDER 3-LANE SPRITE MOVEMENT
    // ==========================================

    function renderStep() {
        const step = history[currentStep];
        const moveDuration = getMoveDuration();
        const size = startingArray.length;
        const { height: spriteHeight } = applyResponsiveSpriteSize(size);

        const rowGap = spriteHeight + 48;
        const maxRow = Math.max(...step.items.map(item => item.y));

        barsContainer.style.position = "relative";
        barsContainer.style.display = "block";
        barsContainer.style.width = "100%";
        barsContainer.style.height = `${(maxRow + 1) * rowGap + 24}px`;
        barsContainer.style.minHeight = "220px";
        barsContainer.style.overflow = "visible";

        const columnWidth = 100 / size;
        const isFinished = currentStep === history.length - 1;

        step.items.forEach(item => {
            const ch = getCharacter(item.id, item.value);
            if (!ch.isConnected) barsContainer.appendChild(ch);

            const targetLeft = `${(item.x + 0.5) * columnWidth}%`;
            const targetTop = `${item.y * rowGap + 12}px`;

            const moved = ch.style.left !== targetLeft || ch.style.top !== targetTop;

            ch.style.transition = `left ${moveDuration}ms ease, top ${moveDuration}ms ease`;
            ch.style.left = targetLeft;
            ch.style.top = targetTop;

            ch.classList.remove(
                "merge-normal",
                "merge-left",
                "merge-right",
                "merge-comparing",
                "merge-sorted"
            );

            if (item.color === "compare") {
                ch.classList.add("merge-comparing");
                bounceCharacter(ch, "check");
            } else if (item.color === "merging") {
                ch.classList.add("merge-comparing");
                bounceCharacter(ch, "swap");
            } else if (item.color === "sorted") {
                ch.classList.add("merge-sorted");
                if (isFinished) bounceCharacter(ch, "complete");
                else if (moved) bounceCharacter(ch, "swap");
            } else {
                ch.classList.add("merge-normal");
                if (moved) bounceCharacter(ch, "check");
            }
        });

        if (stepCounter) stepCounter.textContent = `Step ${currentStep} / ${history.length - 1}`;
        if (arrayStatus) arrayStatus.textContent = step.status;
        if (message) message.textContent = step.message;
        highlightCodeLine(step.codeLine);

        if (previousButton) previousButton.disabled = currentStep === 0;
        if (nextButton) nextButton.disabled = isFinished;
    }

    function loadArray(values) {
        stopPlaying();
        startingArray = [...values];
        currentStep = 0;
        history = buildHistory();
        if (inputMessage) inputMessage.textContent = "";
        barsContainer.innerHTML = "";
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