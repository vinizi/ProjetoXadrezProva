# ♟ Xadrez RN

Aplicativo de xadrez desenvolvido em **React Native** com **Expo**, baseado no projeto web [Xadrez-React-APP](https://github.com/luiys/Xadrez-React-APP), adaptado e expandido para dispositivos móveis.

---

## 👤 Aluno

**Vinícius Calegari Teles dos Santos**
**RA:60001307**

---

## 🎯 Objetivo

Desenvolver um jogo de xadrez funcional para dispositivos móveis utilizando React Native e Expo, aplicando conceitos de componentização, gerenciamento de estado com hooks, lógica de movimentação de peças e uma funcionalidade adicional de **histórico de jogadas em notação algébrica**.

---

## 📋 Escopo do Projeto

O projeto consiste em um aplicativo mobile de xadrez para dois jogadores no mesmo dispositivo (modo local). O app permite que dois jogadores disputem uma partida completa de xadrez, com validação dos movimentos de cada peça, indicação visual dos movimentos possíveis e registro automático de todas as jogadas realizadas durante a partida.

---

## ✅ Requisitos Funcionais

| ID  | Requisito |
|-----|-----------|
| RF01 | O sistema deve exibir um tabuleiro de xadrez 8×8 com as peças na posição inicial |
| RF02 | O sistema deve permitir selecionar uma peça tocando nela |
| RF03 | O sistema deve destacar visualmente os movimentos possíveis da peça selecionada |
| RF04 | O sistema deve validar os movimentos de cada tipo de peça (peão, torre, cavalo, bispo, dama e rei) |
| RF05 | O sistema deve alternar o turno entre jogador branco e jogador preto após cada jogada |
| RF06 | O sistema deve identificar e registrar capturas de peças |
| RF07 | O sistema deve exibir as peças capturadas de cada lado |
| RF08 | O sistema deve promover automaticamente o peão a dama ao atingir a última fileira |
| RF09 | O sistema deve encerrar o jogo ao capturar o rei do adversário |
| RF10 | O sistema deve permitir reiniciar a partida a qualquer momento |
| RF11 | **[Funcionalidade Extra]** O sistema deve registrar e exibir o histórico completo de jogadas em notação algébrica simplificada |

---

## ⭐ Funcionalidade Diferencial — Histórico de Jogadas

A funcionalidade extra implementada é o **histórico de jogadas em notação algébrica**, exibido na parte inferior da tela.

### Como funciona:

A cada jogada realizada, o aplicativo registra automaticamente:
- O **símbolo Unicode** da peça movida (ex: ♙ para peão branco, ♞ para cavalo preto)
- A **casa de origem** em notação algébrica (ex: `e2`)
- A **casa de destino** (ex: `e4`)
- Se houve **captura**, o separador muda de `→` para `x`

**Exemplos de notações geradas:**
```
♙ e2→e4    (peão branco move de e2 para e4)
♟ e7→e5    (peão preto move de e7 para e5)
♘ g1→f3    (cavalo branco move de g1 para f3)
♞ b8xc6    (cavalo preto captura em c6)
♕ d1→h5    (dama branca move de d1 para h5)
```

As jogadas são organizadas por turno (brancas e pretas lado a lado), e a lista rola automaticamente para mostrar a última jogada.

---

## 📁 Estrutura de Arquivos

```
ChessNative/
├── App.js                        # Componente principal e lógica do jogo
├── app.json                      # Configurações do Expo
├── package.json                  # Dependências do projeto
├── babel.config.js               # Configuração do Babel
├── README.md                     # Este arquivo
└── src/
    ├── components/
    │   ├── Board.js              # Componente do tabuleiro
    │   ├── Square.js             # Componente de cada casa do tabuleiro
    │   └── MoveHistory.js        # Componente do histórico de jogadas
    └── utils/
        ├── MovePiece.js          # Lógica de movimentação das peças
        ├── Fen.js                # Conversão FEN ↔ posições
        └── Notation.js           # Geração da notação algébrica
```

---

## 🛠 Tecnologias Utilizadas

- **React Native** — framework principal para desenvolvimento mobile
- **Expo SDK 51** — plataforma de execução e build
- **React Hooks** (`useState`, `useCallback`, `useRef`, `useEffect`) — gerenciamento de estado e efeitos
- **StyleSheet** — estilização nativa dos componentes

---

## ▶ Como Executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) versão 18 ou superior instalado
- [Expo Go](https://expo.dev/go) instalado no celular (iOS ou Android)
- Ou um emulador Android/iOS configurado

### Passo a passo

**1. Clone ou extraia o projeto:**
```bash
cd ChessNative
```

**2. Instale as dependências:**
```bash
npm install
```

**3. Inicie o servidor Expo:**
```bash
npx expo start
```

**4. Abra o app:**
- **No celular:** Escaneie o QR Code exibido no terminal com o app **Expo Go**
- **No emulador Android:** Pressione `a` no terminal
- **No emulador iOS:** Pressione `i` no terminal
- **No navegador:** Pressione `w` no terminal (modo web)

---

## 🎮 Como Jogar

1. **Selecionar peça:** Toque em qualquer peça da cor do jogador da vez
2. **Ver movimentos:** Os movimentos possíveis aparecem destacados no tabuleiro
3. **Mover:** Toque em uma casa destacada para realizar o movimento
4. **Captura:** Tocar em uma peça adversária destacada realiza a captura
5. **Novo jogo:** Toque no botão "↺ Novo Jogo" no topo da tela
6. **Histórico:** Acompanhe todas as jogadas no painel na parte inferior

---

## 📌 Observações

- O jogo é para **dois jogadores no mesmo dispositivo** (sem IA)
- A detecção de fim de jogo ocorre pela **captura do rei** (simplificada)
- O peão é promovido automaticamente à **dama** ao alcançar a última fileira
- Não implementa roque, en passant ou detecção de xeque/xeque-mate por ser uma versão simplificada
