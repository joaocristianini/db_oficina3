const express = require('express');
const router = express.Router();
const pool = require('./db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT a.*, c.nome AS nome_cliente, v.modelo, v.placa
      FROM agendamento a
      LEFT JOIN cliente c ON c.id_Cliente = a.id_Cliente
      LEFT JOIN veiculo v ON v.id_Veiculo = a.id_Veiculo
      ORDER BY a.data_hora DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar agendamentos.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { id_Cliente, id_Veiculo, data_hora, tipo_servico, status, descricao } = req.body;
    if (!id_Cliente || !id_Veiculo || !data_hora || !tipo_servico) {
      return res.status(400).json({ erro: 'Cliente, veículo, data/hora e tipo de serviço são obrigatórios.' });
    }

    const [result] = await pool.query(
      'INSERT INTO agendamento (id_Cliente, id_Veiculo, data_hora, tipo_servico, status, descricao) VALUES (?, ?, ?, ?, ?, ?)',
      [id_Cliente, id_Veiculo, data_hora, tipo_servico, status || 'agendado', descricao || null]
    );

    res.status(201).json({ id_Agendamento: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao criar agendamento.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { id_Cliente, id_Veiculo, data_hora, tipo_servico, status, descricao } = req.body;

    await pool.query(
      'UPDATE agendamento SET id_Cliente = ?, id_Veiculo = ?, data_hora = ?, tipo_servico = ?, status = ?, descricao = ? WHERE id_Agendamento = ?',
      [id_Cliente, id_Veiculo, data_hora, tipo_servico, status || 'agendado', descricao || null, id]
    );

    res.json({ mensagem: 'Agendamento atualizado com sucesso.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao atualizar agendamento.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM agendamento WHERE id_Agendamento = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: 'Agendamento não encontrado.' });
    }
    res.json({ mensagem: 'Agendamento excluído com sucesso.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao excluir agendamento.' });
  }
});

module.exports = router;