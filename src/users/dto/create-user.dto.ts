// ✅ import: Traemos el decorador Transform desde class-transformer.
// 🔹 Transform nos permite "normalizar" valores (trim, lowerCase, etc.) ANTES de validar.
import { Transform } from "class-transformer";

// ✅ import: Traemos validadores de class-validator
// 🔹 IsString: Valida que el valor final sea string.
// 🔹 MaxLength / MinLength: Longitudes mínimas y máximas.
// 🔹 IsNotEmpty: Exige que el campo no venga vacío.
// 🔹 IsOptional: Indica que un campo puede no ser enviado.
// 🔹 IsUrl: Valida que un valor tenga formato de URL.
import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    MaxLength,
    MinLength
} from "class-validator";

// ============================================================
// 👤 CREATE USER DTO
// ============================================================

// 🔹 Este DTO contiene los datos comunes necesarios para registrar un usuario dentro del sistema escolar
// 🔹 Su finalidad es evitar repetir propiedades y validaciones en los diferentes DTO de registro
// 🔹 Será heredado por: 
// 👑 CreateSystemAdministratorDto
// 🛡️ CreateAdministratorDto
// 👨‍🏫 CreateTeacherDto
// 🎓 CreateStudentDto
// 🧑‍🧑‍🧒‍🧒 CreateGuardianDto
//
// 🔹 No contiene username porque será generado automáticamente por el backend
// 🔹 No contiene password porque será generada automáticamente por el backend
// 🔹 No contiene roleId porque el backend será responsable de asignar el rol correspondiente
// 🔹 No contiene schoolId porque no todos los usuarios pertenecen necesariamente a un colegio
// 🔹 Por ejemplo, SYSTEM_ADMINISTRATOR no pertenece a ningún colegio en particular
//
// 🔐 Generación automática de credenciales
// 👉 El cliente no será responsable de proporcionar el username ni la contraseña
// 🔹 El username será generado mediante UsernameGenerator
// 🔹 La contraseña será generada mediante PasswordGenerator
// 🔹 Posteriormente, la contraseña será convertida en un hash mediante bcrypt antes de ser almacenada en la base de datos
// 📚 De esta manera, centralizamos la generación de credenciales dentro del backend y facilitamos el registro individual y masivo de usuarios en nuestro sistema escolar
//
// 🧩 Definimos el Data Transfer Object (DTO) para crear usuarios
// ✅ DTO significa Data Transfer Object
// ✅ Esta clase representa la estructura que esperamos recibir desde el cliente cuando quiere crear un usuario
// ✅ Con ValidationPipe configurado, Nest aplicará primero class-transformer (Transform) y luego class-validator ( decoradores de validación )
export class CreateUserDto{


    // ============================================================
    // 👤 First Name (nombres)
    // ============================================================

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



    // ============================================================
    // 👤 Last Name (apellidos)
    // ============================================================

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


    // ============================================================
    // 📱 Phone (opcional)
    // ============================================================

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

    // ============================================================
    //  🖼️ Avatar URL (opcional)
    // ============================================================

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