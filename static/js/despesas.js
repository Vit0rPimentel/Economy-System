document.addEventListener('DOMContentLoaded', () => {
    const inputData = document.getElementById('despesaData');
    const selectCategoria = document.getElementById('despesaCategoria');
    const blocoPerda = document.getElementById('blocoPerdaEstoque');
    const selectProduto = document.getElementById('despesaProduto');
    const inputQtd = document.getElementById('despesaQtdPerdida');
    const inputValor = document.getElementById('despesaValor');
    const inputDescricao = document.getElementById('despesaDescricao');
    const btnSalvar = document.getElementById('btnSalvarDespesa');

    // Preenche automaticamente com a data de hoje
    inputData.value = new Date().toISOString().split('T')[0];

    // Mostra ou esconde os campos de produto quando muda a categoria
    selectCategoria.addEventListener('change', () => {
        const ehPerda = selectCategoria.value === 'Embalagens Danificadas (Perda)';
        blocoPerda.classList.toggle('d-none', !ehPerda);

        if (!ehPerda) {
            selectProduto.value = '';
            inputQtd.value = '';
        }
    });

    // Calcula automaticamente o prejuízo pelo preço de custo
    function calcularPrejuizo() {
        const opcao = selectProduto.options[selectProduto.selectedIndex];
        const custo = parseFloat(opcao?.dataset.custo || 0);
        const qtd = parseInt(inputQtd.value || 0);

        if (custo > 0 && qtd > 0) {
            inputValor.value = (custo * qtd).toFixed(2);
            if (!inputDescricao.value.trim()) {
                inputDescricao.value = `Avaria / embalagem danificada - ${opcao.dataset.nome}`;
            }
        }
    }

    selectProduto.addEventListener('change', calcularPrejuizo);
    inputQtd.addEventListener('input', calcularPrejuizo);

    // Salva o lançamento no servidor
    btnSalvar.addEventListener('click', () => {
        const pacote = {
            data: inputData.value,
            categoria: selectCategoria.value,
            descricao: inputDescricao.value,
            valor: parseFloat(inputValor.value || 0),
            produto_id: selectProduto.value || null,
            quantidade_perdida: parseInt(inputQtd.value || 0)
        };

        fetch('/despesas/salvar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pacote)
        })
        .then(res => res.json())
        .then(dados => {
            if (dados.sucesso) {
                alert(dados.mensagem);
                window.location.reload();
            } else {
                alert('Erro: ' + dados.erro);
            }
        })
        .catch(() => alert('Erro ao comunicar com o servidor.'));
    });
});

function excluirDespesa(id) {
    if (!confirm('Deseja realmente excluir este lançamento?')) return;

    fetch(`/despesas/excluir/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(dados => {
            if (dados.sucesso) {
                window.location.reload();
            } else {
                alert('Erro: ' + dados.erro);
            }
        })
        .catch(() => alert('Erro ao excluir lançamento.'));
}