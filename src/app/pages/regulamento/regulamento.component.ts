import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service';
import { Team } from '../../models/jogador';

@Component({
  selector: 'app-regulamento',
  templateUrl: './regulamento.component.html',
  styleUrls: ['./regulamento.component.scss']
})
export class RegulamentoComponent implements OnInit {

  /* =========================================
     TIMES
  ========================================== */

  times: Team[] = [];

  carregandoTimes = true;
  erroTimes = '';


  /* =========================================
     REGRAS
  ========================================== */

  regras = [

    {
      numero: '01',
      titulo: 'INSCRIÇÃO E PAGAMENTO',
      texto: `
        O participante estará oficialmente inscrito na competição somente após
        a confirmação do pagamento da taxa de inscrição no valor de R$ 50,00.
        Após a confirmação do pagamento pelo administrador, o participante
        será incluído no grupo oficial do campeonato.
      `
    },

    {
      numero: '02',
      titulo: 'ACESSO À COMPETIÇÃO',
      texto: `
        Havendo vagas disponíveis, o administrador realizará a inclusão do
        participante na plataforma do videogame utilizando o seu usuário
        informado no momento da inscrição.
      `
    },

    {
      numero: '03',
      titulo: 'PREMIAÇÃO',
      texto: `
        O campeão da Batalha dos 12 receberá a premiação total de
        R$ 600,00.
      `,
      destaque: true
    },

    {
      numero: '04',
      titulo: 'AGENDAMENTO DAS PARTIDAS',
      texto: `
        As partidas deverão ser combinadas diretamente entre os jogadores,
        de acordo com a disponibilidade de ambos.

        Será obrigatória a realização de uma partida por semana.

        Todas as partidas serão geradas pelo sistema e poderão ser
        consultadas na aba "PARTIDAS".
      `
    },

    {
      numero: '05',
      titulo: 'AUSÊNCIA E W.O.',
      texto: `
        Caso um dos jogadores não compareça no dia e horário previamente
        combinado para a partida, o adversário poderá solicitar a vitória
        por W.O.

        O jogador deverá manter registros da combinação realizada para que,
        em caso de necessidade, o administrador possa analisar a situação.
      `
    },

    {
      numero: '06',
      titulo: 'QUEDA DE CONEXÃO',
      texto: `
        Caso um jogador perca a conexão durante a partida e saia do jogo,
        a partida poderá ser considerada derrota por 3x0 para o jogador
        que perdeu a conexão.

        Entretanto, caso o adversário reconheça o problema e concorde
        em reiniciar a partida, os jogadores poderão realizar uma nova
        partida normalmente.

        Essa decisão deverá ser tomada em comum acordo entre os dois
        jogadores.
      `
    },

    {
      numero: '07',
      titulo: 'COMPROVAÇÃO DO RESULTADO',
      texto: `
        Após o término da partida, o jogador vencedor deverá enviar uma
        foto ou captura de tela do encerramento da partida no grupo oficial
        do campeonato.

        A comprovação será utilizada pelo administrador para atualizar
        o resultado e os registros da competição.
      `
    },

    {
      numero: '08',
      titulo: 'SORTEIO DOS TIMES',
      texto: `
        Os participantes receberão, por sorteio, uma das 12 equipes
        previamente selecionadas para a competição e deverão utilizar
        o time sorteado durante toda a competição.

        O sorteio será realizado de forma imparcial e deverá ser
        apresentado aos participantes para garantir a transparência
        do processo.
      `
    },

    {
      numero: '09',
      titulo: 'TIMES DISPONÍVEIS',
      texto: `
        As equipes selecionadas para o sorteio são as 12 equipes
        apresentadas abaixo.
      `
    },

    {
      numero: '10',
      titulo: 'POR QUE ESSES TIMES?',
      texto: `
        Foi realizada uma análise criteriosa para selecionar os 12 times
        que estarão disponíveis para o sorteio, considerando fatores como
        geral (OVR), ataque, meio-campo, defesa, média geral, estilo de jogo
        e equilíbrio competitivo entre todas as equipes.

        O objetivo é evitar que uma equipe seja muito mais forte que outra,
        proporcionando uma competição mais equilibrada.
      `
    },

    {
      numero: '11',
      titulo: 'EMPATE NO MATA-MATA',
      texto: `
        Diferente da fase de pontos corridos, as partidas do mata-mata
        precisam obrigatoriamente ter um vencedor, pois apenas um dos
        jogadores poderá avançar para a próxima fase.

        Como as partidas serão disputadas no modo Amistoso Online do
        FIFA 26, que não possui disputa de pênaltis, caso uma partida
        termine empatada, nenhum jogador será considerado vencedor.

        Nesse caso, os dois participantes deverão combinar uma nova
        data e horário para realizar uma nova partida, que será disputada
        até que um dos jogadores consiga a vitória.

        A nova partida deverá ser realizada dentro do prazo estabelecido
        para a rodada. O resultado válido para a classificação será o da
        partida em que houver um vencedor.
      `
    },

    {
      numero: '12',
      titulo: 'ACESSO À PLATAFORMA',
      texto: `
        O participante poderá acompanhar a classificação, partidas,
        jogadores, notícias e demais informações do campeonato através
        do endereço oficial da plataforma.
      `
    },

    {
      numero: '13',
      titulo: 'CRITÉRIOS DE DESEMPATE NOS PONTOS CORRIDOS',
      texto: `
        Se dois ou mais jogadores terminarem o campeonato com o mesmo
        número de pontos, a ordem na tabela será definida pelos seguintes
        critérios, em ordem:

        01 • Maior número de vitórias
        02 • Maior saldo de gols (gols marcados menos gols sofridos)
        03 • Maior número de gols marcados
        04 • Confronto direto
      `
    }

  ];


