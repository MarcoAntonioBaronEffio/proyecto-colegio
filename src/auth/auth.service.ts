// ✅ Importamos decoradores y excepciones de Nest
import { 
    BadRequestException, 
    ConflictException, 
    Injectable, 
    InternalServerErrorException, 
    NotFoundException, 
    UnauthorizedException 
} from '@nestjs/common'; 

// ✅ Servicio de firma y verifica JWT
import { JwtService } from '@nestjs/jwt';

// ✅ Servicio de usuarios (acceso a DB para buscar por username, etc.)
import { UsersService } from 'src/users/users.service';

// ✅ Importamos bcrypt para comparar contraseñas en texto plano vs hash
import * as bcrypt from 'bcrypt'

import { DataSource, EntityManager, QueryFailedError} from 'typeorm';
import { Rol, RoleStatus } from 'src/entities/rol.entity'; 
import { Student } from 'src/entities/student.entity';
import { Administrator } from 'src/entities/administrator.entity';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { Teacher } from 'src/entities/teacher.entity';
import { Guardian } from 'src/entities/guardian.entity';
import { CodeGenerator } from 'src/common/utils/code-generator.util';
import { SystemAdministrator } from 'src/entities/system_administrator.entity';
import { AuthUser } from './interfaces/auth-user.interface';
import { RoleName } from 'src/entities/users.entity';
import { JwtPayload } from './types/jwt-payload-type';
import { School } from 'src/entities/school.entity';
import { CreateSystemAdministratorDto } from 'src/users/dto/create-system-administrator.dto';
import { CreateAdministratorDto } from 'src/users/dto/create-administrator.dto';
import { CreateTeacherDto } from 'src/users/dto/create-teacher.dto';
import { CreateStudentDto } from 'src/users/dto/create-student.dto';
import { CreateGuardianDto } from 'src/users/dto/create-guardian.dto';


// 🧩 SERVICIO INYECTABLE
// 👉 @Injectable() indica que esta clase puede ser administrada por el sistema de Inyección de Dependencias de NestJS
// 👉 Esto permite que NestJS pueda crear o resolver una instancia de AuthService y posteriormente inyectarla en otras clases que la necesitan, por ejemplo en AuthController
@Injectable()
export class AuthService {

    // 🧩 CONSTRUCTOR
    // 👉 Aquí recibimos las dependencias que AuthService necesita para funcionar
    //
    // 🔹 UsersService:
    // 👉 Lo utilizaremos para consultar información de los usuarios
    // 👉 Por ejemplo, buscar un usuario por su nombre de usuario
    //
    // 🔹 JwtService:
    // 👉 Lo utilizaremos para generar y manejar tokens JWT
    //
    // 🔹 DataSource:
    // 👉 Representa la conexión configurada en TypeORM con la base de datos
    // 👉 También nos permite crear QueryRunner, repositorios y manejar transacciónes
    constructor(

        // 👤 SERVICIO DE USUARIOS
        // 👉 Permite acceder a las operaciones relacionadas con usuarios
        // 👉 En este flujo lo usamos para buscar al usuario por username
        private readonly users : UsersService, 

        // 🔐 SERVICIO JWT
        // 👉 Permite generar, firmar y trabajar con tokens JWT
        private readonly jwt : JwtService,       

        // 🗄️ DATASOURCE DE TYPEORM
        // 👉 Es el objeto principal mediante el cual TypeORM se conecta y trabaja con nuestra base de datos
        // 🧠 Idea simplificada: PostgreSQL <-> DataSource <-> Aplicación NestJS
        // 👉 A partir de DataSource podemos obtener, entre otras cosas:
        // 🔹 Repositories: Permiten trabajar con las entidades y realizar operaciones comunes como buscar, guardar, actualizar y eliminar datos
        // 🔹 QueryRunner : Nos permite crear y controlar manualmente una conexión a la base de datos. Se utiliza especialmente cuando necesitamos manejar
        //                 una transacción de forma explícita.
        // 🔹 Transacciones: Permiten ejecutar varias operaciones como una sola unidad.
        //                  - Si todas funcionan -> COMMIT
        //                  - Si alguna falla    -> ROLLBACK
        private readonly dataSource : DataSource,
    ){}


    // 🔐 VALIDAR CREDENCIALES
    // 👉 Este método verifica si el username y la contraseña enviados por el usuario son correctos
    // 👉 Recibe:
    // 🔹 username -> nombre de usuario ingresado por el usuario
    // 🔹 password -> contraseña en texto plano recibida durante el login
    //
    // 👉 Si las credenciales son correctas:
    // ✅ Devuelve un AuthUser
    //
    // 👉 Si son incorrectas: ❌ Lanza UnauthorizedException (401)
    // 👉 Si ocurre un error inesperado: ❌ Lanza InternalServerErrorException (500)

