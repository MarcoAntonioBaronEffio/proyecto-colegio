import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { School, SchoolStatus } from 'src/entities/school.entity';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateSchoolDto } from './dto/create-school.dto';
import { SchoolForAdministratorRegistrationResponse } from './response/school-for-administrator-registration.response';
import { SchoolListItem } from './interfaces/school-list-item.interface';

// 🧩 Declaramos el servicio de School
// 👉 Aqui se implementa toda la lógica de negocio relacionada con los colegios
// 👉 También se realizan validaciones y operaciones sobre la base de datos
@Injectable()
export class SchoolService {

    // 🏗️ Inyectamos el repositorio de la entidad School
    // 👉 El repositorio es el encargado de comunicarse con la base de datos
    // 👉 Permite realizar operaciones CRUD (Crear, Consultar, Actualizar y Eliminar) sobre la tabla schools mediante TypeORM
    constructor(
 
        // 🏫 @InjectRepository(School) (Busca e inyecta el repositorio asociado a la entidad School)
        // 👉 Le indica a Nest qué repositorio debe buscar e inyectar
        // 👉 En este caso, solicitamos el repositorio asociado a la entidad School
        @InjectRepository(School)

        // 🎁 Repository<School> (Recibe ese repositorio y lo guarda en "repo" para poder usarlo dentro del servicio)
        // 👉 Representa el repositorio de TypeORM asociado a la entidad School
        // 👉 Como School representa la tabla de colegios, este repositorio nos permitirá consultar, crear, actualizar o eliminar sus registros
        private readonly repo: Repository<School>

        // 🔹 Un repositorio es el objeto que usamos para interactuar con los registros de una entidad en la base de datos
        // 🔹 El repositorio funciona como una especie de intermediario entre nuestro servicio y la tabla
        // 👉 En este caso : Repository<School> está asociado a la entidad School y y nos proporciona métodos ya preparados como:
        // 🔹 repo.find(), repo.findOne(), repo.save(), repo.update(), repo.delete()
        // 👉 Puedes verlo de esta forma: 
        // ✅ Entidad School -> 🎁 Repository<School> -> 🗄️ Base de datos 
    ){}

