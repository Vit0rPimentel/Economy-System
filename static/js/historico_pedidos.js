document.addEventListener('DOMContentLoaded', () => {
    const botoesFiltro = document.querySelectorAll('.filtro-status');
    const inputPesquisa = document.getElementById('pesquisaHistorico');
    let statusAtivo = 'todos';

    function aplicarFiltros() {
        const termo = inputPesquisa.value.toLowerCase().trim();
        const linhas = document.querySelectorAll('#tabelaHistoricoPedidos tbody tr[data-status]');

        linhas.forEach(linha => {
            const statusLinha = linha.dataset.status;
            const textoLinha = linha.textContent.toLowerCase();

            const bateStatus = statusAtivo === 'todos' || statusLinha === statusAtivo;
            const bateTexto = !termo || textoLinha.includes(termo);

            linha.style.display = (bateStatus && bateTexto) ? '' : 'none';
        });
    }

    botoesFiltro.forEach(botao => {
        botao.addEventListener('click', () => {
            botoesFiltro.forEach(b => b.classList.remove('active'));
            botao.classList.add('active');
            statusAtivo = botao.dataset.status;
            aplicarFiltros();
        });
    });

    inputPesquisa.addEventListener('input', aplicarFiltros);
});

function darBaixaPedido(id) {
    if (!confirm(`Confirmar o recebimento do Pedido #${id}?`)) return;

    fetch(`/pedidos/baixar/${id}`, { method: 'POST' })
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
}

function cobrarWhatsApp(nome, telefone, valorFormatado, pedidoId) {
    const numeroLimpo = telefone.replace(/\D/g, '');
    if (!numeroLimpo) {
        alert('Este cliente não possui telefone/WhatsApp cadastrado.');
        return;
    }

    const numeroComDdi = numeroLimpo.startsWith('55') ? numeroLimpo : `55${numeroLimpo}`;
    const mensagem = `Olá ${nome}, tudo bem? Passando para lembrar do Pedido #${pedidoId} na Economy Embalagens no valor de R$ ${valorFormatado}, que consta em aberto. Qualquer dúvida estou à disposição!`;

    const url = `https://wa.me/${numeroComDdi}?text=${encodeURIComponent(mensagem)}`;
    window.open(url, '_blank');
}