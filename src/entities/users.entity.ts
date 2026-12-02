import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Rol } from "./rol.entity";
import { Student } from "./student.entity";
import { Administrator } from "./administrator.entity";  
import { Teacher } from "./teacher.entity";
import { Guardian } from "./guardian.entity";
import { SystemAdministrator } from "./system_administrator.entity";
import { School } from "./school.entity";


// 🔗 RELACIONES UNO A UNO (PERFILES DEL USUARIO)

// 💡 La entidad User contiene la información común para todos los usuarios del sistema:
// 🔹 Nombre, username, contraseña, rol
// 👉 Cada perfil almacena información específica según el tipo de usuario:
// 👑 SystemAdministrator, 👨‍💼 Administrator, 🧑‍🏫 Teacher, 🎓 Student, 🧑‍🧑‍🧒‍🧒 Guardian

// ⚠️ Un usuario solo debería tener uno de estos perfiles

// 📊 Estados posibles de un usuario
export enum UserStatus{

    // ✅ Puede ingresar normalmente
    ACTIVE = 'ACTIVE',

    // ❌ Usuario dado de baja
    // ❌ Docente ya no trabaja
    // ❌ Apoderado eliminado
    INACTIVE = 'INACTIVE'
}


export enum RoleName {
    GUARDIAN = 'GUARDIAN',
    STUDENT = 'STUDENT',
    TEACHER = 'TEACHER',
    ADMINISTRATOR = 'ADMINISTRATOR',
    SYSTEM_ADMINISTRATOR = 'SYSTEM_ADMINISTRATOR'
}



// ✅ Como estamos armando un sistema que va a crecer, autenticar usuarios de diferentes roles, UUID es la opción más profesional y segura

// 🔹 @Entity -> Decorador de TypeORM que indica que esta clase representa una tabla en la base de datos.
// ✅ {name: 'users'} especifica que la tabla en PostgreSQL se llamará "users".
@Entity({name : 'users'})

// 🔹 Clase que modela la entidad "Users" y sus columnas
export class User {


    // 🔹 @PrimaryGeneratedColumn('uuid') -> Indica que este campo es la clave primaria (PRIMARY KEY).
    // 🔹 Se generará automáticamente usando un UUID (identificador único universal).
    // ✔️ Ventaja: Más seguro que un ID incremental.
    @PrimaryGeneratedColumn('uuid')
    id!: string; // Campo 'id' que almacenará el UUID generado


    // 🔹 @Column() -> Define una columna de la tabla.
    // 🔹 type: 'varchar' -> tipo de texto variable.
    // 🔹 length: 30 -> Máximo 30 caracteres.
    // 🔹 unique: true -> No pueden existir dos usuarios con el mismo username.
    // ⚠️ Se usa para almacenar el nombre de usuario.
    // 👉 Este username será utilizado para iniciar sesión junto con la contraseña.
    //
    // ⭐️ Generación automática del username
    // 👉 El username será generado por NestJS al registrar al usuario
    //
    // 🏫 El prefijo se obtiene desde la entidad School
    // 👉 Colegio San Joaquin -> SJ
    // 👉 Colegio Javier Heraud -> JH
    //
    // 🎲 Se generará un número aleatorio de 6 dígitos
    // 👉 Ejemplo: SJ-213132 , JH-621903
    //
    // 🔹 unique : true -> PostgreSQL impide guardar usernames repetidos
    // 🔹 Si existe una coincidencia, el Service deberá generar otro
    // 🔹 El username generado se guardará en esta propiedad
    //
    // 👑 EXCEPCIÓN:
    // 👉 SYSTEM_ADMINISTRATOR no pertenece a ningún colegio
    // 👉 Su username podrá asignarse manualmente
    @Column({
        type : 'varchar',
        length : 30,
        unique : true
    })
    username! : string; // 👤 Nombre de usuario


    // ❌ ANTES:
    //
    // 🔹 @Column() -> Define una columna de la tabla.
    // - type: 'varchar' -> tipo de texto variable.
    // - length: 150 -> Máximo 150 caracteres.
    // ⚠️ Se usaba para almacenar el correo electrónico del usuario.
    //
    // @Column({type : 'varchar', length : 150, unique : true})
    // email! : string; // Propiedad 'email'.



