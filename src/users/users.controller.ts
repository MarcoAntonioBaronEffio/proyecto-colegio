import { Controller, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiResponse } from 'src/common/interfaces/api-response.interface';
import { User } from 'src/entities/users.entity';

// 🔹 @Controller('users')
// Convierte esta clase en un controlador HTTP.
// El prefijo 'users' define la ruta base para los endpoints de este controller.
// 🔹 En este caso: GET /users
@Controller('users')
export class UsersController {

    // 🔹 Inyectamos el servicio de usuarios.
    // Nest crea una instancia de UsersService y la coloca en la propiedad privada "users".
    constructor (private users: UsersService){}

    // GET /users -> Listar todos los usuarios
    // 🔹 Tipamos el retorno con el contrato ApiResponse<User[]>
    @Get()
    async findAll() : Promise<ApiResponse<User[]>>{
    
        // 🔹 Pedimos al servicio que nos traiga todos los usuarios.
        // 👉 En UsersService cargamos explícitamente la relación "role" mediante relations.
        const data = await this.users.findAll();

        // ✅ Respuesta estándar exitosa
        return{
            success : true,
            message : 'Listado de usuarios',
            data,
        };
    }

    // 🧠 ¿Qué pasa si hay un error en el servicio?
    // 👉 Si UsersService lanza una excepción, NestJS la transforma automáticamente
    //    en una respuesta HTTP con el código correspondiente.
    //
    // 🔥 Ejemplo:
    // throw new ConflictException('El username ya existe');
    //
    // Nest lo transforma automáticamente en una respuesta así:
    //{
    // "statusCode": 409,
    // "message": "El username ya existe",
    // "error": "Conflict"
    //}
    
}