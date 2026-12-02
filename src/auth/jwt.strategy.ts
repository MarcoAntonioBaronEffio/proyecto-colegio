// ✅ Importamos utilidades de NestJS para declarar un provider inyectable
// 👉 @Injectable permite que Nest pueda crear esta clase automáticamente (inyección de dependencias)
import { Injectable } from "@nestjs/common"; 


// ✅ PassportStrategy es una CLASE ADAPTADORA que NestJS nos da para trabajar con Passport
// 🧠 Passport = una librería externa (no es de Nest) que maneja autenticación (JWT, Google, Facebook, etc.).
// 👉 El problema: Passport es "genérico" y NestJS tiene su propio sistema (DI, providers, etc.)
// 🔥 Solución: Nest crea PassportStrategy para "conectar" ambos mundos.

// 🧠 ¿CUÁLES SON ESOS "DOS MUNDOS"?

// 🌎 MUNDO 1: NESTJS
// 👉 NestJS es un framework backend estructurado
// 👉 Tiene su propio sistema interno:
// 🧩 Inyección de dependencias (DI)
// 👉 Usa @Injectable(), @Module(), providers, etc.
// 🧩 Guards: por ejemplo AuthGuard('jwt') controla si una request pasa o no
// 🧩 ExecutionContext: maneja request, response, handler, controller
// 🧩 Decorators: @Controller, @Get, @Post, @Roles, @Public, etc.
// 🔥 Resumen: NestJS tiene su propia forma de trabajar


// 🌎 MUNDO 2: PASSPORT (librería externa)
// 👉 Passport NO es de NestJS
// 👉 Es una librería independiente de Node.js
// 🧠 Passport funciona así:
//
// 1.- Define la estrategia (Strategy)
// 👉 JWT, Google, Facebook, etc.
//
// 2.- Valida autenticación
// 👉 Pero no sabe nada de NestJS

// ❌ Problema:
// 👉 Passport NO tiene: @Injectable(), DI (inyección de dependencias), Guards, ExecutionContext
// 🔥 Resumen: Passport funciona SOLO, fuera de NestJS


// 💥 PROBLEMA REAL
// 👉 Tenemos 2 sistemas diferentes:
//
//    NestJS        ❌        Passport
//  (estructura)          (autenticación)
//
// 👉 No se entienden directamente


// 🔥 SOLUCIÓN: PassportStrategy
// 👉 Nest crea PassportStrategy para hacer de "puente"
// 🔥 Traducción: "Voy a adaptar Passport para que funcione dentro de Nest"


// 🧠 ¿Qué hace este puente?
// 🔹 Cuando hacemos esto:
//
// export class JwtStrategy extends PassportStrategy(Strategy, 'jwt')
//
// 👉 Estamos diciendo:
//
// 🧩 "Usa la lógica de Passport (Strategy)"
// 🧩 "Pero intégrala dentro de NestJS"


// 🔁 AHORA TODO FUNCIONA JUNTO
// 👉 Flujo real:
//
// 1.- Llega request
// 2.- Nest ejecuta AuthGuard('jwt')      // 🧠 Mundo Nest
// 3.- AuthGuard utiliza Passport
// 4.- Passport ejecuta JwtStrategy
// 5.- Strategy valida el token           // 🧠 Mundo Passport
// 6.- Si es válido, ejecuta validate()
// 7.- Nest recibe el resultado
// 8.- Passport guarda el resultado en request.user


// 🔥 RESUMEN FINAL
// 🧩 NestJS -> estructura (guards, DI, controllers)
// 🧩 Passport -> autenticación (validar JWT)
// 🧩 PassportStrategy -> permite integrar una Strategy de Passport dentro de NestJS

// ⭐️ Passport valida, Nest decide qué hacer con eso

import { PassportStrategy } from "@nestjs/passport"; 


// ✅ Importamos la estrategia JWT real y el extractor de tokens
// 👉 OJO: esto NO es de NestJS, viene de la librería externa passport-jwt
// 👉 Aquí está la lógica REAL de cómo se valida un token JWT


// 🧠 1. Strategy (EL MOTOR DE VALIDACIÓN)
// 👉 Strategy es una CLASE que ya viene implementada
// 👉 Contiene la lógica interna necesaria para trabajar con JWT