    // 🔹 Column() -> Define la columna "firstName".
    // 🔹 Almacena el nombre del usuario.
    // 🔹 VARCHAR de hasta 80 caracteres.
    @Column({
        type : 'varchar',
        length: 80
    })
    firstName! : string; // 👤 Nombres del usuario.



    // 🔹 Column(...) -> Define columna para el apellido
    // 🔹 type : 'varchar' -> texto variable
    // 🔹 length : 80 -> máximo 80 caracteres
    @Column({
        type : 'varchar',
        length : 80
    })
    lastName! : string; // 👤 Apellidos del usuario



    // 🔹 @Column() -> Define una columna para guardar el HASH de la contraseña.
    // ⚠️ Nunca se almacena la contraseña en texto plano.
    // 🔹 Se recomienda hashing con bcrypt u otro algoritmo seguro.
    // 🔹 select : false -> Ocultará este campo por defecto en las respuestas JSON
    @Column({
        type: 'varchar',
        length: 200,
        select : false
    })
    passwordHash! : string; // 👤 El hash puede ser largo, por eso length : 200



    // 🔹 ManyToOne() -> Define la relación de MUCHOS usuarios -> 1 rol.
    // - () => Rol -> Indica que se relaciona con la entidad Rol.
    // - eager: false 
    // 👉 El rol NO se cargará automáticamente
    // 👉 Si necesitamos el rol deberemos solicitarlo mediante relations.
    // 🔹 nullable: false -> un usuario NO puede existir sin un rol.
    // 🔹 onDelete : 'RESTRICT' -> si un rol tiene usuarios asignados, no puede eliminarse.
    // ⭐️ Siempre define el FK en el lado de ManyToOne cuando modeles en TypeORM
    @ManyToOne(
        () => Rol,
        {
            eager: false,
            nullable: false,
            onDelete : 'RESTRICT'
        }
    )

    // 🔹 JoinColumn() -> Define la columna física de clave foránea en la tabla "users".
    // ⭐️ 'role_id' es la COLUMNA "FK" REAL en la tabla "users" (base de datos)
    // ⭐️ 'role' es la propiedad de relación en TypeORM (objeto Rol en memoria)
    // 🔹 Se usa para personalizar la columna que representa la relación en la base de datos.
    // 🔹 Por defecto, TypeORM ya crea una columna automáticamente cuando usas la relación @ManyToOne.
    // - name: 'role_id' -> El nombre de la columna FK será role_id
    @JoinColumn({name: 'role_id'})
    role! : Rol; // Relación con la entidad Rol (cada usuario tiene un rol).
 


    // 🔹 @Column (..., nullable : true) -> columna opcional (puede ser Null)
    // - type : 'varchar' -> texto
    // - length : 20 -> máximo 20 caracteres
    @Column({
        type : 'varchar',
        length: 20,
        nullable : true
    })
    phone?: string; // ❓ "?" -> en TypeScript indica que puede no existir




    // 🔹 Column (..., nullable : true) -> columna opcional (puede ser Null)
    // 🔹 type : 'varchar' -> texto variable
    // 🔹 length : 255 -> Suficiente para una dirección completa
    // 👉 Permite almacenar: 🔹 Calle, Avenida, Urbanización, Referencia
    // 👉 Ejemplo: Av. Ramón Castilla - Block 17 B3 - Tumán
    @Column({
        type : 'varchar',
        length : 255, 
        nullable : true
    })

    // 🏠 Dirección del usuario
    address?: string;




    // 🔹 @Column(..., nullable: true) -> URL del avatar, opcional
    // - length : 255 -> típico para URLs
    @Column({
        type: 'varchar',
        length: 255,
        nullable: true
    })
    avatarUrl?: string; // 🖼️ URL opcional del avatar


    // 📊 Estado actual del usuario dentro del sistema
    // 👉 Permite habilitar o deshabilitar cuentas sin eliminarlas físicamente
    // 👉 Muy útil para mantener historial y relaciones en la base de datos

    // 🔹 Ejemplo:
    // ✅ ACTIVE   -> Puede iniciar sesión y usar el sistema
    // ❌ INACTIVE -> Cuenta suspendida o dado de baja
    @Column({ 
        type : 'enum',
        enum : UserStatus,
        default : UserStatus.ACTIVE
    })
    status! : UserStatus;



