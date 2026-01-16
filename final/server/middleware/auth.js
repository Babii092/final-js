import { verifyAccessToken } from '../utils/jwt.js';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Немає токену авторизації' });
    }

    const token = authHeader.split(' ')[1];

    const decoded = verifyAccessToken(token);

    if (!decoded) {
      return res.status(401).json({ error: 'Невалідний токен' });
    }

   
    const user = await User.findById(decoded.id).select('-password -refreshToken');

    if (!user) {
      return res.status(401).json({ error: 'Користувача не знайдено' });
    }

    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Помилка авторизації' });
  }
};


export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Доступ заборонено. Тільки для адміністраторів' });
  }
};


export const customerOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'customer' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(403).json({ error: 'Доступ заборонено' });
  }
};
