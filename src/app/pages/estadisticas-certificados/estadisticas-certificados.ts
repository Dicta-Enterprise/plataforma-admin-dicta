import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { ChartData, ChartOptions } from 'chart.js';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import {
  CertificacionesService,
  EstadoBlockchain,
  ResumenCertificados,
  TipoCertificacion,
} from 'src/app/core/services/certificaciones/certificaciones.service';

interface TarjetaResumen {
  titulo: string;
  valor: string;
  icono: string;
  color: string;
  nota?: string;
}

const ETIQUETAS_TIPO: Record<TipoCertificacion, string> = {
  NINO: 'Niños',
  JOVEN: 'Jóvenes',
  RECONOCIMIENTO: 'Padres',
};

const ESTILO_BLOCKCHAIN: Record<EstadoBlockchain, { texto: string; color: string }> = {
  REGISTRADO: { texto: 'Registrados', color: '#22c55e' },
  PENDIENTE: { texto: 'Pendientes', color: '#3b82f6' },
  FALLIDO: { texto: 'Fallidos', color: '#ef4444' },
  REVOCADO: { texto: 'Revocados', color: '#94a3b8' },
};

// Todavía no hay módulo de exámenes: puntajes, aprobados y reprobados quedan pendientes
const NOTA_EXAMENES = 'Pendiente: módulo de exámenes';

@Component({
  selector: 'app-estadisticas-certificados',
  imports: [ChartModule, ButtonModule, RouterLink],
  templateUrl: './estadisticas-certificados.html',
  styleUrl: './estadisticas-certificados.css',
})
export class EstadisticasCertificados implements OnInit {
  readonly notaExamenes = NOTA_EXAMENES;

  cargando = true;
  error: string | null = null;
  resumen: ResumenCertificados | null = null;

  tarjetas: TarjetaResumen[] = [];
  estadoCursosData: ChartData<'doughnut'> | null = null;
  avanceCursosData: ChartData<'bar'> | null = null;
  certificadosTipoData: ChartData<'pie'> | null = null;
  blockchainData: ChartData<'bar'> | null = null;

  readonly estadoCursosOptions: ChartOptions<'doughnut'> = {
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: { legend: { position: 'bottom' } },
  };

  readonly avanceCursosOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    maintainAspectRatio: false,
    scales: {
      x: { min: 0, max: 100, ticks: { callback: (valor) => `${valor}%` } },
    },
    plugins: { legend: { display: false } },
  };

  readonly certificadosTipoOptions: ChartOptions<'pie'> = {
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };

  readonly blockchainOptions: ChartOptions<'bar'> = {
    maintainAspectRatio: false,
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
    plugins: { legend: { display: false } },
  };

  constructor(private readonly certificacionesService: CertificacionesService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.error = null;
    this.certificacionesService.resumen().subscribe({
      next: (resumen) => {
        this.resumen = resumen;
        this.armarGraficos(resumen);
        this.cargando = false;
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        this.error =
          error.status === 0
            ? 'No se pudo conectar con el backend (back-nest-universo-dicta).'
            : error.status === 403
              ? 'Tu usuario no tiene rol de administrador.'
              : `El backend respondió con un error (${error.status}).`;
      },
    });
  }

  private armarGraficos(r: ResumenCertificados): void {
    this.tarjetas = [
      {
        titulo: 'Certificados emitidos',
        valor: `${r.certificados.emitidos}`,
        icono: 'pi pi-verified',
        color: 'text-blue-500',
        nota: `${r.certificados.anulados} anulados`,
      },
      {
        titulo: 'Alumnos activos',
        valor: `${r.progreso.alumnosActivos}`,
        icono: 'pi pi-users',
        color: 'text-cyan-500',
        nota: 'Con avance en al menos un curso',
      },
      {
        titulo: 'Porcentaje de aprobación',
        valor: '—',
        icono: 'pi pi-check-circle',
        color: 'text-green-500',
        nota: NOTA_EXAMENES,
      },
      {
        titulo: 'Cursos completados',
        valor: `${r.progreso.cursosCompletados}`,
        icono: 'pi pi-book',
        color: 'text-orange-500',
        nota: `${r.progreso.cursosEnProgreso} en progreso`,
      },
    ];

    this.estadoCursosData = {
      labels: ['Completados', 'En progreso'],
      datasets: [
        {
          data: [r.progreso.cursosCompletados, r.progreso.cursosEnProgreso],
          backgroundColor: ['#22c55e', '#3b82f6'],
        },
      ],
    };

    this.avanceCursosData = {
      labels: r.progreso.avancePorCurso.map((c) => c.curso),
      datasets: [
        {
          label: 'Avance promedio',
          data: r.progreso.avancePorCurso.map((c) => c.avancePromedio),
          backgroundColor: '#3b82f6',
          borderRadius: 6,
        },
      ],
    };

    this.certificadosTipoData = {
      labels: r.certificados.porTipo.map((t) => ETIQUETAS_TIPO[t.tipo]),
      datasets: [
        {
          data: r.certificados.porTipo.map((t) => t.cantidad),
          backgroundColor: ['#f59e0b', '#8b5cf6', '#0ea5e9'],
        },
      ],
    };

    const estados = Object.keys(ESTILO_BLOCKCHAIN) as EstadoBlockchain[];
    this.blockchainData = {
      labels: estados.map((e) => ESTILO_BLOCKCHAIN[e].texto),
      datasets: [
        {
          data: estados.map(
            (e) => r.certificados.porEstadoBlockchain.find((b) => b.estado === e)?.cantidad ?? 0,
          ),
          backgroundColor: estados.map((e) => ESTILO_BLOCKCHAIN[e].color),
          borderRadius: 6,
        },
      ],
    };
  }
}
