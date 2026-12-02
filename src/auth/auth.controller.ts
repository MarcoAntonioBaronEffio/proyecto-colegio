// 🎯 Controlador principal del módulo Auth.
// - Se encarga de manejar las peticiones relacionadas con la autenticación de usuarios (en este caso, el login).

// 🔹 Body -> Decorador para extraer el cuerpo JSON de la petición HTTP.
// 🔹 Controller -> Decorador para marcar esta clase como controlador y definir su prefijo de ruta.
// 🔸 El prefijo de ruta es la parte fija de la URL que se aplica a todas las rutas que están dentro de ese controlador.
// 🔹 HttpException -> Clase base para lanzar errores HTTP personalizados.
// 🔹 HttpStatus -> Enum con los códigos de estado HTTP (200, 400, 401, 500, etc).
// 🔹 Post -> Decorador para manejar solicitudes HTTP POST.
import { BadRequestException, Body, Controller, ForbiddenException, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';

// 🔹 Importamos el servicio de autenticación donde está la lógica de negocio (validar credenciales, firmar JWT, etc.).   
import { AuthService } from './auth.service';

// 🔹 Importamos el DTO que define y valida la forma del body esperado para /login.
// 🔹 Actualmente contiene propiedades como 'username' y 'password' utilizando class-validator.
import { LoginDto } from './dto/login.dto';

// 🔹 Importamos la interfaz de la estructura de la respuesta.
// 🔹 Esto da autocompletado y garantiza que devolvemos siempre la misma estructura.
import { LoginResponse } from './interfaces/login-response.interface'; 

import { Public } from 'src/common/decorators/public.decorator';
import { RoleName } from 'src/entities/users.entity'; 
import { Roles } from 'src/common/decorators/roles.decorator';
import type { AuthRequest } from 'src/common/interfaces/auth-request-interface';
import { AuthUser } from './interfaces/auth-user.interface'; 
import { CreateSystemAdministratorDto } from 'src/users/dto/create-system-administrator.dto';
import { CreateAdministratorDto } from 'src/users/dto/create-administrator.dto';


// 🌐 PREFIJO DEL CONTROLLER
// 👉 @Controller('auth') indica que todas las rutas definidas dentro de este controller comenzarán con: /auth
// 📌 Ejemplo: @Post('login')
// 👉 La ruta completa será: POST /auth/login
// 🧠 En otras palabras:
// 👉 "auth" funciona como el prefijo común para todos los endpoints relacionados con autenticación
@Controller('auth')

// 🔐 Controller de autenticación
// 👉 Esta clase agrupa los endpoints relacionados con el proceso de autenticación del sistema
export class AuthController {

    // 🧩 CONSTRUCTOR
    // 👉 El constructor se utiliza para recibir las dependencias que este controller necesita para funcionar
    // 👉 En este caso necesitamos AuthService
    // 🧠 Gracias al sistema de Inyección de Dependencias de NestJS, nosotros NO necesitamos crear manualmente una instancia así: const auth = new AuthService(...)
    // 👉 NestJS se encarga de crear o resolver la instancia de AuthService y entregársela automáticamente al controller
    constructor(

        // 🔐 SERVICIO DE AUTENTICACIÓN
        // 👉 AuthService contiene la lógica relacionada con autenticación
        // 🔹 private: La propiedad solo puede utilizarse dentro de AuthController
        // 🔹 readonly -> Significa "solo lectura", una vez que esta propiedad recibe la instancia de AuthService, ya no puede ser reemplazada por otra instancia
        //             -> Sí podemos seguir utilizando sus métodos normalmente
        // 🔹 auth : Es el nombre de la propiedad que utilizaremos dentro del controller
        // 🔹 AuthService: Es el tipo de la dependencia que NestJS debe inyectar
        private readonly auth: AuthService,

        // 🔹 {} :
        // 👉 Representan el cuerpo del constructor
        // 👉 En este caso está vacío porque no necesitamos ejecutar ninguna instrucción adicional
        // 👉 La propiedad auth ya se crea y asigna automáticamente gracias a: private readonly auth: AuthService
    ){}


    // 🌐 RUTA PÚBLICA
    // 👉 @Public() es un decorador personalizado creado por nosotros usando SetMetadata()
    // 👉 Agrega la metadata: isPublic = true 
    // 👉 El AuthGuard lee esta metadata con Reflector
    // ✅ Si isPublic = true, permite continuar sin exigir JWT
    @Public()

    // 🌐 ENDPOINT HTTP
    // 👉 @Post('login') indica que este método responde a peticiones HTTP POST
    // 👉 Si el controller tiene @Controller('auth'), la ruta completa será: POST /auth/login
    @Post('login')

    // ✅ CÓDIGO HTTP
    // 👉 NestJS devuelve 201 por defecto en métodos POST
    // 👉 Como en el login no estamos creando un recurso, devolvemos 200 OK cuando la autenticación es exitosa
    @HttpCode(200)

    // 🔐 MÉTODO LOGIN
    // 👉 Este método coordina todo el proceso de autenticación
    // 👉 Usamos async porque dentro ejecutaremos operaciones asíncronas con await 
    async login (

        // 📥 BODY DE LA PETICIÓN
        // 👉 @Body() obtiene el JSON enviado por el cliente
        // 👉 ValidationPipe procesa este objeto antes de ejecutar el método
        // 👉 Con transform: true:
        // 🔹 class-transformer convierte el objeto recibido en una instancia de LoginDto
        // 🔹 También ejecuta los decoradores de transformación, por ejemplo @Transform() y @Type()
        // 👉 Luego class-validator ejecuta las validaciones definidas dentro de LoginDto
        // ❌ Si alguna validación falla:
        // 👉 NestJS detiene la petición y responde con un error
        // ✅ Si todo es válido:
        // 👉 El método continúa y "dto" contiene los datos ya transformados y validados como LoginDto
        @Body() dto: LoginDto
        
        // 📦 TIPO DE RETORNO
        // 👉 Promise<LoginResponse> indica que el método devuelve su resultado de forma asíncrona
        // 👉 Cuando finalice correctamente, devolverá un LoginResponse
        // 👉 Ese objeto contiene principalmente: 🔹 accessToken y 🔹 user
    ) : Promise<LoginResponse>{
       
        // 🔐 VALIDAMOS LAS CREDENCIALES
        // 👉 En este punto el DTO ya pasó sus validaciones de formato
        // 👉 Ahora debemos comprobar si el usuario realmente existe y si la contraseña ingresada es correcta
        // 👉 validate() pertenece a AuthService
        // ❌ Si las credenciales son incorrectas, lanza UnauthorizedException
        // ✅ Si son correctas, devuelve un AuthUser
        const user : AuthUser = await this.auth.validate(
            
            // 👤 USERNAME
            // 👉 Nombre de usuario recibido desde LoginDto
            // 👉 Se utilizará para buscar al usuario en la base de datos
            dto.username, 
            
            // 🔑 CONTRASEÑA
            // 👉 Contraseña recibida desde LoginDto
            // 👉 Se utilizará para comprobar si coincide con la almacenada
            dto.password
        );

        // 🔑 GENERAMOS EL JWT
        // 👉 Como las credenciales ya fueron verificadas, generamos el access token
        // 👉 signToken() recibe el payload que irá dentro del JWT
        // 👉 Este payload permitirá identificar y autorizar al usuario en futuras peticiones protegidas
        // 🔐 Nunca debemos incluir contraseñas ni hashes
        const accessToken : string  = await this.auth.signToken({

            // 🆔 SUBJECT
            // 👉 sub significa "subject"
            // 👉 Representa al propietario del token
            // 👉 En nuestro sistema contiene el ID del usuario
            sub: user.sub,

            // 👤 USERNAME
            // 👉 Nombre de usuario del usuario autenticado
            username : user.username,

            // 🆔 ID DEL ROL
            // 👉 Identificador del rol asignado al usuario
            roleId: user.roleId,

            // 👤 NOMBRE DEL ROL
            // 👉 Nombre del rol del usuario
            // 👉 Ejemplo: ADMINISTRATOR, TEACHER, STUDENT
            roleName: user.roleName,

            // 🏫 ID DEL COLEGIO
            // 👉 Identifica a qué colegio pertenece el usuario
            // 👉 Puede ser undefined dependiendo del tipo de usuario
            schoolId: user.schoolId
        });


        // 📤 DEVOLVEMOS LA RESPUESTA
        // 👉 return finaliza el método y envía la respuesta al cliente
        // 👉 Devolvemos:
        // 🔹 El accessToken
        // 🔹 La información básica del usuario autenticado
        return{

            // 🔐 ACCESS TOKEN
            // 👉 JWT generado para autenticar futuras peticiones
            // 👉 El cliente normalmente lo enviará así: Authorization: Bearer <accessToken>
            accessToken, 

            // 👤 DATOS DEL USUARIO
            // 👉 Información básica que el frontend puede utilizar para inicializar la sesión
            user: {         

                // 🆔 ID DEL USUARIO
                // 👉 Dentro de AuthUser está almacenado como user.sub
                // 👉 Hacia el frontend lo enviamos como id
                id : user.sub,  

                // 👤 USERNAME DEL USUARIO
                // 👉 Nombre de usuario del usuario autenticado
                username: user.username,  

                // 🆔 ID DEL ROL
                // 👉 Identificador del rol del usuario
                roleId: user.roleId,   

                // 👤 NOMBRE DEL ROL
                // 👉 Nombre legible del rol del usuario
                roleName: user.roleName, 

                // 🏫 ID DEL COLEGIO
                // 👉 Identificador del colegio al que pertenece
                // 👉 Puede ser undefined dependiendo del usuario
                schoolId : user.schoolId,     
            },
        };
    }


    // ============================================================
    // 👑 REGISTRAR SYSTEM ADMINISTRATOR
    // ============================================================

    // ✅ Endpoint encargado de registrar un nuevo SYSTEM_ADMINISTRATOR
    //
    // 🔐 Solamente puede acceder:
    // 👑 SYSTEM_ADMINISTRATOR
    //
    // ⭐️ IMPORTANTE:
    // 👉 El frontend NO envía roleName
    // 👉 Esta ruta siempre registrará un SYSTEM_ADMINISTRATOR
    // 👉 El propio servicio determina el rol
    //
    // 🏫 SYSTEM_ADMINISTRATOR:
    // 👉 No pertenece a ningún colegio
    // 👉 Por eso NO necesitamos schoolId
    //@Roles(
    //RoleName.SYSTEM_ADMINISTRATOR,)
    @Public()
    //
    //@Public()
    @Post('register/system-administrator')
    @HttpCode(HttpStatus.CREATED)
    async registerSystemAdministrator(

        // 📥 Datos enviados desde el frontend
        // 👉 Contiene: 👤 username, 🔐 password, 👤 firstName, 👤 lastName, 📱 phone?, 🖼️ avatarUrl?, 📄 documentType, 🔢 documentNumber
        @Body() dto : CreateSystemAdministratorDto,
    ){

        // ============================================================
        // 🚀 REGISTRAR SYSTEM ADMINISTRATOR
        // ============================================================

        // 👑 Llamamos directamente a la función específica
        // 👉 Ya NO utilizamos un register() genérico
        // 👉 Tampoco necesitamos enviar RoleName.SYSTEM_ADMINISTRATOR
        // 🔐 El propio servicio determina el rol
        const user = await this.auth.registerSystemAdministrator(
            dto,
        );

        // ============================================================
        // 📥 RESPUESTA
        // ============================================================

        return{
            success: true,
            message : 'System Administrator registrado con éxito',
            data : user,
        };


    }



    // ============================================================
    // 🛡️ REGISTRAR ADMINISTRADOR
    // ============================================================



    // ✅ Endpoint encargado de registrar un nuevo ADMINISTRATOR
    //
    // 🔐 Pueden acceder: 
    // 👑 SYSTEM_ADMINISTRATOR
    // 🛡️ ADMINISTRATOR
    //
    // ⭐️ IMPORTANTE:
    // 👉 El frontend NO envía roleName
    // 👉 Esta ruta siempre crea un ADMINISTRATOR
    //
    // 🏫 El origen del schoolId depende de quién realiza el registro:
    //
    // 👑 SYSTEM_ADMINISTRATOR
    // 👉 Puede seleccionar el colegio desde el formulario
    //
    // 🛡️ ADMINISTRATOR
    // 👉 NO puede seleccionar libremente otro colegio
    // 👉 Se utiliza directamente el schoolId almacenado en su JWT
    //@Roles(
        // 👑 El SYSTEM_ADMINISTRATOR puede registrar administradores
    //    RoleName.SYSTEM_ADMINISTRATOR,

        // 🛡️ Un ADMINISTRATOR también puede registrar otros administradores
    //    RoleName.ADMINISTRATOR
    //)
    @Public()
    @Post('register/administrator')
    // ✅ Indicamos que, si el registro se realiza correctamente, responderemos con HTTP 201 Created
    @HttpCode(HttpStatus.CREATED) 
    
    // 🧩 Método del Controller encargado específicamente de registrar nuevos administradores
    async register(

        // 📥 Datos del nuevo administrator
        @Body() dto : CreateAdministratorDto, 

        // 🔐 Petición autenticada
        // 👉 req.user contiene la información extraída del JWT
        @Req() req : AuthRequest    
    ){

        // ============================================================
        // 🏫 DETERMINAR COLEGIO
        // ============================================================

        // 🏫 Aquí almacenaremos el colegio que finalmente será enviado al servicio
        let schoolId: string;


        
        // ============================================================
        // 👑 CASO 1 : REGISTRA SYSTEM_ADMINISTRATOR
        // ============================================================


        // 👑 Comprobamos si quien está realizando la petición es un SYSTEM_ADMINISTRATOR
        if(
            req.user.roleName === RoleName.SYSTEM_ADMINISTRATOR
        ){

            // 👑 El SYSTEM_ADMINISTRATOR no pertenece personalmente a ningún colegio
            // 👉 Por eso, necesita seleccionar desde el frontend el colegio donde será creado el nuevo ADMINISTRATOR

            // ❌ Verificamos que el SYSTEM_ADMINISTRATOR realmente haya seleccionado un colegio
            if(!dto.schoolId){

                // 🚨 Si no existe schoolId, la petición está incompleta
                throw new BadRequestException(
                    // 📥 Mensaje enviado al frontend
                    'Debe indicar el colegio (schoolId).'
                )
            }

            // 🔹 Guardamos el ID del colegio seleccionado por el SYSTEM_ADMINISTRATOR
            // 🔥 Ejemplo:
            // 🔹 dto.schoolId = "c5fd365c-a158-4e33-a734-cbf30781dbc9"
            // 👉 Entonces: 
            // 🔹 schoolId = "c5fd365c-a158-4e33-a734-cbf30781dbc9"
            schoolId = dto.schoolId

        }

        // =====================================
        // 🛡️ CASO 2 : REGISTRA ADMINISTRATOR
        // =====================================

        // 🔹 Comprobamos EXPLÍCITAMENTE que el usuario autenticado tenga el rol ADMINISTRATOR
        // 👉 Antes utilizábamos simplemente "else"
        // 🔹 Ahora dejamos claro que este bloque solamente pertenece al rol ADMINISTRATOR
        else if (req.user.roleName === RoleName.ADMINISTRATOR){
            
            // 🛡️ Un ADMINISTRATOR solamente puede crear administradores dentro de su propio colegio 
            // ❌ No utilizamos: dto.schoolId
            // ✅ Utilizamos   : req.user.schoolId
            // 
            // 🔐 De esta manera el cliente no puede modificar manualmente el ID e intentar registrar administradores
            //    para otro colegio
            //
            // ❌ Verificamos que el administrador autenticado realmente tenga un schoolId dentro de su JWT
            if(!req.user.schoolId){

                // 🚨 Si no tiene colegio, no debería poder registrar administradores
                throw new ForbiddenException(
                    // 📥 Mensaje enviado al frontend
                    'El administrador no pertenece a ningún colegio'
                );
            }

            // ✅ Obtenemos el colegio directamente desde el usuario autenticado
            // 👉 Este schoolId fue obtenido previamente desde el JWT validado por el backend
            // 🔥 Por ejemplo: 
            // 🔹 req.user.schoolId = "abc-123"
            // 👉 Entonces:
            // 🔹 schoolId = "abc-123"
            schoolId = req.user.schoolId;
        }



        // =====================================
        // 🚫 PROTECCIÓN ADICIONAL
        // =====================================

        // 🔐 En condiciones normales nunca debería entrar aquí, porque @Roles ya protege la ruta 
        // 👉 Sin embargo, dejamos una segunda protección
        else{

            // 🚫 Bloqueamos cualquier rol inesperado
            throw new ForbiddenException(
                // 📥 Mensaje enviado al cliente
                'No tienes permisos para registrar administradores'
            );
        }

        // =====================================
        // 🚀 REGISTRAR ADMINISTRATOR
        // =====================================


        // 🛡️ Ahora llamamos directamente a: registerAdministrator(dto, schoolId)
        // 👉 El servicio sabe automáticamente que debe crear un ADMINISTRATOR
        const user = await this.auth.registerAdministrator(

            // 📦 Datos enviados en el body
            dto,

            // 🏫 Colegio al cual pertenecerá el nuevo administrador
            // 👑 Si registró SYSTEM_ADMINISTRATOR: viene del DTO
            // 🛡️ Si registró ADMINISTRATOR: viene del JWT
            schoolId
        )


        // =====================================
        // 📥 RESPUESTA
        // =====================================

        // ↩️ Retornamos la respuesta al frontend
        return{

            // ✅ Indicamos que la operación terminó correctamente
            success: true,

            // 👉 Sabemos de antemano que esta ruta únicamente registra administradores
            mssage: 'Administrador registrado con éxito',

            // 📦 Retornamos la información del usuario creado por el servicio
            data : user,
        };



        /* DTO DE SYSTEM_ADMINISTRATOR PARA CREAR UN ADMINISTRADOR  |   DTO DE SYSTEM_ADMINISTRATOR PARA CREAR OTRO SYSTEM ADMINISTRATOR       
            {                                                               {   
                "username" : "admin3",                                          "username" : "admin3",
                "password" : "12345678",                                        "password" : "12345678",
                "firstName" : "Ana",                                            "firstName" : "Ana",
                "lastName" : "Effio",                                           "lastName" : "Effio",
                "roleName": "ADMINISTRATOR",                                    "roleName" : "SYSTEM_ADMINISTRATOR",
                "schoolId" : "c5fd365c-a158-4e33-a734-cbf30781dbc9",            "systemAdministrator" :{  
                "administrator" :{                                                  "documentType" : "DNI",
                    "documentType" : "DNI",                                         "documentNumber" : "17654322"   
                    "documentNumber" : "17654322"                                }
                }
            }
        }
        */
 
 
    }

    
}