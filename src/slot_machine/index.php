<?php
session_start();
require dirname(__DIR__, 2) . '\php\database.php';

try { 
	$conn = dbConnect();
    ensureTables($conn);
} catch (Exception $exception) {
    die('Database fout: ' . htmlspecialchars($exception->getMessage(), ENT_QUOTES, 'UTF-8'));
}

?> 

<!DOCTYPE html>
<html lang="nl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Slot machine</title>
    <link rel="stylesheet" href="./slotmachine.css">
    <script src="./slotmachine.js" defer></script>
</head>

<body>
<div class="topbar">
    <!-- <span>Welkom, <?= htmlspecialchars($_SESSION['username'], ENT_QUOTES, 'UTF-8') ?></span> -->
    <!-- <a href="logout.php">Uitloggen</a> -->
</div>

<div class="game-layout">
    <div class="main">
        <div class="outer-number">
            <div class="inner-number">
                <h1 class="slide" id="item1">❓</h1>
            </div>
        </div>

        <div class="number">
            <div class="inner-number">
                <h1 class="slide" id="item2">❓</h1>
            </div>
        </div>

        <div class="number">
            <div class="inner-number">
                <h1 class="slide" id="item3">❓</h1>
            </div>
        </div>

        <button onclick="spin(event)" type="button">
            <img class="button-img" src="../images/spin.png" alt="spin">
        </button>
    </div>

    <div class="second">
        <div class="side-number inzet-row">
            <span>Saldo</span>
            <!-- <strong id="saldo" data-balance="<?= htmlspecialchars((string) $userBalance, ENT_QUOTES, 'UTF-8') ?>">
                € <?= htmlspecialchars(number_format($userBalance, 2, ',', '.'), ENT_QUOTES, 'UTF-8') ?>
            </strong> -->
        </div>
        <div class="side-number inzet-box">
            <span>Inzet per spin</span>
            <div class="inzet-row">
                <label for="inzet">€</label>
                <input id="inzet" name="inzet" type="number" min="1" step="1" value="1" aria-label="Inzet per spin" oninput="this.value = this.value.replace(/[^\d]/g, '')">
            </div>
        </div>
        <div class="side-number inzet-row">
            <span>Winst</span>
            <strong id="winst">€ 0,00</strong>
        </div>
    </div>

</div>

</body>
</html>
