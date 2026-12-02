import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { SchoolYear } from "./school-year.entity";
import { User } from "./users.entity";

// 🏫 ESTADO DEL COLEGIO DENTRO DEL SAAS
// 👉 Indica la situación actual del colegio dentro del sistema
// 👉 Permite controlar la implementación, prueba gratuita, suscripción mensual, vencimientos y suspensión al acceso
// 👉 El estado podrá cambiar según las reglas de negocio
// 👉 el SYSTEM_ADMINISTRATOR podrá realizar cambios administrativos
export enum SchoolStatus{

    // 🛠️ Colegio en etapa de implementación
    // 👉 Es el estado inicial de todos los colegios nuevos
    // 👉 Se utiliza mientras configuremos el sistema, registramos usuarios y capacitamos al personal
    // 👉 Todavía NO comienza el mes de prueba gratuita
    // 👉 El SYSTEM_ADMINISTRATOR activará la prueba cuando el colegio esté listo
    // 👉 El tiempo de implementación NO se descuenta del periodo de prueba gratuita
    SETUP = 'SETUP',

    // 🎁 Colegio en su periodo de prueba gratuita
    // 👉 Se asigna cuando el SYSTEM_ADMINISTRATOR activa manualmente la prueba
    // 👉 Por defecto, la prueba dura 1 mes
    // 👉 Puede ampliarse gratuitamente si lo autorizamos
    // 👉 Se debe registrar la fecha de inicio y finalización
    // 👉 Cuando termina, el colegio deberá comenzar a pagar la suscripción mensual para continuar utilizando el sistema
    TRIAL = 'TRIAL',

    // 🪪 Colegio con una suscripción activa
    // 👉 Tiene acceso normal al sistema porque cuenta con una suscripción mensual vigente
    // 👉 Se activa cuando confirmamos su pago mensual
    // 👉 Los pagos podrán realizarse mediante Yape o efectivo
    // 👉 El SYSTEM_ADMINISTRATOR verificará los pagos manualmente
    // 👉 Se deberá registrar la fecha de vencimiento de la suscripción correspondiente
    ACTIVE = 'ACTIVE',

    // ⏳ Colegio con pago pendiente
    // 👉 Su prueba gratuita o suscripción mensual terminó
    // 👉 Todavía dispone de un periodo de gracia
    // 👉 Durante este tiempo podrá regularizar su pago
    // 👉 También se utiliza cuando finaliza la prueba gratuita y el colegio todavia no paga su primera mensualidad
    // 👉 Por ejemplo, podemos ofrecer 7 días de gracia
    // 👉 Durante este periodo podrá continuar utilizando el sistema según las reglas que establezcamos
    // 👉 Si realiza el pago y lo confirmamos, pasará a ACTIVE
    // 👉 Si termina el periodo de gracia sin pagar, el colegio deberá pasar a EXPIRED
    // 👉 Este cambio automático se implementará posteriormente mediante la lógica de NestJS
    PAST_DUE = 'PAST_DUE',

    // 📅 Colegio con suscripción o periodo de prueba vencido
    // 👉 Terminó su periodo de prueba gratuita o suscripción mensual.
    // 👉 También terminó el periodo de gracia correspondiente.
    // 👉 El colegio ya no tiene un periodo de uso vigente.
    // 👉 Se podrán restringir ciertas funcionalidades según las reglas de negocio del sistema.
    // 👉 Sus datos NO deben eliminarse automáticamente.
    // 👉 Podrá reactivarse cuando confirmemos su pago.
    // 👉 Al reactivarlo, debemos actualizar también las fechas correspondientes a su nueva suscripción.
    // 👉 Es diferente de SUSPENDED, que representa una suspensión por decisión administrativa.
    EXPIRED = 'EXPIRED',

    // 🚫 Colegio con el acceso suspendido
    // 👉 El colegio sigue registrado como cliente del sistema.
    // 👉 Su acceso está bloqueado por una decisión administrativa.
    // 👉 Ejemplo: incumplimiento de condiciones del servicio.
    // 👉 El SYSTEM_ADMINISTRATOR puede levantar la suspensión.
    // 👉 No se elimina la información del colegio.
    // 👉 No debe confundirse con el vencimiento de una suscripción.
    // 👉 Al levantar la suspensión, debemos verificar si su prueba gratuita o suscripción todavía está vigente.
    // 👉 NO debemos cambiarlo automáticamente a ACTIVE, porque su suscripción podría haber vencido.
    // 👉 También podría regresar a TRIAL, PAST_DUE o EXPIRED, dependiendo de las fechas y reglas del sistema.
    SUSPENDED = 'SUSPENDED',

