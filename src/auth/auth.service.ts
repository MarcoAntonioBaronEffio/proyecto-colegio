// ============================================================
// 📦 Importaciones
// ============================================================
//
// 📚 Importamos los decoradores y las excepciones que necesitaremos de Nest
import { 
    BadRequestException, // 🔹 Error HTTP 400: Solicitud incorrecta
    ConflictException,    // 🔹 Error HTTP 409: Conflicto entre regitros
    Injectable,         // 🔹 Permite que NestJS administre esta clase mediante su sistema de inyección de dependencias
    InternalServerErrorException,  // 🔹 Error HTTP 500: Error interno del servidor
    NotFoundException, // 🔹 Error HTTP 404: Recurso no encontrado
    UnauthorizedException  // 🔹 Error HTTP 401: Credenciales inválidas o usuario no autenticado
} from '@nestjs/common'; 

// ============================================================
// 🔐 Servicio JWT
// ============================================================
// 📚 JwtService permite generar, firmar y verificar tokens JWT
import { JwtService } from '@nestjs/jwt';

// ============================================================
// 👤 Servicio de usuarios
// ============================================================
//
// 🔹 UsersService: Contiene las operaciones relacionadas con la entidad User.
// 🔹 UserCreationResult: Tipo que define la estructura del resultado de la creación de un usuario, incluyendo sus datos y credenciales.
import { UsersService , UserCreationResult} from 'src/users/users.service';

// 📚 Importamos bcryptjs para verificar si la contraseña en texto plano ingresada durante el inicio de sesión corresponde al hash almacenado en nuestra base de datos
// 👉 Utilizamos la misma librería que en UsersService
import * as bcrypt from 'bcryptjs'

import { DataSource, EntityManager, QueryFailedError} from 'typeorm';
import { Rol, RoleStatus } from 'src/entities/rol.entity'; 
import { Student } from 'src/entities/student.entity';
import { Administrator } from 'src/entities/administrator.entity';
import { Teacher } from 'src/entities/teacher.entity';
import { Guardian } from 'src/entities/guardian.entity'; 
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

// ============================================================
// 🔐 AuthService
// ============================================================ 
//
// 📚 Este servicio contiene las operaciones relacionadas con el registro y la autenticación de usuarios
//
// 🔹 Validar credenciales
// 🔹 Generar tokens JWT
// 🔹 Registrar administradores del sistema
// 🔹 Registrar administradores de colegios
// 🔹 Registrar docentes
// 🔹 Registrar estudiantes
// 🔹 Registrar apoderados
//
// ✅ Injectable permite que NestJS administre esta clase mediante su sistema de inyección de dependencias
@Injectable()
export class AuthService {

    // ============================================================
    // 🔧 Constructor
    // ============================================================
    //
    // 📚 El constructor permite recibir las dependencias que necesita nuestro servicio para funcionar
    constructor(

        // 👤 UsersService: Permite acceder a las operaciones relacionadas con los usuarios
        // 👉 Lo utilizaremos principalmente para:
        // 🔹 Crear usuarios, Buscar usuarios durante el inicio de sesión
        private readonly users : UsersService, 

        // 🔐 JwtService:
        // 🔹 Permite generar y firmar nuestros tokens JWT
        private readonly jwt : JwtService,       

        // 🗄️ DATASOURCE DE TYPEORM
        // 👉 Es el objeto principal mediante el cual TypeORM se conecta y trabaja con nuestra base de datos
        // 🧠 Idea simplificada: PostgreSQL <-> DataSource <-> Aplicación NestJS
        // 👉 A partir de DataSource podemos obtener, entre otras cosas:
        // 🔹 Repositories: Permiten trabajar con las entidades y realizar operaciones comunes como buscar, guardar, actualizar y eliminar datos
        // 🔹 QueryRunner : Nos permite crear y controlar manualmente una conexión a la base de datos. Se utiliza especialmente cuando necesitamos manejar
        //                  una transacción de forma explícita.
        // 🔹 Transacciones: Permiten ejecutar varias operaciones como una sola unidad.
        //                  - Si todas funcionan -> COMMIT
        //                  - Si alguna falla    -> ROLLBACK
        private readonly dataSource : DataSource,
    ){}

