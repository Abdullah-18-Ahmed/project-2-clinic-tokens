(function () {
  var STORAGE_KEY = "clinic.tokens.v1";
  var DATE_KEY = "clinic.date.v1";

  function isValidTokenList(value) {
    if (!Array.isArray(value)) {
      return false;
    }
    return value.every(function (entry) {
      return entry !== null &&
        typeof entry === "object" &&
        typeof entry.token === "number" &&
        isFinite(entry.token) &&
        entry.token > 0 &&
        typeof entry.name === "string" &&
        typeof entry.phone === "string" &&
        (entry.status === "waiting" || entry.status === "called" || entry.status === "cancelled");
    });
  }

  function todayString() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  function startFreshDay(today) {
    try {
      localStorage.setItem(STORAGE_KEY, "[]");
      localStorage.setItem(DATE_KEY, today);
    } catch (error) {
      return;
    }
  }

  function loadState() {
    var today = todayString();
    var rawTokens;
    var savedDate;
    try {
      rawTokens = localStorage.getItem(STORAGE_KEY);
      savedDate = localStorage.getItem(DATE_KEY);
    } catch (error) {
      return { tokens: [], savedDate: undefined, today: today, notice: false };
    }

    var parsed = [];
    if (rawTokens !== null) {
      try {
        parsed = JSON.parse(rawTokens);
      } catch (error) {
        parsed = null;
      }
      if (!isValidTokenList(parsed)) {
        return { tokens: [], savedDate: savedDate, today: today, notice: true };
      }
    }

    var notice = savedDate === null && rawTokens !== null && parsed.length > 0;
    return { tokens: parsed, savedDate: savedDate, today: today, notice: notice };
  }

  var state = loadState();
  if (isNewDay(state.savedDate, state.today)) {
    startFreshDay(state.today);
  }
  var clinic = createClinic({ tokens: state.tokens, savedDate: state.savedDate, today: state.today });

  var messageBox = document.getElementById("message");
  var nowServing = document.getElementById("nowServing");
  var tokenRows = document.getElementById("tokenRows");
  var bookForm = document.getElementById("bookForm");
  var nameInput = document.getElementById("name");
  var phoneInput = document.getElementById("phone");
  var cancelTokenInput = document.getElementById("cancelToken");
  var cancelButton = document.getElementById("cancelButton");
  var callNextButton = document.getElementById("callNextButton");
  var bookButton = document.getElementById("bookButton");

  var actionLocked = false;

  function showMessage(text, kind) {
    messageBox.textContent = text;
    messageBox.className = kind || "";
  }

  function saveTokens() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clinic.getTokens()));
      localStorage.setItem(DATE_KEY, todayString());
    } catch (error) {
      return;
    }
  }

  function setButtonsDisabled(disabled) {
    bookButton.disabled = disabled;
    cancelButton.disabled = disabled;
    callNextButton.disabled = disabled;
  }

  function runAction(action) {
    if (actionLocked) {
      return;
    }
    actionLocked = true;
    setButtonsDisabled(true);
    try {
      action();
    } finally {
      setTimeout(function () {
        setButtonsDisabled(false);
        actionLocked = false;
      }, 300);
    }
  }

  function render() {
    var tokens = clinic.getTokens();

    tokenRows.textContent = "";
    tokens.forEach(function (entry) {
      var row = document.createElement("tr");

      var tokenCell = document.createElement("td");
      tokenCell.textContent = String(entry.token);

      var nameCell = document.createElement("td");
      nameCell.textContent = entry.name;

      var phoneCell = document.createElement("td");
      phoneCell.textContent = entry.phone;

      var statusCell = document.createElement("td");
      statusCell.textContent = entry.status;
      statusCell.className = "status-" + entry.status;

      row.appendChild(tokenCell);
      row.appendChild(nameCell);
      row.appendChild(phoneCell);
      row.appendChild(statusCell);
      tokenRows.appendChild(row);
    });

    var calledTokens = tokens.filter(function (entry) {
      return entry.status === "called";
    });

    if (calledTokens.length === 0) {
      nowServing.textContent = "Now serving: none yet";
      return;
    }

    var current = calledTokens[0];
    calledTokens.forEach(function (entry) {
      if (Number(entry.token) > Number(current.token)) {
        current = entry;
      }
    });
    nowServing.textContent = "Now serving: Token " + current.token;
  }

  bookForm.addEventListener("submit", function (event) {
    event.preventDefault();
    runAction(function () {
      var result = clinic.book({ name: nameInput.value, phone: phoneInput.value });

      if (result.ok) {
        showMessage("Token " + result.token + " booked.", "success");
        nameInput.value = "";
        phoneInput.value = "";
        saveTokens();
      } else {
        showMessage(result.error, "error");
      }
      render();
    });
  });

  cancelButton.addEventListener("click", function () {
    runAction(function () {
      var result = clinic.cancel(cancelTokenInput.value);

      if (result.ok) {
        showMessage("Token " + Number(cancelTokenInput.value) + " cancelled.", "success");
        cancelTokenInput.value = "";
        saveTokens();
      } else {
        showMessage(result.error, "error");
      }
      render();
    });
  });

  callNextButton.addEventListener("click", function () {
    runAction(function () {
      var result = clinic.callNext();

      if (result.ok) {
        showMessage("Now serving token " + result.token + ".", "success");
        saveTokens();
      } else {
        showMessage(result.error, "error");
      }
      render();
    });
  });

  render();

  if (state.notice) {
    showMessage("Saved data could not be read and has been reset. Please book a new token.", "error");
    saveTokens();
  }
})();
