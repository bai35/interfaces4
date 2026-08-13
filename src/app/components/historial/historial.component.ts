import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatriculaService } from '../../services/matricula.service';
import { EstudianteService } from '../../services/estudiante.service';
import { CursoService } from '../../services/curso.service';
import { Estudiante } from '../../models/estudiante.model';
import { Curso } from '../../models/curso.model';
import { Matricula, RegistroAcademico } from '../../models/matricula.model';
import { EstadoMatriculaPipe } from '../../pipes/estado-matricula.pipe';
import { NotaPipe } from '../../pipes/nota.pipe';
import { NombreCompletoPipe } from '../../pipes/nombre-completo.pipe';
import { EstadoFilaDirective } from '../../directives/estado-fila.directive';

interface RegistroVista {
  registro: RegistroAcademico;
  matricula: Matricula;
  curso: Curso | undefined;
}

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    EstadoMatriculaPipe,
    NotaPipe,
    NombreCompletoPipe,
    EstadoFilaDirective,
  ],
  templateUrl: './historial.component.html',
})
export class HistorialComponent implements OnInit {
  estudiantes: Estudiante[] = [];
  estudianteSeleccionadoId = '';
  estudianteSeleccionado: Estudiante | undefined;
  registros: RegistroVista[] = [];

  constructor(
    private estudianteService: EstudianteService,
    private matriculaService: MatriculaService,
    private cursoService: CursoService
  ) {}

  ngOnInit(): void {
    this.estudianteService.data$.subscribe((estudiantes) => (this.estudiantes = estudiantes));
    this.cursoService.data$.subscribe();
    this.matriculaService.data$.subscribe();

    this.estudianteService.cargar();
    this.cursoService.cargar();
    this.matriculaService.cargar();
  }

  onSeleccionarEstudiante(): void {
    if (!this.estudianteSeleccionadoId) {
      this.estudianteSeleccionado = undefined;
      this.registros = [];
      return;
    }

    this.estudianteSeleccionado = this.estudianteService.getById(this.estudianteSeleccionadoId);
    const matriculas = this.matriculaService.obtenerPorEstudiante(this.estudianteSeleccionadoId);

    this.registros = matriculas.map((m) => ({
      registro: new RegistroAcademico(m),
      matricula: m,
      curso: this.cursoService.getById(m.cursoId),
    }));
  }

  get totalCursos(): number {
    return this.registros.length;
  }

  get cursosAprobados(): number {
    return this.registros.filter((r) => r.registro.estaAprobada()).length;
  }

  get cursosEnCurso(): number {
    return this.registros.filter((r) => r.registro.estaEnCurso()).length;
  }

  get promedioGeneral(): string {
    const finalizadas = this.registros.filter(
      (r) => r.matricula.estado === 'finalizada' && r.matricula.nota !== null
    );
    if (finalizadas.length === 0) return '—';
    const suma = finalizadas.reduce((acc, r) => acc + (r.matricula.nota ?? 0), 0);
    return (suma / finalizadas.length).toFixed(2);
  }
}
