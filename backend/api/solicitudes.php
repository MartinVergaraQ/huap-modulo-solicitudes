<?php
declare(strict_types=1);

header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PATCH, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../config/database.php';

const ESTADOS_PERMITIDOS = ['PENDIENTE', 'APROBADA', 'RECHAZADA'];
const TIPOS_SOLICITUD_PERMITIDOS = ['ACCESO', 'SOPORTE', 'PERMISO'];

function jsonResponse(int $statusCode, array $data): void
{
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody(): array
{
    $raw = file_get_contents('php://input');

    if ($raw === false) {
        jsonResponse(400, [
            'success' => false,
            'message' => 'No se pudo leer el cuerpo de la solicitud'
        ]);
    }

    if (trim($raw) === '') {
        return [];
    }

    $data = json_decode($raw, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        jsonResponse(400, [
            'success' => false,
            'message' => 'JSON inválido'
        ]);
    }

    return is_array($data) ? $data : [];
}

function validarEstado(?string $estado): bool
{
    return in_array($estado, ESTADOS_PERMITIDOS, true);
}

function validarTipoSolicitud(?string $tipo): bool
{
    return in_array($tipo, TIPOS_SOLICITUD_PERMITIDOS, true);
}

// Ajusta la ruta para el entorno local en XAMPP.
function extraerPath(): string
{
    $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

    $basePath = '/prueba-tecnica-huap-solicitudes/backend';
    if (str_starts_with($uri, $basePath)) {
        $uri = substr($uri, strlen($basePath));
    }

    $uri = str_replace('/api/solicitudes.php', '/api/solicitudes', $uri);

    return $uri ?: '/';
}

function crearSolicitud(PDO $pdo): void
{
    $data = getJsonBody();

    $nombreCompleto = trim((string)($data['nombre_completo'] ?? ''));
    $rut = trim((string)($data['rut'] ?? ''));
    $correo = trim((string)($data['correo'] ?? ''));
    $tipoSolicitud = strtoupper(trim((string)($data['tipo_solicitud'] ?? '')));
    $descripcion = trim((string)($data['descripcion'] ?? ''));

    if (
        $nombreCompleto === '' ||
        $rut === '' ||
        $correo === '' ||
        $tipoSolicitud === '' ||
        $descripcion === ''
    ) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'Todos los campos son obligatorios'
        ]);
    }

    if (mb_strlen($nombreCompleto) > 150) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'El nombre completo no puede superar los 150 caracteres'
        ]);
    }

    if (mb_strlen($rut) > 20) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'El RUT no puede superar los 20 caracteres'
        ]);
    }

    if (mb_strlen($correo) > 150) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'El correo no puede superar los 150 caracteres'
        ]);
    }

    if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'Correo inválido'
        ]);
    }

    if (!validarTipoSolicitud($tipoSolicitud)) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'Tipo de solicitud inválido'
        ]);
    }

    // Regla de negocio del enunciado:
    // si la solicitud es de tipo PERMISO, la descripción debe tener al menos 20 caracteres.
    if ($tipoSolicitud === 'PERMISO' && mb_strlen($descripcion) < 20) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'Si el tipo de solicitud es PERMISO, la descripción debe tener al menos 20 caracteres'
        ]);
    }

    $sql = "INSERT INTO solicitudes (
                nombre_completo,
                rut,
                correo,
                tipo_solicitud,
                descripcion
            ) VALUES (
                :nombre_completo,
                :rut,
                :correo,
                :tipo_solicitud,
                :descripcion
            )";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':nombre_completo' => $nombreCompleto,
        ':rut' => $rut,
        ':correo' => $correo,
        ':tipo_solicitud' => $tipoSolicitud,
        ':descripcion' => $descripcion
    ]);

    $id = (int) $pdo->lastInsertId();

    $stmt = $pdo->prepare("SELECT * FROM solicitudes WHERE id = :id");
    $stmt->execute([':id' => $id]);
    $solicitud = $stmt->fetch();

    jsonResponse(201, [
        'success' => true,
        'message' => 'Solicitud creada correctamente',
        'data' => $solicitud
    ]);
}

