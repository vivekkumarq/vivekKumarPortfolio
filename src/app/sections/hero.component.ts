import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { PROFILE, experienceYearsWord } from '../core/profile';
import {
  BACKGROUNDS,
  BackgroundService,
  startBackground,
  type BgKind,
} from '../shared/hero-backgrounds';

const IST_OFFSET_MIN = 330;

/**
 * Opening screen: a short introduction in the first person over the chosen
 * animated background, with the local time in Bengaluru.
 *
 * The text enters through the pure-CSS u-enter sequence, so it paints from
 * the prerendered HTML without waiting for JavaScript. The canvas and the
 * clock start after hydration.
 */
@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="top" class="u-hero">
      <canvas
        #net
        class="pointer-events-none absolute inset-0 -z-[2] h-full w-full transition-opacity duration-300"
        aria-hidden="true"
      ></canvas>
      <div class="u-hero-tint" aria-hidden="true"></div>

      <div class="u-col pt-36 pb-14 sm:pt-44">
        <p class="u-enter text-[0.95rem] text-white/65">
          {{ profile.role }} in {{ city }}
        </p>

        <h1
          class="u-enter u-display mt-4 text-[clamp(2.75rem,7vw,4.5rem)] leading-[1.02] text-white"
          style="--d: 80ms"
        >
          Hi, I'm Vivek.
        </h1>

        <div
          class="u-enter mt-7 max-w-[36rem] space-y-4 text-[1.125rem] leading-relaxed text-white/80"
          style="--d: 180ms"
        >
          <p>
            I build backend services for telecom carriers at
            <a [href]="companyUrl" target="_blank" rel="noopener noreferrer" class="u-a text-white"
              >{{ profile.company }}</a
            >: Java and Spring Boot, GraphQL and REST APIs, and Kafka pipelines running on
            Kubernetes. I've been doing it for {{ years }} years.
          </p>
          <p>
            I'm open to backend and platform roles. Email is the quickest way to reach me.
          </p>
        </div>

        <p
          class="u-enter mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[1rem] text-white"
          style="--d: 260ms"
        >
          <a [href]="profile.emailUrl" target="_blank" rel="noopener noreferrer" class="u-a">{{
            profile.email
          }}</a>
          <a [href]="profile.github" target="_blank" rel="noopener noreferrer" class="u-a">GitHub</a>
          <a [href]="profile.linkedin" target="_blank" rel="noopener noreferrer" class="u-a"
            >LinkedIn</a
          >
        </p>

        <div
          class="u-enter mt-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-[0.85rem] text-white/55"
          style="--d: 340ms"
        >
          <p class="min-h-[1.25rem]">
            @if (localTime()) {
              It's {{ localTime() }} in Bengaluru{{ offsetText() }}.
            }
          </p>

          <label class="flex items-center gap-2">
            Background
            <select
              class="u-select"
              [value]="bg.kind()"
              (change)="pick($event)"
              aria-label="Choose the background animation"
            >
              @for (b of backgrounds; track b.id) {
                <option [value]="b.id" [selected]="bg.kind() === b.id">{{ b.label }}</option>
              }
            </select>
          </label>
        </div>
      </div>
    </section>
  `,
})
export class HeroComponent {
  protected readonly profile = PROFILE;
  protected readonly city = PROFILE.location.split(',')[0];
  protected readonly years = experienceYearsWord();
  protected readonly companyUrl = 'https://www.netcracker.com/';

  private readonly net = viewChild.required<ElementRef<HTMLCanvasElement>>('net');

  protected readonly bg = inject(BackgroundService);
  protected readonly backgrounds = BACKGROUNDS;

  /** Filled in after hydration; empty in the prerendered HTML. */
  protected readonly localTime = signal('');
  protected readonly offsetText = signal('');

  constructor() {
    const destroyRef = inject(DestroyRef);
    let scene: { use(kind: BgKind): void } | undefined;
    afterNextRender(() => {
      this.startClock(destroyRef);
      scene = startBackground(this.net().nativeElement, destroyRef, this.bg.kind());
    });
    // Switch scenes when the choice changes, from here or the command menu.
    effect(() => {
      const kind = this.bg.kind();
      untracked(() => scene?.use(kind));
    });
  }

  protected pick(event: Event): void {
    this.bg.set((event.target as HTMLSelectElement).value as BgKind);
  }

  private startClock(destroyRef: DestroyRef): void {
    const ist = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
    });

    // How far Bengaluru is from the visitor, fixed for the page view.
    const diff = IST_OFFSET_MIN + new Date().getTimezoneOffset();
    if (diff !== 0) {
      const h = Math.floor(Math.abs(diff) / 60);
      const m = Math.abs(diff) % 60;
      const span = [h ? `${h}h` : '', m ? `${m}m` : ''].filter(Boolean).join(' ');
      this.offsetText.set(`, ${span} ${diff > 0 ? 'ahead of' : 'behind'} you`);
    }

    const tick = () => this.localTime.set(ist.format(new Date()).toLowerCase());
    tick();
    const timer = setInterval(tick, 15_000);
    destroyRef.onDestroy(() => clearInterval(timer));
  }
}
