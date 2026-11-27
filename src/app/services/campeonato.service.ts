import { Injectable } from '@angular/core';

import { Jogador } from '../models/jogador';
import { Partida } from '../models/partida';
import { Resultado } from '../models/resultado';

@Injectable({
  providedIn: 'root'
})
export class CampeonatoService {

  private jogadores: Jogador[] = [];

  private partidas: Partida[] = [];

  private resultados: Resultado[] = [];


  constructor() {}


  // =========================================================
  // JOGADORES
  // =========================================================

  definirJogadores(jogadores: Jogador[]): void {

    this.jogadores = [...jogadores];

    this.partidas =
      this.gerarPartidasPontosCorridos(
        this.jogadores
      );

  }


  obterJogadores(): Jogador[] {

    return [...this.jogadores];

  }


  // =========================================================
  // PARTIDAS
  // =========================================================
gerarPartidasPontosCorridos(
  jogadores: Jogador[]
): Partida[] {

  const partidasTurno: Partida[] = [];

  const lista = [...jogadores];

  const totalJogadores = lista.length;

  if (totalJogadores < 2) {
    return [];
  }

  if (totalJogadores % 2 !== 0) {
    console.error(
      'O número de jogadores precisa ser par.'
    );
    return [];
  }

  const quantidadeRodadas = totalJogadores - 1;
  const partidasPorRodada = totalJogadores / 2;

  let numeroPartida = 1;

  const jogadoresRotacao = lista.slice(0, -1);
  const jogadorFixo = lista[lista.length - 1];

  // =========================================
  // TURNO
  // =========================================

  for (
    let rodada = 1;
    rodada <= quantidadeRodadas;
    rodada++
  ) {

    const adversarioFixo =
      jogadoresRotacao[
        (rodada - 1) % jogadoresRotacao.length
      ];

    partidasTurno.push({

      id: `partida-${numeroPartida++}`,

      rodada,

      jogadorCasaId: jogadorFixo.id,

      jogadorForaId: adversarioFixo.id,

      fase: 'PONTOS_CORRIDOS',

      status: 'AGUARDANDO_DATA'

    });

    for (
      let i = 1;
      i < partidasPorRodada;
      i++
    ) {

      const jogadorCasa =
        jogadoresRotacao[
          (rodada - 1 + i) % jogadoresRotacao.length
        ];

      const jogadorFora =
        jogadoresRotacao[
          (rodada - 1 - i + jogadoresRotacao.length) %
          jogadoresRotacao.length
        ];

      partidasTurno.push({

        id: `partida-${numeroPartida++}`,

        rodada,

        jogadorCasaId: jogadorCasa.id,

        jogadorForaId: jogadorFora.id,

        fase: 'PONTOS_CORRIDOS',

        status: 'AGUARDANDO_DATA'

      });

    }

  }

  // =========================================
  // RETURNO
  // Inverte os mandos de campo
  // =========================================

  const partidasReturno: Partida[] =
    partidasTurno.map(partida => ({

      id: `partida-${numeroPartida++}`,

      rodada: partida.rodada + quantidadeRodadas,

      jogadorCasaId: partida.jogadorForaId,

      jogadorForaId: partida.jogadorCasaId,

      fase: 'PONTOS_CORRIDOS',

      status: 'AGUARDANDO_DATA'

    }));

  return [
    ...partidasTurno,
    ...partidasReturno
  ];

}

  obterPartidas(): Partida[] {

    return [...this.partidas];

  }


  // =========================================================
  // RESULTADOS
  // =========================================================

  registrarResultado(
    partidaId: string,
    golsCasa: number,
    golsFora: number,
    tipo: 'NORMAL' | 'WO' | 'QUEDA_CONEXAO',
    comprovanteUrl?: string
  ): Resultado | null {


    const partida =
      this.partidas.find(
        p => p.id === partidaId
      );


    if (!partida) {

      console.error(
        'Partida não encontrada:',
        partidaId
      );

      return null;

    }


    /*
     * Resultado de partida empatada
     *
     * Nos pontos corridos:
     * empate é válido.
     *
     * No mata-mata:
     * empate não encerra a partida.
     */

    if (
      partida.fase !== 'PONTOS_CORRIDOS' &&
      golsCasa === golsFora
    ) {

      partida.status =
        'CANCELADA_POR_EMPATE';


      const resultado: Resultado = {

        id:
          `resultado-${Date.now()}`,

        partidaId,

        golsCasa,

        golsFora,

        tipo: 'NORMAL',

        cadastradoEm:
          new Date().toISOString()

      };


      this.resultados.push(
        resultado
      );


      return resultado;

    }


    let vencedorId: string | undefined;


    if (golsCasa > golsFora) {

      vencedorId =
        partida.jogadorCasaId;

    }


    if (golsFora > golsCasa) {

      vencedorId =
        partida.jogadorForaId;

    }


    /*
     * WO
     *
     * O admin poderá lançar:
     *
     * 3 x 0
     *
     * ou
     *
     * 0 x 3
     *
     * normalmente.
     */


    const resultado: Resultado = {

      id:
        `resultado-${Date.now()}`,

      partidaId,

      golsCasa,

      golsFora,

      vencedorId,

      tipo,

      comprovanteUrl,

      cadastradoEm:
        new Date().toISOString()

    };


    /*
     * Atualiza a própria partida.
     */

    partida.golsCasa =
      golsCasa;

    partida.golsFora =
      golsFora;

    partida.tipoResultado =
      tipo;

    partida.vencedorId =
      vencedorId;

    partida.comprovanteUrl =
      comprovanteUrl;

    partida.status =
      'FINALIZADA';


    /*
     * Guarda o resultado.
     */

    this.resultados.push(
      resultado
    );


    return resultado;

  }


