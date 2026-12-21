import { isPlatformBrowser } from '@angular/common';
import { httpResource } from '@angular/common/http';
import {
  DestroyRef,
  Injectable,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { IPrettyearth } from './ngx-prettyearth.model';

export const EARTHVIEW_API_URL =
  'https://raw.githubusercontent.com/limhenry/earthview/master/earthview.json';

const STORAGE_KEY = 'prettyearth';
const MIN_INTERVAL_MS = 1000;

@Injectable({
  providedIn: 'root',
})
export class NgxPrettyearthService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _prettyearth = signal<IPrettyearth | null>(null);
  private readonly _shouldFetch = signal(false);
  private readonly _isIntervalActive = signal(false);
  private pendingPick = false;
  private intervalHandle: ReturnType<typeof globalThis.setInterval> | null = null;

  private readonly imagesResource = httpResource<IPrettyearth[]>(
    () => (this.isBrowser && this._shouldFetch() ? EARTHVIEW_API_URL : undefined),
    { defaultValue: [] }
  );

  /** Current EarthView image as a read-only Signal. */
  public readonly prettyearth = this._prettyearth.asReadonly();

  /** Cached list of EarthView images loaded via `httpResource`. */
  public readonly images = computed(() => this.imagesResource.value());

  /** Whether the EarthView gallery request is currently loading. */
  public readonly loading = computed(() => this.imagesResource.isLoading());

  /** Last error encountered while fetching images, or `undefined` if none. */
  public readonly error = computed(() => this.imagesResource.error());

  /** Whether automatic image rotation is currently active. */
  public readonly isIntervalActive = this._isIntervalActive.asReadonly();

  constructor() {
    this.destroyRef.onDestroy(() => this.stopInterval());

    effect(() => {
      const images = this.imagesResource.value();
      if (this.pendingPick && images.length > 0) {
        this.pendingPick = false;
        this.pickRandomFrom(images);
      }
    });

    if (this.isBrowser) {
      const cached = this.readFromStorage();
      if (cached) {
        this._prettyearth.set(cached);
      } else {
        this.call();
      }
    }
  }

  /**
   * Picks a random image from the EarthView gallery, updates the `prettyearth` Signal,
   * and persists it in `localStorage`.
   */
  public call(): void {
    if (!this.isBrowser) {
      return;
    }

    const cachedImages = this.imagesResource.value();
    if (cachedImages.length > 0) {
      this.pickRandomFrom(cachedImages);
      return;
    }

    this.pendingPick = true;
    if (!this._shouldFetch()) {
      this._shouldFetch.set(true);
    } else if (this.imagesResource.error()) {
      this.imagesResource.reload();
    }
  }

  /**
   * Stops any active interval, clears the stored image from `localStorage`, and resets state.
   */
  public destroy(): void {
    this.stopInterval();
    this.removeFromStorage();
    this.pendingPick = false;
    this._prettyearth.set(null);
  }

  /**
   * Starts (or restarts) a periodic interval that loads a random image.
   * @param timeInterval Interval duration in milliseconds (minimum `1000`, default `5000`).
   */
  public setInterval(timeInterval = 5000): void {
    if (!this.isBrowser) {
      return;
    }

    if (timeInterval >= MIN_INTERVAL_MS) {
      this.stopInterval();
      this._isIntervalActive.set(true);
      this.intervalHandle = globalThis.setInterval(() => {
        this.call();
      }, timeInterval);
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
    if (this.intervalHandle !== null) {
      globalThis.clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
    this._isIntervalActive.set(false);
  }

  private pickRandomFrom(images: IPrettyearth[]): void {
    const currentImageUrl = this._prettyearth()?.image;
    let randomIndex = this.getRandomInt(0, images.length);
    if (images.length > 1 && images[randomIndex].image === currentImageUrl) {
      randomIndex = (randomIndex + 1) % images.length;
    }

    const selected = images[randomIndex];
    this._prettyearth.set(selected);
    this.writeToStorage(selected);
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