    // ========================================================
    // 🔐 Validar credenciales
    // ========================================================
    // 📚 Esta función tiene como responsabilidad verificar si el username y la contraseña ingresados por el usuario son correctos.
    // 👉 Recibe:
    // 🔹 username -> nombre de usuario ingresado por el usuario
    // 🔹 password -> contraseña en texto plano recibida durante el login
    //
    // ✅ Si las credenciales son correctas: Retornamos un objeto de tipo AuthUser
    // ❌ Si las credenciales son incorrectas: Lanzamos UnauthorizedException (HTTP 401)
    // ❌ Si ocurre un error inesperado: Lanzamos InternalServerErrorException (HTTP 500)
    async validate (
        
        // 👤 Nombre de usuario ingresado durante el inicio de sesión
        username : string, 
        
        // 🔑 Contraseña en texto plano ingresada durante el inicio de sesión
        password : string,
    
        // 📤 Retornamos una promesa cuyo resultado será un objeto de tipo AuthUser
    ) : Promise<AuthUser>{

        // 🧯 try permite ejecutar un bloque de código en el que podrían producirse errores
        try{
            
            // ====================================================
            // 🔍 Paso 1: Buscar usuario por username
            // ====================================================
            //
            // 📚 findByUsername() es una función de UsersService encargada de buscar un usuario mediante su username.
            // 🔐 Esta función también recupera passwordHash, porque lo necesitamos para verificar la contraseña.
            // 🔗 Además, recupera la información del rol y del colegio asociado al usuario.
            // ⌛️ await espera que finalice la consulta
            const user = await this.users.findByUsername(username);


            // ====================================================
            // ❌ Paso 2: Verificar que el usuario exista
            // ====================================================
            //
            // 📚 findByUsername() puede retornar:
            // 🔹 User: Si encontró un usuario
            // 🔹 null: Si no encontró ningún usuario
            // 👉 Si user contiene null, !user será true
            if(!user) {

                // 🔐 Utilizamos un mensaje genérico para evitar revelar si un username existe en nuestro sistema
                throw new UnauthorizedException('Credenciales inválidas');
            }


            // ====================================================
            // 🔐 Paso 3: Comparar contraseña
            // ====================================================
            //
            // 📚 bcrypt.compare() permite verificar si una contraseña en texto plano corresponde al hash almacenado en nuestra base de datos
            //  
            // ====================================================
            // 🧂 Consideraciones sobre el salt y el factor de coste
            // ====================================================
            //
            // 📚 Durante el registro de un usuario, utilizamos bcrypt.hash(password , 10) para generar el hash de su contraseña.
            // 🔹 Salt: Es un valor aleatorio que bcrypt genera automáticamente cada vez que ejecutamos bcrypt.hash(password, 10).
            // 👉 Por lo tanto, aunque dos usuarios tengan exactamente la misma contraseña, normalmente tendrá salts diferentes y, como consecuencia, hashes diferentes.
            // 🔹 Factor de coste: Es un valor que nosotros establecemos como segundo argumento de bcrypt.has().
            // 👉 Determina cuánto trabajo debe realizar bcrypt para calcular el hash de una contraseña.
            // 👉 En nuestro sistema utilizamos el valor 10
            // ⭐️ Por lo tanto, nuestros usuarios normalmente tendrán diferentes salts, pero el mismo factor de coste, siempre que mantengamos el valor 10 durante el registro.
            // ⚠️ El factor de coste no es un valor aleatorio.
            //
            // ====================================================
            // ⚙️ ¿Cómo funciona internamente bcrypt.compare()?
            // ====================================================
            //
            // 🔹1.- Extrae automáticamente del hash almacenado la versión de bcrypt, el salt y el factor de coste utilizados durante su generación.
            // 🔹 2.- Utiliza esos mismos valores junto con la contraseña ingresada por el usuario para calcular un nuevo hash.
            // ⚠️ A diferencia de bcrypt.hash(password, 10), bcrypt.compare() NO genera un nuevo salt aleatorio, sino que reutiliza el salt contenido en el hash almacenado.
            // 🔹 3.- Compara el hash recién calculado con el hash almacenado en nuestra base de datos.
            // ⭐️ Si utilizamos la misma contraseña, la misma versión de bcrypt, el mismo salt y el mismo factor de coste, obtendremos exactamente el mismo hash.
            // 📚 Esto es posible porque el algoritmo es determinista, lo que significa que, si recibe los mismos valores, siempre produce el mismo resultado.
            //
            // ====================================================
            // 🔥 Ejemplo práctico
            // ====================================================
            //
            // 🔹 Contraseña original del usuario durante su registro:: A1234B
            // 🔹 Hash generado durante el registro y almacenado en nuestra base de datos de datos PostgreSQL: $2b$10$oIe/i5LbUknyoli.zQi2xu0SSPYLspTn9BbRiXTXGK2RCiu5K5jXO
            //
            // 📚 El hash almacenado está compuesto por:
            //
            // 🔹 Versión de bcrypt: 2b
            // 🔹 Factor de coste: 10
            // 🔹 Salt: oIe/i5LbUknyoli.zQi2xu
            // 🔹 Resultado del hashing: 0SSPYLspTn9BbRiXTXGK2RCiu5K5jXO
            //
            // 👉 Ahora supongamos que el usuario intenta iniciar sesión ingresando nuevamente la contraseña A1234B
            // 🔍 bcrypt.compare() extrae del hash almacenado:
            //
            // 🔹 Versión de bcrypt: 2b
            // 🔹 Factor de coste:   10
            // 🔹 Salt: oIe/i5LbUknyoli.zQi2xu
            //
            // ⚠️ bcrypt no genera un nuevo salt ni establece un nuevo factor de coste
            // 👉 Reutiliza los valores, bcrypt calcula un nuevo hash utilizando la contraseña recibida durante el login:
            //
            // 🔹 Contraseña recibida: A1234B
            // 🔹 Versión de bcrypt: 2b
            // 🔹 Factor de coste: 10
            // 🔹 Salt: oIe/i5LbUknyoli.zQi2xu
            //
            // 🆕 Nuevo hash calculado: $2b$10$oIe/i5LbUknyoli.zQi2xu0SSPYLspTn9BbRiXTXGK2RCiu5K5jXO
            //
            // ⭐️ Como estamos utilizando exactamente los mismos valores que se utilizaron durante el registro del usuario, obtenemos exactamente el mismo hash.
            //
            // 🔍 Finalmente, bcrypt compara ambos hashes:
            //
            // 📦 Hash almacenado en PostgreSQL:$2b$10$oIe/i5LbUknyoli.zQi2xu0SSPYLspTn9BbRiXTXGK2RCiu5K5jXO
            // 🆕 Hash calculado durante el inicio de sesión: $2b$10$oIe/i5LbUknyoli.zQi2xu0SSPYLspTn9BbRiXTXGK2RCiu5K5jXO
            //
            // ✅ Ambos hashes son exactamente iguales
            // ✅ Por lo tanto, bcrypt.compare() retorna true.
            //
            // ====================================================
            // ❌ ¿Qué sucede si la contraseña es incorrecta?
            // ====================================================
            //
            // 👉 Supongamos que el usuario ingresa A1234C
            // ⚙️ bcrypt utilizará los siguientes valores:
            // 
            // 🔹 Contraseña recibida: A1234C
            // 🔹 Versión de bcrypt: 2b
            // 🔹 Factor de coste: 10
            // 🔹 Salt: oIe/i5LbUknyoli.zQi2xu
            //
            // 👉 Observa que la versión, el factor de coste y el salt siguen siendo exactamente los mismos
            // ⚠️ Lo único que ha cambiado es la contraseña ingresada por el usuario
            // 🆕 Como consecuencia, obtenemos un hash diferente: $2b$10$oIe/i5LbUknyoli.zQi2xuImFAIeAmFpWA61ujT2cWKdDiDGy7lO6
            //
            // ❌ Como los hashes no coinciden, bcrypt.compare() retorna false
            // 
            // ====================================================
            // 📌 Consideraciones importante
            // ====================================================
            //
            // ⚠️ Lo aleatorio es el salt, no el algoritmo de hashing
            // ⚠️ Durante el registro, bcrypt.hash(password, 10) genera un nuevo salt aleatorio
            // ⚠️ Durante el inicio de sesión, bcrypt.compare() reutiliza el salt almacenado en el hash del usuario.
            // ⚠️ En ningún momento bcrypt recupera la contraseña original a partir del hash almacenado.
            // ⭐️ bcrypt no necesita recuperar la contraseña original para verificar que la contraseña ingresada sea correcta.
            // ✅ Retorna true: Si ambos hechos coinciden.
            // ❌ Retorna false: Si ambos hashes son diferentes.
            // ⌛️ await espera a que finalice la comparación.
            const isPasswordValid = await bcrypt.compare(

                // 🔑 Primer argumento: Contraseña en texto plano ingresada por el usuario durante el inicio de sesión.
                password, 

                // 🔐 Segundo argumento: Hash de la contraseña almacenado en nuestra base de datos de PostgreSQL.
                user.passwordHash
            );


            // ====================================================
            // ❌ Paso 4: Verificar resultado de la comparación
            // ====================================================
            //
            // 👉 Si bcrypt.compare() retornó false, significa que la contraseña es incorrecta
            if(!isPasswordValid){

                // 🔐 Utilizamos el mismo mensaje que cuando el username no existe
                // 🔹 De esta manera no revelamos cuál de las dos credenciales es incorrecta.
                throw new UnauthorizedException('Credenciales inválidas');
            } 


            // ====================================================
            // 🛡️ Paso 5: Verificar que exista un rol asociado
            // ====================================================
            //
            // 📚 Todos los usuarios de nuestro sistema debe tener un rol asociado.
            // ⚠️ Como findByUsername() utiliza LEFT JOIN, podría devolver un usuario sin un rol relacionado si existiera una inconsistencia en la base de datos.
            //
            // 🔐 No permitimos continuar con la autenticación si el usuario no tiene un rol asociado.
            if(!user.role){

                throw new UnauthorizedException('Credenciales inválidas');
            }

            // ====================================================
            // 🏷️ Obtener nombre del rol
            // ====================================================
            // 
            // 📚 Obtenemos el nombre del rol asociado al usuario
            // 🔹 as es una palabra reservada de TypeScript que nos permite indicarle al compilador que trate un valor como si perteneciera a un tipo de de dato específico.
            //
            // 👉 En este caso, le indicamos a TypeScript que considere el valor de user.role.name como uno de los valores definidos en el enum RoleName.
            //
            // ⚠️ As no modifica el valor original ni verifica que realmente pertenezca al enum RoleName
            const roleName = user.role.name as RoleName;

            // ====================================================
            // 🏫 Obtener identificador del colegio
            // ====================================================
            //
            // 📚 El operador ?. se conoce como optional chaining
            //
            // ✅ Si user.school existe: Obtenemos su identificador
            // ❌ Si user.school es null o undefined: Obtenemos undefined sin generar un error
            //
            // 👑 Recordemos que SYSTEM_ADMINISTRATOR no pertenece a ningún colegio.
            const schoolId = user.school?.id;

            // ====================================================
            // 🏫 Paso 6: Verificar relación con colegio
            // ====================================================
            //
            // 🔐 Todos los usuarios, excepto SYSTEM_ADMINISTRATOR, deben pertenecer a un colegio.
            // 🔹 Primera condición: El rol es diferente de SYSTEM_ADMINISTRATOR
            // 🔹 Segunda condición: El usuario no tiene un colegio asociado
            // 🔹 && (AND) : Ambas condiciones deben ser verdaderas para ejecutar el bloque if
            if(
                // 🔍 Verificamos que el usuario no sea un administrador del sistema
                roleName !== RoleName.SYSTEM_ADMINISTRATOR &&
                // 🔍 Verificamos que no tenga un colegio asociado
                !schoolId
            ){
                // ❌ No permitimos autenticar un usuario que debería pertenecer a un colegio, pero no tiene ninguno asociado.
                throw new UnauthorizedException('Credenciales inválidas');
            }

            // ====================================================
            // 👤 Paso 7: Construit AuthUser
            // ====================================================
            //
            // ✅ Si llegamos hasta este punto significa que:
            //
            // 🔹 El usuario existe
            // 🔹 La contraseña es correcta
            // 🔹 El usuario tiene un rol asociado
            // 🔹 Tiene un colegio asociado cuando corresponde
            //
            // 📚 Construimos un objeto de tipo AuthUser con la información necesaria para continuar con el proceso de autenticación.
            // 🔐 No incluimos passwordHash ni password 
            const authUser : AuthUser = {

                // 🆔 Identificador único del usuario autenticado
                // 📚 sub significa Subject y representa al sujeto principal del JWT.
                // 🔹 En nuestro sistema representa el UUID del usuario autenticado.
                sub : user?.id,  

                // 👤 Nombre de usuario
                username : user?.username, 

                // 🆔 Identificador del rol asociado.
                roleId : user?.role.id,    

                // 🏷️ Nombre del rol asociado
                roleName : roleName,

                // 🏫 Identificador del colegio
                // 👑 Será undefined para SYSTEM_ADMINISTRATOR, siempre que no tenga un colegio asociado
                schoolId : schoolId 
            };

            // ==================================================== 
            // ✅ Paso 8: Retornar usuario autenticado
            // ====================================================
            //
            // 📦 Retornamos el objeto AuthUser.
            // 👉 Posteriormente esta información será utilizada para generar el JWT correspondiente.
            return authUser;
  

        } catch(error){

            // 📚 El catch captura las excepciones lanzadas dentro del bloque try, pero no las muestras ni las envía automáticamente al cliente.
            // ⚠️ Si solamente capturamos una excepción y no hacemos nada con ella, esta no llegará a NestJS para ser procesada.

            // ====================================================
            // ♻️ Relanzar excepciones conocidas
            // ====================================================
            // 
            // 📚 Relanzar una excepción significa volver a lanzar un error que previamente fue capturado por el catch
            // 🔍 Verificamos si la excepción capturada corresponnde a UnauthorizedException.
            if(error instanceof UnauthorizedException){
                
                // 🔹 Mediante throw error volvemos a lanzar la misma excepción sin modificar su información original.
                // 👉 De esta manera, NestJS podrá procesarla y devolver al cliente su mensaje original junto con su código de estado HTTP 401.
                throw error;
            }


            // ====================================================
            // ❌ Error inesperado
            // ====================================================
            //
            // 🔐 Devolvemos un mensaje genérico al cliente para evitar revelar información interna del servidor o de nuestra base de datos
            throw new InternalServerErrorException(
                'Error al validar las credenciales'
            )
        }
    }



