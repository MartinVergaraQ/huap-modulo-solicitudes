<?php

class Solicitud
{
    private PDO $conn;

    public function __construct(PDO $conn)
    {
        $this->conn = $conn;
    }

    public function create(array $data): int
    {
        $sql = "INSERT INTO solicitudes 
                (nombre_completo, rut, correo, tipo_solicitud, descripcion, estado)
                VALUES 
                (:nombre_completo, :rut, :correo, :tipo_solicitud, :descripcion, :estado)";

        $stmt = $this->conn->prepare($sql);
        $stmt->execute([
            ':nombre_completo' => $data['nombre_completo'],
            ':rut' => $data['rut'],
            ':correo' => $data['correo'],
            ':tipo_solicitud' => $data['tipo_solicitud'],
            ':descripcion' => $data['descripcion'],
            ':estado' => $data['estado'] ?? 'PENDIENTE',
        ]);

        return (int) $this->conn->lastInsertId();
    }

    public function findAll(?string $estado, int $limit, int $offset): array
    {
        $sql = "SELECT id, nombre_completo, rut, correo, tipo_solicitud, descripcion, estado, fecha_creacion
                FROM solicitudes";

        $params = [];

        if ($estado !== null) {
            $sql .= " WHERE estado = :estado";
            $params[':estado'] = $estado;
        }

        $sql .= " ORDER BY fecha_creacion DESC LIMIT :limit OFFSET :offset";

        $stmt = $this->conn->prepare($sql);

        if ($estado !== null) {
            $stmt->bindValue(':estado', $estado, PDO::PARAM_STR);
        }

        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);

        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function existsById(int $id): bool
    {
        $sql = "SELECT id FROM solicitudes WHERE id = :id LIMIT 1";
        $stmt = $this->conn->prepare($sql);
        $stmt->execute([':id' => $id]);

        return (bool) $stmt->fetch();
    }

    public function updateEstado(int $id, string $estado): bool
    {
        $sql = "UPDATE solicitudes SET estado = :estado WHERE id = :id";
        $stmt = $this->conn->prepare($sql);

        return $stmt->execute([
            ':estado' => $estado,
            ':id' => $id
        ]);
    }

    public function findById(int $id): ?array
    {
        $sql = "SELECT id, nombre_completo, rut, correo, tipo_solicitud, descripcion, estado, fecha_creacion
                FROM solicitudes
                WHERE id = :id
                LIMIT 1";

        $stmt = $this->conn->prepare($sql);
        $stmt->execute([':id' => $id]);

        $result = $stmt->fetch();

        return $result ?: null;
    }
}