    // ❌ ANTES:
    // async validate (email : string, password : string) : Promise<AuthUser>{

    async validate (username : string, password : string) : Promise<AuthUser>{

        try{
            
            // 1️⃣ BUSCAMOS AL USUARIO POR USERNAME
            // 👉 UsersService consulta la base de datos utilizando el nombre de usuario recibido
            //
            // 🔐 IMPORTANTE:
            // 👉 En nuestra entidad User, passwordHash tiene select: false
            // 🔹 Esto significa que TypeORM NO devuelve ese campo automáticamente en las consultas normales
            // 👉 Por eso findByUsername() debe incluir explícitamente passwordHash utilizando, por ejemplo: .addSelect('user.passwordHash')
            // 👉 De esta manera podremos comparar posteriormente la contraseña ingresada con el hash almacenado

            // ❌ ANTES:
            // const user = await this.users.findByEmail(email);

            const user = await this.users.findByUsername(username);


            // 2️⃣ VERIFICAMOS QUE EL USUARIO EXISTA
            // 👉 Si findByUsername() no encontró ningún usuario, las credenciales se consideran inválidas
            // 🔒 Utilizamos el mismo mensaje para username inexistente y contraseña incorrecta
            // 👉 Así evitamos revelar al cliente si un nombre de usuario específico está registrado o no en el sistema
            if(!user) {
                throw new UnauthorizedException('Credenciales inválidas');
            }


            // 3️⃣ COMPARAMOS LA CONTRASEÑA
            // 👉 bcrypt.compare() compara:
            // 🔹 Primer argumento : contraseña en texto plano ingresada por el usuario
            // 🔹 Segundo argumento: hash de contraseña almacenado en la base de datos
            //
            // 👉 brcypt realiza internamente la comparación y devuelve:
            // 🔹 true -> si contraseña coincide
            // 🔹 false -> la contraseña NO coincide
            const isPasswordValid = await bcrypt.compare(
                password, 
                user.passwordHash
            );


            // 4️⃣ VERIFICAMOS EL RESULTADO DE LA COMPARACIÓN
            // 👉 Si bcript.compare() devuelve false, la contraseña ingresada es incorrecta
            // ❌ Lanzamos UnauthorizedException(401)
            if(!isPasswordValid){
                throw new UnauthorizedException('Credenciales inválidas');
            } 


            // 5️⃣ CONSTRUIMOS EL AuthUser
            // 👉 Si llegamos hasta aquí significa que:
            // ✅ El usuario existe
            // ✅ La contraseña es correcta
            //
            // 👉 Ahora construimos un objeto AuthUser con únicamente la información necesaria para continuar con el proceso
            //    de autenticación
            // 📌 Este objeto será utilizado posteriormente para generar el JWT
            const authUser : AuthUser = {

                // 🆔 ID DEL USUARIO
                // 👉 Se guarda como "sub" porque posteriormente será utilizado como subject del JWT
                sub : user?.id,  


                // 👤 USERNAME DEL USUARIO
                // 👉 Nombre de usuario del usuario autenticado
                username : user?.username, 


                // 🆔 ID DEL ROL
                // 👉 user.role está disponible porque la relación del rol se carga junto con el usuario
                roleId : user?.role.id,   


                // 🎭 NOMBRE DEL ROL
                // 👉 Convertimos el valor al enum RoleName utilizado por nuestro sistema
                roleName : user?.role.name as RoleName,  


                // 🏫 ID DEL COLEGIO
                // 👉 Algunos usuarios pueden no pertenecer a un colegio 
                // 👉 Por eso utilizamos optional chaining (?.)
                //
                // 🔹 Si user.school existe:
                // 👉 Accede a school.id. y devuelve su valor
                //
                // 🔹 Si user.school es null o undefined:
                // 👉 No intenta acceder a .id
                // 👉 Devuelve undefined y evita un error
                schoolId : user.school?.id 
            }


            // ✅ DEVOLVEMOS EL USUARIO AUTENTICADO
            // 👉 Este AuthUser será recibido por AuthController y utilizado para generar el JWT
            return authUser;
  

        } catch(error){


            // 🔐 ERROR DE CREDENCIALES
            // 👉 Si el error ya es UnauthorizedException, significa que nosotros mismos lo lanzamos porque las credenciales
            //   eran inválidas.
            // 👉 Lo volvemos a lanzar sin modificarlo para que NestJS responda con HTTP 401
            if(error instanceof UnauthorizedException){
                throw error;
            }


            // 💥 ERROR INESPERADO
            // 👉 Si ocurrió cualquier otro error que no esperábamos, evitamos enviar detalles internos al cliente
            // 👉 En su lugar devolvemos una excepción genérica 500
            throw new InternalServerErrorException(
                'Error al validar las credenciales'
            )
        }
    }

