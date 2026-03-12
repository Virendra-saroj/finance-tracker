const Transaction = require('../models/Transaction');

// GET /api/transactions
const getTransactions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      sortBy = 'date',
      sortOrder = 'desc',
    } = req.query;

    const filter = { userId: req.user._id };

    if (type && ['income', 'expense'].includes(type)) filter.type = type;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));
    }
    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount) filter.amount.$gte = parseFloat(minAmount);
      if (maxAmount) filter.amount.$lte = parseFloat(maxAmount);
    }

    const allowedSortFields = ['date', 'amount', 'type'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'date';
    const sortDir = sortOrder === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(parseInt(limit));

    // Summary stats for the user (all transactions, no filter)
    const allStats = await Transaction.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    const income = allStats.find((s) => s._id === 'income')?.total || 0;
    const expense = allStats.find((s) => s._id === 'expense')?.total || 0;

    res.json({
      transactions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
      summary: {
        totalIncome: income,
        totalExpense: expense,
        balance: income - expense,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch transactions', error: err.message });
  }
};

// POST /api/transactions
const addTransaction = async (req, res) => {
  try {
    const { type, description, amount } = req.body;

    if (!type || !description || !amount) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ message: 'Type must be income or expense' });
    }
    if (isNaN(amount) || parseFloat(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be a positive number' });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      type,
      description: description.trim(),
      amount: parseFloat(amount),
    });

    res.status(201).json({ message: 'Transaction added', transaction });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to add transaction', error: err.message });
  }
};

// DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete transaction', error: err.message });
  }
};

module.exports = { getTransactions, addTransaction, deleteTransaction };