    // 🔹 @CreateDateColumn() -> Columna asignada automáticamente por TypeORM con la fecha/hora en que se 
    // insertó el registro (al momento de crear al usuario).
    @CreateDateColumn()
    createdAt! : Date; // Fecha de creación




    // 🔹 UpdateDateColumn() -> Similar a createdAt, pero se actualiza automáticamente cada vez que el registro
    // se modifica.
    @UpdateDateColumn()
    updatedAt! : Date; // Fecha de última actualización




    // ====================================================
    // RELACIONES UNO A UNO
    // ====================================================


    // 🎓 Relación User <-> Student
    // 👉 Un User puede tener UN Student
    // 👉 Un Student tiene UN User

    // User ------- Student
    //  1      ↔️      1

    // ❓ -> Puede no existir porque no todos los usuarios son alumnos

    // 🔹 User puede existir sin Student
    @OneToOne(
        () => Student,
        (student) => student.user
    )
    student? : Student; 



    // ---------------------------


    // 👑 Relación User <-> SystemAdministrator
    // 👉 Un User puede representar a un superAdministrador de la plataforma
    // 👉 Un SystemAdministrator tiene asociado a un único User

    // User --------- SystemAdministrator
    //  1       ↔️           1

    // 💡 Este perfil tiene privilegios globales sobre todo el SaaS
    // 👉 Puede crear colegios
    // 👉 Puede administrar múltiples instituciones
    // 👉 Puede generar administradores de colegios

    // ❓ Es opcional porque la mayoría de usuarios NO serán superAdministradores
    @OneToOne(
        () => SystemAdministrator,
        (systemAdministrator) => systemAdministrator.user
    )
    systemAdministrator?: SystemAdministrator;



    // ---------------------------


    // 👨‍💼 Relación User <-> Administrator
    // 👉 Un usuario puede ser administrador
    // 👉 Pero también puede no serlo
    @OneToOne(
        () => Administrator,
        (admin) => admin.user
    )
    administrator?: Administrator;



    // ---------------------------


    // 👨‍🏫 Relación User <-> Teacher
    // 👉 Un usuario puede representar un docente 
    @OneToOne(
        () => Teacher,
        (teacher) => teacher.user
    )
    teacher?: Teacher;



    // ---------------------------


    // 👨‍👩‍👧 Relación User <-> Guardian
    // 👉 Representa al apoderado
    // 👉 Puede ser padre, madre o tutor legal
    @OneToOne(
        () => Guardian,
        (guardian) => guardian.user
    )
    guardian?: Guardian;




    // 🏫 RELACIÓN USER -> SCHOOL
    // 👉 Muchos usuarios pueden pertenecer a un mismo colegio

    // 🔹 Ejemplo:
    //
    // Colegio San Joaquín
    //
    // |-- Administrador
    // |-- Docente de Matemática
    // |-- Apoderado María
    //
    // 🔹 Todos ellos compartirán el mismo "school_id"

    // 🔹 Relación:
    //
    // School 1 ------- N Users

    @Index()
    @ManyToOne(

        () => School, // 🏫 Entidad padre (colegio)

        (school) => school.users, // 🔙 Propiedad inversa en School

        {

            // ⚠️ IMPORTANTE PARA EL SaaS
            // 🔹 El campo puede ser null porque existe el rol SYSTEM_ADMINISTRATOR
            // 🔹 Un System Administrator administra TODA la plataforma, por lo tanto NO pertenece a un colegio específico
            nullable: true

        }

    )

    @JoinColumn({
        name : 'school_id'
    }) // 🗂️ Nombre real de la clave foránea en PostgreSQL

    // 🏫 Colegio al que pertenece el usuario
    // 🔹 Será NULL para los usuarios con rol SYSTEM_ADMINISTRATOR
    // 🔹 Los demás roles (ADMINISTRATOR, TEACHER, STUDENT y GUARDIAN) deben pertenecer obligatoriamente a un colegio
    // 🔹 Esta validación debe realizarse en la capa de negocio (Service) ya que la base de datos permite NULL para soportar
    //   a superadministradores.
    school?: School;

}


// 🏫 RELACIÓN DE LOS ROLES CON SCHOOL

// SYSTEM_ADMINISTRATOR -> school_id = NULL
// ADMINISTRATOR        -> school_id (obligatorio)
// TEACHER              -> school_id (obligatorio)
// STUDENT              -> school_id (obligatorio)
// GUARDIAN              -> school_id (obligatorio)