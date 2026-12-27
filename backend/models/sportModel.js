const { Sport } = require('./index')

function toSport(row) {
  if (!row) return null
  const data = row.get ? row.get({ plain: true }) : row
  return {
    id: data.id,
    name: data.name,
    icon: data.icon || 'sports',
    imageUrl: data.image_url || '',
  }
}

async function count() {
  return Sport.count()
}

async function getAll() {
  const rows = await Sport.findAll({ order: [['id', 'ASC']] })
  return rows.map(toSport)
}

async function getById(id) {
  return toSport(await Sport.findByPk(id))
}

async function getByName(name) {
  return toSport(await Sport.findOne({ where: { name } }))
}

async function create(data) {
  const sport = await Sport.create({ name: data.name, icon: data.icon, image_url: data.imageUrl })
  return toSport(sport)
}

module.exports = { toSport, count, getAll, getById, getByName, create }
