import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { EstudianteService } from '../../services/estudiante.service';
import { Estudiante } from '../../models/estudiante.model';
import { TablaGenericaComponent, ColumnaTabla } from '../shared/tabla-generica/tabla-generica.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';
import { NombreCompletoPipe } from '../../pipes/nombre-completo.pipe';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-estudiantes-lista',
  standalone: true,
  imports: [CommonModule, RouterLink, TablaGenericaComponent, ConfirmDialogComponent],
  templateUrl: './estudiantes-lista.component.html',
})
export class EstudiantesListaComponent implements OnInit {
  estudiantes: Estudiante[] = [];
  columnas: ColumnaTabla<Estudiante>[] = [];
  estudianteAEliminar: Estudiante | null = null;
  mostrarConfirmacion = false;

  private nombreCompletoPipe = new NombreCompletoPipe();

  constructor(
    private estudianteService: EstudianteService,
    private router: Router,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.columnas = [
      { encabezado: 'Nombre completo', valor: (e) => this.nombreCompletoPipe.transform(e) },
      { encabezado: 'DNI', valor: (e) => e.dni },
      { encabezado: 'Correo', valor: (e) => e.correo },
      { encabezado: 'Teléfono', valor: (e) => e.telefono },
    ];

    this.estudianteService.data$.subscribe((estudiantes) => (this.estudiantes = estudiantes));
    this.estudianteService.cargar();
  }

  irANuevo(): void {
    this.router.navigate(['/estudiantes/nuevo']);
  }

  onEditar(estudiante: Estudiante): void {
    this.router.navigate(['/estudiantes/editar', estudiante.id]);
  }

  onPedirEliminar(estudiante: Estudiante): void {
    this.estudianteAEliminar = estudiante;
    this.mostrarConfirmacion = true;
  }

  onConfirmarEliminar(): void {
    if (this.estudianteAEliminar) {
      this.estudianteService.delete(this.estudianteAEliminar.id).subscribe();
    }
    this.cerrarConfirmacion();
  }

  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.estudianteAEliminar = null;
  }
}
