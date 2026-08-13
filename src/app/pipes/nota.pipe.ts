import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formatea una nota numérica (0-20) o la muestra como "Pendiente"
 * cuando el curso todavía está en curso (nota === null).
 * Uso en plantilla: {{ matricula.nota | nota }}
 */
@Pipe({
  name: 'nota',
  standalone: true,
})
export class NotaPipe implements PipeTransform {
  transform(valor: number | null | undefined): string {
    if (valor === null || valor === undefined) {
      return 'Pendiente';
    }
    return valor.toFixed(1);
  }
}
