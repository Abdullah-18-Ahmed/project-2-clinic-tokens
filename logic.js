function digitsOfPhone(value) {
  return String(value === null || value === undefined ? "" : value).replace(/[\s\-()]/g, "");
}

function isNewDay(savedDate, today) {
  return savedDate !== undefined && today !== undefined && savedDate !== today;
}

function createClinic({ limit, tokens, savedDate, today } = {}) {
  const dailyLimit = limit === undefined ? 20 : limit;
  const tokenList = isNewDay(savedDate, today) ? [] : (Array.isArray(tokens) ? tokens : []);

  function book({ name, phone } = {}) {
    const trimmedName = typeof name === "string" ? name.trim() : "";
    if (trimmedName === "") {
      return { ok: false, error: "A valid patient name is required." };
    }

    const storedPhone = typeof phone === "string" ? phone.trim() : "";
    const phoneDigits = digitsOfPhone(storedPhone);
    if (!/^[0-9]+$/.test(phoneDigits)) {
      return { ok: false, error: "A valid phone number is required. Use digits only (spaces, dashes and brackets are allowed)." };
    }

    const hasWaitingDuplicate = tokenList.some(function (entry) {
      return entry.status === "waiting" && digitsOfPhone(entry.phone) === phoneDigits;
    });
    if (hasWaitingDuplicate) {
      return { ok: false, error: "This phone number already has a waiting token. A new token cannot be booked until it is called or cancelled." };
    }

    const activeTokens = tokenList.filter(function (entry) {
      return entry.status === "waiting" || entry.status === "called";
    });
    if (activeTokens.length >= dailyLimit) {
      return { ok: false, error: "The daily limit of " + dailyLimit + " patients has been reached. No further bookings can be made today." };
    }

    let highestToken = 0;
    tokenList.forEach(function (entry) {
      if (entry.token > highestToken) {
        highestToken = entry.token;
      }
    });
    const nextToken = highestToken + 1;

    tokenList.push({ token: nextToken, name: trimmedName, phone: storedPhone, status: "waiting" });
    return { ok: true, token: nextToken };
  }

  function cancel(token) {
    const wantedToken = Number(token);
    const foundToken = tokenList.find(function (entry) {
      return Number(entry.token) === wantedToken;
    });

    if (!foundToken) {
      return { ok: false, error: "No token with this number exists." };
    }
    if (foundToken.status !== "waiting") {
      return { ok: false, error: "Only a waiting token can be cancelled. This token has already been called or cancelled." };
    }

    foundToken.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    const waitingTokens = tokenList.filter(function (entry) {
      return entry.status === "waiting";
    });

    if (waitingTokens.length === 0) {
      return { ok: false, error: "There is no patient waiting to be called." };
    }

    let lowestToken = waitingTokens[0];
    waitingTokens.forEach(function (entry) {
      if (Number(entry.token) < Number(lowestToken.token)) {
        lowestToken = entry;
      }
    });

    lowestToken.status = "called";
    return { ok: true, token: Number(lowestToken.token) };
  }

  function getTokens() {
    return tokenList.map(function (entry) {
      return { token: entry.token, name: entry.name, phone: entry.phone, status: entry.status };
    });
  }

  return { book: book, cancel: cancel, callNext: callNext, getTokens: getTokens };
}
