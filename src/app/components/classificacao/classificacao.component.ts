import { Component, OnInit } from '@angular/core';
import { Jogador } from '../../models/jogador';
import { Partida } from '../../models/partida';
import { SupabaseService } from '../../services/supabase.service';

interface JogadorClassificacao {
  jogador: Jogador;

  posicao: number;

  pontos: number;
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;

  golsMarcados: number;
  golsContra: number;
  saldoGols: number;
}

@Component({
  selector: 'app-classificacao',
  templateUrl: './classificacao.component.html',
  styleUrls: ['./classificacao.component.scss']
})
export class ClassificacaoComponent implements OnInit {

  jogadores: Jogador[] = [];
  partidas: Partida[] = [];

  classificacao: JogadorClassificacao[] = [];

  carregando = true;
  erro = '';

  constructor(
    private supabaseService: SupabaseService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.carregarClassificacao();
  }

  /*
   * ============================================
   * CARREGAR DADOS
   * ============================================
   */

  async carregarClassificacao(): Promise<void> {

    this.carregando = true;
    this.erro = '';

    try {

      const [jogadores, partidas] = await Promise.all([
        this.supabaseService.listarJogadores(),
        this.supabaseService.listarPartidas()
      ]);

      /*
       * ==========================================
       * JOGADORES
       * ==========================================
       */

     this.jogadores = (jogadores || [])
      .filter((jogador: any) => jogador.ativo)
      .map((jogador: any) => {

        const jogadorNormalizado: any = {

          ...jogador,

          // Normaliza o relacionamento do Supabase
          team: jogador.teams || null,

          // Mantém também o ID do time
          teamId:
            jogador.team_id ||
            jogador.teamId ||
            jogador.teams?.id ||
            null

        };

        return jogadorNormalizado;

      }) as Jogador[];

      /*
       * ==========================================
       * NORMALIZA PARTIDAS
       * ==========================================
       *
       * Supabase:
       *
       * jogador_casa_id
       * jogador_fora_id
       * gols_casa
       * gols_fora
       * vencedor_id
       * tipo_resultado
       *
       * Angular:
       *
       * jogadorCasaId
       * jogadorForaId
       * golsCasa
       * golsFora
       * vencedorId
       * tipoResultado
       */

      this.partidas = (partidas || []).map((partida: any) => {

        return {
          ...partida,

          jogadorCasaId:
            partida.jogadorCasaId ??
            partida.jogador_casa_id,

          jogadorForaId:
            partida.jogadorForaId ??
            partida.jogador_fora_id,

          golsCasa:
            partida.golsCasa ??
            partida.gols_casa,

          golsFora:
            partida.golsFora ??
            partida.gols_fora,

          vencedorId:
            partida.vencedorId ??
            partida.vencedor_id,

          tipoResultado:
            partida.tipoResultado ??
            partida.tipo_resultado

        } as Partida;

      });

      /*
       * ==========================================
       * CALCULA CLASSIFICAÇÃO
       * ==========================================
       */

      this.calcularClassificacao();

      console.log(
        'Classificação da página inicial:',
        this.classificacao
      );

    } catch (error) {

      console.error(
        'Erro ao carregar classificação:',
        error
      );

      this.erro =
        'Não foi possível carregar a classificação.';

    } finally {

      this.carregando = false;

    }

  }

  /*
   * ============================================
   * CALCULAR CLASSIFICAÇÃO
   * ============================================
   */

