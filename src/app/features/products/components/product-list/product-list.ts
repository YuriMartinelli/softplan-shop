import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common'; // Para CurrencyPipe
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';

// Imports da nossa arquitetura
import { ProductActions } from '../../data-access/state/product.actions';
import { selectItems, selectLoading, selectError } from '../../data-access/state/product.reducer';
import { ConfirmationDialogService } from '../../../../shared/services/confirmation-dialog.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
  // OnPush é OBRIGATÓRIO para performance e para "provar" que você sabe change detection
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly dialogService = inject(ConfirmationDialogService);

  products = this.store.selectSignal(selectItems);
  isLoading = this.store.selectSignal(selectLoading);
  error = this.store.selectSignal(selectError);

  ngOnInit(): void {
    this.store.dispatch(ProductActions.productApi.loadProducts());
  }

  onDelete(id: number): void {
    this.dialogService.confirm('Tem certeza que deseja remover este produto?')
      .subscribe(confirmed => {
        if (confirmed) {
          this.store.dispatch(ProductActions.productApi.deleteProduct({ id }));
        }
      });
  }
}