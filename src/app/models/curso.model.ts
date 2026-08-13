/**
 * Interfaz que representa un curso ofrecido por el instituto.
 */
export interface Curso {
  id: string;
  nombre: string;
  codigo: string;
  creditos: number;
  docenteId: string | null;
  ciclo: string; // ej: '2026-I'
  cupoMaximo: number;
}

export type CursoFormValue = Omit<Curso, 'id'>;
