document.addEventListener("DOMContentLoaded", () => {
  // --- Element Selectors ---
  const mobileMenuIcon = document.querySelector(".mobile-menu-icon");
  const mainNav = document.querySelector(".main-nav");
  const userAvatarImg = document.getElementById("userAvatarImg");
  const usernameDisplay = document.querySelector(".username");
  const userIdDisplay = document.querySelector(".user-id");
  const headerBalanceEl = document.getElementById("headerBalance");
  const withdrawBtn = document.getElementById("withdrawBtn");

  // Rank System Selectors
  const currentRankIcon = document.getElementById("currentRankIcon");
  const currentRankName = document.getElementById("currentRankName");
  const levelUpMessage = document.getElementById("levelUpMessage");
  const rankProgressBar = document.getElementById("rankProgressBar");

  // Stats Panel Selectors
  const activeTradesValueEl = document.getElementById("activeTradesValue");
  const bonusValueEl = document.getElementById("bonusValue");
  const commissionValueEl = document.getElementById("commissionValue");
  const referralValueEl = document.getElementById("referralValue");
  const totalWithdrawalsValueEl = document.getElementById(
    "totalWithdrawalsValue"
  );
  const openOrdersValueEl = document.getElementById("openOrdersValue");

  // History Table Selector
  const transactionHistoryTableEl = document.getElementById(
    "transactionHistoryTable"
  );

  // --- State Management ---
  let currentBalance = 0;
  let currentUserStats = {};
  let transactionHistory = [];

  // --- CORE FUNCTIONS ---
  function initializeDashboard() {
    // Load all data from localStorage
    let userDetails = JSON.parse(localStorage.getItem("forexUserDetails")) || {
      username: "Anonymous-User",
      userId: `FT-${Math.floor(100000000 + Math.random() * 900000000)}`,
    };
    currentBalance = parseFloat(
      localStorage.getItem("forexUserBalance") || "0"
    );
    currentUserStats = JSON.parse(localStorage.getItem("forexUserStats")) || {
      activeTrades: 0,
      bonus: 0,
      commissionEarned: 0,
      referralEarned: 0,
      totalWithdrawals: 0,
      openOrders: 0,
    };
    transactionHistory = JSON.parse(
      localStorage.getItem("forexTransactionHistory") || "[]"
    );

    // Check for new deposit flags from deposit page
    const newDepositAmount = sessionStorage.getItem("newDeposit");
    if (newDepositAmount) {
      logTransaction("Deposit", parseFloat(newDepositAmount), "Completed");
      sessionStorage.removeItem("newDeposit"); // Clear the flag
    }

    // Save initial structures if they don't exist
    localStorage.setItem("forexUserDetails", JSON.stringify(userDetails));
    saveData();

    // Update UI
    usernameDisplay.textContent = userDetails.username;
    userIdDisplay.textContent = `ID: ${userDetails.userId}`;
    updateBalanceDisplay();
    updateStatsDisplay();
    renderTransactionHistory();
    loadUserAvatar();

    // Start live simulations
    simulateStatChanges();
    fetchMarketData();
    setInterval(fetchMarketData, 60000);
  }

  function updateBalanceDisplay() {
    headerBalanceEl.textContent = `$${currentBalance.toFixed(2)} USD`;
    updateRankSystem(currentBalance);
  }

  function updateStatsDisplay() {
    activeTradesValueEl.textContent = `$${currentUserStats.activeTrades.toFixed(
      2
    )}`;
    bonusValueEl.textContent = `$${currentUserStats.bonus.toFixed(2)}`;
    commissionValueEl.textContent = `$${currentUserStats.commissionEarned.toFixed(
      2
    )}`;
    referralValueEl.textContent = `$${currentUserStats.referralEarned.toFixed(
      2
    )}`;
    totalWithdrawalsValueEl.textContent = `$${currentUserStats.totalWithdrawals.toFixed(
      2
    )}`;
    openOrdersValueEl.textContent = `$${currentUserStats.openOrders.toFixed(
      2
    )}`;
  }

  function saveData() {
    localStorage.setItem("forexUserBalance", currentBalance.toFixed(8));
    localStorage.setItem("forexUserStats", JSON.stringify(currentUserStats));
    localStorage.setItem(
      "forexTransactionHistory",
      JSON.stringify(transactionHistory)
    );
  }

  // --- TRANSACTION HISTORY ---
  function logTransaction(type, amount, status) {
    const newTransaction = {
      type,
      amount,
      status,
      date: new Date().toISOString(),
    };
    transactionHistory.unshift(newTransaction); // Add to beginning of array
    if (transactionHistory.length > 10) transactionHistory.pop(); // Keep history to 10 items
    saveData();
    renderTransactionHistory();
  }

  function renderTransactionHistory() {
    transactionHistoryTableEl.innerHTML = "";
    if (transactionHistory.length === 0) {
      transactionHistoryTableEl.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--c-text-secondary);">No transactions yet.</td></tr>`;
      return;
    }
    transactionHistory.forEach((tx) => {
      const row = document.createElement("tr");
      const typeClass = tx.type === "Deposit" ? "positive" : "negative";
      const amountPrefix = tx.type === "Deposit" ? "+" : "-";
      row.innerHTML = `
                <td>${tx.type}</td>
                <td class="${typeClass}">${amountPrefix}$${tx.amount.toFixed(
        2
      )}</td>
                <td>${new Date(tx.date).toLocaleDateString()}</td>
                <td><span class="status-completed">${tx.status}</span></td>
            `;
      transactionHistoryTableEl.appendChild(row);
    });
  }

  // --- WITHDRAWAL FUNCTIONALITY ---
  if (withdrawBtn) {
    withdrawBtn.addEventListener("click", () => {
      const amount = parseFloat(prompt("Enter amount to withdraw:"));
      if (!isNaN(amount) && amount > 0 && amount <= currentBalance) {
        currentBalance -= amount;
        currentUserStats.totalWithdrawals += amount;
        logTransaction("Withdrawal", amount, "Completed");
        updateBalanceDisplay();
        updateStatsDisplay();
      } else {
        alert("Invalid amount or insufficient funds.");
      }
    });
  }

  // --- SIMULATIONS ---
  function simulateStatChanges() {
    setInterval(() => {
      currentUserStats.commissionEarned += Math.random() * 0.05;
      currentUserStats.referralEarned += Math.random() * 0.1;
      if (Math.random() > 0.95) currentUserStats.bonus += Math.random() * 10;
      saveData();
      updateStatsDisplay();
    }, 10000);
  }

  // --- RANK SYSTEM (Unchanged Logic) ---
  const ranks = [
    {
      name: "Crab",
      threshold: 0,
      icon: "https://em-content.zobj.net/source/twitter/376/crab_1f980.png",
    },
    {
      name: "Turtle",
      threshold: 1000,
      icon: "https://em-content.zobj.net/source/twitter/376/turtle_1f422.png",
    },
    {
      name: "Shrimp",
      threshold: 5000,
      icon: "https://em-content.zobj.net/source/twitter/376/shrimp_1f990.png",
    },
    {
      name: "Dolphin",
      threshold: 10000,
      icon: "https://em-content.zobj.net/source/twitter/376/dolphin_1f42c.png",
    },
  ];
  function updateRankSystem(balance) {
    let currentRank = ranks[0],
      nextRank = null;
    for (let i = ranks.length - 1; i >= 0; i--) {
      if (balance >= ranks[i].threshold) {
        currentRank = ranks[i];
        nextRank = i < ranks.length - 1 ? ranks[i + 1] : null;
        break;
      }
    }
    currentRankIcon.src = currentRank.icon;
    currentRankName.textContent = currentRank.name;
    if (nextRank) {
      const progress =
        (balance - currentRank.threshold) /
        (nextRank.threshold - currentRank.threshold);
      const percentage = Math.min(progress * 100, 100);
      const amountNeeded = nextRank.threshold - balance;
      levelUpMessage.textContent = `$${amountNeeded.toFixed(2)} to ${
        nextRank.name
      }`;
      rankProgressBar.style.width = `${percentage}%`;
    } else {
      levelUpMessage.textContent = `Max Rank Achieved!`;
      rankProgressBar.style.width = `100%`;
    }
  }

  // --- API & OTHER HELPERS (Unchanged Logic) ---
  async function fetchMarketData() {
    const url = `https://api.twelvedata.com/quote?symbol=${[
      "EUR/USD",
      "GBP/JPY",
      "USD/CHF",
      "AUD/USD",
      "XAU/USD",
    ].join(",")}&apikey=321666704ef44cffbda425adcfdaa11f`;
    try {
      const response = await fetch(url);
      if (!response.ok) return;
      const data = await response.json();
      if (data.code >= 400) return;
      const marketTableBody = document.getElementById("marketTableBody");
      marketTableBody.innerHTML = "";
      ["EUR/USD", "GBP/JPY", "USD/CHF", "AUD/USD", "XAU/USD"].forEach(
        (symbol) => {
          const market = data[symbol];
          if (market) {
            const change = parseFloat(market.percent_change);
            const row = document.createElement("tr");
            row.innerHTML = `
                        <td>${market.symbol}</td>
                        <td>${parseFloat(market.close).toFixed(4)}</td>
                        <td class="${
                          change >= 0 ? "positive" : "negative"
                        }">${change.toFixed(2)}%</td>
                    `;
            marketTableBody.appendChild(row);
          }
        }
      );
    } catch (error) {
      console.error("Market data fetch failed:", error);
    }
  }
  function loadUserAvatar() {
    const storedAvatar = localStorage.getItem("userAvatarUrl");
    if (storedAvatar) {
      userAvatarImg.src = storedAvatar;
    } else {
      const randomSeed = Math.random().toString(36).substring(2, 15);
      const newAvatarUrl = `https://robohash.org/${randomSeed}.png`;
      userAvatarImg.src = newAvatarUrl;
      localStorage.setItem("userAvatarUrl", newAvatarUrl);
    }
  }
  mobileMenuIcon.addEventListener("click", () => {
    mainNav.classList.toggle("active");
    mobileMenuIcon.setAttribute(
      "aria-pressed",
      String(mainNav.classList.contains("active"))
    );
  });

  // --- INITIALIZE DASHBOARD ---
  initializeDashboard();
});
