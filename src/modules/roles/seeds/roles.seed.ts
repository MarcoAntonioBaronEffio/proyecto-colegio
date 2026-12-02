import { NestFactory } from "@nestjs/core";
import { AppModule } from "src/app.module";
import { Rol, RoleStatus } from "src/entities/rol.entity";
import { Repository, DataSource } from "typeorm";

// ✅ Ejecutar seed: npm run seed:role

// ⭐️ async -> convierte una función en asíncrona y hace que devuelva una Promise.
//
// 🔹 Una función asíncrona puede trabajar con operaciones que toman tiempo, como consultas a una base de datos. 
// 🔹 Una función async permite utilizar await dentro de ella.
//
// 🧠 Piénsalo así:
// 🔹 función normal -> devuelve un valor directamente.
// 🔹 función async  -> devuelve una Promise cuyo resultado puede llegar después.


// ⭐️ await -> Hace que la función async espere a que una Promise termine antes de continuar con la siguiente línea. 
// ⭐️ Promise -> Es un objeto que representa el resultado de una operación que puede completarse ahora o en el futuro.
//
// 🔹 Una Promise puede tener 3 estados:
//
// pending   -> ⏳ La operación todavía está esperando.
// fulfilled -> ✅ La operación terminó correctamente.
// rejected  -> ❌ La operación terminó con un error.
//
// ⭐️🧠 Memoriza esto:
// Una Promise representa un resultado que llegará y await espera a que esa Promise se resuelva antes de continuar.


// 🔹 Función asíncrona principal que ejecutará la carga inicial (seeding) de los roles básicos del sistema en la base de datos.
async function run() {

    // ⭐️ En un flujo HTTP normal tendríamos algo parecido a:
    //
    // Controller -> DTO -> Service -> Repository -> Base de Datos
    //
    // Pero en este seed NO tenemos una petición HTTP ni datos enviados por un usuario externo.
    //
    // Nosotros mismos definimos los datos que queremos insertar.
    //
    // Por eso podemos acceder directamente al Repository de la entidad Rol.


    // ⭐️ Cuando veamos await, podemos pensar: "Esta función async espera este resultado antes de continuar". 
    // ⚠️ No significa que todo Node.js quede bloqueado.


    // ✅ Levanta el contexto de NestJS SIN iniciar un servidor HTTP.
    //
    // Esto nos permite utilizar dentro del script:
    // - TypeORM
    // - Repositorios
    // - Servicios
    // - Inyección de dependencias de NestJS
    //
    // ✅ Creamos una instancia temporal de la aplicación.
    const app = await NestFactory.createApplicationContext(AppModule);


    // ✅ Obtenemos el DataSource.
    //
    // ⭐️ DataSource representa la conexión/configuración activa de TypeORM con nuestra base de datos.
    const ds = app.get(DataSource);


    // ✅ Obtenemos el Repository de la entidad Rol.
    //
    // ⭐️ Repository<Rol> nos permite realizar operaciones sobre la tabla relacionada con la entidad Rol, por ejemplo:
    //
    // - find()
    // - findOne()
    // - save()
    // - update()
    // - delete()
    const rolRepo: Repository<Rol> = ds.getRepository(Rol);


    // ✅ Lista de roles base del sistema.
    //
    // ⭐️ Estos roles serán creados solamente si todavía NO existen en la base de datos. 
    // Esto permite ejecutar el seed varias veces sin crear duplicados.
    const defaultRoles = [
        {
            name: 'SYSTEM_ADMINISTRATOR',
            description: 'Administrador general del SaaS',
            status: RoleStatus.ACTIVE
        },
        {
            name: 'GUARDIAN',
            description: 'Apoderado o responsable del estudiante',
            status: RoleStatus.ACTIVE
        },
        {
            name: 'STUDENT',
            description: 'Estudiante del sistema escolar',
            status: RoleStatus.ACTIVE
        },
        {
            name: 'TEACHER',
            description: 'Docente del sistema escolar',
            status: RoleStatus.ACTIVE
        },
        {
            name: 'ASSISTANT',
            description: 'Personal de apoyo administrativo',
            status: RoleStatus.ACTIVE
        },
        {
            name: 'ADMINISTRATOR',
            description: 'Administrador con control total del sistema',
            status: RoleStatus.ACTIVE
        }
    ];


    // ✅ Recorremos cada rol definido dentro de defaultRoles. 
    // ⭐️ En cada vuelta del for...of, rolData representa uno de los roles.
    for (const rolData of defaultRoles) {

        // 🔎 Buscamos si ya existe un rol con el mismo name.
        //
        // ⭐️ findOne() devuelve:
        //
        // - Un objeto Rol -> si encontró coincidencia.
        // - null          -> si NO encontró ningún rol.
        //
        // ✅ La búsqueda se realiza utilizando: name: rolData.name
        //
        // Ejemplo: SYSTEM_ADMINISTRATOR
        const exist = await rolRepo.findOne({
            where: {
                name: rolData.name
            }
        });


        // ✅ !exist significa: "El rol NO existe en la base de datos".
        if (!exist) {

            // 🟢 Si el rol no existe, lo guardamos.
            // ⭐️ save() crea el registro en la base de datos.
            await rolRepo.save(rolData);

            console.log(`✅ Rol creado: ${rolData.name}`);

        } else {

            // 🔵 Si el rol ya existe, NO lo volvemos a crear.
            // 👉 De esta forma evitamos duplicados cuando ejecutamos nuevamente el seed.
            console.log(`⏭ Rol ya existe: ${rolData.name}`);
        }
    }


    // ✅ Cerramos el contexto temporal de NestJS.
    //
    // Esto permite liberar correctamente recursos como:
    // - conexión con la base de datos
    // - TypeORM
    // - providers creados por NestJS
    await app.close();
}


// ✅ Ejecutamos la función principal del seed.
//
// 🔹 run() llama a nuestra función async.
//
// ⭐️ Como run() es async, devuelve una Promise.
run()

    // ❌ Si ocurre un error no controlado dentro de run(),
    //    lo capturamos utilizando .catch().
    //
    // Ejemplos:
    // - No se pudo conectar a PostgreSQL.
    // - Error de configuración de TypeORM.
    // - Error al inicializar NestJS.
    // - Error al guardar un rol.
    .catch((e) => {

        // 💬 Mostramos el error completo en consola.
        console.error(e);

        // ❌ Finalizamos el proceso indicando que ocurrió un error.
        //
        // 🔹 Convención:
        // 0 -> el proceso terminó correctamente.
        // 1 -> el proceso terminó con error.
        process.exit(1);
    });


// ✅ ¿Qué hace este archivo?
// 1️⃣ Crea un contexto temporal de NestJS sin levantar un servidor HTTP.
// 2️⃣ Obtiene el DataSource de TypeORM.
// 3️⃣ Obtiene el Repository de la entidad Rol.
// 4️⃣ Define los roles base que necesita el sistema.
// 5️⃣ Recorre cada uno de los roles.
// 6️⃣ Verifica mediante findOne() si el rol ya existe.
// 7️⃣ Si NO existe, lo crea mediante save().
// 8️⃣ Si ya existe, no hace ningún cambio.
// 9️⃣ De esta manera podemos ejecutar el seed varias veces sin duplicar los roles.
// 🔟 Finalmente cierra el contexto de NestJS y libera los recursos.