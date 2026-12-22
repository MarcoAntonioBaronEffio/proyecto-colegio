import {
    Controller,
    Post,
    Body,
    Get,
    Param,
    Patch,
    Req,
    ForbiddenException,
} from '@nestjs/common';

import { SchoolYearsService } from './school-years.service';
import { CreateSchoolYearDto } from './dto/create-school-year.dto';
import { UpdateSchoolYearDto } from './dto/update-school-year.dto';
import { ApiResponse } from 'src/common/interfaces/api-response.interface';
import { SchoolYear } from 'src/entities/school-year.entity';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RoleName } from 'src/entities/users.entity';
import type { AuthRequest } from 'src/common/interfaces/auth-request-interface';

@Roles(RoleName.ADMINISTRATOR)
@Controller('school-years')
export class SchoolYearsController {

    constructor(
        private readonly service: SchoolYearsService
    ) {}

    // 🏫 Obtener el colegio del administrador autenticado
    private getSchoolId(req: AuthRequest): string {

        const schoolId = req.user.schoolId;

        if (!schoolId) {
            throw new ForbiddenException(
                'El usuario no pertenece a ningún colegio'
            );
        }

        return schoolId;
    }

    // 1️⃣ Crear año escolar
    @Post()
    async create(
        @Body() dto: CreateSchoolYearDto,
        @Req() req: AuthRequest
    ): Promise<ApiResponse<SchoolYear>> {

        const schoolId = this.getSchoolId(req);

        const created = await this.service.create(dto, schoolId);

        return {
            success: true,
            message: 'Año escolar creado correctamente ✅',
            data: created,
        };
    }

    // 2️⃣ Listar años escolares
    @Get()
    async findAll(
        @Req() req: AuthRequest
    ): Promise<ApiResponse<SchoolYear[]>> {

        const schoolId = this.getSchoolId(req);

        const years = await this.service.findAll(schoolId);

        return {
            success: true,
            message: 'Años escolares obtenidos correctamente',
            data: years,
        };
    }

    // 3️⃣ Obtener el año escolar activo
    @Get('status/active/now')
    async getActive(
        @Req() req: AuthRequest
    ): Promise<ApiResponse<SchoolYear>> {

        const schoolId = this.getSchoolId(req);

        const active = await this.service.getActive(schoolId);

        return {
            success: true,
            message: 'Año escolar activo encontrado ✅',
            data: active,
        };
    }

    // 4️⃣ Obtener año escolar por ID
    @Get(':id')
    async findOne(
        @Param('id') id: string,
        @Req() req: AuthRequest
    ): Promise<ApiResponse<SchoolYear>> {

        const schoolId = this.getSchoolId(req);

        const year = await this.service.findOne(id, schoolId);

        return {
            success: true,
            message: 'Año escolar encontrado',
            data: year,
        };
    }

    // 5️⃣ Actualizar año escolar
    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateSchoolYearDto,
        @Req() req: AuthRequest
    ): Promise<ApiResponse<SchoolYear>> {

        const schoolId = this.getSchoolId(req);

        const updated = await this.service.update(
            id,
            dto,
            schoolId
        );

        return {
            success: true,
            message: 'Año escolar actualizado correctamente',
            data: updated,
        };
    }

    // 6️⃣ Activar año escolar
    @Patch(':id/activate')
    async activate(
        @Param('id') id: string,
        @Req() req: AuthRequest
    ): Promise<ApiResponse<SchoolYear>> {

        const schoolId = this.getSchoolId(req);

        const updated = await this.service.setActive(id, schoolId);

        return {
            success: true,
            message: 'Año escolar activado correctamente ✅',
            data: updated,
        };
    }

    // 7️⃣ Cerrar año escolar
    @Patch(':id/close')
    async close(
        @Param('id') id: string,
        @Req() req: AuthRequest
    ): Promise<ApiResponse<SchoolYear>> {

        const schoolId = this.getSchoolId(req);

        const closed = await this.service.close(id, schoolId);

        return {
            success: true,
            message: 'Año escolar cerrado correctamente',
            data: closed,
        };
    }
}