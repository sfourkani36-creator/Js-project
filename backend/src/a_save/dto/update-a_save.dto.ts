import { PartialType } from '@nestjs/mapped-types';
import { CreateASaveDto } from './create-a_save.dto';

export class UpdateASaveDto extends PartialType(CreateASaveDto) {}