    // 🏫 Crear un nuevo colegio
    // 🔹 Recibe los datos previamente validados mediante CreateSchoolDto
    // 🔹 Retorna el colegio registrado en la base de datos
    async create(
        dto: CreateSchoolDto,
    ) : Promise<School>{

        try{

            // ============================================================
            // 🔍 Validar nombre único
            // ============================================================
            // 
            // 🔹 Buscamos si existe un colegio con el mismo nombre.
            // 👉 Antes de registrar un colegio, verificamos que no exista otro con el mismo nombre
            // 👉 Esto evita registrar colegios con nombres repetidos
            //
            // ⭐️ await
            // 👉 Espera a que termine la consulta en PostgreSQL antes de continuar ejecutando el código
            //
            // ⭐️ this.repo:
            // 👉 Es el repositorio de la entidad School
            // 👉 Nos permite consultar los colegios registrados en la base de datos
            //
            // ⭐️ findOne()
            // 👉 Busca un solo colegio que cumpla la condición
            // 👉 Si encuentra uno, devuelve la entidad School
            // 👉 Si no encuentra ninguno, devuelve null
            //
            // ⭐️ where:
            // 👉 Establece la condición que debe cumplir la búsqueda
            //
            // ⭐️ name: dto.name
            // 👉 name (izquierda) : propiedad de la entidad School
            // 👉 dto.name (derecha) : nombre recibido desde el cliente
            // 👉 Busca un colegio cuyo nombre coincida con dto.name
            //
            // ⭐️ existingByName
            // 👉 Variable donde guardamos el resultado de la consulta
            // 👉 Si contiene un colegio, significa que el nombre ya existe
            // 👉 Si contiene null, significa que no encontramos un colegio registrado con ese nombre
            const existingByName = await this.repo.findOne({
                where: {
                    name : dto.name
                },
            });

            // 🔹 Si encontramos una coincidencia, interrumpimos el registro
            // 👉 ConflictException devuelve un error HTTP 409
            // 🚫 Evitamos registrar dos colegios con el mismo nombre
            if(existingByName){
                throw new ConflictException(
                    `Ya existe un colegio llamado ${dto.name}`,
                );
            }

            // ============================================================
            // 3️⃣ Validar RUC único
            // ============================================================
            //
            // 🔹 El RUC es opcional, por lo que únicamente realizamos la consulta cuando el cliente proporciona este dato.
            if(dto.ruc){

                // 🔹 Buscamos un colegio con el mismo RUC.
                const existingByRuc = await this.repo.findOne({
                    where:{
                        ruc: dto.ruc,
                    },
                });

                // 🚫 Evitamos registrar dos colegios con el mismo RUC.
                if(existingByRuc){
                    throw new ConflictException( 
                        `El RUC ${dto.ruc} ya está registrado`,
                    );
                }
            }

            // ============================================================
            // 🏗️ Crear la entidad School
            // ============================================================
            //
            // 👉 Después de validar los datos que envió el cliente, preparamos el nuevo colegio para registrarlo
            //
            // ⭐️ this.repo.create():
            // 👉 Es un método del repositorio de TypeORM
            // 👉 Crea una nueva instancia de la entidad School
            // 👉 Coloca los datos recibidos dentro de esa instancia
            // 👉 IMPORTANTE: Solo crea el objeto en memoria
            // 👉 Todavía NO guarda nada en PostgreSQL
            //
            // ⭐️ ...dto (Spread Operator):
            // 👉 Los tres puntos (...) se llaman operador spread
            // 👉 Permiten copiar las propiedades del DTO al objeto
            // 👉 Por ejemplo, si dto contiene name, ruc y address, esas propiedades se utilizarán para crear la entidad.
            //
            // ⭐️ const school:
            // 👉 Variable que contiene la nueva instancia de School
            // 👉 Podemos asignarle o modificarle propiedades antes de guardarla en la base de datos
            const school = this.repo.create({
                // 📦 Copiamos las propiedades del DTO
                // 👉 Inicializamos la entidad con los datos del cliente
                ...dto,
            });

            // ============================================================
            // ⚙️ Configurar el estado inicial del colegio
            // ============================================================
            //  
            // 🔹 Todo colegio comenzará en la etapa de implementación (SETUP)
            // 👉 Podemos configurar usuarios, grados y aulas, y capacitar al personal
            // 👉 Este tiempo NO consume el mes gratuito
            //
            // ⭐️ school.status
            // 👉 Es la propiedad status de la entidad School
            // 👉 Indica el estado actual del colegio dentro del SaaS
            //
            // ⭐️ SchoolStatus.SETUP
            // 👉 Es un valor del enum SchoolStatus
            // 👉 SETUP significa que el colegio está en implementación
            // 👉 Cuando esté listo, SYSTEM_ADMINISTRATOR activará el TRIAL
            school.status = SchoolStatus.SETUP;

            // 📅 INICIO DE LA PRUEBA GRATUITA
            // 👉 Todavía no activamos la prueba, por eso no existe fecha de inicio
            // 👉 La estableceremos desde startTrial() (lo implementaremos después)
            school.trialStartedAt = null;

            // 📅 VENCIMIENTO DE LA PRUEBA O SUSCRIPCIÓN
            // 👉 En SETUP no existe un vencimiento de prueba gratuita
            // 👉 Solo cuando activemos TRIAL calcularemos 1 mes de uso real
            school.subscriptionExpiresAt = null;

            // ⌛️ FIN DEL PERIODO DE GRACIA
            // 👉 Todavía no existe una mensualidad pendiente ni periodo de gracia
            school.gracePeriodEndsAt = null;

            // ============================================================
            // 🏷️ Generar prefijo único para los usuarios
            // ============================================================
            //
            // 🔹 Generamos automáticamente un prefijo utilizando el nombre de la institución educativa.
            // 👉 usernamePrefix es obligatorio y único en la entidad School
            // 👉 El frontend envía el nombre del colegio; NestJS genera el prefijo
            // 👉 Ejemplos: San Joaquin -> SJ; Javier Heraud -> JH
            // 👉 Si SJ está ocupado, intentamos SJ1, SJ2, etc
            // 👉 Esto prepara los usernames: SJ-213132 , JH-621902, etc
            school.usernamePrefix = await this.generateUniqueUserNamePrefix(dto.name);

            // ============================================================
            // 💾 Guardar el colegio en la base de datos
            // ============================================================
            //
            // 👉 save() ejecuta el INSERT si la entidad es nueva
            // 👉 Si la entidad ya existiera (con un uid válido), realizaría un UPDATE
            // 👉 Retornamos el colegio registrado con su UUID y fechas de creación y actualización generadas automáticamente.
            // 👉 Utilizamos return await para que cualquier error durante el guardado pueda ser capturado por nuestro catch.
            return await this.repo.save(
                // 🏫 Colegio creado previamente con los datos del DTO
                // 👉 Será almacenado como un nuevo registro en la tabla schools
                school
            );

        }catch(error){

                // =========================================================
                // ⚠️ ERRORES DE NEGOCIO (NUESTRAS PROPIAS VALIDACIONES)
                // =========================================================
                
                // 👉 Cuando ejecutamos el código dentro del try, nosotros mismos podemos lanzar excepciones si alguna validación no se cumple
                // 👉 Por ejemplo, si el nombre del colegio ya existe, podemos lanzar:
                //    throw new ConflictException('El nombre del colegio ya existe');
                // 👉 Al lanzar esa excepción dentro del try, la ejecución se detiene inmediatamente y el error llega a este catch
            if(
                error instanceof ConflictException ||
                error instanceof BadRequestException
            ){

                // 👉 instanceof nos permite comprobar de qué tipo es el error que acabamos de recibir
                // 🔹 ConflictException representa un error HTTP 409. Ejemplo: El colegio ya existe
                // 🔹 BadRequestException representa un error 400. Ejemplo: Se enviaron datos incorrectos
                // 👉 Si el error es alguno de estos dos tipos, significa que es una excepción que ya conocemos y que tiene un mensaje adecuado para el cliente
                // 👉 Por eso volvemos a lanzar exactamente el mismo error, para conservar su código HTTP y su mensaje original
                // 👉 NestJS se encargará de convertir esta excepción en una respuesta HTTP que recibirá nuestra app Android
                
                throw error;
            }

            // =========================================================
            // 🗄️ 2. ERRORES DE BASE DE DATOS
            // =========================================================

            // 👉 No todos los errores ocurren en nuestras validaciones
            // 👉 También pueden ocurrir cuando TypeORM intenta ejecutar una consulta SQL en PostgreSQL
            // 👉 Por ejemplo, cuando ejecutamos: await this.schoolRepository.save(school);
            // 👉 Si PostgreSQL rechaza la operación, TypeORM puede lanzar una excepción del tipo QueryFailedError

            // 👉 Capturamos errores provenientes de PostgreSQL y TypeORM
            if(error instanceof QueryFailedError){
                
                // =========================================================
                // ⭐️ OBTENEMOS EL CÓDIGO DEL ERROR DE POSTGRESQL
                // =========================================================

                // 👉 QueryFailedError es un error de TypeORM
                // 👉 Dentro de este error existe una propiedad llamada driverError, que contiene el error original proporcionado por el controlador de PostgreSQL
                // 👉 PostgreSQL utiliza códigos para identificar los diferentes tipos de errores que pueden ocurrir
                // 👉 Por ejemplo:
                // 🔹 23505 -> Se intentó guardar un dato duplicado en una columna con restricción UNIQUE 
                // 🔹 23502 -> Se intentó guardar un valor NULL en una columna que no permite NULL
                // 🔹 23503 -> Se infringió una restricción de clave foránea
                // 👉 Aquí obtenemos el código del error original
                // 🔹 "as {code? string}" le indica a TypeScript que esperamos un objeto llamado code, de tipo string
                // 🔹 El signo "?" después de code significa que esa propiedad ees opcional: puede existir o no
                // 🔹 El operador ?. permite acceder a code de forma segura si driverError es null o undefined
                const postgresCode = (error.driverError as { code?: string })?.code;

                // =========================================================
                // ⚠️ ERROR 23505: DATOS DUPLICADOS
                // =========================================================

                // 👉 Comprobamos si PostgreSQL nos está indicando que se intentó guardar un dato que ya existe
                if(postgresCode === '23505'){

                    // 👉 Si intentamos registrar dos colegios con el mismo RUC, PostgreSQL rechazará el duplicado y devolverá el error 23505.
                    // 👉 Esto también puede ocurrir cuando dos personas intentan registrar simultáneamente colegios con el mismo dato único
                    // 👉 En lugar de enviar al cliente el error técnico de PostgreSQL, nosotros lo convertimos en un excepción más clara y fácil de entender
                    throw new ConflictException(
                        'Ya existe un colegio con alguno de los datos únicos enviados'
                    );

                }

                // =========================================================
                // ❌ OTROS ERRORES DE BASE DE DATOS
                // =========================================================
                
                // 👉 Si llegamos hasta aquí, significa que sí ocurrió un QueryFailedError, pero su código no fue 23505
                // 👉 Es decir, ocurrió otro tipo de error al ejecutar una consulta en PostgreSQL
                // 👉 Como no estamos manejando específicamente ese error, devolvemos una respuesta HTTP 500
                // 👉 No enviamos al cliente los detalles técnicos de PostgreSQL porque podrían revelar información interna de nuestra base de datos
                throw new InternalServerErrorException(
                    'Error de base de datos al crear el colegio',
                );
            }

            // =========================================================
            // 💥  ERRORES INESPERADOS
            // =========================================================

            // 👉 Si llegamos hasta aquí, significa que el error:
            // 🔹 No es un ConflictException
            // 🔹 No es un BadRequestException
            // 🔹 No es un QueryFailedError
            //
            // 👉 Por lo tanto, ocurrió un error que no hemos comtemplado en las condiciones anteriores
            // 🔹 Por ejemplo:
            // 🔹 Intentar acceder a una propiedad de un objeto undefined
            // 🔹 Un error dentro de nuestro generador de prefijos
            // 🔹 Un error de programación en nuestro SchoolService
            // 👉 Para evitar enviar información técnica al cleinte, devolvemos un mensaje genérico con código HTTP 500
            throw new InternalServerErrorException(
                'Error inesperado al crear el colegio'
            );
        }
    }