    // ❌ Colegio dado de baja
    // 👉 El colegio dejó de utilizar el sistema.
    // 👉 Ejemplo: canceló el servicio o cerró definitivamente.
    // 👉 Ya no se considera un cliente activo.
    // 👉 Su información no se elimina automáticamente.
    // 👉 Puede reactivarse manualmente si vuelve a contratar
    //    el servicio y se cumplen las condiciones establecidas.
    // 👉 El SYSTEM_ADMINISTRATOR deberá autorizar su reactivación.
    // 👉 Antes de reactivarlo, debemos verificar si corresponde
    //    una nueva suscripción o alguna condición especial.
    INACTIVE = 'INACTIVE'
}

// 🏛️ Tipo de institución educativa
// 👉 Permite clasificar el tipo de colegio
export enum InstitutionType{

    // 🏛️ Institución pública administrada por el estado
    PUBLIC = 'PUBLIC',       
    // 💰 Institución privada
    PRIVATE = 'PRIVATE',     
    // 🤝 Institución administrada mediante convenio
    AGREEMENT = 'AGREEMENT'  
}



// 🎓 Niveles educativos que ofrece el colegio
// 👉 Un colegio puede ofrecer uno o varios niveles
// 👉 Mantenemos las cinco combinaciones definidas para el proyecto
export enum LevelsOffered{

    // 👶 Solo Educación Inicial
    INITIAL = 'INITIAL', 
    // 🧒 Solo Educación Primaria
    PRIMARY = 'PRIMARY', 
    // 🧑‍🎓 Solo Educación Secundaria
    SECONDARY = 'SECONDARY', 
     // 🧩 Educación Primaria y Secundaria
    PRIMARY_SECONDARY = 'PRIMARY_SECONDARY',
    // 🌎 Educación Inicial, Primaria y Secundaria
    INITIAL_PRIMARY_SECONDARY = 'INITIAL_PRIMARY_SECONDARY' 
}

// 🏫 Entidad que representa un colegio dentro del sistema SaaS
// 👉 Cada registro corresponde a una institución educativa independiente
// 👉 Aunque todos comparten el mismo backend, cada colegio administra sus propios usuarios, años escolares, matrículas y demás información
@Entity({name : 'schools'}) // 🗃️ Nombre real de la tabla en la BD
export class School {

    // ==============================================
    // 🆔 IDENTIDAD
    // ==============================================

    // 🆔 Identificador único del colegio 
    // 👉 PostgreSQL generará automáticamente un UUID para cada registro
    @PrimaryGeneratedColumn('uuid')  
    id! : string;  

    // ==============================================
    // 🏷️ INFORMACIÓN GENERAL
    // ==============================================

    // 🏫 Nombre oficial del colegio
    // 🔹 Ejemplo: "I.E. San Joaquín"
    @Index() // 🔎 Optimiza búsquedas por nombre (listados, filtros)
    @Column({
        type: 'varchar', 
        length: 150, 
        nullable: false}) // 🏫 Nombre obligatorio
    name! : string;  


    // 🔑 Código interno único del colegio
    // 🔹 Se utiliza para identificar rápidamente la institución
    // 🔹 Debe ser único dentro del sistema
    // 🔹 Ejemplo: SANJOAQUIN, JAVIERHERAUD
    // 👉 La normalización y validación del formato se realizan en el DTO
    @Column({
        type: 'varchar', 
        length: 50, 
        nullable: false, 
        unique: true}) // 🧩 Código único
    code! : string; // 🧩 Código interno (Ej: "JAVIERHERAUD", "IEJAVIERHERAUD")


    // 🧾 RUC del colegio
    // 🔹 Opcional porque algunas instituciones podrían registrarse sin este dato
    // 👉 Cuando existe, no puede repetirse
    // 👉 PostgreSQL permite que varios colegios tengan NULL, porque la restricción UNIQUE solo impide repetir valores existentes
    @Column({
        type: 'varchar',
        length: 11, 
        nullable: true,
        unique: true
    })
    ruc?: string;


    // 📍 Dirección física del colegio
    @Column({
        type: 'text', 
        nullable: true})  
    address?: string;  


    // 📞 Teléfono institucional
    // 🔹 Se almacena como texto para conservar exactamente el número ingresado
    @Column({
        type : 'varchar',
        length: 9,
        nullable: true})  
    phone?: string;  


    // 📧 Correo institucional
    // 👉 Campo opcional y único cuando se proporciona
    // 👉 PostgreSQL crea un índice mediante UNIQUE
    @Column({
        type: 'varchar', 
        length: 150, 
        unique: true, 
        nullable: true}) // 📧  Email (opcional)
    email?: string; // 📧 Correo institucional


     // 👨‍🏫 Nombre de director
     // 👉 Es solamente información descriptiva
     // 👉 No representa una relación con la entidad User
    @Column({
        name: 'director_name', 
        type: 'varchar', 
        length: 150, 
        nullable : true})
    directorName?: string;  


