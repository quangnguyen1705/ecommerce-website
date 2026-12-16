import { TEST_MODULE } from '../testing/test-module';
import { TestBed } from '@angular/core/testing';

import { OrderHistoryGuard } from './order-history.guard';

describe('OrderHistoryGuard', () => {
  let guard: OrderHistoryGuard;

  beforeEach(() => {
    TestBed.configureTestingModule(TEST_MODULE);
    guard = TestBed.inject(OrderHistoryGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
