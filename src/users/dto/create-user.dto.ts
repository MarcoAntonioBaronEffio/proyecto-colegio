// ✅ import: Traemos el decorador Transform desde class-transformer.
// Transform nos permite "normalizar" valores (trim, lowerCase, etc.) ANTES de validar.
import { Transform } from "class-transformer";

// ✅ import: Traemos validadores de class-validator
// - IsString: valida que el valor final sea string.
// - MaxLength / MinLength: longitudes mínimas y máximas.
// - IsNotEmpty: exige que el campo no venga vacío.
// - IsOptional: indica que un campo puede no ser enviado.
// - IsUrl: valida que un valor tenga formato de URL.
import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    MaxLength,
    MinLength
} from "class-validator";

// ❌ ANTES:
// 👉 Utilizábamos IsEmail porque el usuario se identificaba mediante correo electrónico.
// import { IsEmail } from "class-validator";


// 🧩 Definimos el Data Transfer Object (DTO) para crear usuarios.
// ✅ DTO significa Data Transfer Object
// ✅ Esta clase representa la estructura que esperamos recibir desde el cliente cuando quiere crear un usuario
// ✅ Nest aplicará primero class-transformer (Transform) y luego class-validator (decoradores de validación)
export class CreateUserDto{


    // 📌 👤 Username
    // 👉 Nombre de usuario que será utilizado para identificar al usuario dentro del sistema.
    // 👉 También será utilizado posteriormente para iniciar sesión junto con la contraseña.
    //
    // 🔹 Normaliza el valor ANTES de validar.
    // 🔹 value es el valor que el usuario envió en el campo "username":
    //
    // - trim(): elimina espacios al inicio y al final.
    // - toLowerCase(): convierte el username a minúsculas para mantener consistencia.
    //
    // 🔥 Ejemplo:
    // " MARCO.ADMIN " -> "marco.admin"
    @Transform(({value}) => 
        typeof value === 'string' // Verifica el tipo de dato, protege contra null, undefined, números, booleanos, objetos
            ? value.trim().toLowerCase() // Si es true, lo convertimos a minúsculas y quitamos los espacios
            : value // Si es false, devuelve el valor sin modificarlo
    )

    // ✅ Asegura que el campo esté presente y no sea cadena vacía.
    @IsNotEmpty({
        message: 'El nombre de usuario es obligatorio'
    })

    // ✅ Valida que username sea un texto.
    @IsString({
        message: 'El nombre de usuario debe ser un texto'
    })

    // ✅ Longitud mínima del username.
    @MinLength(4, {
        message: 'El nombre de usuario debe tener al menos 4 caracteres'
    })

    // ✅ Longitud máxima del username.
    @MaxLength(30, {
        message: 'El nombre de usuario no puede superar 30 caracteres'
    })

    // ✅ Tipo esperado: string.
    username!: string;


    // ❌ ANTES:
    // 📌 📧 Email
    //
    // @Transform(({value}) => 
    //     typeof value === 'string'
    //         ? value.trim().toLowerCase()
    //         : value
    // )
    //
    // @IsNotEmpty({
    //     message: 'El email es obligatorio'
    // })
    //
    // @IsEmail(
    //     {require_tld: true},
    //     {message: 'El email no tiene un formato válido'}
    // )
    //
    // @IsString({
    //     message : 'El email debe ser un texto'
    // })
    //
    // @MaxLength(150, {
    //     message: 'El email no puede superar 150 caracteres'
    // })
    //
    // email! : string;
    

    // 📌 🔐 password -> Este campo recibirá la contraseña en texto plano (no el hash)
    // 👉 El hash se generará dentro del servicio usando bcrypt.

    // ✅ Asegura presencia (si viene '', null o undefined, falla)
    @IsNotEmpty({
        message: 'La contraseña es obligatoria'
    })

    // ✅ Debe ser un string
    @IsString({
        message: 'La contraseña debe ser un texto'
    })

    // ✅ Requiere al menos 8 caracteres
    @MinLength(8, {
        message: 'La contraseña debe tener al menos 8 caracteres'
    })

    // ✅ Límite máximo de 20 caracteres
    @MaxLength(20, {
        message: 'La contraseña no debe superar los 20 caracteres'
    })

    // ✅ Tipo esperado: string.
    password!: string;



    // 📌 👤 First Name (nombres)
    // 🔄 Normalizamos quitando espacios sobrantes alrededor.
    @Transform(({value}) => 
        typeof value === 'string' 
            ? value.trim()
            : value
    )

    // ✅ Exigimos presencia y que no sea cadena vacía
    @IsNotEmpty({
        message: 'El nombre es obligatorio'
    })

    // ✅ Exigimos que sea string. Si llega número/objeto/array, fallará.
    @IsString({
        message: 'El nombre debe ser un texto'
    })

    // ✅ Mínimo 1 caracter.
    // 👉 Combinado con trim(), evita cadenas vacías o que solamente tengan espacios.
    @MinLength(1, {
        message: 'El nombre debe tener al menos 1 caracter'
    })

    // ✅ Máximo 80 caracteres para mantener datos razonables.
    @MaxLength(80, {
        message: 'El nombre no puede superar 80 caracteres'
    })

    // ✅ Tipo esperado
    firstName! : string;



    // 📌 👤 Last Name (apellidos)

    // 🔄 Normalizamos quitando espacios sobrantes
    @Transform(({value}) =>
        typeof value === 'string'
            ? value.trim()
            : value
    )

    // ✅ Obligatorio
    @IsNotEmpty({
        message : 'El apellido es obligatorio'
    })

    // ✅ Texto
    @IsString({
        message : 'El apellido debe ser un texto'
    })

    // ✅ Mínimo un caracter
    @MinLength(1, {
        message : 'El apellido debe tener al menos 1 caracter'
    })

    // ✅ Máximo 80 caracteres, debe respetar la Entity
    @MaxLength(80, {
        message: 'El apellido no puede superar 80 caracteres'
    })

    lastName! : string;



    // 📌 📱 Phone (opcional)

    // ✅ Indica que este campo es opcional:
    // 👉 Si no viene, NO valida el resto de decoradores.
    @IsOptional()

    // 🔄 Normalizamos eliminando espacios al inicio y al final
    @Transform(({value}) => 
        typeof value === 'string' 
            ? value.trim()
            : value
    )

    // ✅ Texto
    @IsString({
        message : 'El teléfono debe ser un texto'
    })

    // ✅ Respeta el Entity: phone varchar(20)
    @MaxLength(20, {
        message : 'El teléfono no puede superar 20 caracteres'
    })

    phone ?: string;



    // 📌 🖼️ Avatar URL (opcional)

    // ✅ Opcional
    @IsOptional()

    // 🔄 Normalizamos 
    @Transform(({value}) => 
        typeof value === 'string'
            ? value.trim()
            : value
    )

    // ✅ Texto
    @IsString({
        message : 'La URL del avatar debe ser texto'
    })

    // ✅ Validamos el formato URL
    @IsUrl({}, {
        message : 'avatarUrl debe ser una URL válida'
    })

    // ✅ Respeta la Entity: avatarUrl varchar(255)
    @MaxLength(255, {
        message : 'La URL del avatar no puede superar 255 caracteres'
    })

    avatarUrl?: string; // 🖼️ URL opcional del avatar


}