<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit;

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "");

$survey_id = intval($_GET["survey_id"] ?? 0);

if (!$survey_id) {
  echo json_encode(null);
  exit;
}

$stmt = $pdo->prepare("SELECT * FROM surveys WHERE id = ?");
$stmt->execute([$survey_id]);
$data = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode($data);
