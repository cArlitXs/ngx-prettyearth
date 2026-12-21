import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  IPrettyearth,
  NgxPrettyearthComponent,
  NgxPrettyearthService,
} from 'ngx-prettyearth';

@Component({
  selector: 'app-root',
  imports: [NgxPrettyearthComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-prettyearth [interval]="interval()" (imageChange)="onChange($event)">
      <div class="action-wrapper">
        <button
          type="button"
          class="button"
          aria-labelledby="new-pic-tooltip"
          (click)="getNewPic()"
          (mouseenter)="stopInterval()"
          (mouseleave)="continueInterval()"
          (focus)="stopInterval()"
          (blur)="continueInterval()"
        >
          <span aria-hidden="true">🌎</span>
        </button>
        <span id="new-pic-tooltip" class="tooltip" role="tooltip">
          Get a new pic
        </span>
      </div>

      @if (prettyearth(); as current) {
        <div class="content">
          @if (current.map) {
            <a
              class="location-link"
              [href]="current.map"
              target="_blank"
              rel="noopener noreferrer"
            >
              @if (current.region) {
                <h4>{{ current.region }}</h4>
              }
              <h2>{{ current.country }}</h2>
            </a>
          } @else {
            @if (current.region) {
              <h4>{{ current.region }}</h4>
            }
            <h2>{{ current.country }}</h2>
          }
        </div>
      }
    </ngx-prettyearth>
  `,
  styles: `
    .action-wrapper {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 1;
      display: flex;
      align-items: center;
    }

    .button {
      display: grid;
      place-items: center;
      background-color: rgba(255, 255, 255, 0.78);
      box-shadow: 0 0 15px rgba(0, 0, 0, 0.5);
      border: none;
      width: 3rem;
      height: 3rem;
      font-size: 1.25rem;
      padding: 0;
      border-radius: 50%;
      transition: background-color 0.25s ease-in, transform 0.2s ease;
      cursor: pointer;
    }

    .button:hover,
    .button:focus-visible {
      background-color: rgba(255, 255, 255, 1);
      transform: scale(1.05);
    }

    .button:focus-visible {
      outline: 2px solid #ffffff;
      outline-offset: 3px;
    }

    .tooltip {
      visibility: hidden;
      opacity: 0;
      position: absolute;
      right: calc(100% + 0.75rem);
      white-space: nowrap;
      background-color: #ffffff;
      color: #111111;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 0.85rem;
      padding: 0.35rem 0.65rem;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      transition: opacity 0.25s ease;
      pointer-events: none;
    }

    .tooltip::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 100%;
      transform: translateY(-50%);
      border-width: 5px;
      border-style: solid;
      border-color: transparent transparent transparent #ffffff;
    }

    .action-wrapper:has(.button:hover) .tooltip,
    .action-wrapper:has(.button:focus-visible) .tooltip {
      visibility: visible;
      opacity: 1;
    }

    .content {
      position: fixed;
      bottom: 1.25rem;
      right: 1.5rem;
      z-index: 1;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #ffffff;
      text-shadow: 0 2px 15px rgba(0, 0, 0, 0.7);
      text-align: right;
    }

    .location-link {
      color: inherit;
      text-decoration: none;
    }

    .location-link:hover,
    .location-link:focus-visible {
      text-decoration: underline;
    }

    .content h4 {
      margin: 0 0 0.25rem;
      font-weight: 500;
      font-size: clamp(0.95rem, 0.85rem + 0.5vw, 1.2rem);
    }

    .content h2 {
      margin: 0;
      font-weight: 700;
      font-size: clamp(1.4rem, 1.1rem + 1.5vw, 2.25rem);
    }
  `,
})
export class App {
  private readonly prettyearthService = inject(NgxPrettyearthService);

  protected readonly interval = signal(10_000);
  protected readonly prettyearth = signal<IPrettyearth | null>(
    this.prettyearthService.prettyearth()
  );

  protected onChange(event: IPrettyearth): void {
    this.prettyearth.set(event);
  }

  protected getNewPic(): void {
    this.prettyearthService.call();
  }

  protected stopInterval(): void {
    this.prettyearthService.stopInterval();
  }

  protected continueInterval(): void {
    this.prettyearthService.setInterval(this.interval());
  }
}
