const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rotas da API
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));

// Healthcheck (útil para load balancer / verificação na EC2)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'maker-shop', time: new Date().toISOString() });
});

// Front-end estático
app.use(express.static(path.join(__dirname, 'public')));

// 404 para rotas de API não encontradas
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Tratamento central de erros
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.listen(PORT, () => {
  console.log(`Maker Shop rodando na porta ${PORT} -> http://localhost:${PORT}`);
});
