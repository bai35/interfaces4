import { Pipe, PipeTransform } from '@angular/core';
import { EstadoMatricula } from '../models/matricula.model';

/**
 * Pipe que transforma el estado interno de una matrícula ('activa',
 * 'finalizada', 'retirada') en una etiqueta legible para el usuario.
 * Uso en plantilla: {{ matricula.estado | estadoMatricula }}
 */
@Pipe({
  name: 'estadoMatricula',
  standalone: true,
})
export class EstadoMatriculaPipe implements PipeTransform {
  private etiquetas: Record<EstadoMatricula, string> = {
    activa: 'En curso',
    finalizada: 'Finalizada',
    retirada: 'Retirada',
  };

  transform(estado: EstadoMatricula): string {
    return this.etiquetas[estado] ?? estado;
  }
}
