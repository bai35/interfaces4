import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router';

interface TarjetaAcceso {
  ruta: string;
  icono: string;
  etiqueta: string;
}

interface Institucion {
  nombre: string;
  icono?: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  tarjetas: TarjetaAcceso[] = [
    { ruta: '/estudiantes', icono: '👩‍🎓', etiqueta: 'Estudiante' },
    { ruta: '/cursos', icono: '📘', etiqueta: 'Curso' },
    { ruta: '/docentes', icono: '🧑‍🏫', etiqueta: 'Docentes' },
    { ruta: '/matriculas', icono: '📝', etiqueta: 'Matrícula' },
  ];

  /** Tarjeta de acceso a Usuarios, visible solo para el rol admin. */
  get tarjetasVisibles(): TarjetaAcceso[] {
    if (this.auth.esAdmin()) {
      return [...this.tarjetas, { ruta: '/usuarios', icono: '🛡️', etiqueta: 'Usuarios' }];
    }
    return this.tarjetas;
  }

  instituciones: Institucion[] = [
    { nombre: 'USA' },
    { nombre: 'UBA' },
    { nombre: 'OXFORD', icono: '🎓' },
    { nombre: 'VATEL' },
    { nombre: 'CIT' },
    { nombre: 'IEN' },
    { nombre: 'MIT', icono: '🏛️' },
    { nombre: 'MIT', icono: '🏛️' },
    { nombre: 'MIT', icono: '🏛️' },
  ];

  soluciones = [
    { titulo: 'Sistema de gestión', descripcion: 'Estudiantes y docentes centralizados' },
    { titulo: 'Sistema de gestión', descripcion: 'Cursos y matrículas al día' },
    { titulo: 'Sistema de gestión', descripcion: 'Historial académico claro' },
  ];

  irA(idSeccion: string): void {
    document.getElementById(idSeccion)?.scrollIntoView({ behavior: 'smooth' });
  }
  
  constructor(private auth: AuthService, private router: Router) {}

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
  
}



