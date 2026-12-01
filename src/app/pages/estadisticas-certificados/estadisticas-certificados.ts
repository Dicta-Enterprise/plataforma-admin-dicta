import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import {
  DashboardCertificados,
  EstadoCertificacion,
  PUNTAJE_APROBACION,
  TipoCertificacion,
} from './estadisticas-certificados.interfaces';
import { DASHBOARD_CERTIFICADOS_MOCK } from './estadisticas-certificados.mock';

interface TarjetaResumen {
  titulo: string;
  valor: string;
  icono: string;
  color: string;
}

interface EstiloEstado {
  texto: string;
  severidad: 'success' | 'danger';
}

@Component({
  selector: 'app-estadisticas-certificados',
  imports: [ChartModule, TableModule, TagModule, DatePipe],
  templateUrl: './estadisticas-certificados.html',
  styleUrl: './estadisticas-certificados.css',
})
export class EstadisticasCertificados {
  readonly dashboard: DashboardCertificados = DASHBOARD_CERTIFICADOS_MOCK;

  readonly etiquetasTipo: Record<TipoCertificacion, string> = {
    NINO: 'Niños',
    JOVEN: 'Jóvenes',
    RECONOCIMIENTO: 'Padres',
  };

  readonly estadosCertificado: Record<EstadoCertificacion, EstiloEstado> = {
    EMITIDA: { texto: 'Emitida', severidad: 'success' },
    ANULADA: { texto: 'Anulada', severidad: 'danger' },
  };

  etiquetaTipo(tipo: TipoCertificacion): string {
    return this.etiquetasTipo[tipo];
  }

  estiloEstado(estado: EstadoCertificacion): EstiloEstado {
    return this.estadosCertificado[estado];
  }

  readonly tarjetas: TarjetaResumen[] = [
    {
      titulo: 'Certificados emitidos',
      valor: `${this.dashboard.resumen.certificadosEmitidos}`,
      icono: 'pi pi-verified',
      color: 'text-blue-500',
    },
    {
      titulo: 'Alumnos activos',
      valor: `${this.dashboard.resumen.alumnosActivos}`,
      icono: 'pi pi-users',
      color: 'text-cyan-500',
    },
    {
      titulo: 'Porcentaje de aprobación',
      valor: `${this.dashboard.resumen.porcentajeAprobacion}%`,
      icono: 'pi pi-check-circle',
      color: 'text-green-500',
    },
    {
      titulo: 'Cursos completados',
      valor: `${this.dashboard.resumen.cursosCompletados}`,
      icono: 'pi pi-book',
      color: 'text-orange-500',
    },
  ];

  readonly estadoCursosData: ChartData<'doughnut'> = {
    labels: ['Aprobados', 'En progreso', 'Reprobados', 'Sin iniciar'],
    datasets: [
      {
        data: [
          this.dashboard.estadoCursos.aprobados,
          this.dashboard.estadoCursos.enProgreso,
          this.dashboard.estadoCursos.reprobados,
          this.dashboard.estadoCursos.sinIniciar,
        ],
        backgroundColor: ['#22c55e', '#3b82f6', '#ef4444', '#94a3b8'],
      },
    ],
  };

  readonly estadoCursosOptions: ChartOptions<'doughnut'> = {
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: { position: 'bottom' },
    },
  };

  readonly avanceCursosData: ChartData<'bar'> = {
    labels: this.dashboard.avancePorCurso.map((c) => c.curso),
    datasets: [
      {
        label: 'Avance promedio',
        data: this.dashboard.avancePorCurso.map((c) => c.avancePromedio),
        backgroundColor: '#3b82f6',
        borderRadius: 6,
      },
    ],
  };

  readonly avanceCursosOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    maintainAspectRatio: false,
    scales: {
      x: {
        min: 0,
        max: 100,
        ticks: { callback: (valor) => `${valor}%` },
      },
    },
    plugins: {
      legend: { display: false },
    },
  };

  readonly puntajeCursosData: ChartData<'bar' | 'line'> = {
    labels: this.dashboard.puntajePorCurso.map((c) => c.curso),
    datasets: [
      {
        type: 'bar',
        label: 'Puntaje promedio',
        data: this.dashboard.puntajePorCurso.map((c) => c.puntajePromedio),
        backgroundColor: this.dashboard.puntajePorCurso.map((c) =>
          c.puntajePromedio >= PUNTAJE_APROBACION ? '#22c55e' : '#ef4444',
        ),
        borderRadius: 6,
        order: 2,
      },
      {
        type: 'line',
        label: `Mínimo para aprobar (${PUNTAJE_APROBACION}%)`,
        data: this.dashboard.puntajePorCurso.map(() => PUNTAJE_APROBACION),
        borderColor: '#f59e0b',
        borderDash: [6, 6],
        pointRadius: 0,
        order: 1,
      },
    ],
  };

  readonly puntajeCursosOptions: ChartOptions<'bar'> = {
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { callback: (valor) => `${valor}%` },
      },
    },
    plugins: {
      legend: { position: 'bottom' },
    },
  };

  readonly certificadosTipoData: ChartData<'pie'> = {
    labels: this.dashboard.certificadosPorTipo.map(
      (c) => this.etiquetasTipo[c.tipo],
    ),
    datasets: [
      {
        data: this.dashboard.certificadosPorTipo.map((c) => c.cantidad),
        backgroundColor: ['#f59e0b', '#8b5cf6', '#0ea5e9'],
      },
    ],
  };

  readonly certificadosTipoOptions: ChartOptions<'pie'> = {
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
    },
  };
}
