✅ CREAR COLEGIO

POST -> http://localhost:3000/api/schools
POST -> https://proyecto-colegio-production.up.railway.app/api/schools

➡️ petición


{
  "name": "I.E. San Joaquín",
  "code": "SANJOAQUIN",
  "ruc": "20123456789",
  "address": "Av. Principal 123, Tumán",
  "phone": "987654321",
  "email": "contacto@sanjoaquin.edu.pe",
  "directorName": "Carlos Alberto Pérez",
  "logoUrl": "https://example.com/logo.png",
  "coverImageUrl": "https://example.com/portada.png",
  "department": "Lambayeque",
  "province": "Chiclayo",
  "district": "Tumán",
  "institutionType": "PRIVATE",
  "levelsOffered": "PRIMARY_SECONDARY",
  "foundationDate": "2005-03-15"
}


⬅️ respuesta

{
    "success": true,
    "message": "Colegio creado correctamente ✅",
    "data": {
        "id": "6e2ea0ef-596c-47ce-9bab-b93f1e2f56ec",
        "name": "I.E. San Joaquín",
        "code": "SANJOAQUIN",
        "ruc": "20123456789",
        "address": "Av. Principal 123, Tumán",
        "phone": "987654321",
        "email": "contacto@sanjoaquin.edu.pe",
        "directorName": "Carlos Alberto Pérez",
        "logoUrl": "https://example.com/logo.png",
        "coverImageUrl": "https://example.com/portada.png",
        "department": "Lambayeque",
        "province": "Chiclayo",
        "district": "Tumán",
        "institutionType": "PRIVATE",
        "levelsOffered": "PRIMARY_SECONDARY",
        "trialStartedAt": null,
        "subscriptionExpiresAt": null,
        "gracePeriodEndsAt": null,
        "status": "SETUP",
        "foundationDate": "2005-03-15",
        "createdAt": "2026-11-20T17:34:18.442Z",
        "updatedAt": "2026-11-20T17:34:18.442Z",
        "usernamePrefix": "SJ"
    }
}