    // ========================================================
    // 🔑 Generar y firmar token JWT
    // ========================================================
    //
    // 📚 Un token es una cadena de texto que nuestro backend entrega al cliente después de autenticas correctamente al usuario.
    // 👉 El cliente podrá enviar posteriormente este token para acceder a las rutas protegidas del backend.
    // 📚 JWT significa JSON Web Token
    // 🔹 Está compuesto por tres partes:
    //
    // 1️⃣ Header : Encabezado
    // 2️⃣ Payload : Información contenida en el token
    // 3️⃣ Signature : Firma del token
    //
    // 📝 Estructura: HEADER.PAYLOAD.SIGNATURE
    //
    // ⚠️ Firmar un JWT no significa cifrar su contenido. Por eso nunca debemos almacenar contraseñas, hashes y otros datos confidenciales dentro del payload.
    async signToken (

        // 📦 Información necesaria para construir el payload de nuestro JWT
        user: JwtPayload
    ) 

    // 📥 Retornamos una promesa cuyo resultado será el JWT generado como una cadena de texto
    : Promise<string>{

        try{

            // ====================================================
            // 📦 Paso 1: Construir payload
            // ====================================================
            //
            // 📚 El payload es la parte del JWT que contiene la información que queremos transportar.
            // 🔹 Cada propiedad del payload representa una declaración o afirmación llamada claim.
            const payload : JwtPayload = {

                // 🆔 Identificador del usuario autenticado
                sub : user.sub, 

                // 👤 Nombre de usuario
                username : user.username, 

                // 🆔 Identificador del rol
                roleId : user.roleId,

                // 🏷️ Nombre del rol
                roleName : user.roleName,

                // ================================================
                // 🏫 Agregar schoolId de manera condicional
                // ================================================
                //
                // 👑 SYSTEM_ADMINISTRATOR no pertenece a ningún colegio
                // 👉 Por eso solamente agregaremos schoolId cuando exista un valor
                // 
                // 📚 Utilizamos dos operadores:
                //
                // 🔹 Operador ternario (? :) : Permite elegir entre dos valores dependiendo de si una condición es verdadera o falsa.
                // 🔹 Operador spread (...) : Permite extraer las propiedades de un objeto e incorporarlas dentro de otro objeto
                ...(
                    
                    // 🔍 Evaluamos el valor de schoolId
                    user.schoolId 
                        // ✅ Si contiene un valor truthy, construimos un objeto con schoolId
                        ? { schoolId : user.schoolId 

                        }
                        
                        // ❌ Si contiene un valor falsy, devolvemos un objeto vacío
                        // 👉 El operador spread no agregará ninguna propiedad al payload.
                        : {}
                    ),
            };
            
            // ====================================================
            // 🔐 Paso 2: Generar y firmar JWT
            // ====================================================
            //
            // 📚 signAsync() es un método de JwtService que permite generar y firmar un JWT de manera asíncrona.
            // 🔹 JwtService es un servicio que forma parte del paquete @nestjs/jwt y que previamente hemos inyectado en el constructor.
            // 👉 Este servicio se encarga internamente de realizar todo el proceso de construcción y firmar del token.
            //
            // ⚙️ ¿Cómo funciona internamente?
            //
            //
            // ====================================================
            // 1️⃣ Construir y codificar el HEADER (encabezado)
            // ====================================================
            //
            // 📚 El HEADER contiene información sobre el tipo de token y el algoritmo utilizado para generar su firma
            //
            // 🔹 typ: Indica el tipo de token (JWT)
            // 🔹 alg: Indica el algoritmo de firma utilizada (por ejemplo: HS256)
            //
            // 📝 Ejemplo de HEADER: 
            //
            // {
            //  "typ" : "JWT"
            //  "alg" : "HS256"
            // }
            //
            // 👉 Una vez construido el HEADER, se codifica en Base64URL
            //
            //
            // ====================================================
            // 2️⃣ Construir y codificar el PAYLOAD (carga útil)
            // ====================================================
            //
            // 📚 El PAYLOAD contiene las claims o afirmaciones, es decir, información que queremos incluir dentro del token.
            // 🔹 En nuestro caso, contiene información del usuario:
            // - sub: Identificador único del usuario
            // - username: Identificador del rol
            // - roleName: Nombre del rol
            // - schoolId: Identificador del colegio
            //
            // 📚 Además, JwtService, a través de la librería que utiliza internamente, puede incorporar claims estándar como:
            //
            // 🔹 iat (Issued At): Fecha y hora de emisión del token.
            // 👉 Se agrega automáticamente de forma predeterminada.
            //
            // 🔹 exp(Expiration Time): Fecha y hora de expiración del token.
            // 👉 Se calcula automáticamente cuando se configura expiresIn, utilizando en nuestro caso el valor de JWT_EXPIRES.
            //
            // 📝 Tanto iat como exp se representan mediante segundos transcurridos desde el 1 de enero de 1970 (Unix Timestamp).
            // 👉 Una vez construido el PAYLOAD, se codifica en Base64URL.
            // 📚 Base64URL es un formato de codificación que permite representar información mediante caracteres seguros para su transporte, por ejemplo, a través de una URL.
            //
            // ⚠️ Codificar NO significa cifrar.
            //
            // 🔹 El HEADER y el PAYLOAD pueden ser decodificados y leídos sin necesidad de conocer la clave secreta.
            // 
            // 🚨 Por esta razón, nunca debemos incluir contraseñas u otra información confidencial dentro del PAYLOAD.
            //
            // ====================================================
            // 3️⃣ Generar la SIGNATURE (firma)
            // ====================================================
            //
            // 📚 La SIGNATURE es el resultado del proceso de firma y permite verificar la integridad y autenticidad del token
            //
            // ⭐️ Firmar un JWT significa generar su SIGNATURE a partir del HEADER y el PAYLOAD previamente convertidos de formato JSON a cadenas de texto mediante la codificación Base64URL.
            //
            // 🔐 En nuestro caso, utilizamos el algoritmo HS256 junto con una clave secreta para generar la firma.
            //
            // 📝 Ejemplo de HEADER:
            //
            // 🔹 JSON: { "alg":"HS256", "typ":"JWT" }
            // 🔹 Base64URL: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
            //
            // 📝 Ejemplo de PAYLOAD:
            // 🔹 JSON: { "sub" : "123" }
            // 🔹 Base64URL: eyJzdWIiOiIxMjMifQ
            //
            // 🔐 Ambas cadenas codificadas se unen mediante un punto y se utilizan junto con la clave secreta y el algoritmo HS256 para generar la SIGNATURE.
            //
            // 📚 HS256 (HMAC-SHA256) es un algoritmo criptográfico que permite generar una firma a partir de determinados datos y una clase secreta.
            //
            // ⚠️ La codificación Base64URL no protege ni oculta la información, ya que puede ser decodificada sin necesidad de una clave secreta.
            //
            // ⚙️ El proceso de firma se realiza de la siguiente manera:
            //
            // 🔹 Primero: Se unen el HEADER y el PAYLOAD codificados mediante un punto.
            // 👉 HEADER.PAYLOAD
            //
            // 🔹 Segundo: El algoritmo de firma (por ejemplo: HS256) utiliza la unión HEADER.PAYLOAD y la clave secreta configurada (JWT_SECRET) para calcular la SIGNATURE.
            // 📚 HS256 utiliza HMAC junto con el algoritmo hash SHA-256 para generar una firma a partir del contenido y la clave secreta.
            //
            // 🔹 Tercero: La SIGNATURE obtenida se codifica en Base64URL
            //
            // 🔐 ¿Por qué es importante la SIGNATURE?
            // 👉 Permite verificar que el HEADER y el PAYLOAD no hayan sido modificados después de generar el token.
            // 👉 También permite comprobar que el token fue firmado por alguien que conoce la clave secreta.
            // ⚠️ Si alguien modifica el HEADER o el PAYLOAD sin generar una nueva firma válida, la firma esperada no coincidirá con la firma incluida en el token
            //
            // 🚨 Como consecuencia, el token será considerado inválido.
            //
            // 🔐 La clave secreta (JWT_SECRET) debe mantenerse protegida en el backend y nunca debe enviarse al cliente ni incluirse dentro del token JWT.
            //
            // ⭐️ IDEA CLAVE
            // 🔹 Firmar = Proceso
            // 🔹 Signature = Resultado del proceso
            //

            // HEADER.PAYLOAD + JWT_SECRET
            //           ↓
            //    Algoritmo de firma
            //           ↓   
            //      Signature

            // ====================================================
            // 4️⃣ Construir el JWT completo
            // ====================================================
            //
            // 📚 Finalmente, las tres partes codificados se unen mediante puntos para construir el token JWT completo.
            //
            // 📝 Estructura final: HEADER.PAYLOAD.SIGNATURE
            //
            // ✅ El resultado es un JWT firmado, listo para ser enviado al cliente
            // ⌛️ await espera a que finalice el proceso asíncrono de generación y firma del JWT
            // 👉 Finalmente, return devuelve el token JWT generado.
            return await this.jwt.signAsync(payload);


        }catch(error){

            // ====================================================
            // ❌ Error al generar token
            // ====================================================
            //
            // 📚 Si ocurre un error durante la generación o firma del JWT, lanzamos una excepción HTTP 500.
            throw new InternalServerErrorException(
                'Error al generar el token JWT'
            );   
        } 
    }



