document.addEventListener('DOMContentLoaded', () => {
    // --- Global State & Element Selectors ---
    let currentBalance = 0, currentPairSymbol = 'FX:EURUSD', currentPrice = 0, openPositions = [], orderHistory = [], apiErrorAlertShown = false;
    const availableBalanceEl = document.getElementById('availableBalance'), headerBalanceEl = document.getElementById('headerBalance'), headerBalanceMobileEl = document.getElementById('headerBalanceMobile'),
        orderAmountEl = document.getElementById('orderAmount'), estQuantityEl = document.getElementById('estQuantity'), buyBtn = document.getElementById('buyBtn'), sellBtn = document.getElementById('sellBtn'),
        marketListEl = document.getElementById('marketList'), marketSearchEl = document.getElementById('marketSearch'), openPositionsTableEl = document.getElementById('openPositionsTable'),
        orderHistoryTableEl = document.getElementById('orderHistoryTable'), positionsCountEl = document.getElementById('positionsCount'),
        instrumentTabsContainer = document.getElementById('instrumentTabsContainer'), mobileInstrumentSelector = document.getElementById('mobileInstrumentSelector'),
        desktopHeader = document.querySelector('.header-desktop');

    const forexPairs = [
        { name: "EUR/USD", symbol: "FX:EURUSD", flag1: "eu", flag2: "us" }, { name: "USD/JPY", symbol: "FX:USDJPY", flag1: "us", flag2: "jp" },
        { name: "GBP/USD", symbol: "FX:GBPUSD", flag1: "gb", flag2: "us" }, { name: "AUD/USD", symbol: "FX:AUDUSD", flag1: "au", flag2: "us" },
        { name: "USD/CAD", symbol: "FX:USDCAD", flag1: "us", flag2: "ca" }, { name: "USD/CHF", symbol: "FX:USDCHF", flag1: "us", flag2: "ch" },
        { name: "NZD/USD", symbol: "FX:NZDUSD", flag1: "nz", flag2: "us" }, { name: "EUR/GBP", symbol: "FX:EURGBP", flag1: "eu", flag2: "gb" },
        { name: "EUR/JPY", symbol: "FX:EURJPY", flag1: "eu", flag2: "jp" }, { name: "GBP/JPY", symbol: "FX:GBPJPY", flag1: "gb", flag2: "jp" },
    ];
    let headerTabs = [forexPairs[0], forexPairs[1], forexPairs[2], forexPairs[3]];

    function initTradingViewWidget(symbol) { /* ... unchanged ... */ }
    function loadUserData() { /* ... unchanged ... */ }
    function saveData() { /* ... unchanged ... */ }
    function updateBalanceDisplay() { /* ... unchanged ... */ }
    async function fetchCurrentPrice(pairSymbol) { /* ... unchanged ... */ }
    function updateEstQuantity() { /* ... unchanged ... */ }
    function executeTrade(type) { /* ... unchanged ... */ }
    function closePosition(positionId) { /* ... unchanged ... */ }
    function deleteHistoryRecord(recordId) { /* ... unchanged ... */ }
    function renderOpenPositions() { /* ... unchanged ... */ }
    function renderOrderHistory() { /* ... unchanged ... */ }

    // --- START of ADVANCED HEADER and UI Rendering Functions ---
    function switchActivePair(pairSymbol) {
        currentPairSymbol = pairSymbol;
        initTradingViewWidget(currentPairSymbol);
        fetchCurrentPrice(currentPairSymbol);
        renderHeaderTabs();
        populateMarketList(marketSearchEl.value);
        updateMobileInstrumentSelector();
    }

    function renderHeaderTabs() {
        instrumentTabsContainer.innerHTML = '';
        headerTabs.forEach(pair => {
            const tab = document.createElement('div');
            tab.className = `instrument-tab ${pair.symbol === currentPairSymbol ? 'active' : ''}`;
            tab.dataset.symbol = pair.symbol;
            tab.innerHTML = `<div class="icon-stack"><span class="flag-icon flag-icon-${pair.flag1} flag-icon-top"></span><span class="flag-icon flag-icon-${pair.flag2} flag-icon-bottom"></span></div><span>${pair.name}</span>`;
            tab.addEventListener('click', () => switchActivePair(pair.symbol));
            instrumentTabsContainer.appendChild(tab);
        });
        const addBtn = document.createElement('button');
        addBtn.className = 'add-tab-btn'; addBtn.textContent = '+';
        instrumentTabsContainer.appendChild(addBtn);
        // Ensure layout is correct after rendering
        updateHeaderTabsLayout();
    }
    
    function updateMobileInstrumentSelector() { /* ... unchanged ... */ }
    function populateMarketList(filter = '') { /* ... unchanged ... */ }

    // --- NEW: High-End Header Shrinking Logic ---
    function updateHeaderTabsLayout() {
        const headerLeft = document.querySelector('.header-left');
        const headerRight = document.querySelector('.header-right');
        if (!headerLeft || !headerRight) return;

        const availableSpace = headerLeft.offsetWidth - (document.querySelector('.logo').offsetWidth + 60); // 60 for padding/margins
        const tabs = Array.from(instrumentTabsContainer.children).filter(el => el.classList.contains('instrument-tab'));
        let requiredSpace = 0;
        tabs.forEach(tab => {
            tab.classList.remove('shrunk'); // Reset first
            requiredSpace += tab.offsetWidth;
        });

        if (requiredSpace > availableSpace) {
            // Shrink non-active tabs from right to left
            for (let i = tabs.length - 1; i >= 0; i--) {
                const tab = tabs[i];
                if (!tab.classList.contains('active')) {
                    tab.classList.add('shrunk');
                    const newRequiredSpace = Array.from(instrumentTabsContainer.children).reduce((acc, el) => acc + el.offsetWidth, 0);
                    if (newRequiredSpace <= availableSpace) break;
                }
            }
        }
    }
    // --- All other functions (unchanged) ---
    initTradingViewWidget(symbol) { new TradingView.widget({ "autosize": true, "symbol": symbol, "interval": "60", "timezone": "Etc/UTC", "theme": "dark", "style": "1", "locale": "en", "toolbar_bg": "#1F2433", "enable_publishing": false, "allow_symbol_change": true, "container_id": "tradingview_chart_container" }); }
    loadUserData() { try { currentBalance = parseFloat(localStorage.getItem('forexUserBalance') || '0'); openPositions = JSON.parse(localStorage.getItem('forexOpenPositions') || '[]'); orderHistory = JSON.parse(localStorage.getItem('forexOrderHistory') || '[]'); } catch (error) { console.error("Error loading data:", error); currentBalance = 0; openPositions = []; orderHistory = []; } updateBalanceDisplay(); renderOpenPositions(); renderOrderHistory(); }
    saveData() { localStorage.setItem('forexUserBalance', currentBalance.toFixed(8)); localStorage.setItem('forexOpenPositions', JSON.stringify(openPositions)); localStorage.setItem('forexOrderHistory', JSON.stringify(orderHistory)); }
    updateBalanceDisplay() { const formattedBalance = `${currentBalance.toFixed(2)} USD`; if (availableBalanceEl) availableBalanceEl.textContent = `$${currentBalance.toFixed(2)}`; if (headerBalanceEl) headerBalanceEl.textContent = formattedBalance; if (headerBalanceMobileEl) headerBalanceMobileEl.textContent = formattedBalance; }
    async function fetchCurrentPrice(pairSymbol) { const rawSymbol = pairSymbol.split(':')[1]; const from = rawSymbol.substring(0, 3); const to = rawSymbol.substring(3, 6); if (from === to) { currentPrice = 1.0; updateEstQuantity(); return; } try { const response = await fetch(`https://api.frankfurter.app/latest?from=${from}&to=${to}`); if (!response.ok) throw new Error(`API Error: ${response.statusText}`); const data = await response.json(); currentPrice = data?.rates?.[to] ? parseFloat(data.rates[to]) : 0; } catch (error) { console.error(`Could not fetch price for ${pairSymbol}:`, error); if (!apiErrorAlertShown) { alert("Failed to fetch live market prices. Functionality will be limited."); apiErrorAlertShown = true; } currentPrice = 0; } updateEstQuantity(); }
    updateEstQuantity() { const amount = parseFloat(orderAmountEl.value); if (!isNaN(amount) && amount > 0 && currentPrice > 0) { estQuantityEl.textContent = (amount / currentPrice).toFixed(5); } else { estQuantityEl.textContent = '0.00000'; } }
    executeTrade(type) { const amountUSD = parseFloat(orderAmountEl.value); if (isNaN(amountUSD) || amountUSD <= 0) return alert("Please enter a valid amount."); if (amountUSD > currentBalance) return alert("Insufficient balance."); if (currentPrice <= 0) return alert("Cannot execute trade. Market price is unavailable."); buyBtn.disabled = true; sellBtn.disabled = true; setTimeout(() => { currentBalance -= amountUSD; const position = { id: Date.now(), pair: currentPairSymbol.split(':')[1], type: type, amountUSD: amountUSD, openPrice: currentPrice, openDate: new Date().toISOString() }; openPositions.push(position); saveData(); loadUserData(); orderAmountEl.value = ''; updateEstQuantity(); buyBtn.disabled = false; sellBtn.disabled = false; }, 750); }
    closePosition(positionId) { const positionIndex = openPositions.findIndex(p => p.id === positionId); if (positionIndex === -1) return; if (currentPrice <= 0) return alert("Cannot close position. Market price is unavailable."); document.querySelectorAll('.close-btn').forEach(btn => btn.disabled = true); setTimeout(() => { const position = openPositions[positionIndex]; currentBalance += position.amountUSD; let pl = 0; if (position.openPrice > 0) { pl = ((currentPrice - position.openPrice) / position.openPrice) * position.amountUSD * (position.type === 'BUY' ? 1 : -1); } currentBalance += pl; const historyRecord = { ...position, closePrice: currentPrice, pl: pl, closeDate: new Date().toISOString() }; orderHistory.unshift(historyRecord); openPositions.splice(positionIndex, 1); saveData(); loadUserData(); }, 500); }
    deleteHistoryRecord(recordId) { orderHistory = orderHistory.filter(rec => rec.id !== recordId); saveData(); renderOrderHistory(); }
    updateMobileInstrumentSelector() { const activePair = forexPairs.find(p => p.symbol === currentPairSymbol); if (activePair) { mobileInstrumentSelector.innerHTML = `<div class="icon-stack"><span class="flag-icon flag-icon-${activePair.flag1} flag-icon-top"></span><span class="flag-icon flag-icon-${activePair.flag2} flag-icon-bottom"></span></div><span>${activePair.name}</span><i class="fas fa-chevron-down"></i>`; } }
    populateMarketList(filter = '') { marketListEl.innerHTML = ''; const filteredPairs = forexPairs.filter(p => p.name.toLowerCase().includes(filter.toLowerCase())); filteredPairs.forEach(pair => { const li = document.createElement('li'); li.className = pair.symbol === currentPairSymbol ? 'active' : ''; li.innerHTML = `<div class="icon-stack"><span class="flag-icon flag-icon-${pair.flag1} flag-icon-top"></span><span class="flag-icon flag-icon-${pair.flag2} flag-icon-bottom"></span></div><span>${pair.name}</span>`; li.addEventListener('click', () => { if (!headerTabs.find(p => p.symbol === pair.symbol)) { headerTabs.push(pair); } switchActivePair(pair.symbol); }); marketListEl.appendChild(li); }); }
    renderOpenPositions() { openPositionsTableEl.innerHTML = ''; positionsCountEl.textContent = openPositions.length; if (openPositions.length === 0) { openPositionsTableEl.innerHTML = '<tr><td colspan="7" style="text-align:center;">No open positions</td></tr>'; return; } openPositions.forEach(pos => { const currentPriceDisplay = typeof currentPrice === 'number' && currentPrice > 0 ? currentPrice.toFixed(5) : '--.--'; let pl = 0; if (typeof currentPrice === 'number' && currentPrice > 0 && pos.openPrice > 0) { pl = ((currentPrice - pos.openPrice) / pos.openPrice) * pos.amountUSD * (pos.type === 'BUY' ? 1 : -1); } const plDisplay = typeof currentPrice === 'number' && currentPrice > 0 ? `$${pl.toFixed(2)}` : '--.--'; const row = document.createElement('tr'); row.innerHTML = `<td>${pos.pair}</td><td style="color:${pos.type === 'BUY' ? 'var(--positive)' : 'var(--negative)'};">${pos.type}</td><td>$${pos.amountUSD.toFixed(2)}</td><td>${pos.openPrice.toFixed(5)}</td><td>${currentPriceDisplay}</td><td style="color:${pl >= 0 ? 'var(--positive)' : 'var(--negative)'};">${plDisplay}</td><td><button class="close-btn">Close</button></td>`; row.querySelector('.close-btn').addEventListener('click', () => closePosition(pos.id)); openPositionsTableEl.appendChild(row); }); }
    renderOrderHistory() { orderHistoryTableEl.innerHTML = ''; if (orderHistory.length === 0) { orderHistoryTableEl.innerHTML = '<tr><td colspan="8" style="text-align:center;">No order history</td></tr>'; return; } orderHistory.forEach(rec => { const amountUSD = typeof rec.amountUSD === 'number' ? rec.amountUSD.toFixed(2) : '--.--'; const openPrice = typeof rec.openPrice === 'number' ? rec.openPrice.toFixed(5) : '--.--'; const closePrice = typeof rec.closePrice === 'number' ? rec.closePrice.toFixed(5) : '--.--'; const pl = typeof rec.pl === 'number' ? rec.pl.toFixed(2) : '--.--'; const plColor = typeof rec.pl === 'number' && rec.pl >= 0 ? 'var(--positive)' : 'var(--negative)'; const row = document.createElement('tr'); row.innerHTML = `<td>${rec.pair}</td><td style="color:${rec.type === 'BUY' ? 'var(--positive)' : 'var(--negative)'};">${rec.type}</td><td>$${amountUSD}</td><td>${openPrice}</td><td>${closePrice}</td><td style="color:${plColor};">$${pl}</td><td>${new Date(rec.closeDate).toLocaleString()}</td><td><button class="delete-btn"><i class="fas fa-trash"></i></button></td>`; row.querySelector('.delete-btn').addEventListener('click', () => deleteHistoryRecord(rec.id)); orderHistoryTableEl.appendChild(row); }); }
    orderAmountEl.addEventListener('input', updateEstQuantity);
    buyBtn.addEventListener('click', () => executeTrade('BUY'));
    sellBtn.addEventListener('click', () => executeTrade('SELL'));
    marketSearchEl.addEventListener('input', (e) => populateMarketList(e.target.value));
    document.querySelectorAll('.tab-btn').forEach(btn => { btn.addEventListener('click', () => { document.querySelector('.tab-btn.active').classList.remove('active'); document.querySelector('.tab-content.active').classList.remove('active'); btn.classList.add('active'); document.getElementById(`${btn.dataset.tab}Tab`).classList.add('active'); }); });
    
    // --- Initializations ---
    loadUserData();
    switchActivePair(currentPairSymbol);
    // NEW: Use ResizeObserver for high-performance layout updates
    new ResizeObserver(updateHeaderTabsLayout).observe(desktopHeader);
    setInterval(() => {
        fetchCurrentPrice(currentPairSymbol).then(() => renderOpenPositions());
    }, 5000);
});