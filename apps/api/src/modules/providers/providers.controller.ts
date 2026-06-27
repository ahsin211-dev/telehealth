import { Controller, Get, Post, Patch, Body, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { ProvidersService } from './providers.service';
import { AssignProviderDto, UpdateAvailabilityDto } from './dto';

@ApiTags('providers')
@ApiBearerAuth()
@Controller('providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Get()
  @ApiOperation({ summary: 'List active providers' })
  async findAll() {
    const data = await this.providersService.findAll();
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get provider by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.providersService.findOne(id);
    return { success: true, data };
  }

  @Get(':id/assignments')
  @Roles(UserRole.PROVIDER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get provider assignments' })
  async getAssignments(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.providersService.getAssignments(id);
    return { success: true, data };
  }

  @Get(':id/queue')
  @Roles(UserRole.PROVIDER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get provider patient queue' })
  async getQueue(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.providersService.getQueue(id);
    return { success: true, data };
  }

  @Post('assign')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Assign provider to patient' })
  async assign(@Body() dto: AssignProviderDto, @CurrentUser() user: JwtPayload) {
    const data = await this.providersService.assignProvider(dto, user.sub);
    return { success: true, data };
  }

  @Patch(':id/availability')
  @Roles(UserRole.PROVIDER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update provider availability' })
  async updateAvailability(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAvailabilityDto,
  ) {
    const data = await this.providersService.updateAvailability(id, dto);
    return { success: true, data };
  }
}