    // ✅ Método: signToken - Generar / Firmar Token
    // 🔐 ¿Qué es un Token? -> Un token es una cadena de texto que el servidor entrega al cliente después de autenticar
    //                         correctamente al usuario.
    // 👉 El cliente puede enviar ese token posteriormente en sus peticiones para demostrar que ya fue autenticado.
    // 👉 Existen diferentes tipos de tokens
    // 👉 En nuestro sistema utilizamos específicamente un JWT (JSON Web Token)
    // 🔐 ¿Qué es un JWT? -> Un JWT es un tipo de token que tiene una estructura definida compuesta por 3 partes: 
    //                       HEADER.PAYLOAD.SIGNATURE | Ejemplo simplificado: abc.def.xyz
    // 🔹 Donde: abc -> HEADER , def -> PAYLOAD , xyz -> SIGNATURE
    // ⭐️ Por lo tanto, el "token" que nuestro backend genera y devuelve al frontend después del login es específicamente un JWT 
    // ⭐️ El frontend podrá enviar este JWT posteriormente al backend para acceder a rutas protegidas
    //
    // ✅ ¿Qué hace signToken? 
    // 🔹 Se encarga de generar un JWT a partir de los datos del usuario
    // 🔹 Recibe como parámetro la información necesaria para:
    // - Identificar al usuario
    // - Conocer su rol
    // - Saber a qué colegio pertenece
    // - Aplicar posteriormente reglas de autorización
    async signToken (

        // 📦 Información que se almacenará dentro del JWT
        user: JwtPayload
    ) 

    // 🔑 Devuelve una promesa que contendrá el JWT generado como texto
    : Promise<string>{

        try{

            // 1️⃣ CONSTRUIMOS EL PAYLOAD
            // 👉 El payload es la parte del JWT que contiene la información que queremos transportar dentro del token
            // 👉 Esta información está formada por "claims"
            // 🧠 Una claim es una declaración o afirmación que el token contiene sobre el usuario o sobre el propio token
            // 🔥 Por ejemplo:
            // "Este token pertenece al usuario con ID X"
            // "Este usuario tiene el rol ADMINISTRATOR"
            // "Este usuario pertenece al colegio Y"
            //
            // 🔹 "sub" es una claim estándar de JWT. sub = Subject
            // 👉 Representa al sujeto principal del token, que en nuestro caso será el identificador único del usuario
            // 🔹 También agregamos nuestras propias claims: username, roleId, roleName, schoolId
            // 👉 Estas claims nos permitirán posteriormente identificar al usuario y aplicar reglas de autorización
            const payload : JwtPayload = {

                sub : user.sub, 

                username : user.username, 

                roleId : user.roleId,

                roleName : user.roleName,


                // 🔹 Agregar schoolId de forma condicional
                // 👉 Algunos usuarios, como SYSTEM_ADMINISTRATOR, no pertenecen a ningún colegio
                // 👉 Por eso schoolId solamente se agrega cuando existe.
                // 🔹 "&&" -> Evalúa la expresión de izquierda a derecha
                // 👉 Si user.schoolId tiene valor (ej: "abc-123"), el resultado será: { schoolId: "abc-123" } 
                // 👉 Si user.schoolId es undefined, null, "", etc., el resultado será false y no se agregará nada
                //
                // 🔹 "..." (spread operator)
                // 👉 Inserta las propiedades del objeto dentro de payload
                //
                // 🔹 Patrón: ...(condición && { propiedad: valor})
                // Permite agregar propiedades de forma condicional
                // Si schoolId no existe, no se agrega la propiedad al PAYLOAD
                ...(user.schoolId && { schoolId : user.schoolId })
            };
            

            // 2️⃣ Firmamos el contenido y generamos el JWT a partir del PAYLOAD
            // 👉 Usamos el JwtService (inyectado en el constructor) para generar el token JWT.
            // 👉 Este servicio forma parte del paquete @nestjs/jwt y se encarga internamente del proceso de construcción y
            //    firma del token


            // 🔐 Internamente, JwtService realiza todo el proceso de creación del JWT:


            // 🔹 Genera el HEADER (encabezado):
            // - Define el tipo de token (type : "JWT").
            // - Especifica el algoritmo de firma que se utilizará para generar la SIGNATURE (por ejemplo: HS256)
            //
            // 🔹 Codifica el PAYLOAD (carga útil):
            // - Contiene las claims o afirmaciones del usuario (por ejemplo: sub, username, roleId, roleName, schoolId).
            // - Incluye automáticamente campos estándar como:
            //.  - iat -> fecha de emisión del token (issued at).
            //.  - exp -> fecha de expiración, según el valor de JWT_EXPIRES.
            //
            // 🔹 Genera la SIGNATURE (firma):
            // ⭐️ Firmar significa tomar HEADER.PAYLOAD y procesarlo con un algoritmo de firma, utilizando la clave secreta
            //   configurada (JWT_SECRET), para generar la SIGNATURE.
            // - Primero, el HEADER y el PAYLOAD codificados se unen mediante un punto: HEADER.PAYLOAD
            // - Luego, el algoritmo de firma toma la unión HEADER.PAYLOAD y utiliza la clave secreta configurada (JWT_SECRET) para calcular
            //   la SIGNATURE 
            // - La SIGNATURE es el resultado del proceso de firma y permite verificar la integridad del token
            // - Si alguien modifica el HEADER o el PAYLOAD, la firma esperada ya no coincidirá y el token será considerado inválido
            // 🔸 Finalmente, las tres partes se unen mediante puntos: HEADER.PAYLOAD.SIGNATURE
            // 👉 El resultado es el Token JWT completo, listo para enviarse al cliente
            // ⭐️ Idea clave -> FIRMAR = el proceso -> HEADER.PAYLOAD + JWT_SECRET -> ALGORITMO DE FIRMA -> SIGNATURE = RESULTADO
            return await this.jwt.signAsync(payload);


        }catch(error){

            // ❌ Si ocurre algún problema durante la generación o firma del JWT, respondemos con un error interno del servidor.
            throw new InternalServerErrorException(
                'Error al generar el token JWT'
            );   
        } 
    }

