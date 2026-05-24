<?php
require_once __DIR__ . '/../middleware/jwt.php';

function ensureCatalogueTable() {
    execute(
        "CREATE TABLE IF NOT EXISTS catalogue_records (
          id INT AUTO_INCREMENT PRIMARY KEY,
          animal_type VARCHAR(100),
          animal_breed VARCHAR(100),
          milk_type VARCHAR(100),
          fat DECIMAL(8,2),
          lactose DECIMAL(8,2),
          protein DECIMAL(8,2),
          acidity DECIMAL(8,2),
          snf DECIMAL(8,2),
          remarks TEXT,
          protein_secondary DECIMAL(8,2),
          created_by INT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
        )"
    );
}

function nullableNumber($input, $key) {
    return isset($input[$key]) && $input[$key] !== '' ? $input[$key] : null;
}

function listCatalogue() {
    verifyJWT();
    ensureCatalogueTable();

    $records = fetchAll("SELECT * FROM catalogue_records ORDER BY id DESC LIMIT 100");
    json(['records' => $records]);
}

function createCatalogue($input) {
    verifyJWT();
    ensureCatalogueTable();

    $id = insert(
        "INSERT INTO catalogue_records (animal_type, animal_breed, milk_type, fat, lactose, protein, acidity, snf, remarks, protein_secondary, created_by)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        [
            $input['animal_type'] ?? null,
            $input['animal_breed'] ?? null,
            $input['milk_type'] ?? null,
            nullableNumber($input, 'fat'),
            nullableNumber($input, 'lactose'),
            nullableNumber($input, 'protein'),
            nullableNumber($input, 'acidity'),
            nullableNumber($input, 'snf'),
            $input['remarks'] ?? null,
            nullableNumber($input, 'protein_secondary'),
            $_SESSION['user_id'] ?? null,
        ]
    );

    json(['message' => 'Catalogue record created', 'id' => $id], 201);
}
