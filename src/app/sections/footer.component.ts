import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROFILE } from '../core/profile';
import { PaletteService } from '../shared/command-palette.component';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="u-col flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-10 text-[0.875rem] text-ink-faint">
      <p>© {{ year }} {{ name }}. Built with Angular, hosted on GitHub Pages.</p>
      <button
        type="button"
        (click)="palette.open()"
        class="hidden underline-offset-4 transition-colors hover:text-ink hover:underline lg:inline"
      >
        Press <kbd class="u-kbd">/</kbd> to search
      </button>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly name = PROFILE.name;
  protected readonly palette = inject(PaletteService);
  /** Evaluated at build time during prerender; fine for a copyright line. */
  protected readonly year = new Date().getFullYear();
}
