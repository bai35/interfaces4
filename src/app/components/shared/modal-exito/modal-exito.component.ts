import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Modal genérico de "éxito", reutilizable en cualquier flujo (registro,
 * guardado, etc.). Se cierra con el botón X o haciendo click fuera del
 * cuadro.
 */
@Component({
  selector: 'app-modal-exito',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal-exito.component.html',
  styleUrl: './modal-exito.component.css',
})
export class ModalExitoComponent {
  @Input() visible = false;
  @Input() titulo = '¡Listo!';
  @Input() mensaje = '';

  @Output() cerrar = new EventEmitter<void>();

  onCerrar(): void {
    this.cerrar.emit();
  }
}
