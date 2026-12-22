
// ============================================================
// 📦 Importaciones 
// ============================================================

// ✅ Importamos el decorador Injectable para indicar que esta clase puede ser inyectada como un servicio
// gracias al sistema DI de Nest.
import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';

// 📚 InjectRepositoy permite inyectar el repositorio de una entidad administrada por TypeORM
import { InjectRepository } from '@nestjs/typeorm';

// 👤 Importamos la entidad User, que representa la tabla users de nuestra base de datos
import { User} from 'src/entities/users.entity';

// 📚 Importamos las herramientas necesarias de TypeORM:
// 🔹 EntityManager: Permite realizar operaciones sobre diferentes entidades, incluyendo operaciones dentro de una transacción
// 🔹 QueryFailedError: Representa un error producido al ejecutar una consulta contra la base ded datos
// 🔹 Repository: Permite realizar operaciones sobre una entidad determinada, como buscar, guardar, actualizar y eliminar registros
import { EntityManager, QueryFailedError, Repository } from 'typeorm';

// 📦 Importamos el DTO que contiene los datos comunes necesarios para crear un usuario
import { CreateUserDto } from './dto/create-user.dto';

// 🔐 Importamos bcrypjs para generar hashes de contraseñas
//
// ⚠️ bcrypt no encripta las contraseñas
// 👉 Genera un hash que no está diseñado para ser revertido
// 👉 Posteriormente podremos comparar una contraseña con su hash
import * as bcrypt from 'bcryptjs'; 


// 👤 Importamos nuestra clase de utilidad UsernameGenerator
// 📚 Esta clase tiene como única responsabilidad generar nombres de usuario utilizando un prefijo y seis dígitos
// 📝 Ejemplo: SJ-672843 
import { UsernameGenerator} from 'src/common/utils/username-generator.util';


// 🔐 Importamos nuestra clase de utilidad PasswordGenerator
// 📚 Esta clase tiene como única responsabilidad generar automáticamente las constraseñas de nuestros usuarios
//
// 🔹 Primera posición : Letra mayúscula
// 🔹 Siguiente cuatro posiciones : Números
// 🔹 Última posición: Letra mayúscula
// 📝 Ejemplo: A4821M
import { PasswordGenerator } from 'src/common/utils/password-generator.util';
 



// ============================================================
// 👤 Tipo PublicUser
// ============================================================
//
// 📚 type es una palabra reservada de TypeScript que nos permite definir un tipo personalizado
// 📚 Omit es una utilidad de TypeScript que nos permite construir un nuevo tipo excluyendo determinadas propiedades
// 👉 En este caso, tomamos todas las propiedades de User, excepto passwordHash
// ⚠️ Omit solamente modifica el tipo utilizado por TypeScript
// 🔹 No elimina automáticamente la propiedad passwordHash del objeto durante la ejecución de nuestra aplicación
export type PublicUser = Omit< User , 'passwordHash' >;

// ============================================================
// 📦 Resultado de la creación de un usuario
// ============================================================
//
// 📚 Este tipo representa la estructura que devolverá nuestra función create() cuando consiga crear un usuario
// 🔹 user: Contiene los datos generales del usuario, excluyendo passwordHash
// 🔹 credentials: Contiene las credenciales generadas automáticamente por nuestro backend
// 🔐 Las credenciales solamente deben entregarse durante el proceso autorizado de regisro del usuario
// ⚠️ No deben incluirse en las consultas normales de usuarios ni registrarse en los logs del servidor
export type UserCreationResult = {

    // 👤 Usuario creado sin el hash de su contraseña
    user : PublicUser,

    // 🔐 Credenciales generadas automáticamente
    credentials: {

        // 👤 Nombre de usuario generado
        username: string,

        // 🔑 Contraseña original generada
        password : string,
    }
};


// ============================================================
// 👤 Users service
// ============================================================
// 
// 📚 Este servicio contiene las operaciones relacionadas con la entidad User
// 🔹 Crear usuario, Listar usuarios, Buscar usuarios por ID, Buscar usuarios por username, Generar nombres de usuario únicos
// ✅ Injectable permite que NestJS administre esta clase mediante su sistema de inyección de dependencias
@Injectable()
export class UsersService {


    // ========================================================
    // 🔧 Constructor
    // ========================================================
    //
    // 📚 El constructor permite recibir las dependencias que necesita nuestro servicio para funcionar 
    constructor(

        // 📚 Indicamos que necesitamos el repositorio correspondiente a la entidad User
        @InjectRepository(User) 

        // 🔹 private: La propiedad solamente puede ser utilizada directamente dentro de esta clase
        // 🔹 readonly: Impide reasignar esta propiedad después de su inicialización
        // 🔹 Repository<User>: Indica que este repositorio administra las operaciones correspondientes a la entidad User
        // ⚠️ Este repositorio será utilizado para operaciones que no necesiten formar parte de una transacción
        // 🔥 Ejemplo:
        // ⭐️ this.userRepository : Repositorio convencioanl. No está asociado a la transacción en curso
        
        // ⭐️ manager.getRepository(User) : Obtiene el repositorio mediante el EntityManager. Habitualmente se utiliza cuando TypeORM administra automáticamente la transacción mediante transaction()
        
        // ⭐️ queryRunner.manager.getRepository(User) : Obtiene el repositorio mediante EntityManager del QueryRunner, que nos permite administrar manualmente la conexión y la transacción
        private readonly userRepo : Repository<User>, 

    ){}



