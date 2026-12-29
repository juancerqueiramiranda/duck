// O pato do Duck em pixels. Cada letra é uma cor de `cores`; "." é vazio.
export const cores = {
  y: "#ffd21f", // corpo
  l: "#ffec8a", // brilho
  s: "#f0a800", // sombra
  k: "#17181c", // óculos
  w: "#ffffff", x: "#5a5f6e", // reflexo da lente
  o: "#ff7a1a", p: "#ff9c4a", t: "#d95a0c", // bico
  agua: "#38c6f4", espuma: "#7fddfa", fundo: "#21aede", ceu: "#e2f5fd",
};

// Nadando, de lado. A última linha fica embaixo da água.
export const nadando = [
  ".......yyyyyy......",
  "......lyyyyyyy.....",
  "......lyyyyyyy.....",
  "......kkkkkkkkk....",
  "......yyykwxkkk....",
  "......yyykxkkkooo..",
  "......yyyykkkooooo.",
  "y.....yyyyyyytttt..",
  "yy....syyyyyy......",
  "yyyyyyyyyyyyyy.....",
  "yyyssssssyyyyyy....",
  "yyyysssssyyyyyy....",
  "yyyyysssyyyyyyy....",
  ".syyyyyyyyyyyys....",
  "..ssyyyyyyyyss.....",
  ".....ssssssss......",
];

// O rosto da logo (aprovada).
export const rosto = [
  ".....yy.yy.......",
  "......yyy........",
  "....yyyyyyy......",
  "..llyyyyyyyyy....",
  ".llyyyyyyyyyy....",
  ".lyyyyyyyyyyyy...",
  "kkkkkkkkkkkkkkk..",
  ".yyykwxkkykwxk...",
  ".yyykxkkkykxkk...",
  ".yyyykkkyyppooo..",
  ".syyyyyyyooooooo.",
  ".syyyyyyyyttttt..",
  ".ssyyyyyyyyyy....",
  "..syyyyyyyyy.....",
  ".syyyyyyyyyyy....",
  "syyyyyyyyyyyyy...",
];

// A palavra "duck".
export const palavra = [
  "......kkk........................kkk.......",
  "......kkk........................kkk.......",
  "......kkk........................kkk.......",
  ".kkkkkkkk..kkk...kkk...kkkkkkk...kkk...kkk.",
  "kkkkkkkkk..kkk...kkk..kkkkkkkkk..kkk..kkk..",
  "kkk...kkk..kkk...kkk..kkk...kkk..kkk.kkk...",
  "kkk...kkk..kkk...kkk..kkk........kkkkkk....",
  "kkk...kkk..kkk...kkk..kkk........kkkkk.....",
  "kkk...kkk..kkk...kkk..kkk........kkkkkk....",
  "kkkkkkkkk..kkkkkkkkk..kkk...kkk..kkk.kkk...",
  "kkkkkkkkk..kkkkkkkkk..kkkkkkkkk..kkk..kkk..",
  ".kkkkkkkk...kkkkkkkk...kkkkkkk...kkk...kkk.",
];

// A onda repete a cada 6 pixels: altura de cada coluna. A crista (1 ou 2 pixels de cima) é `espuma`.
// A camada `fundo` usa a mesma onda, 4 pixels abaixo e na frente do pato. As duas andam para lados opostos.
export const onda = [1, 0, 0, 1, 2, 2];
