<?php
require_once __DIR__ . '/../middleware/jwt.php';

function listHealth() {
    verifyJWT();
    $animal_id = $_GET['animal_id'] ?? '';
    $where = "WHERE 1=1"; $params = [];
    if ($animal_id) { $where .= " AND hr.animal_id = ?"; $params[] = $animal_id; }
    
    $records = fetchAll(
        "SELECT hr.*, a.name as animal_name, a.tag_number 
         FROM health_records hr JOIN animals a ON hr.animal_id = a.id 
         $where ORDER BY hr.record_date DESC LIMIT 50", $params
    );
    json(['records' => $records]);
}

function createHealth($input) {
    verifyJWT();
    $errors = validate(['animal_id', 'record_date', 'record_type', 'diagnosis'], $input);
    if ($errors) json(['errors' => $errors], 422);
    
    $id = insert(
        "INSERT INTO health_records (animal_id, record_date, record_type, diagnosis, treatment, medicine_prescribed, cost, veterinarian, follow_up_date, notes, created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        [$input['animal_id'], $input['record_date'], $input['record_type'], $input['diagnosis'], $input['treatment'] ?? null, $input['medicine_prescribed'] ?? null, $input['cost'] ?? null, $input['veterinarian'] ?? null, $input['follow_up_date'] ?? null, $input['notes'] ?? null, $_SESSION['user_id'] ?? null]
    );
    
    if ($input['health_status'] ?? null) {
        execute("UPDATE animals SET health_status = ? WHERE id = ?", [$input['health_status'], $input['animal_id']]);
    }
    
    json(['message' => 'Health record created', 'id' => $id], 201);
}
