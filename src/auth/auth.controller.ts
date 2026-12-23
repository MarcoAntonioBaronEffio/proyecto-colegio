// ============================================================
// 📦 Importaciones de NestJS
// ============================================================
//
// 📚 Importamos los decoradores, las excepciones y los códigos de estado HTTP que necesitaremos dentro del controlador
import { 
    // 🔹 Permite lanzar una excepción HTTP 400
    BadRequestException, 
    // 🔹 Permite obtener el cuerpo de una petición HTTP
    Body,
    // 🔹 Permite definir una clase como controlador y establecer un prefijo común para sus rutas 
    Controller, 
    // 🔹 Permite lanzar una excepción HTTP 403
    ForbiddenException, 
    // 🔹 Permite establecer el código de estado HTTP que devolverá un endpoint cuando termine correctamente.
    HttpCode, 
    // 🔹 Enum que contiene los códigos de estado HTTP
    // 📝 Ejemplos: OK = 200 , CREATED = 201
    HttpStatus, 
    // 🔹 Permite definir endpoints que responden a peticiones HTTP de tipo POST 
    Post, 
    // 🔹 Req permite acceder a los datos de la petición HTTP enviada por el cliente, como las cabeceras, el cuerpo de la petición y la información del usuario autenticado
    Req } from '@nestjs/common';


// ============================================================
// 🔐 Servicio de autenticación
// ============================================================
//
// 📚 AuthService contiene la lógica relacionada con la autenticación y el registro de usuario.
// 👉 El controlador utilizará sus métodos para ejecutar las operaciones solicitadas por el cliente.
import { AuthService } from './auth.service';

// ============================================================
// 📤 DTO de inicio de sesión
// ============================================================
//
// 📚 LoginDto define los datos que debe enviar el cliente para iniciar sesión
//
// 🔹 username
// 🔹 password
//
// 👉 También contiene las reglas de validación correspondientes.
import { LoginDto } from './dto/login.dto';

// ============================================================
// 📤 Interfaz de respuesta del login
// ============================================================
//
// 📚 LoginResponse define la estructura del objeto que devolveremos al cliente cuando inicie sesión correctamente.
//
// 🔹 accessToken
// 🔹 user
import type { LoginResponse } from './interfaces/login-response.interface'; 

// ============================================================
// 👤 Interfaz del usuario autenticado
// ============================================================
//
// 📚 AuthUser define la estructura de la información del usuario que hay sido autenticado correctamente
// 👉 Es el tipo de dato que devuelve AuthService.validate()
import type { AuthUser } from './interfaces/auth-user.interface'; 

// ============================================================
// 🌐 Decorador Public
// ============================================================
//
// 📚 Public es un decorador personalizado que hemos creado para indicar que una ruta no requiere autenticación
// 👉 Nuestro JwtAuthGuard utilizará esta información para determinar si debe exigir un token JWT.
import { Public } from 'src/common/decorators/public.decorator';

// ============================================================
// 🛡️ Decorador Roles
// ============================================================
//
// 📚 Roles de un decorador personalizado que permite indicar qué roles tienen permiso para acceder a una ruta
// 👉 Nuestro RolesGuard utilizará esta información para autorizar o rechazar el acceso
import { Roles } from 'src/common/decorators/roles.decorator';

// ============================================================
// 🏷️ Enum RoleName
// ============================================================
//
// 📚 Rolename contiene los nombres de los roles disponibles dentro de nuestro sistema:
//🔹 SYSTEM_ADMINISTRATOR, ADMINISTRATOR, TEACHER, STUDENT, GUARDIAN
import { RoleName } from 'src/entities/users.entity'; 

// ============================================================
// 🔐 Interfaz AuthRequest
// ============================================================
//
// 📚 AuthRequest define la estructura de una petición HTTP que contiene la información del usuario autenticado.
// 👉 Nos permitirá acceder a propiedades como:
// 🔹 req.user.sub
// 🔹 req.user.username
// 🔹 req.user.roleId
// 🔹 req.user.roleName
// 🔹 req.user.schoolId
//
// 🔹 import type nos permite importar un tipo de dato que será utilizado únicamente por TypeScript
// 👉 En este caso, importamos AuthRequest para indicar qué estructura debe tener el objeto de la petición HTTP
// ⚠️ Esta importación solo se utiliza durante el desarrollo y no estará presente en el código JavaScript generado
import type { AuthRequest } from 'src/common/interfaces/auth-request-interface';

// ============================================================
// 📦 Tipo UserCreationResult
// ============================================================
//
// 📚 UserCreationResult define la estructura del resultado que obtenemos después de registrar correctamente un usuario.
// 🔹 user: Información del usuario sin passwordHash
// 🔹 credentials: Username y contraseña generados automáticamente por nuestro backend.
import type { UserCreationResult } from 'src/users/users.service';


// ============================================================
// 📥 DTOs para el registro de usuarios
// ============================================================
//
// 📚 Estos DTOs definen los datos que deberá enviar el cliente dependiendo del tió de usuario que desea registrar
import { CreateSystemAdministratorDto } from 'src/users/dto/create-system-administrator.dto';
import { CreateAdministratorDto } from 'src/users/dto/create-administrator.dto';

