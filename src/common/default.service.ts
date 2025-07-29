import { FilterQuery, Model, Types } from 'mongoose';

// _id의 타입으로 Types.ObjectId를 사용하는 스키마가 사용하는 기본 서비스 클래스
export class DefaultObjectService<T> {
  constructor(protected model: Model<T>) {}

  async create(data: Partial<Omit<T, '_id'>>): Promise<T> {
    return this.model.insertOne({ ...data, _id: new Types.ObjectId() });
  }
  async createMany(data: Omit<T, '_id'>[]): Promise<T[]> {
    return this.model.insertMany(
      data.map((d) => ({ ...d, _id: new Types.ObjectId() })),
      { ordered: false },
    ) as Promise<T[]>;
  }
  async count(filter: FilterQuery<T>) {
    return this.model.countDocuments(filter);
  }

  async findOne(options: { filter?: FilterQuery<T>; exclude?: (keyof T)[] }) {
    const { filter, exclude } = options;
    const query = this.model.findOne<T>(filter ?? {});
    if (exclude?.length) {
      const select = `-${exclude.join(' -')}`;
      query.select(select);
    }
    return query.lean() as Promise<T | null>;
  }
  async findOneQuery(options: {
    filter?: FilterQuery<T>;
    exclude?: (keyof T)[];
  }) {
    const { filter, exclude } = options;
    const query = this.model.findOne<T>(filter ?? {});
    if (exclude?.length) {
      const select = `-${exclude.join(' -')}`;
      query.select(select);
    }
    return query;
  }
  async findMany(options: {
    filter?: FilterQuery<T>;
    exclude?: (keyof T)[];
    skip?: number;
    limit?: number;
    sort?: Record<string, 1 | -1>;
  }): Promise<T[]> {
    const { filter, exclude, skip, limit, sort } = options;
    const query = this.model.find(filter ?? {});
    if (sort) query.sort(sort);
    if (exclude?.length) {
      const select = `-${exclude.join(' -')}`;
      query.select(select);
    }
    if (skip) query.skip(skip);
    if (limit) query.limit(limit);
    return query.lean() as Promise<T[]>;
  }
  findManyQuery(options: {
    filter?: FilterQuery<T>;
    exclude?: (keyof T)[];
    skip?: number;
    limit?: number;
    sort?: Record<string, 1 | -1>;
  }) {
    const { filter, exclude, skip, limit, sort } = options;
    const query = this.model.find(filter ?? {});
    if (sort) query.sort(sort);
    if (exclude?.length) {
      const select = `-${exclude.join(' -')}`;
      query.select(select);
    }
    if (skip) query.skip(skip);
    if (limit) query.limit(limit);
    return query;
  }

  async updateById(
    id: string | Types.ObjectId,
    data: Partial<T>,
  ): Promise<T | null> {
    return this.model
      .findByIdAndUpdate(new Types.ObjectId(id), data, { new: true })
      .lean() as T | null;
  }

  async deleteById(id: string | Types.ObjectId): Promise<T | null> {
    return this.model.findByIdAndDelete(id).lean() as T | null;
  }

  async insertMany(data: Partial<T>[]) {
    return this.model.insertMany(data);
  }

  async upsertOne(
    filter: Partial<Omit<T, '_id'>>,
    data: Partial<Omit<T, '_id'>>,
  ) {
    const operation = {
      filter,
      update: { $set: data },
      upsert: true,
    };
    return this.model.updateOne(operation);
  }
}
