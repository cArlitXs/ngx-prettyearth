import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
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

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    service?.destroy();
    httpTesting.verify();
    localStorage.clear();
  });

  it('should fetch an image on init when localStorage is empty and cache the gallery list', async () => {
    service = TestBed.inject(NgxPrettyearthService);

    const req = httpTesting.expectOne(EARTHVIEW_API_URL);
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_IMAGES);

    await Promise.resolve();
    const first = service.prettyearth();
    expect(first).toBeTruthy();
    expect(MOCK_IMAGES).toContainEqual(first!);
    expect(localStorage.getItem('prettyearth')).toBe(JSON.stringify(first));

    // Subsequent call() should reuse cached list (no new HTTP request) and rotate image
    const second = await service.call();
    expect(second).toBeTruthy();
    expect(second?.image).not.toBe(first?.image);
    httpTesting.expectNone(EARTHVIEW_API_URL);
  });

  it('should hydrate from localStorage on init without making an HTTP request', () => {
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGES[0]));

    service = TestBed.inject(NgxPrettyearthService);

    httpTesting.expectNone(EARTHVIEW_API_URL);
    expect(service.prettyearth()).toEqual(MOCK_IMAGES[0]);
  });

  it('should clear storage and state on destroy() while keeping service usable', async () => {
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGES[0]));
    service = TestBed.inject(NgxPrettyearthService);

    service.destroy();
    expect(service.prettyearth()).toBeNull();
    expect(localStorage.getItem('prettyearth')).toBeNull();

    const callPromise = service.call();
    const req = httpTesting.expectOne(EARTHVIEW_API_URL);
    req.flush(MOCK_IMAGES);

    const next = await callPromise;
    expect(next).toBeTruthy();
    expect(service.prettyearth()).toEqual(next);
  });

  it('should log an error and ignore intervals below 1000ms', () => {
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGES[0]));
    service = TestBed.inject(NgxPrettyearthService);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    service.setInterval(500);

    expect(errorSpy).toHaveBeenCalledOnce();
    errorSpy.mockRestore();
  });
});
