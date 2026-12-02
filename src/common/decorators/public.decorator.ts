// 📦 Importamos SetMetadata desde NestJS
// 👉 Viene del core de NestJS (@nestjs/common)

// 🧠 ¿Qué es SetMetadata?
// 🔹 Es una función que permite "adjuntar información extra" (metadata) a clases o métodos (controllers o endpoints)
// 🔥 Esa metadata NO afecta directamente la ejecución del código, pero sí puede ser LEÍDA después por otros componentes como:
// - Guards 🛡️
// - Interceptors 🔄
// - Pipes 🧪

// 💡 Es como ponerle una "etiqueta invisible" a un endpoint

// 🧠 ¿Qué es METADATA?
// 👉 Metadata = "información adicional" que le colocas a algo
// 👉 En este caso: a un endpoint
// 🔥 Ejemplo mental:
//
// @Public()
// login()
//
// 👉 Eso NO cambia la lógica del método
// 👉 Solo le agrega una "etiqueta invisible"
import { SetMetadata } from "@nestjs/common";


// 🧩 CREAMOS NUESTRO DECORADOR PERSONALIZADO
// ⭐️ SetMetadata NO crea solamente un objeto
// ⭐️ SetMetadata CREA el DECORADOR completo
// 👉 Aquí estamos creando un DECORADOR llamado @Public()
// 👉 Y ese decorador, cuando se usa, guarda metadata: { isPublic: true }

// 🧠 SEPARA ESTO EN TU CABEZA
// 🧩 1. @Public() -> Es el decorador (lo que usamos en el endpoint)
// 🧩 2. { isPublic: true } -> Es la METADATA (la información que se guarda)

// 👉 ¿Ni bien ponemos @Public() ya se agrega la metadata?
// 👉 Sí, cuando NestJS procesa el decorador

// ⭐️ IMPORTANTE:
// 👉 La metadata se CREA cuando utilizamos el decorador @Public()
//
// 🔥 Ejemplo:
//
// @Public()
// @Post('login')
// login()
//
// 👉 AHÍ NestJS guarda internamente algo equivalente a:
//
// metadata = {
//     isPublic: true
// }

export const Public = () => 
    
    // 🔥 SetMetadata(clave, valor)
    // 👉 clave: nombre de la metadata = 'isPublic'
    // 👉 valor: lo que queremos guardar = true
    SetMetadata('isPublic', true);


// 🧠 ¿Qué significa esto?
// 👉 Estamos diciendo:
//
// 🔥 "A este endpoint agrégale una etiqueta que diga: isPublic = true"


// 👉 Internamente podemos imaginarlo así:
//
// {
//     handler: login,
//     metadata: {
//         isPublic: true
//     }
// }


// 🧠 ¿Quién usa esa metadata?
// 👉 Nuestro JwtAuthGuard 👈
//
// 🔥 Aquí es donde TODO se conecta
//
// 🔹 Ejemplo dentro del Guard:
//
// const isPublic = this.reflector.getAllAndOverride<boolean>(
//     'isPublic',
//     [
//         context.getHandler(),
//         context.getClass()
//     ]
// );


// 🧠 Traducción de esa línea:
//
// 👉 "Oye NestJS..."
//
// 🔍 Busca primero en el endpoint (handler)
// 🔍 Luego busca en el controller (class)
//
// 👉 Y dime si existe una metadata llamada:
//
// 'isPublic'


// 🧠 Flujo completo
//
// 1️⃣ Llega la request
//
// 👉 POST /auth/login
//
// 2️⃣ Se ejecuta JwtAuthGuard
//
// 3️⃣ El Guard utiliza Reflector para buscar:
//
// isPublic
//
// 4️⃣ Si encuentra @Public():
//
// 👉 isPublic = true
//
// Entonces:
//
// if(isPublic){
//     return true; // ✅ Deja pasar SIN exigir JWT
// }
//
// 5️⃣ Si NO tiene @Public():
//
// 👉 isPublic será undefined o false
//
// 👉 Entonces el Guard continúa con:
//
// super.canActivate(context)
//
// 👉 Passport + JwtStrategy exigirán y validarán el JWT


// 🔥 Diferencia importante:
//
// @Public()
// 👉 Indica que la ruta NO necesita autenticación mediante JWT
//
// AuthGuard('jwt')
// 👉 Se encarga de proteger una ruta utilizando la estrategia JWT
//
// @Roles('ADMINISTRATOR')
// 👉 Restringe una ruta según el rol del usuario


// 🟣 3. public.decorator.ts
// 👉 Este es el PASE LIBRE 🟢
//
// 🧠 ¿Qué hace?
// 👉 Marca rutas como públicas
//
// 🔥 Ejemplo:
//
// @Public()
// @Post('login')
//
// 💡 En simple:
//
// ‼️ "Esta ruta puede ejecutarse sin enviar un JWT"