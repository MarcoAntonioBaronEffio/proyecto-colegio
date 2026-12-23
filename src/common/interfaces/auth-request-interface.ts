import { Request } from "express";
import { JwtPayload } from "src/auth/types/jwt-payload-type";

// ============================================================
// 🔐 AuthRequest
// ============================================================
//
// ============================================================
// 📚 ¿Qué es la interfaz Request?
// ============================================================
//
// 🔹 Request es una interfaz de Express que describe la estructura de una petición HTTP recibida por nuestro servidor.
// 🔹 Una interfaz funciona como un contrato que define las propiedades y métodos que debe tener un objeto.
// 🔹 Request contiene propiedades que nos permiten acceder a la información enviada por el cliente durante una petición HTTP.
//
// 📌 Algunas de sus propiedades más utilizadas:
//
// 📦 req.body → Datos enviados en el cuerpo de la petición.
// 🏷️ req.params → Parámetros incluidos en la ruta.
// 🔍 req.query → Parámetros de consulta de la URL.
// 📋 req.headers → Encabezado de la petición HTTP.
// 🌐 req.method → Método HTTP utilizado (GET, POST, PATCH, etc.).
// 🔗 req.url → URL de la petición recibida.
//
// ============================================================
// 🧬 ¿Por qué extendemos Request?
// ============================================================
//
// 🔹 Mediante extends heredamos las propiedades y métodos definidos en la interfaz Request de Express.
// 🔹 Así podemos seguir utilizando todas las propiedades de Request y acceder también a los datos del usuario autenticado mediante req.user.
//
// ============================================================
// 🔐 ¿Cómo obtenemos la información del usuario autenticado?
// ============================================================
//
// 🔹 Después de validar el JWT, Passport asignará a req.user el resultado del método validate() de JwtStrategy.
// 🔹 En nuestro caso, validate() retorna el payload que fue almacenado dentro del JWT al iniciar sesión.
//
// ============================================================
// 🤔 ¿Por qué necesitamos declarar user: JwtPayload?
// ============================================================
//
// 🔹 Passport ya coloca los datos del usuario autenticado dentro req.user.
// 🔹 Sin embargo, TypeScript necesita conocer qué propiedades contiene ese usuario.
// 🔹 Si utilizáramos únicamente la interfaz Request de Express, TypeScript podría desconocer las propiedades específicas que hemos definido para nuestros usuarios.
// 🔹 Por eso declaramos user de tipo JwtPayload, permitiendo que TypeScript reconozca propiedades como username, roleName, schoolId, entre otras.
// 🔹 De esta manera obtenemos autocompletado en nuestro editor y podemos detectar errores durante la compilación.
//
// 📌 Ejemplos:
//
// 🆔 req.user.sub → Identificador del usuario.
// 👤 req.user.username → Nombre de usuario.
// 🎭 req.user.roleId → Identificador del rol.
// 🏷️ req.user.roleName → Nombre del rol.
// 🏫 req.user.schoolId → Identificador del colegio.
// ❌ req.user.email → Error porque no existe en JwtPayload.
// ============================================================
// ⚠️ Importante
// ============================================================
//
// 🔹 AuthRequest únicamente proporciona tipado con TypeScript.
// 🔹 Esta interfaz no valida el JWT ni asigna datos a req.user.
// 🔹 Passport se encarga de realizar esa asignación durante el proceso de autenticación.
// 🔹 Incluso si elimináramos nuestra interfaz AuthRequest, Passport seguiría proporcionando los datos del usuario autenticado, pero perderíamos nuestro tipado personalizado.
export interface AuthRequest extends Request{

    // 👤 Declaramos que user tendrá la estructura definida en nuestro tripo JetPayload.
    user: JwtPayload;

}