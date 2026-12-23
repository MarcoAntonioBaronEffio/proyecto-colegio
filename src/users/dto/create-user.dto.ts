// ✅ import: Traemos el decorador Transform desde class-transformer.
// 🔹 Transform nos permite "normalizar" valores (trim, lowerCase, etc.) ANTES de validar.
import { Transform } from "class-transformer";

// ✅ import: Traemos validadores de class-validator
// 🔹 IsString: Valida que el valor final sea string.
// 🔹 MaxLength: Establece la longitud máxima permitida.
// 🔹 IsNotEmpty: Exige que el campo no venga vacío.
// 🔹 IsOptional: Indica que un campo puede no ser enviado.
// 🔹 IsUrl: Valida que un valor tenga formato de URL.
import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    MaxLength
} from "class-validator";

// ============================================================
// 👤 CREATE USER DTO
// ============================================================

// 🔹 Este DTO contiene los datos comunes necesarios para registrar un usuario dentro del sistema escolar.
// 🔹 Su finalidad es evitar repetir propiedades y validaciones en los diferentes DTO de registro.
//
// ============================================================
// 🧬 Herencia
// ============================================================
//
// 🔹 Este DTO será heredado por:
//
// 👑 CreateSystemAdministratorDto
// 🛡️ CreateAdministratorDto
// 👨‍🏫 CreateTeacherDto
// 🎓 CreateStudentDto
// 🧑‍🧑‍🧒‍🧒 CreateGuardianDto
//
// ============================================================
// 🔐 Propiedades determinadas por el backend
// ============================================================
//
// 🔹 username: Generado automáticamente mediante UsernameGenerator.
// 🔹 password: Generada automáticamente mediante PasswordGenerator.
// 🔹 roleId  : Determinado según el tipo de usuario que se registre.
// 
// 🔹 schoolId no pertenece a este DTO porque no todos los usuarios pertenecen necesariamente a un colegio.
// 👉 Por ejemplo, SYSTEM_ADMINISTRATOR no pertenece a ningún colegio.
// 🔐 La contraseña será convertida en un hash mediante bcrypt antes de ser almacenada en nuestra base de datos.
// 📚 De esta manera, centralizamos la generación de credenciales y facilitamos el registro individual y masivo de usuarios.
//
// 🧩 Definimos el Data Transfer Object (DTO) para crear usuarios
// ✅ DTO significa Data Transfer Object
// ✅ Esta clase representa la estructura que esperamos recibir desde el cliente cuando quiere crear un usuario
// ✅ Con ValidationPipe configurado, Nest aplicará primero class-transformer (Transform) y luego class-validator ( decoradores de validación )
export class CreateUserDto{


    // ============================================================
    // 👤 Nombres
    // ============================================================
    //
    // 🔄 Eliminamos los espacios innecesarios al inicio y al final.
    // 📌 Ejemplo: "  Carlos Alberto " → "Carlos Alberto" 
    @Transform(({value}) => 
        typeof value === 'string' 
            ? value.trim()
            : value
    )
    // 🔹 Los nombres son obligatorios
    // 🔹 Gracias a trim(), tampoco permitimos únicamente espacios.
    @IsNotEmpty({
        message: 'El nombre es obligatorio'
    })
    // 🔹 Verificamos que el valor recibido sea texto.
    @IsString({
        message: 'El nombre debe ser un texto'
    })
    // 🔹 Establecemos una longitud máxima de 80 caracteres.
    @MaxLength(80, {
        message: 'El nombre no puede superar 80 caracteres'
    })
    firstName!: string;



    // ============================================================
    // 👤 Apellidos
    // ============================================================
    //
    // 🔄 Eliminamos los espacios innecesarios al inicio y al final.
    // 📌 Ejemplo: "   Pérez García " → "Pérez García"
    @Transform(({value}) =>
        typeof value === 'string'
            ? value.trim()
            : value
    )
    // 🔹 Los apellidos son obligatorios
    @IsNotEmpty({
        message : 'El apellido es obligatorio'
    })
    // 🔹 Verificamos que el valor recibido sea texto.
    @IsString({
        message : 'El apellido debe ser un texto'
    })  
    // 🔹 Establecemos una longitud máxima de 80 caracteres.
    @MaxLength(80, {
        message: 'El apellido no puede superar 80 caracteres'
    })

    lastName!: string;


    // ============================================================
    // 📱 Teléfono (opcional)
    // ============================================================
    //
    // 🔹 Permite omitir esta propiedad durante el registro.
    // 🔹 Si el valor es null o undefined, se omiten las validaciones.
    @IsOptional()
    // 🔄 Eliminamos los espacios innecesarios al inicio y al final.
    // 🔹 Si el texto queda vacío, lo convertimos en undefined.
    // 
    // 📌 Ejemplos:
    // "  987654321 " → "987654321"
    // "            " → undefined
    // ""             → undefined
    @Transform(({value}) => 
        typeof value === 'string' 
            ? value.trim() || undefined
            : value
    )
    // 🔹 El teléfono debe recibirse como texto.
    // 🔹 Permitimos conservar prefijos internacionales y ceros iniciales.
    @IsString({
        message : 'El teléfono debe ser un texto'
    })
    // 🔹 Respetamos la longitud definida en la entidad User.
    @MaxLength(20, {
        message : 'El teléfono no puede superar 20 caracteres'
    })
    phone?: string;

    // ============================================================
    //  🖼️ URL de la imagen de perfil (opcional)
    // ============================================================
    //
    // 🔹 El usuario puede registrarse sin una imagen de perfil.
    @IsOptional()
    // 🔄 Eliminamos los espacios innecesarios.
    // 🔹 Si recibimos una cadena vacía, la convertimos en undefined para evitar que sea procesada como una URL inválida.
    @Transform(({value}) => 
        typeof value === 'string'
            ? value.trim() || undefined
            : value
    ) 
    // 🔹 Verificamos que el valor recibido sea texto.
    @IsString({
        message : 'La URL del avatar debe ser texto'
    })
    // 🔹 Verificamos que tenga un formato de URL válido.
    // 🔹 Esta validación no comprueba que la imagen exista.
    @IsUrl({}, {
        message : 'avatarUrl debe ser una URL válida'
    })
    // 🔹 Respetamos la longitud definida en la entidad User.
    @MaxLength(255, {
        message : 'La URL del avatar no puede superar 255 caracteres'
    })
    avatarUrl?: string;  


}