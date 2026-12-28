// 🔹 Injectable es un decorador propio de NestJS.
// 🔸 Permite que NestJS administre esta clase mediante su sistema de inyección de dependencias.
import { Injectable } from '@nestjs/common';

// 🔹 InjectRepository permite inyectar el repositorio de una entidad.
// 🔸 Se utiliza para acceder a las operaciones que proporciona TypeORM.
import { InjectRepository } from '@nestjs/typeorm';

// 🔹 Repository es una clase genérica proporcionada por TypeORM.
// 🔸 Contiene métodos para interactuar con la base de datos, como find(), findOne(), save(), update(), delete(), entre otros.
import { Repository } from 'typeorm';

// 🔹 Importamos la entidad Administrador.
// 🔸 Representa la estructura de la tabla de administradores, incluyendo sus columnas, relaciones y restricciones.
import { Administrator } from 'src/entities/administrator.entity';

// 🔹 Importamos la interfaz AdministratorListItem.
// 🔸 Define la estructura que tendrá cada administrador en el listado.
// 🔸 Agrupa información de las entidades Administrator, User y School.
// 🔸 Nos permite verificar en tiempo de compilación que la respuesta cumpla con la estructura definida.
import { AdministratorListItem } from './interfaces/administrator-list-item.interface';

// 🔹 @Injectable() indica que esta clase puede participar en el sistema de inyección de dependencias de NestJS.
// 🔹 Al registrarla como provider en AdministratorModule, NestJS podrá crear y administrar sus instancias.
@Injectable()
export class AdministratorService {

    // 🔹 El constructor permite recibir las dependencias que necesita el servicio.
    // 🔸 NestJS se encarga de proporcionarlas automáticamente.
    constructor(

        // 🔹 El constructor (Administrator) indica a NestJS que debe inyectar el repositorio correspondiente a la entidad Administrator.
        // 🔹 Requiere que la entidad esté registrada mediante TypeOrmModule.forFeature([Administrator]) en el módulo.
        @InjectRepository(Administrator)

        // 🔹 private .- Solo puede acceder a esta propiedad dentro de la clase.
        // 🔹 readOnly .- Impide reasignar la propiedad después de su inicialización.
        // 🔹 administratorRepository .- Nombre que damos al repositorio inyectado.
        // 🔹 Repository<Administrator> .- Repositorio tipado para la entidad Administrator.
        private readonly administratorRepository : Repository<Administrator>,

    ){}


