# Para o Claude, em qualquer conversa sobre este aplicativo

Aplicativo pessoal do dono deste repositório, em português do Brasil. Um código, duas saídas:
- **Aplicativo Android**: abre as telas de `www/`, que ele baixa daqui sozinho.
- **Artefato no Claude**, chamado "Quatro semanas de calistenia", privado do dono. Ache com a lista de artefatos dele.

## Mudar telas, textos, treinos, receitas, vídeos ou cálculos (o caso comum)
1. Edite `www/*.js` ou `fonte/index.html`. Não edite `www/index.html` nem `www/versao.json`: são gerados.
2. `python3 ferramentas/publica.py "O que mudou, em uma frase para o dono"`. Confere as telas em vários perfis, grava dois commits e envia para `main`.
3. `python3 ferramentas/publica.py --no-ar`. O GitHub leva até 5 minutos para mostrar a versão nova.
4. Leve a mesma mudança para o artefato: `python3 ferramentas/artefato.py PASTA LINK_DO_ARTEFATO` e publique nele os arquivos que mudaram.

Onde está cada coisa em `www/`: `dados.js` (calistenia, alimentos, receitas), `academia.js` (exercícios com aparelhos, desenho deles, montagem do treino e cargas), `quiz.js` (perguntas do descanso), `receitas.js` e `cozinha.js` (preparo), `logica.js` (contas do plano), `tela.js` (abas e perguntas), `treino.js` (treino guiado), `extras.js` (foto e passos), `corpo.js` (boneco), `aparelho.js` (Android e troca de versão).
Vídeo de exercício novo: `ferramentas/videos/LEIA.md`. Cada vídeo soma cerca de 0,7 MB à atualização, e acima de 8 MB o aplicativo espera o Wi-Fi ou o toque em **Baixar agora mesmo assim**.

## Mudar a parte Android (`android/`: permissão, sensor, câmera, ícone, função nova na `Ponte`)
Precisa de APK novo, instalado por cima.
- Suba `versionCode` e `versionName` no manifesto. Se as telas passarem a depender de uma função nova da `Ponte`, suba também `Loja.NATIVO`.
- `bash android/monta.sh SAIDA.apk`, com `ANDROID_JAR`, `CHAVE` e `CHAVE_SENHA`. A chave de assinatura está com o dono, fora daqui. Sem a mesma chave, o APK não instala por cima.
- Provas da troca de versões: `testes/` (veja o começo de cada arquivo).

O aplicativo instalado (nativo 2) já sabe fazer coisas que as telas ainda não usam. Para ligar, basta mudar `www/`:
- `Aparelho.lembretes(json)`, com `leLembretes()`, `avisos()`, `pedeAvisos()` e o retorno `window.avisosMudou()`: notificações por horário e dia da semana, mesmo com o aplicativo fechado (formato em `Agenda.java`).
- `Aparelho.compartilha(texto)`, `Aparelho.salvaArquivo(nome, tipo, base64)`, `Aparelho.info()` e `navigator.vibrate()`.
Lembretes, compartilhar e salvar outros tipos de arquivo nunca foram provados em um celular: peça ao dono para testar ao ligar.

## O que não pode quebrar
- `www/aparelho.js` termina chamando `Aparelho.pronto()`. Sem isso, o aplicativo entende que a versão falhou e volta para a anterior.
- Os `id` de exercícios (`EX`), receitas (`REF`, `RC`), perguntas (`QS`) e itens do quiz (`QZ`) ficam gravados no histórico da pessoa. Pode acrescentar; não renomeie nem reaproveite.
- Formato dos dados salvos: se mudar, as telas novas precisam continuar lendo o antigo.
- Dados de cada dia (`d2027-01-31`): `treino` (calistenia), `acad` (academia, com `s: {id: [[kg, repetições, alvo]]}`), `modo` (`cal`, `acad`, `dois` ou `livre`: o que a pessoa escolheu para aquele dia) e `quiz` ([certas, total]). No perfil: `gUso`, `gEq`, `gXp`, `gMin` (academia), `gT` (trocas fixas de exercício), `lib` (liberação médica para dois treinos no dia), `quiz` e `auto`. O histórico das perguntas fica em `quiz`.
- O repositório precisa continuar público, com este nome e com a pasta `www/` em `main`. É o endereço gravado no aplicativo.
- Nunca grave aqui chave, senha ou dado pessoal.

## Combinados com o dono
- 100% grátis: nada de plano pago nem serviço que cobre. Anúncio, patrocínio ou cobrança, inclusive no quiz, só se o dono escolher.
- Academia: em cada dia a pessoa escolhe calistenia, academia ou os dois. Com os dois, o treino de academia é mais curto e completa o de calistenia. Nenhuma opção fica travada: a escolha vale também nos dias que já passaram, e com um treino feito a pessoa ainda pode escolher o outro. Quem marcou condição de saúde confirma a liberação médica antes de fazer dois treinos no mesmo dia, e não usa barra livre.
- Séries com tempo esperam o play; no aquecimento e no alongamento, um play vale para as seguintes.
- Quiz: uma pergunta por descanso entre séries do mesmo exercício, com três opções, explicação curta e opção de desligar no Perfil.
- Receitas simples e nutritivas: até 30 minutos com as bases prontas, até 7 ingredientes e 5 passos. Almoço e jantar com pelo menos 20 g de proteína, 5,5 g de fibra e 80 g de verduras; café com 15 g de proteína, 4 g de fibra e uma fruta ou verdura. Marque em `f` (dados.js) e em `tr` (receitas.js) o que contém leite, glúten, ovo, peixe, carne, soja ou castanhas: o cardápio esconde pelo que a pessoa evita.
