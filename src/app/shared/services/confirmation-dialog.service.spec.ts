import { TestBed } from '@angular/core/testing';
import { ConfirmationDialogService } from './confirmation-dialog.service';

describe('ConfirmationDialogService', () => {
  let service: ConfirmationDialogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConfirmationDialogService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit dialog data when confirm is called', (done) => {
    const message = 'Test message';
    const title = 'Test title';

    service.dialog$.subscribe(data => {
      expect(data.message).toBe(message);
      expect(data.title).toBe(title);
      expect(data.confirmText).toBe('Confirmar');
      expect(data.cancelText).toBe('Cancelar');
      done();
    });

    service.confirm(message, title).subscribe();
  });

  it('should return true when user confirms', (done) => {
    service.confirm('Test message').subscribe(result => {
      expect(result).toBe(true);
      done();
    });

    service.respond(true);
  });

  it('should return false when user cancels', (done) => {
    service.confirm('Test message').subscribe(result => {
      expect(result).toBe(false);
      done();
    });

    service.respond(false);
  });

  it('should allow multiple dialogs in sequence', (done) => {
    let callCount = 0;

    service.confirm('First message').subscribe(result => {
      expect(result).toBe(true);
      callCount++;
      
      if (callCount === 2) {
        done();
      }
    });

    service.respond(true);

    setTimeout(() => {
      service.confirm('Second message').subscribe(result => {
        expect(result).toBe(false);
        callCount++;
        
        if (callCount === 2) {
          done();
        }
      });

      service.respond(false);
    }, 100);
  });
});
