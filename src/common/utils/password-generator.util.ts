// ============================================================
// 📦 IMPORTACIONES
// ============================================================
//
// 📚 Importamos la función randomInt desde el módulo crypto de Node.js
//
// 🔹 import: Palabra reservada que permite importar elementos definidos en otros archivos o módulos
//
// 🔹 {randomInt} : Indica que queremos importar específicamente la función randomInt
// 🔹 from: Indica desde que módulo estamos realizando la importación
// 🔹 node:crypto: Es un módulo incorporado en Node.js que proporciona herramientas
// ✅ No necesitamos instalar ninguna dependencia adicional, debido a que crypto forma parte de Node.js
//

import { randomInt } from "crypto";


// ============================================================
// 🔐 Generador de contraseñas
// ============================================================
//
// 📚 Esta clase de utilidad tiene como única responsabilidad generar automáticamente las contraseñas de los usuarios de nuestro sistema escolar
// 📚 Una clase de utilidad es una clase que proporciona propiedades y funciones reutilizables que pueden ser utilizadas desde diferentes partes de nuestra aplicación
//
// 📋 Reglas de negocio:
//
// 🔹 La contraseña tendrá exactamente 6 caracteres
// 🔹 El primer carácter será una letra mayúscula
// 🔹 Los cuatro caracteres centrales serán dígitos numéricos
// 🔹 El último carácter será una letra mayúscula
// 🔹 Se utilizarán las 26 letras del alfabeto inglés
// 🔹 Se utilizarán los digitos comprendidos entre 0 y 9
// 🔹 Se permite la repetición de letras y números
//
// 📝 Ejemplos de contraseñas válidas: M1234P , H8294K , T5728R
// 
// 👥 Esta regla de generación se aplica a todos los roles existentes en nuestro sistema escolar: SYSTEM_ADMINISTRATOR, ADMINISTRATOR, TEACHER, STUDENT, GUARDIAN
// 📌 No necesitamos recibir el rol como parámetro porque todos los usuarios utilizan la misma regla de generación
// ⚠️ Responsabilidades de esta clase:
//
// ✅ Generar una contraseña aleatoria
// ✅ Garantizar el formato establecido
// ✅ Retornar la contraseña original
//
// ❌ No realiza consultas contra la base de datos
// ❌ No utiliza repositorios de TypeORM
// ❌ No administra transacciones
// ❌ No registra usuarios
//
// 🔐 UsersService será responsable de generar el hash de la contraseña mediante bcript ante de almacenarlo en nuestra base de datos PostgreSQL
//
// ⚠️ La generación aleatoria no garantiza que dos usuarios diferentes tengan contraseñas diferentes
// 👉 A diferencia del username, la contraseña no necesita ser única dentro de nuestra base de datos
// ⚠️ El formato establecido permite 6.760.000 combinaciones
// 🔐 Aunque utilizamos una fuente de aleatoriedad segura, una contraseña se seis caracteres tiene una resistencia limitaada frente a ataques de fuerza bruta
//
// 📚 export: Permite que esta clase puede ser importada y utilizada desde otros archivos de nuestra aplicación
// 📚 class: Palabra reservada que permite declarar una clase
// 📚 PasswordGenerator: Es el nombre que hemos asignado a nuestra clase
// 🔹 Password significa contraseña
// 🔹 Generator significa generador
//
// 📝 PasswordGenerator = Generador de contraseñas
export class PasswordGenerator {


    // ========================================================
    // 🔤 Letras disponibles
    // ========================================================

    // 📚 Declaramos una propiedad que contiene las 26 letras mayúsculas del alfabeto inglés
    // 🔹 private: Es un modificador de acceso de TypeScript que restringe el acceso directo a esta propiedad desde fuera de la clase
    // 👉 Esta clase será utilizada internamente por PasswordGenerator
    // ❌ No podremos acceder directamente desde otro archivo mediante PasswordGenerator.LETTERS sin que TypeScript indique un error de acceso
    // 🔹 static: Indica que la propiedad LETTERS pertenece directamente a la clase PasswordGenerator y no a una instancia de ella
    // 🔹 readonly: Indica que TypeScript no permitirá reasignar normalmente esta propiedad después de haber sido inicializada
    // 👉 Como las letras disponibles no necesitan cambiar, utilizamos readonly para proteger esta propiedad contra modificaciones accidentales
    // 🔹 LETTERS: Es el nombre que hemos asignado a nuestra propiedad
    // 👉 LETTERS significa letras
    // 📚 Utilizamos un nombre completamente en mayúsculas porque representa un valor constante dentro de la clase
    // 🔹 string: Indica explícitamente que esta propiedad almacena una cadena de texto
    // 🔹 = : Es el operador de asignación, permite asignar un valor inicial a nuestra propiedad
    // 🔹 'ABCDEFGHIJKLMNOPQRSTUVWXYZ': Es una cadena de texto que contiene todas las letras mayúsculas que podrán formar parte de la contraseña
    // ⚠️ No incluimos la letra Ñ porque estamos utilizando exclusivamente el alfabeto inglés
    // ⚠️ No excluimos letras como I u O, todas las letras comprendidas entre A y Z son válidas
    private static readonly LETTERS : string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    // ========================================================
    // 🔐 Generar contraseña
    // ========================================================