    // ============================================================
    // 👑 REGISTRAR SYSTEM ADMINISTRATOR
    // ============================================================

    // 👑 Esta función registra exclusivamente usuarios con rol SYSTEM_ADMINISTRATOR
    // 🔐 IMPORTANTE:
    // 👉 El rol NO viene desde el frontend
    // 👉 Esta propia función determina que el usuario será SYSTEM_ADMINISTRATOR
    //
    // 🏫 SYSTEM_ADMINISTRATOR:
    // 👉 No pertenece a ningún colegio
    // 👉 Por eso NO recibimos schoolId
    async registerSystemAdministrator(
        dto: CreateSystemAdministratorDto,
    ){

        try{
            
            // ============================================================
            // 🔁 INICIAR TRANSACCIÓN
            // ============================================================ 

            return await this.dataSource.transaction(

                async (manager) => {

                    // ============================================================
                    // 👑 BUSCAR ROL SYSTEM_ADMINISTRATOR
                    // ============================================================

                    // 👉 El rol NO viene desde el frontend
                    // 👉 Esta propia función determina que el usuario creado será SYSTEM_ADMINISTRATOR
                    const role = await this.findActiveRole(
                        manager,
                        RoleName.SYSTEM_ADMINISTRATOR,
                    );


                    // ============================================================
                    // 👤 CREAR USER
                    // ============================================================

                    // 👉 CreateSystemAdministratorDto hereda de CreateUserDto
                    // 🔹 Por eso dto contiene directamente: 👤 username, 🔐 password, 👤 firstName, 👤 lastName, 📱 phone?, 🖼️ avatarUrl?
                    // 🏫 No enviamos schoolId porque SYSTEM_ADMINISTRATOR no pertenece a un colegio
                    const savedUser = await this.createUserForRegistration(
                        manager,
                        dto,
                        role.id,
                    );

                    // ============================================================
                    // 👑 CREAR PERFIL SYSTEM ADMINISTRATOR
                    // ============================================================

                    // 📦 Obtenemos el repositorio dentro de la transacción
                    const systemAdminRepo = manager.getRepository(SystemAdministrator);

                    // 🧱 Creamos la entidad SystemAdministrator en memoria
                    const systemAdmin = systemAdminRepo.create({

                        // 🔗 Relacionamos el perfil con el usuario
                        user : {
                            id : savedUser.id,
                        },

                        // 📄 Datos propios del SYSTEM_ADMINISTRATOR
                        // 👉 Ahora vienen DIRECTAMENTE en el DTO
                        documentType: dto.documentType,
                        documentNumber: dto.documentNumber,
                    });


                    // 💾 Primer guardado:
                    // 👉 PostgreSQL genera el UUID
                    const savedSystemAdmin = await systemAdminRepo.save(systemAdmin);


                    // 🏷️ Generamos el código amigable
                    savedSystemAdmin.systemAdminCode = CodeGenerator.generate(
                        'SYS', 
                        savedSystemAdmin.id
                    );


                    // 💾 Guardamos nuevamente con el código generado
                    await systemAdminRepo.save(savedSystemAdmin);


                    // ✅ Registro completado correctamente
                    return savedUser;
                },
            );


        }catch(error){

            // 🧯 Centralizamos el manejo de errores
            return this.handleRegistrationError(error);
        }


    }







    // ============================================================
    // 🛡️ REGISTRAR ADMINISTRATOR
    // ============================================================