    // ============================================================
    // 👑 REGISTRAR SYSTEM ADMINISTRATOR
    // ============================================================
    //
    // 📚 Esta función registra exclusivamente usuarios con el rol SYSTEM_ADMINISTRATOR
    //
    // 🔐 El rol NO se recibe desde el frontend.
    // 👉 Es determinado directamente por el backend
    //
    // 🏫 SYSTEM_ADMINISTRATOR no pertenece a ningún colegio.
    // 👉 Por eso no necesitamos recibir schoolId
    // 
    // 🔁 Todo el registro se realizará dentro de una transacción
    async registerSystemAdministrator(

        // 📦 DTO que contiene los datos generales del usuario y los datos específicos del SYSTEM_ADMINISTRATOR
        dto: CreateSystemAdministratorDto,

        // 📥 El resultado contendrá el usuario registrado y sus credenciales generadas automáticametne
    ): Promise<UserCreationResult>{

        try{
            
            // ============================================================
            // 🔁 Paso 1: Iniciar transacción
            // ============================================================ 
            //
            // 📚 transaction() permite agrupar varias operaciones de base de datos dentro de una misma transacción.
            //
            // ✅ Si todas funcionan: COMMIT
            // ❌ Si alguna falla: ROLLBACK
            //
            // ⌛️ await espera que finalice toda la transacción
            return await this.dataSource.transaction(

                // 📦 TypeORM proporciona automáticamente un EntityManager asociado a esta transacción
                async (manager) => {

                    // ============================================================
                    // 👑 Paso 2: Buscar rol SYSTEM_ADMINISTRATOR
                    // ============================================================

                    // 🔍 Buscamos el rol correspondiente y verificamos que se encuentre activo
                    const role = await this.findActiveRole(
                        manager,
                        RoleName.SYSTEM_ADMINISTRATOR,
                    );


                    // ============================================================
                    // 👤 Paso 3: Crear usuario
                    // ============================================================
                    //
                    // 📚 Utilizamos directamente UsersService.create()
                    // 👉 Esta función se encargará de:
                    //
                    // 🔹 Generar username
                    // 🔹 Generar contraseña
                    // 🔹 Generar el hash de la contraseña
                    // 🔹 Guardar el usuario
                    // 🔹 Retornar el usuario y sus credenciales
                    //
                    // 📚 Mediante la desestructuración extraemos las propiedades user y credentials del objeto retornado por UsersService.create()-
                    // 🔹 UserCreationResult indica explícitamente el tipo de dato que esperamos recibir como resultado de la función create()
                    const { user , credentials } : UserCreationResult = await this.users.create (

                        // 📦 Primer argumento: Datos generales del usuario
                        // 👉 CreateSystemAdministratorDto hereda de CreateUserDto
                        dto, 

                        // 🛡️ Segundo argumento: Identificador del rol
                        role.id,

                        // 🏷️ Tercer argumento: Prefijo del username
                        // 📝 Ejemplo: SYS-672843
                        'SYS',

                        // 🏫 Cuarto argumento: Identificador del colegio
                        //
                        // 👑 SYSTEM_ADMINISTRATOR no pertenece a ningún colegio
                        undefined,

                        // 🔁 Quinto argumento: EntityManager de la transacción
                        manager,
                    );

                    // ============================================
                    // 📦 Paso 4: Obtener repositorio
                    // ============================================
                    //
                    // 📚 Obtenemos el repositorio correspondiente a la entidad SystemAdministrator
                    //
                    // 🔁 Todas las operaciones realizadas mediante este repositorio formarán parte de nuestra transacción.
                    const systemAdminRepo = manager.getRepository(SystemAdministrator);

                    // ============================================
                    // 🧱 Paso 5: Crear perfil
                    // ============================================
                    //
                    // 📚 create() permite construir una instancia de la entidad SystemAdministrator
                    // ⚠️ Todavía NO guardamos información en nuestra base de datos
                    const systemAdmin = systemAdminRepo.create({

                        // 🔗 Relacionamos el perfil con User
                        user: {

                            // 🆔 UUID del usuario creado anteriormente mediante UserService
                            id: user.id,
                        },

                        // 📄 Tipo de documento
                        documentType: dto.documentType,

                        // 🔢 Número de documento
                        documentNumber: dto.documentNumber,
                    });

                    // ============================================
                    // 💾 Paso 6: Guardar perfil
                    // ============================================
                    //
                    // 📚 save() guarda la entidad en PostgreSQL
                    // 🔹 Como se trata de una entidad nueva, TypeORM realizará una inserción (INSERT)
                    // ⚠️ Los cambios todavía no han sido confirmados definitivamente,
                    //
                    // 🔁 Si ocurre un error al guardar el perfil, también se revertirá la creación del usuario
                    await systemAdminRepo.save(systemAdmin);

                    // ============================================
                    // ✅ Paso 7: Retornar resultado
                    // ============================================
                    //
                    // 📦 Retornamos un objeto que cumple con nuestro tipo UserCreationResult
                    //
                    // 🔁 TypeORM intentará realizar el COMMIT después de finalizar correctamente el callback de la transacción
                    //
                    // 🔐 Las credenciales solamente podrán entregarse al controller cuando el COMMIT finalice correctamente.
                    return {

                        // 👤 Usuario registrado sin password
                        user,

                        // 🔐 Username y contraseña generados
                        credentials,
                    };
                },
            );

        }catch(error){

            // 🧯 Centralizamos el manejo de errores
            // 👉 Esta función lanzará la excepción HTTP correspondiente
            return this.handleRegistrationError(error);
        }
    }







