<?php
require_once __DIR__ . '/../middleware/jwt.php';

function getDashboard() {
    verifyJWT();
    
    $totalAnimals = fetchOne("SELECT COUNT(*) as count FROM animals WHERE is_active = 1")['count'];
    $milkingCows = fetchOne("SELECT COUNT(*) as count FROM animals WHERE is_active = 1 AND pregnancy_status IN ('lactating','pregnant')")['count'];
    $todayMilk = fetchOne("SELECT COALESCE(SUM(quantity_ltr),0) as total FROM milk_records WHERE milk_date = CURDATE()")['total'];
    $monthMilk = fetchOne("SELECT COALESCE(SUM(quantity_ltr),0) as total FROM milk_records WHERE MONTH(milk_date) = MONTH(CURDATE()) AND YEAR(milk_date) = YEAR(CURDATE())")['total'];
    
    $feedStock = fetchAll("SELECT feed_name, stock_kg, min_stock_alert FROM feed_inventory WHERE is_active = 1");
    $lowStock = array_filter($feedStock, fn($f) => $f['stock_kg'] <= $f['min_stock_alert']);
    
    $upcomingVaccinations = fetchAll(
        "SELECT v.*, a.name as animal_name, a.tag_number FROM vaccinations v 
         JOIN animals a ON v.animal_id = a.id 
         WHERE v.next_due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
         ORDER BY v.next_due_date ASC LIMIT 5"
    );
    
    $monthExpenses = fetchOne("SELECT COALESCE(SUM(amount),0) as total FROM expenses WHERE MONTH(expense_date) = MONTH(CURDATE()) AND YEAR(expense_date) = YEAR(CURDATE())")['total'];
    $monthRevenue = fetchOne("SELECT COALESCE(SUM(amount),0) as total FROM revenue WHERE MONTH(revenue_date) = MONTH(CURDATE()) AND YEAR(revenue_date) = YEAR(CURDATE())")['total'];
    
    $recentActivities = fetchAll(
        "SELECT al.*, u.name as user_name FROM activity_logs al 
         LEFT JOIN users u ON al.user_id = u.id 
         ORDER BY al.created_at DESC LIMIT 10"
    );
    
    $pendingNotifications = fetchAll(
        "SELECT * FROM notifications WHERE is_read = 0 ORDER BY created_at DESC LIMIT 10"
    );
    
    // Milk production chart data (last 7 days)
    $milkChart = fetchAll(
        "SELECT milk_date, SUM(quantity_ltr) as total FROM milk_records 
         WHERE milk_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) 
         GROUP BY milk_date ORDER BY milk_date ASC"
    );
    
    // Animals by breed
    $breedStats = fetchAll(
        "SELECT breed, COUNT(*) as count FROM animals WHERE is_active = 1 GROUP BY breed ORDER BY count DESC"
    );
    
    // Recent milk entries
    $recentMilk = fetchAll(
        "SELECT mr.*, a.name as animal_name FROM milk_records mr 
         JOIN animals a ON mr.animal_id = a.id 
         ORDER BY mr.created_at DESC LIMIT 5"
    );
    
    json([
        'stats' => [
            'totalAnimals' => $totalAnimals,
            'milkingCows' => $milkingCows,
            'todayMilk' => round($todayMilk, 2),
            'monthMilk' => round($monthMilk, 2),
            'monthExpenses' => round($monthExpenses, 2),
            'monthRevenue' => round($monthRevenue, 2),
            'profit' => round($monthRevenue - $monthExpenses, 2)
        ],
        'lowStockFeed' => array_values($lowStock),
        'upcomingVaccinations' => $upcomingVaccinations,
        'recentActivities' => $recentActivities,
        'pendingNotifications' => $pendingNotifications,
        'milkChart' => $milkChart,
        'breedStats' => $breedStats,
        'recentMilk' => $recentMilk
    ]);
}
