

🏆 Batalha dos 12 — F12 FIFA 26 League
📌 Sobre o projeto

O Batalha dos 12 é um campeonato de FIFA 26 entre amigos, organizado "por fora" do jogo, utilizando um sistema web próprio desenvolvido em Angular.

O FIFA será utilizado apenas para realizar as partidas. Toda a organização do campeonato — jogadores, partidas, resultados, classificação e posteriormente outras informações — será gerenciada pelo nosso sistema.

Identidade

BATALHA DOS 12
F12 — FIFA 26 League
12 jogadores • 1 campeão+

🎮 Formato do campeonato
12 participantes
Todos os jogadores enfrentam todos os outros na primeira fase.
Sistema de pontos corridos.
Após o término da fase classificatória:
1º ao 8º colocado: avançam para o mata-mata.
9º ao 12º colocado: eliminados.
O mata-mata definirá o campeão.
Taxa de inscrição: R$ 50,00 por participante.
As partidas serão realizadas através do FIFA 26, utilizando partidas amistosas entre os participantes.
📸 Comprovação dos resultados

Após cada partida, os participantes deverão enviar uma foto/print do resultado da partida no grupo do WhatsApp.

Essa imagem servirá como comprovação do placar informado.

O administrador será responsável por conferir e cadastrar os resultados no sistema.

💻 Sistema Web

O sistema será desenvolvido em:

Angular 15.2.11
Node.js 16.20.2
npm 8.19.4
SCSS
Angular Routing
Arquitetura tradicional utilizando NgModule
NÃO utilizar standalone components
📁 Estrutura inicial

O projeto Angular se chama:

batalha-dos-12

Estrutura inicial:

src/
└── app/
    ├── pages/
    │   └── pagina-inicial/
    │       ├── pagina-inicial.component.ts
    │       ├── pagina-inicial.component.html
    │       ├── pagina-inicial.component.scss
    │       └── pagina-inicial.component.spec.ts
    │
    ├── app-routing.module.ts
    ├── app.module.ts
    ├── app.component.ts
    ├── app.component.html
    └── app.component.scss
🧭 Roteamento atual

O projeto possui Angular Routing configurado.

A página inicial utiliza a rota:

/

Essa rota direciona para:

PaginaInicialComponent

O AppComponent utiliza:

<router-outlet></router-outlet>

para renderizar as páginas através do sistema de rotas.

🛠️ Estado atual do desenvolvimento
Concluído

Node.js instalado

npm configurado

Angular CLI 15.2.11 instalado

Projeto Angular criado

Angular Routing configurado

SCSS configurado

Estrutura tradicional com NgModule

VS Code instalado

Angular Language Service instalado

ng serve funcionando

Componente pagina-inicial criado

Rota da página inicial configurada

Próximos passos

IMPORTANTE: Não sair implementando todos os itens abaixo de uma vez.

O desenvolvimento deve ser feito por etapas, conversando e definindo cada parte antes de implementá-la.

Possíveis próximas etapas:

Definir identidade visual

Criar layout da página inicial

Definir estrutura de navegação

Criar página de classificação

Criar página de partidas

Criar página de jogadores

Definir regras detalhadas do campeonato

Definir estrutura do banco de dados

Definir sistema de administração

Criar autenticação do administrador

Criar cadastro/edição de resultados

Automatizar classificação

Definir armazenamento das provas dos resultados

Preparar deploy/hospedagem gratuita

⚠️ Regras importantes para continuar o desenvolvimento

Este projeto deve ser desenvolvido passo a passo.

Não implementar várias funcionalidades simultaneamente sem antes conversar sobre elas.

Antes de criar uma nova parte importante do sistema:

Explicar a ideia.
Conversar sobre as possibilidades.
Definir a melhor abordagem.
Só então implementar.
Testar.
Confirmar que está funcionando.
Passar para a próxima etapa.

Não atropelar assuntos.

O objetivo é construir o projeto junto, entendendo cada decisão.

🤖 CONTEXTO PARA RETOMAR O PROJETO COM O CHATGPT

Ao continuar este projeto em uma nova conversa, enviar este README ao ChatGPT e informar:

"Este é o contexto do projeto Batalha dos 12. Quero continuar exatamente de onde paramos. Leia o contexto antes de sugerir qualquer alteração. Vamos trabalhar uma etapa por vez e não quero que você avance para assuntos que ainda não discutimos."

O ChatGPT deve considerar:

O projeto é um campeonato privado entre amigos de FIFA 26.
São 12 jogadores.
A primeira fase é em pontos corridos, todos contra todos.
Os 8 primeiros avançam.
Os 4 últimos são eliminados.
Existe taxa de inscrição de R$50.
As partidas são realizadas no FIFA através de amistosos.
Os resultados são comprovados através de foto/print enviada no grupo do WhatsApp.
O administrador cadastra os resultados no sistema.
O sistema será desenvolvido em Angular 15.
O projeto utiliza NgModule, e não deve ser migrado para standalone.
O projeto deve ser desenvolvido gradualmente.
Cada nova funcionalidade deve ser discutida antes de ser implementada.
Não assumir decisões de arquitetura, banco de dados, design ou regras que ainda não foram definidas.
Regra principal de desenvolvimento

Uma coisa de cada vez. Primeiro entender, depois decidir, depois implementar.