    // =========================================================
    // 📋 Obtener todos los colegios registrados
    // =========================================================
    //
    // 🔹 Obtiene todos los colegios registrados en PostgreSQL.
    // 🔸 Los ordena desde el más reciente hasta el más antiguo.
    // 🔸 Devuelve únicamente las propiedades definidas en SchoolListItem.
    //
    // 🔹 Promise<SchoolListItem[]>
    // 🔸 Representa una promesa que, al resolverse correctamente, contendrá un arreglo de objetos de tipo SchoolListItem.
    async findAll() : Promise<SchoolListItem[]>{

  
        // 👉 Utilizamos try para ejecutar la consulta a PostgreSQL y controlar los posibles errores
        // 👉 Si ocurre un error durante la consulta, la ejecución pasará al bloque catch
        try{

            // =====================================================
            // 🔍 1. Consultar todos los colegios
            // =====================================================
            
            // 👉 this.repo representa el repositorio de nuestra entidad School en TypeORM
            // 👉 El método find() permite recuperar múltiples registros de la base de datos.
            // 👉 Devuelve un arreglo con los registros encontrados.
            // 👉 Si no existen coincidencias, devuelve un arreglo vacío [].
            // 
            // 👉 A diferencia de findOne(), que devuelve un único registro o null si no encuentra ninguna coincidencia.
            // 👉 Como NO estamos utilizando la propiedad where, TypeORM recuperará todos los colegios
            // 👉 También utilizamos la propiedad order para establecer el orden de los resultados
            const schools = await this.repo.find({

                // =============================================
                // 📅 ORDENAR POR FECHA DE CREACIÓN
                // =============================================

                // 👉 order indica cómo queremos ordenar los registros obtenidos
                // 👉 createdAt es la propiedad de nuestra entidad School que almacena la fecha y hora de creación del colegio
                // 👉 DESC significa DESCENDENTE
                // 🔹 Para fechas, significa: Del colegio más reciente al más antiguo
                // 👉 Ejemplo:
                // 🔹 15/11/2026 -> Javier Heraud
                // 🔹 12/11/2026 -> San Juan
                // 🔹 10/11/2026 -> San Joaquín
                //
                // 👉 Si utilizáramos ASC (ASCENDENTE), el orden sería el contrario: Del colegio más antiguo al más reciente.
                order: {
                    createdAt: 'DESC',
                },
            });

            // =================================================
            // 🔄 2. Transformar la lista de colegios
            // =================================================

            // 🔹 Utilizamos map() para recorrer el arreglo de colegios.
            // 🔸 Por cada colegio construimos un nuevo objeto.
            // 🔸 Este objeto tendrá la estructura definida en SchoolListItem.
            // 🔸 map() genera un nuevo arreglo sin modificar el original.
            //
            // 🔹 school representa el colegio que estamos recorriendo.
            // 🔹 SchoolListItem indica el tipo de objeto que debemos devolver en cada recorrido.
            return schools.map((school) : SchoolListItem => ({

                // =============================================
                // 🆔 Identificación
                // =============================================

                // 🔹 Identificador único del colegio.
                id: school.id,

                // 🔹 Nombre oficial del colegio.
                name: school.name,

                // 🔹 Número de RUC del colegio.
                // 🔸 Si es null o undefined, devolvemos null.
                // 🔸 Si contiene un valor, lo conservamos.
                ruc: school.ruc ?? null,

                // =============================================
                // 📞 Información de contacto
                // =============================================

                // 🔹 Dirección física del colegio.
                address: school.address ?? null,

                // 🔹 Número de teléfono institucional
                phone: school.phone ?? null,

                // 🔹 Correo electrónico institucional
                email: school.email ?? null,

                // 🔹 Nombre del director del colegio.
                directorName: school.directorName ?? null,

                // =============================================
                // 🖼️ Identidad visual
                // =============================================
                
                // 🔹 URL del logotipo institucional.
                logoUrl: school.logoUrl ?? null,

                // =============================================
                // 🌎 Ubicación geográfica
                // =============================================

                // 🔹 Departamento donde se ubica el colegio
                department: school.department ?? null,

                // 🔹 Provincia donde se ubica el colegio.
                province: school.province ?? null,

                // 🔹 Distrito donde se ubica el colegio.
                district: school.district ?? null,

                // =============================================
                // 🎓 Configuración académica
                // =============================================

                // 🔹 Tipo de institución educativa.
                institutionType: school.institutionType,

                // 🔹 Niveles educativos que ofrece el colegio.
                levelsOffered: school.levelsOffered,

                // =============================================
                // 🚦 Estado del colegio
                // =============================================

                // 🔹 Estado actual del colegio dentro del SaaS
                status: school.status,

                // =============================================
                // 🕒 Auditoria
                // =============================================

                // 🔹 Fecha de creación del registro.
                createdAt: school.createdAt,

                // 🔹 Fecha de la última actualización
                updatedAt: school.updatedAt,

            }));

        }catch(error){

            // =================================================
            // 🗄️ 4. IDENTIFICAR ERRORES DE CONSULTA SQL
            // =================================================

            // 👉 Este bloque se ejecutará si ocurre un error durante la ejecución del try.

            // 👉 Primero comprobamos si el error es una instancia de QueryFailedError.

            // 👉 QueryFailedError es una excepción de TypeORM que representa un fallo al ejecutar una consulta contra la base de datos.

            // 👉 Por ejemplo:
            //
            // 🔹 Intentar consultar una columna inexistente.
            // 🔹 Intentar consultar una tabla inexistente.
            // 🔹 Ejecutar una consulta SQL incorrecta.
            //
            // 👉 IMPORTANTE: No todos los errores relacionados con PostgreSQL son necesariamente QueryFailedError. 
            // 👉 Los errores de conexión, por ejemplo, podrían llegar como otro tipo de excepción.
            if(error instanceof QueryFailedError){

                // 👉 Si el error proviene de una consulta SQL, devolvemos una excepción HTTP 500. 
                // 👉 HTTP 500 significa que ocurrió un problema interno en el servidor. 
                // 👉 No enviamos detalles técnicos de PostgreSQL al cliente para evitar revelar información sobre nuestra base de datos. 
                // 👉 NOTA: Usamos InternalServerErrorException (500) porque el fallo es interno del servidor.

                throw new InternalServerErrorException(
                    'Error de base de datos al obtener los colegios',
                );
            }

            // =================================================
            // 💥 5. MANEJAR OTROS ERRORES INESPERADOS
            // =================================================

            // 👉 Si llegamos hasta aquí, significa que ocurrió un error que NO fue identificado como QueryFailedError.

            // 👉 Por ejemplo:
            //
            // 🔹 Un error inesperado de programación.
            // 🔹 Un problema de conexión no representado mediante QueryFailedError.
            // 🔹 Otro error no contemplado.

            // 👉 Como no conocemos específicamente su causa, devolvemos una excepción HTTP 500.        
            // 👉 De esta manera evitamos enviar detalles internos del backend a nuestra aplicación.

            throw new InternalServerErrorException(
                'Error inesperado al obtener los colegios',
            );

        }
    }


