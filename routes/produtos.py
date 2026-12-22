from flask import Blueprint, render_template, request, jsonify
from database.db import conectar

produtos_bp = Blueprint('produtos', __name__)


@produtos_bp.route('/produtos')
def home():
    conexao = conectar()
    lista_produtos = conexao.execute('SELECT * FROM produtos').fetchall()
    conexao.close()
    return render_template('index.html', produtos=lista_produtos)


@produtos_bp.route('/salvar', methods=['POST'])
def salvar_produto():
    produto = request.get_json()
    produto_id = produto.get('id')

    conexao = conectar()
    cursor = conexao.cursor()

    if produto_id:
        cursor.execute('''
            UPDATE produtos
            SET nome = ?, marca = ?, formato = ?, custo = ?, venda = ?, quantidade = ?
            WHERE id = ?
        ''', (
            produto['nome'], produto['marca'], produto['formato'],
            produto['custo'], produto['venda'], produto['quantidade'], produto_id
        ))
    else:
        cursor.execute('''
            INSERT INTO produtos (nome, marca, formato, custo, venda, quantidade)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            produto['nome'], produto['marca'], produto['formato'],
            produto['custo'], produto['venda'], produto['quantidade']
        ))

    conexao.commit()
    conexao.close()
    return jsonify({"mensagem": "Produto salvo com sucesso no banco de dados!"})


@produtos_bp.route('/produto/<int:id_produto>', methods=['GET'])
def buscar_produto(id_produto):
    conexao = conectar()
    produto = conexao.execute('SELECT * FROM produtos WHERE id = ?', (id_produto,)).fetchone()
    conexao.close()

    if produto:
        return jsonify(dict(produto))
    return jsonify({'erro': 'Produto não encontrado'}), 404


@produtos_bp.route('/apagar/<int:id_produto>', methods=['DELETE'])
def apagar_produto(id_produto):
    conexao = conectar()
    conexao.execute('DELETE FROM produtos WHERE id = ?', (id_produto,))
    conexao.commit()
    conexao.close()
    return jsonify({"mensagem": "Produto excluído com sucesso!"}), 200


@produtos_bp.route('/movimentar', methods=['POST'])
def movimentar_estoque():
    dados = request.get_json()
    id_produto = dados['id']
    tipo = dados['tipo']
    quantidade_movimento = int(dados['qtd'])

    conexao = conectar()
    resultado = conexao.execute(
        'SELECT quantidade FROM produtos WHERE id = ?', (id_produto,)
    ).fetchone()

    if resultado:
        quantidade_atual = resultado['quantidade']
        if tipo == 'entrada':
            nova_quantidade = quantidade_atual + quantidade_movimento
        elif tipo == 'saida':
            nova_quantidade = max(0, quantidade_atual - quantidade_movimento)

        conexao.execute(
            'UPDATE produtos SET quantidade = ? WHERE id = ?',
            (nova_quantidade, id_produto)
        )
        conexao.commit()

    conexao.close()
    return 'OK', 200