// Apontandos para os campos que estão na tela usando o ID deles
const inputCusto = document.getElementById('custo');
const inputVenda = document.getElementById('venda');
const inputLucro = document.getElementById('lucro');
const inputQuantidade = document.getElementById('inputQuantidade');

// 2. Criando uma função matématica:
function calcularLucro(){

    //transformando o que foi digitado em número decimal(float)
    const valorCusto = parseFloat(inputCusto.value);
    const valorVenda = parseFloat(inputVenda.value);

    //Verificamos se os valores são números válidos e maiores que zero
    if (!isNaN(valorCusto) && !isNaN(valorVenda) && valorCusto > 0){

        //Fórmula de margem de lucro: ((Venda - Custo) / Custo) * 100
        const margem = ((valorVenda - valorCusto) / valorCusto) * 100;

        //Injetamos o resultado na tela, com 2 casas décimais e o símbolo de %
        inputLucro.value = margem.toFixed(2) + '%';
    } else {
        // Caso o usuário apagar os números, deixamos o campo vazio novamente

        inputLucro.value = '';
    }
}


// 3. Colocamos "olheiros" nos campos. Toda vez que você digitar('input'), a conta roda!
inputCusto.addEventListener('input', calcularLucro);
inputVenda.addEventListener('input', calcularLucro);

// 1. Apontando para o botão Limpar e para os campos de texto no HTML
    const botaoLimpar = document.getElementById('btnLimpar');
    const inputNome = document.getElementById('nome');
    const inputMarca = document.getElementById('marca');
    const selectFormato = document.getElementById('formato');

// 2. Criando a função que zera todos os campos da tela
function limparFormulario() {
    inputNome.value = '';
    inputMarca.value = '';
    selectFormato.selectedIndex = 0;
    inputQuantidade.value = '0';
    inputCusto.value = '';
    inputVenda.value = '';
    inputLucro.value = '';
    document.getElementById('idProdutoEditando').value = '';

    const btnSalvar = document.getElementById('btnSalvar');
    btnSalvar.innerText = "Salvar Produto";
    btnSalvar.classList.replace('btn-warning', 'btn-primary');
}

// 3. Avisando o botão que, ao ser clicado, ele deve rodar a função de limpeza
botaoLimpar.addEventListener('click', limparFormulario);

//BOTÃO SALVAR

//1. Apontando para o botão Salvar e para o corpo da tabela
const botaoSalvar = document.getElementById('btnSalvar');
const tabelaEstoque = document.getElementById('tabelaEstoque');

//2. Criando a função que captura os dados e cria a linha
async function salvarProduto(){

    
    //Pegando os textos que foram digitados
    const nomeValor = inputNome.value;
    const marcaValor = inputMarca.value;
    
    //Pega o texto da opção selecionada (ex: "Caixa (cx)") e não apenas o "value"
    const formatoValor = selectFormato.value;
    const custoValor = inputCusto.value;
    const vendaValor = inputVenda.value;
    const quantidadeValor = inputQuantidade.value;

    //Verificação simples: só salva se tiver nome e preço de venda
    if (nomeValor === '' || vendaValor === '') {
        alert("Por favor, preencha pelo menos o Nome e o Preço de Venda!");
        return; // Para a função aqui e não faz mais nada
    }
    
    const idProduto = document.getElementById('idProdutoEditando').value;

    const pacoteProduto ={
        id: idProduto,
        nome: nomeValor,
        marca: marcaValor,
        formato: formatoValor,
        custo: custoValor,
        venda: vendaValor,
        quantidade: quantidadeValor
    };

   try {
        // 2. Chamando o "motoboy" (fetch) para fazer a entrega no servidor Python
        const resposta = await fetch('/salvar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(pacoteProduto) // Transforma o pacote em texto para viajar na rede
        });

       // 3. Se o Python disser que recebeu e guardou no banco de dados com sucesso... 
      if (resposta.ok) {
           window.location.reload();

        } else {
            alert("Ops! Ocorreu um erro no servidor ao tentar salvar.");
        }
    } catch (erro) {
        console.error("Erro na comunicação:", erro);
        alert("Não foi possível conectar ao servidor.");
    }
}  
botaoSalvar.addEventListener('click', salvarProduto);

// Função para formatar o preço de custo em duas casa decimais
inputCusto.addEventListener('blur', function() {
    if(this.value !== ''){
        this.value = parseFloat(this.value).toFixed(2);
        calcularLucro();
    }
});

// Função para formatar o preço de venda com duas casas decimais
inputVenda.addEventListener('blur', function(){
    if(this.value !==''){
        this.value = parseFloat(this.value).toFixed(2);
        calcularLucro();
    }
});

