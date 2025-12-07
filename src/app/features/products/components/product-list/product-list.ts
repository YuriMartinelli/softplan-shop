import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common'; // Para CurrencyPipe
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';

// Imports da nossa arquitetura
import { ProductActions } from '../../data-access/state/product.actions';
import { selectItems, selectLoading, selectError } from '../../data-access/state/product.reducer';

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
  private store = inject(Store);

  // --- Signals do Estado Global (NGRX) ---
  // O NGRX converte automaticamente o Observable do seletor para um Signal de leitura
  products = this.store.selectSignal(selectItems);
  isLoading = this.store.selectSignal(selectLoading);
  error = this.store.selectSignal(selectError);

  ngOnInit(): void {
    // Ao iniciar, pedimos para carregar. 
    // Se já tivesse carregado antes, poderíamos verificar, mas por simplicidade recarregamos.
    this.store.dispatch(ProductActions.productApi.loadProducts());
  }

  onDelete(id: number): void {
    if (confirm('Tem certeza que deseja remover este produto?')) {
      this.store.dispatch(ProductActions.productApi.deleteProduct({ id }));
    }
  }
}