    // =========================================================
    // ⭐️ GENERAR PREFIJO BASE DEL USERNAME DE UN COLEGIO
    // =========================================================

    // 👉 Este método recibe el nombre de un colegio y genera un prefijo de exactamente 2 caracteres
    // 🔹 Ejemplos:
    // 🔹 "I.E. San Joaquín" -> "SJ"
    // 🔹 "Colegio Javier Heraud" -> "JH"
    // 👉 IMPORTANTE:
    // 🔹 Este método NO genera el username completo del usuario
    // 🔹 Prefijo del colegio: SJ
    // 🔹 Username del usuario: SJ-213132
    // 👉 Tampoco verifica si el prefijo ya existe en otro colegio
    //    Esa validación se realizará en otro método
    // 👉 Utilizamos private porque este método es de uso interno del SchoolService. No necesitamos llamarlo desde un controlador u otro servicio
    private generateBaseUserNamePrefix(schoolName : string) : string {

        // =====================================================
        // 🔤 1.- NORMALIZAR EL NOMBRE DEL COLEGIO
        // =====================================================

        // 👉 Antes de obtener las iniciales, necesitamos limpiar el nombre del colegio para trabajar con nu formato
        //   uniforme, sin tildes y en mayúsculas
        //
        // 👉 Supongamos que recibimos: schoolName = "Institución Educativa San Joaquín"
        const normalized = schoolName

            // 👉 normalize('NFD') separa las letras de sus tildes y otros signos diacríticos
            // 🔹 Por ejemplo, la letra 'ó' se decompone en:
            // "o" + tilde
            // 🔹 IMPORTANTE: Este módulo todavia no elimina las tildes. Solamente las separa de las letras
        .normalize('NFD')

            // 👉 Ahora si eliminamos las tildes y otros signos diacríticos que fueron separados anteriormente
            // 🔹 /[\u0300-\u036f]/g => Esta expresión regular busca caracteres Unicode utilizados como marcas diacríticas
            // 👉 Los reemplazamos por un texto vacío (''), lo que significa que serán eliminados
            // 🔹 "Institución" -> "Institución"
            // 🔹 "Joaquín"     -> "Joaquín"
            // 🔹 "Peña"        -> "Peña"
            //
            // 👉 La letra ñ también pierde su virgulilla, convirtiéndose en n
        .replace(/[\u0300-\u036f]/g, '')

        // 👉 Finalmente, convertimos todo el nombre a letras mayúsculas
        // 🔹 "Institución Educativa San Joaquin" Se convierte en: "INSTITUCIÓN EDUCATIVA SAN JOAQUIN"
        .toUpperCase();

        // =====================================================
        // 🧹 DEFINIR LAS PALABRAS QUE DEBEMOS INGONAR
        // =====================================================

        // 👉 Muchos colegios tienen nombres que comienzan con palabras como "Colegio", "Institución Educativa"
        //   o abreviaturas como "I.E" e "I.E.P."
        // 👉 Estas palabras no nos interesan para generar el prefijo, porque son demasiado comunes
        // 🔹 Por ejemplo: "Institución Educativa San Joaquin"
        // 👉 Si tomamos las primeras dos palabras sin limpiarlas, obtendriamos "IE"}
        // 👉 Creamos un Set con todas las palabras que deseamos ignorar
        // 👉 Un Set es una colección de valores únicos que nos permite comprobar fácilmente si una palabra existe dentro de ella mediante el método has()
        const ignoredWords = new Set([
            'I',
            'E',
            'P',
            'IE',
            'IEP',
            'COLEGIO',
            'INSTITUCION',
            'EDUCATIVA',
            'DE',
            'DEL',
            'LA',
            'EL'
        ]);

        // 👉 Ejemplos:
        // ignoreWords.has('COLEGIO') -> true
        // ignoreWords.has('SAN')     -> false
        // ignoreWords.has('JOAQUIN') -> false

        // =====================================================
        // ✂️ 3. SEPARAR EL NOMBRE Y FILTRAR LAS PALABRAS
        // =====================================================
    
        // 👉 En este momento tenemos el nombre normalizado: "INSTITUCION EDUCATIVA SAN JOAQUIN"
        const words = normalized

        // 👉 split() divide un texto en un arreglo de palabras.
        //
        // 👉 Utilizamos esta expresión regular: /[^A-Z0-9]+/ 
        // 👉 [^A-Z0-9] significa cualquier carácter que NO sea una letra de la A a la Z ni un número del 0 al 9.
        //
        // 👉 El símbolo + significa uno o más caracteres consecutivos que cumplan esa condición. 
        // 👉 Por lo tanto, utilizamos los espacios, puntos, guiones y otros símbolos como separadores.
        //
        // 🔹 Ejemplo 1: "INSTITUCION EDUCATIVA SAN JOAQUIN" 
        //    Resultado: ['INSTITUCION', 'EDUCATIVA', 'SAN', 'JOAQUIN']
        //
        // 🔹 Ejemplo 2: "I.E. SAN JOAQUIN" 
        //    Resultado: ['I', 'E', 'SAN', 'JOAQUIN']
        .split(/[^A-Z0-9]+/)

        // 👉 filter() recorre cada palabra del arreglo y conserva únicamente las que cumplen las dos condiciones siguientes
        .filter((word) => 

            // 👉 CONDICIÓN 1:
            // 🔹 La palabra debe tener al menos un carácter
            // 🔹 Esto evita conservar textos vacíos ('') que pueden aparecer al utilizar split()
            word.length > 0 &&

            // 👉 CONDICIÓN 2:
            // 🔹 La palabra NO debe existir dentro del Set ignoreWords
            // 👉 El operador ! significa negación
            // 🔹 ignoreWords.has('INSTITUCION') -> true
            // 🔹 !true                          -> false
            // 🔹 Por lo tanto, "INSTITUCION" se elimina
            !ignoredWords.has(word)
        );

        // 👉 Después de aplicar split() y filter(), nuestro arreglo queda de la siguiente manera:
        // 🔹 words = [ 'SAN' , 'JOAQUIN' ]
        // 👉 Ya eliminamos todas las palabras genéricas. Ahora si podemos obtener las iniciales

        // =====================================================
        // 🚫 4. VALIDAR QUE EXISTAN PALABRAS DISPONIBLES
        // =====================================================

        // 👉 Puede ocurrir que, después de eliminar las palabras genéricas, el arreglo quede completamente vacío
        // 👉 Por ejemplo, si alguien registra un colegio con el siguiente nombre: "Institución Educativa"
        // 👉 Ambas palabras están dentro de ignoredWords. words = []
        if (words.length === 0){

            // 👉 No podemos generar un prefijo porque no tenemos ninguna palabra disponible
            // 👉 Por eso detenemos la ejecución y lanzamos una excepción HTTP 400 (Bad Request)
            // 👉 Esta excepción será capturada por el catch del método que está registrando el colegio
            throw new BadRequestException(
                'El nombre del colegio no permite generar un prefijo',
            );
        }


        // =====================================================
        // 🔠 5. GENERAR Y DEVOLVER EL PREFIJO
        // =====================================================

        // 👉 Tenemos dos posibles situaciones:
        // 🔹 CASO 1: El colegio tiene dos o más palabras
        // 🔹 CASO 2: El colegio tiene una sola palabra
        return words.length >= 2

            // =====================================================
            // ✅ CASO 1: TENEMOS DOS O MÁS PALABRAS
            // =====================================================

            // 👉 Obtenemos la primera letra de las dos primeras palabras del arreglo
            //
            // 🔹 words = [ 'SAN', 'JOAQUIN' ]
            //
            // 🔹 words[0] -> 'SAN'
            // 🔹 words[0][0] -> 'S'
            //
            // 🔹 words[1] -> 'JOAQUIN'
            // 🔹 words[1][0] -> 'J'
            //
            // 👉 Finalmente, concatenamos las dos letras utilizando un template literal
            // 🔹 Resultado: "SJ"
            ? `${words[0][0]}${words[1][0]}`

            // =====================================================
            // ✅ CASO 2: TENEMOS UNA SOLA PALABRA
            // =====================================================

            // 👉 Ejemplo: 
            // 🔹 "Colegio Trilce"
            // 🔹 words = ['TRILCE']
            : words[0]

                // 👉 slice( 0,2 ) obtiene los primeros dos caracteres de la palabra
                // 🔹 'TRILCE'.slice( 0,2 ) -> 'TR'
                // 👉 El índice 0 indica dónde comenzamos. 
                // 👉 El índice 2 indica dónde terminamos, sin incluir ese último índice
                .slice( 0 , 2 )

                // 👉 padEnd (2, 'X') garantiza que el prefijo tenga como mínimo dos caracteres
                // 👉 Si el nombre solamente tiene una letra, completamos el carácter faltante con X
                // 🔹 'A'.padEnd( 2 , 'X' ) -> 'AX'
                // 👉 Si ya tiene dos caracteres, no modifica el resultado
                // 🔹 'TR'.padEnd( 2, 'X') -> 'TR'
                .padEnd( 2, 'X' );
    }


