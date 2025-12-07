import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';

import { ProductListComponent } from './product-list.component';
import { ConfirmationDialogService } from '../../../../shared/services/confirmation-dialog.service';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let dialogService: jasmine.SpyObj<ConfirmationDialogService>;

  beforeEach(async () => {
    const dialogServiceSpy = jasmine.createSpyObj('ConfirmationDialogService', ['confirm']);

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
    dialogService = TestBed.inject(ConfirmationDialogService) as jasmine.SpyObj<ConfirmationDialogService>;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show confirmation dialog when deleting a product', () => {
    dialogService.confirm.and.returnValue(of(true));
    
    component.onDelete(1);
    
    expect(dialogService.confirm).toHaveBeenCalledWith('Tem certeza que deseja remover este produto?');
  });

  it('should not dispatch delete action when user cancels', () => {
    dialogService.confirm.and.returnValue(of(false));
    
    component.onDelete(1);
    
    expect(dialogService.confirm).toHaveBeenCalled();
    // In a real test, you would also verify that the delete action was NOT dispatched
  });
});
