<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit;

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "", [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);

$data = json_decode(file_get_contents("php://input"), true);

$user_username = trim($data["username"] ?? "");
$survey_id = intval($data["survey_id"] ?? 0);
$video_id = trim($data["video_id"] ?? "");
$video_frame = intval($data["video_frame"] ?? -1);

$element_id = trim($data["graph_element_id"] ?? "");
$element_type = trim($data["graph_element_type"] ?? ""); // "node" | "edge"
$newlabel = $data["graph_element_newlabel"] ?? null;     // string | null

if ($user_username === "" || !$survey_id || $video_id === "" || $video_frame < 0 || $element_id === "" || $element_type === "") {
  http_response_code(400);
  echo json_encode(["error" => "Missing fields"]);
  exit;
}

if ($element_type !== "node" && $element_type !== "edge") {
  http_response_code(400);
  echo json_encode(["error" => "graph_element_type must be node|edge"]);
  exit;
}

// normaliza: si viene "" lo tratamos como NULL (borrado)
if (is_string($newlabel)) {
  $newlabel = trim($newlabel);
  if ($newlabel === "") $newlabel = null;
}

try {
  // ownership check (igual que en save_answer)
  $check = $pdo->prepare("SELECT 1 FROM `survey` WHERE `id` = :sid AND `user_username` = :u LIMIT 1");
  $check->execute([":sid" => $survey_id, ":u" => $user_username]);
  if (!$check->fetchColumn()) {
    http_response_code(403);
    echo json_encode(["error" => "survey_id does not belong to this user"]);
    exit;
  }

  $sql = "
    INSERT INTO `survey_graph`
      (`user_username`, `survey_id`, `video_id`, `video_frame`, `graph_element_id`, `graph_element_type`, `graph_element_newlabel`)
    VALUES
      (:u, :sid, :vid, :vf, :eid, :etype, :nl)
    ON DUPLICATE KEY UPDATE
      `graph_element_newlabel` = VALUES(`graph_element_newlabel`),
      `graph_element_type` = VALUES(`graph_element_type`)
  ";

  $stmt = $pdo->prepare($sql);
  $stmt->execute([
    ":u" => $user_username,
    ":sid" => $survey_id,
    ":vid" => $video_id,
    ":vf" => $video_frame,
    ":eid" => $element_id,
    ":etype" => $element_type,
    ":nl" => $newlabel
  ]);

  echo json_encode(["status" => "ok"]);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(["error" => $e->getMessage()]);
}
