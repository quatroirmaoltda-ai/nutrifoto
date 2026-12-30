# Configuração segura do ADM do NutriFoto

O painel foi adicionado em `/admin/` e a tela de entrada em `/admin-login.html`. O endereço não é um mecanismo de segurança: a proteção real é feita no servidor.

## Segredos obrigatórios no Cloudflare Pages

Em **Settings → Variables and Secrets → Add**, crie os três itens como **Secrets** (não como variáveis públicas):

- `ADMIN_ACCESS_CODE`: código secreto longo e exclusivo.
- `ADMIN_PASSWORD`: senha forte, diferente do código.
- `ADMIN_SESSION_SECRET`: segredo aleatório com pelo menos 32 bytes.

Não coloque esses valores em arquivos do GitHub, no APK, no HTML ou em mensagens. Gere valores aleatórios com um gerenciador de senhas confiável. Depois de cadastrar os secrets, faça um novo deploy.

## Proteções incluídas

- Middleware que protege todo o caminho `/admin/*` e falha fechado se a configuração estiver incompleta.
- Duas credenciais obrigatórias, verificadas apenas no servidor.
- Cookie de sessão assinado com HMAC-SHA-256, HttpOnly, Secure e SameSite=Strict.
- Sessão com duração máxima de 30 minutos.
- Respostas sem cache e cabeçalhos básicos de proteção.
- Endpoint de verificação de sessão e encerramento de sessão.

## Limitações que ainda precisam ser resolvidas antes de uso público

- Não há banco de dados de usuários nem funções de gestão de contas implementadas ainda.
- Bloqueio persistente de tentativas e trilha de auditoria exigem armazenamento compartilhado (por exemplo, Cloudflare D1/KV) ou regras de proteção na borda. Não confie em bloqueio apenas em memória.
- Recomenda-se ativar Cloudflare Access com allowlist do e-mail do proprietário como segunda camada.
- O código secreto é uma etapa adicional, não substitui autenticação robusta. Não existe sistema que possa garantir ausência absoluta de falhas.

## Endpoints

- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/me`

O painel ainda é um esqueleto seguro de acesso, não um sistema completo de administração de clientes.