    // 🛡️ Esta función registra exclusivamente usuarios ADMINISTRATOR
    //
    // 🔐 IMPORTANTE:
    // 🔐 El rol es determinado por el backend
    // 👉 El cliente NO puede decidir qué rol crear
    //
    // 🏫 ADMINISTRATOR:
    // 👉 Sí pertenece a un colegio
    // 👉 Por eso necesitamos recibir schoolId                                     
    async registerAdministrator(
        dto : CreateAdministratorDto,

        // 🏫 Colegio al que pertenecerá el administrador
        // 👉 El servicio recibe directamente el schoolId que ya fue determinado previamente por el controller
        // 👑 Si registra SYSTEM_ADMINISTRATOR:
        // 🔹 Puede seleccionar el colegio donde se creará el administrador
        // 🛡️ Si registra otro ADMINISTRATOR
        // 🔹 El schoolId puede obtenerse desde su JWT
        schoolId : string,
    ){

        try{ 

            // ============================================================
            // 🔁 INICIAR TRANSACCIÓN
            // ============================================================

            return await this.dataSource.transaction(

                async(manager) => {


                    // ============================================================
                    // 🛡️ BUSCAR ROL ADMINISTRATOR
                    // ============================================================

                    // 👉 El rol NO viene desde el frontend
                    // 👉 Esta función únicamente registra ADMINISTRATOR
                    // 👉 Por eso el backend determina directamente el rol
                    const role = await this.findActiveRole(
                        manager,
                        RoleName.ADMINISTRATOR
                    );


                    // ============================================================
                    // 🏫 BUSCAR COLEGIO
                    // ============================================================

                    // 🔍 Verificamos que el colegio recibido exista
                    const school = await this.findSchool(
                        manager,
                        schoolId,
                    );


                    // ============================================================
                    // 👤 CREAR USER
                    // ============================================================

                    // 👉 CreateAdmintratorDto hereda de CreateUserDto
                    // 🔹 Por eso dto también contiene: 👤 username, 🔐 password, 👤 firstName, 👤 lastName, 📱 phone?, 🖼️ avatarUrl?
                    // 🏫 Además enviamos school.id porque ADMINISTRATOR sí pertenece a un colegio
                    const savedUser = await this.createUserForRegistration(
                        manager,
                        dto,
                        role.id,
                        school.id,
                    );


                    // ============================================================
                    // 🛡️ CREAR PERFIL ADMINISTRATOR
                    // ============================================================

                    // 📦 Obtenemos el repositorio dentro de la transacción
                    const administratorRepo = 
                        manager.getRepository(Administrator);


                    // 🧱 Creamos la entidad Administrator
                    const administrator = administratorRepo.create({

                        // 🔗 Relacionamos el perfil con el usuario
                        user: {
                            id : savedUser.id,
                        },

                        // 📄 Datos propios del ADMINISTRATOR
                        // 👉 Ahora vienen DIRECTAMENTE en el DTO
                        documentType: dto.documentType,
                        documentNumber: dto.documentNumber,
                    });


                    // 💾 Primer guardado
                    // 👉 PostgreSQL genera el UUID
                    const savedAdministrator = await administratorRepo.save(
                        administrator
                    );


                    // 🏷️ Generamos el código del administrator amigable
                    savedAdministrator.administratorCode = CodeGenerator.generate(
                        'ADM', 
                        savedAdministrator.id
                    );


                    // 💾 Guardamos nuevamente con el código generado
                    await administratorRepo.save(savedAdministrator);


                    // ✅ Usuario registrado correctamente
                    return savedUser;
                },
            );


        }catch(error){

            // 🧯 Centralizamos el manejo de errores
            return this.handleRegistrationError(error);
        }
    }



    // ============================================================
    // 🧑‍🏫 REGISTRAR TEACHER
    // ============================================================