// 🔥 ¿Qué hace internamente Strategy?
// Cuando llega una request protegida:
//
// 1️⃣ Busca el token (usando ExtractJwt)
// 2️⃣ Decodifica el token
// 3️⃣ Verifica la FIRMA (secret)
// 4️⃣ Verifica si está expirado
// 5️⃣ Si TODO está bien -> llama a validate()


// 💡 O sea:
// 👉 Strategy ya hace TODO el trabajo pesado por nosotros


// 🔥 IMPORTANTE
// 👉 Nosotros NO validamos manualmente el token
// 👉 Strategy lo hace automáticamente cuando configuramos:
//
// super({
//     jwtFromRequest,
//     secretOrKey,
//     ignoreExpiration
// })


// 🧠 EJEMPLO MENTAL DE Strategy
// Imagina que llega esto:
//
// Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
//
// Strategy hace internamente:
//
// ✔️ Extraer token
// ✔️ Verificar firma con JWT_SECRET
// ✔️ Verificar expiración
// ✔️ Decodificar payload


// 👉 Si falla algo:
//
// ❌ Lanza error automáticamente (401 Unauthorized)


// 👉 Si todo está bien:
//
// ✅ Llama a validate(payload)


// --------------------------------------------------------------------------------


// 🧠 2. ExtractJwt (¿De dónde sale el token?)
// 👉 ExtractJwt es un "helper"
// 👉 Sirve para decirle a Strategy:
//
// 🔥 "Oye, ¿de dónde saco el token?"
//
// 🧠 CASO MÁS USADO (EL NUESTRO):
//
// ExtractJwt.fromAuthHeaderAsBearerToken();
//
// Busca en el header:
//
// Authorization: Bearer <token>


import { Strategy, ExtractJwt } from "passport-jwt";
import { JwtPayload } from "./types/jwt-payload-type";
 

// 🧩 El tipo JwtPayload se encuentra definido en un archivo independiente
// 👉 Define la estructura (molde) de los datos que se almacenan dentro del JWT
// 👉 No contiene datos reales; únicamente describe qué propiedades tendrá el payload cuando el token sea generado y posteriormente validado
//
// 💡 Ejemplo de estructura:
//
// {
//     sub : string;
//     username : string;
//     roleId : string;
//     roleName : string;
//     schoolId?: string;
// }


// ❌ ANTES:
//
// {
//     sub : string;
//     email : string;
//     roleId : string;
//     roleName : string;
//     schoolId?: string;
// }


// ✅ Marcamos la clase como inyectable
// 👉 NestJS podrá crear y gestionar automáticamente una instancia de esta estrategia dentro del sistema de autenticación
@Injectable()

// ⭐️ ¿LA RUTA ES PÚBLICA O NECESITA AUTENTICACIÓN?
 
