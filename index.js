const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

// Datos en memoria
let owners = [];  // {id, nombre, correo, telefono}
let pets = [];    // {id, nombre, tipo, edad, id_dueno}
let ownersId = 1;
let petsId = 1;

// -------- Dueños --------

// Listar todos
app.get('/owners', (req, res) => {
  res.json(owners);
});

// Obtener por ID
app.get('/owners/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const owner = owners.find(o => o.id === id);
  if (!owner) {
    return res.status(404).json({ error: 'Dueño no encontrado' });
  }
  res.json(owner);
});

// Crear dueño
app.post('/owners', (req, res) => {
  const { nombre, correo, telefono } = req.body;

  if (!nombre || !correo || !telefono) {
    return res.status(400).json({ error: 'Campos requeridos faltantes' });
  }

  const nuevoDueño = {
    id: ownersId++,
    nombre,
    correo,
    telefono
  };

  owners.push(nuevoDueño);
  res.status(201).json(nuevoDueño);
});

// Actualizar dueño
app.put('/owners/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const owner = owners.find(o => o.id === id);
  if (!owner) return res.status(404).json({ error: 'Dueño no encontrado' });

  const { nombre, correo, telefono } = req.body;
  owner.nombre = nombre || owner.nombre;
  owner.correo = correo || owner.correo;
  owner.telefono = telefono || owner.telefono;

  res.json(owner);
});

// Eliminar dueño
app.delete('/owners/:id', (req, res) => {
  const id = parseInt(req.params.id);
  owners = owners.filter(o => o.id !== id);
  pets = pets.filter(p => p.id_dueno !== id); // elimina mascotas del dueño
  res.json({ message: 'Dueño eliminado' });
});

// -------- Mascotas --------

// Listar todas (con filtro por tipo)
app.get('/pets', (req, res) => {
  const { tipo } = req.query;
  if (tipo) {
    return res.json(pets.filter(p => p.tipo.toLowerCase() === tipo.toLowerCase()));
  }
  res.json(pets);
});

// Obtener por ID
app.get('/pets/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const pet = pets.find(p => p.id === id);
  if (!pet) return res.status(404).json({ error: 'Mascota no encontrada' });
  res.json(pet);
});

// Crear mascota
app.post('/pets', (req, res) => {
  const { nombre, tipo, edad, id_dueno } = req.body;

  if (!nombre || !tipo || !edad || !id_dueno) {
    return res.status(400).json({ error: 'Campos requeridos faltantes' });
  }

  const owner = owners.find(o => o.id === id_dueno);
  if (!owner) return res.status(400).json({ error: 'Dueño no encontrado' });

  const nueva = {
    id: petsId++,
    nombre,
    tipo,
    edad: parseInt(edad),
    id_dueno
  };

  pets.push(nueva);
  res.status(201).json(nueva);
});

// Actualizar mascota
app.put('/pets/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const pet = pets.find(p => p.id === id);
  if (!pet) return res.status(404).json({ error: 'Mascota no encontrada' });

  const { nombre, tipo, edad, id_dueno } = req.body;

  if (id_dueno && !owners.find(o => o.id === id_dueno)) {
    return res.status(400).json({ error: 'Dueño no encontrado' });
  }

  pet.nombre = nombre || pet.nombre;
  pet.tipo = tipo || pet.tipo;
  pet.edad = edad ? parseInt(edad) : pet.edad;
  pet.id_dueno = id_dueno || pet.id_dueno;

  res.json(pet);
});

// Eliminar mascota
app.delete('/pets/:id', (req, res) => {
  const id = parseInt(req.params.id);
  pets = pets.filter(p => p.id !== id);
  res.json({ message: 'Mascota eliminada' });
});

// Mascotas de un dueño específico
app.get('/owners/:id/pets', (req, res) => {
  const id = parseInt(req.params.id);
  const owner = owners.find(o => o.id === id);
  if (!owner) return res.status(404).json({ error: 'Dueño no encontrado' });

  res.json(pets.filter(p => p.id_dueno === id));
});

// -------- Servidor --------
app.listen(port, () => console.log(`API en http://localhost:${port}`));