//Função que recebe o ID do produto e se é 'entrada' ou 'saída'
async function movimentarStock(idProduto, tipoMovimento) {

    //Pede ao utlizador para digitar a quantidade
    let quantidadeTexto = prompt('Quantas unidades deseja registrar para esta função?');

    //Se o usuário clicar em cancelar ou não digitar nada a função para por aqui!
    if(quantidadeTexto === null || quantidadeTexto === '') return;

    // Converte o texto digitado em número inteiro
    let quantidade = parseInt(quantidadeTexto);

    // Confirma se é um número válido e maior que zero
    if(isNaN(quantidade)|| quantidade <= 0){
        alert("Por favor, digite um número válido e maior que zero."); return;
    }

    // Prepara o pacote de dados para o motoboy enviar para o Python
    const pacoteMovimento = {
        id: idProduto,
        tipo: tipoMovimento,
        qtd: quantidade
    };

    try{

        //Aqui vamos fazer a entrega na nova rota(movimentar a quantidades de protudos)
        const resposta = await fetch('/movimentar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(pacoteMovimento)
        });

        if(resposta.ok) {
            //Se o servidor confirmar o sucesso, recarregamos a página automaticamente
            // para a nova quantidade aparecer na tabela instantaneamente!
            window.location.reload();
        } else{
            alert("Erro ao atualizar o estoque.");
        }
    } catch (erro) {
        console.error("Erro de comunicação:", erro);
    }
}
async function prepararEdicao(id) {
    try {
        //Pede os dados do produto especifico ao Python
        const resposta = await fetch(`/produto/${id}`);
        const produto = await resposta.json();

        if (produto.erro) {
            alert(produto.erro);
            return;
        }
        // Preenche o campo oculto com a ID
        document.getElementById('idProdutoEditando').value = produto.id;
        
        // Preenche os campos do formulário(Verifique se os IDs batem certo com a HTML)
        document.getElementById('nome').value = produto.nome;
        document.getElementById('marca').value = produto.marca;
        document.getElementById('formato').value = produto.formato;
        document.getElementById('inputQuantidade').value = produto.quantidade;
        
        //Coloca os preços já com as duas casa décimais
        document.getElementById('custo').value = parseFloat(produto.custo).toFixed(2);
        document.getElementById('venda').value = parseFloat(produto.venda).toFixed(2);
        
        //Força o cálculo do lucro a atualizar na tela
        calcularLucro();
        
        //Muda o texto do botão principal para não confundir o usuário
        document.getElementById('btnSalvar').innerText = "Atualizar Produto";
        document.getElementById('btnSalvar').classList.replace('btn-primary', 'btn-warning');

        //Rola a página suavemente para o topo, onde está o formulário
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
    } catch (erro) {
        console.error("Erro ao buscar dadosdo produto:", erro);
    }        
}

async function apagarProduto(id) {
    // A trava de segurança: pergunta ao usuário se tem certeza
    const confirmacao = confirm("Tem certeza absoluta que deseja excluir o cadastro por definitivo o protudo?");

    // Se o usuário clicar em Cancelar, a função não continuará
    if (!confirmacao) {
        return;
    }

    try {
        // O motoboy faz a viagem com uma placa de DELETE(apagar)
    const resposta = await fetch(`/apagar/${id}`,{
        method: 'DELETE'
    });

    if (resposta.ok) {
        // Se o Python apagou com sucesso, recarregamos a página para a linha sumir da tabela
        window.location.reload();
    } else {
        alert("Erro ao tentar excluir o produto do servidor.");
    }
    } catch (erro) {
        console.error("Erro ao tentar excluir o produto do servidor.");
        alert("Não foi possível conectar ao servidor para excluir.");
    }
}

function filtrarTabela() {
    const input = document.getElementById("inputPesquisa");
    const filtro = input.value.toLowerCase();

    const tabela = document.getElementById("tabelaEstoque");
    const linhas = tabela.getElementsByTagName("tr");

    for (let i = 0; i < linhas.length; i++) {
        // Aqui ele pesquisa todo texto, linha inteira!
        // Inclui tudo que está no cadastro, tamanho, marca, preço..
        let textoLinha = linhas[i].textContent || linhas[i].innerText;

        if (textoLinha) {
            //Qualquer coisa que for digitado se existe irá aparacer na pesquisa
            if (textoLinha.toLocaleLowerCase().includes(filtro)) {
                linhas[i].style.display = "";
            } else {
                linhas[i].style.display = "none";
            }
        }
    }
}