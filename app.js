// 游戏状态
let gameState = {
    players: [],
    transactions: [],
    initialMoney: 15000,
    quickAmounts: [200, 500, 1000, 2000]
};

// DOM 元素
const setupScreen = document.getElementById('setup-screen');
const gameScreen = document.getElementById('game-screen');
const playerCountSelect = document.getElementById('player-count');
const initialMoneyInput = document.getElementById('initial-money');
const playerNamesContainer = document.getElementById('player-names');
const startGameBtn = document.getElementById('start-game');
const playersContainer = document.getElementById('players-container');
const dice1 = document.getElementById('dice1');
const dice2 = document.getElementById('dice2');
const diceResult = document.getElementById('dice-result');
const rollDiceBtn = document.getElementById('roll-dice');
const fromPlayerSelect = document.getElementById('from-player');
const toPlayerSelect = document.getElementById('to-player');
const transferAmountInput = document.getElementById('transfer-amount');
const doTransferBtn = document.getElementById('do-transfer');
const bankPlayerSelect = document.getElementById('bank-player');
const bankAmountInput = document.getElementById('bank-amount');
const bankDepositBtn = document.getElementById('bank-deposit');
const bankWithdrawBtn = document.getElementById('bank-withdraw');
const transactionHistory = document.getElementById('transaction-history');
const restartGameBtn = document.getElementById('restart-game');
const addQuickAmountBtn = document.getElementById('add-quick-amount');
const quickAmountsInputs = document.getElementById('quick-amounts-inputs');
const transferQuickAmounts = document.getElementById('transfer-quick-amounts');
const bankQuickAmounts = document.getElementById('bank-quick-amounts');

// 玩家颜色
const playerColors = [
    '#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3',
    '#f38181', '#aa96da'
];

// 初始化
function init() {
    updatePlayerNameInputs();
    bindEvents();
}

// 绑定事件
function bindEvents() {
    playerCountSelect.addEventListener('change', updatePlayerNameInputs);
    startGameBtn.addEventListener('click', startGame);
    rollDiceBtn.addEventListener('click', rollDice);
    doTransferBtn.addEventListener('click', doTransfer);
    bankDepositBtn.addEventListener('click', () => bankOperation('deposit'));
    bankWithdrawBtn.addEventListener('click', () => bankOperation('withdraw'));
    restartGameBtn.addEventListener('click', restartGame);
    addQuickAmountBtn.addEventListener('click', addQuickAmountInput);

    // 绑定删除常用金额按钮事件
    quickAmountsInputs.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-amount')) {
            e.target.parentElement.remove();
        }
    });
}

// 更新玩家名称输入框
function updatePlayerNameInputs() {
    const count = parseInt(playerCountSelect.value);
    playerNamesContainer.innerHTML = '';

    for (let i = 0; i < count; i++) {
        const div = document.createElement('div');
        div.className = 'form-group';
        div.innerHTML = `
            <label style="color: ${playerColors[i]}">玩家 ${i + 1}：</label>
            <input type="text" class="player-name-input" placeholder="玩家 ${i + 1}" value="玩家 ${i + 1}">
        `;
        playerNamesContainer.appendChild(div);
    }
}

// 添加常用金额输入框
function addQuickAmountInput() {
    const div = document.createElement('div');
    div.className = 'form-group';
    div.innerHTML = `
        <input type="number" class="quick-amount-input" value="100" min="1">
        <button type="button" class="remove-amount">&times;</button>
    `;
    quickAmountsInputs.appendChild(div);
}

// 获取所有常用金额
function getQuickAmounts() {
    const inputs = document.querySelectorAll('.quick-amount-input');
    const amounts = [];
    inputs.forEach(input => {
        const value = parseInt(input.value);
        if (value > 0) {
            amounts.push(value);
        }
    });
    return amounts.sort((a, b) => a - b);
}

// 渲染快捷金额按钮
function renderQuickAmountButtons() {
    const amounts = gameState.quickAmounts;

    [transferQuickAmounts, bankQuickAmounts].forEach(container => {
        container.innerHTML = '';
        amounts.forEach(amount => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quick-amount-btn';
            btn.textContent = `$${formatMoney(amount)}`;
            btn.addEventListener('click', () => {
                // 根据容器确定要更新的输入框
                if (container === transferQuickAmounts) {
                    transferAmountInput.value = amount;
                } else {
                    bankAmountInput.value = amount;
                }
            });
            container.appendChild(btn);
        });
    });
}

// 开始游戏
function startGame() {
    const count = parseInt(playerCountSelect.value);
    const initialMoney = parseInt(initialMoneyInput.value) || 15000;
    const nameInputs = document.querySelectorAll('.player-name-input');

    gameState.initialMoney = initialMoney;
    gameState.players = [];
    gameState.transactions = [];
    gameState.quickAmounts = getQuickAmounts();

    for (let i = 0; i < count; i++) {
        gameState.players.push({
            id: i,
            name: nameInputs[i].value || `玩家 ${i + 1}`,
            money: initialMoney,
            color: playerColors[i]
        });
    }

    setupScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');

    renderPlayers();
    updatePlayerSelects();
    renderQuickAmountButtons();
    renderTransactions();
}

