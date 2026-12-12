from flask import Blueprint, render_template, request, jsonify
from database.db import conectar

despesas_bp = Blueprint('despesas', __name__)


@despesas_bp.route('/despesas')
def pagina_despesas():
    conexao = conectar()
    lista_despesas = conexao.execute('''
        SELECT d.*, p.nome AS produto_nome
        FROM despesas d
        LEFT JOIN produtos p ON d.produto_id = p.id
        ORDER BY d.data DESC, d.id DESC
    ''').fetchall()

    lista_produtos = conexao.execute(
        'SELECT id, nome, quantidade, custo FROM produtos ORDER BY nome'
    ).fetchall()
    conexao.close()

    total_despesas = sum(
        d['valor'] for d in lista_despesas
        if d['categoria'] != 'Embalagens Danificadas (Perda)'
    )
    total_perdas = sum(
        d['valor'] for d in lista_despesas
        if d['categoria'] == 'Embalagens Danificadas (Perda)'
    )
    total_geral = total_despesas + total_perdas

    return render_template(
        'despesas.html',
        despesas=lista_despesas,
        produtos=lista_produtos,
        total_despesas=total_despesas,
        total_perdas=total_perdas,
        total_geral=total_geral
    )


@despesas_bp.route('/despesas/salvar', methods=['POST'])
def salvar_despesa():
    dados = request.get_json()

    data = dados.get('data')
    categoria = dados.get('categoria')
    descricao = (dados.get('descricao') or '').strip()
    valor = float(dados.get('valor') or 0)
    produto_id = dados.get('produto_id') or None
    quantidade_perdida = int(dados.get('quantidade_perdida') or 0)

    if not data or not categoria or not descricao:
        return jsonify({"erro": "Preencha data, categoria e descrição."}), 400

    conexao = conectar()
    cursor = conexao.cursor()

    try:
        # Se for perda de embalagem, valida e dá baixa automática no estoque
        if categoria == 'Embalagens Danificadas (Perda)':
            if not produto_id or quantidade_perdida <= 0:
                return jsonify({"erro": "Selecione o produto e informe a quantidade danificada."}), 400

            produto = cursor.execute(
                'SELECT nome, quantidade, custo FROM produtos WHERE id = ?',
                (produto_id,)
            ).fetchone()

            if not produto:
                return jsonify({"erro": "Produto não encontrado no estoque."}), 404

            if produto['quantidade'] < quantidade_perdida:
                return jsonify({
                    "erro": f"Estoque insuficiente para '{produto['nome']}'. "
                            f"Disponível: {produto['quantidade']} | Informado: {quantidade_perdida}"
                }), 400

            # Calcula o prejuízo pelo preço de custo se o valor não foi preenchido
            if valor <= 0:
                valor = round(float(produto['custo']) * quantidade_perdida, 2)

            cursor.execute('''
                UPDATE produtos
                SET quantidade = quantidade - ?
                WHERE id = ?
            ''', (quantidade_perdida, produto_id))

        if valor <= 0:
            conexao.rollback()
            return jsonify({"erro": "Informe um valor maior que zero."}), 400

        cursor.execute('''
            INSERT INTO despesas (data, categoria, descricao, valor, produto_id, quantidade_perdida)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (data, categoria, descricao, valor, produto_id, quantidade_perdida))

        conexao.commit()
        return jsonify({"sucesso": True, "mensagem": "Lançamento salvo com sucesso!"})

    except Exception as e:
        conexao.rollback()
        return jsonify({"erro": str(e)}), 500
    finally:
        conexao.close()


@despesas_bp.route('/despesas/excluir/<int:id>', methods=['DELETE'])
def excluir_despesa(id):
    conexao = conectar()
    cursor = conexao.cursor()

    try:
        despesa = cursor.execute(
            'SELECT produto_id, quantidade_perdida FROM despesas WHERE id = ?',
            (id,)
        ).fetchone()

        if not despesa:
            return jsonify({"erro": "Lançamento não encontrado."}), 404

        # Se era uma perda de produto, devolve a quantidade ao estoque
        if despesa['produto_id'] and despesa['quantidade_perdida'] > 0:
            cursor.execute('''
                UPDATE produtos
                SET quantidade = quantidade + ?
                WHERE id = ?
            ''', (despesa['quantidade_perdida'], despesa['produto_id']))

        cursor.execute('DELETE FROM despesas WHERE id = ?', (id,))
        conexao.commit()
        return jsonify({"sucesso": True, "mensagem": "Lançamento excluído com sucesso!"})

    except Exception as e:
        conexao.rollback()
        return jsonify({"erro": str(e)}), 500
    finally:
        conexao.close()