import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { EXPERIENCE, type Role } from '../core/profile';
import { RevealDirective } from '../shared/reveal.directive';
import { RichTextComponent } from '../shared/rich-text.component';
import { SectionComponent } from '../shared/section.component';

/** How much of each role to show. */
export type ExperienceView = 'quick' | 'deep';

/**
 * Experience, written like a CV entry. A switch chooses between the short
 * version (two lines per role) and the full one (summary and every bullet).
 *
 * Both versions stay in the DOM so the prerendered HTML carries everything;
 * the hidden one is collapsed and `inert`, out of the tab order and away
 * from screen readers.
 */
@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionComponent, RevealDirective, RichTextComponent],
  template: `
    <app-section sectionId="experience" heading="Experience">
      <p appReveal class="mb-8 flex gap-4 text-[0.875rem] text-ink-faint" role="group" aria-label="How much detail">
        Show
        <button
          type="button"
          (click)="mode.set('quick')"
          [attr.aria-pressed]="mode() === 'quick'"
          class="underline-offset-4 transition-colors hover:text-ink"
          [class.text-ink]="mode() === 'quick'"
          [class.underline]="mode() === 'quick'"
        >
          the short version
        </button>
        <button
          type="button"
          (click)="mode.set('deep')"
          [attr.aria-pressed]="mode() === 'deep'"
          class="underline-offset-4 transition-colors hover:text-ink"
          [class.text-ink]="mode() === 'deep'"
          [class.underline]="mode() === 'deep'"
        >
          everything
        </button>
      </p>

      @for (role of experience; track role.company) {
        <article appReveal class="max-w-[38rem]">
          <header class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 class="text-[1.125rem] font-semibold text-ink">
              {{ role.title }},
              @if (role.companyUrl; as url) {
                <a [href]="url" target="_blank" rel="noopener noreferrer" class="u-a">{{
                  role.company
                }}</a>
              } @else {
                {{ role.company }}
              }
            </h3>
            <p class="u-num text-[0.875rem] font-normal text-ink-faint">{{ role.period }}</p>
          </header>
          <p class="mt-1 text-[0.875rem] text-ink-faint">{{ role.location }} · {{ role.employment }}</p>

          <div class="u-collapse" [class.is-open]="mode() === 'quick'" [attr.inert]="mode() === 'quick' ? null : ''">
            <div>
              <ul class="u-list mt-5">
                @for (line of role.quick; track line) {
                  <li><app-rich [text]="line" /></li>
                }
              </ul>
            </div>
          </div>

          <div class="u-collapse" [class.is-open]="mode() === 'deep'" [attr.inert]="mode() === 'deep' ? null : ''">
            <div>
              <p class="mt-5 text-[1rem] leading-relaxed text-ink-dim">{{ role.summary }}</p>
              <ul class="u-list mt-4">
                @for (bullet of role.bullets; track bullet.text) {
                  <li>
                    <app-rich [text]="bullet.text" />
                    @if (bullet.metric; as metric) {
                      <span class="text-ink"> ({{ metric.value }} {{ metric.label }})</span>
                    }
                  </li>
                }
              </ul>
            </div>
          </div>

          <p class="mt-5 text-[0.875rem] leading-relaxed text-ink-faint">
            {{ role.stack.join(', ') }}
          </p>
        </article>
      }
    </app-section>
  `,
})
export class ExperienceComponent {
  protected readonly experience: Role[] = EXPERIENCE;
  protected readonly mode = signal<ExperienceView>('quick');
}
