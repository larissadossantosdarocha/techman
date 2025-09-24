const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// ------------------------
// LOGIN
// ------------------------
app.post('/login', async (req, res) => {
  console.log('Requisição POST recebida na rota /login');  // Log para confirmar que a rota está sendo chamada

  const { nome, senha } = req.body;
  console.log(`Nome recebido: ${nome}, Senha recebida: ${senha}`); // Log da entrada

  if (!nome || !senha) {
    return res.status(400).json({ error: 'Nome de usuário e senha são obrigatórios' });
  }

  try {
    const usuario = await prisma.usuario.findFirst({
      where: { nome }
    });

    if (!usuario) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    console.log(`Usuário encontrado: ${usuario.nome}`); // Log para confirmar que o usuário foi encontrado

    // Verificando se a senha está criptografada
    if (usuario.senha.startsWith('$2b$')) {
      // Se a senha começa com '$2b$', ela está criptografada (bcrypt hash)
      console.log('Senha criptografada detectada');
      const senhaValida = bcrypt.compareSync(senha, usuario.senha);
      if (!senhaValida) {
        console.log('Senha incorreta');
        return res.status(401).json({ error: 'Senha incorreta' });
      }
    } else {
      // Se não está criptografada, compara diretamente
      if (usuario.senha !== senha) {
        console.log('Senha incorreta');
        return res.status(401).json({ error: 'Senha incorreta' });
      }
    }

    // Se a senha for válida, retorna os dados do usuário
    res.json({
      id: usuario.id,
      nome: usuario.nome,
      perfil: usuario.perfil.nome,
    });
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno' });
  }
});
// ------------------------
// LISTAGEM DE EQUIPAMENTOS
// ------------------------
app.get('/equipamentos', async (req, res) => {
  try {
    const equipamentos = await prisma.equipamento.findMany({
      where: { ativo: true },
      include: {
        comentarios: true
      }
    });
    res.json(equipamentos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar equipamentos' });
  }
});

// ------------------------
// EXCLUSÃO DE EQUIPAMENTO (SOMENTE ADMIN)
// ------------------------
app.delete('/equipamentos/:id', async (req, res) => {
  const equipamentoId = Number(req.params.id);
  const { usuarioPerfil } = req.body;

  if (usuarioPerfil !== 'Administrador') {
    return res.status(403).json({ error: 'Apenas administradores podem excluir equipamentos' });
  }

  try {
    await prisma.equipamento.delete({ where: { id: equipamentoId } });
    res.json({ message: 'Equipamento excluído' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir equipamento' });
  }
});

// ------------------------
// ALTERAR SENHA
// ------------------------
app.put('/usuario/:id/senha', async (req, res) => {
  const usuarioId = Number(req.params.id);
  const { senhaNova } = req.body;

  if (!senhaNova || senhaNova.length !== 6) {
    return res.status(400).json({ error: 'Senha nova inválida. Precisa ter 6 dígitos.' });
  }

  try {
    const senhaCriptografada = bcrypt.hashSync(senhaNova, 8);

    const usuarioAtualizado = await prisma.usuario.update({
      where: { id: usuarioId },
      data: { senha: senhaCriptografada }
    });

    res.json({ message: 'Senha alterada com sucesso!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao alterar a senha' });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
