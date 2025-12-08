import { Component, inject, ChangeDetectionStrategy, ChangeDetectorRef, ElementRef, ViewChild, AfterViewInit, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationDialogService, ConfirmationDialogData } from '../../services/confirmation-dialog.service';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirmation-dialog.component.html',
  styleUrl: './confirmation-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmationDialogComponent implements AfterViewInit {
  private readonly dialogService = inject(ConfirmationDialogService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild('dialogContainer') dialogContainer?: ElementRef<HTMLDivElement>;

  dialogData$ = this.dialogService.dialog$;
  currentDialog: ConfirmationDialogData | null = null;
  private previousActiveElement: HTMLElement | null = null;

  constructor() {
    this.dialogData$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: ConfirmationDialogData) => {
      this.currentDialog = data;
      this.cdr.markForCheck();
      if (data) {
        this.previousActiveElement = document.activeElement as HTMLElement;
        // Wait for view to render before focusing
        setTimeout(() => {
          this.cdr.detectChanges();
          this.focusDialog();
        }, 0);
      }
    });
  }

  ngAfterViewInit(): void {
    if (this.currentDialog) {
      this.focusDialog();
    }
  }

  private focusDialog(): void {
    if (this.dialogContainer) {
      this.dialogContainer.nativeElement.focus();
    }
  }

  private restoreFocus(): void {
    if (this.previousActiveElement) {
      this.previousActiveElement.focus();
      this.previousActiveElement = null;
    }
  }

  onConfirm(): void {
    this.dialogService.respond(true);
    this.currentDialog = null;
    this.cdr.markForCheck();
    this.restoreFocus();
  }

  onCancel(): void {
    this.dialogService.respond(false);
    this.currentDialog = null;
    this.cdr.markForCheck();
    this.restoreFocus();
  }
}
