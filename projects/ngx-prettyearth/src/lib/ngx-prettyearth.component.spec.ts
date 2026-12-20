import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxPrettyearthComponent } from './ngx-prettyearth.component';
import { IPrettyearth } from './ngx-prettyearth.model';
import {
  EARTHVIEW_API_URL,
  NgxPrettyearthService,
} from './ngx-prettyearth.service';

const MOCK_IMAGE: IPrettyearth = {
  country: 'Japan',
  region: 'Hokkaido',
  image: 'https://www.gstatic.com/prettyearth/assets/full/2001.jpg',
  map: 'https://www.google.com/maps/@43.06,141.35,12z',
};

describe('NgxPrettyearthComponent', () => {
  let fixture: ComponentFixture<NgxPrettyearthComponent>;
  let component: NgxPrettyearthComponent;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    localStorage.setItem('prettyearth', JSON.stringify(MOCK_IMAGE));

    await TestBed.configureTestingModule({
      imports: [NgxPrettyearthComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NgxPrettyearthComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    TestBed.inject(NgxPrettyearthService).destroy();
    httpTesting.verify();
    localStorage.clear();
  });

  it('should create and render the current image with alt text and high fetch priority', () => {
    expect(component).toBeTruthy();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe(MOCK_IMAGE.image);
    expect(img?.getAttribute('alt')).toBe('Hokkaido - Japan');
    expect(img?.getAttribute('fetchpriority')).toBe('high');
  });

  it('should emit imageChange when an image is loaded', async () => {
    const emitted: IPrettyearth[] = [];
    const sub = component.imageChange.subscribe((val) => emitted.push(val));

    const nextImage: IPrettyearth = {
      country: 'Iceland',
      region: '',
      image: 'https://www.gstatic.com/prettyearth/assets/full/2002.jpg',
      map: 'https://www.google.com/maps/@64.96,-19.02,12z',
    };

    const promise = component.getRandomPic();
    const req = httpTesting.expectOne(EARTHVIEW_API_URL);
    req.flush([nextImage]);

    await promise;
    await fixture.whenStable();

    expect(emitted).toContainEqual(nextImage);
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement | null;
    expect(img?.getAttribute('alt')).toBe('Iceland');
    sub.unsubscribe();
  });
});
