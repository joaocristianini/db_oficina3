const express = require('express');
const router = express.Router();
const pool = require('./db');

router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const [rows] = await pool.query(
      'SELECT id_Cliente, nome, email FROM cliente WHERE email = ? AND senha = ? LIMIT 1',
      [email, senha]
    );

    if (rows.length === 0) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    res.json({
      mensagem: 'Login efetuado com sucesso.',
      usuario: rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao realizar login.' });
  }
});

module.exports = router;