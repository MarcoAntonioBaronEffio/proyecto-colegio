import { 
    ConflictException,  // 🚫 Excepción para conflictos (ej: año duplicado)
    Injectable,         // 💉 Decorador que indica que la clase se puede inyectar como dependencia
    NotFoundException,  // ❌ Excepción para cuando no se encuentre un recurso (404)
    BadRequestException, // ⚠️ Excepción para solicitudes inválidas o no permitidas
    InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm'; // 🧩 Permite a Nest inyectar un repositorio TypeOrm
import { QueryFailedError, Repository } from 'typeorm'; // 🗃️ Clase genérica para acceder a métodos CRUD
import { SchoolYear, SchoolYearStatus } from 'src/entities/school-year.entity'; // 🏫 Entidad que representa la tabla 'school_years' 
import { CreateSchoolYearDto } from './dto/create-school-year.dto'; // 🧾 DTO que define la forma esperada de los datos de creación
import { School } from 'src/entities/school.entity';

import { UpdateSchoolYearDto } from './dto/update-school-year.dto';

// 💉 Hace que esta clase pueda ser inyectada en controladores u otros servicios
@Injectable()
export class SchoolYearsService {
    // ⚙️ Constructor donde inyectamos el repositorio de la entidad
    constructor(
        // 🏗️  Inyección del repositorio que maneja la tabla school_years
        @InjectRepository(SchoolYear)
        // 🧩 repo nos da acceso a métodos como find, save, update, etc.
        private readonly repo : Repository<SchoolYear>,
        

         // 🏗️ Inyección del repositorio que maneja la tabla school
        @InjectRepository(School)
        // 🧩 repo de colegio
        private readonly schoolRepo : Repository<School>,
    ){}

    // 🧠 Método para crear un nuevo año escolar
    // 📤 Devuelve el año escolar recién creado
    async create(
        dto: CreateSchoolYearDto,
        // 🏫 Identificador del colegio al que pertenece el usuario autenticado
        // 👉 El controlador normalmente obtendrá este valor desde el JWT
        // 🔹 req.user.schoolId
        schoolId: string
    ) : Promise<SchoolYear>{

        try{

            // 1️⃣ BUSCAR EL COLEGIO DEL USUARIO AUTENTICADO
            // 🔍 Buscamos el colegio usando el schoolId recibido
            // 👉 Esto garantiza que el año escolar será creado dentro del colegio
            const school = await this.schoolRepo.findOne({
                where : {
                    id : schoolId,
                }
            });

            // 🚫 Si el colegio no existe, detenemos el proceso.
            // 👉 Puede ocurrir si el colegio fue eliminado o si el JWT contiene información inválida
            if(!school){
                throw new NotFoundException(
                    `No existe el colegio con id ${schoolId}`,
                );
            }

            // 2️⃣ VALIDAR DUPLICADOS

            // 🔍 Verificamos si ya existe un año escolar con el mismo año dentro del mismo colegio
            // ✅ Permitido:
            // 🔹 Colegio A -> 2026
            // 🔹 Colegio B -> 2026
            // ❌ No permitido:
            // 🔹 Colegio A -> 2026
            // 🔹 Colegio A -> 2026
            const exist = await this.repo.findOne({
                where: {
                    year : dto.year,
                    // 🏫 La validación ahora también considera el colegio
                    school: {
                        id : schoolId
                    },
                },
                // 🔗 Necesario cuando filtramos usando propiedades de relaciones
                /*relations: {
                    school : true,
                },*/
            });

            // 🚫 Si ya existe el mismo año para este colegio, lanzamos un conflicto
            if(exist){
                throw new ConflictException(
                    `El año escolar ${dto.year} ya existe para este colegio`,
                );
            }

            // 3️⃣ CREAR ENTIDAD

            // 🏗️ Creamos una nueva instancia de SchoolYear
            const entity = this.repo.create({
                // 📦 Copiamos la propiedad enviadas por el cliente
                ...dto,
                // 📝 Todo año escolar inicia como PLANIFICADO
                status: SchoolYearStatus.PLANNED,
                // 🏫 Asociamos el colegio encontrado
                // 👉 TypeORM tomará automáticamente el id del colegio y lo almacenará en la FK school_id
                school
            });

            // 4️⃣ GUARDAR EN BASE DE DATOS

            // 💾 Persistimos el registro
            return await this.repo.save(entity);

        }catch (error){

            // 5️⃣ Errores CONTROLADOS

            // 🔁 Si es un error que nosotros mismos lanzamos, lo reenviamos sin modificar
            if(
                error instanceof ConflictException ||
                error instanceof BadRequestException ||
                error instanceof NotFoundException
            ){
                throw error;
            }

            // 6️⃣ ERRORES DE BASE DE DATOS
            
            // ⚠️ Error proveniente de PostgreSQL o TypeORM
            if(error instanceof QueryFailedError){
                throw new BadRequestException(
                    'Error de base de datos al crear el año escolar',
                );
            } 

            // 7️⃣ ERRORES INESPERADOS
            // 💥 Cualquier error no controlado termina en 500
            throw new InternalServerErrorException(
                'Error inesperado al crear el año escolar'
            )
        }
    }


    // 📋 Método para obtener todos los años escolares
    // 🏫 En arquitectura SaaS solamente devolveremos los años escolares pertenecientes al colegio del usuario autenticado
    async findAll(
        // 🏫 Id del colegio obtenido normalmente desde el JWT
        // 👉 Ejemplo: req.user.schoolId
        schoolId : string,
    ) : Promise<SchoolYear[]>{
        try{

            // 1️⃣ VALIDAR QUE EL COLEGIO EXISTA

            // 🔍 Buscamos el colegio asociado al usuario
            // 👉 Esto evita consultar años escolares de un colegio inexistente
            const school = await this.schoolRepo.findOne({
                where: {
                    id: schoolId,
                },
            });

            // 🚫 Si el colegio no existe detenemos el proceso
            // 👉 Puede ocurrir si fue eliminado o si el JWT contiene información inválida
            if(!school){
                throw new NotFoundException(
                    `No existe el colegio con id ${schoolId}`,
                );
            }

            // 2️⃣ OBTENER LOS AÑOS ESCOLARES DEL COLEGIO

            // 🔎 Buscamos únicamente los años escolares pertenecientes al colegio autenticado
            const years = await this.repo.find({

                where : {
                    // 🏫 Filtramos por colegio
                    // 👉 De esta manera un administrador jamás podrá ver los años escolares de otro colegio
                    school: {
                         id : schoolId
                    },
                },
                order:{
                    // ⬆️ Order ascendente: 2024, 2025, 2026
                    year : 'ASC',
                },
            });

            // 3️⃣ DEVOLVER RESULTADOS

            // ✅ Retornamos la lista obtenida
            // 👉 Si no existen registros TypeORM devolverá []
            // 👉 No es necesario lanzar excepción
            return years;

        }catch(error){

            // 4️⃣ ERRORES CONTROLADOS

            // 🔁 Si el error ya fue lanzado por nosotros, simplemente lo reenviamos
            if ( error instanceof NotFoundException) {
                throw error;
            }

            // 5️⃣ ERRORES DE BASE DE DATOS

            // ⚠️ Error proveniente de PostgreSQL o TypeORM
            if(error instanceof QueryFailedError){
                throw new BadRequestException(
                    'Error de base de datos al obtener los años escolares',
                );
            }

            // 6️⃣ ERRORES INESPERADOS
            // 💥 Cualquier otro error termina como 500
            throw new InternalServerErrorException(
                'Error inesperado al obtener los años escolares',
            );
        }
    }










    // ✏️ Actualizar un año escolar del colegio autenticado
    async update(
        id: string,
        dto: UpdateSchoolYearDto,
        schoolId: string
    ): Promise<SchoolYear> {

        // 🔍 Verificamos que el año pertenezca al colegio
        const schoolYear = await this.findOne(id, schoolId);

        // 🔹 Validamos duplicados si se modifica el año
        if (dto.year !== undefined && dto.year !== schoolYear.year) {

            const exists = await this.repo.findOne({
                where: {
                    year: dto.year,
                    school: {
                        id: schoolId
                    }
                }
            });

            if (exists) {
                throw new ConflictException(
                    `El año ${dto.year} ya existe para este colegio`
                );
            }

            schoolYear.year = dto.year;
        }

        // 📅 Actualizamos únicamente los campos recibidos
        if (dto.startsOn !== undefined) {
            schoolYear.startsOn = dto.startsOn;
        }

        if (dto.endsOn !== undefined) {
            schoolYear.endsOn = dto.endsOn;
        }

        // 💾 Guardamos los cambios
        return this.repo.save(schoolYear);
    }


    // 🔍 Obtener un año escolar por su ID y colegio
    async findOne(
        id: string,
        schoolId: string
    ): Promise<SchoolYear> {

        // 🔹 Ambas condiciones deben cumplirse
        const found = await this.repo.findOne({
            where: {
                id,
                school: {
                    id: schoolId
                }
            }
        });

        // 🚫 El año no existe o pertenece a otro colegio
        if (!found) {
            throw new NotFoundException(
                'Año escolar no encontrado'
            );
        }

        return found;
    }

 

    // 🟢 Obtener el año activo del colegio autenticado
    async getActive(
        schoolId: string
    ): Promise<SchoolYear> {

        const active = await this.repo.findOne({
            where: {
                status: SchoolYearStatus.ACTIVE,
                school: {
                    id: schoolId
                }
            }
        });

        if (!active) {
            throw new NotFoundException(
                'No hay año escolar activo.'
            );
        }

        return active;
    }
        
    // ✅ Activar un año escolar
    async setActive(
        id: string,
        schoolId: string
    ): Promise<SchoolYear> {

        // 🔐 Ejecutamos las operaciones dentro de una transacción
        return this.repo.manager.transaction(async manager => {

            // 📦 Repositorio asociado a la transacción
            const repo = manager.getRepository(SchoolYear);

            // 🏫 Colegio del administrador autenticado
            const school = { id: schoolId };

            // 🔍 Buscamos el año que queremos activar
            const toActivate = await repo.findOne({
                where: {
                    id,
                    school
                }
            });

            if (!toActivate) {
                throw new NotFoundException(
                    'Año escolar no encontrado'
                );
            }

            // 🚫 No permitimos activar un año cerrado
            if (toActivate.status === SchoolYearStatus.CLOSED) {
                throw new BadRequestException(
                    'No puedes activar un año cerrado.'
                );
            }

            // 🔹 Si ya está activo, lo devolvemos directamente
            if (toActivate.status === SchoolYearStatus.ACTIVE) {
                return toActivate;
            }

            // 🔍 Buscamos el año activo actual del colegio
            const currentActive = await repo.findOne({
                where: {
                    status: SchoolYearStatus.ACTIVE,
                    school
                }
            });

            // 🔒 Cerramos el año anterior si existe
            if (currentActive) {
                currentActive.status = SchoolYearStatus.CLOSED;

                await repo.save(currentActive);
            }

            // 🟢 Activamos el nuevo año escolar
            toActivate.status = SchoolYearStatus.ACTIVE;

            // 💾 Guardamos los cambios
            return repo.save(toActivate);
        });
    }

     
    // 🔒 Cerrar un año escolar
    async close(
        id: string,
        schoolId: string
    ): Promise<SchoolYear> {

        // 🔍 Verificamos que pertenezca al colegio
        const schoolYear = await this.findOne(id, schoolId);

        // 🔒 Cambiamos su estado
        schoolYear.status = SchoolYearStatus.CLOSED;

        // 💾 Guardamos los cambios
        return this.repo.save(schoolYear);
    }
}
