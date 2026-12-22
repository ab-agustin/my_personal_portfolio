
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

    let low = 0;
    let high = 0;
    let pos = null;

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

    // Highlight current element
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

    // Update search information
    function updateInformation() {
        stepCounter.textContent = `Comparisons: ${comparisons}`;

        if (finished) {
            rangeDisplay.textContent = "Search Range: Finished";
        } else {
            rangeDisplay.textContent =
                `Search Range: ${low} – ${high}`;
        }
    }

    // Finish when target is found
    function finishFound(index) {
        finished = true;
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
        stopAutoPlay();

        searchMessage.textContent =
            `Target ${target} was not found in the array.`;

        nextButton.disabled = true;
        autoButton.disabled = true;

        updateInformation();
    }

    // Calculate interpolation position
    function calculatePosition() {
        if (arr[low] === arr[high]) {
            return low;
        }

        const numerator =
            (target - arr[low]) * (high - low);

        const denominator = arr[high] - arr[low];

        return low + Math.floor(numerator / denominator);
    }

    // Perform one interpolation search step
    function nextStep() {
        if (finished || arr.length === 0) return;

        stopAutoPlay();
        clearPreviousChecking();

        // Check whether target is within the current range
        if (
            low > high ||
            target < arr[low] ||
            target > arr[high]
        ) {
            finishNotFound();
            return;
        }

        // Handle equal boundary values
        if (arr[low] === arr[high]) {
            comparisons++;

            markChecking(low);
            previousCheckingIndex = low;

            if (arr[low] === target) {
                finishFound(low);
            } else {
                finishNotFound();
            }

            return;
        }

        // Estimate target position
        pos = calculatePosition();

        // Safety check for estimated position
        if (pos < low || pos > high) {
            finishNotFound();
            return;
        }

        markChecking(pos);
        previousCheckingIndex = pos;

        comparisons++;

        searchMessage.textContent =
            `Estimated position: ${pos}. Checking value ${arr[pos]}.`;

        if (arr[pos] === target) {
            finishFound(pos);
        } else if (arr[pos] < target) {

            for (let i = low; i < pos; i++) {
                markSkipped(i);
            }

            low = pos + 1;

            searchMessage.textContent =
                `Value ${arr[pos]} is smaller than ${target}. Moving the lower boundary to index ${low}.`;

            updateInformation();

        } else {

            for (let i = pos + 1; i <= high; i++) {
                markSkipped(i);
            }

            high = pos - 1;

            searchMessage.textContent =
                `Value ${arr[pos]} is greater than ${target}. Moving the upper boundary to index ${high}.`;

            updateInformation();
        }
    }

    // Start Interpolation Search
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
                    "Interpolation Search requires an array sorted in ascending order.";
                return;
            }
        }

        low = 0;
        high = arr.length - 1;

        comparisons = 0;
        pos = null;

        finished = false;
        previousCheckingIndex = null;

        renderArray();

        nextButton.disabled = false;
        autoButton.disabled = false;

        searchMessage.textContent =
            "Interpolation Search started. Click Next Step to estimate the target position.";

        updateInformation();
    }

    // Reset visualization
    function resetSearch() {
        stopAutoPlay();

        arr = [];
        target = 0;

        low = 0;
        high = 0;
        pos = null;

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

        if (finished || arr.length === 0) return;

        autoButton.textContent = "PAUSE";

        autoTimer = setInterval(() => {
            if (finished) {
                stopAutoPlay();
                return;
            }

            nextStepAuto();
        }, 1200);
    });

    // Automatic step without stopping the timer
    function nextStepAuto() {
        if (finished || arr.length === 0) return;

        clearPreviousChecking();

        if (
            low > high ||
            target < arr[low] ||
            target > arr[high]
        ) {
            finishNotFound();
            return;
        }

        if (arr[low] === arr[high]) {
            comparisons++;

            markChecking(low);
            previousCheckingIndex = low;

            if (arr[low] === target) {
                finishFound(low);
            } else {
                finishNotFound();
            }

            return;
        }

        pos = calculatePosition();

        if (pos < low || pos > high) {
            finishNotFound();
            return;
        }

        markChecking(pos);
        previousCheckingIndex = pos;

        comparisons++;

        searchMessage.textContent =
            `Estimated position: ${pos}. Checking value ${arr[pos]}.`;

        if (arr[pos] === target) {
            finishFound(pos);
        } else if (arr[pos] < target) {
            for (let i = low; i < pos; i++) {
                markSkipped(i);
            }

            low = pos + 1;

            searchMessage.textContent =
                `Value ${arr[pos]} is smaller than ${target}. Moving the lower boundary to index ${low}.`;

            updateInformation();
        } else {
            for (let i = pos + 1; i <= high; i++) {
                markSkipped(i);
            }

            high = pos - 1;

            searchMessage.textContent =
                `Value ${arr[pos]} is greater than ${target}. Moving the upper boundary to index ${high}.`;

            updateInformation();
        }
    }

    resetButton.addEventListener("click", resetSearch);

    nextButton.disabled = true;
    autoButton.disabled = true;
});
