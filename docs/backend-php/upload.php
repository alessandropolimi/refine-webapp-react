<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");

$targetDir = "uploads/";

if (!file_exists($targetDir)) {
    mkdir($targetDir, 0777, true);
}

if (!empty($_FILES["image"])) {

    $image = $_FILES["image"];
    $fileName = time() . "_" . basename($image["name"]);
    $targetFilePath = $targetDir . $fileName;

    if (move_uploaded_file($image["tmp_name"], $targetFilePath)) {

        // CONECTAR A MYSQL EN XAMPP
        $conn = new mysqli("localhost", "root", "", "reactdb");

        if ($conn->connect_error) {
            die(json_encode(["status" => "error", "message" => "DB error"]));
        }

        // GUARDAR EN LA TABLA
        $stmt = $conn->prepare("INSERT INTO images (filename) VALUES (?)");
        $stmt->bind_param("s", $fileName);
        $stmt->execute();
        $stmt->close();
        $conn->close();

        echo json_encode(["status" => "ok", "filename" => $fileName]);
    } else {
        echo json_encode(["status" => "error", "message" => "Upload failed"]);
    }
}
?>
