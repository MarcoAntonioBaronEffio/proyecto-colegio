🏫 Colegios (Schools) 

✅ 1.- Crear colegio

📝 Descripción

Permite al administrador del sistema registrar un colegio con sus datos institucionales, ubicación y medios de contacto. En el ejemplo, el colegio queda en estado SETUP y recibe el prefijo SJ para los nombres de usuario.

==========================================================================

🌐 Endpoints

🖥️ Local
POST -> http://localhost:3000/api/schools

☁️ Producción (Railway)
POST -> https://proyecto-colegio-production.up.railway.app/api/schools

==========================================================================

📋 Reglas de negocio

- El backend genera un usernamePrefix único a partir del nombre del colegio. Por ejemplo. para I.E. San Joaquín puede asignar SJ. Si ya existe, puede asignar SJ2-
- El nombre del colegio debe ser único. Si se proporcionan el RUC o el correo electrónico, tampoco deben estar registrados en otro colegio.
- El cliente envía la fecha de fundación en formato YYYY-MM-DD cuando la conoce
- El backend asigna el identificador, el estado inicial y las fechas de creación y actualización.
- En el estado inicial del ejemplo, las fechas de prueba, vencimiento de suscripción y fin del periodo de gracia aparecen como null.

==========================================================================

➡️ Petición (Request Body)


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

==========================================================================

⬅️ Respuesta exitosa (Response Body)

{
  "success": true,
  "message": "Colegio creado correctamente ✅",
  "data": {
    "id": "7ae851d3-6b7e-474a-94b9-e5ea936dc041",
    "name": "I.E. San Joaquín",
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
    "createdAt": "2026-12-22T22:48:38.419Z",
    "updatedAt": "2026-12-22T22:48:38.419Z",
    "usernamePrefix": "SJ"
  }
}

==========================================================================
==========================================================================

✅ 2.- Listar colegios

📝 Descripción

Permite al administrador del sistema consultar los colegios registrados. El listado muestra primero los colegios creados más recientemente.

🌐 Endpoints

🖥️ Local
GET http://localhost:3000/api/schools

☁️ Producción (Railway)
GET https://proyecto-colegio-production.up.railway.app/api/schools

==========================================================================

👥 Rol admitido

El controlador declara el rol SYSTEM_ADMINSTRATOR (administrador del sistema) mediante @Role

📋 Reglas de negocio

- La consulta incluye los colegios de todos los estados, incluso los que están en configuración o suspendidos
- El servicio ordena por fecha de creación en orden descendente (createdAt DESG). El orden depende de la fecha de registro, incluso si el colegio se actualizó después.
- El listado se devuelve completo, sin paginación
- Si no hay colegios registrados, la consulta es exitosa y devuelve data:[]

==========================================================================

➡️ Petición (Request Body)

En Postman, selecciona Boby → none. La consulta n requiere parámetros de ruta ni de consulta.

==========================================================================

⬅️ Respuesta exitosa (Response Body)
🟢 HTTP 200 - OK

{
    "success": true,
    "message": "Listado de colegios obtenido correctamente",
    "data": [
        {
            "id": "0c3cc3a7-f9d7-4cfb-8450-4017fd88d752",
            "name": "I.E. Trilce",
            "ruc": "20133456783",
            "address": "Av. Principal 123, Chiclayo",
            "phone": "987654324",
            "email": "contacto@trilce.edu.pe",
            "directorName": "Ahirton Guarniz Julca",
            "logoUrl": "https://example.com/logo.png",
            "coverImageUrl": "https://example.com/portada.png",
            "department": "Lambayeque",
            "province": "Chiclayo",
            "district": "Chiclayo",
            "institutionType": "PRIVATE",
            "levelsOffered": "PRIMARY_SECONDARY",
            "trialStartedAt": null,
            "subscriptionExpiresAt": null,
            "gracePeriodEndsAt": null,
            "status": "SETUP",
            "foundationDate": "2000-03-15",
            "createdAt": "2026-12-23T01:15:55.468Z",
            "updatedAt": "2026-12-23T01:15:55.468Z",
            "usernamePrefix": "TR"
        },
        {
            "id": "7ae851d3-6b7e-474a-94b9-e5ea936dc041",
            "name": "I.E. San Joaquín",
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
            "createdAt": "2026-12-22T22:48:38.419Z",
            "updatedAt": "2026-12-22T22:48:38.419Z",
            "usernamePrefix": "SJ"
        }
    ]
}


🫙 Sin colegios registrados

- Ejemplo según el comportamiento de findAll(). El cliente puede mostrar «Aún no hay colegios registrados» cuando el arreglo está vacío.

{
  "success": true,
  "message": "Listado de colegios obtenido correctamente",
  "data": []
}








