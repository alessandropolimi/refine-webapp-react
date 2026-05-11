<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
  http_response_code(200);
  exit;
}

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "", [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);

$username  = trim($_GET["username"] ?? "");
$survey_id = intval($_GET["survey_id"] ?? 0);
$step      = intval($_GET["step"] ?? 0);

if ($username === "" || !$survey_id || !$step) {
  echo json_encode(null);
  exit;
}

$stmt = $pdo->prepare("
  SELECT
    `answer_rely_before`,
    `answer_trustmeter_before`,
    `answer_trustmeter_before_comment`,
    `answer_rely_answer`,
    `answer_rely_graph`,
    `answer_comment`,
    `answer_trustmeter_after`
  FROM `survey_step`
  WHERE `user_username` = :u AND `survey_id` = :sid AND `step` = :st
  LIMIT 1
");
$stmt->execute([":u"=>$username, ":sid"=>$survey_id, ":st"=>$step]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode($row ? $row : null);
