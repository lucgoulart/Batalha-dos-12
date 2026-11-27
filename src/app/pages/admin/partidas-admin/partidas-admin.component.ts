
import { Component, OnInit } from '@angular/core';

import { Jogador } from '../../../models/jogador';
import { Partida } from '../../../models/partida';
import { CampeonatoService } from '../../../services/campeonato.service';
import { SupabaseService } from 'src/app/services/supabase.service';

@Component({
  selector: 'app-partidas-admin',
  templateUrl: './partidas-admin.component.html',
  styleUrls: ['./partidas-admin.component.scss']
})
export class PartidasAdminComponent implements OnInit {

  jogadores: Jogador[] = [];

  partidas: Partida[] = [];

  rodadas: number[] = [];

  partidasPorRodada: { [key: number]: Partida[] } = {};

  rodadaAberta: number = 1;

  partidaSelecionada: Partida | null = null;

  dataPartida: string = '';

  horarioPartida: string = '';

  constructor(
    private campeonatoService: CampeonatoService,
    private supabaseService: SupabaseService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.carregarDados();
  }

  /**
   * Carrega jogadores e partidas do Supabase.
   * Completa automaticamente os confrontos que estiverem faltando.
   */
  private async carregarDados(): Promise<void> {

    try {

      // 1. Busca os jogadores reais
      const jogadoresBanco =
        await this.supabaseService.listarJogadores();

      this.jogadores = jogadoresBanco.map((jogador: any) => ({

        id: jogador.id,
        numero: jogador.numero,
        nome: jogador.nome,
        whatsapp: jogador.whatsapp || '',
        userFifa: jogador.user_fifa || '',
        time: jogador.time || '',
        teamId: jogador.team_id || null,
        team: jogador.teams || null,
        pagamentoConfirmado: jogador.pagamento ?? false,
        ativo: jogador.ativo ?? true

      }));


      // 2. Busca todas as partidas existentes
      const partidasBanco =
        await this.supabaseService.listarPartidas();


      // 3. Gera o calendário completo esperado
      const partidasGeradas: Partida[] =
        this.campeonatoService.gerarPartidasPontosCorridos(
          this.jogadores
        );


      // Para 12 jogadores, esperamos 132 partidas
      if (partidasGeradas.length !== 132) {

        throw new Error(
          `O calendário gerado possui ${partidasGeradas.length} partidas. ` +
          'O esperado para 12 jogadores é 132.'
        );

      }


      // 4. Separa as partidas de pontos corridos já cadastradas
      const partidasPontosCorridosBanco =
        partidasBanco.filter(
          (partida: any) =>
            partida.fase === 'PONTOS_CORRIDOS'
        );


      // 5. Cria uma identificação única para cada confronto
      const criarChavePartida = (
        partida: {
          rodada: number;
          jogadorCasaId: string;
          jogadorForaId: string;
        }
      ): string => {

        return [
          partida.rodada,
          partida.jogadorCasaId,
          partida.jogadorForaId
        ].join('|');

      };


      // 6. Identifica os confrontos já existentes
      const chavesExistentes = new Set<string>();

      partidasPontosCorridosBanco.forEach((partida: any) => {

        const chave = criarChavePartida({

          rodada: partida.rodada,
          jogadorCasaId: partida.jogador_casa_id,
          jogadorForaId: partida.jogador_fora_id

        });

        if (chavesExistentes.has(chave)) {

          throw new Error(
            `Foi encontrada uma partida duplicada na rodada ${partida.rodada}.`
          );

        }

        chavesExistentes.add(chave);

      });


      // 7. Confere se todas as partidas existentes fazem parte
      // do calendário esperado
      const chavesGeradas = new Set(
        partidasGeradas.map(partida =>
          criarChavePartida(partida)
        )
      );

      for (const partida of partidasPontosCorridosBanco) {

        const chave = criarChavePartida({

          rodada: partida.rodada,
          jogadorCasaId: partida.jogador_casa_id,
          jogadorForaId: partida.jogador_fora_id

        });

        if (!chavesGeradas.has(chave)) {

          throw new Error(
            `A partida da rodada ${partida.rodada} não corresponde ` +
            'ao calendário atual. Nenhuma partida nova foi inserida.'
          );

        }

      }


      // 8. Descobre quais partidas ainda não existem no banco
      const partidasFaltantes = partidasGeradas.filter(partida => {

        const chave = criarChavePartida(partida);

        return !chavesExistentes.has(chave);

      });


      // 9. Insere somente as partidas que estão faltando
      let partidasCriadas: any[] = [];

      if (partidasFaltantes.length > 0) {

        partidasCriadas =
          await this.supabaseService.criarPartidas(
            partidasFaltantes
          );

        console.log(
          `${partidasCriadas.length} partidas adicionadas ao calendário.`
        );

      } else {

        console.log(
          'Calendário completo. Nenhuma partida precisou ser criada.'
        );

      }


      // 10. Converte as partidas existentes do banco
      const partidasExistentes: Partida[] =
        partidasBanco.map((partida: any) =>
          this.converterPartidaBanco(partida)
        );


      // 11. Converte as partidas recém-criadas
      const novasPartidas: Partida[] =
        partidasCriadas.map((partida: any) =>
          this.converterPartidaBanco(partida)
        );


      // 12. Junta as partidas existentes com as novas
      this.partidas = [
        ...partidasExistentes,
        ...novasPartidas
      ];


      // 13. Organiza o calendário
      this.organizarPartidasPorRodada();

    } catch (error) {

      console.error(
        'Erro ao carregar dados das partidas:',
        error
      );

      alert(
        'Não foi possível carregar o calendário. ' +
        'Confira o console para identificar o problema.'
      );

    }

  }


