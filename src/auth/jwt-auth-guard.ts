// ✅ Importamos ExecutionContext e Injectable desde NestJS
// ⭐️ ExecutionContext -> representa el contexto de la request (request, handler, controller)
// ⭐️ El contexto de ejecución es toda la información que NestJS conoce sobre la acción que está intentando ejecutar en ese momento
// 🔹 Permite conocer información como:
// 👉 El método del controller que se intentará ejecutar
// 👉 El controller al que pertenece ese método
// 👉 El tipo de ejecución: HTTP, WebSocket
// 👉 Los argumentos de la ejecución
//
// 🌎 Cuando trabajamos con HTTP, también nos permite acceder a la petición request y a la respuesta response
// 📦 Podemos imaginarlo como una caja que contiene información sobre todo lo relacionado con la ejecución actual
// 🔥 Ejemplo cuando llega una petición HTTP
//
// 🔹 ExecutionContext
// |-- Controller actual
// |-- Método o handler actual
// |-- Tipo de contexto: HTTP
// |-- Argumentos de la ejecución
// |-- request
// |-- response
// |-- next

// GET /school-year
// Authorization: Bearer abc123
// 🔹 Nest crea un objeto (ExecutionContext) que tiene:
/* 
    {
        request,    // 📤 datos HTTP (headers, body, user, etc)
        handler,    // 🎯 función que se ejecutará (endpoint)
        controller  // 🏫 clase donde está ese endpoint
    }
*/

// 🔍 Qué significa cada cosa

// 🟢 1.- context.getHandler()
// 👉 Te da el endpoint exacto
// Ejemplo:
//
// @Get()
// findAll()
//
// 👉 Ese findAll es el handler
// 💡 Traducción: 🎯 ¿Qué función se va a ejecutar?

// -------------------------------------------------------

// 🔵 2.- context.getClass()
// 👉 Te da el controller completo
// 🔹 Ejemplo:
//
// @Controller('school-year')
// export class SchoolYearController{}
//
// 💡 Traducción: 🏫 "¿En qué clase está ese endpoint?"
// 👉 En este caso nos devuelve "SchoolYearController"

// -------------------------------------------------------

// 🟠 3.- context.switchToHttp().getRequest()
// 👉 Te da el request real de la petición HTTP, es decir, los datos de la petición
// 💡 ¿Qué significa esto?
// 🎯 "Dame todo lo relacionado con esta petición HTTP"
//
// 🧠 Paso a paso:
//
// 🔹 context.switchToHttp() -> cambiar al contexto HTTP
// 👉 Le dice a Nest:
// 🗣️ "Oye... esta ejecución es HTTP (no WebSocket, no GraphQL)"
//
// 🔹 getRequest()
// 👉 Ahora sí:
// 🗣️ "Dame el objeto request"
//
// 📦 ¿Qué contiene request? Aquí está lo importante:
//
// 🟡 request.headers -> 👉 Cabeceras de la petición
// 💡 Ejemplo: request.headers.authorization
// 💡 Authorization: Bearer eyJhbGciOiJIUzI1Ni...
//
// 🔵 request.body -> 👉 Datos enviados por el cliente
// 💡 Ejemplo: { "username" : "admin", "password": "12345678" }
//
// 🔴 request.user -> 👉 Aquí está la magia: request.user
// 💡 Esto NO viene directamente del cliente
// 👉 Lo agrega Passport después de ejecutar nuestra JwtStrategy
//
// 🧠 ¿De dónde sale request.user?
// 👉 Cuando una ruta protegida pasa por JwtAuthGuard:
//
// 1.- El Guard ejecuta Passport mediante AuthGuard('jwt')
// 2.- Passport ejecuta JwtStrategy
// 3.- JwtStrategy valida y devuelve el payload
// 4.- Passport guarda el resultado aquí 👇
//
// 🔹 request.user = payload
//
// 🔥 Ejemplo real:
//
// Si tu JWT tiene:
//
// {
//     "sub": "123",
//     "username": "admin",
//     "roleName": "ADMINISTRATOR"
// }
//
// 👉 Entonces, después de validar y decodificar el JWT:
//
// request.user = {
//     "sub": "123",
//     "username": "admin",
//     "roleName": "ADMINISTRATOR"
// }
//
// 👉 El JWT se valida y se decodifica, se obtiene el payload y se guarda en request.user
// 👉 Con esto posteriormente podemos acceder a los datos del usuario autenticado

