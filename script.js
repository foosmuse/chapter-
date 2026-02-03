/* Requirement 8: script.js */

// Requirement 6: Arrays and Objects
const appState = {
    cash: 5000.00,
    gold: 0.00,
    currentPrice: 75.00,
    history: [], // Ledger array
    mode: 'buy' // 'buy' or 'sell'
};

// Requirement 4: DOM Manipulation & Selection
const ui = {
    price: document.getElementById('market-price'),
    changeor: document.getElementById('price-change'),
    cash: document.getElementById('cash-balance'),
    gold: document.getElementById('gold-inventory'),
    tabs: {
        buy: document.getElementById('btn-buy-mode'),
        sell: document.getElementById('btn-sell-mode')
    },
    form: document.getElementById('gold-trade-form'),
    input: document.getElementById('amount-input'),
    estTotal: document.getElementById('estimated-total'),
    msg: document.getElementById('validation-msg'),
    btn: document.getElementById('action-btn'),
    ledger: document.getElementById('ledger-body'),
    navs: document.querySelectorAll('.nav-btn'),
    sections: document.querySelectorAll('.view-section')
};

// Formatters
const fmt = {
    money: n => '$' + n.toFixed(2),
    weight: n => n.toFixed(2) + ' g'
};

// --- Core Logic ---

function init() {
    render();
    startMarket();
    setupEvents();
}

function startMarket() {
    // Requirement: Market Simulation
    setInterval(() => {
        const volatility = 1.50; // max +/- change
        const change = (Math.random() * volatility * 2) - volatility;

        const oldPrice = appState.currentPrice;
        appState.currentPrice = Math.max(10, appState.currentPrice + change);

        renderMarket(oldPrice);
        calculateEstimate(); // Update form if user is typing
    }, 3000);
}

// Requirement 6: Logic / Data Manipulation
function render() {
    ui.cash.textContent = fmt.money(appState.cash);
    ui.gold.textContent = fmt.weight(appState.gold);
}

function renderMarket(oldPrice) {
    ui.price.textContent = fmt.money(appState.currentPrice);

    // Visual Logic
    const diff = appState.currentPrice - oldPrice;
    const pct = (diff / oldPrice) * 100;

    ui.changeor.textContent = (diff >= 0 ? '+' : '') + pct.toFixed(2) + '%';
    ui.changeor.className = 'change-tag ' + (diff >= 0 ? 'up' : 'down');
}

// Requirement 7: Form Validation & Calculation
function calculateEstimate() {
    const amount = parseFloat(ui.input.value);

    if (isNaN(amount) || amount <= 0) {
        ui.estTotal.textContent = '$0.00';
        ui.msg.textContent = '';
        return;
    }

    const total = amount * appState.currentPrice;

    if (appState.mode === 'buy') {
        ui.estTotal.textContent = fmt.money(total) + ' (Cost)';
        // Logic: specific validation
        if (total > appState.cash) {
            ui.msg.textContent = 'Error: Insufficient Funds';
            ui.msg.className = 'msg-box error-text';
        } else {
            ui.msg.textContent = 'Valid Trade';
            ui.msg.className = 'msg-box success-text';
        }
    } else {
        ui.estTotal.textContent = fmt.money(total) + ' (Earn)';
        if (amount > appState.gold) {
            ui.msg.textContent = 'Error: Insufficient Gold';
            ui.msg.className = 'msg-box error-text';
        } else {
            ui.msg.textContent = 'Valid Trade';
            ui.msg.className = 'msg-box success-text';
        }
    }
}

