import {
  type MiddlewareConsumer,
  Module,
  type NestModule,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RequestLoggerMiddleware } from './common/request-logger.middleware';
import { TranzilaAuthorizationModule } from './tranzila-authorization/tranzila-authorization.module';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { InquiriesModule } from './inquiries/inquiries.module';
import { dataSourceOptions } from './database/data-source';
import { SitesModule } from './sites/sites.module';

@Module({
  imports: [
    HttpModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Same options as the migration CLI; schema changes go through migrations
    TypeOrmModule.forRoot({ ...dataSourceOptions, autoLoadEntities: true }),
    TranzilaAuthorizationModule,
    InquiriesModule,
    SitesModule,
  ],
})
export class AppModule implements NestModule {
  // Logs every request to the terminal
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('{*path}');
  }
}