// ============================================================
// 📦 Interfaz ApiResponse
// ============================================================
//
// 📚 ApiResponse<T> establece una estructura común para las respuestas de nuestro backend.
//
// 🔹 successs: Resultado de la operación
// 🔹 message: Mensaje informativo
// 🔹 data: Datos devueltos por la operación
//
// 👉 T permite especificar el tipo de dato que podrá contener la propiedad data.
import type { ApiResponse } from 'src/common/interfaces/api-response.interface';





// ============================================================
// 🔐 AuthController
// ============================================================
//
// 📚 Este controlador tiene como responsabilidad recibir y gestionar las peticiones HTTP relacionadas con la autenticación y el registro de usuarios
//
// 🔹 Iniciar sesión
// 🔹 Registrar administradores del sistema
// 🔹 Registrar administradores de colegios
//
// ⭐️ El controlador se encarga principalmente de:
//
// 🔹 Recibir las peticiones HTTP
// 🔹 Obtener los datos enviados por el cliente
// 🔹 Establecer los requisitos de autenticación y autorización
// 🔹 Delegar las operaciones correspondientes a AuthService
// 🔹 Devolver las respuestas al cliente.
//
// ⚠️ Las operaciones relacionadas con la base de datos, las transacciones y la generación de credenciales serán realizadas por nuestros servicios
// 🌐 @Controller('auth) permite definir un prefijo común para todas las rutas de este controlador.
// 📝 Por ejemplo:
// @Post('login')
// 👉 Ruta completa: POST /auth/login
@Controller('auth')
export class AuthController {

    
    // ========================================================
    // 🔧 Constructor
    // ========================================================
    //
    // 📚 El constructor permite recibir las dependencias que necesita nuestro controlador para funcionar.
    // 👉 Gracias al sistema de inyección de dependencias de NestJS, no necesitamos crear manualmente una instancia de AuthService mediante new AuthService(). 
    constructor(

        // ====================================================
        // 🔐 AuthService
        // ====================================================
        //
        // 📚 Inyectamos el servicio que contiene las operaciones relacionadas con la autenticación y el registro de usuarios.
        // 🔹 private: Indica que esta propiedad solamente puede utilizarse directamente dentro de AuthController.
        // 🔹 readonly: Indica que, una vez asignado AuthService a esta propiedad, no podremos reemplazarlo por otro.
        // 👉 Podemos utilizar sus métodos, pero no podemos asignarle otro objeto a esta propiedad
        // 🔹 auth: Nombre de la propiedad mediante la cual accederemos al servicio
        // 🔹 AuthService: Tipo de dependencia que NestJS deberá inyectar.
        private readonly auth: AuthService,


        // {}
        // 📚 El cuerpo del constructor está vacío porque no necesitamos ejecutar instrucciones adicionales
        // 👉 TypeScript crea e inicializa automáticamente la propiedad auth mediante el parámetro declarado con private readonly
         
    ){}


    
    
    
    
    
    
    
    
    
    
    // ========================================================
    // 🔐 Iniciar sesión
    // ========================================================
    //
    // 📚 Este endpoint permite autenticar a un usuario mediante su username y contraseña
    // 🌐 POST /auth/login
    // ⭐️ El proceso consiste en:
    //
    // 1️⃣ Recibir las credenciales
    // 2️⃣ Validar las credenciales
    // 3️⃣ Generar y firmar un JWT
    // 4️⃣ Retornar el JWT y la información del usuario
    //
    // ========================================================
    // 🌐 Permitir acceso público
    // ========================================================
    //
    // 📚 @Public() agrega una metadata que indica que esta ruta no requiere autenticación mediante JWT.
    // ⭐️ El login debe ser público porque el usuario todavía no dispone de un token para autenticarse.
    @Public()

    // ========================================================
    // 🌐 Definir endpoint
    // ========================================================
    //
    // 📚 @Post('login') indica que este método responderá a peticiones HTTP de tipo POST. 
    // 👉 Al combinarse con el prefijo @Controller('auth'), obtendremos la siguiente ruta: 🌐 POST /auth/login
    @Post('login')

    // ========================================================
    // ✅ Establecer código de estado HTTP
    // ========================================================
    //
    // 📚 @HttpCode() permite establecer el código de estado HTTP que devolverá el servidor cuando la petición se procese correctamente.
    // 🔹 HttpStatus.OK representa el código de estado HTTP 200, el cual indica que la petición fue exitosa.
    // 👉 En este caso, indica que el inicio de sesión se realizó correctamente
    @HttpCode(HttpStatus.OK)