// ⭐️ Injectable -> permite que esta clase sea gestionada por el sistema de inyección de dependencias
import { ExecutionContext , Injectable } from "@nestjs/common";


// 🧠 Reflector -> herramienta para leer metadata de decorators
// 👉 Es como un "lector" de etiquetas que tú colocas en tus endpoints
//
// 👉 Tú decoras tus endpoints así:
//
// @Public()          @Roles('ADMINISTRATOR')
// @Get()             @Post()
// findAll(){}        create(){}
//
// 🔥 El problema:
// 👉 @Public() y @Roles() no hacen nada por sí solos
// 👉 Solo colocan una especie de etiqueta invisible (metadata)
//
// 🧩 Entonces entra Reflector:
// 👉 Es una herramienta que LEE esas etiquetas (metadata)
import { Reflector } from "@nestjs/core";


// 🛡️ AuthGuard -> Guard genérico
//
// 🔥 ¿Y qué hace internamente?
// AuthGuard('jwt') hace todo esto automáticamente:
//
// 1️⃣ Lee el token del header:
// 👉 Busca esto:
// Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
//
// 💡 Traducción:
// 👉 "A ver... ¿me mandaste un token?"
//
// 2️⃣ Ejecuta tu estrategia JWT
// 👉 Aquí entra nuestra JwtStrategy
//
// 💡 Traducción:
// 👉 "Voy a validar y decodificar el token"
//
// 3️⃣ Si todo está bien:
// 👉 Agrega el resultado al request
//
// request.user = {
//     sub: "123",
//     username: "admin",
//     roleName: "ADMINISTRATOR"
// }
//
// ⭐️ Guard es una clase que decide si una request puede continuar o no
// 💡 Es como un portero de discoteca 🚪
//
// - Si cumples las reglas -> ✅ pasas
// - Si no -> ❌ no entras
//
// 🎯 ¿Dónde actúa?
// 👉 El Guard se ejecuta ANTES de que llegue a tu endpoint
//
// 🔥 Ejemplo real:
//
// @UseGuards(JwtAuthGuard)
// @Get()
// findAll(){
//     return "Datos protegidos"
// }
//
// 🧠 ¿Qué pasa aquí?
//
// 1.- Llega la request
// 2.- 🛡️ El Guard se ejecuta
// 3.- Decide:
//
// ✅ true -> entra al endpoint
// ❌ false -> bloquea la petición
//
// 💥 También puede lanzar un error, por ejemplo UnauthorizedException
import { AuthGuard } from "@nestjs/passport";


