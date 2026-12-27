import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BreakpointObserver } from '@angular/cdk/layout';
import { EMPTY, of, tap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ApiService } from '../../core/services/api.service';
import { CompanyProfileService } from '../../core/services/company-profile.service';
import { LoadingService } from '../../core/services/loading.service';
import { NotificationService } from '../../core/services/notification.service';
import { PwaInstallService } from '../../core/services/pwa-install.service';
import { GuestOrderService } from '../../features/commerce/guest-order.service';
import { MainLayoutComponent } from './main-layout.component';
import { Router } from '@angular/router';

describe('MainLayoutComponent', () => {
  let refreshCalls: number;
  const pendingCount = signal(0);

  beforeEach(() => {
    refreshCalls = 0;
    pendingCount.set(0);
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        { provide: CompanyProfileService, useValue: {} },
        { provide: ApiService, useValue: { get: () => of({ databaseName: 'inventra_test', providerName: 'Npgsql.EntityFrameworkCore.PostgreSQL' }) } },
        { provide: PwaInstallService, useValue: {} },
        { provide: LoadingService, useValue: {} },
        { provide: AuthService, useValue: { hasPermission: () => true } },
        { provide: Router, useValue: { url: '/dashboard', events: EMPTY } },
        { provide: BreakpointObserver, useValue: { observe: () => of({ matches: false }) } },
        { provide: NotificationService, useValue: { info: () => undefined, error: () => undefined } },
        {
          provide: GuestOrderService,
          useValue: {
            pendingCount,
            refreshPendingCount: () => {
              refreshCalls++;
              const count = refreshCalls > 1 ? 1 : 0;
              return of(count).pipe(tap((value) => pendingCount.set(value)));
            },
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  it('refreshes the notification count every minute', () => {
    const layout = TestBed.runInInjectionContext(() => new MainLayoutComponent());
    expect(refreshCalls).toBe(1);
    expect(layout.pendingGuestOrderCount()).toBe(0);

    vi.advanceTimersByTime(60_000);
    expect(refreshCalls).toBe(2);
    expect(layout.pendingGuestOrderCount()).toBe(1);
  });

  it('shows the connected database name and provider in the footer label', () => {
    const layout = TestBed.runInInjectionContext(() => new MainLayoutComponent());

    expect(layout.databaseLabel()).toBe('inventra_test (PostgreSQL)');
  });
});
