import { PartialType } from '@nestjs/mapped-types';
import { CreateTranzilaAuthorizationDto } from './create-tranzila-authorization.dto';

export class UpdateTranzilaAuthorizationDto extends PartialType(CreateTranzilaAuthorizationDto) {}
