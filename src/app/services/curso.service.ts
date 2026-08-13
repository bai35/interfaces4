import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { Curso, CursoFormValue } from '../models/curso.model';

@Injectable({ providedIn: 'root' })
export class CursoService extends ApiService<Curso> {
  protected readonly recurso = 'cursos';

  /**
   * json-server tiene un bug conocido: si un campo que termina en "Id"
   * (como docenteId) se guarda explícitamente como `null`, cualquier
   * operación de escritura posterior en la API rompe con un error 500
   * (intenta usar getRemovable() para borrado en cascada y falla al
   * comparar `null` contra los ids existentes).
   *
   * Por eso: cuando el curso NO tiene docente asignado, se omite la
   * propiedad "docenteId" por completo al enviarla a la API, en vez
   * de mandar `docenteId: null`. Y al leer, si la propiedad no viene
   * en la respuesta, se normaliza como `null` para que el resto de
   * la app (formularios, tabla de cursos) siga funcionando igual.
   */
  private normalizar(curso: Curso): Curso {
    return { ...curso, docenteId: curso.docenteId ?? null };
  }

  private prepararPayload(valores: CursoFormValue): Partial<Curso> {
    const payload: Partial<Curso> = { ...valores };
    if (!payload.docenteId) {
      delete payload.docenteId;
    }
    return payload;
  }

  /** POST /cursos */
  registrar(valores: CursoFormValue): Observable<Curso> {
    const nuevoCurso = { ...this.prepararPayload(valores), id: this.generarId() } as Curso;
    return this.add(nuevoCurso).pipe(map((c) => this.normalizar(c)));
  }

  /** PUT /cursos/:id — reemplazo completo, así "docenteId" puede desaparecer del registro
   *  cuando se desasigna un docente (ver nota en prepararPayload). */
  actualizar(id: string, valores: CursoFormValue): Observable<Curso> {
    return this.reemplazar(id, { ...this.prepararPayload(valores), id }).pipe(
      map((c) => this.normalizar(c))
    );
  }

  /** Cantidad de cursos asignados a un docente, útil antes de eliminarlo (usa el caché local) */
  contarPorDocente(docenteId: string): number {
    return this.getAll().filter((c) => c.docenteId === docenteId).length;
  }
}
