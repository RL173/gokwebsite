<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Coin Crash Demo</title>
	<link rel="stylesheet" href="style.css">
	<script src="game.js" defer></script>
</head>
<body>
	<main class="game">
		<header class="game-header">
			<div>
				<h1>Coin Crash</h1>
				<p class="notice">Demo game — virtual credits only. Hash proofs are client-side and are not server-secured.</p>
			</div>
			<p class="balance">Balance: <strong id="balance">1,000.00</strong> credits</p>
		</header>

		<section class="play-area" aria-label="Crash game">
			<div class="round-info">
				<span id="round-status" role="status" aria-live="polite">Place a bet to start</span>
				<strong id="multiplier" aria-label="Current multiplier">1.00×</strong>
			</div>
			<div class="chart">
				<svg id="chart" viewBox="0 0 600 220" role="img" aria-label="Multiplier growth chart">
					<line class="chart-axis" x1="0" y1="210" x2="600" y2="210"></line>
					<polyline id="chart-line" points="0,210"></polyline>
				</svg>
			</div>
		</section>

		<form id="bet-form" class="controls">
			<label for="bet-amount">Bet amount (credits)</label>
			<div class="bet-row">
				<input id="bet-amount" name="bet" type="number" min="1" max="1000" step="0.01" value="10" inputmode="decimal" required>
				<button id="play-button" type="submit">Place bet</button>
				<button id="cashout-button" type="button" disabled>Cash out</button>
			</div>
			<div class="auto-cashout">
				<label class="auto-cashout-toggle" for="auto-cashout">
					<input id="auto-cashout" name="autoCashout" type="checkbox">
					Auto cash out at
				</label>
				<input id="auto-cashout-target" name="autoCashoutTarget" type="number" min="1.01" max="100" step="0.01" value="2" aria-label="Automatic cash-out multiplier" disabled>
				<span>×</span>
			</div>
			<p id="round-result" class="round-result" aria-live="polite">Your starting balance is 1,000 credits.</p>
		</form>

		<section class="history-section" aria-labelledby="history-heading">
			<h2 id="history-heading">Recent crashes</h2>
			<ol id="history" class="history" aria-live="polite">
				<li class="empty-history">No rounds played yet.</li>
			</ol>
		</section>

		<section class="proof-section" aria-labelledby="proof-heading">
			<h2 id="proof-heading">Fairness proof</h2>
			<p class="proof-explanation">Each round commits to SHA-256(server seed) before play. The round hash is SHA-256(server seed:client seed:nonce); its first 52 bits determine the crash point with a 1% house edge, capped at 100×. After the round, the seed is revealed so you can verify the commitment and outcome. This client-side demo cannot prevent an operator from changing or inspecting outcomes.</p>
			<dl class="proof-list">
				<dt>Next-round commitment</dt>
				<dd id="next-commitment">Preparing…</dd>
				<dt>Client seed</dt>
				<dd id="client-seed">Preparing…</dd>
			</dl>
			<h3>Previous round reveal</h3>
			<dl class="proof-list">
				<dt>Server seed</dt>
				<dd id="revealed-seed">No completed round.</dd>
				<dt>Round hash</dt>
				<dd id="round-hash">—</dd>
				<dt>Nonce</dt>
				<dd id="round-nonce">—</dd>
				<dt>Crash point</dt>
				<dd id="proof-crash-point">—</dd>
			</dl>
			<button id="verify-proof" type="button" disabled>Verify previous round</button>
			<p id="proof-result" class="round-result" role="status" aria-live="polite">A proof will be available after the first round.</p>
		</section>
	</main>
</body>
</html>