    // =========================================================
    // ⭐️ GENERAR PREFIJO ÚNICO
    // =========================================================

    // 👉 Este método se encarga de generar un prefijo que todavía no esté registrado en nuestra base de datos
    // 👉 Primero obtiene el prefijo base del nombre del colegio utilizando nuestro método generateBaseUsernamePrefix()
    // 👉 Después consulta PostgreSQL para comprobar si ese prefijo ya pertenece a otro colegio
    // 👉 Si el prefijo está ocupado, agrega un número al final hasta encontrar uno disponible
    // 🔹 Ejemplo: Colegio San Joaquin -> SJ | Colegio San Juan -> SJ1 | Colegio San José -> SJ2
    // ⭐️ IMPORTANTE: Este método solamente busca un prefijo disponible. No registra el colegio en la base de datos
    // 👉 Utilizamos async porque realizaremos consultas a PostgreSQL mediante TypeORM
    // 👉 Promise<string> significa que el método devuelve una promesa que, si se resuelve correctamente, contendrá un texto (el prefijo generado)
    private async generateUniqueUserNamePrefix ( schoolName : string ) : Promise <string> {

        // 🔠 1. OBTENER EL PREFIJO BASE DEL COLEGIO

        // 👉 Llamamos al método que desarrollamos anteriormente
        // 👉 Este método recibe el nombre del colegio, elimina las palabras genéricas y obtiene las iniciales correspondientes
        //
        // 🔹 Ejemplo: schoolName = "Institución Educativa San Joaquin"
        // 🔹 generateBaseUserNamePrefix(schoolName) -> "SJ"
        // 👉 Guardamos el resultado en la constante basePrefix
        const basePrefix = this.generateBaseUserNamePrefix(schoolName);

        // 🔁 2. BUSCAR UN PREFIJO DISPONIBLE

        // 👉 Utilizamos un bucle for porque posiblemente necesitamos realizar varias consultas a PostgreSQL hasta encontrar un 
        //   prefijo que no esté registrado
        // 👉 La variable suffix representa el número que agregaremos al final del prefijo cuando esté ocupado
        // 👉 Comenzamos con suffix = 0 porque primero queremos comprobar el prefijo original, sin ningún número
        // 👉 El bucle puede ejecutarse con valores desde suffix = 0 hasta suffix = 9999, inclusive
        // 👉 Esto significa que tenems 10 000 candidatos: SJ | SJ1 | SJ2 | ... | SJ9999
        for (let suffix = 0 ; suffix <= 9999; suffix ++) {


            // =================================================
            // 🔖 3. CONSTRUIR EL PREFIJO CANDIDATO
            // =================================================

            // 👉 En cada vuelta del bucle construimos un prefijo que posteriormente buscaremos en PostgreSQL
            // 👉 Utilizamos un operador ternario: condición ? valorSiVerdadero : valorSiFalse;
            // 👉 Si suffix es igual a 0: utilizamos el prefijo original sin números
            // 👉 Su suffix es diferente de 0: contatenamos el prefijo con el número actual
            // 🔹 Ejemplos: basePrefix = "SJ"
            // 🔹 suffix = 0 -> candidato = "SJ"
            // 🔹 suffix = 1 -> candidato = "SJ1"
            // 🔹 suffix = 2 -> candidato = "SJ2"
            // 🔹 suffix = 3 -> candidato = "SJ3"
            
            const candidate = suffix === 0
            ? basePrefix 
            : `${basePrefix}${suffix}`;

            // =================================================
            // 🗄️ 4. CONSULTAR SI EL PREFIJO YA EXISTE
            // =================================================

            // 👉 Ahora necesitamos comprobar si algún colegio ya tiene registrado este prefijo
            // 👉 this.repo representa el repositorio de nuestra entidad School en TypeORM
            // 👉 findOne() busca un registro que cumpla con la condición que nosotros indiquemos
            // 👉 En este caso, buscamos un colegio cuyo usernamePrefix sea igual a candidate
            // 👉 Ejemplo:
            // 🔹 candidate = "SJ"
            // 🔹 TypeORM realiza una consulta equivalente a: SELECT * FROM schools WHERE usernamePrefiz = 'SJ' LIMIT 1;
            // 👉 El nombre real de la tabla y la columna en SQL depende de nuestra configuración de entidades y nombres en TypeORM
            // 👉 Utilizamos await porque necesitamos esperar el resultado de la consulta a PostgreSQL antes de continuar con el siguiente paso
            const existingSchool = await this.repo.findOne({

                where: { usernamePrefix : candidate},

            });

            // =================================================
            // ✅ 5. COMPROBAR SI EL PERFIJO ESTÁ DISPONIBLE
            // =================================================

            // 👉 findOne() puede devolver dos resultados
            // 
            // 🔹 CASO 1: Encuentra un colegio con ese prefijo
            // 🔹 existingSchool = objeto del colegio
            //
            // 🔹 CASO 2: No se encuentra ningún colegio
            // 🔹 existingSchool = null
            //
            // 👉 El operador ! significa negación
            // 👉 Si existingSchool contiene un colegio: 
            // 🔹 !existingSchool -> false
            // 👉 Si existingSchool es null:
            // 🔹 !existingSchool -> true
            if ( !existingSchool ){

                // 👉 Si llegamos aquí, significa que existe ningún colegio con el prefijo candidato
                // 👉 Por lo tanto, encontramos un prefijo que actualmente está disponible
                // 👉 Devolvemos el prefijo encontrado
                // 🔹 IMPORTANTE:
                // 🔹 return finaliza inmediatamente el método
                // 🔹 Esto significa que también termina el bucle
                // 🔹 Ya no seguimos consultando PostgreSQL porque encontramos lo que necesitábamos
                return candidate;
            }

            // =================================================
            // 🔄 6. ¿QUÉ PASA SI EL PREFIJO YA EXISTE?
            // =================================================

            // 👉 Si existingSchool contiene un colegio, la condición anterior será false
            // 👉 Por lo tanto, no ejecutamos el return
            // 👉 Como no existe ninguna otra instrucción dentro del bucle, pasamos a la siguiente vuelta
            // 👉 El for incrementa suffix automáticamente:
            // 🔹 sufixx+
            // 👉 Ejemplo: 
            // 🔹 Primera vuelta: SJ -> ocupado
            // 🔹 Segunda vuelta: SJ1 -> ocupado
            // 🔹 Tercera vuelta: SJ2 -> disponible
            //
            // 👉 Al encontrar SJ2, devolvemos ese valor y finalizamos el método

        }

        // =================================================
        // ❌ 7. NO SE ENCONTRÓ NINGÚN PREFIJO DISPONIBLE
        // =================================================

        // 👉 Este código solamente se ejecutará si el bucle termina completamente sin encontrar un prefijo libre
        // 👉 Es decir, todos los candidatos desde el prefijo original hasta el sufijo 9999 están ocupados
        //
        // 🔹 Por ejemplo:
        // 🔹 SJ -> ocupado
        // 🔹 SJ1 -> ocupado
        // 🔹 SJ2 -> ocupado
        // ...
        // 🔹 SJ9999 -> ocupado
        // 👉 En ese caso, lanzamos una ConfictException
        // 👉 Nest devolverá una respuesta HTTP 409, indicando que no fue posible generar un prefijo único para el colegio
        throw new ConflictException(
            'No se pudo generar un prefijo único para el colegio',
        );


    }


