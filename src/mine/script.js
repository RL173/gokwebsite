const buttonContainer = document.querySelector('.button-container');
const bombInput = document.getElementById('bombInput');
const betInput = document.getElementById('betInput');
const startButton = document.getElementById('startButton');
const cashOutButton = document.getElementById('cashOutButton');
const scoreDisplay = document.getElementById('scoreDisplay');
const multiplierDisplay = document.getElementById('multiplierDisplay');
const nextMultiplierDisplay = document.getElementById('nextMultiplierDisplay');

let bombIndices = [];
const totalCells = 25;
let numberOfBombs = 3;
let gameEnded = true;

let totalScore = 100;
let currentBet = 10;
let safeClicks = 0;

// Meldingen element op het scherm
const messageDiv = document.createElement('div');
messageDiv.style.color = '#ffeb3b';
messageDiv.style.marginTop = '10px';
messageDiv.style.fontWeight = 'bold';
messageDiv.style.textAlign = 'center';
document.querySelector('.controls').appendChild(messageDiv);

cashOutButton.disabled = true;

// Start spel knop
startButton.addEventListener('click', () => {
    const bet = Number(betInput.value);

    if (!Number.isInteger(bet) || bet < 1) {
        messageDiv.innerText = 'Vul een geldige inzet in!';
        return;
    }

    if (bet > totalScore) {
        messageDiv.innerText = 'Je hebt niet genoeg punten voor deze inzet!';
        return;
    }

    messageDiv.innerText = '';
    currentBet = bet;
    totalScore -= currentBet;
    scoreDisplay.innerText = totalScore;

    const bombValue = bombInput.value.trim() === '' ? NaN : Number(bombInput.value);
    numberOfBombs = Number.isInteger(bombValue)
        ? Math.min(24, Math.max(1, bombValue))
        : 3;
    bombInput.value = numberOfBombs;
    
    safeClicks = 0;
    updateMultiplier();

    startButton.disabled = true;
    bombInput.disabled = true;
    betInput.disabled = true;
    cashOutButton.disabled = false;

    gameEnded = false;
    createButtons();
});

// Wiskundige combinatiefunctie (n choose k) voor de Stake-formule
function combination(n, k) {
    if (k < 0 || k > n) return 0;
    if (k === 0 || k === n) return 1;
    if (k > n / 2) k = n - k;
    let c = 1;
    for (let i = 1; i <= k; i++) {
        c = c * (n - (k - i)) / i;
    }
    return c;
}

// Bereken de multiplier met 1.5% house edge
function getMultiplier(clickCount = safeClicks) {
    if (clickCount === 0) return '1.00';

    const safeCells = totalCells - numberOfBombs;
    const clicks = Math.min(clickCount, safeCells);
    const totalComb = combination(totalCells, clicks);
    const safeComb = combination(safeCells, clicks);

    if (!Number.isFinite(safeComb) || safeComb === 0) return '1.00';

    const multiplier = (totalComb / safeComb) * 0.985;
    return multiplier.toFixed(2);
}

function updateMultiplier() {
    multiplierDisplay.innerText = getMultiplier() + 'x';
    const safeCells = totalCells - numberOfBombs;
    nextMultiplierDisplay.innerText = safeClicks < safeCells
        ? getMultiplier(safeClicks + 1) + 'x'
        : '—';
}

// Functie om de knoppen aan te maken
function createButtons() {
    buttonContainer.innerHTML = '';
    bombIndices = [];
    
    while (bombIndices.length < numberOfBombs) {
        let randomIndex = Math.floor(Math.random() * totalCells);
        if (!bombIndices.includes(randomIndex)) {
            bombIndices.push(randomIndex);
        }
    }

    for (let i = 0; i < totalCells; i++) {
        const button = document.createElement('div');
        button.classList.add('cell');
        button.classList.add('random-button');
        button.dataset.index = i;
        button.setAttribute('role', 'button');
        button.setAttribute('aria-label', `Vakje ${i + 1}`);
        button.tabIndex = gameEnded ? -1 : 0;
        button.setAttribute('aria-disabled', gameEnded ? 'true' : 'false');

        const clickCell = () => {
            if (gameEnded || button.classList.contains('clicked')) return;

            button.classList.add('clicked');
            button.setAttribute('aria-disabled', 'true');

            if (bombIndices.includes(i)) {
                revealBomb(button);
                gameOver(false);
            } else {
                revealImage(button);
                safeClicks++;
                updateMultiplier();
                checkWin();
            }
        };

        button.addEventListener('click', clickCell);
        button.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                clickCell();
            }
        });
        buttonContainer.appendChild(button);
    }
}

