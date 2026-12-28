// 🔹 Module es un decorador propio de NestJS.
// 🔸 Permite convertir una clase normal de TypeScript en un módulo de NestJS.
// 🔸 Un módulo sirve para agrupar y organizar funcionalidades relacionadas, como controladores, servicios y dependencias.
import { Module } from '@nestjs/common';

// 🔹 TypeOrmModule permite integrar TypeORM con NestJS.
// 🔸 Nos permite registrar entidades y disponer de sus repositorios para interactuar con las tablas de nuestra base de datos PostgreSQL.
import { TypeOrmModule } from '@nestjs/typeorm';

// 🔹 Importamos el controlador de administradores.
// 🔸 Se encarga de recibir las peticiones HTTP provenientes del frontend o de herramientas como Postman y delegarlas al servicio.
import { AdministratorController } from './administrator.controller';

// 🔹 Importamos el servicio de administradores.
// 🔸 Contiene la lógica de negocio y las operaciones necesarias para consultar, actualizar y gestionar administradores.
import { AdministratorService } from './administrator.service';


// 🔹 Importamos la entidad Administrator.
// 🔸 Una entidad representa la estructura de una tabla de la base de datos, incluyendo sus columnas, relaciones y restricciones.
import { Administrator } from 'src/entities/administrator.entity';

// ⭐️ @Module()
// 🔹 Decorador que le indica a NestJS que esta clase representa un módulo.
// 🔹 Recibe un objeto de configuración donde declaramos las dependencias, controladores y proveedores que pertenecen a este módulo.
@Module({

  // ⭐️ imports
  // 🔹 Aquí declaramos los módulos externos que necesitamos utilizar dentro de nuestro AdministratorModule.
  // 🔹 En este caso necesitamos TypeOrmModule para poder acceder al repositorio de la entidad Administrator.
  imports: [

      // 🔹 TypeOrmModule.forFeature()
      // 🔸 Registra los repositorios de las entidades que colocamos dentro del arreglo para utilizarlos en este módulo.
      //
      // 🔹 [Administrator]
      // 🔸 Indicamos que necesitamos el repositorio de esta entidad.
      // 🔸 Gracias a este registro, podremos inyectar el repositorio dentro de AdministratorService.
      //
      // El repositorio nos permitirá realizar operaciones como:
      //
      // .find()    -> Buscar múltiples registros.
      // .findOne() -> Buscar un registro.
      // .save()   -> Insertar o guardar cambios.
      // .update() -> Actualizar registros.
      // .delete() -> Eliminar registros.
      //
      // 📌 forFeature() utiliza la conexión a PostgreSQL configurada previamente mediante TypeOrmModule.forRootAsync() en app.module.ts.
      //
      // 🔹 forRootAsync() -> Configura la conexión a la base de datos.
      // 🔹 forFeature()   -> Registra los repositorios de las entidades que necesitamos utilizar dentro de este módulo.
      TypeOrmModule.forFeature([Administrator])

  ],

  // ⭐️ controllers
  // 🔹 Aquí registramos los controladores que pertenecen a este módulo.
  // 🔹 NestJS se encarga de crear sus instancias y registrar las rutas HTTP definidas mediante decoradores como:
  //
  // @Get()    -> Obtener información.
  // @Post()   -> Registrar información.
  // @Patch()  -> Actualizar parcialmente información.
  // @Delete() -> Eliminar información.
  //
  //
  // 🔹 AdministratorController recibirá las peticiones HTTP y llamará a los métodos correspondientes de AdministratorService.
  //
  // 📌 Ejemplos de futuros endpoints:
  // GET    /administrators       -> Listar administradores.
  // GET    /administrators/:id   -> Obtener un administrador por ID.
  // PATCH  /administrators/:id   -> Actualizar un administrador.
  controllers: [AdministratorController],


  // ⭐️ providers
  // 🔹 Aquí registramos las clases que NestJS debe gestionar y que podrán ser inyectadas como dependencias dentro del módulo.
  //
  // 🔹 AdministratorService es un proveedor (Provider)
  // 🔹 Nests se encarga de crear su instancia, resolver sus dependencias y proporcionárselas a las clases que se necesiten.
  // 🔹 Gracias a este registro, podemos inyectar el servicio dentro de AdministratorController.
  providers: [AdministratorService]
})



// 🔹 Declaramos y exportamos la clase AdministratorModule.
// El cuerpo de la clase está vacío porque toda la configuración necesaria se encuentra definida en el decorador @Module().
//
// 🔹 La palabra export permite importar esta clase desde otros archivos, por ejemplo, desde app.module.ts para integrar este módulo al resto de nuestra aplicación.
export class AdministratorModule {}






















