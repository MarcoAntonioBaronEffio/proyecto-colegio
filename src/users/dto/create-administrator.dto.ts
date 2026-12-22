import { Transform } from "class-transformer";
import { IsEnum, IsNotEmpty, IsOptional, IsSemVer, IsString, IsUUID, MaxLength, MinLength } from "class-validator";
import { DocumentType } from "src/common/enums/document-type.enum";
import { CreateUserDto } from "./create-user.dto";


// ============================================================
// 🛡️ CREATE ADMINISTRATOR DTO
// ============================================================

// 🔹 Este DTO contiene los datos necesarios para registrar un usuario con el rol ADMINISTRATOR
// 🔹 Un ADMINISTRATOR representa al director, encargado o administrador de un colegio
// 🔹 A diferencia del SYSTEM_ADMINISTRATOR, siempre deberá pertenecer a un colegio
//
//
// ========================================================
// 🧬 Herencia
// ========================================================
//
// 🔹 Mediante extends heredamos las propiedades y validaciones de CreateUserDto
// 🔹 Esto significa que no necesitamos volver a declarar los siguientes campso:
// 👤 firstName, 👤 lastName, 🔐 password, 📱 phone?, 🖼️ avatarUrl?
// 🔹 Solamente agregaremos las propiedades específicas de un Administrator: 📄 documentType, 🔢 documentNumber, 🏫 schoolId?


// 🛡️ Contiene todos los datos necesarios para registrar un ADMINISTRATOR
// 🧬 Hereda: 📧 email, 🔐 password, 👤 firstName, 👤 lastName , 📱 phone? , 🖼️ avatarUrl?
// ✚ Agrega: 📄 documentType, 🔢 documentNumber, 🏫 schoolId?
// 🔐 El rol NO viene desde el frontend
// 👉 El backend utilizará directamente RoleName.ADMINISTRATOR
export class CreateAdministratorDto extends CreateUserDto{

    // ========================================================
    // 📄 Tipo de documento
    // ========================================================
    // 
    // 🔹 El tipo de documento es obligatorio
    // 🔹 No permitimos que el campo esté vacío, ni sea null o undefined
    @IsNotEmpty({ message: 'El tipo de documento es obligatorio' })

    // 🔹 IsEnum verifica que el valor recibido pertenezca al enum DocumentType
    // 🔹 Esto evita que el frontend pueda enviar cualquier tipo de documneto arbitrario
    @IsEnum(DocumentType,{ message : 'Tipo de documento no válido' })

    // 🔹 La propiedad utiliza DocumentType como tipo en lugar de utilizar directamente string
    // 🔹 Esto permite trabajar con los valores definidos en nuestro enum
    documentType!: DocumentType;




    // ========================================================
    // 🔢 Número de documento
    // ========================================================

    // 🔹 Verificamos que el valor recibido sea texto antes de aplicar trim()
    // 🔹 Eliminamos los espacios innecesarios al inicio y al final del documento
    // 📌 Ejemplo: "  12345678 " -> "12345678"
    @Transform(({value}) => 
        typeof value === 'string'
            ? value.trim()
            : value
    )
    // 🔹 El número de documento es obligatorio
    @IsNotEmpty({ message: 'El número de documento es obligatorio' })
    
    // 🔹 El documento debe recibirse como texto
    // 🔹 No utilizamos number porque algunos documentos pueden contener letras o comenzar con ceros
    // 📌 Ejemplo: "01234567" | "AB123456"
    @IsString({ message: 'El número de documento debe ser texto' })
    
    // 🔹 Establecemos una longitud máxima de 20 caracteres
    // 🔹 Esto permite admitir diferentes tipos de documentos sin limitarnos exclusivamente al DNI peruano
    @MaxLength(20, { message : 'El número de documento no puede superar 20 caracteres' })
    
    // ⚠️ Estas validaciones son generales
    // 🔹 Todavía no verificamos que un DNI tenga exactamente 8 dígitos numéricos
    // 🔹 Tampoco verificamos aqui si el documento ya existe en la base de datos
    // 🔹 La validación de duplicados será responsabilidad del servicio y de las restricciones de la base de datos
    documentNumber!: string;


    // ========================================================
    // 🏫 ID del colegio
    // ========================================================
    //
    // 🔹 Identifica el colegio al que pertenecerá el administrador que estamos registrando
    // 🔹 Esta propiedad es opcional dentro del DTO porque existen dos escenarios de registro
    //
    // ========================================================
    // 👑 Escenario 1: SYSTEM_ADMINISTRATOR
    // ========================================================
    //
    // 🔹 El administrador del sistema no pertenece a ningún colegio
    // 🔹 Por lo tanto, necesita seleccionar el colegio desde el frontend
    // 🔹 Android enviará el ID del colegio seleccionado mediante esta propiedad
    // 🔹 El backend deberá verificar que el ID haya sido enviado y que el colegio exista
    //
    // ========================================================
    // 🛡️ Escenario 2: ADMINISTRATOR
    // ========================================================
    //
    // 🔹 Un ADMINISTRATOR ya pertenece a un colegio
    // 🔹 Cuando registre a otro administrator, no necesitará enviar schoolId desde el frontend
    // 🔹 El backend obtendrá el schoolId del usuario autenticado a partir del JWT validado: req.user.schoolId
    // 🔹 El nuevo admistrador deberá pertenecer al mismo colegio que el administrator autenticado
    // 🔹 Si intenta enviar el ID de otro colegio, el backend deberá rechazar la petición
    //
    // 🔹 Permite que la propiedad no sea enviada
    // 🔹 Esto NO significa que podamos un ADMINISTRATOR sin colegio
    // 🔹 El backend deberá garantizar que exista un shoolId antes de completar el registro
    @IsOptional()
    
    // 🔹 Si recibimos un valor, verificamos que tenga el formato de un UUID versión 4 válido
    // 🔹 Este decorador solamente valida el formato
    // 🔹 No comprueba que el colegio exista realmente en nuestra base ded atos
    @IsUUID('4',{ message: 'schoolId debe ser un UUID válido'})
    
    // 🔹 El operador ? indica que esta propiedad puede omitirse al realizar la petición HTTP
    // 🔹 El schoolId definitivo será determinado por el backend dependiendo del usuario autenticado
    schoolId? : string;


}