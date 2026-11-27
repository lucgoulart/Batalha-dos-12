import { TestBed } from '@angular/core/testing';

import { MataMataGuard } from './mata-mata.guard';

describe('MataMataGuard', () => {
  let guard: MataMataGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(MataMataGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
