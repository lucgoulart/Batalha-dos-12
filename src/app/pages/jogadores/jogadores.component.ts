import { Component, OnInit } from '@angular/core';

import { SupabaseService } from '../../services/supabase.service';

@Component({

  selector: 'app-jogadores',

  templateUrl: './jogadores.component.html',

  styleUrls: ['./jogadores.component.scss']

})

export class JogadoresComponent implements OnInit {

  jogadores: any[] = [];

  constructor(private supabaseService: SupabaseService) {}

  async ngOnInit() {

    try {

      const jogadoresBanco =
        await this.supabaseService.listarJogadores();

      this.jogadores =
        jogadoresBanco.map((jogador: any) => ({

          ...jogador,

          team:
            jogador.teams || null

        }));

      console.log('Jogadores carregados:', this.jogadores);

    } catch (error) {

      console.error('Erro ao carregar jogadores:', error);

    }

  }

}