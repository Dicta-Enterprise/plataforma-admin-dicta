import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '@environments/environment';

export type TipoCertificacion = 'RECONOCIMIENTO' | 'JOVEN' | 'NINO';
export type EstadoCertificacion = 'EMITIDA' | 'ANULADA';
export type EstadoBlockchain = 'PENDIENTE' | 'REGISTRADO' | 'FALLIDO' | 'REVOCADO';

// Una fila de GET /certificaciones/admin (back-nest-universo-dicta)
export interface CertificadoAdmin {
  id: string;
  codigoCertificado: string;
  nombreTitular: string;
  nombreCurso: string;
  idCurso: string;
  tipoCertificacion: TipoCertificacion;
  idUsuario: number;
  idCuentaAsociada: number | null;
  fechaEmision: string;
  estado: EstadoCertificacion;
  fechaAnulacion: string | null;
  motivoAnulacion: string | null;
  fueReemitido: boolean;
  blockchain: {
    estado: EstadoBlockchain;
    error: string | null;
    tokenId: string | null;
    fechaRegistro: string | null;
    urlToken: string | null;
    urlTransaccion: string | null;
    urlRevocacion: string | null;
  };
  // El back indica qué botones tienen sentido; igual valida cada acción
  acciones: {
    anular: boolean;
    reemitir: boolean;
    reintentar: boolean;
  };
}

export interface PaginaCertificados {
  items: CertificadoAdmin[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

export interface FiltrosCertificados {
  busqueda?: string;
  tipo?: TipoCertificacion;
  estado?: EstadoCertificacion;
  estadoBlockchain?: EstadoBlockchain;
  desde?: string;
  hasta?: string;
  pagina?: number;
  limite?: number;
}

// GET /certificaciones/admin/resumen
export interface ResumenCertificados {
  certificados: {
    total: number;
    emitidos: number;
    anulados: number;
    porTipo: { tipo: TipoCertificacion; cantidad: number }[];
    porEstadoBlockchain: { estado: EstadoBlockchain; cantidad: number }[];
  };
  progreso: {
    alumnosActivos: number;
    cursosCompletados: number;
    cursosEnProgreso: number;
    avancePorCurso: { idCurso: string; curso: string; avancePromedio: number; alumnos: number }[];
  };
  // null hasta que exista el módulo de exámenes
  examenes: null;
}

interface Respuesta<T> {
  data: T;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class CertificacionesService {
  private readonly apiUrl = `${environment.URL_NEST_BACKEND}/certificaciones`;

  constructor(private readonly http: HttpClient) {}

  listar(filtros: FiltrosCertificados): Observable<PaginaCertificados> {
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        params = params.set(clave, String(valor));
      }
    }
    return this.http
      .get<Respuesta<PaginaCertificados>>(`${this.apiUrl}/admin`, { params })
      .pipe(map((r) => r.data));
  }

  resumen(): Observable<ResumenCertificados> {
    return this.http
      .get<Respuesta<ResumenCertificados>>(`${this.apiUrl}/admin/resumen`)
      .pipe(map((r) => r.data));
  }

  anular(codigo: string, motivo: string): Observable<string> {
    return this.http
      .patch<Respuesta<unknown>>(`${this.apiUrl}/${codigo}/anular`, { motivo })
      .pipe(map((r) => r.message));
  }

  reemitir(codigo: string, motivo: string, nombreTitular?: string): Observable<string> {
    const cuerpo = nombreTitular ? { motivo, nombreTitular } : { motivo };
    return this.http
      .post<Respuesta<{ codigoCertificado: string }>>(`${this.apiUrl}/${codigo}/reemitir`, cuerpo)
      .pipe(map((r) => `Certificado reeditado. Código nuevo: ${r.data.codigoCertificado}. El registro en blockchain está en proceso.`));
  }

  reintentar(codigo: string): Observable<string> {
    return this.http
      .post<Respuesta<unknown>>(`${this.apiUrl}/${codigo}/reintentar-blockchain`, {})
      .pipe(map((r) => r.message));
  }

  descargarPdf(id: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/descargar`, { responseType: 'blob' });
  }
}
