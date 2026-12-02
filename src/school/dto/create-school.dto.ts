import { Transform } from "class-transformer";
import { IsDateString, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, IsUrl, Matches, MaxLength } from "class-validator";
import { InstitutionType, LevelsOffered } from "src/entities/school.entity";


// 🏫 Datos permitidos al crear un colegio
// 👉 NO se reciben id, status, usernamePrefix ni fechas de suscripción desde el cliente
// 👉 Esos valores deben generarse o administrarse desde el backend
export class CreateSchoolDto{

    // 🏫 Nombre oficial del colegio
    // 👉 Elimina espacios al inicio y al final antes de validar
    // 👉 typeof value === 'string' evita llamar a trim() sobre otros tipos
    @Transform(({ value }) => 
        typeof value === 'string' ? value.trim() : value)
    // 👉 El nombre es obligatorio
    @IsNotEmpty({message: 'El nombre es obligatorio'})
    // 👉 Debe ser cadena de texto
    @IsString()
    // 👉 Máximo de 150 caracteres
    @MaxLength(150,{
        message: 'El nombre no puede superar los 150 caracteres'
    })
    // 👉 El operador "!" indica que esta propiedad recibirá un valor más adelante, evitando que TypeScript muestre un error por no tener un valor inicial
    name! : string;


    // 🔑 Código interno del colegio
    // 👉 Elimina espacios y convierte el código a MAYÚSCULAS para mantener un formato uniforme en toda la aplicación
    @Transform(( { value }) => typeof value === 'string' ? value.trim().toUpperCase() : value )
    // 👉 El código es obligatorio
    @IsNotEmpty({ message: 'El código es obligatorio' })
    // 👉 Debe ser una cadena de texto
    @IsString()
    // 👉 Máximo de 50 caracteres
    @MaxLength(50,{
        message: 'El código no puede superar los 50 caracteres'
    })
    // 👉 Solo permite letras mayúsculas, números, guiones y guiones bajos
    // 👉 Ejemplos válidos: SANJOAQUIN, SAN_JOAQUIN, SAN-JOAQUIN
    @Matches(/^[A-Z0-9_-]+$/,{
        message: 'El código solo puede contener letras mayúsculas, números , guiones,  guines bajos'
    })
    code!: string;


