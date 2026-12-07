import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PROFILE, PROJECTS, type Project } from '../core/profile';
import { SectionComponent } from '../shared/section.component';
import { RevealDirective } from '../shared/reveal.directive';
import { SkillFilterService } from '../shared/skill-filter.service';

/**
 * Projects as a plain list in the order of PROJECTS. The name links to the
 * live site when there is one, otherwise to the source.
 *
 * An active skill from the Skills section narrows the list to the projects
 * tagged with it.
 */
@Component({
  selector: 'app-projects',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionComponent, RevealDirective],
  template: `
    <app-section sectionId="projects" heading="Projects">
      @if (filter.active(); as active) {
        <p class="mb-8 text-[0.9375rem] text-ink-faint" role="status">
          {{ visible().length }} of {{ total }} use <span class="text-ink">{{ active }}</span>.
          <button type="button" (click)="filter.clear()" class="u-a text-ink-dim">Show all</button>
        </p>
      }

      <ul class="max-w-[38rem] divide-y divide-line">
        @for (p of visible(); track p.name) {
          <li appReveal class="py-7 first:pt-0 last:pb-0">
            <h3 class="text-[1.125rem] font-semibold text-ink">
              <a [href]="p.live ?? p.repo" target="_blank" rel="noopener noreferrer" class="u-a">{{
                p.name
              }}</a>
            </h3>
            <p class="mt-1 text-[1rem] text-ink">{{ p.blurb }}</p>
            <p class="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-dim">{{ p.detail }}</p>
            <p class="mt-3 text-[0.875rem] text-ink-faint">
              {{ p.tags.join(', ') }}
            </p>
            <p class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem]">
              @if (p.live; as live) {
                <a [href]="live" target="_blank" rel="noopener noreferrer" class="u-a text-ink"
                  >Visit the site</a
                >
              }
              <a [href]="p.repo" target="_blank" rel="noopener noreferrer" class="u-a text-ink-dim"
                >Source code</a
              >
            </p>
          </li>
        }
      </ul>

      <p appReveal class="mt-10 text-[0.9375rem]">
        <a [href]="github" target="_blank" rel="noopener noreferrer" class="u-a text-ink-dim"
          >Everything else is on GitHub</a
        >
      </p>
    </app-section>
  `,
})
export class ProjectsComponent {
  protected readonly filter = inject(SkillFilterService);

  protected readonly total = PROJECTS.length;
  protected readonly github = PROFILE.github;

  protected readonly visible = computed<Project[]>(() => {
    const active = this.filter.active();
    if (!active) return PROJECTS;
    const key = active.toLowerCase();
    return PROJECTS.filter((p) => p.tags.some((t) => t.toLowerCase() === key));
  });
}
