<?php
require_once __DIR__ . '/../middleware/jwt.php';

function updateMilk($id, $input) {
    verifyJWT();
    $errors = validate(['animal_id', 'milk_date', 'session', 'quantity_ltr'], $input);
    if ($errors) json(['errors' => $errors], 422);
    $notesPayload = array_filter([
        'item_name' => $input['item_name'] ?? null,
        'item_type' => $input['item_type'] ?? null,
        'category' => $input['category'] ?? null,
        'sub_category' => $input['sub_category'] ?? null,
        'batch_code' => $input['batch_code'] ?? null,
        'supplier' => $input['supplier'] ?? null,
        'donor' => $input['donor'] ?? null,
        'supplier_type' => $input['supplier_type'] ?? null,
        'bill_code' => $input['bill_code'] ?? null,
        'bill_date' => $input['bill_date'] ?? null,
        'quantity' => $input['quantity'] ?? null,
        'unit' => $input['unit'] ?? null,
        'remarks' => $input['remarks'] ?? null,
    ], function ($value) { return $value !== null && $value !== ''; });
    $notes = !empty($notesPayload) ? json_encode($notesPayload, JSON_UNESCAPED_UNICODE) : null;
    execute(
        "UPDATE milk_records SET animal_id=?, milk_date=?, session=?, quantity_ltr=?, fat_percentage=?, notes=? WHERE id=?",
        [$input['animal_id'], $input['milk_date'], $input['session'], $input['quantity_ltr'], $input['fat_percentage'] ?? null, $notes, $id]
    );
    json(['message' => 'Milk record updated']);
}

function deleteMilk($id) {
    verifyJWT();
    execute("DELETE FROM milk_records WHERE id=?", [$id]);
    json(['message' => 'Milk record deleted']);
}

function listMilk() {
    verifyJWT();
    $animal_id = $_GET['animal_id'] ?? '';
    $from = $_GET['from'] ?? '';
    $to = $_GET['to'] ?? '';
    $page = max(1, (int)($_GET['page'] ?? 1));
    $limit = isset($_GET['limit']) && is_numeric($_GET['limit']) ? min(1000, max(1, (int)$_GET['limit'])) : 30;
    $offset = ($page - 1) * $limit;
    
    $where = "WHERE 1=1";
    $params = [];
    if ($animal_id) { $where .= " AND mr.animal_id = ?"; $params[] = $animal_id; }
    if ($from) { $where .= " AND mr.milk_date >= ?"; $params[] = $from; }
    if ($to) { $where .= " AND mr.milk_date <= ?"; $params[] = $to; }
    
    $total = fetchOne("SELECT COUNT(*) as c FROM milk_records mr $where", $params)['c'];
    $records = fetchAll(
        "SELECT mr.*, a.name as animal_name, a.tag_number, u.name as recorded_by_name
         FROM milk_records mr
         JOIN animals a ON mr.animal_id = a.id
         LEFT JOIN users u ON mr.recorded_by = u.id
         $where ORDER BY mr.milk_date DESC, mr.session DESC
         LIMIT $limit OFFSET $offset", $params
    );

    foreach ($records as &$record) {
        if (!empty($record['notes'])) {
            $decoded = json_decode($record['notes'], true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $record = array_merge($record, $decoded);
            }
        }
    }
    unset($record);
    
    json(['records' => $records, 'total' => $total]);
}

function createMilk($input) {
    verifyJWT();
    $errors = validate(['animal_id', 'milk_date', 'session', 'quantity_ltr'], $input);
    if ($errors) json(['errors' => $errors], 422);
    
    $notesPayload = array_filter([
        'item_name' => $input['item_name'] ?? null,
        'item_type' => $input['item_type'] ?? null,
        'category' => $input['category'] ?? null,
        'sub_category' => $input['sub_category'] ?? null,
        'batch_code' => $input['batch_code'] ?? null,
        'supplier' => $input['supplier'] ?? null,
        'donor' => $input['donor'] ?? null,
        'supplier_type' => $input['supplier_type'] ?? null,
        'bill_code' => $input['bill_code'] ?? null,
        'bill_date' => $input['bill_date'] ?? null,
        'quantity' => $input['quantity'] ?? null,
        'unit' => $input['unit'] ?? null,
        'remarks' => $input['remarks'] ?? null,
    ], function ($value) { return $value !== null && $value !== ''; });
    $notes = !empty($notesPayload) ? json_encode($notesPayload, JSON_UNESCAPED_UNICODE) : null;
    
    $id = insert(
        "INSERT INTO milk_records (animal_id, milk_date, session, quantity_ltr, fat_percentage, notes, recorded_by) VALUES (?,?,?,?,?,?,?)",
        [$input['animal_id'], $input['milk_date'], $input['session'], $input['quantity_ltr'], $input['fat_percentage'] ?? null, $notes, $_SESSION['user_id'] ?? null]
    );
    json(['message' => 'Milk record added', 'id' => $id], 201);
}

function milkStats() {
    verifyJWT();
    $period = $_GET['period'] ?? 'month';
    $groupBy = $period === 'year' ? 'YEAR(milk_date)' : ($period === 'week' ? 'WEEK(milk_date)' : 'DATE(milk_date)');
    $label = $period === 'year' ? 'DATE_FORMAT(milk_date,\'%Y-%m\')' : ($period === 'week' ? 'DATE_FORMAT(milk_date,\'%x-W%v\')' : 'milk_date');
    
    $stats = fetchAll(
        "SELECT $label as label, SUM(quantity_ltr) as total, AVG(quantity_ltr) as average, COUNT(*) as entries,
         SUM(CASE WHEN session='morning' THEN quantity_ltr ELSE 0 END) as morning,
         SUM(CASE WHEN session='evening' THEN quantity_ltr ELSE 0 END) as evening
         FROM milk_records 
         WHERE milk_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
         GROUP BY label ORDER BY label ASC"
    );
    
    $total = fetchOne("SELECT COALESCE(SUM(quantity_ltr),0) as total, AVG(quantity_ltr) as avg FROM milk_records WHERE milk_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)");
    $byAnimal = fetchAll(
        "SELECT a.name, a.tag_number, SUM(mr.quantity_ltr) as total 
         FROM milk_records mr JOIN animals a ON mr.animal_id = a.id 
         WHERE mr.milk_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) 
         GROUP BY a.id ORDER BY total DESC LIMIT 10"
    );
    
    json(['stats' => $stats, 'summary' => $total, 'byAnimal' => $byAnimal]);
}
