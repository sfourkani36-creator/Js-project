import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ASaveService } from './a_save.service';
import { ASaveController } from './a_save.controller';
import { ASave } from './entities/a_save.entity';
import { Auth } from '../auth/entities/auth.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ASave, Auth])],
  controllers: [ASaveController],
  providers: [ASaveService],
})
export class ASaveModule {}