    // ==============================================
    // 🖼️ Branding 
    // ==============================================


    // 🖼️ URL del logo institucional
    @Column({
        name: 'logo_url', 
        type: 'text', 
        nullable: true}) // 🖼️ url del logo (opcional)
    logoUrl?: string;

    // 🏞️ URL de la imagen de portada utilizada por la aplicación
    @Column({
        name : 'cover_image_url', 
        type: 'text', 
        nullable : true})  
    coverImageUrl?: string;
    

    // ==============================================
    // 🌎 UBICACIÓN
    // ==============================================

    // 🇵🇪 Departamento donde se ubica el colegio
    // 🔹 Ejemplo: Lambayeque , La Libertad, Ica
    @Column({
        type: 'varchar', 
        length: 80, 
        nullable : true})  
    department?: string; 

 
    // 🏙️ Provincia donde se ubica el colegio
    // 🔹 Ejemplo: Chiclayo
    @Column({
        type: 'varchar', 
        length: 80, 
        nullable : true})  
    province?: string;  


    // 🧾 Distrito donde se ubica el colegio
    // 🔹 Ejemplo: Tumán, José Leonardo Ortiz
    @Column({
        type: 'varchar',
        length: 80,
        nullable: true
    })
    district?: string;


    // ===============================================
    // 🏛️ CONFIGURACIÓN ACADÉMICA
    // ===============================================


    // 🏛️ Tipo de institución
    // 👉 Solo acepta valores definidos en InstitutionType
    @Column({
        name : 'institution_type',
        type: 'enum', // 🧩 Enum en PostgreSQL
        enum : InstitutionType, // 🧩 Valores permitidos
    })
    institutionType!: InstitutionType; // 🏛️ Pública / Privada / Otro

    
    // 🎓 Niveles educativos que ofrece el colegio
    // 👉 Solo acepta valores definidos en LevelsOffered
    @Column({
        name: 'levels_offered',
        type:'enum', // 🧩 Enum en PostgreSQL
        enum: LevelsOffered, // 🧩 Valores permitidos
    })
    levelsOffered!: LevelsOffered;  



    // ===============================================
    // 💳 INFORMACIÓN DEL SAAS
    // ===============================================


    // 📅 FECHA DE INICIO DE LA PRUEBA GRATUITA
    //
    // ⭐️ trialStartedAt
    // 👉 Almacena cuándo comenzó la prueba gratuita
    // 👉 No se establece al registrar el colegio
    // 👉 El SYSTEM_ADMINISTRATOR activa la prueba manualmente
    //
    // ⭐️ nullable : true = Permite guardar NULL en PostgreSQL
    // 👉 Si el colegio está en SETUP, todavía no tiene una fecha de inicio de prueba
    // ⭐️ Date | null = Date representa una fecha y hora
    // 👉 null significa que todavía no existe
    @Column({
        name: 'trial_started_at',
        type: 'timestamptz',
        nullable: true
    })
    trialStartedAt!: Date | null;

    // 📅 FECHA DE VENCIMIENTO DE LA SUSCRIPCIÓN
    // 
    // ⭐️ subscriptionExpiresAt
    // 👉 Almacena hasta cuándo tiene acceso vigente el colegio
    // 👉 Sirve tanto para la prueba gratuita como para las suscripciones mensuales pagadas
    //
    // 👉 SETUP: No tiene vencimiento porque todavía no comenzó la prueba
    // 👉 TRIAL: Guarda cuándo termina su periodo gratuito
    // 👉 ACTIVE: Guarda hasta cuándo está pagada su suscripción
    // 👉 Si ampliamos la prueba gratuita, actualizaremos esta fecha desde el backend
    //
    // ⭐️ nullable: true:
    // 👉 Permite que no exista una fecha al registrar inicialmente el colegio
    @Column({
        name: 'subscription_expires_at',
        type: 'timestamptz',
        nullable: true
    })
    subscriptionExpiresAt!: Date | null;

 
    // ⏳ FECHA DE FINALIZACIÓN DEL PERIODO DE GRACIA
    //
    // ⭐️ gracePeriodEndsAt:
    // 👉 Almacena hasta cuándo puede regularizar su pago un colegio que tiene una suscripción vencida
    //
    // 👉 Ejemplo:
    //    Vencimiento de suscripción 10/05/2027
    //    Periodo de gracia: 7 días
    //    Fin del periodo de gracia: 17/05/2027
    //
    // 👉 Durante ese periodo, el colegio podrá permanecer en estado PAST_DUE
    //
    // 👉 Cuando termine el periodo de gracia sin pagar, podrá pasar a EXPIRED
    // 👉 Si todavía no corresponde aplicar una gracia, esta propiedad será null
    //
    // ⭐️ IMPORTANTE
    // 👉 La cantidad de días y los cambios de estado se gestionarán posteriormente desde NestJS
    @Column({
        name: 'grace_period_ends_at',
        type: 'timestamptz',
        nullable: true
    })
    gracePeriodEndsAt! : Date | null;

