import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatriculaService } from '../../services/matricula.service';
import { EstudianteService } from '../../services/estudiante.service';
import { CursoService } from '../../services/curso.service';
import { Matricula, EstadoMatricula } from '../../models/matricula.model';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';
import { EstadoMatriculaPipe } from '../../pipes/estado-matricula.pipe';
import { NotaPipe } from '../../pipes/nota.pipe';
import { EstadoFilaDirective } from '../../directives/estado-fila.directive';
import { VacioDirective } from '../../directives/vacio.directive';

interface FilaMatricula {
  matricula: Matricula;
  nombreEstudiante: string;
  nombreCurso: string;
}

@Component({
  selector: 'app-matriculas-lista',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ConfirmDialogComponent,
    EstadoMatriculaPipe,
    NotaPipe,
    EstadoFilaDirective,
    VacioDirective,
  ],
  templateUrl: './matriculas-lista.component.html',
})
export class MatriculasListaComponent implements OnInit {
  filas: FilaMatricula[] = [];
  matriculaAEliminar: Matricula | null = null;
  mostrarConfirmacion = false;

  // Panel de cambio de estado/nota
  matriculaEnEdicion: FilaMatricula | null = null;
  nuevoEstado: EstadoMatricula = 'activa';
  nuevaNota: number | null = null;

  constructor(
    private matriculaService: MatriculaService,
    private estudianteService: EstudianteService,
    private cursoService: CursoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Se arma la vista cada vez que cambian las matrículas (data$),
    // usando el caché ya cargado de estudiantes y cursos.
    this.matriculaService.data$.subscribe((matriculas) => {
      this.filas = matriculas.map((m) => {
        const est = this.estudianteService.getById(m.estudianteId);
        const cur = this.cursoService.getById(m.cursoId);
        return {
          matricula: m,
          nombreEstudiante: est ? `${est.apellidos}, ${est.nombres}` : 'Desconocido',
          nombreCurso: cur ? cur.nombre : 'Desconocido',
        };
      });
    });

    this.estudianteService.cargar();
    this.cursoService.cargar();
    this.matriculaService.cargar();
  }

  irANueva(): void {
    this.router.navigate(['/matriculas/nueva']);
  }

  abrirEdicionEstado(fila: FilaMatricula): void {
    this.matriculaEnEdicion = fila;
    this.nuevoEstado = fila.matricula.estado;
    this.nuevaNota = fila.matricula.nota;
  }

  guardarCambioEstado(): void {
    if (!this.matriculaEnEdicion) return;
    const nota = this.nuevoEstado === 'finalizada' ? this.nuevaNota : null;
    this.matriculaService
      .cambiarEstado(this.matriculaEnEdicion.matricula.id, this.nuevoEstado, nota)
      .subscribe(() => (this.matriculaEnEdicion = null));
  }

  cancelarEdicionEstado(): void {
    this.matriculaEnEdicion = null;
  }

  onPedirEliminar(fila: FilaMatricula): void {
    this.matriculaAEliminar = fila.matricula;
    this.mostrarConfirmacion = true;
  }

  onConfirmarEliminar(): void {
    if (this.matriculaAEliminar) {
      this.matriculaService.delete(this.matriculaAEliminar.id).subscribe();
    }
    this.cerrarConfirmacion();
  }

  cerrarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.matriculaAEliminar = null;
  }
}