// 🧩 Marcamos la clase como Injectable para que Nest pueda crearla automáticamente
// 👉 Extendemos AuthGuard('jwt')
//
// 🔥 Esto es clave:
// 👉 Le decimos que utilice la estrategia JWT que nosotros creamos
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt'){


    // 🧠 Constructor donde inyectamos Reflector
    // 👉 Lo usaremos para saber si una ruta es pública (@Public)
    constructor(private reflector: Reflector){

        // ⚙️ Llamamos al constructor del AuthGuard base
        // 👉 Esto asegura que Passport funcione correctamente internamente
        //
        // 🧠 ¿Qué es Passport?
        // 👉 Es una librería de autenticación para Node.js
        //
        // 🎯 Traducción simple:
        // 👉 Passport es un motor que se encarga de autenticar usuarios
        //
        // 🧩 ¿Qué significa "autenticar"?
        // 👉 Verificar, por ejemplo:
        //
        // 🔐 ¿El token es válido?
        // ⌛️ ¿El token no expiró?
        //
        // 🔥 ¿Cómo funciona Passport?
        // 👉 Trabaja con algo llamado estrategias (strategies)
        //
        // 🎯 Ejemplo JWT:
        // AuthGuard('jwt')
        //
        // 👉 Aquí estamos utilizando la estrategia llamada "jwt"
        // 💡 Traducción:
        // 👉 Usa Passport con la estrategia JWT para validar la petición
        super();  
    }


    // 🛡️ Método principal del Guard, este es el corazón del Guard
    // 👉 NestJS lo ejecuta AUTOMÁTICAMENTE antes de entrar a cualquier endpoint protegido
    // 👉 Aquí decides: ¿Dejo pasar la request o la bloqueo?
    //
    // 🧠 ¿Qué es canActivate?
    // 👉 Es un método que NestJS ejecuta antes de que tu endpoint (Controller) se ejecute
    // 👉 Es como un filtro de seguridad
    //
    // 🚦 ¿Qué hace exactamente?
    //
    // 🔹 Este método puede retornar:
    //
    // ✅ true -> la request pasa y llega al Controller
    // ❌ false -> la request se bloquea
    // 💥 También puede lanzar un error -> UnauthorizedException
    //
    // ⭐️ context: ExecutionContext es un objeto especial de NestJS que representa todo el contexto de la ejecución,
    //   no solo la request
    //
    // 🔥 ¿Qué contiene context?
    //
    // 🔹 Piensa así:
    // 🧠 context = una caja con TODO, dentro tiene:
    //
    // 📩 request
    // 📤 response
    // 🎯 handler (endpoint)
    // 🏫 class (controller)
    //
    // 🧠 Traducción simple:
    //
    // 🔹 context -> contexto completo
    // 🔹 switchToHttp() -> "trabajamos con HTTP"
    // 🔹 getRequest() -> "dame la request"
    canActivate(context : ExecutionContext){


        // 🌎 1️⃣ REVISAMOS SI EL ENDPOINT ES PÚBLICO (@Public)


        // 🧠 this.reflector:
        // 👉 Es el lector de la metadata
        // 👉 Sirve para saber si el endpoint tiene decoradores como @Public o @Roles


        // 🧠 getAllAndOverride<boolean> -> es un método de Reflector que:
        // 👉 Busca la metadata llamada 'isPublic'
        // 👉 Primero la busca en el método
        // 👉 Si no está definida ahí, también revisa el Controller
        //
        // 🔹 Entonces:
        //
        // 👉 Primero revisa el método o función (endpoint)
        // 👉 Luego revisa el Controller completo
        // 👉 Si encuentra un valor, lo devuelve
        const isPublic = this.reflector.getAllAndOverride<boolean>(

            // 🔑 Nombre de la metadata que nosotros definimos en nuestro decorator @Public()
            'isPublic',

            [

                // 🎯 context.getHandler()
                // 👉 Obtiene el método exacto que se ejecutará
                //
                // 👉 Ejemplo:
                // login(), register(), createUser()
                //
                // 💡 Traducción:
                // 🎯 ¿Esta función específica tiene @Public()?
                context.getHandler(),  


                // 🏫 context.getClass()
                // 👉 Obtiene el Controller completo
                //
                // 👉 Ejemplo:
                // AuthController, UserController
                //
                // 💡 Traducción:
                // 🏫 ¿Todo este Controller es público?
                context.getClass(), 


                // ⭐️ Esto significa:
                //
                // 🥇 Primero revisa el método
                // 👉 Por ejemplo: login()
                //
                // 🥈 Después revisa el Controller
                // 👉 Por ejemplo: AuthController
            ]
        );      


        // 🟢 Si es público -> dejamos pasar SIN validar token
        //
        // 👉 Ejemplo típico:
        //
        // @Public()
        // @Post('login')
        // login(){}
        //
        // 💡 Si isPublic = true:
        //
        // 👉 No se ejecuta la validación JWT
        // 👉 No se exige token
        // 👉 Pasa directamente al endpoint
        if(isPublic){

            return true;
        }  


        // 🔐 Si NO es público -> ejecutamos validación JWT
        //
        // 👉 Aquí entra en juego: super.canActivate(context)
        //
        // 👉 Esto activa AuthGuard('jwt') que nosotros extendimos
        // 👉 Y delega a Passport la autenticación utilizando JwtStrategy
        //
        // 🔥 ¿Qué hace internamente?
        //
        // 1️⃣ Busca el token en el header:
        //
        // Authorization: Bearer <token>
        //
        // 2️⃣ Usa Passport + JwtStrategy
        //
        // 👉 Nuestra JwtStrategy se encarga de trabajar con el token
        //
        // 3️⃣ Si el token es válido:
        //
        // 👉 Decodifica el payload del JWT
        //
        // 👉 Ejemplo de payload:
        /**
            {
                sub: "123",
                username: "admin",
                roleName: "ADMINISTRATOR"
            }
         */

        // 4️⃣ Luego lo inyecta en:
        //
        // 👉 request.user 🔥
        //
        // 👉 Aquí ya podemos usar:
        //
        // request.user.sub
        // request.user.username
        // request.user.roleId
        // request.user.roleName
        // request.user.schoolId
        //
        // 5️⃣ Si el token es inválido o no existe:
        //
        // ❌ Lanza automáticamente:
        // UnauthorizedException (401)
        //
        // 💡 Importante:
        // 👉 Nosotros NO manejamos este error manualmente aquí
        // 👉 Passport lo hace por nosotros
        return super.canActivate(context);
    }

 
}


