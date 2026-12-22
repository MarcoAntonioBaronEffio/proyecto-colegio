// ============================================================
// 📦 ApiResponse<T>
// ============================================================
//
// 🔹 export: Permite utilizar esta interfaz desde otros archivos de nuestro proyecto, como los controladores.
// 🔹 Interface: Palabra clave de TypeScript que permite definir qué propiedades debe tener un objeto y de qué tipo debe ser cada una de ellas.
// 🔹 ApiResponse: Nombre de nuestra interfaz, escrito utilizando la convención PascalCase.
// 🔹 <T>: Representa un parámetro de tipo genérico que permite especificar qué tipo de dato tendrá la propiedad data al momento de utilizar esta interfaz.
//
// 📝 Ejemplos:
// 🔸 ApiResponse<Student>
// 👉 data contiene un estudiante.
//
// 🔸 ApiResponse<Student[]>
// 👉 data contiene una lista de estudiantes
//
// 🔸 ApiResponse<School>
// 👉 data contiene un colegio
//
// 🔸 ApiResponse<UserCreationResult>
// 👉 data contiene el usuario registrado y sus credenciales generadas automáticamente
//
// ⭐️ Gracias a <T>, podemos reutilizar una misma interfaz para diferentes tipos de respuestas sin necesidad de crear una interfaz para cada operación.
export interface ApiResponse<T>{
    
    // ========================================================
    // ✅ Resultado de la operación
    // ========================================================
    //
    // 📚 Indica si la operación se realizó correctamente.
    // 🔹 true: La operación fue exitosa
    // 🔹 false: La operación no fue exitosa
    success : boolean; 

    // ========================================================
    // 💬 Mensaje informativo
    // ========================================================
    //
    // 📚 Contiene un texto que describe el resultado de la operación realizada.
    // 👉 El frontend podrá utilizar este mensaje para informar al usuario lo sucedido.
    //
    // 📝 Ejemplos:
    // 🔸 "Estudiante registrado con éxito"
    // 🔸 "Listado de colegios obtenido correctamente"
    // 🔸 "Administrador actualizado correctamente"
    message : string;  

    // ========================================================
    // 📦 Datos de la respuesta
    // ========================================================
    //
    // 📚 Contiene los datos que nuestro backend devuelve como resultado de la operación.
    // 🔹 T : Su tipo dependerá del tipo de dato que especifiquemos al utilizar ApiResponse.
    // 🔹 null: Permite indicar que la respuesta no contiene datos.
    //
    // 📝 Ejemplo:
    // Si utilizamos ApiResponse<UserCreationResult>, data podrá contener un objeto UserCreationResult o el valor null.
    // 👉 El operador | permite que una propiedad acepte cualquiera de los tipos indicados.
    // 📚 Se conoce como tipo unión (Union Type) porque permite que una propiedad acepte más de un tipo de dato.
    // 👉 En nuestro caso, data puede contener un valor del tipo T o el valor null.
    data : T | null;
}

// ✅ Así ApiResponse<T> se adapta a cualquier tipo de contenido que devuelva tu API.  