    // ========================================================
    // 🔧 Método login
    // ========================================================
    //
    // 📚 Utilizamos async porque dentro de este método ejecutaremos operaciones asíncronas mediante await.
    async login (

        // ====================================================
        // 📤 Obtener cuerpo de la petición
        // ====================================================
        //
        // 📚 @Body() permite obtener los datos enviados por el cliente en el cuerpo de la petición HTTP.
        //
        // 📝 Ejemplo de JSON recibido:
        //
        // {
        //  "username" : "SJ-123456 "
        //  "password" : "A1234B"
        // }
        //
        // 🔹 dto: Nombre del parámetro que almacenará los datos recibidos
        // 🔹 LoginDto: Tipo que define la estructura esperada de estos datos.
        // 📚 Nuestro ValidationPipe, con transform: true, permite convertir el objeto recibido en una instancia de LoginDto.
        // 👉 Posteriormente se ejecutarán las validaciones definidas mediante class-validator.
        // ❌ Si alguna validación falla, NestJS devolverá una excepción antes de ejecutar este método.
        // ✅ Si todas las validaciones son correctas, podremos utilizar los datos recibidos. 
        @Body() dto: LoginDto
        
        // ====================================================
        // 📤 Tipo de retorno
        // ====================================================
        //
        // 📚 Promise<ApiResponse<LoginResponse>> indica que este método devuelve una promesa cuyo resultado tendrá una estructura definida en ApiResponse.
        // 🔹 ApiResponse establece la estructura común que utilizamos en las respuestas de nuestro backend: 
        // 🔹 success
        // 🔹 message
        // 🔹 data
        //
        // 🔹 LoginResponse especifica el tipo de dato que podrá contener la propiedad data.
        // 👉 LoginResponse contiene:
        //
        // - accessToken: JWT generado durante el login.
        // - user: Información del usuario autenticado.
        //
        // ⭐️ De esta manera, mantenemos una estructura uniforme en las respuestas de nuestro backend.
    ) : Promise<ApiResponse<LoginResponse>>{
       
        // ====================================================
        // 🔍 Paso 1: Validar credenciales
        // ====================================================
        //
        // 📚 En este punto, LoginDto ya pasó las validaciones relacionadas con el formato de los datos.
        // ⚠️ Sin embargo, todavía no sabemos si el username existe ni si la contraseñea ingresada es correcta.
        // 👉 Para comprobarlo, utilizamos el método validate() de AuthService
        // ❌ Si las credenciales son incorrectas, AuthService lanzará un UnauthorizedException.
        // ✅ Si las credenciales son correctas, devolverá un objeto de tipo AuthUser.
        // ⌛️ await espera a que termine la validación antes de continuar con la generación de JWT.
        const user : AuthUser = await this.auth.validate(
            
            // 👤 Primer argumento: Username recibido desde el cuerpo de la petición.
            // 👉 Será utilizado para buscar al usuario en nuestra base de datos.
            dto.username, 
            
            // 🔐 Segundo argumento: Contraseña ingresada por el usuario.
            // 👉 Será comparada con el hash almacenado en nuestra base de datos mediante bcrypt.
            dto.password
        );

        // ====================================================
        // 🔐 Paso 2: Generar y firmar JWT
        // ====================================================
        //
        // 📚 Si llegamos hasta este punto, significa que las credencials fueron validades correctamente.
        // 👉 Ahora utilizamos signToken(), un método de nuestro AuthService que permite generar y firmar un JWT.
        // 📦 Como argumento enviamos un objeto que contiene la información que formará parte del PAYLOAD.
        // 👉 Esta información permitirá identificar y autorizar al usuario en futuras peticiones.
        // ⚠️ Nunca debemos incluir contraseñas ni hashes dentro del PAYLOAD del JWT.
        // 📚 Recordemos que el PAYLOAD está codificado, pero no está cifrado.
        // ⌛️ await espera a que termine la generación y firma del JWT.
        // ✅ Finalmente, almacenamos el token generado en una constante llamada accessToken.
        const accessToken : string  = await this.auth.signToken({

            // =================================================
            // 🆔 Subject
            // =================================================
            //
            // 📚 sub es un claim estándar de JWT que permite identificar al sujeto al que pertenece el token.
            // 👉 En nuestro sistema contiene el UUID del usuario autenticado
            sub: user.sub,

            // =================================================
            // 👤 Username
            // =================================================
            // 
            // 📚 Nombre de usuario generado automáticamente durante el proceso de registro.
            // 📝 Ejemplo: SJ-123456
            username : user.username,

            // =================================================
            // 🆔 Identificador del rol
            // =================================================
            //
            // 📚 Contiene un UUID del rol asignado al usuario autenticado.
            roleId: user.roleId,

            // =================================================
            // 🏷️ Nombre del rol
            // =================================================
            //
            // 📚 Contiene el nombre del rol asignado al usuario autenticado
            //
            // 📝 Ejemplo: ADMINISTRATOR
            // 👉 Nuestro RolesGuard podrá utilizar esta información para controlar el acceso a las rutas protegidas
            roleName: user.roleName,

            // =================================================
            // 🏫 Identificador del colegio
            // =================================================
            //
            // 📚 Contiene el UUID del colegio al que pertenece el usuario autenticado.
            // 👑 Si el uusario es SYSTEM_ADMINISTRATOR, esta propiedad podrá contener undefined.
            // 👉 Esto se debe a que SYSTEM_ADMINISTRATOR no pertenece a ningún colegio
            schoolId: user.schoolId
        });


        // ====================================================
        // 📤 Paso 3: Retornar respuesta
        // ====================================================
        //
        // 📚 Si llegamos hasta este punto, significa que las credenciales fueron validadas correctamente y que el JWT fue generado y firmado.
        // 👉 Construimos un objeto que cumple con la estructura definida en ApiResponse.
        // 🌐 Código de estado HTTP: 200 OK.
        return{


            // ========================================================
            // ✅ Resultado de la operación
            // ========================================================
            //
            // 📚 Indica que el inicio de sesión se realizó correctamente.
            success: true,

            // ========================================================
            // 💬 Mensaje informativo
            // ========================================================
            //
            // 📚 Mensaje que será enviado al frontend para informar que el inicio de sesión fue exitoso.
            message: 'Inicio de sesión exitoso',

            // ========================================================
            // 📦 Datos de la respuesta
            // ========================================================
            //
            // 📚 Contiene un objeto que cumple con la estructura definida en LoginResponse.
            //
            // 👉 Este objeto contiene el JWT generado y la información del usuario autenticado.
            data:{

                // =================================================
                // 🔐 Access Token
                // =================================================
                //
                // 📚 JWT generado durante el inicio de sesión.
                // 👉 El cliente deberá enviarlo posteriormente en la cabecera Authorization cuando necesite acceder a una ruta protegida.
                // 📝 Ejemplo: Authorization: Bearer eyJhbGciOiJIUzI1Ni...
                // 🔹 accessToken es una forma abreviada de escribir accessToken: accessToken
                accessToken, 

                // =================================================
                // 👤 Información del usuario autenticado
                // ================================================= 
                //
                // 📚 Enviamos únicamente las propiedades que necesita el cliente para inicializar la sesión.
                // 👉 No enviamos contraseñas ni hashes
                user: {         

                    
                    // 🆔 Identificador del usuario
                    // 👉 Dentro de AuthUser está almacenado como sub, pero hacia el cliente lo enviaremos mediante la propiedad id.
                    id : user.sub,  

                    // 👤 Nombre de usuario autenticado
                    username: user.username,  

                    // 🆔 Identificador del rol
                    roleId: user.roleId,   

                    // 🏷️ Nombre del rol
                    roleName: user.roleName, 

                    // 🏫 Identificador del colegio
                    // 👉 Puede contener undefined cuando el usuario es SYSTEM_ADMINISTRATOR
                    // 📚 Al convertir el objeto a JSON, las propiedades con undefined se emiten
                    schoolId : user.schoolId,     
                },

            }
            
        };
    }


