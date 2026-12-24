import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
@Component({
  selector: 'app-root', standalone: true, imports: [RouterOutlet, RouterLink],
  template: `
    <nav><a routerLink="/sensors"><svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true"><path d="M2 10v4m5-9v14M12 2v20m5-16v12m5-15v18m5-12v6" stroke="#68e5ac" stroke-width="3" stroke-linecap="round"/></svg><span>Акустична варта</span></a>
      <span class="tag">Акустичний моніторинг   ·   Навчальні дані</span></nav>
    <main><router-outlet /></main>
    <footer>Навчальний full-stack проєкт · Веб-програмування</footer>
  `,
  styles: [`
    nav { background:#152e37; color:#fff; display:flex; align-items:center;
      justify-content:space-between; gap:12px; padding:14px max(24px,calc((100% - 1152px)/2)); }
    nav a { display:flex; align-items:center; font-weight:750; text-decoration:none; white-space:nowrap; }
    nav a span { margin-left:8px; font-weight:500; }
    .tag { color:#c3d6e4; font-size:12px; text-align:right; }
    footer { text-align:center; padding:22px; color:#62788a; font-size:12px; }
    @media(max-width:600px) { nav { padding:12px; } .tag { display:none; } }
  `]
})
export class AppComponent {}
