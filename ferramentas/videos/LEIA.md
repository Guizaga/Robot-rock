# Vídeos explicativos

Cada exercício tem um vídeo em `www/v/<id>.mp4`, feito com o mesmo boneco das telas (`www/corpo.js`) e com a duração anotada em `VID` (`www/dados.js` ou `www/academia.js`).

1. Crie o exercício em `www/dados.js` (calistenia) ou `www/academia.js` (academia) e confira a pose: `node folha.js saida.png id`.
2. Escreva as falas em `roteiro.js` ou `roteiro_academia.js`: posição inicial, duas fases, erro comum e ritmo.
3. `npm install`, `node textos.js` e `VOZ=pasta python3 narra.py`.
4. `VOZ=pasta python3 confere_fala.py id` e `node filme.js id`. Precisa de `ffmpeg`.
5. Anote a duração em `VID` e publique.

A pasta `trabalho/` guarda os áudios e não vai para o repositório. A voz é `pm_alex`, do modelo aberto Kokoro.