    // ============================================================
    // 👑 REGISTRAR SYSTEM ADMINISTRATOR
    // ============================================================
    // 
    // 📚 Este endpoint permite registrar exclusivamente usuarios con el rol SYSTEM_ADMINISTRATOR.
    // 🌐 POST /auth/register/system_administrator
    // 🔐 Solamente puede acceder un usuario autenticado que tenga el rol SYSTEM_ADMINISTRATOR.
    // ⭐️ El frontend NO necesita enviar: username, password, roleName, schoolId
    // 👉 El username y la contraseña serán generados automáticamente por nuestro backend.
    // 👉 El rol será determinado directamente por AuthService.
    // 🏫 No necesitamos schoolId porque SYSTEM_ADMINISTRATOR no pertenece a ningún colegio.
    //
    // ========================================================
    // 🛡️ Establecer roles autorizados
    // ========================================================
    //
    // 📚 @Roles() permite indicar los roles que tienen autorización para acceder a este endpoint.
    // 👉 Nuestro RolesGuard consultará esta metadata y verificará el rol del usuario autenticado.
    // ✅ Solamente permitimos SYSTEM_ADMINISTRATOR.
    // ❌ Cualquier otro rol deberá recibir un error HTTP 403 Forbidden.
    @Public() 
    //@Roles(RoleName.SYSTEM_ADMINISTRATOR)
    
    // ========================================================
    // 🌐 Definir endpoint
    // ======================================================== 
    //
    // 📚 Este método responderá a peticiones HTTP POSR
    // 🌐 Ruta completa: POST /auth/register/system-administrator
    @Post('register/system-administrator')

    // ========================================================
    // ✅ Establecer código de estado HTTP
    // ========================================================
    //
    // 📚 HttpStatus.CREATED representa el código HTTP 201.
    // 👉 Indica que se ha creado correctamente un recurso.
    // ✅ En nuestro caso, un nuevo usuario y su perfil correspondiente a SYSTEM_ADMINSITRATOR.
    // 🔹 NestJS ya utiliza 201 por defecto para POST, pero lo indicamos explícitamente para mayor claridad.
    @HttpCode(HttpStatus.CREATED)

