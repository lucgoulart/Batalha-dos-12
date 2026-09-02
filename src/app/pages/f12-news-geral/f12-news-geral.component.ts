import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service';

@Component({
selector: 'app-f12-news-geral',
templateUrl: './f12-news-geral.component.html',
styleUrls: ['./f12-news-geral.component.scss']
})
export class F12NewsGeralComponent implements OnInit {

noticias: any[] = [];

carregando = true;

constructor(
private supabaseService: SupabaseService
) {}

ngOnInit(): void {


this.carregarNoticias();


}

async carregarNoticias(): Promise<void> {


this.carregando = true;

try {

  this.noticias =
    await this.supabaseService.listarNoticiasPublicadas();

} catch (error) {

  console.error(
    'Erro ao carregar notícias:',
    error
  );

  this.noticias = [];

} finally {

  this.carregando = false;

}


}

}
