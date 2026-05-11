<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit;

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "");

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data["user_id"] ?? 0;
$curso   = $data["curso"] ?? "";
$genero  = $data["genero"] ?? "";
$edad    = $data["edad"] ?? 0;

$stmt = $pdo->prepare("
    UPDATE users SET curso = ?, genero = ?, edad = ?
    WHERE id = ?
");
$stmt->execute([$curso, $genero, $edad, $user_id]);

echo json_encode(["status" => "ok"]);
?>
