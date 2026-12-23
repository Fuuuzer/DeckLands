# DeckLands 🌽

Jogo de cartas 3D para navegador em desenvolvimento. O Milharal e o Reino da Pamonha disputam quatro faixas de um tabuleiro vivo.

## Mesa livre · v0.0.1

Escolha Milho ou Pamonha e clique em qualquer um dos oito terrenos para posicionar ou substituir uma criatura. Com Retirar, clique na peça que deseja remover. Reiniciar restaura a formação inicial.

Esta versão testa escala, câmera e interação. Os modelos são provisórios. Ainda não há decks jogáveis, combate ou multiplayer.

## Desenvolvimento local

Use Node.js 24 e um navegador com WebGL 2.

```sh
npm ci
npm run dev
```

Abra a URL exibida pelo Vite. Para validar o TypeScript e gerar o site em dist, execute `npm run build`.

## Próxima etapa

Implementar o combate em TypeScript separado da cena 3D. Cada criatura pode atacar na própria faixa ou usar uma habilidade ativa. Em confrontos, o dano é simultâneo. Uma faixa desprotegida permite ataque direto. Habilidades podem alterar o alcance.