    // ========================================================
    // 👤 Crear usuario
    // ========================================================
    // 
    // 📚 Esta función tiene como responsabilidad crear un nuevo registro en la tabla users
    //
    // 🔹 Recibe los datos generales del usuario
    // 🔹 Genera automáticamente el username
    // 🔹 Genera automáticamente la contraseña
    // 🔹 Genera el hash de la contraseña
    // 🔹 Guarda el usuario en PostgreSQL
    // 🔹 Retorna el usuario y sus credenciales
    //
    // ⚠️ Importante:
    // 🔁 En nuestro sistema escolar, la creación de cualquier usuario siempre formará parte de una transacción
    // 👉 La transacción será iniciada desde AuthService
    // 👉 AuthService nos proporcionará el EntityManager correspondiente a esa transacción
    // 🔹 Si posteriormente ocurre un error al registrar el perfil del usuario, también se revertirá el registro realizado por esta función
    async create (

        // 📦 DTO que contiene los datos comunes del usuario:
        // 🔹 firstName, lastName, phone, avatarUrl?
        // 🔐 El cliente NO proporciona username ni password
        // 👉 El backend será responsable de generarlo
        dto : CreateUserDto,  

        // 🛡️ UUID del rol que tendrá el usuario
        // 👉 El rol debe haber sido determinado previamente por el backend
        // ⚠️ No debemos permitir que el cliente seleccione libremente el rol que tendrá el nuevo usuario
        roleId : string,

        // 🏷️ Prefijo que utilizaremos para generar el username
        // 👑 SYSTEM_ADMINISTRATOR: Utilizaremos el prefijo SYS
        // 🏫 Usuarios pertenecientes a un colegio: Utilizaremos el usernamePrefix de su colegio
        // 📝 Ejemplos: SYS | SJ | JH
        usernamePrefix : string,

        // 🏫 UUID del colegio al que pertenecerá el usuario 
        // 👑 SYSTEM_ADMINISTRATOR: No pertenece a un colegio, por lo tanto recibiremos undefined
        // 🏫 ADMINISTRATOR, TEACHER, STUDENT y GUARDIAN: Recibiremos el UUID de su colegio
        // 📚 Utilizamos string | undefined porque después tenemos un parámetro obligatorio: manager
        schoolId: string| undefined, 

        // 🔄 EntityManager de la transacción
        // 📚 EntityManager permite realizar operaciones sobre las entidades administradas por TypeORM
        // ⚠️ Este parámetro es obligatorio
        // 👉 AuthService deberá proporcionarnos el manager asociado a la transacción que ha iniciado
        // 🔹 De esta manera, el usuario y su perfil podrán registrarse dentro de la misma transacción
        manager: EntityManager,  


        // 📤 La función retorna una promesa de tipo UserCreationResult
        // 📚 Una promesa representa el resultado futuro de una operación que todavía puede estar ejecutándose
        // ✅ Cuando termine correctamente, obtendremos:
        // 🔹 El usuario creado sin passwordHash
        // 🔹 Las credenciales generadas automáticamente
    ) : Promise<UserCreationResult>{ 
 
        // 🛡️ El bloque try contiene las operaciones que podrían generar algún error
        try{
            

            // ====================================================
            // 🔁 Paso 1: Validar la transacción
            // ====================================================
            //
            // 🔍 Comprobamos que el EntityManager recibido esté asociado a una transacción activa
            // 📘 queryRunner permite acceder al objeto encargado de administrar la conexión y la transacción correspondiente
            // 📚 Administrar la conexión: Significa establecer, utilizar y liberar la conexión con la base de datos
            // 📚 Administrar la transacción: Significa iniciar la transacción, confirmar los cambios (commit) si todo sale bien o revertirlos (rollback) si ocurre algún error
            // 🔹 isTransactionActive indica si actualmente existe una transacción activa
            // 📚 El operador ?. se conoce como optional chaining
            // 👉 Si queryRunner no existe, la expresión devolverá undefined sin provocar un error
            if( !manager?.queryRunner?.isTransactionActive ){


                // ❌ No permitimos registrar usuarios fuera de una transacción
                throw new InternalServerErrorException(
                    'La creación del usuario requiere una transacción activa'
                );
            }

            // ====================================================
            // 📦 Paso 2: Obtener repositorio user
            // ====================================================
            //
            // 📦 Obtenemos el repositorio correspondiente a la entidad User
            // 🔁 Como utilizamos el manager proporcionado por AuthService, todas las operaciones realizadas mediante este repositorio formarán parte de la misma transacción
            //
            // ⚠️ No utilizamos this.userRepo porque estamos trabajando dentro de una transacción
            const userRepo = manager.getRepository(User);

            // ====================================================
            // 📦 Paso 3: Extraer datos del Dto
            // ====================================================
            //
            // 📚 La desestructuración nos permite extraer determinadas propiedades de un objeto y almacenarlas en variables indivisuales
            // 🔐 No extraemos username ni password porque ya no forman parte de CreateUserDto
  
            const { 
                firstName,     // 👤 Nombre 
                lastName,      // 👤 Apellido 
                phone,         // 📱 Teléfono 
                avatarUrl,     // 🖼️ Avatar  
            } = dto;

            // ====================================================
            // 🛡️ Paso 4: Validar role id
            // ====================================================
            //
            // 🔍 Verificamos que se haya proporcionado el identificador del rol
            // 👉 roleId no forma parte de CreateUserDto
            // 🔹 Es un parámetro determinado previamente por nuestro backend
            if(!roleId){

                throw new BadRequestException(
                    'Debes proporcionar el identificador del rol'
                );

            }

            // ====================================================
            // 🏷️ Paso 5: Validar prefijo del username
            // ====================================================
            //
            // 🔍 Verificamos que exista un prefijo para generar el username
            // 📝 Ejemplos de prefijos: 🔹 SYS, SJ, JH
            // 🔹 !usernamePrefix: Verifica si el prefijo no existe o está vacío
            // 🔹 !usernamePrefix.trim(): Verifica si el prefijo contiene únicamente espacios
            // 👉 trim() elimina los espacios al inicio y al final de un texto
            // 🔹 || (OR): Basta con que una de las condiciones sea verdadera para ejecutar el bloque if
            if( !usernamePrefix || !usernamePrefix.trim() ){

                // ❌ Lanzamos una excepción porque necesitamos un prefijo para generar el username del usuario
                throw new BadRequestException(
                    'Debes proporcionar el prefijo del username'
                );
            }

            // ====================================================
            // 👤 Paso 6: Generar username único
            // ====================================================
            //
            // 📚 generateUniqueUsername() es una función privada de nuestro UsersService
            //
            // 🔹 Genera un nombre de usuario
            // 🔹 Consulta si ya existe en la base de datos
            // 🔹 Si existe, intenta generar uno diferente
            // 
            // 🔁 Enviamos el repositorio obtenido mediante el manager de la transacción
            // 👉 De esta manera, las consultas también formarán parte de la misma transacción
            const username = await this.generateUniqueUsername(
                // 📦 Repositorio asociado a la transacción
                userRepo,
                // 🏷️ Prefijo correspondiente
                usernamePrefix,
            );

            // ====================================================
            // 🔐 Paso 7: Generar contraseña
            // ====================================================
            //
            // 📚 Utilizamos nuestra clase PasswordGenerator para generar automáticamente la contraseña
            // 🔹 generate() es un método estático
            // 👉 Esto significa que podemos utilizarlo directamente mediante el nombre de la clase, sin necesidad de crear una instancia
            // 📝 Ejemplo: A4821M
            // 🔐 Esta contraseña será entragada mediante el proceso autorizado de registro
            // ⚠️ Nunca será almacenada directamente en la base de datos
            const password = PasswordGenerator.generate();



            // ====================================================
            // 🔐 Paso 8: Generar hash de la contraseña
            // ====================================================
            //
            // 📚 Un hash es una representación de la contraseña original generada mediante un algoritmo unidireccional.
            // 👉 Esto significa que no podemos revertir el hash para recuperar la contraseña original
            //
            // 📚 bcrypt.hash() permite generar un hash a partir de la contraseña original 
            // 🔹 Primer algoritmo: Contraseña en texto plano
            // 🔹 Segundo argumento: Indica cuánto trabajo debe realizar bcrypt para generar el hash de la contraseña
            // 👉 Cuanto mayor sea este valor, más tiempo tardará bcrypt en generar el hash y más costoso será para un atacante realizar intentos masivos de contraseñas.
            // 
            // ====================================================
            // 🧂 Generación automática del salt
            // ====================================================
            //
            // 📚 El salt es un valor aleatorio que bcrypt utiliza junto con la contraseña original para generar su hash. 
            //
            // 🔥 Ejemplos ilustrativos:
            // 🔹 Contraseña original: "A1234B"
            // 🔹 Salt generado: "X7mk9p" 
            // 👉 bcrypt utiliza ambos valores durante el proceso de generación del hash
            // ⚠️ Esto no significa que bcrypt simplemente concatene ambos valores formando "A1234BX7mk9p"
            // ⚠️ El salt mostrado es un ejemplo simplificado. bcrypt utilizada realmente un salt aleatorio de 128 bits
            // 🔐 Gracias al salt, dos usuarios que tengan exactamente la misma contraseña podrán tener hashes diferentes.
            // 👉 Esto mejora la seguridad de las contraseñas almacenadas en nuestra base de datos.
            // ✅ No necesitamos generar ni almacenar el salt por separado, porque bcript lo genera automáticamente y lo incorpora dentro hash resultante junto con el factor de coste
            //
            // ⌛️ await espera que finalice la generación del hash antes de continuar con la ejecución del código
            const passwordHash = await bcrypt.hash(


                // 🔑 Contraseña original que será transformada en un hash
                password,
                // 🔐 Factor de coste que determina el esfuerzo computacional necesario para generar el hash. A mayor valor, mayor tiempo de procesamiento
                10,
            );

            // ====================================================
            // 🧱 Paso 9: Crear entidad user en memoria
            // ====================================================
            //
            // 📚 userRepo.create() permite construir una instancia de la entidad User
            // ⚠️ Todavía NO estamos guardando información en nuestra base de datos
            const newUser = userRepo.create({

                // 👤 Nombre de usuario generado
                username,
                // 👤 Nombres recibidos desde el DTO
                firstName,
                // 👤 Apellidos recibidos desde el DTO
                lastName,
                // 🔐 Hash de la contraseña generada
                // ⚠️ Nunca almacenamos password directamente
                passwordHash,
                // 📱 Teléfono opcional
                phone,
                // 🖼️ URL opcional de la fotografía
                avatarUrl,


                // ================================================
                // 🛡️ Relacionar user con role
                // ================================================
                // 
                // 📚 La propiedad role representa la relación entre la entidad User y la entidad Role
                // 👉 Cada usuario debe tener un rol asignado
                // 🔹 No necesitamos proporcionar todos los datos de la entidad Role, como su nombre o descripción
                // 🔹 Solamente necesitamos proporcionar el ID del rol existente en la base de datos
                // 🔗 TypeORM utilizará este identificador para establecer la relación entre ambas entidades
                role: {

                    // 🆔 Identificador del rol que se asignará al usuario
                    id: roleId,
                },

                // ================================================
                // 🏫 Relacionar user con school
                // ================================================
                //
                // 📚 La propiedad school representa la relación entre la entidad User y la entidad School
                // 👉 Sin embargo, no todos los usuarios necesitan pertenecer a un colegio
                // 👑 Por ejemplo, SYSTEM_ADMINISTRATOR no pertenece a ningún colegio
                // 📚 Para agregar esta relación de manera condicional, utilizamos dos operadores.
                //
                // 🔹 Operador ternario " ? : " : Permite elegir entre dos valores dependiendo de si una condición es verdadera o falsa
                // 🔹 Operador spread " ... "  : Permite extraer las propiedades de un objeto e incorporarlas dentro de otro objeto
                // 🔹 ...(schoolId ? { school: { id: schoolId } } : {} )
                ...(
                    
                    // 🔍 schoolId es la variable que contiene el identificador del colegio
                    // 👉 En este caso, la utilizamos como condición del operador ternario
                    // 📚 JavaScript evalúa automáticamente si su valor es truthy o falsy
                    //
                    // ✅ Truthy: Por ejemplo, una cadena de texto no vacía
                    // ❌ Falsy: Por ejemplo, undefined, null o una cadena vacía ("")
                    schoolId

                    // ✅ Si schoolId es truthy, devolvemos un objeto que contiene la propiedad school
                    ?{

                        school:{

                            // 🆔 Identificador del colegio al que pertenecerá el usuario
                            id: schoolId,
                        }

                    }

                    // ❌ Si schoolId es falsy, devolvemos un objeto vacío
                    // 👉 Como el objeto está vacío, el operador spread no agrega ninguna propiedad al objeto principal
                    : { }
                ) 

            });


            // ====================================================
            // 💾 Paso 10: Guardar User en PostgreSQL
            // ====================================================
            //
            // 📚 A diferencia de create(), save() si realiza una operación sobre la base de datos
            // 🔹 Como estamos creando un nuevo usuario, TypeORM realizará una inserción (INSERT)
            // ⌛️ await espera que finalice la operación
            // 📦 savedUser almacenará el usuario guardado, incluyendo su identificador generado
            // ⚠️ Los cambios todavía no han sido confirmados definitivamente mediante COMMIT
            // 🔁 La transacción completa continúa siendo administrada desde AuthServide
            const savedUser = await userRepo.save(newUser);

            // ====================================================
            // 🧼 Paso 11: Construir usuario público
            // ====================================================
            //
            // 🔐 No debemos devolver passwordHash
            //
            // 📚 Utilizamos la destructuración de objetos para separar passwordHash del resto de las propiedades del usuario
            // 🔹 passwordHash: _passwordHash
            // 👉 Extrae la propiedad passwordHash y la almacena en una variable llamada _passwordHash
            // 🔹 ...publicUser
            // 👉 Agrupa las propiedades restantes en un nuevo objeto llamado publicUser
            // ✅ Como resultado, publicUser contiene los datos del usuario sin el hash de su contraseña
            //
            // ⚠️ No estamos eliminando el hash de PostgreSQL
            // 👉 Solamente lo excluimos del nuevo objeto que utilizaremos como respuesta
            const {

                passwordHash : _passwordHash,
                ...publicUser
 
            } = savedUser;

            // ====================================================
            // ✅ Paso 12: Retornar resultado
            // ====================================================
            // 
            // 📦 Retornamos un objeto que cumple con nuestro tipo UserCreationResult
            // 🔹 user: Contiene los datos generales del usuario sin passwordHash
            // 🔹 credentials: Contiene el username y la contraseña generados automáticamente
            // ⚠️ Este resultado será recibido por AuthService
            // 👉 AuthService todavía deberá registrar el perfil correspondiente al usuario
            // 🔁 Las credenciales solamente podrán entregarse al cliente cuando toda la transacción haya finalizado correctamente
            return{

                user: publicUser,
                credentials: {
                    username,
                    password
                }
            };

        }catch(error){

            // ====================================================
            // 🧯 Manejo de errores
            // ====================================================
            //
            //
            // ====================================================
            // 🧨 Error unique de PostgreSQL
            // ====================================================
            //
            // 📚 PostgreSQL utiliza el código 23505 para identificar una violación de unicidad
            // 🔹 Por ejemplo, cuando intentamos guardar un username que ya existe
            // ⚠️ Aunque anteriormente hayamos comprobado la disponibilidad del username, otra transacción podría haver registrado ese mismo username antes de que consigamos guardar el usuario
            //
            // 👉 Por eso necesitamos mantener la restricción UNIQUE en la entidad y en PostgreSQL
            if(
                // 🔹 Verifica si el error se produjo al ejecutar una consulta en la base de datos
                error instanceof QueryFailedError &&

                // 🔹 Verificamos que exista la propiedad code dentro del error generado por PostgreSQL
                'code' in error.driverError &&

                // 🔹 Comprobamos si el código de error corronpe a una violación de unicidad en PostgreSQL
                error.driverError.code === '23505'
            ){

                // ❌ Lanzamos una excepción HTTP 409
                // 🔁 Esta excepción se propagará hacia AuthService, provocando el rollback de la transacción
                throw new ConflictException(
                    'Ya existe un usuario con ese username'
                );

            }


            // ====================================================
            // ♻️ Relanzar errores conocidos
            // ====================================================
            //
            // 📚 Si el error corresponde a alguna de las excepciones que hemos definido, lo volvemos a lanzar sin modificarlo
            // 👉 De esta manera conservamos su mensaje original y su código de estado HTTP
            if(

                // 🔹 Error 400: La solicitud contiene datos incorrectos
                error instanceof BadRequestException ||

                // 🔹 Error 404: El recurso solicitado no existe
                error instanceof NotFoundException || 

                // 🔹 Error 409: Existe un conflicto, por ejemplo, un dato duplicado
                error instanceof ConflictException ||

                // 🔹 Error 500: Se produjo un error interno en el servidor
                error instanceof InternalServerErrorException

            ){

                // 📚 throw permite lanzar una excepción
                // 👉 En este caso, volvemos a lanzar el error original sin modificar su contenido
                throw error;

            }


            // ====================================================
            // ❌ Error inesperado
            // ====================================================
            //
            // 📚 Si el error no corresponde a ninguna de las excepciones anteriores, lo consideramos inesperado
            // 🔐 Devolvemos un mensaje genérico al cliente para evitar revelar información interna del servidor o de la base de datos
            throw new InternalServerErrorException(
                'Error al crear el usuario'
            );

        }

    }

