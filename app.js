document.addEventListener("DOMContentLoaded", function () {
  // ===============================================================
  // ==                 TRADINGVIEW WIDGET INIT                   ==
  // ===============================================================
  new TradingView.widget({
    autosize: true,
    symbol: "BITSTAMP:BTCUSD",
    interval: "D",
    timezone: "Etc/UTC",
    theme: "dark",
    style: "1",
    locale: "en",
    toolbar_bg: "#131722",
    enable_publishing: false,
    withdateranges: true,
    hide_side_toolbar: false,
    allow_symbol_change: true,
    container_id: "chart-container",
  });

  // ===============================================================
  // ==             DYNAMIC INSTRUMENT LIST POPULATION            ==
  // ===============================================================
  const instruments = [
    { icon: "btc", name: "BTC", bid: "115,732.00", ask: "115,745.00" },
    { icon: "dollar-sign", name: "XAU/USD", bid: "3,684.861", ask: "3,688.00" },
    { icon: "apple", name: "AAPL", bid: "244.79", ask: "244.95" },
    { icon: "euro-sign", name: "EUR/USD", bid: "1.17448", ask: "1.17452" },
    { icon: "pound-sign", name: "GBP/USD", bid: "1.34693", ask: "1.34699" },
    { icon: "yen-sign", name: "USD/JPY", bid: "147.968", ask: "147.972" },
    { icon: "microchip", name: "USTEC", bid: "24,635.84", ask: "24,639.12" },
    { icon: "oil-well", name: "USOIL", bid: "62.322", ask: "62.335" },
  ];

  const instrumentList = document.querySelector(".instrument-list");
  instruments.forEach((inst) => {
    // Determine if price is up or down (simple random logic for demo)
    const priceChange = Math.random() > 0.5 ? "up" : "down";

    const listItem = document.createElement("li");
    listItem.innerHTML = `
            <i class="fa-solid fa-${inst.icon}"></i>
            <span>${inst.name}</span>
            <span class="price ${priceChange}">${inst.bid}</span>
            <span class="price">${inst.ask}</span>
        `;
    instrumentList.appendChild(listItem);
  });

  // ===============================================================
  // ==                    UI EVENT LISTENERS                     ==
  // ===============================================================
  const collapsibleForms = document.querySelectorAll(".form-group-collapsible");

  collapsibleForms.forEach((form) => {
    const checkbox = form.querySelector(".toggle-switch");
    const input = form.querySelector('input[type="text"]');

    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        input.disabled = false;
        input.style.borderColor = "var(--border-color)";
      } else {
        input.disabled = true;
        input.style.borderColor = "transparent";
      }
    });
  });
});
