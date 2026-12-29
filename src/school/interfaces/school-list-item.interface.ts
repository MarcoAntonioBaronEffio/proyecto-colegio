 

// 🔹 Importamos los enums definidos en la entidad School.
// 🔸 Nos permiten reutilizar los valores establecidos en nuestra entidad.
import { 
    InstitutionType, 
    LevelsOffered, 
    SchoolStatus 
} from "src/entities/school.entity";


// 🏫 Interfaz que define la estructura de cada colegio en el listado.
// 🔹 Establece las propiedades y los tipos de datos que recibirá el frontend.
// 🔸 Se utilizará en el método findAll() de SchoolService.
export interface SchoolListItem{

    // ==========================================
    // 🆔 Identificación
    // ==========================================

    // 🔹 Identificador único del colegio (UUID).
    id: string;

    // 🔹 Nombre oficial del colegio.
    name: string;

    // 🔹 Número de RUC del colegio.
    ruc: string | null;

    // ==========================================
    // 📞 Información de contacto
    // ==========================================

    // 🔹 Dirección física del colegio.
    address: string | null;

    // 🔹 Número de teléfono institucional.
    phone: string | null;

    // 🔹 Correo electrónico institucional.
    email: string | null;

    // 🔹 Nombre del director del colegio.
    directorName : string | null;

    // ==========================================
    // 🖼️ Identidad visual
    // ==========================================

    // 🔹 URL del logotipo institucional.
    logoUrl: string | null;

    // ==========================================
    // 🌎 Ubicación geográfica
    // ==========================================
    
    // 🔹 Departamento donde se ubica el colegio.
    department: string | null;

    // 🔹 Provincia donde se ubica el colegio.
    province: string | null;

    // 🔹 Distrito donde se ubica el colegio.
    district: string | null;

    // ==========================================
    // 🎓 Configuración académica
    // ==========================================

    // 🔹 Tipo de institución educativa.
    // 🔸 PUBLIC, PRIVATE o AGREEMENT.
    institutionType: InstitutionType;

    // 🔹 Niveles educativos que ofrece el colegio.
    levelsOffered: LevelsOffered;

    // ==========================================
    // 🚦 Estado del colegio
    // ==========================================

    // 🔹 Estado actual del colegio dentro del sistema SaaS.
    // 🔸 SETUP, TRIAL, ACTIVE, PAST_DUE, EXPIRED, SUSPENDED o INACTIVE.
    status: SchoolStatus;

    // ==========================================
    // 🕒 Auditoría
    // ==========================================

    // 🔹 Fecha y hora de creación del registro.
    createdAt: Date;

    // 🔹 Fecha y hora de la última actualización.
    updatedAt: Date;

}

// ✅ ¿Qué campos estamos excluyendo?
// 👉 Para el listado general te propongo excluir los siguientes campos.
//
// 🏷️ Campo                     ⚪️ Motivo
// 🔹 coverImageUrl             Se utilizará en la pantalla de detalle.
// 🔹 foundationDate            Información complementaria del colegio.
// 🔹 usernamePrefix             Información interna para generar usuarios.
// 🔹 trialStartedAt            Gestión del periodo de prueba
// 🔹 subscriptionExpiresAt     Gestión de la suscripción.
// 🔹 gracePeriodEndsAt         Gestión del periodo de gracia.
//
// Estos campos seguirán existiendo en nuestra entidad y podremos devolverlos al consultar un colegio por su ID.
//
// Importante: La interfaz por sí sola no elimina propiedades de la respuesta JSON. 




