    // 🧑‍🏫 Esta función solamente puede registrar usuarios TEACHER
    //
    // 🔐 IMPORTANTE:
    // 👉 El rol NO viene desde el frontend
    // 👉 Esta propia función determina que el usuario será TEACHER
    //
    // 🏫 TEACHER:
    // 👉 Si pertenece a un colegio
    // 👉 Por eso necesitamos recibir schoolId
    async registerTeacher(
        dto : CreateTeacherDto,

        // 🏫 Colegio al que pertenecerá el profesor
        // 👉 Normalmente se obtiene desde el JWT del usuario que está realizando el registro
        schoolId : string
    ){
 
        try{ 

            // ============================================================
            // 🔁 INICIAR TRANSACCIÓN
            // ============================================================

            return await this.dataSource.transaction(

                async(manager) => {

                    // ============================================================
                    // 🧑‍🏫 BUSCAR ROL TEACHER
                    // ============================================================

                    // 👉 El backend determina directamente el rol
                    const role = await this.findActiveRole(
                        manager,
                        RoleName.TEACHER,
                    );

                
                    // ============================================================
                    // 🏫 BUSCAR COLEGIO
                    // ============================================================

                    // 🔍 Verificamos que el colegio exista
                    const school = await this.findSchool(
                        manager,
                        schoolId,
                    );


                    // ============================================================
                    // 👤 CREAR USER
                    // ============================================================

                    // 👉 CreateTeacherDto hereda de CreateUserDto
                    // 🏫 Enviamos school.id porque TEACHER si pertenece a un colegio
                    const savedUser = await this.createUserForRegistration(
                        manager,
                        dto,
                        role.id,
                        school.id,
                    );


                    // ============================================================
                    // 🧑‍🏫 CREAR PERDIL TEACHER
                    // ============================================================
                    
                    
                    // 📦 Obtenemos el repositorio dentro de la transacción
                    const teacherRepo = manager.getRepository(Teacher);


                    // 🧱 Creamos entidad Teacher
                    const teacher = teacherRepo.create({

                        // 🔗 Relacionamos el perfil con el usuario
                        user : {
                            id : savedUser.id
                        },


                        // 📄 Datos propios del TEACHER
                        // 👉 Ahora vienen DIRECTAMENTE en el DTO
                        documentType : dto.documentType,
                        documentNumber: dto.documentNumber,


                        // 🎓 Información profesional
                        professionalTitle: dto.professionalTitle,
                    });


                    // 💾 Primer guardado
                    // 👉 PostgreSQL genera el UUID
                    const savedTeacher = await teacherRepo.save(teacher);


                    // 🏷️ Generamos el código amigable
                    savedTeacher.teacherCode = CodeGenerator.generate(
                        'DOC', 
                        savedTeacher.id,
                    );


                    // 💾 Guardamos nuevamente con el código generado
                    await teacherRepo.save(savedTeacher);


                    // ✅ Registro completado correctamente
                    return savedUser;
                },
            );


        }catch(error){

            // 🧯 Centralizamos el manejo de errores
            return this.handleRegistrationError(error);
        }
    }




    // ============================================================
    // 🎓 REGISTRAR STUDENT
    // ============================================================


    // 🎓 Esta función registra exclusivamente usuarios STUDENT
    //
    // 🔐 IMPORTANTE:
    // 👉 El rol NO viene desde el frontend
    // 👉 Esta propia función determina que el usuario será STUDENT
    // 
    // 🏫 STUDENT:
    // 👉 Si pertenece a un colegio
    // 👉 Por eso necesitamos recibir schoolId
    async registerStudent(
        dto : CreateStudentDto,


        // 🏫 Colegio al que pertenecerá el estudiante
        // 👉 Normalmente se obtiene desde el JWT del usuario que está realizando el registro
        schoolId : string
    ){

        try{
 
            // ============================================================
            // 🔁 INICIAR TRANSACCIÓN
            // ============================================================

            return await this.dataSource.transaction(

                async (manager) => {

                    // ============================================================
                    // 🎓 BUSCAR ROL STUDENT
                    // ============================================================

                    // 👉 El backend determina directamente el rol
                    const role = await this.findActiveRole(
                        manager,
                        RoleName.STUDENT,
                    );


                    // ============================================================
                    // 🏫 BUSCAR COLEGIO
                    // ============================================================

                    // 🔍 Verificamos que el colegio exista
                    const school = await this.findSchool(
                        manager,
                        schoolId,
                    );


                    // ============================================================
                    // 👤 CREAR USER
                    // ============================================================

                    // 👉 CreateStudentDto hereda de CreateUserDto
                    //
                    // 🏫 Enviamos school.id porque STUDENT si pertenece a un colegio
                    const savedUser = await this.createUserForRegistration(
                        manager,
                        dto,
                        role.id,
                        school.id
                    );


                    // ============================================================
                    // 🎓 CREAR PERFIL STUDENT
                    // ============================================================

                    // 📦 Obtenemos el repositorio dentro de la transacción
                    const studentRepo = manager.getRepository(Student);


                    // 🧱 Creamos la entidad Student
                    const student = studentRepo.create({


                        // 🔗 Relacionamos el perfil con el usuario
                        user: {
                            id : savedUser.id,
                        },


                        // 📄 Datos propios del STUDENT
                        // 👉 Ahora vienen DIRECTAMENTE en el DTO
                        documentType: dto.documentType,
                        documentNumber: dto.documentNumber,
                    });


                    // 💾 Primer guardado
                    // 👉 PostgreSQL genera el UUID
                    const savedStudent = await studentRepo.save(student);


                    // 🏷️ Generamos el código amigable
                    savedStudent.studentCode = CodeGenerator.generate(
                        'STU', 
                        savedStudent.id
                    );


                    // 💾 Guardamos nuevamente con el código generado
                    await studentRepo.save(savedStudent);


                    // ✅ Registro completado correctamente
                    return savedUser;

                },
            );


        }catch(error){

            // 🧯 Centralizamos el manejo de errores
            return this.handleRegistrationError(error);

        }
    }



