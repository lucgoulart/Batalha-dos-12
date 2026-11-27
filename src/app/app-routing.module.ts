import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PaginaInicialComponent } from './pages/pagina-inicial/pagina-inicial.component';
import { ClassificacaoGeralComponent } from './pages/classificacao-geral/classificacao-geral.component';
import { PartidasComponent } from './pages/partidas/partidas.component';
import { JogadoresComponent } from './pages/jogadores/jogadores.component';
import { F12NewsGeralComponent } from './pages/f12-news-geral/f12-news-geral.component';
import { RegulamentoComponent } from './pages/regulamento/regulamento.component';
import { AdminComponent } from './pages/admin/admin.component';
import { JogadoresAdminComponent } from './pages/admin/jogadores-admin/jogadores-admin.component';
import { ResultadosAdminComponent } from './pages/admin/resultados-admin/resultados-admin.component';
import { NoticiasAdminComponent } from './pages/admin/noticias-admin/noticias-admin.component';
import { PartidasAdminComponent } from './pages/admin/partidas-admin/partidas-admin.component';
import { AdminGuard} from './guards/admin.guard';
import { MataMataComponent } from './pages/mata-mata/mata-mata.component';
import { MataMataGuard } from './guards/mata-mata.guard';

const routes: Routes = [
  {
    path: '',
    component: PaginaInicialComponent,
  },
  
  {
    path: 'classificacao-geral',
    component: ClassificacaoGeralComponent,
  },

{
  path: 'mata-mata',
  component: MataMataComponent,
  canActivate: [MataMataGuard]
},

  {
    path: 'partidas',
    component: PartidasComponent,
  },

  {
    path: 'jogadores',
    component: JogadoresComponent,
  },

  {
    path: 'f12-news-geral',
    component: F12NewsGeralComponent,
  },

  {
    path: 'regulamento',
    component: RegulamentoComponent,
  },

  {
  path: 'admin',
  component: AdminComponent
  },

  {
    path: 'admin/resultados',
    component: ResultadosAdminComponent,
    canActivate: [AdminGuard]
  },

  {
    path: 'admin/jogadores',
    component: JogadoresAdminComponent,
    canActivate: [AdminGuard]
  },

  {
    path: 'admin/noticias',
    component: NoticiasAdminComponent,
    canActivate: [AdminGuard]
  },

  {
    path: 'admin/partidas',
    component: PartidasAdminComponent,
    canActivate: [AdminGuard]
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'top'
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
