import { Request } from 'express';

export type Pagination = {
  page: number;
  pageSize: number;
  offset: number;
  search: string;
  sort: string;
  order: 'asc' | 'desc';
};

export function parsePagination(req: Request, defaults?: Partial<Pagination>): Pagination {
  const page = Math.max(1, Number(req.query.page) || defaults?.page || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || defaults?.pageSize || 20));
  const search = String(req.query.search || req.query.q || '').trim();
  const sort = String(req.query.sort || defaults?.sort || 'id');
  const order = String(req.query.order || defaults?.order || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';
  return { page, pageSize, offset: (page - 1) * pageSize, search, sort, order };
}

export function applySearch(query: any, columns: string[], search: string) {
  if (!search || !columns.length) return query;
  return query.where((builder: any) => {
    columns.forEach((col, i) => {
      if (i === 0) builder.whereILike(col, `%${search}%`);
      else builder.orWhereILike(col, `%${search}%`);
    });
  });
}
