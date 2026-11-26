import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PROFILE, PROJECTS, type Project } from '../core/profile';
import { SectionComponent } from '../shared/section.component';
import { RevealDirective } from '../shared/reveal.directive';
import { IconComponent } from '../shared/icon.component';
import { TechIconComponent, techSlug } from '../shared/tech-icon.component';
import { SkillFilterService } from '../shared/skill-filter.service';

/** Tags too common across projects to tell one project's mark from another's. */
const COMMON = new Set(['java', 'spring boot', 'postgresql', 'typescript']);

/** Accent gradient per project, by position in PROJECTS. */
const ACCENTS = [
  ['#0ea5e9', '#6366f1'],
  ['#a855f7', '#ec4899'],
  ['#f97316', '#e11d48'],
  ['#22c55e', '#0d9488'],
  ['#6366f1', '#a855f7'],
  ['#14b8a6', '#0f766e'],
];

/**
 * Projects as a list: one row per project, everything visible, in the order
 * of PROJECTS. The project name links straight to the live site when there
 * is one, otherwise to the source, so a single click always leaves the page.
 *
 * The list reacts to SkillFilterService: an active skill narrows it to the
 * projects tagged with that technology.
 */
@Component({
  selector: 'app-projects',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionComponent, RevealDirective, IconComponent, TechIconComponent],
  template: `
    <app-section
      sectionId="projects"
      index="05"
      eyebrow="Things I've built"
      heading="Projects"
      [lead]="lead"
    >
      <!-- Active filter chip -->
      @if (filter.active(); as active) {
        <div class="mb-5 flex flex-wrap items-center gap-3" role="status">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-accent bg-accent/10 px-3.5 py-1.5 text-[0.8rem] font-semibold text-accent"
          >
            <app-tech-icon [name]="active" cls="h-3.5 w-3.5" />
            {{ active }}
            <span class="font-medium opacity-75">· {{ visible().length }} of {{ total }}</span>
          </span>
          <button type="button" (click)="filter.clear()" class="u-btn u-btn-soft min-h-9 px-3.5">
            <app-icon name="close" cls="h-3.5 w-3.5" />
            Show all
          </button>
        </div>
      }

      <ol class="grid gap-3">
        @for (p of visible(); track p.name; let i = $index) {
          <li appReveal [i]="i % 4">
            <article
              class="u-card grid gap-5 p-5 md:grid-cols-[3.25rem_minmax(0,1fr)_auto] md:items-start md:gap-6 md:p-6"
            >
              <!-- Mark: the project's most distinctive technology -->
              <span
                class="relative hidden h-13 w-13 place-items-center overflow-hidden rounded-2xl text-white md:grid"
                [style.background]="accent(p)"
                aria-hidden="true"
              >
                @if (signature(p); as tech) {
                  <app-tech-icon [name]="tech" cls="h-6 w-6" />
                } @else {
                  <app-icon name="code" cls="h-6 w-6" />
                }
              </span>

              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <span class="u-num text-[0.8rem] text-ink-faint">{{ pad(i) }}</span>
                  <h3 class="text-[1.25rem] leading-tight font-bold tracking-tight">
                    <a
                      [href]="p.live ?? p.repo"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="group inline-flex items-center gap-1.5 text-ink transition-colors hover:text-accent"
                    >
                      {{ p.name }}
                      <app-icon
                        name="arrow-up-right"
                        cls="h-4 w-4 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                      />
                    </a>
                  </h3>
                  @if (p.live) {
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full bg-green/12 px-2.5 py-0.5 text-[0.7rem] font-semibold text-green"
                    >
                      <span class="u-live h-1.5 w-1.5"></span>
                      Live
                    </span>
                  }
                  @if (p.featured) {
                    <span
                      class="rounded-full bg-violet/12 px-2.5 py-0.5 text-[0.7rem] font-semibold text-violet"
                    >
                      Featured
                    </span>
                  }
                </div>

                <p class="mt-1.5 text-[0.975rem] font-medium text-ink">{{ p.blurb }}</p>
                <p class="mt-2 max-w-3xl text-[0.9rem] leading-relaxed text-ink-dim">
                  {{ p.detail }}
                </p>

                <ul class="mt-3.5 flex flex-wrap gap-1.5">
                  @for (t of p.tags; track t) {
                    <li
                      class="inline-flex items-center gap-1.5 rounded-full border border-line bg-raised px-2.5 py-0.5 text-[0.75rem] font-medium text-ink-dim"
                    >
                      <app-tech-icon [name]="t" cls="h-3.5 w-3.5" />
                      {{ t }}
                    </li>
                  }
                </ul>
              </div>

              <div class="flex flex-wrap gap-2 md:flex-col md:items-stretch">
                @if (p.live; as live) {
                  <a
                    [href]="live"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="u-btn u-btn-accent"
                    [attr.aria-label]="'Open the live ' + p.name + ' site'"
                  >
                    <app-icon name="globe" cls="h-4 w-4" />
                    Visit live
                  </a>
                }
                <a
                  [href]="p.repo"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="u-btn u-btn-soft"
                  [attr.aria-label]="'View the ' + p.name + ' source on GitHub'"
                >
                  <app-icon name="github" cls="h-4 w-4" />
                  Source
                </a>
              </div>
            </article>
          </li>
        }
      </ol>

      <div appReveal class="mt-6">
        <a
          [href]="github"
          target="_blank"
          rel="noopener noreferrer"
          class="u-link-underline inline-flex min-h-11 items-center gap-2 text-[0.9rem] font-medium text-ink transition-colors hover:text-accent"
        >
          All repositories on GitHub
          <app-icon name="arrow-up-right" cls="h-4 w-4" />
        </a>
      </div>
    </app-section>
  `,
})
export class ProjectsComponent {
  protected readonly lead =
    'Products I build and ship end to end — a live examination platform, event-driven backends, billing logic, API tooling and a static publishing platform.';

  protected readonly filter = inject(SkillFilterService);

  protected readonly total = PROJECTS.length;
  protected readonly github = PROFILE.github;

  protected readonly visible = computed<Project[]>(() => {
    const active = this.filter.active();
    if (!active) return PROJECTS;
    const key = active.toLowerCase();
    return PROJECTS.filter((p) => p.tags.some((t) => t.toLowerCase() === key));
  });

  protected accent(p: Project): string {
    const [a, b] = ACCENTS[PROJECTS.indexOf(p) % ACCENTS.length];
    return `linear-gradient(135deg, ${a}, ${b})`;
  }

  /** The last distinctive tag that has a brand mark, else the first that does. */
  protected signature(p: Project): string | undefined {
    const marked = p.tags.filter((t) => techSlug(t));
    return [...marked].reverse().find((t) => !COMMON.has(t.toLowerCase())) ?? marked[0];
  }

  /** 0 → "01". */
  protected pad(i: number): string {
    return String(i + 1).padStart(2, '0');
  }
}