    // 📚 Declaramos un método cuya responsabilidad será generar y retornar una constraseña siguiendo las reglas establecidas
    // 📚 Un método es una función que pertenece a una clase
    // 🔹 static: Indica que este método pertenece directamente a la clase PasswordGenerator y no a una instancia de ella
    // 👉 Gracias a static, podemos ejecutar el método utilizando directamente el nombre de la clase
    // 🔹 generate: Es el nombre que hemos asignado a nuestro método
    // 👉 Generate signifa generar
    // 🔹 (): Los paréntesis permiten declarar los parámetros que recibirá nuestros métodos
    // 👉 En este caso están vacíos porque no necesitamos recibir ningún dato externo para generar una contraseña
    // 🔹 : string : Indica explícitamente que nuestro método retornará una cadena de texto
    // 📝 Ejemplo del valor retornado: "M1235P"
    // ⚠️ No utilizamos async porque estamos utilizando la versión sícrona de randomInt()
    // 📚 Una operación sícrona devuelve su resultado directamente antes de continuar con la sigueinte instrucción del código
    // 🔹 Por lo tanto, tampoco necesitamos utilizar await ni retornar una Promise
    static generate() : string {

        // ====================================================
        // 1️⃣ Generar la primera letra
        // ====================================================

        // 📚 Declaramos una constante llamada firtsLetter
        // 🔹 const: Palabra reservada que permite declarar una variable cuyo valor no puede ser reasignado
        // 👉 Una vez almacenada la primera letra, no necesitaremos modificarla
        // 🔹 firstLetter: Es el nombre que hemos asignado a nuestra constante
        // 👉 first significa primera
        // 👉 letter significa letra
        // 📝 firstLetter = Primera letra
        //
        // 📚 TypeScript infiere automáticamente que firtsLetter es de tipo string porque charAt() retorna una cadena
        const firstLetter =

            // 📚 this: Es una palabra reservada que permite hacer referencia al contexto actual
            // 🔹 Como estamos dentro de un método estático, this hace referencia a la clase sobre la cual se está ejecutando este método
            // 🔹 En nuestro caso habitual, hace referencia a PasswordGenerator
            // 📚 this.LETTERS: Permite acceder a la propiedad estática LETTERS declarada anteriormente
            // 🔹 Obtenemos la siguiente cadena: "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
            // 📚 charAt(): Es un método de las cadenas de texto que permite obtener el carácter ubicado en una posición específica
            // 📚 Las posiciones de una cadena de texto comienzan desde cero
            // 📝 Ejemplos:
            // 🔹 "ABC".charAt(0) → "A"
            // 🔹 "ABC".charAt(1) → "B"
            // 👉 Necesitamos proporcionar a chatAt() una posición generada aleatoriamente
            this.LETTERS.charAt(

                // 📚 Ejecutamos randomInt() para generar una posición aleatoria dentro de LETTERS
                randomInt(
                // 🔢 Primer argumento: Limite inferior
                // 👉 El límite inferior está incluido
                // 👉 El número más pequeño que puede generarse será 0
                // 👉 Esto permite seleccionar la letra A ubicada en la primera posición
                0,

                // 🔢 Segundo argumento: Límite superior
                // 📚 length es una propiedad de las cadenas de texto que permite obtener la cantidad de caracteres que contienen
                // 👉 this.LETTERS.length retorna 26
                // ⚠️ randomInt() excluye el límite superior
                // 👉 Por lo tanto, el número más grande que puede generarse será 25
                // ✅ El rango de posiciones posibles estará comprendido estre 0 y 25
                // 📝 Ejemplos:
                // Posición 0 → A
                // Posición 1 → B
                // Posición 12 →  M
                // Posición 25 →  Z
                //
                // 📚 Utilizamos length en lugar de escribir directamente el número 26 para evitar depender de una cantidad fija de letras
                // 👉 Si posteriormente modificamos LETTERS, el límite se ajustará automáticamente a la nueva cantidad de caracteres
                this.LETTERS.length
            )
        );

        // ====================================================
        // 2️⃣ Generar los cuatro dígitos centrales
        // ====================================================
        //
        // 📚 Declaramos una constante llamada digits
        // 🔹 digits: Es una palabra inglesa que significa dígitos
        // 👉 Esta constante almacenará los cuatro caracteres numéricos ubicados en el centro de la contraseña
        // 📚 TypeScript inferirá que digits es de tipo string, debido a que el resultado final de padStart() es una cadena de texto
        // ⚠️ Aunque representa dígitos numéricos, necesitamos almacenarlos como una cadena de texto para conservar los posibles ceros ubicados al inicio
        const digits =

            // 📚 Generamos un número entero aleatorio comprendido entre 0 y 9999
            randomInt(

                // 🔢 Límite inferior incluido
                // 🔹 El número mínimo que puede generarse es 0
                // 🔹 Esto permite generar posteriormente combinaciones como "0000", "0001" o "0002"
                0,
                // 🔢 Límite superior excluido
                // 🔹 randomInt() nunca retornará 10000
                // 🔹 El número máximo que puede generarse será 9999
                // ✅ Tenemos un total de 10.000 valores posibles
                10000
            )

            // 📚 toString(): Es un método que permite convertir un valor numérico en una cadena de texto
            // 🔹 En este caso, se ejecuta sobre el número retornado por randomInt()
            // 📝 Ejemplos:
            // 🔹 Número 0      → Cadena "0"
            // 🔹 Número 8      → Cadena "8"
            // 🔹 Número 82     → Cadena "82"
            // 🔹 Número 829    → Cadena "829"
            // 🔹 Número 8294   → Cadena "8294"
            // ⚠️ Necesitamos convertir el número a string porque padStart(): Es un método de las cadenas de texto, no de los números
            .toString()

            // 📚 padStart():
            // 🔹 Es un método de las cadenas de texto que permite agregar caracteres al inicio de una cadena hasta alcanzar una longitud mínima determinada
            //
            // 📚 Pad significa rellenar
            // 📚 Start significa inicio
            // 👉 En este contexto, utilizaremos ceros para completar los cuatro dígitos centrales
            .padStart(

                // 🔢 Primer argumento: Longitud objetivo
                // 🔹 Indica la longitud mínima que deberá tener nuestra cadena de texto
                // 🔹 Como necesitamos exactamente cuatro dígitos centrales, proporcionamos el número 4
                // ⚠️ padStart() no recorta una cadena cuando esta supera la longitud indicada
                // ✅ En nuestro caso no existe ese problema porque randomInt() nunca retornará un número superior a 9999
                4,

                // 🔤 Segundo argumento: Carácter de relleno
                // 🔹 Indica qué carácter se utilizará para completar la longitud de la cadena
                // 🔹 Utilizamos el carácter '0'
                // ⚠️ Escribimos '0' entre comillas porque padStart() recibe una cadena de texto como valor de relleno
                // 📝 Ejemplos:
                //
                // "0".padStart(4,'0')     → "0000"
                // "8".padStart(4,'0')     → "0008"
                // "82".padStart(4, '0')   → "0082"
                // "829".padStart(4, '0')  → "0829"
                // "8294".padStart(4, '0') → "8294"
                //
                // ✅ Garantizamos que digits siempre contenga exactamente cuatro caracteres
                '0'

            );

            // ====================================================
            // 🔗 Encadenamiento de métodos
            // ====================================================
            //
            // 📚 En la instrucción anterior hemos utilizado una técnica conocida como encadenamiento de métodos (Mehod Chaining)
            // 🔹 Consiste en ejecutar métodos consecutivamente, utilizando el resultado de una operación como punto de partida de la siguiente
            //
            // 📝 Supongamos que randomInt() genera el número 82
            // 🔹 Paso 1: randomInt(0 , 10000)
            // 🔹 Resultado: 82 | Tipo : number
            //
            // 🔹 Paso 2: .toString()
            // 🔹 Resultado: "82" | Tipo string
            //
            // 🔹 Paso 3: .padStart(4, '0')
            // 🔹 Resultado: "0082" | Tipo string
            //
            // 📦 Finalmente, digits almacenará "0082"
            // 📚 También podríamos realizar estas operaciones mediante tres constantes independientes:
            //
            // 👉 const randomNumber = randomInt(0 , 10000);
            // 👉 const numberAsString = randomNumber.toString();
            // 👉 const digits = numberAsString.padStart(4, '0');
            // 🔹 El encadenamiento nos permite ejecutar varios métodos consecutivamente en una misma instrucción, sin necesidad de crear una variable para almacenar cada resultado intermedio
    
            // ====================================================
            // 3️⃣ Generar la última letra
            // ====================================================
    
            // 📚 Declaramos una constante llamada lastLetter
            // 🔹 last significa última
            // 🔹 letter significa letra
            // 📝 lastLetter = Última letra
            //
            // 👉 Esta constante almacenará el último carácter de nuestra contraseña
            // 📚 TypeScript infiere automáticamente que esta constante es de tipo string
            // 👉 Repetimos el mismo procedimiento utilizado anteriormente para generar la primera letra
            const lastLetter =

                // 📚 Accedemos a la cadena que contiene las 26 letras mayúsculas disponibles
                // 🔹 Utilizamos charAt() para obtener la letra ubicada en una posición determinada
                this.LETTERS.charAt(

                    // 📚 Generamos una nueva posición aleatoria
                    // ⚠️ Esta ejecución es independiente de la utilizada para generar firstLetter
                    randomInt(

                        // 🔢 Límite inferior incluido
                        // 🔹 Permite seleccionar la posición 0, correspondiente a la letra A
                        0, 
                        
                        // 🔢 Límite superior excluido
                        // 🔹 this.LETTERS.length retorna 26
                        // 🔹 La última posición que puede generarse será 25, correspondiente a la letra Z
                        this.LETTERS.length
                    )
                );

                // ====================================================
                // 📌 Consideraciones sobre las letras generadas
                // ====================================================
                //
                // 📚 La primera y la última letra se generan mediante llamadas independientes a randomInt()
                // 🔹 Esto significa que ambas letras pueden ser diferentes o pueden coincidir
                //
                // 📝 Ejemplos válidos:
                //
                // M1234P → Letras diferentes
                // M1234M → Letras iguales
                // A0000A → Letras y dígitos repetidos
                //
                // ✅ No necesitamos realizar ninguna validación adicional porque la repetición de caracteres está permitida por nuestras reglas de negocio

                // ====================================================
                // 4️⃣ Construir y retornar la contraseña
                // ====================================================
                //
                // 📚 En este punto disponemos de tres constantes:
                // 
                // 🔹 firstLetter: Contiene la primera letra mayúscula
                // 🔹 digits: Contiene los cuatro dígitos centrales
                // 🔹 lastLetter: Contiene la última letra mayúscula
                // 📝 Supongamos que tenemos los siguientes valores:
                // firstLetter = "M" | digits = "0082" | lastLetter = "P"
                //
                // 📚 Necesitamos unir estos tres valores para construir una única cadena de texto
                // 📚 Para realizar esta operación utilizaremos un Template Literal
                // 🔹 Un Template Literal es una forma de construit cadenas de texto utilizando comillas invertidas (`)
                // 🔹 Permite incorporar variables y expresiones dentro de una cadena utilizando la sintaxis ${}
                // 📚 Esta incorporación de valores dentro de una cadena recibe el nombre de interpolación
                // 🔹 ${firstLetter} = Inserta el valor de la primera letra
                // 🔹 ${digits} = Inserta los cuatro dígitos centrales
                // 🔹 ${lastLetter} = Inserta el valor de la última letra
                //
                // ⚠️ No agregamos espacios, guiones ni otros caracteres entre los valores
                // 📚 La estructura final será: LETRA + CUATRO DÍGITOS + LETRA
                // 📝 Resultado: "M0082P"
                // 📚 return: Es una palabra reservada que permite finalizar la ejecución de un método y devolver un valor al lugar desde donde fue llamado
                // 📥 Retornamos la contraseña generada como string
                // ⚠️ La contraseña retornada se encuentra en texto plano
                // 👉 Una contraseña en texto plano es una contraseña que todavía se encuentra en su representación original, sin haber pasado por un proceso de hashing
                // 🔐 Posteriormente, UsersService será responsable de generar su hash mediante bcrypt
                // ❌ La constraseña original no debe almacenarse directamente en nuestra base de datos
                // ❌ Tampoco debe registrarse en los logs del servidor
                return `${firstLetter}${digits}${lastLetter}`

                // 📌 Finalizamos el método estático generate()
        }       




}


















