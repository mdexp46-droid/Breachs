
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from './services/game.service';

interface Particle {
  id: number;
  x: number;
  y: number;
  val: string | number;
  isHack?: boolean;
}

type Tab = 'HOME' | 'BOOSTS' | 'HACK' | 'CREDITS';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styles: [`
    :host {
      display: block;
      height: 100%;
      width: 100%;
    }
  `]
})
export class AppComponent {
  game = inject(GameService);

  constructor() {
    if (this.tg) {
      this.tg.ready();
      this.tg.expand();
      this.tg.backgroundColor = '#050505';
      this.tg.headerColor = '#050505';
    }
  }

  currentTab: Tab = 'HOME';

  // Visuals
  particles = signal<Particle[]>([]);
  particleCounter = 0;

  // Effects state
  shockwave = signal(false);

  // Telegram Web App
  tg = (window as any).Telegram?.WebApp;

  handleTap(event: MouseEvent) {
    const isHackMode = this.game.hackActive();

    // Haptic Feedback for Telegram
    if (this.tg) {
      this.tg.HapticFeedback?.impactOccurred('medium');
    }

    // Logic Execution
    const success = this.game.tap();

    if (success) {
      // 1. Trigger Visual Effects (Button only)
      this.triggerShockwave();

      // 2. Particle Logic
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      const x = event.clientX - rect.left - 20;
      const y = event.clientY - rect.top - 20;

      // Values to show
      let valDisplay: string | number = this.game.clickPower();
      if (isHackMode) {
        // In hack mode, show code snippets or just "LINE ++"
        const opts = ["void", "0xFF", "int", "null", "root", "sudo"];
        valDisplay = opts[Math.floor(Math.random() * opts.length)];
      }

      const newParticle: Particle = {
        id: this.particleCounter++,
        x: x + (Math.random() * 60 - 30),
        y: y + (Math.random() * 60 - 30),
        val: valDisplay,
        isHack: isHackMode
      };

      this.particles.update(p => [...p, newParticle]);

      setTimeout(() => {
        this.particles.update(p => p.filter(part => part.id !== newParticle.id));
      }, 600);
    }
  }

  triggerShockwave() {
    this.shockwave.set(false); // Reset to re-trigger
    setTimeout(() => this.shockwave.set(true), 10);
    setTimeout(() => this.shockwave.set(false), 500);
  }

  formatNumber(num: number): string {
    if (num < 1000) return Math.floor(num).toString();
    if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
    if (num < 1000000000) return (num / 1000000).toFixed(2) + 'M';
    return (num / 1000000000).toFixed(2) + 'B';
  }
}
