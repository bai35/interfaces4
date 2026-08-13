import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';

import { NavbarComponent } from './components/navbar/navbar.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

/** Rutas que manejan su propio encabezado (o ninguno) y por lo tanto no
 *  deben mostrar el navbar/sidebar del sistema interno. */
const RUTAS_SIN_CHROME = ['/inicio', '/login', '/registro'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, SidebarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  ocultarChrome = true;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd))
      .subscribe((evento) => {
        this.ocultarChrome = RUTAS_SIN_CHROME.some((ruta) =>
          evento.urlAfterRedirects.startsWith(ruta)
        );
      });
  }
}
