# Prueba Técnica HUAP – Módulo de Solicitudes

Este proyecto fue desarrollado como parte de la prueba técnica para el proceso de selección del cargo de Desarrollador Full Stack.

La solución consiste en un módulo de solicitudes con backend en **PHP 8.2+**, base de datos **MySQL** y frontend en **React + TypeScript**, cumpliendo con los requerimientos solicitados en el enunciado.

## ¿Qué permite hacer?

El sistema permite:

- Crear solicitudes
- Listar solicitudes
- Filtrar solicitudes por estado
- Cambiar el estado de una solicitud

Además, se implementó la regla de negocio solicitada:

- Si el tipo de solicitud es `PERMISO`, la descripción debe tener al menos **20 caracteres**
- Esta validación está resuelta en el **backend**

---

## Tecnologías utilizadas

### Backend
- PHP 8.2+
- MySQL
- PDO
- API REST
- JSON

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

---

## Estructura del proyecto

```bash
prueba-tecnica-huap-solicitudes/
├── backend/
│   ├── api/
│   │   └── solicitudes.php
│   ├── config/
│   │   └── database.php
│   └── index.php
├── database/
│   └── schema.sql
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.ts
└── README.md
Requisitos previos

Para ejecutar el proyecto en local necesitas:

PHP 8.2 o superior
MySQL
Node.js y npm
XAMPP o un entorno similar
Git
Base de datos

El script SQL está en:

database/schema.sql

Ese archivo crea la base de datos huap_solicitudes y la tabla solicitudes.

Configuración del backend

La conexión a base de datos se configura en:

backend/config/database.php

Ejemplo:

private string $host = '127.0.0.1';
private string $dbName = 'huap_solicitudes';
private string $username = 'root';
private string $password = '';
private string $charset = 'utf8mb4';
Cómo levantar el backend

En mi caso el proyecto fue ejecutado con XAMPP, dejando la carpeta dentro de:

C:\xampp\htdocs\prueba-tecnica-huap-solicitudes

Luego se deben iniciar los servicios de:

Apache
MySQL

La URL base del backend queda así:

http://localhost/prueba-tecnica-huap-solicitudes/backend/api/solicitudes.php
Endpoints disponibles
Crear solicitud

POST

http://localhost/prueba-tecnica-huap-solicitudes/backend/api/solicitudes.php

Body de ejemplo:

{
  "nombre_completo": "Martin Vergara Quiroz",
  "rut": "12.345.678-9",
  "correo": "martin@test.com",
  "tipo_solicitud": "SOPORTE",
  "descripcion": "Necesito ayuda con acceso al sistema"
}
Listar solicitudes

GET

http://localhost/prueba-tecnica-huap-solicitudes/backend/api/solicitudes.php

Se puede usar filtro por estado y paginación con limit y offset.

Ejemplo:

http://localhost/prueba-tecnica-huap-solicitudes/backend/api/solicitudes.php?estado=APROBADA&limit=5&offset=0
Cambiar estado de una solicitud

PATCH

Ejemplo:

http://localhost/prueba-tecnica-huap-solicitudes/backend/api/solicitudes.php/4/estado

Body:

{
  "estado": "APROBADA"
}
Valores permitidos
Estado
PENDIENTE
APROBADA
RECHAZADA
Tipo de solicitud
ACCESO
SOPORTE
PERMISO
Validaciones implementadas

En backend se implementaron validaciones para:

Campos obligatorios
Formato de correo
Tipo de solicitud válido
Estado válido
Regla de negocio para solicitudes de tipo PERMISO
ID válido en actualización de estado
Manejo de errores y respuestas JSON consistentes

También se utilizó:

PDO
consultas preparadas
manejo de errores con respuestas claras
Cómo levantar el frontend

Desde la carpeta frontend:

cd frontend
npm install
npm run dev

El frontend se levanta normalmente en:

http://localhost:5173
Configuración del frontend

La URL base del backend está definida en:

frontend/src/utils/constants.ts

Actualmente está configurada así:

export const API_BASE_URL = 'http://localhost/prueba-tecnica-huap-solicitudes/backend/api/solicitudes.php';
Qué incluye la interfaz

La interfaz permite:

Crear solicitudes desde formulario
Ver solicitudes en tabla
Filtrar por estado
Cambiar estado directamente desde la tabla
Mostrar mensajes de éxito y error
Tener una presentación más clara usando Tailwind CSS
Casos probados

Se probaron manualmente los siguientes casos:

Crear solicitud válida
Crear solicitud con correo inválido
Crear solicitud con tipo inválido
Crear solicitud tipo PERMISO con descripción menor a 20 caracteres
Listar todas las solicitudes
Filtrar por estado
Listar con limit y offset
Cambiar estado correctamente
Cambiar estado con ID inexistente
Cambiar estado con estado inválido
Comentario final

Intenté resolver la prueba con una estructura simple, clara y mantenible, priorizando que el flujo completo funcionara correctamente tanto en backend como en frontend, y respetando los requerimientos del enunciado.

Autor
Martín Ignacio Vergara Quiroz