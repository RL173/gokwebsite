<?php
function dbConnect() {
    $conn = mysqli_connect('localhost', 'root', '');

    if (!$conn) {
        throw new Exception('Database connectie mislukt: ' . mysqli_connect_error());
    }

    mysqli_query($conn, 'CREATE DATABASE IF NOT EXISTS casino');
    mysqli_select_db($conn, 'casino');
    mysqli_set_charset($conn, 'utf8mb4');

    return $conn;
}

function ensureTables($conn) {
    $sqlUsers = "
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NULL,
            username VARCHAR(50) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            saldo DECIMAL(10,2) NOT NULL DEFAULT 100.00
        )
    ";

    if (!mysqli_query($conn, $sqlUsers)) {
        throw new Exception('Gebruikers tabel kon niet worden aangemaakt.');
    }

    $sqlSlot = "
        CREATE TABLE IF NOT EXISTS slot_machine (
            id INT AUTO_INCREMENT PRIMARY KEY,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NULL,
            user_id INT NOT NULL,
            account_name VARCHAR(100) NOT NULL,
            inzet DECIMAL(10,2) NOT NULL,
            saldo DECIMAL(10,2) NOT NULL,
            winst DECIMAL(10,2) NOT NULL,
            result VARCHAR(255) NOT NULL,
            
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ";

    if (!mysqli_query($conn, $sqlSlot)) {
        throw new Exception('Spin tabel kon niet worden aangemaakt.');
    }

    // $userIdColumn = mysqli_query($conn, "SHOW COLUMNS FROM spin LIKE 'user_id'");
    // if (!$userIdColumn) {
    //     throw new Exception('Spin tabel kon niet worden gecontroleerd.');
    // }

    // if (mysqli_num_rows($userIdColumn) === 0) {
    //     $sqlAddUserId = "ALTER TABLE spin ADD COLUMN user_id INT NOT NULL DEFAULT 0";
    //     if (!mysqli_query($conn, $sqlAddUserId)) {
    //         throw new Exception('user_id kolom kon niet aan de spin tabel worden toegevoegd.');
    //     }
    // }
}

function getUserById($conn, $userId)
{
    // $safeUserId = (int) $userId;
    // $sql = "SELECT * FROM users WHERE id = $safeUserId LIMIT 1";
    // $result = mysqli_query($conn, $sql);

    // if (!$result || mysqli_num_rows($result) === 0) {
    //     return null;
    // }

    // return mysqli_fetch_assoc($result);
}

