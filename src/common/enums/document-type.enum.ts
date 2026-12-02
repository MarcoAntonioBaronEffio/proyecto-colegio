// 📄 Tipos de documento admitidos por el sistema

// 👉 Esto permite registrar estudiantes, administradores, docentes y apoderados:
// ✅ Peruanos (DNI)
// ✅ Extranjeros con pasaporte
// ✅ Extranjeros con Carné de Extranjería
// ✅ Personas con Permiso Temporal de Permanencia
//
// 🧠 Mucho más flexible que tener solamente un campo "dni"
export enum DocumentType {

    // 🇵🇪 Documento Nacional de Identidad
    DNI = 'DNI',

    // 🌎 Pasaporte
    PASSPORT = 'PASSPORT',

    // 🪪 Carné de Extranjería
    CE = 'CE',

    // 📄 Permiso Temporal de Permanencia
    PPT = 'PPT'
 
}