    // ============================================================
    // 🛡️ REGISTRAR ADMINISTRATOR
    // ============================================================
    //
    // 📚 Esta función registra exclusivamente usuarios con el rol ADMINISTRATOR
    // 🔐 El rol será determinado directamente por el backend
    // 🏫 A diferencia de SYSTEM_ADMINISTRATOR, ADMINISTRATOR debe pertenecer a un colegio.
    // 🔁 El usuario y su perfil serán registrados dentro de una misma transacción
    async registerAdministrator(

        // 📦 DTO que contiene los datos generales del usuario y los datos específicos del administrador
        dto : CreateAdministratorDto,

        // 🏫 Identificador del colegio al que pertenecerá el nuevo administrador.
        // 👑 Si registra SYSTEM_ADMINISTRATOR: Podrá seleccionar el colegio autorizado
        // 🛡️ Si registra ADMINISTRATOR: El colegio deberá determinarse mediate su JWT
        // 🔐 AuthController deberá garantizar que el usuario autenticado tenga autorización para realizar el registro
        schoolId : string,


    ) : Promise< UserCreationResult >{

        // 🧯 El bloque try permite ejecutar el proceso de registro y capturar los posibles errores que se produzcan
        try{ 

            // ============================================================
            // 🔁 Paso 1: Iniciar transacción
            // ============================================================

            // 📦 dataSource representa la conexión de TypeORM con nuestra base de datos PostgreSQL
            // 🔁 transaction() permite agrupar varias operaciones de base de datos dentro de una misma transacción
            // ⌛️ Utilizamos await para esperar que termine la transacción
            // 👉 De esta manera, ocurre un error durante su ejecución, podrá ser capturado por el bloque catch
            // 🔹 return devuelve el resultado final de la transacción
            return await this.dataSource.transaction(

                // 📦 TypeORM proporciona automáticamente un EntityManager exclusivo para esta transacción
                // 🔹 manager nos permite interactuar con nuestra base de datos
                // 🔹 A través de él podemos buscar, guardar, actualizar y eliminar registros de nuestras entidades
                // 🔁 Como este manager fue proporcionado por la transacción, todas las operaciones realizadas mediante él formarán parte de esa misma transacción
                // ⚠️ IMPORTANTE: Todas las operaciones de base de datos que deban formar parte de esta transacción deben utilizar este manager
                // 🔹 Por eso también lo enviamos a nuestras funciones auxiliares
                async(manager) => {


                    // ============================================================
                    // 🛡️ Paso 2: Buscar rol Administrator
                    // ============================================================

                    // 🔍 Buscamos en la base de datos el rol ADMINISTRATOR y verificamos que se encuentre activo
                    // 🔹 findActiveRole() es una función auxiliar encargada de buscar un rol activo
                    // 🔐 El rol NO es recibido desde el frontend
                    // 🔹 Es el backend quien determina el rol, porque esta función únicamente registra ADMINISTRATOR
                    // ⌛️ await espera el resultado de la búsqueda
                    // 📦 role almacenará la entidad del rol encontrado
                    const role = await this.findActiveRole(

                        // 📦 Enviamos el manager de la transacción para que la consulta se ejecute dentro de ella
                        manager,

                        // 🛡️ Indicamos explícitamente qué rol buscamos
                        // 🔹 RoleName es nuestro enum de roles
                        // 🔹 ADMINISTRATOR es la constante correspondiente
                        RoleName.ADMINISTRATOR
                    );


                    // ============================================================
                    // 🏫 Paso 3: Buscar colegio
                    // ============================================================

                    // 🔍 Buscamos el colegio al que pertenecerá el nuevo administrador
                    // 📚 findSchool() es una función auxiliar encargada de buscar un colegio por su identificador
                    // 📦 school almacenará la entidad School encontrada, incluyendo su usernamePrefix
                    // ❌ Si el colegio no existe, findSchool() lanzará una excepción
                    // 🔁 Si se lanza una excepción, la transacción será cancelada automáticamente
                    const school = await this.findSchool(

                        // 📦 Utilizamos el mismo manager de la transacción
                        manager,
                        // 🏫 Identificador del colegio que deseamos buscar 
                        schoolId,
                    );


                    // ============================================================
                    // 👤 4.- Crear usuario
                    // ============================================================

                    // 📚 UsersService.create() se encargará de generar las credenciales y registrar al usuario en PostgreSQL.
                    // 
                    // 🔹 user: Usuario creado sin passwordHash
                    // 🔹 credentials: Credenciales generadas
                    const { user , credentials } : UserCreationResult = await this.users.create(

                        // 📦 Datos generales del usuario
                        dto,

                        // 🛡️ Identificador del rol ADMINISTRATOR
                        role.id,

                        // 🏷️ Prefijo del username del celegio
                        //
                        // 📝 Si usernamePrefix contiene "SJ", el username podría ser SJ-672843
                        school.usernamePrefix,

                        // 🏫 Identificador del colegio encontrado
                        school.id,

                        // 🔁 EntityManager de la transacción
                        manager,
                    );


                    // ============================================================
                    // 📦 Paso 5: Obtener repositorio Administrator
                    // ============================================================

                    // 📦 Obtenemos el repositorio correspondiente a la entidad Administrator
                    // 👉 Un Repository permite realizar operaciones sobre una entidad específica de TypeORM
                    // 🔹 create() → Crear una instancia de la entidad
                    // 🔹 save()   → Insertar o actualizar un registro
                    // 🔹 find()   → Buscar varios registros
                    // 🔹 findOne() → Buscar un registro
                    // 🔹 delete()  → Eliminar registros
                    //
                    // 🔁 Utilizamos manager para que el guardado forme parte de nuestra transacción
                    const administratorRepo = manager.getRepository(Administrator);


                    // ============================================================
                    //  🧱 Paso 6: Crear perfil Administrator
                    // ============================================================
                    //
                    // 📚 create() construye una instancia de Administrator en memoria.
                    // ⚠️ Todavía no realiza una inserción en nuestra base de datos
                    const administrator = administratorRepo.create({

                        // ====================================================
                        // 🔗 Relacionar Administrator con User
                        // ====================================================
                        
                        // 👤 user representa la relación existente entre Administrator y User
                        // 🔹 No necesitamos enviar todo el objeto savedUser
                        // 🔹 Basta con proporcionar su identificador para establecer la relación
                        //
                        // 🔗 TypeORM utilizará este identificador para establecer la clave foránea correspondiente
                        user: {

                            // 🆔 Identificador del usuario creado anteriormente dentro de la transacción
                            id : user.id,
                        },

                        // ====================================================
                        // 📄 Datos propios del ADMINISTRATOR
                        // ====================================================

                        // 📄 Tipo de documento del administrador
                        // 🔹 Este dato pertenece específicamente al perfil Administrator
                        // 🔹 Obtenemos su valor directamente desde el DTO
                        documentType: dto.documentType,

                        // 🔢 Número de documento del administrador
                        // 🔹 También es obtenido directamente desde el DTO
                        documentNumber: dto.documentNumber,
                    });


                    // ============================================================
                    // 💾 Paso 7: Guardar perfil Administrator
                    // ============================================================
                    //
                    // 💾 Guardamos la entidad Administrator en nuestra base de datos PostgreSQL
                    // 🔁 Si ocurre un error durante esta operación, también se revertirá el registro de User.
                    await administratorRepo.save(

                        // 🧱 Entidad Administrator que construimos anteriormente mediante create()
                        administrator,
                    );


                    // ============================================================
                    // ✅ Paso 8: Retornar resultado
                    // ============================================================ 
                    //
                    // 🔁 TypeORM intentará confirmar los cambios mediante COMMIT al finalizar el callback
                    //
                    // 🔐 Las credenciales se entregarán únicamente después de confirmar correctamente la transacción
                    return {

                        // 👤 Usuario registrado
                        user,

                        // 🔐 Credenciales generadas
                        credentials

                    }
                },
            );


        }catch(error){

            // ============================================================
            // 🧯 Manejar errores del registro
            // ============================================================
            //
            // 🧯 Este bloque captura los errores producidos durante la ejecución de la transacción
            //
            // ❌ Algunos posibles errores son:
            //
            // 🔹 El rol ADMINISTRATOR no existe o está inactivo
            // 🔹 El colegio no existe
            // 🔹 El nombre de usuario ya está registrado
            // 🔹 Se incumple una restricción de unicidad
            // 🔹 Se incumple una restricción de clave foránea
            // 🔹 Ocurre un error al guardar el administrador
            // 🔹 Ocurre un error al actualizar su código
            // 🔹 Ocurre un problema con la base de datos
            //
            // 🔁 Si el error se produjo dentro de la transacción, TypeORM intentará revertir las operaciones realizadas
            // 🔹 No necesitamos eliminar manualmente el usuario ni el perfil Administrator
            // 📦 handleRegistrationError() es nuestra función auxiliar encargada de centralizar el manejo de errores
            //
            // 🔹 Permite identificar el tipo de error
            // 🔹 Evista duplicar el manejo de excepciones
            // 🔹 Permite lanzar una excepción HTTP apropiada
            // 👉 Si la función lanza una excepción, NestJS podrá procesarla y generar la respuesta HTTP correspondiente
            return this.handleRegistrationError(error);
        }
    }


    // ========================================================
    // 🧑‍🏫 Registrar Teacher
    // ========================================================
    //
    // 📚 Esta función registra exclusivamente usuarios con el rol TEACHER
    // 🔐 El rol será determinado directamente por el backend
    // 🏫 Todo docente debe pertenecer a un colegio
    // 🔁 La creación del usuario y su perfil formarán parte de una misma transacción
    async registerTeacher(

        // 📦 DTO que contiene los datos generales del usuario y los datos específicos del docente
        dto: CreateTeacherDto,

        // 🏫 Identificador del colegio al que pertenecerá el docente
        schoolId : string,

    ) : Promise <UserCreationResult> {


        try{

            // ====================================================
            // 🔁 Paso 1: Iniciar transacción
            // ====================================================
            //
            // 📚 Agrupamos todas las operaciones del registro dentro de una misma transacción
            return await this.dataSource.transaction(


                // 📦 EntityManager asociado a la transacción
                async (manager) => {

                    // ============================================
                    // 🧑‍🏫 Paso 2: Buscar rol TEACHER
                    // ============================================
                    // 
                    // 🔍 Verificamos que el rol TEACHER exista y se encuentre activo
                    const role = await this.findActiveRole(

                        // 📦 EntityManager de la transacción
                        manager,

                        // 🧑‍🏫 Rol determinado por el backend
                        RoleName.TEACHER,
                    );

                    // ============================================
                    // 🏫 Paso 3: Buscar colegio
                    // ============================================
                    //
                    // 🔍 Verificamos que exista el colegio al que pertenecerá el docente
                    const school = await this.findSchool(

                        // 📦 EntityManager de la transacción
                        manager,

                        // 🏫 Identificador del colegio
                        schoolId
                    );

                    // ============================================
                    // 👤 Crear usuario
                    // ============================================
                    //
                    // 📚 UsersService generará automáticamente el username, la contraseña y su hash.
                    //
                    // 📦 Extraemos el usuario y sus credenciales mediante la desestructuración del objetos.
                    const { user, credentials } : UserCreationResult = await this.users.create(

                        // 📦 Datos generales del usuario
                        dto,

                        // 🛡️ Identificador del rol TEACHER
                        role.id,
                        
                        // 🏷️ Prefijo correspondiente al colegio
                        school.usernamePrefix,

                        // 🏫 Identificador del colegio
                        school.id,

                        // 🔁 EntityManager de la transacción
                        manager,
                    );

                    // ============================================
                    // 📦 Paso 5: Obtener repositorio Teacher
                    // ============================================
                    //
                    // 📚 Obtenemos el repositorio correspondiente a la entidad Teacher
                    const teacherRepo = manager.getRepository(Teacher);

                    // ============================================
                    // 🧱 Paso 6: Crear perfil Teacher
                    // ============================================
                    //
                    // 📚 Construimos una instancia de Teacher utilizando los datos recibidos
                    // ⚠️ Todavía no guardamos el perfil
                    const teacher = teacherRepo.create({


                        // 🔗 Relacionamos Teacher con User
                        user: {

                            // 🆔 UUID del usuario creado
                            id: user.id,
                        },

                        // 📄 Tipo de documento
                        documentType: dto.documentType,

                        // 🔢 Número de documento
                        documentNumber: dto.documentNumber,

                        // 🎓 Título profesional del docente
                        professionalTitle: dto.professionalTitle,

                    });

                    // ============================================
                    // 💾 Paso 7: Guardar perfil Teacher
                    // ============================================
                    //
                    // 📚 Guardamos el perfil del docente en nuestra base de datos
                    //
                    // 🔁 Si ocurre un error, TypeORM revertirá las operaciones de la transacción
                    await teacherRepo.save(teacher);

                    // ============================================
                    // ✅ Paso 8: Retornar resultado
                    // ============================================
                    //
                    // 📦 Retornamos el usuario y sus credenciales
                    // 🔐 El resultado será entregado al controller después de finalizar correctamente el COMMIT
                    return {

                        // 👤 Usuario registrado
                        user,

                        // 🔐 Credenciales generadas
                        credentials,
                    };
                },
            );


        }catch (error) {

            // 🧯 Centralizamos el manejo de errores
            return this.handleRegistrationError(error);
        }

    }


