import { Injectable } from '@angular/core';
import { Observable, Subject, first } from 'rxjs';

export interface ConfirmationDialogData {
  message: string;
  title?: string;
  confirmText?: string;
  cancelText?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmationDialogService {
  private dialogSubject = new Subject<ConfirmationDialogData>();
  private responseSubject = new Subject<boolean>();

  dialog$ = this.dialogSubject.asObservable();

  confirm(message: string, title?: string): Observable<boolean> {
    const data: ConfirmationDialogData = {
      message,
      title,
      confirmText: 'Confirmar',
      cancelText: 'Cancelar'
    };

    this.dialogSubject.next(data);

    // Use first() to automatically complete and unsubscribe after receiving one value
    return this.responseSubject.pipe(first());
  }

  respond(confirmed: boolean): void {
    this.responseSubject.next(confirmed);
  }
}
