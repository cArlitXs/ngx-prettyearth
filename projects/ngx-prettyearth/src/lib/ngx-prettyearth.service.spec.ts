import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IPrettyearth } from './ngx-prettyearth.model';
import {
  EARTHVIEW_API_URL,
  NgxPrettyearthService,
} from './ngx-prettyearth.service';

const MOCK_IMAGES: IPrettyearth[] = [
  {
    country: 'Australia',
    region: 'Queensland',
    image: 'https://www.gstatic.com/prettyearth/assets/full/1003.jpg',
    map: 'https://www.google.com/maps/@-10.04,143.56,12z',
  },
  {
    country: 'Spain',
    region: 'Canary Islands',
    image: 'https://www.gstatic.com/prettyearth/assets/full/1004.jpg',
    map: 'https://www.google.com/maps/@28.29,-16.62,12z',
  },
];

describe('NgxPrettyearthService', () => {
  let service: NgxPrettyearthService;
  let httpTesting: HttpTestingController;
  let appRef: ApplicationRef;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    appRef = TestBed.inject(ApplicationRef);
  });

  afterEach(() => {
    service?.destroy();
    httpTesting.verify();
    localStorage.clear();
  });

  it('should fetch images via httpResource on init when localStorage is empty and cache them in Signals', async () => {
    service = TestBed.inject(NgxPrettyearthService);
    TestBed.tick();
    expect(service.loading()).toBe(true);

    const req = httpTesting.expectOne(EARTHVIEW_API_URL);
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_IMAGES);
    await appRef.whenStable();

    expect(service.loading()).toBe(false);
    expect(service.error()).toBeUndefined();
    expect(service.images()).toEqual(MOCK_IMAGES);

    const first = service.prettyearth();
    expect(first).toBeTruthy();
    expect(MOCK_IMAGES).toContainEqual(first!);
    expect(localStorage.getItem('prettyearth')).toBe(JSON.stringify(first));

    // Subsequent call() reuses cached signal without triggering a new HTTP request
    service.call();
    const second = service.prettyearth();
    expect(second).toBeTruthy();
    expect(second?.image).not.toBe(first?.image);
    httpTesting.expectNone(EARTHVIEW_API_URL);
  });

  it('should hydrate from localStorage on init without making an HTTP request', () => {
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGES[0]));

    service = TestBed.inject(NgxPrettyearthService);
    TestBed.tick();

    httpTesting.expectNone(EARTHVIEW_API_URL);
    expect(service.prettyearth()).toEqual(MOCK_IMAGES[0]);
    expect(service.loading()).toBe(false);
  });

  it('should track interval status via isIntervalActive signal and stop cleanly', () => {
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGES[0]));
    service = TestBed.inject(NgxPrettyearthService);

    expect(service.isIntervalActive()).toBe(false);
    service.setInterval(2000);
    expect(service.isIntervalActive()).toBe(true);
    service.stopInterval();
    expect(service.isIntervalActive()).toBe(false);
  });

  it('should clear storage and state on destroy() while keeping service usable', async () => {
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGES[0]));
    service = TestBed.inject(NgxPrettyearthService);
    TestBed.tick();

    service.destroy();
    expect(service.prettyearth()).toBeNull();
    expect(localStorage.getItem('prettyearth')).toBeNull();

    service.call();
    TestBed.tick();

    const req = httpTesting.expectOne(EARTHVIEW_API_URL);
    req.flush(MOCK_IMAGES);
    await appRef.whenStable();

    expect(service.prettyearth()).toBeTruthy();
  });

  it('should log an error and ignore intervals below 1000ms', () => {
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGES[0]));
    service = TestBed.inject(NgxPrettyearthService);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    service.setInterval(500);

    expect(service.isIntervalActive()).toBe(false);
    expect(errorSpy).toHaveBeenCalledOnce();
    errorSpy.mockRestore();
  });
});
