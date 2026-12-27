import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { GuestOrderService } from '../commerce/guest-order.service';
import { GuestOrder } from '../commerce/guest-order.models';

@Component({
  selector: 'app-guest-orders-page',
  standalone: true,
  imports: [DatePipe, MatButtonModule, MatIconModule],
  templateUrl: './guest-orders-page.component.html',
  styleUrl: './guest-orders-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuestOrdersPageComponent {
  readonly orders = signal<readonly GuestOrder[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly reviewingId = signal<number | null>(null);
  readonly page = signal(1);
  readonly pageSize = 10;
  readonly totalCount = signal(0);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize)));
  readonly canReview = computed(() => this.auth.hasPermission('sales.create'));

  private readonly guestOrders = inject(GuestOrderService);
  readonly pendingCount = this.guestOrders.pendingCount;
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);

  constructor() {
    this.load();
    this.refreshPendingCount();
  }

  load = (page = this.page()): void => {
    this.page.set(page);
    this.loading.set(true);
    this.error.set(null);
    this.guestOrders.list(page, this.pageSize).subscribe({
      next: (result) => {
        this.orders.set(result.items);
        this.totalCount.set(result.totalCount);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Guest order requests could not be loaded. Try again later.');
        this.loading.set(false);
      },
    });
  };

  review = (order: GuestOrder): void => {
    if (order.status !== 'Pending' || this.reviewingId() !== null) return;
    this.reviewingId.set(order.id);
    this.guestOrders.review(order.id).subscribe({
      next: () => {
        this.orders.update((items) => items.map((item) => item.id === order.id ? { ...item, status: 'Reviewed' } : item));
        this.reviewingId.set(null);
        this.notifications.success(`${order.orderNumber} marked as reviewed.`);
        this.refreshPendingCount();
      },
      error: () => {
        this.reviewingId.set(null);
        this.notifications.error(`Could not update ${order.orderNumber}. Please try again.`);
      },
    });
  };

  formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value);
  };

  private refreshPendingCount = (): void => {
    this.guestOrders.refreshPendingCount().subscribe({
      error: () => this.notifications.error('The pending guest-order count could not be refreshed.'),
    });
  };
}
