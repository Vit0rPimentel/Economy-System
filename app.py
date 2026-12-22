from flask import Flask
from database.db import iniciar_banco
from routes.produtos import produtos_bp
from routes.clientes import clientes_bp
from routes.pedidos import pedidos_bp
from routes.despesas import despesas_bp 
from routes.dashboard import dashboard_bp
app = Flask(__name__)

# Garante que todas as tabelas existem
iniciar_banco()

# Registra os módulos de rotas
app.register_blueprint(produtos_bp)
app.register_blueprint(clientes_bp)
app.register_blueprint(pedidos_bp)
app.register_blueprint(despesas_bp)  # Registra o blueprint de despesas
app.register_blueprint(dashboard_bp)  # Registra o blueprint de dashboard
if __name__ == '__main__':
    app.run(debug=True)