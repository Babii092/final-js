import Product from '../models/Product.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      minPrice,
      maxPrice,
      inStock,
      hasDiscount,
      sort = '-createdAt'
    } = req.query;


    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    
    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }


    if (hasDiscount === 'true') {
      filter.discount = { $gt: 0 };
    }

    
    let sortOption = {};
    switch (sort) {
      case 'price':
        sortOption = { price: 1 };
        break;
      case '-price':
        sortOption = { price: -1 };
        break;
      case 'name':
        sortOption = { name: 1 };
        break;
      case '-name':
        sortOption = { name: -1 };
        break;
      case 'createdAt':
        sortOption = { createdAt: 1 };
        break;
      case '-createdAt':
      default:
        sortOption = { createdAt: -1 };
    }


    const skip = (page - 1) * limit;

   
    const products = await Product.find(filter)
      .populate('category', 'name')
      .sort(sortOption)
      .limit(Number(limit))
      .skip(skip);

    const total = await Product.countDocuments(filter);
    
    const hasMore = skip + products.length < total;

    res.json({
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
        hasMore
      }
    });
  } catch (error) {
    next(error);
  }
};


export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    
    if (!product) {
      return res.status(404).json({ error: 'Товар не знайдено' });
    }
    
    res.json(product);
  } catch (error) {
    next(error);
  }
};


export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, discount, stock, image, images, category } = req.body;
    
    const product = await Product.create({
      name,
      description,
      price,
      discount: discount || 0,
      stock: stock || 0,
      image,
      images: images || [],
      category
    });
    
    await product.populate('category', 'name');
    
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};


export const updateProduct = async (req, res, next) => {
  try {
    const { name, description, price, discount, stock, image, images, category } = req.body;
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, description, price, discount, stock, image, images, category },
      { new: true, runValidators: true }
    ).populate('category', 'name');
    
    if (!product) {
      return res.status(404).json({ error: 'Товар не знайдено' });
    }
    
    res.json(product);
  } catch (error) {
    next(error);
  }
};


export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Товар не знайдено' });
    }
    
    res.json({ message: 'Товар успішно видалено', product });
  } catch (error) {
    next(error);
  }
};
