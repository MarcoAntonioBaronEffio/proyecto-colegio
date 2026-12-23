// ============================================================
// 📦 JWT Payload
// ============================================================
//
// 🔹 Define la estructura de la información que almacenaremos dentro del JSON Web Token (JWT).
// 🔹 Este tipo será utilizado en diferentes partes de nuestro sistema de autenticación.
//
// ============================================================
// ============================================================
// 🔐 ¿Dónde utilizaremos JwtPayload?
//
// 1️⃣ signToken() : Define los datos que utilizaremos para generar el JWT.
// 2️⃣ JwtStrategy.validate(): Define la estructura esperada del payload recibido depués de verificar el JWT.
// 3️⃣ AuthRequest: Permite tipar la información del usuario autenticado disponible en req.user.
// 4️⃣ Controllers: Permite acceder a las propiedades del usuario autenticado mediante @Req() req: AuthRequest.
//
// ============================================================
// 🔁 Flujo general
// ============================================================
//
// 🔹 signToken()
// 🔹 JwtStrategy.validate()
// 🔹 AuthRequest.user
// 🔹 Controllers
//
// ⚠️ JwtPayload únicamente proporciona tipado en TypeScript.
// 🔹 No realiza validaciones en tiempo de ejecución.
export type JwtPayload = {
   
    // 🆔 Identificador único del usuario autenticado.
    // 🔹 sub significa Subject (sujeto del token)
    sub: string;

    // 👤 Nombre de usuario generado por el backend
    // 📌 Ejemplo: SYS-123456 | SJ-654321
    username: string;
  
    // 🎭 Identificador único del rol
    roleId : string;

    // 🏷️ Nombre del rol asignado al usuario.
    // 🔹 Utilizamos nuestro enum para restringir los valores permitidos durante la compilación.
    roleName : string;

    // 🏫 Identificador del colegio al que pertenece el usuario.
    // 🔹 Es opcional porque SYSTEM_ADMINISTRATOR no pertenece a ningún colegio.
    // 🔹 Los demás roles deberán tener un colegio asociado.
    schoolId?: string;

}