    // ========================================================
    // 🎓 Registrar Student
    // ========================================================
    //
    // 📚 Esta función registra exclusivamente usuarios con el rol STUDENT
    // 🔐 El rol será determinado directamente por el backend
    // 🏫 Todo estudiante debe pertenecer a un colegio
    // 🔁 El usuario y su perfil serán registrados dentro de una misma transacción
    async registerStudent(

        // 📦 DTO que contiene los datos generales del usuario y los datos específicos del estudiante
        dto: CreateStudentDto,

        // 🏫 Identificador del colegio al que pertenecerá el estudiante
        schoolId : string,
    ) : Promise<UserCreationResult> {

        try{

            // ====================================================
            // 🔁 Paso 1: Iniciar transacción
            // ====================================================
            //
            // 📚 TypeORM administrará automáticamente la confirmación o reversión de los cambios
            return await this.dataSource.transaction(

                // 📦 EntityManager de la transacción
                async(manager) => {

                    // ============================================
                    // 🎓 Paso 2: Buscar rol STUDENT
                    // ============================================
                    //
                    // 🔍 Buscamos el rol correspondiente y verificamos que se encuentre activo
                    const role = await this.findActiveRole(

                        // 📦 EntityManager de la transacción
                        manager,

                        // 🎓 Rol determinado por el backend
                        RoleName.STUDENT,
                    );

                    // ============================================
                    // 🏫 Paso 3: Buscar colegio
                    // ============================================
                    //
                    // 🔍 Verificamos que el colegio exista
                    const school = await this.findSchool(

                        // 📦 EntityManager de la transacción
                        manager, 

                        // 🏫 Identificador del colegio
                        schoolId,
                    );

                    // ============================================
                    // 👤 Paso 4: Crear usuario
                    // ============================================
                    //
                    // 📚 UsersService.create() se encargará de generar las credenciales y guardar el usuario en PostgreSQL
                    //
                    // 🔹 user: Usuario creado
                    // 🔹 credentials: Username y contraseña
                    const { user , credentials } : UserCreationResult = await this.users.create(

                        // 📦 Datos generales del usuario
                        dto,

                        // 🛡️ Identificador del rol STUDENT
                        role.id,

                        // 🏷️ Prefijo correspondiente al colegio
                        school.usernamePrefix,

                        // 🏫 Identificador del colegio
                        school.id,

                        // 🔁 EntityManager de la transacción
                        manager,

                    );

                    // ============================================
                    // 📦 Paso 5: Obtener repositorio Student
                    // ============================================
                    //
                    // 📚 Obtenemos el repositorio correspondiente a la entidad Student
                    const studentRepo = manager.getRepository(Student);

                    // ============================================
                    // 🧱 Paso 6: Crear perfil Student
                    // ============================================
                    //
                    // 📚 Construimos una instancia de Student utilizando los datos específicos del alumno
                    // ⚠️ Todavía no guardamos el perfil 
                    const student = studentRepo.create({


                        // 🔗 Relacionamos Student con User
                        user: {

                            // 🆔 UUID del usuario creado
                            id: user.id,
                        },

                        // 📄 Tipo de documento del estudiante
                        documentType: dto.documentType,

                        // 🔢 Número de documento
                        documentNumber: dto.documentNumber,

                    });

                    // ============================================
                    // 💾 Paso 7: Guardar perfil Student
                    // ============================================
                    //
                    // 📚 Guardamos el perfil del estudiante dentro de nuestra transacción
                    // 🔁 Si ocurre un error durante el guardado, también se revertirá la creación de User.
                    await studentRepo.save(student);

                    // ============================================
                    // ✅ Paso 8: Retornar resultado
                    // ============================================
                    //
                    // 📦 Retornamos el usuario registrado junto con sus credenciales
                    return{

                        // 👤 Usuario registrado
                        user, 

                        // 🔐 Credenciales generadas
                        credentials,
                    };
                },   
            );
        }catch(error){

            // 🧯 Centralizamos el manejo de errores
            return this.handleRegistrationError(error);
        }
    }


    // ========================================================
    // 🧑‍🧑‍🧒‍🧒 Registrar Guardian
    // ========================================================
    //
    // 🔐 El rol será determinado directamente por el backend
    // 🏫 Todo apoderado debe pertenecer a un colegio
    // 🔁 El usuario y su perfil serán registrados dentro de una misma transacción
    async registerGuardian(

        // 📦 DTO que contiene los datos generales del usuario y los datos específicos del apoderado
        dto: CreateGuardianDto,

        // 🏫 Identificador del colegio al que pertenecerá el apoderado
        schoolId : string,

    ) : Promise<UserCreationResult> {


        try{

            // ====================================================
            // 🔁 Paso 1: Iniciar transacción
            // ====================================================
            //
            // 📚 Agrupamos las operaciones del registro dentro de una misma transacción.
            return await this.dataSource.transaction(

                // 📦 EntityManager de la transacción
                async (manager) => {

                    // ============================================
                    // 🧑‍🧑‍🧒‍🧒 Paso 2: Buscar rol Guardian
                    // ============================================
                    //
                    // 🔍 Verificamos que el rol exista y se encuentre activo
                    const role = await this.findActiveRole(

                        // 📦 EntityManager de la transacción
                        manager,

                        // 🧑‍🧑‍🧒‍🧒 Rol determinado por el backend
                        RoleName.GUARDIAN,

                    );

                    // ============================================
                    // 🏫 Paso 3: Buscar colegio
                    // ============================================
                    //
                    // 🔍 Verificamos que exista el colegio al que pertenecerá el apoderado
                    const school = await this.findSchool(

                        // 📦 EntityManager de la transacción
                        manager,

                        // 🏫 Identificador del colegio
                        schoolId,
                    );

                    // ============================================
                    // 👤 Paso 4: Crear usuario
                    // ============================================
                    //
                    // 📚 UsersService.create() generará el username, la contraseña y su hash
                    //
                    // 📦 Extraemos el usuario y las credenciales del resultado mediante desestructuración
                    const { user, credentials } : UserCreationResult = await this.users.create(

                        // 📦 Datos generales del usuario
                        dto,

                        // 🛡️ Identificador del rol GUARDIAN
                        role.id,

                        // 🏷️ Prefijo correspondiente al colegio
                        school.usernamePrefix,

                        // 🏫 Identificador del colegio
                        school.id,

                        // 🔁 EntityManager de la transacción
                        manager,
                    );

                    // ============================================
                    // 📦 Paso 5: Obtener repositorio Guardian
                    // ============================================
                    //
                    // 📚 Obtenemos el repositorio correspondiente a la entidad Guardian
                    const guardianRepo = manager.getRepository(Guardian);

                    // ============================================
                    // 🧱 Paso 6: Crear perfil Guardian
                    // ============================================
                    //
                    // 📚 Construimos una instancia de Guardian utilizando los datos específicos del apoderado
                    // ⚠️ Todavía no guardamos el perfil
                    const guardian = guardianRepo.create({

                            // 🔗 Relacionamos Guardian con User
                            user: {

                                // 🆔 UUID del usuario creado
                                id: user.id,
                            },

                            // 📄 Tipo de documento del apoderado
                            documentType: dto.documentType,

                            // 🔢 Número de documento
                            documentNumber: dto.documentNumber,
                    });

                    // ============================================
                    // 💾 Paso 7: Guardar perfil Guardían
                    // ============================================
                    //
                    // 📚 Guardamos el perfil del apoderado en nuestra base de datos
                    // 🔁 Si ocurre un error, se revertirá toda la transacción
                    await guardianRepo.save(guardian);

                    // ============================================
                    // ✅ Paso 8: Retornar resultado
                    // ============================================
                    //
                    // 📦 Retornamos el usuario registrado y sus credenciales
                    return{

                        // 👤 Usuario registrado
                        user, 

                        // 🔐 Credenciales generadas
                        credentials,
                    };
                },
            );

        } catch (error) {

            // 🧯 Centralizamos el manejo de errores
            return this.handleRegistrationError(error);
        }


    }

