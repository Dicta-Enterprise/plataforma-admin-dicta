export type TipoCertificacion = 'RECONOCIMIENTO' | 'JOVEN' | 'NINO';
export type EstadoCertificacion = 'EMITIDA' | 'ANULADA';

export const PUNTAJE_APROBACION = 70;

export interface ResumenDashboard {
  certificadosEmitidos: number;
  alumnosActivos: number;
  porcentajeAprobacion: number;
  cursosCompletados: number;
}

export interface EstadoCursos {
  aprobados: number;
  enProgreso: number;
  reprobados: number;
  sinIniciar: number;
}

export interface AvanceCurso {
  curso: string;
  avancePromedio: number;
}

export interface PuntajeCurso {
  curso: string;
  puntajePromedio: number;
}

export interface CertificadosPorTipo {
  tipo: TipoCertificacion;
  cantidad: number;
}

export interface CertificadoReciente {
  codigo: string;
  titular: string;
  curso: string;
  tipo: TipoCertificacion;
  fechaEmision: string;
  estado: EstadoCertificacion;
}

export interface DashboardCertificados {
  resumen: ResumenDashboard;
  estadoCursos: EstadoCursos;
  avancePorCurso: AvanceCurso[];
  puntajePorCurso: PuntajeCurso[];
  certificadosPorTipo: CertificadosPorTipo[];
  certificadosRecientes: CertificadoReciente[];
}
