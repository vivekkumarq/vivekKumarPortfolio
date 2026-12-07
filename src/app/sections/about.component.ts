import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ABOUT } from '../core/profile';
import { SectionComponent } from '../shared/section.component';
import { RevealDirective } from '../shared/reveal.directive';
import { RichTextComponent } from '../shared/rich-text.component';

/** A few paragraphs about me, from ABOUT in the content file. */
@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionComponent, RevealDirective, RichTextComponent],
  template: `
    <app-section sectionId="about" heading="About">
      <div class="max-w-[38rem] space-y-5">
        @for (para of paragraphs; track $index) {
          <p appReveal class="text-[1.0625rem] leading-[1.75] text-ink-dim">
            <app-rich [text]="para" />
          </p>
        }
      </div>
    </app-section>
  `,
})
export class AboutComponent {
  protected readonly paragraphs = ABOUT.paragraphs;
}