    // =========================================================
    // 🎁 CALCULAR FECHA DE VENCIMIENTO DE LA PRUEBA GRATUITA
    // =========================================================

    // 👉 Este método calcula cuándo terminará el período de prueba gratuita de un colegio. 
    // 👉 La prueba gratuita tendrá una duración de 1 mes de calendario, contado desde su activación.

    // 👉 IMPORTANTE:
    //
    // 🔹 Cuando registramos un colegio, su estado inicial será SETUP. En este estado NO comienza la prueba. 
    // 🔹 La prueba comenzará cuando el SYSTEM_ADMINISTRATOR la active manualmente, cambiando el estado a TRIAL.

    // 👉 EJEMPLO:
    //
    // 🔹 Colegio: Institución Educativa San Joaquín
    //
    // 🔹 Fecha de registro:          10/11/2026
    // 🔹 Estado inicial:             SETUP
    //
    // 🔹 Fecha de activación:        15/11/2026
    // 🔹 Nuevo estado:               TRIAL
    // 🔹 Fecha de vencimiento:       15/12/2026

    // 👉 Este método NO cambia estados ni guarda registros en PostgreSQL. Solamente calcula una fecha.

    // 🔹 Parámetro: startedAt: fecha y hora de activación de la prueba. 
    // 🔹 Retorno: Date: fecha y hora calculadas de vencimiento.
    private calculateTrialExpirationDate(startedAt: Date): Date {

        // =====================================================
        // 📅 1. CREAR UNA COPIA DE LA FECHA ORIGINAL
        // =====================================================

        // 👉 Creamos una copia de la fecha recibida.
        //
        //    Ejemplo:
        //
        // 🔹 startedAt = 31/01/2026
        // 🔹 expiresAt = 31/01/2026
        //
        // 👉 ¿Por qué creamos una copia?
        //
        // 🔹 Porque utilizaremos setDate() y setMonth(), métodos que modifican directamente un objeto Date.
        // 🔹 Si trabajáramos directamente con startedAt, modificaríamos también la fecha que recibimos.
        // 🔹 Con new Date(startedAt), podemos modificar expiresAt sin alterar startedAt.

        const expiresAt = new Date(startedAt);


        // =====================================================
        // 🔢 2. GUARDAR EL DÍA ORIGINAL DE ACTIVACIÓN
        // =====================================================

        // 👉 getDate() obtiene el número del día del mes.
        //
        //    Ejemplos:
        //
        // 🔹 15/11/2026 -> 15
        // 🔹 30/01/2026 -> 30
        // 🔹 31/01/2026 -> 31
        //
        // 👉 Guardamos este número porque necesitaremos recuperarlo después de avanzar un mes.
        // 👉 Nuestro objetivo es conservar el mismo día en el mes siguiente, siempre que exista.
        //
        // 🔹 Ejemplo: 15/11/2026 -> 15/12/2026
        //
        // 👉 Si el día original NO existe en el siguiente mes, utilizaremos el último día disponible.
        //
        // 🔹 Ejemplo: 31/01/2026 -> 28/02/2026
        //
        // 👉 Para este último ejemplo, guardamos: originalDay = 31

        const originalDay = expiresAt.getDate();


        // =====================================================
        // 📅 3. COLOCAR TEMPORALMENTE EL DÍA 1
        // =====================================================

        // 👉 Antes de avanzar al siguiente mes, cambiamos temporalmente el día de nuestra fecha a 1.

        // 👉 ¿POR QUÉ HACEMOS ESTO?
        //
        // 🔹 Porque no todos los meses tienen la misma cantidad de días.
        // 🔹 Algunos tienen 31, otros 30 y febrero puede tener 28 o 29 días.

        // 👉 IMAGINEMOS ESTE EJEMPLO:
        //
        //    Un colegio activa su prueba el 31/01/2026.
        //
        //    Queremos avanzar un mes, es decir, a febrero.
        //
        //    Pero febrero de 2026 solamente tiene 28 días.
        //
        //    Si cambiamos directamente enero por febrero conservando el día 31, JavaScript intentará construir una fecha que no existe:
        //
        //    31/02/2026 ❌
        //
        //    Como febrero termina el día 28, JavaScript trasladará los tres días sobrantes a marzo.
        //
        //    Resultado: 03/03/2026 ❌

        // 👉 ¿CÓMO EVITAMOS ESTE PROBLEMA?
        //
        //    Primero cambiamos temporalmente el día 31 por el día 1, sin modificar el mes ni el año.
        //
        //    31/01/2026 -> 01/01/2026
        //
        // 👉 Como todos los meses tienen un día 1, ahora podremos avanzar a febrero sin problemas. 
        // 👉 No perderemos el día original (31), porque ya lo guardamos en la constante originalDay. 
        // 👉 Más adelante intentaremos recuperar ese día. Si febrero no tiene día 31, utilizaremos el 28.
        expiresAt.setDate(1);


        // =====================================================
        // ➕ 4. AVANZAR AL SIGUIENTE MES
        // =====================================================

        // 👉 Ahora que nuestra fecha tiene el día 1, podemos avanzar un mes de forma segura.

        // 👉 getMonth() obtiene el número del mes actual.
        //
        // 👉 IMPORTANTE: En JavaScript los meses comienzan desde 0.
        //
        // 🔹 Enero      -> 0
        // 🔹 Febrero    -> 1
        // 🔹 Marzo      -> 2
        // 🔹 Abril      -> 3
        //    ...
        // 🔹 Noviembre  -> 10
        // 🔹 Diciembre  -> 11

        // 👉 getMonth() + 1 obtiene el índice del mes siguiente.
        // 👉 setMonth() establece ese nuevo mes en expiresAt.

        // 👉 CONTINUEMOS CON NUESTRO EJEMPLO:
        //
        //    Antes:
        //
        //    expiresAt = 01/01/2026
        //
        //    getMonth() devuelve 0 (enero).
        //
        //    0 + 1 = 1 (febrero).
        //
        //    Después:
        //
        //    expiresAt = 01/02/2026 ✅

        // 👉 OTROS EJEMPLOS:
        //
        //    01/03/2026 -> 01/04/2026
        //    01/11/2026 -> 01/12/2026
        //    01/12/2026 -> 01/01/2027
        //
        // 👉 Si pasamos de diciembre a enero, JavaScript ajustará automáticamente el año.

        expiresAt.setMonth(expiresAt.getMonth() + 1);


        // =====================================================
        // 🗓️ 5. OBTENER EL ÚLTIMO DÍA DEL NUEVO MES
        // =====================================================

        // 👉 Ya estamos en el mes siguiente.
        //
        // 👉 Continuando con nuestro ejemplo:
        //
        //    expiresAt = 01/02/2026
        //
        // 👉 Recordemos que guardamos:
        //
        //    originalDay = 31
        //
        // 👉 Queremos recuperar el día 31 en febrero, pero primero debemos comprobar cuántos días tiene ese mes.

        // 👉 Por ejemplo:
        //
        //    Febrero de 2026 -> 28 días.
        //    Febrero de 2028 -> 29 días (año bisiesto).
        //    Abril de 2026   -> 30 días.
        //    Diciembre       -> 31 días.

        // 👉 Para descubrir el último día del mes, utilizamos esta característica de JavaScript: new Date(año, mes, 0)
        //
        // 👉 Cuando indicamos el día 0, JavaScript devuelve el último día del mes anterior al mes indicado.

        // 👉 EJEMPLO: new Date(2026, 2, 0)
        //
        // 👉 Recordemos que los meses comienzan desde 0: 2 representa marzo.
        //
        // 👉 Al indicar el día 0 de marzo, JavaScript retrocede al último día de febrero:
        //
        //    Resultado: 28/02/2026
        //
        // 👉 Finalmente, getDate() obtiene solamente el número del día: lastDay = 28

        const lastDay = new Date(

            // 👉 Año de nuestra fecha actual. Ejemplo: 2026.
            expiresAt.getFullYear(), 
            // 👉 Mes posterior al que estamos calculando. Si estamos en febrero (1), utilizamos 2 (marzo).
            expiresAt.getMonth() + 1, 
            // 👉 El día 0 retrocede al último día del mes que queremos evaluar.
            0,

        ).getDate();


        // =====================================================
        // ✅ 6. ESTABLECER EL DÍA DEFINITIVO DE VENCIMIENTO
        // =====================================================

        // 👉 Ahora tenemos toda la información necesaria para establecer el día definitivo.

        // 👉 Recordemos nuestros valores:
        //
        // 🔹 Fecha original: 31/01/2026
        // 🔹 Fecha actual:   01/02/2026
        //
        // 🔹 originalDay = 31
        // 🔹 lastDay     = 28
        // 
        // 👉 ¿QUÉ QUEREMOS HACER?
        //
        // Queremos que la prueba termine el mismo día del siguiente mes en que comenzó. 
        // Pero si ese día no existe, utilizaremos el último día disponible de ese mes.

        // 👉 Para conseguirlo utilizamos Math.min().
        //
        //    Math.min() devuelve el número más pequeño entre los valores que recibe.

        // 👉 EJEMPLO 1: EL DÍA ORIGINAL NO EXISTE
        //
        //    Inicio: 31/01/2026
        //
        //    originalDay = 31
        //    lastDay     = 28
        //
        //    Math.min(31, 28) -> 28
        //
        // 👉 Como febrero solo tiene 28 días, elegimos 28.
        //
        //    Nuestra fecha cambia:
        //
        //    01/02/2026 -> 28/02/2026 ✅

        // 👉 EJEMPLO 2: EL DÍA ORIGINAL SÍ EXISTE
        //
        //    Inicio: 15/01/2026
        //
        //    originalDay = 15
        //    lastDay     = 28
        //
        //    Math.min(15, 28) -> 15
        //
        // 👉 Como febrero sí tiene día 15, lo conservamos.
        //
        //    Nuestra fecha cambia:
        //
        //    01/02/2026 -> 15/02/2026 ✅

        // 👉 EJEMPLO 3: FEBRERO DE UN AÑO BISIESTO
        //
        //    Inicio: 31/01/2028
        //
        //    originalDay = 31
        //    lastDay     = 29
        //
        //    Math.min(31, 29) -> 29
        //
        // 👉 Como febrero de 2028 tiene 29 días,
        //    utilizamos el día 29.
        //
        //    01/02/2028 -> 29/02/2028 ✅

        // 👉 En resumen:
        //
        //    Si el día original existe, lo conservamos.
        //
        //    Si no existe, utilizamos el último día del mes.

        // 👉 setDate() establece ese día definitivo en nuestro objeto expiresAt.

        expiresAt.setDate(Math.min(originalDay, lastDay));


        // =====================================================
        // 🎁 7. DEVOLVER LA FECHA DE VENCIMIENTO
        // =====================================================

        // 👉 Finalmente, devolvemos la fecha de vencimiento
        //    que acabamos de calcular.

        // 👉 EJEMPLO COMPLETO:
        //
        //    Fecha de activación: 31/01/2026
        //
        //    PASO 1: Creamos una copia.
        //            31/01/2026
        //
        //    PASO 2: Guardamos el día original.
        //            originalDay = 31
        //
        //    PASO 3: Colocamos temporalmente el día 1.
        //            01/01/2026
        //
        //    PASO 4: Avanzamos un mes.
        //            01/02/2026
        //
        //    PASO 5: Obtenemos el último día de febrero.
        //            lastDay = 28
        //
        //    PASO 6: Elegimos el menor de ambos días.
        //            Math.min(31, 28) = 28
        //
        //            01/02/2026 -> 28/02/2026
        //
        //    RESULTADO FINAL: 28/02/2026 ✅

        // 👉 La fecha original startedAt no fue modificada.

        // 👉 También conservamos la hora, minutos, segundos y milisegundos de la fecha original, según la zona horaria local utilizada por JavaScript.

        return expiresAt;
    }
 