    // ============================================================
    // 🔧 FUNCIONES PRIVADAS COMPARTIDAS
    // ============================================================

    // 📚 Estas funciones son pequeñas tareas auxiliares que pueden ser reutilizadas por diferentes funciones de registro
    // 🔹 No representan un proceso de registro completo
    // 🔹 Cada función tiene una responsabilidad específica
    //
    // 📝 Por ejemplo:
    // 🔹 findActiveRole() → Buscar y validar un rol activo
    // 🔹 findSchool()     → Buscar y validar un colegio
    // 🔹 handleRegistrationError() → Manejar errores de registro
    //
    // 🏫 Estas funciones podrán ser reutilizadas al registrar: Administradores, Docentes, Alumnos, Apoderados
    //
    // ✅ Beneficios: 
    // 👉 Evitamos duplicar código
    // 👉 Centralizamos las validaciones
    // 👉 Facilitamos el mantenimiento del código
    // 👉 Separamos las responsabilidades de cada función
    //
    // 🔐 Utilizamos private porque estas funciones solamente deben ser utilizadas internamente dentro de AuthService
    // 
    //
    // ============================================================
    // 🔎 BUSCAR ROL ACTIVO
    // ============================================================
    //
    // 📚 Esta función tiene como responsabilidad buscar un rol en la base de datos y verificar que se encuentre activo
    // 👉 Si encuentra el rol activo, retorna la entidad Rol
    // 👉 Si no lo encuentra, lanza una excepción
    // 🔐 private:
    // 👉 Indica que esta función solamente puede ser utilizada desde el interior de la clase AuthService
    //
    // ⌛️ async:
    // 👉 Indica que esta función es asíncrona
    // 👉 Nos permite utilizar await para esperar el resultado de las operaciones realizadas sobre la base de datos
    // 👉 Una función async siempre retorna una Promise
    private async findActiveRole(

        // 📦 EntityManager es una clase proporcionada por TypeORM que nos permite interactuar con nuestra base de datos
        // 👉 A través de él podemos obtener repositorios, buscar, guardar, actualizar y eliminar registros
        // 🔁 En este caso recibimos el manager proporcionado por la transacción iniciada en la función de registro
        //
        // 🔹 De esta manera, la búsqueda del rol se realizará dentro de esa misma transacción
        manager : EntityManager,

        // 🏷️ Recibimos el nombre del rol que deseamos buscar
        // 👉 RoleName es un enum que contiene los nombres de los roles permitidos dentro de nuestro sistema
        // 📝 Ejemplos: RoleName.SYSTEM_ADMINISTRATOR | RoleName.ADMINISTRATOR | RoleName.TEACHER | RoleName.STUDENT | RoleName.GUARDIAN
        // 🔐 El nombre del rol es determinado por el backend, no directamente por el usuario desde el frontend
        roleName : RoleName,

        // 📥 Retornamos una promesa cuyo resultado será una entidad de tipo Rol
    ): Promise<Rol>{

        // ============================================================
        // 📦 Obtener repositorio Rol
        // ============================================================
        //
        // 📦 getRepository(Rol) obtiene el repositorio correspondiente a nuestra entidad Rol
        // 👉 roleRepo nos permitirá realizar operaciones sobre los registros de la tabla de roles
        // 🔁 Como obtenemos el repositorio mediante manager, sus operaciones formarán parte de la transacción
        // ⚠️ Obtener un repositorio todavía NO ejecuta ninguna consulta en la base de datos
        const roleRepo = manager.getRepository(Rol);


        // ============================================================
        // 🔍 Buscar Rol en la base de datos
        // ============================================================
        //
        // 🔍 findOne() es un método proporcionado por TypeORM que permite buscar un registro en la base de datos que cumpla con las condiciones indicadas
        // ⌛️ await permite esperar el resultado de la consulta antes de continuar ejecutando las siguientes instrucciones
        // 📦 La variable role almacenará el resultado de la búsqueda
        // ✅ Si encuentra un registro: 👉 Retorna un objeto de tipo Rol
        // ❌ Si no encuentra ningún registro: 👉 Retorna null
        const role = await roleRepo.findOne({

            // 📚 where permite indicar las condiciones que debe cumplir el registro que estamos buscando
            // 🔹 Cuando indicamos varias propiedades dentro del mismo objeto where, todas deben cumplirse
            // 🔹 Esto equivale a utilizar un AND en SQL
            where: {

                // 🏷️ Primera condición:
                // 🔹 La propiedad name pertenece a la entidad Rol
                // 🔹 roleName es el parámetro recibido por la función
                // 📝 Por ejemplo, si recibimos: roleName = RoleName.ADMINISTRATOR
                // 🔹 TypeORM buscará un rol cuyo nombre sea ADMINISTRATOR
                name : roleName,


                // ✅ Segunda condición:
                // 🔹 El estado del rol debe ser ACTIVE
                // 📦 RoleStatus es un enum que contiene los posibles estados de un rol
                // 🔐 No basta con que el rol exista
                // 🔐 También necesitamos que se encuentre activo
                //
                // 🔹 Si el rol existe, pero está inactivo, no cumplirá las condiciones de la búsqueda
                status : RoleStatus.ACTIVE,
            },
        });


        // ============================================================
        // 🛡️ Validar resultado de la búsqueda
        // ============================================================
        // 📚 El operador ! representa una negación lógica
        //
        // 👉 En este caso, !role permite comprobar si no encontramos el rol solicitado
        //
        // 📝 Como findOne() retorna null cuando no encuentra un registro, la condición será verdadera cuando role
        //    tenga un valor null
        // 
        // ❌ Esto puede ocurrir por dos motivos:
        // 🔹 El rol solicitado no existe
        // 🔹 El rol solicitado existe, pero está inactivo
        if(!role){

            // 📚 throw permite lanzar una excepción
            //
            // 🔹 Al lanzar una excepción, se interrumple la ejecució normal de esta función
            // 📚 BadRequestException es una excepción proporcionada por NestJS
            // 👉 Representa el código de estado HTTP 400
            // 👉 Bad Request significa solicitud incorrecta
            //
            // 🔁 Como esta función se está ejecutando dentro de una transacción, la excepción se propagará hacia la función de registro
            // 👉 TypeORM realizará un ROLLBACK si la excepción sale del callback de la transacción
            throw new BadRequestException(

                // 📝 Utilizamos template literals (comillas invertidas) para incluir variables dentro de una cadena de texto
                // 👉 ${roleName} será reemplazado por el nombre del rol recibido como parámetro
                // 📝 Ejemplo del mensaje: El rol ADMINISTRATOR no existe o se encuentra inactivo
                `El rol ${roleName} no existe o se encuentra inactivo`, 
            );
        }


        // ============================================================
        // ✅ Retornar rol encontrado
        // ============================================================
        //
        // ✅ Si llegamos hasta este punto significa que:
        // 🔹 El rol solicitado existe
        // 🔹 El rol se encuentra activo
        // 🔙 Retornamos la entidad Rol encontrada
        // 👉 La función que llamó a findActiveRole() podrá utilizar las propiedades de esta entidad
        // 👉 Durante el registro utilizaremos principalmente role.id para relacionar al nuevo usuario con su rol
        return role;
    }