    // ==========================================
    // 📋 Listar todos los administradores
    // ==========================================
    //
    // 🔹 Obtiene todos los perfiles de administrador registrados en el sistema.
    // 🔸 Incluye información de su cuenta de usuario y su colegio asignado.
    // 🔸 Ordena los registros desde el más reciente hasta el más antiguo.
    // 🔸 Devuelve únicamente los campos definidos para el listado.
    // 🔸 Si no existen administradores, devuelve un arreglo vacío[].
    //
    // 🔹 async → Indica que el método es asíncrono.
    // 🔹 findAll() → Nombre del método encargado de obtener todos los registros.
    // 🔹 Promise → Representa el resultado futuro de una operación asíncrona.
    // 🔹 AdministratorListItem[] → Arreglo de objetos que cumplen con la interfaz.
    async findAll() : Promise<AdministratorListItem[]>{

        // 🔹 Consultamos todos los perfiles de administrador en la base de datos.
        // 🔸 this.administratorRepository → Accedemos al repositorio inyectado.
        // 🔸 find() → Método de TypeORM que permite obtener múltiples registros.
        // 🔸 await → Espera a que finalice la consulta antes de continuar.
        // 🔸 administrators → Almacena el arreglo de entidades Administrator.
        const administrators = await this.administratorRepository.find({

            // 🔹 relations permite indicar qué relaciones de la entidad queremos cargar junto con los registros principales.
            //
            // 🔹 En nuestro caso seguimos la siguiente relación:
            // 🔸 Administrator → User → School
            relations: {

                // 🔹 Cargamos la cuenta de usuario asociada al administrador.
                // 🔸 Corresponde a la propiedad user de la entidad Administrator.
                // 🔸 Utilizamos un objeto porque también necesitamos cargar una relación perteneciente a la entidad User.
                user: {

                    // 🔹 Cargamos el colegio asociado a la cuenta de usuario.
                    // 🔸 Corresponde a la propiedad school de la entidad User.
                    // 🔸 true indica a TypeORM que debe incluir esta relación.
                    school: true,
                },
            },

            // 🔹 order permite establecer el orden de los registros obtenidos.
            // 🔸 createdAt corresponde a la fecha de creación del perfil de adminitrador.
            //
            // 🔹 DESC → Descendiente (de más reciente al más antiguo).
            // 🔹 ASC  → Ascendente (de más antiguo al más reciente).
            order: {

                createdAt: 'DESC'
            },
        });


        // ==========================================
        // 🔄 Transformar los registros obtenidos
        // ==========================================
        //
        // 🔹 map() es un método propio de los arreglos de JavaScript.
        // 🔸 Recorre cada elemento del arreglo y devuelve un nuevo arreglo con el resultado de transformar cada elemento.
        // 🔸 No modifica por sí mismo el arreglo original.
        //
        // 🔹 administrator → Representa al administrador de la iteración actual.
        // 🔹 AdministratorListItem → Define el tipo de objeto que debe devolver la función en cada iteración.
        //
        // 🔹 Transformación que realizamos:
        // 🔸 Administrator[] → AdministratorListItem[]
        //
        // 🔹 Seleccionamos explícitamente los campos que recibirá el cliente.
        // 🔸 Así evitamos exponer información innecesaria o sensible, como el passwordHash de la cuenta de usuario.
        return administrators.map((administrators) : AdministratorListItem => {

            // 🔹 Obtenemos la cuenta de usuario asociada al administrador.
            // 🔸 Esta información está disponible porque cargamos la relación user en nuestra consulta.
            // 🔸 Guardamos la referencia en una constante para facilitar el acceso a sus propiedades.
            const user = administrators.user;


            // 🔹 Obtenemos el colegio asociado a la cuenta de usuario.
            // 🔸 Esta información está disponible porque cargamos la relación anidada user.school en nuestra consulta.
            // 🔸 Puede contener un objeto School o un valor null.
            const school = user.school;

            // 🔹 Construimos y devolvemos un nuevo objeto por cada adminitrador.
            // 🔸 Su estructura debe cumplir con la interfaz AdministratorListItem.
            return{

                // ==========================================
                // 🆔 Identificadores
                // ==========================================
                //
                // 🔹 Identificador único (UUID) del perfil de administrador.
                // 🔸 Proviene de Administrator.id.
                administratorId: administrators.id,

                // 🔹 Identificador único (UUID) de la cuenta de usuario.
                // 🔸 Proviene de User.id
                userId: user.id,

                // ==========================================
                // 👤 Información del usuario
                // ==========================================
                //
                // 🔹 Nombre de usuario generado automáticamente por el sistema.
                // 🔸 Ejemplo: SJ-994262.
                username: user.username,

                // 🔹 Nombres del administrador.
                firstName: user.firstName,

                // 🔹 Apellidos del administrador.
                lastName: user.lastName,

                // 🔹 Número de teléfono del administrador.
                // 🔸 Si el administrador tiene un teléfono registrado, devolvemos su número.
                // 🔸 Si no tiene un teléfono registrado, devolvemos null.
                // 🔸 El operador ?? nos permite indicar qué valor devolver cuando el dato original es null o undefined.
                //
                // 🔹 null -> Indica que hemos dejado un dato vacío intencionalmente. 
                // 🔸 Ejemplo: Asignamos phone = null porque el usuario no tiene teléfono.
                //
                // 🔹 undefined -> Indica que todavía no se ha definido un valor.
                // 🔸 Puede recibir un valor más adelante o permanecer así indefinidamente.
                // 🔸 Ejemplo: Declaramos la variable phone, pero no le asignamos ningún valor.
                phone: user.phone ?? null,

                // 🔹 Estado actual de la cuenta de usuario.
                // 🔸 Corresponde a uno de los valores del enum UserStatus.
                status: user.status,

                // ==========================================
                // 📄 Información del administrador
                // ==========================================
                //
                // 🔹 Tipo de documento de identidad del administrador.
                // 🔸 Corresponde a uno de los valores del enum DocumentType.
                // 🔸 Ejemplos: DNI, PASSPORT.
                documentType: administrators.documentType,

                // 🔹 Número del documento de identidad del administrador.
                // 🔸 Ejemplo: 45678912.
                documentNumber: administrators.documentNumber,

                // ==========================================
                // 🏫 Información del colegio asignado
                // ==========================================
                //
                // 🔹 Utilizamos un operador ternario para comprobar si el usuario tiene un colegio asociado.
                //
                // 🔹 Estructura del operador ternario:
                // 🔸 condición ? valorSiVerdadero : valorSiFalso
                //
                // ✅ Si existe el colegio, devolvemos un objeto con su ID y nombre.
                // ❌ Si no existe, devolvemos null.
                //
                // 🔹 Esto evita intentar acceder a las propiedades de un colegio inexistente.
                // 🔸 También evitamos enviar todos los datos de la entidad School.
                school: school
                    ? {
                        // 🔹 Identificador único (UUID) del colegio.
                        id: school.id,

                        // 🔹 Nombre del colegio
                        name: school.name,
                }
                :null,

                // ==========================================
                // 📅 Fechas del perfil de administrador
                // ==========================================
                //
                // 🔹 Fecha y hora en que se creó el perfil de administrador.
                // 🔸 Gestionada automáticamente mediante @CreateDateColumn().
                createdAt: administrators.createdAt,

                // 🔹 Fecha y hora de la última actualización del perfil.
                // 🔸 Gestionada automáticamente mediante @UpdateDateColumn().
                updatedAt: administrators.updatedAt,
            };
        });

    }



}
