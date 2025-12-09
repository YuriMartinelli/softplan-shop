import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';

import { ProductListComponent } from './product-list.component';
import { ConfirmationDialogService } from '../../../../shared/services/confirmation-dialog.service';
import { ProductActions } from '../../data-access/state/product.actions';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let store: MockStore;
  let confirmCalls: string[];
  let confirmReturn$ = of(true);

  beforeEach(async () => {
    confirmCalls = [];
    confirmReturn$ = of(true);

    const dialogServiceSpy = {
      confirm: (message: string) => {
        confirmCalls.push(message);
        return confirmReturn$;
      }
    } as ConfirmationDialogService;

    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        provideRouter([]),
        provideMockStore({
          initialState: {
            products: { items: [], loading: false, loaded: false, error: null }
          }
        }),
        { provide: ConfirmationDialogService, useValue: dialogServiceSpy }
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(MockStore);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show confirmation dialog and dispatch delete action when user confirms', () => {
    const dispatched: unknown[] = [];
    store.dispatch = ((action: unknown) => {
      dispatched.push(action);
      return action;
    }) as unknown as typeof store.dispatch;
    confirmReturn$ = of(true);

    component.onDelete(1);

    expect(confirmCalls[0]).toBe('Tem certeza que deseja remover este produto?');
    expect(dispatched).toContainEqual(ProductActions.productApi.deleteProduct({ id: 1 }));
  });

  it('should not dispatch delete action when user cancels', () => {
    const dispatched: unknown[] = [];
    store.dispatch = ((action: unknown) => {
      dispatched.push(action);
      return action;
    }) as unknown as typeof store.dispatch;
    confirmReturn$ = of(false);

    component.onDelete(1);

    expect(confirmCalls.length).toBeGreaterThan(0);
    expect(dispatched.length).toBe(0);
  });

  it('should dispatch loadProducts action when loaded is false', () => {
    const dispatched: unknown[] = [];
    store.dispatch = ((action: unknown) => {
      dispatched.push(action);
      return action;
    }) as unknown as typeof store.dispatch;

    // Set loaded to false
    store.setState({
      products: { items: [], loading: false, loaded: false, error: null }
    });

    component.ngOnInit();

    expect(dispatched).toContainEqual(ProductActions.productApi.loadProducts());
  });

  it('should not dispatch loadProducts action when loaded is true', () => {
    const dispatched: unknown[] = [];
    store.dispatch = ((action: unknown) => {
      dispatched.push(action);
      return action;
    }) as unknown as typeof store.dispatch;

    // Set loaded to true
    store.setState({
      products: { items: [], loading: false, loaded: true, error: null }
    });

    component.ngOnInit();

    expect(dispatched.length).toBe(0);
  });
});
