# SDAC — Sistema de Desempenho Adaptativo e Contínuo

**Versão:** 1.1 | **Aplicação inicial:** Nexora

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

## Integrações operacionais da etapa 1

- **Feed:** vídeos só solicitam reprodução quando pelo menos 55% do elemento está visível. Ao sair da área de leitura, o pedido em fila é cancelado, o vídeo pausa e o slot é liberado.
- **Reels:** o vídeo em foco usa o mesmo agendador global; o pré-carregamento automático foi removido e a reprodução respeita pausa, troca de Reel e abertura de painéis.
- **Editor de POST/Reels:** a prévia de vídeo compartilha o limite global de reprodução e libera recursos ao pausar ou trocar o clipe.
- **Câmera:** captura usa perfil adaptativo por capacidade local. Dispositivos de menor capacidade solicitam até 720p/30fps; dispositivos intermediários até 1080p/30fps; dispositivos capazes podem solicitar até 4K/30fps. A taxa de bits da gravação é calculada com base na resolução efetivamente negociada.

No caso de dispositivos capazes, 4K é solicitado sem ultrapassar 30fps para equilibrar detalhe e carga de processamento. Esses limites são valores de solicitação ao navegador, não garantia de resolução final. O dispositivo e a câmera continuam determinando os formatos realmente disponíveis.


- **Imagens do Feed:** a primeira publicação recebe prioridade de carregamento; as demais usam carregamento sob demanda e decodificação assíncrona.


## Expansão operacional — etapa 2

- **Nexora Loja:** cartões do catálogo e produtos de vitrines públicas usam carregamento sob demanda e decodificação assíncrona; a imagem de destaque e a imagem do produto aberto recebem prioridade.
- **Perfis:** imagens das galerias, publicações e republicações usam carregamento sob demanda e decodificação assíncrona. A reprodução do Reel aberto no perfil utiliza o agendador global e libera o slot ao pausar, fechar, trocar de Reel ou abrir comentários.
- **Mensagens:** anexos de imagem são carregados sob demanda; avatares e imagens de conversa usam decodificação assíncrona.
- **Notificações:** avatares usam carregamento sob demanda e decodificação assíncrona.
- **Vitrines públicas:** o logotipo é decodificado em segundo plano e as imagens dos produtos são carregadas sob demanda.

O sistema mantém o mesmo limite global de reprodução, sem impor uma alteração de dados ou de fluxo de autenticação.


## Expansão de continuidade — versão 1.1

- **Orquestração compartilhada:** Feed, Reels e visualização de Stories usam o mesmo orçamento global de reprodução de mídia; não criam limites concorrentes por tela.
- **Stories:** a reprodução solicita uma vaga ao SDAC e libera a vaga ao pausar, fechar, trocar de Story, abrir interações ou deixar a aba em segundo plano. Ao retornar à aba, a solicitação é refeita com um novo sinal de cancelamento.
- **Pressão sustentada:** o runtime observa tarefas longas em uma janela móvel de cinco segundos. Ao detectar três ou mais tarefas longas nessa janela, reduz em uma unidade o limite de novas reproduções simultâneas (sem cair abaixo de uma). Quando a janela volta a ficar estável, restaura automaticamente a capacidade calculada para o dispositivo e a rede.
- **Recuperação contínua:** a pressão não é uma otimização temporária de cinco segundos. A janela móvel é reavaliada continuamente; o orçamento é mantido enquanto houver pressão e recuperado quando o navegador estabilizar.

A adaptação de pressão restringe novas reproduções, sem reduzir a resolução ou alterar os arquivos originais. O comportamento final ainda depende do navegador, do dispositivo, da rede e da decodificação dos vídeos. A versão deve passar por build e teste real em dispositivos antes de ser considerada validada em produção.


## Pipeline progressivo de mídia — etapa 3

O SDAC agora fornece `observeProgressiveMedia`, uma camada reutilizável de preparação antecipada por proximidade da área visível:

- Prepara imagens e metadados de vídeo somente quando se aproximam da tela; não percorre nem baixa toda a coleção antecipadamente.
- Usa uma janela maior em redes comuns e reduz a antecipação quando a economia de dados ou uma conexão lenta é detectada.
- Promove imagens próximas com prioridade baixa, preservando a prioridade do conteúdo já visível.
- Solicita apenas metadados de vídeos próximos; a reprodução continua obrigatoriamente sob o agendador global do SDAC.
- Cancela a observação ao atualizar/desmontar a lista, e novas publicações adicionadas ao Feed entram na mesma rotina.
- Aceita um seletor de mídia para ser reutilizado por Reels, Stories, perfis e Loja sem criar agendadores ou políticas paralelas.

**Integração ativa nesta alteração:** Feed principal. As demais superfícies continuam usando seus carregamentos sob demanda e o agendador global onde já integrado; a adoção do observador progressivo nelas deve ocorrer junto da validação de cada componente.

**Limite de dados:** o Feed atual não possui uma consulta paginada de publicações reais habilitada. A conexão do backend permanece protegida pela configuração `NEXT_PUBLIC_NEXORA_BACKEND_ENABLED`; por isso esta etapa não inventa uma tabela, não altera o Supabase e não simula paginação. A paginação por cursor será ligada quando o contrato real da fonte de publicações estiver autorizado e confirmado.
