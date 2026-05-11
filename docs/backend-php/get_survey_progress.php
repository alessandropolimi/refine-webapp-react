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
$surveyId = intval($_GET["survey_id"] ?? 0);

if ($username === "" || $surveyId <= 0) {
  echo json_encode([
    "ok" => true,
    "is_complete" => false,
    "pageIndex" => 1,
    "step" => 1
  ]);
  exit;
}

try {
  // OJO: si tu tabla se llama distinto, cámbialo aquí
  $stmt = $pdo->prepare("
    SELECT
      `step`,
      `answer_rely_before`,
      `answer_trustmeter_before`,
      `answer_trustmeter_before_comment`,
      `answer_rely_answer`,
      `answer_rely_graph`,
      `answer_comment`,
      `answer_trustmeter_after`
    FROM `answer`
    WHERE `username` = :u AND `survey_id` = :sid
  ");
  $stmt->execute([":u" => $username, ":sid" => $surveyId]);
  $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

  // indexar por taskNumber
  $byTask = [];
  foreach ($rows as $r) {
    $t = intval($r["step"] ?? 0);
    if ($t > 0) $byTask[$t] = $r;
  }

  $TOTAL_TASKS = 7;

  // encuentra primera task NO completada
  for ($t = 1; $t <= $TOTAL_TASKS; $t++) {
    if (!isset($byTask[$t])) {
      echo json_encode([
        "ok" => true,
        "is_complete" => false,
        "pageIndex" => $t,
        "step" => 1
      ]);
      exit;
    }

    $r = $byTask[$t];

    $hasStep1 = ($r["answer_rely_before"] !== null) || ($r["answer_trustmeter_before"] !== null);
    $hasStep3 = ($r["answer_rely_answer"] !== null) ||
                ($r["answer_rely_graph"] !== null) ||
                ($r["answer_trustmeter_after"] !== null) ||
                ($r["answer_comment"] !== null);

    // COMPLETADO = tiene trust_after (lo más robusto), o si tú prefieres, exige los 3 campos del step3
    $isCompletedTask = ($r["answer_trustmeter_after"] !== null);

    if (!$isCompletedTask) {
      $resumeStep = 1;
      if ($hasStep3) $resumeStep = 3;
      else if ($hasStep1) $resumeStep = 2;

      echo json_encode([
        "ok" => true,
        "is_complete" => false,
        "pageIndex" => $t,
        "step" => $resumeStep
      ]);
      exit;
    }
  }

  // si llega aquí, está completado
  echo json_encode([
    "ok" => true,
    "is_complete" => true,
    "pageIndex" => $TOTAL_TASKS,
    "step" => 3
  ]);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(["error" => $e->getMessage()]);
}
