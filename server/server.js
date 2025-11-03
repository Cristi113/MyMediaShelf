const express = require('express');
const cors = require('cors');
const path = require('path');

const itemsRoutes = require('./items.routes');
const tagsRoutes = require('./tags.routes');
const listsRoutes = require('./lists.routes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/items', itemsRoutes);
app.use('/api/tags', tagsRoutes);
app.use('/api/lists', listsRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MyMediaShelf running: http://localhost:${PORT}`));