// Requirement 5: Event Handling
function setupEvents() {

    // 1. Click (Tabs)
    ui.tabs.buy.addEventListener('click', () => setMode('buy'));
    ui.tabs.sell.addEventListener('click', () => setMode('sell'));

    // 2. Change / Keyup (Input validation)
    ui.input.addEventListener('keyup', calculateEstimate);
    ui.input.addEventListener('change', calculateEstimate);

    // 3. Submit (Form)
    ui.form.addEventListener('submit', (e) => {
        e.preventDefault();
        executeTrade();
    });

    // 4. Mouse Over / Out (Enhancement)
    ui.price.parentElement.addEventListener('mouseover', () => {
        ui.price.style.textShadow = '0 0 15px rgba(255, 215, 0, 0.5)';
    });
    ui.price.parentElement.addEventListener('mouseout', () => {
        ui.price.style.textShadow = 'none';
    });

    // Navigation Logic
    ui.navs.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);

            // Remove active class
            ui.navs.forEach(n => n.classList.remove('active'));
            link.classList.add('active');

            // Hide/Show Requirement 4
            ui.sections.forEach(sec => {
                if (sec.id === targetId) {
                    sec.classList.remove('hidden');
                } else {
                    sec.classList.add('hidden');
                }
            });
        });
    });
}

function setMode(mode) {
    appState.mode = mode;

    // Toggle active classes
    if (mode === 'buy') {
        ui.tabs.buy.classList.add('active');
        ui.tabs.sell.classList.remove('active');
        ui.btn.textContent = 'Confirm Buy';
        ui.btn.style.background = 'var(--gold)';
    } else {
        ui.tabs.sell.classList.add('active');
        ui.tabs.buy.classList.remove('active');
        ui.btn.textContent = 'Confirm Sell';
        ui.btn.style.background = 'var(--green)';
    }
    calculateEstimate();
}

function executeTrade() {
    const amount = parseFloat(ui.input.value);

    // Validation
    if (!amount || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const total = amount * appState.currentPrice;

    if (appState.mode === 'buy') {
        if (total > appState.cash) return; // double check

        // Update State
        appState.cash -= total;
        appState.gold += amount;
        addLedgerItem('BUY', amount, appState.currentPrice, total);

    } else {
        if (amount > appState.gold) return;

        // Update State
        appState.cash += total;
        appState.gold -= amount;
        addLedgerItem('SELL', amount, appState.currentPrice, total);
    }

    // Reset Form
    ui.input.value = '';
    ui.msg.textContent = 'Trade Successful!';
    setTimeout(() => ui.msg.textContent = '', 2000);
    render();
}

// Requirement: Ledger
function addLedgerItem(type, qty, price, total) {
    const row = document.createElement('tr');
    const time = new Date().toLocaleTimeString();

    // Using Unicode Icons for "Image-less" icons
    row.innerHTML = `
        <td>${time}</td>
        <td style="color: ${type === 'BUY' ? 'var(--red)' : 'var(--green)'}">${type}</td>
        <td>${fmt.weight(qty)}</td>
        <td>${fmt.money(price)}</td>
        <td>${fmt.money(total)}</td>
        <td>
            <button class="icon-btn edit-btn" onclick="editTransaction(this, '${type}', ${qty}, ${total})" title="Edit">✏️</button>
            <button class="icon-btn delete-btn" onclick="deleteTransaction(this)" title="Delete">🗑️</button>
        </td>
    `;

    ui.ledger.prepend(row);
}

// Requirement 6: CRUD - Delete & Update (Edit)
window.deleteTransaction = function (btn) {
    const row = btn.closest('tr');
    row.remove();
};

window.editTransaction = function (btn, type, amount, total) {
    const row = btn.closest('tr');

    // 1. Reverse the transaction (Refund/Return state) "Update"
    if (type === 'BUY') {
        appState.cash += total;
        appState.gold -= amount;
    } else {
        appState.cash -= total;
        appState.gold += amount;
    }

    // 2. Populate form with previous data
    ui.input.value = amount;
    setMode(type.toLowerCase());

    // 3. Remove old record
    row.remove();

    // 4. Update UI
    render();
    ui.msg.textContent = 'Editing transaction...';
    ui.msg.className = 'msg-box highlight';
};

// Start
document.addEventListener('DOMContentLoaded', init);
