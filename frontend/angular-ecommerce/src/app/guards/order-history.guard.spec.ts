import { TestBed } from '@angular/core/testing';

import { OrderHistoryGuard } from './order-history.guard';

describe('OrderHistoryGuard', () => {
  let guard: OrderHistoryGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(OrderHistoryGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
