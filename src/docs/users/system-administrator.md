👨‍💼 Rol: System Administrator:


✅ 1.- Registrar administrador del sistema
📝 Descripción: Permite registrar un usuario con el rol SYSTEM_ADMINISTRATOR, encargado de administrar la plataforma y los colegios registrados en el sistema.

El backend genera autamáticamente el nombre del usuario y la contraseña inicial.

==========================================================================

🌐 Endpoints

🖥️ Local
POST -> http://localhost:3000/api/auth/register/system-administrator

☁️ Producción (Railway)
POST  -> https://proyecto-colegio-production.up.railway.app/api/auth/register/system-administrator

==========================================================================

📋 Reglas de negocio

- El backend asigna automáticamente el rol SYSTEM_ADMINISTRATOR
- El usuario no pertenece a ningún colegio
- El username se genera automáticamente con el formato SYS-######
- La contraseña inicial se genera con el formato LNNNNL
- La contraseña se almacena mediante un hash generado con bcrypt
- El usuario se registra con el estado ACTIVE
- Las credenciales iniciales se devuelven únicamente durante el registro
- El campo passwordHash se excluye de la respuesta


==========================================================================


➡️ Petición (Request Body):

{
  "firstName": "Marco Antonio",
  "lastName": "Barón Effio",
  "documentType": "DNI",
  "documentNumber": "74432504"
}

Descripción de los campos

firstName | string | Nombre del usuario
lastName | string | Apellidos del usuario
documentType | string | Tipo de documento de identidad
documentNumber | string | Número de documento de identidad

==========================================================================

⬅️ Respuesta exitosa (Response Body)
🟢 HTTP 201 - Created

{
    "success": true,
    "message": "System Administrator registrado con éxito",
    "data": {
        "user": {
            "id": "71940c7e-ee79-4933-a5ba-4ff99bf4c99c",
            "username": "SYS-409786",
            "firstName": "Marco Antonio",
            "lastName": "Barón Effio",
            "role": {
                "id": "7ad9800f-f5f4-42af-ae74-59beea6bcfea"
            },
            "phone": null,
            "address": null,
            "avatarUrl": null,
            "status": "ACTIVE",
            "createdAt": "2026-12-22T07:39:19.179Z",
            "updatedAt": "2026-12-22T07:39:19.179Z"
        },
        "credentials": {
            "username": "SYS-409786" | Daniel: "SYS-219646",
            "password": "K1162D"     | Daniel: "Y8534F"
        }
    }
}

Estructura de la respuesta

success | boolean | Resultado de la operación
message | string  | Mensaje descriptivo
data    | object  | Resultado del registro
data.user | object | Información pública del usuario
data.credentials | object | Credenciales iniciales
data.credentials.username | string | Username generado
data.credentials.password | string | Contraseña inicial en texto plano

- Las credenciales iniciales se devuelven una sola vez
- Deben almacenarse de forma segura antes de descartar la respuesta

==========================================================================


🚦 Códigos de respuesta previstos

🟢 201 | Created | Usuario registrado correctamente
🔴 400 | Bad Request | Datos incompletos o inválidos
🔴 401 | Unauthorized | Token ausente, inválido o expirado
🔴 403 | Forbidden | Usuario sin permisos suficientes
🔴 409 | Conflict | Documento previamente registrado
🔴 500 | Internal Server Error | Error interno del servidor

- Los códigos 401 y 403 aplicarán cuando el endpoint esté protegido






















