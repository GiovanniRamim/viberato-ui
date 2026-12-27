import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
} from '@angular/core';
import { ViberatoPlaybackService } from '../../services/playback.service';
import { ViberatoButtonComponent } from './button.component';

/**
 * Shows a play element, or a pause element while a song is playing or loading.
 * Project your own with the `viberatoPlayElement` and `viberatoPauseElement`
 * attributes. Each should contain a button, so that it works with the keyboard.
 */
@Component({
  selector: 'viberato-play-pause-toggle-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ViberatoButtonComponent],
  template: `<span [hidden]="playing()">
      <ng-content select="[viberatoPlayElement]">
        <viberato-button>Play</viberato-button>
      </ng-content>
    </span>
    <span [hidden]="!playing()">
      <ng-content select="[viberatoPauseElement]">
        <viberato-button>Pause</viberato-button>
      </ng-content>
    </span>`,
  styles: `span:not([hidden]) { display: block; }`,
  host: { class: 'b-block', '(click)': 'toggle()' },
})
export class ViberatoPlayPauseToggleButtonComponent {
  private readonly playback = inject(ViberatoPlaybackService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  readonly playing = computed(() => this.playback.state() === 'Playing' || this.playback.loading());

  toggle(): void {
    const hadFocus = this.host.contains(document.activeElement);
    if (this.playing()) this.playback.pause();
    else this.playback.play();

    // The focused button is now hidden, so move focus to the one that replaced it.
    if (hadFocus) {
      afterNextRender(
        () => this.host.querySelector<HTMLElement>(':scope > span:not([hidden]) button')?.focus(),
        { injector: this.injector },
      );
    }
  }
}
