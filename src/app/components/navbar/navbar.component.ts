import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

/**
 * Navbar superior: ahora solo muestra marca + usuario activo.
 * La navegación (Estudiantes, Docentes, Cursos...) y el "Cerrar sesión"
 * viven en el sidebar para no duplicar los mismos links en dos lugares.
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}
}
