import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { SeoService } from './core/seo.service';
import { RichTextComponent } from './shared/rich-text.component';
import { THEME_OPTIONS, Theme, ThemeService } from './shared/theme.service';
import { FONT_OPTIONS, FontStyle, TypographyService } from './shared/typography.service';
import { BACKGROUNDS, BackgroundService, BgKind, startBackground } from './shared/hero-backgrounds';
import {
  ABOUT,
  AWARDS,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  OPEN_SOURCE,
  PROFILE,
  PROJECTS,
  SKILLS,
  experienceYears,
} from './core/profile';

/** One line colour per project, in list order. */
const LINES = ['#e6261f', '#0a5cff', '#00a05a', '#ffb400', '#6b7280', '#d94c8a'];

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RichTextComponent],
  template: `
    <a href="#main" class="skip">Skip to content</a>

    <div class="band" [class.lit]="bg.kind() !== 'none'">
      <canvas #scene class="scene" aria-hidden="true"></canvas>
      <div class="wrap">
        <header class="top">
          <a href="#main" class="brand"><span class="brand-dot" aria-hidden="true">V</span>{{ p.name }}</a>
          <nav class="nav" aria-label="Sections">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#oss">Open source</a>
            <a href="#about">About</a>
          </nav>
          <div class="prefs">
            <label>Theme
              <select id="pref-theme" (change)="setTheme($event)">
                @for (t of themes; track t.id) {<option [value]="t.id" [selected]="theme.theme() === t.id">{{ t.label }}</option>}
              </select>
            </label>
            <label>Font
              <select id="pref-font" (change)="setFont($event)">
                @for (f of fonts; track f.id) {<option [value]="f.id" [selected]="font.font() === f.id">{{ f.label }}</option>}
              </select>
            </label>
            <label>Motion
              <select id="pref-bg" (change)="setBg($event)">
                @for (b of backgrounds; track b.id) {<option [value]="b.id" [selected]="bg.kind() === b.id">{{ b.label }}</option>}
              </select>
            </label>
          </div>
        </header>

        <section class="hero" id="main">
          <div>
            <p class="status">● {{ p.availability }}</p>
            <h1>I build the services behind the screen.</h1>
            <p class="lead">
              Software engineer at Netcracker, Bengaluru. Since 2022: Java and Spring Boot
              services for telecom carriers, GraphQL and REST APIs, Kafka pipelines, Kubernetes.
            </p>
            <div class="btns">
              <a [href]="p.emailUrl" target="_blank" rel="noopener" class="btn btn-solid">Write to me</a>
              <a [href]="p.github" target="_blank" rel="noopener" class="btn">GitHub ↗</a>
              <a [href]="p.linkedin" target="_blank" rel="noopener" class="btn">LinkedIn ↗</a>
            </div>
          </div>
        </section>
      </div>
    </div>

    <div class="wrap">
      <ol class="stops" aria-label="Timeline">
        @for (s of stops; track s.when) {
          <li><span class="stop-dot" aria-hidden="true"></span><b>{{ s.when }}</b><span>{{ s.what }}</span></li>
        }
      </ol>

      <section id="work" class="block">
        <div class="head"><h2>Projects</h2><span>Each on its own line</span></div>
        <ul class="rows">
          @for (pr of projects; track pr.name; let i = $index) {
            <li class="row">
              <span class="dot" [style.border-color]="line(i)" aria-hidden="true"></span>
              <a class="row-name" [href]="pr.live ?? pr.repo" target="_blank" rel="noopener">{{ pr.name }}</a>
              <span class="row-text">{{ pr.blurb }}</span>
              <span class="row-links">
                @if (pr.live) {<a [href]="pr.live" target="_blank" rel="noopener">Live</a>}
                <a [href]="pr.repo" target="_blank" rel="noopener">Code</a>
                <span class="chip" [style.background]="line(i)">{{ pr.tags[2] }}</span>
              </span>
            </li>
          }
        </ul>
      </section>

      <section id="experience" class="split block">
        <div>
          <h2>Experience</h2>
          <p class="side">{{ job.title }}, {{ job.company }}<br />{{ job.period }}</p>
        </div>
        <div>
          <p class="big">{{ job.summary }}</p>
          <ul class="bullets">
            @for (b of job.bullets; track $index) {<li><app-rich [text]="b.text" /></li>}
          </ul>
        </div>
      </section>

      <section id="oss" class="split block">
        <div>
          <h2>Open source</h2>
          <p class="side">Fixes merged into OpenAPI Generator, and a Quarkus bug traced to its root.</p>
        </div>
        <ul class="ruled">
          @for (c of contributions; track c.url) {
            <li>
              <a class="oss" [href]="c.url" target="_blank" rel="noopener">
                <b>{{ c.repo }} #{{ c.number }}</b><span>{{ c.title }}</span>
                <span class="chip chip-green">{{ c.status }}</span>
              </a>
            </li>
          }
        </ul>
      </section>

      <section id="about" class="split block">
        <h2>About</h2>
        <div>
          @for (para of about; track $index) {<p class="big"><app-rich [text]="para" /></p>}
          <dl class="facts">
            @for (g of skills; track g.group) {<dt>{{ g.group }}</dt><dd>{{ g.items.join(', ') }}</dd>}
            <dt>Education</dt><dd>{{ edu.degree }}, {{ edu.school }}, {{ edu.period }}. {{ edu.note }}</dd>
            <dt>Certifications</dt>
            <dd>
              @for (c of certs; track c.url; let last = $last) {<a [href]="c.url" target="_blank" rel="noopener">{{ c.title }}</a> ({{ c.org }}){{ last ? '' : ', ' }}}
            </dd>
          </dl>
        </div>
      </section>

      <section class="cta">
        <h2>Next stop: your team?</h2>
        <a [href]="p.emailUrl" target="_blank" rel="noopener">{{ p.email }} →</a>
      </section>

      <footer class="foot"><span>{{ p.name }}, {{ year }}</span><span>{{ p.location }}, IST</span></footer>
    </div>
  `,
})
export class App {
  protected readonly theme = inject(ThemeService);
  protected readonly font = inject(TypographyService);
  protected readonly bg = inject(BackgroundService);
  protected readonly themes = THEME_OPTIONS;
  protected readonly fonts = FONT_OPTIONS;
  protected readonly backgrounds = BACKGROUNDS;