    // 🔍 Obtener un colegio por su identificador
    // 📥 Recibe el UUID del colegio
    // 📤 Devuelve el colegio encontrado
    async findOne(
        // 🆔 Identificador único (UUID) del colegio a buscar
        id : string,
    ): Promise<School>{


        try{

            // 🔍 BUSCAR COLEGIO

            // 🔍 Buscamos un colegio cuyo id coincida con el recibido
            // 👉 findOne() devuelve: 
            // 🔹 Una instancia de School si existe
            // 🔹 null si no encuentra ningún registro
            const school = await this.repo.findOne({
                // 🔍 Condición de búsqueda
                where: {
                    // 🆔 Filtramos por el identificador único del colegio
                    id, 
                },
            });

            // ✅ VALIDAR EXISTENCIA

            // 🚫 Si no encontró ningún colegio, detenemos la ejecución
            // 👉 Si el colegio no existe, responderemos con un error 404 (Not Found)
            if(!school){
                throw new NotFoundException(
                    `No existe el colegio con id ${id}`,
                );
            }

            // 📤 DEVOLVER RESULTADO

            // ✅ Retornamos el colegio encontrado
            return school;

        }catch(error){

            // ⚠️ ERRORES DE NEGOCIO

            // 👉 Reenviamos las excepciones generadas por nuestras validaciones
            if(error instanceof NotFoundException){
                throw error;
            }

            // 🗄️ ERRORES DE BASE DE DATOS

            // 👉 Capturamos errores provenientes de PostgreSQL o TypeORM
            if( error instanceof QueryFailedError){

                throw new InternalServerErrorException(
                    'Error de base de datos al obtener el colegio',
                );
            }

            // 💥 ERRORES INESPERADOS

            // 👉 Cualquier excepción no contemplada termina aquí
            throw new InternalServerErrorException(
                'Error inesperado al obtener el colegio',
            );
        }
    }

