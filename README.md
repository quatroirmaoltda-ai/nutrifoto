# NutriFoto

Aplicativo de acompanhamento alimentar com registro de refeições e análise visual assistida por IA.

## O que já está no projeto

- Aplicativo Android inicial em Kotlin e Jetpack Compose.
- Aplicação web instalável (PWA), responsiva para celular.
- Registro de refeições, fotos e resumo de calorias/macronutrientes.
- Meta diária de calorias configurável e gráfico de evolução dos últimos 7 dias.
- Histórico recente, edição de refeições e backup local com exportação/importação JSON.
- Compressão de fotos antes de armazená-las no aparelho, reduzindo o uso de espaço.
- Análise de imagem com indicador de confiança visual por alimento e observações sobre incertezas.
- Fluxo de análise de foto com IA Gemini: identifica alimentos, estima porções em gramas e sugere calorias e macronutrientes para revisão antes de salvar.
- Função de servidor em `functions/api/analyze.js` para manter a chave Gemini fora do navegador.

## Ativar a análise por IA

A análise exige publicar a PWA em Cloudflare Pages e cadastrar `GEMINI_API_KEY` como Secret nas configurações do projeto. Siga o guia [DEPLOY-CLOUDFLARE.md](DEPLOY-CLOUDFLARE.md).

**Não coloque a chave da API no código do aplicativo ou em arquivos deste repositório.**

## Gerar APK Android

O GitHub Actions compila o aplicativo Android quando há alterações na pasta `app/` ou nos arquivos Gradle. Acesse a aba **Actions**, abra a execução concluída e baixe o artefato `NutriFoto-debug`.

## Observação nutricional

Os valores calculados a partir de uma fotografia são estimativas, não medições. Peso real, óleo, molhos e ingredientes ocultos podem alterar o resultado. O usuário deve revisar as sugestões antes de registrar a refeição.
