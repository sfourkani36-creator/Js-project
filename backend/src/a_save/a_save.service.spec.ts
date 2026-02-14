import { Test, TestingModule } from '@nestjs/testing';
import { ASaveService } from './a_save.service';

describe('ASaveService', () => {
  let service: ASaveService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ASaveService],
    }).compile();

    service = module.get<ASaveService>(ASaveService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
