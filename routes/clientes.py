from flask import Blueprint, render_template, request, jsonify
from database.db import conectar

clientes_bp = Blueprint('clientes', __name__)


@clientes_bp.route('/clientes')
def pagina_clientes():
    conexao = conectar()
    lista_clientes = conexao.execute(
        'SELECT * FROM clientes ORDER BY nome_razao'
    ).fetchall()
    conexao.close()
    return render_template('clientes.html', clientes=lista_clientes)


@clientes_bp.route('/salvar_cliente', methods=['POST'])
def salvar_cliente():
    dados = request.get_json()
    conexao = conectar()
    conexao.execute('''
        INSERT INTO clientes (
            tipo_pessoa, nome_razao, cpf_cnpj, ie_rg, telefone,
            cep, endereco, numero, bairro, cidade, estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        dados['tipo_pessoa'], dados['nome_razao'], dados['cpf_cnpj'],
        dados['ie_rg'], dados['telefone'], dados['cep'],
        dados['endereco'], dados['numero'], dados['bairro'],
        dados['cidade'], dados['estado']
    ))
    conexao.commit()
    conexao.close()
    return jsonify({"mensagem": "Cliente guardado com sucesso!"}), 200


@clientes_bp.route('/obter_cliente/<int:id>')
def obter_cliente(id):
    conexao = conectar()
    cliente = conexao.execute('SELECT * FROM clientes WHERE id = ?', (id,)).fetchone()
    conexao.close()

    if cliente:
        return jsonify(dict(cliente))
    return jsonify({'erro': 'Cliente não encontrado'}), 404


@clientes_bp.route('/atualizar_cliente/<int:id>', methods=['PUT'])
def atualizar_cliente(id):
    dados = request.get_json()
    conexao = conectar()
    conexao.execute('''
        UPDATE clientes SET
            tipo_pessoa=?, nome_razao=?, cpf_cnpj=?, ie_rg=?, telefone=?,
            cep=?, endereco=?, numero=?, bairro=?, cidade=?, estado=?
        WHERE id=?
    ''', (
        dados['tipo_pessoa'], dados['nome_razao'], dados['cpf_cnpj'],
        dados['ie_rg'], dados['telefone'], dados['cep'],
        dados['endereco'], dados['numero'], dados['bairro'],
        dados['cidade'], dados['estado'], id
    ))
    conexao.commit()
    conexao.close()
    return jsonify({"mensagem": "Cliente atualizado com sucesso!"}), 200


@clientes_bp.route('/excluir_cliente/<int:id>', methods=['DELETE'])
def excluir_cliente(id):
    conexao = conectar()
    conexao.execute('DELETE FROM clientes WHERE id = ?', (id,))
    conexao.commit()
    conexao.close()
    return jsonify({"mensagem": "Cliente excluído com sucesso!"}), 200