  /**
   * Converte uma partida do formato do Supabase
   * para o model utilizado pelo Angular.
   */
  private converterPartidaBanco(partida: any): Partida {

    return {

      id: partida.id,

      rodada: partida.rodada,

      jogadorCasaId: partida.jogador_casa_id,

      jogadorForaId: partida.jogador_fora_id,

      fase: partida.fase,

      data: partida.data || undefined,

      horario: partida.horario || undefined,

      golsCasa: partida.gols_casa ?? undefined,

      golsFora: partida.gols_fora ?? undefined,

      status: partida.status,

      tipoResultado: partida.tipo_resultado || undefined,

      vencedorId: partida.vencedor_id || undefined,

      comprovanteUrl: partida.comprovante_url || undefined

    };

  }


  /**
   * Organiza as partidas por rodada.
   */
  organizarPartidasPorRodada(): void {

    this.partidasPorRodada = {};

    this.partidas.forEach(partida => {

      if (!this.partidasPorRodada[partida.rodada]) {

        this.partidasPorRodada[partida.rodada] = [];

      }

      this.partidasPorRodada[partida.rodada].push(partida);

    });


    this.rodadas = Object.keys(this.partidasPorRodada)
      .map(numero => Number(numero))
      .sort((a, b) => a - b);


    // Mantém a primeira rodada aberta
    if (
      this.rodadaAberta === 0 ||
      !this.rodadas.includes(this.rodadaAberta)
    ) {

      this.rodadaAberta = this.rodadas[0] || 1;

    }

  }


  /**
   * Identifica se a rodada pertence ao returno.
   */
  isReturno(rodada: number): boolean {

    return rodada >= 12 && rodada <= 22;

  }


  /**
   * Retorna o nome da etapa da competição.
   */
  getNomeEtapaRodada(rodada: number): string {

    if (rodada >= 1 && rodada <= 11) {

      return 'TURNO';

    }

    if (rodada >= 12 && rodada <= 22) {

      return 'RETURNO';

    }

    return 'MATA-MATA';

  }


  /**
   * Abre ou fecha uma rodada.
   */
  alternarRodada(rodada: number): void {

    if (this.rodadaAberta === rodada) {

      this.rodadaAberta = 0;

      return;

    }

    this.rodadaAberta = rodada;

  }


