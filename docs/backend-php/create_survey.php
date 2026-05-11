<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
  http_response_code(200);
  exit;
}

// Evita que un PHP “atascado” dure infinito
set_time_limit(10);

try {
  $pdo = new PDO(
    "mysql:host=localhost;dbname=surveysdb;charset=utf8",
    "root",
    "",
    [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_EMULATE_PREPARES => false,
    ]
  );
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(["error" => "DB connection failed: " . $e->getMessage()]);
  exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$username = trim($data["username"] ?? "");
$password = $data["password"] ?? "";
$course   = $data["curso"] ?? ($data["course"] ?? "");
$gender   = $data["genero"] ?? ($data["gender"] ?? "");
$age      = intval($data["edad"] ?? ($data["age"] ?? 0));

if ($username === "") {
  http_response_code(400);
  echo json_encode(["error" => "Falta username"]);
  exit;
}

// Defaults para NOT NULL del esquema del profe
if (trim($course) === "") $course = "unknown";
if ($password === null) $password = "";
if ($gender === null) $gender = "";

try {
  $pdo->beginTransaction();

  // 1) Upsert user
  $stmt = $pdo->prepare("
    INSERT INTO `user` (`username`, `course`, `age`, `gender`, `password`)
    VALUES (:u, :c, :a, :g, :p)
    ON DUPLICATE KEY UPDATE
      `course`=VALUES(`course`),
      `age`=VALUES(`age`),
      `gender`=VALUES(`gender`),
      `password`=VALUES(`password`)
  ");
  $stmt->execute([
    ":u" => $username,
    ":c" => $course,
    ":a" => $age,
    ":g" => $gender,
    ":p" => $password,
  ]);

  // 2) Create survey row
  $stmt2 = $pdo->prepare("
    INSERT INTO `survey` (`user_username`, `date`)
    VALUES (:u, CURDATE())
  ");
  $stmt2->execute([":u" => $username]);

  $globalSurveyId = (int)$pdo->lastInsertId();

  // 3) Survey number per user (1..n)
  $stmt3 = $pdo->prepare("
    SELECT COUNT(*) AS n
    FROM `survey`
    WHERE `user_username` = :u
  ");
  $stmt3->execute([":u" => $username]);
  $userSurveyNumber = (int)$stmt3->fetchColumn();

  $pdo->commit();

  echo json_encode([
    "status" => "ok",
    "survey_id" => $globalSurveyId,
    "survey_number" => $userSurveyNumber,
    "username" => $username
  ]);
  exit;

} catch (Exception $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  http_response_code(500);
  echo json_encode(["error" => $e->getMessage()]);
  exit;
}
