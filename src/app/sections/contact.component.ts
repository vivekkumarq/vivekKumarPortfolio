import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { PROFILE } from '../core/profile';
import { SectionComponent } from '../shared/section.component';
import { RevealDirective } from '../shared/reveal.directive';

/**
 * Contact: the email address, written out, with a copy button. No form: a
 * static site has nowhere to send one, and a form that drops messages is
 * worse than none.
 */
@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionComponent, RevealDirective],
  template: `
    <app-section sectionId="contact" heading="Contact">
      <div appReveal class="max-w-[38rem] space-y-5 text-[1.0625rem] leading-relaxed text-ink-dim">
        <p>
          If you're hiring for backend or platform work, or want to talk about system design, APIs
          or anything Java and Spring, write to me. I read everything that arrives.
        </p>
        <p class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <a
            [href]="profile.emailUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="u-a u-display text-[1.5rem] text-ink"
            >{{ profile.email }}</a
          >
          <button
            type="button"
            (click)="copyEmail()"
            class="text-[0.875rem] text-ink-faint underline underline-offset-4 transition-colors hover:text-ink"
          >
            {{ copied() ? 'Copied' : 'Copy address' }}
          </button>
        </p>
        <p class="text-[0.9375rem]">
          I'm also on
          <a [href]="profile.linkedin" target="_blank" rel="noopener noreferrer" class="u-a text-ink">LinkedIn</a>
          and
          <a [href]="profile.github" target="_blank" rel="noopener noreferrer" class="u-a text-ink">GitHub</a>,
          and based in {{ profile.location }}.
        </p>
      </div>

      <p class="sr-only" role="status" aria-live="polite">
        {{ copied() ? 'Email address copied to clipboard' : '' }}
      </p>
    </app-section>
  `,
})
export class ContactComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly profile = PROFILE;
  protected readonly copied = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      this.copied.set(true);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.copied.set(false), 2000);
      this.destroyRef.onDestroy(() => clearTimeout(this.timer));
    } catch {
      // Clipboard can be blocked. The address is visible and selectable
      // either way, so there is nothing to recover.
    }
  }
}
