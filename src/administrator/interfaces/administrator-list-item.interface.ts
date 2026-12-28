// 🔹 Importamos el enum DocumentType.
// 🔸 Define los tipos de documentos de identidad permitidos, como DNI o PASSPORT.
import { DocumentType } from "src/common/enums/document-type.enum";

// 🔹 Importamos el enum UserStatus.
// 🔸 Define los posibles estados de la cuenta de un usuario.
import { UserStatus } from "src/entities/users.entity";

// 🔹 AdministratorListItem es una interfaz de TypeScript.
// 🔸 Define la estructura que tendrá cada administrador devuelto en el listado.
// 🔸 Agrupa información proveniente de las entidades Administrator, User y School.
// 🔸 Se utiliza como contrato de respuesta para el frontend.
// 🔸 Permite especificar qué información queremos devolver al cliente.
// 🔸 No crea ninguna tabla ni columna en la base de datos.
export interface AdministratorListItem {


    // ==========================================
    // 🆔 Identificadores
    // ==========================================
    //
    // 🔹 Identificador único (UUID) del perfil de administrador.
    // 🔸 Proviene de Administrator.id.
    administratorId : string;
    //
    // 🔹 Identificador único (UUID) de la cuenta de usuario.
    // 🔸 Proviene de User.id
    userId: string;

    // ==========================================
    // 👤 Información del usuario (User)
    // ==========================================
    //
    // 🔹 Nombre de usuario generado automáticamente por el backend
    // 🔸 Ejemplo: SJ-994262.
    username : string;

    // 🔹 Nombres del administrador
    firstName: string;

    // 🔹 Apellidos del administrador
    lastName: string;

    // 🔹 Número de teléfono del administrador.
    // 🔸 Puede ser null si no fue proporcionado.
    phone: string | null;

    // 🔹 Estado actual de la cuenta del usuario.
    // 🔸 Sus posibles valores están definidos en el enum UserStatus.
    status: UserStatus;

    // ==========================================
    // 📄 Información del Administrador (Administrator)
    // ==========================================
    //
    // 🔹 Tipo de documento de identidad del administrador.
    // 🔸 Sus posibles valores están definidos en el enum DocumentType.
    documentType: DocumentType;

    // 🔹 Número del documento de identidad del administrador.
    // 🔸 Se maneja como string para conservar posibles ceros iniciales
    documentNumber: string;


    // ==========================================
    // 🏫 Información del colegio (School)
    // ==========================================
    //
    // 🔹 Objeto que contiene la información básica del colegio asignado.
    // 🔸 Devolvemos únicamente su identificador y nombre para evitar enviar información innecesariamente al frontend.
    // 🔸 El objeto completo puede ser null si el usuario no tiene un colegio asociado.
    school: {

        // 🔹 Identificador único (UUID) del colegio.
        id: string;

        // 🔹 Nombre de la institución educativa.
        // 🔸 Ejemplo: I.E. San Joaquín.
        name: string;

    } | null;

    // ==========================================
    // 📅 Fechas del perfil de Administrador
    // ==========================================
    //
    // 🔹 Fecha y hora en la que se creó el perfil de administrador.
    // 🔸 Proviene de Administrator.createdAt.
    createdAt: Date;

    // 🔹 Fecha y hora de la última actualización del perfil de administrador.
    // 🔸 Proviene de Administrator.updateAt.
    updatedAt: Date;


    













}
