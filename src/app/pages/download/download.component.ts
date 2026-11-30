import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PhoneMockupComponent } from '../../shared/components/phone-mockup/phone-mockup.component';
import { PageHeroComponent } from '../../shared/components/page-hero/page-hero.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-download',
  standalone: true,
  imports: [CommonModule, RouterLink, PhoneMockupComponent, PageHeroComponent, RevealDirective, TranslatePipe],
  templateUrl: './download.component.html',
  styleUrl: './download.component.scss',
})
export class DownloadComponent {
  readonly stepIndexes = [0, 1, 2];
}
