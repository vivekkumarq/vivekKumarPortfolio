import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SectionComponent } from '../shared/section.component';
import { RevealDirective } from '../shared/reveal.directive';
import { SkillFilterService } from '../shared/skill-filter.service';
import { SKILLS } from '../core/profile';

/**
 * Skills as a plain table of groups. A skill used by at least one project
 * is a button that filters the Projects section; the rest are plain text.
 */
@Component({
  selector: 'app-skills',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionComponent, RevealDirective],
  template: `
    <app-section sectionId="skills" heading="Skills">
      <p appReveal class="mb-8 max-w-[38rem] text-[0.9375rem] leading-relaxed text-ink-faint" role="status">
        @if (filter.active(); as active) {
          Showing projects that use <span class="text-ink">{{ active }}</span>.
          <a href="#projects" class="u-a text-ink-dim">See them</a> or
          <button type="button" (click)="filter.clear()" class="u-a text-ink-dim">show all</button>.
        } @else {
          The underlined ones are used in my projects below. Pick one to see which.
        }
      </p>

      <dl class="grid max-w-[38rem] gap-x-8 gap-y-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
        @for (group of groups; track group.group) {
          <dt appReveal class="text-[0.9375rem] text-ink-faint">{{ group.group }}</dt>
          <dd appReveal class="text-[0.9375rem] leading-relaxed text-ink-dim max-sm:-mt-3">
            @for (item of group.items; track item; let last = $last) {
              @if (filter.isFilterable(item)) {
                <button
                  type="button"
                  (click)="filter.toggle(item)"
                  [attr.aria-pressed]="filter.isActive(item)"
                  class="u-skill"
                  [class.is-on]="filter.isActive(item)"
                >
                  {{ item }}</button
                >{{ last ? '' : ', ' }}
              } @else {
                {{ item }}{{ last ? '' : ', ' }}
              }
            }
          </dd>
        }
      </dl>
    </app-section>
  `,
})
export class SkillsComponent {
  protected readonly filter = inject(SkillFilterService);
  protected readonly groups = SKILLS;
}
