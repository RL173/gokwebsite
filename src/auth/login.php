<?php
require dirname(__DIR__, 2) . '\php\auth.php';

if (!empty($_SESSION['user_id'])) {
    header('Location: ../../homepage/index.php');
    exit;
}

?>

<!DOCTYPE html>
<html lang="nl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="login-box">
        <h1>Login</h1>

        <?php if ($error !== ''): ?>
            <div class="message"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div>
        <?php endif; ?>

        <?php if ($success !== ''): ?>
            <div class="message success"><?= htmlspecialchars($success, ENT_QUOTES, 'UTF-8') ?></div>
        <?php endif; ?>

        <form method="POST" action="login.php">
            <label for="username">Gebruikersnaam</label>
            <input id="username" name="username" type="text" required placeholder="Voer gebruikersnaam in">

            <label for="password">Wachtwoord</label>
            <input id="password" name="password" type="password" required placeholder="Voer wachtwoord in">

            <div class="actions">
                <button class="login-btn" type="submit" name="action" value="login">Inloggen</button>
                <button class="register-btn" type="submit" name="action" value="register">Registreren</button>
            </div>
        </form>
    </div>
</body>
</html>
