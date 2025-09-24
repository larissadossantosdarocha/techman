const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const path = require('path');

// Função para gerar o CSV dos comentários
const generateComentariosCSV = async () => {
  const comentarios = await prisma.comentario.findMany({
    include: {
      usuario: {
        select: {
          nome: true
        }
      },
      equipamento: {
        select: {
          nome: true
        }
      }
    }
  });

  const csv = comentarios
    .map((comentario) => {
      return `${comentario.id};${comentario.descricao};${comentario.equipamento.nome};${comentario.usuario.nome};${comentario.data_inclusao}`;
    })
    .join('\n');

  fs.writeFileSync(path.join(__dirname, 'comentarios.csv'), 'id;comentario;equipamento;perfil;data\n' + csv);
  console.log('comentarios.csv gerado!');
};

// Função para gerar o CSV dos equipamentos
const generateEquipamentosCSV = async () => {
  const equipamentos = await prisma.equipamento.findMany();

  const csv = equipamentos
    .map((equipamento) => {
      return `${equipamento.id};${equipamento.nome};${equipamento.imagem_url || ''};${equipamento.descricao};${equipamento.ativo};${equipamento.data_inclusao}`;
    })
    .join('\n');

  fs.writeFileSync(path.join(__dirname, 'equipamentos.csv'), 'id;equipamento;imagem;descricao;ativo;data\n' + csv);
  console.log('equipamentos.csv gerado!');
};

// Função para gerar o CSV dos usuários
const generateUsuariosCSV = async () => {
  const usuarios = await prisma.usuario.findMany({
    include: {
      perfil: true
    }
  });

  const csv = usuarios
    .map((usuario) => {
      return `${usuario.id};${usuario.nome};${usuario.senha};${usuario.perfil.nome}`;
    })
    .join('\n');

  fs.writeFileSync(path.join(__dirname, 'usuarios.csv'), 'id;nome;senha;perfil\n' + csv);
  console.log('usuarios.csv gerado!');
};

// Função para gerar o CSV dos perfis
const generatePerfisCSV = async () => {
  const perfis = await prisma.perfil.findMany();

  const csv = perfis
    .map((perfil) => {
      return `${perfil.id};${perfil.nome}`;
    })
    .join('\n');

  fs.writeFileSync(path.join(__dirname, 'perfis.csv'), 'id;nome\n' + csv);
  console.log('perfis.csv gerado!');
};

// Função principal que chama todas as funções de geração de CSV
const generateAllCSVs = async () => {
  await generateComentariosCSV();
  await generateEquipamentosCSV();
  await generateUsuariosCSV();
  await generatePerfisCSV();
  prisma.$disconnect();
};

generateAllCSVs()
  .catch(e => {
    console.error(e);
    prisma.$disconnect();
  });
