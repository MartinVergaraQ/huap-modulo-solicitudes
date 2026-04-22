<?php

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/src/helpers/response.php';
require_once __DIR__ . '/src/controllers/SolicitudController.php';

try {
    $database = new Database();
    $conn = $database->connect();
    $controller = new SolicitudController($conn);

    $method = $_SERVER['REQUEST_METHOD'];
    $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

    $basePath = '/backend';
    if (str_starts_with($uri, $basePath)) {
        $uri = substr($uri, strlen($basePath));
    }

    if ($method === 'POST' && $uri === '/api/solicitudes') {
        $controller->create();
    }

    if ($method === 'GET' && $uri === '/api/solicitudes') {
        $controller->list();
    }

    if ($method === 'PATCH' && preg_match('#^/api/solicitudes/(\d+)/estado$#', $uri, $matches)) {
        $id = (int) $matches[1];
        $controller->updateEstado($id);
    }

    jsonResponse(404, [
        'success' => false,
        'message' => 'Ruta no encontrada'
    ]);
} catch (Throwable $e) {
    jsonResponse(500, [
        'success' => false,
        'message' => 'Error interno del servidor'
    ]);
}