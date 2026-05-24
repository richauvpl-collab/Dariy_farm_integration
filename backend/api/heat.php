<?php
require_once __DIR__ . '/../middleware/jwt.php';

function ensureHeatTable() {
    execute(
        "CREATE TABLE IF NOT EXISTS heat_records (
          id INT AUTO_INCREMENT PRIMARY KEY,
          animal_id INT NOT NULL,
          animal_breed VARCHAR(100),
          heat_date DATE NOT NULL,
          created_by INT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE,
          FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
        )"
    );
}

function listHeat() {
    verifyJWT();
    ensureHeatTable();

    $records = fetchAll(
        "SELECT hr.*, a.name as animal_name, a.tag_number
         FROM heat_records hr
         JOIN animals a ON hr.animal_id = a.id
         ORDER BY hr.heat_date DESC, hr.id DESC
         LIMIT 100"
    );

    json(['records' => $records]);
}

function createHeat($input) {
    verifyJWT();
    ensureHeatTable();

    if (!isset($input['heat_date']) && isset($input['date'])) {
        $input['heat_date'] = $input['date'];
    }

    $errors = validate(['animal_id', 'heat_date'], $input);
    if ($errors) json(['errors' => $errors], 422);

    $id = insert(
        "INSERT INTO heat_records (animal_id, animal_breed, heat_date, created_by) VALUES (?,?,?,?)",
        [$input['animal_id'], $input['animal_breed'] ?? null, $input['heat_date'], $_SESSION['user_id'] ?? null]
    );

    json(['message' => 'Heat record created', 'id' => $id], 201);
}
