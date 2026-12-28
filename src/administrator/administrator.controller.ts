// 🔹 Importamos los siguientes elementos propios de NestJS.
// 🔸 Controller: Permite definir una clase como controlador y establecer su ruta base.
// 🔸 Get: Permite definir un endpoint que recibe peticiones HTTP de tipo GET.
// 🔸 HttpCode: Permite establecer el código de estado HTTP de una respuesta exitosa.
// 🔸 HttpStatus: Es un enum que contiene los códigos de estado HTTP, como 200, 201 y 404.
import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';

// 🔹 Importamos el servicio de administradores.
// 🔸 Contiene la lógica de negocio y los métodos necesarios para consultar y gestionar los administradores en la base de datos.
import { AdministratorService } from './administrator.service';

// 🔹 Importamos la interfaz AdministratorListItem.
// 🔸 Define la estructura de los datos que tendrá cada administrador del listado
// 🔸 Agrupa información del administrador, su cuenta de usuario y su colegio.
import { AdministratorListItem } from './interfaces/administrator-list-item.interface';

// 🔹 Importamos la interfaz genérica ApiResponse.
// 🔸 Permite mantener una estructura estándar en las respuestas de nuestra API.
// 🔸 Contiene las propiedades success, message y data.
import { ApiResponse } from 'src/common/interfaces/api-response.interface';

// 🔹 Importamos nuestro decorador personalizado @Roles.
// 🔸 Permite especificar qué roles tienen permiso para acceder a un endpoint.
// 🔸 Trabaja en conjunto con un guard que verifica el rol del usuario autenticado.
import { Roles } from 'src/common/decorators/roles.decorator'; 

// 🔹 Importamos el enum RoleName.
// 🔸 Contiene los nombres de los roles disponibles en nuestro sistema.
// 🔸 Por ejemplo, SYSTEM_ADMINISTRATOR, ADMINISTRATOR, TEACHER, STUDENT y GUARDIAN.
import { RoleName } from 'src/entities/users.entity'; 

// 🔹@Controller es un decorador propio de NestJS.
// 🔸 Indica que esta clase es un controlador encargado de recibir peticiones HTTP.
// 🔸 Establecemos 'administrator' como la ruta base de este controlador.
// 🔸 Como tenemos configurado el prefijo global 'api', la ruta resultante será: /api/administrators
@Controller('administrators')

// 🔹 Declaramos la clase AdministratorController.
// 🔸 Se encarga de recibir las peticiones HTTP relacionadas con los administradores, delegar las operaciones al servicio y devolver las respuestas al cliente.
// 🔸 Utilizamos export para poder importar esta clase desde otros archivos.
export class AdministratorController {

    // 🔹 Definimos el constructor de nuestra clase.
    // 🔸 NestJS utiliza el constructor para inyectar las dependencias que necesita nuestro controlador.
    constructor(

        // 🔹 Inyectamos el servicio de administradores mediante el constructor.
        // 🔸 private: Solo podemos acceder a esta propiedad desde esta clase.
        // 🔸 readonly: Impide reasignar esta propiedad después de su inicialización.
        // 🔸 administratorService: Nombre de la propiedad que utilizaremos.
        // 🔸 AdministratorService: Tipo de dependencia que NestJS debe inyectar.
        private readonly administratorService: AdministratorService,

    ){}

    // ==========================================
    // 📋 Listar todos los administradores
    // ==========================================
    //
    // 🔹 Endpoint: GET /api/administrators
    // 🔸 Obtiene todos los administradores de todos los colegios.
    // 🔸 Solo el administrador del sistema puede acceder a este endpoint.
    // 🔸 Requiere un token JWT válido.
    // 🔸 No requiere parámetros ni un cuerpo de petición (Body).
    // 🔸 Si no existen administradores registrados, devuelve un arreglo vacío [].
    //
    // 🔹 @Get() es un decorador propio de NestJS.
    // 🔸 Indica que este método atenderá peticiones HTTP del tipo GET.
    // 🔸 Como no especificamos una ruta adicional dentro del decorador, se utilizará directamente la ruta base del controlador.
    // 🔸 Ruta final: GET /api/administrators.
    @Get()

    // 🔹 Especificamos el rol autorizado para acceder a este endpoint.
    // 🔸 Únicamente los usuarios con el rol SYSTEM_ADMINISTRATOR podrán consultar el listado general de administradores.
    // 🔸 Si el usuario está autenticado, pero no cuenta con el rol requerido, el guard de roles deberá rechazar la petición con un error 403 Forbidden.
    @Roles(RoleName.SYSTEM_ADMINISTRATOR)

    // 🔹 Establecemos el código de estado HTTP que devolveremos cuando la petición se procese correctamente.
    // 🔸 HttpStatus.OK equivale al código HTTP 200 (OK).
    // 🔸 NestJS devuelve 200 por defecto en las peticiones GET, pero lo declaramos explícitamente para mayor claridad.
    @HttpCode(HttpStatus.OK)

    // 🔹 Declaramos el método findAll(), encargado de listar los administradores.
    // 🔸 async: Indica que este método es asíncrono y permite utilizar await.
    // 🔸 findAll(): Nombre del método. No recibe parámetros.
    // 🔸 Promise: Indica que el resultado se entregará de forma asíncrona.
    // 🔸 ApiResponse<T> : Define la estructura estándar de nuestra respuesta.
    // 🔸 AdministratorListItem[]: Indica que la propiedad data contendrá un arreglo de objetos que cumplen con la interfaz AdministratorListItem.
    // 🔸 En conjunto, este método devolverá una promesa que, al resolverse, contendrá una respuesta estándar con el listado de administradores.
    async findAll() : Promise<ApiResponse<AdministratorListItem[]>> {


        // 🔹 Solicitamos al servicio el listado de todos los administradores.
        //
        // 🔸 const: Declaramos una constante que almacenará el resultado.
        // 🔸 administrators: Nombre de la constante que contendrá el listado.
        // 🔸 await: Esperamos a que el servicio termine de realizar la consulta antes de continuar con la siguiente instrucción de este método.
        // 🔸 this: Hace referencia a la instancia actual del controlador.
        // 🔸 administratorService: Servicio que inyectamos en el contructor.
        // 🔸 findAll(): Método del servicio encargado de consultar y preparar los datos de los administradores.
        //
        // 🔸 TypeScript infiere que administrators es de tipo AdministtratorListItem[].
        const administrators = await this.administratorService.findAll();

        // 🔹 Devolvemos un objeto que cumple con nuestra interfaz ApiResponse.
        // 🔸 NestJS se encargará de convertir este objeto en una respuesta JSON y enviarla al cliente que realizó la petición.
        return{

            // 🔹 Indicamos que la operación se realizó correctamente.
            // 🔸 También será true si la consulta devuelve un arreglo vacío, ya que la ausencia de registros no representa un error.
            success: true,

            // 🔹 Devolvemos un mensaje descriptivo sobre el resultado de la operación.
            message: 'Listado de administradores obtenido correctamente',

            // 🔹 Asignamos a la propiedad data el listado obtenido desde el servicio.
            // 🔸 Cada elemento del arreglo tendrá la estructura de AdministratorListItem.
            // 🔸 Si no existen administradores registrados, su valor será [].
            data: administrators,

        }


    }




}




























