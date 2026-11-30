import { Component, EventEmitter, Input, Output, inject, OnDestroy, OnChanges, SimpleChanges, signal } from '@angular/core';
import { CardModule } from 'primeng/card';
import { SolesPipe } from '../../../../../shared/pipes/moneda.pipe';
import { Producto } from '../../../../../core/models/catalogos/productos.model';
import { SafeImageUrlPipe } from '../../../../../shared/pipes/safe-image-url.pipe';
import { CarritoService } from '../../../../../core/services/catalogos/carrito.service';
import { NotificationService } from '../../../../../core/services/common/notification.service';
import { StatusBadgeComponent } from '../../../../../shared/components/status-badge/status-badge.component';
import { ButtonComponent } from '@/app/shared/components/button/button.component';

@Component({
  standalone: true,
  selector: 'app-producto-card',
  imports: [CardModule, SolesPipe, SafeImageUrlPipe, StatusBadgeComponent, ButtonComponent],
  templateUrl: './producto-card.html',
  styleUrl: './producto-card.scss',
})
export class ProductoCardComponent implements OnDestroy, OnChanges {
  private readonly carritoService = inject(CarritoService);
  private readonly notificationService = inject(NotificationService);

  @Input() producto!: Producto;
  @Output() verProducto = new EventEmitter<Producto>();

  readonly imagenPorDefecto = '/assets/producto.webp';
  readonly tiempoTransicion = 900;
  readonly intervaloImagenes = 1500;
  readonly indiceHover = signal(0);
  private temporizadorHover?: ReturnType<typeof setInterval>;

  onVer(): void {
    if (this.producto) {
      this.verProducto.emit(this.producto);
    }
  }

  getImagenProducto(producto: Producto): string {
    return producto.urlsMultimedia?.length ? producto.urlsMultimedia[0] : this.imagenPorDefecto;
  }

  get imagenes(): string[] {
    return this.producto?.urlsMultimedia?.length ? this.producto.urlsMultimedia : [this.imagenPorDefecto];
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
    if (changes['producto'] && this.producto) {
      this.imagenes.forEach(url => {
        const imagen = new Image();
        imagen.src = url;
      });
      this.indiceHover.set(0);
    }
  }

  agregarAlCarrito(): void {
    if (!this.producto) return;
    this.carritoService.agregarProducto(this.producto, 1);
    this.notificationService.showSuccess(`${this.producto.nombre} agregado al carrito`);
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src.endsWith(this.imagenPorDefecto)) return;
    img.src = this.imagenPorDefecto;
  }
}