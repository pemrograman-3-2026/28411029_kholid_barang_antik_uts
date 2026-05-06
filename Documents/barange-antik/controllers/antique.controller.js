// controllers/antique.controller.js
const prisma = require('../lib/prisma');

const createAntique = async (c) => {
  try {
    const body = await c.req.json();
    const { name, description, price, categoryId } = body;
    const antique = await prisma.antiqueItem.create({
      data: { name, description, price, categoryId },
      include: { category: true },
    });
    return c.json(antique, 201);
  } catch (error) {
    return c.json({ error: error.message }, 400);
  }
};

const getAllAntiques = async (c) => {
  try {
    const { categoryId } = c.req.query();
    const where = categoryId ? { categoryId: Number(categoryId) } : {};
    const antiques = await prisma.antiqueItem.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    return c.json(antiques);
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
};

const getAntiqueById = async (c) => {
  try {
    const id = Number(c.req.param('id'));
    const antique = await prisma.antiqueItem.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!antique) return c.json({ message: 'Data tidak ditemukan' }, 404);
    return c.json(antique);
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
};

const updateAntique = async (c) => {
  try {
    const id = Number(c.req.param('id'));
    const body = await c.req.json();
    const { name, description, price, categoryId } = body;
    const antique = await prisma.antiqueItem.update({
      where: { id },
      data: { name, description, price, categoryId },
      include: { category: true },
    });
    return c.json(antique);
  } catch (error) {
    if (error.code === 'P2025') return c.json({ message: 'Data tidak ditemukan' }, 404);
    return c.json({ error: error.message }, 400);
  }
};

const deleteAntique = async (c) => {
  try {
    const id = Number(c.req.param('id'));
    await prisma.antiqueItem.delete({ where: { id } });
    return c.json({ message: 'Barang antik berhasil dihapus' });
  } catch (error) {
    if (error.code === 'P2025') return c.json({ message: 'Data tidak ditemukan' }, 404);
    return c.json({ error: error.message }, 500);
  }
};

module.exports = { createAntique, getAllAntiques, getAntiqueById, updateAntique, deleteAntique };