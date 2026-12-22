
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

    let array = [];
    let target = null;
    let currentIndex = 0;
    let steps = 0;
    let timer = null;
    let searchFinished = false;
    let searchStarted = false;
    let previousIndex = -1;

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

    function finishSearch(found) {
        searchFinished = true;
        stopAutoPlay();

        nextButton.disabled = true;
        autoButton.disabled = true;

        if (found) {
            updateMessage(
                "Target " + target + " found at index " +
                currentIndex + "!",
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

        // Change the previously checked element to gray.
        if (previousIndex !== -1) {
            const previousCell =
                document.getElementById("cell-" + previousIndex);

            if (previousCell) {
                previousCell.classList.remove("checking");
                previousCell.classList.add("skipped");
            }

            previousIndex = -1;
            currentIndex++;
        }

        // Check if the entire array has been searched.
        if (currentIndex >= array.length) {
            finishSearch(false);
            return;
        }

        const cell =
            document.getElementById("cell-" + currentIndex);

        // Highlight the current element in orange.
        cell.classList.remove("skipped");
        cell.classList.add("checking");

        previousIndex = currentIndex;

        steps++;
        stepCounter.textContent = steps;

        updateMessage(
            "Step " + steps + ": Checking index " +
            currentIndex + " (value: " + array[currentIndex] + ")."
        );

        // Check if the current element matches the target.
        if (array[currentIndex] === target) {

            cell.classList.remove("checking");
            cell.classList.add("found");

            previousIndex = -1;

            finishSearch(true);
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

        currentIndex = 0;
        steps = 0;
        previousIndex = -1;
        searchFinished = false;
        searchStarted = true;

        stepCounter.textContent = "0";

        renderArray();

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
        currentIndex = 0;
        steps = 0;
        previousIndex = -1;
        searchFinished = false;
        searchStarted = false;

        searchArray.innerHTML =
            '<p class="empty-array">Your array visualization will appear here.</p>';

        stepCounter.textContent = "0";

        nextButton.disabled = true;
        autoButton.disabled = true;

        updateMessage(
            "Enter your array and target, then click Start Search."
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
        }, 900);

    });

    resetButton.addEventListener("click", resetSearch);

    resetSearch();

});