    // ========================================================
    // 👥 Obtener todos los usuarios 
    // ========================================================
    // 
    // 📚 Esta función tiene como responsabilidad consultar todos los usuarios registrados en nuestra base de datos.
    // 👉 Como solamente realizamos una consulta y no necesitamos una transacción explícita, utilizamos this.userRepo
    //
    // 🔹 async: Indica que la función realiza operaciones asíncronas
    // 🔹 Promise<PublicUser[]> : Indica que la función devolverá una promesa cuyo resultado será un arreglo de usuarios sin la propiedad passwordHash
    // 👉 Si no existen usuarios registrados, devolverá un arreglo vacío []
    async findAll() : Promise<PublicUser[]>{


        // 📚 try permite ejecutar un bloque de código en el que podrían producirse errores
        try{

        
            // ====================================================
            // 🔍 Piso 1: Consultar todos los usuarios
            // ====================================================
            //
            // 📚 find() es un método proporcionado por TypeORM que permite consultar múltiples registros de una entidad.
            // 👉 Como no utilizamos where, consultamos todos los usuarios registrados en nuestra base de datos.
            // ⌛️ await permite esperar el resultado de la consulta antes de continuar con la ejecución del código.
            // 📦 users almacenará el arreglo de usuarios encontrados.
            const users =  await this.userRepo.find({

                // 🔗 relations permite indicar qué entidades relacionadas queremos incluir en el resultado
                relations: {

                    // ✅ Incluir la información del rol asociado a cada usuario
                    role : true
                }

            });

            // ====================================================
            // 🧼 Paso 2: Excluir passwordHash de cada usuario
            // ====================================================
            //
            // 📚 map() permite recorrer los elementos de un arreglo y construir un nuevo arreglo con los valores retornados
            // 🔐 Excluimos passwordHash como medida adicional de seguridad
            //
            // 📚 Función flecha que se ejecuta por cada elemento del arreglo
            // 🔹 user: Representa al usuario que se está recorriendo
            // 🔹 =>: Separa los parámetros (user) del cuerpo de la función
            // 🔹 { } : Contiene las instrucciones que se ejecutarán
            return users.map( 
                (user)    => {

                // 🔹 Extraemos passwordHash y almacenamos todas las propiedades restantes en un nuevo objeto llamado "publicUser".
                // ⚠️ No debemos confundir publicUser con el tipo PublicUser
                //
                // 👉 publicUser (minúscula) : Es una variable que almacena el objeto con los datos del usuario sin passwordHash
                // 👉 PublicUser (mayúscula) : Es un tipo de TypeScript que define la estructura del usuario sin passwordHash
                const { passwordHash: _passwordHash , ...publicUser } = user;

                // ✅ Retornamos el usuario sin passwordHash
                // 👉 map() incorporará este usuario al nuevo arreglo que está construyendo
                // 📚 Este nuevo arreglo no está asignado a ninguna variable, ya que lo retornamos directemente mediante return users.map()
                return publicUser;


            });


            // ❌ catch captura los errores que se produzcan durante la ejecución del bloque try
        }catch(error){

            // ====================================================
            // 🖥️ Mostrar error en consola
            // ====================================================
            // 
            // 📚 Mostramos el error original en la consola del servidor para facilitar su identificación y posterior correción
            console.log(
                'Error al listar usuarios: ',
                error
            );

            // ====================================================
            // ❌ Lanzar excepción
            // ====================================================
            //
            // 📚 Lanzamos una excepción con código HTTP 500, indicando que ocurrió un error interno en el servidor
            // 🔐 Devolvemos un mensaje genérico al cliente para evitar revelar información interna del servidor o de nuestra base de datos.
            throw new InternalServerErrorException(
                'Error al listar los usuarios'
            );

        }

    }


