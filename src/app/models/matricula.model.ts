/**
 * Estados posibles de una matrícula. Se usa tanto en el modelo como
 * en el pipe `estadoMatricula` para dar formato visual.
 */
export type EstadoMatricula = 'activa' | 'finalizada' | 'retirada';

/**
 * Interfaz que representa el registro plano de una matrícula,
 * tal como se guarda en localStorage.
 */
export interface Matricula {
  id: string;
  estudianteId: string;
  cursoId: string;
  fechaMatricula: string;
  estado: EstadoMatricula;
  nota: number | null; // null mientras el curso está en curso
}

export type MatriculaFormValue = Pick<Matricula, 'estudianteId' | 'cursoId'>;

/**
 * Clase de dominio que envuelve una Matricula y agrega comportamiento
 * (no solo datos). Se usa en el componente de Historial Académico
 * para calcular el estado de aprobación de cada matrícula sin
 * repetir lógica en las plantillas.
 */
export class RegistroAcademico {
  constructor(private matricula: Matricula) {}

  get id(): string {
    return this.matricula.id;
  }

  get nota(): number | null {
    return this.matricula.nota;
  }

  get estado(): EstadoMatricula {
    return this.matricula.estado;
  }

  /** Una matrícula se considera aprobada si está finalizada y la nota es >= 11 */
  estaAprobada(): boolean {
    return this.matricula.estado === 'finalizada' && (this.matricula.nota ?? 0) >= 11;
  }

  estaEnCurso(): boolean {
    return this.matricula.estado === 'activa';
  }

  estaRetirada(): boolean {
    return this.matricula.estado === 'retirada';
  }
}
