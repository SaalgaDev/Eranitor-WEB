import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

/** Página de download do app Android (APK), com QR Code para o celular. */
@Component({
  selector: 'app-android',
  standalone: true,
  imports: [RouterLink, RevealDirective, TranslatePipe],
  templateUrl: './android.component.html',
  styleUrl: './android.component.scss',
})
export class AndroidComponent {
  readonly apkUrl = 'https://www.mediafire.com/file/e0cjwt35j3tbrho/Eranitor-v1.0.0.apk/file';
  readonly versao = '1.0.0';
  readonly passos = [0, 1, 2, 3];
}
