import { isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, inject, OnInit, PLATFORM_ID, signal, viewChild } from '@angular/core';

interface HeroSlide {
  eyebrow: string;
  title: string;
  ctaText: string;
  ctaHref: string;
  image: string;
}

interface FeatureCard {
  icon: string;
  title: string;
  description: string;
}

interface CategoryItem {
  icon: string;
  title: string;
  description: string;
  href: string;
}

interface LogoItem {
  name: string;
  src: string;
}

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly heatmapLayer = viewChild<ElementRef<HTMLDivElement>>('heatmapLayer');

  protected readonly activeSlide = signal(0);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly heatmapOpen = signal(false);
  protected readonly heatmapPoints = signal(0);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      void this.registerPageAccess();
    }
  }

  private async registerPageAccess(): Promise<void> {
    const accessedAt = new Date().toISOString();
    let country = 'Desconocido';
    let countryCode = 'XX';

    try {
      const response = await fetch('https://ipapi.co/json/', { headers: { Accept: 'application/json' } });
      if (response.ok) {
        const location = (await response.json()) as { country_name?: string; country_code?: string };
        country = location.country_name || country;
        countryCode = location.country_code || countryCode;
      }
    } catch {
      // El registro continúa con valores de respaldo si el servicio de geolocalización no responde.
    }

    try {
      await fetch('/api/page-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: 'Page Access',
          content: {
            country,
            country_code: countryCode,
            accessed_at: accessedAt,
          },
        }),
      });
    } catch {
      // El registro de analítica no debe impedir la carga de la página.
    }
  }

  protected readonly slides: HeroSlide[] = [
    {
      eyebrow: 'SOLUCIONES INTEGRALES PARA SU LABORATORIO',
      title: 'Experiencia y Servicio en su Laboratorio',
      ctaText: 'EXPLORAR CATÁLOGO',
      ctaHref: '#categorias',
      image: '/assets/imagenes/Quimitronica-Stock-Photo-01.jpg',
    },
    {
      eyebrow: 'MÁS DE 25 AÑOS DE TRAYECTORIA EN COLOMBIA',
      title: 'Equipos, Insumos y Soporte Certificado',
      ctaText: 'SOLICITAR ASESORÍA',
      ctaHref: '#contacto',
      image: '/assets/imagenes/thisisengineering-raeng-i7Irnuho8Xc-unsplash.jpg',
    },
    {
      eyebrow: 'LOREM IPSUM DOLOR SIT AMET',
      title: 'Consectetur Adipiscing Elit Lab',
      ctaText: 'VER MÁS',
      ctaHref: '#portafolio',
      image: '/assets/imagenes/thisisengineering-raeng-JzdrZzZ50tA-unsplash.jpg',
    },
    {
      eyebrow: 'SED DO EIUSMOD TEMPOR',
      title: 'Incididunt Ut Labore et Dolore',
      ctaText: 'EXPLORAR',
      ctaHref: '#contacto',
      image: '/assets/imagenes/yassine-khalfalli-_c70Nhh6p44-unsplash.jpg',
    },
  ];

  protected readonly features: FeatureCard[] = [
    {
      icon: 'qf-experiencia',
      title: '+25 Años de Experiencia',
      description:
        'Proveedor integral de equipos analíticos, reactivos, estándares y consumibles para la industria y la academia.',
    },
    {
      icon: 'qf-calificacion',
      title: 'Marcas Representadas',
      description:
        'Distribución autorizada de fabricantes líderes mundiales como Merck, Fisher Scientific, LGC, USP y Thermo.',
    },
    {
      icon: 'qf-soporte',
      title: 'Soporte y Calificación',
      description:
        'Servicio técnico especializado en mantenimiento preventivo, correctivo y calificación IQ/OQ/PQ.',
    },
  ];

  protected readonly categories: CategoryItem[] = [
    {
      icon: 'qf-cromatografia',
      title: 'Cromatografía',
      description: 'Sistemas HPLC, GC, columnas, viales y preparación de muestras.',
      href: 'https://www.quimitronica.com/categoria-producto/equipos/cromatografia/',
    },
    {
      icon: 'qf-espectrofotometria',
      title: 'Espectrofotometría',
      description: 'Equipos UV-Vis, espectrofotómetros y análisis óptico de alta precisión.',
      href: 'https://www.quimitronica.com/categoria-producto/equipos/espectrofotometria/',
    },
    {
      icon: 'qf-balanza',
      title: 'Balanzas y Titulación',
      description: 'Balanzas analíticas, de precisión, tituladores Karl Fischer y potenciométricos.',
      href: 'https://www.quimitronica.com/categoria-producto/equipos/balanzas/',
    },
    {
      icon: 'qf-electroquimica',
      title: 'Electroquímica',
      description: 'Medidores de pH, conductividad, oxígeno disuelto y electrodos.',
      href: 'https://www.quimitronica.com/categoria-producto/equipos/electroquimica/',
    },
    {
      icon: 'qf-reactivos',
      title: 'Reactivos y Solventes',
      description: 'Reactivos analíticos, biología molecular y solventes de alta pureza.',
      href: 'https://www.quimitronica.com/categoria-producto/reactivos-quimicos/',
    },
    {
      icon: 'qf-estandares',
      title: 'Estándares Analíticos',
      description: 'Materiales de referencia certificados (USP, LGC, DR Ehrenstorfer, VHG).',
      href: 'https://www.quimitronica.com/categoria-producto/insumos/estandares-analiticos/',
    },
    {
      icon: 'qf-medios_cultivo',
      title: 'Medios de Cultivo',
      description: 'Insumos para microbiología, cepas de referencia y control de calidad.',
      href: 'https://www.quimitronica.com/categoria-producto/insumos/medios-de-cultivo/',
    },
    {
      icon: 'qf-mantenimiento',
      title: 'Servicios Técnicos',
      description: 'Mantenimiento, calificación de equipos y asesoría para proyectos.',
      href: 'https://www.quimitronica.com/categoria-producto/servicios/',
    },
  ];

  protected readonly partners: LogoItem[] = [
    { name: 'Merck', src: '/assets/imagenes/Merck-Representante-para-Colombia-Quimitronica-768x365.png' },
    { name: 'Fisher Scientific', src: '/assets/imagenes/Fisher-Scientific-Representante-para-Colombia-Quimitronica-768x365.png' },
    { name: 'Thermo Scientific', src: '/assets/imagenes/Thermo-Scientific_-Distribuidor-Autorizado_-Colour.jpg' },
    { name: 'LGC', src: '/assets/imagenes/LGC-Representante-para-Colombia-Quimitronica-768x365.png' },
    { name: 'USP', src: '/assets/imagenes/USP-Representante-para-Colombia-Quimitronica-768x365.png' },
    { name: 'DWK', src: '/assets/imagenes/DWK-Representante-para-Colombia-Quimitronica-768x365.png' },
    { name: 'VWR', src: '/assets/imagenes/VWR-Representante-para-Colombia-Quimitronica.png' },
    { name: 'DR Ehrenstorfer', src: '/assets/imagenes/DR-Ehrenstorfer-Representante-para-Colombia-Quimitronica-768x365.png' },
    { name: 'SI Analytics', src: '/assets/imagenes/SI-Analytics-Representante-para-Colombia-Quimitronica-768x365.png' },
    { name: 'Bioinicia', src: '/assets/imagenes/Bioinicia-Representante-para-Colombia-Quimitronica-768x365.png' },
    { name: 'Sedere', src: '/assets/imagenes/Sedere-Representante-para-Colombia-Quimitronica.png' },
    { name: 'VHG', src: '/assets/imagenes/VHG-Representante-para-Colombia-Quimitronica-768x365.png' },
  ];

  protected readonly clients: LogoItem[] = [
    { name: 'Invima', src: '/assets/imagenes/Invima-Quimitronica.png' },
    { name: 'Universidad Nacional', src: '/assets/imagenes/Universidad-Nacional-Quimitronica.png' },
    { name: 'Medicina Legal', src: '/assets/imagenes/Medicina-Legal-Quimitronica.png' },
    { name: 'Policía Nacional', src: '/assets/imagenes/Policia-Nacional-Quimitronica.png' },
    { name: 'EAAB', src: '/assets/imagenes/EAAB-Quimitronica.png' },
    { name: 'Belcorp', src: '/assets/imagenes/Belcorp-Quimitronica.png' },
  ];

  protected nextSlide(): void {
    this.activeSlide.update((i) => (i + 1) % this.slides.length);
  }

  protected prevSlide(): void {
    this.activeSlide.update((i) => (i - 1 + this.slides.length) % this.slides.length);
  }

  protected async toggleHeatmap(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const next = !this.heatmapOpen();
    this.heatmapOpen.set(next);
    if (next) {
      setTimeout(() => void this.runHeatmapSimulation(), 50);
    }
  }

  private renderHeatmapCanvas(
    container: HTMLDivElement,
    points: { x: number; y: number; value: number }[],
    max: number
  ): void {
    const width = container.clientWidth || document.documentElement.scrollWidth;
    const height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    container.style.height = `${height}px`;

    let canvas = container.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(canvas);
    }
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    if (points.length === 0) return;

    // 1. Draw grayscale alpha intensity map on an offscreen canvas
    const alphaCanvas = document.createElement('canvas');
    alphaCanvas.width = width;
    alphaCanvas.height = height;
    const actx = alphaCanvas.getContext('2d');
    if (!actx) return;

    const radius = 48;
    for (const p of points) {
      const intensity = Math.min(1, Math.max(0.05, p.value / max));
      const grad = actx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      grad.addColorStop(0, `rgba(0,0,0,${intensity * 0.45})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      actx.fillStyle = grad;
      actx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);
    }

    // 2. Colorize using classic heatmap palette (safe: mutates pixels array elements, never imgData.data ref)
    const paletteCanvas = document.createElement('canvas');
    paletteCanvas.width = 256;
    paletteCanvas.height = 1;
    const pctx = paletteCanvas.getContext('2d');
    if (!pctx) return;
    const pgrad = pctx.createLinearGradient(0, 0, 256, 0);
    pgrad.addColorStop(0.25, 'rgb(0, 0, 255)');
    pgrad.addColorStop(0.55, 'rgb(0, 255, 0)');
    pgrad.addColorStop(0.85, 'rgb(255, 255, 0)');
    pgrad.addColorStop(1.0, 'rgb(255, 0, 0)');
    pctx.fillStyle = pgrad;
    pctx.fillRect(0, 0, 256, 1);
    const palette = pctx.getImageData(0, 0, 256, 1).data;

    const imgData = actx.getImageData(0, 0, width, height);
    const pixels = imgData.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const alpha = pixels[i + 3];
      if (alpha === 0) continue;
      const offset = alpha * 4;
      pixels[i] = palette[offset];
      pixels[i + 1] = palette[offset + 1];
      pixels[i + 2] = palette[offset + 2];
      pixels[i + 3] = Math.min(180, Math.round(alpha * 0.72));
    }
    ctx.putImageData(imgData, 0, 0);
  }

  protected async runHeatmapSimulation(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const container = this.heatmapLayer()?.nativeElement;
    if (!container) return;

    const targets: { selector: string; weight: number; spread: number; count: number }[] = [
      { selector: 'header a', weight: 75, spread: 24, count: 6 },
      { selector: 'h1', weight: 90, spread: 90, count: 14 },
      { selector: 'section a', weight: 85, spread: 36, count: 8 },
      { selector: 'section button', weight: 65, spread: 24, count: 5 },
      { selector: '#portafolio article', weight: 80, spread: 70, count: 12 },
      { selector: '#nosotros', weight: 55, spread: 110, count: 10 },
      { selector: '#marcas img', weight: 45, spread: 28, count: 3 },
      { selector: '#clientes img', weight: 40, spread: 28, count: 3 },
      { selector: '#contacto a', weight: 95, spread: 40, count: 14 },
      { selector: 'footer a', weight: 45, spread: 24, count: 3 },
    ];

    const data: { x: number; y: number; value: number }[] = [];
    for (const t of targets) {
      const els = Array.from(document.querySelectorAll<HTMLElement>(t.selector));
      for (const el of els) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const cx = rect.left + window.scrollX + rect.width / 2;
        const cy = rect.top + window.scrollY + rect.height / 2;
        for (let i = 0; i < t.count; i++) {
          const rx = (Math.random() - 0.5) * 2 * t.spread;
          const ry = (Math.random() - 0.5) * 2 * (t.spread * 0.65);
          data.push({
            x: Math.round(cx + rx),
            y: Math.round(cy + ry),
            value: Math.round(t.weight * (0.6 + Math.random() * 0.4)),
          });
        }
      }
    }

    this.renderHeatmapCanvas(container, data, 100);
    this.heatmapPoints.set(data.length);
  }

  protected clearHeatmap(): void {
    const container = this.heatmapLayer()?.nativeElement;
    if (container) {
      this.renderHeatmapCanvas(container, [], 100);
    }
    this.heatmapPoints.set(0);
  }
}
