👨‍💼 Rol: System Administrator:


✅ 1.- Registrar administrador del sistema

🖥️ POST Local -> http://localhost:3000/api/auth/register/system-administrator
☁️ POST Nube  -> https://proyecto-colegio-production.up.railway.app/api/auth/register/system-administrator


➡️ petición:

{
  "firstName": "Marco Antonio",
  "lastName": "Barón Effio",
  "documentType": "DNI",
  "documentNumber": "74432504"
}

⬅️ respuesta:

{
    "success": true,
    "message": "System Administrator registrado con éxito",
    "data": {
        "user": {
            "id": "ff0f6a59-bc2b-4e24-8506-f840b650744b",
            "username": "SYS-533899",
            "firstName": "Marco Antonio",
            "lastName": "Barón Effio",
            "role": {
                "id": "7ad9800f-f5f4-42af-ae74-59beea6bcfea"
            },
            "phone": null,
            "address": null,
            "avatarUrl": null,
            "status": "ACTIVE",
            "createdAt": "2026-12-22T07:28:32.091Z",
            "updatedAt": "2026-12-22T07:28:32.091Z"
        },
        "credentials": {
            "username": "SYS-533899",
            "password": "U8666U"
        }
    }
}