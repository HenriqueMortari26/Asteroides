# Asteroides próximos da Terra

Aplicativo em **React** que lista os asteroides que passaram perto da Terra nos últimos 7 dias, usando a API **Asteroids – NeoWs** da NASA. Desafio técnico da Olos Tecnologia (Front-End).

> Print ou GIF da tela: _(opcional, o autor adiciona aqui)_

## Requisitos atendidos

- [x] Lista dos asteroides dos últimos 7 dias (hoje + 6 dias anteriores), agrupada por dia
- [x] Filtro por data (data inicial e data final)
- [x] Busca pelo nome do asteroide
- [x] Cada item mostra: nome, diâmetro mínimo e máximo em km, distância da Terra e aviso de "potencialmente perigoso"
- [x] React + framework de estilo (**MUI**)
- [x] Tecnologias extras justificadas (seção abaixo)
- [x] Extras: comparação com a distância da Lua, filtro clicável de perigosos, layout responsivo, tema escuro, estados de carregando/erro/vazio, APK Android

## Como rodar

Requer Node.js 22.12 ou mais recente (testado com Node 26).

```bash
npm install
cp .env.example .env   # opcional: veja "Chave da API"
npm run dev            # abre em http://localhost:5173
npm test               # roda os testes
npm run lint           # aponta erros comuns de React/hooks (Oxlint)
npm run build          # gera a versão de produção em dist/
```

### Chave da API

Sem configurar nada o app usa a `DEMO_KEY` da NASA, que tem limite baixo (cerca de 30 chamadas por hora por IP). Se aparecer a mensagem de limite atingido:

1. Gere uma chave gratuita em <https://api.nasa.gov>.
2. Copie `.env.example` para `.env` e coloque a chave: `VITE_NASA_API_KEY=sua_chave`.
3. Reinicie o `npm run dev`.

O `.env` está no `.gitignore`, então a chave pessoal não vai para o repositório.

## Tecnologias e justificativas

| Tecnologia | Por quê |
|---|---|
| **Vite** | Cuida do build e do servidor de desenvolvimento. Substitui a configuração manual de Webpack (que seria muito mais trabalho para o mesmo resultado). |
| **React** (JavaScript) | Exigido pelo desafio. JavaScript e não TypeScript para manter o código simples; o projeto é pequeno e o modelo de dados é um objeto só. |
| **MUI (Material UI)** | O desafio pedia React + um framework de estilo. O MUI já traz cards, campos, chips, alertas, skeletons e grid responsivo, então o esforço vai para a lógica e para o tema, não para CSS do zero. |
| **Sem Redux** | O estado é pequeno: período, texto da busca e filtro de perigosos. `useState` no `App` e um hook próprio (`useAsteroids`) resolvem. Redux só adicionaria arquivos e conceitos sem ganho. |
| **`fetch` nativo** | Uma única chamada GET. Axios seria uma dependência a mais sem necessidade. |
| **Vitest + Testing Library** | Vitest é o executor de testes natural do Vite (mesma configuração). Testing Library testa os componentes como o usuário os enxerga. |
| **Oxlint** | Veio com o template do Vite; aponta erros comuns de React/hooks (`npm run lint`). |
| **Capacitor** | Empacota o mesmo app web como APK Android, sem reescrever nada. |

## Estrutura de pastas

```
src/
  api/nasa.js              chamada ao endpoint feed e tradução de erros
  utils/asteroids.js       normalizar a resposta, filtrar, agrupar por dia, ordenar
  utils/dates.js           datas locais, período padrão, validação (máx. 7 dias)
  utils/format.js          números e textos em pt-BR (km, diâmetro, singular/plural)
  hooks/useAsteroids.js    busca os dados, controla carregando/erro e cancela buscas antigas
  hooks/useToday.js        data de hoje que vira sozinha à meia-noite
  components/              Header, Filters, SummaryChips, DayGroup, AsteroidCard, StatusMessage
  theme.js                 tema escuro "espacial"
  App.jsx                  guarda o estado e monta a tela
  test/fixtures/feed.json  resposta de exemplo da NASA usada nos testes
android/                   projeto Android gerado pelo Capacitor
```

