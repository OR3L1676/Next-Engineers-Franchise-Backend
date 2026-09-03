import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TranzilaAuthorizationModule } from './tranzila-authorization/tranzila-authorization.module';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [
    HttpModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // TypeOrmModule.forRoot({
    //   type: 'postgres',
    //   host: process.env.POSTGRES_HOST,
    //   port: process.env.POSGTRES_PORT
    //     ? parseInt(process.env.POSGTRES_PORT)
    //     : 5432,
    //   username: process.env.POSTGRES_USER,
    //   password: process.env.POSTGRES_PASSWORD,
    //   database: process.env.POSTGRES_DB,
    //   ssl: {
    //     rejectUnauthorized: false,
    //   },
    //   autoLoadEntities: true,
    //   synchronize: true,
    // }),
    TranzilaAuthorizationModule,
    MailModule,
  ],
})
export class AppModule {}
