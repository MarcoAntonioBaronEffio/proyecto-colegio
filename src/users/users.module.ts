// ✅ Importamos el decorador @Module
// 👉 Nos permite declarar esta clase como un módulo de NestJS
import { Module } from '@nestjs/common';

// ✅ Importamos TypeOrmModule
// 👉 Este módulo es el puente que permite a NestJS trabajar con TypeORM.
// 👉 Gracias a él podemos utilizar entidades y repositorios dentro de este módulo.
import { TypeOrmModule } from '@nestjs/typeorm';

// ✅ Importamos la entidad User
// 👉 Esta entidad representa la tabla 'users' en la base de datos.
import { User } from 'src/entities/users.entity';

// ✅ Importamos el servicio de usuarios
// 👉 Contendrá la lógica de negocio relacionada con los usuarios.
import { UsersService } from './users.service';

// ✅ Importamos el controlador de usuarios
// 👉 Manejará las rutas HTTP como /users, /users/:id, etc.
import { UsersController } from './users.controller';


@Module({

  // 📦 imports:
  // 👉 Aquí agregamos los recursos externos que este módulo necesita.
  //
  // 👉 TypeOrmModule.forFeature([...]) registra las entidades que estarán disponibles
  //    dentro de este módulo mediante sus respectivos repositorios.
  //
  // 🔹 En este caso registramos User porque UsersService utiliza:
  //
  // @InjectRepository(User)
  //
  // 👉 Esto permite que NestJS pueda inyectar Repository<User> dentro del servicio.
  imports : [
    TypeOrmModule.forFeature([
      User
    ])
  ],

  // Hola como estás ? 

  // ⚒️ providers:
  // 👉 Aquí declaramos los servicios que este módulo ofrece.
  // 👉 NestJS podrá crear e inyectar UsersService donde sea necesario.
  providers: [
    UsersService
  ],


  // 🎮 controllers:
  // 👉 Aquí registramos los controladores que atenderán peticiones HTTP.
  // 👉 UsersController manejará rutas como /users.
  controllers: [
    UsersController
  ],


  // 🚀 exports:
  // 👉 Exportamos TypeOrmModule para que otros módulos que importen UsersModule
  //    puedan utilizar los repositorios registrados aquí.
  //
  // ✅ Exportamos UsersService para que otros módulos puedan inyectarlo y utilizarlo.
  exports: [
    TypeOrmModule,
    UsersService
  ],

})

// ✅ Exportamos el módulo para poder importarlo en AppModule u otros módulos.
export class UsersModule {}