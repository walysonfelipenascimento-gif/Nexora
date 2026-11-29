# Nexi — configuração dos provedores

A Nexi usa o backend do Next.js no Render. As chaves devem existir somente como variáveis privadas do serviço; nunca as coloque no código, no navegador, em commits ou em mensagens.

## Variáveis

| Nome | Obrigatória | Finalidade |
| --- | --- | --- |
| `GROQ_API_KEY` | Uma das duas | Chave privada do GroqCloud |
| `GROQ_MODEL` | Não | ID do modelo ativo na conta Groq |
| `GEMINI_API_KEY` | Uma das duas | Chave privada do Google AI Studio |
| `GEMINI_MODEL` | Não | ID do modelo ativo na conta Gemini |
| `NEXI_PRIMARY_PROVIDER` | Não | `groq` (padrão) ou `gemini` |
| `NEXI_MAX_OUTPUT_TOKENS` | Não | Limite de saída entre 128 e 4096 (padrão 1100) |

Configure ao menos um provedor. Para redundância, configure os dois. A Nexi tenta primeiro o provedor principal e usa o outro quando o primeiro falha, inclusive em erros específicos de modelo ou permissões. Cada tentativa é registrada apenas com metadados técnicos; prompts, conteúdo da conversa e credenciais não devem ser gravados nos logs.

## Observações operacionais

- Os IDs de modelo devem ser conferidos no painel/documentação de cada provedor antes da configuração; os padrões no código são apenas valores iniciais substituíveis.
- A rota de chat mantém um limitador simples em memória por IP (10 requisições por minuto). Ele é proteção básica, não uma cota diária persistente por usuário; reinícios e múltiplas instâncias exigirão armazenamento compartilhado.
- O endpoint de status verifica se as credenciais estão aceitas para listar modelos e se o ID selecionado aparece com suporte a geração. Isso não garante que o modelo tenha cota ou que uma geração real será aceita.
- Para Gemini, informe o ID sem o prefixo `models/`; o backend normaliza esse prefixo automaticamente para evitar caminhos inválidos.
- A pesquisa na internet fica temporariamente desativada na interface até existir um serviço de pesquisa e uma camada de citações testados.
- O histórico continua usando a estrutura de conversas Nexi existente. Nenhuma migração Supabase é criada ou aplicada por esta alteração.
- A rota de análise de denúncias existente continua sem aplicar punições automáticas. Sinais automatizados não determinam culpa.

## Antes de publicar

1. Configurar as chaves no serviço correto do Render.
2. Confirmar que os modelos escolhidos estão disponíveis nas contas.
3. Executar `npm run lint` e `npm run build`.
4. Testar conversa com cada provedor, fallback, limite 429, timeout e credenciais inválidas.
5. Verificar o deploy LIVE e o commit exato antes de anunciar a publicação.
