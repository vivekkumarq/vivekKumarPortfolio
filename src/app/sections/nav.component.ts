import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NAV_LINKS, PROFILE } from '../core/profile';
import { IconComponent } from '../shared/icon.component';
import { FontMenuComponent } from '../shared/font-menu.component';
import { ThemeMenuComponent } from '../shared/theme-menu.component';
import { PaletteService } from '../shared/command-palette.component';

/**
 * Sticky header: name, section links with scroll-spy, the search, type and
 * theme controls, and a sheet of links on phones.
 *
 * Scroll-spy and the scrolled state are wired in `afterNextRender`, which
 * only runs in the browser, so the prerendered HTML is unaffected.
 */
@Component({
  selector: 'app-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, FontMenuComponent, ThemeMenuComponent],
  template: `
    <!-- Over the always-dark hero the header switches its colour tokens to
         light-on-dark (u-on-hero); past the hero it takes the page theme. -->
    <header
      class="fixed inset-x-0 top-0 z-50 transition-colors duration-300"
      [class.u-on-hero]="onHero()"
      [class.border-b]="!onHero()"
      [class.border-line]="!onHero()"
      [style.background-color]="
        onHero()
          ? scrolled()
            ? 'rgb(6 9 18 / 0.7)'
            : 'transparent'
          : 'color-mix(in srgb, var(--c-canvas) 92%, transparent)'
      "
      [style.backdrop-filter]="scrolled() ? 'blur(10px)' : 'none'"
    >
      <nav class="u-col flex h-16 items-center justify-between gap-4" aria-label="Primary">
        <a href="#top" class="u-display -m-2 p-2 text-[1.15rem] whitespace-nowrap text-ink">{{ name }}</a>

        <ul class="hidden items-center gap-4 whitespace-nowrap lg:flex">
          @for (link of links; track link.href) {
            <li>
              <a
                [href]="link.href"
                class="text-[0.875rem] underline-offset-[6px] transition-colors hover:text-ink"
                [class.text-ink]="active() === link.href"
                [class.underline]="active() === link.href"
                [class.text-ink-dim]="active() !== link.href"
                [attr.aria-current]="active() === link.href ? 'true' : null"
              >
                {{ link.label }}
              </a>
            </li>
          }
        </ul>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            (click)="palette.open()"
            class="hidden h-9 w-9 items-center justify-center rounded-md text-ink-dim transition-colors hover:text-ink lg:inline-flex"
            [attr.aria-label]="'Search the site (' + shortcut() + ')'"
            [title]="'Search (' + shortcut() + ')'"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <app-icon name="search" cls="h-4 w-4" />
          </button>

          <app-font-menu />

          <app-theme-menu />

          <button
            type="button"
            (click)="menuOpen.set(!menuOpen())"
            class="inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-dim transition-colors hover:text-ink lg:hidden"
            [attr.aria-expanded]="menuOpen()"
            aria-controls="mobile-menu"
            [attr.aria-label]="menuOpen() ? 'Close menu' : 'Open menu'"
          >
            @if (menuOpen()) {
              <app-icon name="close" cls="h-5 w-5" />
            } @else {
              <app-icon name="menu" cls="h-5 w-5" />
            }
          </button>
        </div>
      </nav>

      @if (menuOpen()) {
        <div id="mobile-menu" class="border-t border-line bg-surface lg:hidden">
          <ul class="u-col flex flex-col py-2">
            @for (link of links; track link.href) {
              <li>
                <a
                  [href]="link.href"
                  (click)="menuOpen.set(false)"
                  class="block border-b border-line-soft py-3 text-[0.95rem] text-ink-dim transition-colors hover:text-ink"
                  [class.text-ink]="active() === link.href"
                >
                  {{ link.label }}
                </a>
              </li>
            }
          </ul>
        </div>
      }
    </header>
  `,
})
export class NavComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly palette = inject(PaletteService);
  /** ⌘K on Apple platforms, Ctrl K elsewhere, decided in the browser. */
  protected readonly shortcut = signal('⌘K');

  protected readonly links = NAV_LINKS;
  protected readonly name = PROFILE.name;
  /** True while the header still sits over the dark hero. */
  protected readonly onHero = signal(true);

  protected readonly menuOpen = signal(false);
  protected readonly scrolled = signal(false);
  protected readonly active = signal<string>('');

  constructor() {
    afterNextRender(() => {
      if (!/Mac|iPhone|iPad/.test(navigator.platform)) this.shortcut.set('Ctrl K');
      this.watchScroll();
      this.watchSections();
    });
  }

  private watchScroll(): void {
    const onScroll = () => {
      this.scrolled.set(window.scrollY > 12);
      const hero = document.getElementById('top');
      this.onHero.set(!!hero && window.scrollY < hero.offsetHeight - 72);
      if (this.onHero()) this.active.set('');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    this.destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
  }

  /** Scroll-spy: marks whichever section currently owns the viewport. */
  private watchSections(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    const sections = this.links
      .map((link) => document.querySelector<HTMLElement>(link.href))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) this.active.set(`#${entry.target.id}`);
        }
      },
      // A band across the upper-middle of the viewport, so the mark moves
      // when a section reaches reading position.
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
    );

    for (const section of sections) observer.observe(section);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}