  /**
   * Seleciona uma partida para definir
   * ou alterar sua data e horário.
   */
  selecionarPartida(partida: Partida): void {

    this.partidaSelecionada = partida;

    this.dataPartida = partida.data || '';

    this.horarioPartida = partida.horario || '';

  }


  /**
   * Fecha o painel de agendamento.
   */
  fecharPainel(): void {

    this.partidaSelecionada = null;

    this.dataPartida = '';

    this.horarioPartida = '';

  }


  /**
   * Salva a data e o horário da partida.
   */
  async salvarAgendamento(): Promise<void> {

    if (!this.partidaSelecionada) {

      alert('Selecione uma partida.');

      return;

    }


    if (!this.dataPartida) {

      alert('Informe a data da partida.');

      return;

    }


    if (!this.horarioPartida) {

      alert('Informe o horário da partida.');

      return;

    }


    try {

      const partidaAtualizada =
        await this.supabaseService.atualizarAgendamentoPartida(
          this.partidaSelecionada.id,
          this.dataPartida,
          this.horarioPartida
        );


      this.partidaSelecionada.data =
        partidaAtualizada.data || undefined;

      this.partidaSelecionada.horario =
        partidaAtualizada.horario || undefined;

      this.partidaSelecionada.status =
        partidaAtualizada.status;


      console.log(
        'PARTIDA AGENDADA:',
        partidaAtualizada
      );


      alert(
        'Data e horário definidos com sucesso!'
      );


      this.fecharPainel();

    } catch (error) {

      console.error(
        'Erro ao salvar agendamento:',
        error
      );

      alert(
        'Não foi possível salvar o agendamento.'
      );

    }

  }


  /**
   * Retorna o jogador através do ID.
   */
  getJogador(id: string): Jogador | undefined {

    return this.jogadores.find(
      jogador => jogador.id === id
    );

  }


  /**
   * Retorna o nome do jogador.
   */
  getNomeJogador(id: string): string {

    const jogador = this.getJogador(id);

    return jogador
      ? jogador.nome
      : 'Jogador não encontrado';

  }


  /**
   * Retorna o time do jogador.
   */
  getTimeJogador(id: string): string {

    const jogador = this.getJogador(id);

    return jogador
      ? jogador.time
      : '-';

  }


  /**
   * Formata a data para exibição.
   */
  formatarData(data?: string): string {

    if (!data) {

      return 'DATA NÃO DEFINIDA';

    }

    const partes = data.split('-');

    if (partes.length !== 3) {

      return data;

    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;

  }


  /**
   * Reseta a competição.
   */
  async resetarCompeticao(): Promise<void> {

    const confirmar = confirm(
      'ATENÇÃO!\n\n' +
      'Isso irá apagar TODOS os jogadores e TODAS as partidas da competição atual.\n\n' +
      'Essa ação não pode ser desfeita.\n\n' +
      'Deseja realmente zerar a competição?'
    );

    if (!confirmar) {

      return;

    }


    const confirmarNovamente = confirm(
      'CONFIRMAÇÃO FINAL\n\n' +
      'Todos os jogadores e partidas serão apagados.\n\n' +
      'Clique em OK somente se você realmente deseja começar uma nova competição.'
    );

    if (!confirmarNovamente) {

      return;

    }


    try {

      const resultado =
        await this.supabaseService.resetarCompeticao();

      console.log(
        'Competição resetada:',
        resultado
      );

      alert(
        `Competição zerada com sucesso!\n\n` +
        `Jogadores apagados: ${resultado.jogadores_apagados}\n` +
        `Partidas apagadas: ${resultado.partidas_apagadas}`
      );


      this.jogadores = [];

      this.partidas = [];

      this.partidasPorRodada = {};

      this.rodadas = [];

      this.rodadaAberta = 1;

      this.partidaSelecionada = null;

    } catch (error) {

      console.error(
        'Erro ao resetar competição:',
        error
      );

      alert(
        'Não foi possível zerar a competição.\n\n' +
        'Nenhum dado deve ser considerado apagado até confirmar no banco.'
      );

    }

  }

}
