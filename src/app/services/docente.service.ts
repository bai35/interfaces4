import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Docente, DocenteFormValue } from '../models/docente.model';

@Injectable({ providedIn: 'root' })
export class DocenteService extends ApiService<Docente> {
  protected readonly recurso = 'docentes';

  /** POST /docentes */
  registrar(valores: DocenteFormValue): Observable<Docente> {
    const nuevoDocente: Docente = {
      ...valores,
      id: this.generarId(),
      fechaRegistro: new Date().toISOString(),
    };
    return this.add(nuevoDocente);
  }

  /** PATCH /docentes/:id */
  actualizar(id: string, valores: DocenteFormValue): Observable<Docente> {
    return this.update(id, valores);
  }

  nombreCompleto(docente: Docente): string {
    return `${docente.nombres} ${docente.apellidos}`;
  }
}
