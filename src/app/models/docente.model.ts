/**
 * Interfaz que representa a un docente del instituto.
 */
export interface Docente {
  id: string;
  nombres: string;
  apellidos: string;
  dni: string;
  correo: string;
  especialidad: string;
  fechaRegistro: string;
}

export type DocenteFormValue = Omit<Docente, 'id' | 'fechaRegistro'>;
