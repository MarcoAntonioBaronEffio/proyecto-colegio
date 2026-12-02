// 🧩 Exportamos un enum llamado RoleName
// 🔹 Un enum es una colección de valores constantes
// 👉 Evita usar strings repetidos en todo el proyecto
// 👉 Reduce errores de escritura y mejora el autocompletado
export enum RoleName{
    
    // 🏢 SYSTEM_ADMINISTRATOR
    // 👉 Administrador global de la plataforma SaaS
    // 👉 Puede crear colegios y administrar todo el sistema
    SYSTEM_ADMINISTRATOR = 'SYSTEM_ADMINISTRATOR',

    // 👑 ADMINISTRATOR
    // 👉 Administrador de un colegio específico
    // 👉 Gestiona usuarios, años escolares, grados, aulas, etc.
    ADMINISTRATOR = 'ADMINISTRATOR',

    // 👨‍🏫 TEACHER
    // 👉 Docente del colegio
    // 👉 Gestiona notas, asistencias y actividades académicas
    TEACHER = 'TEACHER',

    // 🎓 STUDENT
    // 👉 Estudiante matriculado en el colegio
    // 👉 Puede consultar información académica
    STUDENT = 'STUDENT',

    // 👨‍👩‍👧 GUARDIAN
    // 👉 Apoderado o tutor del estudiante
    // 👉 Puede consultar información de sus hijos
    GUARDIAN = 'GUARDIAN'

}


// 🔹 ¿Qué es esto?
// 👉 Es un enum (enumeración)
// 👉 Una forma segura de manejar roles

// 🔥 Cómo usarlo en el proyecto:

// 🛡️ En el decorador
// @Roles(RoleName.ADMINISTRATOR)

// 🧠 En el guard
// requiredRoles.includes(user.roleName)
// 👉 user.roleName también debería representar uno de los valores definidos en RoleName

// 🟢 6. user-role.enum.ts
// 👉 Este es solo un CATÁLOGO de roles

/*

    export enum RoleName{
        ADMINISTRATOR = 'ADMINISTRATOR',
        STUDENT = 'STUDENT'
    }

*/

// 💡 En simple: ❗️ "Lista oficial de roles"