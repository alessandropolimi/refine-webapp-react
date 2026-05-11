<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");

$cnx = new mysqli("localhost", "root", "", "reactdb");

$res = $cnx->query("SELECT * FROM assets ORDER BY id DESC");

$rows = [];
while ($row = $res->fetch_assoc()) {
    $rows[] = $row;
}

echo json_encode($rows);
?>
