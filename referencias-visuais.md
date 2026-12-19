# Referências visuais — sistema de orçamentos

Pesquisa feita em 19/12/2026, depois que Bruno não gostou da primeira demo.
Uso: repertório de estrutura e padrões, sem copiar identidade de nenhum template.

## O que os melhores templates têm em comum

- Sidebar escura fixa com ícones + rótulos e item ativo bem marcado (TailAdmin, shadcn/ui dashboard-01, Studio Admin).
- Topbar com busca global, ação principal ("+ Novo…") e usuário no canto.
- Linha de KPIs com ícone colorido, variação/tendência e mini-gráfico (sparkline) — padrão dos CRMs do Behance/Dribbble.
- Gráfico principal de barras/linha + donut de distribuição por status ao lado.
- Funil em Kanban por etapa com total por coluna e arrastar-e-soltar (Elite CRM, CustomerGo, CommandCenter Pro).
- Tabela com avatar de iniciais, descrição secundária, badge de status e ação discreta.
- Cadastro em modal, não formulário solto na página; toast confirmando a ação.
- Cartões de cliente com estatísticas próprias (orçamentos, valor aprovado).
- Login dividido: apresentação do produto de um lado, formulário do outro.

## Fontes consultadas

- Comparativo de templates 2026 (TailAdmin, shadcn, Studio Admin, Elite CRM): https://thekitbase.app/blog/best-nextjs-admin-dashboard-templates-2026
- Comparativo Next.js dashboard templates: https://thefrontkit.com/blogs/best-nextjs-dashboard-templates-2026
- CRM Dashboard — UI/UX Concept (Behance): https://www.behance.net/gallery/230337183/CRM-Dashboard-UIUX-Concept
- CustomerGo CRM UI Kit (Behance): https://www.behance.net/gallery/208183197/CustomerGo-CRM-Dashboard-UI-Kit
- CommandCenter Pro (Behance): https://www.behance.net/gallery/252053701/CommandCenter-Pro-Premium-Admin-Dashboard-Template
- SaaSlu Admin Dashboard (Behance): https://www.behance.net/gallery/254232741/SaaSlu-Modern-SaaS-Admin-Dashboard-UI-Kit

## Como foi aplicado na demo v2

Nome de vitrine "OrçaPro", identidade azul-marinho/verde-lima do Bruno, sidebar com ícones,
topbar com busca global, 4 KPIs com sparkline, gráfico de barras + donut por status,
funil Kanban arrastável (com setas para celular), clientes em cartões com estatísticas,
cadastro em modal e toast. A versão real continua PHP + MySQL no GitHub/Docker.
