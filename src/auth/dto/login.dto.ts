import { Transform } from "class-transformer";
import {
    IsString,
    MaxLength,
    MinLength,
    IsNotEmpty,
    Length
} from "class-validator";


// 📘 LoginDto (Data Transfer Object)
// 👉 Define y valida los datos que el cliente debe enviar para iniciar sesión en el sistema escolar.
//
// 🔹 Endpoint: POST /api/auth/login
// 🔹 Acceso: Público (@Public)
// 🔹 Disponible para todos los roles
//
// 📦 Ejemplo del body:
//
// {
//   "username" : "SYS-123456",
//   "password" : "A1234B"
// }
//
// 🔹 class-transformer permite transformar los datos recibidos
// 🔹 class-validator   permite validarlos mediante decoradores
//
// - Con ValidationPipe configurado, si los datos son inválidos, NestJS devuelve un error 400 antes de ejecutar el controller.
// - AuthService se encarga de comprobar las credenciales y generar el token JWT si la autenticación es exitosa.


export class LoginDto {

    // ============================================================
    // 👤 Nombre del usuario
    // ============================================================
    //
    // Generado automáticamente por el backend durante el registro
    // Su estructura contiene un prefijo, un guión y 6 dígitos.
    // 🔹 Ejemplos: SYS-123456 | SJ-123456 | SJ2-123456
    //
    // 🔹 Normalizamos el username antes de validarlo
    // 👉 value -> Valor recibido desde el cliente
    // 👉 trim() -> Elimina espacios al inicio y al final
    // 👉 toUpperCase() -> Convierte las letras a mayúsculas
    //
    // Ejemplo: "  sj-123456" -> "SJ-123456"
    //
    // 🔹 Usamos typeof para evitar ejecutar métodos de texto sobre otros tipos de datos. Si el valor no es un string, lo dejamos intacto para que @IsString lo rechace
    @Transform(({ value }) =>

        typeof value === 'string' // Verifica que el dato sea un string
            ? value.trim().toUpperCase() // true
            : value                            // false
    )

    // 🔹 Rechaza valores undefined, null y cadenas vacías
    @IsNotEmpty(
        { message: 'El nombre de usuario es obligatorio.' })
    // 🔹 Verifica que el valor sea una cadena de texto
    @IsString(
        { message: 'El nombre de usuario debe ser una cadena de texto.' })
    // 🔹 Establece la longitud mínima permitida
    @MinLength(4, 
        { message: 'El nombre de usuario debe tener al menos 4 caracteres.' })
    // 🔹 Establece la longitud máxima permitida
    @MaxLength(30, 
        { message: 'El nombre de usuario no debe superar los 30 caracteres.' })
    username!: string;






    // ============================================================
    // 🔐 Contraseña
    // ============================================================
    //
    // 🔹 Generada automáticamente por el backend durante el registro
    // 🔹 Sigue el patrón LNNNNL ( L = Letra, N = Número )
    // 👉 Ejemplos: A1234B, M5678P, X9087Z
    //
    // ⚠️ Evitamos utilizar trim(), toUpperCase() o toLowerCase() para conservar exactamente la contraseña ingresada.
    // 🔹 AuthService la verificará mediante bcrypt.compare().
    //
    // 🔹 Verifica que la contraseña sea obligatoria.
    @IsNotEmpty(
        { message: 'La contraseña es obligatoria.' })
    // 🔹 Verifica que sea una cadena de texto.
    @IsString({ 
        message: 'La contraseña debe ser una cadena de texto.' })
    // 🔹 Exige exactamente 6 caracteres
    // 👉 El primer argumento indica el mínimo y el segundo el máximo.
    @Length(6,6,
         { message: 'La contraseña debe tener exactamente 6 caracteres.' })

    password!: string;
}