    // ============================================================
    // 🧑‍🧑‍🧒 REGISTRAR GUARDIAN
    // ============================================================

    // 🧑‍🧑‍🧒 Esta función registra exclusivamente usuarios GUARDIAN
    //
    // 🔐 IMPORTANTE:
    // 👉 El rol NO viene desde el frontend
    // 👉 Esta propia función determina que el usuario será GUARDIAN
    //
    // 🏫 GUARDIAN
    // 👉 Si pertenecen a un colegio
    // 👉 Por eso necesitamos recibir schoolId
    async registerGuardian(
        dto: CreateGuardianDto,


        // 🏫 Colegio al que pertenecerá el apoderado
        // 👉 Normalmente se obtiene desde el JWT del usuario que está realizando el registro
        schoolId : string,
    ){

        try{
  
            // ============================================================
            // 🔁 INICIAR TRANSACCIÓN
            // ============================================================

            return await this.dataSource.transaction(

                async(manager) => {

                    // ============================================================
                    // 🧑‍🧑‍🧒 BUSCAR ROL GUARDIAN
                    // ============================================================

                    // 👉 El backend determina directamente el rol
                    const role = await this.findActiveRole(
                        manager,
                        RoleName.GUARDIAN,
                    );


                    // ============================================================
                    // 🏫 BUSCAR COLEGIO
                    // ============================================================

                    // 🔍 Verificamos que el colegio exista
                    const school = await this.findSchool(
                        manager,
                        schoolId
                    );


                    // ============================================================
                    // 👤 CREAR USER
                    // ============================================================

                    // 👉 CreateGuardianDto hereda de CreateUserDto
                    //
                    // 🏫 Enviamos school.id porque GUARDIAN sí pertenece a un colegio
                    const savedUser = await this.createUserForRegistration(
                        manager,
                        dto,
                        role.id,
                        school.id,
                    );


                    // ============================================================
                    // 🧑‍🧑‍🧒 CREAR PERFIL GUARDIAN
                    // ============================================================

                    // 📦 Obtenemos el repositorio dentro de la transacción
                    const guardianRepo = manager.getRepository(Guardian);


                    // 🧱 Creamos la entidad Guardian
                    const guardian = guardianRepo.create({

                        // 🔗 Relacionamos el perfil con el usuario
                        user: {
                            id : savedUser.id,
                        },


                        // 📄 Datos propios del GUARDIAN
                        // 👉 Ahora vienen DIRECTAMENTE en el DTO
                        documentType: dto.documentType,
                        documentNumber : dto.documentNumber, 


                        // 📌 Si posteriormente agregas relationship al CreateGuardianDto y a la entidad:
                        // relationship: dto.relationship,

                    });


                    // 💾 Primer guardado
                    // 👉 PostgreSQL genera el UUID
                    const savedGuardian = await guardianRepo.save(guardian);


                    // 🏷️ Generamos el código amigable
                    savedGuardian.guardianCode = CodeGenerator.generate(
                        'GUA',
                        savedGuardian.id
                    );


                    // 💾 Guardamos nuevamente con el código generado
                    await guardianRepo.save(savedGuardian);


                    // ✅ Registro completado correctamente
                    return savedUser;
                },
            );


        }catch(error){

            // 🧯 Centralizamos el manejo de errores
            return this.handleRegistrationError(error);
        }
    }



    // ============================================================
    // 🔧 FUNCIONES PRIVADAS COMPARTIDAS
    // ============================================================

    // ⭐️ Estas funciones NO representan tipos de registro
    // 👉 Son pequeñas tareas comunes que utilizan varios registros



    // ============================================================
    // 🔎 BUSCAR ROL ACTIVO
    // ============================================================

    private async findActiveRole(
        manager : EntityManager,
        roleName : RoleName,
    ){

        // 📦 Obtenemos el repositorio Rol utilizando el manager de la transacción
        const roleRepo = manager.getRepository(Rol);


        // 🔍 Buscamos el rol solicitado
        const role = await roleRepo.findOne({

            where: {
                // 🏷️ Nombre del rol definido por el backend
                name : roleName,
                // ✅ El rol debe encontrarse activo
                status : RoleStatus.ACTIVE,
            },
        });


        // ❌ No existe o se encuentra inactivo
        if(!role){

            throw new BadRequestException(
                `El rol ${roleName} no existe o se encuentra inactivo`,
            );
        }


        // ✅ Retornamos la entidad Rol
        return role;
    }



    // ============================================================
    // 🏫 BUSCAR COLEGIO
    // ============================================================
    
