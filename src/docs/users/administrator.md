🛡️ Administradores de colegios (ADMINISTRATOR)

✅ 1.- Registrar administrador
📝 Descripción

Crea una cuenta de usuario con el rol ADMINISTRATOR y su perfil de administrador. El colegio al que pertenece la nueva cuenta depende de quién realiza el registro.


==========================================================================

🌐 Endpoints

🖥️ Local
POST http://localhost:3000/api/auth/register/administrator

☁️ Producción (Railway) 
POST https://proyecto-colegio-production.up.railway.app/api/auth/register/administrator


==========================================================================

👥 Roles admitidos

SYSTEM_ADMINISTRATOR : Incluye el schoolId del colegio seleccionado
ADMINISTRATOR: Omite schoolId, el administrador autenticado obtiene el schoolId de su req.user.schoolId

==========================================================================

🔑 Autenticación y cabeceras

El endpoint requiere el token del usuario que realiza el registro. 

==========================================================================

📋 Reglas de negocio

- El backend asigna el rol ADMINISTRATOR y comprurba que el colegio exista.
- Si un administrador de colegio envía un schoolId distinto al de su JWT, el controlador rechaza la petición con 403 Forbidden antes de llamar al servicio. Si coincide, el controlador igualmente usa el ID del JWT.
- El backend genera el nombre de usuario con el prefijo del colegio y seis digitos. Por ejemplo, la I.E. San Joaquín utiliza el prefijo SJ.
- El backend genera la contraseña inicial y guarda su hash con bcrypt. El cliente omite username, password y roleId en la petición.
- La cuenta y el perfil se guardan en una misma transacción. Si falla el guardado del perfil, se revierte la creación de la cuenta.
- La combinación de documentType y documentNumber debe ser única entre los perfiles de administrador.

==========================================================================

👑 Caso 1. El administrador del sistema selecciona un colegio

El administrador del sistema selecciona la I.E. San Joaquín. El cliente incluye su identificador en el cuerpo de la petición.

➡️ Petición

{
    "firstName": "Carlos Alberto",
    "lastName": "Pérez García",
    "phone": "987654321",
    "documentType": "DNI",
    "documentNumber": "45678912",
 ⭐️ "schoolId": "7ae851d3-6b7e-474a-94b9-e5ea936dc041"
}


⬅️ Respuesta 201 Created

{
    "success": true,
    "message": "Administrador registrado con éxito",
    "data": {
        "user": {
            "id": "1121e421-682c-48b6-a2cf-2618fc91ac2c",
            "username": "SJ-994262",
            "firstName": "Carlos Alberto",
            "lastName": "Pérez García",
            "role": {
                "id": "16a24e13-0f90-4ba2-9a6b-c8defa0b1130"
            },
            "phone": "987654321",
            "address": null,
            "avatarUrl": null,
            "status": "ACTIVE",
            "createdAt": "2026-12-24T00:38:56.159Z",
            "updatedAt": "2026-12-24T00:38:56.159Z",
            "school": {
                "id": "7ae851d3-6b7e-474a-94b9-e5ea936dc041"
            }
        },
        "credentials": {
            "username": "SJ-994262",
            "password": "O9369A"
        }
    }
}


==========================================================================

🛡️ Caso 2. Un administrador registra a otro en su propio colegio

Carlos inicia sesión como ADMINISTRATOR y registra a María. El cliente omite schoolId porque el JWT de Carlos ya identifica a la I.E. San Joaquín.

Petición

{
    "firstName": "José Luis",
    "lastName": "Cubas Barboza",
    "phone": "987654323",
    "documentType": "DNI",
    "documentNumber": "45678914"
}

Respuesta 

{
    "success": true,
    "message": "Administrador registrado con éxito",
    "data": {
        "user": {
            "id": "dea3d522-01b4-47dc-b1c2-76a84e84e403",
            "username": "SJ-657982",
            "firstName": "José Luis",
            "lastName": "Cubas Barboza",
            "role": {
                "id": "16a24e13-0f90-4ba2-9a6b-c8defa0b1130"
            },
            "phone": "987654323",
            "address": null,
            "avatarUrl": null,
            "status": "ACTIVE",
            "createdAt": "2026-12-24T00:54:18.687Z",
            "updatedAt": "2026-12-24T00:54:18.687Z",
            "school": {
                "id": "7ae851d3-6b7e-474a-94b9-e5ea936dc041"
            }
        },
        "credentials": {
            "username": "SJ-657982",
            "password": "X8190I"
        }
    }
}

==========================================================================

En ambas respuestas, data.user.school.id identifica al mismo colegio. El backend entrega la contraseña inicial en data.credentials.password únicamente durante el registro y excluye passwordHash. Los ejemplos ocultan las contraseñas reales.





































