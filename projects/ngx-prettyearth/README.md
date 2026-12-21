# ngx-prettyearth [![version](https://img.shields.io/npm/v/ngx-prettyearth?style=flat-square)](https://www.npmjs.com/package/ngx-prettyearth)

Angular standalone component and Signal-first service to show random pictures from the Google Earth Image Gallery — built with Angular 22 Signals and `httpResource` (`HttpClient`), with **zero RxJS or Axios dependencies**.

> Inspired by [EarthView](https://github.com/limhenry/earthview) & [PrettyEarth](https://github.com/evertdespiegeleer/PrettyEarth).

---

## Contents

- [Demo](#demo)
- [Requirements](#requirements)
- [Install](#install)
- [Setup](#setup)
- [Usage](#usage)
  - [Component](#component)
  - [Service (100% Signals)](#service-100-signals)
- [API Reference](#api-reference)
  - [Component Inputs, Outputs & Signals](#component-inputs-outputs--signals)
  - [Component Methods](#component-methods)
  - [Service Signals & Methods](#service-signals--methods)
  - [Interfaces](#interfaces)
- [Migrating from v0.x to v2.0](#migrating-from-v0x-to-v20)
- [Support](#support)
- [License](#license)

---

## Demo

See live demo [here](https://carlitxs.github.io/ngx-prettyearth/).

---

## Requirements

- Angular `>= 22.0.0`
- Zero external HTTP dependencies (`apisauce` / `axios` removed — uses Angular's built-in `httpResource` backed by `HttpClient`)
- Pure Angular Signals API (no RxJS imports in the library)

---

## Install

```bash
npm install ngx-prettyearth
```

---

## Setup

Make sure Angular's `HttpClient` is provided in your application (for example, in `app.config.ts`):

```typescript
import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient()],
};
```

> If your app doesn't already register `provideHttpClient()`, you can alternatively use `provideNgxPrettyearth()` exported by this package.

---

## Usage

### Component

Import `NgxPrettyearthComponent` directly in your standalone component (or in an `NgModule`'s `imports` array):

```typescript
import { Component, signal } from '@angular/core';
import { IPrettyearth, NgxPrettyearthComponent } from 'ngx-prettyearth';

@Component({
  selector: 'app-example',
  imports: [NgxPrettyearthComponent],
  template: `
    <ngx-prettyearth [interval]="10000" (imageChange)="onChange($event)">
      @if (prettyearth(); as current) {
        <div class="content">
          <h4>{{ current.region }}</h4>
          <h2>{{ current.country }}</h2>
        </div>
      }
    </ngx-prettyearth>
  `,
})
export class ExampleComponent {
  prettyearth = signal<IPrettyearth | null>(null);

  onChange(event: IPrettyearth): void {
    this.prettyearth.set(event);
  }
}
```

Minimal usage without options:

```html
<ngx-prettyearth />
```

### Service (100% Signals)

If you prefer to build your own UI, inject `NgxPrettyearthService` and read its Signals directly:

```typescript
import { Component, inject } from '@angular/core';
import { NgxPrettyearthService } from 'ngx-prettyearth';

@Component({
  selector: 'app-custom',
  template: `
    @if (prettyearth(); as current) {
      <img [src]="current.image" [alt]="current.country" />
    }
    <button type="button" (click)="next()" [disabled]="loading()">Next</button>
  `,
})
export class CustomComponent {
  private readonly prettyearthService = inject(NgxPrettyearthService);
  protected readonly prettyearth = this.prettyearthService.prettyearth;
  protected readonly loading = this.prettyearthService.loading;

  next(): void {
    this.prettyearthService.call();
  }
}
```

---

## API Reference

### Component Inputs, Outputs & Signals

| Name          | Kind     | Type                    | Description                                                          |
| ------------- | -------- | ----------------------- | -------------------------------------------------------------------- |
| `interval`    | `input`  | `number \| undefined`   | Time interval in milliseconds to switch to a random image (`>= 1000`) |
| `imageChange` | `output` | `IPrettyearth`          | Emits whenever the displayed EarthView image changes                 |
| `prettyearth` | `Signal` | `IPrettyearth \| null`  | Current image exposed as a read-only Signal                          |
| `loading`     | `Signal` | `boolean`               | Whether the EarthView gallery request is currently loading           |
| `error`       | `Signal` | `Error \| undefined`    | Last fetch error, if any                                             |

### Component Methods

- `getRandomPic(): void` — Loads a new random picture.

### Service Signals & Methods

| Member / Method          | Type / Return                 | Description                                                                                      |
| ------------------------ | ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `prettyearth`            | `Signal<IPrettyearth \| null>`| Current image exposed as a read-only Angular Signal                                              |
| `images`                 | `Signal<IPrettyearth[]>`      | Cached gallery list fetched once via `httpResource`                                              |
| `loading`                | `Signal<boolean>`             | Whether the EarthView gallery request is currently loading                                       |
| `error`                  | `Signal<Error \| undefined>`  | Last fetch error, or `undefined` if none                                                         |
| `isIntervalActive`       | `Signal<boolean>`             | Whether automatic image rotation is currently active                                             |
| `call()`                 | `void`                        | Picks a random image (caching the gallery via `httpResource`) and stores it in `localStorage`    |
| `setInterval(ms = 5000)` | `void`                        | Starts/restarts automatic rotation (`ms >= 1000`)                                                |
| `stopInterval()`         | `void`                        | Stops the active rotation interval                                                               |
| `destroy()`              | `void`                        | Stops the interval, clears `localStorage`, and resets current state                              |

### Interfaces

```typescript
export interface IPrettyearth {
  country: string;
  image: string;
  map: string;
  region: string;
}
```

---

## Migrating from v0.x to v2.0

- **Angular 22+ & Standalone**: `NgxPrettyearthModule` was removed. Import `NgxPrettyearthComponent` directly in `imports`.
- **No `apisauce` / `axios`**: Uninstall `apisauce` and ensure `provideHttpClient()` is registered in your app providers.
- **100% Signals (no RxJS)**: `service.prettyearth` is now a read-only `Signal<IPrettyearth | null>` instead of a `BehaviorSubject`, powered internally by `httpResource`.
- **Output renamed**: `(change)` was renamed to `(imageChange)` to avoid colliding with the native DOM `change` event.

---

## Support

You can help me 😊 [Issues](https://github.com/cArlitXs/ngx-prettyearth/issues).

---

## License

`ngx-prettyearth` is available under the MIT license.

---

## ☕ Coffee!

[<img src="https://user-images.githubusercontent.com/1685680/61808727-4925de00-ae3c-11e9-9d60-66bef358fd8e.png" alt="Buy me a coffee" width="180"/>](https://www.buymeacoffee.com/carlitxs "Buy me a coffee")
