import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-f12-news',
  templateUrl: './f12-news.component.html',
  styleUrls: ['./f12-news.component.scss']
})
export class F12NewsComponent implements OnInit {

  noticias: any[] = [];

  carregando = true;

  constructor(
    private supabaseService: SupabaseService
  ) {}

  async ngOnInit(): Promise<void> {

    await this.carregarNoticias();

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