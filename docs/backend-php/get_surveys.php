<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit;

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "", [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);

$username = trim($_GET["username"] ?? "");

if ($username === "") {
  echo json_encode([]);
  exit;
}

/*
  Importante:
  - id = ID global real del profe (NO se cambia)
  - survey_number = 1..N por usuario (lo que mostramos en la UI)
*/
$stmt = $pdo->prepare("
  SELECT `id`, `date`
  FROM `survey`
  WHERE `user_username` = :u
  ORDER BY `date` ASC, `id` ASC
");

$stmt->execute([":u" => $username]);
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

$surveys = [];
$counter = 1;

foreach ($rows as $row) {
  $surveys[] = [
    "id" => (int)$row["id"],              // ID real (global)
    "survey_number" => $counter++,        // 1,2,3… por usuario
    "date" => $row["date"]
  ];
}

echo json_encode($surveys);