    // ============================================================
    // 🏫 BUSCAR COLEGIO
    // ============================================================
    //
    // 📚 Esta función tiene como responsabilidad buscar un colegio en nuestra base de datos mediante su identificador
    // 🔹 Primero verifica que se haya proporcionado un schoolId
    // 🔹 Después verifica que exista un colegio con ese identificador
    //
    // ✅ Si encuentra el colegio, retorna la entidad School
    //
    // ❌ Si no se proporciona un identificador o el colegio no existe, lanza una excepción
    // 🏫 Esta función será utilizada durante el registro de usuarios que deben pertenecer a un colegio
    private async findSchool(

        // 📦 Recibimos el EntityManager proporcionado por la transacción de la función de registro
        // 👉 Lo utilizaremos para obtener el repositorio School
        // 🔁 De esta manera, la búsqueda del colegio formará parte de la misma transacción
        manager : EntityManager,

        // 🆔 Identificador único del colegio que deseamos buscar
        //
        // 🔹 Corresponde al UUID del colegio almacenado en nuestra base de datos PostgreSQL
        // 
        // 👑 Si registra SYSTEM_ADMINISTRATOR: Podrá seleccionar el colegio correspondiente
        // 🛡️ Si registra ADMINISTRATOR: El schoolId debe obtenerse desde su JWT
        // 🔐 El controller se encarga de determinar a qué colegio puede registrar usuarios la persona que está realizando la solicitud
        // 🔹 Esta función solamente recibe el identificador y verifica que el colegio exista
        schoolId : string,

        // 📥 Retornamos una promesa cuyo resultado será una entidad de tipo School
    ): Promise<School>{

        // ========================================================
        // 🛡️ Validar identificador del colegio
        // ========================================================
        //
        // 🔍 Antes de consultar la base de datos, verificamos que se haya proporcionado un schoolId
        // 📚 El operador ! es el operador de negación lógica
        // 🔹 Convierte el valor evaluado a un booleano e invierte su resultado
        // 📝 En este contexto, la condición será verdadera si schoolId contiene alguno de estos valores:
        //
        // 🔹 undefined → El valor no fue proporcionado
        // 🔹 null      → El valor es nulo
        // 🔹 ""        → La cadena de texto está vacía
        if(!schoolId){

            // ❌ Si no se ha propprcionado un identificador, lanzamos una excepción BadRequestException
            // 📚 Esta excepción pertenece a Nest y representa una solicitud incorrecta realizada por el cliente
            // 🔢 Código de estado HTTP: 400 Bad Request
            // 🛑 La palabra throw interrumple inmediatamente la ejecución de esta función
            // 🔹 Por lo tanto, no se ejecutarán las instrucciones que se encuentren después de esta condición
            // 🔹 Tampoci se realizará ninguna consulta a la base de datos de esta función
            throw new BadRequestException(
                // 💬 Mensaje que explica el motivo por el cual se rechazó la solicitud
                'Debes indicar el colegio al que pertenecerá el usuario',
            );
        }


        // ========================================================
        // 📦 Obtener el repositorio School
        // ========================================================
        //
        // 📚 Un Repository en TypeORM nos permite realizar operaciones sobre una entidad determinada
        // 📚 ¿Qué es una entidad? - Una entidad es una clase de TypeScript que representa una tabla de nuestra base de datos
        // 🔹 Las propiedades de la entidad decoradas como columnas representan lsa columnas de la tabla
        // 🔹 Cada registro de la tabla puede representarse como una instancia (objeto) de esa entidad
        // 🏫 Por ejemplo, nuestra entidad School representa la table schools de nuestra base de datos PostgreSQL
        // 📦 Gracias al repositorio de la entidad School, podemos realizar operaciones como: Buscar colegios, Registrar colegios, Actualizar colegios, Eliminar colegios
        // 👉 TypeORM se encarga de traducir estas operaciones en consultas SQL para interactuar con PostgreSQL 
        //
        // 📦 manager:  Representa el EntityManager que recibimos como parámetro de esta función
        // 📦 getRepository(School) : Obtiene el repositorio correspondiente a la entidad School
        // 🏫 School: Es la entidad que representa los colegios almacenados en nuestra base de datos
        // 📌 El repositorio obtenido estará asociado al EntityManager de la transacción
        // ✅ Finalmente almacenamos el repositorio en una constante llamada schoolRepo
        // ⚠️ En esta instrucción todavía no estamos consultando la base de datos
        // 👉 Solamente estamos obteniendo el repositorio que utilizaremos para realizar la consulta
        const schoolRepo = manager.getRepository(School);


        // ========================================================
        // 🔍 Buscar colegio
        // ========================================================
        //
        // 📦 Utilizamos el repositorio schoolRepo para buscar el colegio correspondiente
        // 🔍 findOne(): Es una función de TypeORM que permite buscar una entidad que cumpla las condiciones indicadas
        // ⌛️ await()  : Espera a que finalice la consulta a PostgreSQL antes de continuar ejecutando esta función
        // 📚 La función findOne() retorna una promesa de tipo Promise<School | null>
        // 🤝 Una promesa es un objeto que representa el resultado de una operación que todavía no ha finalizado
        // 📌 En este caso, consultar la base de datos puede tomar cierto tiempo, por lo que findOne() no devuelve el colegio inmediatamente
        // 👉 La promesa nos permite obtener el resultado cuando la operación haya finalizado
        // 🔹 Al utilizar await, esperamos a que la promesa se resuelva antes de continuar con la ejecución de esta función
        // 🔹 Al utilizar await podemos obtener
        // ✅ School → Si encuentra el colegio
        // ❌ null   → Si no encuentra el colegio
        // 📦 Almacenamos el resultado de la consulta en una constante llamada school
        const school = await schoolRepo.findOne({

            // 🔍 where:
            // 🔹 Permite establecer las condiciones que debe cumplir el registro que estamos buscando
            // 📚 Funciona de manera similar a la cláusula WHERE utilizada en las consultas SQL
            where : {

                // 🆔 id: Representa la propiedad id de la entidad School
                // 🆔 schoolId: Representa el identificador que recibimos como parámetro de esta función
                // 🔍 Estamos buscando un colegio cuyo id sea igual al schoolId proporcionado
                // 📌 Como id es la clave primaria de School, solamente puede existir un colegio con ese identificador
                id : schoolId,
            },
        });


        // ========================================================
        // ❌ Verificar que el colegio exista
        // ========================================================
        //
        // 🔍 Después de realizar la consulta, verificamos si TypeORM encontró el colegio solicitado
        // 📚 Recordemos que findOne() puede retornar:
        // ✅ Una entidad School
        // ❌ null
        //
        // 👉 Si school contiene una entidad School:
        // 🔹 !school será false
        // 🔹 No ingresará dentro de esta condición
        //
        // 👉 Si school contiene null:
        // 🔹 !school sera true
        // 🔹 Ingresará dentro de esta condición
        //
        // ⚠️ No debemos continuar con el registro del usuario si el colegio al que pertenecerá no exista
        if(!school){

            // ❌ Lanzamos una excepción NotFoundException
            // 📚 Esta excepción pertenece a NestJS y se utiliza cuando el recurso solicitado no existe
            // 🔢 Código de estado HTTP: 404 Not Found
            // 🛑 throw interrumple la ejecución de esta función
            // 🔁 Si ocurre un error durante la transacción y dicho error no es capturado y resuelto dentro de ella, TypeORM realizará automáticamente un rollback
            // 📚 Un rollback consiste un deshacer todos los cambios realizados en la base de datos durante la transacción
            throw new NotFoundException(

                // 💬 Mensaje que indica que no existe un colegio con el indentificador proporcionado
                'El colegio no existe',
            );
        }


        // ========================================================
        // ✅ Retornar colegio
        // ========================================================
        //
        // 📌 Si llegamos hasta este punto significa que:
        //
        // ✅ Se proporcionó un schoolId
        // ✅ La consulta se ejecutó correctamente
        // ✅ Existe un colegio con ese identificador
        //
        // 📚 TypeScript reconoce que school ya no puede ser null, porque anteriormente verificaoms ese caso y lanzamos una excepción
        // 🔹 Por lo tanto, en este punto school es de tipo School
        // 📌 La función que llamó a findSchool() podrá utilizar esta información durante el registro del usuario
        // 🔹 Por ejemplo, podrá utilizar usernamePrefix para generar el nombre del usuario correspondiente
        return school;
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
        // 🧯 Error Unique de PostgreSQL
        // ============================================================

        // 📚 PostgreSQL utiliza el código 23505 para identificar una violación de una restricción de unicidad
        //
        // 📝 Ejemplos:
        // 🔹 Username duplicado
        // 🔹 Número de documento duplicado, si debe ser único
        //
        // 🔍 Verificamos si el error se produjo al ejecutar una consulta contra nuestra base de datos
        if(error instanceof QueryFailedError){


            // 📚 driverError contiene el error original generado por el controlador de la base de datos
            //
            // 👉 En nuestro caso, el controlador de PostgreSQL
            const driverError = error.driverError;

            // 🔍 Verificamos las características del error
            if(
                // 🔹 Verificamos que driverError sea un objeto
                typeof driverError === 'object' &&

                // 🔹 Verificamos que el objeto no sea null.
                driverError !== null &&

                // 📚 El operador in permite comprobar si una determinada propiedad existe en un objeto.
                // 👉 Verificamos que exista la propiedad code
                'code' in driverError &&

                // 🔹 Verificamos si el colegio corresponde a una violación de unicidad en PostgreSQL
                driverError.code === '23505'
            ){

                // ❌ Lanzamos una excepción con código HTTO 409
                throw new ConflictException(
                    'Ya existe un registro con esos datos únicos'
                );
            }

        }

        // ============================================================
        // ♻️ Relanzar excepciones conocidas
        // ============================================================

        // 📚 Si el error corresponde a alguna de las excepciones que hemos definido previamente, lo volvemos a lanzaar sin modificar su información original.
        // 👉 De esta manera conservamos su mensaje original y su código de estado HTTP
        if(
            // 🔹 Error HTTP 400: Solicitud incorrecta
            error instanceof BadRequestException ||
            // 🔹 Error HTTP 409: Conflicto entre registros
            error instanceof ConflictException ||
            // 🔹 Error HTTP 404: Recurso no encontrado
            error instanceof NotFoundException ||
            // 🔹 Error HTTP 500: Error interno del servidor previamente controlado por nuestro backend
            error instanceof InternalServerErrorException
        ){
            // 🔹 Volvemos a lanzar la excepción original.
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