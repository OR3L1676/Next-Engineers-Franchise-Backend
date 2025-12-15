import { Test, TestingModule } from '@nestjs/testing';
import { TranzilaAuthorizationService } from './tranzila-authorization.service';

describe('TranzilaAuthorizationService', () => {
  let service: TranzilaAuthorizationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TranzilaAuthorizationService],
    }).compile();

    service = module.get<TranzilaAuthorizationService>(TranzilaAuthorizationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
