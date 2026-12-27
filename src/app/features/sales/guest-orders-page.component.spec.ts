import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { GuestOrderService } from '../commerce/guest-order.service';
import { GuestOrdersPageComponent } from './guest-orders-page.component';

describe('GuestOrdersPageComponent', () => {
  let listCalls: number;
  let countCalls: number;

  beforeEach(async () => {
    listCalls = 0;
    countCalls = 0;
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [GuestOrdersPageComponent],
      providers: [
        {
          provide: GuestOrderService,
          useValue: {
            pendingCount: signal(0),
            list: () => {
              listCalls++;
              return of({ items: [], totalCount: 0 });
            },
            refreshPendingCount: () => {
              countCalls++;
              return of(0);
            },
          },
        },
        { provide: AuthService, useValue: { hasPermission: () => true } },
        { provide: NotificationService, useValue: { error: () => undefined, success: () => undefined } },
      ],
    }).compileComponents();
  });

  afterEach(() => vi.useRealTimers());

  it('refreshes guest orders and the pending count every minute while open', () => {
    const fixture = TestBed.createComponent(GuestOrdersPageComponent);
    expect(listCalls).toBe(1);
    expect(countCalls).toBe(1);

    vi.advanceTimersByTime(59_999);
    expect(listCalls).toBe(1);
    expect(countCalls).toBe(1);

    vi.advanceTimersByTime(1);
    expect(listCalls).toBe(2);
    expect(countCalls).toBe(2);

    fixture.destroy();
    vi.advanceTimersByTime(60_000);
    expect(listCalls).toBe(2);
    expect(countCalls).toBe(2);
  });
});
