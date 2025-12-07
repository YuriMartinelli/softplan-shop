import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';

import { ProductListComponent } from './product-list.component';
import { ConfirmationDialogService } from '../../../../shared/services/confirmation-dialog.service';
import { ProductActions } from '../../data-access/state/product.actions';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let dialogService: ConfirmationDialogService;
  let store: MockStore;

  beforeEach(async () => {
    const dialogServiceSpy = {
      confirm: jest.fn()
    } as unknown as ConfirmationDialogService;

    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        provideMockStore({
          initialState: {
            products: { items: [], loading: false, error: null }
          }
        }),
        { provide: ConfirmationDialogService, useValue: dialogServiceSpy }
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    dialogService = TestBed.inject(ConfirmationDialogService);
    store = TestBed.inject(MockStore);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show confirmation dialog and dispatch delete action when user confirms', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    (dialogService.confirm as jest.Mock).mockReturnValue(of(true));

    component.onDelete(1);

    expect(dialogService.confirm).toHaveBeenCalledWith('Tem certeza que deseja remover este produto?');
    expect(dispatchSpy).toHaveBeenCalledWith(ProductActions.productApi.deleteProduct({ id: 1 }));
  });

  it('should not dispatch delete action when user cancels', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    (dialogService.confirm as jest.Mock).mockReturnValue(of(false));
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    component.onDelete(1);

    expect(dialogService.confirm).toHaveBeenCalled();
    expect(dispatchSpy).not.toHaveBeenCalled();
    expect(dispatchSpy).not.toHaveBeenCalledWith(ProductActions.productApi.deleteProduct({ id: 1 }));
  });
});
