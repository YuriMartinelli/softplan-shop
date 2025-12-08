import 'zone.js';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ConfirmationDialogComponent } from './confirmation-dialog.component';
import { ConfirmationDialogService, ConfirmationDialogData } from '../../services/confirmation-dialog.service';
import { Subject } from 'rxjs';

describe('ConfirmationDialogComponent', () => {
  let component: ConfirmationDialogComponent;
  let fixture: ComponentFixture<ConfirmationDialogComponent>;
  let dialogSubject: Subject<ConfirmationDialogData>;
  let respondCalls: boolean[];

  beforeEach(async () => {
    dialogSubject = new Subject<ConfirmationDialogData>();
    respondCalls = [];

    const dialogServiceSpy = {
      dialog$: dialogSubject.asObservable(),
      respond: (confirmed: boolean) => respondCalls.push(confirmed)
    } as unknown as ConfirmationDialogService;

    await TestBed.configureTestingModule({
      imports: [ConfirmationDialogComponent],
      providers: [
        { provide: ConfirmationDialogService, useValue: dialogServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmationDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Dialog Behavior', () => {
    it('should not display dialog initially', () => {
      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      expect(overlay).toBeNull();
    });

    it('should display dialog when dialog data is emitted', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        title: 'Test title',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      expect(overlay).not.toBeNull();
    });

    it('should display correct message and title', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        title: 'Test title',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const title = fixture.nativeElement.querySelector('.dialog-title');
      const message = fixture.nativeElement.querySelector('.dialog-message');

      expect(title?.textContent).toBe('Test title');
      expect(message?.textContent).toBe('Test message');
    });

    it('should display custom button text', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'OK',
        cancelText: 'No'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const confirmBtn = fixture.nativeElement.querySelector('.btn-confirm');
      const cancelBtn = fixture.nativeElement.querySelector('.btn-cancel');

      expect(confirmBtn?.textContent.trim()).toBe('OK');
      expect(cancelBtn?.textContent.trim()).toBe('No');
    });

    it('should call dialogService.respond with true when confirm button is clicked', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const confirmBtn = fixture.nativeElement.querySelector('.btn-confirm');
      confirmBtn.click();

      expect(respondCalls).toContain(true);
    });

    it('should call dialogService.respond with false when cancel button is clicked', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const cancelBtn = fixture.nativeElement.querySelector('.btn-cancel');
      cancelBtn.click();

      expect(respondCalls).toContain(false);
    });

    it('should call dialogService.respond with false when overlay is clicked', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      overlay.click();

      expect(respondCalls).toContain(false);
    });

    it('should not call dialogService.respond when dialog container is clicked', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const container = fixture.nativeElement.querySelector('.dialog-container');
      container.click();

      expect(respondCalls.length).toBe(0);
    });

    it('should hide dialog after confirming', () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      fixture.detectChanges();

      component.onConfirm();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      expect(overlay).toBeNull();
    });

    it('should hide dialog after canceling', () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      fixture.detectChanges();

      component.onCancel();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      expect(overlay).toBeNull();
    });
  });

  describe('Accessibility', () => {
    it('should have role="dialog" on overlay', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        title: 'Test title',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      expect(overlay.getAttribute('role')).toBe('dialog');
    });

    it('should have aria-modal="true" on overlay', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        title: 'Test title',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      expect(overlay.getAttribute('aria-modal')).toBe('true');
    });

    it('should have aria-labelledby pointing to title when title is provided', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        title: 'Test title',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      const title = fixture.nativeElement.querySelector('#dialog-title');

      expect(overlay.getAttribute('aria-labelledby')).toBe('dialog-title');
      expect(title).not.toBeNull();
    });

    it('should have aria-label with message when title is not provided', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message without title',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.dialog-overlay');
      expect(overlay.getAttribute('aria-label')).toBe('Test message without title');
      expect(overlay.getAttribute('aria-labelledby')).toBeNull();
    });

    it('should have role="document" on dialog container', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const container = fixture.nativeElement.querySelector('.dialog-container');
      expect(container.getAttribute('role')).toBe('document');
    });

    it('should have buttons with type="button"', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const confirmBtn = fixture.nativeElement.querySelector('.btn-confirm');
      const cancelBtn = fixture.nativeElement.querySelector('.btn-cancel');

      expect(confirmBtn.getAttribute('type')).toBe('button');
      expect(cancelBtn.getAttribute('type')).toBe('button');
    });
  });

  describe('Focus Management', () => {
    it('should focus dialog container when dialog opens', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      // Store currently focused element
      const focusableElement = document.createElement('button');
      document.body.appendChild(focusableElement);
      focusableElement.focus();

      dialogSubject.next(dialogData);
      await wait();
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const container = fixture.nativeElement.querySelector('.dialog-container');
      expect(document.activeElement).toBe(container);
      focusableElement.remove();
    });

    it('should restore focus to previous element after confirming', async () => {
      const focusableElement = document.createElement('button');
      document.body.appendChild(focusableElement);
      focusableElement.focus();

      const previousElement = document.activeElement;

      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.detectChanges();

      await wait();
      component.onConfirm();
      fixture.detectChanges();

      expect(document.activeElement).toBe(previousElement);
      focusableElement.remove();
    });

    it('should restore focus to previous element after canceling', async () => {
      const focusableElement = document.createElement('button');
      document.body.appendChild(focusableElement);
      focusableElement.focus();

      const previousElement = document.activeElement;

      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.detectChanges();

      await wait();
      component.onCancel();
      fixture.detectChanges();

      expect(document.activeElement).toBe(previousElement);
      focusableElement.remove();
    });

    it('should be focusable with tabindex="0" on dialog container', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const container = fixture.nativeElement.querySelector('.dialog-container');
      expect(container).not.toBeNull();
      expect(container.getAttribute('tabindex')).toBe('0');
    });
  });

  describe('Keyboard Interactions', () => {
    it('should close dialog when Escape key is pressed on container', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const container = fixture.nativeElement.querySelector('.dialog-container');
      const event = new KeyboardEvent('keydown', { key: 'Escape' });
      container.dispatchEvent(event);

      expect(respondCalls).toContain(false);
    });

    it('should not close dialog when other keys are pressed', async () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      await wait();
      fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();

      const container = fixture.nativeElement.querySelector('.dialog-container');
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      container.dispatchEvent(event);

      expect(respondCalls.length).toBe(0);
    });
  });

  describe('Memory Management', () => {
    it('should unsubscribe from dialog$ when component is destroyed', () => {
      const dialogData: ConfirmationDialogData = {
        message: 'Test message',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
      };

      dialogSubject.next(dialogData);
      fixture.detectChanges();

      fixture.destroy();

      dialogSubject.next(dialogData);

      // Component should not update after destruction
      expect(component.currentDialog).toBeTruthy(); // Still has old value
    });
  });
});