// 🟡 1.- 🛡️ jwt-auth-guard.ts
// 🔹 Guard encargado de PROTEGER rutas en la aplicación


// 🧠 ¿Para qué sirve?
// 👉 Decide si la request debe ser validada o no según si la ruta es pública o protegida
// 👉 Si la ruta es protegida -> delega la validación del token a Passport (JwtStrategy)


// 🔐 Resultado de la validación:
// 👉 Si el token es correcto -> permite el acceso
// 👉 Si el token es inválido o no existe -> bloquea la request (401)


// 🧠 ¿Cuándo se ejecuta?
// 👉 ANTES de que la request llegue al Controller
// 👉 Actúa como un "filtro de seguridad"


// 🧠 ¿Cómo funciona?
//
// 1️⃣ Revisa si la ruta es pública (@Public)
//
// 👉 Si es pública:
// ❌ NO valida token
// ✅ Pasa directamente


// 2️⃣ Si NO es pública:
//
// 👉 Llamamos a:
// super.canActivate(context)
//
// 👉 Esto activa AuthGuard('jwt') (Passport)
//
// 🧠 A partir de aquí:
// 👉 El Guard DELEGA la validación a Passport


// 🔐 Passport se encarga de:
//
// 1️⃣ Leer el token del header:
// Authorization: Bearer <token>
//
// 2️⃣ Ejecutar JwtStrategy
//
// 3️⃣ Validar el token:
// 🔹 firma
// 🔹 expiración
// 🔹 estructura
//
// 4️⃣ Decodificar el payload
//
// 5️⃣ Insertar el resultado en request.user 🔥
//
// 6️⃣ Lanzar error 401 si el token es inválido


// ❗️ Importante:
//
// 👉 JwtAuthGuard NO valida el token directamente
// 👉 Decide si la ruta necesita autenticación
// 👉 Si la necesita, delega el trabajo a Passport + JwtStrategy


// 🧠 ¿Dónde se usa?
//
// 👉 Se puede aplicar en:
//
// 🔹 Un endpoint específico -> @UseGuards(JwtAuthGuard)
//
// 🔹 Un Controller completo -> protege todas sus rutas
//
// 🔹 Globalmente -> protege toda la aplicación


// 🧠 ¿Qué NO hace?
//
// ❌ No maneja lógica de negocio
// ❌ No modifica datos
// ❌ No registra usuarios
// ❌ Solo controla si la request puede continuar o debe pasar por autenticación


// 🧠 FRASE CLAVE:
//
// 🛡️ "JwtAuthGuard es el portero que decide si una petición necesita autenticación y, si la necesita, delega la validación del JWT a Passport + JwtStrategy."