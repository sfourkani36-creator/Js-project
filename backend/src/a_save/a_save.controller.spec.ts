import { Test, TestingModule } from '@nestjs/testing';
import { ASaveController } from './a_save.controller';
import { ASaveService } from './a_save.service';

describe('ASaveController', () => {
  let controller: ASaveController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ASaveController],
      providers: [ASaveService],
    }).compile();

    controller = module.get<ASaveController>(ASaveController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