// 渲染玩家卡片
function renderPlayers() {
    playersContainer.innerHTML = '';

    gameState.players.forEach(player => {
        const card = document.createElement('div');
        card.className = 'player-card' + (player.money < 0 ? ' bankrupt' : '');
        card.style.borderColor = player.color;
        card.innerHTML = `
            <div class="player-name" style="color: ${player.color}">${player.name}</div>
            <div class="player-money ${player.money < 0 ? 'negative' : ''}">
                $${formatMoney(player.money)}
            </div>
        `;
        playersContainer.appendChild(card);
    });
}

// 格式化金额
function formatMoney(amount) {
    return amount.toLocaleString('zh-CN');
}

// 更新玩家选择下拉框
function updatePlayerSelects() {
    const selects = [fromPlayerSelect, toPlayerSelect, bankPlayerSelect];

    selects.forEach(select => {
        select.innerHTML = '';
        gameState.players.forEach(player => {
            const option = document.createElement('option');
            option.value = player.id;
            option.textContent = player.name;
            select.appendChild(option);
        });
    });

    // 设置默认收款方为第二个玩家
    if (gameState.players.length > 1) {
        toPlayerSelect.value = 1;
    }
}

// 掷骰子
function rollDice() {
    rollDiceBtn.disabled = true;
    dice1.classList.add('rolling');
    dice2.classList.add('rolling');
    diceResult.textContent = '';

    let rollCount = 0;
    const rollInterval = setInterval(() => {
        dice1.textContent = Math.floor(Math.random() * 6) + 1;
        dice2.textContent = Math.floor(Math.random() * 6) + 1;
        rollCount++;

        if (rollCount >= 10) {
            clearInterval(rollInterval);
            dice1.classList.remove('rolling');
            dice2.classList.remove('rolling');

            const value1 = Math.floor(Math.random() * 6) + 1;
            const value2 = Math.floor(Math.random() * 6) + 1;
            dice1.textContent = value1;
            dice2.textContent = value2;

            const total = value1 + value2;
            const isDouble = value1 === value2;

            diceResult.textContent = `点数：${total}${isDouble ? ' (豹子！)' : ''}`;
            rollDiceBtn.disabled = false;
        }
    }, 100);
}

// 玩家间转账
function doTransfer() {
    const fromId = parseInt(fromPlayerSelect.value);
    const toId = parseInt(toPlayerSelect.value);
    const amount = parseInt(transferAmountInput.value);

    if (fromId === toId) {
        alert('付款方和收款方不能是同一人！');
        return;
    }

    if (!amount || amount <= 0) {
        alert('请输入有效的转账金额！');
        return;
    }

    const fromPlayer = gameState.players.find(p => p.id === fromId);
    const toPlayer = gameState.players.find(p => p.id === toId);

    fromPlayer.money -= amount;
    toPlayer.money += amount;

    addTransaction(`${fromPlayer.name} 向 ${toPlayer.name} 支付 $${formatMoney(amount)}`);

    renderPlayers();
}

// 银行操作
function bankOperation(type) {
    const playerId = parseInt(bankPlayerSelect.value);
    const amount = parseInt(bankAmountInput.value);

    if (!amount || amount <= 0) {
        alert('请输入有效的金额！');
        return;
    }

    const player = gameState.players.find(p => p.id === playerId);

    if (type === 'deposit') {
        player.money += amount;
        addTransaction(`${player.name} 从银行收款 $${formatMoney(amount)}`, 'income');
    } else {
        player.money -= amount;
        addTransaction(`${player.name} 向银行支付 $${formatMoney(amount)}`, 'expense');
    }

    renderPlayers();
}

// 添加交易记录
function addTransaction(message, type = '') {
    const now = new Date();
    const time = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    gameState.transactions.unshift({
        message,
        time,
        type
    });

    renderTransactions();
}

// 渲染交易记录
function renderTransactions() {
    transactionHistory.innerHTML = '';

    if (gameState.transactions.length === 0) {
        transactionHistory.innerHTML = '<div class="transaction-item">暂无交易记录</div>';
        return;
    }

    gameState.transactions.forEach(transaction => {
        const item = document.createElement('div');
        item.className = `transaction-item ${transaction.type}`;
        item.innerHTML = `
            <span class="time">[${transaction.time}]</span> ${transaction.message}
        `;
        transactionHistory.appendChild(item);
    });
}

// 重新开始游戏
function restartGame() {
    if (confirm('确定要重新开始游戏吗？所有数据将被清除！')) {
        gameScreen.classList.add('hidden');
        setupScreen.classList.remove('hidden');
        gameState.players = [];
        gameState.transactions = [];
        diceResult.textContent = '';
        dice1.textContent = '1';
        dice2.textContent = '1';
    }
}

// 启动
init();
