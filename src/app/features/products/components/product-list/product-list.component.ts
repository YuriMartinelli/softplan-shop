import { Component, OnInit, inject, ChangeDetectionStrategy, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common'; // For CurrencyPipe
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

// Imports da nossa arquitetura
import { ProductActions } from '../../data-access/state/product.actions';
import { selectItems, selectLoading, selectError, selectLoaded } from '../../data-access/state/product.reducer';
import { ConfirmationDialogService } from '../../../../shared/services/confirmation-dialog.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
  // OnPush é OBRIGATÓRIO para performance e para "provar" que você sabe change detection
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly dialogService = inject(ConfirmationDialogService);
  private readonly destroyRef = inject(DestroyRef);

  products = this.store.selectSignal(selectItems);
  isLoading = this.store.selectSignal(selectLoading);
  error = this.store.selectSignal(selectError);
  loaded = this.store.selectSignal(selectLoaded);

  ngOnInit(): void {
    if (!this.loaded()) {
      this.store.dispatch(ProductActions.productApi.loadProducts());
    }
  }

  onDelete(id: number): void {
    this.dialogService.confirm('Tem certeza que deseja remover este produto?')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(confirmed => {
        if (confirmed) {
          this.store.dispatch(ProductActions.productApi.deleteProduct({ id }));
        }
      });
  }
}