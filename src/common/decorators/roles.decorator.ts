// 📦 Importamos SetMetadata desde NestJS
// 🔹 SetMetadata permite "pegar información" (metadata) a un endpoint
// 👉 Esa información luego será leída por los Guards (como RolesGuard)
import { SetMetadata } from "@nestjs/common";


// 🧠 ¿QUÉ ESTAMOS CREANDO AQUÍ?
// 👉 Un decorador personalizado llamado @Roles()
// 👉 Sirve para definir QUIÉN puede acceder a un endpoint


// 🏷️ Exportamos una constante llamada Roles
// 🔹 (...roles: string[]) = rest operator
// 👉 Significa que podemos enviar uno o varios roles
//
// 🔥 Ejemplo:
//
// @Roles('ADMINISTRATOR')
//
// o:
//
// @Roles('ADMINISTRATOR', 'TEACHER')
export const Roles = (...roles: string[]) =>  

    // 🧠 SetMetadata(clave, valor)
    // 👉 clave: 'roles'
    // 👉 valor: el array de roles que enviamos
    SetMetadata('roles', roles);


// 🧠 ¿Qué está pasando realmente?
//
// 👉 Cuando usamos:
//
// @Roles('ADMINISTRATOR', 'STUDENT', 'GUARDIAN', 'TEACHER')
// @Get()
// findAll(){}
//
// 🔥 Internamente podemos imaginar que NestJS guarda algo así:
//
// {
//     handler: findAll,
//     metadata: {
//         roles: [
//             'ADMINISTRATOR',
//             'STUDENT',
//             'GUARDIAN',
//             'TEACHER'
//         ]
//     }
// }


// 🧠 ¿Quién usa esa metadata?
// 👉 Nuestro RolesGuard 👈
//
// 🔥 El Guard hace algo como:
//
// const requiredRoles = this.reflector.getAllAndOverride<string[]>(
//     'roles',
//     [
//         context.getHandler(),
//         context.getClass()
//     ]
// );


// 🧠 Traducción:
//
// 👉 "Oye NestJS..."
//
// 🔍 Busca si este endpoint o controller tiene metadata llamada 'roles'
//
// 👉 Si encuentra:
//
// requiredRoles = ['ADMINISTRATOR', 'STUDENT', ...]
//
// 👉 Si NO encuentra:
//
// requiredRoles = undefined


// ⭐️ SetMetadata permite crear decoradores personalizados que guardan información (metadata)
//
// 👉 Ejemplo:
//
// @Public()
// guarda:
//
// { isPublic: true }
//
// @Roles('ADMINISTRATOR')
// guarda:
//
// { roles: ['ADMINISTRATOR'] }
//
// 🔥 Esa metadata NO hace nada por sí sola
//
// 👉 Los Guards la leen para tomar decisiones


// 💡 Ejemplos:
//
// isPublic = true
// 👉 JwtAuthGuard permite pasar sin exigir JWT
//
// roles = ['ADMINISTRATOR']
// 👉 RolesGuard valida si el usuario autenticado tiene ese rol


// 🟠 4. roles.decorator.ts
// 👉 Este define QUIÉN puede entrar 👤
//
// 🔥 Ejemplo:
//
// @Roles('ADMINISTRATOR')
//
// 💡 En simple:
//
// ❗️ "Solo un usuario con rol ADMINISTRATOR puede pasar"