function listarSolicitudes(PDO $pdo): void
{
    $estado = isset($_GET['estado']) ? strtoupper(trim((string)$_GET['estado'])) : null;
    $limit = isset($_GET['limit']) ? (int) $_GET['limit'] : 10;
    $offset = isset($_GET['offset']) ? (int) $_GET['offset'] : 0;

    if ($estado !== null && $estado !== '' && !validarEstado($estado)) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'Estado inválido'
        ]);
    }

    if ($limit <= 0) {
        $limit = 10;
    }

    if ($limit > 100) {
        $limit = 100;
    }

    if ($offset < 0) {
        $offset = 0;
    }

    if ($estado !== null && $estado !== '') {
        $countStmt = $pdo->prepare("SELECT COUNT(*) AS total FROM solicitudes WHERE estado = :estado");
        $countStmt->execute([':estado' => $estado]);

        $sql = "SELECT * 
                FROM solicitudes
                WHERE estado = :estado
                ORDER BY fecha_creacion DESC, id DESC
                LIMIT :limit OFFSET :offset";

        $stmt = $pdo->prepare($sql);
        $stmt->bindValue(':estado', $estado, PDO::PARAM_STR);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
    } else {
        $countStmt = $pdo->query("SELECT COUNT(*) AS total FROM solicitudes");

        $sql = "SELECT * 
                FROM solicitudes
                ORDER BY fecha_creacion DESC, id DESC
                LIMIT :limit OFFSET :offset";

        $stmt = $pdo->prepare($sql);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
    }

    $total = (int) $countStmt->fetch()['total'];
    $items = $stmt->fetchAll();

    jsonResponse(200, [
        'success' => true,
        'data' => $items,
        'pagination' => [
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset
        ]
    ]);
}

function cambiarEstadoSolicitud(PDO $pdo, int $id): void
{
    if ($id <= 0) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'ID inválido'
        ]);
    }

    $data = getJsonBody();
    $estado = strtoupper(trim((string)($data['estado'] ?? '')));

    if (!validarEstado($estado)) {
        jsonResponse(422, [
            'success' => false,
            'message' => 'Estado inválido'
        ]);
    }

    $checkStmt = $pdo->prepare("SELECT id FROM solicitudes WHERE id = :id");
    $checkStmt->execute([':id' => $id]);

    if (!$checkStmt->fetch()) {
        jsonResponse(404, [
            'success' => false,
            'message' => 'Solicitud no encontrada'
        ]);
    }

    $updateStmt = $pdo->prepare("UPDATE solicitudes SET estado = :estado WHERE id = :id");
    $updateStmt->execute([
        ':estado' => $estado,
        ':id' => $id
    ]);

    $stmt = $pdo->prepare("SELECT * FROM solicitudes WHERE id = :id");
    $stmt->execute([':id' => $id]);
    $solicitud = $stmt->fetch();

    jsonResponse(200, [
        'success' => true,
        'message' => 'Estado actualizado correctamente',
        'data' => $solicitud
    ]);
}

try {
    $database = new Database();
    $pdo = $database->connect();

    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $path = extraerPath();

    if ($method === 'POST' && $path === '/api/solicitudes') {
        crearSolicitud($pdo);
    }

    if ($method === 'GET' && $path === '/api/solicitudes') {
        listarSolicitudes($pdo);
    }

    if ($method === 'PATCH' && preg_match('#^/api/solicitudes/(\d+)/estado$#', $path, $matches)) {
        cambiarEstadoSolicitud($pdo, (int) $matches[1]);
    }

    jsonResponse(404, [
        'success' => false,
        'message' => 'Ruta no encontrada'
    ]);
} catch (PDOException $e) {
    jsonResponse(500, [
        'success' => false,
        'message' => 'Error de base de datos',
    ]);
} catch (Throwable $e) {
    jsonResponse(500, [
        'success' => false,
        'message' => 'Error interno del servidor',
    ]);
}