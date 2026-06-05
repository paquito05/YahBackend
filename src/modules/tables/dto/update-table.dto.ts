import { CreateTableDto } from './create-table.dto';
import { PartialType } from '@nestjs/swagger';

export class updateTable extends PartialType(CreateTableDto) {}
