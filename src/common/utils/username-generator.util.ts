// 📦 Importamos la función randomInt desde el módulo crypto de Node.js
//
// 📚 crypto es un módulo nativo de Node.js que proporciona herramientas relacionadas con la criptografía y la generación
//    de valores aleatorios
//
// 👉 Al ser un módulo nativo, no necesitamos instalar ninguna dependencia adicional
//
// 🎲 randomInt() nos permite generar números enteros aleatorios utilizando un generador criptográficamente seguro
import { randomInt } from "node:crypto";






// ============================================================
// 🔧 Utilidad para generar usernames
// ============================================================
//
// 📚 Esta clase centraliza la lógica necesaria para generar los nombres de usuario de nuestro sistema escolar
//
// 👉 Los usernames serán utilizados para:
// 🔹 Iniciar sesión
// 🔹 Buscar usuarios
// 🔹 Identificar visualmente a los usuarios
//
// ⚠️ Esta clase no consulta la base de datos, no registra usuarios y no verifica si un username ya existe
// 📦 La palabra export permite utilizar esta clase desde otros archivos de nuestro proyecto
export class UsernameGenerator {

    // ========================================================
    // 👤 Generar username
    // ========================================================
    //
    // 📚 Genera un nombre de usuario (username) compuesto por:
    //
    // 🔹 Un prefijo
    // 🔹 Un guión como separador
    // 🔹 Un número aleatorio de seis dígitos
    //
    // 📝 Ejemplos:
    // 🔹 SYS-213132
    // 🔹 SJ-672843
    // 🔹 JH-932173
    //
    // 📚 La palabra static permite utilizar esta función directamente desde la clase UsernameGenerator, sin necesidad
    //    de crear una instancia de dicha clase
    //
    // 📝 Ejemplo: UsernameGenerator.generate('SJ')
    static generate(

        // 🏷️ Prefijo que se colocará al inicio del username
        //
        // 👑 SYSTEM_ADMINISTRATOR: 
        // 👉 Utilizará el prefijo SYS
        //
        // 🏫 Usuarios pertenecientes a un colegio: 
        // 👉 Utilizarán el usernamePrefix de su colegio
        prefix: string

        // 📤 Indicamos que esta función retornará una cadena de texto de tipo string
    ): string {

        // 🎲 Generamos un número entero aleatorio comprendido entre 100000 y 999999
        // 📦 Almacenamos el número generado de una constante llamada randomNumber
        // 👉 TypeScript infiere automáticamente que randomNumber es de tipo number
        const randomNumber : number = randomInt(

            // 🔢 Límite inferior incluido
            // 🔹 Es el número mínimo que puede generarse
            100000,

            // 🔢 Límite superior excluido
            // 👉 randomInt() no incluye este valor
            // 🔹 Por lo tanto, el número máximo será 999999
            // ✅ Esto garantiza que el número generado tenga exactamente seis dígitos
            1000000
        );

        // ============================================================
        // 👤 Construimos el username mediante un Template Literal
        // ============================================================
        //
        // 🔹 ${prefix}        → Inserta el prefijo recibido
        // 🔹 -                → Agrega un guión como separador
        // 🔹 ${randomNumber}  → Inserta el número aleatorio
        //
        // 📝 Ejemplo: SJ-672843
        //
        // 📥 Retornamos el username generado al lugar desde donde fue llamada esta función
        // ⚠️ Generar un número aleatorio no garantiza que el username sea único
        // 👉 Existe una posibilidad de generar un username que ya pertenezca a otro usuario
        // ⚠️ El username generado no necesariamente es único
        // 🔹 El servicio correspondiente será responsable de gestionar la disponibilidad de username
        // 🔹 La base de datos garantizará su unicidad mediante una restricción UNIQUE
        return `${prefix}-${randomNumber}`;

    }



}