    // ========================================================
    // 🔍 Buscar usuario por ID
    // ========================================================
    //
    // 📚 Esta función tiene como responsabilidad buscar un usuario mediante su identificador único (UUID)
    // 👉 Como no necesitamos una transacción explícita, utilizamos el repositorio inyectado en el constructor
    // 🔹 id: string: Identificador del usuario que queremos buscar
    // 🔹 Promise<PublicUser> : Indica que la función devolverá una promesa cuyo resultado será un usuario sin la propiedad passwordHash
    async findById( id: string ) : Promise<PublicUser>{


        try{

            // ====================================================
            // 🔎 Buscar usuario
            // ====================================================
            //
            // 📚 findOne() es un método proporcionado por TypeORM que permite buscar un solo registro en la base de datos
            // ⌛️ await permite esperar el resultado de la consulta
            const user = await this.userRepo.findOne({ 

                // 🆔 Buscamos un usuario cuyo id coincida con el identificador recibido como parámetro
                where : {
                    id: id
                },

                // 🔗 relations permite indicar qué entidades relacionadas queremos incluir en el resultado
                relations:{

                    // ✅ Cargamos la información del rol asociado al usuario encontradp
                    role: true
                },

            });


            // ====================================================
            // ❌ Verificar que exista
            // ====================================================
            //
            // 📚 findOne() devuelve null cuando no encuetra un registro que cumpla con las condiciones
            // 🔹 El operador ! representa la negación lógica
            // 👉 Si user es null, la condición será verdader
            if(!user){

                // ❌ Lanzamos una excepción con código HTTP 404, indicando que el usuario solicitado no existe
                throw new NotFoundException(

                    // 🔹 Las comillas invertidas (` `) permiten incluir variables dentro de una cadena de texto mediante la sistaxis ${}
                    `El usuario con id "${id}" no existe`
                );

            }


            // ====================================================
            // 🧼 Excluir password hash
            // ====================================================
            //
            // 📚 Utilizamos la desestructuración de objetos para separar determinadas propiedades del objeto user
            // 🔐 Nuestro objetivo es devolver la información del usuario sin incluir el hash de su contraseña
            const {

                // 🔹 Extraemos la propiedad passwordHash y la almacenamos en una variable llamada _passwordHash
                // 👉 El guión bajo (_) indica, por convención, que no tenemos intención de utilizar esta variable
                passwordHash : _passwordHash,

                // 🔹 Operador rest (...) :
                // Recoge todas las propiedades restantes del objeto user y las almacena en un nuevo objeto llamado publicUser
                // ✅ Como passwordHash ya fue extraido, no formará parte del objeto publicUser
                ...publicUser

            } = user;


            // ✅ Retornamos los datos del usuario sin incluir el hash de su contraseña
            return publicUser;
            

        }catch(error){

            console.log(
                'Error al buscar usuario por id:',
                error
            );


            // 🔁 Si ya es un NotFoundException, solo lo re-lanzamos (Nest lo convierte en 404).
            if(error instanceof NotFoundException){

                throw error;

            }


            // 💣 Cualquier otra cosa será un 500 genérico.
            throw new InternalServerErrorException(
                'Error al buscar el usuario'
            );

        }

    }




