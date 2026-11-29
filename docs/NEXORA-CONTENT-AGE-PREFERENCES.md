# Nexora — classificação etária e preferências de conteúdo

Status: especificação de produto; não representa liberação de conteúdo nem verificação etária já implantada.

## Princípios

- A experiência padrão é adequada a todas as idades permitidas pela plataforma.
- Conteúdo classificado como adulto deve ficar indisponível para menores de 18 anos.
- A preferência de conteúdo adulto é opcional e vem desativada por padrão.
- Uma conta só pode ativar preferências adultas após verificação etária apropriada; uma caixa de seleção ou data autodeclarada, isoladamente, não deve ser tratada como prova suficiente.
- A preferência de um adulto não altera a classificação de uma publicação nem libera conteúdo a outros usuários.
- A classificação etária deve ser aplicada em feed, busca, recomendações, perfis, stories, vídeos e superfícies públicas.
- Conversas privadas devem preservar privacidade, mas bloqueio, denúncia, proteção contra contato indesejado e salvaguardas para menores continuam disponíveis.
- Conteúdo ilegal, exploração, coerção, abuso, conteúdo sexual envolvendo menores, divulgação íntima sem consentimento e outras violações graves são proibidos; marcar algo como +18 não torna esse conteúdo permitido.

## Categorias de conteúdo

| Categoria | Padrão de exibição | Preferência |
| --- | --- | --- |
| Geral | Visível conforme controles normais de privacidade | Sempre disponível |
| Temas maduros não explícitos | Aviso ou filtro opcional conforme classificação | Opcional |
| Violência gráfica | Restrita e sujeita a classificação e regras próprias | Não é liberada apenas por preferência adulta |
| Conteúdo adulto +18 | Oculto para menores e para adultos que não optaram por recebê-lo | Opt-in após verificação etária |
| Conteúdo proibido por lei ou por segurança | Remoção/restrição e análise apropriada | Nunca liberado |

## Preferências do adulto

Quando houver verificação etária e controles de conta implementados, oferecer:
- Mostrar ou ocultar categorias adultas elegíveis.
- Ocultar prévias e miniaturas sensíveis.
- Não recomendar conteúdo adulto, mesmo que a conta possa acessá-lo.
- Ajustar categorias individualmente, sem transformar uma preferência em autorização para publicar conteúdo proibido.

## Moderação proporcional

- Uma classificação sensível, por si só, não deve gerar advertência.
- Denúncias são sinais para análise, não prova automática de culpa.
- Priorizar medidas protetivas entre contas quando houver desconforto ou contato indesejado.
- Aplicar advertências e restrições proporcionais ao contexto, gravidade, reincidência e evidências.
- Casos graves ou que envolvam risco a menores exigem resposta imediata e revisão apropriada.
- Disponibilizar motivo da decisão, canal de contestação e revisão humana para medidas relevantes.

## Requisitos antes de ativar a experiência adulta

1. Implementar verificação etária adequada e proteção contra falsificação/contorno.
2. Implementar filtros server-side em todas as superfícies de descoberta.
3. Garantir que menores não recebam conteúdo adulto por links, busca, recomendações, mensagens ou prévias.
4. Criar controles de denúncia, bloqueio e restrição de contato.
5. Definir retenção mínima necessária, acesso restrito e trilha de auditoria para denúncias.
6. Revisar a política com assessoria jurídica e requisitos aplicáveis no Brasil antes do lançamento.

Nenhum desses controles deve ser considerado ativo apenas porque esta especificação foi adicionada ao repositório.
