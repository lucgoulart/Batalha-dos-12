import { Component, OnInit } from '@angular/core';

import { SupabaseService } from '../../services/supabase.service';

import { Jogador } from '../../models/jogador';
import { Partida } from '../../models/partida';

@Component({
  selector: 'app-proximas-partidas',
  templateUrl: './proximas-partidas.component.html',
  styleUrls: ['./proximas-partidas.component.scss']
})
export class ProximasPartidasComponent implements OnInit {

  jogadores: Jogador[] = [];

  partidas: Partida[] = [];

  partidasProximas: Partida[] = [];

  rodadaAtual: number | null = null;

  carregando = true;


  constructor(
    private supabaseService: SupabaseService
  ) {}


  async ngOnInit(): Promise<void> {

    await this.carregarDados();

  }


  /**
   * Busca jogadores e partidas no Supabase.
   */
  private async carregarDados(): Promise<void> {

    try {

      this.carregando = true;


      // =========================================
      // JOGADORES
      // =========================================

      const jogadoresBanco =
        await this.supabaseService.listarJogadores();


    this.jogadores =
      jogadoresBanco.map((jogador: any) => ({

        

        id: jogador.id,

        numero: jogador.numero,

        nome: jogador.nome,

        whatsapp: jogador.whatsapp || '',

        userFifa: jogador.user_fifa || '',

        time: jogador.time || '',

        teamId:
          jogador.team_id || null,

        team:
          jogador.teams || null,

        pagamentoConfirmado:
          jogador.pagamento ?? false,

        ativo:
          jogador.ativo ?? true

      }));

      // =========================================
      // PARTIDAS
      // =========================================

      const partidasBanco =
        await this.supabaseService.listarPartidas();


      this.partidas =
        partidasBanco.map((partida: any) => ({

          id: partida.id,

          rodada: partida.rodada,

          jogadorCasaId:
            partida.jogador_casa_id,

          jogadorForaId:
            partida.jogador_fora_id,

          fase:
            partida.fase,

          data:
            partida.data || undefined,

          horario:
            partida.horario || undefined,

          golsCasa:
            partida.gols_casa ?? undefined,

          golsFora:
            partida.gols_fora ?? undefined,

          status:
            partida.status,

          tipoResultado:
            partida.tipo_resultado || undefined,

          vencedorId:
            partida.vencedor_id || undefined,

          comprovanteUrl:
            partida.comprovante_url || undefined

        }));


      // =========================================
      // PRÓXIMAS PARTIDAS
      // =========================================

      this.definirProximasPartidas();


    } catch (error) {

      console.error(
        'Erro ao carregar próximas partidas:',
        error
      );

    } finally {

      this.carregando = false;

    }

  }


  /**
   * Define a próxima rodada que possui
   * partidas ainda não finalizadas.
   */
  private definirProximasPartidas(): void {

    const partidasPendentes =
      this.partidas
        .filter(partida =>
          partida.fase === 'PONTOS_CORRIDOS' &&
          partida.status !== 'FINALIZADA' &&
          partida.status !== 'CANCELADA_POR_EMPATE'
        )
        .sort((a, b) =>
          a.rodada - b.rodada
        );


    // =========================================
    // NÃO EXISTEM MAIS PARTIDAS PENDENTES
    // =========================================

    if (!partidasPendentes.length) {

      this.rodadaAtual = null;

      this.partidasProximas = [];

      return;

    }


    // =========================================
    // PRÓXIMA RODADA
    // =========================================

    this.rodadaAtual =
      partidasPendentes[0].rodada;


    // =========================================
    // TODAS AS PARTIDAS DA PRÓXIMA RODADA
    // =========================================

    this.partidasProximas =
      partidasPendentes
        .filter(partida =>
          partida.rodada === this.rodadaAtual
        )
        .sort((a, b) =>
          this.compararDataHorario(a, b)
        );

  }


  /**
   * Compara data e horário das partidas.
   */
  private compararDataHorario(
    partidaA: Partida,
    partidaB: Partida
  ): number {

    const dataA =
      partidaA.data && partidaA.horario
        ? `${partidaA.data}T${partidaA.horario}`
        : '9999-12-31T23:59:59';


    const dataB =
      partidaB.data && partidaB.horario
        ? `${partidaB.data}T${partidaB.horario}`
        : '9999-12-31T23:59:59';


    return dataA.localeCompare(dataB);

  }


  /**
   * Retorna o jogador pelo ID.
   */
  getJogador(
    id: string
  ): Jogador | undefined {

    return this.jogadores.find(
      jogador =>
        jogador.id === id
    );

  }


  /**
   * Retorna o nome do jogador.
   */
  getNomeJogador(
    id: string
  ): string {

    const jogador =
      this.getJogador(id);


    return jogador
      ? jogador.nome
      : 'Jogador';

  }


  /**
   * Formata a data para o formato
   * utilizado no site.
   *
   * Exemplo:
   * 2026-08-30
   * ↓
   * 30 AGO 2026
   */
    formatarData(data?: string): string {

    if (!data) {
      return 'DATA NÃO DEFINIDA';
    }

    const partes = data.split('-');

    if (partes.length !== 3) {
      return data;
    }

    const ano = partes[0];
    const mes = Number(partes[1]);
    const dia = partes[2];

    const meses = [
      'JAN',
      'FEV',
      'MAR',
      'ABR',
      'MAI',
      'JUN',
      'JUL',
      'AGO',
      'SET',
      'OUT',
      'NOV',
      'DEZ'
    ];

    return `${dia} ${meses[mes - 1]} ${ano}`;
  }

  /**
   * Retorna o número do jogador.
   */
  getNumeroJogador(
    id: string
  ): string {

    const jogador =
      this.getJogador(id);


    if (!jogador) {

      return '--';

    }


    return jogador.numero
      .toString()
      .padStart(2, '0');

  }

  getNumeroPartida(index: number): string {

  return (index + 1)
    .toString()
    .padStart(2, '0');

}

getDataPrimeiraPartida(): string {

  const partida =
    this.partidasProximas.find(
      partida =>
        !!partida.data
    );

  return this.formatarData(
    partida?.data
  );

}

}