<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit;

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "");

// Recibir datos
$data = json_decode(file_get_contents("php://input"), true);

$username = $data["username"] ?? "";
$password = $data["password"] ?? "";
$curso    = $data["curso"] ?? "";
$genero   = $data["genero"] ?? "";
$edad     = $data["edad"] ?? "";

// NO guardar contraseñas en texto plano:
$hashed = password_hash($password, PASSWORD_DEFAULT);

// Comprobar si ya existe
$stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
$stmt->execute([$username]);

if ($stmt->fetch()) {
    echo json_encode(["status" => "error", "message" => "User already exists"]);
    exit;
}

// Insertar
$stmt = $pdo->prepare("
    INSERT INTO users (username, password, curso, genero, edad)
    VALUES (?, ?, ?, ?, ?)
");
$stmt->execute([$username, $hashed, $curso, $genero, $edad]);

echo json_encode(["status" => "ok"]);
?>