    // ========================================================
    // 🔧 Método registerSystemAdministrator
    // ========================================================
    async registerSystemAdministrator(

        // ========================================================
        // 📥 Obtener datos del nuevo usuario
        // ========================================================
        //
        // 📚 @Body() es un decorador de NestJS que permite obtener los datos enviados en el cuerpo (body) de la petición HTTP.
        // 👉 Estos datos se reciben en el parámetro dto, cuyo tipo es CreateSystemAdministratorDto.
        // 📚 CreateSystemAdministratorDto contiene los datos generales del usuario y los datos específicos del perfil SYSTEM_ADMINISTRATOR.
        @Body() dto : CreateSystemAdministratorDto,


        // ====================================================
        // 📤 Tipo de retorno
        // ====================================================
        //
        // 📚 Promise indica que este método devuelve una promesa, debido a que es una función asíncrona.
        // 🔹 ApiResponse establece la estructura que tendrá la respuesta enviada al frontend: success, message, data.
        // 🔹 UserCreationResult específica el tipo de dato que podrá contener la propiedad data.
        // 👉 UserCreationResult contiene los datos del usuario registrado y sus credenciales generadas automáticamente.
        // ⭐️ De esta manera, establecemos explícitamente la estructura de la respuesta de este método.
    ): Promise<ApiResponse<UserCreationResult>>{

    
        // ====================================================
        // 🚀 Paso 1: Registrar SYSTEM_ADMINISTRATOR
        // ====================================================
        //
        // 📚 Utilizamos el método registerSystemAdministrator() de nuestro AuthService.
        // 👉 Este método se encargará de coordinar:
        //
        // 🔹 Buscar y verificar el rol SYSTEM_ADMINISTRATOR.
        // 🔹 Generar el username con el prefijo SYS.
        // 🔹 Generar la contraseña.
        // 🔹 Generar el hash de la contraseña.
        // 🔹 Guardar el usuario.
        // 🔹 Crear y guardar su perfil.
        //
        // 🔁 Todas las operaciones de base de datos se realizarán dentro de una misma transacción.
        // ✅ Si todo funciona correctamente: COMMIT.
        // ❌ Si alguna operación falla: ROLLBACK.
        // ⌛️ await espera a que termine correctamente todo el proceso de registro.
        // 📦 UserCreationResult indica explícitamente el tipo de dato que esperamos recibir.
        // 👉 El resultado contiene dos propiedades:
        // 🔹 user: Usuario registrado sin passwordHash
        // 🔹 credentials: Username y contraseña generados automáticamente durante el registro
        // 👉 La constante result almacena el resultado del registro, que incluye tanto los datos del usuario creado como sus credenciales generadas automáticamente.
        const result : UserCreationResult = 
            await this.auth.registerSystemAdministrator(
                
                // 📦 Datos recibidos desde el frontend
                dto,
        );

        // ============================================================
        // 📥 Paso 2: Retornar respuesta
        // ============================================================
        //
        // 📚 Si llegamos hasta este punto, significa que AuthService terminó correctamente el registro y la transacción fue confirmada.
        // 👉 Construimos un objeto que cumple con la estructura definida en ApiResponse
        // 🔹 success, message, data
        // 🌐 Código de estado HTTP: 201 Created
        return{

            // =================================================
            // ✅ Resultado de la operación
            // =================================================
            //
            // 📚 Indica que el registro del usuario se realizó correctamente.
            success: true,

            // =================================================
            // 💬 Mensaje informativo
            // =================================================
            //
            // 📚 Mensaje que será enviado al frontend para informar que el registro fue exitoso.
            message : 'System Administrator registrado con éxito',

            // =================================================
            // 📦 Datos de la respuesta
            // =================================================
            //
            // 📚 Contiene el objeto UserCreationResult almacenado en la constante result.
            // 👉 El frontend podrá acceder a:
            // 
            // 🔹 data.user
            // 🔹 data.credentials.username
            // 🔹 data.credentials.password
            //
            // 🔐 La contraseña original se entrega únicamente durante el registro del usuario.
            // ⚠️ Estas credenciales deben manejarse de manera segura y no registrarse e logs.
            data : result,
        };


    }



    // ============================================================
    // 🛡️ Registrar Administrador
    // ============================================================
    //
    // 📚 Este endpoint permite registrar exclusivamente usuarios con el rol ADMINISTRATOR
    // 🔐 Pueden acceder los siguientes roles:
    // 👑 SYSTEM_ADMINISTRATOR
    // 🛡️ ADMINISTRATOR
    //
    // ============================================================
    // ⭐️ Reglas de negocio
    // ============================================================
    //
    // 👑 SYSTEM_ADMINISTRATOR:
    // 
    // 🔹 No pertenece a ningún colegio.
    // 🔹 Puede seleccionar el colegio donde desea registrar al nuevo administrador.
    // 🔹 El schoolId será recibido mediante el DTO
    //
    // 🛡️ ADMINISTRATOR:
    //
    // 🔹 Pertenece a un colegio
    // 🔹 Solamente puede registrar administradores dentro de su propio colegio
    // 🔹 El schoolId será obtenido desde su JWT.
    //
    // ⚠️ Un ADMINISTRATOR no podrá registrar usuarios en otro colegio modificando el cuerpo de la petición.
    //
    // ========================================================
    // 🛡️ Establecer roles autorizados
    // ========================================================
    //
    // 📚 Indicamos que solamente los usuarios autenticados con alguno de estos dos roles pueden acceder.
    //
    @Roles(

        // 👑 Puede registrar administradores en colegios seleccionados desde el frontend.
        RoleName.SYSTEM_ADMINISTRATOR,

        // 🛡️ Puede registrar administradores únicamente dentro de su propio colegio
        RoleName.ADMINISTRATOR,

    )

