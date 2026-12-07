import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SectionComponent } from '../shared/section.component';
import { RevealDirective } from '../shared/reveal.directive';
import { EDUCATION, AWARDS, CERTIFICATIONS } from '../core/profile';

/**
 * Education, awards and certifications. Each certification links to its
 * public credential, so the claim can be checked.
 */
@Component({
  selector: 'app-education',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionComponent, RevealDirective],
  template: `
    <app-section sectionId="education" heading="Education">
      <div class="max-w-[38rem] space-y-10">
        @for (entry of education; track entry.degree) {
          <div appReveal>
            <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 class="text-[1.125rem] font-semibold text-ink">{{ entry.degree }}</h3>
              <p class="u-num text-[0.875rem] text-ink-faint">{{ entry.period }}</p>
            </div>
            <p class="mt-1 text-[1rem] text-ink-dim">{{ entry.school }}. {{ entry.note }}.</p>
          </div>
        }

        <div appReveal>
          <h3 class="text-[1rem] font-semibold text-ink">Awards</h3>
          <ul class="mt-3 space-y-2 text-[0.9375rem] leading-relaxed text-ink-dim">
            @for (award of awards; track award.title) {
              <li>
                <span class="text-ink">{{ award.title }}</span>, {{ award.org
                }}{{ award.year ? ', ' + award.year : '' }}. {{ award.note }}
              </li>
            }
          </ul>
        </div>

        <div appReveal>
          <h3 class="text-[1rem] font-semibold text-ink">Certifications</h3>
          <ul class="mt-3 space-y-2 text-[0.9375rem] text-ink-dim">
            @for (cert of certifications; track cert.url) {
              <li class="flex flex-wrap justify-between gap-x-6">
                <span>
                  <a [href]="cert.url" target="_blank" rel="noopener noreferrer" class="u-a text-ink">{{
                    cert.title
                  }}</a>, {{ cert.org }}
                </span>
                <span class="u-num text-[0.875rem] text-ink-faint">{{ cert.year }}</span>
              </li>
            }
          </ul>
        </div>
      </div>
    </app-section>
  `,
})
export class EducationComponent {
  protected readonly education: typeof EDUCATION = EDUCATION;
  protected readonly awards: typeof AWARDS = AWARDS;
  protected readonly certifications: typeof CERTIFICATIONS = CERTIFICATIONS;
}
