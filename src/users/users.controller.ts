// ============================================================
// 📦 Importaciones de NestJS
// ============================================================
//
// 📚 Importamos los decoradores que nos proporciona NestJS para crear controladores y definir endpoints HTTP.
//
// 🔹 Controller: Convierte una clase de TypeScript en un controlador HTTP reconocido por NestJS.
// También permite establecer un prefijo común para todas las rutas que pertenezcan al controlador.
// 🔹 Get: Permite indicar que un método del controlador se ejecutará cuando se reciba una petición HTTP GET.
// Las peticiones GET se utilizan normalmente para consultar y obtener información del servidor.
// 🌐 Ambos decoradores pertenecen al paquete '@nestjs/common', el cual contiene herramientas fundamentales para desarrollar aplicaciones en NestJS.
import { Controller, Get } from '@nestjs/common';

// ============================================================
// 👤 Importación del servicio de usuarios
// ============================================================
//
// 📚 UsersService es la clase encargada de implementar las operaciones relacionadas con los usuarios de nuestro sistema escolar.
//
// 🔹 Algunas de sus responsabilidades son:
//
// 👉 Obtener el listado de usuarios.
// 👉 Buscar un usuario mediante su identificador (UUID).
// 👉 Buscar un usuario mediante su username.
// 👉 Interactuar con la base de datos mediante TypeORM
// 👉 Preparar la información que recibirá el controlador.
//
// 🧠 ¿Por qué utilizamos un servicio? 
// - Para mantener separadas las responsabilidades de cada componente de nuestra aplicación.
// - El controlador se encarga de recibir las peticiones HTTP y construir las respuestas correspondientes.
// - El servicio se encarga de ejecutar las operaciones necesarias para obtener y procesar la información.
// 🔧 Importamos UsersService como una clase porque NestJS necesita disponer de ella durante la ejecución para realizar la inyección de dependencias.
import {UsersService } from './users.service';


// ============================================================
// 📦 Importación de la interfaz ApiResponse
// ============================================================
//
// 📚 ApiResponse es una interfaz genérica de TypeScript que define la estructura común que utilizamos para devolver respuestas desde nuestro backend.
// 🎯 Su finalidad es mantener un formato uniforme en los diferentes endpoints de nuestra API.
import type { ApiResponse } from 'src/common/interfaces/api-response.interface';

// ============================================================
// 👤 Importación del tipo PublicUser
// ============================================================
//
// 📚 PublicUser es un tipo personalizado que representa la información de un usuario que podemos devolver desde nuestro backend sin incluir passwordHash.
import type { PublicUser } from './users.service';


// ============================================================
// 👤 UsersController
// ============================================================
//
// 📚 UsersController es el controlador encargado de recibir y atender las peticiones HTTP relacionadas con los usuarios de nuestro sistema escolar.
//
// 🎯 Sus principales responsabilidades son:
//
// 1️⃣ Recibir las peticiones HTTP.
// 2️⃣ Obtener los parámetros de la petición, cuando el endpoint los requiera.
// 3️⃣ Solicitar al servicio correspondiente que ejecute la operación necesaria.
// 4️⃣ Recibir el resultado proporcionado por el servicio
// 5️⃣ Construit y devolver una respuesta al cliente.
//
// ============================================================
// 🌐 Decorador @Controller('users')
// ============================================================
//
// 📚 Este decorador permite que NestJS reconozca nuestra clase como un controlador HTTP.
// 🔹 El argumento 'users' establece el prefijo común para los endpoints definidos dentro de esta clase.
// 🧠 NestJS combina el prefijo establecido en @Controller() con la ruta definida en cada decorador HTTP.
//
// 🔹 export: Permite que esta clase puede ser importada desde otros archivos de nuestro proyecto.
// 🔹 class: Palabra reservada de TypeScript que utilizamos para declarar una clase.
// 🔹 UsersController: Nombre que asignamos a nuestro controlador. Por convención, utilizamos el nombre del recurso seguido de la palabra Controller.
@Controller('users')
export class UsersController {

     
    // ========================================================
    // 🔧 Constructor e inyección de dependencias
    // ========================================================
    //
    // 📚 El constructor es un método especial que se ejecuta cuando se crea una instancia de nuestra clase.
    // En este caso, utilizamos el contructor para solicitar una instancia de UsersServices.
    //
    // 🧠 ¿Quién proporciona esta instancia?
    // - NestJS se encarga de proporcionar mediante su sistema de inyección de dependencias (DI)
    // - Para ello, UsersService debe estar registrado como proveedor y disponible dentro del módulo al que pertenece este controlador.
    constructor (
       
        // 🔹 private: Es un modificador de acceso que restringe el uso de la propiedad users al interior de esta clase durante la comprobación de tipos de TypeScript.
        // - Nos permite acceder al servicio desde los métodos del controlador mediante: this.users.
        //
        // 🔹 readonly: Indica que la propiedad users no puede ser reasignada después de su inicialización.
        // - Esto evita que accidentalmente reemplacemos la referencia al servicio inyectado.
        // 
        // 🔹 users: Es el nombre que asignamos a la propiedad que almacenará la instancia del servicio.
        // - Este nombre lo elegimos nosotros.
        // - También podríamos haber utilizado usersService, pero en nuestro proyecto utilizamos users.
        //
        // 🔹 UsersService: Es la clase que representa el servicio que necesitamos utilizar en este controlador.
        // - NestJS utiliza esta clase como identificador para resolver la dependencia correspondiente.
        private readonly users: UsersService
    


        // --------------------------------------------------------
        // 🧠 ¿Por qué el cuerpo del constructor está vacío?
        // --------------------------------------------------------
        //
        // 📚 TypeScript permite declarar e inicializar propiedades directamente desde los parámetros del constructor mediante los modificadores de acceso.
        //
        // - Esta característica se conoce como: Parameter Properties (propiedades de parámetros)
    
    ){}

     

