const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const clienteRoutes = require('./js/cliente');
const veiculoRoutes = require('./js/veiculo');
const agendamentoRoutes = require('./js/agendamento');
const authRoutes = require('./js/auth');

const app = express();
const PORT = 3000;

function encontrarIndexHtml(dirAtual) {
  const itens = fs.readdirSync(dirAtual, { withFileTypes: true });

  for (const item of itens) {
    if (item.name === 'node_modules' || item.name === '.git') continue;
    const caminhoCompleto = path.join(dirAtual, item.name);

    if (item.isFile() && item.name.toLowerCase() === 'index.html') {
      return caminhoCompleto;
    }

    if (item.isDirectory()) {
      const encontrado = encontrarIndexHtml(caminhoCompleto);
      if (encontrado) return encontrado;
    }
  }
  return null;
}

const indexPath = encontrarIndexHtml(__dirname);
const pastaFront = indexPath ? path.dirname(indexPath) : path.join(__dirname, 'public');

app.use(cors());
app.use(express.json());
app.use(express.static(pastaFront));

app.get('/', (req, res) => {
  if (!indexPath || !fs.existsSync(indexPath)) {
    return res.status(404).send(`index.html não encontrado em: ${__dirname}`);
  }
  res.sendFile(indexPath);
});

app.use('/clientes', clienteRoutes);
app.use('/veiculos', veiculoRoutes);
app.use('/agendamentos', agendamentoRoutes);
app.use('/auth', authRoutes);

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`index.html localizado em: ${indexPath || 'NÃO ENCONTRADO'}`);
});