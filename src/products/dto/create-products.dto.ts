import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString, Min } from "class-validator";
    
export class CreateProducts {
    
    @ApiProperty({ example: 'Chaqueta Lyra de cuero pelo para hombre silueta Trucker', description: 'Nombre del articulo', required: true })
    @IsString()
    readonly name: string

    @ApiProperty({ example: 90.0, description: 'Precio del producto', required:true })
    @IsNumber() 
    @Type(()=>Number)
    @Min(0)
    readonly price: number

    @ApiProperty({example:'Una silueta de inspiración deportiva. Nuestra chaqueta tipo rider de cuero ovino tiene detalles como su capucha y pechera en tela removibles que la vuelven una prenda versátil y funcional. Diseño con detalles de recogidos en hombros y acolchado con pespuntes decorativos en hombros y mangas. Úsala e imprime carácter a tu look.'})
    @IsString()
    readonly description: string
    
    @ApiProperty({example: 0.40,description:'-40%',required:false})
    @IsNumber()
    @IsOptional()
    public readonly discount?: number
    
    @ApiProperty({example:"https://api.img1|https://api.img2",description:'coleccion de imgs'})
    @IsString({ message: 'Galeria de fotos' })
    public readonly photo: string

    @ApiProperty({example:'ropa para hombres',description:'sub categoria para obtener el sistema de medicion'})
    @IsString()
    public readonly subCategory:string

    @ApiProperty({example:'#F5276C',description:'color de la prenda en formato hexadecimal'})
    @IsString()
    public readonly color:string

    @ApiProperty({example:7,description:'cantidad disponibles'})
    @IsNumber()
    @Type(()=>Number)
    @Min(0)
    public readonly amount:number

    @ApiProperty({example:'100% Cuero Bovino | Forro: 100% Poliester',description:'caracteristicas'})
    @IsString()
    public readonly attributes:string

    @ApiProperty({example:'Este cuero tiene un acabado con efectos que se logran a través de un proceso de aplicación de ceras',description:'cuidados'})
    @IsOptional()
    @IsString()
    public readonly care:string
}