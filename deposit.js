document.addEventListener("DOMContentLoaded", () => {
  // --- Data: Added api_id for live price fetching ---
  const cryptoAssets = {
    BTC: {
      name: "Bitcoin",
      api_id: "bitcoin",
      networks: {
        BTC: {
          name: "Bitcoin",
          address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
          min: 0.001,
        },
        BSC: {
          name: "BNB Smart Chain",
          address: "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c",
          min: 0.0005,
        },
      },
    },
    ETH: {
      name: "Ethereum",
      api_id: "ethereum",
      networks: {
        ERC20: {
          name: "Ethereum (ERC20)",
          address: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8",
          min: 0.01,
        },
        BSC: {
          name: "BNB Smart Chain",
          address: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8",
          min: 0.005,
        },
      },
    },
    USDT: {
      name: "Tether",
      api_id: "tether",
      networks: {
        ERC20: {
          name: "Ethereum (ERC20)",
          address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
          min: 20,
        },
        TRC20: {
          name: "Tron (TRC20)",
          address: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
          min: 20,
        },
        BSC: {
          name: "BNB Smart Chain",
          address: "0x55d398326f99059fF775485246999027B3197955",
          min: 10,
        },
      },
    },
  };

  // --- Element Selectors ---
  const assetSelect = document.getElementById("asset-select");
  const networkSelectContainer = document.getElementById("network-select");
  const qrCodeContainer = document.getElementById("qrCodeContainer");
  const depositAddressEl = document.getElementById("depositAddress");
  const copyAddressBtn = document.getElementById("copyAddressBtn");
  const assetNameNoteEl = document.getElementById("assetNameNote");
  const networkNameNoteEl = document.getElementById("networkNameNote");
  const minDepositNoteEl = document.getElementById("minDepositNote");
  const depositHistoryTableEl = document.getElementById("depositHistoryTable");
  const depositAmountInput = document.getElementById("depositAmountInput");
  const simulateDepositBtn = document.getElementById("simulateDepositBtn");
  const simulationStatusEl = document.getElementById("simulationStatus");
  const mobileMenuIcon = document.querySelector(".mobile-menu-icon");
  const mainNav = document.querySelector(".main-nav");
  const notificationLink = document.getElementById("notificationLink");
  const notificationBadge = document.getElementById("notificationBadge");

  let depositHistory = [];

  // --- Core Functions (Unchanged) ---
  function populateAssetSelect() {
    for (const [symbol, data] of Object.entries(cryptoAssets)) {
      const option = document.createElement("option");
      option.value = symbol;
      option.textContent = data.name;
      assetSelect.appendChild(option);
    }
  }
  function updateNetworkOptions(assetSymbol) {
    networkSelectContainer.innerHTML = "";
    const asset = cryptoAssets[assetSymbol];
    for (const [netSymbol, netData] of Object.entries(asset.networks)) {
      const button = document.createElement("button");
      button.className = "network-btn";
      button.textContent = netData.name;
      button.dataset.network = netSymbol;
      button.addEventListener("click", () => {
        document
          .querySelector(".network-btn.active")
          ?.classList.remove("active");
        button.classList.add("active");
        updateDepositInfo(assetSymbol, netSymbol);
      });
      networkSelectContainer.appendChild(button);
    }
    networkSelectContainer.firstChild?.click();
  }
  function updateDepositInfo(assetSymbol, networkSymbol) {
    const network = cryptoAssets[assetSymbol].networks[networkSymbol];
    depositAddressEl.textContent = network.address;
    assetNameNoteEl.textContent = cryptoAssets[assetSymbol].name;
    networkNameNoteEl.textContent = network.name;
    minDepositNoteEl.textContent = `${network.min} ${assetSymbol}`;
    generateQRCode(network.address);
  }
  function generateQRCode(address) {
    qrCodeContainer.innerHTML = "";
    const qr = qrcode(0, "L");
    qr.addData(address);
    qr.make();
    qrCodeContainer.innerHTML = qr.createImgTag(4, 8);
  }
  function loadDepositHistory() {
    depositHistory = JSON.parse(
      localStorage.getItem("forexDepositHistory") || "[]"
    );
    renderDepositHistory();
  }
  function saveDepositHistory() {
    localStorage.setItem("forexDepositHistory", JSON.stringify(depositHistory));
  }
  function renderDepositHistory() {
    depositHistoryTableEl.innerHTML = "";
    if (depositHistory.length === 0) {
      depositHistoryTableEl.innerHTML =
        '<tr><td colspan="5" style="text-align: center;">No recent deposits.</td></tr>';
      return;
    }
    depositHistory.slice(0, 10).forEach((record) => {
      const row = document.createElement("tr");
      row.innerHTML = `<td>${record.asset}</td><td>${record.network}</td><td>${
        record.amount
      }</td><td>${new Date(
        record.date
      ).toLocaleString()}</td><td><span class="status-${record.status.toLowerCase()}">${
        record.status
      }</span></td>`;
      depositHistoryTableEl.appendChild(row);
    });
  }

  // --- START of ADVANCED Deposit Simulation ---
  async function fetchCryptoPrice(assetId) {
    try {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${assetId}&vs_currencies=usd`
      );
      if (!response.ok) return null;
      const data = await response.json();
      return data[assetId]?.usd || null;
    } catch (error) {
      console.error("Crypto price fetch error:", error);
      return null;
    }
  }

  async function simulateDeposit() {
    const amount = parseFloat(depositAmountInput.value);
    const assetSymbol = assetSelect.value;
    const asset = cryptoAssets[assetSymbol];
    const activeNetworkBtn = document.querySelector(".network-btn.active");
    if (isNaN(amount) || amount <= 0 || !activeNetworkBtn) {
      alert("Please select an asset, network, and enter a valid amount.");
      return;
    }

    simulationStatusEl.textContent = "Preparing deposit...";
    simulateDepositBtn.disabled = true;

    const newRecord = {
      asset: assetSymbol,
      network: activeNetworkBtn.textContent,
      amount: amount,
      date: new Date().toISOString(),
      status: "Pending",
    };
    depositHistory.unshift(newRecord);
    saveDepositHistory();
    renderDepositHistory();

    simulationStatusEl.textContent = `Fetching live ${assetSymbol} price...`;
    const price = await fetchCryptoPrice(asset.api_id);

    if (!price) {
      simulationStatusEl.textContent = `❌ Error: Could not get live conversion rate. Please try again later.`;
      // Revert pending status
      newRecord.status = "Failed";
      saveDepositHistory();
      renderDepositHistory();
      simulateDepositBtn.disabled = false;
      return;
    }

    const usdValue = amount * price;
    simulationStatusEl.textContent = `Converting ${amount} ${assetSymbol} to $${usdValue.toFixed(
      2
    )} USD...`;

    setTimeout(() => {
      simulationStatusEl.textContent = "Transaction found, confirming...";
      setTimeout(() => {
        newRecord.status = "Completed";

        // --- Perfected Balance Update Logic ---
        let currentBalance = parseFloat(
          localStorage.getItem("forexUserBalance") || "0"
        );
        currentBalance += usdValue;
        localStorage.setItem("forexUserBalance", currentBalance.toFixed(8));

        saveDepositHistory();
        renderDepositHistory();

        simulationStatusEl.textContent = `✅ Deposit of ${amount} ${assetSymbol} (worth $${usdValue.toFixed(
          2
        )}) confirmed!`;
        depositAmountInput.value = "";
        simulateDepositBtn.disabled = false;

        // Fire a notification
        let count = parseInt(localStorage.getItem("notificationCount") || "0");
        count++;
        localStorage.setItem("notificationCount", count);
        updateNotificationBadge(count);
      }, 3000);
    }, 2000);
  }
  // --- END of ADVANCED Deposit Simulation ---

  // --- Notification & Nav Logic (Unchanged) ---
  function initializeNotifications() {
    let count = parseInt(localStorage.getItem("notificationCount") || "0");
    updateNotificationBadge(count);
  }
  function updateNotificationBadge(count) {
    if (count > 0) {
      notificationBadge.textContent = count > 9 ? "9+" : count;
      notificationBadge.style.display = "flex";
    } else {
      notificationBadge.style.display = "none";
    }
  }
  notificationLink.addEventListener("click", (e) => {
    localStorage.setItem("notificationCount", "0");
    updateNotificationBadge(0);
  });
  mobileMenuIcon.addEventListener("click", () => {
    mainNav.classList.toggle("active");
    mobileMenuIcon.setAttribute(
      "aria-pressed",
      String(mainNav.classList.contains("active"))
    );
  });

  // --- Event Listeners (Unchanged) ---
  assetSelect.addEventListener("change", (e) =>
    updateNetworkOptions(e.target.value)
  );
  copyAddressBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(depositAddressEl.textContent).then(() => {
      const originalIcon = copyAddressBtn.innerHTML;
      copyAddressBtn.innerHTML = '<i class="fas fa-check"></i>';
      setTimeout(() => {
        copyAddressBtn.innerHTML = originalIcon;
      }, 1500);
    });
  });
  simulateDepositBtn.addEventListener("click", simulateDeposit);

  // --- Initialization ---
  populateAssetSelect();
  updateNetworkOptions(assetSelect.value);
  loadDepositHistory();
  initializeNotifications();
});