  protected readonly p = PROFILE;
  protected readonly projects = PROJECTS;
  protected readonly job = EXPERIENCE[0];
  protected readonly about = ABOUT.paragraphs;
  protected readonly skills = SKILLS;
  protected readonly edu = EDUCATION[0];
  protected readonly certs = CERTIFICATIONS;
  protected readonly year = new Date().getFullYear();
  protected readonly contributions = OPEN_SOURCE.flatMap((o) =>
    o.contributions.map((c) => ({ ...c, repo: o.project })),
  );
  protected readonly stops = [
    { when: '2018', what: 'Started B.E. Computer Science at SJB Institute of Technology' },
    { when: '2022', what: 'Graduated with CGPA 8.5 and joined Netcracker in September' },
    { when: '2025', what: `Promoted to Software Engineer. ${AWARDS[0].title}` },
    {
      when: `${experienceYears()}+ yrs`,
      what: `${this.contributions.filter((c) => c.status === 'merged').length} PRs merged into OpenAPI Generator`,
    },
  ];

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('scene');

  constructor() {
    inject(SeoService).apply();
    const destroyRef = inject(DestroyRef);
    let scene: { use(kind: BgKind): void } | undefined;
    afterNextRender(() => {
      scene = startBackground(this.canvas().nativeElement, destroyRef, this.bg.kind());
    });
    effect(() => {
      const kind = this.bg.kind();
      untracked(() => scene?.use(kind));
    });
  }

  protected line(i: number): string {
    return LINES[i % LINES.length];
  }

  protected setTheme(e: Event): void {
    const el = e.target as HTMLSelectElement;
    const r = el.getBoundingClientRect();
    this.theme.set(el.value as Theme, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }

  protected setFont(e: Event): void {
    this.font.set((e.target as HTMLSelectElement).value as FontStyle);
  }

  protected setBg(e: Event): void {
    this.bg.set((e.target as HTMLSelectElement).value as BgKind);
  }
}
