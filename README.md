# NutriFoto

Aplicativo de acompanhamento alimentar com registro de refeições, análise visual assistida por IA e ferramentas de hábitos.

## Recursos da versão web (PWA)

- Registro de refeições com foto e resumo de calorias/macronutrientes.
- Análise de fotos com Gemini para estimar alimentos, porções e nutrientes; o usuário revisa antes de salvar.
- Perfil nutricional com idade, altura, peso, atividade e objetivo.
- Estimativa inicial de metabolismo e gasto energético diário para adultos (não é prescrição).
- Metas configuráveis de calorias, água e passos.
- Registro diário de água e passos, histórico de peso e acompanhamento opcional de janela de jejum.
- Resumo educativo do dia com Gemini.
- Gráfico de calorias de 7 dias, histórico recente, edição de refeições e backup JSON.
- Dados locais no aparelho; não há sincronização entre dispositivos nem conta de usuário nesta versão.

## Ativar a IA

A análise de refeições e o resumo do dia exigem publicar a PWA em Cloudflare Pages e cadastrar GEMINI_API_KEY como Secret. Opcionalmente, GEMINI_MODEL pode selecionar um modelo compatível. Consulte DEPLOY-CLOUDFLARE.md.

Nunca coloque a chave Gemini no navegador, APK, repositório ou mensagens.

## APK Android

O APK atual é uma versão nativa inicial. Os novos recursos de perfil/água/passos/peso/coach desta atualização são implementados primeiro na PWA; ainda precisam ser portados e testados no Android nativo.

## Nota importante

Estimativas feitas por fotografia e cálculos gerais não substituem avaliação individual. O NutriFoto não é um dispositivo médico e não oferece diagnóstico ou prescrição.
