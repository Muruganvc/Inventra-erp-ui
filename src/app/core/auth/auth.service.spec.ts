import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { ApiService } from '../services/api.service';
import { AuthSession } from './auth.models';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService development demo login', () => {
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: { post: () => throwError(() => new Error('Demo auth must not call the API.')) } }],
    });
    auth = TestBed.inject(AuthService);
  });

  it('authenticates the configured development-only administrator in memory', async () => {
    const session = await firstValueFrom(auth.login({ email: 'demo@inventra.local', password: 'InventraDemo!2026' }));

    expect(session.user.displayName).toBe('Demo Administrator');
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.isDemoSession()).toBe(true);
    expect(auth.hasPermission('products.create')).toBe(true);
    expect(auth.hasPermission('reports.read')).toBe(true);
  });

  it('rejects invalid demo credentials without authenticating', async () => {
    await expect(firstValueFrom(auth.login({ email: 'demo@inventra.local', password: 'wrong-password' }))).rejects.toThrow();

    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.isDemoSession()).toBe(false);
  });

  it('clears the demo session on logout without calling an API', async () => {
    await firstValueFrom(auth.login({ email: 'demo@inventra.local', password: 'InventraDemo!2026' }));
    await firstValueFrom(auth.logout());

    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.user()).toBeNull();
  });
});

describe('AuthService role checks', () => {
  it('matches the Super Admin role without case sensitivity', async () => {
    const session: AuthSession = {
      accessToken: 'test-token',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      user: { id: 1, displayName: 'Test Admin', email: 'admin@example.test', roles: ['Super Admin'], permissions: [] },
    };
    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: { post: () => of(session) } }],
    });
    const auth = TestBed.inject(AuthService);
    const credentials = environment.demoAuthEnabled
      ? environment.demoCredentials
      : { email: 'admin@example.test', password: 'test-password' };

    await firstValueFrom(auth.login(credentials));

    expect(auth.hasRole('super admin')).toBe(true);
    expect(auth.hasRole('Admin')).toBe(false);
    expect(auth.hasPermission('customer-payments.create')).toBe(true);
  });
});
