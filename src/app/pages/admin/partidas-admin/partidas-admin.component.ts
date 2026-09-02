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


 private async carregarDados(): Promise<void> {

  try {

    // 1. Busca os jogadores reais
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


    // 2. Busca as partidas existentes
    const partidasBanco =
      await this.supabaseService.listarPartidas();


    // 3. Se já existem partidas, usa elas
    if (partidasBanco.length > 0) {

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

    } else {

      // 4. Primeira execução:
      // gera as 66 partidas
      const partidasGeradas =
        this.campeonatoService.gerarPartidasPontosCorridos(
          this.jogadores
        );


      // 5. Salva no Supabase
      const partidasCriadas =
        await this.supabaseService.criarPartidas(
          partidasGeradas
        );


      // 6. Converte o retorno do banco
      this.partidas =
        partidasCriadas.map((partida: any) => ({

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

    }


    // 7. Organiza as partidas
    this.organizarPartidasPorRodada();

  } catch (error) {

    console.error(
      'Erro ao carregar dados das partidas:',
      error
    );

    alert(
      'Não foi possível carregar o calendário.'
    );

  }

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
      .map(numero => Number(numero));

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

      // Salva o agendamento no Supabase
      const partidaAtualizada =
        await this.supabaseService.atualizarAgendamentoPartida(
          this.partidaSelecionada.id,
          this.dataPartida,
          this.horarioPartida
        );


      // Atualiza a partida localmente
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

    // Limpa os dados da tela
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