// Variável global para ir somando o total da compra
let totalPedido = 0;

document.getElementById('btnAdicionarProduto').addEventListener('click', function() {
    const selectProduto = document.getElementById('produtoSelect');
    const inputQuantidade = document.getElementById('quantidadeProduto');
    const quantidade = parseInt(inputQuantidade.value);

    // 1. Proteção: Verifica se escolheu um produto e digitou uma quantidade válida
    if (selectProduto.value === "" || isNaN(quantidade) || quantidade <= 0) {
        alert("Por favor, selecione um produto e informe a quantidade.");
        return;
    }

    // 2. Extrai os dados visíveis e escondidos da opção que escolheu
    const opcaoSelecionada = selectProduto.options[selectProduto.selectedIndex];
    const idProduto = selectProduto.value;
    const nomeProduto = opcaoSelecionada.getAttribute('data-nome');
    const precoUnitario = parseFloat(opcaoSelecionada.getAttribute('data-preco'));

    // 3. Faz a matemática
    const inputDesconto = document.getElementById('descontoProduto');
    const desconto = parseFloat(inputDesconto.value.replace(',', '.')) || 0;
    const subtotal = (precoUnitario * quantidade) - desconto;
    totalPedido += subtotal;

    // 4. Esconde a mensagem "Nenhum produto adicionado"
    const linhaVazia = document.getElementById('linhaVazia');
    if (linhaVazia) {
        linhaVazia.style.display = 'none';
    }

    // 5. Cria a nova linha na tabela do HTML
    const corpoTabela = document.querySelector('#tabelaCarrinho tbody');
    const novaLinha = document.createElement('tr');
    
    novaLinha.setAttribute('data-produto-id', idProduto);
    novaLinha.setAttribute('data-quantidade', quantidade);
    novaLinha.setAttribute('data-preco', precoUnitario);
    novaLinha.setAttribute('data-subtotal', subtotal);
    
    // O JavaScript escreve o HTML da linha com os cálculos formatados em Reais
    novaLinha.innerHTML = `
        <td>${nomeProduto}</td>
        <td class="text-center">${quantidade}</td>
        <td class="text-end">R$ ${precoUnitario.toFixed(2).replace('.', ',')}</td>
        <td class="text-end text-danger">- R$ ${desconto.toFixed(2).replace('.', ',')}</td>
        <td class="text-end fw-bold">R$ ${subtotal.toFixed(2).replace('.', ',')}</td>
        <td class="text-center">
            <button class="btn btn-sm btn-outline-danger" onclick="removerItem(this, ${subtotal})">X</button>
        </td>
    `;
    
    corpoTabela.appendChild(novaLinha);

    // 6. Atualiza o Total lá em baixo e limpa os campos para o próximo produto
    atualizarTotalTela();
    inputDesconto.value ="";
    selectProduto.value = "";
    inputQuantidade.value = "";
});

// Função para o botão vermelho de remover (caso o cliente desista de um item)
function removerItem(botao, valorSubtotal) {
    // Acha a linha da tabela onde o botão foi clicado e apaga-a
    const linha = botao.closest('tr');
    linha.remove();

    // Subtrai do total
    totalPedido -= valorSubtotal;
    atualizarTotalTela();

    // Se apagou tudo, volta a mostrar a mensagem de carrinho vazio
    const corpoTabela = document.querySelector('#tabelaCarrinho tbody');
    if (corpoTabela.querySelectorAll('tr:not(#linhaVazia)').length === 0) {
        document.getElementById('linhaVazia').style.display = '';
    }
}

// Função auxiliar para formatar e mostrar o total final
function atualizarTotalTela() {
    document.getElementById('valorTotalPedido').innerText = `R$ ${totalPedido.toFixed(2).replace('.', ',')}`;
}

// Função para o botão limpar(apagar tudo que está no pedido e começa do zero novamente)
document.getElementById('btnLimparPedido').addEventListener('click', function(){
    const corpoTabela = document.querySelector('#tabelaCarrinho tbody');

    //Inseri novamente a linha de aviso vazio
    corpoTabela.innerHTML = `
        <tr id="linhaVazia">
            <td colspan="6" class="text-center text-muted py-4">Nenhum produto adicionado ao pedido ainda.</td>
        </tr>
    `;

    // Zera a matemática e atualiza a tela
    totalPedido = 0;
    atualizarTotalTela();
});