    // ========================================================
    // 🔐  Buscar usuario por username para Login
    // ========================================================
    //
    // 📚 Esta función tiene como responsabilidad buscar un usuario mediante su nombre de usuario (username)
    // 🔐 Será utilizada por AuthService durante el inicio de sesión
    // ⚠️ A diferencia de las consultas normales, aquí necesitamos obtener también el hash de la contraseña (passwordHash)
    // 👉 AuthService utilizará bcrypt.compare() para verificar si la contraseña ingresada coincide con el hash almacenado
    // 🔐 El resultado de esta función nunca debe devolverse directamente al frontend porque contiene passwordHash
    // 🔹 Si el usuario no existe, retornamos null
    // 👉 AuthService será el encargado de determinar si las credenciales proporcionadas son incorrectas
    //
    // 🔹 username: string , Nombre de usuario que queremos buscar
    // 🔹 Promise<User | null> , Indica que la función devolverá una promesa cuyo resultado puede ser una entidad User o un valor null
    // 🔹 El operador | permite indicar que el resultado puede pertenecer a uno de los tipos especificados
    async findByUsername(username : string) : Promise< User | null >{

        try{

            // 📚 Utilizamos el repositorio inyectado en el constructor porque no necesitamos una transacción explícita
            return await this.userRepo

                // =================================================
                // 🏗️ Crear query builder
                // =================================================
                //
                // 📚 QueryBuilder es una herramienta en TypeORM que permite construir consultas SQL mediante métodos de TypeScript
                // 🔹 createQueryBuilder() inicia la construcción de una consulta sobre la entidad User
                // 🔹 'user' es un alias
                // 📚 Un alias es un nombre que utilizamos para identificar una tabla dentro de una consulta
                // 👉 Gracias a este alias podemos hacer referencia a las propiedades ed User de la siguiente manera: user.id , user.usename, user.passwordHash, user.role, user.school
                .createQueryBuilder('user')


                // =================================================
                // 🔐 Incluir password hash
                // =================================================
                //
                // 📚 La propiedad passwordHash tiene configurado select: false dentro de nuestra entidad User
                // 👉 Esto significa que TypeORM no obtiene automáticamente esta propiedad al consultar usuarios
                // 🔹 addSelect() permite agregar explícitamente una propiedad a las que se están consultando 
                // ✅ En este caso incluimos passwordHash porque lo necesitamos para verificar la contraseña
                .addSelect('user.passwordHash')


                // =================================================
                // 🛡️ Cargar rol
                // =================================================
                //
                // 📚 leftJoinAndSelect() permite obtener, en una misma consulta, los datos de una entidad junto con los datos de otra entidad con la que tiene una relación
                // 👉 Por ejemplo, obtener los datos de un usuario junto con los datos de su rol
                //
                // 🔹 LEFT JOIN: Permite relacionar dos tablas y obtener los registros de la tabla principal, independientemente de si tienen o no una coincidencia en la tabla relacionada
                // 
                // 👉 En nuestro caso, permite buscar los datos del usuario, tenga o no un rol asociado, siempre que el usuario exista y cumpla las condiciones de la consulta
                // ⚠️ Si el usuario no tiene un rol asociado, igualmente obtendremos sus datos, pero la propiedad role tendrá el valor null
                //
                //
                // 🔹 AndSelect: Permite incluir los datos de la tabla relacionada en el resultado de la consulta
                // 👉 En nuestro caso, además de obtener los datos del usuario, también obtendremos los datos de su rol
                //
                // 🔐 Necesitamos conocer el rol del usuario porque AuthService utilizará esta información para generar su token JWT durante el inicio de sesión
                .leftJoinAndSelect(

                    // 🔗 Primer argumento: Indica la relación que queremos consultar
                    // 👉 user es el alias de la entidad User, definido anteriormente en createQueryBuilder('user')
                    // 👉 role es la propiedad de la entidad User que representa su relación con la entidad Role
                    'user.role',

                    // 🏷️ Segundo argumento: Define el alias que utilizaremos para identificar la entidad Role dentro de la consulta
                    'role'
                )


                // =================================================
                // 🏫 Cargar colegio
                // =================================================
                //
                // 📚 Obtendremos también los datos del colegio al que pertenece el usuario
                // 👉 Utilizaremos leftJoinAndSelect() porque no todos los usuarios necesariamente pertenecen a un colegio
                // 👑 Por ejemplo, SYSTEM_ADMINISTRATOR no tiene un colegio asociado
                // ⚠️ Si el usuario no tiene un colegio asociado, igualmente obtendremos sus datos, pero la propiedad school tendrá el valor null
                .leftJoinAndSelect(

                    // 🔗 Primer argumento: Indica la relación que queremos consultar
                    //
                    // 👉 user es el alias de la entidad User definido anteriormente en createQueryBuilder('user')
                    // 👉 school es la propiedad de la entidad User que representa su relación con la entidad School
                    'user.school',

                    // 🏷️ Segundo argumento: Alias que utilizaremos para identificar la entidad dentro School dentro de la consulta
                    'school'
                )

                // =================================================
                // 🔍 Filtrar por username
                // =================================================   
                //
                // 📚 where() permite establecer las condiciones que debe cumplir el registro que queremos buscar             
                .where(

                    // 🔹 user.username: Representa la propiedad username de User
                    // 🔹 Operador =: Indica que ambos valores deben coincidir
                    // 🔹 :username: Es un parámetro nombrado que representa el valor que proporcionaremos a continuación
                    'user.username = :username',

                    // 🔹 Proporcionamos el valor real del parámetro
                    // 👉 Es un forma abreviada de escribir: { username : username }
                    // 📚 El valor proviene del parámetro recibido por nuestra función findByUsername()
                    // 🔐 Utilizar parámetros ayuda a prevenir ataques de inyección de SQL, ya que los valores se envían de forma separada en la consulta.
                    // 📚 Una inyección SQL es un ataque que consiste en introducir código SQL malicioso a través de los datos ingresados por un usuario, con el objetivo de manipular la consulta a la base de datos.
                    // ⚠️ Esto podría permitir a un atacante acceder, modificar o eliminar información de la base de datos sin autorización
                    // ✅ Al utilizar parámetros, los valores ingresados por el usuario se enterpretan como datos y no como instrucciones SQL
                    { username }
                )


                // =================================================
                // 📦 Ejecutar consulta
                // =================================================
                //
                // 📚 Hasta este momento solamente hemos construido la consulta mediante los métodos de QueryBuilder
                // 🔹 getOne() ejecuta la consulta en la base de datos y obtiene una única entidad
                // ✅ Si encuentra el usuario: Retorna una entidad User
                // ❌ Si no encuentra el usuario: Retorna null
                // ⌛️ El await que colocamos al inicio permite esperar el resultado y capturar posibles errores mediante el bloque catch
                .getOne();
            

        }catch(error){


            // ====================================================
            // 🖥️ Mostrar error en consola
            // ====================================================
            //
            // 📚 Mostramos el error original en la consola del servidor para facilitar su indentificación y posterior corrección
            console.log(
                'Error al buscar usuario por username: ',
                error
            );

            // ====================================================
            // ❌ Lanzar excepción
            // ====================================================
            //
            // 📚 Lanzamos una excepción con código HTTP 500, indicando que ocurrió un error interno en el servidor.
            // 🔐 Devolvemos un mensaje genérico para evitar revelar información interna de la base de datos
            throw new InternalServerErrorException(
                'Error al buscar el usuario por username'
            );
        }
    }


