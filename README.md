# Quatro semanas de calistenia

Aplicativo pessoal e gratuito para um desafio de 28 dias de treino com o peso do corpo, com aparelhos de academia ou com os dois: treinos guiados com vídeo, registro de cargas, calorias por exercício, quiz no descanso, contador de passos, cardápio com receitas passo a passo, lista de compras e evolução.

O mesmo código roda em dois lugares: como página dentro do Claude e como aplicativo Android. O aplicativo procura aqui, sozinho, uma versão nova das telas quando abre com internet.

## Como a atualização funciona

1. `www/versao.json` traz o número da versão, as novidades e a impressão digital (SHA-256) de cada arquivo.
2. Se o número for maior que o do celular, o aplicativo baixa só o que mudou, confere cada arquivo e deixa a versão pronta.
3. A troca acontece logo depois de abrir, na volta ao aplicativo ou pelo botão **Atualizar agora**, nunca no meio de um treino.
4. Se a versão nova não abrir direito, a anterior volta sozinha.

Respostas, peso, refeições e treinos ficam no celular. Nada disso passa por este repositório.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `www/` | O que o aplicativo baixa. Os `.js` e os vídeos são os originais; `index.html` e `versao.json` são gerados |
| `fonte/index.html` | A página original, com os estilos |
| `android/` | A parte nativa: permissões, sensor de passos, câmera e a troca de versões |
| `ferramentas/` | Conferir, publicar e montar; em `videos/`, o gerador dos vídeos explicativos |
| `testes/` | Provas da troca de versões |

Para publicar uma mudança: `python3 ferramentas/publica.py "O que mudou"`.

O conteúdo é educativo e não substitui acompanhamento profissional. Créditos e licenças em [LICENCAS.md](LICENCAS.md).