  /* =========================================
     CONSTRUCTOR
  ========================================== */

  constructor(
    private supabaseService: SupabaseService
  ) {}


  /* =========================================
     INIT
  ========================================== */

  async ngOnInit(): Promise<void> {

    await this.carregarTimes();

  }


  /* =========================================
     CARREGAR TIMES
  ========================================== */

  async carregarTimes(): Promise<void> {

    this.carregandoTimes = true;
    this.erroTimes = '';

    try {

      /*
       * =========================================
       * BUSCA OS JOGADORES
       * =========================================
       *
       * Estamos usando exatamente a mesma fonte
       * que o componente Jogadores usa.
       *
       * O listarJogadores() já traz:
       *
       * jogador.teams
       *
       * contendo os dados do time.
       */

      const jogadores =
        await this.supabaseService.listarJogadores();


      /*
       * =========================================
       * EXTRAIR TIMES
       * =========================================
       */

      const timesMap =
        new Map<string, Team>();


      (jogadores || []).forEach((jogador: any) => {

        const time =
          jogador.teams;


        if (!time) {
          return;
        }


        if (!time.id) {
          return;
        }


        /*
         * Evita repetir o mesmo time.
         */

        if (!timesMap.has(time.id)) {

          timesMap.set(
            time.id,
            {
              id: time.id,
              name: time.name,
              short_name: time.short_name ?? null,
              country: time.country,
              country_code: time.country_code ?? null,
              logo_url: time.logo_url ?? null,
              flag_url: time.flag_url ?? null
            }
          );

        }

      });


      /*
       * =========================================
       * TRANSFORMA MAP EM ARRAY
       * =========================================
       */

      this.times =
        Array.from(timesMap.values())
          .slice(0, 12);


    } catch (error) {

      console.error(
        'Erro ao carregar times do regulamento:',
        error
      );

      this.erroTimes =
        'Não foi possível carregar os times.';

      this.times = [];

    } finally {

      this.carregandoTimes = false;

    }

  }


  /* =========================================
     ATUALIZAR TIMES
  ========================================== */

  async atualizarTimes(): Promise<void> {

    await this.carregarTimes();

  }

}