const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function updatePassword() {
  const nome = 'Larissaa';
  const senhaOriginal = '123456789';  // A senha original não criptografada que está no banco

  // Criptografa a senha
  const senhaCriptografada = bcrypt.hashSync(senhaOriginal, 8); // 8 é o número de "salt rounds"

  try {
    // Busca o usuário pelo nome
    const usuario = await prisma.usuario.findFirst({
      where: {
        nome: nome // Estamos buscando pelo nome do usuário
      }
    });

    if (!usuario) {
      console.log('Usuário não encontrado!');
      return;
    }

    // Atualiza a senha usando o id do usuário
    await prisma.usuario.update({
      where: { id: usuario.id },  // Agora estamos utilizando o id para fazer a atualização
      data: { senha: senhaCriptografada }
    });

    console.log('Senha atualizada com sucesso!');
  } catch (err) {
    console.error('Erro ao atualizar senha:', err);
  } finally {
    prisma.$disconnect();
  }
}

updatePassword();
