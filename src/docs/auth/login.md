🔐 Autenticación (Auth)

✅ 1.- Iniciar sesión

📝 Descripción: Permite autenticar a los usuarios del sistema escolar mediante su nombre de usuario y contraseña.

Si las credenciales son correctas, el backend genera un token de acceso (JWT) y devuelve la información del usuario autenticado.

==========================================================================

🌐 Endpoints

🖥️ Local
POST -> http://localhost:3000/api/auth/login

☁️ Producción (Railway)
POST -> https://proyecto-colegio-production.up.railway.app/api/auth/login


==========================================================================

📋 Reglas de negocio

- El endpoint es público (@Public)
- No requiere un token JWT previo
- Está disponible para todos los roles del sistema
- El username y la contraseña son obligatorios
- El username debe tener entre 4 y 30 caracteres
- El username se convierte automáticamente a mayúsculas
- Se eliminan los espacios al inicio y al final del username
- La contraseña debe tener exactamente 6 caracteres
- La contraseña distingue entre mayúsculas y minúsculas y minúsculas
- La contraseña se verifica mediante bcrypt.compare()
- Si las credenciales son correctas, se genera un token JWT
- El campo passwordHash se excluye de la respuesta

==========================================================================

👥 Roles admintidos

- SYSTEM_ADMINISTRATOR | Administrador del sistema
- ADMINISTRATOR        | Administrador del colegio
- TEACHER              | Docente
- STUDENT              | Estudiante
- GUARDIAN             | Apoderado

==========================================================================

➡️ Petición (Request Body)

{
    "username": "systemadmin01",
    "password": "12345678"
}

Descripción de los campos

username | string | Nombre de usuario generado por el backend
password | string | Contraseña del usuario

==========================================================================

⬅️ Respuesta exitosa (Response Body)
🟢 HTTP 200 - OK

{
    "success": true,
    "message": "Inicio de sesión exitoso",
    "data": {
        "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI3MTk0MGM3ZS1lZTc5LTQ5MzMtYTViYS00ZmY5OWJmNGM5OWMiLCJ1c2VybmFtZSI6IlNZUy00MDk3ODYiLCJyb2xlSWQiOiI3YWQ5ODAwZi1mNWY0LTQyYWYtYWU3NC01OWJlZWE2YmNmZWEiLCJyb2xlTmFtZSI6IlNZU1RFTV9BRE1JTklTVFJBVE9SIiwiaWF0IjoxNzk3OTM0NzE5LCJleHAiOjE3OTgwMjExMTl9.gTEurlxwCv6O9H_xvibUZrxK03vMYrxArG8xM-j6A6g",
        "user": {
            "id": "71940c7e-ee79-4933-a5ba-4ff99bf4c99c",
            "username": "SYS-409786",
            "roleId": "7ad9800f-f5f4-42af-ae74-59beea6bcfea",
            "roleName": "SYSTEM_ADMINISTRATOR"
        }
    }
}


Estructura de la respuesta

success | boolean | Resultado de la operación
message | string  | Mensaje descriptivo
data    | object  | Resultado de la autenticación
data.accessToken | string | Token de acceso JWT
data.user | object | Información del usuario autenticado
data.user.id | string | Identificador único del usuario (UUID)
data.user.username | string | Nombre del usuario
data.user.roleId | string | Identificador único del rol (UUID)
data.user.roleName | string | Nombre del rol asignado

- El accessToken permite acceder a los endpoints protegidos
- El cliente debe almacenar el token de forma segura
- La contraseña y su hash se excluyen de la respuesta

==========================================================================

🔑 Uso del token JWT

El cliente debe enviar el token de acceso en la cabecera Authorization de las peticiones a los endpoints protegidos.

Authorization: Bearer<JWT>


==========================================================================

 ❌ Respuestas de error

 🔴 HTTP 400 - Bad Request

 Se produce cuando los datos enviados no cumplen las reglas de validación establecidas en LoginDto.

 Ejemplo: Contraseña con menos de 6 caracteres

 ➡️ Petición (Request Body)
  
    {
        "username": "SYS-123456",
        "password": "ABC"
    }

⬅️ Respuesta (Response Body)

    {
        "message": [
            "La contraseña debe tener exactamente 6 caracteres."
        ],
        "error": "Bad Request",
        "statusCode": 400
    }


==========================================================================

🔴 HTTP 401 - Unathorized

Se produce cuando las credenciales ingresadas son incorrectas

Ejemplo: Contraseña incorrecta

➡️ Petición (Request Body)

    {
        "username": "SYS-123456",
        "password": "A1234C"
    }

⬅️ Respuesta (Response Body)

    {
        "message": "Credenciales inválidas",
        "error": "Unauthorized",
        "statusCode": 401
    }

- Se utiliza un mensaje genérico para evitar revelar si el nombre de usuario o la contraseña son incorrectos.

==========================================================================

🚦 Códigos de respuesta previstos

🟢 200 | OK | Inicio de sesión exitoso
🔴 400 | Bad Request | Datos incompletos o inválidos
🔴 401 | Unauthorized | Credenciales inválidas
🔴 500 | Internal Server Error | Error interno del servidor

==========================================================================

⚠️ Pendiente de implementación

- Restringir el acceso a usuarios suspendidos
- Restringir el acceso a usuarios de colegios suspendidos
- Controlar el acceso de usuarios con tokens JWT emitidos antes de una suspensión





