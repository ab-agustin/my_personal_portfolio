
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
    const phaseDisplay = document.getElementById("phaseDisplay");
    const rangeDisplay = document.getElementById("rangeDisplay");

    let arr = [];
    let target = 0;

    let phase = "waiting";
    let bound = 1;
    let previousBound = 0;

    let low = 0;
    let high = 0;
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

    // Display array elements with their indexes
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

    // Get an array cell using its index
    function getCell(index) {
        return searchArray.querySelector(
            `.search-cell[data-index="${index}"]`
        );
    }

    // Highlight the currently checked element
    function markChecking(index) {
        const cell = getCell(index);

        if (cell) {
            cell.classList.remove("skipped", "found");
            cell.classList.add("checking");
        }
    }

    // Mark an element as checked or eliminated
    function markSkipped(index) {
        const cell = getCell(index);

        if (cell && !cell.classList.contains("found")) {
            cell.classList.remove("checking");
            cell.classList.add("skipped");
        }
    }

    // Highlight the target element
    function markFound(index) {
        const cell = getCell(index);

        if (cell) {
            cell.classList.remove("checking", "skipped");
            cell.classList.add("found");
        }
    }

    // Change the previous orange element to gray
    function clearPreviousChecking() {
        if (previousCheckingIndex !== null) {
            markSkipped(previousCheckingIndex);
            previousCheckingIndex = null;
        }
    }

    // Update comparison count and search information
    function updateInformation() {
        stepCounter.textContent = `Comparisons: ${comparisons}`;

        if (phase === "range") {
            phaseDisplay.textContent = "Phase: Range Discovery";
            rangeDisplay.textContent =
                `Next Probe Index: ${Math.min(bound, arr.length - 1)}`;
        } else if (phase === "binary") {
            phaseDisplay.textContent = "Phase: Binary Search";
            rangeDisplay.textContent =
                `Search Range: ${low} – ${high}`;
        }
    }

    // Finish when the target is not found
    function finishNotFound() {
        finished = true;
        phase = "finished";

        stopAutoPlay();

        searchMessage.textContent =
            `Target ${target} was not found in the array.`;

        nextButton.disabled = true;
        autoButton.disabled = true;

        phaseDisplay.textContent = "Phase: Finished";
        stepCounter.textContent = `Comparisons: ${comparisons}`;
    }

    // Finish when the target is found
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

        phaseDisplay.textContent = "Phase: Finished";
        rangeDisplay.textContent = `Found at Index: ${index}`;
        stepCounter.textContent = `Comparisons: ${comparisons}`;
    }

    // Identify the range for Binary Search
    function beginBinarySearch() {
        low = previousBound;
        high = Math.min(bound, arr.length - 1);

        phase = "binary";

        searchMessage.textContent =
            `Range identified! Now applying Binary Search from index ${low} to ${high}.`;

        updateInformation();
    }

    // First phase: Exponentially expand the search range
    function performRangeStep() {
        clearPreviousChecking();

        const index = Math.min(bound, arr.length - 1);

        markChecking(index);
        previousCheckingIndex = index;
        comparisons++;

        searchMessage.textContent =
            `Checking index ${index}: value ${arr[index]}.`;

        if (arr[index] === target) {
            updateInformation();
            finishFound(index);
            return;
        }

        if (arr[index] > target) {
            beginBinarySearch();
            updateInformation();
            return;
        }

        if (index === arr.length - 1) {
            markSkipped(index);
            previousCheckingIndex = null;
            finishNotFound();
            return;
        }

        previousBound = index;
        bound *= 2;

        searchMessage.textContent =
            `Value ${arr[index]} is smaller than ${target}. Expanding the range to index ${Math.min(bound, arr.length - 1)}.`;

        updateInformation();
    }

    // Second phase: Perform Binary Search within the identified range
    function performBinaryStep() {
        clearPreviousChecking();

        if (low > high) {
            finishNotFound();
            return;
        }

        const mid = Math.floor((low + high) / 2);

        markChecking(mid);
        previousCheckingIndex = mid;
        comparisons++;

        updateInformation();

        searchMessage.textContent =
            `Binary Search: checking middle index ${mid}, value ${arr[mid]}.`;

        if (arr[mid] === target) {
            finishFound(mid);
        } else if (arr[mid] < target) {

            for (let i = low; i < mid; i++) {
                markSkipped(i);
            }

            low = mid + 1;

            if (low > high) {
                finishNotFound();
            } else {
                searchMessage.textContent =
                    "The target is greater. Moving to the right half.";

                updateInformation();
            }

        } else {

            for (let i = mid + 1; i <= high; i++) {
                markSkipped(i);
            }

            high = mid - 1;

            if (low > high) {
                finishNotFound();
            } else {
                searchMessage.textContent =
                    "The target is smaller. Moving to the left half.";

                updateInformation();
            }
        }
    }

    // Execute one search step
    function nextStep() {
        if (finished || phase === "waiting") return;

        stopAutoPlay();

        if (phase === "range") {
            performRangeStep();
        } else if (phase === "binary") {
            performBinaryStep();
        }
    }

    // Start Exponential Search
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

        // Check if array is sorted
        for (let i = 1; i < arr.length; i++) {
            if (arr[i] < arr[i - 1]) {
                searchMessage.textContent =
                    "Exponential Search requires an array sorted in ascending order.";
                return;
            }
        }

        if (arr.length === 0) {
            searchMessage.textContent =
                "Please enter at least one array element.";
            return;
        }

        // Reset search variables
        bound = 1;
        previousBound = 0;

        low = 0;
        high = 0;

        comparisons = 0;
        previousCheckingIndex = null;

        finished = false;
        phase = "range";

        renderArray();

        nextButton.disabled = false;
        autoButton.disabled = false;

        searchMessage.textContent =
            "Search started. Checking the first element.";

        // Check the first element
        comparisons++;
        markChecking(0);
        previousCheckingIndex = 0;

        if (arr[0] === target) {
            updateInformation();
            finishFound(0);
            return;
        }

        if (arr.length === 1) {
            markSkipped(0);
            previousCheckingIndex = null;

            updateInformation();
            finishNotFound();
            return;
        }

        updateInformation();
    }

    // Reset the search visualization
    function resetSearch() {
        stopAutoPlay();

        arr = [];
        target = 0;

        phase = "waiting";

        bound = 1;
        previousBound = 0;

        low = 0;
        high = 0;

        comparisons = 0;
        previousCheckingIndex = null;

        finished = false;

        searchArray.innerHTML = "";

        searchMessage.textContent =
            "Enter a sorted array and target value to begin.";

        stepCounter.textContent = "Comparisons: 0";
        phaseDisplay.textContent = "Phase: Waiting";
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

            if (phase === "range") {
                performRangeStep();
            } else if (phase === "binary") {
                performBinaryStep();
            }
        }, 1200);
    });

    resetButton.addEventListener("click", resetSearch);

    // Initial button states
    nextButton.disabled = true;
    autoButton.disabled = true;
});


