import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PharmaciesService } from './pharmacies.service';

@ApiTags('pharmacies')
@ApiBearerAuth()
@Controller('pharmacies')
export class PharmaciesController {
  constructor(private readonly pharmaciesService: PharmaciesService) {}

  @Get()
  @ApiOperation({ summary: 'List active pharmacies' })
  async findAll() {
    const data = await this.pharmaciesService.findAll();
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pharmacy by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.pharmaciesService.findOne(id);
    return { success: true, data };
  }
}
