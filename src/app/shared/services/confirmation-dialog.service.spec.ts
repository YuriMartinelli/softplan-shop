import { lastValueFrom, firstValueFrom, timeout } from 'rxjs';
import { ConfirmationDialogService } from './confirmation-dialog.service';

describe('ConfirmationDialogService', () => {
  let service: ConfirmationDialogService;

  beforeEach(() => {
    service = new ConfirmationDialogService();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit dialog data when confirm is called', async () => {
    const message = 'Test message';
    const title = 'Test title';

    const dialogPromise = firstValueFrom(service.dialog$);
    service.confirm(message, title).subscribe();

    const data = await dialogPromise;
    expect(data.message).toBe(message);
    expect(data.title).toBe(title);
    expect(data.confirmText).toBe('Confirmar');
    expect(data.cancelText).toBe('Cancelar');
  });

  it('should return true when user confirms', async () => {
    const promise = lastValueFrom(service.confirm('Test message'));
    service.respond(true);
    const result = await promise;
    expect(result).toBe(true);
  });

  it('should return false when user cancels', async () => {
    const promise = lastValueFrom(service.confirm('Test message'));
    service.respond(false);
    const result = await promise;
    expect(result).toBe(false);
  });

  it('should allow multiple dialogs in sequence', async () => {
    const promise1 = lastValueFrom(service.confirm('First message'));
    service.respond(true);

    const result1 = await promise1;
    expect(result1).toBe(true);
    const promise2 = lastValueFrom(service.confirm('Second message'));
    service.respond(false);
    const result2 = await promise2;
    expect(result2).toBe(false);
  });

  it('should emit dialog data with default confirm and cancel text', async () => {
    const message = 'Default text message';
    const title = 'Default title';

    const dialogPromise = firstValueFrom(service.dialog$);
    service.confirm(message, title).subscribe();

    const data = await dialogPromise;
    expect(data.message).toBe(message);
    expect(data.title).toBe(title);
    expect(data.confirmText).toBe('Confirmar');
    expect(data.cancelText).toBe('Cancelar');
  });

  it('should handle multiple confirmations correctly', async () => {
    const firstPromise = lastValueFrom(service.confirm('First confirmation'));
    service.respond(true);
    const firstResult = await firstPromise;
    expect(firstResult).toBe(true);

    const secondPromise = lastValueFrom(service.confirm('Second confirmation'));
    service.respond(false);
    const secondResult = await secondPromise;
    expect(secondResult).toBe(false);
  });

  it('should not emit any value if respond is not called', async () => {
    const promise = lastValueFrom(service.confirm('No response test').pipe(timeout(1000)));

    // No response is sent
    await expect(promise).rejects.toThrow();
  });

  it('should handle sequential dialogs correctly with isolated responses', async () => {
    // First dialog: open and respond immediately
    const firstPromise = lastValueFrom(service.confirm('First dialog'));
    service.respond(true);
    const firstResult = await firstPromise;
    expect(firstResult).toBe(true);
    
    // Second dialog: open and respond immediately
    const secondPromise = lastValueFrom(service.confirm('Second dialog'));
    service.respond(false);
    const secondResult = await secondPromise;
    expect(secondResult).toBe(false);
    
    // Verify responses were isolated to their respective dialogs
    expect(firstResult).not.toBe(secondResult);
  });

  it('should not contaminate previous dialog subscriptions when new dialog is opened', async () => {
    // This test verifies the fix for the issue where opening a new dialog
    // would cause the previous dialog's subscribers to receive the new response
    
    const results: boolean[] = [];
    
    // Open first dialog and subscribe
    const firstObservable = service.confirm('First dialog');
    firstObservable.subscribe(result => results.push(result));
    
    // Open second dialog (which should create a NEW subject)
    const secondObservable = service.confirm('Second dialog');
    secondObservable.subscribe(result => results.push(result));
    
    // Respond to the current (second) dialog
    service.respond(false);
    
    // Wait a bit for async operations
    await new Promise(resolve => setTimeout(resolve, 10));
    
    // Only the second dialog should have received a response
    // The first dialog's subscription should NOT have received anything
    expect(results.length).toBe(1);
    expect(results[0]).toBe(false);
  });
});
