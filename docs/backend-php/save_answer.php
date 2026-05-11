<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
  http_response_code(200);
  exit;
}

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "", [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);

$data = json_decode(file_get_contents("php://input"), true);

$user_username = trim($data["username"] ?? "");
$survey_id     = intval($data["survey_id"] ?? 0);
$step          = intval($data["step"] ?? 0);
$video_id      = $data["video_id"] ?? ("video" . $step);

if ($user_username === "" || !$survey_id || !$step) {
  http_response_code(400);
  echo json_encode(["error" => "Faltan username/survey_id/step"]);
  exit;
}

try {
  // (Opcional pero recomendado) asegurar que el survey pertenece al usuario
  $check = $pdo->prepare("SELECT 1 FROM `survey` WHERE `id` = :sid AND `user_username` = :u LIMIT 1");
  $check->execute([":sid" => $survey_id, ":u" => $user_username]);
  if (!$check->fetchColumn()) {
    http_response_code(403);
    echo json_encode(["error" => "survey_id no pertenece a este usuario"]);
    exit;
  }

  $sql = "
    INSERT INTO `survey_step` (
      `user_username`, `survey_id`, `step`, `video_id`, `page_id`,
      `answer_rely_before`, `answer_trustmeter_before`, `answer_trustmeter_before_comment`,
      `answer_rely_answer`, `answer_rely_graph`, `answer_comment`, `answer_trustmeter_after`
    ) VALUES (
      :u, :sid, :st, :vid, :pid,
      :arb, :atb, :atbc,
      :araa, :arg, :ac, :ata
    )
    ON DUPLICATE KEY UPDATE
      `video_id` = VALUES(`video_id`),
      `page_id` = COALESCE(VALUES(`page_id`), `page_id`),

      `answer_rely_before` = COALESCE(VALUES(`answer_rely_before`), `answer_rely_before`),
      `answer_trustmeter_before` = COALESCE(VALUES(`answer_trustmeter_before`), `answer_trustmeter_before`),
      `answer_trustmeter_before_comment` = COALESCE(VALUES(`answer_trustmeter_before_comment`), `answer_trustmeter_before_comment`),

      `answer_rely_answer` = COALESCE(VALUES(`answer_rely_answer`), `answer_rely_answer`),
      `answer_rely_graph`  = COALESCE(VALUES(`answer_rely_graph`),  `answer_rely_graph`),
      `answer_comment`     = COALESCE(VALUES(`answer_comment`),     `answer_comment`),
      `answer_trustmeter_after` = COALESCE(VALUES(`answer_trustmeter_after`), `answer_trustmeter_after`)
  ";

  $stmt = $pdo->prepare($sql);
  $stmt->execute([
    ":u" => $user_username,
    ":sid" => $survey_id,
    ":st" => $step,
    ":vid" => $video_id,
    ":pid" => $data["page_id"] ?? null,

    ":arb" => array_key_exists("answer_rely_before", $data) ? intval($data["answer_rely_before"]) : null,
    ":atb" => array_key_exists("answer_trustmeter_before", $data) ? intval($data["answer_trustmeter_before"]) : null,
    ":atbc" => $data["answer_trustmeter_before_comment"] ?? null,

    ":araa" => array_key_exists("answer_rely_answer", $data) ? intval($data["answer_rely_answer"]) : null,
    ":arg" => array_key_exists("answer_rely_graph", $data) ? intval($data["answer_rely_graph"]) : null,
    ":ac" => $data["answer_comment"] ?? null,
    ":ata" => array_key_exists("answer_trustmeter_after", $data) ? intval($data["answer_trustmeter_after"]) : null,
  ]);

  echo json_encode(["status" => "ok"]);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(["error" => $e->getMessage()]);
}
