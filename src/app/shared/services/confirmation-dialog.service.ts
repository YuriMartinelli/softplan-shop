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
  private readonly dialogSubject = new Subject<ConfirmationDialogData>();
  private currentResponseSubject: Subject<boolean> | null = null;

  dialog$ = this.dialogSubject.asObservable();

  confirm(message: string, title?: string): Observable<boolean> {
    const data: ConfirmationDialogData = {
      message,
      title,
      confirmText: 'Confirmar',
      cancelText: 'Cancelar'
    };

    // Create a new Subject for each dialog request to avoid cross-dialog contamination
    const responseSubject = new Subject<boolean>();
    this.currentResponseSubject = responseSubject;
    this.dialogSubject.next(data);

    // Return an observable that completes after the first emission
    return responseSubject.pipe(first());
  }

  respond(confirmed: boolean): void {
    const subject = this.currentResponseSubject;
    if (subject) {
      subject.next(confirmed);
      subject.complete();
      this.currentResponseSubject = null;
    }
  }
}
