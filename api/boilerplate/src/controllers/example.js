// Mock data — replace with real database/service logic
const items = [
  { id: 1, name: "Item One", description: "First example item" },
  { id: 2, name: "Item Two", description: "Second example item" },
];

/**
 * GET /api/v1/example
 */
async function getAll(req, res, next) {
  try {
    res.status(200).json({ data: items, count: items.length });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/example/:id
 */
async function getById(req, res, next) {
  try {
    const item = items.find((i) => i.id === Number(req.params.id));
    if (!item) {
      return res.status(404).json({ error: "Item not found." });
    }
    res.status(200).json({ data: item });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/example
 */
async function create(req, res, next) {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ error: "`name` is required." });
    }
    const newItem = {
      id: items.length + 1,
      name,
      description: description || "",
    };
    items.push(newItem);
    res.status(201).json({ data: newItem });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create };
