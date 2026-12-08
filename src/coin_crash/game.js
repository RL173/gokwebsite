(() => {
	"use strict";

	const STARTING_BALANCE = 1000;
	const MAX_CRASH_MULTIPLIER = 100;
	const CHART_MAX_MULTIPLIER = 10;
	const HASH_RANGE = 2 ** 52;
	const ROUND_TICK_MS = 50;
	const GROWTH_TIME_MS = 12000;
	const CHART_TIME_WINDOW_MS = 30000;

	const balanceElement = document.querySelector("#balance");
	const statusElement = document.querySelector("#round-status");
	const multiplierElement = document.querySelector("#multiplier");
	const chartLine = document.querySelector("#chart-line");
	const form = document.querySelector("#bet-form");
	const betInput = document.querySelector("#bet-amount");
	const playButton = document.querySelector("#play-button");
	const cashoutButton = document.querySelector("#cashout-button");
	const autoCashoutCheckbox = document.querySelector("#auto-cashout");
	const autoCashoutTargetInput = document.querySelector("#auto-cashout-target");
	const resultElement = document.querySelector("#round-result");
	const historyElement = document.querySelector("#history");
	const commitmentElement = document.querySelector("#next-commitment");
	const clientSeedElement = document.querySelector("#client-seed");
	const revealedSeedElement = document.querySelector("#revealed-seed");
	const roundHashElement = document.querySelector("#round-hash");
	const roundNonceElement = document.querySelector("#round-nonce");
	const proofCrashPointElement = document.querySelector("#proof-crash-point");
	const verifyProofButton = document.querySelector("#verify-proof");
	const proofResultElement = document.querySelector("#proof-result");

	let balance = STARTING_BALANCE;
	let round = null;
	let timer = null;
	let history = [];
	let nextRoundSeed = null;
	let clientSeed = null;
	let lastProof = null;
	let preparingSeed = false;
	let calculatingOutcome = false;
	let roundNumber = 0;

	function formatCredits(amount) {
		return amount.toLocaleString("en-US", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		});
	}

	function formatMultiplier(amount) {
		return `${amount.toFixed(2)}×`;
	}

	function updateBalance() {
		balanceElement.textContent = formatCredits(balance);
		betInput.max = balance.toFixed(2);
		playButton.disabled = balance < 1 || !nextRoundSeed || preparingSeed || calculatingOutcome || round !== null;
	}

	function bytesToHex(bytes) {
		return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
	}

	function randomSeed() {
		if (!window.crypto || !window.crypto.getRandomValues || !window.crypto.subtle) {
			throw new Error("This browser does not support the secure crypto APIs required for fairness proofs.");
		}

		const bytes = new Uint8Array(32);
		window.crypto.getRandomValues(bytes);
		return bytesToHex(bytes);
	}

	async function sha256(value) {
		if (!window.crypto || !window.crypto.subtle) {
			throw new Error("SHA-256 is unavailable. Open this page in a secure browser context.");
		}

		const data = new TextEncoder().encode(value);
		const digest = await window.crypto.subtle.digest("SHA-256", data);
		return bytesToHex(new Uint8Array(digest));
	}

	function crashPointFromHash(hash) {
		const sample = Number.parseInt(hash.slice(0, 13), 16);
		const multiplier = Math.floor((99 * HASH_RANGE) / (HASH_RANGE - sample)) / 100;
		return Math.min(MAX_CRASH_MULTIPLIER, Math.max(1, multiplier));
	}

	async function calculateOutcome(serverSeed, seedForClient, nonce) {
		const roundHash = await sha256(`${serverSeed}:${seedForClient}:${nonce}`);
		return {
			roundHash,
			crashMultiplier: crashPointFromHash(roundHash)
		};
	}

	function renderProof() {
		commitmentElement.textContent = nextRoundSeed ? nextRoundSeed.commitment : "Preparing…";
		clientSeedElement.textContent = clientSeed || "Preparing…";

		if (!lastProof) {
			revealedSeedElement.textContent = "No completed round.";
			roundHashElement.textContent = "—";
			roundNonceElement.textContent = "—";
			proofCrashPointElement.textContent = "—";
			verifyProofButton.disabled = true;
			return;
		}

		revealedSeedElement.textContent = lastProof.serverSeed;
		roundHashElement.textContent = lastProof.roundHash;
		roundNonceElement.textContent = String(lastProof.nonce);
		proofCrashPointElement.textContent = formatMultiplier(lastProof.crashMultiplier);
		verifyProofButton.disabled = false;
	}

	async function prepareNextRound() {
		if (preparingSeed || nextRoundSeed) {
			return;
		}

		preparingSeed = true;
		updateBalance();

		try {
			if (!clientSeed) {
				clientSeed = randomSeed();
			}
			const serverSeed = randomSeed();
			const commitment = await sha256(serverSeed);
			roundNumber += 1;
			nextRoundSeed = { serverSeed, commitment, nonce: roundNumber };
			renderProof();
			if (!round && !lastProof) {
				statusElement.textContent = "Place a bet to start";
			}
		} catch (error) {
			statusElement.textContent = "Fairness setup failed";
			resultElement.textContent = error.message;
			commitmentElement.textContent = "Unavailable";
		} finally {
			preparingSeed = false;
			updateBalance();
		}
	}

	function renderHistory() {
		historyElement.replaceChildren();

		if (history.length === 0) {
			const emptyItem = document.createElement("li");
			emptyItem.className = "empty-history";
			emptyItem.textContent = "No rounds played yet.";
			historyElement.append(emptyItem);
			return;
		}

		for (const item of history) {
			const entry = document.createElement("li");
			entry.textContent = formatMultiplier(item.multiplier);
			entry.style.color = item.cashedOut ? "#5de0a0" : "#ff8585";
			historyElement.append(entry);
		}
	}

	function addToHistory(multiplier, cashedOut) {
		history = [{ multiplier, cashedOut }, ...history].slice(0, 10);
		renderHistory();
	}

	function updateChart(multiplier) {
		const elapsed = Date.now() - round.startedAt;
		const x = Math.min(600, (elapsed / CHART_TIME_WINDOW_MS) * 600);
		const progress = Math.min(Math.max(multiplier - 1, 0), CHART_MAX_MULTIPLIER - 1)
			/ (CHART_MAX_MULTIPLIER - 1);
		const y = 210 - progress * 190;
		const points = chartLine.getAttribute("points");
		chartLine.setAttribute("points", `${points} ${x.toFixed(1)},${y.toFixed(1)}`);
	}

	function updateRound() {
		if (!round) {
			return;
		}

		const elapsed = Date.now() - round.startedAt;
		const multiplier = Math.exp(elapsed / GROWTH_TIME_MS);

		if (
			round.autoCashoutMultiplier
			&& round.autoCashoutMultiplier < round.crashMultiplier
			&& multiplier >= round.autoCashoutMultiplier
		) {
			settleCashOut(round.autoCashoutMultiplier, true);
			return;
		}

		if (multiplier >= round.crashMultiplier) {
			crashRound();
			return;
		}

		round.currentMultiplier = multiplier;
		multiplierElement.textContent = formatMultiplier(multiplier);
		updateChart(multiplier);
	}

	function finishRound() {
		window.clearInterval(timer);
		timer = null;
		round = null;
		cashoutButton.disabled = true;
		updateBalance();
		prepareNextRound();
	}

	function revealRoundProof() {
		lastProof = {
			serverSeed: round.serverSeed,
			commitment: round.commitment,
			clientSeed,
			nonce: round.nonce,
			roundHash: round.roundHash,
			crashMultiplier: round.crashMultiplier
		};
		proofResultElement.textContent = "Round proof published. Verify it below.";
		renderProof();
	}

	function crashRound() {
		const crashMultiplier = round.crashMultiplier;
		updateChart(crashMultiplier);
		multiplierElement.textContent = formatMultiplier(crashMultiplier);
		multiplierElement.style.color = "#ff8585";
		statusElement.textContent = `Crashed at ${formatMultiplier(crashMultiplier)}`;
		resultElement.textContent = `You lost ${formatCredits(round.bet)} credits.`;
		addToHistory(crashMultiplier, false);
		revealRoundProof();
		finishRound();
	}

	function startRound(bet, seed, outcome) {
		calculatingOutcome = false;
		balance = Math.round((balance - bet) * 100) / 100;
		updateBalance();
		round = {
			bet,
			serverSeed: seed.serverSeed,
			commitment: seed.commitment,
			nonce: seed.nonce,
			roundHash: outcome.roundHash,
			crashMultiplier: outcome.crashMultiplier,
			currentMultiplier: 1,
			autoCashoutMultiplier: seed.autoCashoutMultiplier,
			startedAt: Date.now()
		};

		statusElement.textContent = "Round in progress";
		resultElement.textContent = `Bet: ${formatCredits(bet)} credits. Cash out before the crash.`;
		multiplierElement.style.color = "#5de0a0";
		multiplierElement.textContent = formatMultiplier(1);
		chartLine.setAttribute("points", "0,210");
		playButton.disabled = true;
		cashoutButton.disabled = false;
		timer = window.setInterval(updateRound, ROUND_TICK_MS);
	}

	function settleCashOut(multiplier, automatic) {
		if (!round) {
			return;
		}

		updateChart(multiplier);
		const payout = Math.floor(round.bet * multiplier * 100) / 100;
		balance = Math.round((balance + payout) * 100) / 100;
		updateBalance();
		multiplierElement.textContent = formatMultiplier(multiplier);
		statusElement.textContent = `${automatic ? "Auto cashed out" : "Cashed out"} at ${formatMultiplier(multiplier)}`;
		resultElement.textContent = `${automatic ? "Automatic cash-out" : "You won"}: ${formatCredits(payout)} credits (including your bet).`;
		multiplierElement.style.color = "#5de0a0";
		addToHistory(multiplier, true);
		revealRoundProof();
		finishRound();
	}

	function cashOut() {
		if (!round) {
			return;
		}

		updateRound();
		if (round) {
			settleCashOut(round.currentMultiplier, false);
		}
	}

	form.addEventListener("submit", async (event) => {
		event.preventDefault();

		const bet = Math.round(Number(betInput.value) * 100) / 100;
		const autoCashoutMultiplier = autoCashoutCheckbox.checked
			? Number(autoCashoutTargetInput.value)
			: null;
		if (!Number.isFinite(bet) || bet < 1 || bet > balance) {
			resultElement.textContent = `Enter a bet from 1.00 to ${formatCredits(balance)} credits.`;
			return;
		}

		if (
			autoCashoutCheckbox.checked
			&& (!Number.isFinite(autoCashoutMultiplier)
				|| autoCashoutMultiplier <= 1
				|| autoCashoutMultiplier > MAX_CRASH_MULTIPLIER)
		) {
			resultElement.textContent = `Enter an automatic cash-out multiplier greater than 1.00 and no higher than ${MAX_CRASH_MULTIPLIER}.`;
			return;
		}

		if (!nextRoundSeed || calculatingOutcome) {
			resultElement.textContent = "The secure round commitment is still being prepared. Try again shortly.";
			return;
		}

		const seed = { ...nextRoundSeed, autoCashoutMultiplier };
		nextRoundSeed = null;
		calculatingOutcome = true;
		updateBalance();
		try {
			const outcome = await calculateOutcome(seed.serverSeed, clientSeed, seed.nonce);
			startRound(bet, seed, outcome);
		} catch (error) {
			nextRoundSeed = seed;
			calculatingOutcome = false;
			statusElement.textContent = "Outcome calculation failed";
			resultElement.textContent = error.message;
			renderProof();
			updateBalance();
		}
	});

	cashoutButton.addEventListener("click", cashOut);
	autoCashoutCheckbox.addEventListener("change", () => {
		autoCashoutTargetInput.disabled = !autoCashoutCheckbox.checked;
	});

	updateBalance();
	renderHistory();
	renderProof();
	prepareNextRound();

	verifyProofButton.addEventListener("click", async () => {
		if (!lastProof) {
			return;
		}

		verifyProofButton.disabled = true;
		proofResultElement.textContent = "Verifying proof…";
		try {
			const commitment = await sha256(lastProof.serverSeed);
			const outcome = await calculateOutcome(lastProof.serverSeed, lastProof.clientSeed, lastProof.nonce);
			const valid = commitment === lastProof.commitment
				&& outcome.roundHash === lastProof.roundHash
				&& outcome.crashMultiplier === lastProof.crashMultiplier;
			proofResultElement.textContent = valid
				? "Valid: the seed matches its commitment and reproduces this round’s crash point."
				: "Invalid: the revealed seed or round outcome does not match the commitment.";
		} catch (error) {
			proofResultElement.textContent = `Verification failed: ${error.message}`;
		} finally {
			verifyProofButton.disabled = false;
		}
	});
})();
