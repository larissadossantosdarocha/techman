const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const bcrypt = require('bcryptjs'); 

async function loadCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv({ separator: ',' }))
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
}

async function main() {
  console.log("🌱 Iniciando seed...");

  const dadosPath = path.resolve(__dirname, '../dados');
  const perfis = await loadCSV(path.join(dadosPath, 'perfis.csv'));
  for (const p of perfis) {
    await prisma.perfil.create({
      data: {
        id: Number(p.id),
        nome: p.nome
      }
    });
  }
  console.log("✅ Perfis importados");

  const usuarios = await loadCSV(path.join(dadosPath, 'usuarios.csv'));
  for (const u of usuarios) {
    const senhaCriptografada = await bcrypt.hash(u.senha, 10); 
    
    await prisma.usuario.create({
      data: {
        id: Number(u.id),
        nome: u.nome,
        senha: senhaCriptografada,  
        perfilId: Number(u.perfil_id) 
      }
    });
  }
  console.log("✅ Usuários importados");

  const equipamentos = await loadCSV(path.join(dadosPath, 'equipamentos.csv'));
  for (const e of equipamentos) {
    await prisma.equipamento.create({
      data: {
        id: Number(e.id),
        nome: e.nome,
        descricao: e.descricao,
        imagem_url: e.imagem, 
        ativo: e.ativo === '1', 
        data_inclusao: new Date(e.data_inclusao)
      }
    });
  }
  console.log("✅ Equipamentos importados");

  const comentarios = await loadCSV(path.join(dadosPath, 'comentarios.csv'));
  for (const c of comentarios) {
    await prisma.comentario.create({
      data: {
        id: Number(c.id),
        descricao: c.texto, 
        data_inclusao: new Date(c.data_inclusao),
        usuarioId: Number(c.usuario_id),
        equipamentoId: Number(c.equipamento_id)
      }
    });
  }
  console.log("✅ Comentários importados");
  console.log("🌱 Seed finalizado com sucesso!");
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
