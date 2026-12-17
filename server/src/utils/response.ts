import { Response } from 'express';

export function ok<T>(res: Response, data: T, status = 200) {
  return res.status(status).json(data);
}

export function created<T>(res: Response, data: T) {
  return res.status(201).json(data);
}

export function paginated<T>(
  res: Response,
  rows: T[],
  total: number,
  page: number,
  pageSize: number
) {
  return res.json({
    data: rows,
    meta: {
      total,
      page,
      pageSize,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
    },
  });
}
