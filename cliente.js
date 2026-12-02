const express = require('express');
const router = express.Router();
const pool = require('./db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id_Cliente, nome, email, cpf, numero FROM cliente ORDER BY id_Cliente DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar clientes.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nome, email, cpf, senha, numero } = req.body;
    if (!nome || !email || !cpf || !senha) {
      return res.status(400).json({ erro: 'Nome, e-mail, CPF e senha são obrigatórios.' });
    }

    const [result] = await pool.query(
      'INSERT INTO cliente (nome, email, cpf, senha, numero) VALUES (?, ?, ?, ?, ?)',
      [nome, email, cpf, senha, numero || null]
    );

    res.status(201).json({ id_Cliente: result.insertId, nome, email, cpf, numero });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um cliente com esse e-mail ou CPF.' });
    }
    res.status(500).json({ erro: 'Erro ao criar cliente.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, cpf, senha, numero } = req.body;

    if (senha) {
      await pool.query(
        'UPDATE cliente SET nome = ?, email = ?, cpf = ?, senha = ?, numero = ? WHERE id_Cliente = ?',
        [nome, email, cpf, senha, numero || null, id]
      );
    } else {
      await pool.query(
        'UPDATE cliente SET nome = ?, email = ?, cpf = ?, numero = ? WHERE id_Cliente = ?',
        [nome, email, cpf, numero || null, id]
      );
    }

    res.json({ mensagem: 'Cliente atualizado com sucesso.' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'E-mail ou CPF já está em uso por outro cliente.' });
    }
    res.status(500).json({ erro: 'Erro ao atualizar cliente.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM cliente WHERE id_Cliente = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }
    res.json({ mensagem: 'Cliente excluído com sucesso.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao excluir cliente.' });
  }
});

module.exports = router;