  obterResultados(): Resultado[] {

    return [...this.resultados];

  }


  obterResultadoDaPartida(
    partidaId: string
  ): Resultado | undefined {

    return this.resultados.find(
      resultado =>
        resultado.partidaId === partidaId
    );

  }


  // =========================================================
  // CLASSIFICAÇÃO
  // =========================================================

  calcularClassificacao(): Jogador[] {

    const tabela =
      this.jogadores.map(jogador => ({

        ...jogador,

        jogos: 0,

        vitorias: 0,

        empates: 0,

        derrotas: 0,

        saldoGols: 0,

        pontos: 0

      } as any));


    this.resultados.forEach(
      resultado => {

        const partida =
          this.partidas.find(
            p =>
              p.id ===
              resultado.partidaId
          );


        if (!partida) {

          return;

        }


        /*
         * Classificação somente
         * dos pontos corridos.
         */

        if (
          partida.fase !==
          'PONTOS_CORRIDOS'
        ) {

          return;

        }


        const casa =
          tabela.find(
            jogador =>
              jogador.id ===
              partida.jogadorCasaId
          );


        const fora =
          tabela.find(
            jogador =>
              jogador.id ===
              partida.jogadorForaId
          );


        if (!casa || !fora) {

          return;

        }


        casa.jogos++;

        fora.jogos++;


        casa.saldoGols +=
          resultado.golsCasa -
          resultado.golsFora;


        fora.saldoGols +=
          resultado.golsFora -
          resultado.golsCasa;


        /*
         * VITÓRIA CASA
         */

        if (
          resultado.golsCasa >
          resultado.golsFora
        ) {

          casa.vitorias++;

          casa.pontos += 3;

          fora.derrotas++;

          return;

        }


        /*
         * VITÓRIA FORA
         */

        if (
          resultado.golsFora >
          resultado.golsCasa
        ) {

          fora.vitorias++;

          fora.pontos += 3;

          casa.derrotas++;

          return;

        }


        /*
         * EMPATE
         */

        casa.empates++;

        fora.empates++;

        casa.pontos++;

        fora.pontos++;

      }
    );


    /*
     * Ordenação:
     *
     * 1º Pontos
     * 2º Saldo de gols
     * 3º Vitórias
     */

    tabela.sort(
      (a: any, b: any) => {

        if (
          b.pontos !==
          a.pontos
        ) {

          return b.pontos -
            a.pontos;

        }


        if (
          b.saldoGols !==
          a.saldoGols
        ) {

          return b.saldoGols -
            a.saldoGols;

        }


        return b.vitorias -
          a.vitorias;

      }
    );


    return tabela;

  }


   // =========================================================
  // QUARTAS DE FINAL
  // =========================================================

  gerarQuartasDeFinal(
    classificacao: Jogador[]
  ): Partida[] {

    // Só libera o mata-mata após as 132 partidas.
    if (!this.pontosCorridosConcluidos()) {

      console.warn(
        'O mata-mata só poderá começar após a conclusão das 22 rodadas.'
      );

      return [];

    }

    if (classificacao.length < 8) {
      return [];
    }

    const confrontos = [
      [0, 7],
      [1, 6],
      [2, 5],
      [3, 4]
    ];

    return confrontos.map((confronto, index) => {

      const jogadorCasa =
        classificacao[confronto[0]];

      const jogadorFora =
        classificacao[confronto[1]];

      return {

        id: `quartas-${index + 1}`,

        rodada: 23,

        jogadorCasaId: jogadorCasa.id,

        jogadorForaId: jogadorFora.id,

        fase: 'QUARTAS',

        status: 'AGUARDANDO_DATA'

      };

    });

  }


  // =========================================================
  // SEMIFINAIS
  // =========================================================

  gerarSemifinais(
    quartas: Partida[]
  ): Partida[] {

    if (quartas.length !== 4) {
      return [];
    }

    return [

      {

        id: 'semifinal-1',

        rodada: 24,

        jogadorCasaId:
          quartas[0].vencedorId || '',

        jogadorForaId:
          quartas[3].vencedorId || '',

        fase: 'SEMIFINAL',

        status: 'AGUARDANDO_DATA'

      },

      {

        id: 'semifinal-2',

        rodada: 24,

        jogadorCasaId:
          quartas[1].vencedorId || '',

        jogadorForaId:
          quartas[2].vencedorId || '',

        fase: 'SEMIFINAL',

        status: 'AGUARDANDO_DATA'

      }

    ];

  }


  // =========================================================
  // FINAL
  // =========================================================

  gerarFinal(
    semifinais: Partida[]
  ): Partida | null {

    if (semifinais.length !== 2) {
      return null;
    }

    return {

      id: 'final',

      rodada: 25,

      jogadorCasaId:
        semifinais[0].vencedorId || '',

      jogadorForaId:
        semifinais[1].vencedorId || '',

      fase: 'FINAL',

      status: 'AGUARDANDO_DATA'

    };

  }


  // =========================================================
  // VERIFICAÇÃO DO TÉRMINO DOS PONTOS CORRIDOS
  // =========================================================

  private pontosCorridosConcluidos(): boolean {

    const partidas = this.partidas.filter(
      partida => partida.fase === 'PONTOS_CORRIDOS'
    );

    return (
      partidas.length === 132 &&
      partidas.every(
        partida => partida.status === 'FINALIZADA'
      )
    );

  }

}