import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import {
  CertificacionesService,
  CertificadoAdmin,
  EstadoBlockchain,
  EstadoCertificacion,
  TipoCertificacion,
} from 'src/app/core/services/certificaciones/certificaciones.service';

type Severidad = 'success' | 'info' | 'warn' | 'danger' | 'secondary';
type Accion = 'anular' | 'reemitir';

@Component({
  selector: 'app-certificaciones',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    BadgeModule,
    ButtonModule,
    DialogModule,
    DividerModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    SelectModule,
    TableModule,
    TagModule,
    TextareaModule,
    ToastModule,
    TooltipModule,
  ],
  providers: [MessageService],
  templateUrl: './certificaciones.html',
})
export class CertificacionesPage implements OnInit {
  certificados: CertificadoAdmin[] = [];
  total = 0;
  pagina = 1;
  limite = 10;
  cargando = false;
  errorConexion: string | null = null;
  detalleTecnico: string | null = null;

  busqueda = '';
  tipo: TipoCertificacion | null = null;
  estado: EstadoCertificacion | null = null;
  estadoBlockchain: EstadoBlockchain | null = null;
  desde = '';
  hasta = '';

  // Diálogo de detalle
  seleccionado: CertificadoAdmin | null = null;
  detalleVisible = false;
  descargando = false;

  // Diálogo de anular / reemitir (cada acción con su propia explicación)
  accion: Accion | null = null;
  accionVisible = false;
  motivo = '';
  nombreCorregido = '';
  // Solo visual: todavía no existe el módulo de exámenes, no se envía al back
  notaCorregida = '';
  enviando = false;

  readonly tipoOpciones: { label: string; value: TipoCertificacion }[] = [
    { label: 'Niños', value: 'NINO' },
    { label: 'Jóvenes', value: 'JOVEN' },
    { label: 'Padres', value: 'RECONOCIMIENTO' },
  ];

  readonly estadoOpciones: { label: string; value: EstadoCertificacion }[] = [
    { label: 'Emitido', value: 'EMITIDA' },
    { label: 'Anulado', value: 'ANULADA' },
  ];

  readonly blockchainOpciones: { label: string; value: EstadoBlockchain }[] = [
    { label: 'Registrado', value: 'REGISTRADO' },
    { label: 'Pendiente', value: 'PENDIENTE' },
    { label: 'Fallido', value: 'FALLIDO' },
    { label: 'Revocado', value: 'REVOCADO' },
  ];

  constructor(
    private readonly certificacionesService: CertificacionesService,
    private readonly messageService: MessageService,
  ) {}

  ngOnInit(): void {
    this.buscar();
  }

  buscar(): void {
    this.cargando = true;
    this.errorConexion = null;
    this.detalleTecnico = null;

    this.certificacionesService
      .listar({
        busqueda: this.busqueda.trim() || undefined,
        tipo: this.tipo ?? undefined,
        estado: this.estado ?? undefined,
        estadoBlockchain: this.estadoBlockchain ?? undefined,
        desde: this.desde || undefined,
        hasta: this.hasta || undefined,
        pagina: this.pagina,
        limite: this.limite,
      })
      .subscribe({
        next: (pagina) => {
          this.certificados = pagina.items;
          this.total = pagina.total;
          this.cargando = false;
        },
        error: (error: HttpErrorResponse) => {
          this.cargando = false;
          this.certificados = [];
          this.total = 0;
          this.mostrarErrorConexion(error);
        },
      });
  }

  // Desde el buscador o un filtro: vuelve a la primera página
  filtrar(): void {
    this.pagina = 1;
    this.buscar();
  }

  cambiarPagina(evento: { first: number; rows: number }): void {
    this.limite = evento.rows;
    this.pagina = Math.floor(evento.first / evento.rows) + 1;
    this.buscar();
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.tipo = null;
    this.estado = null;
    this.estadoBlockchain = null;
    this.desde = '';
    this.hasta = '';
    this.filtrar();
  }

  verDetalle(certificado: CertificadoAdmin): void {
    this.seleccionado = certificado;
    this.detalleVisible = true;
  }

