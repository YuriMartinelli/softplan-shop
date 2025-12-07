import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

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

    return new Observable(observer => {
      const subscription = this.responseSubject.subscribe(response => {
        observer.next(response);
        observer.complete();
      });

      return () => subscription.unsubscribe();
    });
  }

  respond(confirmed: boolean): void {
    this.responseSubject.next(confirmed);
  }
}
