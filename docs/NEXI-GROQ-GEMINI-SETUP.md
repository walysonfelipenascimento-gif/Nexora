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

- Modelos padrão atuais: Groq `openai/gpt-oss-120b` e Gemini `gemini-3.5-flash-lite`. Os IDs anteriores foram descontinuados/restritos. Confirme a disponibilidade de ambos na conta antes de interpretar o status de catálogo como geração funcional.
- O adaptador Groq usa `max_completion_tokens`, compatível com GPT-OSS; o adaptador Gemini evita parâmetros de amostragem removidos na geração 3.5.
- A rota de chat valida o tipo e o tamanho do corpo antes de processar, limita mensagens e memória, e aplica um limitador em memória por IP (10 solicitações válidas por minuto). É proteção básica, não uma cota persistente por usuário; reinícios e múltiplas instâncias exigirão armazenamento compartilhado.
- O endpoint de status verifica se as credenciais estão aceitas para listar modelos e se o ID selecionado aparece com suporte a geração. Isso não garante que o modelo tenha cota ou que uma geração real será aceita.
- Para Gemini, informe o ID sem o prefixo `models/`; o backend normaliza esse prefixo automaticamente para evitar caminhos inválidos.
- A pesquisa na internet fica temporariamente desativada na interface até existir um serviço de pesquisa e uma camada de citações testados.
- A conversa de texto da Nexi nas duas entradas compartilha um histórico local do navegador. Isso unifica a experiência no mesmo navegador, mas não sincroniza entre dispositivos, navegadores ou contas; a persistência definitiva depende da etapa Supabase autorizada. Esta alteração não cria nem aplica migrações.
- A rota de chat ainda não exige sessão autenticada no servidor. O limitador atual é temporário e em memória. Não liberar o endpoint para uso amplo até integrar a sessão confiável da Nexora e cotas persistentes por conta.
- A rota de análise de denúncias existente continua sem aplicar punições automáticas. Sinais automatizados não determinam culpa.

## Antes de publicar

1. Configurar as chaves no serviço correto do Render.
2. Confirmar que os modelos escolhidos estão disponíveis nas contas.
3. Executar `npm run lint` e `npm run build`.
4. Testar conversa com cada provedor, fallback, limite 429, timeout e credenciais inválidas.
5. Verificar o deploy LIVE e o commit exato antes de anunciar a publicação.
