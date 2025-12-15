import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TranzilaAuthorizationModule } from './tranzila-authorization/tranzila-authorization.module';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    HttpModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      port: process.env.POSGTRES_PORT
        ? parseInt(process.env.POSGTRES_PORT)
        : 5432,
      username: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || 'orel1676',
      database: process.env.POSTGRES_DB || 'next-engineers',
      autoLoadEntities: true,
      synchronize: true,
    }),
    TranzilaAuthorizationModule,
  ],
})
export class AppModule {}
