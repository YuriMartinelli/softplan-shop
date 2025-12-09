import 'zone.js';
import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import {
    BrowserTestingModule,
    platformBrowserTesting,
} from '@angular/platform-browser/testing';

const testBed = getTestBed();

// Prevent double init when test environment is already bootstrapped by other setups
if (!testBed.platform) {
    testBed.initTestEnvironment(
        BrowserTestingModule,
        platformBrowserTesting(),
    );
}