document.getElementById('btnGerarPdf').addEventListener('click', function(){
    const elementoPdf = document.getElementById('documentoPdf');
    const corpoTabelaPdf = document.getElementById('corpoTabelaPdf');

    corpoTabelaPdf.innerHTML = '';
    const linhasCarrinho = document.querySelectorAll('#tabelaCarrinho tbody tr:not(#linhaVazia)');

    if (linhasCarrinho.length === 0) {
        alert("Adicione pelo menos um produto para gerar o pedido!");
        return;
    }

    //Copia os dados do carrinho para o molde do PDF
    linhasCarrinho.forEach(linha => {
        const colunas = linha.querySelectorAll('td');
        corpoTabelaPdf.innerHTML += `
            <tr>
                <td>${colunas[0].innerText}</td>
                <td class="text-center">${colunas[1].innerText}</td>
                <td class="text-end">${colunas[2].innerText}</td>
                <td class="text-end text-danger">${colunas[3].innerText}</td>
                <td class="text-end fw-bold">${colunas[4].innerText}</td>
            </tr>
        `;
    });

    document.getElementById('totalPdf').innerText = document.getElementById('valorTotalPedido').innerText;

    const campoObs = document.getElementById('obsPedidoTela');
    if (campoObs) {
        document.getElementById('obsPedidoPdf').innerText = campoObs.value;
    }

    const selectCliente = document.getElementById('clienteSelect');
    if (selectCliente && selectCliente.selectedIndex > 0) {
        const opcaoSelecionada = selectCliente.options[selectCliente.selectedIndex];

        // puxa os dados do cliente
        const nomeCliente = opcaoSelecionada.text;
        const cnpjCliente = opcaoSelecionada.getAttribute('data-cnpj') ||'';
        const enderecoCliente = opcaoSelecionada.getAttribute('data-endereco') || '';

        // Preenche as variáveis no cabeçalho do PDF
        document.getElementById('pdfClienteNome').innerText = nomeCliente;
        document.getElementById('pdfClienteCnpj').innerText = cnpjCliente;
        document.getElementById('pdfClienteEndereco').innerText = enderecoCliente;

        //Preenche támbem a linha de assinatura
        document.getElementById('assinaturaClientePdf').innerText = nomeCliente;     
    } else {
        document.getElementById('pdfClienteNome').innerText = 'CONSUMIDOR FINAL';
        document.getElementById('pdfClienteCnpj').innerText = '';
        document.getElementById('pdfClienteEndereco').innerText = '';
        document.getElementById('assinaturaClientePdf').innerText = 'ASSINATURA DO CLIENTE';
    }

    const opcoes = {
        margin: 10,
        filename:     'Pedido_Economy_Embalagens.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // Tira a invisibilidade rapidamente, gera o PDF e volta a esconder
    elementoPdf.classList.remove('d-none');

    // Dá alguns milissegundos para o navegador consguir desenhar os dados
    setTimeout(function(){
        html2pdf().set(opcoes).from(elementoPdf).save().then(() => {
            elementoPdf.classList.add('d-none');
        });
    }, 10);
});

//Comunicação com o backend para gravar a venda no banco de dados
document.getElementById('btnSalvarPedido').addEventListener('click', function(){
    //1. Obtém o ID do cliente selecionado
    const selectCliente = document.getElementById('clienteSelect');
    const clienteId = selectCliente ? selectCliente.value : null;

    if (!clienteId || clienteId === "") {
        alert("Por favor, selecione um cliente antes de lançar o pedido")
        return;
    }

    //2. Varre a tabela para recolher os produtos
    const itens = [];
    const linhas = document.querySelectorAll('#tabelaCarrinho tbody tr');

    linhas.forEach(linha => {
        // Ignora a linha vazia de placeholder
        if (linha.id === 'linhaVazia' || linha.style.display === 'none') return;

        // Recolhe os dados matemáticos puros escondidos nos atributos data-
        const produtoId = linha.getAttribute('data-produto-id');
        const quantidade = linha.getAttribute('data-quantidade');
        const preco = linha.getAttribute('data-preco');
        const subtotal = linha.getAttribute('data-subtotal');

        if (produtoId) {
            itens.push({
                produto_id: parseInt(produtoId),
                quantidade: parseInt(quantidade),
                valor_unitario: parseFloat(preco),
                subtotal: parseFloat(subtotal)
            });
        }
    });

    if (itens.length === 0){
        alert("O carrrinho está vazio. Adicione produtos antes de salvar.");
        return;
    }

    // 3. Captura os dados financeiros selecionados na tela
    const formaPagamento = document.getElementById('formaPagamento').value
    const statusPagamento = document.getElementById('statusPagamento').value

    // 4. Monta o pacote de daddos financeiros selecioandos na tela
    const pacote = {
        cliente_id: parseInt(clienteId),
        valor_total: totalPedido,
        itens: itens,
        forma_pagamento: formaPagamento,
        status_pagamento: statusPagamento
    };

    // Dica para a sua documentação: o console.log ajuda a ver se deu tudo certo!
    console.log("Dados prontos para o servidor", pacote);

    //  Envia para a porta /Salvar_pedido do servidor
    fetch('/salvar_pedido', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }, 
        body: JSON.stringify(pacote)
    })
    .then(Resposta => Resposta.json())
    .then(dados => {
        if (dados.sucesso) {
            alert(`Sucesso! ${dados.mensagem} (Encomenda N° ${dados.pedido_id})`);
            window.location.reload();
        } else {
            alert("Erro ao guardar: " + dados.erro);
        }
    })
    .catch(erro => {
        console.error("Erro na comunicação:", erro);
        alert("Ocorreu um erro ao contactar o servidor.");
    });
});

// Muda o status automaticamente para Pendente quando escolher Carteira ou Boleto
const selectFormaPagamento = document.getElementById('formaPagamento');
const selectStatusPagamento = document.getElementById('statusPagamento');

if (selectFormaPagamento && selectStatusPagamento) {
    selectFormaPagamento.addEventListener('change', () => {
        if (selectFormaPagamento.value === 'Carteira' || selectFormaPagamento.value === 'Boleto') {
            selectStatusPagamento.value = 'pendente';
        } else {
            selectStatusPagamento.value = 'pago';
        }
    });
}