// ✅ Extendemos PassportStrategy utilizando la estrategia JWT
// 👉 'jwt' es el nombre de la estrategia
// 👉 Esto la conecta directamente con AuthGuard('jwt')
//
// 💡 Traducción:
// 👉 "Cuando una ruta utilice AuthGuard('jwt'), Passport usará esta clase para validar el token."
//
// 🧠 Flujo general:
//
// JWT -> AuthGuard('jwt') -> JwtStrategy -> validate() -> request.user
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt'){ 


    // 🧠 Constructor de la estrategia JWT
    // 👉 Aquí configuramos las reglas que Passport utilizará para validar los tokens recibidos en las peticiones
    constructor(){
       
        // 🔥 super(...) inicializa la estrategia JWT
        // 👉 Todas las opciones definidas aquí serán utilizadas por Passport para autenticar el token
        super({ 


            // 🔹 ¿De dónde se obtiene el token?
            // 👉 Del header - encabezado:
            //
            // Authorization: Bearer <token>
            //
            // 💡 Passport extraerá automáticamente el token desde dicho header
            jwtFromRequest : ExtractJwt.fromAuthHeaderAsBearerToken(), 
            

            // 🔹 ¿Se permiten tokens expirados?
            // 👉 false = NO (recomendado en producción)
            // 👉 true = aceptaría tokens vencidos (NO recomendado)
            ignoreExpiration : false, 
            

            // 🔹 Clave secreta utilizada para verificar la firma del JWT
            // 👉 Debe coincidir exactamente con la clave utilizada por JwtModule al momento de firmar los tokens
            //
            // 👉 Ejemplo de firma:
            // return await this.jwt.signAsync(payload)
            //
            // 💡 Aunque aquí no veamos el secret utilizado por JwtService,
            // JwtService utiliza internamente la configuración registrada en JwtModule
            //
            // 🔹 Si la clave usada para verificar y la clave usada para firmar no coinciden:
            //
            // ❌ El token será rechazado
            secretOrKey : process.env.JWT_SECRET as string, 


            // 🧠 Si el token:
            //
            // ✅ Tiene una firma válida
            // ✅ No está expirado
            //
            // 🔹 Passport ejecutará automáticamente el método:
            //
            // validate(payload)
        });
    }

 
    // ✅ Método clave -> validate()
    // 👉 Este método se ejecuta automáticamente después de que Passport haya validado correctamente el JWT.
    //
    // ⚠️ IMPORTANTE:
    //
    // 🔹 En este punto NO estamos validando la firma del token
    // 🔹 En este punto NO estamos verificando la expiración
    //
    // 👉 Passport + Strategy ya hicieron todo ese trabajo antes de llegar aquí
    //
    // ✅ Strategy ya:
    //
    // 🔹 Extrajo el token
    // 🔹 Verificó la firma
    // 🔹 Verificó que no esté expirado
    // 🔹 Decodificó el payload
    //
    // 🧠 ¿Qué recibe validate()?
    //
    // 👉 Recibe el payload que fue firmado al generar el JWT
    // 👉 Su "estructura" está definida por el tipo JwtPayload
    //
    // 🔹 Ejemplo:
    /*
        {
            "sub" : "123",
            "username" : "admin",
            "roleId" : "456",
            "roleName" : "ADMINISTRATOR",
            "schoolId" : "789"
        }
    */

    // ❌ ANTES:
    /*
        {
            "sub" : "123",
            "email" : "admin@test.com",
            "roleId" : "456",
            "roleName" : "ADMINISTRATOR",
            "schoolId" : "789"
        }
    */


    // 🔍 Método ejecutado automáticamente por Passport
    // 👉 Se ejecuta después de que el token JWT fue extraído y validado
    async validate(payload : JwtPayload) {


        // 📦 payload contiene la información que fue guardada dentro del JWT cuando el token fue generado


        // 🔹 JwtPayload es solamente el tipo de TypeScript
        // 👉 Le indica al editor qué propiedades esperamos encontrar dentro del payload


        // 🔥 Todo lo que retornemos aquí será asignado automáticamente a request.user por Passport.
        // 🔹 Como nuestro payload ya contiene exactamente los datos que queremos tener disponibles durante la petición,
        //    simplemente lo retornamos completo.
        //
        // 👉 Resultado:
        /*
        
            request.user = {
                sub : "123",
                username : "admin",
                roleId : "456",
                roleName : "ADMINISTRATOR",
                schoolId : "789"
            }

            // 🏫 Nota:
            // 👉 schoolId puede ser undefined cuando el usuario tiene el rol SYSTEM_ADMINISTRATOR,
            //    ya que no pertenece a ningún colegio.
         */


        // ❌ ANTES:
        /*
        
            request.user = {
                sub : "123",
                email : "admin@test.com",
                roleId : "456",
                roleName : "ADMINISTRATOR",
                schoolId : "789"
            }

        */


        return payload;
    }
}


// 🔵 2. jwt.strategy.ts
// 👉 Estrategia JWT utilizada por Passport para autenticar usuarios.
//
// 🧠 ¿Qué hace?
// ✅ Obtiene el token desde el header Authorization
// ✅ Verifica la firma del JWT
// ✅ Verifica que el token no esté expirado
// ✅ Decodifica el payload
// ✅ Extrae la información del usuario
// ✅ Ejecuta validate(payload)
// ✅ Lo que retorna validate() termina almacenado en request.user
//
// 💡 En palabras simples:
// 👉 Se encarga de responder: ¿Este token es válido y a qué usuario pertenece?


// 🔥 Si el token es inválido
// ❌ La petición será rechazada automáticamente


// 🔥 Si el token es válido
// ✅ Se ejecutará el método validate()
// ✅ El resultado será almacenado en request.user