-- Dados FICTÍCIOS de demonstração. Nenhum cliente real.
-- O usuário de demonstração é criado por bin/instalar.php com password_hash().

INSERT INTO clientes (nome, email, telefone, cidade, observacoes) VALUES
    ('Padaria Exemplo LTDA', 'contato@padaria-exemplo.invalid', '(31) 90000-0001', 'Cidade Exemplo', 'Cliente fictício para demonstração.'),
    ('Oficina Modelo ME', 'contato@oficina-modelo.invalid', '(31) 90000-0002', 'Cidade Exemplo', 'Cliente fictício para demonstração.'),
    ('Loja Demonstração', 'contato@loja-demonstracao.invalid', '(31) 90000-0003', 'Outra Cidade', 'Cliente fictício para demonstração.');

INSERT INTO orcamentos (cliente_id, titulo, descricao, valor, status, validade) VALUES
    (1, 'Manutenção do sistema de pedidos', 'Correção de bugs e nova tela de relatório (exemplo).', 1800.00, 'aprovado', DATE_ADD(CURDATE(), INTERVAL 15 DAY)),
    (2, 'Sistema de ordens de serviço', 'Cadastro de clientes, ordens e dashboard (exemplo).', 4500.00, 'enviado', DATE_ADD(CURDATE(), INTERVAL 7 DAY)),
    (3, 'Automação de avisos', 'Fluxo de aprovação e aviso por e-mail (exemplo).', 2400.00, 'rascunho', DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
    (1, 'Relatório mensal de vendas', 'Consulta SQL e exportação (exemplo).', 900.00, 'concluido', DATE_SUB(CURDATE(), INTERVAL 5 DAY));