    // 🧾 RUC del colegio
    // 👉 Es opcional; algunos colegios podrían registrarse sin este dato
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(( { value } ) => 
        typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Se conserva como texto para no perder ceros iniciales
    @IsString({message : 'El RUC debe ser texto'})
    // 👉 Debe contener exactamente 11 dígitos numéricos
    @Matches(/^\d{11}$/,{
        message: 'El RUC debe contener exactamente 11 dígitos'
    })
    ruc?: string;



    // 📍 Dirección del colegio
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(({value}) => typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Debe ser texto
    @IsString({ message : 'La dirección debe ser texto' })
    // 👉 Máximo de 250 caracteres
    @MaxLength( 250, {
        message : 'La dirección no puede superar los 250 caracteres'
    }
     )
    address?: string;



    // 📞 Teléfono institucional
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(({value}) => 
        typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Debe ser texto
    @IsString({ message : 'El teléfono debe ser texto' })
    // 👉 Debe ser un número de celular peruano (9 dígitos y empezar con 9)
    @Matches(/^9\d{8}$/,{
        message: 'El teléfono debe ser un celular peruano de 9 dígitos'
    })
    phone?: string;



    // 📧 Correo institucional
    // 👉 Elimina espacios, convierte a minúsculas y transforma cadenas vacías en undefined
    @Transform(({value}) => typeof value === 'string' ? value.trim().toLowerCase() || undefined : value )
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Verifica que tenga un formato válido de correo electrónico
    @IsEmail({}, {
        message: 'El correo institucional no es válido'
    })
    // 👉 Máximo de 150 caracteres
    @MaxLength(150, {message: 'El correo no puede superar los 150 caracteres'})
    email?: string;






    // 👨‍🏫 Nombre del director(a)
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(({value}) => 
        typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Debe ser texto
    @IsString( {message : 'El nombre del director debe ser texto' })
    // 👉 Máximo de 150 caracteres
    @MaxLength(150,{
        message: 'El nombre del director no puede superar los 150 caracteres'
    })
    directorName?: string;





    // 🖼️ URL del logo institucional
    // 👉 Elimina espacios al inicio y al final y convierte cadenas vacías en undefined
    @Transform(( {value} ) => 
        typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Solo permite URLs con protocolo HTTP o HTTPS
    @IsUrl({

        protocols: ['http', 'https'],
        require_protocol: true
    },{
        message: 'La URL del logo no es válida'
    })
    logoUrl?: string;




    // 🏞️ URL de la imagen de portada
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(( {value} ) => 
        typeof value === 'string' ? value.trim() || undefined : value )
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Solo permite URLs con protocolo HTTP o HTTPS
    @IsUrl({
        protocols: [ 'http', 'https' ],
        require_protocol: true
    },{
        message: 'La URL de la portada no es válida'
    })
    coverImageUrl?: string;




    // 🇵🇪 Departamento donde se ubica el colegio
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(({value}) => 
        typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Debe ser texto
    @IsString({ message : 'El departamento debe ser texto' })
    // 👉 Máximo de 80 caracteres
    @MaxLength(80,{
        message: 'El departamento no puede superar los 80 caracteres'
    })
    department?: string;





    // 🏙️ Provincia donde se ubica el colegio
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(({value}) => 
        typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Debe ser texto
    @IsString( {message: 'La provincia debe ser texto'} )
    // 👉 Máximo de 80 caracteres
    @MaxLength(80,{
        message: 'La provincia no puede superar los 80 caracteres'
    })
    province?: string;

 
 
    // 🏘️ Distrito donde se ubica el colegio
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(({value}) =>  
        typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Debe ser texto
    @IsString( {message : 'El distrito debe ser texto'} )
    // 👉 Máximo de 80 caracteres
    @MaxLength(80,{
        message: 'El distrito no puede superar los 80 caracteres'
    })
    district?: string;




    // 🏛️ Tipo de institución educativa
    // 👉 Este dato es obligatorio
    @IsNotEmpty({
        message: 'El tipo de institución es obligatorio'})
    // 👉 Solo acepta valores definidos en el enum InstitutionType
    @IsEnum(InstitutionType,{
        message: 'El tipo de institución no es válido'})
    institutionType!: InstitutionType;
    
        
    // 🎓 Niveles educativos que ofrece el colegio
    // 👉 Este dato es obligatorio
    @IsNotEmpty({
        message: 'Los niveles educativos ofrecidos son obligatorios '
    })
    // 👉 Solo acepta valores definidos en el enum LevelsOffered
    @IsEnum(LevelsOffered,{
        message: 'Los niveles educativos ofrecidos son inválidos'
    })
    levelsOffered!: LevelsOffered;


 
    // 📅 Fecha de fundación del colegio
    // 👉 Elimina espacios y convierte cadenas vacías en undefined
    @Transform(( {value} ) => 
        typeof value === 'string' ? value.trim() || undefined : value)
    // 👉 Campo opcional
    @IsOptional()
    // 👉 Debe ser una cadena de texto
    @IsString( {message : 'La fecha de fundación debe ser texto'} )
    // 👉 Solo acepta el formato (YYYY-MM-DD) (sin hora)
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha debe tener el formato YYYY-MM-DD',
    })
    // 👉 Comprueba que la fecha exista realmente en el calendario
    // 👉 Ejemplo válido: 2026-02-28 
    // 👉 Ejemplo inválido: 2026-02-30 (Febrero no tiene 30 dias)
    @IsDateString({ strict : true },{
        message: 'La fecha de fundación no es válida'
    })
    foundationDate?: string;
}