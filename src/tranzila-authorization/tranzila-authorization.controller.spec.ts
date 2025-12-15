import { Test, TestingModule } from '@nestjs/testing';
import { TranzilaAuthorizationController } from './tranzila-authorization.controller';
import { TranzilaAuthorizationService } from './tranzila-authorization.service';

describe('TranzilaAuthorizationController', () => {
  let controller: TranzilaAuthorizationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TranzilaAuthorizationController],
      providers: [TranzilaAuthorizationService],
    }).compile();

    controller = module.get<TranzilaAuthorizationController>(TranzilaAuthorizationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
