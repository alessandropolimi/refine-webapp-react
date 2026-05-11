<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit;

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "");

$data = json_decode(file_get_contents("php://input"), true);

$username = $data["username"] ?? "";
$password = $data["password"] ?? "";

// 1. Buscar usuario existente
$stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
$stmt->execute([$username]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

// ===========================================
// 🟥 SI NO EXISTE → ERROR (NO registrar aquí)
// ===========================================
if (!$user) {
    echo json_encode([
        "status" => "error",
        "message" => "User not found"
    ]);
    exit;
}

// ===========================================
// 🟦 SI EXISTE → VALIDAR CONTRASEÑA
// ===========================================
if (!password_verify($password, $user["password"])) {
    echo json_encode([
        "status" => "error",
        "message" => "Incorrect password"
    ]);
    exit;
}

// ===========================================
// 🟩 LOGIN CORRECTO
// ===========================================
echo json_encode([
    "status" => "ok",
    "message" => "Login successful",
    "user_id" => $user["id"],
    "curso" => $user["curso"],
    "genero" => $user["genero"],
    "edad" => $user["edad"]
]);
?>