Fluxo: `App` guarda o estado, `useAsteroids` busca e normaliza, funções puras filtram e agrupam, e os componentes só exibem.

## Decisões de produto

- **Período padrão:** hoje e os 6 dias anteriores. Datas futuras são bloqueadas, porque o desafio fala de asteroides que **passaram**.
- **Limite de 7 dias:** a API aceita no máximo 7 dias por chamada. Períodos maiores mostram uma mensagem explicando o limite e não fazem a chamada.
- **Busca no navegador:** a API não tem busca por nome, então o texto filtra os dados já carregados (sem diferenciar maiúsculas de minúsculas).
- **Ordem:** dias do mais recente para o mais antigo; dentro do dia, do asteroide mais próximo da Terra para o mais distante.
- **Distância:** em km (formato pt-BR) e comparada à distância da Lua ("≈ 11,7× a distância da Lua"), que dá noção de escala.
- **Perigosos:** card com borda vermelha e chip de aviso. O chip "⚠ N perigosos" do resumo é clicável e liga/desliga um filtro só com os perigosos.
- **Resumo coerente:** as contagens refletem a lista depois da busca e do filtro. Dias que ficam vazios não aparecem.
- **Datas locais:** as datas são tratadas no fuso do usuário. Converter com `toISOString()` usa UTC e, à noite, pode "pular" para o dia seguinte e buscar o período errado.
- **Textos corretos:** singular e plural ("1 asteroide" / "2 asteroides", "1 perigoso" / "2 perigosos").
- **Estados:** carregando (skeletons), erro com botão "Tentar novamente", mensagem específica para limite de chamadas (HTTP 429) e mensagem para lista vazia.
- **Celular:** respeita a área segura (entalhe e barra de gestos).
- **Buscas antigas canceladas:** ao trocar o período no meio de uma busca, a requisição anterior é cancelada (`AbortController`). A resposta atrasada não sobrescreve a nova e não gasta o limite da API.
- **"Hoje" sempre atual:** a data máxima do calendário vira sozinha à meia-noite e também ao voltar para o app, porque o navegador e o Android pausam timers em segundo plano.

## Gerar o APK

O app web é empacotado com o **Capacitor**: o APK é um WebView do Android que mostra o mesmo app React.

**Pré-requisito:** Android Studio instalado com o SDK padrão (ele traz o JDK e o Gradle necessários).

```bash
npm install
npm run android:apk
```

O script faz `npm run build` (gera `dist/`), `npx cap sync android` (copia o `dist/` para o projeto nativo em `android/`) e `gradlew.bat assembleDebug` (o Gradle monta o APK de debug). O arquivo fica em:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

O script `npm run android:apk` é para Windows. No macOS/Linux use `cd android && ./gradlew assembleDebug` (depois de `npm run build && npx cap sync android`).

Se o `npm run android:apk` falhar com "JAVA_HOME is not set", aponte o JAVA_HOME para o JDK que vem com o Android Studio (`C:\Program Files\Android\Android Studio\jbr`). No PowerShell: `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"`. Ou use a alternativa pelo Android Studio abaixo.

Se o erro for "SDK location not found" ou "Invalid file path", crie o arquivo `android/local.properties` com o caminho do SDK usando barras normais, por exemplo `sdk.dir=C:/Users/SEU_USUARIO/AppData/Local/Android/Sdk` (o Android Studio cria esse arquivo sozinho quando você abre a pasta `android/` nele). O projeto usa o Gradle 9.1, que é compatível com o Java 25 que vem com o Android Studio.

Se mudar o `.env`, gere o APK de novo (a chave é embutida na hora do build).

Alternativa pelo Android Studio: `npm run build && npx cap sync android`, depois `npx cap open android` e, no menu, **Build > Build APK(s)**.

**Chave da API:** se houver uma chave pessoal no `.env`, ela é embutida no APK na hora do build (o Vite a coloca no JavaScript). Serve para uso pessoal; não distribua o APK publicamente com a sua chave.

**Instalar no celular Android:**

1. Copie o `app-debug.apk` para o celular (cabo USB, Drive, e-mail...).
2. Permita "instalar apps desconhecidos" para o app que vai abrir o arquivo (o Android pergunta ao tocar no APK).
3. Abra o arquivo e toque em Instalar.
