// 📦 Información que viaja dentro del JWT

// 🔹 Lo utilizaremos para :
// 1️⃣ signToken(user: JwtPayload)
// 👉 TypeScript sabe exactamente qué datos pueden guardarse dentro del JWT
//
// 2️⃣ JwtStrategy: async validate (payload: JwtPayload)
// 👉 TypeScript sabe exactamente qué datos se recuperan del JWT
//
// 3️⃣ AuthRequest: export interface AuthRequest extend Request { user: JwtPayload }
// 👉 TypeScript sabe exactamente qué propiedades existen dentro de req.user
//
// 4️⃣ Controllers: @Req() req: AuthRequest
// 👉 Podemos acceder de forma segura a: 
//    req.user.sub | req.user.username | req.user.roleId | req.user.roleName | req.user.schoolId

// ✅ Flujo completo
// 🔹 signToken()
// 🔹 JwtStrategy.validate()
// 🔹 AuthRequest.user
// 🔹 Controllers

export type JwtPayload = {
   
    // 🆔 Id del usuario
    sub: string;

    // 👤 Nombre de usuario
    username: string;

    // --------------------------------------------------------------------------------------------------------------------------------------------
    // ❌ ANTES: EMAIL
    // --------------------------------------------------------------------------------------------------------------------------------------------

    // 📧 Correo electrónico
    // email: string;

    // 🎭 ID del rol
    roleId : string;

    // 🏷️ Nombre del rol
    roleName : string;

    // 🏫 ID del colegio al que pertenece el usuario 
    // 🔹 Es opcional porque SYSTEM_ADMINISTRATOR no pertenece a ningún colegio
    schoolId?: string;

}