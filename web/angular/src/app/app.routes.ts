import { Routes } from '@angular/router';
import { LocaleShellComponent } from './layout/locale-shell.component';
import { HomePage } from './pages/home.page';
import { WorksPage } from './pages/works.page';
import { WorkDetailPage } from './pages/work-detail.page';
import { ShowroomPage } from './pages/showroom.page';
import { CommissionsPage } from './pages/commissions.page';
import { ProcessPage } from './pages/process.page';
import { AboutPage } from './pages/about.page';
import { ContactPage } from './pages/contact.page';
import { LegalPage } from './pages/legal.page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'en' },
  {
    path: ':lang',
    component: LocaleShellComponent,
    children: [
      { path: '', component: HomePage },
      { path: 'works', component: WorksPage },
      { path: 'works/:slug', component: WorkDetailPage },
      { path: 'showroom', component: ShowroomPage },
      { path: 'commissions', component: CommissionsPage },
      { path: 'process', component: ProcessPage },
      { path: 'about', component: AboutPage },
      { path: 'contact', component: ContactPage },
      { path: 'legal', component: LegalPage },
      { path: '**', redirectTo: '' },
    ],
  },
  { path: '**', redirectTo: 'en' },
];
