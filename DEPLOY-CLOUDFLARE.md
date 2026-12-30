# Publicar o NutriFoto com análise por IA

O site estático do GitHub Pages não executa código de servidor. Para proteger a chave do Gemini, a análise de fotos roda em uma Cloudflare Pages Function em `functions/api/analyze.js`. **Não coloque a chave Gemini no HTML, JavaScript do navegador ou repositório.**

## Publicação

1. Entre em https://dash.cloudflare.com/ e crie/acesse sua conta.
2. Abra **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Autorize o GitHub e escolha `quatroirmaoltda-ai/nutrifoto`.
4. Configure o projeto:
   - Production branch: `main`
   - Framework preset: `None`
   - Build command: deixe vazio
   - Build output directory: `/` (raiz do projeto)
5. Crie o projeto e aguarde o primeiro deploy.
6. Em **Settings → Variables and Secrets**, adicione:
   - Nome: `GEMINI_API_KEY`
   - Valor: sua chave do Google AI Studio (marque como Secret).
   - Opcional: `GEMINI_MODEL` = `gemini-3.5-flash-lite`
7. Faça um novo deploy para aplicar a variável.

O endereço fornecido pela Cloudflare será o endereço do NutriFoto. Abra-o no celular e use **Adicionar à tela inicial** no menu do navegador.

## Como a análise funciona

O navegador envia a foto para `/api/analyze`. A função no servidor chama o Gemini e devolve alimentos identificados, gramas estimadas, calorias e macronutrientes. O aplicativo preenche o formulário para revisão; só salva quando a pessoa confirma.

## Segurança e limites

- A chave fica como segredo no servidor, nunca no app.
- O endpoint aceita JPG, PNG e WEBP até 8 MB.
- A modalidade gratuita do Gemini tem cotas e limites que podem mudar; erros de limite aparecem para o usuário.
- Estimativas por foto não medem peso real, óleo ou ingredientes ocultos. O usuário deve revisar os valores.
- Configure limites/alertas de uso na conta Google AI Studio e restrinja o serviço ao domínio da aplicação quando possível.
