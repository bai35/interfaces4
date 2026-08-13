import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe reutilizable que recibe un objeto con nombres y apellidos
 * y devuelve el nombre completo formateado en "Apellidos, Nombres".
 * Uso en plantilla: {{ estudiante | nombreCompleto }}
 */
@Pipe({
  name: 'nombreCompleto',
  standalone: true,
})
export class NombreCompletoPipe implements PipeTransform {
  transform(persona: { nombres: string; apellidos: string } | null | undefined): string {
    if (!persona) {
      return '—';
    }
    return `${persona.apellidos}, ${persona.nombres}`;
  }
}
