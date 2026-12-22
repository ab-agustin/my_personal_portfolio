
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

    let low = 0;
    let high = -1;
    let mid = -1;

    let steps = 0;
    let timer = null;
    let searchFinished = false;
    let searchStarted = false;
    let previousMid = -1;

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

        if (low <= high) {
            rangeDisplay.textContent = low + " to " + high;
        } else {
            rangeDisplay.textContent = "Empty";
        }
    }

    function markEliminatedElements() {

        array.forEach(function (_, index) {

            const cell = document.getElementById("cell-" + index);

            if (index < low || index > high) {
                cell.classList.remove("checking");
                cell.classList.add("skipped");
            }
        });
    }

    function finishSearch(found) {

        searchFinished = true;
        stopAutoPlay();

        nextButton.disabled = true;
        autoButton.disabled = true;

        if (found) {

            updateMessage(
                "Target " + target + " found at index " + mid + "!",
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

        // Remove the previous orange highlight.
        if (previousMid !== -1) {

            const previousCell =
                document.getElementById("cell-" + previousMid);

            if (previousCell) {
                previousCell.classList.remove("checking");
            }

            previousMid = -1;
        }

        // Check if the search space is empty.
        if (low > high) {
            finishSearch(false);
            return;
        }

        // Mark elements outside the current search range as eliminated.
        markEliminatedElements();

        // Find the middle index.
        mid = Math.floor((low + high) / 2);

        const cell = document.getElementById("cell-" + mid);

        // Highlight the middle element in orange.
        cell.classList.remove("skipped");
        cell.classList.add("checking");

        previousMid = mid;

        steps++;
        stepCounter.textContent = steps;

        updateRange();

        updateMessage(
            "Step " + steps +
            ": Checking middle index " + mid +
            " (value: " + array[mid] + ")."
        );

        // Compare the middle element with the target.
        if (array[mid] === target) {

            cell.classList.remove("checking");
            cell.classList.add("found");

            previousMid = -1;

            finishSearch(true);

        } else if (array[mid] < target) {

            // Search the right half.
            updateMessage(
                "Step " + steps + ": " + array[mid] +
                " is smaller than " + target +
                ". Search the right half."
            );

            low = mid + 1;

            updateRange();

            if (low > high) {
                cell.classList.remove("checking");
                cell.classList.add("skipped");
                previousMid = -1;
                finishSearch(false);
            }

        } else {

            // Search the left half.
            updateMessage(
                "Step " + steps + ": " + array[mid] +
                " is greater than " + target +
                ". Search the left half."
            );

            high = mid - 1;

            updateRange();

            if (low > high) {
                cell.classList.remove("checking");
                cell.classList.add("skipped");
                previousMid = -1;
                finishSearch(false);
            }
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

        // Binary Search requires an ascending sorted array.
        for (let i = 1; i < array.length; i++) {

            if (array[i] < array[i - 1]) {

                updateMessage(
                    "Your array must be sorted in ascending order.",
                    "error-message"
                );

                return;
            }
        }

        low = 0;
        high = array.length - 1;
        mid = -1;

        steps = 0;
        previousMid = -1;

        searchFinished = false;
        searchStarted = true;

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

        low = 0;
        high = -1;
        mid = -1;

        steps = 0;
        previousMid = -1;

        searchFinished = false;
        searchStarted = false;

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

        }, 1200);
    });

    resetButton.addEventListener("click", resetSearch);

    resetSearch();

});
