import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  Subscription,
  catchError,
  firstValueFrom,
  interval,
  shareReplay,
  throwError,
} from 'rxjs';
import { IPrettyearth } from './ngx-prettyearth.model';

export const EARTHVIEW_API_URL =
  'https://raw.githubusercontent.com/limhenry/earthview/master/earthview.json';

const STORAGE_KEY = 'prettyearth';
const MIN_INTERVAL_MS = 1000;

@Injectable({
  providedIn: 'root',
})
export class NgxPrettyearthService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _prettyearth = signal<IPrettyearth | null>(null);
  private readonly _prettyearth$ = new BehaviorSubject<IPrettyearth | null>(null);

  /** Current EarthView image as an Angular Signal. */
  public readonly prettyearth = this._prettyearth.asReadonly();

  /** Current EarthView image as an RxJS Observable. */
  public readonly prettyearth$: Observable<IPrettyearth | null> =
    this._prettyearth$.asObservable();

  private imagesCache$: Observable<IPrettyearth[]> | null = null;
  private intervalSubscription?: Subscription;

  constructor() {
    if (this.isBrowser) {
      void this.init();
    }
  }

  private async init(): Promise<void> {
    const cached = this.readFromStorage();
    if (cached) {
      this.setPrettyearth(cached);
    } else {
      await this.call();
    }
  }

  /**
   * Picks a random image from the EarthView gallery, updates state, and persists it in `localStorage`.
   */
  public async call(): Promise<IPrettyearth | null> {
    try {
      const images = await firstValueFrom(this.getImages());
      if (!images.length) {
        return null;
      }

      const currentImageUrl = this._prettyearth()?.image;
      let randomIndex = this.getRandomInt(0, images.length);
      if (images.length > 1 && images[randomIndex].image === currentImageUrl) {
        randomIndex = (randomIndex + 1) % images.length;
      }

      const selected = images[randomIndex];
      this.setPrettyearth(selected);
      this.writeToStorage(selected);
      return selected;
    } catch (error) {
      console.error('NgxPrettyearthService: failed to load EarthView image.', error);
      return null;
    }
  }

  /**
   * Stops any active interval, clears the stored image from `localStorage`, and resets current state.
   */
  public destroy(): void {
    this.stopInterval();
    this.removeFromStorage();
    this.setPrettyearth(null);
  }

  /**
   * Starts (or restarts) a periodic interval that fetches a random image.
   * @param timeInterval Interval duration in milliseconds (minimum `1000`, default `5000`).
   */
  public setInterval(timeInterval = 5000): void {
    if (!this.isBrowser) {
      return;
    }

    if (timeInterval >= MIN_INTERVAL_MS) {
      this.stopInterval();
      this.intervalSubscription = interval(timeInterval).subscribe(() => {
        void this.call();
      });
    } else {
      console.error(
        `ERROR: Interval must be greater than or equal to ${MIN_INTERVAL_MS} milliseconds`
      );
    }
  }

  /**
   * Stops the active image rotation interval.
   */
  public stopInterval(): void {
    this.intervalSubscription?.unsubscribe();
    this.intervalSubscription = undefined;
  }

  private getImages(): Observable<IPrettyearth[]> {
    if (!this.imagesCache$) {
      this.imagesCache$ = this.http.get<IPrettyearth[]>(EARTHVIEW_API_URL).pipe(
        shareReplay({ bufferSize: 1, refCount: false }),
        catchError((error) => {
          this.imagesCache$ = null;
          return throwError(() => error);
        })
      );
    }
    return this.imagesCache$;
  }

  private setPrettyearth(value: IPrettyearth | null): void {
    this._prettyearth.set(value);
    this._prettyearth$.next(value);
  }

  private readFromStorage(): IPrettyearth | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === 'object' &&
        'image' in parsed &&
        typeof (parsed as IPrettyearth).image === 'string'
      ) {
        return parsed as IPrettyearth;
      }
      return null;
    } catch {
      return null;
    }
  }

  private writeToStorage(value: IPrettyearth): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }

  private removeFromStorage(): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }

  private getRandomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min)) + min;
  }
}