  private calcularClassificacao(): void {

    const jogadoresClassificacao:
      JogadorClassificacao[] =
      this.jogadores.map(jogador => {

        const estatisticas:
          JogadorClassificacao = {

          jogador,

          posicao: 0,

          pontos: 0,
          jogos: 0,
          vitorias: 0,
          empates: 0,
          derrotas: 0,

          golsMarcados: 0,
          golsContra: 0,
          saldoGols: 0

        };

        /*
         * Todas as partidas finalizadas
         * desse jogador.
         */

        const partidasJogador =
          this.partidas.filter(partida =>

            partida.status === 'FINALIZADA' &&

            (
              partida.jogadorCasaId === jogador.id ||
              partida.jogadorForaId === jogador.id
            )

          );

        /*
         * Processa cada partida.
         */

        for (const partida of partidasJogador) {

          this.processarPartida(
            estatisticas,
            partida
          );

        }

        /*
         * Saldo de gols.
         */

        estatisticas.saldoGols =
          estatisticas.golsMarcados -
          estatisticas.golsContra;

        return estatisticas;

      });

    /*
     * ============================================
     * ORDENAÇÃO
     * ============================================
     *
     * 1. Pontos
     * 2. Vitórias
     * 3. Saldo de gols
     * 4. Gols marcados
     * 5. Nome
     *
     * O confronto direto continua sendo tratado
     * na página completa da classificação.
     */

    jogadoresClassificacao.sort((a, b) => {

      if (b.pontos !== a.pontos) {
        return b.pontos - a.pontos;
      }

      if (b.vitorias !== a.vitorias) {
        return b.vitorias - a.vitorias;
      }

      if (b.saldoGols !== a.saldoGols) {
        return b.saldoGols - a.saldoGols;
      }

      if (b.golsMarcados !== a.golsMarcados) {
        return b.golsMarcados - a.golsMarcados;
      }

      return a.jogador.nome.localeCompare(
        b.jogador.nome
      );

    });

    /*
     * ============================================
     * DEFINE POSIÇÕES
     * ============================================
     */

    jogadoresClassificacao.forEach(
      (jogador, index) => {

        jogador.posicao = index + 1;

      }
    );

    this.classificacao =
      jogadoresClassificacao;

  }

  /*
   * ============================================
   * PROCESSAR PARTIDA
   * ============================================
   */

  private processarPartida(
    estatisticas: JogadorClassificacao,
    partida: Partida
  ): void {

    const jogadorId =
      estatisticas.jogador.id;

    const ehCasa =
      partida.jogadorCasaId === jogadorId;

    const golsCasa =
      Number(partida.golsCasa ?? 0);

    const golsFora =
      Number(partida.golsFora ?? 0);

    const golsMarcados =
      ehCasa
        ? golsCasa
        : golsFora;

    const golsSofridos =
      ehCasa
        ? golsFora
        : golsCasa;

    /*
     * Jogos
     */

    estatisticas.jogos++;

    /*
     * Gols
     */

    estatisticas.golsMarcados +=
      golsMarcados;

    estatisticas.golsContra +=
      golsSofridos;

    /*
     * ==========================================
     * VITÓRIA
     * ==========================================
     */

    if (
      partida.vencedorId === jogadorId
    ) {

      estatisticas.vitorias++;

      estatisticas.pontos += 3;

      return;

    }

    /*
     * ==========================================
     * EMPATE
     * ==========================================
     */

    const empateNormal =
      partida.tipoResultado !== 'WO' &&
      golsCasa === golsFora;

    if (empateNormal) {

      estatisticas.empates++;

      estatisticas.pontos += 1;

      return;

    }

    /*
     * ==========================================
     * DERROTA
     * ==========================================
     */

    estatisticas.derrotas++;

  }

  /*
   * ============================================
   * GETTERS
   * ============================================
   */

  get jogadoresClassificados():
    JogadorClassificacao[] {

    return this.classificacao.filter(
      jogador => jogador.posicao <= 8
    );

  }

  get jogadoresEliminados():
    JogadorClassificacao[] {

    return this.classificacao.filter(
      jogador => jogador.posicao >= 9
    );

  }

  /*
   * ============================================
   * ATUALIZAR
   * ============================================
   */

  async atualizar(): Promise<void> {

    await this.carregarClassificacao();

  }

}