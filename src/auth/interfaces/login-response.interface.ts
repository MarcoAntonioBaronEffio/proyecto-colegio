// ✅ DOCUMENTADO 100%

// 🎭 ENUM DEL ROL
// 👉 Importamos RoleName para tipar correctamente el nombre del rol
// 👉 Esto evita utilizar un string genérico y limitar el valor a los roles definidos oficialmente en nuestro sistema  
import { RoleName } from "src/common/enums/user-role.enum"; 


// 📦 RESPUESTA DEL LOGIN
// 👉 Esta interface define la estructura del objeto que el backend devolverá cuando el usuario inicie sesión correctamente
// 
// 🧠 Una interface en TypeScript nos permite describir la estructura que debe tener un objeto
// 👉 En este caso, LoginResponse deberá contener:
//
// 🔹 accessToken -> JWT generado para el usuario autenticado
// 🔹 user        -> Información básica del usuario autenticado
//
// 📌 TypeScript utiliza tipado estructural
// 👉 Esto significa que un objeto será compatible con esta interface siempre que tenga las propiedades requeridas con los 
//    tipos correctos.
export interface LoginResponse{

    // 🔐 ACCESS TOKEN
    // 👉 Token JWT generado después de autenticar correctamente al usuario
    //
    // 👉 El cliente deberá enviarlo posteriormente para acceder a endpoints protegidos
    // 🔹 Normalmente se enviará mediante el header: Authorization: Bearer <accessToken>
    accessToken : string;

    // 👤 USUARIO AUTENTICADO
    // 👉 Contiene un resumen de la información del usuario necesaria para inicializar la sesión en el cliente
    // 🔒 No debemos incluir información sensible como: ❌ password , ❌ passwordHash, ❌ tokens internos, ❌ información privada innecesaria
    user: UserSummary;

}


// 👤 RESUMEN DEL USUARIO
// 👉 Esta interface define la información básica del usuario que será enviada al cliente después de iniciar sesión
// 👉 La separamos de LoginResponse porque representa un objeto independiente y puede reutilizarse si posteriormente necesitamos
//    devolver este mismo resumen en otros endpoints
//
// 🧠 UserSummary significa: "Resumen del usuario"
export interface UserSummary{ 

    // 🆔 ID DEL USUARIO
    // 👉 Identificador único del usuario autenticado
    // 👉 En nuestro sistema utilizamos string porque el identificador del usuario tiene este tipo
    id: string; 

    // 👤 USERNAME
    // 👉 Nombre de usuario del usuario autenticado
    // 👉 Este valor proviene de la información del usuario que fue recuperada durante el proceso de autenticación
    username: string; 

    // --------------------------------------------------------------------------------------------------------------------------------------------
    // ❌ ANTES: EMAIL
    // --------------------------------------------------------------------------------------------------------------------------------------------

    // 📧 EMAIL
    // 👉 Correo electrónico del usuario autenticado
    // 👉 Este valor provenía de la información del usuario que fue recuperada durante el proceso de autenticación
    // email: string; 

    // 🆔 ID DEL ROL
    // 👉 Identificador único del rol asignado al usuario
    // 👉 Nos permite relacionar al usuario con su rol dentro del sistema
    roleId : string; 

    // 🎭 NOMBRE DEL ROL
    // 👉 Representa el nombre del rol asignado al usuario
    //
    // 👉 Utilizamos RoleName en lugar de string para limitar los posibles valores a los roles definidos oficialmente en nuestro enum
    // 🔹 Ejemplos según nuestro sistema: SYSTEM_ADMINISTRATOR, ADMINISTRATOR, TEACHER, STUDENT
    //
    // ⚠️ IMPORTANTE:
    // 👉 El frontend puede usar el rol para mostrar u ocultar pantallas u opciones
    // 👉 Pero quien realmente decide si una acción está permitida es el backend
    roleName : RoleName; 

    // 🏫 ID DEL COLEGIO
    // 👉 Identificador del colegio al que pertenece el usuario
    // 👉 Es opcional porque existen usuarios que no pertenecen directamente a ningún colegio
    // 🔹 Ejemplo: SYSTEM_ADMINISTRATOR
    // 👉 Puede administrar el sistema globalmente
    // 👉 Por lo tanto, puede no tener schoolId
    //
    // 📌 El simbolo "?" significa que esta propiedad puede no existir dentro del objeto
    schoolId?: string; 
}