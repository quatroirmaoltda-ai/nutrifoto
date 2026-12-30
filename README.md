# NutriFoto

Aplicativo Android para registrar refeições e acompanhar a alimentação.

## Primeira versão

- Interface inicial em português.
- Seleção de foto da refeição.
- Área de resumo diário de calorias e macronutrientes.
- Workflow do GitHub Actions para compilar e disponibilizar o APK de teste.

## Gerar o APK

Cada envio para a branch `main` inicia a compilação em **Actions**. Quando terminar, abra a execução mais recente e baixe o artefato **NutriFoto-debug**.

> Nesta versão inicial, a foto é selecionada no aparelho, mas o reconhecimento automático dos alimentos e o cálculo nutricional por IA ainda não estão conectados. Essa será uma próxima etapa.
