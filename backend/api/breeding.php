<?php
require_once __DIR__ . '/../middleware/jwt.php';

function listBreeding() {
    verifyJWT();
    $records = fetchAll(
        "SELECT br.*, a.name as animal_name, a.tag_number FROM breeding_records br 
         JOIN animals a ON br.animal_id = a.id ORDER BY br.breeding_date DESC LIMIT 50"
    );
    json(['records' => $records]);
}

function createBreeding($input) {
    verifyJWT();
    if (!isset($input['breeding_type']) && isset($input['method'])) {
        $input['breeding_type'] = $input['method'] === 'artificial' ? 'artificial_insemination' : $input['method'];
    }

    $errors = validate(['animal_id', 'breeding_date', 'breeding_type'], $input);
    if ($errors) json(['errors' => $errors], 422);
    
    $id = insert(
        "INSERT INTO breeding_records (animal_id, breeding_date, breeding_type, sire_breed, sire_tag, ai_technician, notes, cost, created_by) VALUES (?,?,?,?,?,?,?,?,?)",
        [$input['animal_id'], $input['breeding_date'], $input['breeding_type'], $input['sire_breed'] ?? null, $input['sire_tag'] ?? ($input['sire_info'] ?? null), $input['ai_technician'] ?? null, $input['notes'] ?? null, $input['cost'] ?? null, $_SESSION['user_id'] ?? null]
    );
    
    execute("UPDATE animals SET pregnancy_status = 'pregnant' WHERE id = ?", [$input['animal_id']]);
    
    json(['message' => 'Breeding record created', 'id' => $id], 201);
}

function listPregnancy() {
    verifyJWT();
    $records = fetchAll(
        "SELECT br.id, br.animal_id, br.pregnancy_check_date, br.expected_delivery_date,
                a.name as animal_name, a.tag_number
         FROM breeding_records br
         JOIN animals a ON br.animal_id = a.id
         WHERE br.pregnancy_confirmed = 1
            OR br.pregnancy_check_date IS NOT NULL
            OR br.expected_delivery_date IS NOT NULL
         ORDER BY COALESCE(br.pregnancy_check_date, br.expected_delivery_date, br.breeding_date) DESC
         LIMIT 100"
    );
    json(['records' => $records]);
}

function createPregnancy($input) {
    verifyJWT();
    $errors = validate(['animal_id', 'pregnancy_check_date', 'expected_delivery_date'], $input);
    if ($errors) json(['errors' => $errors], 422);

    $record = fetchOne(
        "SELECT id FROM breeding_records WHERE animal_id = ? ORDER BY breeding_date DESC, id DESC LIMIT 1",
        [$input['animal_id']]
    );

    if ($record) {
        execute(
            "UPDATE breeding_records
             SET pregnancy_confirmed = 1, pregnancy_check_date = ?, expected_delivery_date = ?
             WHERE id = ?",
            [$input['pregnancy_check_date'], $input['expected_delivery_date'], $record['id']]
        );
        $id = $record['id'];
    } else {
        $id = insert(
            "INSERT INTO breeding_records (animal_id, breeding_date, breeding_type, pregnancy_confirmed, pregnancy_check_date, expected_delivery_date, created_by)
             VALUES (?, ?, 'natural', 1, ?, ?, ?)",
            [$input['animal_id'], $input['pregnancy_check_date'], $input['pregnancy_check_date'], $input['expected_delivery_date'], $_SESSION['user_id'] ?? null]
        );
    }

    execute("UPDATE animals SET pregnancy_status = 'pregnant' WHERE id = ?", [$input['animal_id']]);

    json(['message' => 'Pregnancy record created', 'id' => $id], 201);
}
