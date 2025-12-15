import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { TranzilaAuthorizationService } from './tranzila-authorization.service';
import { CreateTranzilaAuthorizationDto } from './dto/create-tranzila-authorization.dto';
import { UpdateTranzilaAuthorizationDto } from './dto/update-tranzila-authorization.dto';

@Controller('tranzila-authorization')
export class TranzilaAuthorizationController {
  constructor(
    private readonly tranzilaAuthorizationService: TranzilaAuthorizationService,
  ) {}

  @Post()
  create(
    @Body() createTranzilaAuthorizationDto: CreateTranzilaAuthorizationDto,
  ) {
    return this.tranzilaAuthorizationService.create();
    // createTranzilaAuthorizationDto,
  }

  @Post('createIframePayload')
  async createIframePayload(@Body('sum') sum: number) {
    return this.tranzilaAuthorizationService.createIframePayload(sum);
  }

  @Post('notify')
  async notify() {
    return this.tranzilaAuthorizationService.notify();
  }
  //
  @Get()
  findAll() {
    return this.tranzilaAuthorizationService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tranzilaAuthorizationService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTranzilaAuthorizationDto: UpdateTranzilaAuthorizationDto,
  ) {
    return this.tranzilaAuthorizationService.update(
      +id,
      // updateTranzilaAuthorizationDto,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tranzilaAuthorizationService.remove(+id);
  }
}
