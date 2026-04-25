import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrdersComponent } from './orders';
import { OrderService} from '../../../core/services/order-service';
import { AuthService } from '../../../core/services/auth';
import { of } from 'rxjs';

describe('OrdersComponent', () => {
  let component: OrdersComponent;
  let fixture: ComponentFixture<OrdersComponent>;
  let mockOrderService: any;
  let mockAuthService: any;

  beforeEach(async () => {
    mockOrderService = jasmine.createSpyObj('OrderService', ['getUserOrders']);
    mockOrderService.getUserOrders.and.returnValue(of([]));

    mockAuthService = {
      currentUser$: of({ user_id: 1, first_name: 'TestUser' })
    };

    await TestBed.configureTestingModule({
      imports: [OrdersComponent],
      providers: [
        { provide: OrderService, useValue: mockOrderService },
        { provide: AuthService, useValue: mockAuthService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
