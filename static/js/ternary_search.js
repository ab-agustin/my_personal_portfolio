
document.addEventListener("DOMContentLoaded", function () {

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

    let array = [];
    let target = null;

    let left = 0;
    let right = -1;

    let mid1 = -1;
    let mid2 = -1;

    let comparisons = 0;
    let timer = null;

    let searchStarted = false;
    let searchFinished = false;
    let previousMids = [];

    function stopAutoPlay() {
        if (timer !== null) {
            clearInterval(timer);
            timer = null;
        }

        autoButton.textContent = "AUTO PLAY";
    }

    function renderArray() {

        searchArray.innerHTML = "";

        array.forEach(function (value, index) {

            const cell = document.createElement("div");
            cell.className = "search-cell";
            cell.id = "cell-" + index;

            const valueText = document.createElement("span");
            valueText.className = "cell-value";
            valueText.textContent = value;

            const indexText = document.createElement("span");
            indexText.className = "cell-index";
            indexText.textContent = "Index " + index;

            cell.appendChild(valueText);
            cell.appendChild(indexText);

            searchArray.appendChild(cell);
        });
    }

    function updateMessage(message, type = "") {

        searchMessage.textContent = message;
        searchMessage.className = "search-message";

        if (type) {
            searchMessage.classList.add(type);
        }
    }

    function updateRange() {

        if (left <= right) {
            rangeDisplay.textContent = left + " to " + right;
        } else {
            rangeDisplay.textContent = "Empty";
        }
    }

    function clearPreviousHighlights() {

        previousMids.forEach(function (index) {

            const cell = document.getElementById("cell-" + index);

            if (cell) {
                cell.classList.remove("checking");
            }
        });

        previousMids = [];
    }

    function markEliminatedElements() {

        array.forEach(function (_, index) {

            const cell = document.getElementById("cell-" + index);

            if (index < left || index > right) {
                cell.classList.remove("checking");
                cell.classList.add("skipped");
            }
        });
    }

    function finishSearch(found, index = -1) {

        searchFinished = true;
        stopAutoPlay();

        nextButton.disabled = true;
        autoButton.disabled = true;

        if (found) {

            updateMessage(
                "Target " + target + " found at index " + index +
                " after " + comparisons + " comparisons!",
                "result-message"
            );

        } else {

            updateMessage(
                "Target " + target + " was not found in the array.",
                "error-message"
            );
        }
    }

    function performStep() {

        if (searchFinished) {
            return;
        }

        clearPreviousHighlights();

        if (left > right) {
            finishSearch(false);
            return;
        }

        markEliminatedElements();

        // Calculate the two middle positions.
        mid1 = left + Math.floor((right - left) / 3);
        mid2 = right - Math.floor((right - left) / 3);

        const cell1 = document.getElementById("cell-" + mid1);
        const cell2 = document.getElementById("cell-" + mid2);

        // Highlight both middle positions in orange.
        cell1.classList.add("checking");

        if (mid2 !== mid1) {
            cell2.classList.add("checking");
        }

        previousMids = mid1 === mid2
            ? [mid1]
            : [mid1, mid2];

        // First comparison.
        comparisons++;
        stepCounter.textContent = comparisons;

        updateRange();

        if (array[mid1] === target) {

            cell1.classList.remove("checking");
            cell1.classList.add("found");

            previousMids = [];

            finishSearch(true, mid1);
            return;
        }

        // Second comparison.
        comparisons++;
        stepCounter.textContent = comparisons;

        if (array[mid2] === target) {

            cell2.classList.remove("checking");
            cell2.classList.add("found");

            previousMids = previousMids.filter(
                index => index !== mid2
            );

            finishSearch(true, mid2);
            return;
        }

        // Determine which third contains the target.
        if (target < array[mid1]) {

            updateMessage(
                "Both middle values are greater than the target. " +
                "Searching the left third."
            );

            right = mid1 - 1;

        } else if (target > array[mid2]) {

            updateMessage(
                "Both middle values are smaller than the target. " +
                "Searching the right third."
            );

            left = mid2 + 1;

        } else {

            updateMessage(
                "The target is between the two middle values. " +
                "Searching the middle third."
            );

            left = mid1 + 1;
            right = mid2 - 1;
        }

        updateRange();

        // Keep the current middle positions orange until the next step.
        if (left > right) {

            previousMids.forEach(function (index) {

                const cell = document.getElementById("cell-" + index);

                if (cell) {
                    cell.classList.remove("checking");
                    cell.classList.add("skipped");
                }
            });

            previousMids = [];

            finishSearch(false);
        }
    }

    function startSearch() {

        stopAutoPlay();

        const rawArray = arrayInput.value.trim();
        const rawTarget = targetInput.value.trim();

        if (!rawArray || rawTarget === "") {

            updateMessage(
                "Please enter both the array and target.",
                "error-message"
            );

            return;
        }

        const values = rawArray.split(",").map(value => value.trim());

        if (values.some(value => value === "" || !/^-?\d+$/.test(value))) {

            updateMessage(
                "Please enter valid integers separated by commas.",
                "error-message"
            );

            return;
        }

        array = values.map(Number);
        target = Number(rawTarget);

        if (!Number.isSafeInteger(target) ||
            array.some(value => !Number.isSafeInteger(value))) {

            updateMessage(
                "Please enter safe integer values.",
                "error-message"
            );

            return;
        }

        // Ternary Search requires an ascending sorted array.
        for (let i = 1; i < array.length; i++) {

            if (array[i] < array[i - 1]) {

                updateMessage(
                    "Your array must be sorted in ascending order.",
                    "error-message"
                );

                return;
            }
        }

        left = 0;
        right = array.length - 1;

        mid1 = -1;
        mid2 = -1;

        comparisons = 0;
        previousMids = [];

        searchStarted = true;
        searchFinished = false;

        stepCounter.textContent = "0";

        renderArray();
        updateRange();

        nextButton.disabled = false;
        autoButton.disabled = false;

        updateMessage(
            "Search initialized. Click Next Step or Auto Play."
        );
    }

    function resetSearch() {

        stopAutoPlay();

        array = [];
        target = null;

        left = 0;
        right = -1;

        mid1 = -1;
        mid2 = -1;

        comparisons = 0;
        previousMids = [];

        searchStarted = false;
        searchFinished = false;

        searchArray.innerHTML =
            '<p class="empty-array">Your array visualization will appear here.</p>';

        stepCounter.textContent = "0";
        rangeDisplay.textContent = "Not started";

        nextButton.disabled = true;
        autoButton.disabled = true;

        updateMessage(
            "Enter your sorted array and target, then click Start Search."
        );
    }

    startButton.addEventListener("click", startSearch);

    nextButton.addEventListener("click", function () {

        if (searchStarted && !searchFinished) {
            stopAutoPlay();
            performStep();
        }
    });

    autoButton.addEventListener("click", function () {

        if (!searchStarted || searchFinished) {
            return;
        }

        if (timer !== null) {
            stopAutoPlay();
            return;
        }

        autoButton.textContent = "PAUSE";

        timer = setInterval(function () {

            performStep();

            if (searchFinished) {
                stopAutoPlay();
            }

        }, 1500);
    });

    resetButton.addEventListener("click", resetSearch);

    resetSearch();

});