    // 🏫 OBTENER COLEGIOS PARA REGISTRAR UN ADMINISTRADOR
    //
    // 🎯 Objetivo:
    // 👉 Recuperar únicamente el ID y el nombre de los colegios registrados
    // 👉 Esta información permitirá mostrar una lista de colegios en la interfaz, para que el usuario seleccione a cuál pertenecerá el nuevo administrador
    //
    // 📌 Promise<SchoolForAdministratorRegistratorResponse[]>
    // 👉 Promise indica que el método es asíncrono y devolverá un resultado cuando temrine la operación
    // 👉 SchoolForAdminstratorRegistrationResponse define la estructura que debe tener cada colegio devuelto
    // 👉 [] indica que devolveremos un arreglo de colegios
    async findSchoolForAdministratorRegistration(): Promise<SchoolForAdministratorRegistrationResponse[]>{

        try{

            // 🔍 CONSULTAR LOS COLEGIOS EN POSTGRESQL
            //
            // 👉 this.repo representa el repositorio de la entidad School
            // 👉 Mediante este repositorio podemos realizar operaciones sobre la tabla de colegios utilizando TypeORM
            //
            // 📌 find()
            // 👉 Es un método de TypeORM que permite recuperar registros de una tabla de la base de datos
            // 👉 En este caso, recuperamos los colegios registrados
            //
            // 📌 await
            // 👉 Espera a que finalice la consulta a PostgreSQL
            // 👉 Cuando la consulta termine correctamente, guardamos los resultados en la constante schools
            const schools = await this.repo.find({

                // 📦 SELECT: SELECCIONAR COLUMNAS
                //
                // 👉 select permite especificar qué columnas de la tabla queremos recuperar
                // 📌 true significa que esa columna será incluida en los resultados de la consulta
                // 
                // 👉 Únicamente necesitamos:
                // 🆔 id : identificador del colegio
                // 🏫 name: nombre del colegio
                //
                // ✅ Esto evita recuperar información innecesaria, como el RUC, la dirección, el teléfono y otros datos del colegio.
                select: {
                    id : true,
                    name : true,
                },

                // 🔤 ORDER: ORDENAR RESULTADOS
                
                // 👉 order permite indicar cómo queremos ordenar los registros recuperados
                //
                // 📌 name: columna utilizada para ordenar
                // 📌 ASC: orden ascendente (A -> Z)
                // 📌 DESC: orden descendente (Z -> A)
                //
                // 👉 En este caso, ordenamos los colegios por nombre de manera ascendente
                order: {
                    name : 'ASC',
                },
            
            });

            // 📥 DEVOLVER LOS COLEGIOS
            //
            // 👉 schools contiene el arreglo de colegios obtenido desde PostgreSQL
            //
            // 📌 Ejemplo del resultado:
            //
            // [
            //    {
            //       id : 1,
            //       name : "Colegio Javier Heraud"
            //    },
            //    {
            //       id : 2,
            //       name: "Colegio San Joaquín"
            //    }
            //  ]
            //
            // 👉 Los valores de id son ilustrativos; su tipo real dependerá de cómo esté definida la entidad School
            //
            // ✅ Cada objeto contiene únicamente el id y name
            //
            // 📌 Si no existen colegios registrados:
            // 👉 TypeORM devolverá un arreglo vacío []
            // 👉 Esto NO se considera un error
            //
            // 📌 La estructura de los objetos debe ser compatible con SchoolForAdministratorRegistrationResponse
            return schools;

        } catch (error) {

            // 🛑 CAPTURAR ERRORES

            // 👉 catch se ejecutará si ocurre un error dentro del try
            // 👉 Por ejemplo, si falla la consulta realizada mediante find()
            //
            // 🖥️ MOSTRAR EL ERROR EN EL SERVIDOR
            // Mostramos el error original en los registros del backend para facilitar la identificación del problema
            // No enviamos directamente estos detalles técnicos al cliente
            console.error('ERROR AL OBTENER COLEGIOS', error);

            // 🗄️ IDENTIFICAR ERRORES DE CONSULTA
            //
            // QueryFailedError
            // Es una clase de error proporcionada por TypeORM
            // Se utiliza cuando una consulta SQL no puede ejecutarse correctamente en la base de datos
            //
            // 📌 intanceof
            // Permite comprobar si un error es una instancia de una clase determinada
            // En este caso, comprobamos si el error pertenece a QueryFailedError
            //
            // 🔥 Ejemplos:
            // ❌ La tabla consultada no existe
            // ❌ Una columna indicada en la consulta no existe
            // ❌ PostgreSQL rechaza una consulta SQL inválida
            //
            // 📌 Si se cumple la condición, significa que TypeORM ha identificado un fallo durante la ejecución de la consulta
            if (error instanceof QueryFailedError){

                // ⚠️ InternalServerErrorException
                // Es una excepción proporcionada por NestJS
                // Devuelve una respuesta HTTP 500
                //
                // 📌 HTTP 500: Internal Server Error
                // 👉 Indica que ocurrió un problema interno en el servidor
                //
                // 👉 No mostramos el error técnico de PostgreSQL al cliente
                // 👉 Devolvemos un mensaje controlado
                throw new InternalServerErrorException(
                    'Error de base de datos al obtener los colegios'
                );
            }

                            // 💥 ERRORES INESPERADOS

                // 👉 Si el error no pertenece a QueryFailedError, significa que ocurrió otro problema
                // 📌 Lanzamos igualmente una excepción HTTP 500, porque no hemos indicado una causa que corresponda a un error del cliente
                throw new InternalServerErrorException(
                    'Error inesperado al obtener los colegios',
                );
        }
    }
}