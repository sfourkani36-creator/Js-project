import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ASaveModule } from './a_save/a_save.module';
import { Auth } from './auth/entities/auth.entity';
import { ASave } from './a_save/entities/a_save.entity';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host:'localhost',
      port:5432,
      username: "postgres",
      password: "postgresql",
      database:"undertale",
      entities: [Auth, ASave],
      synchronize: true,
    }),
    AuthModule,
    ASaveModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
