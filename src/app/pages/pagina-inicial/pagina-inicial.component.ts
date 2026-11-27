import { Component, OnInit } from '@angular/core';

import { CampeonatoService } from '../../services/campeonato.service';
import { Jogador } from '../../models/jogador';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-pagina-inicial',
  templateUrl: './pagina-inicial.component.html',
  styleUrls: ['./pagina-inicial.component.scss']
})
export class PaginaInicialComponent implements OnInit {
  mataMataLiberado = false;

  menuAberto = false;


  jogadoresTeste: Jogador[] = [

    {
      id: '1',
      numero: 1,
      nome: 'Jogador 01',
      whatsapp: '',
      userFifa: '',
      time: 'Real Madrid',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '2',
      numero: 2,
      nome: 'Jogador 02',
      whatsapp: '',
      userFifa: '',
      time: 'Barcelona',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '3',
      numero: 3,
      nome: 'Jogador 03',
      whatsapp: '',
      userFifa: '',
      time: 'PSG',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '4',
      numero: 4,
      nome: 'Jogador 04',
      whatsapp: '',
      userFifa: '',
      time: 'Liverpool',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '5',
      numero: 5,
      nome: 'Jogador 05',
      whatsapp: '',
      userFifa: '',
      time: 'Manchester City',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '6',
      numero: 6,
      nome: 'Jogador 06',
      whatsapp: '',
      userFifa: '',
      time: 'Arsenal',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '7',
      numero: 7,
      nome: 'Jogador 07',
      whatsapp: '',
      userFifa: '',
      time: 'Bayern de Munique',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '8',
      numero: 8,
      nome: 'Jogador 08',
      whatsapp: '',
      userFifa: '',
      time: 'Atlético de Madrid',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '9',
      numero: 9,
      nome: 'Jogador 09',
      whatsapp: '',
      userFifa: '',
      time: 'Newcastle',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '10',
      numero: 10,
      nome: 'Jogador 10',
      whatsapp: '',
      userFifa: '',
      time: 'Borussia Dortmund',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '11',
      numero: 11,
      nome: 'Jogador 11',
      whatsapp: '',
      userFifa: '',
      time: 'Tottenham',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    },

    {
      id: '12',
      numero: 12,
      nome: 'Jogador 12',
      whatsapp: '',
      userFifa: '',
      time: 'Chelsea',
      teamId: null,
      team: null,
      pagamentoConfirmado: true,
      ativo: true
    }

  ];


 constructor(
  private campeonatoService: CampeonatoService,
  private supabaseService: SupabaseService
) {}

ngOnInit(): void {

  this.verificarLiberacaoMataMata();

  const partidas =
    this.campeonatoService.gerarPartidasPontosCorridos(
      this.jogadoresTeste
    );

  console.log('TOTAL DE PARTIDAS:', partidas.length);
  console.log('PARTIDAS:', partidas);

  const rodadas = new Map<number, number>();

  partidas.forEach(partida => {
    const quantidade = rodadas.get(partida.rodada) || 0;

    rodadas.set(
      partida.rodada,
      quantidade + 1
    );
  });

  console.log('PARTIDAS POR RODADA:', rodadas);
}

  async verificarLiberacaoMataMata(): Promise<void> {
  try {
    const partidas = await this.supabaseService.listarPartidas();

    this.mataMataLiberado =
      partidas.length === 132 &&
      partidas.every(
        partida => partida.status === 'FINALIZADA'
      );

  } catch (error) {
    console.error('Erro ao verificar conclusão do campeonato:', error);
    this.mataMataLiberado = false;
  }
}


  abrirMenu(): void {

    this.menuAberto = true;

  }


  fecharMenu(): void {

    this.menuAberto = false;

  }

  clicarMataMata(event: MouseEvent): void {
  if (!this.mataMataLiberado) {
    event.preventDefault();
    return;
  }

  this.fecharMenu();
}

}