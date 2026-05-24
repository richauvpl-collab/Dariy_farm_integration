<?php
require_once __DIR__ . '/../middleware/jwt.php';

function listAnimals() {
    verifyJWT();
    $search = $_GET['search'] ?? '';
    $breed = $_GET['breed'] ?? '';
    $status = $_GET['status'] ?? '';
    $page = (int)($_GET['page'] ?? 1);
    $limit = 20;
    $offset = ($page - 1) * $limit;
    
    $where = "WHERE a.is_active = 1";
    $params = [];
    if ($search) { $where .= " AND (a.name LIKE ? OR a.tag_number LIKE ?)"; $params[] = "%$search%"; $params[] = "%$search%"; }
    if ($breed) { $where .= " AND a.breed = ?"; $params[] = $breed; }
    if ($status) { $where .= " AND a.health_status = ?"; $params[] = $status; }
    
    $total = fetchOne("SELECT COUNT(*) as c FROM animals a $where", $params)['c'];
    $animals = fetchAll(
        "SELECT a.*, 
         (SELECT COALESCE(SUM(quantity_ltr),0) FROM milk_records WHERE animal_id = a.id AND milk_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)) as month_milk,
         (SELECT COUNT(*) FROM health_records WHERE animal_id = a.id) as health_records_count
         FROM animals a $where ORDER BY a.created_at DESC LIMIT $limit OFFSET $offset",
        $params
    );
    
    json(['animals' => $animals, 'total' => $total, 'page' => $page, 'pages' => ceil($total / $limit)]);
}

function getAnimal($id) {
    verifyJWT();
    $animal = fetchOne("SELECT * FROM animals WHERE id = ?", [$id]);
    if (!$animal) json(['error' => 'Animal not found'], 404);
    
    $milkHistory = fetchAll(
        "SELECT * FROM milk_records WHERE animal_id = ? ORDER BY milk_date DESC LIMIT 30", [$id]
    );
    $vaccinations = fetchAll(
        "SELECT * FROM vaccinations WHERE animal_id = ? ORDER BY vaccine_date DESC", [$id]
    );
    $healthRecords = fetchAll(
        "SELECT * FROM health_records WHERE animal_id = ? ORDER BY record_date DESC", [$id]
    );
    $breedingRecords = fetchAll(
        "SELECT * FROM breeding_records WHERE animal_id = ? ORDER BY breeding_date DESC", [$id]
    );
    
    json([
        'animal' => $animal,
        'milkHistory' => $milkHistory,
        'vaccinations' => $vaccinations,
        'healthRecords' => $healthRecords,
        'breedingRecords' => $breedingRecords
    ]);
}

function createAnimal($input) {
    verifyJWT();
    $fields = ['tag_number', 'name', 'breed'];
    $errors = validate($fields, $input);
    if ($errors) json(['errors' => $errors], 422);
    
    $exists = fetchOne("SELECT id FROM animals WHERE tag_number = ?", [$input['tag_number']]);
    if ($exists) json(['error' => 'Tag number already exists'], 409);
    
    $id = insert(
        "INSERT INTO animals (tag_number, name, breed, gender, date_of_birth, weight, color, purchase_date, purchase_price, source, health_status, pregnancy_status, image_url, created_by) 
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        [
            $input['tag_number'], $input['name'], $input['breed'],
            $input['gender'] ?? 'female',
            ($input['date_of_birth'] ?? '') !== '' ? $input['date_of_birth'] : null,
            ($input['weight'] ?? '') !== '' ? $input['weight'] : null,
            $input['color'] ?? null,
            ($input['purchase_date'] ?? '') !== '' ? $input['purchase_date'] : null,
            ($input['purchase_price'] ?? '') !== '' ? $input['purchase_price'] : null,
            $input['source'] ?? null, $input['health_status'] ?? 'healthy',
            $input['pregnancy_status'] ?? 'not_pregnant', $input['image_url'] ?? null,
            $_SESSION['user_id'] ?? null
        ]
    );
    
    logActivity('created', 'animals', "Added animal: {$input['name']} ({$input['tag_number']})");
    json(['message' => 'Animal created', 'id' => $id], 201);
}

function updateAnimal($id, $input) {
    verifyJWT();
    $animal = fetchOne("SELECT id FROM animals WHERE id = ?", [$id]);
    if (!$animal) json(['error' => 'Animal not found'], 404);
    
    execute(
        "UPDATE animals SET name=?, tag_number=?, breed=?, gender=?, date_of_birth=?, weight=?, color=?, purchase_date=?, purchase_price=?, health_status=?, pregnancy_status=?, image_url=? WHERE id=?",
        [
            $input['name'] ?? null, $input['tag_number'] ?? null, $input['breed'] ?? null, $input['gender'] ?? null,
            ($input['date_of_birth'] ?? '') !== '' ? $input['date_of_birth'] : null,
            ($input['weight'] ?? '') !== '' ? $input['weight'] : null,
            $input['color'] ?? null,
            ($input['purchase_date'] ?? '') !== '' ? $input['purchase_date'] : null,
            ($input['purchase_price'] ?? '') !== '' ? $input['purchase_price'] : null,
            $input['health_status'] ?? null, $input['pregnancy_status'] ?? null,
            $input['image_url'] ?? null, $id
        ]
    );
    json(['message' => 'Animal updated']);
}

function deleteAnimal($id) {
    verifyJWT(['admin']);
    execute("UPDATE animals SET is_active = 0 WHERE id = ?", [$id]);
    logActivity('deleted', 'animals', "Deactivated animal ID: $id");
    json(['message' => 'Animal deactivated']);
}

function logActivity($action, $module, $details) {
    $user = verifyJWT();
    execute(
        "INSERT INTO activity_logs (user_id, action, module, details) VALUES (?,?,?,?)",
        [$user['id'], $action, $module, $details]
    );
}
