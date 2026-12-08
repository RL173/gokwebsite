<?php
require dirname(__DIR__) . '\php\database.php';


if (!empty($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}

$error = '';
$success = '';

// login
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? 'login';
    $username = trim((string)($_POST['username'] ?? ''));
    $password = (string)($_POST['password'] ?? '');

    if ($username === '' || $password === '') {
        $error = 'Vul een gebruikersnaam en wachtwoord in.';
    } else {
        try {
            $safeUsername = mysqli_real_escape_string($conn, $username);

            if ($action === 'register') {
                if (strlen($password) < 6) {
                    $error = 'Het wachtwoord moet minimaal 6 tekens lang zijn.';
                } else {
                    $checkSql = "SELECT id FROM users WHERE username = '$safeUsername' LIMIT 1";
                    $checkResult = mysqli_query($conn, $checkSql);

                    if ($checkResult && mysqli_num_rows($checkResult) > 0) {
                        $error = 'Deze gebruikersnaam bestaat al.';
                    } else {
                        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
                        $insertSql = "
                            INSERT INTO users (username, password_hash, saldo)
                            VALUES ('$safeUsername', '$passwordHash', 100.00)
                        ";

                        if (mysqli_query($conn, $insertSql)) {
                            $userId = mysqli_insert_id($conn);
                            $_SESSION['user_id'] = (int) $userId;
                            $_SESSION['username'] = $username;
                            $_SESSION['saldo'] = 100.00;
                            header('Location: index.php');
                            exit;
                        } else {
                            $error = 'Registratie mislukt. Probeer het opnieuw.';
                        }
                    }
                }
            } else {
                $sql = "SELECT id, username, password_hash, saldo FROM users WHERE username = '$safeUsername' LIMIT 1";
                $result = mysqli_query($conn, $sql);

                if ($result && mysqli_num_rows($result) > 0) {
                    $user = mysqli_fetch_assoc($result);

                    if (password_verify($password, $user['password_hash'])) {
                        $_SESSION['user_id'] = (int) $user['id'];
                        $_SESSION['username'] = $user['username'];
                        $_SESSION['saldo'] = (float) $user['saldo'];
                        header('Location: index.php');
                        exit;
                    }
                }

                $error = 'Onjuiste gebruikersnaam of wachtwoord.';
            }

            mysqli_close($conn);
        } catch (Exception $exception) {
            $error = 'Database fout: ' . $exception->getMessage();
        }
    }
}