// Cash Out knop functionaliteit
cashOutButton.addEventListener('click', () => {
    if (gameEnded) return;
    
    if (safeClicks === 0) {
        messageDiv.innerText = 'Klik eerst op ten minste één veilig vakje!';
        return;
    }

    gameEnded = true;
    cashOutButton.disabled = true;

    let winnings = Math.floor(currentBet * parseFloat(getMultiplier()));
    totalScore += winnings;
    scoreDisplay.innerText = totalScore;

    messageDiv.innerText = `Gefeliciteerd! Gecashed voor ${winnings} punten!`;
    nextMultiplierDisplay.innerText = 'Ronde beëindigd';
    revealRemainingBombs();
    endRoundCleanup();
});

function revealImage(button) {
    if (!button.querySelector('img')) {
        const image = document.createElement('img');
        image.alt = 'Veilig vakje';
        image.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="12" fill="#b9f5d0"/><path d="M50 15 77 42 50 85 23 42Z" fill="#fff"/><path d="M50 15 50 85 23 42Z" fill="#55d98d" opacity=".65"/><circle cx="50" cy="42" r="11" fill="#8cf0b4"/></svg>'
        );
        button.appendChild(image);
    }
    button.classList.add('clicked');
}

function revealBomb(button) {
    if (!button.querySelector('img')) {
        const image = document.createElement('img');
        image.alt = 'Bom';
        image.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="12" fill="#ffc2c2"/><circle cx="48" cy="58" r="28" fill="#252525"/><circle cx="38" cy="48" r="7" fill="#777"/><path d="M66 34 78 20M72 31l12 4M68 27l-4-12" stroke="#ff9d00" stroke-width="7" stroke-linecap="round"/><circle cx="79" cy="19" r="6" fill="#ff5a36"/></svg>'
        );
        button.appendChild(image);
    }
    button.classList.add('clicked');
}

function gameOver(won) {
    gameEnded = true;
    cashOutButton.disabled = true;
    nextMultiplierDisplay.innerText = 'Ronde beëindigd';
    revealRemainingBombs();
    
    if (won) {
        let winnings = Math.floor(currentBet * parseFloat(getMultiplier()));
        totalScore += winnings;
        scoreDisplay.innerText = totalScore;
        messageDiv.innerText = `Gewonnen! +${winnings} punten!`;
    } else {
        messageDiv.innerText = `BOOM! Inzet van ${currentBet} punten kwijt.`;
    }
    
    endRoundCleanup();
}

function endRoundCleanup() {
    buttonContainer.querySelectorAll('.cell').forEach((cell) => {
        cell.tabIndex = -1;
        cell.setAttribute('aria-disabled', 'true');
    });

    if (totalScore <= 0) {
        totalScore = 100;
        messageDiv.innerText += ' Punten op! Je hebt 100 gratis punten gekregen.';
    }
    scoreDisplay.innerText = totalScore;
    
    startButton.disabled = false;
    bombInput.disabled = false;
    betInput.disabled = false;
    cashOutButton.disabled = true;
}

function revealRemainingBombs() {
    const cells = buttonContainer.querySelectorAll('.cell');
    bombIndices.forEach((index) => {
        const button = cells[index];
        if (!button || button.classList.contains('clicked')) return;
        button.classList.add('clicked');
        button.setAttribute('aria-disabled', 'true');
        revealBomb(button);
    });
}

function checkWin() {
    let safeCells = totalCells - numberOfBombs;
    if (safeClicks === safeCells) {
        gameOver(true);
    }
}

// Initialiseer bij laden
scoreDisplay.innerText = totalScore;
createButtons();
