import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { SchoolService } from './school.service';
import { RoleName } from 'src/entities/users.entity';
import { CreateSchoolDto } from './dto/create-school.dto';
import { ApiResponse } from 'src/common/interfaces/api-response.interface';
import { School } from 'src/entities/school.entity';
import { Roles } from 'src/common/decorators/roles.decorator';
import { SchoolForAdministratorRegistrationResponse } from './response/school-for-administrator-registration.response';
import { SchoolListItem } from './interfaces/school-list-item.interface';

// 🏫 Controlador encargado de gestionar los colegios del sistema
// 👉 Todas las rutas definidas aquí comenzarán con /schools
// 👉 Ejemplo: 🔹 POST /schools | 🔹 GET /schools | 🔹 GET /schools/:id

// 🔐 Todo este controlador solo puede ser utilizado por usuarios con el rol SYSTEM_ADMINISTRATOR
@Roles(RoleName.SYSTEM_ADMINISTRATOR)
@Controller('schools')
export class SchoolController {

    // 🏗️ Inyectamos SchoolService
    // 👉 El controlador delega toda la lógica de negocio al servicio
    constructor(private readonly service : SchoolService){}

    // 🏫 Crear un nuevo colegio
    // 📍 Endpoint: POST /schools
    // 📤 Devuelve el colegio recién registrado
    @Post()
    // 📥 Recibe la información enviada por el cliente
    // 👉 NestJS valida automáticamente el DTO antes de ejecutar este método
    async create(
        @Body() dto: CreateSchoolDto
    ) : Promise<ApiResponse<School>>{

        // 🚀 Delegamos la creación del colegio al servicio
        const created = await this.service.create(dto);

        // 📨 Devolvemos una respuesta utilizando el formato estándar ApiResponse
        return{
            // ✅ La operación se realizó correctamente
            success: true,
            // 💬 Mensaje descriptivo para el cliente
            message: 'Colegio creado correctamente ✅',
            // 📦 Colegio recién registrado
            data : created
        }
    }


    // ==========================================================
    // 📋 Obtener todos los colegios registrados
    // ==========================================================
    // 
    // 🔹 Endpoint: GET /api/schools
    // 🔸 Obtiene todos los colegios registrados en el sistema.
    // 🔸 Los colegios se devuelven de más reciente al más antiguo.
    // 🔸 Cada colegio tendrá la estructura definida en SchoolListItem.
    //
    // 🔹 Promise : Representa el resultado de una operación asíncrona.
    // 🔹 ApiResponse : Define la estructura general de la respuesta.
    // 🔹 SchoolListItem[] : Representa un arreglo de colegios.
    @Get()
    async findAll() : Promise<ApiResponse<SchoolListItem[]>>{

        // 🚀 Solicitamos al servicio todos los colegios registrados.
        // 🔸 El servicio devuelve un arreglo de tipo SchoolListItem[].
        const schools = await this.service.findAll();
        
        // 📨 Devolvemos la respuesta utilizando nuestra interfaz ApiResponse.
        return{

            // ✅ Indicamos que la operación se realizó correctamente.
            success: true,

            // 💬 Mensaje descriptivo para el cliente.
            message: 'Listado de colegios obtenido correctamente',

            // 📦 Arreglo de colegios con la estructura de SchooListItem.
            // 🔸 Si no existen colegios registrados, devolvemos [].
            data: schools,
        };
    }


    // 📋 Obtener colegios para registrar un administrador
    // 📍 Endpoint: GET /schools/administrator-registration
    // 📥 Devuelve únicamente el ID y nombre de cada colegio registrado.
    // 👉 Esta información permite seleccionar el colegio al que pertenecerá el nuevo administrador durante su registro.
    @Get('administrator-registration')
    async findSchoolsForAdministratorRegistration() 
        : Promise<ApiResponse<SchoolForAdministratorRegistrationResponse[]>>{

        // 🚀 Solicitamos al servicio los colegios necesarios para registrar un administrador
        // 👉 El servicio devolverá una lista de: SchoolForAdministratorRegistrationResponse
        // 📌 Cada colegio contendrá únicamente:
        //
        // 🆔 id -> Indentificador único del colegio
        // 🏫 name -> Nombre del colegio.
        //
        // 🔥 Por ejemplo:
        /*
            [
        
                {
                    id: "550e8400-e29b-41d4-a716-446655440000",
                    name : "I.E San Joaquín"          
                },
                {
                    id: "660e8400-e29b-41d4-a716-446655440000",
                    name : "I.E Betel"
                }
            ]
        */
        const schools = await this.service.findSchoolForAdministratorRegistration();

        // 📨 Devolver respuesta
        // 👉 Devolvemos la información utilizando nuestro formato estándar ApiResponse
        return {

            // ✅ success
            // 👉 Indica que la operación terminó correctamente
            success : true,

            // 💬 message
            // 👉 Mensaje descriptivo que podrá recibir el cliente
            message : 'Colegios obtenidos correctamente',

            // 📦 data
            // 👉 Contiene la lista de colegios obtenida desde el servicio
            // 📌 Cada elemento cumple con la estructura definida en: 
            // 👉 SchoolForAdministratorRegistrationResponse
            //
            // 📌 Si no existen colegios registrados:
            // 👉 data contendrá un arreglo vacío [].
            data : schools,
        }

    }


    // 🔍 Obtener un colegio por su identificador
    // 📍 Endpoint: GET /schools/:id
    // 📥 Devuelve el colegio solicitado
    @Get(':id')
    async findOne(
        // 📥 Identificador único (UUID) del colegio
        // 👉 Rechaza identificadores con formato inválido
        @Param('id', ParseUUIDPipe) id: string,
    ) : Promise<ApiResponse<School>>{

        // 🚀 Solicitamos al servicio buscar el colegio
        const school = await this.service.findOne(id);

        // 📨 Devolvemos la respuesta utilizando el formato estándar ApiResponse
        return{
            // ✅ La operación se realizó correctamente
            success : true,
            // 💬 Mensaje descriptivo para el cliente
            message: 'Colegio obtenido correctamente',
            // 📦 Colegio encontrado
            data: school,
        }
    }



}
