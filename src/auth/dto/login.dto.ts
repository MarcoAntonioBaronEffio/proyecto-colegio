// 📘 Data Transfer Object (DTO) para endpoint de login
import { Transform } from "class-transformer";
import {
    // IsEmail, // ❌ Ya no se utiliza porque el login ahora será con username
    IsString,
    MaxLength,
    MinLength,
    IsNotEmpty
} from "class-validator";

// 🧱 Un DTO (Data Transfer Object) define la estructura exacta de los datos que el cliente debe enviar al servidor en una petición HTTP.
// Sirve para validar y tipar correctamente los campos recibidos, aumentando la seguridad y la claridad del código.
// 🔹 Desde el front, el cliente SOLO envía datos planos en el body del request, por ejemplo: { "username": "marco", "password": "12345678" }
// 🔹 El frontend (Jetpack Compose) no sabe nada de DTOs, decorators ni validaciones. Esto es 100% responsabilidad del backend.
// 🔹 En NestJS: lo que no cumple el DTO -> No entra, lo que cumple -> pasa al controller

// ⭐️ @Transform -> Sirve para transformar/normalizar/limpiar el dato recibido ANTES de validarlo. Se aplica "campo por campo"
// ⭐️ class-validator -> Sirve para validar que el dato sea correcto, bloquea request inválidos, evita lógica defensiva dentro del service.
//   Todo lo que viene de @IsNotEmpty, @IsString, @MinLength, @MaxLength.
// ✨ Regla de oro: Transforma para no romper, valida para decidir

// 📌 Orden real de ejecución: 1.- Transform -> 2.- Validaciones (@IsNotEmpty, @IsString, etc) -> 3.- Controller -> 4.- Service
// 👉 Importante: si el cliente manda "", igual pasa por Transform, este devolverá "" y luego pasa a validación,
//    posteriormente el request se bloquea automáticamente
export class LoginDto {


    // 👤 Campo que representa el nombre de usuario.
    // 🔹 Convierte automáticamente el username a minúsculas.
    // 🔹 También elimina espacios al inicio y al final.
    // En este caso -> Entrada del cliente: " MARCO " -> valor final: "marco"
    // 🔹 value es el valor crudo que envió el cliente desde el frontend

    // ❓ Operación ternaria ? :
    // 🔹 condición ? si_es_verdadero : si_es_falso

    @Transform(({ value }) =>
        // typeof es un operador de JavaScript / TypeScript, sirve para saber qué tipo de dato tiene una variable
        // ejemplo: typeof "hola" -> "string" | typeof 123 -> "number"
        // ⭐️ Sin typeof -> se puede romper, con typeof -> verificamos primero el tipo de dato
        typeof value === 'string' // verifica que el dato sea un string
            ? value.toLowerCase().trim() // Si es true, lo convertimos a minúsculas y quitamos espacios
            : value // Si es false, devolvemos el valor sin modificarlo
    )

    // Si el cliente manda null, typeof null === 'string' -> ❌ false -> retorna null,
    // luego entra a @IsNotEmpty ❌ y @IsString ❌.
    // El request se bloquea automáticamente con 400 Bad Request ✅

    // --------------------------------------------------------------------------------------------------------------------------------------------

    // 🔹 Asegura que el campo esté presente y no sea cadena vacía.
    @IsNotEmpty({ message: 'El nombre de usuario es obligatorio' })

    // 🔹 Valida que el valor recibido sea un string.
    // 🔹 En el Transform verificamos si es string para poder transformarlo.
    // 🔹 Aquí se decide si el dato es válido o no.
    @IsString({ message: 'El nombre de usuario debe ser una cadena de texto.' })

    // 🔹 Asegura una longitud mínima.
    @MinLength(4, { message: 'El nombre de usuario debe tener al menos 4 caracteres.' })

    // 🔹 Evita nombres de usuario demasiado largos.
    @MaxLength(30, { message: 'El nombre de usuario no debe superar los 30 caracteres.' })

    username!: string;


    // --------------------------------------------------------------------------------------------------------------------------------------------
    // ❌ ANTES: LOGIN CON EMAIL
    // --------------------------------------------------------------------------------------------------------------------------------------------

    // @Transform(({ value }) =>
    //     typeof value === 'string'
    //         ? value.toLowerCase().trim()
    //         : value
    // )

    // @IsNotEmpty({ message: 'El email es obligatorio' })

    // @IsString({ message: 'El correo debe ser una cadena de texto.' })

    // @IsEmail({}, { message: 'El correo electrónico no es válido.' })

    // email!: string;


    // --------------------------------------------------------------------------------------------------------------------------------------------


    // 🔒 Campo que representa la contraseña del usuario.

    // ❌ ANTES:
    // @Transform(({ value }) =>
    //     typeof value === 'string'
    //         ? value.trim()
    //         : value
    // )

    // 🔹 Ya no utilizamos trim() en la contraseña porque no debemos modificarla.
    // 🔹 La contƒraseña debe llegar exactamente como fue escrita por el usuario.

    // 🔹 Asegura que el campo esté presente y no sea cadena vacía.
    @IsNotEmpty({ message: 'La contraseña es obligatoria' })

    // 🔹 Debe ser texto (no un número, ni booleano).
    @IsString({ message: 'La contraseña debe ser una cadena de texto.' })

    // 🔹 Asegura una longitud mínima de seguridad.
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })

    // 🔹 Evita contraseñas largas.
    @MaxLength(20, { message: 'La contraseña no debe superar los 20 caracteres' })

    password!: string;
}