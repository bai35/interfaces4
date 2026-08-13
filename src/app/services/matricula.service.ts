import { Injectable } from '@angular/core';
import { Observable, map, of } from 'rxjs';
import { ApiService } from './api.service';
import { Matricula, MatriculaFormValue, EstadoMatricula } from '../models/matricula.model';
import { CursoService } from './curso.service';

export type ResultadoMatricula =
  | { exito: true; matricula: Matricula }
  | { exito: false; error: string };

@Injectable({ providedIn: 'root' })
export class MatriculaService extends ApiService<Matricula> {
  protected readonly recurso = 'matriculas';

  constructor(private cursoService: CursoService) {
    super();
  }

  /**
   * Registra una matrícula validando reglas de negocio básicas contra
   * el caché local (ya cargado previamente con cargar()) y, si todo
   * está en orden, hace el POST /matriculas real contra la API:
   * - El estudiante no puede matricularse dos veces en el mismo curso
   *   mientras la matrícula previa esté activa.
   * - El curso no puede superar su cupo máximo de matriculados activos.
   */
  registrar(valores: MatriculaFormValue): Observable<ResultadoMatricula> {
    const yaMatriculado = this.getAll().some(
      (m) =>
        m.estudianteId === valores.estudianteId &&
        m.cursoId === valores.cursoId &&
        m.estado === 'activa'
    );
    if (yaMatriculado) {
      return of({ exito: false, error: 'El estudiante ya está matriculado en este curso.' });
    }

    const curso = this.cursoService.getById(valores.cursoId);
    if (!curso) {
      return of({ exito: false, error: 'El curso seleccionado no existe.' });
    }

    const matriculadosActivos = this.getAll().filter(
      (m) => m.cursoId === valores.cursoId && m.estado === 'activa'
    ).length;

    if (matriculadosActivos >= curso.cupoMaximo) {
      return of({ exito: false, error: 'El curso ha alcanzado su cupo máximo.' });
    }

    const nuevaMatricula: Matricula = {
      id: this.generarId(),
      estudianteId: valores.estudianteId,
      cursoId: valores.cursoId,
      fechaMatricula: new Date().toISOString(),
      estado: 'activa',
      nota: null,
    };

    return this.add(nuevaMatricula).pipe(
      map((matricula) => ({ exito: true, matricula } as ResultadoMatricula))
    );
  }

  /** PATCH /matriculas/:id */
  cambiarEstado(
    id: string,
    estado: EstadoMatricula,
    nota: number | null = null
  ): Observable<Matricula> {
    return this.update(id, { estado, nota });
  }

  obtenerPorEstudiante(estudianteId: string): Matricula[] {
    return this.getAll().filter((m) => m.estudianteId === estudianteId);
  }

  obtenerPorCurso(cursoId: string): Matricula[] {
    return this.getAll().filter((m) => m.cursoId === cursoId);
  }
}