    private async findSchool(
        manager : EntityManager,
        schoolId : string,
    ){

        // 🛡️ Primero verificamos que tengamos un ID
        if(!schoolId){

            throw new BadRequestException(
                'Debes indicar el colegio al que pertenecerá el usuario',
            );
        }


        // 📦 Repositorio School dentro de la transacción
        const schoolRepo = manager.getRepository(School);


        // 🔍 Buscamos el colegio
        const school = await schoolRepo.findOne({

            where : {
                id : schoolId,
            },
        });


        // ❌ Colegio inexistente
        if(!school){

            throw new NotFoundException(
                'El colegio no existe',
            );
        }


        // ✅ Retornamos la entidad completa
        return school;
    }



    // ============================================================
    // 🧼 CONSTRUIR DTO LIMPIO PARA USER
    // ============================================================

    // 👉 Todos los DTO específicos de registro:
    // 👑 CreateSystemAdministratorDto
    // 🛡️ CreateAdmintratorDto
    // 🧑‍🏫 CreateTeacherDto
    // 🎓 CreateStudentDto
    // 🧑‍🧑‍🧒 CreateGuardianDto
    // 🧬 Heredan de CreateUserDto
    // 🚫 Sin embargo, cada uno también puede contener campos específicos de su perfil
    // 🔹 Por eso extraemos únicamente los campos que pertenecen a la entidad User
    private buildCreateUserDto(
        dto : CreateUserDto,
    ): CreateUserDto{


        // 🧼 Creamos un DTO solamente con datos generales del usuario
        const createUserDto : CreateUserDto = {

            // 👤 Nombre de usuario
            username : dto.username,


            // 🙎 Nombre
            firstName : dto.firstName,


            // 🙎 Apellido
            lastName : dto.lastName,


            // 🔐 Contraseña
            password : dto.password,


            // 📱 Teléfono
            phone : dto.phone,


            // 🖼️ Avatar opcional
            avatarUrl : dto.avatarUrl,
        };


        // ✅ Retornamos únicamente los datos pertenecientes a User
        return createUserDto;
    }

    


    // ============================================================
    // 👤 CREAR USER GENERAL
    // ============================================================
    
    // 👉 Los cinco tipos de usuario necesitan crear primero un registro en la tabla User
    // 🔹 Como todos los DTO específicos heredan de CreateUserDto, esta función puede recibir cualquiera de ellos
    // 👉 De esta manera evitamos repetir la creación del User dentro de cada función de registro 
    private async createUserForRegistration(
        manager : EntityManager,
        dto: CreateUserDto,
        roleId : string,
        // 🏫 Será undefined únicamente para SYSTEM_ADMINISTRATOR
        schoolId?: string,
    ){

        // 🧼 Extraemos exclusivamente los datos pertenecientes a User
        const createUserDto = this.buildCreateUserDto(dto);

        // 👤 Creamos el usuario utilizando el mismo manager de la transacción 
        // 🔥 Esto permite:
        //
        // crear User
        //      ↓ 
        // crear perfil
        //      ↓ 
        // ❌ si falla el perfil
        //      ↓ 
        // rollback del User
        const savedUser = await this.users.create(
            createUserDto,
            roleId,
            schoolId,
            manager
        );

        // ✅ Retornamos el usuario creado
        return savedUser;
    }




    // ============================================================
    // 🧯 MANEJO DE ERRORES DE REGISTRO
    // ============================================================

    // 👉 Como todos los register utilizan prácticamente el mismo manejo de errores, no necesitamos copiar este catch completo cinco veces
    // 🔹 Cada register simplemente hace: catch(error){ return this.handleRegistrationError(error);}
    private handleRegistrationError(
        error : unknown
    ): never {


        // ============================================================
        // 🧯 ERROR UNIQUE DE POSTGRESQL
        // ============================================================

        // 🔹 PostgreSQL utiliza: 23505 = unique_violation
        // 🔥 Ejemplos: username duplicado, documentNumber duplicado, algún código UNIQUE duplicado
        const postgresErrorCode =
            (error as any)?.driverError?.code ??
            (error as any)?.code;


        if(
            error instanceof QueryFailedError &&
            postgresErrorCode === '23505'
        ){

            throw new ConflictException(
                'Ya existe un registro con esos datos únicos',
            );
        }


        // ============================================================
        // ♻️ ERRORES CONOCIDOS
        // ============================================================

        // 👉 Estos errores ya tienen un mensaje correcto, por lo que simplemente los volvemos a lanzar
        if(
            error instanceof BadRequestException ||
            error instanceof ConflictException ||
            error instanceof NotFoundException
        ){
            throw error;
        }


        // ============================================================
        // ❌ ERROR INESPERADO
        // ============================================================

        // 👉 No exponemos información interna del servidor
        throw new InternalServerErrorException(
            'Error al registrar el usuario',
        )
    };

}