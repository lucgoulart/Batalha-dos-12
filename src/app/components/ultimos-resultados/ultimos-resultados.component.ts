import { Component, OnInit } from '@angular/core';

import { SupabaseService } from '../../services/supabase.service';

import { Jogador } from '../../models/jogador';
import { Partida } from '../../models/partida';


@Component({
  selector: 'app-ultimos-resultados',
  templateUrl: './ultimos-resultados.component.html',
  styleUrls: ['./ultimos-resultados.component.scss']
})
export class UltimosResultadosComponent implements OnInit {

  // =========================================================
  // DADOS
  // =========================================================

  jogadores: Jogador[] = [];

  partidas: Partida[] = [];

  resultadosRodada: Partida[] = [];

  rodadaAtual = 1;

  carregando = true;


  // =========================================================
  // CONSTRUTOR
  // =========================================================

  constructor(
    private supabaseService: SupabaseService
  ) {}


  // =========================================================
  // INICIALIZAÇÃO
  // =========================================================

  async ngOnInit(): Promise<void> {

    await this.carregarDados();

  }


  // =========================================================
  // CARREGAR DADOS
  // =========================================================

  private async carregarDados(): Promise<void> {

    try {

      this.carregando = true;


      // =====================================================
      // JOGADORES
      // =====================================================

      const jogadoresBanco =
        await this.supabaseService.listarJogadores();


     this.jogadores =
  jogadoresBanco.map((jogador: any) => ({

    id: jogador.id,

    numero: jogador.numero,

    nome: jogador.nome,

    whatsapp:
      jogador.whatsapp || '',

    userFifa:
      jogador.user_fifa || '',

    time:
      jogador.time || '',

    teamId:
      jogador.team_id || null,

    team:
      jogador.teams || null,

    pagamentoConfirmado:
      jogador.pagamento ?? false,

    ativo:
      jogador.ativo ?? true

  }));


      // =====================================================
      // PARTIDAS
      // =====================================================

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


      // =====================================================
      // IDENTIFICAR RODADA ATUAL
      // =====================================================

      this.rodadaAtual =
        this.calcularRodadaAtual();


      // =====================================================
      // BUSCAR RESULTADOS DA RODADA ATUAL
      // =====================================================

      this.resultadosRodada =
        this.partidas

          .filter(partida =>
            partida.fase === 'PONTOS_CORRIDOS'
          )

          .filter(partida =>
            partida.rodada === this.rodadaAtual
          )

          .filter(partida =>
            partida.status === 'FINALIZADA'
          )

          // Mais recentes primeiro
          .sort((a, b) => {

            const dataA =
              a.data || '';

            const dataB =
              b.data || '';

            return dataB.localeCompare(dataA);

          })

          // A Home mostra no máximo 3
          .slice(0, 3);


    } catch (error) {

      console.error(
        'Erro ao carregar últimos resultados:',
        error
      );

    } finally {

      this.carregando = false;

    }

  }


  // =========================================================
  // CALCULAR RODADA ATUAL
  // =========================================================

  private calcularRodadaAtual(): number {

    const partidasPontosCorridos =
      this.partidas.filter(partida =>
        partida.fase === 'PONTOS_CORRIDOS'
      );


    if (!partidasPontosCorridos.length) {

      return 1;

    }


    // -------------------------------------------------------
    // Procura a primeira rodada que ainda possui
    // partidas não finalizadas.
    // -------------------------------------------------------

    const partidasPendentes =
      partidasPontosCorridos.filter(partida =>

        partida.status !== 'FINALIZADA' &&

        partida.status !== 'CANCELADA_POR_EMPATE'

      );


    // -------------------------------------------------------
    // Se existem partidas pendentes, a menor rodada
    // pendente é considerada a rodada atual.
    // -------------------------------------------------------

    if (partidasPendentes.length) {

      return Math.min(
        ...partidasPendentes.map(
          partida => partida.rodada
        )
      );

    }


    // -------------------------------------------------------
    // Se todas as partidas estiverem finalizadas,
    // estamos na última rodada.
    // -------------------------------------------------------

    return Math.max(
      ...partidasPontosCorridos.map(
        partida => partida.rodada
      )
    );

  }


  // =========================================================
  // BUSCAR JOGADOR
  // =========================================================

  getJogador(
    id: string
  ): Jogador | undefined {

    return this.jogadores.find(
      jogador =>
        jogador.id === id
    );

  }


  // =========================================================
  // NOME DO JOGADOR
  // =========================================================

  getNomeJogador(
    id: string
  ): string {

    const jogador =
      this.getJogador(id);


    return jogador
      ? jogador.nome
      : 'Jogador';

  }


  // =========================================================
  // NÚMERO DO RESULTADO
  // =========================================================

  getNumeroResultado(
    index: number
  ): string {

    return (index + 1)
      .toString()
      .padStart(2, '0');

  }


  // =========================================================
  // DATA PRINCIPAL DA RODADA
  // =========================================================

  getDataRodada(): string {

    if (!this.resultadosRodada.length) {

      return '';

    }


    // Pega a data do primeiro resultado
    const partida =
      this.resultadosRodada[0];


    return this.formatarData(
      partida.data
    );

  }


  // =========================================================
  // FORMATAR DATA
  // =========================================================

  formatarData(
    data?: string
  ): string {

    if (!data) {

      return '';

    }


    const partes =
      data.split('-');


    if (partes.length !== 3) {

      return data;

    }


    const ano =
      partes[0];

    const mes =
      Number(partes[1]);

    const dia =
      partes[2];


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


  // =========================================================
  // DATA RESUMIDA DO RESULTADO
  // =========================================================

  formatarDataCurta(
    data?: string
  ): string {

    if (!data) {

      return '';

    }


    const partes =
      data.split('-');


    if (partes.length !== 3) {

      return data;

    }


    const ano =
      partes[0];

    const mes =
      Number(partes[1]);

    const dia =
      partes[2];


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


    return `${dia} ${meses[mes - 1]}`;

  }


  // =========================================================
  // EXISTEM RESULTADOS?
  // =========================================================

  get possuiResultados(): boolean {

    return this.resultadosRodada.length > 0;

  }


  // =========================================================
  // MENSAGEM DA RODADA
  // =========================================================

  get mensagemRodada(): string {

    return `RODADA ${this.rodadaAtual
      .toString()
      .padStart(2, '0')} AINDA NÃO COMEÇOU`;

  }

}