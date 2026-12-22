
document.addEventListener("DOMContentLoaded", () => {
    const arrayInput = document.getElementById("arrayInput");
    const targetInput = document.getElementById("targetInput");

    const startButton = document.getElementById("startButton");
    const nextButton = document.getElementById("nextButton");
    const autoButton = document.getElementById("autoButton");
    const resetButton = document.getElementById("resetButton");

    const searchArray = document.getElementById("searchArray");
    const searchMessage = document.getElementById("searchMessage");
    const stepCounter = document.getElementById("stepCounter");
    const rangeDisplay = document.getElementById("rangeDisplay");

    let arr = [];
    let target = 0;

    let jumpSize = 0;
    let previous = 0;
    let next = 0;
    let current = 0;
    let blockEnd = 0;

    let phase = "waiting";
    let comparisons = 0;

    let autoTimer = null;
    let finished = false;
    let previousCheckingIndex = null;

    // Stop Auto Play
    function stopAutoPlay() {
        if (autoTimer !== null) {
            clearInterval(autoTimer);
            autoTimer = null;
        }

        autoButton.textContent = "AUTO PLAY";
    }

    // Render array elements with index labels
    function renderArray() {
        searchArray.innerHTML = "";

        arr.forEach((value, index) => {
            const cell = document.createElement("div");
            cell.className = "search-cell";
            cell.textContent = value;
            cell.dataset.index = index;

            const indexLabel = document.createElement("small");
            indexLabel.textContent = `Index ${index}`;

            cell.appendChild(indexLabel);
            searchArray.appendChild(cell);
        });
    }

    // Get an array cell
    function getCell(index) {
        return searchArray.querySelector(
            `.search-cell[data-index="${index}"]`
        );
    }

    // Highlight currently checking element
    function markChecking(index) {
        const cell = getCell(index);

        if (cell) {
            cell.classList.remove("skipped", "found");
            cell.classList.add("checking");
        }
    }

    // Mark checked or eliminated element
    function markSkipped(index) {
        const cell = getCell(index);

        if (cell && !cell.classList.contains("found")) {
            cell.classList.remove("checking");
            cell.classList.add("skipped");
        }
    }

    // Highlight found element
    function markFound(index) {
        const cell = getCell(index);

        if (cell) {
            cell.classList.remove("checking", "skipped");
            cell.classList.add("found");
        }
    }

    // Change previous orange element to gray
    function clearPreviousChecking() {
        if (previousCheckingIndex !== null) {
            markSkipped(previousCheckingIndex);
            previousCheckingIndex = null;
        }
    }

    // Update comparison and range information
    function updateInformation() {
        stepCounter.textContent = `Comparisons: ${comparisons}`;

        if (phase === "jump") {
            rangeDisplay.textContent =
                `Jump Size: ${jumpSize} | Next Index: ${Math.min(next, arr.length - 1)}`;
        } else if (phase === "linear") {
            rangeDisplay.textContent =
                `Search Range: ${previous} – ${blockEnd - 1}`;
        } else {
            rangeDisplay.textContent = "Search Range: Finished";
        }
    }

    // Finish when target is found
    function finishFound(index) {
        finished = true;
        phase = "finished";

        stopAutoPlay();

        previousCheckingIndex = null;
        markFound(index);

        searchMessage.textContent =
            `Target ${target} found at index ${index}!`;

        nextButton.disabled = true;
        autoButton.disabled = true;

        updateInformation();
    }

    // Finish when target is not found
    function finishNotFound() {
        finished = true;
        phase = "finished";

        stopAutoPlay();

        searchMessage.textContent =
            `Target ${target} was not found in the array.`;

        nextButton.disabled = true;
        autoButton.disabled = true;

        updateInformation();
    }

    // First phase: Jump through array blocks
    function performJumpStep() {
        clearPreviousChecking();
        
        // Clamp the jump index to the last valid array index. 
        // Do not finish just because next exceeds the array length. 
        current = Math.min(next, arr.length - 1);

        markChecking(current);
        previousCheckingIndex = current;

        comparisons++;

        searchMessage.textContent =
            `Jump Search: checking index ${current}, value ${arr[current]}.`;

        if (arr[current] === target) {
            finishFound(current);
            return;
        }

        if (arr[current] > target) {
            blockEnd = current + 1;
            phase = "linear";

            searchMessage.textContent =
                `Target may be inside this block. Starting Linear Search from index ${previous} to ${current}.`;

            updateInformation();
            return;
        }

        if (current === arr.length - 1) {
            finishNotFound();
            return;
        }

        previous = current + 1;
        next += jumpSize;

        searchMessage.textContent =
            `Value ${arr[current]} is smaller than ${target}. Jumping ahead by ${jumpSize} positions.`;

        updateInformation();
    }

    // Second phase: Linear Search within the identified block
    function performLinearStep() {
        clearPreviousChecking();

        if (previous >= blockEnd) {
            finishNotFound();
            return;
        }

        const index = previous;

        markChecking(index);
        previousCheckingIndex = index;

        comparisons++;

        searchMessage.textContent =
            `Linear Search: checking index ${index}, value ${arr[index]}.`;

        if (arr[index] === target) {
            finishFound(index);
            return;
        }

        if (arr[index] > target) {
            finishNotFound();
            return;
        }

        previous++;

        if (previous >= blockEnd) {
            searchMessage.textContent =
                "The target was not found in the identified block.";
            updateInformation();
            finishNotFound();
        } else {
            searchMessage.textContent =
                `Value ${arr[index]} is smaller than ${target}. Moving to the next element in the block.`;

            updateInformation();
        }
    }

    // Execute one search step
    function nextStep() {
        if (finished || phase === "waiting") return;

        stopAutoPlay();

        if (phase === "jump") {
            performJumpStep();
        } else if (phase === "linear") {
            performLinearStep();
        }
    }

    // Start Jump Search
    function startSearch() {
        stopAutoPlay();

        const rawValues = arrayInput.value.trim();
        const rawTarget = targetInput.value.trim();

        if (!rawValues || !rawTarget) {
            searchMessage.textContent =
                "Please enter both the array elements and target value.";
            return;
        }

        const values = rawValues.split(",").map(value => value.trim());

        if (values.some(value => value === "" || !/^-?\d+$/.test(value))) {
            searchMessage.textContent =
                "Please enter valid integers separated by commas.";
            return;
        }

        arr = values.map(Number);
        target = Number(rawTarget);

        if (
            !Number.isSafeInteger(target) ||
            arr.some(value => !Number.isSafeInteger(value))
        ) {
            searchMessage.textContent =
                "Please enter safe integer values only.";
            return;
        }

        // Check ascending order
        for (let i = 1; i < arr.length; i++) {
            if (arr[i] < arr[i - 1]) {
                searchMessage.textContent =
                    "Jump Search requires an array sorted in ascending order.";
                return;
            }
        }

        // Initialize search variables
        jumpSize = Math.floor(Math.sqrt(arr.length));

        previous = 0;
        next = jumpSize;

        current = 0;
        blockEnd = 0;

        comparisons = 0;
        previousCheckingIndex = null;

        finished = false;
        phase = "jump";

        renderArray();

        nextButton.disabled = false;
        autoButton.disabled = false;

        searchMessage.textContent =
            `Jump Search started. The calculated jump size is ${jumpSize}.`;

        // Handle an empty array
        if (arr.length === 0) {
            finishNotFound();
            return;
        }

        // Check the first block endpoint on the first step.
        updateInformation();
    }

    // Reset visualization
    function resetSearch() {
        stopAutoPlay();

        arr = [];
        target = 0;

        jumpSize = 0;
        previous = 0;
        next = 0;

        current = 0;
        blockEnd = 0;

        phase = "waiting";
        comparisons = 0;

        finished = false;
        previousCheckingIndex = null;

        searchArray.innerHTML = "";

        searchMessage.textContent =
            "Enter a sorted array and target value to begin.";

        stepCounter.textContent = "Comparisons: 0";
        rangeDisplay.textContent = "Search Range: None";

        nextButton.disabled = true;
        autoButton.disabled = true;
    }

    // Button events
    startButton.addEventListener("click", startSearch);

    nextButton.addEventListener("click", nextStep);

    autoButton.addEventListener("click", () => {
        if (autoTimer !== null) {
            stopAutoPlay();
            return;
        }

        if (finished || phase === "waiting") return;

        autoButton.textContent = "PAUSE";

        autoTimer = setInterval(() => {
            if (finished) {
                stopAutoPlay();
                return;
            }

            if (phase === "jump") {
                performJumpStep();
            } else if (phase === "linear") {
                performLinearStep();
            }
        }, 1200);
    });

    resetButton.addEventListener("click", resetSearch);

    // Initial button states
    nextButton.disabled = true;
    autoButton.disabled = true;
});
