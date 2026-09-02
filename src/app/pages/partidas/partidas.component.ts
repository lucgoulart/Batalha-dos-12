import { Component, OnInit } from '@angular/core';

import { SupabaseService } from '../../services/supabase.service';

import { Jogador } from '../../models/jogador';
import { Partida } from '../../models/partida';

@Component({
  selector: 'app-partidas',
  templateUrl: './partidas.component.html',
  styleUrls: ['./partidas.component.scss']
})
export class PartidasComponent implements OnInit {

  jogadores: Jogador[] = [];

  partidas: Partida[] = [];

  partidasRodada: Partida[] = [];

  rodadas: number[] = [];

  rodadaSelecionada: number = 1;

  carregando = true;


  constructor(
    private supabaseService: SupabaseService
  ) {}


  async ngOnInit(): Promise<void> {

    await this.carregarDados();

  }


  // =========================================================
  // CARREGAR DADOS
  // =========================================================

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
      // RODADAS
      // =========================================

      this.definirRodadas();


      // =========================================
      // RODADA INICIAL
      // =========================================

      if (this.rodadas.length > 0) {

        this.rodadaSelecionada =
          this.rodadas[0];

      }


      this.atualizarPartidasDaRodada();


    } catch (error) {

      console.error(
        'Erro ao carregar partidas:',
        error
      );

    } finally {

      this.carregando = false;

    }

  }


  // =========================================================
  // RODADAS
  // =========================================================

  private definirRodadas(): void {

    const rodadasSet =
      new Set<number>();


    this.partidas.forEach(partida => {

      if (
        partida.fase ===
        'PONTOS_CORRIDOS'
      ) {

        rodadasSet.add(
          partida.rodada
        );

      }

    });


    this.rodadas =
      Array.from(rodadasSet)
        .sort((a, b) => a - b);

  }


  selecionarRodada(
    rodada: number
  ): void {

    this.rodadaSelecionada =
      rodada;

    this.atualizarPartidasDaRodada();

  }


  private atualizarPartidasDaRodada(): void {

    this.partidasRodada =
      this.partidas
        .filter(partida =>
          partida.fase ===
          'PONTOS_CORRIDOS'
        )
        .filter(partida =>
          partida.rodada ===
          this.rodadaSelecionada
        );

  }


  // =========================================================
  // NAVEGAÇÃO DAS RODADAS
  // =========================================================

  rodadaAnterior(): void {

    const indice =
      this.rodadas.indexOf(
        this.rodadaSelecionada
      );


    if (indice > 0) {

      this.selecionarRodada(
        this.rodadas[indice - 1]
      );

    }

  }


  proximaRodada(): void {

    const indice =
      this.rodadas.indexOf(
        this.rodadaSelecionada
      );


    if (
      indice !== -1 &&
      indice < this.rodadas.length - 1
    ) {

      this.selecionarRodada(
        this.rodadas[indice + 1]
      );

    }

  }


  // =========================================================
  // JOGADORES
  // =========================================================

  getJogador(
    id: string
  ): Jogador | undefined {

    return this.jogadores.find(
      jogador =>
        jogador.id === id
    );

  }


  getNomeJogador(
    id: string
  ): string {

    const jogador =
      this.getJogador(id);


    return jogador
      ? jogador.nome
      : 'Jogador';

  }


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


  // =========================================================
  // NÚMERO DO JOGO
  // =========================================================

  getNumeroJogo(
    partida: Partida
  ): string {

    const indice =
      this.partidasRodada.indexOf(partida);


    if (indice === -1) {

      return '--';

    }


    return (indice + 1)
      .toString()
      .padStart(2, '0');

  }


  // =========================================================
  // WHATSAPP
  // =========================================================

  getLinkWhatsapp(
    id: string
  ): string {

    const jogador =
      this.getJogador(id);


    if (!jogador?.whatsapp) {

      return '';

    }


    const numero =
      jogador.whatsapp
        .replace(/\D/g, '');


    if (!numero) {

      return '';

    }


    return `https://wa.me/${numero}`;

  }


  temWhatsapp(
    id: string
  ): boolean {

    const jogador =
      this.getJogador(id);


    if (!jogador?.whatsapp) {

      return false;

    }


    const numero =
      jogador.whatsapp
        .replace(/\D/g, '');


    return !!numero;

  }


  // =========================================================
  // STATUS
  // =========================================================

  getClassePartida(
    partida: Partida
  ): string {

    if (
      partida.status ===
      'FINALIZADA'
    ) {

      return 'finished';

    }


    return 'pending';

  }


  getStatusPartida(
    partida: Partida
  ): string {

    if (
      partida.status ===
      'FINALIZADA'
    ) {

      return 'FINALIZADO';

    }


    if (
      partida.status ===
      'AGENDADA'
    ) {

      return 'AGENDADA';

    }


    if (
      partida.status ===
      'AGUARDANDO_DATA'
    ) {

      return 'A DEFINIR';

    }


    return 'PENDENTE';

  }


  // =========================================================
  // DATA / HORÁRIO
  // =========================================================

  formatarData(
    data?: string
  ): string {

    if (!data) {

      return 'A DEFINIR';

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


  formatarHorario(
    horario?: string
  ): string {

    if (!horario) {

      return 'A DEFINIR';

    }


    return horario.substring(0, 5);

  }


  // =========================================================
  // RESUMO
  // =========================================================

  get totalPartidas(): number {

    return this.partidas
      .filter(partida =>
        partida.fase ===
        'PONTOS_CORRIDOS'
      )
      .length;

  }


  get partidasRealizadas(): number {

    return this.partidas
      .filter(partida =>
        partida.fase ===
        'PONTOS_CORRIDOS' &&
        partida.status ===
        'FINALIZADA'
      )
      .length;

  }


  get partidasPendentes(): number {

    return this.totalPartidas -
      this.partidasRealizadas;

  }


  get percentualProgresso(): number {

    if (!this.totalPartidas) {

      return 0;

    }


    return Math.round(
      (
        this.partidasRealizadas /
        this.totalPartidas
      ) * 100
    );

  }


  get rodadaAtual(): number {

    const partidasPendentes =
      this.partidas
        .filter(partida =>
          partida.fase ===
          'PONTOS_CORRIDOS' &&
          partida.status !==
          'FINALIZADA' &&
          partida.status !==
          'CANCELADA_POR_EMPATE'
        );


    if (!partidasPendentes.length) {

      return this.rodadas.length;

    }


    return Math.min(
      ...partidasPendentes.map(
        partida => partida.rodada
      )
    );

  }
}