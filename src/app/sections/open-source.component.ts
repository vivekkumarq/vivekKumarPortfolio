import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  OPEN_SOURCE,
  type Contribution,
  type ContributionStatus,
  type OpenSourceProject,
} from '../core/profile';
import { SectionComponent } from '../shared/section.component';
import { RevealDirective } from '../shared/reveal.directive';

/**
 * Upstream contributions, rendered from `OPEN_SOURCE` in the content file.
 * The status word comes from the data, so an approved-but-unmerged PR can
 * never read as merged.
 */
@Component({
  selector: 'app-open-source',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionComponent, RevealDirective],
  template: `
    <app-section
      sectionId="open-source"
      heading="Open source"
      lead="Fixes I've sent upstream to projects I use."
    >
      @for (p of projects; track p.project) {
        <div appReveal class="mb-10 max-w-[38rem] last:mb-0">
          <h3 class="text-[1.125rem] font-semibold text-ink">
            <a [href]="p.repoUrl" target="_blank" rel="noopener noreferrer" class="u-a">{{
              p.owner + '/' + p.project
            }}</a>
          </h3>
          <p class="mt-1 text-[0.875rem] text-ink-faint">
            {{ p.description }} {{ p.stars }} stars.
          </p>

          <ul class="mt-5 space-y-6">
            @for (c of p.contributions; track c.url) {
              <li>
                <p class="text-[1rem] text-ink">
                  <a [href]="c.url" target="_blank" rel="noopener noreferrer" class="u-a">{{
                    c.title
                  }}</a>
                </p>
                <p class="mt-1 text-[0.8125rem] text-ink-faint">
                  {{ ref(c) }} · <span [class.text-ink]="c.status === 'merged'">{{ statusLabel(c.status) }}</span>
                  @if (c.meta) {
                    · {{ c.meta }}
                  }
                </p>
                <p class="mt-2 text-[0.9375rem] leading-relaxed text-ink-dim">{{ c.detail }}</p>
              </li>
            }
          </ul>
        </div>
      }

      <p appReveal class="mt-8 text-[0.9375rem]">
        <a [href]="prSearch" target="_blank" rel="noopener noreferrer" class="u-a text-ink-dim"
          >All my pull requests on GitHub</a
        >
      </p>
    </app-section>
  `,
})
export class OpenSourceComponent {
  protected readonly projects: OpenSourceProject[] = OPEN_SOURCE;

  protected readonly prSearch =
    'https://github.com/pulls?q=is%3Apr+author%3Avivekkumarq+-user%3Avivekkumarq';

  /** "PR #24810" / "Issue #56091". */
  protected ref(c: Contribution): string {
    return `${c.kind === 'pr' ? 'PR' : 'Issue'} #${c.number}`;
  }

  protected statusLabel(s: ContributionStatus): string {
    switch (s) {
      case 'merged':
        return 'merged';
      case 'approved':
        return 'approved, not yet merged';
      case 'resolved':
        return 'resolved';
    }
  }
}
