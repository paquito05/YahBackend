import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { InvoicesService } from '../services/invoices.service';
import { UpdateInvoiceDto } from '../dto/update-invoice.dto';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';
// import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

// @ApiBearerAuth('access-token')
// @UseGuards(JwtAuthGuard)
@ApiTags('Invoices')
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  create(@Body() dto: CreateInvoiceDto) {
    return this.invoicesService.create(dto);
  }

  @Get()
  findAll() {
    return this.invoicesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.invoicesService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() dto: UpdateInvoiceDto) {
    return this.invoicesService.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.invoicesService.remove(+id);
  }
}
