<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit;

$pdo = new PDO("mysql:host=localhost;dbname=surveysdb;charset=utf8", "root", "", [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);

$user_username = trim($_GET["username"] ?? "");
$survey_id = intval($_GET["survey_id"] ?? 0);
$video_id = trim($_GET["video_id"] ?? "");
$video_frame = intval($_GET["video_frame"] ?? -1);

if ($user_username === "" || !$survey_id || $video_id === "" || $video_frame < 0) {
  echo json_encode([]);
  exit;
}

try {
  $sql = "
    SELECT
      `graph_element_id`,
      `graph_element_type`,
      `graph_element_newlabel`
    FROM `survey_graph`
    WHERE `user_username` = :u
      AND `survey_id` = :sid
      AND `video_id` = :vid
      AND `video_frame` = :vf
  ";
  $stmt = $pdo->prepare($sql);
  $stmt->execute([
    ":u" => $user_username,
    ":sid" => $survey_id,
    ":vid" => $video_id,
    ":vf" => $video_frame
  ]);

  echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(["error" => $e->getMessage()]);
}
