import { Controller, Get, Post, Patch, Body, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { ConsultationsService } from './consultations.service';
import { CreateConsultationDto, ReviewConsultationDto, ApproveConsultationDto } from './dto';

@ApiTags('consultations')
@ApiBearerAuth()
@Controller('consultations')
export class ConsultationsController {
  constructor(private readonly consultationsService: ConsultationsService) {}

  @Get()
  @PhiAccess('consultation')
  @ApiOperation({ summary: 'List consultations' })
  async findAll(
    @Query('patientId') patientId?: string,
    @Query('providerId') providerId?: string,
    @CurrentUser() user?: JwtPayload,
  ) {
    const data = await this.consultationsService.findAll(
      patientId ?? user?.patientId,
      providerId ?? user?.providerId,
    );
    return { success: true, data };
  }

  @Get(':id')
  @PhiAccess('consultation')
  @ApiOperation({ summary: 'Get consultation by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.consultationsService.findOne(id);
    return { success: true, data };
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.PROVIDER, UserRole.PATIENT)
  @PhiAccess('consultation')
  @ApiOperation({ summary: 'Create consultation' })
  async create(@Body() dto: CreateConsultationDto) {
    const data = await this.consultationsService.create(dto);
    return { success: true, data };
  }

  @Post(':id/review')
  @Roles(UserRole.PROVIDER)
  @PhiAccess('consultation')
  @ApiOperation({ summary: 'Submit clinical review note' })
  async review(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: ReviewConsultationDto,
  ) {
    if (!user.providerId) {
      return { success: false, error: 'Provider profile required' };
    }
    const data = await this.consultationsService.review(id, user.providerId, dto);
    return { success: true, data };
  }

  @Patch(':id/approve')
  @Roles(UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('consultation')
  @ApiOperation({ summary: 'Approve or reject consultation' })
  async approve(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ApproveConsultationDto) {
    const data = await this.consultationsService.approveOrReject(id, dto);
    return { success: true, data };
  }
}
