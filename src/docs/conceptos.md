============================================================
📚 ¿Qué es PostgreSQL? 
============================================================

🐘 PostgreSQL es un sistema gestor de base de datos relacional
🔹 Nos permite almacenar, consultar, actualizar y eliminar datos
🔹 Organizar la información mediante tablas, filas y columnas
🔹 Utiliza el lenguaje SQL para realizar operaciones
🏫 En nuestro sistema escolar, PostgreSQL almacena: Colegios, Usuarios, Roles,Administradores, Docentes, Alumnos, Apoderados
☁️ Actualmente nuestra base de datos PostgreSQL se encuentra alojada en Railway


============================================================
📚 ¿Qué es TypeORM?
============================================================

📦 TypeORM es una biblioteca ORM para TypeScript y JavaScript
🔹 ORM significa Object Relational Mapping
🔹 En español: Mapeo Objeto-Relacional
🔹 Permite relacionar nuestras clases de TypeScript (entidades) con las tablas de nuestra base de datos

📝 Por ejemplo:
🔹 Entidad User   →  Tabla users
🔹 Entidad School  → Tabla schools
🔹 Entidad Administrator  → Tabla administrators

👉 TypeORM nos permite interactuar con PostgreSQL mediante objetos, métodos y clases de TypeScript sin necesidad de escribir manualmente cada consulta SQL

📝 Algunos métodos proporcionados por TypeORM:
🔹 create()  → Construir una entidad en memoria
🔹 save()    → Insertar o actualizar registros
🔹 find()    → Buscar varios registros
🔹 findOne() → Buscar un registro
🔹 delete()  → Eliminar registros 


============================================================
📚 ¿Qué es Datasource?
============================================================

📦 DataSource es una clase proporcionada por TypeORM que administra la configuración y conexión con nuestra base de datos
👉 Contiene la configuración y conexión con nuestra base de datos
🔹 Tipo de base de datos (PostgreSQL)
🔹 Host , puerto, usuario, contraseña, nombre de la base de datos, entidades

👉 También nos permite 
🔹 Obtener repositorios, iniciar transaciones , administrar el conjunto de conexiones

🔄 En este caso utilizamos dataSource.transaction() para ejecutar varias operaciones dentro de una transacción

============================================================

============================================================