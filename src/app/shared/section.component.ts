import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RevealDirective } from './reveal.directive';

/**
 * Standard section frame: a hairline rule, the heading in a narrow left
 * column on wide screens, and the content beside it. Every section uses it
 * so the page keeps one rhythm from top to bottom.
 *
 *   <app-section sectionId="projects" heading="Projects" lead="…">…</app-section>
 */
@Component({
  selector: 'app-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective],
  template: `
    <section [id]="sectionId()" class="scroll-mt-16">
      <div
        class="u-col grid gap-x-10 gap-y-6 border-t border-line py-14 md:grid-cols-[9rem_minmax(0,1fr)] md:py-16"
      >
        <h2 appReveal class="u-display text-[1.6rem] leading-tight text-ink md:text-[1.35rem]">
          {{ heading() }}
        </h2>

        <div class="min-w-0">
          @if (lead()) {
            <p appReveal class="mb-8 max-w-[38rem] text-[1.0625rem] leading-relaxed text-ink-dim">
              {{ lead() }}
            </p>
          }
          <ng-content />
        </div>
      </div>
    </section>
  `,
})
export class SectionComponent {
  /** Anchor target, e.g. "projects". */
  readonly sectionId = input.required<string>();
  readonly heading = input.required<string>();
  readonly lead = input<string>('');
}
