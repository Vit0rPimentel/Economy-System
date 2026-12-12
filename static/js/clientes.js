// Variável global que diz ao sistema se estamos no modo de criação ou edição
let clienteIdAtual = null; 

async function salvarCliente() {
    const pacoteCliente = {
        tipo_pessoa: document.getElementById('tipoPessoa').value,
        cpf_cnpj: document.getElementById('cpfCnpj').value,
        ie_rg: document.getElementById('ieRg').value,
        telefone: document.getElementById('telefone').value,
        nome_razao: document.getElementById('nomeRazao').value,
        cep: document.getElementById('cep').value,
        endereco: document.getElementById('endereco').value,
        numero: document.getElementById('numero').value,
        bairro: document.getElementById('bairro').value,
        cidade: document.getElementById('cidade').value,
        estado: document.getElementById('estado').value
    };

    if (pacoteCliente.nome_razao === '') {
        alert("Por favor, preencha pelo menos o Nome ou Razão Social do cliente.");
        return;
    }

    try {
        // O sistema decide sozinho a rota consoante o modo (novo vs editar)
        let url = '/salvar_cliente';
        let metodo = 'POST';

        if (clienteIdAtual !== null) {
            url = `/atualizar_cliente/${clienteIdAtual}`;
            metodo = 'PUT';
        }

        const resposta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pacoteCliente)
        });

        if (resposta.ok) {
            alert(clienteIdAtual ? "Cliente atualizado com sucesso!" : "Cliente cadastrado com sucesso!");
            window.location.reload(); 
        } else {
            alert("Ops! Ocorreu um erro no servidor.");
        }
    } catch (erro) {
        console.error("Erro na comunicação:", erro);
        alert("Não foi possível conectar ao banco de dados.");
    }
}

async function excluirCliente(id) {
    if (confirm("Tem a certeza que deseja excluir este cliente?")) {
        try {
            const resposta = await fetch(`/excluir_cliente/${id}`, { method: 'DELETE' });
            if (resposta.ok) {
                window.location.reload();
            } else {
                alert("Ops! Ocorreu um erro ao tentar excluir.");
            }
        } catch (erro) {
            alert("Não foi possível conectar ao servidor.");
        }
    }
}

// NOVA FUNÇÃO: Puxa os dados e preenche o formulário para edição
async function editarCliente(id) {
    try {
        const resposta = await fetch(`/obter_cliente/${id}`);
        const cliente = await resposta.json();

        if (!resposta.ok || cliente.erro) {
            alert(cliente.erro || "Cliente não encontrado.");
            return;
        }

        document.getElementById('tipoPessoa').value = cliente.tipo_pessoa;
        document.getElementById('cpfCnpj').value = cliente.cpf_cnpj;
        document.getElementById('ieRg').value = cliente.ie_rg;
        document.getElementById('telefone').value = cliente.telefone;
        document.getElementById('nomeRazao').value = cliente.nome_razao;
        document.getElementById('cep').value = cliente.cep;
        document.getElementById('endereco').value = cliente.endereco;
        document.getElementById('numero').value = cliente.numero;
        document.getElementById('bairro').value = cliente.bairro;
        document.getElementById('cidade').value = cliente.cidade;
        document.getElementById('estado').value = cliente.estado;

        clienteIdAtual = id; // Aciona o modo de edição
        
        // Muda o texto do botão principal para não confundir o utilizador
        const botaoSalvar = document.querySelector('button[onclick="salvarCliente()"]');
        botaoSalvar.innerText = "Atualizar Cliente";
        botaoSalvar.classList.replace('btn-primary', 'btn-warning'); 

        // Sobe a página automaticamente para o formulário
        window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (erro) {
        console.error("Erro ao carregar edição:", erro);
        alert("Erro ao buscar os dados do cliente.");
    }
}

// ==========================================
// MÁSCARA AUTOMÁTICA PARA CPF E CNPJ
// ==========================================
document.getElementById('cpfCnpj').addEventListener('input', function (e) {
    let valor = e.target.value;

    // 1. Remove tudo o que não for número (letras, espaços, símbolos)
    valor = valor.replace(/\D/g, "");

    // 2. Limita o tamanho máximo para 14 números (tamanho de um CNPJ sem formatação)
    if (valor.length > 14) {
        valor = valor.slice(0, 14);
    }

    // 3. Aplica a formatação em tempo real
    if (valor.length <= 11) {
        // Formato CPF: 000.000.000-00
        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else {
        // Formato CNPJ: 00.000.000/0000-00
        valor = valor.replace(/^(\d{2})(\d)/, "$1.$2");
        valor = valor.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
        valor = valor.replace(/\.(\d{3})(\d)/, ".$1/$2");
        valor = valor.replace(/(\d{4})(\d)/, "$1-$2");
    }

    // 4. Devolve o valor formatado ao campo
    e.target.value = valor;
});

// --- MÁSCARA PARA O CEP ---
const inputCep = document.getElementById('cep');

if (inputCep) {
    inputCep.addEventListener('input', function(e){
        //Remove tudo o que não for número (a magia do \D)
        let valor = e.target.value.replace(/\D/g,'');

        //Se tiver mais de 5 números, coloca o traço
        if (valor.length > 5) {
            valor = valor.replace(/^(\d{5})(\d)/, '$1-$2');
        }
        e.target.value = valor;
    });
}

//=== MÁSCARA PARA O TELEFONE ===
const inputTelefone = document.getElementById('telefone'); // Confirme se o ID é 'telefone'

if (inputTelefone) {
    inputTelefone.addEventListener('input', function(e) {
        let valor = e.target.value.replace(/\D/g, '');
        
        // Formata para (XX) XXXXX-XXXX
        if (valor.length <= 10) {
            valor = valor.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
        } else {
            valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
        }
        e.target.value = valor;
    });
}

// ==========================================
// PESQUISA RÁPIDA DE CLIENTES NA TABELA (Versão Pro)
// ==========================================
const campoPesquisa = document.getElementById('pesquisaCliente');

if (campoPesquisa) {
    campoPesquisa.addEventListener('keyup', function() {
        // Pega no que foi digitado, passa para minúsculas e remove pontos, traços e barras
        let textoPesquisa = this.value.toLowerCase().replace(/[.\-\/]/g, ''); 
        
        let linhasTabela = document.querySelectorAll('#tabelaClientes tbody tr');

        linhasTabela.forEach(function(linha) {
            // Limpa também a pontuação do texto da linha antes de fazer a comparação
            let conteudoLinha = linha.textContent.toLowerCase().replace(/[.\-\/]/g, '');
            
            if (conteudoLinha.includes(textoPesquisa)) {
                linha.style.display = '';
            } else {
                linha.style.display = 'none';
            }
        });
    });
}

// Para zerar os campos e sair do modo de edição:
function limparFormularioCliente() {
    document.getElementById('tipoPessoa').value = 'juridica';
    document.getElementById('cpfCnpj').value = '';
    document.getElementById('ieRg').value = '';
    document.getElementById('telefone').value = '';
    document.getElementById('nomeRazao').value = '';
    document.getElementById('cep').value = '';
    document.getElementById('endereco').value = '';
    document.getElementById('numero').value = '';
    document.getElementById('bairro').value = '';
    document.getElementById('cidade').value = 'Campo Grande';
    document.getElementById('estado').value = 'MS';

    clienteIdAtual = null;
    const botaoSalvar = document.querySelector('button[onclick="salvarCliente()"]');
    botaoSalvar.innerText = "Salvar Cliente";
    botaoSalvar.classList.replace('btn-warning', 'btn-primary');
}