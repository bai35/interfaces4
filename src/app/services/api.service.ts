import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * Contrato mínimo que debe cumplir cualquier entidad para poder
 * ser consumida por ApiService: necesita un id de tipo string.
 */
export interface ConId {
  id: string;
}

/**
 * Servicio genérico que centraliza el consumo de la API REST simulada
 * (json-server-auth). Cada servicio de entidad (Estudiante, Docente,
 * Curso, Matricula) lo extiende indicando su propio recurso ('cursos',
 * 'docentes', etc.).
 *
 * Buenas prácticas aplicadas:
 * - Una sola fuente de verdad para hacer GET/POST/PUT/DELETE contra la API.
 * - Expone un BehaviorSubject (data$) para que los componentes reaccionen
 *   automáticamente cuando la lista cambia (reactividad con RxJS), sin
 *   tener que recargar manualmente después de cada mutación.
 * - El token JWT viaja automáticamente en cada request gracias al
 *   authInterceptor (ver src/app/interceptors/auth.interceptor.ts).
 */
@Injectable()
export abstract class ApiService<T extends ConId> {
  protected abstract readonly recurso: string;
  protected readonly http = inject(HttpClient);

  private dataSubject = new BehaviorSubject<T[]>([]);

  /** Observable de solo lectura con la lista actual de registros */
  get data$(): Observable<T[]> {
    return this.dataSubject.asObservable();
  }

  private get url(): string {
    return `${environment.apiUrl}/${this.recurso}`;
  }

  /** Pide la lista completa a la API y actualiza el caché local (data$) */
  cargar(): void {
    this.http.get<T[]>(this.url).subscribe({
      next: (items) => this.dataSubject.next(items),
      error: (err) => console.error(`Error al obtener "${this.recurso}" desde la API`, err),
    });
  }

  /** Snapshot síncrono del último dato cargado (útil para validaciones rápidas en formularios) */
  getAll(): T[] {
    return this.dataSubject.getValue();
  }

  /** Búsqueda síncrona dentro del caché ya cargado */
  getById(id: string): T | undefined {
    return this.getAll().find((item) => item.id === id);
  }

  /** GET /recurso/:id directo a la API (útil al entrar a un formulario de edición por URL) */
  obtenerPorId$(id: string): Observable<T> {
    return this.http.get<T>(`${this.url}/${id}`);
  }

  /** POST /recurso — agrega un registro nuevo en la API y refresca el caché local */
  add(item: T): Observable<T> {
    return this.http
      .post<T>(this.url, item)
      .pipe(tap((creado) => this.dataSubject.next([...this.getAll(), creado])));
  }

  /** PATCH /recurso/:id — edita un registro existente en la API y refresca el caché local */
  update(id: string, cambios: Partial<T>): Observable<T> {
    return this.http.patch<T>(`${this.url}/${id}`, cambios).pipe(
      tap((actualizado) => this.reemplazarEnCache(id, actualizado))
    );
  }

  /**
   * PUT /recurso/:id — reemplaza el registro COMPLETO (a diferencia de PATCH,
   * que solo fusiona los campos enviados). Útil cuando se necesita que una
   * propiedad deje de existir en el registro en vez de solo ponerla en null
   * (por ejemplo, para "desasignar" una relación opcional sin dejar un
   * valor null que rompa el borrado en cascada de json-server).
   */
  reemplazar(id: string, item: Partial<T>): Observable<T> {
    return this.http
      .put<T>(`${this.url}/${id}`, item)
      .pipe(tap((actualizado) => this.reemplazarEnCache(id, actualizado)));
  }

  private reemplazarEnCache(id: string, actualizado: T): void {
    const actuales = this.getAll();
    const index = actuales.findIndex((item) => item.id === id);
    if (index === -1) return;
    const copia = [...actuales];
    copia[index] = actualizado;
    this.dataSubject.next(copia);
  }

  /** DELETE /recurso/:id — elimina un registro en la API y refresca el caché local */
  delete(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.url}/${id}`)
      .pipe(tap(() => this.dataSubject.next(this.getAll().filter((item) => item.id !== id))));
  }

  /** Genera un id simple basado en timestamp + número aleatorio */
  protected generarId(): string {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }
}
