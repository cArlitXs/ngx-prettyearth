import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { IPrettyearth } from './ngx-prettyearth.model';
import { NgxPrettyearthService } from './ngx-prettyearth.service';

@Component({
  selector: 'ngx-prettyearth',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container-img">
      @if (prettyearth(); as current) {
        <picture>
          <source media="(max-width: 640px)" [srcset]="current.image" />
          <img
            class="img"
            [src]="current.image"
            [alt]="imageAlt()"
            fetchpriority="high"
          />
        </picture>
      }
    </div>
    <ng-content />
  `,
  styles: `
    :host {
      display: block;
      margin: 0;
      padding: 0;
    }

    .container-img {
      position: relative;
      width: 100vw;
      width: 100dvw;
      height: 100vh;
      height: 100dvh;
      overflow: hidden;
      background-color: #0b0d17;
    }

    .img {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      border-style: none;
      object-fit: cover;
    }
  `,
})
export class NgxPrettyearthComponent {
  private readonly prettyearthService = inject(NgxPrettyearthService);

  /** Current image signal exposed from the service. */
  public readonly prettyearth = this.prettyearthService.prettyearth;

  /** Whether the gallery request is currently loading. */
  public readonly loading = this.prettyearthService.loading;

  /** Last fetch error from the service, if any. */
  public readonly error = this.prettyearthService.error;

  /** Interval in milliseconds to automatically switch to a random picture (minimum 1000ms). */
  public readonly interval = input<number | undefined>(undefined);

  /** Emits whenever the displayed EarthView image changes. */
  public readonly imageChange = output<IPrettyearth>();

  protected readonly imageAlt = computed(() => {
    const current = this.prettyearth();
    if (!current) {
      return '';
    }
    return [current.region, current.country].filter(Boolean).join(' - ');
  });

  constructor() {
    effect((onCleanup) => {
      const intervalMs = this.interval();
      if (intervalMs !== undefined) {
        this.prettyearthService.setInterval(intervalMs);
        onCleanup(() => {
          this.prettyearthService.stopInterval();
        });
      }
    });

    effect(() => {
      const current = this.prettyearth();
      if (current) {
        this.imageChange.emit(current);
      }
    });
  }

  /**
   * Loads a new random picture.
   */
  public getRandomPic(): void {
    this.prettyearthService.call();
  }
}
