import { Component, Input, Output, EventEmitter, OnDestroy, OnChanges, SimpleChanges, signal } from '@angular/core';
import { ImageModule } from 'primeng/image';
import { SolesPipe } from '../../../../../shared/pipes/moneda.pipe';
import { Servicio } from '../../../../../core/models/catalogos/servicios.model';
import { SafeImageUrlPipe } from '../../../../../shared/pipes/safe-image-url.pipe';
import { StatusBadgeComponent } from '../../../../../shared/components/status-badge/status-badge.component';

@Component({
  standalone: true,
  selector: 'app-servicio-card',
  imports: [SolesPipe, SafeImageUrlPipe, StatusBadgeComponent, ImageModule],
  templateUrl: './servicio-card.html',
})
export class ServicioCardComponent implements OnDestroy, OnChanges {
  @Input() servicio!: Servicio;
  @Output() seleccionado = new EventEmitter<number>();

  readonly imagenPorDefecto = '/assets/servicio.jpg';
  readonly tiempoTransicion = 900;
  readonly intervaloImagenes = 1500;
  readonly indiceHover = signal(0);
  private temporizadorHover?: ReturnType<typeof setInterval>;

  onSeleccionar(): void {
    this.seleccionado.emit(this.servicio.servicioId);
  }

  getImagen(): string {
    return this.servicio.urlsMultimedia?.length ? this.servicio.urlsMultimedia[0] : this.imagenPorDefecto;
  }

  get imagenes(): string[] {
    return this.servicio?.urlsMultimedia?.length ? this.servicio.urlsMultimedia : [this.imagenPorDefecto];
  }

  iniciarTransicionImagenes(): void {
    if (this.imagenes.length <= 1 || this.temporizadorHover) return;
    this.indiceHover.set(1);
    this.temporizadorHover = setInterval(() => {
      this.indiceHover.update(i => (i + 1) % this.imagenes.length);
    }, this.intervaloImagenes);
  }

  detenerTransicionImagenes(): void {
    if (this.temporizadorHover) {
      clearInterval(this.temporizadorHover);
      this.temporizadorHover = undefined;
    }
    this.indiceHover.set(0);
  }

  ngOnDestroy(): void {
    this.detenerTransicionImagenes();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['servicio'] && this.servicio) {
      this.imagenes.forEach(url => {
        const imagen = new Image();
        imagen.src = url;
      });
      this.indiceHover.set(0);
    }
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src.endsWith(this.imagenPorDefecto)) return;
    img.src = this.imagenPorDefecto;
  }
}