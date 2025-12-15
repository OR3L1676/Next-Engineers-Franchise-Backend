import { Module } from '@nestjs/common';
import { TranzilaAuthorizationService } from './tranzila-authorization.service';
import { TranzilaAuthorizationController } from './tranzila-authorization.controller';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [TranzilaAuthorizationController],
  providers: [TranzilaAuthorizationService],
})
export class TranzilaAuthorizationModule {}
