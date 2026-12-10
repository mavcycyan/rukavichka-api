import { Op, type WhereOptions } from 'sequelize';

// Search for a part of the text. Case-insensitive, % and _ are ordinary characters
export const contains = (field: string, text: string): WhereOptions => ({
  [field]: { [Op.iLike]: `%${text.replace(/[\\%_]/g, '\\$&')}%` },
});
