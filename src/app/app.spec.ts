import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IPrettyearth, NgxPrettyearthService } from 'ngx-prettyearth';
import { App } from './app';

const MOCK_IMAGE: IPrettyearth = {
  country: 'Norway',
  region: 'Svalbard',
  image: 'https://www.gstatic.com/prettyearth/assets/full/3001.jpg',
  map: 'https://www.google.com/maps/@78.22,15.63,12z',
};

describe('App', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGE));

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    TestBed.inject(NgxPrettyearthService).destroy();
    httpTesting.verify();
    localStorage.clear();
  });

  it('should create the app and display location info', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('ngx-prettyearth')).toBeTruthy();
    expect(compiled.querySelector('h4')?.textContent).toContain('Svalbard');
    expect(compiled.querySelector('h2')?.textContent).toContain('Norway');
  });
});
