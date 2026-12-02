const express = require('express');
const router = express.Router();
const pool = require('./db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.*, c.nome AS nome_cliente
      FROM veiculo v
      LEFT JOIN cliente c ON c.id_Cliente = v.id_Cliente
      ORDER BY v.id_Veiculo DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar veículos.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { id_Cliente, marca, placa, modelo, ano, cor } = req.body;
    if (!id_Cliente || !marca || !placa || !modelo) {
      return res.status(400).json({ erro: 'Cliente, marca, placa e modelo são obrigatórios.' });
    }

    const [result] = await pool.query(
      'INSERT INTO veiculo (id_Cliente, marca, placa, modelo, ano, cor) VALUES (?, ?, ?, ?, ?, ?)',
      [id_Cliente, marca, placa.trim().toUpperCase(), modelo, ano || null, cor || null]
    );

    res.status(201).json({ id_Veiculo: result.insertId });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um veículo com essa placa.' });
    }
    res.status(500).json({ erro: 'Erro ao criar veículo.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { id_Cliente, marca, placa, modelo, ano, cor } = req.body;

    await pool.query(
      'UPDATE veiculo SET id_Cliente = ?, marca = ?, placa = ?, modelo = ?, ano = ?, cor = ? WHERE id_Veiculo = ?',
      [id_Cliente, marca, placa.trim().toUpperCase(), modelo, ano || null, cor || null, id]
    );

    res.json({ mensagem: 'Veículo atualizado com sucesso.' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um veículo com essa placa.' });
    }
    res.status(500).json({ erro: 'Erro ao atualizar veículo.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM veiculo WHERE id_Veiculo = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: 'Veículo não encontrado.' });
    }
    res.json({ mensagem: 'Veículo excluído com sucesso.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao excluir veículo.' });
  }
});

module.exports = router;