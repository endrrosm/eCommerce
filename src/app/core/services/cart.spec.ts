import { TestBed } from '@angular/core/testing';

import { CartItem, CartService } from './cart';
import { NotificationService } from './notification';

describe('CartService', () => {
  let service: CartService;
  let notificationService: jasmine.SpyObj<NotificationService>;

  const sampleProduct: CartItem = {
    id: 1,
    name: 'Keyboard',
    price: 99.99,
    quantity: 1,
    stockQuantity: 4,
  };

  beforeEach(() => {
    localStorage.clear();
    notificationService = jasmine.createSpyObj<NotificationService>('NotificationService', ['showToast']);

    TestBed.configureTestingModule({
      providers: [
        CartService,
        { provide: NotificationService, useValue: notificationService },
      ],
    });

    service = TestBed.inject(CartService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not allow quantity to exceed stock quantity', () => {
    service.addToCart(sampleProduct);
    service.addToCart(sampleProduct);
    service.addToCart(sampleProduct);
    service.addToCart(sampleProduct);
    service.addToCart(sampleProduct);

    const items = service.getItems();
    expect(items.length).toBe(1);
    expect(items[0].quantity).toBe(4);
    expect(notificationService.showToast).toHaveBeenCalledWith(
      'Keyboard icin en fazla 4 adet ekleyebilirsiniz.',
      'warning',
    );
  });
});
