const options = ["🍐", "🐯", "❓", "💖", "🍊"];
const carousel = ["🍐", "🐯", "❓", "💖", "🍊"];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const saldoNode = document.getElementById("saldo");
const initialBalance = Number(saldoNode?.dataset.balance ?? 100);

const state = {
    balance: initialBalance,
    winst: 0,
    isRunning: false
};

function formatCurrency(value) {
    return new Intl.NumberFormat("nl-NL", {
        style: "currency",
        currency: "EUR"
    }).format(value);
}

function updateBalanceDisplay() {
    const saldoEl = document.getElementById("saldo");
    const winstEl = document.getElementById("winst");

    if (saldoEl) {
        saldoEl.dataset.balance = String(state.balance);
        saldoEl.textContent = formatCurrency(state.balance);
    }

    if (winstEl) {
        winstEl.textContent = formatCurrency(state.winst);
    }
}

function getFinalFruit() {
    const result = [];

    for (let i = 0; i < 3; i += 1) {
        result.push(options[getRandomIntInclusive(0, options.length - 1)]);
    }

    return result;
}

function calculatePayout(finalList, inzet) {
    if (finalList[0] === finalList[1] && finalList[1] === finalList[2]) {
        return inzet * 10;
    }

    return 0;
}

async function spin(event) {
    if (state.isRunning) return;
    state.isRunning = true;

    const button = event?.currentTarget || document.querySelector("button");
    if (button) button.disabled = true;

    try {
        const inzetField = document.getElementById("inzet");
        const inzet = Number(inzetField?.value ?? 0);

        if (!Number.isFinite(inzet) || inzet <= 0) {
            alert("Vul een geldige inzet in.");
            return;
        }

        if (inzet > state.balance) {
            alert("Je saldo is te laag voor deze inzet.");
            return;
        }

        state.balance -= inzet;
        state.winst = 0;
        updateBalanceDisplay();

        const finalList = getFinalFruit();
        await carouselSpin("item1", finalList[0]);
        await sleep(500);
        await carouselSpin("item2", finalList[1]);
        await sleep(500);
        await carouselSpin("item3", finalList[2]);



        if (finalList[0] === finalList[1] && finalList[1] === finalList[2]) {
            const payout = calculatePayout(finalList, inzet);
            state.winst = payout;
            state.balance += payout;
            updateBalanceDisplay();
            showConfetti();
        }

        if (finalList[0] === finalList[1]) {
            console.log('Ja')
            const payout = 2;
            state.winst = payout;
            state.balance += payout;
            updateBalanceDisplay();
            showConfetti();
        }

        const formData = new FormData();
        formData.append("inzet", String(inzet));
        formData.append("saldo", String(state.balance));
        formData.append("winst", String(payout));
        formData.append("result", finalList.join(","));

        const response = await fetch("update.php", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            const errorPayload = await response.json().catch(() => null);
            throw new Error(errorPayload?.message || "De inzet kon niet worden opgeslagen.");
        }

        const payload = await response.json().catch(() => null);
        if (payload && payload.ok === false) {
            throw new Error(payload.message || "De inzet kon niet worden opgeslagen.");
        }

        if (payload && typeof payload.balance === "number") {
            state.balance = payload.balance;
            updateBalanceDisplay();
        }
    } catch (error) {
        console.error(error);
        alert(error.message || "Er is iets misgegaan.");
    } finally {
        state.isRunning = false;
        if (button) button.disabled = false;
    }
}

function showConfetti() {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;

    Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: "9999"
    });

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);

    const colors = ["#f44336", "#ffeb3b", "#4caf50", "#2196f3", "#e040fb"];
    const pieces = Array.from({ length: 140 }, () => ({
        x: Math.random() * canvas.width,
        y: -Math.random() * canvas.height,
        size: 5 + Math.random() * 7,
        speed: 2 + Math.random() * 4,
        drift: (Math.random() - 0.5) * 3,
        rotation: Math.random() * Math.PI,
        color: colors[Math.floor(Math.random() * colors.length)]
    }));
    const endTime = performance.now() + 15000;

    function animate(now) {
        context.clearRect(0, 0, canvas.width, canvas.height);

        for (const piece of pieces) {
            piece.y += piece.speed;
            piece.x += piece.drift;
            piece.rotation += 0.05;
            context.save();
            context.translate(piece.x, piece.y);
            context.rotate(piece.rotation);
            context.fillStyle = piece.color;
            context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.6);
            context.restore();
        }

        if (now < endTime) {
            requestAnimationFrame(animate);
        } else {
            canvas.remove();
        }
    }

    requestAnimationFrame(animate);
}

async function carouselSpin(item, finalFruit) {
    const target = document.getElementById(item);

    for (let i = 0; i < carousel.length; i += 1) {
        if (target) target.textContent = carousel[i];
        await sleep(120);
    }

    if (target) target.textContent = finalFruit;
}

function updateHTML() {
    const item1 = document.getElementById("item1");
    const item2 = document.getElementById("item2");
    const item3 = document.getElementById("item3");

    if (item1) item1.textContent = "❓";
    if (item2) item2.textContent = "❓";
    if (item3) item3.textContent = "❓";
}

function getRandomIntInclusive(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

window.addEventListener("DOMContentLoaded", () => {
    updateHTML();
    updateBalanceDisplay();
});


