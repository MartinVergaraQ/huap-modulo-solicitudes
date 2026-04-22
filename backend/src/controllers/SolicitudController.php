<?php

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../models/Solicitud.php';

class SolicitudController
{
    private Solicitud $solicitudModel;
    private array $estadosPermitidos = ['PENDIENTE', 'APROBADA', 'RECHAZADA'];
    private array $tiposPermitidos = ['ACCESO', 'SOPORTE', 'PERMISO'];

    public function __construct(PDO $conn)
    {
        $this->solicitudModel = new Solicitud($conn);
    }

    public function create(): void
    {
        $data = getJsonInput();

        $requiredFields = [
            'nombre_completo',
            'rut',
            'correo',
            'tipo_solicitud',
            'descripcion'
        ];

        foreach ($requiredFields as $field) {
            if (!isset($data[$field]) || trim((string)$data[$field]) === '') {
                jsonResponse(422, [
                    'success' => false,
                    'message' => "El campo {$field} es obligatorio"
                ]);
            }
        }

        $tipoSolicitud = strtoupper(trim($data['tipo_solicitud']));
        $descripcion = trim($data['descripcion']);

        if (!in_array($tipoSolicitud, $this->tiposPermitidos, true)) {
            jsonResponse(422, [
                'success' => false,
                'message' => 'tipo_solicitud no válido'
            ]);
        }

        if ($tipoSolicitud === 'PERMISO' && mb_strlen($descripcion) < 20) {
            jsonResponse(422, [
                'success' => false,
                'message' => 'La descripción debe tener al menos 20 caracteres para solicitudes de tipo PERMISO'
            ]);
        }

        if (!filter_var($data['correo'], FILTER_VALIDATE_EMAIL)) {
            jsonResponse(422, [
                'success' => false,
                'message' => 'Correo no válido'
            ]);
        }

        $payload = [
            'nombre_completo' => trim($data['nombre_completo']),
            'rut' => trim($data['rut']),
            'correo' => trim($data['correo']),
            'tipo_solicitud' => $tipoSolicitud,
            'descripcion' => $descripcion,
            'estado' => 'PENDIENTE'
        ];

        try {
            $id = $this->solicitudModel->create($payload);
            $solicitud = $this->solicitudModel->findById($id);

            jsonResponse(201, [
                'success' => true,
                'message' => 'Solicitud creada correctamente',
                'data' => $solicitud
            ]);
        } catch (Throwable $e) {
            jsonResponse(500, [
                'success' => false,
                'message' => 'Error al crear la solicitud'
            ]);
        }
    }

    public function list(): void
    {
        $estado = isset($_GET['estado']) ? strtoupper(trim($_GET['estado'])) : null;
        $limit = isset($_GET['limit']) ? (int) $_GET['limit'] : 10;
        $offset = isset($_GET['offset']) ? (int) $_GET['offset'] : 0;

        if ($estado !== null && !in_array($estado, $this->estadosPermitidos, true)) {
            jsonResponse(422, [
                'success' => false,
                'message' => 'Estado no válido'
            ]);
        }

        if ($limit <= 0) {
            $limit = 10;
        }

        if ($offset < 0) {
            $offset = 0;
        }

        try {
            $solicitudes = $this->solicitudModel->findAll($estado, $limit, $offset);

            jsonResponse(200, [
                'success' => true,
                'data' => $solicitudes,
                'pagination' => [
                    'limit' => $limit,
                    'offset' => $offset
                ]
            ]);
        } catch (Throwable $e) {
            jsonResponse(500, [
                'success' => false,
                'message' => 'Error al listar solicitudes'
            ]);
        }
    }

    public function updateEstado(int $id): void
    {
        $data = getJsonInput();

        if (!isset($data['estado']) || trim((string)$data['estado']) === '') {
            jsonResponse(422, [
                'success' => false,
                'message' => 'El campo estado es obligatorio'
            ]);
        }

        $estado = strtoupper(trim($data['estado']));

        if (!in_array($estado, $this->estadosPermitidos, true)) {
            jsonResponse(422, [
                'success' => false,
                'message' => 'Estado no válido'
            ]);
        }

        try {
            if (!$this->solicitudModel->existsById($id)) {
                jsonResponse(404, [
                    'success' => false,
                    'message' => 'Solicitud no encontrada'
                ]);
            }

            $this->solicitudModel->updateEstado($id, $estado);
            $solicitud = $this->solicitudModel->findById($id);

            jsonResponse(200, [
                'success' => true,
                'message' => 'Estado actualizado correctamente',
                'data' => $solicitud
            ]);
        } catch (Throwable $e) {
            jsonResponse(500, [
                'success' => false,
                'message' => 'Error al actualizar estado'
            ]);
        }
    }
}