  descargarPdf(certificado: CertificadoAdmin): void {
    this.descargando = true;
    this.certificacionesService.descargarPdf(certificado.id).subscribe({
      next: (archivo) => {
        this.descargando = false;
        const url = URL.createObjectURL(archivo);
        window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: (error: HttpErrorResponse) => {
        this.descargando = false;
        this.avisarError('No se pudo descargar el PDF', error);
      },
    });
  }

  abrirAccion(accion: Accion, certificado: CertificadoAdmin): void {
    this.seleccionado = certificado;
    this.accion = accion;
    this.motivo = '';
    this.nombreCorregido = '';
    this.notaCorregida = '';
    this.detalleVisible = false;
    this.accionVisible = true;
  }

  // Anular: solo invalida. Reemitir: anula y crea el nuevo en una sola transacción
  confirmarAccion(): void {
    if (!this.seleccionado || !this.accion || !this.motivo.trim()) return;
    const reemitir = this.accion === 'reemitir';
    const codigo = this.seleccionado.codigoCertificado;
    const motivo = this.motivo.trim();

    const peticion = reemitir
      ? this.certificacionesService.reemitir(codigo, motivo, this.nombreCorregido.trim() || undefined)
      : this.certificacionesService.anular(codigo, motivo);

    this.enviando = true;
    peticion.subscribe({
      next: (mensaje) => {
        this.enviando = false;
        this.accionVisible = false;
        this.messageService.add({ severity: 'success', summary: 'Listo', detail: mensaje, life: 8000 });
        this.buscar();
      },
      error: (error: HttpErrorResponse) => {
        this.enviando = false;
        this.avisarError(reemitir ? 'No se pudo reeditar' : 'No se pudo anular', error);
      },
    });
  }

  reintentar(certificado: CertificadoAdmin): void {
    this.certificacionesService.reintentar(certificado.codigoCertificado).subscribe({
      next: (mensaje) => {
        this.detalleVisible = false;
        this.messageService.add({ severity: 'info', summary: 'Reintento enviado', detail: mensaje });
        this.buscar();
      },
      error: (error: HttpErrorResponse) => this.avisarError('No se pudo reintentar', error),
    });
  }

  etiquetaTipo(tipo: TipoCertificacion): string {
    return this.tipoOpciones.find((o) => o.value === tipo)?.label ?? tipo;
  }

  etiquetaEstado(estado: EstadoCertificacion): string {
    return this.estadoOpciones.find((o) => o.value === estado)?.label ?? estado;
  }

  severidadEstado(estado: EstadoCertificacion): Severidad {
    return estado === 'EMITIDA' ? 'success' : 'danger';
  }

  // Anulado pero con el token todavía vigente en Polygon: la revocación no llegó al contrato
  private revocacionPendiente(c: CertificadoAdmin): boolean {
    return c.estado === 'ANULADA' && c.blockchain.estado === 'REGISTRADO';
  }

  etiquetaBlockchain(c: CertificadoAdmin): string {
    if (this.revocacionPendiente(c)) return 'Revocación pendiente';
    return this.blockchainOpciones.find((o) => o.value === c.blockchain.estado)?.label ?? c.blockchain.estado;
  }

  severidadBlockchain(c: CertificadoAdmin): Severidad {
    if (this.revocacionPendiente(c)) return 'warn';
    switch (c.blockchain.estado) {
    case 'REGISTRADO':
      return 'success';
    case 'PENDIENTE':
      return 'info';
    case 'FALLIDO':
      return 'danger';
    default:
      return 'secondary';
    }
  }

  private avisarError(titulo: string, error: HttpErrorResponse): void {
    this.messageService.add({
      severity: 'error',
      summary: titulo,
      detail: this.mensajeDelBack(error),
      life: 8000,
    });
  }

  // El back manda el motivo en message (a veces como lista de errores de validación)
  private mensajeDelBack(error: HttpErrorResponse): string {
    const mensaje = error.error?.message;
    if (Array.isArray(mensaje)) return mensaje.join(' ');
    return mensaje ?? `Error ${error.status}`;
  }

  private mostrarErrorConexion(error: HttpErrorResponse): void {
    if (error.status === 0) {
      this.errorConexion = 'No se pudo conectar con el backend (back-nest-universo-dicta).';
      this.detalleTecnico = '¿Está corriendo en local? Revisa que el backend esté prendido.';
    } else if (error.status === 401) {
      this.errorConexion = 'La sesión expiró o no iniciaste sesión.';
      this.detalleTecnico = 'Vuelve a iniciar sesión con una cuenta de administrador.';
    } else if (error.status === 403) {
      this.errorConexion = 'Tu usuario no tiene rol de administrador.';
      this.detalleTecnico = 'Este endpoint solo responde a usuarios con idrol = 1 (administrador).';
    } else if (error.status === 404) {
      this.errorConexion = 'El backend todavía no tiene este endpoint.';
      this.detalleTecnico = 'Falta: GET /api/certificaciones/admin.';
    } else {
      this.errorConexion = `El backend respondió con un error (${error.status}).`;
      this.detalleTecnico = this.mensajeDelBack(error);
    }
  }
}
