import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ImageModule } from 'primeng/image';

import { Servicio } from '../../../../../core/models/catalogos/servicios.model';

import { ButtonComponent } from '@/app/shared/components/button/button.component';
import { SolesPipe } from '../../../../../shared/pipes/moneda.pipe';
import { SafeImageUrlPipe } from '../../../../../shared/pipes/safe-image-url.pipe';
import { StatusBadgeComponent } from '../../../../../shared/components/status-badge/status-badge.component';

@Component({
  standalone: true,
  selector: 'app-servicio-detalle',
  imports: [CommonModule, SafeImageUrlPipe, SolesPipe, StatusBadgeComponent, ButtonComponent, ImageModule],
  templateUrl: './servicio-detalle.html',
})
export class ServicioDetalleComponent implements OnChanges {
  @Input() servicio: Servicio | null = null;
  @Input() cargando = false;
  @Output() cerrar = new EventEmitter<void>();
  @Output() reservar = new EventEmitter<void>();

  imagenSeleccionada = '/assets/servicio.jpg';
  imagenes: string[] = [];

  readonly imagenPorDefecto = '/assets/servicio.jpg';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['servicio'] && this.servicio) {
      this.imagenes = this.servicio.urlsMultimedia ?? [];
      this.imagenSeleccionada = this.imagenes[0] ?? this.imagenPorDefecto;
    }
  }

  seleccionarImagen(url: string): void {
    this.imagenSeleccionada = url;
  }

  get indiceImagenActual(): number {
    const index = this.imagenes.indexOf(this.imagenSeleccionada);
    return index >= 0 ? index : 0;
  }

  getImagen(): string {
    return this.servicio?.urlsMultimedia?.length ? this.servicio.urlsMultimedia[0] : this.imagenPorDefecto;
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src.endsWith(this.imagenPorDefecto)) { return; }
    img.src = this.imagenPorDefecto;
  }

  onReservar(): void {
    if (!this.servicio) return;
    this.reservar.emit();
  }
}