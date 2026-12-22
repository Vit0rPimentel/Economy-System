from flask import Blueprint, render_template
from database.db import conectar

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/')
def pagina_dashboard():
    conexao = conectar()

    # 1. Resumo de Vendas e Contas a Receber
    total_vendido = conexao.execute(
        'SELECT COALESCE(SUM(valor_total), 0) FROM pedidos'
    ).fetchone()[0]

    total_recebido = conexao.execute(
        "SELECT COALESCE(SUM(valor_total), 0) FROM pedidos WHERE LOWER(status_pagamento) = 'pago'"
    ).fetchone()[0]

    total_pendente = conexao.execute(
        "SELECT COALESCE(SUM(valor_total), 0) FROM pedidos WHERE LOWER(status_pagamento) != 'pago'"
    ).fetchone()[0]

    # 2. Custo das Mercadorias Vendidas (CMV)
    custo_mercadorias = conexao.execute('''
        SELECT COALESCE(SUM(ip.quantidade * COALESCE(p.custo, 0)), 0)
        FROM itens_pedido ip
        LEFT JOIN produtos p ON ip.produto_id = p.id
    ''').fetchone()[0]

    # 3. Despesas Operacionais e Perdas (Avarias)
    total_despesas_op = conexao.execute(
        "SELECT COALESCE(SUM(valor), 0) FROM despesas WHERE categoria != 'Embalagens Danificadas (Perda)'"
    ).fetchone()[0]

    total_perdas = conexao.execute(
        "SELECT COALESCE(SUM(valor), 0) FROM despesas WHERE categoria = 'Embalagens Danificadas (Perda)'"
    ).fetchone()[0]

    total_saidas = total_despesas_op + total_perdas

    # 4. Lucro Bruto e Lucro Líquido Real
    lucro_bruto = total_vendido - custo_mercadorias
    lucro_liquido = lucro_bruto - total_saidas

    # 5. Dinheiro Parado em Estoque (a preço de custo)
    valor_em_estoque = conexao.execute(
        'SELECT COALESCE(SUM(COALESCE(custo, 0) * COALESCE(quantidade, 0)), 0) FROM produtos'
    ).fetchone()[0]

    # 6. Contas Pendentes para Cobrar
    pendentes = conexao.execute('''
        SELECT p.id, p.data_pedido, p.valor_total, p.forma_pagamento,
               COALESCE(c.nome_razao, 'Cliente não informado') AS cliente_nome,
               COALESCE(c.telefone, '') AS cliente_telefone
        FROM pedidos p
        LEFT JOIN clientes c ON p.cliente_id = c.id
        WHERE LOWER(p.status_pagamento) != 'pago'
        ORDER BY p.id DESC
        LIMIT 6
    ''').fetchall()

    # 7. Top 5 Produtos Mais Lucrativos
    top_produtos = conexao.execute('''
        SELECT COALESCE(pr.nome, 'Produto removido') AS nome,
               SUM(ip.quantidade) AS qtd_vendida,
               SUM(ip.subtotal) AS total_vendido,
               SUM(ip.subtotal - (ip.quantidade * COALESCE(pr.custo, 0))) AS lucro_gerado
        FROM itens_pedido ip
        LEFT JOIN produtos pr ON ip.produto_id = pr.id
        GROUP BY ip.produto_id
        ORDER BY lucro_gerado DESC
        LIMIT 5
    ''').fetchall()

    # 8. Top 5 Melhores Clientes
    top_clientes = conexao.execute('''
        SELECT COALESCE(c.nome_razao, 'Consumidor Final') AS nome,
               COUNT(p.id) AS total_pedidos,
               COALESCE(SUM(p.valor_total), 0) AS total_comprado
        FROM pedidos p
        LEFT JOIN clientes c ON p.cliente_id = c.id
        GROUP BY p.cliente_id
        ORDER BY total_comprado DESC
        LIMIT 5
    ''').fetchall()

    # 9. Alerta de Estoque Baixo (<= 5 unidades)
    estoque_baixo = conexao.execute('''
        SELECT id, nome, marca, quantidade
        FROM produtos
        WHERE COALESCE(quantidade, 0) <= 5
        ORDER BY quantidade ASC
        LIMIT 5
    ''').fetchall()

    conexao.close()

    return render_template(
        'dashboard.html',
        total_vendido=total_vendido,
        total_recebido=total_recebido,
        total_pendente=total_pendente,
        custo_mercadorias=custo_mercadorias,
        total_despesas_op=total_despesas_op,
        total_perdas=total_perdas,
        total_saidas=total_saidas,
        lucro_bruto=lucro_bruto,
        lucro_liquido=lucro_liquido,
        valor_em_estoque=valor_em_estoque,
        pendentes=pendentes,
        top_produtos=top_produtos,
        top_clientes=top_clientes,
        estoque_baixo=estoque_baixo
    )