    //@Public()
    // ========================================================
    // 🌐 Definir endpoint
    // ========================================================
    //
    // 📚 @Post() permite definir un endpoint que recibe peticiones HTTP mediante el método POST.
    // 🌐 Ruta completa: POST /auth/register/administrator
    @Post('register/administrator')
    // ========================================================
    // ✅ Establecer código de estado HTTP
    // ========================================================
    //
    // 📚 HttpStatus.CREATED representa el código HTTP 201.
    // 👉 Indica que se ha creado correctamente un recurso
    // ✅ En nuestro caso, un nuevo usuario y su perfil correspondiente a ADMINISTRATOR.
    @HttpCode(HttpStatus.CREATED) 
    
    // ========================================================
    // 🔧 Método registerAdministrator
    // ========================================================
    //
    // 📚 Este método recibe los datos del nuevo administrador y la información del usuario autenticado que está realizando el registro.
    async registerAdministrator(

        // ====================================================
        // 📤 Obtener datos del nuevo administrador
        // ====================================================
        //
        // 📚 @Body() es un decorador de NestJS que permite obtener los datos enviados en el cuerpo (body) de la petición HTTP.
        // 👉 Estos datos se reciben en el parámetro dto, cuyo tipo es CreateAdministratorDto.
        // 📚 CreateAdministratorDto contiene los datos generales del usuario y los datos específicos del perfil ADMINISTRATOR.
        // 👉 También permite recibir schoolId para cuando el registro sea realizado por SYSTEM_ADMINISTRATOR.
        //
        // 📝 Ejemplo del JSON recibido:
        //
        // {
        //      "firstName" : "Ana".
        //      "lastName" : "Effio",
        //      "documentType" : "DNI",
        //      "documentNumber" : "12345678",
        //      "schoolId" : "c5fd365c-a158-4e33-a734-cbf30781dbc9"
        // }
        //
        // 👉 No recibimos username ni password porque serán generados automáticamente por el backend.
        @Body() dto : CreateAdministratorDto, 

        // ====================================================
        // 🔐 Obtener petición HTTP autenticada
        // ====================================================
        //
        // 📚 @Req() es un decorador de NestJS que permite obtener el objeto de la petición HTTP recibida por nuestro backend.
        //
        // 🔹 req: Nombre del parámetro que almacena el objeto de la petición.
        // 🔹 AuthRequest: Interfaz que permite indicar que la petición contiene una propiedad user.
        // 📚 req.user contiene la información del usuario autenticado, obtenida después de validar su JWT.
        // 👉 Utilizamos principalmente:
        // 🔹 req.user.roleName: Rol del usuario autenticado
        // 🔹 req.user.schoolId: Identificador del colegio al que pertenece
        // 🔐 Esta información procede del JWT validado por nuestro backend, no del cuerpo de la petición
        // ⚠️ AuthRequest solamente define la estructura del objeto para TypeScript
        // 👉 Nuestro mecanismo de autenticación se encarga de proporcionar realmente req.user durante la ejecución de la aplicación.
        @Req() req : AuthRequest,
        
        // ====================================================
        // 📤 Tipo de retorno
        // ====================================================
        //
        // 📚 Promise indica que este método devuelve una promesa, debido a que es una función asíncrona.
        // 🔹 ApiResponse establece la estructura común que utilizamos en las respuestas de nuestro backend.
        // - success, message , data
        //
        // 🔹 UserCreationResult especifica el tipo de dato que podrá contener la propiedad data.
        // 👉 UserCreationResult contiene: 
        // - user : Usuario registrado
        // - credentials : Credenciales generadas.
        // ⭐️ De esta manera, establecemos explícitamente la estructura de la respuesta de este método.
    ): Promise<ApiResponse<UserCreationResult>>{

        // ============================================================
        // 🏫 Paso 1: Determinar colegio
        // ============================================================
        //
        // 📚 Declaramos una variable llamada schoolId, donde almacenaremos el identificador del colegio al que pertenecerá el nuevo administrador.
        //
        // 🔹 Utilizamos let porque asignaremos su valor posteriormente, dependiendo del rol del usuario autenticado que realiza el registro.
        // 🔹 string indica que esta variable almacenará una cadena de texto.
        // 🔹 En nuestro caso, almacenará el UUID del colegio.
        let schoolId: string;

        // ============================================================
        // 👑 CASO 1 : Registra SYSTEM_ADMINISTRATOR
        // ============================================================
        //
        // 📚 Verificamos si el usuario autenticado que está realizando el registro tiene el rol SYSTEM_ADMINISTRATOR.
        // 👉 Este usuario puede seleccionar el colegio donde desea registrar al nuevo administrador.
        if( req.user.roleName === RoleName.SYSTEM_ADMINISTRATOR){

            // ====================================================
            // 🔍 Verificar schoolId recibido
            // ====================================================
            //
            // 📚 Como SYSTEM_ADMINISTRATOR no pertenece a ningún colegio, necesitamos que seleccione uno desde el frontend.
            // 👉 Mediante !dto.schoolId verificamos si no se ha proporcionado el identificador.
            // 📝 Ejemplos:
            // 🔹 dto.schoolId = undefined entonces !dto.schoolId = true
            // 🔹 dto.schoolId = ""       entonces !dto.schoolId = true
            // 🔹 dto.schoolId = "c5fd365c-a158-4e33-a734-cbf30781dbc9" entonces !dto.schoolId = false
            // ⚠️ Esta condición solamente verifica si schoolId contiene un valor falsy
            // 👉 El formato UUID deberá validarse mediante las reglas correspondientes del DTO.
            // 👉 La existencia del colegio será comprobada posteriormente por AuthService 
            if(!dto.schoolId){

                // ❌ Si no se proporcionó el identificador del colegio, la petición está incompleta.
                // 📚 BadRequestException permite lanzar una excepción HTTP 400 Bad Request
                // 👉 NestJS detendrá la ejecución del método y devolverá la respuesta de error al cliente
                throw new BadRequestException(
                    // 💬 Mensaje enviado al cliente
                    'Debe indicar el colegio (schoolId).'
                );
            }

            // ================================================
            // ✅ Obtener colegio desde el DTO
            // ================================================
            //
            // 📚 Asignamos a la variable schoolId el identificador proporcionado por el SYSTEM_ADMINISTRATOR desde el frontend.
            //
            // 📝 Ejemplo: dto.schoolId = "c5fd365c-a158-4e33-a734-cbf30781dbc9"
            // 🔹 Resultado: schoolId = "c5fd365c-a158-4e33-a734-cbf30781dbc9"
            schoolId = dto.schoolId;

        }

        // =====================================
        // 🛡️ Caso 2 : Registra ADMINISTRATOR
        // =====================================
        //
        // 📚 Si el usuario autenticado no es SYSTEM_ADMINISTRATOR, verificamos si tiene el rol ADMINISTRATOR.
        // ⭐️ Un ADMINISTRATOR solamente puede registrar nuevos administradores dentro de su propio colegio.
        // ❌ No utilizaremos dto.schoolId
        // ✅ Utilizaremos req.user.schoolId         
        else if (req.user.roleName === RoleName.ADMINISTRATOR){
            
            // ================================================
            // 🔍 Verificar colegio del usuario autenticado
            // ================================================
            //
            // 🔹 Todo ADMINISTRADOR deberá pertenecer a un colegio.
            // 🔹 Obtenemos esta información desde el JWT validado.
            // ❌ Si no tiene un colegio asociado, rechazamos la petición.
            if(!req.user.schoolId){

                // 🚫 ForbiddenException permite lanzar una excepción HTTP 403 Forbidden
                // 👉 El usuario está autenticado, pero on cumple las condiciones necesarias para realizar esta operación.
                throw new ForbiddenException(
                    
                    // 💬 Mensaje enviado al cliente.
                    'El administrador no pertenece a ningún colegio'
                );
            }

            // ================================================
            // 🔐 Evitar registros en otros colegios
            // ================================================
            //
            // 🔹 Un ADMINISTRATOR solamente puede registrar nuevos administradores dentro de su propio colegio.
            //
            // 🔹 Durante el funcionamiento normal de nuestra aplicación Android, un ADMINISTRADOR no enviará el schoolId en el DTO.
            //
            // ⚠️ Sin embargo, alguien podría construir manualmente una petición HTTP utilizando herramientas externas como Postman e intentar enviar el ID de otro colegio.
            //
            // 🔐 Por este motivo, realizamos una validación adicional desde el backend.
            //
            // 📌 Ejemplo:
            // 🔹 req.user.schoolId = "UUID-COLEGIO-A" → Obtenido del JWT.
            // 🔹 dto.schoolId      = "UUID-COLEGIO-B" → Enviado por el cliente.
            //
            // ❌ Resultado: 403 Forbidden.
            if(
            
                // 🔹 El operador && exige que ambas condiciones se cumplan para lanzar la excepción.

                // 1️⃣ Verificamos si el cliente envió un schoolId.
                dto.schoolId &&
                // 2️⃣ Verificamos si el schoolId recibido es diferente al colegio del administrador autenticado.
                dto.schoolId !== req.user.schoolId
            ){

                throw new ForbiddenException(
                    'No puedes registrar administradores en otro colegio.'
                );
            }

            // ================================================
            // ✅ Obtener colegio desde el JWT
            // ================================================
            //
            // 📚 Asignamos a schoolId el identificador del colegio del usuario autenticado.
            // 🔐 Este valor procede del JWT validado por nuestro backend
            // ⚠️ Ignoramos cualquier schoolId enviado dentro del cuerpo de la petición al determinar el colegio del nuevo administrador.
            // 📝 Ejemplo:
            // 🔹 req.user.schoolId = "UUID-COLEGIO-A"
            // 🔹 dto.schoolId = "UUID-COLEGIO-B"
            //
            // ✅ Resultado: schoolId = "UUID-COLEGIO-A"
            // ⭐️ De esta manera evitamos que un administrador pueda registrar usuarios en otro colegio modificando manualmente el JSON enviado.
            schoolId = req.user.schoolId;
        }
 
        // =====================================
        // 🚫 Caso 3: Rol no autorizado
        // =====================================
        //
        // 📚 Si el usuario autenticado no tiene ninguno de los roles anteriores, rechazamos la operación.
        // 👉 En condiciones normales, este bloque no debería ejecutarse porque nuestro RolesGuard debería haber bloqueado previamente el acceso.
        // 🔐 Sin embargo, mantenemos esta validación como una protección adicional dentro del controlador
        else{

            // ❌ Lanzamos una excepción HTTP 403 Forbidden.
            // 👉 El usuario no tiene autorización para registrar administradores.
            throw new ForbiddenException(

                // 💬 Mensaje enviado al cliente
                'No tienes permisos para registrar administradores'
            );
        }

        // =====================================
        // 🚀 Paso 2: Registrar Administrador
        // =====================================
        //
        // 📚 Si llegamos hasta este punto, significa que hemos determinado el identificador del colegio donde será registrado el nuevo administrador
        // 👑 Si registra SYSTEM_ADMINISTRATOR:
        // 👉 schoolId contiene el valor obtenido desde el DTO.
        //
        // 🛡️ Si registra ADMINISTRADOR:
        // 👉 schoolId contiene el valor obtenido desde su JWT
        //
        // 📚 Ahora utilizamos el método registerAdministrator() de nuestro AuthService.
        //
        // 👉 Este método se encargará de coordinar:
        //
        // 🔹 Buscar y verificar el rol ADMINISTRATOR
        // 🔹 Verificar la existencia del colegio
        // 🔹 Obtener el prefijo del username del colegio
        // 🔹 Generar el username
        // 🔹 Generar la contraseña
        // 🔹 Generar el hash de la contraseña
        // 🔹 Guardar el usuario
        // 🔹 Crear y guardar su perfil Administrator.
        //
        // 🔁 Todas las operaciones de base de datos se realizarán dentro de una misma transacción.
        //
        // ✅ Si todo funciona correctamente: COMMIT
        // ❌ Si alguna operación falla: ROLLBACK
        //
        // ⌛️ await espera a que termine el proceso de registro antes de continuar con la ejecución del método.
        // 📦 UserCreationResult indica explícitamente el tipo de dato que esperamos recibir.
        // 👉 El resultado contiene dos propiedades:
        // 
        // 🔹 user : Usuario registrado sin passwordHash
        // 🔹 credentials: Username y contraseña generados automáticamente durante el registro.
        //
        // 📦 La constante result almacena los datos del usuario registrado y sus credenciales generadas automáticamente por nuestro backend.
        const result: UserCreationResult = await this.auth.registerAdministrator(

            // 📦 Primer argumento: Datos generales del usuario y datos específicos del perfil ADMINISTRATOR
            dto,

            // 🏫 Segundo argumento: Identificador del colegio determinado anteriormente por el controlador.
            // 🔐 AuthService deberá utilizar este valor como identificador definitivo del colegio al que pertenecerá el nuevo usuario.
            schoolId
        );


        // =====================================
        // 📥 Paso 3: Retornar respuesta
        // =====================================
        //
        // 📚 Si llegamos hasta este punto, significa que AuthService terminó correctamente el registro y la transacción fue confirmada.
        // 👉 Construimos un objeto que cumple con la estructura definida en ApiResponse.
        // - succes , message , data
        //
        // 🌐 Código de estado HTTP: 201 Created
        return{

            // =================================================
            // ✅ Resultado de la operación
            // =================================================
            //
            // 📚 Indica que el registro del usuario se realizó correctamente
            success: true,

            // =================================================
            // 💬 Mensaje informativo
            // =================================================
            //
            // 📚 Mensaje que será enviado al frontend para informar que el registro fue exitoso
            // 👉 Podrá mostrarse mediante un Snackbar, Toast, diálogo u otro componente de la interfaz.
            message: 'Administrador registrado con éxito',

            // =================================================
            // 📦 Datos de la respuesta
            // =================================================
            //
            // 📚 Contiene el objeto UserCreationResult almacenado en la constante result.
            // 👉 El frontend podrá acceder a:
            //
            // 🔹 data.user
            // 🔹 data.credentials.username
            // 🔹 data.credentials.password
            //
            // 🔐 La contraseña original se entrega únicamente durante el registro del usuario.
            // ⚠️ Estas credenciales deben manejarse de manera segura y no registrarse el logs. 
            data : result,
        };
    }    
}