    // ====================================================
    // 👤 Generar username único
    // ====================================================
    //
    // 📚 Esta función tiene como responsabilidad generar automáticamente un nombre de usuario disponible
    //
    // 🔹 Recibe el prefijo correspondiente
    // 🔹 Genera un nombre de usuario
    // 🔹 Comprueba si ya existe en la base de datos
    // 🔹 Si existe, intenta generar otro
    //
    // 🔐 Utilizamos private porque esta función solamente será utilizada internamente dentro de UserService
    // ⚠️ La garantía definitiva de unicidad corresponde a la restricción UNIQUE de PostgreSQL
    private async generateUniqueUsername(

        // 📦 Repositorio correspondiente a la entidad User
        // 🔁 Recibimos el repositorio que está utilizando actualmente nuestra función create()
        // 👉 Como ese repositorio fue obtenido mediante el manager de una transacción, todas las consultas realizadas aquí formarán parte de ella
        userRepo: Repository<User>,

        // 🏷️ Prefijo que utilizaremos para generar el nombre de usuario
        // 📝 Ejemplos: SYS | SJ | JH
        prefix : string,

        // 📤 Retornamos una promesa que contrendrá el nombre de usuario generado
    ) : Promise<string>{

        // ====================================================
        // 🔢 Paso 1: Establecer límite de intentos
        // ====================================================
        //
        // 📚 Establecemos un número máximo de intentos para generar un username disponible
        // 🔹 Esto evita ejecutar un bucle indefinidamente si por alguna razón no conseguimos encontrar un username disponible
        const maxAttempts = 10;

        // ====================================================
        // 🔁 Paso 2: Iniciar bucle de generación
        // ====================================================
        //
        // 📚 El bucle for nos permite ejecutar un bloque de código varias veces
        // 🔹 let attempt = 0 : Creamos una variable que representa el número de intentos realizados
        // 🔹 attempt < maxAttempts : El bucle continuará mientras no hayamos alcanzado el número máximo de intentos
        // 🔹 attempt++ : Incrementamos el valor de attempt en una unidad después de cada iteración
        // 👉 En total podremos realizar hasta 10 intentos
        for(
            let attempt = 0;
            attempt < maxAttempts;
            attempt++
        ){

            // =================================================
            // 👤 Paso 3: Generar username
            // =================================================
            //
            // 📚 UsernameGenerator es nuestra clase de utilidad encargada de construir nombres de usuario
            // 🔹 generate() recibe el prefijo correspondiente
            // 📝 Por ejemplo, si prefix contiene SJ:
            // 👉 El resultado podría ser: SJ-672843
            const username = UsernameGenerator.generate(
                prefix
            )

            // =================================================
            // 🔍 Paso 4: Verificar disponibilidad
            // =================================================
            //
            // 📚 Consultamos nuestra base de datos para comprobar si el username generado ya pertenece a otro usuario
            // ⌛️ await espera que finalice la consulta
            const existingUser = await userRepo.findOne({

                // 🔹 where: Permite establecer las condiciones de búsqueda
                // 👉 Es decir, determina qué registro queremos encontrar
                // 👉 Le pasamos username porque necesitamos buscar un usuario cuyo username coincida con el generado
                where: {

                    // 🔹 username (izquierda) : Propiedad de la entidad User que TypeORM relaciona con la columna de PostgreSQL
                    // 🔹 username (derecha) : Variable que contiene el username generado anteriormente

                    username: username,
                },

                // 🔹 select: Permite especificar qué propiedades queremos recuperar del registro encontrado
                // 👉 Le pasamos únicamente id porque solo necesitamos comprobar si el usuario existe, sin recuperar todas las propiedades de la entidad User
                select : [ 'id']

                // ⭐️ where: Determina qué registro buscar
                // ⭐️ select: Determina qué propiedades recuperar del registro encontrado

            });

            // =================================================
            // ✅ Paso 5: Verificar resultado
            // =================================================
            //
            // 📚 findOne() puede retornar: 
            // 🔹 Un objeto User: Si encontró un usuario con ese username
            // 🔹 null: Si no encontró ningún usuario
            // 📚 El operador ! representa una negación lógica
            // 👉 Si existingUser contiene null, !existingUser será true
            // ✅ Esto significa que el username se encuentra disponible en el momento de la consulta
            if(!existingUser){

                // ✅ Retornamos el username generado
                // 📚 return finaliza inmediatamente la ejecución de esta función
                // 👉 Por lo tanto, también finaliza el bucle
                return username;
            }

            // =================================================
            // 🔁 Username ocupado
            // =================================================
            //
            // ❌ Si llegamos hasta este punto significa que el username generado ya existe
            // 🔹 El bucle continuará automáticamente
            // 🔹 Se generará un nuevo username
            // 🔹 Se comprobará nuevamente su disponibilidad

        }

        // ====================================================
        // ❌ No se consiguió generar un username disponible
        // ====================================================
        //
        // ⚠️ Si llegamos hasta este punto significa que agotamos todos los intentos permitidos
        // ❌ Lanzamos una excepción
        // 🔁 Como esta función está siendo ejecutada dentro del proceso de registro, la excepción se propagará hacia AuthService y provocará el rollback de la transacción
        throw new InternalServerErrorException(
            'No se pudo generar un username disponible'
        )
    }
}