    // ===============================================
    // ✅ ESTADO EL COLEGIO
    // ===============================================
    //
    //
    // 🚦 Estado actual de la institución dentro de SaaS
    // 
    // ⭐️ status: utiliza los valores definidos en ShoolStatus
    // 👉 PostgreSQL asignará SETUP por defecto si no enviamos otro estado al insertar 
    //
    // 👉 Todo colegio inicia como SETUP; todavía NO comienza su prueba gratuida
    // 👉 Cuando el SYSTEM_ADMINISTRATOR active la prueba, cambiará a TRIAL
    // ⭐️ @Index(): Optimiza las consultas y filtros por estado
    //
    // ⭐️ type: 'enum'
    // 👉 PostgreSQL almacena uno de los valores permitidos dentro de SchoolStatus
    @Index() // 🔎 Optimiza consultas por estado
    @Column({
        type : 'enum',
        enum : SchoolStatus,
        default: SchoolStatus.SETUP
    })
    status!: SchoolStatus;


    // ===============================================
    // 🏛️ FUNDACIÓN
    // ===============================================


    // 📅 Fecha de fundación del colegio
    // 👉 Solo almacena la fecha (sin hora)
    // 👉 TypeORM con PostgreSQL suele devolver las columnas 'date' como string YYYY-MM-DD
    // 👉 Por eso la propiedad es string | null, y no Date
    @Column({
        name : 'foundation_date', // 🧾 Nombre real en BD
        type : 'date', // 📅 Solo fecha (sin hora) - lo correcto aquí
        nullable : true, // 🟡 Opcional (muchos colegios no lo registran al inicio)
    })
    foundationDate? : string | null; // 📅 Fecha de fundación del colegio


    // ===============================================
    // 🕒 AUDITORIA
    // ===============================================
    // 🕒 Fecha en la que se creó el registro
    // 👉 TypeORM la asigna automáticamente
    // 👉 Permite saber cuándo registramos el colegio
    // 👉 No representa necesariamente el inicio de su periodo de prueba gratis
    @CreateDateColumn({
        name: 'created_at', 
        type: 'timestamptz'}) // 🕒 Se llena automáticamente al crear
    createdAt! : Date; // 🕒 Fecha de creación


    // 🔄 Fecha de la última modificación
    // 👉 Se actualiza automáticamente cada vez que el registro cambia mediante TypeORM
    @UpdateDateColumn({
        name: 'updated_at', 
        type: 'timestamptz'}) // 🔁 Se actualiza automáticamente al editar
    updatedAt! : Date; // 🔁 Fecha de última actualización


    // ==============================================
    // 👤 CONFIGURACIÓN DE NOMBRES DE USUARIO
    // ==============================================

    // 🏷️ Prefijo utilizado para generar los nombres de usuario del colegio
    // 👉 Cada colegio tendrá un prefijo único dentro del sistema SaaS
    // 👉 Ejemplo: San Joaquín -> SJ
    // 👉 Ejemplo: Javier Heraud -> JH

    // 🔹 Este prefijo se asigna cuando se registra el colegio
    // 🔹 No debe cambiar automáticamente si se modifica el nombre del colegio
    // 🔹 Se utilizará para generar usernames con 6 digitos aleatorios
    // 👉 Ejemplo: SJ-213132, SJ-847291, JH-621902
    //
    // ⭐️ unique : true -> Evita que dos colegios tengan el mismo prefijo
    // ⭐️ El username completo se genera desde NestJS
    // ⭐️ Los 6 dígitos aleatorios no se almacenan en esta entidad
    // ⭐️ El username completo se almacena en la entidad User
    @Column({
        name: 'username_prefix',
        type: 'varchar',
        length: 10,
        nullable: false,
        unique : true
    })
    usernamePrefix! : string;
 

    // ===============================================
    // 🔗 Relaciones
    // ===============================================

    // 🗓️ Un colegio puede tener múltiples años escolares
    // 🔹 Ejemplo: 2025, 2026, 2027...
    @OneToMany(
        () => SchoolYear, // 🗓️ Entidad hija
        (schoolYear) => schoolYear.school, //🔙 Propiedad inversa en SchoolYear
    )
    schoolYears!: SchoolYear[]; // 🗓️ Un colegio tiene muchos años escolares


    
    // 👥 Un colegio puede tener muchos usuarios
    // 👉 Incluye administradores, docentes, estudiantes y apoderados
    // 👉 Esta relación permite que cada colegio administre únicamente sus propios usuarios
    @OneToMany(
        () => User,
        (user) => user.school
    )
    users!: User[]

    
}