/**
 * Interfaz que representa a un estudiante del instituto.
 */
export interface Estudiante {
  id: string;
  nombres: string;
  apellidos: string;
  dni: string;
  correo: string;
  telefono: string;
  fechaNacimiento: string; // formato YYYY-MM-DD
  fechaRegistro: string; // ISO string, se asigna automáticamente
}

/**
 * Tipo auxiliar usado por el formulario reactivo: representa los datos
 * que el usuario completa, sin id ni fechaRegistro (estos se generan
 * en el servicio al crear el registro).
 */
export type EstudianteFormValue = Omit<Estudiante, 'id' | 'fechaRegistro'>;
