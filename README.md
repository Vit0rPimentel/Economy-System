# 📦 Economy System — Sistema de Gestão Comercial

Sistema web completo de gestão comercial desenvolvido para controle de estoque, cadastro de clientes, lançamento de pedidos, contas a receber e registro de despesas/avarias.

O projeto foi estruturado com foco em **arquitetura modular**, **regras de negócio automatizadas** e **interface em tema escuro (Dark Mode)** voltada para o uso diário.

---

## ✨ Funcionalidades Principais

* **📦 Estoque e Produtos:** Cadastro, listagem e controle de quantidade, custo e preço de venda.
* **👥 Gestão de Clientes:** Cadastro completo (PF/PJ, CPF/CNPJ, endereço e telefone/WhatsApp).
* **🛒 Lançamento de Pedidos:**
  * Carrinho dinâmico com cálculo automático de subtotais e descontos.
  * Geração de comprovante/pedido em **PDF**.
  * Múltiplas formas de pagamento (*Dinheiro, Pix, Cartão de Crédito, Cartão de Débito, Boleto e Carteira*).
  * **Automação financeira:** ao selecionar *Carteira* ou *Boleto*, o status do pedido muda automaticamente para *Pendente*.
* **📊 Histórico de Pedidos e Contas a Receber:**
  * Cards de resumo financeiro (*Total Vendido*, *Total Recebido* e *A Receber*).
  * Filtros rápidos por status (*Todos*, *Pagos* e *Pendentes*) e busca instantânea por cliente ou nº do pedido.
  * **Baixa em 1 clique** para quitação de pedidos pendentes.
  * **Cobrança via WhatsApp:** botão que abre o WhatsApp do cliente com a mensagem de cobrança preenchida automaticamente.
* **💸 Despesas e Perdas (Avarias):**
  * Registro de despesas operacionais e perdas de mercadoria.
  * **Integração com estoque:** perdas de produto dão baixa automática no SQLite e estornam o estoque em caso de exclusão do lançamento.

---

## 🛠️ Tecnologias Utilizadas

* **Back-end:** Python 3, Flask (Blueprints), SQLite3
* **Front-end:** HTML5, Jinja2 (Herança de Templates), CSS3 (Dark Mode modular), Bootstrap 5, JavaScript (ES6+ / Fetch API)
* **Utilitários:** `html2pdf.js` para exportação de pedidos em PDF

---

## 📁 Estrutura do Projeto

```text
Economy-System/
├── app.py                  # Ponto de entrada da aplicação e registro de Blueprints
├── database/
│   └── db.py               # Conexão SQLite com caminho absoluto e criação das tabelas
├── routes/                 # Rotas modularizadas por domínio (Blueprints)
│   ├── produtos.py
│   ├── clientes.py
│   ├── pedidos.py
│   └── despesas.py
├── static/
│   ├── js/                 # Scripts por módulo (app, clientes, pedidos, historico_pedidos, despesas)
│   └── styles/             # CSS modularizado (global, sidebar, cards, forms, tables, buttons)
└── templates/              # Templates HTML com herança Jinja2 (base.html)
    ├── base.html
    ├── index.html
    ├── clientes.html
    ├── pedidos.html
    ├── historico_pedidos.html
    └── despesas.html
```

---

## 🚀 Como Executar Localmente

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/Vit0rPimentel/Economy-System.git
   cd Economy-System
   ```

2. **Instale o Flask:**
   ```bash
   pip install flask
   ```

3. **Execute a aplicação:**
   ```bash
   python app.py
   ```

4. **Acesse no navegador:**
   ```text
   http://127.0.0.1:5000
   ```
   > O banco de dados SQLite (`database/estoque.db`) é criado automaticamente na primeira execução.

---

## 📸 Telas do Sistema

<!-- Dica: crie uma pasta docs/ com os prints e descomente as linhas abaixo -->
<!--
### Histórico de Pedidos e Contas a Receber
![Histórico de Pedidos](docs/historico_pedidos.png)

### Lançamento de Pedidos
![Novo Pedido](docs/novo_pedido.png)

### Despesas e Perdas
![Despesas e Perdas](docs/despesas.png)
-->

---

## 👨‍💻 Autor

Desenvolvido por **Vitor Hugo Pimentel** — [GitHub](https://github.com/Vit0rPimentel)