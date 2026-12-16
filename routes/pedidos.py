from flask import Blueprint, render_template, request, jsonify
from database.db import conectar

pedidos_bp = Blueprint('pedidos', __name__)


@pedidos_bp.route('/pedidos')
def pagina_pedidos():
    conexao = conectar()
    lista_clientes = conexao.execute('SELECT * FROM clientes ORDER BY nome_razao').fetchall()
    lista_produtos = conexao.execute('SELECT * FROM produtos ORDER BY nome').fetchall()
    conexao.close()
    return render_template('pedidos.html', clientes=lista_clientes, produtos=lista_produtos)


@pedidos_bp.route('/salvar_pedido', methods=['POST'])
def salvar_pedido():
    dados = request.get_json()

    cliente_id = dados.get('cliente_id')
    valor_total = dados.get('valor_total')
    itens = dados.get('itens')
    forma_pagamento = dados.get('forma_pagamento', 'dinheiro')
    status_pagamento = dados.get('status_pagamento', 'pago')

    if not cliente_id or not itens:
        return jsonify({"erro": "Cliente não selecionado ou carrinho vazio"}), 400

    conexao = conectar()
    cursor = conexao.cursor()

    try:
        # 1. Grava o cabeçalho do pedido
        cursor.execute('''
            INSERT INTO pedidos (cliente_id, valor_total, forma_pagamento, status_pagamento)
            VALUES (?, ?, ?, ?)
        ''', (cliente_id, valor_total, forma_pagamento, status_pagamento))

        pedido_id = cursor.lastrowid

        # 2. Para cada item: valida estoque, grava item e dá baixa automática
        for item in itens:
            produto_id = item['produto_id']
            qtd_vendida = int(item['quantidade'])

            produto = cursor.execute(
                'SELECT nome, quantidade FROM produtos WHERE id = ?',
                (produto_id,)
            ).fetchone()

            if not produto:
                conexao.rollback()
                return jsonify({"erro": f"Produto ID {produto_id} não encontrado."}), 404

            # Trava de segurança: bloqueia se pedir mais do que tem no estoque
            if produto['quantidade'] < qtd_vendida:
                conexao.rollback()
                return jsonify({
                    "erro": f"Estoque insuficiente para '{produto['nome']}'. "
                            f"Disponível: {produto['quantidade']} | Solicitado: {qtd_vendida}"
                }), 400

            # Grava o item no pedido
            cursor.execute('''
                INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, valor_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)
            ''', (
                pedido_id, produto_id, qtd_vendida,
                item['valor_unitario'], item['subtotal']
            ))

            # Dá a baixa automática no estoque
            cursor.execute('''
                UPDATE produtos
                SET quantidade = quantidade - ?
                WHERE id = ?
            ''', (qtd_vendida, produto_id))

        conexao.commit()
        return jsonify({
            "sucesso": True,
            "pedido_id": pedido_id,
            "mensagem": "Pedido salvo e estoque atualizado com sucesso!"
        })

    except Exception as e:
        print("ERRO AO GRAVAR PEDIDO:", e)
        conexao.rollback()
        return jsonify({"erro": str(e)}), 500
    finally:
        conexao.close()

@pedidos_bp.route('/pedidos/historico')
def historico_pedidos():
    conexao = conectar()
    lista_pedidos = conexao.execute('''
        SELECT
            p.id,
            p.data_pedido,
            p.valor_total,
            p.forma_pagamento,
            p.status_pagamento,
            COALESCE(c.nome_razao, 'Cliente não informado') AS cliente_nome,
            COALESCE(c.telefone, '') AS cliente_telefone
        FROM pedidos p
        LEFT JOIN clientes c ON p.cliente_id = c.id
        ORDER BY p.data_pedido DESC, p.id DESC
    ''').fetchall()
    conexao.close()

    total_vendido = sum(float(p['valor_total'] or 0) for p in lista_pedidos)
    total_recebido = sum(
        float(p['valor_total'] or 0) for p in lista_pedidos
        if p['status_pagamento'] == 'pago'
    )
    total_pendente = sum(
        float(p['valor_total'] or 0) for p in lista_pedidos
        if p['status_pagamento'] != 'pago'
    )

    return render_template(
        'historico_pedidos.html',
        pedidos=lista_pedidos,
        total_vendido=total_vendido,
        total_recebido=total_recebido,
        total_pendente=total_pendente
    )


@pedidos_bp.route('/pedidos/baixar/<int:id>', methods=['POST'])
def baixar_pedido(id):
    conexao = conectar()
    cursor = conexao.cursor()

    try:
        pedido = cursor.execute(
            'SELECT id, status_pagamento FROM pedidos WHERE id = ?',
            (id,)
        ).fetchone()

        if not pedido:
            return jsonify({"erro": "Pedido não encontrado."}), 404

        cursor.execute(
            "UPDATE pedidos SET status_pagamento = 'pago' WHERE id = ?",
            (id,)
        )
        conexao.commit()
        return jsonify({"sucesso": True, "mensagem": f"Pedido #{id} marcado como pago!"})

    except Exception as e:
        conexao.rollback()
        return jsonify({"erro": str(e)}), 500
    finally:
        conexao.close()