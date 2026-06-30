# Bancada — Maker Supply

E-commerce de microcontroladores e cultura maker (ESP32, Arduino, LoRa, sensores, kits). Projeto web completo com **back-end, front-end e banco de dados**, feito para rodar em uma instância **Amazon EC2** ao lado do app do café.

## Stack

- **Back-end:** Node.js + Express (API REST)
- **Banco de dados:** MySQL (compatível com Amazon RDS)
- **Front-end:** HTML + CSS + JavaScript puro, servidos pelo próprio Express

## O que o sistema faz

- Catálogo de produtos com categorias, filtros e busca
- Carrinho de compras (persistido no navegador)
- Checkout que cria o pedido, valida estoque e calcula o total no servidor (transação atômica)
- Histórico de pedidos com detalhamento dos itens
- Endpoint de cadastro de produto e healthcheck

## Estrutura

```
maker-shop/
├── server.js              # entrada do Express
├── db.js                  # pool de conexão MySQL
├── routes/                # products, categories, orders
├── db/                    # schema.sql e seed.sql
├── scripts/init-db.js     # cria as tabelas e popula o catálogo
└── public/                # front-end (catálogo + pedidos)
```

## Rodando localmente

```bash
npm install
cp .env.example .env        # ajuste usuário, senha e host do MySQL
npm run init-db             # cria o banco e insere o catálogo de exemplo
npm start                   # sobe em http://localhost:3000
```

## API

| Método | Rota                     | Descrição                          |
|--------|--------------------------|------------------------------------|
| GET    | `/api/products`          | Lista produtos (`?category=`, `?search=`) |
| GET    | `/api/products/:id`      | Detalhe de um produto              |
| POST   | `/api/products`          | Cadastra produto (admin)           |
| GET    | `/api/categories`        | Lista categorias com contagem      |
| POST   | `/api/orders`            | Cria pedido (valida estoque)       |
| GET    | `/api/orders`            | Histórico de pedidos               |
| GET    | `/api/orders/:id`        | Pedido com itens                   |
| GET    | `/api/health`            | Status do serviço                  |

## Deploy na EC2 (ao lado do app do café)

O app do café normalmente ocupa a porta 80. Suba o Maker Shop em outra porta (3000) e, opcionalmente, deixe o Apache rotear um caminho para ele.

1. **Banco (Amazon RDS MySQL):** crie uma instância MySQL, libere o acesso da EC2 no security group do RDS (porta 3306) e anote o endpoint. No `.env` da EC2, coloque `DB_HOST=seu-endpoint.rds.amazonaws.com`. (Para testes rápidos, dá para instalar o MySQL na própria EC2.)

2. **Node.js na EC2 (Amazon Linux):**
   ```bash
   curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
   sudo yum install -y nodejs git
   ```

3. **Subir o projeto:**
   ```bash
   git clone <seu-repo> maker-shop   # ou envie os arquivos via scp
   cd maker-shop
   npm install
   cp .env.example .env && nano .env  # ajuste DB_HOST, DB_USER, DB_PASSWORD
   npm run init-db
   ```

4. **Manter rodando com PM2:**
   ```bash
   sudo npm install -g pm2
   pm2 start server.js --name maker-shop
   pm2 startup && pm2 save
   ```

5. **Security group da EC2:** libere a porta `3000` (ou a porta escolhida) para acesso direto via `http://<IP-da-EC2>:3000`.

6. **(Opcional) Apache como proxy reverso** — para servir o café na raiz e a loja em `/loja`, ative o `mod_proxy` e adicione ao VirtualHost:
   ```apache
   ProxyPreserveHost On
   ProxyPass        /loja  http://localhost:3000/
   ProxyPassReverse /loja  http://localhost:3000/
   ```
   (Para a loja funcionar 100% sob um subcaminho, ajuste os caminhos absolutos `/css`, `/js` e `/api` no front-end. O modo mais simples é acessar pela porta dedicada.)

## Observações

- O catálogo vem com ~23 produtos de exemplo já cadastrados pelo `seed.sql`.
- O total do pedido é sempre recalculado no servidor a partir do preço do banco — o cliente não consegue forjar valores.
- Em produção, considere validar e-mail, adicionar autenticação no `POST /api/products` e usar HTTPS.
