import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Estudiante, EstudianteFormValue } from '../models/estudiante.model';

@Injectable({ providedIn: 'root' })
export class EstudianteService extends ApiService<Estudiante> {
  protected readonly recurso = 'estudiantes';

  /** POST /estudiantes */
  registrar(valores: EstudianteFormValue): Observable<Estudiante> {
    const nuevoEstudiante: Estudiante = {
      ...valores,
      id: this.generarId(),
      fechaRegistro: new Date().toISOString(),
    };
    return this.add(nuevoEstudiante);
  }

  /** PATCH /estudiantes/:id */
  actualizar(id: string, valores: EstudianteFormValue): Observable<Estudiante> {
    return this.update(id, valores);
  }

  nombreCompleto(estudiante: Estudiante): string {
    return `${estudiante.nombres} ${estudiante.apellidos}`;
  }
}
