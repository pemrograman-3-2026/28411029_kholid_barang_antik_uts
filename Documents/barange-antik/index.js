// index.js
const { Hono } = require('hono');
const { cors } = require('hono/cors');
const { serve } = require('@hono/node-server');
const antiqueController = require('./controllers/antique.controller');
const prisma = require('./lib/prisma');

const app = new Hono();
app.use('*', cors());

app.post('/api/antiques', antiqueController.createAntique);
app.get('/api/antiques', antiqueController.getAllAntiques);
app.get('/api/antiques/:id', antiqueController.getAntiqueById);
app.put('/api/antiques/:id', antiqueController.updateAntique);
app.delete('/api/antiques/:id', antiqueController.deleteAntique);

app.get('/api/categories', async (c) => {
  const categories = await prisma.category.findMany();
  return c.json(categories);
});

const port = process.env.PORT || 3000;
serve({ fetch: app.fetch, port }, () => {
  console.log(`🚀 Server berjalan di http://localhost:${port}`);
});