import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { GuestOrderService } from '../commerce/guest-order.service';
import { CreateGuestOrderRequest, StorefrontProduct } from '../commerce/guest-order.models';
import { StorefrontComponent } from './storefront.component';

describe('StorefrontComponent phone validation', () => {
  let component: StorefrontComponent;
  let requests: CreateGuestOrderRequest[];

  beforeEach(() => {
    requests = [];
    TestBed.configureTestingModule({
      providers: [
        {
          provide: GuestOrderService,
          useValue: {
            products: () => of({ items: [], page: 1, pageSize: 24, totalCount: 0 }),
            submit: (request: CreateGuestOrderRequest) => {
              requests.push(request);
              return of({ id: 1, orderNumber: 'GO-1', totalAmount: 10 });
            },
          },
        },
      ],
    });
    component = TestBed.runInInjectionContext(() => new StorefrontComponent());
    const product: StorefrontProduct = {
      id: 1,
      productCode: 'P-1',
      productName: 'Test product',
      brandName: null,
      companyName: null,
      description: null,
      sellingPrice: 10,
      gstPercentage: 0,
      isAvailable: true,
      imageUrl: null,
    };
    component.customerName = 'Test customer';
    component.cart.set([{ product, quantity: 1 }]);
  });

  afterEach(() => TestBed.resetTestingModule());

  it('rejects phone values that are not exactly ten digits', () => {
    for (const phone of ['123456789', '12345678901', '123456789a']) {
      component.customerPhone = phone;
      component.submitOrder();
      expect(component.orderError()).toBe('Enter a 10-digit phone number.');
      expect(requests).toHaveLength(0);
    }
  });

  it('submits an exactly ten-digit phone number, including a leading zero', () => {
    component.customerPhone = '0123456789';
    component.submitOrder();

    expect(requests[0].customerPhone).toBe('0123456789');
    expect(component.orderError()).toBeNull();
  });
});
