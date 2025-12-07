import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmationDialogService, ConfirmationDialogData } from '../../services/confirmation-dialog.service';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirmation-dialog.component.html',
  styleUrl: './confirmation-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmationDialogComponent {
  private readonly dialogService = inject(ConfirmationDialogService);

  dialogData$ = this.dialogService.dialog$;
  currentDialog: ConfirmationDialogData | null = null;

  constructor() {
    this.dialogData$.subscribe(data => {
      this.currentDialog = data;
    });
  }

  onConfirm(): void {
    this.dialogService.respond(true);
    this.currentDialog = null;
  }

  onCancel(): void {
    this.dialogService.respond(false);
    this.currentDialog = null;
  }
}