    // ========================================================
    // 📋 ENDPOINT: Listar todos los usuarios
    // ========================================================
    //
    // 📚 Este endpoint permite consultar el listado de usuarios que proporciona nuestro UsersService.
    //
    // 🌐 Método HTTP: GET
    // 🌐 Ruta: /users 
    // 🌐 Estado exitoso: 200 OK
    //
    // 🔐 Debido a que nuestro proyecto utiliza JwtAuthGuard de manera global y este endpoint no contiene el decorador @Public(), se requiere autenticación.
    // - El cliente deberá enviar un token JWT válido mediante la cabecera Authorization.
    // ⚠️ La autenticación y los permisos son conceptos diferentes
    // - Validar el token permite identificar al usuario.
    // - Los roles y las reglas de negocio determinan qué información tiene permitido consultar.
    //
    //
    // --------------------------------------------------------
    // 🌐 Decorador @Get()
    // --------------------------------------------------------
    //
    // 📚 Este decorador indica que el método findAll() se ejecutará cuando el controlador reciba una petición HTTP de tipo GET en la ruta correspondiente.
    //
    // 🔹 Como @Get() no recibe ninguna ruta adicional, NestJS utiliza directamente el prefijo definido en el decorador @Controller('users').
    //
    // 📌 Construcción de la ruta:
    // - @Controller('users')  👉 /users
    // - @Get()                👉 Sin ruta adicional
    // Resultado final          👉 GET /users
    //
    // 🧠 En este endpoint no necesitamos utilizar:
    // 🔹 @Body() : Porque no estamos solicitando información mediante el cuerpo de la petición.
    // 🔹 @Param(): Porque no estaoms solicitando un identificador como parte de la ruta.
    // 🔹 @Query() : Porque actualmente no hemos implementado filtros de búsqueda ni paginación
    @Get()

    // ========================================================
    // 🔧 Método findAll()
    // ========================================================
    //
    // 📚 Este método se encarga de solicitar el listado de usuarios al servicio y devolver una respuesta estructurada al cliente.
    //
    // 🔹 async: Indica que estamos declarando un método asíncrono
    // - Nos permite utilizar la palabra reservada await dentro del cuerpo del método.
    // - Un método declarado con async siempre devuelve una promesa (Promise).
    // 🔹 findAll: Es el nombre que asignamos a nuestro método.
    // - Por convención, utilizamos findAll cuando necesitamos obtener una colección de registros.
    // - El nombre del método no determina la ruta HTTP. La ruta está definida por los decoradores @Controller() y @Get().
    //
    // 🔹 (): Los paréntesis vacíos indican que este método actualmente no recibe parámetros.
    //
    // 🔹 Los dos puntos ( : ) : Permiten especificar el tipo de dato que devolverá nuestro método.
    // 
    // --------------------------------------------------------
    // 📦 Promise<ApiResponse<PublicUser[]>>
    // --------------------------------------------------------
    //
    // 📚 Vamos a analizar este tipo de retorno desde su parte más interna hacia la más externa.
    //
    // 1️⃣ PublicUser: Representa los datos de un usuario sin incluir la propiedad passwordHash en su definición.
    // 2️⃣ Publicuser[] : Los corchetes [] indican que trabajaremos con un arreglo de objetos de tipo PublicUser.
    // 3️⃣ ApiResponse<PublicUser[]>: Define la estructura de nuestra respuesta, estableciendo que la propiedad data contendrá un arreglo de usuarios.
    // 4️⃣ Promise<ApiResponse<PublicUser[]>>: Indica que obtendremos nuestra respuesta de manera asíncrona una vez finalizada la operación.
    async findAll() : Promise<ApiResponse<PublicUser[]>>{ 
    
    
        // ====================================================
        // 🔍 Paso 1: Obtener el listado de usuarios
        // ====================================================
        //
        // 📚 Ejecutamos el método findAll() de UsersService para consultar los usuarios en la base de datos.
        //
        // 🔹 this.users: Accede al servicio que inyectamos mediante el constructor
        // 🔹 findAll(): Ejecuta el método definido dentro de nuestro servicio de usuarios.
        // 🔹 await: Espera a que se resuelva la promesa antes de continuar con la ejecución del método.
        // 🔹 data: Almacena el arreglo de usuarios obtenido desde el servicio.
        // 👉 Si no existen usuarios registrados, el servicio podrá devolver un arreglo vacío.
        const data : PublicUser[] = await this.users.findAll();

        // ====================================================
        // 📤 Paso 2: Construir y retornar la respuesta
        // ====================================================
        //
        // 📚 Retornamos un objeto que cumple con la estructura definida en ApiResponse<PublicUser[]>.
        //
        // 🔹 NestJS se encarga de convertir automáticamente el objeto retornado en una respuesta JSON.
        // 🔹 Las peticiones GET exitosas devuelven por defecto el código HTTP 200 OK.
        return{

            // ✅ Indicamos que la consulta se realizó correctamente, incluso si la lista está vacía.
            success : true,

            // 💬 Mensaje descriptivo que informa al cliente sobre el resultado de la operación.
            message : 'Listado de usuarios',

            // 📦 Retornamos el arreglo de usuarios obtenido anteriormente desde UsersService.
            // 👉 Escribir "data" es equivalente a "data: data", debido a que la propiedad y la constante tienen el mismo nombre.
            data,
        };
    }
}