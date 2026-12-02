✅ CREAR SYSTEM ADMINISTRATOR

POST -> http://localhost:3000/api/auth/register/system-administrator
POST -> https://proyecto-colegio-production.up.railway.app/api/auth/register/system-administrator


➡️ petición:


{
  "username": "systemadmin01",
  "password": "12345678",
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
        "id": "7fda0179-fae5-4ffe-854b-e63981a2ded0",
        "username": "systemadmin22",
        "firstName": "Marco Tony",
        "lastName": "Barón Effio",
        "role": {
            "id": "7e9ae337-1fca-4b6a-8ed5-30ee50a41c26"
        },
        "phone": null,
        "address": null,
        "avatarUrl": null,
        "status": "ACTIVE",
        "createdAt": "2026-08-30T22:47:01.145Z",
        "updatedAt": "2026-08-30T22:47:01.145Z"
    }
}