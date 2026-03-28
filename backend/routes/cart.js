const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// ===== GET PANIER =====
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('cart');
    res.json(user.cart || []);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// ===== SAUVEGARDER PANIER =====
router.post('/sync', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { cart: req.body.cart });
    res.json({ message: 'Panier synchronisé ✅' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;