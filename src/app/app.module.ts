import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { PaginaInicialComponent } from './pages/pagina-inicial/pagina-inicial.component';
import { OCampeonatoComponent } from './components/o-campeonato/o-campeonato.component';
import { ProximasPartidasComponent } from './components/proximas-partidas/proximas-partidas.component';
import { UltimosResultadosComponent } from './components/ultimos-resultados/ultimos-resultados.component';
import { ClassificacaoComponent } from './components/classificacao/classificacao.component';
import { F12NewsComponent } from './components/f12-news/f12-news.component';
import { ClassificacaoGeralComponent } from './pages/classificacao-geral/classificacao-geral.component';
import { RouterModule } from '@angular/router';
import { PartidasComponent } from './pages/partidas/partidas.component';
import { JogadoresComponent } from './pages/jogadores/jogadores.component';
import { F12NewsGeralComponent } from './pages/f12-news-geral/f12-news-geral.component';
import { RegulamentoComponent } from './pages/regulamento/regulamento.component';
import { AdminComponent } from './pages/admin/admin.component';
import { JogadoresAdminComponent } from './pages/admin/jogadores-admin/jogadores-admin.component';
import { FormsModule } from '@angular/forms';
import { ResultadosAdminComponent } from './pages/admin/resultados-admin/resultados-admin.component';
import { NoticiasAdminComponent } from './pages/admin/noticias-admin/noticias-admin.component';
import { PartidasAdminComponent } from './pages/admin/partidas-admin/partidas-admin.component';
import { MataMataComponent } from './pages/mata-mata/mata-mata.component';

@NgModule({
  declarations: [
    AppComponent,
    PaginaInicialComponent,
    OCampeonatoComponent,
    ProximasPartidasComponent,
    UltimosResultadosComponent,
    ClassificacaoComponent,
    F12NewsComponent,
    ClassificacaoGeralComponent,
    PartidasComponent,
    JogadoresComponent,
    F12NewsGeralComponent,
    RegulamentoComponent,
    AdminComponent,
    JogadoresAdminComponent,
    ResultadosAdminComponent,
    NoticiasAdminComponent,
    PartidasAdminComponent,
    MataMataComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    RouterModule,
    FormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
