# SDAC — Sistema de Desempenho Adaptativo e Contínuo

**Versão:** 1.0 | **Aplicação inicial:** Nexora

## Objetivo
O SDAC é um sistema funcional e permanente de execução e otimização adaptativa. Ele observa sinais técnicos disponíveis no navegador, adapta políticas de mídia e movimento e fornece ferramentas compartilhadas para os módulos da plataforma.

## Capacidades já implementadas nesta fundação
- Classificação local do dispositivo por memória e núcleos, quando disponíveis.
- Classificação local da rede e detecção da preferência de economia de dados.
- Respeito à preferência de movimento reduzido.
- Aplicação de atributos globais e variáveis CSS de desempenho.
- Limite compartilhado de slots de mídia, com fila e liberação idempotente.
- Observação local de tarefas longas da thread principal, sem transmissão de dados.
- Degradação segura quando APIs opcionais não existem.

## Integração por módulo
Os módulos devem solicitar slots ao agendador ao iniciar reprodução e liberá-los ao pausar, terminar ou desmontar. Conteúdo fora da área visível deve adotar carregamento sob demanda quando apropriado. Imagens devem reservar dimensões. Câmera deve negociar capacidades em vez de exigir sempre a resolução máxima.

## Critérios de qualidade
Build, tipos, navegação, acessibilidade, mídia e testes visuais devem ser verificados antes da integração. Metas de referência: LCP <= 2,5 s; INP <= 200 ms; CLS <= 0,1 no percentil 75 quando houver dados representativos. A fundação não declara essas metas atingidas.

## Privacidade e limites
Os sinais são processados localmente. Esta versão não envia telemetria, conteúdo, mensagens, imagens, identificadores ou dados pessoais. O sistema não altera Supabase, dados, autenticação, Storage ou políticas de acesso.

## Evolução
Cada módulo será integrado gradualmente e validado de forma isolada. Regressões funcionais bloqueiam a integração. Mudanças devem ser documentadas e reversíveis.