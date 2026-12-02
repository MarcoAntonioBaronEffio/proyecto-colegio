// 🎭 ENUM DEL ROL
// 👉 Importamos RoleName para tipar correctamente el nombre del rol
// 👉 De esta manera roleName no será un string cualquiera, sino uno de los roles definidos oficialmente en nuestro sistema
import { RoleName } from "src/common/enums/user-role.enum";
 

// 👤 USUARIO AUTENTICADO
// 👉 Esta interface define la estructura del objeto que devuelve nuestro método validate() cuando las credenciales son correctas
// 👉 AuthUser contiene únicamente la información necesaria para continuar con el proceso de autenticación
// 👉 Posteriormente, AuthController utilizará estos datos principalmente para construir el payload del JWT
// 📌 AuthUser NO representa necesariamente toda la entidad User de la base de datos
// 👉 Es una versión reducida del usuario con solamente los datos necesarios para autenticación
export interface AuthUser{

    // 🆔 IDENTIFICADOR DEL USUARIO
    // 👉 "sub" significa "subject"
    // 👉 Representa al usuario al que pertenecerá el JWT
    // 👉 En nuestro sistema guardamos aquí el ID del usuario
    // 📌 Posteriormente se utilizará en el payload del JWT: sub: user.sub
    sub : string;

    // 👤 NOMBRE DE USUARIO
    // 👉 Nombre de usuario que fue autenticado correctamente
    // 👉 Este valor proviene del usuario encontrado durante la validación de las credenciales
    username : string;

    // --------------------------------------------------------------------------------------------------------------------------------------------
    // ❌ ANTES: EMAIL DEL USUARIO
    // --------------------------------------------------------------------------------------------------------------------------------------------

    // 📧 EMAIL DEL USUARIO
    // 👉 Correo electrónico del usuario que fue autenticado correctamente
    // 👉 Este valor provenía del usuario encontrado durante la validación de las credenciales
    // email : string;

    // 🆔 ID DEL ROL
    // 👉 Identificador único del rol asignado al usuario
    // 👉 Nos permite saber exactamente qué rol está relacionado con este usuario
    roleId : string;

    // 🎭 NOMBRE DEL ROL
    // 👉 Nombre del rol que tiene asignado el usuario
    // 👉 Utilizamos RoleName en lugar de string para limitar los posibles valores a los roles definidos oficialmente en nuestro enum
    // 🔹 Ejemplos: SYSTEM_ADMINISTRATOR, ADMINISTRATOR, TEACHER, STUDENT
    roleName : RoleName;

    // 🏫 ID DEL COLEGIO
    // 👉 Identificador del colegio al que pertenece el usuario
    // 👉 El símbolo "?" indica que esta propiedad es opcional
    // 👉 Esto es necesario porque algunos usuarios pueden no pertenecer directamente a un colegio
    // 🔹 Ejemplo: SYSTEM_ADMINISTRATOR puede administrar todo el sistema sin estar relacionado con un colegio específico
    // 👉 Si el usuario no tiene colegio, esta propiedad puede quedar como undefined
    schoolId? : string;
}